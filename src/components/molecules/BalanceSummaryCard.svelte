<script lang="ts">
	import { Users, Receipt, TrendingUp } from '@lucide/svelte'
	import { getTreasuryContext } from '../../lib/state/treasury.svelte'

	const treasury = getTreasuryContext()
	const summary = $derived(treasury.balanceSummary)
</script>

<section
	id="ringkasan-saldo"
	aria-labelledby="balance-heading"
	data-aos="fade-up"
	class="rounded-[12px] border border-card-border bg-stone p-6 sm:p-8"
>
	<div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
		<div class="space-y-2">
			<p class="text-[11px] uppercase tracking-[0.5px] text-ink-muted">
				Informasi Saldo Kas Masuk
			</p>
			<h2 id="balance-heading" class="text-[36px] sm:text-[48px] leading-[1.05] text-ink tabular-nums">
				{treasury.formatAmount(summary.totalBalance)}
			</h2>
			<p class="text-[15px] text-ink-muted">
				Total pemasukan terverifikasi dari seluruh setoran kas mahasiswa.
			</p>
		</div>

		<div class="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:min-w-[460px]">
			<div data-animate="stagger" class="rounded-[10px] border border-card-border bg-canvas p-4 transition-colors duration-150 hover:border-hairline">
				<div class="flex items-center justify-between text-ink-muted">
					<span class="text-[13px]">Mahasiswa</span>
					<Users class="h-4 w-4" />
				</div>
				<p class="mt-2 text-[22px] text-ink tabular-nums">
					{summary.paidStudents}/{summary.totalStudents}
				</p>
				<p class="mt-0.5 text-[12px] text-ink-muted">Sudah menyetor</p>
			</div>

			<div data-animate="stagger" class="rounded-[10px] border border-card-border bg-canvas p-4 transition-colors duration-150 hover:border-hairline">
				<div class="flex items-center justify-between text-ink-muted">
					<span class="text-[13px]">Catatan Kas</span>
					<Receipt class="h-4 w-4" />
				</div>
				<p class="mt-2 text-[22px] text-ink tabular-nums">
					{summary.totalEntries}
				</p>
				<p class="mt-0.5 text-[12px] text-ink-muted">Total setoran</p>
			</div>

			<div data-animate="stagger" class="rounded-[10px] border border-card-border bg-canvas p-4 transition-colors duration-150 hover:border-hairline">
				<div class="flex items-center justify-between text-ink-muted">
					<span class="text-[13px]">Rata-rata</span>
					<TrendingUp class="h-4 w-4" />
				</div>
				<p class="mt-2 text-[22px] text-ink tabular-nums">
					{treasury.formatAmount(summary.averagePerStudent)}
				</p>
				<p class="mt-0.5 text-[12px] text-ink-muted">Per mahasiswa</p>
			</div>
		</div>
	</div>
</section>
