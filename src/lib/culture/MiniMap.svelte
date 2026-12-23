<script>
	/** A small world map of one wave: each region shaded by how deep the wave sank there, the same 0 to 3 as the reach table. */
	import { REGIONS, REACH } from './waves.js';
	import world from './world.json';

	/** @type {{ wave: { id: string, color: string, ink: string, name: string } }} */
	let { wave } = $props();

	const WORDS = ['faint', 'present', 'strong', 'defining'];
	const reach = $derived(REACH[/** @type {keyof typeof REACH} */ (wave.id)]);
	const home = $derived(world.spread[/** @type {keyof typeof world.spread} */ (wave.id)].home);
	const label = $derived(
		`Where the ${wave.name} wave reached: ` + REGIONS.map((r) => `${r.name} ${WORDS[reach[/** @type {'west'} */ (r.id)]]}`).join(', ')
	);
</script>

<svg class="mini" viewBox="0 0 {world.width} {world.height}" role="img" aria-label={label} style:--wave={wave.color} style:--wave-ink={wave.ink}>
	<path class="rest" d={world.rest} />
	{#each REGIONS as r (r.id)}
		{@const v = reach[/** @type {'west'} */ (r.id)]}
		<path d={world.regions[/** @type {keyof typeof world.regions} */ (r.id)]} style:fill="color-mix(in srgb, var(--wave) {[12, 32, 60, 100][v]}%, var(--paper-2))" />
	{/each}
	<circle class="home" cx={home[0]} cy={home[1]} r="18" />
</svg>

<style>
	.mini {
		display: block;
		width: 100%;
		height: auto;
	}

	.rest {
		fill: var(--paper-2);
	}

	.home {
		fill: var(--paper);
		stroke: var(--wave-ink);
		stroke-width: 9;
	}
</style>
