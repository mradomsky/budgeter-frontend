<script lang="ts">
	import TransactionPage from '$lib/components/TransactionPage.svelte';
	import { expenseApi } from '$lib/api/client';
	import { EXPENSE_CATEGORIES } from '$lib/api/types';
</script>

<svelte:head><title>expenses · budgeter</title></svelte:head>

<TransactionPage title="expense" categories={EXPENSE_CATEGORIES} api={expenseApi} />
