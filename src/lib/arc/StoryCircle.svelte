<script lang="ts">
	import type { Universe, Character } from './types';
	import { BEAT_BY_ID } from './beats';
	import { fmtT } from './layout';

	let {
		un,
		toU,
		follow,
		beat,
		onbeat
	}: {
		un: Universe;
		toU: (t: number) => number;
		follow: string | null;
		beat: string | null;
		onbeat: (id: string | null) => void;
	} = $props();

	const S = 340;
	const C = S / 2;
	const R0 = 92; // the "even" ring
	const AMP = 46; // how far fortune swings in or out
	const RB = C - 14; // where the beats sit

	// One character at a time: the one being followed, or the first.
	const ci = $derived(Math.max(0, un.characters.findIndex((c) => c.id === follow)));
	const who: Character = $derived(un.characters[ci]);

	// Angle runs clockwise from the top. The character's moments are spaced
	// evenly round the circle in story order, and beats and ages fall between
	// the moments around them; a cyclic world leaves no gap where it ends.
	const ts = $derived([...new Set(who.points.map((p) => p.t))].sort((x, y) => x - y));
	const turn = $derived(un.cyclic ? 1 : 0.92);
	const frac = (t: number) => {
		const n = ts.length;
		if (n < 2) return 0;
		if (t <= ts[0]) return t === ts[0] ? 0 : -1;
		if (t >= ts[n - 1]) return t === ts[n - 1] ? 1 : 2;
		let i = 0;
		while (ts[i + 1] < t) i++;
		const u0 = toU(ts[i]);
		const u1 = toU(ts[i + 1]);
		return (i + (u1 > u0 ? (toU(t) - u0) / (u1 - u0) : 0)) / (n - 1);
	};
	const ang = (t: number) => frac(t) * Math.PI * 2 * turn * (un.cyclic && ts.length > 1 ? (ts.length - 1) / ts.length : 1) - Math.PI / 2;
	const inSpan = (t: number) => frac(t) >= 0 && frac(t) <= 1;
	const pt = (t: number, r: number) => [C + Math.cos(ang(t)) * r, C + Math.sin(ang(t)) * r] as const;

	const pts = $derived([...who.points].sort((a, b) => a.t - b.t).map((p) => ({ p, xy: pt(p.t, R0 + p.f * AMP) })));

	// A smooth closed or open curve through the points (Catmull-Rom as cubic Béziers).
	const path = $derived.by(() => {
		const xy = pts.map((q) => q.xy);
		if (xy.length < 2) return '';
		const closed = !!un.cyclic && xy.length > 2;
		const at = (i: number) => (closed ? xy[(i + xy.length) % xy.length] : xy[Math.max(0, Math.min(xy.length - 1, i))]);
		let d = `M${xy[0][0]} ${xy[0][1]}`;
		const n = closed ? xy.length : xy.length - 1;
		for (let i = 0; i < n; i++) {
			const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
			const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
			const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
			d += `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
		}
		return closed ? d + 'Z' : d;
	});

	let hover = $state<{ x: number; y: number; title: string; sub: string } | null>(null);
</script>

<figure class="circle">
	<svg viewBox="0 0 {S} {S}" role="img" aria-label="{who.name}'s fortune drawn round a circle: further out is better, further in is worse">
		<circle cx={C} cy={C} r={R0 + AMP} class="ring faint" />
		<circle cx={C} cy={C} r={R0} class="ring" />
		<circle cx={C} cy={C} r={R0 - AMP} class="ring faint" />
		<circle cx={C} cy={C} r={RB} class="ring beats" />

		{#each un.ages.filter((a) => inSpan(a.start)) as a}
			{@const [x, y] = pt(a.start, RB + 6)}
			{@const [x2, y2] = pt(a.start, R0 - AMP - 6)}
			<line x1={x} y1={y} x2={x2} y2={y2} class="age-tick" />
		{/each}

		{#each un.beats.filter((t) => inSpan(t.t)) as t}
			{@const [x, y] = pt(t.t, RB)}
			{@const B = BEAT_BY_ID[t.beat]}
			<g
				class="bt"
				class:hero={B.scope === 'hero'}
				class:sel={beat === t.beat}
				class:dim={beat && beat !== t.beat}
				transform="translate({x} {y})"
				role="button"
				tabindex="-1"
				aria-label="{B.name}: {t.label}"
				onclick={() => onbeat(beat === t.beat ? null : t.beat)}
				onkeydown={(e) => e.key === 'Enter' && onbeat(beat === t.beat ? null : t.beat)}
				onpointerenter={() => (hover = { x, y, title: B.name, sub: t.label })}
				onpointerleave={() => (hover = null)}
			>
				<circle r="8" fill="transparent" />
				{#if B.scope === 'world'}<rect x="-2.5" y="-2.5" width="5" height="5" transform="rotate(45)" />{:else}<circle r="2.6" />{/if}
			</g>
		{/each}

		<path d={path} class="line" style="--c:var(--s{ci + 1})" />
		{#each pts as q}
			<circle
				cx={q.xy[0]}
				cy={q.xy[1]}
				r={q.p.turn ? 3.6 : 2.4}
				class="dot"
				class:turn={q.p.turn}
				style="--c:var(--s{ci + 1})"
				role="presentation"
				onpointerenter={() => (hover = { x: q.xy[0], y: q.xy[1], title: fmtT(un, q.p.t), sub: q.p.label })}
				onpointerleave={() => (hover = null)}
			/>
		{/each}

		<text x={C} y={C - 4} text-anchor="middle" class="name">{who.short ?? who.name.split(' ')[0]}</text>
		<text x={C} y={C + 12} text-anchor="middle" class="hint">{un.cyclic ? 'the story closes its circle' : 'from the top, clockwise'}</text>
	</svg>
	{#if hover}
		<div class="tipc" style="left:{(hover.x / S) * 100}%;top:{(hover.y / S) * 100}%"><b>{hover.title}</b>{hover.sub}</div>
	{/if}
	<figcaption>
		{#if un.cyclic}The whole story as one turn of the circle, starting at the top. This world turns in cycles, so the line closes on itself.{:else}{who.name}'s part of the story as one turn of the circle, starting at the top and leaving a gap where it ends.{/if}
		The line is their fortune: outside the middle ring is good, inside is bad. Marks on the outer ring are the shared beats in that stretch; spokes mark where ages begin.
		Pick another character above to redraw it.
	</figcaption>
</figure>

<style>
	.circle {
		position: relative;
		margin: 0;
		max-width: 360px;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.ring {
		fill: none;
		stroke: var(--rule);
		stroke-width: 1;
	}
	.ring.faint {
		stroke-dasharray: 1 3;
	}
	.ring.beats {
		stroke-width: 0.5;
	}
	.age-tick {
		stroke: var(--rule);
		stroke-width: 0.5;
	}
	.bt {
		cursor: pointer;
		outline: none;
	}
	.bt rect,
	.bt circle:not([fill]) {
		fill: var(--beat);
	}
	.bt.hero circle:not([fill]) {
		fill: var(--bg);
		stroke: var(--beat);
		stroke-width: 1.1;
	}
	.bt.dim {
		opacity: 0.25;
	}
	.bt.sel rect,
	.bt.sel circle:not([fill]) {
		filter: drop-shadow(0 0 4px var(--beat));
	}
	.line {
		fill: none;
		stroke: var(--c);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.dot {
		fill: var(--c);
		stroke: var(--bg);
		stroke-width: 1;
	}
	.dot.turn {
		fill: var(--bg);
		stroke: var(--c);
		stroke-width: 1.5;
	}
	.name {
		font: 400 16px var(--display);
		fill: var(--ink);
	}
	.hint {
		font: italic 400 10px var(--ui);
		fill: var(--muted);
	}
	.tipc {
		position: absolute;
		translate: -50% calc(-100% - 10px);
		pointer-events: none;
		width: max-content;
		max-width: 220px;
		padding: 6px 9px;
		border-radius: 6px;
		background: var(--panel, var(--bg));
		box-shadow: 0 0 0 1px var(--rule), 0 6px 20px rgb(0 0 0 / 0.18);
		font: 400 12px/1.4 var(--ui);
		color: var(--ink-2);
		z-index: 4;
	}
	.tipc b {
		display: block;
		color: var(--ink);
		font-weight: 600;
	}
	figcaption {
		margin-top: 12px;
		font: 400 12.5px/1.5 var(--ui);
		color: var(--muted);
	}
</style>
