<script lang="ts">
	import { SiGithub } from '@icons-pack/svelte-simple-icons'
</script>

<footer class="mt-16 bg-charcoal text-on-charcoal">
	<div class="mx-auto flex max-w-[1312px] flex-col gap-3 px-4 py-8 text-[14px] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
		<p class="text-on-charcoal-muted">
			Hak Cipta &copy; 2026 Arca. Seluruh hak dilindungi.
		</p>
		<a
			href="https://github.com/arxdev40"
			target="_blank"
			rel="noopener noreferrer"
			class="inline-flex min-h-[44px] items-center gap-2 text-on-charcoal hover:text-lime transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
		>
			<SiGithub size={16} />
			<span>arxdev40</span>
		</a>
	</div>
</footer>
