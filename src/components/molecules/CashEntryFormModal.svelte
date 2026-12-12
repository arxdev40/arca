<script lang="ts">
	import { X } from '@lucide/svelte'
	import { cubicOut } from 'svelte/easing'
	import { fade, scale } from 'svelte/transition'
	import { formatThousandDots, getTodayIsoDate } from '../../lib/core/format'
	import { motionDuration } from '../../lib/core/motion'
	import type { CashFieldErrors } from '../../lib/core/types'
	import { validateCashDraft, validateCashField } from '../../lib/core/validation'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'
	import Button from '../atoms/Button.svelte'
	import DatePicker from '../atoms/DatePicker.svelte'
	import Input from '../atoms/Input.svelte'

	const treasury = getTreasuryContext()

	let title = $state('')
	let amount = $state('')
	let date = $state(getTodayIsoDate())
	let touched = $state<{ title: boolean; amount: boolean; date: boolean }>({
		title: false,
		amount: false,
		date: false,
	})
	let submitting = $state(false)
	let dialogRef = $state<HTMLDivElement | null>(null)

	$effect(() => {
		if (treasury.cashModalOpen) {
			title = treasury.editingCashEntry?.title ?? ''
			amount = treasury.editingCashEntry
				? formatThousandDots(String(treasury.editingCashEntry.amount))
				: ''
			date = treasury.editingCashEntry?.date ?? getTodayIsoDate()
			touched = { title: false, amount: false, date: false }
			submitting = false
			queueMicrotask(() => {
				dialogRef?.querySelector<HTMLInputElement>('input')?.focus()
			})
		}
	})

	const liveErrors = $derived.by<CashFieldErrors>(() => ({
		title: touched.title ? validateCashField('title', title) : undefined,
		amount: touched.amount ? validateCashField('amount', amount) : undefined,
		date: touched.date ? validateCashField('date', date) : undefined,
	}))

	const canSubmit = $derived(validateCashDraft({ title, amount, date }).valid)

	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault()
		touched = { title: true, amount: true, date: true }
		if (!canSubmit || submitting) {
			return
		}
		submitting = true
		await treasury.submitCashForm({ title, amount, date })
		submitting = false
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape' && treasury.cashModalOpen) {
			treasury.closeCashModal()
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if treasury.cashModalOpen && treasury.cashModalStudent}
	<div
		transition:fade={{ duration: motionDuration(150), easing: cubicOut }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4"
		role="presentation"
		onclick={(event) => {
			if (event.target === event.currentTarget) {
				treasury.closeCashModal()
			}
		}}
	>
		<div
			bind:this={dialogRef}
			transition:scale={{ start: 0.96, duration: motionDuration(200), easing: cubicOut }}
			role="dialog"
			aria-modal="true"
			aria-labelledby="cash-modal-title"
			class="w-full max-w-md rounded-[12px] border border-card-border bg-canvas p-6"
		>
			<div class="flex items-start justify-between gap-4">
				<div>
					<h2 id="cash-modal-title" class="text-[22px] text-ink">
						{treasury.editingCashEntry ? 'Ubah Sub-Data Kas' : 'Catat Setoran Kas'}
					</h2>
					<p class="mt-1 text-[14px] text-ink-muted">
						{treasury.cashModalStudent.name} ({treasury.cashModalStudent.nim})
					</p>
				</div>
				<button
					type="button"
					aria-label="Tutup dialog kas"
					onclick={() => treasury.closeCashModal()}
					class="flex h-11 w-11 items-center justify-center rounded-[6px] text-ink-muted hover:bg-stone hover:text-ink focus-visible:outline-2 focus-visible:outline-ink cursor-pointer"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<form onsubmit={handleSubmit} class="mt-5 space-y-4" novalidate>
				<Input
					id="cash-title"
					label="Nama Kas / Iuran"
					placeholder="Contoh: Kas Minggu 1"
					bind:value={title}
					oninput={() => (touched.title = true)}
					error={liveErrors.title}
				/>

				<Input
					id="cash-amount"
					label="Nominal (Rp)"
					placeholder="Contoh: 15.000"
					inputmode="numeric"
					value={amount}
					oninput={(event) => {
						touched.amount = true
						const inputEl = event.currentTarget as HTMLInputElement
						const formatted = formatThousandDots(inputEl.value)
						amount = formatted
						inputEl.value = formatted
					}}
					error={liveErrors.amount}
				/>

				<DatePicker
					id="cash-date"
					label="Tanggal Setoran"
					bind:value={date}
					onchange={() => (touched.date = true)}
					error={liveErrors.date}
				/>

				<div class="flex items-center justify-end gap-3 pt-2">
					<Button variant="soft" onclick={() => treasury.closeCashModal()}>
						Batal
					</Button>
					<Button type="submit" variant="primary" disabled={!canSubmit || submitting}>
						{treasury.editingCashEntry ? 'Simpan Perubahan' : 'Simpan Kas'}
					</Button>
				</div>
			</form>
		</div>
	</div>
{/if}
