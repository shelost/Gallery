<script lang="ts">
	import { onMount } from 'svelte';
	import { forceSimulation, forceX, forceY, forceCollide, forceManyBody, type Simulation, type SimulationNodeDatum } from 'd3-force';
	import type { Prepared } from './atlas';
	import { CATEGORIES, CATEGORY, shortName, type Category } from './index';
	import { INFLUENCES } from './origins';
	import { markSvg } from './marks';
	import { GOLD_ID } from './era';

	let {
		list,
		beat,
		reduced = false,
		onopen
	}: {
		list: Prepared[];
		beat: string | null;
		reduced?: boolean;
		onopen: (id: string) => void;
	} = $props();

	type Node = SimulationNodeDatum & { id: string; name: string; r: number; cat: Category; hue: string; glow: string; n: number; svg: string };

	let W = $state(900);
	const H = $derived(W < 640 ? 980 : 520);
	const narrow = $derived(W < 640);

	// Size means how much is charted: works plus moments (beats).
	const sizeOf = (P: Prepared) => P.un.works.length + P.un.beats.length;
	const maxN = $derived(Math.max(...list.map(sizeOf)));
	const radius = (n: number) => (narrow ? 12 : 16) + Math.sqrt(n / maxN) * (narrow ? 22 : 30);

	const cats = $derived(CATEGORIES.filter((c) => list.some((P) => CATEGORY[P.un.id] === c.id)));
	// Each kind gathers round its own centre: across on a wide screen, down on a phone.
	function centre(cat: Category) {
		const i = cats.findIndex((c) => c.id === cat);
		const k = cats.length;
		return narrow ? { x: W / 2, y: ((i + 0.5) / k) * H } : { x: ((i + 0.5) / k) * W, y: H / 2 + (i % 2 ? 26 : -26) };
	}

	// Raw: d3 moves these objects itself; `tick` tells Svelte to redraw.
	let nodes = $state.raw<Node[]>([]);
	let tick = $state(0);
	let sim: Simulation<Node, undefined> | null = null;

	function build() {
		const old = new Map(nodes.map((n) => [n.id, n]));
		const next: Node[] = list.map((P) => {
			const n = sizeOf(P);
			const prev = old.get(P.un.id);
			const c = centre(CATEGORY[P.un.id]);
			return {
				id: P.un.id,
				name: P.un.name,
				n,
				r: radius(n),
				cat: CATEGORY[P.un.id],
				hue: P.un.palette.hue,
				glow: P.un.palette.glow,
				svg: markSvg(P.un.mark, P.un.palette.hue, 34),
				x: prev?.x ?? c.x + (Math.random() - 0.5) * 40,
				y: prev?.y ?? c.y + (Math.random() - 0.5) * 40
			};
		});
		sim?.stop();
		sim = forceSimulation<Node>(next)
			.force('x', forceX<Node>((d) => centre(d.cat).x).strength(narrow ? 0.2 : 0.22))
			.force('y', forceY<Node>((d) => centre(d.cat).y).strength(narrow ? 0.22 : 0.08))
			.force('charge', forceManyBody<Node>().strength(-14))
			.force('collide', forceCollide<Node>((d) => d.r + 16).iterations(3))
			.alphaDecay(0.03);
		if (reduced) {
			sim.stop();
			sim.tick(320);
		} else {
			sim.on('tick', () => {
				for (const d of next) {
					d.x = Math.max(d.r + 4, Math.min(W - d.r - 4, d.x!));
					d.y = Math.max(d.r + 4, Math.min(H - d.r - 4, d.y!));
				}
				tick++;
			});
		}
		nodes = next;
		tick++;
	}

	let mounted = false;
	onMount(() => {
		mounted = true;
		build();
		return () => sim?.stop();
	});
	// Rebuild when the set of universes or the width changes.
	let lastKey = '';
	$effect(() => {
		const key = list.map((P) => P.un.id).join() + '|' + Math.round(W / 40);
		if (!mounted || key === lastKey) return;
		lastKey = key;
		build();
	});

	const at = (id: string) => {
		tick;
		return nodes.find((n) => n.id === id);
	};
	const links = $derived.by(() => {
		tick;
		return INFLUENCES.map((l) => ({ ...l, a: at(l.from), b: at(l.to) })).filter((l) => l.a && l.b);
	});

	// ---- dragging -------------------------------------------------------
	let drag: { node: Node; dx: number; dy: number; moved: boolean; id: number } | null = null;
	let svgEl: SVGSVGElement;
	function local(e: PointerEvent) {
		const r = svgEl.getBoundingClientRect();
		return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
	}
	function down(e: PointerEvent, node: Node) {
		const p = local(e);
		drag = { node, dx: node.x! - p.x, dy: node.y! - p.y, moved: false, id: e.pointerId };
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		node.fx = node.x;
		node.fy = node.y;
		if (!reduced) sim?.alphaTarget(0.25).restart();
	}
	function move(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return;
		const p = local(e);
		const nx = p.x + drag.dx;
		const ny = p.y + drag.dy;
		if (Math.hypot(nx - drag.node.x!, ny - drag.node.y!) > 2) drag.moved = true;
		drag.node.fx = nx;
		drag.node.fy = ny;
		if (reduced) {
			drag.node.x = nx;
			drag.node.y = ny;
			tick++;
		}
	}
	function up(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return;
		const { node, moved } = drag;
		drag = null;
		node.fx = null;
		node.fy = null;
		sim?.alphaTarget(0);
		if (!moved) onopen(node.id);
	}

	let hover = $state<string | null>(null);
	const hasBeat = (id: string) => !beat || list.find((P) => P.un.id === id)?.un.beats.some((t) => t.beat === beat);
</script>

<div class="bubbles" bind:clientWidth={W}>
	<svg bind:this={svgEl} viewBox="0 0 {W} {H}" width={W} height={H} role="group" aria-label="Story worlds as bubbles, grouped by kind" onpointermove={move} onpointerup={up} onpointercancel={up}>
		{#each cats as c}
			{@const p = centre(c.id)}
			<text class="cat" x={narrow ? 12 : p.x} y={narrow ? p.y - H / cats.length / 2 + 18 : 22} text-anchor={narrow ? 'start' : 'middle'}>{c.name}</text>
		{/each}

		{#each links as l}
			{@const on = hover === l.from || hover === l.to}
			<line class="inf" class:on x1={l.a!.x} y1={l.a!.y} x2={l.b!.x} y2={l.b!.y}><title>{l.why}</title></line>
		{/each}

		{#each nodes as d (d.id)}
			{tick && ''}
			<g
				class="node"
				class:gold={d.id === GOLD_ID}
				class:dim={!hasBeat(d.id)}
				transform="translate({d.x} {d.y})"
				style="--hue:{d.hue};--glow:{d.glow}"
				role="button"
				tabindex="0"
				aria-label="{d.name}: {d.n} works and moments charted. Open it."
				onpointerdown={(e) => down(e, d)}
				onpointerenter={() => (hover = d.id)}
				onpointerleave={() => (hover = null)}
				onfocus={() => (hover = d.id)}
				onblur={() => (hover = null)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onopen(d.id))}
			>
				{#if d.id === GOLD_ID}<circle r={d.r + 7} class="halo" />{/if}
				<circle r={d.r} class="disc" />
				<g class="mk" transform="translate({-d.r * 0.6} {-d.r * 0.6}) scale({(d.r * 1.2) / 34})" aria-hidden="true">{@html d.svg}</g>
				<text class="name out" y={d.r + 13} text-anchor="middle">{shortName(d)}</text>
			</g>
		{/each}
	</svg>

	{#if hover}
		{@const ls = INFLUENCES.filter((l) => (l.from === hover || l.to === hover) && list.some((P) => P.un.id === l.from) && list.some((P) => P.un.id === l.to))}
		{#if ls.length}
			<ul class="why" aria-live="polite">
				{#each ls as l}
					<li><b>{list.find((P) => P.un.id === l.from)?.un.name} → {list.find((P) => P.un.id === l.to)?.un.name}.</b> {l.why}</li>
				{/each}
			</ul>
		{/if}
	{/if}

	<p class="note">
		Each bubble is one story world, sized by how many works and moments are charted for it, and gathered with others of its kind. Lines join a story to an older one it drew on openly; hover or focus a bubble to read why. Drag the bubbles about; click one to open it.
	</p>
</div>

<style>
	.bubbles {
		position: relative;
		margin: 8px 0 24px;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		touch-action: none;
		user-select: none;
		overflow: visible;
	}
	.cat {
		font: 400 12px var(--ui);
		fill: var(--muted);
		letter-spacing: 0.02em;
	}
	.inf {
		stroke: var(--ink-2);
		stroke-width: 0.75;
		stroke-dasharray: 2 3;
		opacity: 0.45;
		transition: opacity 0.2s;
	}
	.inf.on {
		opacity: 1;
		stroke: var(--beat);
		stroke-dasharray: none;
	}
	.node {
		cursor: grab;
		outline: none;
		transition: opacity 0.3s;
	}
	.node:active {
		cursor: grabbing;
	}
	.node.dim {
		opacity: 0.25;
	}
	.disc {
		fill: color-mix(in oklab, var(--hue) 16%, var(--bg));
		stroke: color-mix(in oklab, var(--hue) 70%, var(--bg));
		stroke-width: 1;
		transition: fill 0.2s;
	}
	.node:hover .disc,
	.node:focus-visible .disc {
		fill: color-mix(in oklab, var(--hue) 30%, var(--bg));
	}
	.node:focus-visible .disc {
		stroke: var(--focus);
		stroke-width: 2;
	}
	.mk {
		opacity: 0.85;
		pointer-events: none;
	}
	.name {
		font: 400 11px var(--ui);
		fill: var(--ink);
		pointer-events: none;
	}
	.name.out {
		fill: var(--ink-2);
		paint-order: stroke;
		stroke: var(--bg);
		stroke-width: 3px;
	}
	.why {
		position: absolute;
		left: 0;
		top: 34px;
		max-width: 320px;
		margin: 0;
		padding: 10px 12px;
		list-style: none;
		border-radius: 6px;
		background: var(--bg);
		box-shadow: 0 0 0 1px var(--rule);
		font: 400 12px/1.45 var(--ui);
		color: var(--ink-2);
		pointer-events: none;
	}
	.why li + li {
		margin-top: 6px;
	}
	.why b {
		font-weight: 500;
		color: var(--ink);
	}
	.note {
		max-width: 64ch;
		font: 400 13px/1.5 var(--ui);
		color: var(--muted);
	}
	.node.gold .disc {
		fill: oklch(0.86 0.1 88 / 0.35);
		stroke: oklch(0.78 0.14 82);
		stroke-width: 1.5;
	}
	.halo {
		fill: none;
		stroke: oklch(0.85 0.13 88 / 0.5);
		stroke-width: 6;
		filter: blur(4px);
	}
	@media (prefers-reduced-motion: no-preference) {
		.halo {
			animation: halo 5s ease-in-out infinite alternate;
		}
	}
	@keyframes halo {
		from {
			opacity: 0.45;
		}
		to {
			opacity: 1;
		}
	}
</style>
