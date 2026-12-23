<script>
	/** Things an ordinary person uses every day without noticing whose they are, tagged by wave. */
	import { WAVES } from './waves.js';

	const ITEMS = [
		{ wave: 'judaic', what: 'Your name', how: 'John, María, Yusuf, Ibrahim, David: names out of a Hebrew book, carried by Christianity and Islam.' },
		{ wave: 'judaic', what: 'The week', how: 'Seven days, one of them for rest. The Sabbath, kept now as Sunday or Friday by people who never think of it.' },
		{ wave: 'judaic', what: 'The year', how: 'It is 2026 counting from the birth of a Jewish teacher in Galilee, in Lagos and Lima and Seoul alike.' },
		{ wave: 'hellenic', what: 'The sky', how: 'Mercury, Venus, Mars, Jupiter, Saturn: the planets carry the Roman names of Greek gods.' },
		{ wave: 'hellenic', what: 'Your shoes', how: 'Nike is the Greek goddess of victory. Pandora, Amazon, Olympics: Greek too.' },
		{ wave: 'hellenic', what: 'Politics', how: 'Democracy, politics, tyranny, economy, technology. The vocabulary of government is Greek.' },
		{ wave: 'dharmic', what: 'Your wellness', how: 'Yoga, meditation, karma, mantra, nirvana: the vocabulary of calm is Sanskrit and Pali.' },
		{ wave: 'sinic', what: 'Writing', how: 'Chinese characters, as hanzi, kanji and hanja, underlie the vocabulary of four countries.' },
		{ wave: 'sinic', what: 'Your birth year', how: 'Rat, ox, tiger, rabbit: the same twelve animals from Beijing to Seoul (Hanoi swaps in a buffalo and a cat).' },
		{ wave: 'islamic', what: 'Your numbers', how: 'The digits 0 to 9 came from India and reached Europe through Arabic books, which is why they are called Arabic numerals.' },
		{ wave: 'islamic', what: 'Your coffee', how: 'Coffee spread from Yemen through the Ottoman world. The word comes from the Arabic qahwa.' },
		{ wave: 'european', what: 'Your clothes', how: 'The suit and tie are standard business dress from Nairobi to Tokyo.' },
		{ wave: 'european', what: 'Your bakery', how: 'Korea’s biggest bakery chain is Paris Baguette, and the second is Tous les Jours.' },
		{ wave: 'anglo', what: 'Your wedding', how: 'The white dress spread from Queen Victoria’s wedding in 1840.' },
		{ wave: 'anglo', what: 'Your game', how: 'Football’s rules were written in a London pub in 1863. Now it is the world’s game.' },
		{ wave: 'anglo', what: 'Your job', how: 'English is the language of business, science, aviation and the internet.' },
		{ wave: 'japanese', what: 'Your phone', how: 'Emoji is a Japanese word for a Japanese invention, now in every language’s texts.' },
		{ wave: 'korean', what: 'Your face', how: 'Ten-step skin care, glass skin, sheet masks: beauty standards set in Seoul.' }
	];

	const byId = Object.fromEntries(WAVES.map((w) => [w.id, w]));
</script>

<div class="everyday">
	{#each ITEMS as item (item.what)}
		{@const w = byId[item.wave]}
		<div class="item" style="--wave: {w.color}; --wave-ink: {w.ink}">
			<p class="what">{item.what}</p>
			<p class="how">{item.how}</p>
			<p class="tag">{w.n}. {w.name}</p>
		</div>
	{/each}
</div>

<style>
	.everyday {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 0.75rem;
		max-width: 1000px;
		margin: 2rem auto 2.5rem;
	}

	.everyday .item {
		display: flex;
		flex-direction: column;
		padding: 0.85rem 0.95rem 0.8rem;
		border-left: 3px solid var(--wave);
		border-radius: 4px 10px 10px 4px;
		background: color-mix(in srgb, var(--wave) 7%, transparent);
	}

	.everyday .item :where(p) {
		margin: 0;
	}

	.everyday .what {
		color: var(--ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.1rem;
	}

	.everyday .how {
		flex: 1;
		margin-top: 0.3rem;
		color: var(--ink-2);
		font-size: 0.84rem;
		line-height: 1.45;
	}

	.everyday .tag {
		margin-top: 0.55rem;
		color: var(--wave-ink);
		font-size: 0.72rem;
		letter-spacing: 0.02em;
	}
</style>
