<script>
	import { onMount, tick } from 'svelte';
	import Entry from '$lib/sistine/Entry.svelte';
	import { FRESCOES, CYCLES, SOURCES } from '$lib/sistine/frescoes.js';

	const hallModules = import.meta.glob('/src/lib/sistine/Hall.svelte');

	const PARTS = [
		{
			id: 'walls',
			title: 'The walls',
			years: '1481-82',
			cycles: ['moses', 'christ', 'popes'],
			intro:
				'Sixtus IV had the chapel built in the 1470s, and in 1481 he summoned painters from Florence and Umbria to cover its walls. They worked fast, in teams, and the room was ready for its first Mass in August 1483. Two stories face each other across the floor: the life of Moses on the south side, the life of Christ on the north, each panel answering the one opposite. Above them, in niches between the windows, stand the early popes. The altar wall carried a third pair of scenes, now lost. Everything the painters made here was meant to say one thing, that the pope inherits the authority of both Moses and Christ.'
		},
		{
			id: 'ceiling',
			title: 'The ceiling',
			years: '1508-12',
			cycles: ['seers', 'genesis', 'ignudi', 'pendentives', 'ancestors'],
			intro:
				'Julius II asked Michelangelo to repaint the vault in 1508. Michelangelo, who thought of himself as a sculptor, began at the entrance end and worked toward the altar, so the entries below follow the order of his scaffold and not the order of the Bible. He grew bolder as he went, and the figures get larger and the scenes simpler. Nine stories from Genesis run down the centre, framed by nude youths. Around them sit prophets and sibyls, with the ancestors of Christ in the lunettes and spandrels beneath. The vault was uncovered in the autumn of 1512, and the work cannot be read quickly in the room itself, so these notes take it piece by piece.'
		},
		{
			id: 'judgment',
			title: 'The Last Judgment',
			years: '1536-41',
			cycles: ['judgment'],
			intro:
				'Twenty years after the ceiling, Michelangelo came back to paint the wall behind the altar. The commission began under Clement VII and was carried through by Paul III, and it took him from 1536 to 1541. To make room he lost the older frescoes on that wall, including Perugino\'s. The result is one enormous scene with no frame and no architecture, in which Christ raises his hand and the dead rise on one side while the damned sink on the other. It was admired at once and criticised just as quickly, and after the Council of Trent painters were hired to cover some of the nudity.'
		},
		{
			id: 'lost',
			title: 'What was lost',
			years: 'before 1541',
			cycles: ['lost'],
			intro:
				'Some of the chapel\'s earliest painting is gone, and the model above shows it only as a reading. Piermatteo d\'Amelia\'s blue vault with gold stars was covered by Michelangelo\'s ceiling. Perugino\'s altar wall, with its Assumption of the Virgin and two Moses scenes, disappeared under the Last Judgment. Two panels on the entrance wall were damaged when the door frame failed in 1522 and were painted again by later artists. We know these works from drawings, early descriptions and a few copies, and the entries below say where that evidence runs thin.'
		}
	];

	const byPart = PARTS.map((p) => ({
		...p,
		entries: FRESCOES.filter((f) => p.cycles.includes(f.cycle)).sort((a, b) => a.order - b.order)
	}));

	// Each Moses panel faces the Christ panel at the same distance from the altar.
	const facing = (() => {
		const walls = FRESCOES.filter(
			(f) => f.surface.kind === 'wall' && (f.cycle === 'moses' || f.cycle === 'christ')
		);
		/** @type {Record<string, any>} */
		const out = {};
		for (const f of walls) {
			const other = walls.filter((g) => g.surface.wall !== f.surface.wall);
			let best = null;
			for (const g of other) {
				if (!best || Math.abs(g.surface.u0 - f.surface.u0) < Math.abs(best.surface.u0 - f.surface.u0)) best = g;
			}
			if (best && Math.abs(best.surface.u0 - f.surface.u0) < 1.5) out[f.id] = best;
		}
		return out;
	})();

	const byId = Object.fromEntries(FRESCOES.map((f) => [f.id, f]));

	let Hall = $state(null);
	/** @type {any} */
	let hall = $state();
	let focused = $state(null);
	let era = $state(1541);
	let entered = $state(false);
	let wide = $state(false);
	let hallLoading = false;
	let currentPart = $state('');
	let currentEntry = $state(null);
	/** @type {HTMLElement | undefined} */
	let hero = $state();
	let still = $state(true);

	async function loadHall() {
		if (Hall || hallLoading) return;
		hallLoading = true;
		try {
			const loader = Object.values(hallModules)[0];
			if (!loader) return;
			const mod = /** @type {any} */ (await loader());
			Hall = mod.default;
		} catch (e) {
			console.warn('The 3D chapel did not load; the article still reads in full.', e);
		} finally {
			hallLoading = false;
		}
	}

	function reduced() {
		return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	/** @param {string} id */
	async function showInChapel(id) {
		entered = true;
		await loadHall();
		hero?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
		await tick();
		// Give a freshly mounted hall a moment to build before flying to the panel.
		const wait = hall ? 0 : 400;
		setTimeout(() => hall?.focus?.(id), wait);
	}

	onMount(() => {
		const mq = window.matchMedia('(min-width: 700px)');
		const setWide = () => (wide = mq.matches);
		setWide();
		mq.addEventListener('change', setWide);

		// Mount the hall once the opening screen is visible and the screen is wide enough.
		let heroSeen = false;
		const heroIO = new IntersectionObserver(
			(entries) => {
				heroSeen = entries.some((e) => e.isIntersecting);
				if (heroSeen && (wide || entered)) loadHall();
			},
			{ threshold: 0.2 }
		);
		if (hero) heroIO.observe(hero);
		if (wide) loadHall();

		// Current part and entry for the table of contents.
		const seen = new Map();
		const io = new IntersectionObserver(
			(list) => {
				for (const e of list) seen.set(e.target, e.isIntersecting);
				const open = [...seen.entries()].filter(([, v]) => v).map(([k]) => /** @type {HTMLElement} */ (k));
				const entry = open.filter((n) => n.classList.contains('entry')).sort((a, b) => a.offsetTop - b.offsetTop)[0];
				if (entry) {
					currentEntry = byId[entry.id] ?? null;
					const part = entry.closest('section.part');
					if (part) currentPart = part.id;
				} else {
					const part = open.find((n) => n.classList.contains('part'));
					if (part) {
						currentPart = part.id;
						currentEntry = null;
					}
				}
			},
			{ rootMargin: '-15% 0px -75% 0px' }
		);
		document.querySelectorAll('.article .entry, .article section.part').forEach((n) => io.observe(n));
		const introIO = new IntersectionObserver(
			([e]) => {
				if (e.isIntersecting) {
					currentPart = '';
					currentEntry = null;
				}
			},
			{ rootMargin: '0px 0px -80% 0px' }
		);
		const lead = document.querySelector('.article .lede');
		if (lead) introIO.observe(lead);

		return () => {
			mq.removeEventListener('change', setWide);
			heroIO.disconnect();
			io.disconnect();
			introIO.disconnect();
		};
	});

	$effect(() => {
		if (entered && !Hall) loadHall();
	});

	const showHall = $derived(Hall && (wide || entered));
</script>

<svelte:head>
	<title>The Sistine Chapel, painting by painting</title>
	<meta
		name="description"
		content="Every fresco in the Sistine Chapel in the order it was painted, with a 3D model of the chapel you can walk through."
	/>
	<meta property="og:title" content="The Sistine Chapel, painting by painting" />
	<meta
		property="og:description"
		content="Every fresco in the Sistine Chapel in the order it was painted, with a 3D model of the chapel you can walk through."
	/>
	<meta property="og:type" content="article" />
	<meta property="og:image" content="/sistine/still.webp" />
	<meta name="theme-color" content="#120d0a" />
</svelte:head>

<div class="sistine">
	<section class="hero" bind:this={hero} aria-label="The chapel in 3D">
		<div class="still" class:covered={showHall}>
			{#if still}
				<img src="/sistine/still.webp" alt="" onerror={() => (still = false)} />
			{/if}
		</div>

		{#if showHall}
			<div class="hall">
				{#if Hall}
					{@const H = Hall}
					<H bind:this={hall} bind:focused bind:era />
				{/if}
			</div>
		{/if}

		<div class="title">
			<h1>The Sistine Chapel</h1>
			<p>Every fresco, in the order it was painted.</p>
		</div>

		{#if !showHall && Object.keys(hallModules).length}
			<button type="button" class="enter" onclick={() => (entered = true)}>Enter the chapel</button>
		{/if}

		<a class="down" href="#essay"><span class="sr">Skip to the essay</span><span aria-hidden="true">Read ↓</span></a>
	</section>

	<nav class="toc" aria-label="Parts of the essay">
		<ol>
			{#each PARTS as p}
				<li>
					<a href={'#' + p.id} aria-current={currentPart === p.id ? 'true' : undefined}>
						{p.title}<span class="yrs">{p.years}</span>
					</a>
				</li>
			{/each}
		</ol>
		<p class="now" aria-live="off">{currentEntry ? currentEntry.title : ''}</p>
	</nav>

	<main class="article" id="essay">
		<div class="lede">
			<p class="kicker">An essay in seventy-two pieces</p>
			<p>
				The Sistine Chapel is one room painted in four campaigns across sixty years. This page walks through
				every fresco in the order it was painted, and each entry says what it shows, how to read it and how it
				was made. The model above is built to the chapel's published dimensions, and the button under each
				entry flies you to the painting in it.
			</p>
		</div>

		{#each byPart as part}
			<section class="part" id={part.id} aria-labelledby={part.id + '-h'}>
				<header>
					<p class="years">{part.years}</p>
					<h2 id={part.id + '-h'}>{part.title}</h2>
					<p class="intro">{part.intro}</p>
					<dl class="cycles">
						{#each part.cycles as c}
							<div>
								<dt>{CYCLES[c].label}</dt>
								<dd>{CYCLES[c].blurb}</dd>
							</div>
						{/each}
					</dl>
				</header>
				{#each part.entries as record (record.id)}
					<Entry {record} facing={facing[record.id] ?? null} onshow={showInChapel} />
				{/each}
			</section>
		{/each}

		<section class="foot" id="accuracy" aria-labelledby="accuracy-h">
			<h2 id="accuracy-h">How accurate is this</h2>
			<p>
				The room follows the published dimensions, 40.9 metres long, 13.4 metres wide and 20.7 metres high, and
				the published plans. It is not a laser survey, because no public one exists.
			</p>
			<p>
				The heights of the wall tiers and the exact division of the vault into scenes are readings from plans
				and photographs, so expect them to be off by a little. The marble screen stands where it does today,
				although until the 1550s it stood nearer the middle of the room.
			</p>
			<p>
				Two things are reconstructions and are marked that way: the starry ceiling of 1483 and Perugino's altar
				wall. The paintings themselves are photographs from Wikimedia Commons, and they vary in sharpness.
			</p>

			<h2 id="sources-h">Sources</h2>
			<ul class="sources">
				{#each SOURCES as s}
					<li>
						{s.author}, <em>{s.title}</em> ({s.year}).
						{#if s.url}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.url}</a>{/if}
					</li>
				{/each}
			</ul>
			<p class="small">Every image credit is given beside its image.</p>
		</section>
	</main>
</div>

<style>
	:global(body:has(.sistine)) {
		background: #f5eddd;
	}
	.sistine {
		--rule: #d9cfbd;
		--muted: #75664f;
		--accent: #8a3b22;
		--ink: #251a0f;
		position: relative;
		z-index: 1;
		background: #f5eddd;
		color: var(--ink);
		font-family: 'Newsreader', 'Hedvig Letters Serif', Georgia, serif;
		font-size: 1.2rem;
		line-height: 1.62;
		margin-top: calc(-1 * var(--page-top, 0px));
	}

	/* The hall */
	.hero {
		position: relative;
		height: 100vh;
		height: 100svh;
		min-height: 30rem;
		background: radial-gradient(120% 90% at 50% 20%, #3a2417 0%, #140d09 62%, #0a0605 100%);
		color: #f3e7d0;
		overflow: hidden;
	}
	.still,
	.hall {
		position: absolute;
		inset: 0;
	}
	.still img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0.85;
	}
	.still.covered {
		opacity: 0;
		pointer-events: none;
	}
	.hall {
		z-index: 1;
	}
	.title {
		position: absolute;
		z-index: 2;
		left: clamp(1.2rem, 4vw, 3.5rem);
		top: clamp(1.4rem, 5vh, 3.2rem);
		max-width: min(19rem, 70vw);
		pointer-events: none;
		text-shadow: 0 2px 24px rgba(0, 0, 0, 0.7);
	}
	.title h1 {
		margin: 0;
		font: 300 clamp(1.9rem, 1.2rem + 2.2vw, 3rem) / 1 'Newsreader', Georgia, serif;
		letter-spacing: -0.02em;
		color: #f4ead6;
	}
	.title p {
		margin: 0.7rem 0 0;
		font: italic 400 clamp(1.05rem, 0.9rem + 0.6vw, 1.35rem) / 1.35 'Newsreader', Georgia, serif;
		color: #e8d9ba;
	}
	.enter {
		position: absolute;
		z-index: 2;
		left: 50%;
		bottom: 22%;
		transform: translateX(-50%);
		padding: 0.8rem 1.5rem;
		font: 500 0.95rem/1 'DM Sans', system-ui, sans-serif;
		letter-spacing: 0.04em;
		color: #1a110a;
		background: #f1dfba;
		border: 0;
		border-radius: 999px;
		cursor: pointer;
	}
	.down {
		position: absolute;
		z-index: 2;
		left: 50%;
		transform: translateX(-50%);
		bottom: 0.9rem;
		padding: 0.4rem 0.2rem;
		font: 600 0.8rem/1 'DM Sans', system-ui, sans-serif;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: #e8d9ba;
		text-decoration: none;
		text-shadow: 0 1px 10px rgba(0, 0, 0, 0.8);
	}
	.enter:focus-visible,
	.down:focus-visible,
	.toc a:focus-visible {
		outline: 3px solid #e59a63;
		outline-offset: 3px;
	}

	/* Table of contents */
	.toc {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		gap: 1.4rem;
		padding: 0 clamp(1rem, 4vw, 2.5rem);
		background: rgba(245, 237, 221, 0.94);
		backdrop-filter: blur(8px);
		border-bottom: 1px solid var(--rule);
		overflow-x: auto;
		scrollbar-width: none;
	}
	.toc ol {
		display: flex;
		gap: 1.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
		flex: none;
	}
	.toc a {
		display: block;
		padding: 0.85rem 0 0.7rem;
		font: 600 0.82rem/1.1 'DM Sans', system-ui, sans-serif;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		font-variant-caps: all-small-caps;
		font-size: 0.95rem;
		color: var(--muted);
		text-decoration: none;
		border-bottom: 2px solid transparent;
		white-space: nowrap;
	}
	.toc a[aria-current='true'] {
		color: var(--ink);
		border-bottom-color: var(--accent);
	}
	.toc a:hover {
		color: var(--ink);
	}
	.yrs {
		margin-left: 0.5em;
		font-weight: 400;
		letter-spacing: 0.04em;
	}
	.now {
		flex: 1 0 auto;
		min-width: 0;
		margin: 0;
		font: italic 400 0.95rem/1 'Newsreader', Georgia, serif;
		color: var(--muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		text-align: right;
		max-width: 22rem;
		margin-left: auto;
	}

	/* The essay */
	.article {
		max-width: 44rem;
		margin: 0 auto;
		padding: 4rem 1.25rem 6rem;
	}
	.lede {
		padding-bottom: 2.5rem;
	}
	.lede p:not(.kicker) {
		font-size: 1.4rem;
		line-height: 1.5;
		margin: 0;
	}
	.kicker {
		margin: 0 0 0.9rem;
		font: 600 0.9rem/1 'DM Sans', system-ui, sans-serif;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		font-variant-caps: all-small-caps;
		color: var(--accent);
	}
	.part {
		scroll-margin-top: 3.5rem;
		padding-top: 3.5rem;
	}
	.part > header {
		padding-bottom: 1.2rem;
	}
	.years {
		margin: 0;
		font: 600 0.95rem/1 'DM Sans', system-ui, sans-serif;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		font-variant-caps: all-small-caps;
		color: var(--accent);
	}
	h2 {
		margin: 0.5rem 0 1.2rem;
		font: 300 clamp(2.2rem, 1.6rem + 2.6vw, 3.4rem) / 1.05 'Newsreader', Georgia, serif;
		letter-spacing: -0.02em;
	}
	.intro {
		margin: 0;
	}
	.cycles {
		margin: 1.8rem 0 0;
		display: grid;
		gap: 0.9rem;
	}
	.cycles div {
		padding-left: 0.9rem;
		border-left: 2px solid var(--rule);
	}
	.cycles dt {
		font: 600 0.88rem/1.2 'DM Sans', system-ui, sans-serif;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		font-variant-caps: all-small-caps;
		font-size: 0.95rem;
		color: var(--muted);
	}
	.cycles dd {
		margin: 0.15rem 0 0;
		font-size: 1rem;
		line-height: 1.5;
		color: var(--muted);
	}
	.foot {
		margin-top: 4rem;
		padding-top: 3rem;
		border-top: 2px solid var(--ink);
		scroll-margin-top: 3.5rem;
	}
	.foot h2 {
		font-size: 2rem;
		margin-top: 0;
	}
	.foot h2 + p,
	.foot p {
		margin: 0 0 1rem;
	}
	.sources {
		margin: 0 0 1.2rem;
		padding-left: 1.1rem;
		font-size: 1rem;
		line-height: 1.5;
	}
	.sources li {
		margin-bottom: 0.5rem;
		overflow-wrap: anywhere;
	}
	.sources a {
		color: var(--accent);
	}
	.small {
		font-size: 0.95rem;
		color: var(--muted);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
	@media (max-width: 560px) {
		.sistine {
			font-size: 1.1rem;
		}
		.yrs {
			display: none;
		}
		.now {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(html) {
			scroll-behavior: auto;
		}
	}
</style>
