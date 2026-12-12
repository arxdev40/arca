<script lang="ts">
	import { ArrowUp } from '@lucide/svelte'
	import { cubicOut } from 'svelte/easing'
	import { fly } from 'svelte/transition'
	import { motionDuration, prefersReducedMotion } from '../../lib/core/motion'

	let visible = $state(false)

	$effect(() => {
		function onScroll(): void {
			visible = window.scrollY > 280
		}
		onScroll()
		window.addEventListener('scroll', onScroll, { passive: true })
		return () => {
			window.removeEventListener('scroll', onScroll)
		}
	})

	function scrollToTop(): void {
		window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
	}
</script>

{#if visible}
	<button
		type="button"
		aria-label="Kembali ke atas halaman"
		transition:fly={{ y: 12, duration: motionDuration(180), easing: cubicOut }}
		onclick={scrollToTop}
		class="fixed right-5 bottom-5 z-40 flex h-12 w-12 items-center justify-center rounded-[8px] border border-hairline bg-charcoal text-on-charcoal transition-transform duration-150 ease-out hover:bg-ink active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink cursor-pointer"
	>
		<ArrowUp class="h-5 w-5" />
	</button>
{/if}
