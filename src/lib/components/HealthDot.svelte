<script lang="ts">
	import { getHealth } from '$lib/api/client';

	let status = $state<'UP' | 'DOWN' | 'UNKNOWN'>('UNKNOWN');

	$effect(() => {
		let cancelled = false;
		const check = async () => {
			const s = await getHealth();
			if (!cancelled) status = s;
		};
		check();
		const timer = setInterval(check, 10_000);
		return () => {
			cancelled = true;
			clearInterval(timer);
		};
	});
</script>

<span class="flex items-center gap-2" title="backend /actuator/health">
	<span
		class="inline-block size-2 rounded-full {status === 'UP'
			? 'bg-brand-bright'
			: status === 'DOWN'
				? 'bg-danger'
				: 'bg-faint'}"
	></span>
	<span class="label">{status === 'UNKNOWN' ? '···' : status}</span>
</span>
