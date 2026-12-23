<script>
	/** The same layering of names in other spheres: each row a run of names, oldest first, coloured by wave. */
	import { WAVES } from './waves.js';
	import { SPHERES, NATIVE } from './names.js';
	import Seal from './Seal.svelte';

	const byId = /** @type {Record<string, any>} */ (Object.fromEntries([...WAVES, NATIVE].map((w) => [w.id, w])));
</script>

<figure class="spheres">
	{#each SPHERES as s (s.place)}
		<div class="sphere">
			<p class="place">{s.place}</p>
			<ol>
				{#each s.steps as step, i (step.name)}
					{@const w = byId[step.wave]}
					<li class:native={step.wave === 'native'} style="--wave: {w.color}; --wave-ink: {w.ink}">
						<span class="name">{step.name}{#if step.truth} <Seal truth={/** @type {any} */ (step.truth)} />{/if}</span>
						<span class="gloss">{step.gloss}</span>
						<span class="layer">{step.layer}</span>
					</li>
					{#if i < s.steps.length - 1}<li class="arrow" aria-hidden="true">→</li>{/if}
				{/each}
			</ol>
		</div>
	{/each}
	<figcaption>Native names in dashed boxes, borrowed ones in the colour of their wave from part one. Rome counts as the Hellenic wave here, since it carried it.</figcaption>
</figure>

<style>
	.spheres {
		max-width: 1000px;
		margin: 2rem auto 2.5rem;
	}

	.spheres .sphere {
		padding: 0.8rem 0;
		border-bottom: 1px solid var(--rule);
	}

	.spheres .place {
		margin: 0 0 0.5rem;
		color: var(--ink-3);
		font-size: 0.74rem;
		letter-spacing: 0.03em;
		text-transform: uppercase;
	}

	.spheres ol {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		align-items: stretch;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.spheres li {
		margin: 0;
		padding-left: 0;
	}

	.spheres li:not(.arrow) {
		display: flex;
		flex-direction: column;
		min-width: 7.5rem;
		max-width: 12rem;
		padding: 0.5rem 0.7rem;
		border-left: 3px solid var(--wave);
		border-radius: 4px 8px 8px 4px;
		background: color-mix(in srgb, var(--wave) 9%, transparent);
	}

	.spheres li.native {
		border: 1.5px dashed var(--wave-ink);
		border-radius: 8px;
		background: none;
	}

	.spheres .arrow {
		align-self: center;
		color: var(--ink-3);
	}

	.spheres .name {
		display: flex;
		gap: 0.35rem;
		align-items: center;
		color: var(--ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.05rem;
	}

	.spheres .gloss {
		color: var(--ink-2);
		font-size: 0.78rem;
		line-height: 1.35;
	}

	.spheres .layer {
		margin-top: 0.2rem;
		color: var(--wave-ink);
		font-size: 0.7rem;
	}

	.spheres figcaption {
		margin-top: 0.8rem;
		color: var(--ink-3);
		font-size: 0.8rem;
		line-height: 1.5;
	}
</style>
