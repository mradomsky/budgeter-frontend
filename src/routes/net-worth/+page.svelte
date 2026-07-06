<script lang="ts">
	import { getNetWorth } from '$lib/api/client';
	import type { NetWorthResponse } from '$lib/api/types';
	import { formatMoney, formatUnits, humanize } from '$lib/format';
	import ErrorStrip from '$lib/components/ErrorStrip.svelte';

	let data = $state<NetWorthResponse | null>(null);
	let error = $state<unknown>(null);
	let loading = $state(true);

	let phase = $state('init');

	$effect(() => {
		phase = 'effect-start';
		(async () => {
			phase = 'iife-start';
			try {
				const d = await getNetWorth();
				phase = 'fetch-resolved:' + d.totalValue;
				data = d;
				phase = 'data-assigned';
			} catch (e) {
				phase = 'fetch-rejected:' + String(e);
				error = e;
			}
			phase = 'before-loading-false';
			loading = false;
			phase = 'after-loading-false';
		})();
	});
</script>

<svelte:head><title>net worth · budgeter</title></svelte:head>

<section>
	<h1 class="font-display text-2xl font-bold text-ink">net worth</h1>

	{#if error}
		<div class="mt-6"><ErrorStrip {error} /></div>
	{:else if loading}
		<p class="mt-6 font-mono text-sm text-muted">loading …</p>
	{:else if data}
		<div class="mt-6 border border-hairline bg-surface p-4">
			<span class="label">total portfolio value</span>
			<p class="mt-1 font-display text-4xl font-bold text-ink">
				{formatMoney(data.totalValue)}
			</p>
		</div>

		<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
			{#each [{ label: 'by brokerage', entries: data.byBrokerage }, { label: 'by asset type', entries: data.byAssetType }] as group (group.label)}
				<div class="border border-hairline p-4">
					<span class="label">{group.label}</span>
					<dl class="mt-2">
						{#each Object.entries(group.entries).sort((a, b) => b[1] - a[1]) as [key, value] (key)}
							<div
								class="flex justify-between border-b border-hairline py-1 text-sm last:border-b-0"
							>
								<dt class="font-mono text-ink-soft">{humanize(key)}</dt>
								<dd class="font-mono text-ink">{formatMoney(value)}</dd>
							</div>
						{/each}
					</dl>
				</div>
			{/each}
		</div>

		<div class="mt-6 overflow-x-auto border border-hairline">
			<table class="w-full text-sm">
				<thead>
					<tr class="border-b border-hairline bg-surface">
						{#each ['ticker', 'name', 'type', 'brokerage', 'units', 'price', 'value (eur)'] as h (h)}
							<th class="px-3 py-2 text-left"><span class="label">{h}</span></th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each data.positions as pos, idx (`${pos.isin ?? pos.ticker ?? 'unknown'}-${pos.brokerage}-${idx}`)}
						<tr class="border-b border-hairline last:border-b-0 hover:bg-surface">
							<td class="px-3 py-2 font-mono font-bold text-ink" title={pos.isin}>{pos.ticker}</td>
							<td class="px-3 py-2 text-ink-soft">{pos.name}</td>
							<td class="px-3 py-2 font-mono text-xs">{humanize(pos.assetType)}</td>
							<td class="px-3 py-2 font-mono text-xs text-muted">{pos.brokerage}</td>
							<td class="px-3 py-2 text-right font-mono">{formatUnits(pos.units)}</td>
							<td class="px-3 py-2 text-right font-mono">
								{formatUnits(pos.latestPrice)}
								{pos.priceCurrency}
							</td>
							<td class="px-3 py-2 text-right font-mono text-ink">{formatMoney(pos.valueEur)}</td>
						</tr>
					{:else}
						<tr>
							<td colspan="7" class="px-3 py-8 text-center font-mono text-sm text-muted">
								no positions — import brokerage data first
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>
