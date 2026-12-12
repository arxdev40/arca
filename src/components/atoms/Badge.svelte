<script lang="ts">
	import type { Snippet } from 'svelte'

	interface Props {
		tone?: 'neutral' | 'lime' | 'charcoal' | 'danger' | 'success'
		children: Snippet
	}

	let { tone = 'neutral', children }: Props = $props()

	const toneClass = $derived(
		tone === 'lime'
			? 'bg-lime text-on-lime'
			: tone === 'charcoal'
				? 'bg-charcoal text-on-charcoal'
				: tone === 'danger'
					? 'bg-danger-bg text-danger border border-danger-border'
					: tone === 'success'
						? 'bg-success-bg text-success border border-success-border'
						: 'bg-stone text-ink border border-card-border',
	)
</script>

<span
	class="inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-[12px] font-normal leading-tight {toneClass}"
>
	{@render children()}
</span>
