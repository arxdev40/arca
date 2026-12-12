import { ulid } from "ulid";
import type {
	BalanceSummary,
	CashEntry,
	CashEntryDraft,
	Result,
	Student,
	TransactionLog,
} from "../core/types";
import { parseNumericAmount, validateCashDraft } from "../core/validation";
import type { TreasuryStorageAdapter } from "../storage/storageAdapter";
import { createTransactionLog } from "./history";

export function computeBalanceSummary(
	students: readonly Student[],
	cashEntries: readonly CashEntry[],
): BalanceSummary {
	let totalBalance = 0;
	const paidStudentIds = new Set<string>();

	for (const entry of cashEntries) {
		totalBalance += entry.amount;
		paidStudentIds.add(entry.studentId);
	}

	const totalStudents = students.length;
	const paidStudents = students.filter((student) => paidStudentIds.has(student.id)).length;
	const averagePerStudent = totalStudents > 0 ? Math.round(totalBalance / totalStudents) : 0;

	return {
		totalBalance,
		totalStudents,
		paidStudents,
		totalEntries: cashEntries.length,
		averagePerStudent,
	};
}

export async function createCashEntry(
	adapter: TreasuryStorageAdapter,
	student: Student,
	draft: CashEntryDraft,
): Promise<Result<{ entry: CashEntry; log: TransactionLog }>> {
	try {
		const normalizedDraft: CashEntryDraft = {
			title: draft.title.trim(),
			amount: draft.amount.trim(),
			date: draft.date.trim(),
		};
		const validation = validateCashDraft(normalizedDraft);
		if (!validation.valid) {
			return {
				ok: false,
				error: {
					code: "VALIDATION_ERROR",
					message: Object.values(validation.errors).join(" "),
				},
			};
		}

		const amount = parseNumericAmount(normalizedDraft.amount);
		const now = new Date().toISOString();
		const entry: CashEntry = {
			id: ulid(),
			studentId: student.id,
			title: normalizedDraft.title,
			amount,
			date: normalizedDraft.date,
			createdAt: now,
			updatedAt: now,
		};
		const log = createTransactionLog({
			type: "CASH_ADDED",
			studentNim: student.nim,
			studentName: student.name,
			cashTitle: entry.title,
			amountDelta: entry.amount,
			note: `Setoran kas "${entry.title}" dari ${student.name}`,
		});

		const saved = await adapter.saveCashEntry(entry, log);
		if (!saved.ok) {
			return saved;
		}
		return { ok: true, data: { entry, log } };
	} catch (error) {
		return {
			ok: false,
			error: {
				code: "UNKNOWN_ERROR",
				message:
					error instanceof Error ? error.message : "Terjadi kesalahan saat menambah kas.",
			},
		};
	}
}

export async function updateCashEntry(
	adapter: TreasuryStorageAdapter,
	student: Student,
	existingEntries: readonly CashEntry[],
	entryId: string,
	draft: CashEntryDraft,
): Promise<Result<{ entry: CashEntry; log: TransactionLog }>> {
	try {
		const target = existingEntries.find(
			(item) => item.id === entryId && item.studentId === student.id,
		);
		if (!target) {
			return {
				ok: false,
				error: {
					code: "NOT_FOUND",
					message: "Sub-data kas tidak ditemukan.",
				},
			};
		}

		const normalizedDraft: CashEntryDraft = {
			title: draft.title.trim(),
			amount: draft.amount.trim(),
			date: draft.date.trim(),
		};
		const validation = validateCashDraft(normalizedDraft);
		if (!validation.valid) {
			return {
				ok: false,
				error: {
					code: "VALIDATION_ERROR",
					message: Object.values(validation.errors).join(" "),
				},
			};
		}

		const nextAmount = parseNumericAmount(normalizedDraft.amount);
		const updated: CashEntry = {
			...target,
			title: normalizedDraft.title,
			amount: nextAmount,
			date: normalizedDraft.date,
			updatedAt: new Date().toISOString(),
		};
		const log = createTransactionLog({
			type: "CASH_UPDATED",
			studentNim: student.nim,
			studentName: student.name,
			cashTitle: updated.title,
			amountDelta: updated.amount - target.amount,
			note: `Memperbarui kas "${updated.title}" milik ${student.name}`,
		});

		const saved = await adapter.saveCashEntry(updated, log);
		if (!saved.ok) {
			return saved;
		}
		return { ok: true, data: { entry: updated, log } };
	} catch (error) {
		return {
			ok: false,
			error: {
				code: "UNKNOWN_ERROR",
				message:
					error instanceof Error ? error.message : "Terjadi kesalahan saat mengubah kas.",
			},
		};
	}
}

export async function removeCashEntry(
	adapter: TreasuryStorageAdapter,
	student: Student,
	existingEntries: readonly CashEntry[],
	entryId: string,
): Promise<Result<{ log: TransactionLog }>> {
	try {
		const target = existingEntries.find(
			(item) => item.id === entryId && item.studentId === student.id,
		);
		if (!target) {
			return {
				ok: false,
				error: {
					code: "NOT_FOUND",
					message: "Sub-data kas tidak ditemukan.",
				},
			};
		}

		const log = createTransactionLog({
			type: "CASH_DELETED",
			studentNim: student.nim,
			studentName: student.name,
			cashTitle: target.title,
			amountDelta: -target.amount,
			note: `Menghapus kas "${target.title}" milik ${student.name}`,
		});

		const deleted = await adapter.deleteCashEntry(entryId, log);
		if (!deleted.ok) {
			return deleted;
		}
		return { ok: true, data: { log } };
	} catch (error) {
		return {
			ok: false,
			error: {
				code: "UNKNOWN_ERROR",
				message:
					error instanceof Error
						? error.message
						: "Terjadi kesalahan saat menghapus kas.",
			},
		};
	}
}
