<script lang="ts">
	import { Calendar, ChevronLeft, ChevronRight } from '@lucide/svelte'
	import dayjs from 'dayjs'
	import 'dayjs/locale/id'
	import { cubicOut } from 'svelte/easing'
	import { fly } from 'svelte/transition'
	import { formatDateDisplay, getTodayIsoDate } from '../../lib/core/format'
	import { motionDuration } from '../../lib/core/motion'
	import { REGEX_PATTERNS } from '../../lib/core/validation'

	dayjs.locale('id')

	interface CalendarCell {
		iso: string
		day: number
		inMonth: boolean
	}

	interface Props {
		id: string
		label: string
		value?: string
		error?: string
		onchange?: (isoDate: string) => void
	}

	let {
		id,
		label,
		value = $bindable(getTodayIsoDate()),
		error = '',
		onchange,
	}: Props = $props()

	let open = $state(false)
	let containerRef = $state<HTMLDivElement | null>(null)
	let triggerRef = $state<HTMLButtonElement | null>(null)
	let openBelow = $state(false)
	let maxPopoverHeight = $state(360)
	let viewMonth = $state(dayjs().startOf('month'))

	const errorId = $derived(`${id}-error`)
	const todayIso = $derived(getTodayIsoDate())
	const weekdayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

	const monthLabel = $derived(viewMonth.format('MMMM YYYY'))

	const calendarCells = $derived.by<CalendarCell[]>(() => {
		const startOfMonth = viewMonth.startOf('month')
		const offset = startOfMonth.day()
		const gridStart = startOfMonth.subtract(offset, 'day')
		const cells: CalendarCell[] = []

		for (let i = 0; i < 42; i += 1) {
			const current = gridStart.add(i, 'day')
			cells.push({
				iso: current.format('YYYY-MM-DD'),
				day: current.date(),
				inMonth: current.month() === viewMonth.month(),
			})
		}

		return cells
	})

	function openCalendar(): void {
		if (REGEX_PATTERNS.isoDate.test(value) && dayjs(value).isValid()) {
			viewMonth = dayjs(value).startOf('month')
		} else {
			viewMonth = dayjs().startOf('month')
		}
		if (triggerRef && typeof window !== 'undefined') {
			const rect = triggerRef.getBoundingClientRect()
			const spaceAbove = Math.max(0, rect.top - 12)
			const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - 12)
			openBelow = spaceAbove < 336 && spaceBelow > spaceAbove
			const available = openBelow ? spaceBelow : spaceAbove
			maxPopoverHeight = Math.max(220, Math.floor(available))
		}
		open = true
	}

	function selectDate(iso: string): void {
		value = iso
		onchange?.(iso)
		open = false
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape' && open) {
			event.preventDefault()
			event.stopPropagation()
			open = false
		}
	}

	$effect(() => {
		if (!open) {
			return
		}
		function handleOutsideClick(event: MouseEvent): void {
			if (containerRef && event.target instanceof Node && !containerRef.contains(event.target)) {
				open = false
			}
		}
		window.addEventListener('mousedown', handleOutsideClick)
		return () => {
			window.removeEventListener('mousedown', handleOutsideClick)
		}
	})
</script>

<div bind:this={containerRef} class="relative flex flex-col gap-1.5">
	<label for={id} class="text-[14px] text-ink">
		{label}
	</label>

	<button
		{id}
		bind:this={triggerRef}
		type="button"
		aria-haspopup="dialog"
		aria-expanded={open}
		aria-describedby={error ? errorId : undefined}
		onclick={() => (open ? (open = false) : openCalendar())}
		onkeydown={handleKeydown}
		class="min-h-[46px] w-full flex items-center justify-between gap-2 rounded-[6px] border bg-canvas px-3.5 text-left text-[15px] text-ink transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink cursor-pointer {error
			? 'border-danger'
			: 'border-hairline hover:border-ink-muted'}"
	>
		<span class="tabular-nums">{value ? formatDateDisplay(value) : 'Pilih tanggal'}</span>
		<Calendar class="h-4 w-4 shrink-0 text-ink-muted" />
	</button>

	{#if open}
		<div
			role="dialog"
			aria-label="Pilih tanggal setoran"
			tabindex="-1"
			onkeydown={handleKeydown}
			transition:fly={{ y: openBelow ? -6 : 6, duration: motionDuration(150), easing: cubicOut }}
			style="max-height: {maxPopoverHeight}px"
			class="absolute left-0 z-40 w-[296px] max-w-full overflow-y-auto rounded-[10px] border border-card-border bg-canvas p-2.5 {openBelow
				? 'top-full mt-1.5'
				: 'bottom-full mb-1.5'}"
		>
			<div class="flex items-center justify-between pb-1.5 border-b border-hairline-soft">
				<button
					type="button"
					aria-label="Bulan sebelumnya"
					onclick={() => (viewMonth = viewMonth.subtract(1, 'month'))}
					class="flex h-8 w-8 items-center justify-center rounded-[6px] text-ink hover:bg-stone focus-visible:outline-2 focus-visible:outline-ink cursor-pointer"
				>
					<ChevronLeft class="h-4 w-4" />
				</button>
				<span class="text-[14px] capitalize text-ink">{monthLabel}</span>
				<button
					type="button"
					aria-label="Bulan berikutnya"
					onclick={() => (viewMonth = viewMonth.add(1, 'month'))}
					class="flex h-8 w-8 items-center justify-center rounded-[6px] text-ink hover:bg-stone focus-visible:outline-2 focus-visible:outline-ink cursor-pointer"
				>
					<ChevronRight class="h-4 w-4" />
				</button>
			</div>

			<div class="mt-1.5 grid grid-cols-7 gap-0.5 text-center text-[11px] text-ink-muted">
				{#each weekdayLabels as dayName (dayName)}
					<span class="py-0.5">{dayName}</span>
				{/each}
			</div>

			<div role="grid" class="mt-1 grid grid-cols-7 gap-0.5">
				{#each calendarCells as cell (cell.iso)}
					{@const isSelected = cell.iso === value}
					{@const isToday = cell.iso === todayIso}
					<button
						type="button"
						aria-label={formatDateDisplay(cell.iso)}
						aria-pressed={isSelected}
						onclick={() => selectDate(cell.iso)}
						class="flex h-8 w-full items-center justify-center rounded-[6px] text-[13px] tabular-nums transition-colors duration-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-ink {isSelected
							? 'bg-lime text-on-lime'
							: isToday
								? 'border border-charcoal text-ink hover:bg-stone'
								: cell.inMonth
									? 'text-ink hover:bg-stone'
									: 'text-ink-muted/50 hover:bg-stone'}"
					>
						{cell.day}
					</button>
				{/each}
			</div>

			<div class="mt-2 flex items-center justify-between border-t border-hairline-soft pt-1.5">
				<button
					type="button"
					onclick={() => selectDate(todayIso)}
					class="min-h-[36px] rounded-[6px] px-2.5 text-[13px] text-ink hover:bg-stone focus-visible:outline-2 focus-visible:outline-ink cursor-pointer"
				>
					Hari Ini
				</button>
				<button
					type="button"
					onclick={() => (open = false)}
					class="min-h-[36px] rounded-[6px] px-2.5 text-[13px] text-ink-muted hover:bg-stone hover:text-ink focus-visible:outline-2 focus-visible:outline-ink cursor-pointer"
				>
					Tutup
				</button>
			</div>
		</div>
	{/if}

	{#if error}
		<p id={errorId} role="alert" class="text-[13px] text-danger">
			{error}
		</p>
	{/if}
</div>
