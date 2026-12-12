import { describe, expect, it } from "vitest";
import {
	buildStudentSummaries,
	queryCashEntries,
	queryStudentSummaries,
	queryTransactionLogs,
} from "../../src/lib/core/query";
import type { CashEntry, Student, TransactionLog } from "../../src/lib/core/types";

const students: Student[] = [
	{
		id: "s1",
		nim: "240101010001",
		name: "Alya Putri",
		contact: "081234567890",
		createdAt: "2026-12-01T00:00:00.000Z",
		updatedAt: "2026-12-01T00:00:00.000Z",
	},
	{
		id: "s2",
		nim: "240101010002",
		name: "Bagas Pratama",
		contact: "085678901234",
		createdAt: "2026-12-01T00:00:00.000Z",
		updatedAt: "2026-12-01T00:00:00.000Z",
	},
];

const cashEntries: CashEntry[] = [
	{
		id: "c1",
		studentId: "s1",
		title: "Kas Desember",
		amount: 25000,
		date: "2026-12-05",
		createdAt: "2026-12-05T00:00:00.000Z",
		updatedAt: "2026-12-05T00:00:00.000Z",
	},
	{
		id: "c2",
		studentId: "s1",
		title: "Kas Acara",
		amount: 75000,
		date: "2026-12-10",
		createdAt: "2026-12-10T00:00:00.000Z",
		updatedAt: "2026-12-10T00:00:00.000Z",
	},
];

describe("query engine", () => {
	it("filters students by paid/unpaid status and search text", () => {
		const summaries = buildStudentSummaries(students, cashEntries);

		expect(queryStudentSummaries(summaries, "", "paid", "name", "asc")).toHaveLength(1);
		expect(queryStudentSummaries(summaries, "", "unpaid", "name", "asc")).toHaveLength(1);
		expect(
			queryStudentSummaries(summaries, "240101010002", "all", "name", "asc")[0]?.student.id,
		).toBe("s2");
	});

	it("filters and sorts cash entries", () => {
		expect(queryCashEntries(cashEntries, "", "below50k", "date", "asc")).toHaveLength(1);
		expect(queryCashEntries(cashEntries, "", "50kTo100k", "date", "asc")).toHaveLength(1);
		expect(queryCashEntries(cashEntries, "Acara", "all", "amount", "desc")).toHaveLength(1);
	});

	it("filters transaction logs by category and keyword", () => {
		const logs: TransactionLog[] = [
			{
				id: "l1",
				type: "CASH_ADDED",
				studentNim: "240101010001",
				studentName: "Alya Putri",
				cashTitle: "Kas Desember",
				amountDelta: 25000,
				timestamp: "2026-12-05T00:00:00.000Z",
				note: "Setoran",
			},
			{
				id: "l2",
				type: "STUDENT_ADDED",
				studentNim: "240101010002",
				studentName: "Bagas Pratama",
				amountDelta: 0,
				timestamp: "2026-12-01T00:00:00.000Z",
				note: "Baru",
			},
		];

		expect(queryTransactionLogs(logs, "", "cash")).toHaveLength(1);
		expect(queryTransactionLogs(logs, "Bagas", "all")).toHaveLength(1);
	});
});
