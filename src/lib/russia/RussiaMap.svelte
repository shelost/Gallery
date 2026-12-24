<script>
	/**
	 * The maps in "The End of Russia". `people`: where Russians live, either side of the Urals.
	 * `reach`: the Empire, the Soviet Union and today, behind a switch. `forecast`: the essay's
	 * prediction, drawn as pull rather than borders. Crimea is always occupied Ukraine.
	 */
	import map from './maps.json';

	/** @type {{ kind: 'people' | 'reach' | 'forecast' }} */
	let { kind } = $props();

	const P = map.points;
	const urals = 'M' + P.urals.map((p) => p.join(' ')).join(' L');

	/** 2021 census, by federal district. The census counted Crimea, inside "European Russia" here. */
	const PEOPLE = [
		{ id: 'west', name: 'European Russia', people: 110.1, at: [10, 60] },
		{ id: 'urals', name: 'Urals', people: 12.3, at: [60, 40] },
		{ id: 'east', name: 'Siberia and the Far East', people: 24.8, at: [60, 10] }
	];
	const TOTAL = 147.2;

	const ERAS = [
		{ id: 'empire', name: 'Russian Empire, 1914', note: 'Fell from inside in 1917.' },
		{ id: 'ussr', name: 'Soviet Union, 1989', note: 'Fell from inside in 1991.' },
		{ id: 'today', name: 'Russia, today', note: 'Crimea and the parts of Ukraine taken since 2022 are not shown as Russia.' }
	];
	let era = $state('empire');

	const mid = (/** @type {number[]} */ a, /** @type {number[]} */ b, bend = 0.18) => {
		const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
		const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
		return [x - dy * bend, y + dx * bend];
	};
	const pull = (/** @type {number[]} */ a, /** @type {number[]} */ b) => {
		const c = mid(a, b);
		return `M${a.join(' ')} Q${c.join(' ')} ${b.join(' ')}`;
	};
	const FLOWS = [
		{ from: P.irkutsk, to: P.china, weight: 3.2, label: 'China' },
		{ from: P.yakutsk, to: P.korea, weight: 1.4, label: 'Korea' },
		{ from: P.vladivostok, to: P.japan, weight: 1.4, label: 'Japan' }
	];
	const centre = (/** @type {{ at: number[] }} */ p, /** @type {string} */ id) => {
		const base = id === 'west' ? P.moscow : id === 'urals' ? P.urals[2] : P.siberia;
		return [base[0] + p.at[0], base[1] + p.at[1]];
	};
</script>

<figure class="rmap {kind}">
	{#if kind === 'reach'}
		<div class="eras" role="tablist" aria-label="Choose an era">
			{#each ERAS as e (e.id)}
				<button type="button" role="tab" aria-selected={era === e.id} class:on={era === e.id} onclick={() => (era = e.id)}>{e.name}</button>
			{/each}
		</div>
	{/if}

	<svg viewBox="0 0 {map.width} {map.height}" role="img" aria-label={kind === 'people' ? 'Map of Russia: about 110 million people live west of the Urals, about 25 million in Siberia and the Far East.' : kind === 'reach' ? `Map: ${ERAS.find((e) => e.id === era)?.name}` : 'Forecast map: Siberia and the Far East pulled toward China, Korea and Japan.'}>
		<defs>
			<pattern id="occupied-{kind}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
				<rect width="6" height="6" class="occ-bg" />
				<line x1="0" y1="0" x2="0" y2="6" class="occ-line" />
			</pattern>
			<linearGradient id="fade-{kind}" x1="0" x2="1" y1="0" y2="0">
				<stop offset="0" class="fade-a" />
				<stop offset="1" class="fade-b" />
			</linearGradient>
			<marker id="head-{kind}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
				<path d="M0 0 L10 5 L0 10 z" class="head" />
			</marker>
		</defs>

		<path class="world" d={map.world} />

		{#if kind === 'people'}
			<path class="ru west" d={map.russia.west} />
			<path class="ru urals" d={map.russia.urals} />
			<path class="ru east" d={map.russia.east} />
		{:else if kind === 'reach'}
			{#if era === 'empire'}<path class="was" d={map.empire} />{/if}
			{#if era === 'ussr'}<path class="was" d={map.ussr} />{/if}
			<path class="ru now" d={map.russia.west} />
			<path class="ru now" d={map.russia.urals} />
			<path class="ru now" d={map.russia.east} />
		{:else}
			<path class="near china" d={map.east.china} />
			<path class="near" d={map.east.korea} />
			<path class="near" d={map.east.japan} />
			<path class="ru core" d={map.russia.west} />
			<path class="ru drift" d={map.russia.urals} style:fill="url(#fade-{kind})" style:opacity="0.55" />
			<path class="ru drift" d={map.russia.east} style:fill="url(#fade-{kind})" />
		{/if}

		<path class="crimea" d={map.crimea} style:fill="url(#occupied-{kind})" />
		<path class="urals-line" d={urals} />

		{#if kind === 'people'}
			{#each PEOPLE as p (p.id)}
				{@const [x, y] = centre(p, p.id)}
				<g class="stat" transform="translate({x} {y})">
					<text class="big" text-anchor="middle">{Math.round((p.people / TOTAL) * 100)}%</text>
					<text class="small" text-anchor="middle" dy="26">{p.name}</text>
					<text class="small" text-anchor="middle" dy="48">{p.people} million</text>
				</g>
			{/each}
			<text class="tag" x={P.urals[0][0] - 8} y={P.urals[0][1] - 8} text-anchor="end">Urals</text>
		{:else if kind === 'forecast'}
			{#each FLOWS as f (f.label)}
				<path class="flow" d={pull(f.from, f.to)} stroke-width={f.weight} marker-end="url(#head-{kind})" />
			{/each}
			<text class="tag strong" x={P.moscow[0]} y={P.moscow[1] - 14} text-anchor="middle">Moscow's core</text>
			<text class="tag strong" x={P.china[0] - 12} y={P.china[1] + 6} text-anchor="end">China</text>
			<text class="tag" x={P.korea[0] - 10} y={P.korea[1] + 26} text-anchor="end">Korea</text>
			<text class="tag" x={P.japan[0] + 14} y={P.japan[1] + 20}>Japan</text>
			<text class="tag" x={P.siberia[0]} y={P.siberia[1] - 30} text-anchor="middle">trade, energy, money</text>
		{/if}
		<circle class="dot" cx={P.moscow[0]} cy={P.moscow[1]} r="3.5" />
	</svg>

	<figcaption>
		{#if kind === 'people'}
			Where Russians live, by the 2021 census: 147.2 million counted, with Crimea counted inside European Russia. Siberia and the Far East, about two-thirds of the land, had about a sixth of the people. Grouped by federal district; the line is the Ural Mountains. Crimea, hatched, is occupied Ukraine.
		{:else if kind === 'reach'}
			{ERAS.find((e) => e.id === era)?.note} Shaded: the land Moscow ruled; dark: Russia today. Drawn with today’s borders, so approximate: the Empire also held central Poland, and did not hold western Ukraine or Kaliningrad.
		{:else}
			<strong>A forecast, not a fact.</strong> My guess for the next generation: Moscow keeps its European core, while Siberia and the Far East lean toward East Asia through trade, energy and money, mostly China’s. No new borders are drawn because I don’t expect any.
		{/if}
		<span class="src">Natural Earth (public domain){kind === 'people' ? '; Rosstat, 2021 census' : ''}.</span>
	</figcaption>
</figure>

<style>
	.rmap {
		max-width: 960px;
		margin: 2rem auto 2.5rem;
	}

	.rmap svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.rmap .world {
		fill: var(--paper-2);
		stroke: var(--paper);
		stroke-width: 0.6;
	}

	.rmap .ru {
		fill: var(--c);
		stroke: var(--c);
		stroke-width: 0.8;
		stroke-linejoin: round;
	}

	.rmap .west {
		--c: color-mix(in srgb, #b03a2e 78%, var(--paper));
	}

	.rmap .urals {
		--c: color-mix(in srgb, #b03a2e 40%, var(--paper));
	}

	.rmap .east {
		--c: color-mix(in srgb, #b03a2e 14%, var(--paper));
	}

	.rmap .now,
	.rmap .core {
		--c: color-mix(in srgb, #b03a2e 78%, var(--paper));
	}

	.rmap .drift {
		stroke: none;
	}

	.rmap .was {
		fill: color-mix(in srgb, #b03a2e 26%, var(--paper));
		stroke: var(--paper);
		stroke-width: 0.6;
	}

	.rmap .near {
		fill: color-mix(in srgb, #2e6f8e 22%, var(--paper));
		stroke: var(--paper);
		stroke-width: 0.6;
	}

	.rmap .near.china {
		fill: color-mix(in srgb, #2e6f8e 34%, var(--paper));
	}

	.rmap .fade-a {
		stop-color: color-mix(in srgb, #b03a2e 30%, var(--paper));
	}

	.rmap .fade-b {
		stop-color: color-mix(in srgb, #2e6f8e 28%, var(--paper));
	}

	.rmap .occ-bg {
		fill: var(--paper-2);
	}

	.rmap .occ-line {
		stroke: #b03a2e;
		stroke-width: 1.4;
	}

	.rmap .crimea {
		stroke: var(--ink-3);
		stroke-width: 0.5;
	}

	.rmap .urals-line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.4;
		stroke-dasharray: 2 4;
		stroke-linecap: round;
	}

	.rmap .flow {
		fill: none;
		stroke: #2e6f8e;
		stroke-linecap: round;
		opacity: 0.85;
	}

	.rmap .head {
		fill: #2e6f8e;
	}

	.rmap .dot {
		fill: var(--ink);
	}

	.rmap text {
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--paper);
		stroke-width: 4px;
		stroke-linejoin: round;
	}

	.rmap .big {
		font-size: 40px;
		font-weight: 600;
	}

	.rmap .small,
	.rmap .tag {
		font-size: 19px;
	}

	.rmap .tag.strong {
		font-weight: 600;
	}

	.rmap .eras {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.6rem;
	}

	.rmap .eras button {
		padding: 0.3rem 0.7rem;
		border: 1px solid var(--rule);
		border-radius: 999px;
		background: none;
		color: var(--ink-2);
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
	}

	.rmap .eras button.on {
		border-color: var(--ink);
		color: var(--ink);
	}

	.rmap figcaption {
		margin-top: 0.6rem;
		color: var(--ink-3);
		font-size: 0.8rem;
		line-height: 1.45;
	}

	.rmap figcaption strong {
		color: var(--ink);
	}

	.rmap .src {
		display: block;
		margin-top: 0.2rem;
	}
</style>
