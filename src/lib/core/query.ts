import { bubbleSort, compareCashEntries, compareStudentSummaries } from "./sorting";
import type {
	CashEntry,
	CashFilter,
	CashSortField,
	SortDirection,
	Student,
	StudentFilter,
	StudentSortField,
	StudentSummary,
	TransactionFilter,
	TransactionLog,
} from "./types";

export function buildStudentSummaries(
	students: readonly Student[],
	cashEntries: readonly CashEntry[],
): StudentSummary[] {
	const entriesByStudent = new Map<string, CashEntry[]>();

	for (const entry of cashEntries) {
		const group = entriesByStudent.get(entry.studentId);
		if (group) {
			group.push(entry);
		} else {
			entriesByStudent.set(entry.studentId, [entry]);
		}
	}

	return students.map((student) => {
		const entries = entriesByStudent.get(student.id) ?? [];
		let totalCash = 0;
		for (const entry of entries) {
			totalCash += entry.amount;
		}
		return {
			student,
			entries,
			totalCash,
			entryCount: entries.length,
		};
	});
}

export function queryStudentSummaries(
	summaries: readonly StudentSummary[],
	searchQuery: string,
	filter: StudentFilter,
	sortField: StudentSortField,
	sortDirection: SortDirection,
): StudentSummary[] {
	const needle = searchQuery.trim().toLowerCase();

	const filtered = summaries.filter((summary) => {
		if (filter === "paid" && summary.entryCount === 0) {
			return false;
		}
		if (filter === "unpaid" && summary.entryCount > 0) {
			return false;
		}
		if (!needle) {
			return true;
		}
		const matchesStudent =
			summary.student.nim.toLowerCase().includes(needle) ||
			summary.student.name.toLowerCase().includes(needle) ||
			summary.student.contact.toLowerCase().includes(needle);
		if (matchesStudent) {
			return true;
		}
		return summary.entries.some((entry) => entry.title.toLowerCase().includes(needle));
	});

	return bubbleSort(filtered, (left, right) =>
		compareStudentSummaries(left, right, sortField, sortDirection),
	);
}

export function queryCashEntries(
	entries: readonly CashEntry[],
	searchQuery: string,
	filter: CashFilter,
	sortField: CashSortField,
	sortDirection: SortDirection,
): CashEntry[] {
	const needle = searchQuery.trim().toLowerCase();

	const filtered = entries.filter((entry) => {
		if (filter === "below50k" && entry.amount >= 50_000) {
			return false;
		}
		if (filter === "50kTo100k" && (entry.amount < 50_000 || entry.amount > 100_000)) {
			return false;
		}
		if (filter === "above100k" && entry.amount <= 100_000) {
			return false;
		}
		if (!needle) {
			return true;
		}
		return entry.title.toLowerCase().includes(needle) || entry.date.includes(needle);
	});

	return bubbleSort(filtered, (left, right) =>
		compareCashEntries(left, right, sortField, sortDirection),
	);
}

export function queryTransactionLogs(
	logs: readonly TransactionLog[],
	searchQuery: string,
	filter: TransactionFilter,
): TransactionLog[] {
	const needle = searchQuery.trim().toLowerCase();

	return logs.filter((log) => {
		if (filter === "student" && !log.type.startsWith("STUDENT_")) {
			return false;
		}
		if (filter === "cash" && !log.type.startsWith("CASH_")) {
			return false;
		}
		if (filter === "import" && !log.type.startsWith("IMPORT_")) {
			return false;
		}
		if (!needle) {
			return true;
		}
		return (
			log.studentNim.toLowerCase().includes(needle) ||
			log.studentName.toLowerCase().includes(needle) ||
			(log.cashTitle?.toLowerCase().includes(needle) ?? false) ||
			log.note.toLowerCase().includes(needle)
		);
	});
}
