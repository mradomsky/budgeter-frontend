<script lang="ts">
	import { importFile } from '$lib/api/client';
	import type { ImportSource } from '$lib/api/types';
	import ErrorStrip from '$lib/components/ErrorStrip.svelte';

	interface Card {
		source: ImportSource;
		title: string;
		hint: string;
		accept: string;
	}

	const cards: Card[] = [
		{
			source: 'trading212',
			title: 'Trading 212',
			hint: 'transaction-history CSV export',
			accept: '.csv'
		},
		{
			source: 'traderepublic',
			title: 'Trade Republic',
			hint: 'Transaktionsexport.csv',
			accept: '.csv'
		},
		{
			source: 'finanzguru',
			title: 'Finanzguru',
			hint: '"Alle Buchungen" XLSX export',
			accept: '.xlsx'
		}
	];

	let files = $state<Record<ImportSource, File | null>>({
		trading212: null,
		traderepublic: null,
		finanzguru: null
	});
	let results = $state<Record<ImportSource, string>>({
		trading212: '',
		traderepublic: '',
		finanzguru: ''
	});
	let errors = $state<Record<ImportSource, unknown>>({
		trading212: null,
		traderepublic: null,
		finanzguru: null
	});
	let uploading = $state<ImportSource | null>(null);

	function onFileChange(source: ImportSource, event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		files[source] = input.files?.[0] ?? null;
	}

	async function upload(source: ImportSource) {
		const file = files[source];
		if (!file) return;
		uploading = source;
		results[source] = '';
		errors[source] = null;
		try {
			results[source] = await importFile(source, file);
		} catch (e) {
			errors[source] = e;
		} finally {
			uploading = null;
		}
	}
</script>

<svelte:head><title>import · budgeter</title></svelte:head>

<section>
	<h1 class="font-display text-2xl font-bold text-ink">import</h1>
	<p class="mt-1 text-sm text-muted">
		Idempotent multipart uploads — re-importing the same export skips duplicates.
	</p>

	<div class="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
		{#each cards as card (card.source)}
			<div class="border border-hairline bg-surface p-4">
				<h2 class="font-display text-sm font-bold text-ink">{card.title}</h2>
				<p class="mt-0.5 font-mono text-xs text-muted">{card.hint}</p>
				<p class="mt-0.5 font-mono text-xs text-faint">POST /api/import/{card.source}</p>

				<input
					type="file"
					accept={card.accept}
					onchange={(e) => onFileChange(card.source, e)}
					class="mt-4 block w-full border-0 p-0 text-xs text-muted file:mr-3 file:border file:border-hairline file:bg-paper file:px-3 file:py-1 file:font-display file:text-xs file:text-ink"
				/>

				<button
					type="button"
					disabled={!files[card.source] || uploading !== null}
					onclick={() => upload(card.source)}
					class="mt-4 border border-ink bg-ink px-4 py-1.5 font-display text-sm text-paper transition-colors hover:bg-paper hover:text-ink disabled:opacity-40"
				>
					{uploading === card.source ? 'uploading …' : 'upload'}
				</button>

				{#if results[card.source]}
					<p class="mt-3 border border-hairline bg-paper p-2 font-mono text-xs text-ink-soft">
						{results[card.source]}
					</p>
				{/if}
				{#if errors[card.source]}
					<div class="mt-3"><ErrorStrip error={errors[card.source]} /></div>
				{/if}
			</div>
		{/each}
	</div>
</section>
