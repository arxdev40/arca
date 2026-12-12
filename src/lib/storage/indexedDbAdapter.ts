import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
	ArcaPreferences,
	CashEntry,
	Result,
	Student,
	TransactionLog,
	TreasurySnapshot,
} from "../core/types";
import type { TreasuryStorageAdapter } from "./storageAdapter";

interface ArcaDbSchema extends DBSchema {
	students: {
		key: string;
		value: Student;
	};
	cashEntries: {
		key: string;
		value: CashEntry;
		indexes: { "by-studentId": string };
	};
	transactionLogs: {
		key: string;
		value: TransactionLog;
	};
	preferences: {
		key: string;
		value: { key: string; value: ArcaPreferences };
	};
}

const DB_NAME = "arca-treasury-db";
const DB_VERSION = 1;
const PREFERENCE_KEY = "ui-preferences";

function toStorageError(error: unknown, fallbackMessage: string): Result<never> {
	const detail = error instanceof Error ? error.message : fallbackMessage;
	return {
		ok: false,
		error: {
			code: "STORAGE_ERROR",
			message: `${fallbackMessage}: ${detail}`,
		},
	};
}

export function createIndexedDbStorageAdapter(): TreasuryStorageAdapter {
	let dbPromise: Promise<IDBPDatabase<ArcaDbSchema>> | null = null;

	async function getDb(): Promise<IDBPDatabase<ArcaDbSchema>> {
		if (!dbPromise) {
			dbPromise = openDB<ArcaDbSchema>(DB_NAME, DB_VERSION, {
				upgrade(db) {
					if (!db.objectStoreNames.contains("students")) {
						db.createObjectStore("students", { keyPath: "id" });
					}
					if (!db.objectStoreNames.contains("cashEntries")) {
						const store = db.createObjectStore("cashEntries", { keyPath: "id" });
						store.createIndex("by-studentId", "studentId");
					}
					if (!db.objectStoreNames.contains("transactionLogs")) {
						db.createObjectStore("transactionLogs", { keyPath: "id" });
					}
					if (!db.objectStoreNames.contains("preferences")) {
						db.createObjectStore("preferences", { keyPath: "key" });
					}
				},
			});
		}
		return dbPromise;
	}

	return {
		async loadAll(): Promise<Result<TreasurySnapshot>> {
			try {
				const db = await getDb();
				const tx = db.transaction(
					["students", "cashEntries", "transactionLogs", "preferences"],
					"readonly",
				);
				const [students, cashEntries, rawLogs, prefRecord] = await Promise.all([
					tx.objectStore("students").getAll(),
					tx.objectStore("cashEntries").getAll(),
					tx.objectStore("transactionLogs").getAll(),
					tx.objectStore("preferences").get(PREFERENCE_KEY),
				]);
				await tx.done;
				const transactionLogs = [...rawLogs].sort((left, right) =>
					right.timestamp.localeCompare(left.timestamp),
				);
				return {
					ok: true,
					data: {
						students,
						cashEntries,
						transactionLogs,
						preferences: prefRecord?.value ?? { isPrivacyMasked: false },
					},
				};
			} catch (error) {
				return toStorageError(error, "Gagal memuat data kas dari IndexedDB");
			}
		},

		async saveStudent(student, log): Promise<Result<void>> {
			try {
				const db = await getDb();
				const tx = db.transaction(["students", "transactionLogs"], "readwrite");
				await tx.objectStore("students").put(student);
				await tx.objectStore("transactionLogs").put(log);
				await tx.done;
				return { ok: true, data: undefined };
			} catch (error) {
				return toStorageError(error, "Gagal menyimpan data mahasiswa");
			}
		},

		async deleteStudentCascade(studentId, log): Promise<Result<void>> {
			try {
				const db = await getDb();
				const tx = db.transaction(
					["students", "cashEntries", "transactionLogs"],
					"readwrite",
				);
				await tx.objectStore("students").delete(studentId);
				const entryStore = tx.objectStore("cashEntries");
				const relatedIds = await entryStore.index("by-studentId").getAllKeys(studentId);
				for (const id of relatedIds) {
					await entryStore.delete(id);
				}
				await tx.objectStore("transactionLogs").put(log);
				await tx.done;
				return { ok: true, data: undefined };
			} catch (error) {
				return toStorageError(error, "Gagal menghapus mahasiswa dan sub-data kas");
			}
		},

		async saveCashEntry(entry, log): Promise<Result<void>> {
			try {
				const db = await getDb();
				const tx = db.transaction(["cashEntries", "transactionLogs"], "readwrite");
				await tx.objectStore("cashEntries").put(entry);
				await tx.objectStore("transactionLogs").put(log);
				await tx.done;
				return { ok: true, data: undefined };
			} catch (error) {
				return toStorageError(error, "Gagal menyimpan sub-data kas");
			}
		},

		async deleteCashEntry(entryId, log): Promise<Result<void>> {
			try {
				const db = await getDb();
				const tx = db.transaction(["cashEntries", "transactionLogs"], "readwrite");
				await tx.objectStore("cashEntries").delete(entryId);
				await tx.objectStore("transactionLogs").put(log);
				await tx.done;
				return { ok: true, data: undefined };
			} catch (error) {
				return toStorageError(error, "Gagal menghapus sub-data kas");
			}
		},

		async replaceSnapshot(snapshot): Promise<Result<void>> {
			try {
				const db = await getDb();
				const tx = db.transaction(
					["students", "cashEntries", "transactionLogs", "preferences"],
					"readwrite",
				);
				await tx.objectStore("students").clear();
				await tx.objectStore("cashEntries").clear();
				await tx.objectStore("transactionLogs").clear();
				for (const student of snapshot.students) {
					await tx.objectStore("students").put(student);
				}
				for (const entry of snapshot.cashEntries) {
					await tx.objectStore("cashEntries").put(entry);
				}
				for (const log of snapshot.transactionLogs) {
					await tx.objectStore("transactionLogs").put(log);
				}
				await tx.objectStore("preferences").put({
					key: PREFERENCE_KEY,
					value: snapshot.preferences,
				});
				await tx.done;
				return { ok: true, data: undefined };
			} catch (error) {
				return toStorageError(error, "Gagal memperbarui snapshot data di IndexedDB");
			}
		},

		async savePreferences(preferences): Promise<Result<void>> {
			try {
				const db = await getDb();
				await db.put("preferences", { key: PREFERENCE_KEY, value: preferences });
				return { ok: true, data: undefined };
			} catch (error) {
				return toStorageError(error, "Gagal menyimpan preferensi tampilan");
			}
		},

		async clearAll(): Promise<Result<void>> {
			try {
				const db = await getDb();
				const tx = db.transaction(
					["students", "cashEntries", "transactionLogs", "preferences"],
					"readwrite",
				);
				await tx.objectStore("students").clear();
				await tx.objectStore("cashEntries").clear();
				await tx.objectStore("transactionLogs").clear();
				await tx.objectStore("preferences").clear();
				await tx.done;
				return { ok: true, data: undefined };
			} catch (error) {
				return toStorageError(error, "Gagal menghapus semua data dari IndexedDB");
			}
		},
	};
}
