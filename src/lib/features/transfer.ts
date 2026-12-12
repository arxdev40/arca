import { ulid } from "ulid";
import { escapeCsvCell, escapeCsvTextCell } from "../core/format";
import { bubbleSort } from "../core/sorting";
import type {
	ArcaExportPayload,
	ArcaPreferences,
	CashEntry,
	ImportMode,
	ImportValidationReport,
	Result,
	Student,
	TransactionLog,
	TreasurySnapshot,
} from "../core/types";
import { validateImportPayload } from "../core/validation";
import type { TreasuryStorageAdapter } from "../storage/storageAdapter";
import { createTransactionLog } from "./history";

export function buildMinifiedJsonExport(
	students: readonly Student[],
	cashEntries: readonly CashEntry[],
	transactionLogs: readonly TransactionLog[],
): string {
	const payload: ArcaExportPayload = {
		app: "arca",
		version: 1,
		exportedAt: new Date().toISOString(),
		students: [...students],
		cashEntries: [...cashEntries],
		transactionLogs: [...transactionLogs],
	};
	return JSON.stringify(payload);
}

export function buildSemicolonCsvReport(
	students: readonly Student[],
	cashEntries: readonly CashEntry[],
): string {
	const header = ["NIM", "Nama Mahasiswa", "Kontak", "Nama Kas", "Nominal (Rp)", "Tanggal"].join(
		";",
	);
	const sortedStudents = bubbleSort(students, (left, right) =>
		left.nim.localeCompare(right.nim, "id"),
	);
	const entriesByStudent = new Map<string, CashEntry[]>();

	for (const entry of cashEntries) {
		const list = entriesByStudent.get(entry.studentId);
		if (list) {
			list.push(entry);
		} else {
			entriesByStudent.set(entry.studentId, [entry]);
		}
	}

	const rows: string[] = [header];
	let grandTotal = 0;

	for (const student of sortedStudents) {
		const studentEntries = bubbleSort(entriesByStudent.get(student.id) ?? [], (left, right) =>
			left.date.localeCompare(right.date),
		);

		if (studentEntries.length === 0) {
			rows.push(
				[
					escapeCsvTextCell(student.nim),
					escapeCsvCell(student.name),
					escapeCsvTextCell(student.contact),
					escapeCsvCell("-"),
					escapeCsvCell(0),
					escapeCsvCell("-"),
				].join(";"),
			);
			continue;
		}

		for (const entry of studentEntries) {
			grandTotal += entry.amount;
			rows.push(
				[
					escapeCsvTextCell(student.nim),
					escapeCsvCell(student.name),
					escapeCsvTextCell(student.contact),
					escapeCsvCell(entry.title),
					escapeCsvCell(entry.amount),
					escapeCsvCell(entry.date),
				].join(";"),
			);
		}
	}

	rows.push(["TOTAL", "", "", "", escapeCsvCell(grandTotal), ""].join(";"));
	return `\uFEFF${rows.join("\r\n")}`;
}

export function parseAndValidateImportJson(rawJsonText: string): ImportValidationReport {
	try {
		const parsed: unknown = JSON.parse(rawJsonText);
		return validateImportPayload(parsed);
	} catch (error) {
		return {
			valid: false,
			payload: null,
			errors: [
				error instanceof Error
					? `JSON tidak dapat di-parse: ${error.message}`
					: "File JSON tidak valid.",
			],
			studentCount: 0,
			cashEntryCount: 0,
			totalAmount: 0,
		};
	}
}

export async function executeImport(
	adapter: TreasuryStorageAdapter,
	currentSnapshot: TreasurySnapshot,
	payload: ArcaExportPayload,
	mode: ImportMode,
	preferences: ArcaPreferences,
): Promise<Result<TreasurySnapshot>> {
	try {
		let nextStudents: Student[];
		let nextEntries: CashEntry[];
		let importedAmount = 0;

		for (const entry of payload.cashEntries) {
			importedAmount += entry.amount;
		}

		if (mode === "replace") {
			nextStudents = [...payload.students];
			nextEntries = [...payload.cashEntries];
			const importLog = createTransactionLog({
				type: "IMPORT_REPLACED",
				studentNim: "SEMUA",
				studentName: `${nextStudents.length} Mahasiswa`,
				amountDelta: importedAmount,
				note: `Impor JSON (Timpa): ${nextStudents.length} mahasiswa, ${nextEntries.length} catatan kas`,
			});
			const nextSnapshot: TreasurySnapshot = {
				students: nextStudents,
				cashEntries: nextEntries,
				transactionLogs: [importLog, ...payload.transactionLogs],
				preferences,
			};
			const saved = await adapter.replaceSnapshot(nextSnapshot);
			if (!saved.ok) {
				return saved;
			}
			return { ok: true, data: nextSnapshot };
		}

		const studentByNim = new Map<string, Student>();
		const idRemap = new Map<string, string>();

		for (const existing of currentSnapshot.students) {
			studentByNim.set(existing.nim, existing);
		}

		for (const incoming of payload.students) {
			const existing = studentByNim.get(incoming.nim);
			if (existing) {
				idRemap.set(incoming.id, existing.id);
				studentByNim.set(incoming.nim, {
					...existing,
					name: incoming.name,
					contact: incoming.contact,
					updatedAt: incoming.updatedAt,
				});
			} else {
				const newId = incoming.id || ulid();
				idRemap.set(incoming.id, newId);
				studentByNim.set(incoming.nim, { ...incoming, id: newId });
			}
		}

		const entryById = new Map<string, CashEntry>();
		for (const existingEntry of currentSnapshot.cashEntries) {
			entryById.set(existingEntry.id, existingEntry);
		}
		for (const incomingEntry of payload.cashEntries) {
			const targetStudentId = idRemap.get(incomingEntry.studentId) ?? incomingEntry.studentId;
			entryById.set(incomingEntry.id, {
				...incomingEntry,
				studentId: targetStudentId,
			});
		}

		nextStudents = Array.from(studentByNim.values());
		nextEntries = Array.from(entryById.values());

		const mergeLog = createTransactionLog({
			type: "IMPORT_MERGED",
			studentNim: "GABUNG",
			studentName: `${payload.students.length} Mahasiswa`,
			amountDelta: importedAmount,
			note: `Impor JSON (Gabung): memproses ${payload.students.length} mahasiswa & ${payload.cashEntries.length} catatan kas`,
		});

		const nextSnapshot: TreasurySnapshot = {
			students: nextStudents,
			cashEntries: nextEntries,
			transactionLogs: [mergeLog, ...currentSnapshot.transactionLogs],
			preferences,
		};

		const saved = await adapter.replaceSnapshot(nextSnapshot);
		if (!saved.ok) {
			return saved;
		}
		return { ok: true, data: nextSnapshot };
	} catch (error) {
		return {
			ok: false,
			error: {
				code: "IMPORT_ERROR",
				message: error instanceof Error ? error.message : "Gagal menjalankan impor JSON.",
			},
		};
	}
}
