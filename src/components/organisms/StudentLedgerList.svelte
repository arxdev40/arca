<script lang="ts">
	import {
		ChevronDown,
		Pencil,
		Plus,
		Search,
		Trash2,
		UserPlus,
	} from '@lucide/svelte'
	import { cubicOut } from 'svelte/easing'
	import { slide } from 'svelte/transition'
	import { formatDateDisplay } from '../../lib/core/format'
	import { motionDuration } from '../../lib/core/motion'
	import { queryCashEntries } from '../../lib/core/query'
	import type { CashFilter, CashSortField, SortDirection } from '../../lib/core/types'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'
	import Badge from '../atoms/Badge.svelte'
	import Button from '../atoms/Button.svelte'
	import Combobox, { type ComboboxOption } from '../atoms/Combobox.svelte'

	interface LocalCashQuery {
		search: string
		filter: CashFilter
		sortField: CashSortField
		sortDirection: SortDirection
	}

	const treasury = getTreasuryContext()
	let localQueries = $state<Record<string, LocalCashQuery>>({})

	const cashFilterOptions: ComboboxOption[] = [
		{ value: 'all', label: 'Semua Nominal' },
		{ value: 'below50k', label: 'Di bawah Rp 50.000' },
		{ value: '50kTo100k', label: 'Rp 50.000 - Rp 100.000' },
		{ value: 'above100k', label: 'Di atas Rp 100.000' },
	]

	const cashSortOptions: ComboboxOption[] = [
		{ value: 'date', label: 'Tanggal' },
		{ value: 'amount', label: 'Nominal' },
		{ value: 'title', label: 'Nama Kas' },
	]

	const cashDirectionOptions: ComboboxOption[] = [
		{ value: 'desc', label: 'Terbaru / Terbesar' },
		{ value: 'asc', label: 'Terlama / Terkecil' },
	]

	function getLocalQuery(studentId: string): LocalCashQuery {
		return (
			localQueries[studentId] ?? {
				search: '',
				filter: 'all',
				sortField: 'date',
				sortDirection: 'desc',
			}
		)
	}

	function patchLocalQuery(studentId: string, patch: Partial<LocalCashQuery>): void {
		const current = getLocalQuery(studentId)
		localQueries = {
			...localQueries,
			[studentId]: { ...current, ...patch },
		}
	}
</script>

<section id="daftar-mahasiswa" aria-labelledby="students-heading" class="space-y-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h2 id="students-heading" class="text-[22px] text-ink">
				Daftar Mahasiswa & Sub-Data Kas
			</h2>
			<p class="text-[14px] text-ink-muted tabular-nums">
				Menampilkan {treasury.visibleSummaries.length} dari {treasury.students.length} mahasiswa
			</p>
		</div>

		{#if treasury.visibleSummaries.length > 0}
			<div class="flex items-center gap-2">
				<Button variant="soft" size="sm" onclick={() => treasury.expandAll()}>
					Buka Semua
				</Button>
				<Button variant="soft" size="sm" onclick={() => treasury.collapseAll()}>
					Tutup Semua
				</Button>
			</div>
		{/if}
	</div>

	{#if treasury.isLoading}
		<div class="space-y-3" aria-busy="true">
			{#each [1, 2, 3] as skeleton (skeleton)}
				<div class="h-24 animate-pulse rounded-[12px] border border-card-border bg-stone"></div>
			{/each}
		</div>
	{:else if treasury.students.length === 0}
		<div class="rounded-[12px] border border-card-border bg-stone p-8 text-center">
			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] border border-card-border bg-canvas text-ink">
				<UserPlus class="h-5 w-5" />
			</div>
			<h3 class="mt-4 text-[20px] text-ink">Belum ada data mahasiswa</h3>
			<p class="mx-auto mt-1 max-w-md text-[14px] text-ink-muted">
				Mulai dengan menambahkan mahasiswa pertama atau impor file JSON cadangan yang sudah ada.
			</p>
			<div class="mt-5 flex justify-center">
				<Button variant="primary" onclick={() => treasury.openAddStudentModal()}>
					<Plus class="h-4 w-4" />
					<span>Tambah Mahasiswa Pertama</span>
				</Button>
			</div>
		</div>
	{:else if treasury.visibleSummaries.length === 0}
		<div class="rounded-[12px] border border-card-border bg-stone p-8 text-center">
			<h3 class="text-[18px] text-ink">Tidak ada mahasiswa yang cocok</h3>
			<p class="mt-1 text-[14px] text-ink-muted">
				Ubah kata kunci pencarian atau filter status kas untuk melihat data lain.
			</p>
			<div class="mt-4 flex justify-center">
				<Button
					variant="soft"
					onclick={() => {
						treasury.searchQuery = ''
						treasury.studentFilter = 'all'
					}}
				>
					Reset Filter
				</Button>
			</div>
		</div>
	{:else}
		<div class="space-y-3">
			{#each treasury.visibleSummaries as summary (summary.student.id)}
				{@const expanded = treasury.isExpanded(summary.student.id)}
				{@const localQuery = getLocalQuery(summary.student.id)}
				{@const filteredEntries = queryCashEntries(
					summary.entries,
					localQuery.search,
					localQuery.filter,
					localQuery.sortField,
					localQuery.sortDirection,
				)}

				<article
					class="rounded-[12px] border border-card-border bg-canvas transition-colors duration-150 hover:border-hairline"
				>
					<div class="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
						<button
							type="button"
							aria-expanded={expanded}
							aria-controls={`cash-panel-${summary.student.id}`}
							onclick={() => treasury.toggleExpanded(summary.student.id)}
							class="flex min-h-[44px] flex-1 items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink cursor-pointer"
						>
							<span class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-stone text-ink">
								<ChevronDown
									class="h-4 w-4 transition-transform duration-200 ease-out {expanded
										? 'rotate-180'
										: 'rotate-0'}"
								/>
							</span>
							<div class="min-w-0 flex-1">
								<div class="flex flex-wrap items-center gap-2">
									<span class="text-[18px] text-ink">{summary.student.name}</span>
									<Badge tone="neutral">
										<span class="tabular-nums">{summary.student.nim}</span>
									</Badge>
									{#if summary.entryCount > 0}
										<Badge tone="lime">
											<span class="tabular-nums">{summary.entryCount} setoran</span>
										</Badge>
									{:else}
										<Badge tone="neutral">Belum menyetor</Badge>
									{/if}
								</div>
								<p class="mt-1 text-[13px] text-ink-muted truncate">
									Kontak: {summary.student.contact}
								</p>
							</div>
						</button>

						<div class="flex flex-wrap items-center justify-between gap-3 border-t border-hairline-soft pt-3 lg:border-t-0 lg:pt-0">
							<div class="text-left lg:text-right">
								<p class="text-[11px] uppercase tracking-[0.5px] text-ink-muted">
									Total Kas Mahasiswa
								</p>
								<p class="text-[20px] text-ink tabular-nums">
									{treasury.formatAmount(summary.totalCash)}
								</p>
							</div>

							<div class="flex items-center gap-2">
								<Button
									variant="primary"
									size="sm"
									onclick={() => treasury.openAddCashModal(summary.student)}
								>
									<Plus class="h-4 w-4" />
									<span>Catat Kas</span>
								</Button>
								<Button
									variant="soft"
									size="sm"
									aria-label={`Ubah data ${summary.student.name}`}
									onclick={() => treasury.openEditStudentModal(summary.student)}
								>
									<Pencil class="h-4 w-4" />
								</Button>
								<Button
									variant="soft"
									size="sm"
									aria-label={`Hapus ${summary.student.name}`}
									onclick={() => treasury.requestDeleteStudent(summary)}
								>
									<Trash2 class="h-4 w-4 text-danger" />
								</Button>
							</div>
						</div>
					</div>

					{#if expanded}
						<div
							id={`cash-panel-${summary.student.id}`}
							transition:slide={{ duration: motionDuration(220), easing: cubicOut }}
							class="border-t border-hairline-soft bg-stone p-4 sm:p-5 space-y-4 rounded-b-[12px]"
						>
							<div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
								<div class="flex flex-col gap-1.5">
									<label
										for={`search-cash-${summary.student.id}`}
										class="text-[12px] text-ink-muted"
									>
										Cari Sub-Data Kas
									</label>
									<div class="relative flex items-center">
										<Search class="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
										<input
											id={`search-cash-${summary.student.id}`}
											type="search"
											placeholder="Cari nama kas atau tanggal..."
											value={localQuery.search}
											oninput={(event) =>
												patchLocalQuery(summary.student.id, {
													search: (event.currentTarget as HTMLInputElement).value,
												})}
											class="min-h-[44px] w-full rounded-[6px] border border-hairline bg-canvas pl-9 pr-3 text-[14px] text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-ink"
										/>
									</div>
								</div>

								<Combobox
									id={`filter-cash-${summary.student.id}`}
									label="Filter Nominal"
									options={cashFilterOptions}
									value={localQuery.filter}
									onchange={(next) =>
										patchLocalQuery(summary.student.id, {
											filter: next as CashFilter,
										})}
								/>

								<Combobox
									id={`sort-cash-${summary.student.id}`}
									label="Urutkan Kas"
									options={cashSortOptions}
									value={localQuery.sortField}
									onchange={(next) =>
										patchLocalQuery(summary.student.id, {
											sortField: next as CashSortField,
										})}
								/>

								<Combobox
									id={`dir-cash-${summary.student.id}`}
									label="Arah Urut Kas"
									options={cashDirectionOptions}
									value={localQuery.sortDirection}
									onchange={(next) =>
										patchLocalQuery(summary.student.id, {
											sortDirection: next as SortDirection,
										})}
								/>
							</div>

							{#if filteredEntries.length === 0}
								<div class="rounded-[8px] border border-card-border bg-canvas p-5 text-center text-[14px] text-ink-muted">
									{summary.entries.length === 0
										? 'Belum ada catatan kas untuk mahasiswa ini.'
										: 'Tidak ada sub-data kas yang cocok dengan filter.'}
								</div>
							{:else}
								<div class="overflow-x-auto rounded-[8px] border border-card-border bg-canvas">
									<table class="w-full border-collapse text-left text-[14px]">
										<thead>
											<tr class="border-b border-hairline text-[12px] uppercase tracking-[0.5px] text-ink-muted">
												<th class="px-4 py-3 font-normal">Nama Kas</th>
												<th class="px-4 py-3 font-normal">Tanggal</th>
												<th class="px-4 py-3 font-normal text-right">Nominal</th>
												<th class="px-4 py-3 font-normal text-right">Aksi</th>
											</tr>
										</thead>
										<tbody>
											{#each filteredEntries as entry (entry.id)}
												<tr class="border-b border-hairline-soft last:border-b-0">
													<td class="px-4 py-3 text-ink">{entry.title}</td>
													<td class="px-4 py-3 text-ink-muted tabular-nums">
														{formatDateDisplay(entry.date)}
													</td>
													<td class="px-4 py-3 text-right text-ink tabular-nums">
														{treasury.formatAmount(entry.amount)}
													</td>
													<td class="px-4 py-2 text-right">
														<div class="inline-flex items-center gap-1.5">
															<Button
																variant="ghost"
																size="sm"
																aria-label={`Ubah kas ${entry.title}`}
																onclick={() =>
																	treasury.openEditCashModal(summary.student, entry)}
															>
																<Pencil class="h-4 w-4" />
															</Button>
															<Button
																variant="ghost"
																size="sm"
																aria-label={`Hapus kas ${entry.title}`}
																onclick={() =>
																	treasury.requestDeleteCash(summary.student, entry)}
															>
																<Trash2 class="h-4 w-4 text-danger" />
															</Button>
														</div>
													</td>
												</tr>
											{/each}
										</tbody>
									</table>
								</div>
							{/if}
						</div>
					{/if}
				</article>
			{/each}
		</div>
	{/if}
</section>
