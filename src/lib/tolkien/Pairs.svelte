<script>
	/** Each object from Tolkien beside the company that took its name. Glyphs are drawn here, not taken from the films. */
	const PAIRS = [
		{ glyph: 'stone', thing: 'Palantír', book: 'A seeing-stone. It shows true things, chosen by whoever is stronger at the other end.', company: 'Palantir', does: 'Data analysis for spies, soldiers, police and companies. 2003.' },
		{ glyph: 'sword', thing: 'Andúril', book: 'The broken sword of the kings, reforged for Aragorn. Flame of the West.', company: 'Anduril', does: 'Drones, sensors and autonomous weapons. 2017.' },
		{ glyph: 'mountain', thing: 'Erebor', book: 'The Lonely Mountain: a dwarf kingdom, a dragon’s hoard, a war over the gold.', company: 'Erebor', does: 'A bank for tech, defence and crypto firms. 2025.' },
		{ glyph: 'metal', thing: 'Mithril', book: 'Moria-silver, light and unbreakable. The dwarves dug too deep for it.', company: 'Mithril Capital', does: 'Peter Thiel’s growth fund. 2012.' },
		{ glyph: 'ring', thing: 'Narya', book: 'The Ring of Fire, one of the three Elven rings. Gandalf wore it.', company: 'Narya Capital', does: 'JD Vance’s venture fund. 2019.' },
		{ glyph: 'eye', thing: 'Sauron', book: 'The Dark Lord. The Eye that watches.', company: 'Sauron', does: 'Home security for the very rich. 2024.' }
	];
</script>

<figure class="pairs">
	<ul>
		{#each PAIRS as p (p.company)}
			<li>
				<svg viewBox="0 0 48 48" aria-hidden="true">
					{#if p.glyph === 'stone'}
						<circle cx="24" cy="22" r="15" />
						<path d="M15 16 a11 11 0 0 1 10 -5" class="thin" />
						<path d="M12 40 h24 l-4 -4 h-16 z" />
					{:else if p.glyph === 'sword'}
						<path d="M24 4 l3 5 v23 h-6 v-23 z" />
						<path d="M14 32 h20" />
						<path d="M24 32 v9" />
						<circle cx="24" cy="43" r="2" />
					{:else if p.glyph === 'mountain'}
						<path d="M4 40 l20 -32 l20 32 z" />
						<path d="M20 40 v-7 a4 4 0 0 1 8 0 v7" class="thin" />
					{:else if p.glyph === 'metal'}
						<path d="M24 5 l16 9 v20 l-16 9 l-16 -9 v-20 z" />
						<path d="M24 5 v38 M8 14 l32 20 M40 14 l-32 20" class="thin" />
					{:else if p.glyph === 'ring'}
						<ellipse cx="24" cy="26" rx="14" ry="12" />
						<path d="M24 6 c-5 5 -3 8 0 10 c3 -2 5 -5 0 -10 z" />
					{:else if p.glyph === 'eye'}
						<path d="M4 24 q20 -18 40 0 q-20 18 -40 0 z" />
						<path d="M24 14 q-3 10 0 20 q3 -10 0 -20 z" />
					{/if}
				</svg>
				<div class="side book">
					<p class="label">{p.thing}</p>
					<p>{p.book}</p>
				</div>
				<span class="arrow" aria-hidden="true">→</span>
				<div class="side firm">
					<p class="label">{p.company}</p>
					<p>{p.does}</p>
				</div>
			</li>
		{/each}
	</ul>
	<figcaption>Left, the thing in Tolkien. Right, the company that took its name, with the year it started.</figcaption>
</figure>

<style>
	.pairs {
		max-width: 860px;
		margin: 2rem auto 2.5rem;
	}

	.pairs ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.pairs li {
		display: grid;
		grid-template-columns: 3rem 1fr 1.5rem 1fr;
		gap: 0.9rem;
		align-items: center;
		margin: 0;
		padding: 0.9rem 0;
		border-bottom: 1px solid var(--rule);
	}

	.pairs svg {
		width: 3rem;
		height: 3rem;
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}

	.pairs svg .thin {
		stroke-width: 1;
		opacity: 0.6;
	}

	.pairs .side p {
		margin: 0;
		color: var(--ink-2);
		font-size: 0.86rem;
		line-height: 1.4;
	}

	.pairs .side .label {
		margin-bottom: 0.15rem;
		color: var(--ink);
		font-weight: 600;
		font-size: 0.95rem;
	}

	.pairs .book .label {
		font-style: italic;
	}

	.pairs .arrow {
		color: var(--ink-3);
		text-align: center;
	}

	.pairs figcaption {
		margin-top: 0.8rem;
		color: var(--ink-3);
		font-size: 0.8rem;
	}

	@media (max-width: 600px) {
		.pairs li {
			grid-template-columns: 2.5rem 1fr;
		}

		.pairs .arrow {
			display: none;
		}

		.pairs .firm {
			grid-column: 2;
		}

		.pairs svg {
			width: 2.5rem;
			height: 2.5rem;
		}
	}
</style>
