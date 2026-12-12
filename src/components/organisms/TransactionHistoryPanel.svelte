<script lang="ts">
	import { History, Search } from '@lucide/svelte'
	import { formatTimestampDisplay } from '../../lib/core/format'
	import type { TransactionFilter } from '../../lib/core/types'
	import { getTransactionTypeLabel } from '../../lib/features/history'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'
	import Badge from '../atoms/Badge.svelte'
	import Combobox, { type ComboboxOption } from '../atoms/Combobox.svelte'

	const treasury = getTreasuryContext()

	const historyFilterOptions: ComboboxOption[] = [
		{ value: 'all', label: 'Semua Aktivitas' },
		{ value: 'cash', label: 'Transaksi Kas' },
		{ value: 'student', label: 'Data Mahasiswa' },
		{ value: 'import', label: 'Impor JSON' },
	]
</script>

<section id="riwayat-transaksi" aria-labelledby="history-heading" class="space-y-4">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h2 id="history-heading" class="text-[22px] text-ink">
				Riwayat Transaksi
			</h2>
			<p class="text-[14px] text-ink-muted">
				Jejak kronologis seluruh perubahan data mahasiswa, kas masuk, dan impor.
			</p>
		</div>
		<span class="inline-flex items-center gap-1.5 text-[13px] text-ink-muted tabular-nums">
			<History class="h-4 w-4" />
			<span>{treasury.visibleLogs.length} catatan</span>
		</span>
	</div>

	<div class="grid grid-cols-1 gap-3 rounded-[12px] border border-card-border bg-stone p-4 md:grid-cols-3">
		<div class="flex flex-col gap-1.5 md:col-span-2">
			<label for="search-history" class="text-[12px] text-ink-muted">
				Cari Riwayat Transaksi
			</label>
			<div class="relative flex items-center">
				<Search class="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted" />
				<input
					id="search-history"
					type="search"
					placeholder="Cari NIM, nama mahasiswa, nama kas, atau keterangan..."
					bind:value={treasury.historySearch}
					class="min-h-[44px] w-full rounded-[6px] border border-hairline bg-canvas pl-10 pr-3.5 text-[14px] text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-ink"
				/>
			</div>
		</div>

		<Combobox
			id="filter-history-type"
			label="Jenis Aktivitas"
			options={historyFilterOptions}
			value={treasury.historyFilter}
			onchange={(next) => (treasury.historyFilter = next as TransactionFilter)}
		/>
	</div>

	{#if treasury.visibleLogs.length === 0}
		<div class="rounded-[12px] border border-card-border bg-canvas p-6 text-center text-[14px] text-ink-muted">
			Belum ada riwayat transaksi yang tercatat.
		</div>
	{:else}
		<div class="overflow-hidden rounded-[12px] border border-card-border bg-canvas">
			<ul class="divide-y divide-hairline-soft">
				{#each treasury.visibleLogs as log (log.id)}
					<li class="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
						<div class="space-y-1">
							<div class="flex flex-wrap items-center gap-2">
								<Badge
									tone={log.amountDelta > 0
										? 'lime'
										: log.amountDelta < 0
											? 'danger'
											: 'neutral'}
								>
									{getTransactionTypeLabel(log.type)}
								</Badge>
								<span class="text-[14px] text-ink">{log.note}</span>
							</div>
							<p class="text-[12px] text-ink-muted tabular-nums">
								{formatTimestampDisplay(log.timestamp)} · {log.studentName} ({log.studentNim})
							</p>
						</div>

						{#if log.amountDelta !== 0}
							<span
								class="text-[15px] tabular-nums {log.amountDelta > 0
									? 'text-success'
									: 'text-danger'}"
							>
								{log.amountDelta > 0 ? '+' : '-'}{treasury.formatAmount(Math.abs(log.amountDelta))}
							</span>
						{/if}
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</section>
