import { ulid } from "ulid";
import type { CashEntry, Result, Student, StudentDraft, TransactionLog } from "../core/types";
import { validateStudentDraft } from "../core/validation";
import type { TreasuryStorageAdapter } from "../storage/storageAdapter";
import { createTransactionLog } from "./history";

export async function createStudent(
	adapter: TreasuryStorageAdapter,
	existingStudents: readonly Student[],
	draft: StudentDraft,
): Promise<Result<{ student: Student; log: TransactionLog }>> {
	try {
		const normalizedDraft: StudentDraft = {
			nim: draft.nim.trim(),
			name: draft.name.trim(),
			contact: draft.contact.trim(),
		};
		const validation = validateStudentDraft(normalizedDraft, existingStudents);
		if (!validation.valid) {
			const message = Object.values(validation.errors).join(" ");
			return {
				ok: false,
				error: {
					code: validation.errors.nim?.includes("terdaftar")
						? "DUPLICATE_NIM"
						: "VALIDATION_ERROR",
					message,
				},
			};
		}

		const now = new Date().toISOString();
		const student: Student = {
			id: ulid(),
			nim: normalizedDraft.nim,
			name: normalizedDraft.name,
			contact: normalizedDraft.contact,
			createdAt: now,
			updatedAt: now,
		};
		const log = createTransactionLog({
			type: "STUDENT_ADDED",
			studentNim: student.nim,
			studentName: student.name,
			amountDelta: 0,
			note: `Menambahkan mahasiswa ${student.name} (${student.nim})`,
		});

		const saved = await adapter.saveStudent(student, log);
		if (!saved.ok) {
			return saved;
		}
		return { ok: true, data: { student, log } };
	} catch (error) {
		return {
			ok: false,
			error: {
				code: "UNKNOWN_ERROR",
				message:
					error instanceof Error
						? error.message
						: "Terjadi kesalahan saat menambah mahasiswa.",
			},
		};
	}
}

export async function updateStudent(
	adapter: TreasuryStorageAdapter,
	existingStudents: readonly Student[],
	studentId: string,
	draft: StudentDraft,
): Promise<Result<{ student: Student; log: TransactionLog }>> {
	try {
		const target = existingStudents.find((item) => item.id === studentId);
		if (!target) {
			return {
				ok: false,
				error: {
					code: "NOT_FOUND",
					message: "Data mahasiswa tidak ditemukan.",
				},
			};
		}

		const normalizedDraft: StudentDraft = {
			nim: draft.nim.trim(),
			name: draft.name.trim(),
			contact: draft.contact.trim(),
		};
		const validation = validateStudentDraft(normalizedDraft, existingStudents, studentId);
		if (!validation.valid) {
			return {
				ok: false,
				error: {
					code: validation.errors.nim?.includes("terdaftar")
						? "DUPLICATE_NIM"
						: "VALIDATION_ERROR",
					message: Object.values(validation.errors).join(" "),
				},
			};
		}

		const updated: Student = {
			...target,
			nim: normalizedDraft.nim,
			name: normalizedDraft.name,
			contact: normalizedDraft.contact,
			updatedAt: new Date().toISOString(),
		};
		const log = createTransactionLog({
			type: "STUDENT_UPDATED",
			studentNim: updated.nim,
			studentName: updated.name,
			amountDelta: 0,
			note: `Memperbarui data mahasiswa ${updated.name} (${updated.nim})`,
		});

		const saved = await adapter.saveStudent(updated, log);
		if (!saved.ok) {
			return saved;
		}
		return { ok: true, data: { student: updated, log } };
	} catch (error) {
		return {
			ok: false,
			error: {
				code: "UNKNOWN_ERROR",
				message:
					error instanceof Error
						? error.message
						: "Terjadi kesalahan saat mengubah mahasiswa.",
			},
		};
	}
}

export async function removeStudentCascade(
	adapter: TreasuryStorageAdapter,
	existingStudents: readonly Student[],
	existingEntries: readonly CashEntry[],
	studentId: string,
): Promise<Result<{ removedEntryCount: number; removedTotal: number; log: TransactionLog }>> {
	try {
		const target = existingStudents.find((item) => item.id === studentId);
		if (!target) {
			return {
				ok: false,
				error: {
					code: "NOT_FOUND",
					message: "Data mahasiswa tidak ditemukan.",
				},
			};
		}

		const related = existingEntries.filter((entry) => entry.studentId === studentId);
		let removedTotal = 0;
		for (const entry of related) {
			removedTotal += entry.amount;
		}

		const log = createTransactionLog({
			type: "STUDENT_DELETED",
			studentNim: target.nim,
			studentName: target.name,
			amountDelta: -removedTotal,
			note: `Menghapus mahasiswa ${target.name} beserta ${related.length} sub-data kas`,
		});

		const deleted = await adapter.deleteStudentCascade(studentId, log);
		if (!deleted.ok) {
			return deleted;
		}
		return {
			ok: true,
			data: {
				removedEntryCount: related.length,
				removedTotal,
				log,
			},
		};
	} catch (error) {
		return {
			ok: false,
			error: {
				code: "UNKNOWN_ERROR",
				message:
					error instanceof Error
						? error.message
						: "Terjadi kesalahan saat menghapus mahasiswa.",
			},
		};
	}
}
