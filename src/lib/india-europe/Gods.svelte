<script>
	/**
	 * Vedic gods beside their European relatives. `kind` says how sure the match is:
	 * the same inherited name, the same story with different names, or a guess scholars argue over.
	 */
	const PAIRS = [
		{ vedic: 'Dyauṣ Pitā', west: 'Zeus Patēr, Jupiter', kind: 'name', note: '“Sky father.” The Romans ran the two words together: Iu-piter.' },
		{ vedic: 'Uṣas', west: 'Eōs, Aurora', kind: 'name', note: 'The dawn, a young woman, the sky’s daughter in both.' },
		{ vedic: 'Sūrya', west: 'Hēlios, Sōl', kind: 'name', note: 'The sun, driving a chariot across the sky every day.' },
		{ vedic: 'Yama', west: 'Ymir, and Persia’s Yima', kind: 'name', note: '“Twin.” The first man, who becomes the first to die or the body the world is made from.' },
		{ vedic: 'Manu', west: 'Mannus', kind: 'name', note: 'Father of humankind. Tacitus heard the Germans call him Mannus; it is where “man” comes from.' },
		{ vedic: 'Parjanya', west: 'Perkūnas, Perun', kind: 'name', note: 'The thunder god of the Baltic and Slavic woods, probably the same name.' },
		{ vedic: 'Aśvins', west: 'Castor and Pollux', kind: 'story', note: 'Divine twin horsemen, sons of the sky, who rescue people at sea.' },
		{ vedic: 'Indra and Vṛtra', west: 'Zeus and Typhon, Thor and the World Serpent', kind: 'story', note: 'A thunder god kills a great serpent and frees the waters it was holding back.' },
		{ vedic: 'Agni', west: 'Vesta, Hestia', kind: 'story', note: 'Fire as a god, fed every day at the household hearth. Agni is the same word as Latin ignis.' },
		{ vedic: 'Mitra', west: 'Mithras', kind: 'story', note: 'The god of the contract, borrowed by Roman soldiers by way of Persia.' },
		{ vedic: 'Varuṇa', west: 'Ouranos', kind: 'maybe', note: 'Both gods of the encircling sky. The names look alike; linguists disagree.' }
	];

	const KINDS = {
		name: 'Same name',
		story: 'Same story',
		maybe: 'Disputed'
	};
</script>

<div class="gods">
	{#each PAIRS as pair (pair.vedic)}
		<div class={["pair", pair.kind]}>
			<span class="vedic">{pair.vedic}</span>
			<span class="link" aria-hidden="true"></span>
			<span class="west">{pair.west}</span>
			<span class="kind">{KINDS[/** @type {keyof typeof KINDS} */ (pair.kind)]}</span>
			<span class="note">{pair.note}</span>
		</div>
	{/each}
</div>

<style>
	.gods {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
		gap: 0;
		max-width: 820px;
		margin: 2rem auto 2.5rem;
		border-top: 1px solid var(--rule);
	}

	.pair {
		display: grid;
		grid-template-columns: auto 1fr auto;
		grid-template-areas:
			'vedic link kind'
			'west west west'
			'note note note';
		align-items: baseline;
		align-content: start;
		gap: 0.15rem 0.6rem;
		padding: 0.9rem 1rem 1rem 0;
		border-bottom: 1px solid var(--rule);
	}

	.vedic {
		grid-area: vedic;
		color: #a5452e;
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.25rem;
		font-style: italic;
	}

	.link {
		grid-area: link;
		align-self: center;
		height: 1px;
		background: var(--rule);
	}

	.west {
		grid-area: west;
		color: var(--ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.05rem;
		font-style: italic;
	}

	.kind {
		grid-area: kind;
		color: var(--ink-3);
		font-size: 0.72rem;
	}

	.maybe .vedic,
	.maybe .west {
		opacity: 0.7;
	}

	.note {
		grid-area: note;
		margin-top: 0.25rem;
		color: var(--ink-3);
		font-size: 0.82rem;
		line-height: 1.45;
	}
</style>
