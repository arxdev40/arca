import type {
	ArcaExportPayload,
	CashEntry,
	CashEntryDraft,
	CashFieldErrors,
	ImportValidationReport,
	Student,
	StudentDraft,
	StudentFieldErrors,
} from "./types";

export const REGEX_PATTERNS = {
	nim: /^\d{12}$/,
	studentName: /^[A-Za-z\u00C0-\u024F\s'.,-]{2,80}$/,
	phoneId: /^(?:\+62|62|0)8[1-9][0-9]{7,11}$/,
	email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
	cashTitle: /^[A-Za-z0-9\u00C0-\u024F\s'.,/()-]{2,80}$/,
	amount: /^[1-9][0-9]{0,11}$/,
	isoDate: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
} as const;

function isValidIsoCalendarDate(value: string): boolean {
	if (!REGEX_PATTERNS.isoDate.test(value)) {
		return false;
	}
	const parts = value.split("-");
	const year = Number(parts[0]);
	const month = Number(parts[1]);
	const day = Number(parts[2]);
	const parsed = new Date(Date.UTC(year, month - 1, day));
	return (
		parsed.getUTCFullYear() === year &&
		parsed.getUTCMonth() === month - 1 &&
		parsed.getUTCDate() === day
	);
}

export function validateStudentField(
	field: keyof StudentDraft,
	value: string,
	existingStudents: readonly Student[] = [],
	editingStudentId?: string,
): string | undefined {
	const trimmed = value.trim();

	if (field === "nim") {
		if (!trimmed) {
			return "NIM wajib diisi.";
		}
		if (!REGEX_PATTERNS.nim.test(trimmed)) {
			return "NIM harus berupa angka tepat 12 digit.";
		}
		const duplicate = existingStudents.find(
			(student) => student.nim === trimmed && student.id !== editingStudentId,
		);
		if (duplicate) {
			return "NIM sudah terdaftar pada mahasiswa lain.";
		}
		return undefined;
	}

	if (field === "name") {
		if (!trimmed) {
			return "Nama mahasiswa wajib diisi.";
		}
		if (!REGEX_PATTERNS.studentName.test(trimmed)) {
			return "Nama harus 2-80 karakter huruf tanpa simbol aneh.";
		}
		return undefined;
	}

	if (!trimmed) {
		return "Kontak wajib diisi.";
	}
	const compactPhone = trimmed.replace(/[\s-]/g, "");
	if (!REGEX_PATTERNS.phoneId.test(compactPhone) && !REGEX_PATTERNS.email.test(trimmed)) {
		return "Kontak harus berupa nomor HP Indonesia (08/+628) atau email valid.";
	}
	return undefined;
}

export function validateStudentDraft(
	draft: StudentDraft,
	existingStudents: readonly Student[] = [],
	editingStudentId?: string,
): { valid: boolean; errors: StudentFieldErrors } {
	const errors: StudentFieldErrors = {};
	const fields: Array<keyof StudentDraft> = ["nim", "name", "contact"];

	for (const field of fields) {
		const message = validateStudentField(
			field,
			draft[field],
			existingStudents,
			editingStudentId,
		);
		if (message) {
			errors[field] = message;
		}
	}

	return {
		valid: Object.keys(errors).length === 0,
		errors,
	};
}

export function validateCashField(field: keyof CashEntryDraft, value: string): string | undefined {
	const trimmed = value.trim();

	if (field === "title") {
		if (!trimmed) {
			return "Nama kas wajib diisi.";
		}
		if (!REGEX_PATTERNS.cashTitle.test(trimmed)) {
			return "Nama kas harus 2-80 karakter huruf, angka, atau tanda baca standar.";
		}
		return undefined;
	}

	if (field === "amount") {
		const normalized = trimmed.replace(/[.\s,]/g, "");
		if (!normalized) {
			return "Nominal kas wajib diisi.";
		}
		if (!REGEX_PATTERNS.amount.test(normalized)) {
			return "Nominal harus berupa bilangan bulat positif (lebih dari Rp 0).";
		}
		return undefined;
	}

	if (!trimmed) {
		return "Tanggal setoran wajib diisi.";
	}
	if (!isValidIsoCalendarDate(trimmed)) {
		return "Tanggal harus berformat YYYY-MM-DD yang valid.";
	}
	return undefined;
}

export function validateCashDraft(draft: CashEntryDraft): {
	valid: boolean;
	errors: CashFieldErrors;
} {
	const errors: CashFieldErrors = {};
	const fields: Array<keyof CashEntryDraft> = ["title", "amount", "date"];

	for (const field of fields) {
		const message = validateCashField(field, draft[field]);
		if (message) {
			errors[field] = message;
		}
	}

	return {
		valid: Object.keys(errors).length === 0,
		errors,
	};
}

export function parseNumericAmount(rawAmount: string): number {
	const normalized = rawAmount.trim().replace(/[.\s,]/g, "");
	if (!REGEX_PATTERNS.amount.test(normalized)) {
		return 0;
	}
	return Number(normalized);
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateImportPayload(raw: unknown): ImportValidationReport {
	const errors: string[] = [];
	if (!isRecord(raw)) {
		return {
			valid: false,
			payload: null,
			errors: ["Format JSON harus berupa objek utama Arca."],
			studentCount: 0,
			cashEntryCount: 0,
			totalAmount: 0,
		};
	}

	if (raw.app !== "arca" || raw.version !== 1) {
		errors.push('Metadata aplikasi tidak valid (wajib app: "arca", version: 1).');
	}

	if (!Array.isArray(raw.students) || !Array.isArray(raw.cashEntries)) {
		errors.push("Properti students dan cashEntries wajib berupa array.");
		return {
			valid: false,
			payload: null,
			errors,
			studentCount: 0,
			cashEntryCount: 0,
			totalAmount: 0,
		};
	}

	const validStudents: Student[] = [];
	const seenNims = new Set<string>();
	const studentIds = new Set<string>();

	raw.students.forEach((item, index) => {
		if (!isRecord(item)) {
			errors.push(`Mahasiswa #${index + 1} bukan objek valid.`);
			return;
		}
		const id = typeof item.id === "string" ? item.id.trim() : "";
		const nim = typeof item.nim === "string" ? item.nim.trim() : "";
		const name = typeof item.name === "string" ? item.name.trim() : "";
		const contact = typeof item.contact === "string" ? item.contact.trim() : "";
		const createdAt =
			typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString();
		const updatedAt = typeof item.updatedAt === "string" ? item.updatedAt : createdAt;

		if (!id) {
			errors.push(`Mahasiswa #${index + 1} tidak memiliki ID.`);
			return;
		}
		const draftCheck = validateStudentDraft({ nim, name, contact });
		if (!draftCheck.valid) {
			const detail = Object.values(draftCheck.errors).join(" ");
			errors.push(`Mahasiswa #${index + 1} (${nim || "tanpa NIM"}): ${detail}`);
			return;
		}
		if (seenNims.has(nim)) {
			errors.push(`NIM duplikat di file impor: ${nim}.`);
			return;
		}

		seenNims.add(nim);
		studentIds.add(id);
		validStudents.push({ id, nim, name, contact, createdAt, updatedAt });
	});

	const validCashEntries: CashEntry[] = [];
	let totalAmount = 0;

	raw.cashEntries.forEach((item, index) => {
		if (!isRecord(item)) {
			errors.push(`Sub-data kas #${index + 1} bukan objek valid.`);
			return;
		}
		const id = typeof item.id === "string" ? item.id.trim() : "";
		const studentId = typeof item.studentId === "string" ? item.studentId.trim() : "";
		const title = typeof item.title === "string" ? item.title.trim() : "";
		const amountValue = typeof item.amount === "number" ? String(Math.trunc(item.amount)) : "";
		const date = typeof item.date === "string" ? item.date.trim() : "";
		const createdAt =
			typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString();
		const updatedAt = typeof item.updatedAt === "string" ? item.updatedAt : createdAt;

		if (!id || !studentIds.has(studentId)) {
			errors.push(`Sub-data kas #${index + 1} merujuk studentId tidak dikenal.`);
			return;
		}
		const cashCheck = validateCashDraft({ title, amount: amountValue, date });
		if (!cashCheck.valid || typeof item.amount !== "number" || !Number.isInteger(item.amount)) {
			const detail =
				Object.values(cashCheck.errors).join(" ") || "Nominal harus bilangan bulat.";
			errors.push(`Sub-data kas #${index + 1} (${title || "tanpa nama"}): ${detail}`);
			return;
		}

		totalAmount += item.amount;
		validCashEntries.push({
			id,
			studentId,
			title,
			amount: item.amount,
			date,
			createdAt,
			updatedAt,
		});
	});

	const transactionLogs = Array.isArray(raw.transactionLogs)
		? raw.transactionLogs.filter(
				(entry): entry is ArcaExportPayload["transactionLogs"][number] => {
					return (
						isRecord(entry) &&
						typeof entry.id === "string" &&
						typeof entry.type === "string" &&
						typeof entry.timestamp === "string"
					);
				},
			)
		: [];

	if (errors.length > 0) {
		return {
			valid: false,
			payload: null,
			errors,
			studentCount: validStudents.length,
			cashEntryCount: validCashEntries.length,
			totalAmount,
		};
	}

	return {
		valid: true,
		payload: {
			app: "arca",
			version: 1,
			exportedAt:
				typeof raw.exportedAt === "string" ? raw.exportedAt : new Date().toISOString(),
			students: validStudents,
			cashEntries: validCashEntries,
			transactionLogs,
		},
		errors: [],
		studentCount: validStudents.length,
		cashEntryCount: validCashEntries.length,
		totalAmount,
	};
}
