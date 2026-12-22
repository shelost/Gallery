<script>
	/** Each wave split into the myth at its centre and the machine that carried it. The Korean wave has a machine and no myth. */
	import { WAVES } from './waves.js';

	const ROWS = {
		judaic: { myth: 'The Torah, then the Bible and the Quran: a creation, a covenant, a chosen people', carrier: 'Church, mosque and empire' },
		hellenic: { myth: 'Homer’s gods and heroes, and the philosophers', carrier: 'Rome, then the Church’s schools and the Renaissance' },
		dharmic: { myth: 'The Buddha’s life, the Ramayana and the Mahabharata', carrier: 'Monks, monasteries and the sea trade' },
		sinic: { myth: 'The sage kings, the Classics and the Four Great Novels', carrier: 'One script, the state exams, opera and print' },
		islamic: { myth: 'The Quran and the Prophet, and the Thousand and One Nights', carrier: 'The caliphates, Arabic and the trade routes' },
		european: { myth: 'Fairy tales, saints, Napoleon and the great composers', carrier: 'Empire, missionary schools, the novel' },
		anglo: { myth: 'Arthur, then Middle-earth, the Force and the Avengers', carrier: 'Hollywood, English and television' },
		japanese: { myth: 'Thin. Shinto spirits in Miyazaki; most heroes borrowed (Goku is Sun Wukong)', thin: true, carrier: 'Television, manga, game consoles' },
		korean: { myth: null, carrier: 'The phone: YouTube, Netflix, fandom apps' }
	};
</script>

<div class="gap">
	<span class="head"></span>
	<span class="head">The myth at the centre</span>
	<span class="head">What carried it</span>
	{#each WAVES as w (w.id)}
		{@const r = ROWS[/** @type {keyof typeof ROWS} */ (w.id)]}
		<span class="wave" style="color: {w.color}">{w.n}. {w.name}</span>
		{#if r.myth}
			<span class="myth" class:thin={r.thin} style="border-color: {w.color}">{r.myth}</span>
		{:else}
			<span class="myth empty" style="border-color: {w.color}; color: {w.color}">Missing. Idols, but no gods</span>
		{/if}
		<span class="carrier">{r.carrier}</span>
	{/each}
</div>

<style>
	.gap {
		display: grid;
		grid-template-columns: 8.5rem 1.4fr 1fr;
		gap: 0.45rem 0.9rem;
		align-items: center;
		max-width: 880px;
		margin: 2rem auto 2.5rem;
	}

	.gap .head {
		color: var(--ink-3);
		font-size: 0.74rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.gap .wave {
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1rem;
	}

	.gap .myth {
		padding: 0.55rem 0.75rem;
		border-left: 3px solid;
		border-radius: 3px 8px 8px 3px;
		background: color-mix(in srgb, var(--ink) 4%, transparent);
		color: var(--ink);
		font-size: 0.88rem;
		line-height: 1.4;
	}

	.gap .myth.thin {
		border-left-style: dashed;
		background: none;
		color: var(--ink-2);
	}

	.gap .myth.empty {
		border: 2px dashed;
		background: none;
		font-style: italic;
	}

	.gap .carrier {
		color: var(--ink-2);
		font-size: 0.86rem;
		line-height: 1.4;
	}

	@media (max-width: 620px) {
		.gap {
			grid-template-columns: 1fr;
		}

		.gap .head {
			display: none;
		}

		.gap .wave {
			margin-top: 0.8rem;
		}
	}
</style>
