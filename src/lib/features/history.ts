import { ulid } from "ulid";
import type { TransactionLog, TransactionType } from "../core/types";

export interface CreateLogInput {
	type: TransactionType;
	studentNim: string;
	studentName: string;
	cashTitle?: string;
	amountDelta: number;
	note: string;
}

export function createTransactionLog(input: CreateLogInput): TransactionLog {
	return {
		id: ulid(),
		type: input.type,
		studentNim: input.studentNim,
		studentName: input.studentName,
		cashTitle: input.cashTitle,
		amountDelta: input.amountDelta,
		timestamp: new Date().toISOString(),
		note: input.note,
	};
}

export function getTransactionTypeLabel(type: TransactionType): string {
	switch (type) {
		case "STUDENT_ADDED":
			return "Mahasiswa Baru";
		case "STUDENT_UPDATED":
			return "Ubah Mahasiswa";
		case "STUDENT_DELETED":
			return "Hapus Mahasiswa";
		case "CASH_ADDED":
			return "Kas Masuk";
		case "CASH_UPDATED":
			return "Ubah Kas";
		case "CASH_DELETED":
			return "Hapus Kas";
		case "IMPORT_REPLACED":
			return "Impor Timpa";
		case "IMPORT_MERGED":
			return "Impor Gabung";
	}
}
