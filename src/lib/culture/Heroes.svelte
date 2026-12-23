<script>
	/** The heroes of one wave, grouped by kind (sacred, culture hero, historical...), numbered in reading order. */
	import { WAVES, KINDS } from './waves.js';
	import { IMAGES } from './images.js';
	import ScriptTile from './ScriptTile.svelte';
	import MiniMap from './MiniMap.svelte';

	/** @type {{ wave: string }} */
	let { wave } = $props();

	const w = $derived(WAVES.find((x) => x.id === wave) ?? WAVES[0]);

	/** Each kind this wave has, with its heroes and the running number of its first card. */
	const groups = $derived.by(() => {
		let count = 0;
		return KINDS.map((kind) => {
			const heroes = w.heroes.filter((h) => h.kind === kind.id);
			const first = count;
			count += heroes.length;
			return { kind, heroes, first };
		}).filter((g) => g.heroes.length);
	});
</script>

<section class="wave" style="--wave: {w.color}; --wave-ink: {w.ink}">
	<header>
		<ScriptTile wave={w} size="2.6rem" />
		<div class="text">
			<p class="title">{w.name} <span class="era">{w.era}</span></p>
			<p class="reach">Reach: {w.reach}</p>
		</div>
		<div class="map"><MiniMap wave={w} /></div>
	</header>

	{#each groups as g (g.kind.id)}
		<div class="group" style="--kind: {g.kind.color}">
			<p class="kind"><span class="dot"></span>{g.kind.name} <span class="count">{g.heroes.length}</span></p>
			<ol class="heroes">
				{#each g.heroes as hero, i (hero.name)}
					{@const img = hero.img ? IMAGES[/** @type {keyof typeof IMAGES} */ (hero.img)] : null}
					<li class="hero">
						<div class="frame" class:type={!img}>
							{#if img}
								<img class="fit" class:logo={img.file.endsWith('.svg')} src={img.src} alt={hero.name} loading="lazy" style:object-position={hero.pos} />
							{:else}
								<span class="glyph">{hero.glyph}</span>
							{/if}
							<span class="order">{g.first + i + 1}</span>
						</div>
						<p class="name">{hero.name}</p>
						<p class="native">{hero.native}</p>
						<p class="line">{hero.line}</p>
					</li>
				{/each}
			</ol>
		</div>
	{/each}
</section>

<style>
	.wave {
		max-width: 1080px;
		margin: 2rem auto 3rem;
	}

	.wave header {
		display: flex;
		gap: 0.9rem;
		align-items: center;
		margin-bottom: 1.1rem;
		padding-bottom: 0.9rem;
		border-bottom: 2px solid var(--wave);
	}

	.wave header .text {
		flex: 1;
		min-width: 0;
	}

	.wave header .map {
		flex: none;
		width: 9.5rem;
	}

	@media (max-width: 560px) {
		.wave header .map {
			width: 6.5rem;
		}
	}

	.wave header :where(p),
	.wave .hero :where(p) {
		margin: 0;
	}

	.wave .title {
		color: var(--ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.45rem;
		line-height: 1.15;
	}

	.wave .era {
		margin-left: 0.35rem;
		color: var(--ink-3);
		font-family: inherit;
		font-size: 0.95rem;
		font-style: italic;
	}

	.wave .reach {
		color: var(--ink-3);
		font-size: 0.82rem;
		line-height: 1.4;
	}

	.wave .group + .group {
		margin-top: 1.6rem;
	}

	.wave .kind {
		display: flex;
		gap: 0.45rem;
		align-items: center;
		margin-bottom: 0.7rem;
		color: var(--ink-2);
		font-size: 0.76rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.wave .dot {
		width: 0.55rem;
		height: 0.55rem;
		border-radius: 50%;
		background: var(--kind);
	}

	.wave .count {
		color: var(--ink-3);
		letter-spacing: 0;
	}

	.wave .heroes {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 1.4rem 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.wave .hero::marker {
		content: none;
	}

	.wave .hero {
		margin: 0;
		padding: 0;
	}

	.wave .frame {
		position: relative;
		overflow: hidden;
		aspect-ratio: 4 / 5;
		border-radius: 10px;
		background: var(--paper-2, #ece9e1);
		box-shadow: 0 0 0 1px var(--rule);
	}

	.wave .frame img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		margin: 0;
		border: 0;
		border-radius: 0;
		box-shadow: none;
		object-position: 50% 22%;
		filter: saturate(0.92);
	}

	.wave .frame:has(img.logo) {
		background: #f4f1ea;
	}

	.wave .frame img.logo {
		box-sizing: border-box;
		object-fit: contain;
		padding: 14%;
		filter: none;
	}

	.wave .frame.type {
		display: grid;
		place-items: center;
		background: color-mix(in srgb, var(--wave) 14%, var(--paper, #f6f4ef));
	}

	.wave .glyph {
		color: var(--wave-ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', 'Songti SC', 'Noto Serif CJK', Georgia, serif;
		font-size: 3.4rem;
		line-height: 1;
	}

	.wave .order {
		position: absolute;
		top: 0.45rem;
		left: 0.45rem;
		display: grid;
		place-items: center;
		min-width: 1.45rem;
		height: 1.45rem;
		padding: 0 0.3rem;
		border-radius: 999px;
		background: var(--wave-ink);
		color: var(--paper);
		font-size: 0.72rem;
		font-variant-numeric: tabular-nums;
	}

	.wave .name {
		margin: 0.6rem 0 0;
		color: var(--ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.08rem;
		line-height: 1.2;
	}

	.wave .native {
		margin: 0.1rem 0 0;
		color: var(--wave-ink);
		font-size: 0.78rem;
	}

	.wave .line {
		margin: 0.35rem 0 0;
		color: var(--ink-3);
		font-size: 0.8rem;
		line-height: 1.42;
	}
</style>
