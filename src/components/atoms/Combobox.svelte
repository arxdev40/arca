<script lang="ts">
	import { Check, ChevronDown } from '@lucide/svelte'
	import { cubicOut } from 'svelte/easing'
	import { fly } from 'svelte/transition'
	import { motionDuration } from '../../lib/core/motion'

	export interface ComboboxOption {
		value: string
		label: string
	}

	interface Props {
		id: string
		label: string
		options: readonly ComboboxOption[]
		value: string
		onchange: (nextValue: string) => void
	}

	let { id, label, options, value = $bindable(), onchange }: Props = $props()

	let open = $state(false)
	let activeIndex = $state(0)
	let containerRef = $state<HTMLDivElement | null>(null)

	const listboxId = $derived(`${id}-listbox`)
	const selectedOption = $derived(
		options.find((option) => option.value === value) ?? options[0] ?? null,
	)

	function openList(): void {
		const idx = options.findIndex((option) => option.value === value)
		activeIndex = idx >= 0 ? idx : 0
		open = true
	}

	function closeList(): void {
		open = false
	}

	function selectAt(index: number): void {
		const target = options[index]
		if (!target) {
			return
		}
		value = target.value
		onchange(target.value)
		open = false
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'ArrowDown') {
			event.preventDefault()
			if (!open) {
				openList()
				return
			}
			activeIndex = (activeIndex + 1) % options.length
		} else if (event.key === 'ArrowUp') {
			event.preventDefault()
			if (!open) {
				openList()
				return
			}
			activeIndex = (activeIndex - 1 + options.length) % options.length
		} else if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault()
			if (!open) {
				openList()
				return
			}
			selectAt(activeIndex)
		} else if (event.key === 'Escape') {
			if (open) {
				event.preventDefault()
				closeList()
			}
		}
	}

	$effect(() => {
		if (!open) {
			return
		}
		function handleOutsideClick(event: MouseEvent): void {
			if (containerRef && event.target instanceof Node && !containerRef.contains(event.target)) {
				closeList()
			}
		}
		window.addEventListener('mousedown', handleOutsideClick)
		return () => {
			window.removeEventListener('mousedown', handleOutsideClick)
		}
	})
</script>

<div bind:this={containerRef} class="relative flex flex-col gap-1.5">
	<label id={`${id}-label`} for={id} class="text-[12px] text-ink-muted">
		{label}
	</label>
	<button
		{id}
		type="button"
		role="combobox"
		aria-labelledby={`${id}-label`}
		aria-expanded={open}
		aria-controls={listboxId}
		aria-haspopup="listbox"
		aria-activedescendant={open ? `${id}-option-${activeIndex}` : undefined}
		onclick={() => (open ? closeList() : openList())}
		onkeydown={handleKeydown}
		class="min-h-[44px] w-full min-w-[160px] flex items-center justify-between gap-2 rounded-[6px] border border-hairline bg-canvas px-3.5 text-left text-[14px] text-ink hover:border-ink-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink cursor-pointer"
	>
		<span class="truncate">{selectedOption?.label ?? ''}</span>
		<ChevronDown class="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 {open ? 'rotate-180' : ''}" />
	</button>

	{#if open}
		<ul
			id={listboxId}
			role="listbox"
			aria-labelledby={`${id}-label`}
			transition:fly={{ y: -4, duration: motionDuration(140), easing: cubicOut }}
			class="absolute top-full left-0 right-0 z-30 mt-1 max-h-60 overflow-auto rounded-[8px] border border-card-border bg-canvas p-1"
		>
			{#each options as option, index (option.value)}
				<li
					id={`${id}-option-${index}`}
					role="option"
					aria-selected={option.value === value}
					onclick={() => selectAt(index)}
					onmouseenter={() => (activeIndex = index)}
					onkeydown={handleKeydown}
					class="flex min-h-[44px] cursor-pointer items-center justify-between rounded-[6px] px-3 text-[14px] transition-colors duration-100 {index === activeIndex
						? 'bg-stone text-ink'
						: 'text-ink hover:bg-stone'}"
				>
					<span class="truncate">{option.label}</span>
					{#if option.value === value}
						<Check class="h-4 w-4 shrink-0 text-ink" />
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>
