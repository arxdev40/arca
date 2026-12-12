<script lang="ts">
	import {
		Download,
		Eye,
		EyeOff,
		FileSpreadsheet,
		Landmark,
		Menu,
		Trash2,
		Upload,
		X,
	} from '@lucide/svelte'
	import { cubicOut } from 'svelte/easing'
	import { slide } from 'svelte/transition'
	import { motionDuration } from '../../lib/core/motion'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'
	import Button from '../atoms/Button.svelte'

	const treasury = getTreasuryContext()
	let fileInputRef = $state<HTMLInputElement | null>(null)
	let mobileMenuOpen = $state(false)

	const hasAnyStorageData = $derived(
		treasury.students.length > 0 ||
			treasury.cashEntries.length > 0 ||
			treasury.transactionLogs.length > 0,
	)

	async function handleFileChange(event: Event): Promise<void> {
		const target = event.currentTarget
		if (!(target instanceof HTMLInputElement)) {
			return
		}
		const file = target.files?.[0]
		target.value = ''
		if (!file) {
			return
		}
		if (file.size > 5 * 1024 * 1024) {
			treasury.showToast('error', 'Ukuran file JSON melebihi batas 5 MB.')
			return
		}
		try {
			const text = await file.text()
			treasury.inspectImportJsonText(text)
			mobileMenuOpen = false
		} catch (error) {
			treasury.showToast(
				'error',
				error instanceof Error ? error.message : 'Gagal membaca file JSON.',
			)
		}
	}

	function handleMobileNavClick(): void {
		mobileMenuOpen = false
	}
</script>

<header class="sticky top-0 z-30 border-b border-hairline-soft bg-canvas/95 backdrop-blur-xs">
	<div class="mx-auto flex max-w-[1312px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
		<div class="flex items-center gap-7">
			<a
				href="#/"
				class="inline-flex items-center gap-2.5 text-[22px] font-semibold tracking-[-0.02em] text-ink no-underline transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
			>
				<span class="flex h-9 w-9 items-center justify-center rounded-[8px] bg-charcoal text-lime">
					<Landmark class="h-5 w-5" strokeWidth={2} />
				</span>
				<span>Arca</span>
			</a>

			<nav aria-label="Navigasi cepat" class="hidden lg:flex items-center gap-6 text-[14px] text-ink-muted">
				<a href="#ringkasan-saldo" class="hover:text-ink transition-colors duration-150">Saldo</a>
				<a href="#daftar-mahasiswa" class="hover:text-ink transition-colors duration-150">
					Mahasiswa & Kas
				</a>
				<a href="#riwayat-transaksi" class="hover:text-ink transition-colors duration-150">Riwayat</a>
			</nav>
		</div>

		<div class="flex items-center gap-2 lg:gap-2.5">
			<Button
				variant="soft"
				size="sm"
				aria-pressed={treasury.isPrivacyMasked}
				onclick={() => treasury.togglePrivacyMask()}
			>
				{#if treasury.isPrivacyMasked}
					<Eye class="h-4 w-4" />
					<span class="hidden sm:inline">Tampilkan Angka</span>
					<span class="sm:hidden">Tampilkan</span>
				{:else}
					<EyeOff class="h-4 w-4" />
					<span class="hidden sm:inline">Privasi Angka</span>
					<span class="sm:hidden">Privasi</span>
				{/if}
			</Button>

			<div class="hidden lg:flex items-center gap-2.5">
				<Button variant="soft" size="sm" onclick={() => treasury.exportJsonMinified()}>
					<Download class="h-4 w-4" />
					<span>Ekspor JSON</span>
				</Button>

				<Button variant="soft" size="sm" onclick={() => treasury.exportCsvSemicolon()}>
					<FileSpreadsheet class="h-4 w-4" />
					<span>Laporan CSV</span>
				</Button>

				<Button variant="dark" size="sm" onclick={() => fileInputRef?.click()}>
					<Upload class="h-4 w-4" />
					<span>Impor JSON</span>
				</Button>

				<Button
					variant="soft"
					size="sm"
					disabled={!hasAnyStorageData}
					onclick={() => treasury.requestClearAllStorage()}
				>
					<Trash2 class="h-4 w-4 text-danger" />
					<span class="text-danger">Hapus Semua</span>
				</Button>
			</div>

			<button
				type="button"
				aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
				aria-expanded={mobileMenuOpen}
				aria-controls="mobile-nav-drawer"
				onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
				class="flex h-11 w-11 items-center justify-center rounded-[6px] border border-card-border bg-stone text-ink transition-transform duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink cursor-pointer lg:hidden"
			>
				{#if mobileMenuOpen}
					<X class="h-5 w-5" />
				{:else}
					<Menu class="h-5 w-5" />
				{/if}
			</button>
		</div>

		<input
			bind:this={fileInputRef}
			type="file"
			accept=".json,application/json"
			aria-label="Pilih file JSON untuk impor"
			onchange={handleFileChange}
			class="sr-only"
		/>
	</div>

	{#if mobileMenuOpen}
		<div
			id="mobile-nav-drawer"
			transition:slide={{ duration: motionDuration(200), easing: cubicOut }}
			class="border-t border-hairline-soft bg-stone px-4 py-4 sm:px-6 lg:hidden"
		>
			<nav aria-label="Navigasi cepat mobile" class="flex flex-col gap-1 pb-3 border-b border-hairline-soft">
				<a
					href="#ringkasan-saldo"
					onclick={handleMobileNavClick}
					class="flex min-h-[44px] items-center rounded-[6px] px-3 text-[15px] text-ink hover:bg-canvas"
				>
					Saldo
				</a>
				<a
					href="#daftar-mahasiswa"
					onclick={handleMobileNavClick}
					class="flex min-h-[44px] items-center rounded-[6px] px-3 text-[15px] text-ink hover:bg-canvas"
				>
					Mahasiswa & Kas
				</a>
				<a
					href="#riwayat-transaksi"
					onclick={handleMobileNavClick}
					class="flex min-h-[44px] items-center rounded-[6px] px-3 text-[15px] text-ink hover:bg-canvas"
				>
					Riwayat Transaksi
				</a>
			</nav>

			<div class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
				<Button
					variant="soft"
					size="sm"
					class="w-full justify-start bg-canvas"
					onclick={() => {
						treasury.exportJsonMinified()
						mobileMenuOpen = false
					}}
				>
					<Download class="h-4 w-4" />
					<span>Ekspor JSON</span>
				</Button>

				<Button
					variant="soft"
					size="sm"
					class="w-full justify-start bg-canvas"
					onclick={() => {
						treasury.exportCsvSemicolon()
						mobileMenuOpen = false
					}}
				>
					<FileSpreadsheet class="h-4 w-4" />
					<span>Laporan CSV</span>
				</Button>

				<Button
					variant="dark"
					size="sm"
					class="w-full justify-start"
					onclick={() => fileInputRef?.click()}
				>
					<Upload class="h-4 w-4" />
					<span>Impor JSON</span>
				</Button>

				<Button
					variant="soft"
					size="sm"
					disabled={!hasAnyStorageData}
					class="w-full justify-start bg-canvas"
					onclick={() => {
						treasury.requestClearAllStorage()
						mobileMenuOpen = false
					}}
				>
					<Trash2 class="h-4 w-4 text-danger" />
					<span class="text-danger">Hapus Semua Data</span>
				</Button>
			</div>
		</div>
	{/if}
</header>
