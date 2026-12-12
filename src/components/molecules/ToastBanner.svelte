<script lang="ts">
	import { CheckCircle2, Info, X, XCircle } from '@lucide/svelte'
	import { cubicOut } from 'svelte/easing'
	import { fly } from 'svelte/transition'
	import { motionDuration } from '../../lib/core/motion'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'

	const treasury = getTreasuryContext()
</script>

{#if treasury.toast}
	<div
		role="status"
		aria-live="polite"
		transition:fly={{ y: 12, duration: motionDuration(180), easing: cubicOut }}
		class="fixed bottom-5 left-5 z-50 flex max-w-sm items-center gap-3 rounded-[8px] border px-4 py-3 text-[14px] {treasury.toast.tone === 'error'
			? 'border-danger-border bg-danger-bg text-danger'
			: treasury.toast.tone === 'success'
				? 'border-success-border bg-success-bg text-success'
				: 'border-hairline bg-charcoal text-on-charcoal'}"
	>
		{#if treasury.toast.tone === 'error'}
			<XCircle class="h-4 w-4 shrink-0" />
		{:else if treasury.toast.tone === 'success'}
			<CheckCircle2 class="h-4 w-4 shrink-0" />
		{:else}
			<Info class="h-4 w-4 shrink-0" />
		{/if}
		<span class="flex-1">{treasury.toast.text}</span>
		<button
			type="button"
			aria-label="Tutup notifikasi"
			onclick={() => treasury.dismissToast()}
			class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] opacity-80 hover:opacity-100 cursor-pointer"
		>
			<X class="h-4 w-4" />
		</button>
	</div>
{/if}
