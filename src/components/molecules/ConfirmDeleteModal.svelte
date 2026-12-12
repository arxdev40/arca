<script lang="ts">
	import { AlertTriangle, X } from '@lucide/svelte'
	import { cubicOut } from 'svelte/easing'
	import { fade, scale } from 'svelte/transition'
	import { motionDuration } from '../../lib/core/motion'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'
	import Button from '../atoms/Button.svelte'

	const treasury = getTreasuryContext()

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape' && treasury.deleteTarget) {
			treasury.cancelDelete()
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if treasury.deleteTarget}
	<div
		transition:fade={{ duration: motionDuration(150), easing: cubicOut }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4"
		role="presentation"
		onclick={(event) => {
			if (event.target === event.currentTarget) {
				treasury.cancelDelete()
			}
		}}
	>
		<div
			transition:scale={{ start: 0.96, duration: motionDuration(200), easing: cubicOut }}
			role="alertdialog"
			aria-modal="true"
			aria-labelledby="delete-modal-title"
			aria-describedby="delete-modal-desc"
			class="w-full max-w-md rounded-[12px] border border-card-border bg-canvas p-6"
		>
			<div class="flex items-start justify-between gap-4">
				<div class="flex items-center gap-3">
					<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-danger-bg text-danger">
						<AlertTriangle class="h-5 w-5" />
					</span>
					<h2 id="delete-modal-title" class="text-[20px] text-ink">
						{treasury.deleteTarget.kind === 'student'
							? 'Hapus Data Mahasiswa?'
							: treasury.deleteTarget.kind === 'all'
								? 'Hapus Semua Data Storage?'
								: 'Hapus Sub-Data Kas?'}
					</h2>
				</div>
				<button
					type="button"
					aria-label="Tutup konfirmasi hapus"
					onclick={() => treasury.cancelDelete()}
					class="flex h-11 w-11 items-center justify-center rounded-[6px] text-ink-muted hover:bg-stone hover:text-ink cursor-pointer"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<p id="delete-modal-desc" class="mt-4 text-[15px] leading-relaxed text-ink-muted">
				{#if treasury.deleteTarget.kind === 'all'}
					Anda akan menghapus <strong class="font-normal text-ink">seluruh data tersimpan</strong>
					di browser ini:
					<strong class="font-normal text-ink">{treasury.deleteTarget.studentCount} mahasiswa</strong>,
					<strong class="font-normal text-ink">{treasury.deleteTarget.entryCount} catatan kas</strong>
					senilai <strong class="font-normal text-ink tabular-nums">{treasury.formatAmount(treasury.deleteTarget.totalBalance)}</strong>,
					dan seluruh riwayat transaksi. Tindakan ini tidak dapat dibatalkan.
				{:else if treasury.deleteTarget.kind === 'student'}
					Anda akan menghapus <strong class="font-normal text-ink">{treasury.deleteTarget.student.name}</strong>
					({treasury.deleteTarget.student.nim}). Tindakan ini juga menghapus
					<strong class="font-normal text-ink">{treasury.deleteTarget.entryCount} catatan kas</strong>
					senilai <strong class="font-normal text-ink tabular-nums">{treasury.formatAmount(treasury.deleteTarget.totalCash)}</strong>
					dan mencatatnya di riwayat transaksi.
				{:else}
					Anda akan menghapus catatan kas
					<strong class="font-normal text-ink">"{treasury.deleteTarget.entry.title}"</strong>
					senilai <strong class="font-normal text-ink tabular-nums">{treasury.formatAmount(treasury.deleteTarget.entry.amount)}</strong>
					milik {treasury.deleteTarget.student.name}.
				{/if}
			</p>

			<div class="mt-6 flex items-center justify-end gap-3">
				<Button variant="soft" onclick={() => treasury.cancelDelete()}>
					Batal
				</Button>
				<Button variant="danger" onclick={() => treasury.confirmDelete()}>
					Ya, Hapus Permanen
				</Button>
			</div>
		</div>
	</div>
{/if}
