<script lang="ts">
	import { placeTip } from './tip';
	import { onMount } from 'svelte';
	import type { ArcPoint, Character } from './types';
	import { BEAT_BY_ID } from './beats';
	import { STATUS, KIND_NAME, categoryOf, GOLD_ID } from './index';
	import { fmtT, workSpan, fmtRelease, packLanes, tickStep, breakLabel } from './layout';
	import { easeInOut, type Prepared } from './atlas';
	import { markSvg, texture } from './marks';
	import { eraHues, eraOfWork } from './era';
	import { AUTHORS } from './authors';
	import Lineage from './Lineage.svelte';
	import StoryCircle from './StoryCircle.svelte';
	import WorldPicture from './WorldPicture.svelte';
	import StoryMap from './StoryMap.svelte';
	import Map3D from './Map3D.svelte';
	import { loadWorld, peekWorld, type World } from './worlds';
	import { PORTRAITS, STILLS } from './portraits';

	let {
		P,
		beat,
		reduced = false,
		onbeat,
		onclose
	}: {
		P: Prepared;
		beat: string | null;
		reduced?: boolean;
		onbeat: (id: string | null) => void;
		onclose: () => void;
	} = $props();

	const un = $derived(P.un);
	const author = $derived(AUTHORS[P.un.id]);
	// The world map's data is its own chunk: fetch it for this universe.
	let world = $state.raw<World | undefined>(peekWorld(P.un.id));
	$effect(() => {
		const id = P.un.id;
		let live = true;
		world = peekWorld(id);
		loadWorld(id).then((w) => {
			if (live) world = w;
		});
		return () => (live = false);
	});
	const faces = $derived(PORTRAITS[P.un.id] ?? {});
	const stills = $derived(STILLS[P.un.id] ?? []);
	let showSpoilers = $state(false);
	// A world drawn differently in different ages (Middle-earth) gets a switch;
	// it starts on the last age, the one most of the story is set in.
	let ageIx = $state<number | null>(null);
	/** Terrain models built in Blender (scripts/arc-3d), by universe, with the map box each was built for. */
	const THREE_D: Record<string, { id: string; box: number[] }> = { chinese: { id: 'journey-west', box: [62, 21, 125, 46] } };
	let in3d = $state(false);
	const ageMaps = $derived(world?.ages ?? []);
	const shownAge = $derived(ageMaps.length ? ageMaps[ageIx ?? ageMaps.length - 1] : null);
	const shownWorld = $derived(world && shownAge ? { ...world, drawn: shownAge.map, geo: shownAge.geo } : world);
	const model3d = $derived.by(() => {
		const m = THREE_D[un.id];
		const b = shownWorld?.geo?.box;
		return m && b && m.box.every((v, i) => v === b[i]) ? m.id : null;
	});
	const hues = $derived(eraHues(P.un));
	const toU = (t: number) => P.scale.toU(t);

	let W = $state(900);
	let d0 = $state(0);
	let d1 = $state(1);
	let raf = 0;

	function zoomTo(a: number, b: number) {
		const minW = 0.0015;
		if (b - a < minW) {
			const m = (a + b) / 2;
			a = m - minW / 2;
			b = m + minW / 2;
		}
		const w = Math.min(1, b - a);
		a = Math.max(0, Math.min(1 - w, a));
		b = a + w;
		cancelAnimationFrame(raf);
		if (reduced) {
			d0 = a;
			d1 = b;
			return;
		}
		const s0 = d0,
			s1 = d1,
			t0 = performance.now();
		const step = (now: number) => {
			const k = easeInOut(Math.min(1, (now - t0) / 650));
			d0 = s0 + (a - s0) * k;
			d1 = s1 + (b - s1) * k;
			if (k < 1) raf = requestAnimationFrame(step);
		};
		raf = requestAnimationFrame(step);
	}
	function zoomBy(f: number, at = (d0 + d1) / 2) {
		const w = (d1 - d0) * f;
		const r = (at - d0) / (d1 - d0);
		zoomTo(at - r * w, at - r * w + w);
	}
	/** Shorten a label to fit a width, at roughly 6.3px a character. */
	const fit = (s: string, px: number) => {
		const n = Math.floor(px / 6.3);
		return s.length <= n ? s : n < 4 ? '' : s.slice(0, n - 1).trimEnd() + '\u2026';
	};
	const X = (u: number) => ((u - d0) / (d1 - d0)) * W;
	const Xt = (t: number) => X(toU(t));

	// ---- rows ----
	const TICK_H = 22;
	const AGE_Y = 26;
	const AGE_H = 20;
	const sagaLanes = $derived(packLanes(un.sagas, (s) => toU(s.start), (s) => Math.max(toU(s.end), toU(s.start) + 0.01), 0.005));
	const nS = $derived(Math.max(1, ...[...sagaLanes.values()].map((l) => l + 1)));
	const SAGA_Y = $derived(AGE_Y + AGE_H + 10);
	const workLanes = $derived(packLanes(un.works, (w) => toU(w.start), (w) => Math.max(toU(w.end), toU(w.start) + 0.012), 0.003));
	const nW = $derived(Math.max(1, ...[...workLanes.values()].map((l) => l + 1)));
	const WORK_Y = $derived(SAGA_Y + nS * 17 + 8);
	const BEAT_Y = $derived(WORK_Y + nW * 16 + 10);
	const CHART_Y = $derived(BEAT_Y + 40);
	const CHART_H = 300;
	const H = $derived(CHART_Y + CHART_H + 30);
	const fy = (f: number) => CHART_Y + CHART_H / 2 - f * (CHART_H / 2 - 18);

	// ---- ticks ----
	// Dated universes: round years at one even step, never inside a break.
	// Order universes have no years, so no ticks.
	const ticks = $derived.by(() => {
		if (un.timeKind !== 'years' || !un.fmt) return [];
		const visibleYears = (d1 - d0) * P.scale.rate;
		const step = tickStep(visibleYears, W);
		const out: { x: number; label: string }[] = [];
		const t0 = P.scale.fromU(d0);
		const t1 = P.scale.fromU(d1);
		let nextFree = -Infinity;
		for (let t = Math.ceil(t0 / step) * step; t <= t1; t += step) {
			if (P.scale.breaks.some((b) => t > b.t0 && t < b.t1)) continue;
			const x = Xt(t);
			if (x < 0 || x > W - 30 || x < nextFree) continue;
			const label = fmtT(un, t);
			out.push({ x, label });
			nextFree = x + label.length * 6.3 + 16;
		}
		return out;
	});
	const breaks = $derived(
		P.scale.breaks
			.map((b) => ({ ...b, x0: X(b.u0), x1: X(b.u1), label: breakLabel(b) }))
			.filter((b) => b.x1 > 0 && b.x0 < W)
	);

	// ---- characters ----
	// End labels: where several lines end close together, push their names
	// apart vertically so they don't print on top of each other.
	const labelY = $derived.by(() => {
		const ends = un.characters
			.filter((c) => c.points.length)
			.map((c) => {
				const last = [...c.points].sort((a, b) => b.t - a.t)[0];
				return { id: c.id, x: Xt(last.t), y: fy(last.f) + 4 };
			})
			.sort((a, b) => a.y - b.y);
		const out: Record<string, number> = {};
		const placed: { x: number; y: number }[] = [];
		for (const e of ends) {
			let y = e.y;
			for (const q of placed) if (Math.abs(q.x - e.x) < 90 && y - q.y < 14) y = q.y + 14;
			placed.push({ x: e.x, y });
			out[e.id] = y;
		}
		return out;
	});
	let follow = $state<string | null>(null);
	function pathFor(c: Character) {
		const pts = [...c.points].sort((a, b) => a.t - b.t).map((p) => [Xt(p.t), fy(p.f)]);
		let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
		for (let i = 1; i < pts.length; i++) {
			const [x0, y0] = pts[i - 1];
			const [x1, y1] = pts[i];
			const h = (x1 - x0) / 2;
			d += `C${(x0 + h).toFixed(1)} ${y0.toFixed(1)} ${(x1 - h).toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
		}
		return d;
	}
	const meets = $derived.by(() => {
		const g: Record<string, { x: number; y: number }[]> = {};
		for (const c of un.characters)
			for (const p of c.points)
				if (p.meet) (g[p.meet] ??= []).push({ x: Xt(p.t), y: fy(p.f) });
		return Object.values(g)
			.filter((v) => v.length > 1)
			.map((v) => ({ x: v.reduce((s, p) => s + p.x, 0) / v.length, y0: Math.min(...v.map((p) => p.y)), y1: Math.max(...v.map((p) => p.y)) }));
	});

	// ---- tooltip ----
	type Tip = { x: number; y: number; title: string; lines: string[]; status?: string };
	let tip = $state<Tip | null>(null);
	function tipPoint(c: Character, p: ArcPoint) {
		tip = { x: Xt(p.t), y: fy(p.f) - 10, title: c.name, lines: [p.label, fmtT(un, p.t), 'The height of the line is this page\u2019s reading.'], status: 'reading' };
	}

	// ---- drag and wheel ----
	let drag: { x: number; a: number; b: number } | null = null;
	function down(e: PointerEvent) {
		if ((e.target as Element).closest('[data-hit]')) return;
		drag = { x: e.clientX, a: d0, b: d1 };
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (!drag) return;
		const du = ((drag.x - e.clientX) / W) * (drag.b - drag.a);
		const w = drag.b - drag.a;
		const a = Math.max(0, Math.min(1 - w, drag.a + du));
		cancelAnimationFrame(raf);
		d0 = a;
		d1 = a + w;
	}
	const up = () => (drag = null);
	let svgEl: SVGSVGElement;
	onMount(() => {
		const wheel = (e: WheelEvent) => {
			const r = svgEl.getBoundingClientRect();
			const at = d0 + ((e.clientX - r.left) / W) * (d1 - d0);
			if (e.ctrlKey || e.metaKey) {
				e.preventDefault();
				cancelAnimationFrame(raf);
				const f = Math.exp(e.deltaY * 0.01);
				const w = Math.min(1, Math.max(0.0015, (d1 - d0) * f));
				const rr = (at - d0) / (d1 - d0);
				const a = Math.max(0, Math.min(1 - w, at - rr * w));
				d0 = a;
				d1 = a + w;
			} else if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
				e.preventDefault();
				const dx = e.shiftKey ? e.deltaY : e.deltaX;
				const w = d1 - d0;
				const a = Math.max(0, Math.min(1 - w, d0 + (dx / W) * w));
				d0 = a;
				d1 = a + w;
			}
		};
		svgEl.addEventListener('wheel', wheel, { passive: false });

		// Open on the whole story, then glide in to where the characters live.
		const us = un.characters.flatMap((c) => c.points.map((p) => toU(p.t)));
		let timer = 0;
		if (us.length) {
			const a = Math.min(...us),
				b = Math.max(...us);
			const pad = Math.max(0.02, (b - a) * 0.06);
			if (b - a < 0.85) timer = window.setTimeout(() => zoomTo(a - pad, b + pad), reduced ? 0 : 900);
		}
		return () => {
			clearTimeout(timer);
			svgEl.removeEventListener('wheel', wheel);
		};
	});
	function key(e: KeyboardEvent) {
		const w = d1 - d0;
		if (e.key === '+' || e.key === '=') zoomBy(0.6);
		else if (e.key === '-' || e.key === '_') zoomBy(1 / 0.6);
		else if (e.key === 'ArrowRight') zoomTo(d0 + w * 0.25, d1 + w * 0.25);
		else if (e.key === 'ArrowLeft') zoomTo(d0 - w * 0.25, d1 - w * 0.25);
		else if (e.key === '0') zoomTo(0, 1);
		else return;
		e.preventDefault();
	}

	const zoomed = $derived(d1 - d0 < 0.999);
	const where = $derived.by(() => {
		const mid = P.scale.fromU((d0 + d1) / 2);
		return un.ages.find((a) => mid >= a.start && mid <= a.end)?.name ?? '';
	});

	const emblem = $derived(markSvg(un.mark, un.palette.hue, 56));
	const tex = $derived(texture(un.mark, un.palette.hue));
	const ordered = $derived([...un.works].sort((a, b) => a.start - b.start || a.released - b.released));
	const followed = $derived(un.characters.find((c) => c.id === follow) ?? null);
	const clip = $derived(`arc-clip-${un.id}`);
</script>

<article class="uv" class:gold={un.id === GOLD_ID} style="--hue:{un.palette.hue};--deep:{un.palette.deep};--glow:{un.palette.glow};--tex:{tex}">
	<header class="uv-head">
		<button class="back" onclick={onclose}>All universes</button>
		<div class="uv-title">
			<span class="emblem" aria-hidden="true">{@html emblem}</span>
			<div>
				<h2 tabindex="-1" id="uv-title">{un.name}</h2>
				<p class="kind">{categoryOf(un.id).name}</p>
				<p class="kicker">{un.kicker}</p>
				<p class="nature">{un.nature}</p>
			</div>
			{#if author}
				<figure class="author">
					{#if author.src}
						<img src={author.src} alt={author.alt ?? author.name} width="64" height="64" loading="lazy" />
					{:else}
						<span class="author-blank" aria-hidden="true">{author.name.slice(0, 1)}</span>
					{/if}
					<figcaption>
						<b>{author.name}</b>
						<span>{author.role}{#if author.imagined}. An imagined likeness{/if}</span>
						{#if author.credit}<small>{author.credit}</small>{/if}
					</figcaption>
				</figure>
			{/if}
		</div>
	</header>

	{#if un.cover}
		<figure class="cover">
			<img src={un.cover.src} alt={un.cover.alt ?? un.cover.title} />
			<figcaption>
				<strong>{un.cover.title}</strong>
				{#if un.cover.kind === 'influence'}<em>An influence on the story, not art from it.</em>{:else if un.cover.kind === 'place'}<em>A real place, not art from the story.</em>{/if}
				<span>{un.cover.credit}. {un.cover.licence ?? 'Public domain'}.</span>
			</figcaption>
		</figure>
	{/if}

	<div class="controls" role="toolbar" aria-label="Zoom">
		<button onclick={() => zoomBy(0.5)}>Zoom in</button>
		<button onclick={() => zoomBy(2)}>Zoom out</button>
		<button onclick={() => zoomTo(0, 1)} disabled={!zoomed}>Whole story</button>
		<span class="where" aria-live="polite">{zoomed ? `Looking at ${where}` : 'Click an age to zoom into it. Pinch or ctrl-scroll to zoom, drag to pan.'}</span>
	</div>

	<div class="chart-wrap" bind:clientWidth={W}>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<svg
			bind:this={svgEl}
			width={W}
			height={H}
			class="chart"
			class:dragging={!!drag}
			tabindex="0"
			role="application"
			aria-label="{un.name} timeline. Plus and minus zoom, arrows pan, 0 resets."
			onpointerdown={down}
			onpointermove={move}
			onpointerup={up}
			onpointercancel={up}
			onkeydown={key}
		>
			<defs>
				<clipPath id={clip}><rect x="0" y="0" width={W} height={H} /></clipPath>
				<pattern id="lore-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
					<rect width="2.5" height="7" fill="currentColor" opacity="0.18" />
				</pattern>
				<pattern id="hatch-{un.id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
					<rect width="6" height="6" class="hatch-bg" />
					<rect width="2.5" height="6" class="hatch-line" />
				</pattern>
			</defs>

			<g clip-path="url(#{clip})">
				<!-- each era tints its own column, top to bottom, so a work or a turn in a life reads as belonging to it -->
				{#each un.ages as a}
					{@const x0 = Xt(a.start)}
					{@const x1 = Xt(a.end)}
					{#if x1 > 0 && x0 < W}
						<rect x={x0} y={AGE_Y + AGE_H} width={Math.max(0, x1 - x0)} height={H - AGE_Y - AGE_H - 30} class="era-col" class:key={a.key} class:lore={a.depicted === false} style="--eh:{hues[a.id]}" />
					{/if}
				{/each}
				{#each ticks as tk}
					<line x1={tk.x} x2={tk.x} y1={TICK_H - 4} y2={H - 30} class="tickline" />
					<text x={tk.x + 4} y={14} class="tick">{tk.label}</text>
				{/each}
				{#if un.timeKind === 'order'}
					<text x={4} y={14} class="tick order-note">Story order, evenly spaced: no years</text>
				{/if}

				{#each un.ages as a}
					{@const x0 = Xt(a.start)}
					{@const x1 = Xt(a.end)}
					<g
						class="age"
						class:key={a.key}
						class:lore={a.depicted === false}
						style="--eh:{hues[a.id]}"
						data-hit
						role="button"
						tabindex="0"
						aria-label="Zoom to {a.name}, {a.span}"
						onclick={() => zoomTo(toU(a.start), toU(a.end))}
						onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), zoomTo(toU(a.start), toU(a.end)))}
						onpointerenter={() => (tip = { x: (x0 + x1) / 2, y: AGE_Y, title: a.name, lines: [a.span, ...(a.depicted === false ? ['Backstory only: no book, film or series shows it.'] : a.depicted ? ['Shown on the page or screen.'] : []), ...(a.note ? [a.note] : [])], status: a.status })}
						onpointerleave={() => (tip = null)}
					>
						<rect x={x0} y={AGE_Y} width={Math.max(1, x1 - x0 - 2)} height={AGE_H} rx="2" class="age-bg" />
						{#if a.depicted === false}
							<rect x={x0} y={AGE_Y} width={Math.max(1, x1 - x0 - 2)} height={AGE_H} rx="2" class="age-hatch" />
						{/if}
						{#if x1 - x0 > 60}
							<text x={Math.max(x0, 0) + 7} y={AGE_Y + 13.5} class="age-label">{fit(a.name, Math.min(x1, W) - Math.max(x0, 0) - 14)}</text>
						{/if}
					</g>
				{/each}

				{#each un.sagas as s}
					{@const x0 = Xt(s.start)}
					{@const x1 = Math.max(Xt(s.end), x0 + 3)}
					{@const y = SAGA_Y + (sagaLanes.get(s) ?? 0) * 17}
					<g
						class="saga"
						data-hit
						role="button"
						tabindex="0"
						aria-label="Zoom to {s.name}"
						onclick={() => zoomTo(toU(s.start) - 0.01, toU(s.end) + 0.01)}
						onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), zoomTo(toU(s.start) - 0.01, toU(s.end) + 0.01))}
					>
						<rect x={x0} y={y - 4} width={x1 - x0} height="16" fill="transparent" />
						<line x1={x0} x2={x1} y1={y} y2={y} />
						{#if x1 - x0 > 70}<text x={Math.max(x0, 0) + 2} y={y + 12}>{fit(s.name, Math.min(x1, W) - Math.max(x0, 0) - 4)}</text>{/if}
					</g>
				{/each}

				{#each un.works as w}
					{@const x0 = Xt(w.start)}
					{@const x1 = Math.max(Xt(w.end), x0 + 6)}
					{@const y = WORK_Y + (workLanes.get(w) ?? 0) * 16}
					<g
						class="work {w.status}"
						style="--eh:{hues[eraOfWork(un, w).id]}"
						data-hit
						role="presentation"
						onclick={() => zoomTo(toU(w.start) - 0.01, toU(w.end) + 0.01)}
						onpointerenter={() =>
							(tip = {
								x: (x0 + x1) / 2,
								y,
								title: w.title,
								lines: [`${KIND_NAME[w.kind]}, released ${fmtRelease(w)}`, workSpan(un, w), ...(w.note ? [w.note] : []), `Source: ${un.sources[w.src]?.label ?? w.src}`],
								status: w.status
							})}
						onpointerleave={() => (tip = null)}
					>
						<rect x={x0} y={y - 2} width={x1 - x0} height="16" class="hit" />
						<rect x={x0} y={y + 9} width={x1 - x0} height="3.5" rx="1.75" class="bar" />
						{#if x1 - x0 > 50}
							<text x={Math.max(x0, 0) + 1} y={y + 6.5}>{fit(w.title, Math.min(x1, W) - Math.max(x0, 0) - 4)}</text>
						{/if}
					</g>
				{/each}

				<line x1="0" x2={W} y1={BEAT_Y + 11} y2={BEAT_Y + 11} class="beatrule" />
				{#each un.beats as t}
					{@const x = Xt(t.t)}
					{@const B = BEAT_BY_ID[t.beat]}
					<g
						class="beat"
						class:hero={B.scope === 'hero'}
						class:sel={beat === t.beat}
						class:dim={beat && beat !== t.beat}
						data-hit
						role="button"
						tabindex="0"
						aria-label="{B.name}: {t.label}"
						transform="translate({x} {BEAT_Y + 11})"
						onclick={() => onbeat(beat === t.beat ? null : t.beat)}
						onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onbeat(beat === t.beat ? null : t.beat))}
						onpointerenter={() => (tip = { x, y: BEAT_Y, title: B.name, lines: [t.label, fmtT(un, t.t)], status: 'reading' })}
						onpointerleave={() => (tip = null)}
					>
						<rect x="-10" y="-10" width="20" height="20" fill="transparent" />
						{#if B.scope === 'world'}
							<rect x="-3.5" y="-3.5" width="7" height="7" transform="rotate(45)" class="mk" />
						{:else}
							<circle r="3.5" class="mk" />
						{/if}
						{#if beat === t.beat}
							<text y="-12" text-anchor="middle" class="beat-label">{B.name}</text>
						{/if}
					</g>
				{/each}

				<!-- the fortune chart -->
				<line x1="0" x2={W} y1={fy(0)} y2={fy(0)} class="even" />
				<text x="6" y={fy(1) - 2} class="axis">Height of fortune</text>
				<text x="6" y={fy(0) - 6} class="axis">Even</text>
				<text x="6" y={fy(-1) + 14} class="axis">Lowest ebb</text>

				{#each meets as m}
					<line x1={m.x} x2={m.x} y1={m.y0} y2={m.y1} class="meet" />
				{/each}

				{#each un.characters as c, ci}
					<g class="char" class:dim={follow && follow !== c.id} class:on={follow === c.id} style="--c:var(--s{ci + 1})">
						<path d={pathFor(c)} class="line" class:draw={!reduced} style="animation-delay:{0.8 + ci * 0.15}s" />
						{#each c.points as p}
							<g
								class="pt"
								class:turn={p.turn}
								data-hit
								role="button"
								tabindex={follow && follow !== c.id ? -1 : 0}
								aria-label="{c.name}: {p.label}"
								transform="translate({Xt(p.t)} {fy(p.f)})"
								onpointerenter={() => tipPoint(c, p)}
								onpointerleave={() => (tip = null)}
								onfocus={() => tipPoint(c, p)}
								onblur={() => (tip = null)}
								onclick={() => (follow = c.id)}
								onkeydown={(e) => e.key === 'Enter' && (follow = follow === c.id ? null : c.id)}
							>
								<circle r="12" fill="transparent" />
								<circle r={p.turn ? 4.5 : 3} class="dot" />
							</g>
						{/each}
						{#if c.points.length}
							{@const last = [...c.points].sort((a, b) => b.t - a.t)[0]}
							{@const lx = Xt(last.t)}
							{#if lx > 0 && lx < W - 10}
								<text x={Math.min(lx + 9, W - 4)} y={labelY[c.id] ?? fy(last.f) + 4} class="name" text-anchor={lx > W - 120 ? 'end' : 'start'} dx={lx > W - 120 ? -18 : 0}>{c.short ?? c.name.split(' ')[0]}</text>
							{/if}
						{/if}
					</g>
				{/each}
				<!-- skipped stretches: the band is cut here, and says by how much -->
				{#each breaks as b}
					{@const w = Math.max(6, b.x1 - b.x0)}
					{@const mx = (b.x0 + b.x1) / 2}
					<g class="brk" aria-hidden="true">
						<rect x={mx - w / 2} y={TICK_H - 4} width={w} height={H - TICK_H - 26} class="brk-gap" />
						{#each [mx - w / 2 + 1.5, mx + w / 2 - 1.5] as zx}
							<path d="M{zx} {TICK_H - 4} {Array.from({ length: Math.ceil((H - TICK_H) / 10) }, (_, i) => `L${zx + (i % 2 ? -2 : 2)} ${TICK_H + i * 10}`).join(' ')}" class="brk-line" />
						{/each}
					</g>
					{#if w > 24}
						<text x={mx} y={14} class="tick brk-label" text-anchor="middle">{b.label}</text>
					{/if}
				{/each}
			</g>
		</svg>

		{#if tip}
			<div class="tip" use:placeTip={tip} style="left:{Math.min(Math.max(tip.x, 172), W - 172)}px;top:{tip.y}px" role="status">
				<strong>{tip.title}</strong>
				{#each tip.lines as l}<span>{l}</span>{/each}
				{#if tip.status}<em class="badge {tip.status}">{STATUS[tip.status as keyof typeof STATUS].name}</em>{/if}
			</div>
		{/if}
	</div>

	{#if un.forces}
		{@const F = un.forces}
		<section class="forces" aria-label="Forces and ideas">
			<div class="force energy">
				<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M2 20c5-10 9-10 12 0s7 10 12 0 9-10 12 0" class="fx" /><path d="M2 27c5-7 9-7 12 0s7 7 12 0 9-7 12 0" class="fx faint" /></svg>
				<div>
					<h3>Energy</h3>
					{#if F.energy}<p class="fname">{F.energy.name}</p><p>{F.energy.gloss}</p>{:else}<p class="fname none">None</p><p>{F.noEnergy}</p>{/if}
				</div>
			</div>
			<div class="force divine">
				<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="6" class="fx fill" />{#each Array(8) as _, i}<line x1={20 + 10 * Math.cos((i * Math.PI) / 4)} y1={20 + 10 * Math.sin((i * Math.PI) / 4)} x2={20 + 17 * Math.cos((i * Math.PI) / 4)} y2={20 + 17 * Math.sin((i * Math.PI) / 4)} class="fx" />{/each}</svg>
				<div>
					<h3>God or god-like figure</h3>
					{#if F.divine}<p class="fname">{F.divine.name}</p><p>{F.divine.gloss}</p>{:else}<p class="fname none">None</p><p>{F.noDivine}</p>{/if}
				</div>
			</div>
			<div class="force ideas">
				<h3>Ideas it turns on</h3>
				<dl>
					{#each F.concepts as c}<div><dt>{c.name}</dt><dd>{c.gloss}</dd></div>{/each}
				</dl>
			</div>
		</section>
	{/if}

	<div class="era-key" aria-label="Key to eras">
		<span><i class="sw key"></i>Eras the story is best known for</span>
		{#if un.ages.some((a) => a.depicted === false)}<span><i class="sw lore"></i>Backstory only: told about, never shown</span>{/if}
	</div>

	<section class="people" aria-label="Characters">
		<div class="legend" role="group" aria-label="Follow a character">
			{#each un.characters as c, ci}
				<button class="who" class:on={follow === c.id} aria-pressed={follow === c.id} style="--c:var(--s{ci + 1})" onclick={() => (follow = follow === c.id ? null : c.id)}>
					{#if faces[c.id] && (!faces[c.id].spoiler || showSpoilers)}<img class="face" src={faces[c.id].src} alt="" width="22" height="22" loading="lazy" />{:else}<i></i>{/if}{c.name}
				</button>
			{/each}
		</div>

		{#if followed}
			<div class="story">
				{#if faces[followed.id]}
					{@const f = faces[followed.id]}
					<figure class="portrait">
						{#if f.spoiler && !showSpoilers}
							<button class="spoil" onclick={() => (showSpoilers = true)}>Show picture (spoiler)</button>
						{:else}
							<img src={f.src} alt={f.alt} loading="lazy" />
						{/if}
						<figcaption>{f.credit}. {f.licence}.</figcaption>
					</figure>
				{/if}
				<p class="blurb">{followed.blurb}</p>
				<ol>
					{#each [...followed.points].sort((a, b) => a.t - b.t) as p}
						<li class:turn={p.turn}>
							<button onclick={() => zoomTo(toU(p.t) - 0.03, toU(p.t) + 0.03)}>
								<span class="when">{fmtT(un, p.t)}</span>
								<span>{p.label}</span>
							</button>
						</li>
					{/each}
				</ol>
				<p class="fine">Larger dots are turning points. Each point's height is this page's reading of how things stand for the character, not a fact from the text.</p>
			</div>
		{:else}
			<p class="fine">Pick a character to follow their line. Dotted verticals mark moments where several lives cross.</p>
		{/if}
	</section>

	{#if world}
		<section class="known" aria-labelledby="known-h">
			<h3 id="known-h">The known world</h3>
			{#if ageMaps.length}
				<div class="age-maps" role="radiogroup" aria-label="Which map to show">
					{#each ageMaps as a, i}
						<button role="radio" aria-checked={shownAge === a} class:on={shownAge === a} onclick={() => (ageIx = i)}>{a.name}</button>
					{/each}
				</div>
				{#if shownAge?.caption}<p class="known-cap">{shownAge.caption}</p>{/if}
			{/if}
			{#if model3d}
				<div class="age-maps" role="radiogroup" aria-label="Flat map or 3D terrain">
					<button role="radio" aria-checked={!in3d} class:on={!in3d} onclick={() => (in3d = false)}>Flat map</button>
					<button role="radio" aria-checked={in3d} class:on={in3d} onclick={() => (in3d = true)}>3D terrain</button>
				</div>
			{/if}
			{#if shownWorld && model3d && in3d}
				<Map3D world={shownWorld} id={model3d} hue={un.palette.hue} onjump={(t) => zoomTo(toU(t) - 0.03, toU(t) + 0.03)} />
			{:else if shownWorld && (shownWorld.geo || shownWorld.drawn)}
				{#key shownAge}
					<StoryMap world={shownWorld} hue={un.palette.hue} onjump={(t) => zoomTo(toU(t) - 0.03, toU(t) + 0.03)} />
				{/key}
			{/if}
			{#if world.image || world.diagram}
				<div class="known-pic" class:aside={!!(world.geo || world.drawn)}>
					<WorldPicture {world} hue={un.palette.hue} />
				</div>
			{:else}
				<p class="known-cap"><strong>{world.title}.</strong> {world.caption} {world.drawn ? 'A map drawn for this page from what the stories say, not an official map.' : ''}</p>
			{/if}
		</section>
	{/if}

	<section class="shapes" aria-label="The story as a circle, and its family tree">
		{#if un.characters.length}
			<div class="shape-circle">
				<h3>The story as a circle</h3>
				<StoryCircle {un} toU={P.scale.toU} {follow} {beat} {onbeat} />
			</div>
		{/if}
		{#if un.lineage?.people.length}
			<div class="shape-tree">
				<Lineage title={un.lineage.title} people={un.lineage.people} characters={un.characters} {follow} onfollow={(id) => (follow = id)} />
			</div>
		{/if}
	</section>

	{#if un.pictures?.length}
		<section class="pictures" aria-label="Paintings">
			<h3>{un.picturesTitle ?? 'Pictures'}</h3>
			<div class="strip">
				{#each un.pictures as pic}
					<figure>
						<button onclick={() => zoomTo(toU(pic.t) - 0.04, toU(pic.t) + 0.04)} aria-label="Zoom to {pic.title}">
							<img src={pic.src} alt={pic.alt ?? pic.title} loading="lazy" />
						</button>
						<figcaption><strong>{pic.title}</strong>{#if pic.kind === 'influence'}<em>An influence, not art from the story</em>{:else if pic.kind === 'place'}<em>A real place</em>{/if}<span>{pic.credit}. {pic.licence ?? 'Public domain'}.</span></figcaption>
					</figure>
				{/each}
			</div>
		</section>
	{/if}

	{#if stills.length}
		<section class="pictures stills" aria-labelledby="stills-h">
			<h3 id="stills-h">Stills</h3>
			<div class="strip">
				{#each stills as st}
					<figure>
						{#if st.spoiler && !showSpoilers}
							<button class="spoil-tile" onclick={() => (showSpoilers = true)}>Spoiler: show</button>
						{:else}
							<button onclick={() => zoomTo(toU(st.t) - 0.04, toU(st.t) + 0.04)} aria-label="Zoom to {st.title}">
								<img src={st.src} alt={st.alt} loading="lazy" />
							</button>
						{/if}
						<figcaption><strong>{st.title}</strong><span>{st.credit}. {st.licence}.</span></figcaption>
					</figure>
				{/each}
			</div>
			<p class="fine">Small images from the works themselves, credited to their makers and shown for comment.</p>
		</section>
	{/if}

	<section class="fit">
		<h3>Where it doesn't fit the shape</h3>
		<p>{un.misfit}</p>
		{#if P.alignment.breaks.length}
			<p class="fine">
				Out of the shared order here:
				{P.alignment.breaks.map((b) => `${BEAT_BY_ID[b.beat].name.toLowerCase()} (${b.label})`).join('; ')}.
			</p>
		{/if}
		{#if P.alignment.missing.length}
			<p class="fine">Beats this universe doesn't have: {P.alignment.missing.map((m) => BEAT_BY_ID[m].name.toLowerCase()).join(', ')}.</p>
		{/if}
	</section>

	<details class="table">
		<summary>Every work, in story order</summary>
		<div class="scroll">
			<table>
				<thead><tr><th>Work</th><th>Kind</th><th>{un.timeKind === 'order' ? 'Covers' : 'Set'}</th><th>Released</th><th>Status</th><th>Source</th></tr></thead>
				<tbody>
					{#each ordered as w}
						<tr>
							<td>{w.title}</td>
							<td>{KIND_NAME[w.kind]}</td>
							<td>{workSpan(un, w)}</td>
							<td>{fmtRelease(w)}</td>
							<td>{STATUS[w.status].name}</td>
							<td>{un.sources[w.src]?.label ?? w.src}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</details>

	<section class="sources">
		<h3>Sources</h3>
		<ul>
			{#each Object.values(un.sources) as s}
				<li>{#if s.url}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>{:else}{s.label}{/if}</li>
			{/each}
		</ul>
	</section>
</article>

<style>
	.uv {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}
	.uv-head {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.back {
		align-self: flex-start;
		font: 500 13px/1 var(--ui);
		color: var(--muted);
		background: none;
		border: 1px solid var(--rule);
		border-radius: 99px;
		padding: 8px 14px 8px 12px;
		cursor: pointer;
	}
	.back::before {
		content: '';
		display: inline-block;
		width: 6px;
		height: 6px;
		border-left: 1.5px solid currentColor;
		border-bottom: 1.5px solid currentColor;
		transform: rotate(45deg) translate(1px, -1px);
		margin-right: 8px;
	}
	.back:hover {
		color: var(--ink);
		border-color: var(--ink-2);
	}
	.known {
		margin: 56px 0 0;
	}
	.age-maps {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-bottom: 10px;
	}
	.age-maps button {
		all: unset;
		cursor: pointer;
		font: 400 13px/1 var(--ui);
		color: var(--ink-2);
		padding: 7px 12px;
		border-radius: 99px;
		box-shadow: inset 0 0 0 1px var(--rule);
	}
	.age-maps button.on {
		color: var(--ink);
		box-shadow: inset 0 0 0 1.5px var(--hue);
	}
	.age-maps button:focus-visible {
		outline: 2px solid var(--focus);
	}
	.known-pic.aside {
		margin-top: 28px;
		max-width: 520px;
	}
	.known-cap {
		margin: 10px 0 0;
		max-width: 64ch;
		font: 400 13px/1.5 var(--ui);
		color: var(--ink-2);
	}
	.known-cap strong {
		font-weight: 500;
		color: var(--ink);
	}
	.known h3 {
		margin: 0 0 18px;
		font: 400 19px/1.2 var(--display);
	}
	.shapes {
		display: flex;
		flex-wrap: wrap;
		gap: 48px 64px;
		align-items: flex-start;
		margin: 56px 0 0;
	}
	.shapes h3 {
		margin: 0 0 18px;
		font: 400 19px/1.2 var(--display);
	}
	.shape-circle {
		flex: 0 1 360px;
	}
	.shape-tree {
		flex: 1 1 420px;
		min-width: 0;
	}
	.shape-tree :global(.lineage) {
		margin: 0;
	}
	.kind {
		display: inline-block;
		margin: 8px 0 0;
		padding: 2px 8px;
		vertical-align: 4px;
		border-radius: 999px;
		box-shadow: inset 0 0 0 1px var(--rule);
		font: 400 11px/1.3 var(--ui);
		font-style: normal;
		color: var(--muted);
		letter-spacing: 0.01em;
	}
	.cover {
		margin: 28px 0 32px;
	}
	.cover img {
		display: block;
		width: 100%;
		height: clamp(180px, 30vw, 340px);
		object-fit: cover;
		border-radius: 4px;
	}
	.cover figcaption {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 12px;
		margin-top: 8px;
		font: 400 11.5px/1.4 var(--ui);
		color: var(--muted);
	}
	.cover strong {
		font-weight: 500;
		color: var(--ink-2);
	}
	.author {
		margin: 4px 0 0 auto;
		flex: 0 1 300px;
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}
	.author img,
	.author-blank {
		flex: none;
		width: 56px;
		height: 56px;
		border-radius: 50%;
		object-fit: cover;
		filter: grayscale(0.35);
		box-shadow: 0 0 0 1px var(--rule);
	}
	.author-blank {
		display: grid;
		place-items: center;
		font: 400 22px/1 var(--display);
		color: var(--muted);
		background: color-mix(in oklab, var(--hue) 10%, transparent);
	}
	.author figcaption {
		display: grid;
		gap: 2px;
		font: 400 12px/1.4 var(--ui);
		color: var(--ink-2);
	}
	.author b {
		font: 400 15px/1.2 var(--display);
		color: var(--ink);
	}
	.author small {
		font-size: 10.5px;
		color: var(--muted);
	}
	@media (max-width: 720px) {
		.author {
			margin: 14px 0 0;
			flex-basis: 100%;
		}
		.uv-title {
			flex-wrap: wrap;
		}
	}
	.uv-title {
		display: flex;
		gap: 16px;
		align-items: flex-start;
	}
	.emblem {
		flex: none;
		animation: spin-in 1.2s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	@keyframes spin-in {
		from {
			transform: rotate(-90deg) scale(0.6);
			opacity: 0;
		}
	}
	.uv-title h2 {
		margin: 0;
		font: 400 clamp(30px, 4vw, 44px) / 1.05 var(--display);
		outline: none;
	}
	.kicker {
		margin: 6px 0 0;
		font: 400 16px/1.4 var(--display);
		color: var(--ink-2);
	}
	.nature {
		margin: 6px 0 0;
		font: 400 13px/1.45 var(--ui);
		color: var(--muted);
		max-width: 62ch;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		align-items: center;
		position: sticky;
		top: 0;
		z-index: 5;
		background: var(--bg);
		padding: 8px 0;
	}
	.controls button {
		font: 500 12.5px/1 var(--ui);
		background: var(--panel);
		color: var(--ink);
		border: 1px solid var(--rule);
		border-radius: 8px;
		padding: 8px 12px;
		cursor: pointer;
	}
	.controls button:active {
		transform: scale(0.97);
	}
	.controls button:disabled {
		opacity: 0.4;
		cursor: default;
	}
	.where {
		font: 400 12.5px/1.3 var(--ui);
		color: var(--muted);
		margin-left: 6px;
	}

	.chart-wrap {
		position: relative;
	}
	.chart {
		display: block;
		touch-action: pan-y;
		cursor: grab;
		user-select: none;
		border-radius: 10px;
	}
	.chart.dragging {
		cursor: grabbing;
	}
	.chart:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 4px;
	}
	.tick {
		font: 500 10.5px var(--ui);
		font-variant-numeric: tabular-nums;
		fill: var(--muted);
	}
	.tickline {
		stroke: var(--rule);
		stroke-width: 1;
	}
	.age {
		cursor: zoom-in;
		outline: none;
	}
	.age {
		--age-bg: oklch(0.37 0.065 var(--eh));
		--age-hover: oklch(0.45 0.09 var(--eh));
		--age-ink: oklch(0.94 0.035 var(--eh));
	}
	.age.key {
		--age-bg: oklch(0.52 0.12 var(--eh));
		--age-hover: oklch(0.58 0.13 var(--eh));
		--age-ink: oklch(0.99 0.015 var(--eh));
	}
	.age.key .age-label {
		font-weight: 600;
	}
	.age.lore {
		--age-bg: oklch(0.27 0.035 var(--eh));
		--age-ink: oklch(0.82 0.05 var(--eh));
	}
	.age.lore .age-label {
		font-style: italic;
	}
	.age-hatch {
		fill: url(#lore-hatch);
		stroke: oklch(0.6 0.08 var(--eh));
		stroke-dasharray: 3 3;
		pointer-events: none;
	}
	:global(.arc[data-theme='light']) .age {
		--age-bg: oklch(0.9 0.05 var(--eh));
		--age-hover: oklch(0.85 0.07 var(--eh));
		--age-ink: oklch(0.3 0.08 var(--eh));
	}
	:global(.arc[data-theme='light']) .age.key {
		--age-bg: oklch(0.76 0.12 var(--eh));
		--age-hover: oklch(0.72 0.13 var(--eh));
		--age-ink: oklch(0.2 0.08 var(--eh));
	}
	:global(.arc[data-theme='light']) .age.lore {
		--age-bg: oklch(0.95 0.025 var(--eh));
		--age-ink: oklch(0.38 0.07 var(--eh));
	}
	.era-col {
		fill: oklch(0.6 0.1 var(--eh) / 0.05);
		pointer-events: none;
	}
	.era-col.key {
		fill: oklch(0.65 0.12 var(--eh) / 0.1);
	}
	.era-col.lore {
		fill: oklch(0.6 0.05 var(--eh) / 0.035);
	}
	:global(.arc[data-theme='light']) .era-col {
		fill: oklch(0.7 0.1 var(--eh) / 0.1);
	}
	:global(.arc[data-theme='light']) .era-col.key {
		fill: oklch(0.72 0.13 var(--eh) / 0.2);
	}
	.age-bg {
		fill: var(--age-bg);
	}
	.age:hover .age-bg,
	.age:focus-visible .age-bg {
		fill: var(--age-hover);
	}
	.age:focus-visible .age-bg {
		stroke: var(--focus);
		stroke-width: 2;
	}
	.age-label {
		font: 400 11px var(--ui);
		letter-spacing: 0.01em;
		fill: var(--age-ink);
		pointer-events: none;
	}
	.saga {
		cursor: zoom-in;
		outline: none;
	}
	.saga:focus-visible line,
	.saga:hover line {
		stroke-width: 2.5;
	}
	.work {
		cursor: zoom-in;
	}
	.saga line {
		stroke: var(--hue);
		stroke-width: 1;
	}
	.saga text {
		font: 500 10.5px var(--ui);
		fill: var(--muted);
	}
	.work .hit {
		fill: transparent;
	}
	.work .bar {
		fill: oklch(0.74 0.09 var(--eh));
	}
	:global(.arc[data-theme='light']) .work .bar {
		fill: oklch(0.55 0.11 var(--eh));
	}
	.work.adaptation .bar {
		opacity: 0.5;
	}
	.work.legends .bar {
		fill: transparent;
		stroke: oklch(0.7 0.09 var(--eh));
		stroke-width: 0.75;
	}
	.work.estimate .bar {
		stroke: var(--bg);
		stroke-width: 1;
		stroke-dasharray: 3 2;
	}
	.work text {
		font: 400 10.5px var(--ui);
		fill: var(--ink-2);
		pointer-events: none;
	}
	.work:hover .bar {
		opacity: 1;
		stroke: var(--ink);
		stroke-width: 1;
		stroke-dasharray: none;
	}
	.work:hover text {
		fill: var(--ink);
	}
	.beatrule {
		stroke: var(--rule);
		stroke-dasharray: 2 4;
	}
	.beat {
		cursor: pointer;
		outline: none;
	}
	.beat .mk {
		fill: var(--beat);
		transition: opacity 0.2s;
	}
	.beat.hero .mk {
		fill: var(--bg);
		stroke: var(--beat);
		stroke-width: 2;
	}
	.beat.dim .mk {
		opacity: 0.25;
	}
	.beat.sel .mk {
		filter: drop-shadow(0 0 6px var(--beat));
	}
	.beat:focus-visible .mk {
		stroke: var(--focus);
		stroke-width: 2.5;
	}
	.beat-label {
		font: 500 11px var(--ui);
		fill: var(--beat);
	}
	.even {
		stroke: var(--rule);
	}
	.axis {
		font: italic 400 11px var(--ui);
		fill: var(--muted);
	}
	.meet {
		stroke: var(--ink-2);
		stroke-dasharray: 1 3;
		stroke-linecap: round;
		opacity: 0.6;
	}
	.char {
		transition: opacity 0.3s;
	}
	.char.dim {
		opacity: 0.14;
	}
	.char .line {
		fill: none;
		stroke: var(--c);
		stroke-width: 1.5;
		stroke-linecap: round;
	}
	.char.on .line {
		stroke-width: 2.5;
	}
	.line.draw {
		stroke-dasharray: 8000;
		animation: draw 1.6s cubic-bezier(0.4, 0, 0.2, 1) both;
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 8000;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	.pt {
		cursor: pointer;
		outline: none;
	}
	.pt .dot {
		fill: var(--c);
		stroke: var(--bg);
		stroke-width: 1.5;
		transition: r 0.2s;
	}
	.pt.turn .dot {
		fill: var(--bg);
		stroke: var(--c);
		stroke-width: 2.5;
	}
	.pt:hover .dot,
	.pt:focus-visible .dot {
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.name {
		font: 600 12px var(--ui);
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--bg);
		stroke-width: 4px;
	}

	.brk-gap {
		fill: var(--bg);
	}
	.brk-line {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 0.75;
		opacity: 0.55;
	}
	.brk-label {
		fill: var(--ink-2);
		font-style: italic;
	}
	.order-note {
		font-style: italic;
	}

	.tip {
		position: absolute;
		translate: -50% calc(-100% - 10px);
		z-index: 10;
		width: max-content;
		max-width: min(340px, calc(100vw - 24px));
		background: var(--panel);
		color: var(--ink);
		border: 1px solid var(--rule);
		border-radius: 10px;
		padding: 10px 12px;
		box-shadow: 0 12px 32px rgb(0 0 0 / 0.28);
		display: flex;
		flex-direction: column;
		gap: 3px;
		font: 400 12.5px/1.4 var(--ui);
		pointer-events: none;
	}
	.tip:global(.below) {
		translate: -50% 34px;
	}
	.tip strong {
		font: 400 16px/1.2 var(--display);
	}
	.tip span {
		color: var(--ink-2);
	}
	.badge {
		align-self: flex-start;
		margin-top: 4px;
		font: normal 500 10.5px/1 var(--ui);
		padding: 3px 7px;
		border-radius: 99px;
		border: 1px solid var(--rule);
		color: var(--muted);
	}
	.badge.reading {
		color: var(--beat);
		border-color: var(--beat);
	}

	.people {
		display: grid;
		gap: 12px;
	}
	.forces {
		display: grid;
		grid-template-columns: 1fr 1fr 1.4fr;
		gap: 14px;
		margin: 4px 0 22px;
	}
	@media (max-width: 860px) {
		.forces {
			grid-template-columns: 1fr;
		}
	}
	.force {
		border-radius: 10px;
		padding: 14px 16px;
		background: color-mix(in oklab, var(--hue) 9%, var(--bg));
		box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--hue) 22%, transparent);
	}
	.force.energy,
	.force.divine {
		display: grid;
		grid-template-columns: 40px 1fr;
		gap: 12px;
		align-items: start;
	}
	.force svg {
		width: 40px;
		height: 40px;
	}
	.fx {
		fill: none;
		stroke: var(--hue);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.fx.faint {
		opacity: 0.45;
	}
	.fx.fill {
		fill: color-mix(in oklab, var(--hue) 35%, transparent);
	}
	.uv .force h3 {
		margin: 0 0 4px;
		font: 500 12px/1.3 var(--ui);
		color: var(--muted);
	}
	.force p {
		margin: 0;
		font: 400 13.5px/1.45 var(--ui);
		color: var(--ink-2);
	}
	.force .fname {
		font: 400 20px/1.2 var(--display);
		color: var(--ink);
		margin-bottom: 4px;
	}
	.force .fname.none {
		color: var(--muted);
		font-style: italic;
	}
	.force dl {
		margin: 0;
		display: grid;
		gap: 8px;
	}
	.force dt {
		font: 600 13.5px/1.3 var(--ui);
		color: var(--ink);
	}
	.force dd {
		margin: 1px 0 0;
		font: 400 13px/1.45 var(--ui);
		color: var(--ink-2);
	}
	.era-key {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 18px;
		margin: -8px 0 18px;
		font: 400 12.5px/1.3 var(--ui);
		color: var(--muted);
	}
	.era-key span {
		display: inline-flex;
		align-items: center;
		gap: 7px;
	}
	.sw {
		width: 22px;
		height: 12px;
		border-radius: 3px;
		flex: none;
	}
	.sw.key {
		background: oklch(0.6 0.12 var(--hh, 200));
		box-shadow: inset 0 2px 0 oklch(0.82 0.14 var(--hh, 200));
	}
	.sw.lore {
		background: repeating-linear-gradient(135deg, color-mix(in oklab, var(--muted) 45%, transparent) 0 2px, transparent 2px 5px);
		box-shadow: inset 0 0 0 1px var(--muted);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.who {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font: 500 13px/1 var(--ui);
		color: var(--ink);
		background: var(--panel);
		border: 1px solid var(--rule);
		border-radius: 99px;
		padding: 8px 14px 8px 10px;
		cursor: pointer;
		transition: border-color 0.2s, background 0.2s;
	}
	.who i {
		width: 14px;
		height: 3px;
		border-radius: 2px;
		background: var(--c);
	}
	.who.on {
		border-color: var(--c);
		background: color-mix(in oklab, var(--c) 14%, var(--panel));
	}
	.who:active {
		transform: scale(0.97);
	}
	.story {
		animation: rise 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	.blurb {
		font: 400 18px/1.4 var(--display);
		margin: 4px 0 10px;
		max-width: 60ch;
	}
	.story ol {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 2px;
		max-width: 72ch;
	}
	.story li button {
		all: unset;
		display: grid;
		grid-template-columns: 150px 1fr;
		gap: 14px;
		padding: 6px 8px;
		border-radius: 6px;
		cursor: pointer;
		font: 400 14px/1.45 var(--ui);
		color: var(--ink-2);
	}
	.story li button:hover,
	.story li button:focus-visible {
		background: var(--panel);
		color: var(--ink);
	}
	.story li button:focus-visible {
		outline: 2px solid var(--focus);
	}
	.story li.turn button {
		color: var(--ink);
		font-weight: 600;
	}
	.when {
		color: var(--muted);
		font-variant-numeric: tabular-nums;
		font-weight: 400;
	}
	.fine {
		font: 400 12.5px/1.5 var(--ui);
		color: var(--muted);
		max-width: 72ch;
		margin: 0;
	}

	.uv h3 {
		font: 400 20px/1.2 var(--display);
		margin: 0 0 8px;
	}
	.fit p:not(.fine) {
		font: 400 16px/1.55 var(--display);
		max-width: 64ch;
		margin: 0 0 8px;
		color: var(--ink-2);
	}
	.pictures .strip {
		display: flex;
		gap: 14px;
		overflow-x: auto;
		padding-bottom: 8px;
		scroll-snap-type: x mandatory;
	}
	.pictures figure {
		margin: 0;
		flex: none;
		width: 190px;
		scroll-snap-align: start;
	}
	.pictures figure button {
		all: unset;
		cursor: zoom-in;
		display: block;
		border-radius: 6px;
		overflow: hidden;
	}
	.pictures figure button:focus-visible {
		outline: 2px solid var(--focus);
	}
	.pictures img {
		width: 190px;
		height: 120px;
		object-fit: cover;
		display: block;
		transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.pictures figure button:hover img {
		transform: scale(1.04);
	}
	.pictures figcaption {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin-top: 6px;
		font: 400 11.5px/1.35 var(--ui);
		color: var(--muted);
	}
	.pictures figcaption strong {
		font: 400 14px/1.2 var(--display);
		color: var(--ink);
	}
	.table summary {
		cursor: pointer;
		font: 500 13.5px var(--ui);
		color: var(--ink-2);
	}
	.scroll {
		overflow-x: auto;
		margin-top: 10px;
	}
	table {
		border-collapse: collapse;
		font: 400 12.5px/1.4 var(--ui);
		min-width: 720px;
	}
	th,
	td {
		text-align: left;
		padding: 6px 12px 6px 0;
		border-bottom: 1px solid var(--rule);
		vertical-align: top;
	}
	th {
		color: var(--muted);
		font-weight: 500;
	}
	.sources ul {
		margin: 0;
		padding-left: 18px;
		font: 400 12.5px/1.6 var(--ui);
		color: var(--muted);
	}
	.sources a {
		color: var(--ink-2);
	}

	@media (max-width: 640px) {
		.story li button {
			grid-template-columns: 1fr;
			gap: 0;
		}
		.uv-title .emblem {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.emblem,
		.story {
			animation: none;
		}
		.line.draw {
			animation: none;
			stroke-dasharray: none;
		}
	}
	/* The Bible's own page: a gilded title and emblem, like an illuminated page. */
	.uv.gold #uv-title {
		background: linear-gradient(100deg, oklch(0.66 0.13 75), oklch(0.9 0.12 92) 50%, oklch(0.7 0.13 80));
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}
	.uv.gold .uv-title .emblem {
		filter: drop-shadow(0 0 8px oklch(0.85 0.14 88 / 0.8));
	}
	.uv.gold .uv-head {
		border-top: 1px solid oklch(0.8 0.13 85 / 0.7);
		box-shadow: 0 -12px 30px -18px oklch(0.85 0.14 88 / 0.8);
		padding-top: 14px;
	}
	.face {
		width: 22px;
		height: 22px;
		border-radius: 50%;
		object-fit: cover;
		/* Portraits are 4:5 with the head in the upper third. */
		object-position: 50% 22%;
		flex: none;
		box-shadow: 0 0 0 1.5px var(--c);
	}
	.portrait {
		float: right;
		width: 160px;
		margin: 0 0 12px 20px;
	}
	.portrait img {
		width: 160px;
		height: 200px;
		object-fit: cover;
		border-radius: 4px;
		display: block;
	}
	.portrait figcaption {
		margin-top: 6px;
		font: 400 11px/1.4 var(--ui);
		color: var(--muted);
	}
	.spoil,
	.spoil-tile {
		width: 160px;
		height: 200px;
		border: 1px dashed var(--rule);
		border-radius: 4px;
		background: none;
		color: var(--muted);
		font: 400 12px var(--ui);
		cursor: pointer;
	}
	.spoil-tile {
		width: 100%;
		height: 140px;
	}
	@media (max-width: 560px) {
		.portrait {
			float: none;
			margin: 0 0 12px;
		}
	}
</style>
