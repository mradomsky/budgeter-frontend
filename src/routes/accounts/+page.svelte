<script lang="ts">
	import { getAccounts } from '$lib/api/client';
	import type { AccountResponse } from '$lib/api/types';
	import { formatMoney, formatDateTime } from '$lib/format';
	import ErrorStrip from '$lib/components/ErrorStrip.svelte';

	let data = $state<AccountResponse[] | null>(null);
	let error = $state<unknown>(null);
	let loading = $state(true);

	$effect(() => {
		(async () => {
			try {
				data = await getAccounts();
			} catch (e) {
				error = e;
			}
			loading = false;
		})();
	});

	let total = $derived((data ?? []).reduce((sum, a) => sum + a.balance, 0));
</script>

<svelte:head><title>accounts · budgeter</title></svelte:head>

<section>
	<h1 class="font-display text-2xl font-bold text-ink">accounts</h1>

	{#if error}
		<div class="mt-6"><ErrorStrip {error} /></div>
	{:else if loading}
		<p class="mt-6 font-mono text-sm text-muted">loading …</p>
	{:else if data}
		<div class="mt-6 border border-hairline bg-surface p-4">
			<span class="label">total balance</span>
			<p class="mt-1 font-display text-4xl font-bold text-ink">
				{formatMoney(total)}
			</p>
		</div>

		<div class="mt-6 overflow-x-auto border border-hairline">
			<table class="w-full text-sm">
				<thead>
					<tr class="border-b border-hairline bg-surface">
						{#each ['account', 'balance', 'currency', 'as of'] as h (h)}
							<th class="px-3 py-2 text-left"><span class="label">{h}</span></th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each data as account (account.name)}
						<tr class="border-b border-hairline last:border-b-0 hover:bg-surface">
							<td class="px-3 py-2 font-mono font-bold text-ink">{account.name}</td>
							<td class="px-3 py-2 text-right font-mono text-ink">{formatMoney(account.balance)}</td>
							<td class="px-3 py-2 font-mono text-xs text-muted">{account.currency}</td>
							<td class="px-3 py-2 font-mono text-xs text-muted">
								{account.balanceAsOf ? formatDateTime(account.balanceAsOf) : '—'}
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="4" class="px-3 py-8 text-center font-mono text-sm text-muted">
								no accounts — import a Finanzguru export first
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>
