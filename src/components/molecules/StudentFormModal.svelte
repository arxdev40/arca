<script lang="ts">
	import { X } from '@lucide/svelte'
	import { cubicOut } from 'svelte/easing'
	import { fade, scale } from 'svelte/transition'
	import { motionDuration } from '../../lib/core/motion'
	import type { StudentFieldErrors } from '../../lib/core/types'
	import { validateStudentDraft, validateStudentField } from '../../lib/core/validation'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'
	import Button from '../atoms/Button.svelte'
	import Input from '../atoms/Input.svelte'

	const treasury = getTreasuryContext()

	let nim = $state('')
	let name = $state('')
	let contact = $state('')
	let touched = $state<{ nim: boolean; name: boolean; contact: boolean }>({
		nim: false,
		name: false,
		contact: false,
	})
	let submitting = $state(false)
	let dialogRef = $state<HTMLDivElement | null>(null)

	$effect(() => {
		if (treasury.studentModalOpen) {
			nim = treasury.editingStudent?.nim ?? ''
			name = treasury.editingStudent?.name ?? ''
			contact = treasury.editingStudent?.contact ?? ''
			touched = { nim: false, name: false, contact: false }
			submitting = false
			queueMicrotask(() => {
				dialogRef?.querySelector<HTMLInputElement>('input')?.focus()
			})
		}
	})

	const liveErrors = $derived.by<StudentFieldErrors>(() => {
		const editingId = treasury.editingStudent?.id
		return {
			nim: touched.nim
				? validateStudentField('nim', nim, treasury.students, editingId)
				: undefined,
			name: touched.name
				? validateStudentField('name', name, treasury.students, editingId)
				: undefined,
			contact: touched.contact
				? validateStudentField('contact', contact, treasury.students, editingId)
				: undefined,
		}
	})

	const isNimValid = $derived(
		!validateStudentField('nim', nim, treasury.students, treasury.editingStudent?.id),
	)

	const canSubmit = $derived(
		validateStudentDraft(
			{ nim, name, contact },
			treasury.students,
			treasury.editingStudent?.id,
		).valid,
	)

	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault()
		touched = { nim: true, name: true, contact: true }
		if (!canSubmit || submitting) {
			return
		}
		submitting = true
		await treasury.submitStudentForm({ nim, name, contact })
		submitting = false
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape' && treasury.studentModalOpen) {
			treasury.closeStudentModal()
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if treasury.studentModalOpen}
	<div
		transition:fade={{ duration: motionDuration(150), easing: cubicOut }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4"
		role="presentation"
		onclick={(event) => {
			if (event.target === event.currentTarget) {
				treasury.closeStudentModal()
			}
		}}
	>
		<div
			bind:this={dialogRef}
			transition:scale={{ start: 0.96, duration: motionDuration(200), easing: cubicOut }}
			role="dialog"
			aria-modal="true"
			aria-labelledby="student-modal-title"
			class="w-full max-w-md rounded-[12px] border border-card-border bg-canvas p-6"
		>
			<div class="flex items-start justify-between gap-4">
				<div>
					<h2 id="student-modal-title" class="text-[22px] text-ink">
						{treasury.editingStudent ? 'Ubah Data Mahasiswa' : 'Tambah Mahasiswa'}
					</h2>
					<p class="mt-1 text-[14px] text-ink-muted">
						NIM wajib berupa angka tepat 12 digit.
					</p>
				</div>
				<button
					type="button"
					aria-label="Tutup dialog mahasiswa"
					onclick={() => treasury.closeStudentModal()}
					class="flex h-11 w-11 items-center justify-center rounded-[6px] text-ink-muted hover:bg-stone hover:text-ink focus-visible:outline-2 focus-visible:outline-ink cursor-pointer"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<form onsubmit={handleSubmit} class="mt-5 space-y-4" novalidate>
				<Input
					id="student-nim"
					label="NIM (12 Digit Angka)"
					placeholder="Contoh: 240101010001"
					inputmode="numeric"
					maxlength={12}
					bind:value={nim}
					oninput={() => (touched.nim = true)}
					error={liveErrors.nim}
					hint={isNimValid ? '' : 'Hanya angka, tepat 12 digit.'}
				/>

				<Input
					id="student-name"
					label="Nama Lengkap"
					placeholder="Contoh: Alya Putri"
					bind:value={name}
					oninput={() => (touched.name = true)}
					error={liveErrors.name}
				/>

				<Input
					id="student-contact"
					label="Kontak (HP Indonesia / Email)"
					placeholder="Contoh: 081234567890 atau nama@kampus.ac.id"
					bind:value={contact}
					oninput={() => (touched.contact = true)}
					error={liveErrors.contact}
				/>

				<div class="flex items-center justify-end gap-3 pt-2">
					<Button variant="soft" onclick={() => treasury.closeStudentModal()}>
						Batal
					</Button>
					<Button type="submit" variant="primary" disabled={!canSubmit || submitting}>
						{treasury.editingStudent ? 'Simpan Perubahan' : 'Simpan Mahasiswa'}
					</Button>
				</div>
			</form>
		</div>
	</div>
{/if}
