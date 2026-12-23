<script>
	/** Korea as a core sample: every wave's layer, oldest at the bottom, with the native myth buried underneath. */
	import { WAVES } from './waves.js';

	const byId = Object.fromEntries(WAVES.map((w) => [w.id, w]));

	/** Top to bottom: newest layer first. */
	const LAYERS = [
		{ wave: 'korean', when: 'Now', what: 'K-pop, K-drama, Squid Game. The wave Korea itself is sending out.' },
		{ wave: 'hellenic', when: '2000 to now', what: 'Greek myth as a childhood obsession: the comic Greek and Roman Mythology (그리스 로마 신화) was on every child’s shelf.' },
		{ wave: 'anglo', when: '1945 to now', what: 'The American alliance. English academies on every street, Hollywood and Marvel; Avengers: Endgame sold nearly fourteen million tickets in Korea.' },
		{ wave: 'japanese', when: '1910 to now', what: 'Colonial rule, then manga and anime: Dragon Ball, Slam Dunk, One Piece. A generation grew up reading Japanese comics in Korean.' },
		{ wave: 'european', when: '1900 to now', what: 'Andersen and Grimm in every children’s book set, Paris Baguette on every corner, piano lessons and white weddings.' },
		{ wave: 'judaic', when: '1784 to now', what: 'Christianity, from the first Catholic converts to the megachurches. Nearly a quarter of South Koreans were Christian at the last census, and Christmas is a public holiday.' },
		{ wave: 'dharmic', when: '372 to now', what: 'Buddhism, arriving in Goguryeo in 372. Bulguksa, Seokguram, the Pensive Bodhisattva. The Buddha’s Birthday is a public holiday too.' },
		{ wave: 'sinic', when: 'Ancient to 1894', what: 'Chinese characters, Confucian Joseon, the state exams, and the Three Kingdoms novel. The saying goes: never argue with a man who has read it three times.' }
	];
</script>

<figure class="layers">
	{#each LAYERS as l (l.wave)}
		{@const w = byId[l.wave]}
		<div class="layer" style="--wave: {w.color}; --wave-ink: {w.ink}">
			<span class="name">{w.n}. {w.name}</span>
			<span class="when">{l.when}</span>
			<span class="what">{l.what}</span>
		</div>
	{/each}
	<div class="layer bedrock">
		<span class="name">Korea’s own</span>
		<span class="when">Before all of them</span>
		<span class="what">Dangun, Princess Bari, the sky and mountain gods of the mudang’s songs. The oldest layer, and the one most Koreans know least.</span>
	</div>
	<figcaption>Korea as a core sample, layered by when each wave arrived, newest on top. Eight of the nine waves have left a stratum here; only Islam passed through without leaving a stratum.</figcaption>
</figure>

<style>
	.layers {
		max-width: 860px;
		margin: 2rem auto 2.5rem;
	}

	.layers .layer {
		display: grid;
		grid-template-columns: 9rem 8.5rem 1fr;
		gap: 0.2rem 1rem;
		align-items: baseline;
		margin-bottom: 3px;
		padding: 0.7rem 0.9rem;
		border-left: 6px solid var(--wave);
		border-radius: 4px;
		background: color-mix(in srgb, var(--wave) 13%, transparent);
	}

	.layers .name {
		color: var(--wave-ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.02rem;
	}

	.layers .when {
		color: var(--ink-2);
		font-size: 0.76rem;
	}

	.layers .what {
		color: var(--ink-2);
		font-size: 0.86rem;
		line-height: 1.45;
	}

	.layers .bedrock {
		--wave: var(--ink-3);
		--wave-ink: var(--ink-2);
		margin-top: 8px;
		border: 2px dashed var(--ink-3);
		background: none;
	}

	.layers .bedrock .name {
		color: var(--ink);
	}

	@media (max-width: 620px) {
		.layers .layer {
			grid-template-columns: 1fr;
		}
	}
</style>
