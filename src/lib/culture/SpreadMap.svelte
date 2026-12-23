<script>
	/** Where each wave began, and the first routes that carried it abroad. */
	import { WAVES, SCRIPTS, SPREAD } from './waves.js';
	import world from './world.json';

	const TILE = 24;

	/** Nudges for homes that sit too close to a neighbour's, in map units. */
	const NUDGE = /** @type {Record<string, [number, number]>} */ ({
		anglo: [-34, -22],
		european: [34, -26],
		hellenic: [0, -34],
		judaic: [34, 6],
		islamic: [-32, 24],
		dharmic: [-30, 26],
		sinic: [-26, -30],
		korean: [0, -34],
		japanese: [30, -22]
	});

	/** A route as a gentle curve with an arrowhead at its end. @param {[number, number]} a @param {[number, number]} b */
	function route(a, b) {
		const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
		const len = Math.hypot(dx, dy);
		const c = [a[0] + dx / 2 + (dy / len) * len * 0.16, a[1] + dy / 2 - (dx / len) * len * 0.16];
		const [tx, ty] = [b[0] - c[0], b[1] - c[1]];
		const t = Math.hypot(tx, ty);
		const [ux, uy] = [tx / t, ty / t];
		const head = `M${b[0]},${b[1]} L${b[0] - ux * 9 - uy * 4.5},${b[1] - uy * 9 + ux * 4.5} L${b[0] - ux * 9 + uy * 4.5},${b[1] - uy * 9 - ux * 4.5}Z`;
		return { d: `M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0] - ux * 6},${b[1] - uy * 6}`, head };
	}

	const waves = WAVES.map((w) => {
		const baked = world.spread[/** @type {keyof typeof world.spread} */ (w.id)];
		const s = SPREAD[w.id];
		const [nx, ny] = NUDGE[w.id] ?? [0, 0];
		return {
			w,
			script: SCRIPTS[/** @type {keyof typeof SCRIPTS} */ (w.id)],
			home: baked.home,
			pin: [baked.home[0] + nx, baked.home[1] + ny],
			homeName: s.home.name,
			routes: baked.routes.map((r, i) => ({ ...route(r.from, r.to), note: s.routes[i].note, to: s.routes[i].to.name }))
		};
	});
</script>

<figure class="spread">
	<svg viewBox="0 0 {world.width} {world.height}" role="img" aria-label="World map of where each of the nine waves began and the first routes it took abroad">
		<g class="land">
			<path d={world.rest} />
			{#each Object.values(world.regions) as d, i (i)}
				<path {d} />
			{/each}
		</g>

		{#each waves as v (v.w.id)}
			<g class="routes" style="--ink: {v.w.ink}">
				{#each v.routes as r (r.d)}
					<g>
						<title>{v.w.name}: {r.note}</title>
						<path class="line" d={r.d} />
						<path class="head" d={r.head} />
					</g>
				{/each}
			</g>
		{/each}

		{#each waves as v (v.w.id)}
			<g class="pin" style="--wave: {v.w.color}; --ink: {v.w.ink}">
				<title>{v.w.n}. {v.w.name}, from {v.homeName}</title>
				<line x1={v.home[0]} y1={v.home[1]} x2={v.pin[0]} y2={v.pin[1]} />
				<circle cx={v.home[0]} cy={v.home[1]} r="3" />
				<rect x={v.pin[0] - TILE / 2} y={v.pin[1] - TILE / 2} width={TILE} height={TILE} rx="6" />
				<text x={v.pin[0]} y={v.pin[1] + 5.5} text-anchor="middle" lang={v.script.lang} direction={v.script.dir} style="font-family: {v.script.font}">{v.script.glyph}</text>
			</g>
		{/each}
	</svg>
	<figcaption>
		Where each wave began, and the first routes that carried it abroad. The small map by each wave below shows how far it reached in the end.
	</figcaption>
	<details>
		<summary>The routes</summary>
		<ul>
			{#each waves as v (v.w.id)}
				{#each v.routes as r (r.d)}
					<li><span class="who" style="color: {v.w.ink}">{v.w.name}</span> to {r.to}: {r.note}</li>
				{/each}
			{/each}
		</ul>
	</details>
</figure>

<style>
	.spread {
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
		columns: 2 18rem;
		padding-left: 1.1rem;
	}

	.land path {
		fill: var(--paper-2);
		stroke: var(--paper);
		stroke-width: 0.6;
	}

	.routes .line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.6;
		stroke-linecap: round;
		opacity: 0.85;
	}

	.routes .head {
		fill: var(--ink);
	}

	.routes g:hover .line {
		stroke-width: 3;
		opacity: 1;
	}

	.pin line {
		stroke: var(--ink);
		stroke-width: 1;
	}

	.pin circle {
		fill: var(--ink);
	}

	.pin rect {
		fill: color-mix(in srgb, var(--wave) 16%, var(--paper));
		stroke: var(--ink);
		stroke-width: 1;
	}

	.pin text {
		fill: var(--ink);
		font-size: 15px;
	}
</style>
