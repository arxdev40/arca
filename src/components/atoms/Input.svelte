<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements'

	interface Props extends HTMLInputAttributes {
		id: string
		label: string
		value?: string
		error?: string
		hint?: string
	}

	let {
		id,
		label,
		value = $bindable(''),
		error = '',
		hint = '',
		class: className = '',
		...rest
	}: Props = $props()

	const errorId = $derived(`${id}-error`)
	const hintId = $derived(`${id}-hint`)
</script>

<div class="flex flex-col gap-1.5">
	<label for={id} class="text-[14px] text-ink">
		{label}
	</label>
	<input
		{id}
		bind:value
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={error ? errorId : hint ? hintId : undefined}
		class="min-h-[46px] w-full rounded-[6px] border bg-canvas px-3.5 text-[15px] text-ink placeholder:text-ink-muted transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink {error
			? 'border-danger'
			: 'border-hairline hover:border-ink-muted'} {className}"
		{...rest}
	/>
	{#if error}
		<p id={errorId} role="alert" class="text-[13px] text-danger">
			{error}
		</p>
	{:else if hint}
		<p id={hintId} class="text-[12px] text-ink-muted">
			{hint}
		</p>
	{/if}
</div>
