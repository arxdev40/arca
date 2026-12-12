export type SortDirection = "asc" | "desc";

export type StudentSortField = "name" | "nim" | "totalCash" | "entryCount";

export type CashSortField = "date" | "amount" | "title";

export type StudentFilter = "all" | "paid" | "unpaid";

export type CashFilter = "all" | "below50k" | "50kTo100k" | "above100k";

export type TransactionType =
	| "STUDENT_ADDED"
	| "STUDENT_UPDATED"
	| "STUDENT_DELETED"
	| "CASH_ADDED"
	| "CASH_UPDATED"
	| "CASH_DELETED"
	| "IMPORT_REPLACED"
	| "IMPORT_MERGED";

export type TransactionFilter = "all" | "student" | "cash" | "import";

export type ImportMode = "replace" | "merge";

export interface Student {
	id: string;
	nim: string;
	name: string;
	contact: string;
	createdAt: string;
	updatedAt: string;
}

export interface StudentDraft {
	nim: string;
	name: string;
	contact: string;
}

export interface CashEntry {
	id: string;
	studentId: string;
	title: string;
	amount: number;
	date: string;
	createdAt: string;
	updatedAt: string;
}

export interface CashEntryDraft {
	title: string;
	amount: string;
	date: string;
}

export interface TransactionLog {
	id: string;
	type: TransactionType;
	studentNim: string;
	studentName: string;
	cashTitle?: string;
	amountDelta: number;
	timestamp: string;
	note: string;
}

export interface BalanceSummary {
	totalBalance: number;
	totalStudents: number;
	paidStudents: number;
	totalEntries: number;
	averagePerStudent: number;
}

export interface StudentSummary {
	student: Student;
	entries: CashEntry[];
	totalCash: number;
	entryCount: number;
}

export interface ArcaPreferences {
	isPrivacyMasked: boolean;
}

export interface TreasurySnapshot {
	students: Student[];
	cashEntries: CashEntry[];
	transactionLogs: TransactionLog[];
	preferences: ArcaPreferences;
}

export interface ArcaExportPayload {
	app: "arca";
	version: 1;
	exportedAt: string;
	students: Student[];
	cashEntries: CashEntry[];
	transactionLogs: TransactionLog[];
}

export interface ImportValidationReport {
	valid: boolean;
	payload: ArcaExportPayload | null;
	errors: string[];
	studentCount: number;
	cashEntryCount: number;
	totalAmount: number;
}

export interface AppError {
	code:
		| "VALIDATION_ERROR"
		| "STORAGE_ERROR"
		| "IMPORT_ERROR"
		| "NOT_FOUND"
		| "DUPLICATE_NIM"
		| "UNKNOWN_ERROR";
	message: string;
}

export type Result<T> = { ok: true; data: T } | { ok: false; error: AppError };

export type StudentFieldErrors = Partial<Record<keyof StudentDraft, string>>;

export type CashFieldErrors = Partial<Record<keyof CashEntryDraft, string>>;
