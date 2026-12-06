<script>
	import Rich from './Rich.svelte';
	import { sectionOf } from './sections.js';

	/**
	 * @type {{
	 *   story: any,
	 *   lexicon: Map<string, any>,
	 *   mode: 'local' | 'modern' | 'original',
	 *   id: string,
	 *   lead?: boolean,
	 *   columns?: number
	 * }}
	 */
	let { story, lexicon, mode, id, lead = false, columns = 1 } = $props();

	const modern = $derived(mode === 'modern');
	let broken = $state(false);
	const section = $derived(sectionOf(story.section));
</script>

<article {id} class="story" class:lead class:original={mode === 'original'} style:--cols={columns}>
	<div class="kicker">
		<span class="section">{section.latin}</span>
		{#if mode === 'original'}<span>{section.english}</span>{:else}<span>{story.kicker}</span>{/if}
	</div>

	{#if mode === 'original'}
		<svelte:element this={lead ? 'h2' : 'h3'}>
			<a href={story.sources[0]?.url} target="_blank" rel="noopener noreferrer">{story.modern}</a>
		</svelte:element>
		{#if story.image && !broken}
			<figure class="picture">
				<a href={story.image.url} target="_blank" rel="noopener noreferrer" tabindex="-1">
					<img
						src={story.image.src}
						alt=""
						loading={lead ? 'eager' : 'lazy'}
						decoding="async"
						referrerpolicy="no-referrer"
						onerror={() => (broken = true)}
					/>
				</a>
				<figcaption>{mode === 'original' ? 'Photograph' : 'Imāgō'}: {story.image.outlet}</figcaption>
			</figure>
		{/if}
		<ul class="originals">
			{#each story.sources as s (s.url)}
				<li>
					<span class="outlet">{s.outlet}</span>
					<a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>
					{#if s.summary}<p>{s.summary}</p>{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<svelte:element this={lead ? 'h2' : 'h3'}><Rich text={story.headline} {lexicon} {modern} /></svelte:element>
		<p class="dek"><Rich text={story.dek} {lexicon} {modern} /></p>
		{#if story.image && !broken}
			<figure class="picture">
				<a href={story.image.url} target="_blank" rel="noopener noreferrer" tabindex="-1">
					<img
						src={story.image.src}
						alt=""
						loading={lead ? 'eager' : 'lazy'}
						decoding="async"
						referrerpolicy="no-referrer"
						onerror={() => (broken = true)}
					/>
				</a>
				<figcaption>{mode === 'original' ? 'Photograph' : 'Imāgō'}: {story.image.outlet}</figcaption>
			</figure>
		{/if}
		<div class="body" class:cols={columns > 1}>
			{#each story.body as para, i (i)}
				<p class:first={lead && i === 0}><Rich text={para} {lexicon} {modern} /></p>
			{/each}
		</div>
		<footer class="sources">
			<span class="label">Fontēs</span>
			{#each story.sources as s, k (s.url)}{#if k}<span class="dot">&nbsp;·&nbsp;</span>{/if}<a href={s.url} target="_blank" rel="noopener noreferrer" title={s.title}>{s.outlet}</a>{/each}
		</footer>
	{/if}
</article>

<style>
	.story {
		min-width: 0;
		scroll-margin-top: 72px;
	}

	.story .kicker {
		display: flex;
		flex-wrap: wrap;
		gap: 0 10px;
		align-items: baseline;
		margin-bottom: 5px;
		font: 600 10.5px/1.3 var(--display);
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.story .kicker .section {
		color: var(--porphyry);
	}

	.story .kicker span + span {
		color: var(--ink-soft);
	}

	.story .kicker span + span::before {
		content: '/';
		margin-right: 10px;
		opacity: 0.5;
	}

	.story :global(:is(h2, h3)) {
		font-family: var(--serif);
		font-weight: 700;
		letter-spacing: -0.005em;
		text-wrap: balance;
		margin: 0;
		font-size: 22px;
		line-height: 1.1;
	}

	.story:not(.lead) :global(h3) {
		font-size: calc(19px + var(--cols) * 3px);
	}

	.story.lead :global(h2) {
		font-size: clamp(28px, 3.9vw, 44px);
		line-height: 1.04;
		max-width: 30ch;
	}

	.story :global(:is(h2, h3) a) {
		text-decoration: none;
	}

	.story :global(:is(h2, h3) a:hover) {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.12em;
	}

	.story .dek {
		margin: 8px 0 12px;
		font-style: italic;
		line-height: 1.35;
		color: var(--ink-soft);
		text-wrap: pretty;
	}

	.story.lead .dek {
		font-size: clamp(17px, 1.7vw, 19.5px);
		max-width: 62ch;
	}

	.story .body {
		font-size: 16px;
	}

	.story.lead .body {
		font-size: 16.5px;
	}

	.story .body p {
		margin: 0 0 0.7em;
		text-wrap: pretty;
		hyphens: auto;
	}

	.story .cols {
		columns: var(--cols) 17em;
		column-gap: 28px;
		column-rule: 1px solid color-mix(in srgb, var(--rule) 22%, transparent);
	}

	.story.lead .cols {
		text-align: justify;
	}

	.story .first::first-letter {
		float: left;
		font: 700 3.6em/0.82 var(--display);
		margin: 0.06em 0.08em 0 0;
		color: var(--porphyry);
	}

	.story .sources {
		margin-top: 8px;
		font: 500 12px/1.45 'Inter', system-ui, sans-serif;
		color: var(--ink-soft);
	}

	.story .label {
		font: 600 10.5px/1 var(--display);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		margin-right: 8px;
		color: var(--porphyry);
	}

	.story .sources a {
		text-underline-offset: 2px;
		text-decoration-color: color-mix(in srgb, var(--ink-soft) 45%, transparent);
	}

	/* The picture, printed like an engraving until the originals are shown */

	.story .picture {
		margin: 0 0 12px;
	}

	.story .picture a {
		display: block;
		overflow: hidden;
		background: var(--paper-deep);
	}

	.story .picture img {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		filter: grayscale(1) sepia(0.45) contrast(1.15) brightness(0.97);
		transition: filter 0.4s ease;
	}

	:global(html[data-theme='dark']) .story .picture img {
		filter: grayscale(1) sepia(0.35) contrast(1.05) brightness(0.85);
	}

	.story.original .picture img,
	:global(html[data-theme='dark']) .story.original .picture img {
		filter: none;
	}

	.story.lead .picture img {
		/* A wide strip, so the lead's text starts within the first screen */
		aspect-ratio: 2 / 1;
		max-height: 380px;
	}

	.story .picture figcaption {
		margin-top: 5px;
		font: 500 11px/1.3 'Inter', system-ui, sans-serif;
		letter-spacing: 0.02em;
		color: var(--ink-soft);
		text-align: right;
	}

	/* The original reporting */

	.story .originals {
		list-style: none;
		margin: 14px 0 0;
		padding: 0;
		display: grid;
		gap: 12px;
		font: 400 14px/1.45 'Inter', system-ui, sans-serif;
	}

	.story.lead .originals {
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 16px 32px;
	}

	.story .originals li {
		border-top: 1px solid color-mix(in srgb, var(--rule) 20%, transparent);
		padding-top: 8px;
	}

	.story .outlet {
		display: block;
		font: 600 10.5px/1.4 var(--display);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--porphyry);
	}

	.story .originals a {
		font-weight: 600;
		text-underline-offset: 2px;
	}

	.story .originals p {
		margin: 4px 0 0;
		color: var(--ink-soft);
	}

	@media (max-width: 680px) {
		.story .cols {
			columns: 1;
		}

		.story.lead .cols {
			text-align: left;
		}

		.story:not(.lead) :global(h3) {
			font-size: 21px;
		}

		.story.lead :global(h2) {
			font-size: 28px;
			line-height: 1.06;
		}

		.story.lead .dek {
			font-size: 17px;
		}

		.story .body,
		.story.lead .body {
			font-size: 16px;
		}

		.story.lead .picture img {
			aspect-ratio: 3 / 2;
		}

		/* A full-bleed picture on phones */
		.story .picture {
			margin-left: -14px;
			margin-right: -14px;
		}

		.story .picture figcaption {
			padding: 0 14px;
		}
	}
</style>
