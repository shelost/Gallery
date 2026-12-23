<script>
	/** A family tree of the waves: solid lines for descent, dotted for influence, a question mark where historians disagree. */
	import { WAVES, SCRIPTS, LINEAGE } from './waves.js';

	const W = 960;
	const H = 440;
	const TILE = 30;

	/** Each wave's place: older waves to the left, later ones to the right. */
	const AT = /** @type {Record<string, [number, number]>} */ ({
		judaic: [80, 60],
		hellenic: [80, 165],
		dharmic: [80, 285],
		sinic: [80, 395],
		islamic: [330, 245],
		european: [530, 110],
		anglo: [700, 110],
		japanese: [770, 315],
		korean: [900, 400]
	});

	const byId = Object.fromEntries(WAVES.map((w) => [w.id, w]));

	/** A curve from one wave to the next, with an arrowhead and a midpoint. @param {[number, number]} a @param {[number, number]} b */
	function curve(a, b) {
		const r = TILE / 2 + 4;
		if (Math.abs(a[0] - b[0]) < 1) {
			// Same column: bow out to the right.
			const [x, y1, y2] = [a[0] + r, a[1], b[1]];
			const c1 = [x + 60, y1];
			const c2 = [x + 60, y2];
			return { d: `M${x},${y1} C${c1} ${c2} ${x + 4},${y2}`, end: [x, y2], c2, mid: [x + 45, (y1 + y2) / 2] };
		}
		const dir = Math.sign(b[0] - a[0]);
		const [x1, x2] = [a[0] + dir * r, b[0] - dir * r];
		const mx = (x1 + x2) / 2;
		const c2 = [mx, b[1]];
		return { d: `M${x1},${a[1]} C${mx},${a[1]} ${mx},${b[1]} ${x2 - dir * 4},${b[1]}`, end: [x2, b[1]], c2, mid: [mx, (a[1] + b[1]) / 2] };
	}

	/** @param {number[]} end @param {number[]} from */
	function arrow(end, from) {
		const [dx, dy] = [end[0] - from[0], end[1] - from[1]];
		const t = Math.hypot(dx, dy) || 1;
		const [ux, uy] = [dx / t, dy / t];
		return `M${end[0]},${end[1]} L${end[0] - ux * 9 - uy * 4.5},${end[1] - uy * 9 + ux * 4.5} L${end[0] - ux * 9 + uy * 4.5},${end[1] - uy * 9 - ux * 4.5}Z`;
	}

	const links = LINEAGE.map((l) => {
		const c = curve(AT[l.from], AT[l.to]);
		return { ...l, ...c, head: arrow(c.end, c.c2), source: byId[l.from], target: byId[l.to] };
	});

	const nodes = WAVES.map((w) => ({ w, s: SCRIPTS[/** @type {keyof typeof SCRIPTS} */ (w.id)], at: AT[w.id] }));
</script>

<figure class="lineage">
	<svg viewBox="0 0 {W} {H}" role="img" aria-label="Family tree of the nine waves: which descend from which, and which borrowed from which">
		{#each links as l (l.from + l.to)}
			<g class="link {l.kind}" style="--ink: {l.source.ink}">
				<title>{l.source.name} to {l.target.name}, {l.kind}{l.disputed ? ', disputed' : ''}: {l.note}</title>
				<path class="line" d={l.d} />
				<path class="head" d={l.head} />
				{#if l.disputed}
					<circle cx={l.mid[0]} cy={l.mid[1]} r="9" />
					<text x={l.mid[0]} y={l.mid[1] + 4.5} text-anchor="middle">?</text>
				{/if}
			</g>
		{/each}

		{#each nodes as n (n.w.id)}
			<g class="node" style="--wave: {n.w.color}; --ink: {n.w.ink}">
				<rect x={n.at[0] - TILE / 2} y={n.at[1] - TILE / 2} width={TILE} height={TILE} rx="8" />
				<text class="glyph" x={n.at[0]} y={n.at[1] + 6.5} text-anchor="middle" lang={n.s.lang} direction={n.s.dir} style="font-family: {n.s.font}">{n.s.glyph}</text>
				<text class="name" x={n.at[0]} y={n.at[1] + TILE / 2 + 17} text-anchor="middle">{n.w.n}. {n.w.name}</text>
			</g>
		{/each}

		<g class="key" transform="translate({W - 210}, 30)">
			<path class="solid" d="M0,0 H40" /><text x="50" y="4">Descent: grew out of</text>
			<path class="dotted" d="M0,24 H40" /><text x="50" y="28">Influence: borrowed from</text>
			<circle cx="20" cy="48" r="9" /><text class="q" x="20" y="52.5" text-anchor="middle">?</text><text x="50" y="52">Disputed</text>
		</g>
	</svg>
	<figcaption>Solid lines run from a wave to one that grew out of it; dotted lines, to one that borrowed from it.</figcaption>
	<details>
		<summary>Why each line</summary>
		<ul>
			{#each links as l (l.from + l.to)}
				<li>
					<span style="color: {l.source.ink}">{l.source.name}</span> to <span style="color: {l.target.ink}">{l.target.name}</span>
					({l.kind}{l.disputed ? ', disputed' : ''}): {l.note}
				</li>
			{/each}
		</ul>
	</details>
</figure>

<style>
	.lineage {
		max-width: 1080px;
		margin: 2rem auto 2.5rem;
		overflow-x: auto;
	}

	svg {
		display: block;
		width: 100%;
		min-width: 640px;
		height: auto;
	}

	.link .line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
		stroke-linecap: round;
	}

	.link.influence .line {
		stroke-width: 1.6;
		stroke-dasharray: 1 5;
	}

	.link .head {
		fill: var(--ink);
	}

	.link circle,
	.key circle {
		fill: var(--paper);
		stroke: var(--ink-2);
	}

	.link text,
	.key .q {
		fill: var(--ink-2);
		font-size: 13px;
		font-weight: 600;
	}

	.link:hover .line {
		stroke-width: 3.2;
	}

	.node rect {
		fill: color-mix(in srgb, var(--wave) 16%, var(--paper));
		stroke: color-mix(in srgb, var(--wave) 45%, transparent);
	}

	.node .glyph {
		fill: var(--ink);
		font-size: 19px;
	}

	.node .name {
		fill: var(--ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 15px;
		paint-order: stroke;
		stroke: var(--paper);
		stroke-width: 4px;
	}

	.key path {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 2;
		stroke-linecap: round;
	}

	.key .dotted {
		stroke-dasharray: 1 5;
	}

	.key text {
		fill: var(--ink-2);
		font-size: 13px;
	}

	details {
		max-width: 46rem;
		margin: 0.6rem auto 0;
		color: var(--ink-2);
		font-size: 0.82rem;
		line-height: 1.5;
	}

	summary {
		cursor: pointer;
	}

	ul {
		padding-left: 1.1rem;
	}
</style>
