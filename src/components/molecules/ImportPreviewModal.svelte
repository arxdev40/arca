<script lang="ts">
	import { FileCheck2, FileWarning, X } from '@lucide/svelte'
	import { cubicOut } from 'svelte/easing'
	import { fade, scale } from 'svelte/transition'
	import { motionDuration } from '../../lib/core/motion'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'
	import Button from '../atoms/Button.svelte'

	const treasury = getTreasuryContext()

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape' && treasury.importReport) {
			treasury.closeImportModal()
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if treasury.importReport}
	<div
		transition:fade={{ duration: motionDuration(150), easing: cubicOut }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4"
		role="presentation"
		onclick={(event) => {
			if (event.target === event.currentTarget) {
				treasury.closeImportModal()
			}
		}}
	>
		<div
			transition:scale={{ start: 0.96, duration: motionDuration(200), easing: cubicOut }}
			role="dialog"
			aria-modal="true"
			aria-labelledby="import-modal-title"
			class="w-full max-w-lg rounded-[12px] border border-card-border bg-canvas p-6"
		>
			<div class="flex items-start justify-between gap-4">
				<div class="flex items-center gap-3">
					{#if treasury.importReport.valid}
						<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-success-bg text-success">
							<FileCheck2 class="h-5 w-5" />
						</span>
					{:else}
						<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-danger-bg text-danger">
							<FileWarning class="h-5 w-5" />
						</span>
					{/if}
					<div>
						<h2 id="import-modal-title" class="text-[20px] text-ink">
							{treasury.importReport.valid
								? 'Konfirmasi Impor JSON'
								: 'Validasi Impor JSON Gagal'}
						</h2>
						<p class="text-[13px] text-ink-muted">
							Pemeriksaan skema dan validasi regex selesai dijalankan.
						</p>
					</div>
				</div>
				<button
					type="button"
					aria-label="Tutup dialog impor"
					onclick={() => treasury.closeImportModal()}
					class="flex h-11 w-11 items-center justify-center rounded-[6px] text-ink-muted hover:bg-stone hover:text-ink cursor-pointer"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			{#if treasury.importReport.valid}
				<div class="mt-5 rounded-[10px] border border-card-border bg-stone p-4 space-y-2 text-[14px]">
					<div class="flex justify-between">
						<span class="text-ink-muted">Jumlah Mahasiswa</span>
						<span class="text-ink tabular-nums">{treasury.importReport.studentCount}</span>
					</div>
					<div class="flex justify-between">
						<span class="text-ink-muted">Jumlah Sub-Data Kas</span>
						<span class="text-ink tabular-nums">{treasury.importReport.cashEntryCount}</span>
					</div>
					<div class="flex justify-between border-t border-hairline pt-2">
						<span class="text-ink-muted">Total Nominal Impor</span>
						<span class="text-ink tabular-nums">
							{treasury.formatAmount(treasury.importReport.totalAmount)}
						</span>
					</div>
				</div>

				<p class="mt-4 text-[14px] text-ink-muted">
					Pilih cara menerapkan data impor: <strong class="font-normal text-ink">Gabung</strong> memperbarui mahasiswa berdasarkan NIM yang sama dan menambah data baru; <strong class="font-normal text-ink">Timpa</strong> mengganti seluruh data saat ini.
				</p>

				<div class="mt-6 flex flex-wrap items-center justify-end gap-3">
					<Button variant="soft" onclick={() => treasury.closeImportModal()}>
						Batal
					</Button>
					<Button variant="dark" onclick={() => treasury.confirmImport('replace')}>
						Timpa Semua Data
					</Button>
					<Button variant="primary" onclick={() => treasury.confirmImport('merge')}>
						Gabung Berdasarkan NIM
					</Button>
				</div>
			{:else}
				<ul class="mt-4 max-h-56 space-y-1.5 overflow-auto rounded-[8px] border border-danger-border bg-danger-bg p-3 text-[13px] text-danger">
					{#each treasury.importReport.errors as err, index (index)}
						<li>{err}</li>
					{/each}
				</ul>
				<div class="mt-6 flex justify-end">
					<Button variant="dark" onclick={() => treasury.closeImportModal()}>
						Tutup
					</Button>
				</div>
			{/if}
		</div>
	</div>
{/if}
