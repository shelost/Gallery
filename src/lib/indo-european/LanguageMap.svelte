<script>
	import { onMount } from 'svelte';
	import world from './world.json';
	import { LANGUAGES, STATUS, BRANCHES } from './languages.js';

	/** @typedef {import('./languages.js').Status} Status */
	/** @typedef {import('./languages.js').Branch} Branch */

	const countries = world.countries.map((c) => {
		const [status, branch, note] = LANGUAGES[c.iso];
		return { ...c, status, branch, note };
	});

	let mode = $state(/** @type {'family' | 'branch'} */ ('family'));
	/** The legend entry being pointed at, which dims the rest of the map. */
	let focus = $state(/** @type {string | null} */ (null));
	/** @type {(typeof countries)[number] | null} */
	let active = $state(null);
	let tip = $state({ x: 0, y: 0, touch: false });
	/** @type {HTMLDivElement | undefined} */
	let frame = $state();

	/** The legend key a country falls under in the current mode. @param {(typeof countries)[number]} c */
	const keyOf = (c) => (mode === 'family' ? c.status : c.status === 'none' ? 'none' : c.branch);

	/** @param {(typeof countries)[number]} c */
	function fill(c) {
		if (mode === 'family') return `var(--${c.status})`;
		if (c.status === 'none') return 'var(--none)';
		const base = `var(--${c.branch})`;
		return c.status === 'native' ? base : `color-mix(in srgb, ${base} 38%, var(--bg))`;
	}

	const counts = $derived.by(() => {
		/** @type {Record<string, { native: number, official: number, all: number }>} */
		const out = {};
		for (const c of countries) {
			const k = keyOf(c);
			out[k] ??= { native: 0, official: 0, all: 0 };
			out[k].all++;
			if (c.status === 'native') out[k].native++;
			if (c.status === 'official') out[k].official++;
		}
		return out;
	});

	const legend = $derived(
		mode === 'family'
			? Object.entries(STATUS).map(([key, s]) => ({ key, label: s.label, hint: s.hint, color: `var(--${key})` }))
			: [
					...Object.entries(BRANCHES)
						.filter(([key]) => counts[key])
						.sort(([a], [b]) => counts[b].all - counts[a].all)
						.map(([key, b]) => ({ key, label: b.label, hint: b.examples, color: `var(--${key})` })),
					{ key: 'none', label: STATUS.none.label, hint: STATUS.none.hint, color: 'var(--none)' }
				]
	);

	/** @param {PointerEvent} e @param {(typeof countries)[number]} c */
	function point(e, c) {
		active = c;
		const box = frame?.getBoundingClientRect();
		if (!box) return;
		tip = { x: e.clientX - box.left, y: e.clientY - box.top, touch: e.pointerType !== 'mouse' };
	}

	/** @param {PointerEvent} e */
	function leave(e) {
		if (e.pointerType === 'mouse') active = null;
	}

	// On a phone the map scrolls sideways; open it on the Old World, where most of the family lives.
	onMount(() => {
		if (frame && frame.scrollWidth > frame.clientWidth) frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) * 0.62;
	});

	/** The card flips to the left of the pointer past the middle, and above it near the bottom. */
	const flipX = $derived(frame ? tip.x > frame.clientWidth * 0.6 : false);
	const flipY = $derived(frame ? tip.y > frame.clientHeight * 0.6 : false);
</script>

<div class="ie">
	<header>
		<p class="eyebrow">A map of language families</p>
		<h1>Who speaks an Indo-European language?</h1>
		<p class="lede">
			One family, spread from the steppe north of the Black Sea some six thousand years ago, now covers nearly half of
			humanity as a mother tongue: English and Hindi, Spanish and Persian, Russian and Bengali. Colonial empires carried
			four of its languages further still, as the official tongue of states whose people speak something else at home.
		</p>
	</header>

	<div class="bar">
		<div class="modes" role="radiogroup" aria-label="Color the map by">
			<button role="radio" aria-checked={mode === 'family'} onclick={() => (mode = 'family')}>Yes or no</button>
			<button role="radio" aria-checked={mode === 'branch'} onclick={() => (mode = 'branch')}>By branch</button>
		</div>
		{#if mode === 'branch'}
			<p class="key-note"><span class="swatch solid"></span> native majority <span class="swatch pale"></span> official only</p>
		{/if}
	</div>

	<div class="frame" bind:this={frame}>
		<svg viewBox="0 0 {world.width} {world.height}" role="img" aria-label="World map of countries by whether they speak an Indo-European language">
			<g class="countries">
				{#each countries as c (c.iso)}
					{#if c.d}
						<path
							d={c.d}
							fill={fill(c)}
							fill-rule="evenodd"
							class:dim={focus && keyOf(c) !== focus}
							class:on={active?.iso === c.iso}
							onpointermove={(e) => point(e, c)}
							onpointerdown={(e) => point(e, c)}
							onpointerleave={leave}
							role="presentation"
						/>
					{/if}
				{/each}
			</g>
			<g class="dots">
				{#each countries as c (c.iso)}
					{#if c.dot}
						<circle
							cx={c.dot[0]}
							cy={c.dot[1]}
							r="2.6"
							fill={fill(c)}
							class:dim={focus && keyOf(c) !== focus}
							class:on={active?.iso === c.iso}
							onpointermove={(e) => point(e, c)}
							onpointerdown={(e) => point(e, c)}
							onpointerleave={leave}
							role="presentation"
						/>
					{/if}
				{/each}
			</g>
		</svg>

		{#if active && !tip.touch}
			<div class="tip" class:flip-x={flipX} class:flip-y={flipY} style:left="{tip.x}px" style:top="{tip.y}px">
				{@render card(active)}
			</div>
		{/if}
	</div>

	{#if active && tip.touch}
		<div class="sheet">
			{@render card(active)}
			<button class="close" onclick={() => (active = null)} aria-label="Close">×</button>
		</div>
	{/if}

	<ul class="legend">
		{#each legend as item (item.key)}
			<li>
				<button
					onpointerenter={() => (focus = item.key)}
					onpointerleave={() => (focus = null)}
					onfocus={() => (focus = item.key)}
					onblur={() => (focus = null)}
					onclick={() => (focus = focus === item.key ? null : item.key)}
					aria-pressed={focus === item.key}
				>
					<span class="swatch" style:background={item.color}></span>
					<span class="label">{item.label}</span>
					<span class="count">{counts[item.key]?.all ?? 0}</span>
					<span class="hint">{item.hint}</span>
				</button>
			</li>
		{/each}
	</ul>

	<section class="notes">
		<h2>How it is counted</h2>
		<p>
			A country is <strong>native majority</strong> when most of its people grow up speaking an Indo-European language.
			Creoles count with the language that gave them their words, so Haiti, Jamaica, Cape Verde and Mauritius are in. It
			is <strong>official only</strong> when most people speak another family at home but the state runs in English,
			French, Portuguese, Spanish, Russian or another Indo-European tongue, as across most of Africa, the Pacific, and
			Kazakhstan.
		</p>
		<p>
			The exceptions inside Europe are the old ones: Hungarian, Finnish and Estonian are Uralic, Basque stands alone,
			Turkish and Azerbaijani are Turkic, Georgian is Kartvelian, and Maltese is Semitic. Further east the family's reach
			ends at Bangladesh and Sri Lanka, with Dravidian southern India inside a country whose majority still speaks
			Indo-Aryan.
		</p>
		<p class="source">Borders: Natural Earth, 1:50m. Languages: national censuses and constitutions, as of 2026.</p>
	</section>
</div>

{#snippet card(/** @type {(typeof countries)[number]} */ c)}
	<p class="name">{c.name}</p>
	<p class="status">
		<span class="swatch" style:background={fill(c)}></span>
		{STATUS[/** @type {Status} */ (c.status)].label}{#if c.branch}{' · '}{BRANCHES[/** @type {Branch} */ (c.branch)].label}{/if}
	</p>
	<p class="langs">{c.note}</p>
{/snippet}

<style>
	.ie {
		--bg: #f7f5f0;
		--ink: #1c1b19;
		--soft: #6b665d;
		--line: #d9d4c9;
		--native: #2f5fb3;
		--official: #a8bfe6;
		--none: #e2ddd3;
		--germanic: #3c6fc0;
		--romance: #d24b5a;
		--slavic: #2a9d8f;
		--indoaryan: #e3a234;
		--iranian: #8a5bb8;
		--hellenic: #48b0dc;
		--baltic: #7c9b2f;
		--armenian: #b8652a;
		--albanian: #a02e5c;

		min-height: 100vh;
		box-sizing: border-box;
		padding: 40px clamp(14px, 4vw, 48px) 64px;
		background: var(--bg);
		color: var(--ink);
		font-family: 'Inter', system-ui, sans-serif;
	}

	:global(html[data-theme='dark']) .ie {
		--bg: #15161a;
		--ink: #ecebe6;
		--soft: #9d9a92;
		--line: #34353b;
		--native: #6f9bea;
		--official: #34466b;
		--none: #2a2b30;
	}

	.ie :global(:where(h1, h2, p, li, button, span, strong)) {
		text-align: inherit;
		font-family: inherit;
		color: inherit;
		letter-spacing: inherit;
		margin: 0;
	}

	.ie > * {
		max-width: 1180px;
		margin-left: auto;
		margin-right: auto;
	}

	header {
		margin-bottom: 22px;
		text-align: left;
	}

	header > * {
		max-width: 760px;
	}

	.ie .eyebrow {
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--soft);
		margin-bottom: 10px;
	}

	.ie h1 {
		font: 600 clamp(28px, 4.4vw, 46px) / 1.08 'Newsreader', Georgia, serif;
		letter-spacing: -0.015em;
		margin-bottom: 14px;
	}

	.ie .lede {
		font: 400 clamp(16px, 1.6vw, 18.5px) / 1.5 'Newsreader', Georgia, serif;
		color: var(--soft);
		text-wrap: pretty;
	}

	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 18px;
		margin-bottom: 12px;
	}

	.modes {
		display: inline-flex;
		padding: 3px;
		border-radius: 999px;
		background: color-mix(in srgb, var(--ink) 7%, transparent);
	}

	.ie .modes button {
		margin: 0;
		box-shadow: none;
		border: none;
		padding: 7px 14px;
		border-radius: 999px;
		background: transparent;
		font: 600 13px/1 'Inter', system-ui, sans-serif;
		color: var(--soft);
		cursor: pointer;
		transition:
			background 0.15s ease,
			color 0.15s ease;
	}

	.ie .modes button[aria-checked='true'] {
		background: var(--bg);
		color: var(--ink);
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.12);
	}

	.ie .key-note {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		color: var(--soft);
	}

	.key-note .swatch {
		margin-left: 6px;
	}

	.key-note .solid {
		background: var(--soft);
	}

	.key-note .pale {
		background: color-mix(in srgb, var(--soft) 38%, var(--bg));
	}

	.frame {
		position: relative;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		touch-action: manipulation;
	}

	path,
	circle {
		stroke: var(--bg);
		stroke-width: 0.45;
		stroke-linejoin: round;
		transition:
			opacity 0.2s ease,
			fill 0.3s ease;
		cursor: pointer;
		outline: none;
	}

	circle {
		stroke-width: 0.8;
	}

	.dim {
		opacity: 0.18;
	}

	.on {
		stroke: var(--ink);
		stroke-width: 1.1;
	}

	/* The hovered country's card, beside the pointer */

	.tip {
		position: absolute;
		z-index: 2;
		width: max-content;
		max-width: 280px;
		padding: 10px 12px 11px;
		border-radius: 8px;
		background: var(--bg);
		border: 1px solid var(--line);
		box-shadow: 0 8px 28px rgb(0 0 0 / 0.16);
		transform: translate(14px, 14px);
		pointer-events: none;
	}

	.tip.flip-x {
		transform: translate(calc(-100% - 14px), 14px);
	}

	.tip.flip-y {
		transform: translate(14px, calc(-100% - 14px));
	}

	.tip.flip-x.flip-y {
		transform: translate(calc(-100% - 14px), calc(-100% - 14px));
	}

	.ie .name {
		font: 600 17px/1.2 'Newsreader', Georgia, serif;
		margin-bottom: 4px;
	}

	.ie .status {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 12.5px;
		font-weight: 600;
		margin-bottom: 4px;
	}

	.ie .langs {
		font-size: 13px;
		line-height: 1.4;
		color: var(--soft);
	}

	.swatch {
		display: inline-block;
		flex: none;
		width: 11px;
		height: 11px;
		border-radius: 3px;
	}

	/* On touch screens the tapped country's card sits at the foot of the screen */

	.sheet {
		position: fixed;
		z-index: 20;
		left: 12px;
		right: 12px;
		bottom: calc(12px + env(safe-area-inset-bottom));
		max-width: 520px;
		margin: 0 auto;
		padding: 14px 44px 14px 16px;
		border-radius: 12px;
		background: var(--bg);
		border: 1px solid var(--line);
		box-shadow: 0 12px 40px rgb(0 0 0 / 0.22);
	}

	.ie .close {
		position: absolute;
		top: 8px;
		right: 8px;
		width: 30px;
		height: 30px;
		margin: 0;
		padding: 0;
		border: none;
		box-shadow: none;
		border-radius: 50%;
		background: color-mix(in srgb, var(--ink) 7%, transparent);
		font-size: 18px;
		line-height: 1;
		cursor: pointer;
	}

	/* Legend */

	.legend {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 4px 20px;
		list-style: none;
		padding: 0;
		margin-top: 18px;
		margin-bottom: 36px;
	}

	.ie .legend button {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 2px 8px;
		width: 100%;
		margin: 0;
		padding: 8px 10px;
		border: none;
		border-radius: 8px;
		box-shadow: none;
		background: transparent;
		text-align: left;
		cursor: pointer;
		font: inherit;
	}

	.ie .legend button:hover,
	.ie .legend button[aria-pressed='true'] {
		background: color-mix(in srgb, var(--ink) 6%, transparent);
	}

	.legend .label {
		font-size: 14px;
		font-weight: 600;
	}

	.legend .count {
		font-size: 13px;
		font-variant-numeric: tabular-nums;
		color: var(--soft);
	}

	.legend .hint {
		grid-column: 2 / 4;
		font-size: 12.5px;
		line-height: 1.35;
		color: var(--soft);
	}

	/* Notes */

	.notes {
		border-top: 1px solid var(--line);
		padding-top: 22px;
	}

	.ie .notes h2 {
		font: 600 20px/1.2 'Newsreader', Georgia, serif;
		margin-bottom: 10px;
	}

	.ie .notes p {
		max-width: 680px;
		font: 400 16.5px/1.55 'Newsreader', Georgia, serif;
		margin-bottom: 12px;
		text-wrap: pretty;
	}

	.ie .notes .source {
		font: 400 12.5px/1.4 'Inter', system-ui, sans-serif;
		color: var(--soft);
		margin-top: 18px;
	}

	@media (max-width: 680px) {
		.ie {
			padding-top: 24px;
		}

		/* On a phone, the map is wider than the screen and scrolls sideways, so Europe stays legible. */
		.frame {
			overflow-x: auto;
			margin: 0 -14px;
			padding: 0 14px;
			scrollbar-width: none;
		}

		svg {
			width: 680px;
			max-width: none;
		}

		.legend {
			grid-template-columns: 1fr;
		}
	}
</style>
