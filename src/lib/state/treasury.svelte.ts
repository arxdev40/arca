import { getContext, setContext } from "svelte";
import { formatRupiah, getExportTimestamp } from "../core/format";
import { buildStudentSummaries, queryStudentSummaries, queryTransactionLogs } from "../core/query";
import type {
	ArcaExportPayload,
	BalanceSummary,
	CashEntry,
	CashEntryDraft,
	ImportMode,
	ImportValidationReport,
	SortDirection,
	Student,
	StudentDraft,
	StudentFilter,
	StudentSortField,
	StudentSummary,
	TransactionFilter,
	TransactionLog,
} from "../core/types";
import {
	computeBalanceSummary,
	createCashEntry,
	removeCashEntry,
	updateCashEntry,
} from "../features/cashEntries";
import { createStudent, removeStudentCascade, updateStudent } from "../features/students";
import {
	buildMinifiedJsonExport,
	buildSemicolonCsvReport,
	executeImport,
	parseAndValidateImportJson,
} from "../features/transfer";
import { createIndexedDbStorageAdapter } from "../storage/indexedDbAdapter";
import type { TreasuryStorageAdapter } from "../storage/storageAdapter";

const TREASURY_CONTEXT_KEY = Symbol("arca-treasury-context");

export interface ToastMessage {
	id: number;
	tone: "success" | "error" | "info";
	text: string;
}

export type DeleteTarget =
	| { kind: "student"; student: Student; entryCount: number; totalCash: number }
	| { kind: "cash"; student: Student; entry: CashEntry }
	| { kind: "all"; studentCount: number; entryCount: number; totalBalance: number };

export class TreasuryController {
	private adapter: TreasuryStorageAdapter;

	students = $state<Student[]>([]);
	cashEntries = $state<CashEntry[]>([]);
	transactionLogs = $state<TransactionLog[]>([]);
	isPrivacyMasked = $state(false);
	isLoading = $state(true);
	expandedStudentIds = $state<string[]>([]);

	searchQuery = $state("");
	studentFilter = $state<StudentFilter>("all");
	sortField = $state<StudentSortField>("name");
	sortDirection = $state<SortDirection>("asc");

	historySearch = $state("");
	historyFilter = $state<TransactionFilter>("all");

	toast = $state<ToastMessage | null>(null);
	private toastCounter = 0;

	studentModalOpen = $state(false);
	editingStudent = $state<Student | null>(null);

	cashModalOpen = $state(false);
	cashModalStudent = $state<Student | null>(null);
	editingCashEntry = $state<CashEntry | null>(null);

	deleteTarget = $state<DeleteTarget | null>(null);
	importReport = $state<ImportValidationReport | null>(null);

	balanceSummary = $derived<BalanceSummary>(
		computeBalanceSummary(this.students, this.cashEntries),
	);

	allSummaries = $derived<StudentSummary[]>(
		buildStudentSummaries(this.students, this.cashEntries),
	);

	visibleSummaries = $derived<StudentSummary[]>(
		queryStudentSummaries(
			this.allSummaries,
			this.searchQuery,
			this.studentFilter,
			this.sortField,
			this.sortDirection,
		),
	);

	visibleLogs = $derived<TransactionLog[]>(
		queryTransactionLogs(this.transactionLogs, this.historySearch, this.historyFilter),
	);

	constructor(adapter: TreasuryStorageAdapter = createIndexedDbStorageAdapter()) {
		this.adapter = adapter;
	}

	async init(): Promise<void> {
		this.isLoading = true;
		try {
			const loaded = await this.adapter.loadAll();
			if (loaded.ok) {
				this.students = loaded.data.students;
				this.cashEntries = loaded.data.cashEntries;
				this.transactionLogs = loaded.data.transactionLogs;
				this.isPrivacyMasked = loaded.data.preferences.isPrivacyMasked;
			} else {
				this.showToast("error", loaded.error.message);
			}
		} catch (error) {
			this.showToast(
				"error",
				error instanceof Error ? error.message : "Gagal memuat data kas.",
			);
		} finally {
			this.isLoading = false;
		}
	}

	showToast(tone: ToastMessage["tone"], text: string): void {
		this.toastCounter += 1;
		const id = this.toastCounter;
		this.toast = { id, tone, text };
		setTimeout(() => {
			if (this.toast?.id === id) {
				this.toast = null;
			}
		}, 4500);
	}

	dismissToast(): void {
		this.toast = null;
	}

	formatAmount(amount: number): string {
		return formatRupiah(amount, this.isPrivacyMasked);
	}

	async togglePrivacyMask(): Promise<void> {
		const next = !this.isPrivacyMasked;
		this.isPrivacyMasked = next;
		const saved = await this.adapter.savePreferences({ isPrivacyMasked: next });
		if (!saved.ok) {
			this.showToast("error", saved.error.message);
			return;
		}
		this.showToast("info", next ? "Privasi angka diaktifkan." : "Privasi angka dimatikan.");
	}

	isExpanded(studentId: string): boolean {
		return this.expandedStudentIds.includes(studentId);
	}

	toggleExpanded(studentId: string): void {
		if (this.isExpanded(studentId)) {
			this.expandedStudentIds = this.expandedStudentIds.filter((id) => id !== studentId);
		} else {
			this.expandedStudentIds = [...this.expandedStudentIds, studentId];
		}
	}

	expandAll(): void {
		this.expandedStudentIds = this.visibleSummaries.map((item) => item.student.id);
	}

	collapseAll(): void {
		this.expandedStudentIds = [];
	}

	openAddStudentModal(): void {
		this.editingStudent = null;
		this.studentModalOpen = true;
	}

	openEditStudentModal(student: Student): void {
		this.editingStudent = student;
		this.studentModalOpen = true;
	}

	closeStudentModal(): void {
		this.studentModalOpen = false;
		this.editingStudent = null;
	}

	async submitStudentForm(draft: StudentDraft): Promise<boolean> {
		if (this.editingStudent) {
			const updated = await updateStudent(
				this.adapter,
				this.students,
				this.editingStudent.id,
				draft,
			);
			if (!updated.ok) {
				this.showToast("error", updated.error.message);
				return false;
			}
			this.students = this.students.map((item) =>
				item.id === updated.data.student.id ? updated.data.student : item,
			);
			this.transactionLogs = [updated.data.log, ...this.transactionLogs];
			this.showToast("success", `Data ${updated.data.student.name} diperbarui.`);
			this.closeStudentModal();
			return true;
		}

		const created = await createStudent(this.adapter, this.students, draft);
		if (!created.ok) {
			this.showToast("error", created.error.message);
			return false;
		}
		this.students = [...this.students, created.data.student];
		this.transactionLogs = [created.data.log, ...this.transactionLogs];
		this.expandedStudentIds = [...this.expandedStudentIds, created.data.student.id];
		this.showToast("success", `Mahasiswa ${created.data.student.name} ditambahkan.`);
		this.closeStudentModal();
		return true;
	}

	openAddCashModal(student: Student): void {
		this.cashModalStudent = student;
		this.editingCashEntry = null;
		this.cashModalOpen = true;
	}

	openEditCashModal(student: Student, entry: CashEntry): void {
		this.cashModalStudent = student;
		this.editingCashEntry = entry;
		this.cashModalOpen = true;
	}

	closeCashModal(): void {
		this.cashModalOpen = false;
		this.cashModalStudent = null;
		this.editingCashEntry = null;
	}

	async submitCashForm(draft: CashEntryDraft): Promise<boolean> {
		const student = this.cashModalStudent;
		if (!student) {
			return false;
		}

		if (this.editingCashEntry) {
			const updated = await updateCashEntry(
				this.adapter,
				student,
				this.cashEntries,
				this.editingCashEntry.id,
				draft,
			);
			if (!updated.ok) {
				this.showToast("error", updated.error.message);
				return false;
			}
			this.cashEntries = this.cashEntries.map((item) =>
				item.id === updated.data.entry.id ? updated.data.entry : item,
			);
			this.transactionLogs = [updated.data.log, ...this.transactionLogs];
			this.showToast("success", `Kas "${updated.data.entry.title}" diperbarui.`);
			this.closeCashModal();
			return true;
		}

		const created = await createCashEntry(this.adapter, student, draft);
		if (!created.ok) {
			this.showToast("error", created.error.message);
			return false;
		}
		this.cashEntries = [...this.cashEntries, created.data.entry];
		this.transactionLogs = [created.data.log, ...this.transactionLogs];
		if (!this.isExpanded(student.id)) {
			this.expandedStudentIds = [...this.expandedStudentIds, student.id];
		}
		this.showToast("success", `Kas "${created.data.entry.title}" dicatat.`);
		this.closeCashModal();
		return true;
	}

	requestDeleteStudent(summary: StudentSummary): void {
		this.deleteTarget = {
			kind: "student",
			student: summary.student,
			entryCount: summary.entryCount,
			totalCash: summary.totalCash,
		};
	}

	requestDeleteCash(student: Student, entry: CashEntry): void {
		this.deleteTarget = {
			kind: "cash",
			student,
			entry,
		};
	}

	requestClearAllStorage(): void {
		this.deleteTarget = {
			kind: "all",
			studentCount: this.students.length,
			entryCount: this.cashEntries.length,
			totalBalance: this.balanceSummary.totalBalance,
		};
	}

	cancelDelete(): void {
		this.deleteTarget = null;
	}

	async confirmDelete(): Promise<void> {
		const target = this.deleteTarget;
		if (!target) {
			return;
		}

		if (target.kind === "all") {
			const cleared = await this.adapter.clearAll();
			if (!cleared.ok) {
				this.showToast("error", cleared.error.message);
				return;
			}
			this.students = [];
			this.cashEntries = [];
			this.transactionLogs = [];
			this.expandedStudentIds = [];
			this.isPrivacyMasked = false;
			this.searchQuery = "";
			this.studentFilter = "all";
			this.historySearch = "";
			this.historyFilter = "all";
			this.deleteTarget = null;
			this.showToast("success", "Seluruh data penyimpanan berhasil dihapus.");
			return;
		}

		if (target.kind === "student") {
			const removed = await removeStudentCascade(
				this.adapter,
				this.students,
				this.cashEntries,
				target.student.id,
			);
			if (!removed.ok) {
				this.showToast("error", removed.error.message);
				return;
			}
			this.students = this.students.filter((item) => item.id !== target.student.id);
			this.cashEntries = this.cashEntries.filter(
				(item) => item.studentId !== target.student.id,
			);
			this.expandedStudentIds = this.expandedStudentIds.filter(
				(id) => id !== target.student.id,
			);
			this.transactionLogs = [removed.data.log, ...this.transactionLogs];
			this.deleteTarget = null;
			this.showToast("success", `Mahasiswa ${target.student.name} berhasil dihapus.`);
			return;
		}

		const removedCash = await removeCashEntry(
			this.adapter,
			target.student,
			this.cashEntries,
			target.entry.id,
		);
		if (!removedCash.ok) {
			this.showToast("error", removedCash.error.message);
			return;
		}
		this.cashEntries = this.cashEntries.filter((item) => item.id !== target.entry.id);
		this.transactionLogs = [removedCash.data.log, ...this.transactionLogs];
		this.deleteTarget = null;
		this.showToast("success", `Kas "${target.entry.title}" dihapus.`);
	}

	getMinifiedJsonString(): string {
		return buildMinifiedJsonExport(this.students, this.cashEntries, this.transactionLogs);
	}

	getSemicolonCsvString(): string {
		return buildSemicolonCsvReport(this.students, this.cashEntries);
	}

	downloadFile(filename: string, content: string, mimeType: string): void {
		try {
			const blob = new Blob([content], { type: mimeType });
			const url = URL.createObjectURL(blob);
			const anchor = document.createElement("a");
			anchor.href = url;
			anchor.download = filename;
			document.body.appendChild(anchor);
			anchor.click();
			anchor.remove();
			URL.revokeObjectURL(url);
			this.showToast("success", `Berhasil mengunduh ${filename}.`);
		} catch (error) {
			this.showToast(
				"error",
				error instanceof Error ? error.message : "Gagal mengunduh file laporan.",
			);
		}
	}

	exportJsonMinified(): void {
		const content = this.getMinifiedJsonString();
		const filename = `arca-kas-${getExportTimestamp()}.json`;
		this.downloadFile(filename, content, "application/json;charset=utf-8");
	}

	exportCsvSemicolon(): void {
		const content = this.getSemicolonCsvString();
		const filename = `arca-laporan-kas-${getExportTimestamp()}.csv`;
		this.downloadFile(filename, content, "text/csv;charset=utf-8");
	}

	inspectImportJsonText(rawText: string): void {
		this.importReport = parseAndValidateImportJson(rawText);
	}

	closeImportModal(): void {
		this.importReport = null;
	}

	async confirmImport(mode: ImportMode): Promise<void> {
		const report = this.importReport;
		if (!report?.valid || !report.payload) {
			return;
		}
		const payload: ArcaExportPayload = report.payload;
		const result = await executeImport(
			this.adapter,
			{
				students: this.students,
				cashEntries: this.cashEntries,
				transactionLogs: this.transactionLogs,
				preferences: { isPrivacyMasked: this.isPrivacyMasked },
			},
			payload,
			mode,
			{ isPrivacyMasked: this.isPrivacyMasked },
		);
		if (!result.ok) {
			this.showToast("error", result.error.message);
			return;
		}
		this.students = result.data.students;
		this.cashEntries = result.data.cashEntries;
		this.transactionLogs = result.data.transactionLogs;
		this.importReport = null;
		this.showToast(
			"success",
			mode === "replace"
				? "Impor JSON (Timpa) berhasil diterapkan."
				: "Impor JSON (Gabung) berhasil diterapkan.",
		);
	}
}

export function setTreasuryContext(controller: TreasuryController): TreasuryController {
	return setContext(TREASURY_CONTEXT_KEY, controller);
}

export function getTreasuryContext(): TreasuryController {
	return getContext<TreasuryController>(TREASURY_CONTEXT_KEY);
}
