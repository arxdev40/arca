<script lang="ts">
	import Button from '../atoms/Button.svelte'

	interface Props {
		onReturnHome: () => void
	}

	let { onReturnHome }: Props = $props()
</script>

<section
	aria-labelledby="not-found-heading"
	class="mx-auto my-12 max-w-lg rounded-[12px] border border-card-border bg-stone p-8 text-center"
>
	<p class="text-[11px] uppercase tracking-[0.5px] text-ink-muted">404</p>
	<h1 id="not-found-heading" class="mt-2 text-[28px] text-ink">
		Halaman tidak ditemukan
	</h1>
	<p class="mt-2 text-[15px] text-ink-muted">
		Rute yang Anda buka tidak tersedia di Arca. Kembali ke halaman utama untuk mengelola catatan kas kelas.
	</p>
	<div class="mt-6 flex justify-center">
		<Button variant="primary" onclick={onReturnHome}>
			Kembali ke Beranda
		</Button>
	</div>
</section>
