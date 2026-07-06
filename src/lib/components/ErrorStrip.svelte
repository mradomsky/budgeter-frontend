<script lang="ts">
	import { ApiError } from '$lib/api/client';

	let { error }: { error: unknown } = $props();

	const detail = $derived(error instanceof ApiError ? error.body : null);
	const message = $derived(error instanceof Error ? error.message : String(error));
</script>

<div class="border border-danger bg-surface px-4 py-3 text-sm" data-testid="error-strip">
	<span class="label text-danger!">error</span>
	<p class="mt-1 font-mono text-ink">{message}</p>
	{#if detail}
		<p class="mt-1 font-mono text-xs text-muted">
			{detail.status}
			{detail.error} · {detail.path} · {detail.timestamp}
		</p>
	{/if}
</div>
