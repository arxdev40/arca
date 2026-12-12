<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { HTMLButtonAttributes } from 'svelte/elements'

	interface Props extends HTMLButtonAttributes {
		variant?: 'primary' | 'dark' | 'soft' | 'ghost' | 'danger'
		size?: 'sm' | 'md' | 'lg'
		children: Snippet
	}

	let {
		variant = 'soft',
		size = 'md',
		type = 'button',
		class: className = '',
		children,
		...rest
	}: Props = $props()

	const variantClass = $derived(
		variant === 'primary'
			? 'bg-lime text-on-lime hover:brightness-95'
			: variant === 'dark'
				? 'bg-charcoal text-on-charcoal hover:bg-ink'
				: variant === 'danger'
					? 'bg-danger text-white hover:brightness-90'
					: variant === 'ghost'
						? 'bg-transparent text-ink hover:bg-stone'
						: 'bg-stone text-ink border border-card-border hover:border-hairline',
	)

	const sizeClass = $derived(
		size === 'lg'
			? 'min-h-[52px] px-5 rounded-[8px] text-[16px]'
			: size === 'sm'
				? 'min-h-[44px] px-3.5 rounded-[6px] text-[14px]'
				: 'min-h-[44px] px-5 rounded-[6px] text-[15px]',
	)
</script>

<button
	{type}
	class="inline-flex items-center justify-center gap-2 whitespace-nowrap font-normal transition-transform duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer select-none {variantClass} {sizeClass} {className}"
	{...rest}
>
	{@render children()}
</button>
