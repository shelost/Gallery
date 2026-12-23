<script>
	/**
	 * The six waves on one time axis. The axis is logarithmic in years-before-now,
	 * so the recent centuries get room: each wave spread faster than the one before.
	 */
	import { WAVES, SCRIPTS } from './waves.js';

	const W = 900;
	const LEFT = 168;
	const TILE = 26;
	const RIGHT = 24;
	const ROW = 38;
	const TOP = 18;
	const H = TOP + WAVES.length * ROW + 44;

	const ANCHOR = 2060;
	const FIRST = -1300;
	const LAST = 2026;
	const lo = Math.log(ANCHOR - LAST);
	const hi = Math.log(ANCHOR - FIRST);

	/** @param {number} year */
	const x = (year) => LEFT + ((hi - Math.log(ANCHOR - year)) / (hi - lo)) * (W - LEFT - RIGHT);

	const TICKS = [-1000, 0, 1000, 1500, 1800, 1900, 1950, 2000, 2026];
	/** @param {number} y */
	const label = (y) => (y < 0 ? `${-y} BC` : y === 0 ? 'AD 1' : `${y}`);
</script>

<figure class="timeline">
	<svg viewBox="0 0 {W} {H}" role="img" aria-label="Timeline of nine waves of cultural capture">
		{#each TICKS as t (t)}
			<line class="grid" x1={x(t)} x2={x(t)} y1={TOP - 6} y2={H - 30} />
			<text class="tick" x={x(t)} y={H - 12} text-anchor="middle">{label(t)}</text>
		{/each}

		{#each WAVES as w, i (w.id)}
			{@const y = TOP + i * ROW + ROW / 2}
			{@const s = SCRIPTS[/** @type {keyof typeof SCRIPTS} */ (w.id)]}
			<g class="tile" style="--wave: {w.color}">
				<title>{s.name}</title>
				<rect x="2" y={y - TILE / 2} width={TILE} height={TILE} rx="7" />
				<text x={2 + TILE / 2} y={y + 5.5} text-anchor="middle" lang={s.lang} direction={s.dir} style="fill: {w.ink}; font-family: {s.font}">{s.glyph}</text>
			</g>
			<text class="wname" x={LEFT - 14} y={y + 5} text-anchor="end" style="fill: {w.ink}">{w.n}. {w.name}</text>
			{#if w.tail}
				<line x1={x(w.end)} x2={x(LAST)} y1={y} y2={y} stroke={w.color} stroke-width="2" stroke-dasharray="2 4" opacity="0.55" />
			{/if}
			<rect x={x(w.start)} y={y - 9} width={Math.max(6, x(w.end) - x(w.start))} height="18" rx="9" fill={w.color} />
		{/each}
	</svg>
	<figcaption>
		Solid bars are when each wave spread fastest; dotted lines are its afterlife, still with us. The scale stretches as it nears the present: the
		first wave took about fourteen centuries to cover its world, the latest has done it in about twenty-five years.
	</figcaption>
</figure>

<style>
	.timeline {
		max-width: 920px;
		margin: 2rem auto 2.5rem;
		overflow-x: auto;
	}

	svg {
		display: block;
		width: 100%;
		min-width: 640px;
		height: auto;
		overflow: visible;
	}

	.grid {
		stroke: var(--rule);
		stroke-width: 1;
	}

	.tick {
		fill: var(--ink-3);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}

	.tile rect {
		fill: color-mix(in srgb, var(--wave) 16%, var(--paper));
		stroke: color-mix(in srgb, var(--wave) 30%, transparent);
	}

	.tile text {
		font-size: 16px;
	}

	.wname {
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 15px;
	}
</style>
