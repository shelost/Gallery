<script>
	import { ARTISTS, CYCLES } from '$lib/sistine/frescoes.js';

	/** @type {{ record: any, facing?: any, onshow?: (id: string) => void }} */
	let { record, facing = null, onshow = () => {} } = $props();

	const artist = $derived(ARTISTS[record.artist]);
	const cycle = $derived(CYCLES[record.cycle]);
	const s = $derived(record.surface);

	// Reserve the picture's box from the wall or lunette extents so nothing jumps
	// when the image arrives. Ceiling pieces get a sensible default.
	const ratio = $derived.by(() => {
		if (s && (s.kind === 'wall' || s.kind === 'lunette') && s.v1 > s.v0) {
			const r = (s.u1 - s.u0) / (s.v1 - s.v0);
			return Math.min(Math.max(r, 0.55), 2.4);
		}
		return 1.35;
	});

	const lo = $derived(record.image.replace('/frescoes/', '/frescoes/lo/'));
	const commonsUrl = $derived(
		'https://commons.wikimedia.org/wiki/' + encodeURIComponent(record.commons.replace(/ /g, '_'))
	);
	const alt = $derived(`${record.title}, by ${artist?.name ?? 'unknown'}`);

	let broken = $state(false);
	let loaded = $state(false);
	let loBroken = $state(false);

	/** @param {Event} e */
	function hideOnError(e) {
		/** @type {HTMLImageElement} */ (e.currentTarget).style.display = 'none';
	}
</script>

<article class="entry" id={record.id} data-order={record.order}>
	<header>
		<p class="meta">
			<span class="num">{String(record.order).padStart(2, '0')}</span>
			<span class="cyc">{cycle?.label}</span>
			{#if record.reconstruction}<span class="tag">Reconstruction</span>{/if}
		</p>
		<h3>{record.title}</h3>
		<p class="byline">
			<span class="who">{artist?.name}</span>
			<span class="lived">{artist?.lived}</span>
			<span class="sep" aria-hidden="true">·</span>
			<span class="date">{record.date}</span>
		</p>
		<p class="where">{record.where}</p>
	</header>

	<figure style="--ratio: {ratio}">
		<div class="frame" class:loaded class:broken>
			{#if !loBroken}
				<img class="lo" src={lo} alt="" aria-hidden="true" loading="lazy" decoding="async" onerror={() => (loBroken = true)} />
			{/if}
			{#if !broken}
				<img
					class="hi"
					src={record.image}
					{alt}
					loading="lazy"
					decoding="async"
					onload={() => (loaded = true)}
					onerror={(e) => {
						broken = true;
						hideOnError(e);
					}}
				/>
			{/if}
			{#if broken}<span class="absent">{record.reconstruction ? 'A reconstruction, not a photograph' : 'Image unavailable'}</span>{/if}
		</div>
		<figcaption>
			Image: {record.credit.author}, {record.credit.licence}.
			<a href={commonsUrl} target="_blank" rel="noopener noreferrer">Wikimedia Commons<span class="sr"> (opens in a new tab)</span></a>
		</figcaption>
	</figure>

	{#if facing}
		<p class="facing">
			{record.surface.wall === 's' ? 'Across the chapel, on the north wall:' : 'Across the chapel, on the south wall:'}
			<a href={'#' + facing.id}>{facing.title}</a>
		</p>
	{/if}

	<div class="text">
		<h4>What it shows</h4>
		<p>{record.shows}</p>
		<h4>How to read it</h4>
		<p>{record.reading}</p>
		<h4>How it was made</h4>
		<p>{record.making}</p>
	</div>

	<button type="button" class="show" onclick={() => onshow(record.id)}>
		<span aria-hidden="true">↑</span> Show me in the chapel
	</button>
</article>

<style>
	.entry {
		scroll-margin-top: 4.5rem;
		padding: 3.2rem 0 3.4rem;
		border-top: 1px solid var(--rule, #d9cfbd);
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.4rem 0.9rem;
		margin: 0 0 0.5rem;
		font: 600 0.72rem/1.2 'DM Sans', system-ui, sans-serif;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		font-variant-caps: all-small-caps;
		font-size: 0.86rem;
		color: var(--muted, #7a6c55);
	}
	.num {
		font-family: 'Newsreader', Georgia, serif;
		font-variant-numeric: lining-nums;
		font-size: 1.05rem;
		letter-spacing: 0.04em;
		color: var(--accent, #8a3b22);
	}
	.tag {
		border: 1px solid currentColor;
		padding: 0.1em 0.55em;
		border-radius: 2px;
		color: var(--accent, #8a3b22);
	}
	h3 {
		margin: 0;
		font: 500 clamp(1.5rem, 1.1rem + 1.6vw, 2.15rem) / 1.15 'Newsreader', Georgia, serif;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}
	.byline {
		margin: 0.55rem 0 0;
		font-size: 1.02rem;
	}
	.who {
		font-style: italic;
	}
	.lived,
	.sep,
	.date {
		color: var(--muted, #7a6c55);
	}
	.where {
		margin: 0.15rem 0 0;
		font: 400 0.92rem/1.4 'DM Sans', system-ui, sans-serif;
		color: var(--muted, #7a6c55);
	}
	figure {
		margin: 1.6rem 0 1.4rem;
	}
	.frame {
		position: relative;
		width: 100%;
		aspect-ratio: var(--ratio);
		max-height: 80vh;
		background: #e7dcc7;
		overflow: hidden;
		box-shadow: 0 1px 0 rgba(60, 40, 10, 0.08);
	}
	.frame img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.lo {
		filter: blur(14px);
		transform: scale(1.06);
		object-fit: cover !important;
	}
	.hi {
		opacity: 0;
		transition: opacity 0.4s ease;
	}
	.loaded .hi {
		opacity: 1;
	}
	.absent {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		text-align: center;
		padding: 1rem;
		font: italic 0.95rem 'Newsreader', Georgia, serif;
		color: var(--muted, #7a6c55);
	}
	figcaption {
		margin-top: 0.5rem;
		font: 400 0.8rem/1.45 'DM Sans', system-ui, sans-serif;
		color: var(--muted, #7a6c55);
	}
	figcaption a,
	.facing a {
		color: inherit;
		text-decoration-thickness: 1px;
		text-underline-offset: 2px;
	}
	.facing {
		margin: 0 0 1.2rem;
		padding-left: 0.9rem;
		border-left: 2px solid var(--accent, #8a3b22);
		font: 400 0.9rem/1.45 'DM Sans', system-ui, sans-serif;
		color: var(--muted, #7a6c55);
	}
	.text h4 {
		margin: 1.5rem 0 0.25rem;
		font: 600 0.82rem/1.2 'DM Sans', system-ui, sans-serif;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		font-variant-caps: all-small-caps;
		font-size: 0.92rem;
		color: var(--accent, #8a3b22);
	}
	.text p {
		margin: 0;
	}
	.show {
		margin-top: 1.8rem;
		padding: 0.6rem 1.05rem;
		font: 500 0.88rem/1 'DM Sans', system-ui, sans-serif;
		letter-spacing: 0.02em;
		color: #2a1d10;
		background: transparent;
		border: 1px solid #2a1d10;
		border-radius: 999px;
		cursor: pointer;
		transition:
			background 0.15s ease,
			color 0.15s ease;
	}
	.show:hover {
		background: #2a1d10;
		color: #f6efe0;
	}
	.show:focus-visible,
	a:focus-visible {
		outline: 3px solid #b9582f;
		outline-offset: 3px;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
	@media (prefers-reduced-motion: reduce) {
		.hi,
		.show {
			transition: none;
		}
	}
</style>
