<script>
	/** Native Korean names written in Chinese characters two ways: for their sound, and for their meaning. */
	import { SPELLINGS } from './names.js';
	import Seal from './Seal.svelte';
</script>

<figure class="spellings">
	<div class="table" role="table" aria-label="Native names spelled in characters for sound and for meaning">
		<div class="row cols" role="row">
			<span role="columnheader">Said</span>
			<span role="columnheader">Written for sound</span>
			<span role="columnheader">Written for meaning</span>
			<span role="columnheader">Whose name</span>
		</div>
		{#each SPELLINGS as s (s.roman)}
			<div class="row" role="row">
				<span class="said" role="cell">
					<span class="ko" lang="ko">{s.native}</span>
					<span class="roman">{s.roman}, “{s.gloss}”</span>
				</span>
				<span class="han" role="cell" lang="zh-Hant">{s.sound ?? '—'}</span>
				<span class="han" role="cell" lang="zh-Hant">{s.meaning ?? '—'}</span>
				<span class="who" role="cell">
					{s.who}
					<span class="source"><Seal truth={/** @type {any} */ (s.truth)} /> {s.source}</span>
				</span>
			</div>
		{/each}
	</div>
	<figcaption>
		Before Hangul, a Korean name could only be written by borrowing Chinese characters, either for the sound they made or for what they meant. Silla’s scribes often did both for the same man, which is how we know what some of the names meant.
	</figcaption>
</figure>

<style>
	.spellings {
		max-width: 900px;
		margin: 2rem auto 2.5rem;
	}

	.spellings .row {
		display: grid;
		grid-template-columns: 11rem 7.5rem 7.5rem 1fr;
		gap: 0.3rem 1rem;
		align-items: baseline;
		padding: 0.7rem 0;
		border-bottom: 1px solid var(--rule);
	}

	.spellings .cols {
		padding-top: 0;
		border-bottom: 2px solid var(--ink-3);
		color: var(--ink-3);
		font-size: 0.72rem;
		letter-spacing: 0.03em;
		text-transform: uppercase;
	}

	.spellings .said {
		display: flex;
		flex-direction: column;
	}

	.spellings .ko {
		color: var(--ink);
		font-family: 'AppleMyungjo', 'Nanum Myeongjo', 'Noto Serif CJK KR', serif;
		font-size: 1.35rem;
	}

	.spellings .roman {
		color: var(--ink-2);
		font-size: 0.8rem;
		font-style: italic;
	}

	.spellings .han {
		color: light-dark(#8f2a24, #e0817a);
		font-family: 'Songti TC', 'Songti SC', 'Noto Serif CJK TC', serif;
		font-size: 1.35rem;
	}

	.spellings .who {
		color: var(--ink-2);
		font-size: 0.86rem;
		line-height: 1.45;
	}

	.spellings .source {
		display: flex;
		gap: 0.35rem;
		align-items: center;
		margin-top: 0.25rem;
		color: var(--ink-3);
		font-size: 0.74rem;
	}

	.spellings figcaption {
		margin-top: 0.8rem;
		color: var(--ink-3);
		font-size: 0.8rem;
		line-height: 1.5;
	}

	@media (max-width: 680px) {
		.spellings .row {
			grid-template-columns: 1fr 1fr 1fr;
		}

		.spellings .cols span:last-child {
			display: none;
		}

		.spellings .who {
			grid-column: 1 / -1;
		}
	}
</style>
