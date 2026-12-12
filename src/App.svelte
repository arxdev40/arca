<script lang="ts">
	import AOS from 'aos'
	import 'aos/dist/aos.css'
	import gsap from 'gsap'
	import { untrack } from 'svelte'
	import { MetaTags } from 'svelte-meta-tags'
	import ScrollTopFab from './components/atoms/ScrollTopFab.svelte'
	import BalanceSummaryCard from './components/molecules/BalanceSummaryCard.svelte'
	import CashEntryFormModal from './components/molecules/CashEntryFormModal.svelte'
	import ConfirmDeleteModal from './components/molecules/ConfirmDeleteModal.svelte'
	import ImportPreviewModal from './components/molecules/ImportPreviewModal.svelte'
	import StudentFormModal from './components/molecules/StudentFormModal.svelte'
	import ToastBanner from './components/molecules/ToastBanner.svelte'
	import AppFooter from './components/organisms/AppFooter.svelte'
	import AppHeader from './components/organisms/AppHeader.svelte'
	import FilterToolbar from './components/organisms/FilterToolbar.svelte'
	import NotFoundView from './components/organisms/NotFoundView.svelte'
	import StudentLedgerList from './components/organisms/StudentLedgerList.svelte'
	import TransactionHistoryPanel from './components/organisms/TransactionHistoryPanel.svelte'
	import { setTreasuryContext, TreasuryController } from './lib/state/treasury.svelte'
	import type { TreasuryStorageAdapter } from './lib/storage/storageAdapter'

	interface Props {
		adapter?: TreasuryStorageAdapter
	}

	let { adapter }: Props = $props()

	const treasury = setTreasuryContext(new TreasuryController(untrack(() => adapter)))

	let mainRef = $state<HTMLElement | null>(null)
	let currentHash = $state(typeof window !== 'undefined' ? window.location.hash : '')

	const validHashes = new Set([
		'',
		'#',
		'#/',
		'#ringkasan-saldo',
		'#daftar-mahasiswa',
		'#riwayat-transaksi',
	])

	const isNotFound = $derived(!validHashes.has(currentHash))

	$effect(() => {
		void treasury.init()
	})

	$effect(() => {
		function syncHash(): void {
			currentHash = window.location.hash
		}
		window.addEventListener('hashchange', syncHash)

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
		if (!reducedMotion) {
			AOS.init({
				duration: 420,
				easing: 'ease-out',
				once: true,
			})
			if (mainRef) {
				gsap.from(mainRef, {
					opacity: 0,
					y: 12,
					duration: 0.35,
					ease: 'power2.out',
					clearProps: 'transform,opacity',
				})
				const staggerItems = mainRef.querySelectorAll('[data-animate="stagger"]')
				if (staggerItems.length > 0) {
					gsap.from(staggerItems, {
						opacity: 0,
						y: 10,
						duration: 0.35,
						stagger: 0.06,
						delay: 0.08,
						ease: 'power3.out',
						clearProps: 'transform,opacity',
					})
				}
			}
		}

		return () => {
			window.removeEventListener('hashchange', syncHash)
		}
	})

	function returnHome(): void {
		window.location.hash = '#/'
	}
</script>

<MetaTags
	title="Arca — Catatan Kas Kelas"
	description="Aplikasi catatan kas kelas offline-first untuk mengelola data mahasiswa, setoran kas, saldo, riwayat transaksi, dan ekspor laporan."
	openGraph={{
		type: 'website',
		title: 'Arca — Catatan Kas Kelas',
		description:
			'Aplikasi catatan kas kelas offline-first untuk mengelola data mahasiswa, setoran kas, saldo, riwayat transaksi, dan ekspor laporan.',
		images: [
			{
				url: './og-image.png',
				width: 1200,
				height: 630,
				alt: 'Arca — Catatan Kas Kelas',
			},
		],
	}}
/>

<div class="flex min-h-screen flex-col bg-canvas text-ink">
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[6px] focus:bg-lime focus:px-4 focus:py-2 focus:text-on-lime"
	>
		Lewati ke konten utama
	</a>

	<AppHeader />

	<main
		id="main-content"
		bind:this={mainRef}
		class="mx-auto w-full max-w-[1312px] flex-1 space-y-10 px-4 py-8 sm:px-6 lg:px-8"
	>
		{#if isNotFound}
			<NotFoundView onReturnHome={returnHome} />
		{:else}
			<BalanceSummaryCard />
			<FilterToolbar />
			<StudentLedgerList />
			<TransactionHistoryPanel />
		{/if}
	</main>

	<AppFooter />
	<ScrollTopFab />
	<StudentFormModal />
	<CashEntryFormModal />
	<ConfirmDeleteModal />
	<ImportPreviewModal />
	<ToastBanner />
</div>
