<script>
	import { onMount } from 'svelte';
	import lexiconData from './lexicon.json';
	import { indexLexicon, idsIn, plain } from './markup.js';
	import { dateline, romanDay, roman } from './calendar.js';
	import { SECTIONS, sectionOf } from './sections.js';
	import Story from './Story.svelte';
	import Brevia from './Brevia.svelte';
	import IndexDialog from './IndexDialog.svelte';

	/** @type {{ edition: any, dates: string[], number: number }} */
	let { edition, dates, number } = $props();

	const lexicon = indexLexicon(lexiconData);
	const MODES = /** @type {const} */ ([
		{ key: 'local', label: 'Rōmānē', hint: 'As printed in Constantinople' },
		{ key: 'modern', label: 'Clāvis', hint: 'Swap in the modern names' },
		{ key: 'original', label: 'Originālia', hint: 'The real stories, as their outlets ran them' }
	]);
	let mode = $state(/** @type {'local' | 'modern' | 'original'} */ ('local'));
	let indexOpen = $state(false);

	onMount(() => {
		try {
			const saved = localStorage.getItem('novarum-mode');
			if (saved === 'modern' || saved === 'original') mode = saved;
		} catch {}
	});

	/** @param {'local' | 'modern' | 'original'} next */
	function setMode(next) {
		mode = next;
		try {
			localStorage.setItem('novarum-mode', next);
		} catch {}
	}

	const when = $derived(edition ? dateline(edition.date) : null);
	// A story filed under a section the paper no longer runs goes to the world pages.
	const stories = $derived((edition?.stories ?? []).map((s, i) => ({ ...s, section: sectionOf(s.section).key, id: `story-${i}` })));
	const lead = $derived(stories[0]);
	const briefs = $derived((edition?.briefs ?? []).map((b) => ({ ...b, section: sectionOf(b.section).key })));

	// Each section with something in it: its stories (the lead aside) and its briefs.
	const sections = $derived(
		SECTIONS.map((section) => {
			const own = stories.slice(1).filter((s) => s.section === section.key);
			const short = briefs.filter((b) => b.section === section.key);
			return { ...section, stories: own, briefs: short, cells: layout(own.length, short.length > 0) };
		}).filter((s) => s.stories.length || s.briefs.length)
	);

	/**
	 * How many of the three columns each story spans, and the briefs after them, so every
	 * row is full: a lone story takes the width; the briefs fill whatever the row has left.
	 * @param {number} n @param {boolean} hasBriefs
	 */
	function layout(n, hasBriefs) {
		if (n === 0) return { spans: [], briefs: 3 };
		let spans = Array(n).fill(1);
		if (n === 1) spans = [hasBriefs ? 2 : 3];
		else if (n === 2) spans = hasBriefs ? [1, 1] : [2, 1];
		else if (n % 3 === 1) spans[0] = 2;
		const used = spans.reduce((a, b) => a + b, 0) % 3;
		const left = (3 - used) % 3;
		if (!hasBriefs && left) spans[spans.length - 1] += left;
		return { spans, briefs: hasBriefs ? left || 3 : 0 };
	}

	// The names used today, and where, for the index.
	const today = $derived.by(() => {
		/** @type {Map<string, { entry: any, stories: { id: string, label: string }[] }>} */
		const found = new Map();
		for (const s of stories) {
			for (const id of new Set([s.headline, s.dek, ...s.body].flatMap(idsIn))) {
				const entry = lexicon.get(id);
				if (!entry) continue;
				if (!found.has(id)) found.set(id, { entry, stories: [] });
				found.get(id)?.stories.push({ id: s.id, label: s.kicker });
			}
		}
		for (const b of briefs) {
			for (const id of idsIn(b.headline)) {
				const entry = lexicon.get(id);
				if (entry && !found.has(id)) found.set(id, { entry, stories: [] });
			}
		}
		return [...found.values()].sort((a, b) => a.entry.name.replace(/^the /i, '').localeCompare(b.entry.name.replace(/^the /i, '')));
	});

	const archive = $derived([...dates].reverse().slice(0, 30));
	const title = $derived(lead ? plain(lead.headline, lexicon) : 'Novarum Romanorum');
	/** @param {string} iso */
	const shortDay = (iso) => `${romanDay(iso)} ${roman(Number(iso.slice(0, 4)) - 1400)}`;
</script>

<svelte:head>
	<title>Novarum Romanorum{edition ? ` · ${when?.day}` : ''}</title>
	<meta name="description" content="Today's news, reported from Constantinople in the year {when?.year ?? 626}." />
	<meta property="og:title" content="Novarum Romanorum" />
	<meta property="og:description" content={title} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400..800&family=EB+Garamond:ital,wght@0,400..800;1,400..800&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="paper">
	<header class="mast">
		<div class="ears">
			<span>Vol. I · No. {roman(Math.max(number, 1))}</span>
			<span class="city">Cōnstantīnopolī</span>
			<span>Pretium: ūnus follis</span>
		</div>
		<h1><a href="/news" aria-label="Novarum Romanorum">Novarvm Romanorvm</a></h1>
		<p class="greek">Τὰ νέα τῶν Ῥωμαίων</p>
		{#if when}
			<div class="dateline">
				<span>{when.weekday}</span>
				<span>{when.day}</span>
				<span>{when.ad}</span>
				<span>{when.indiction}</span>
				<span class="g extra">{when.mundi}</span>
				<span class="extra">{when.reign}</span>
				<span class="han extra" lang="zh-Hant">{when.tang}</span>
			</div>
		{/if}
	</header>

	{#if !edition}
		<p class="empty">The scribes are still at work. No edition has been printed yet.</p>
	{:else}
		<div class="toolbar">
			<nav class="sections" aria-label="Sections">
				<a href="#prima">Prīma</a>
				{#each sections as s (s.key)}<a href="#sec-{s.key}">{s.latin}</a>{/each}
			</nav>
			<div class="controls">
				<div class="modes" role="radiogroup" aria-label="How to read the paper">
					{#each MODES as m (m.key)}
						<button role="radio" aria-checked={mode === m.key} title={m.hint} onclick={() => setMode(m.key)}>{m.label}</button>
					{/each}
				</div>
				<button class="index-button" onclick={() => (indexOpen = true)}>Index</button>
			</div>
		</div>

		{#if mode !== 'local'}
			<p class="mode-note">
				{#if mode === 'modern'}
					The <em>clāvis</em> is open: every name is shown as it is known today.
				{:else}
					<em>Originālia</em>: the real stories behind each article, as their outlets ran them, with links to the original reporting.
				{/if}
			</p>
		{/if}

		{#if edition.motto && mode !== 'original'}
			<p class="motto"><em>{edition.motto.latin}</em> <span>{edition.motto.english}</span></p>
		{/if}

		{#if lead}
			<section id="prima" class="front">
				<Story story={lead} {lexicon} {mode} id={lead.id} lead columns={3} />
			</section>
		{/if}

		{#each sections as section (section.key)}
			<section id="sec-{section.key}" class="section" aria-labelledby="h-{section.key}">
				<h2 class="section-head" id="h-{section.key}">
					{section.latin}<span>{section.english}</span>
				</h2>
				<div class="grid">
					{#each section.stories as story, i (story.id)}
						<div class="cell" style:--span={section.cells.spans[i]}>
							<Story {story} {lexicon} {mode} id={story.id} columns={section.cells.spans[i]} />
						</div>
					{/each}
					{#if section.briefs.length}
						<div class="cell" style:--span={section.cells.briefs}>
							<Brevia briefs={section.briefs} {lexicon} {mode} wide={section.cells.briefs === 3} />
						</div>
					{/if}
				</div>
			</section>
		{/each}
	{/if}

	<footer class="colophon">
		{#if archive.length > 1}
			<nav aria-label="Earlier editions">
				<h2>Editiōnēs Priōrēs</h2>
				<ul>
					{#each archive as d (d)}
						<li><a href="/news/{d}" aria-current={edition?.date === d ? 'page' : undefined}>{shortDay(d)}</a></li>
					{/each}
				</ul>
			</nav>
		{/if}
		<p>
			A parody of names, not of facts. Every story is today's real news, rewritten from the reports linked beneath it and dated
			1400 years back, to a world where America is Rome, China Sērica, and Iran Persia. Hover over any name, open the
			<em>clāvis</em> to see who is meant, or read the <em>originālia</em> to see the stories as they were first reported. Written
			daily with Claude.
		</p>
	</footer>

	{#if edition}
		<IndexDialog {lexicon} {today} bind:open={indexOpen} />
	{/if}
</div>

<style>
	.paper {
		--paper: #f3eee3;
		--paper-deep: #e9e2d2;
		--ink: #1f1b16;
		--ink-soft: #5b5348;
		--rule: #2a241d;
		--porphyry: #6b2457;
		--display: 'Cinzel', 'Trajan Pro', serif;
		--serif: 'EB Garamond', 'Garamond', 'Times New Roman', serif;

		min-height: 100vh;
		background: var(--paper);
		color: var(--ink);
		font-family: var(--serif);
		font-size: 16.5px;
		line-height: 1.45;
		padding: 18px clamp(14px, 4vw, 48px) 56px;
		box-sizing: border-box;
		font-feature-settings: 'onum' 1, 'liga' 1;
	}

	:global(html[data-theme='dark']) .paper {
		--paper: #17140f;
		--paper-deep: #211c15;
		--ink: #ebe3d2;
		--ink-soft: #a89e8b;
		--rule: #d9cfbb;
		--porphyry: #d08ac0;
	}

	/* The site's global type styles set fonts, sizes and colours on bare elements; the paper sets its own. */
	.paper :global(:where(p, span, li, dt, dd, h1, h2, h3, h4, em, strong, a, button)) {
		font-family: inherit;
		font-weight: inherit;
		font-size: inherit;
		line-height: inherit;
		letter-spacing: inherit;
		color: inherit;
		text-align: inherit;
	}

	.paper > :not(:global(dialog)) {
		max-width: 960px;
		margin-left: auto;
		margin-right: auto;
	}

	.paper :global(a) {
		color: inherit;
	}

	/* Masthead */

	.mast {
		container-type: inline-size;
		text-align: center;
		border-bottom: 3px double var(--rule);
		padding-bottom: 10px;
	}

	.ears {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font: 500 10.5px/1.2 var(--display);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-soft);
		border-bottom: 1px solid var(--rule);
		padding-bottom: 6px;
	}

	.paper h1 {
		/* One line at every width: sized to the masthead, not the window. */
		margin: 12px 0 0;
		font: 700 clamp(22px, 6.2cqi, 64px) / 1 var(--display);
		letter-spacing: 0.03em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.paper h1 a {
		text-decoration: none;
	}

	.greek {
		margin: 4px 0 10px;
		font: italic 400 clamp(14px, 1.7vw, 18px) / 1 var(--serif);
		letter-spacing: 0.08em;
		color: var(--porphyry);
	}

	.dateline {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 2px 0;
		border-top: 1px solid var(--rule);
		padding-top: 6px;
		font: 500 11.5px/1.5 var(--display);
		letter-spacing: 0.05em;
	}

	.dateline span + span::before {
		content: '·';
		margin: 0 8px;
		color: var(--porphyry);
	}

	.dateline .g,
	.dateline .han {
		font-family: var(--serif);
		font-size: 13.5px;
		letter-spacing: 0.02em;
	}

	/* The bar of sections and reading modes, which stays in reach while scrolling */

	.toolbar {
		position: sticky;
		top: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 6px 20px;
		padding: 8px 0 6px;
		background: var(--paper);
		border-bottom: 1px solid var(--rule);
	}

	/* The sections get their own row under the masthead's controls, spread across the page. */
	.sections {
		order: 2;
		width: 100%;
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0 12px;
		min-width: 0;
		font: 600 11px/1.6 var(--display);
		letter-spacing: 0.05em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.sections a {
		text-decoration: none;
		color: var(--ink-soft);
	}

	.sections a:hover {
		color: var(--porphyry);
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		gap: 8px;
	}

	.modes {
		display: inline-flex;
		align-items: center;
		border: 1px solid var(--rule);
		border-radius: 999px;
		padding: 2px;
	}

	.paper .modes button,
	.paper .index-button {
		margin: 0;
		padding: 5px 11px 6px;
		border: none;
		border-radius: 999px;
		box-shadow: none;
		background: transparent;
		color: var(--ink);
		font: 600 10.5px/1 var(--display);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background 0.15s ease,
			color 0.15s ease;
	}

	.paper .modes button:hover,
	.paper .index-button:hover {
		background: var(--paper-deep);
	}

	.paper .modes button[aria-checked='true'] {
		background: var(--porphyry);
		color: var(--paper);
	}

	.paper .index-button {
		border: 1px solid var(--rule);
		padding: 6px 12px 7px;
	}

	.paper .mode-note {
		margin: 10px auto 0;
		font-size: 15px;
		font-style: italic;
		color: var(--porphyry);
	}

	.paper .motto {
		margin: 10px auto 0;
		font-size: 15.5px;
	}

	.motto em {
		font-weight: 600;
	}

	.paper .motto span {
		color: var(--ink-soft);
		margin-left: 6px;
	}

	.motto span::before {
		content: '— ';
	}

	/* The front page and the sections */

	.front {
		padding: 14px 0 18px;
		border-bottom: 3px double var(--rule);
		scroll-margin-top: 60px;
	}

	.section {
		padding: 20px 0 4px;
		border-bottom: 3px double var(--rule);
		scroll-margin-top: 60px;
	}

	.paper .section-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 14px;
		margin: 0 0 14px;
		padding-bottom: 6px;
		border-bottom: 1px solid var(--rule);
		font: 700 clamp(19px, 2vw, 24px) / 1 var(--display);
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.paper .section-head span {
		font: italic 400 15.5px/1 var(--serif);
		letter-spacing: 0;
		text-transform: none;
		color: var(--ink-soft);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0 30px;
	}

	.cell {
		grid-column: span var(--span);
		min-width: 0;
		padding-bottom: 18px;
	}

	/* Foot of the page */

	.colophon {
		padding-top: 20px;
		color: var(--ink-soft);
		font-size: 14.5px;
	}

	.paper .colophon h2 {
		font: 700 14px/1 var(--display);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink);
		margin: 0 0 10px;
	}

	.colophon ul {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 18px;
		list-style: none;
		padding: 0;
		margin: 0 0 20px;
	}

	.paper .colophon a[aria-current='page'] {
		color: var(--porphyry);
		font-weight: 600;
	}

	.paper .colophon > p {
		max-width: 70ch;
		margin: 0;
		font-style: italic;
	}

	.paper .empty {
		padding: 80px 0;
		text-align: center;
		font-style: italic;
		font-size: 22px;
	}

	/* Narrower screens */

	@media (max-width: 1000px) {
		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.cell {
			grid-column: span min(var(--span), 2);
		}

		.sections {
			justify-content: flex-start;
		}
	}

	/* Phones: a compact masthead, one sticky row of controls, and sections that scroll sideways */

	@media (max-width: 680px) {
		.paper {
			font-size: 16px;
			padding: 10px 14px 40px;
		}

		.ears {
			font-size: 9.5px;
			letter-spacing: 0.1em;
			padding-bottom: 5px;
		}

		.ears .city {
			display: none;
		}

		.paper h1 {
			margin-top: 9px;
			font-size: 6.4cqi;
		}

		.greek {
			margin: 3px 0 7px;
		}

		.dateline {
			font-size: 10px;
			letter-spacing: 0.03em;
			padding-top: 5px;
		}

		.dateline span + span::before {
			margin: 0 5px;
		}

		.dateline .extra {
			display: none;
		}

		.toolbar {
			gap: 6px 10px;
			padding: 6px 0 4px;
		}

		.paper .modes button {
			padding: 5px 8px 6px;
			font-size: 10px;
			letter-spacing: 0.06em;
		}

		.paper .index-button {
			padding: 5px 10px 6px;
			font-size: 10px;
			letter-spacing: 0.06em;
		}

		/* The sections run past the edge, fading out, and scroll with a swipe. */
		.sections {
			flex-wrap: nowrap;
			overflow-x: auto;
			scrollbar-width: none;
			justify-content: flex-start;
			gap: 0 16px;
			margin: 0 -14px;
			padding: 0 14px 2px;
			width: calc(100% + 28px);
			font-size: 10.5px;
			mask-image: linear-gradient(to right, transparent, #000 14px, #000 calc(100% - 28px), transparent);
		}

		.sections a {
			padding: 4px 0;
		}

		.paper .mode-note,
		.paper .motto {
			font-size: 14.5px;
		}

		.front {
			padding-top: 12px;
		}

		.section {
			padding-top: 16px;
		}

		.grid {
			grid-template-columns: minmax(0, 1fr);
		}

		.cell {
			grid-column: auto;
			padding-bottom: 14px;
		}

		.cell + .cell {
			padding-top: 14px;
			border-top: 1px solid color-mix(in srgb, var(--rule) 25%, transparent);
		}

		.colophon {
			font-size: 14px;
		}
	}

	@media (max-width: 380px) {
		.paper .modes button {
			padding: 5px 6px 6px;
			letter-spacing: 0.03em;
		}
	}
</style>
