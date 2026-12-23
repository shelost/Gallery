<script>
	/** A matrix of waves by region: how deep each wave sank into each part of the world. */
	import { WAVES, REGIONS, REACH } from './waves.js';

	const WORDS = ['Faint', 'Present', 'Strong', 'Defining'];
</script>

<figure class="reach">
	<div class="grid" style="--cols: {REGIONS.length}">
		<span></span>
		{#each REGIONS as r (r.id)}
			<span class="region">{r.name}</span>
		{/each}
		{#each WAVES as w (w.id)}
			<span class="wave" style="color: {w.ink}">{w.n}. {w.name}</span>
			{#each REGIONS as r (r.id)}
				{@const v = REACH[/** @type {keyof typeof REACH} */ (w.id)][/** @type {'west'} */ (r.id)]}
				<span
					class="cell"
					title="{w.name} in {r.name}: {WORDS[v].toLowerCase()}"
					style={v === 3
						? `background: ${w.ink}; color: var(--paper)`
						: `background: color-mix(in srgb, ${w.color} ${[6, 22, 45][v]}%, var(--paper)); color: var(--ink)`}
				>{v ? WORDS[v] : ''}</span>
			{/each}
		{/each}
	</div>
	<figcaption>
		How far each wave sank into each region, by my own rough judgment. Read down a column and you see a place's layers: Latin America carries the Judaic, Hellenic,
		European and Anglo layers, and is now taking on the Japonic and Koreanic. Southeast Asia carries almost all of them.
	</figcaption>
</figure>

<style>
	.reach {
		max-width: 920px;
		margin: 2rem auto 2.5rem;
		overflow-x: auto;
	}

	.grid {
		display: grid;
		grid-template-columns: 8.5rem repeat(var(--cols), minmax(78px, 1fr));
		gap: 3px;
		min-width: 680px;
	}

	.region {
		align-self: end;
		padding: 0 0.2rem 0.4rem;
		color: var(--ink-3);
		font-size: 0.74rem;
		line-height: 1.25;
		text-align: center;
	}

	.wave {
		align-self: center;
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 0.98rem;
	}

	.cell {
		display: grid;
		place-items: center;
		height: 2.4rem;
		border-radius: 6px;
		font-size: 0.72rem;
	}
</style>
