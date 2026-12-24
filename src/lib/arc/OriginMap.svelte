<script lang="ts">
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
	import type { Prepared } from './atlas';
	import { ORIGINS } from './origins';
	import { categoryOf, shortName, isMyth } from './index';
	import { GOLD_ID } from './era';
	import { loadGrid, loadRivers, sampleBase, paintBase, rgbOf, BASE_CREDIT, type Grid, type GridId, type Sampled } from './basemap';
	// @ts-expect-error: a plain JS module without types
	import { loadCoarse } from '$lib/world/history.js';

	let {
		list,
		beat,
		reduced = false,
		onopen
	}: { list: Prepared[]; beat: string | null; reduced?: boolean; onopen: (id: string) => void } = $props();

	// The parts of the world to frame: [west, south, east, north].
	const REGIONS = [
		{ id: 'world', name: 'World', box: [-134, -40, 154, 67] },
		{ id: 'europe', name: 'Europe and the Mediterranean', box: [-24, 27, 44, 67] },
		{ id: 'asia', name: 'East Asia', box: [104, 24, 145, 44] },
		{ id: 'africa', name: 'Africa', box: [-20, -12, 52, 36] }
	] as const;
	let region = $state<(typeof REGIONS)[number]['id']>('world');
	const box = new Tween<number[]>([...REGIONS[0].box], { duration: 650, easing: cubicInOut });
	$effect(() => {
		const b = REGIONS.find((r) => r.id === region)!.box;
		box.set([...b], { duration: reduced ? 0 : 650 });
	});

	let W = $state(900);
	const H = $derived(Math.round(W * 0.52));
	let land = $state.raw<any>(null);
	onMount(() => {
		loadCoarse().then((l: any) => (land = l));
	});

	const proj = $derived.by(() => {
		const [w, s, e, n] = box.current;
		return geoNaturalEarth1().fitExtent(
			[
				[10, 10],
				[W - 10, H - 10]
			],
			{ type: 'MultiPoint', coordinates: [[w, n], [e, n], [w, s], [e, s], [(w + e) / 2, n], [(w + e) / 2, s]] } as any
		);
	});
	const path = $derived(geoPath(proj));
	const R = 5.5;

	// ---- base layers: shaded relief, rivers and where people live today ----
	let layers = $state({ relief: true, pop: true });
	let grids = $state.raw<{ relief: Grid[]; pop: Grid[] }>({ relief: [], pop: [] });
	let rivers = $state.raw<{ rank: number; geo: any }[] | null>(null);
	onMount(() => {
		loadRivers().then((r) => (rivers = r));
	});
	$effect(() => {
		const ids: GridId[] = region === 'world' ? ['world'] : ['world', region];
		let live = true;
		Promise.all([Promise.all(ids.map((id) => loadGrid('relief', id))), Promise.all(ids.map((id) => loadGrid('pop', id)))]).then(([r, p]) => {
			if (live) grids = { relief: r.filter((g): g is Grid => !!g), pop: p.filter((g): g is Grid => !!g) };
		});
		return () => (live = false);
	});

	let canvas = $state<HTMLCanvasElement>();
	let mapEl = $state<HTMLDivElement>();
	let sampled: Sampled | null = null;
	let shown = $state(false);
	// Sample the grids under every pixel: quick and coarse while the frame is
	// moving, then sharp (at the screen's pixel ratio) once it settles.
	$effect(() => {
		const p = proj;
		const g = grids;
		const w = W;
		const h = H;
		const moving = box.current.some((v, i) => Math.abs(v - box.target[i]) > 1e-6);
		if (!canvas || !g.relief.length) return;
		const scale = moving ? 0.5 : Math.min(2, window.devicePixelRatio || 1);
		const cw = Math.round(w * scale);
		const ch = Math.round(h * scale);
		const id = requestAnimationFrame(() => {
			if (!canvas) return;
			sampled = sampleBase(p, cw, ch, scale, g.relief, g.pop);
			canvas.width = cw;
			canvas.height = ch;
			paint();
			shown = true;
		});
		return () => cancelAnimationFrame(id);
	});
	function paint() {
		if (!canvas || !sampled || !mapEl) return;
		const cs = getComputedStyle(mapEl);
		const v = (k: string) => cs.getPropertyValue(k).trim();
		paintBase(canvas.getContext('2d')!, sampled, {
			relief: layers.relief,
			pop: layers.pop,
			shade: rgbOf(v('--relief-shade')),
			light: rgbOf(v('--relief-light')),
			people: rgbOf(v('--people')),
			shadeAlpha: +v('--relief-shade-a') || 0.4,
			lightAlpha: +v('--relief-light-a') || 0.2,
			peopleAlpha: +v('--people-a') || 0.7
		});
	}
	// Repaint (without resampling) when a layer is switched or the theme changes.
	$effect(() => {
		layers.relief;
		layers.pop;
		paint();
	});
	onMount(() => {
		const themed = mapEl?.closest('[data-theme]');
		if (!themed) return;
		const mo = new MutationObserver(() => requestAnimationFrame(paint));
		mo.observe(themed, { attributes: true, attributeFilter: ['data-theme'] });
		return () => mo.disconnect();
	});

	type Dot = { P: Prepared; tx: number; ty: number; x: number; y: number; fanned: boolean };
	// One dot per story. Stories that start within a few pixels of each other
	// fan out round their shared point, each with a thin line back to it.
	const dots = $derived.by(() => {
		const raw = list
			.map((P) => {
				const o = ORIGINS[P.un.id];
				if (!o) return null;
				const p = proj([o.lon, o.lat]);
				// Only stories inside the current frame.
				if (!p || p[0] < 4 || p[0] > W - 4 || p[1] < 4 || p[1] > H - 4) return null;
				return { P, tx: p[0], ty: p[1], x: p[0], y: p[1], fanned: false };
			})
			.filter((d): d is Dot => !!d);
		const seen = new Set<Dot>();
		for (const d of raw) {
			if (seen.has(d)) continue;
			const group = raw.filter((q) => !seen.has(q) && Math.hypot(q.tx - d.tx, q.ty - d.ty) < R * 3.4);
			group.forEach((q) => seen.add(q));
			if (group.length < 2) continue;
			const cx = group.reduce((a, q) => a + q.tx, 0) / group.length;
			const cy = group.reduce((a, q) => a + q.ty, 0) / group.length;
			const rr = R * 2 + group.length * 1.6;
			group.forEach((q, i) => {
				const a = -Math.PI / 2 + (i / group.length) * Math.PI * 2;
				q.x = cx + Math.cos(a) * rr;
				q.y = cy + Math.sin(a) * rr;
				q.fanned = true;
			});
		}
		return raw;
	});

	// Labels try the right, left, above and below of their dot, and give way
	// to dots and to labels already placed. One that fits nowhere waits for a
	// hover or a closer view.
	const labels = $derived.by(() => {
		const rects: { x: number; y: number; w: number; h: number }[] = dots.map((d) => ({ x: d.x - R - 1, y: d.y - R - 1, w: 2 * R + 2, h: 2 * R + 2 }));
		const hit = (r: { x: number; y: number; w: number; h: number }) =>
			r.x < 2 || r.x + r.w > W - 2 || r.y < 2 || r.y + r.h > H - 2 || rects.some((q) => r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h);
		const out = new Map<string, { x: number; y: number; anchor: 'start' | 'end' | 'middle' } | null>();
		const order = [...dots].sort((a, b) => a.y - b.y || a.x - b.x);
		for (const d of order) {
			const w = (shortName(d.P.un).length + (isMyth(d.P.un.id) ? 2 : 0)) * 6.1 + 4;
			const h = 14;
			// Beside the dot first, then above or below it, then a step up or down.
			const tries = [0, -11, 11, -22, 22].flatMap((dy) => [
				{ r: { x: d.x + R + 4, y: d.y + dy - h / 2, w, h }, at: { x: d.x + R + 5, y: d.y + dy + 4, anchor: 'start' as const } },
				{ r: { x: d.x - R - 4 - w, y: d.y + dy - h / 2, w, h }, at: { x: d.x - R - 5, y: d.y + dy + 4, anchor: 'end' as const } },
				...(dy === 0
					? [
							{ r: { x: d.x - w / 2, y: d.y - R - 3 - h, w, h }, at: { x: d.x, y: d.y - R - 6, anchor: 'middle' as const } },
							{ r: { x: d.x - w / 2, y: d.y + R + 3, w, h }, at: { x: d.x, y: d.y + R + 14, anchor: 'middle' as const } }
						]
					: [])
			]);
			const ok = tries.find((t) => !hit(t.r));
			if (ok) rects.push(ok.r);
			out.set(d.P.un.id, ok ? ok.at : null);
		}
		return out;
	});
	const hidden = $derived([...labels.values()].filter((v) => !v).length);

	const hasBeat = (P: Prepared) => !beat || P.un.beats.some((t) => t.beat === beat);
	let hover = $state<string | null>(null);
	const info = $derived(hover ? { P: list.find((q) => q.un.id === hover), o: ORIGINS[hover] } : null);
</script>

<div class="regions" role="radiogroup" aria-label="Part of the world">
	{#each REGIONS as r}
		<button role="radio" aria-checked={region === r.id} class:on={region === r.id} onclick={() => (region = r.id)}>{r.name}</button>
	{/each}
</div>

<div class="map" bind:clientWidth={W} bind:this={mapEl}>
	<svg class="base" viewBox="0 0 {W} {H}" width={W} height={H} aria-hidden="true">
		<defs>
			<clipPath id="map-clip"><rect width={W} height={H} rx="4" /></clipPath>
		</defs>
		<g clip-path="url(#map-clip)">
			<path d={path(geoGraticule10()) ?? ''} class="grat" />
			{#if land}<path d={path(land) ?? ''} class="land" />{/if}
		</g>
	</svg>
	<canvas bind:this={canvas} class="raster" class:shown style="width:{W}px;height:{H}px" aria-hidden="true"></canvas>
	<svg class="top" viewBox="0 0 {W} {H}" width={W} height={H} role="group" aria-label="Where each story world comes from">
		{#if rivers && layers.relief}
			<g clip-path="url(#map-clip)" class="rivers" aria-hidden="true">
				{#each rivers as r (r.rank)}
					<path d={path(r.geo) ?? ''} style="stroke-width:{r.rank <= 1 ? 1.1 : r.rank <= 3 ? 0.8 : 0.55}" />
				{/each}
			</g>
		{/if}
		{#each dots as d (d.P.un.id)}
			{#if d.fanned}
				<path class="lead" d="M{d.tx} {d.ty}L{d.x} {d.y}" />
				<circle class="true" cx={d.tx} cy={d.ty} r="1.6" />
			{/if}
		{/each}
		{#each dots as d (d.P.un.id)}
			{@const L = labels.get(d.P.un.id)}
			{@const o = ORIGINS[d.P.un.id]}
			<g
				class="dot"
				class:dim={!hasBeat(d.P)}
				class:on={hover === d.P.un.id}
				style="--hue:{d.P.un.palette.hue}"
				role="button"
				tabindex="0"
				aria-label="{d.P.un.name}. {categoryOf(d.P.un.id).name}. {o.made ? 'Made at' : 'From'} {o.place}. {o.why} Open it."
				onclick={() => onopen(d.P.un.id)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onopen(d.P.un.id))}
				onpointerenter={() => (hover = d.P.un.id)}
				onpointerleave={() => (hover = null)}
				onfocus={() => (hover = d.P.un.id)}
				onblur={() => (hover = null)}
			>
				<circle cx={d.x} cy={d.y} r={R + 6} class="hit" />
				{#if d.P.un.id === GOLD_ID}
					<circle cx={d.x} cy={d.y} r={R + 6} class="halo" />
					<g class="rays" aria-hidden="true">
						{#each Array(12) as _, k}
							{@const a = (k / 12) * Math.PI * 2}
							<path d="M{d.x + Math.cos(a) * (R + 2.5)} {d.y + Math.sin(a) * (R + 2.5)}L{d.x + Math.cos(a) * (R + (k % 2 ? 6 : 9))} {d.y + Math.sin(a) * (R + (k % 2 ? 6 : 9))}" />
						{/each}
					</g>
				{/if}
				<circle cx={d.x} cy={d.y} r={R} class="disc" class:gold={d.P.un.id === GOLD_ID} />
				{#if o.made}<circle cx={d.x} cy={d.y} r={R - 2.6} class="core" />{/if}
				{#if L}
					<text x={L.x} y={L.y} text-anchor={L.anchor}>{#if isMyth(d.P.un.id)}<tspan class="myth" aria-hidden="true">✦ </tspan>{/if}{shortName(d.P.un)}</text>
				{:else if hover === d.P.un.id}
					<text x={d.x + R + 5} y={d.y + 4}>{#if isMyth(d.P.un.id)}<tspan class="myth" aria-hidden="true">✦ </tspan>{/if}{shortName(d.P.un)}</text>
				{/if}
			</g>
		{/each}
	</svg>
</div>

<div class="legend">
	<button aria-pressed={layers.relief} onclick={() => (layers.relief = !layers.relief)}>
		<span class="sw relief" aria-hidden="true"></span>Terrain and rivers
	</button>
	<button aria-pressed={layers.pop} onclick={() => (layers.pop = !layers.pop)}>
		<span class="sw ramp" aria-hidden="true"></span>Where people live today
		<span class="scale" aria-hidden="true">few → many</span>
	</button>
	<span class="credit">Relief and rivers: {BASE_CREDIT.relief}. People, 2026: {BASE_CREDIT.pop}.</span>
</div>

<p class="where" aria-hidden="true">
	{#if info?.P && info.o}
		<b>{info.P.un.name}</b>: {info.o.place}. {info.o.why}
	{:else}
		A ✦ before a name marks a mythology. Each dot is where a story was gathered, written down or made, not where it is set. A ring marks a book, film or manga; a solid dot, a myth, scripture or legend. Dots that share a place fan out round it.
		{#if hidden}{hidden} {hidden === 1 ? 'name is' : 'names are'} hidden for room: hover a dot, or choose a closer view.{/if}
	{/if}
</p>

<style>
	.regions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 4px 0 10px;
	}
	.regions button {
		all: unset;
		cursor: pointer;
		padding: 4px 10px;
		border-radius: 999px;
		font: 400 12.5px/1.3 var(--ui);
		color: var(--muted);
		box-shadow: inset 0 0 0 1px var(--rule);
	}
	.regions button.on {
		color: var(--ink);
		box-shadow: inset 0 0 0 1px var(--ink-2);
	}
	.regions button:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.map {
		position: relative;
	}
	/* Base layer colours, read by the canvas painter and the legend. */
	.map,
	.legend {
		--relief-shade: #050a18;
		--relief-shade-a: 0.65;
		--relief-light: #ffffff;
		--relief-light-a: 0.1;
		--people: #9fdcff;
		--people-a: 0.8;
		--river: #6f9fd6;
	}
	:global(.arc[data-theme='light']) .map,
	:global(.arc[data-theme='light']) .legend {
		--relief-shade: #1c2747;
		--relief-shade-a: 0.48;
		--relief-light: #ffffff;
		--relief-light-a: 0.55;
		--people: #1f5ea8;
		--people-a: 0.62;
		--river: #4a7fbf;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.raster,
	svg.top {
		position: absolute;
		left: 0;
		top: 0;
	}
	.raster {
		display: block;
		border-radius: 4px;
		pointer-events: none;
		opacity: 0;
	}
	.raster.shown {
		opacity: 1;
	}
	@media (prefers-reduced-motion: no-preference) {
		.raster {
			transition: opacity 0.6s;
		}
	}
	.rivers path {
		fill: none;
		stroke: var(--river);
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0.55;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 14px;
		margin: 8px 0 0;
		font: 400 12px/1.4 var(--ui);
		color: var(--muted);
	}
	.legend button {
		all: unset;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--ink-2);
		opacity: 0.5;
	}
	.legend button[aria-pressed='true'] {
		opacity: 1;
	}
	.legend button:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
		border-radius: 3px;
	}
	.sw {
		display: inline-block;
		width: 22px;
		height: 10px;
		border-radius: 2px;
		box-shadow: inset 0 0 0 1px var(--rule);
	}
	.sw.relief {
		background: linear-gradient(135deg, color-mix(in srgb, var(--relief-light) 40%, transparent), transparent 45%, color-mix(in srgb, var(--relief-shade) 50%, transparent));
	}
	.sw.ramp {
		width: 40px;
		background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--people) 80%, transparent));
	}
	.scale {
		color: var(--muted);
		font-size: 11px;
	}
	.credit {
		flex-basis: 100%;
		font-size: 11px;
	}
	.grat {
		fill: none;
		stroke: var(--rule);
		stroke-width: 0.5;
		opacity: 0.6;
	}
	.land {
		fill: color-mix(in oklab, var(--ink-2) 10%, var(--bg));
		stroke: color-mix(in oklab, var(--ink-2) 35%, transparent);
		stroke-width: 0.5;
	}
	.lead {
		stroke: var(--ink-2);
		stroke-width: 0.6;
		opacity: 0.7;
	}
	.true {
		fill: var(--ink);
	}
	.dot {
		cursor: pointer;
		outline: none;
		transition: opacity 0.25s;
	}
	.dot.dim {
		opacity: 0.25;
	}
	.hit {
		fill: transparent;
	}
	.disc {
		fill: var(--hue);
		stroke: var(--bg);
		stroke-width: 1.5;
	}
	.core {
		fill: var(--bg);
	}
	.dot.on .disc,
	.dot:focus-visible .disc {
		stroke: var(--ink);
	}
	.dot:focus-visible .hit {
		stroke: var(--focus);
		stroke-width: 2;
	}
	text {
		font: 400 11.5px var(--ui);
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--bg);
		stroke-width: 3px;
		stroke-linejoin: round;
	}
	.dot.on text {
		font-weight: 500;
	}
	.where {
		min-height: 3em;
		max-width: 68ch;
		margin: 8px 0 24px;
		font: 400 13px/1.5 var(--ui);
		color: var(--muted);
	}
	.where b {
		font-weight: 500;
		color: var(--ink);
	}
	.disc.gold {
		fill: oklch(0.8 0.14 85);
	}
	.halo {
		fill: oklch(0.86 0.13 88 / 0.35);
		filter: blur(3px);
	}
	.rays path {
		stroke: oklch(0.78 0.14 82);
		stroke-width: 1;
		stroke-linecap: round;
	}
	@media (prefers-reduced-motion: no-preference) {
		.halo {
			animation: halo 5s ease-in-out infinite alternate;
		}
	}
	@keyframes halo {
		from {
			opacity: 0.4;
		}
		to {
			opacity: 1;
		}
	}
	.myth {
		fill: var(--muted);
		font-size: 0.85em;
	}
</style>
