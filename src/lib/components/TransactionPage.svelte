<script lang="ts" generics="C extends string">
	import type {
		AccountResponse,
		Page,
		PageParams,
		Tag,
		TransactionRequest,
		TransactionResponse
	} from '$lib/api/types';
	import { TAGS } from '$lib/api/types';
	import { getAccounts } from '$lib/api/client';
	import { formatDateTime, formatMoney, humanize } from '$lib/format';
	import ErrorStrip from './ErrorStrip.svelte';

	type Req = TransactionRequest<C>;
	type Res = TransactionResponse<C>;

	interface Api {
		list: (params: PageParams) => Promise<Page<Res>>;
		create: (body: Req) => Promise<Res>;
		update: (id: number, body: Req) => Promise<Res>;
		remove: (id: number) => Promise<void>;
	}

	let {
		title,
		categories,
		api
	}: {
		title: string;
		categories: readonly C[];
		api: Api;
	} = $props();

	// table state
	let pageData = $state<Page<Res> | null>(null);
	let pageNumber = $state(0);
	let pageSize = $state(20);
	let sortField = $state<string | null>(null);
	let sortDir = $state<'asc' | 'desc'>('asc');
	let listError = $state<unknown>(null);
	let loading = $state(false);

	// form state
	let editingId = $state<number | null>(null);
	let name = $state('');
	let amount = $state('');
	// categories prop is static per page, initial value capture is intended
	// svelte-ignore state_referenced_locally
	let category = $state(categories[0]);
	let description = $state('');
	let selectedTags = $state<Tag[]>([]);
	let accountId = $state<number | ''>('');
	let transactionDate = $state(todayIsoDate());
	let formError = $state<unknown>(null);
	let submitting = $state(false);

	// accounts, for the "which account" picker
	let accounts = $state<AccountResponse[]>([]);

	function todayIsoDate(): string {
		return new Date().toISOString().slice(0, 10);
	}

	$effect(() => {
		getAccounts()
			.then((a) => (accounts = a))
			.catch(() => (accounts = []));
	});

	const columns = [
		{ field: 'id', label: 'id' },
		{ field: 'name', label: 'name' },
		{ field: 'amount', label: 'amount' },
		{ field: 'category', label: 'category' },
		{ field: null, label: 'tags' },
		{ field: null, label: 'account' },
		{ field: 'transactionDate', label: 'date' }
	] as const;

	async function reload() {
		loading = true;
		listError = null;
		try {
			pageData = await api.list({
				page: pageNumber,
				size: pageSize,
				sort: sortField ? `${sortField},${sortDir}` : undefined
			});
		} catch (e) {
			listError = e;
			pageData = null;
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		// re-run when any query input changes
		void pageNumber;
		void pageSize;
		void sortField;
		void sortDir;
		reload();
	});

	function toggleSort(field: string) {
		if (sortField === field) {
			sortDir = sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			sortField = field;
			sortDir = 'asc';
		}
		pageNumber = 0;
	}

	function resetForm() {
		editingId = null;
		name = '';
		amount = '';
		category = categories[0];
		description = '';
		selectedTags = [];
		accountId = '';
		transactionDate = todayIsoDate();
		formError = null;
	}

	function startEdit(row: Res) {
		editingId = row.id;
		name = row.name;
		amount = String(row.amount);
		category = row.category;
		description = row.description ?? '';
		selectedTags = [...row.tags];
		accountId = row.accountId ?? '';
		transactionDate = row.transactionDate.slice(0, 10);
		formError = null;
	}

	function toggleTag(tag: Tag) {
		selectedTags = selectedTags.includes(tag)
			? selectedTags.filter((t) => t !== tag)
			: [...selectedTags, tag];
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		submitting = true;
		formError = null;
		const body: Req = {
			name,
			amount: Number(amount),
			category,
			description: description || undefined,
			tags: selectedTags,
			accountId: accountId === '' ? undefined : accountId,
			transactionDate: transactionDate ? `${transactionDate}T00:00:00` : undefined
		};
		try {
			if (editingId === null) {
				await api.create(body);
			} else {
				await api.update(editingId, body);
			}
			resetForm();
			await reload();
		} catch (e) {
			formError = e;
		} finally {
			submitting = false;
		}
	}

	async function remove(id: number) {
		listError = null;
		try {
			await api.remove(id);
			if (editingId === id) resetForm();
			await reload();
		} catch (e) {
			listError = e;
		}
	}
</script>

<section>
	<h1 class="font-display text-2xl font-bold text-ink">{title}</h1>

	<!-- create / edit panel -->
	<form onsubmit={submit} class="mt-6 border border-hairline bg-surface p-4">
		<div class="flex items-baseline justify-between">
			<span class="label"
				>{editingId === null ? `new ${title}` : `edit ${title} #${editingId}`}</span
			>
			{#if editingId !== null}
				<button type="button" class="label cursor-pointer hover:text-ink" onclick={resetForm}>
					cancel
				</button>
			{/if}
		</div>

		<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
			<label class="block">
				<span class="label">name</span>
				<input
					type="text"
					bind:value={name}
					required
					class="mt-1 w-full border-hairline bg-paper text-sm focus:border-ink focus:ring-0"
				/>
			</label>
			<label class="block">
				<span class="label">amount (eur)</span>
				<input
					type="number"
					step="0.01"
					min="0"
					bind:value={amount}
					required
					class="mt-1 w-full border-hairline bg-paper font-mono text-sm focus:border-ink focus:ring-0"
				/>
			</label>
			<label class="block">
				<span class="label">category</span>
				<select
					bind:value={category}
					class="mt-1 w-full border-hairline bg-paper text-sm focus:border-ink focus:ring-0"
				>
					{#each categories as c (c)}
						<option value={c}>{humanize(c)}</option>
					{/each}
				</select>
			</label>
			<label class="block">
				<span class="label">description</span>
				<input
					type="text"
					bind:value={description}
					class="mt-1 w-full border-hairline bg-paper text-sm focus:border-ink focus:ring-0"
				/>
			</label>
			<label class="block">
				<span class="label">account</span>
				<select
					bind:value={accountId}
					class="mt-1 w-full border-hairline bg-paper text-sm focus:border-ink focus:ring-0"
				>
					<option value="">—</option>
					{#each accounts as acc (acc.id)}
						<option value={acc.id}>{acc.name}</option>
					{/each}
				</select>
			</label>
			<label class="block">
				<span class="label">booking date</span>
				<input
					type="date"
					bind:value={transactionDate}
					class="mt-1 w-full border-hairline bg-paper font-mono text-sm focus:border-ink focus:ring-0"
				/>
			</label>
		</div>

		<div class="mt-3">
			<span class="label">tags</span>
			<div class="mt-2 flex flex-wrap gap-1.5">
				{#each TAGS as tag (tag)}
					<button
						type="button"
						onclick={() => toggleTag(tag)}
						class="border px-2 py-0.5 font-mono text-xs transition-colors {selectedTags.includes(
							tag
						)
							? 'border-ink bg-ink text-paper'
							: 'border-hairline text-muted hover:border-faint hover:text-ink'}"
					>
						{humanize(tag)}
					</button>
				{/each}
			</div>
		</div>

		<div class="mt-4">
			<button
				type="submit"
				disabled={submitting}
				class="border border-ink bg-ink px-4 py-1.5 font-display text-sm text-paper transition-colors hover:bg-paper hover:text-ink disabled:opacity-50"
			>
				{editingId === null ? 'create' : 'save'}
			</button>
		</div>

		{#if formError}
			<div class="mt-3"><ErrorStrip error={formError} /></div>
		{/if}
	</form>

	{#if listError}
		<div class="mt-6"><ErrorStrip error={listError} /></div>
	{/if}

	<!-- table -->
	<div class="mt-6 overflow-x-auto border border-hairline">
		<table class="w-full text-sm">
			<thead>
				<tr class="border-b border-hairline bg-surface">
					{#each columns as col (col.label)}
						<th class="px-3 py-2 text-left">
							{#if col.field}
								<button
									type="button"
									class="label cursor-pointer hover:text-ink"
									onclick={() => toggleSort(col.field)}
								>
									{col.label}{sortField === col.field ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
								</button>
							{:else}
								<span class="label">{col.label}</span>
							{/if}
						</th>
					{/each}
					<th class="px-3 py-2 text-right"><span class="label">actions</span></th>
				</tr>
			</thead>
			<tbody>
				{#if pageData && pageData.content.length > 0}
					{#each pageData.content as row (row.id)}
						<tr class="border-b border-hairline last:border-b-0 hover:bg-surface">
							<td class="px-3 py-2 font-mono text-muted">{row.id}</td>
							<td class="px-3 py-2 text-ink" title={row.description}>{row.name}</td>
							<td class="px-3 py-2 font-mono">{formatMoney(row.amount)}</td>
							<td class="px-3 py-2 font-mono text-xs">{humanize(row.category)}</td>
							<td class="px-3 py-2 font-mono text-xs text-muted">
								{row.tags.map(humanize).join(', ')}
							</td>
							<td class="px-3 py-2 font-mono text-xs text-muted">{row.accountName ?? '—'}</td>
							<td class="px-3 py-2 font-mono text-xs text-muted"
								>{formatDateTime(row.transactionDate)}</td
							>
							<td class="px-3 py-2 text-right whitespace-nowrap">
								<button
									type="button"
									class="label cursor-pointer hover:text-ink"
									onclick={() => startEdit(row)}
								>
									edit
								</button>
								<button
									type="button"
									class="label ml-3 cursor-pointer hover:text-danger"
									onclick={() => remove(row.id)}
								>
									delete
								</button>
							</td>
						</tr>
					{/each}
				{:else}
					<tr>
						<td colspan="8" class="px-3 py-8 text-center font-mono text-sm text-muted">
							{loading ? 'loading …' : listError ? '—' : 'no records'}
						</td>
					</tr>
				{/if}
			</tbody>
		</table>
	</div>

	<!-- pagination -->
	<div class="mt-3 flex items-center justify-between">
		<div class="flex items-center gap-3">
			<button
				type="button"
				class="label cursor-pointer hover:text-ink disabled:cursor-default disabled:opacity-40"
				disabled={!pageData || pageData.first}
				onclick={() => (pageNumber = pageNumber - 1)}
			>
				← prev
			</button>
			<span class="label">
				page {pageData ? pageData.number + 1 : '–'} / {pageData?.totalPages ?? '–'}
			</span>
			<button
				type="button"
				class="label cursor-pointer hover:text-ink disabled:cursor-default disabled:opacity-40"
				disabled={!pageData || pageData.last}
				onclick={() => (pageNumber = pageNumber + 1)}
			>
				next →
			</button>
		</div>
		<div class="flex items-center gap-2">
			<span class="label">{pageData?.totalElements ?? 0} total · size</span>
			<select
				bind:value={pageSize}
				onchange={() => (pageNumber = 0)}
				class="border-hairline bg-paper py-0.5 pr-7 font-mono text-xs focus:border-ink focus:ring-0"
			>
				{#each [10, 20, 50] as s (s)}
					<option value={s}>{s}</option>
				{/each}
			</select>
		</div>
	</div>
</section>
