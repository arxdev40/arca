<script lang="ts">
	import { Plus, Search } from '@lucide/svelte'
	import type { SortDirection, StudentFilter, StudentSortField } from '../../lib/core/types'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'
	import Button from '../atoms/Button.svelte'
	import Combobox, { type ComboboxOption } from '../atoms/Combobox.svelte'

	const treasury = getTreasuryContext()

	const filterOptions: ComboboxOption[] = [
		{ value: 'all', label: 'Semua Mahasiswa' },
		{ value: 'paid', label: 'Sudah Menyetor' },
		{ value: 'unpaid', label: 'Belum Menyetor' },
	]

	const sortFieldOptions: ComboboxOption[] = [
		{ value: 'name', label: 'Nama Mahasiswa' },
		{ value: 'nim', label: 'NIM' },
		{ value: 'totalCash', label: 'Total Kas' },
		{ value: 'entryCount', label: 'Jumlah Setoran' },
	]

	const sortDirectionOptions: ComboboxOption[] = [
		{ value: 'asc', label: 'Naik (A-Z / Kecil)' },
		{ value: 'desc', label: 'Turun (Z-A / Besar)' },
	]
</script>

<section aria-label="Pencarian dan penyaringan mahasiswa" class="space-y-4">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-[28px] sm:text-[36px] leading-[1.15] text-ink">
				Catatan kas kelas, <span class="text-ink-muted">rapi dalam satu tempat.</span>
			</h1>
		</div>
		<Button variant="primary" onclick={() => treasury.openAddStudentModal()}>
			<Plus class="h-4 w-4" />
			<span>Tambah Mahasiswa</span>
		</Button>
	</div>

	<div class="grid grid-cols-1 gap-3 rounded-[12px] border border-card-border bg-stone p-4 md:grid-cols-2 xl:grid-cols-5">
		<div class="flex flex-col gap-1.5 xl:col-span-2">
			<label for="search-students" class="text-[12px] text-ink-muted">
				Cari Mahasiswa atau Nama Kas
			</label>
			<div class="relative flex items-center">
				<Search class="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted" />
				<input
					id="search-students"
					type="search"
					placeholder="Cari NIM 12 digit, nama, kontak, atau kas..."
					bind:value={treasury.searchQuery}
					class="min-h-[44px] w-full rounded-[6px] border border-hairline bg-canvas pl-10 pr-3.5 text-[14px] text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink"
				/>
			</div>
		</div>

		<Combobox
			id="filter-student-status"
			label="Filter Status Kas"
			options={filterOptions}
			value={treasury.studentFilter}
			onchange={(next) => (treasury.studentFilter = next as StudentFilter)}
		/>

		<Combobox
			id="sort-student-field"
			label="Urutkan"
			options={sortFieldOptions}
			value={treasury.sortField}
			onchange={(next) => (treasury.sortField = next as StudentSortField)}
		/>

		<Combobox
			id="sort-student-direction"
			label="Arah Urutan"
			options={sortDirectionOptions}
			value={treasury.sortDirection}
			onchange={(next) => (treasury.sortDirection = next as SortDirection)}
		/>
	</div>
</section>
