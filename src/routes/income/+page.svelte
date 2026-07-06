<script lang="ts">
	import TransactionPage from '$lib/components/TransactionPage.svelte';
	import { incomeApi } from '$lib/api/client';
	import { INCOME_CATEGORIES } from '$lib/api/types';
</script>

<svelte:head><title>income · budgeter</title></svelte:head>

<TransactionPage title="income" categories={INCOME_CATEGORIES} api={incomeApi} />
