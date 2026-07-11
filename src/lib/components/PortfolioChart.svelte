<script lang="ts">
	import type { PortfolioHistoryPoint } from '$lib/api/types';
	import { formatMoney } from '$lib/format';

	let {
		points,
		showRealized = false,
		showDividends = false
	}: {
		points: PortfolioHistoryPoint[];
		showRealized?: boolean;
		showDividends?: boolean;
	} = $props();

	// Series colors: identity carried by color + dash pattern + legend, never color alone
	const SERIES = {
		value: { label: 'value', color: 'var(--color-ink)', dash: '' },
		invested: { label: 'invested', color: 'var(--color-muted)', dash: '6 4' },
		realized: { label: 'realized', color: 'var(--color-brand)', dash: '' },
		dividends: { label: 'dividends', color: 'var(--color-ink-soft)', dash: '2 4' }
	} as const;

	const W = 800;
	const H = 320;
	const PAD = { left: 62, right: 16, top: 16, bottom: 30 };

	let hoverIndex = $state<number | null>(null);

	let activeSeries = $derived([
		{ key: 'value' as const, get: (p: PortfolioHistoryPoint) => p.valueEur },
		{ key: 'invested' as const, get: (p: PortfolioHistoryPoint) => p.investedEur },
		...(showRealized
			? [{ key: 'realized' as const, get: (p: PortfolioHistoryPoint) => p.realizedEur }]
			: []),
		...(showDividends
			? [{ key: 'dividends' as const, get: (p: PortfolioHistoryPoint) => p.dividendsEur }]
			: [])
	]);

	let yMax = $derived(
		Math.max(1, ...points.flatMap((p) => activeSeries.map((s) => s.get(p)))) * 1.05
	);
	let yMin = $derived(Math.min(0, ...points.flatMap((p) => activeSeries.map((s) => s.get(p)))));

	function x(i: number): number {
		if (points.length <= 1) return PAD.left;
		return PAD.left + (i / (points.length - 1)) * (W - PAD.left - PAD.right);
	}

	function y(v: number): number {
		return PAD.top + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD.top - PAD.bottom);
	}

	function path(get: (p: PortfolioHistoryPoint) => number): string {
		return points
			.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(get(p)).toFixed(1)}`)
			.join('');
	}

	// ~5 horizontal gridlines at round values
	let yTicks = $derived.by(() => {
		const span = yMax - yMin;
		const step = Math.pow(10, Math.floor(Math.log10(span / 4)));
		const nice = [1, 2, 2.5, 5, 10].map((m) => m * step).find((s) => span / s <= 5) ?? step * 10;
		const ticks: number[] = [];
		for (let v = Math.ceil(yMin / nice) * nice; v <= yMax; v += nice) ticks.push(v);
		return ticks;
	});

	// ~6 x labels, evenly spaced indices
	let xTicks = $derived.by(() => {
		const n = Math.min(6, points.length);
		if (n < 2) return points.length ? [0] : [];
		return Array.from({ length: n }, (_, k) => Math.round((k / (n - 1)) * (points.length - 1)));
	});

	function onMove(event: MouseEvent) {
		const svg = event.currentTarget as SVGSVGElement;
		const rect = svg.getBoundingClientRect();
		const px = ((event.clientX - rect.left) / rect.width) * W;
		const frac = (px - PAD.left) / (W - PAD.left - PAD.right);
		hoverIndex = Math.max(0, Math.min(points.length - 1, Math.round(frac * (points.length - 1))));
	}

	let hover = $derived(hoverIndex !== null && points[hoverIndex] ? points[hoverIndex] : null);
	let tooltipLeftSide = $derived(hoverIndex !== null && x(hoverIndex) > W * 0.55);

	function compactMoney(v: number): string {
		if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`;
		return v.toFixed(0);
	}
</script>

<div class="relative">
	<!-- legend -->
	<div class="flex flex-wrap gap-4 pb-2">
		{#each activeSeries as s (s.key)}
			<span class="flex items-center gap-1.5">
				<svg width="22" height="8" aria-hidden="true">
					<line
						x1="1"
						y1="4"
						x2="21"
						y2="4"
						stroke={SERIES[s.key].color}
						stroke-width="2"
						stroke-dasharray={SERIES[s.key].dash}
					/>
				</svg>
				<span class="label">{SERIES[s.key].label}</span>
			</span>
		{/each}
	</div>

	<svg
		viewBox="0 0 {W} {H}"
		class="w-full border border-hairline bg-paper"
		role="img"
		aria-label="Portfolio value over time"
		onmousemove={onMove}
		onmouseleave={() => (hoverIndex = null)}
	>
		<!-- gridlines + y labels -->
		{#each yTicks as tick (tick)}
			<line
				x1={PAD.left}
				y1={y(tick)}
				x2={W - PAD.right}
				y2={y(tick)}
				stroke="var(--color-hairline)"
				stroke-width="1"
			/>
			<text
				x={PAD.left - 8}
				y={y(tick) + 3}
				text-anchor="end"
				class="fill-[var(--color-muted)] font-mono text-[10px]"
			>
				{compactMoney(tick)}
			</text>
		{/each}

		<!-- x labels -->
		{#each xTicks as i (i)}
			<text
				x={x(i)}
				y={H - 8}
				text-anchor="middle"
				class="fill-[var(--color-muted)] font-mono text-[10px]"
			>
				{points[i].date.slice(0, 7)}
			</text>
		{/each}

		<!-- series lines -->
		{#each activeSeries as s (s.key)}
			<path
				d={path(s.get)}
				fill="none"
				stroke={SERIES[s.key].color}
				stroke-width="2"
				stroke-dasharray={SERIES[s.key].dash}
			/>
		{/each}

		<!-- hover crosshair + markers -->
		{#if hover !== null && hoverIndex !== null}
			<line
				x1={x(hoverIndex)}
				y1={PAD.top}
				x2={x(hoverIndex)}
				y2={H - PAD.bottom}
				stroke="var(--color-faint)"
				stroke-width="1"
			/>
			{#each activeSeries as s (s.key)}
				<circle
					cx={x(hoverIndex)}
					cy={y(s.get(hover))}
					r="4"
					fill={SERIES[s.key].color}
					stroke="var(--color-paper)"
					stroke-width="2"
				/>
			{/each}
		{/if}
	</svg>

	<!-- tooltip -->
	{#if hover !== null && hoverIndex !== null}
		<div
			class="pointer-events-none absolute top-10 border border-hairline bg-paper px-3 py-2 text-xs shadow-sm"
			style={tooltipLeftSide
				? `right: ${100 - (x(hoverIndex) / W) * 100 + 2}%`
				: `left: ${(x(hoverIndex) / W) * 100 + 2}%`}
		>
			<div class="label">{hover.date}</div>
			<div class="mt-1 grid grid-cols-[auto_auto] gap-x-3 font-mono">
				<span class="text-muted">value</span><span class="text-right text-ink"
					>{formatMoney(hover.valueEur)}</span
				>
				<span class="text-muted">invested</span><span class="text-right text-ink"
					>{formatMoney(hover.investedEur)}</span
				>
				<span class="text-muted">gain</span><span
					class="text-right {hover.gainEur >= 0 ? 'text-brand' : 'text-danger'}"
					>{formatMoney(hover.gainEur)}{hover.gainPct !== null
						? ` (${hover.gainPct.toFixed(1)}%)`
						: ''}</span
				>
				{#if showRealized}
					<span class="text-muted">realized</span><span class="text-right text-ink"
						>{formatMoney(hover.realizedEur)}</span
					>
				{/if}
				{#if showDividends}
					<span class="text-muted">dividends</span><span class="text-right text-ink"
						>{formatMoney(hover.dividendsEur)}</span
					>
				{/if}
			</div>
		</div>
	{/if}
</div>
