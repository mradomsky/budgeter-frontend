<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import HealthDot from '$lib/components/HealthDot.svelte';

	let { children } = $props();

	const links = [
		{ href: resolve('/expenses'), label: 'expenses' },
		{ href: resolve('/income'), label: 'income' },
		{ href: resolve('/import'), label: 'import' },
		{ href: resolve('/net-worth'), label: 'net worth' },
		{ href: resolve('/portfolio'), label: 'portfolio' },
		{ href: resolve('/accounts'), label: 'accounts' }
	];
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="mx-auto min-h-screen max-w-5xl px-4">
	<header class="flex items-baseline justify-between border-b border-hairline py-4">
		<div class="flex items-baseline gap-8">
			<a href={resolve('/expenses')} class="font-display text-lg font-bold tracking-tight text-ink">
				budgeter<span class="text-brand">_</span>
			</a>
			<nav class="flex gap-6">
				{#each links as link (link.href)}
					<a
						href={link.href}
						class="label pb-1 transition-colors hover:text-ink {page.url.pathname === link.href
							? 'border-b border-ink text-ink!'
							: ''}"
					>
						{link.label}
					</a>
				{/each}
			</nav>
		</div>
		<HealthDot />
	</header>

	<main class="py-8">
		{@render children()}
	</main>

	<footer class="border-t border-hairline py-4">
		<span class="label">budgeter api test console · localhost:8080</span>
	</footer>
</div>
