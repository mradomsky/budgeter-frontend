<script lang="ts">
	import { getPortfolioHistory, syncPrices } from '$lib/api/client';
	import type { PortfolioHistoryResponse } from '$lib/api/types';
	import { formatMoney } from '$lib/format';
	import ErrorStrip from '$lib/components/ErrorStrip.svelte';
	import PortfolioChart from '$lib/components/PortfolioChart.svelte';

	const RANGES = ['1M', '3M', '6M', 'YTD', '1Y', 'ALL'] as const;
	type Range = (typeof RANGES)[number];

	let data = $state<PortfolioHistoryResponse | null>(null);
	let error = $state<unknown>(null);
	let loading = $state(true);
	let range = $state<Range>('ALL');
	let showRealized = $state(false);
	let showDividends = $state(false);
	let syncing = $state(false);
	let syncMessage = $state('');

	async function reload() {
		try {
			data = await getPortfolioHistory();
		} catch (e) {
			error = e;
		}
		loading = false;
	}

	$effect(() => {
		reload();
	});

	async function runPriceSync() {
		syncing = true;
		syncMessage = '';
		try {
			const result = await syncPrices();
			syncMessage =
				`${result.pricesStored} prices, ${result.fxRatesStored} fx rates stored` +
				(result.unresolvedAssets.length
					? ` · unresolved: ${result.unresolvedAssets.join(', ')}`
					: '') +
				(result.failedAssets.length ? ` · failed: ${result.failedAssets.join(', ')}` : '');
			await reload();
		} catch (e) {
			syncMessage = e instanceof Error ? e.message : String(e);
		} finally {
			syncing = false;
		}
	}

	function rangeStart(r: Range): string {
		const now = new Date();
		const d = new Date(now);
		switch (r) {
			case '1M':
				d.setMonth(d.getMonth() - 1);
				break;
			case '3M':
				d.setMonth(d.getMonth() - 3);
				break;
			case '6M':
				d.setMonth(d.getMonth() - 6);
				break;
			case '1Y':
				d.setFullYear(d.getFullYear() - 1);
				break;
			case 'YTD':
				return `${now.getFullYear()}-01-01`;
			case 'ALL':
				return '0000-01-01';
		}
		return d.toISOString().slice(0, 10);
	}

	let visiblePoints = $derived((data?.points ?? []).filter((p) => p.date >= rangeStart(range)));

	let summary = $derived(data?.summary ?? null);

	function pct(v: number | null): string {
		return v !== null ? `${v >= 0 ? '+' : ''}${v.toFixed(2)}%` : '—';
	}
</script>

<svelte:head><title>portfolio · budgeter</title></svelte:head>

<section>
	<h1 class="font-display text-2xl font-bold text-ink">portfolio</h1>

	{#if error}
		<div class="mt-6"><ErrorStrip {error} /></div>
	{:else if loading}
		<p class="mt-6 font-mono text-sm text-muted">loading …</p>
	{:else if data && summary}
		<!-- summary strip -->
		<div
			class="mt-6 grid grid-cols-2 gap-px border border-hairline bg-hairline sm:grid-cols-3 lg:grid-cols-6"
		>
			<div class="bg-surface p-3">
				<span class="label">value</span>
				<p class="mt-1 font-mono text-lg font-bold text-ink">
					{formatMoney(summary.currentValueEur)}
				</p>
			</div>
			<div class="bg-surface p-3">
				<span class="label">invested</span>
				<p class="mt-1 font-mono text-lg text-ink">{formatMoney(summary.investedEur)}</p>
			</div>
			<div class="bg-surface p-3">
				<span class="label">unrealized</span>
				<p
					class="mt-1 font-mono text-lg {summary.unrealizedGainEur >= 0
						? 'text-brand'
						: 'text-danger'}"
				>
					{formatMoney(summary.unrealizedGainEur)}
					<span class="text-xs">{pct(summary.unrealizedGainPct)}</span>
				</p>
			</div>
			<div class="bg-surface p-3">
				<span class="label">realized</span>
				<p
					class="mt-1 font-mono text-lg {summary.realizedGainEur >= 0
						? 'text-brand'
						: 'text-danger'}"
				>
					{formatMoney(summary.realizedGainEur)}
				</p>
			</div>
			<div class="bg-surface p-3">
				<span class="label">dividends</span>
				<p class="mt-1 font-mono text-lg text-ink">{formatMoney(summary.dividendsEur)}</p>
			</div>
			<div class="bg-surface p-3">
				<span class="label">total return</span>
				<p
					class="mt-1 font-mono text-lg font-bold {(summary.totalReturnPct ?? 0) >= 0
						? 'text-brand'
						: 'text-danger'}"
				>
					{pct(summary.totalReturnPct)}
				</p>
			</div>
			<div class="bg-surface p-3">
				<span class="label">sharpe</span>
				<p class="mt-1 font-mono text-lg text-ink">{summary.sharpe ?? '—'}</p>
			</div>
			<div class="bg-surface p-3">
				<span class="label">volatility</span>
				<p class="mt-1 font-mono text-lg text-ink">
					{summary.volatilityPct !== null ? `${summary.volatilityPct.toFixed(2)}%` : '—'}
				</p>
			</div>
			<div class="bg-surface p-3">
				<span class="label">max drawdown</span>
				<p class="mt-1 font-mono text-lg text-ink">
					{summary.maxDrawdownPct !== null ? `−${summary.maxDrawdownPct.toFixed(2)}%` : '—'}
				</p>
			</div>
		</div>

		<!-- controls -->
		<div class="mt-6 flex flex-wrap items-center justify-between gap-3">
			<div class="flex gap-1">
				{#each RANGES as r (r)}
					<button
						type="button"
						onclick={() => (range = r)}
						class="border px-2.5 py-1 font-mono text-xs transition-colors {range === r
							? 'border-ink bg-ink text-paper'
							: 'border-hairline text-muted hover:border-faint hover:text-ink'}"
					>
						{r}
					</button>
				{/each}
			</div>
			<div class="flex gap-1">
				<button
					type="button"
					onclick={() => (showRealized = !showRealized)}
					class="border px-2.5 py-1 font-mono text-xs transition-colors {showRealized
						? 'border-ink bg-ink text-paper'
						: 'border-hairline text-muted hover:border-faint hover:text-ink'}"
				>
					realized
				</button>
				<button
					type="button"
					onclick={() => (showDividends = !showDividends)}
					class="border px-2.5 py-1 font-mono text-xs transition-colors {showDividends
						? 'border-ink bg-ink text-paper'
						: 'border-hairline text-muted hover:border-faint hover:text-ink'}"
				>
					dividends
				</button>
				<button
					type="button"
					onclick={runPriceSync}
					disabled={syncing}
					class="ml-3 border border-hairline px-2.5 py-1 font-mono text-xs text-muted transition-colors hover:border-faint hover:text-ink disabled:opacity-50"
				>
					{syncing ? 'syncing …' : 'sync prices'}
				</button>
			</div>
		</div>

		{#if syncMessage}
			<p class="mt-2 font-mono text-xs text-muted">{syncMessage}</p>
		{/if}

		<!-- chart -->
		<div class="mt-3">
			{#if visiblePoints.length > 1}
				<PortfolioChart points={visiblePoints} {showRealized} {showDividends} />
			{:else}
				<p class="border border-hairline px-3 py-8 text-center font-mono text-sm text-muted">
					{data.points.length === 0
						? 'no trades imported yet — import brokerage data first'
						: 'not enough data in this range'}
				</p>
			{/if}
		</div>

		{#if summary.sharpe === null}
			<p class="mt-3 font-mono text-xs text-muted">
				positions valued at last imported trade price where no synced market price exists — run
				"sync prices" (needs PRICESYNC_API_KEY) to backfill real daily closes
			</p>
		{/if}
	{/if}
</section>
