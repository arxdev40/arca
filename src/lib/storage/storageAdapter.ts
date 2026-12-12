import type {
	ArcaPreferences,
	CashEntry,
	Result,
	Student,
	TransactionLog,
	TreasurySnapshot,
} from "../core/types";

export interface TreasuryStorageAdapter {
	loadAll(): Promise<Result<TreasurySnapshot>>;
	saveStudent(student: Student, log: TransactionLog): Promise<Result<void>>;
	deleteStudentCascade(studentId: string, log: TransactionLog): Promise<Result<void>>;
	saveCashEntry(entry: CashEntry, log: TransactionLog): Promise<Result<void>>;
	deleteCashEntry(entryId: string, log: TransactionLog): Promise<Result<void>>;
	replaceSnapshot(snapshot: TreasurySnapshot): Promise<Result<void>>;
	savePreferences(preferences: ArcaPreferences): Promise<Result<void>>;
	clearAll(): Promise<Result<void>>;
}

export function createInMemoryStorageAdapter(
	initial?: Partial<TreasurySnapshot>,
): TreasuryStorageAdapter {
	let students: Student[] = [...(initial?.students ?? [])];
	let cashEntries: CashEntry[] = [...(initial?.cashEntries ?? [])];
	let transactionLogs: TransactionLog[] = [...(initial?.transactionLogs ?? [])];
	let preferences: ArcaPreferences = {
		isPrivacyMasked: initial?.preferences?.isPrivacyMasked ?? false,
	};

	return {
		async loadAll() {
			return {
				ok: true,
				data: {
					students: [...students],
					cashEntries: [...cashEntries],
					transactionLogs: [...transactionLogs],
					preferences: { ...preferences },
				},
			};
		},
		async saveStudent(student, log) {
			const index = students.findIndex((item) => item.id === student.id);
			if (index >= 0) {
				students[index] = student;
			} else {
				students = [...students, student];
			}
			transactionLogs = [log, ...transactionLogs];
			return { ok: true, data: undefined };
		},
		async deleteStudentCascade(studentId, log) {
			students = students.filter((item) => item.id !== studentId);
			cashEntries = cashEntries.filter((item) => item.studentId !== studentId);
			transactionLogs = [log, ...transactionLogs];
			return { ok: true, data: undefined };
		},
		async saveCashEntry(entry, log) {
			const index = cashEntries.findIndex((item) => item.id === entry.id);
			if (index >= 0) {
				cashEntries[index] = entry;
			} else {
				cashEntries = [...cashEntries, entry];
			}
			transactionLogs = [log, ...transactionLogs];
			return { ok: true, data: undefined };
		},
		async deleteCashEntry(entryId, log) {
			cashEntries = cashEntries.filter((item) => item.id !== entryId);
			transactionLogs = [log, ...transactionLogs];
			return { ok: true, data: undefined };
		},
		async replaceSnapshot(snapshot) {
			students = [...snapshot.students];
			cashEntries = [...snapshot.cashEntries];
			transactionLogs = [...snapshot.transactionLogs];
			preferences = { ...snapshot.preferences };
			return { ok: true, data: undefined };
		},
		async savePreferences(nextPreferences) {
			preferences = { ...nextPreferences };
			return { ok: true, data: undefined };
		},
		async clearAll() {
			students = [];
			cashEntries = [];
			transactionLogs = [];
			preferences = { isPrivacyMasked: false };
			return { ok: true, data: undefined };
		},
	};
}
