import { escapeCsvCell, escapeCsvTextCell, getExportTimestamp } from "../../src/lib/core/format";
import { describe, expect, it } from "vitest";
import {
	computeBalanceSummary,
	createCashEntry,
	removeCashEntry,
	updateCashEntry,
} from "../../src/lib/features/cashEntries";
import {
	createStudent,
	removeStudentCascade,
	updateStudent,
} from "../../src/lib/features/students";
import {
	buildMinifiedJsonExport,
	buildSemicolonCsvReport,
	executeImport,
	parseAndValidateImportJson,
} from "../../src/lib/features/transfer";
import {
	createInMemoryStorageAdapter,
	type TreasuryStorageAdapter,
} from "../../src/lib/storage/storageAdapter";

describe("student and cash entry features", () => {
	it("supports full CRUD and cascade deletion with balance recalculation", async () => {
		const adapter = createInMemoryStorageAdapter();

		const createdStudent = await createStudent(adapter, [], {
			nim: "240101010001",
			name: "Dewi Lestari",
			contact: "081234567890",
		});
		expect(createdStudent.ok).toBe(true);
		if (!createdStudent.ok) return;

		const student = createdStudent.data.student;
		const updatedStudent = await updateStudent(adapter, [student], student.id, {
			nim: "240101010001",
			name: "Dewi Lestari Putri",
			contact: "dewi@kampus.ac.id",
		});
		expect(updatedStudent.ok).toBe(true);

		const createdCash = await createCashEntry(adapter, student, {
			title: "Kas Januari",
			amount: "25000",
			date: "2026-12-10",
		});
		expect(createdCash.ok).toBe(true);
		if (!createdCash.ok) return;

		const entry = createdCash.data.entry;
		const updatedCash = await updateCashEntry(adapter, student, [entry], entry.id, {
			title: "Kas Januari Lunas",
			amount: "30000",
			date: "2026-12-11",
		});
		expect(updatedCash.ok).toBe(true);
		if (!updatedCash.ok) return;

		const balance = computeBalanceSummary([student], [updatedCash.data.entry]);
		expect(balance.totalBalance).toBe(30000);
		expect(balance.paidStudents).toBe(1);

		const deletedCash = await removeCashEntry(
			adapter,
			student,
			[updatedCash.data.entry],
			entry.id,
		);
		expect(deletedCash.ok).toBe(true);

		const cascade = await removeStudentCascade(
			adapter,
			[student],
			[updatedCash.data.entry],
			student.id,
		);
		expect(cascade.ok).toBe(true);
		if (cascade.ok) {
			expect(cascade.data.removedEntryCount).toBe(1);
			expect(cascade.data.removedTotal).toBe(30000);
		}
	});

	it("catches storage errors cleanly via try-catch", async () => {
		const failingAdapter: TreasuryStorageAdapter = {
			...createInMemoryStorageAdapter(),
			async saveStudent() {
				throw new Error("Disk quota exceeded");
			},
		};

		const result = await createStudent(failingAdapter, [], {
			nim: "240101010005",
			name: "Eka Putra",
			contact: "081299998888",
		});
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.error.message).toContain("Disk quota exceeded");
		}
	});
});

describe("export and import features", () => {
	it("exports minified JSON and semicolon-delimited CSV with BOM", async () => {
		const adapter = createInMemoryStorageAdapter();
		const s1 = await createStudent(adapter, [], {
			nim: "240101010010",
			name: "Fajar Nugroho",
			contact: "081234567891",
		});
		if (!s1.ok) throw new Error("failed setup");
		const c1 = await createCashEntry(adapter, s1.data.student, {
			title: "Iuran Awal",
			amount: "50000",
			date: "2026-12-11",
		});
		if (!c1.ok) throw new Error("failed setup");

		const json = buildMinifiedJsonExport([s1.data.student], [c1.data.entry], [c1.data.log]);
		expect(json).not.toContain("\n");
		expect(json).not.toContain("  ");

		const csv = buildSemicolonCsvReport([s1.data.student], [c1.data.entry]);
		expect(csv.startsWith("\uFEFF")).toBe(true);
		expect(csv).toContain("NIM;Nama Mahasiswa;Kontak;Nama Kas;Nominal (Rp);Tanggal");
		expect(csv).toContain(
			"'240101010010;Fajar Nugroho;'081234567891;Iuran Awal;50000;2026-12-11",
		);
		expect(csv).toContain("TOTAL;;;;50000;");
		expect(escapeCsvCell("Fajar; Nugroho")).toBe('"Fajar; Nugroho"');
		expect(escapeCsvCell("=SUM(A1)")).toBe("'=SUM(A1)");
		expect(escapeCsvTextCell("+6281234567891")).toBe("'+6281234567891");
		expect(getExportTimestamp("2026-12-12T10:10:10")).toBe("20261212101010");

		const parsed = parseAndValidateImportJson(json);
		expect(parsed.valid).toBe(true);
		expect(parsed.totalAmount).toBe(50000);
	});

	it("supports replace and merge import modes and rejects corrupt JSON", async () => {
		expect(parseAndValidateImportJson("{broken").valid).toBe(false);

		const adapter = createInMemoryStorageAdapter();
		const existingStudent = await createStudent(adapter, [], {
			nim: "240101010001",
			name: "Lama",
			contact: "081200000001",
		});
		if (!existingStudent.ok) throw new Error("failed setup");

		const snapshotBefore = await adapter.loadAll();
		if (!snapshotBefore.ok) throw new Error("failed load");

		const incomingJson = buildMinifiedJsonExport(
			[
				{
					...existingStudent.data.student,
					id: "remote-id-1",
					name: "Baru Terupdate",
				},
				{
					id: "remote-id-2",
					nim: "240101010002",
					name: "Mahasiswa Tambahan",
					contact: "081200000002",
					createdAt: "2026-12-11T00:00:00.000Z",
					updatedAt: "2026-12-11T00:00:00.000Z",
				},
			],
			[
				{
					id: "remote-cash-1",
					studentId: "remote-id-2",
					title: "Kas Gabung",
					amount: 15000,
					date: "2026-12-11",
					createdAt: "2026-12-11T00:00:00.000Z",
					updatedAt: "2026-12-11T00:00:00.000Z",
				},
			],
			[],
		);

		const validation = parseAndValidateImportJson(incomingJson);
		expect(validation.valid).toBe(true);
		if (!validation.payload) return;

		const merged = await executeImport(
			adapter,
			snapshotBefore.data,
			validation.payload,
			"merge",
			{ isPrivacyMasked: false },
		);
		expect(merged.ok).toBe(true);
		if (merged.ok) {
			expect(merged.data.students).toHaveLength(2);
			expect(merged.data.students.find((s) => s.nim === "240101010001")?.name).toBe(
				"Baru Terupdate",
			);
			expect(merged.data.cashEntries).toHaveLength(1);
		}

		const replaced = await executeImport(
			adapter,
			snapshotBefore.data,
			validation.payload,
			"replace",
			{ isPrivacyMasked: false },
		);
		expect(replaced.ok).toBe(true);
		if (replaced.ok) {
			expect(replaced.data.students).toHaveLength(2);
		}

		const cleared = await adapter.clearAll();
		expect(cleared.ok).toBe(true);
		const afterClear = await adapter.loadAll();
		expect(afterClear.ok).toBe(true);
		if (afterClear.ok) {
			expect(afterClear.data.students).toHaveLength(0);
			expect(afterClear.data.cashEntries).toHaveLength(0);
			expect(afterClear.data.transactionLogs).toHaveLength(0);
		}
	});
});
