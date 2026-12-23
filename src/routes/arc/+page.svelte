<script lang="ts">
	const NUMBER: Record<number, string> = { 9: 'Nine', 10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen' };
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { UNIVERSES, STATUS } from '$lib/arc/index';
	import { BEATS, BEAT_BY_ID } from '$lib/arc/beats';
	import { prepare, type Mode } from '$lib/arc/atlas';
	import { fmtT } from '$lib/arc/layout';
	import Atlas from '$lib/arc/Atlas.svelte';
	import UniverseView from '$lib/arc/UniverseView.svelte';

	const list = UNIVERSES.map(prepare);

	let mode = $state<Mode>('world');
	let beat = $state<string | null>(null);
	let theme = $state<'dark' | 'light'>('dark');
	let reduced = $state(false);

	// The page is prerendered, so the query string (?u=, ?beat=, ?order=) only
	// exists in the browser: read it after mount, so hydration matches the HTML.
	let mounted = $state(false);
	const openId = $derived(mounted ? page.url.searchParams.get('u') : null);
	const open = $derived(list.find((p) => p.un.id === openId) ?? null);

	onMount(() => {
		const saved = localStorage.getItem('arc-theme');
		if (saved === 'light' || saved === 'dark') theme = saved;
		const mq = matchMedia('(prefers-reduced-motion: reduce)');
		reduced = mq.matches;
		mq.addEventListener('change', (e) => (reduced = e.matches));
		const b = page.url.searchParams.get('beat');
		if (b && BEAT_BY_ID[b]) beat = b;
		const m = page.url.searchParams.get('order');
		if (m === 'release' || m === 'align') mode = m;
		mounted = true;
	});

	function setTheme(t: 'dark' | 'light') {
		theme = t;
		localStorage.setItem('arc-theme', t);
	}

	function url(next: { u?: string | null }) {
		const p = new URLSearchParams(page.url.searchParams);
		if ('u' in next) next.u ? p.set('u', next.u) : p.delete('u');
		if (beat) p.set('beat', beat);
		else p.delete('beat');
		if (mode !== 'world') p.set('order', mode);
		else p.delete('order');
		const q = p.toString();
		return q ? `?${q}` : page.url.pathname;
	}

	async function openUniverse(id: string) {
		await goto(url({ u: id }), { noScroll: false, keepFocus: true });
		await tick();
		window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
		document.getElementById('uv-title')?.focus({ preventScroll: true });
	}
	async function close() {
		const id = openId;
		await goto(url({ u: null }), { noScroll: true, keepFocus: true });
		await tick();
		document.querySelector<HTMLElement>(`[aria-label="${list.find((p) => p.un.id === id)?.un.name}"] .open`)?.focus();
	}
	function pickBeat(id: string | null) {
		beat = id;
		history.replaceState(history.state, '', url({}));
	}
	function pickMode(m: Mode) {
		mode = m;
		history.replaceState(history.state, '', url({}));
	}

	const ORDERS: { id: Mode; name: string; hint: string }[] = [
		{ id: 'world', name: 'Story order', hint: 'Every work placed on the stretch of in-world time it covers.' },
		{ id: 'release', name: 'Release order', hint: 'The same works, in the order they reached readers and audiences.' },
		{ id: 'align', name: 'Line up the beats', hint: 'Each universe is stretched so its shared beats fall in the same columns. Red marks are beats that break the shared order.' }
	];

	const count = (id: string) => list.filter((p) => p.un.beats.some((t) => t.beat === id)).length;

	function cell(p: (typeof list)[number], id: string): 'in' | 'out' | 'none' {
		const tags = p.un.beats.filter((t) => t.beat === id);
		if (!tags.length) return 'none';
		return tags.some((t) => p.alignment.anchors.includes(t)) ? 'in' : 'out';
	}
</script>

<svelte:head>
	<title>Arc: the shared shape of great stories</title>
	<meta name="description" content="Star Wars, the MCU, Middle-earth, Narnia, Ovid, the Bible and Naruto drawn on their own timelines, with ages, sagas, every work, character arcs, and the beats they share." />
	<meta property="og:title" content="Arc" />
</svelte:head>

<div class="arc" data-theme={theme}>
	<div class="page">
		{#if !open}
			<header class="masthead">
				<h1>Arc</h1>
				<p class="lede">
					{NUMBER[UNIVERSES.length] ?? UNIVERSES.length} story worlds, myth and scripture beside modern fiction, each drawn as a band of its own time: its ages, its sagas, and every book, film, series and game placed on the years it covers.
					Underneath them runs one shape, finer than the hero's journey and wide enough to hold a whole world's fall and restoration.
				</p>
				<button class="theme" onclick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Switch to {theme === 'dark' ? 'light' : 'dark'} mode">
					{theme === 'dark' ? 'Light' : 'Dark'}
				</button>
			</header>

			<div class="bar">
				<div class="orders" role="radiogroup" aria-label="Order">
					{#each ORDERS as o}
						<button role="radio" aria-checked={mode === o.id} class:on={mode === o.id} onclick={() => pickMode(o.id)}>{o.name}</button>
					{/each}
				</div>
				<p class="hint" aria-live="polite">{ORDERS.find((o) => o.id === mode)?.hint}</p>
			</div>

			<div class="beats" role="group" aria-label="Pick a beat to light it up in every universe">
				{#each BEATS as B}
					<button class="chip" class:person={B.scope === 'hero'} class:on={beat === B.id} aria-pressed={beat === B.id} onclick={() => pickBeat(beat === B.id ? null : B.id)}>
						<i aria-hidden="true"></i>{B.name}<small>{count(B.id)}</small>
					</button>
				{/each}
			</div>

			<div class="beatcard" class:on={!!beat}>
				<div class="beatcard-inner">
					{#if beat}
						{@const B = BEAT_BY_ID[beat]}
						<div class="bc-head">
							<h2>{B.name}</h2>
							<p>{B.gloss} <span class="scope">{B.scope === 'world' ? 'A beat of the whole world.' : 'A beat of the hero.'}</span></p>
						</div>
						<ul>
							{#each list as p}
								{@const tags = p.un.beats.filter((t) => t.beat === beat)}
								<li class:none={!tags.length}>
									<span class="u">{p.un.name}</span>
									{#if tags.length}
										{#each tags as t}
											<span class="t" class:brk={p.alignment.breaks.includes(t)}>{t.label} <small>{fmtT(p.un, t.t)}</small></span>
										{/each}
									{:else}
										<span class="t">Not here</span>
									{/if}
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			</div>

			<div class="key" aria-label="Key">
				<span><i class="k-world"></i>World beat</span>
				<span><i class="k-hero"></i>Hero beat</span>
				<span><i class="k-canon"></i>Canon</span>
				<span><i class="k-adapt"></i>Adaptation</span>
				<span><i class="k-legends"></i>Legends</span>
				<span><i class="k-est"></i>Estimate</span>
				{#if mode === 'align'}<span><i class="k-break"></i>Breaks the shared order</span>{/if}
			</div>

			<div class="atlas-scroll">
				<div class="atlas-min">
					<Atlas {list} {mode} {beat} {reduced} onopen={openUniverse} onbeat={pickBeat} />
				</div>
			</div>

			<p class="note">
				Time is squeezed: long empty stretches take little room and busy years get more, so read the labels, not the distances. Ovid and the Bible are placed by story order with no invented dates.
				Open a universe to zoom from its ages down to single works and follow its characters.
			</p>

			<section class="matrix" aria-labelledby="mx">
				<h2 id="mx">The shape at a glance</h2>
				<p class="sub">Filled where a beat falls in the shared order, hollow where it comes out of order, blank where the universe doesn't have it. Read down a column to see a universe's whole arc; read across to see how common a beat is.</p>
				<div class="mx-scroll">
					<table>
						<thead>
							<tr>
								<th scope="col"><span class="sr">Beat</span></th>
								{#each list as p}<th scope="col"><button class="mx-u" onclick={() => openUniverse(p.un.id)}>{p.un.name}</button></th>{/each}
							</tr>
						</thead>
						<tbody>
							{#each BEATS as B}
								<tr class:sel={beat === B.id}>
									<th scope="row"><button class="mx-b" class:person={B.scope === 'hero'} onclick={() => pickBeat(beat === B.id ? null : B.id)}>{B.name}</button></th>
									{#each list as p}
										{@const c = cell(p, B.id)}
										<td class={c}><i aria-hidden="true"></i><span class="sr">{c === 'in' ? 'in order' : c === 'out' ? 'out of order' : 'absent'}</span></td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>

			<section class="fits">
				<h2>Who breaks the shape</h2>
				<div class="fit-grid">
					{#each list as p}
						<article>
							<h3><button onclick={() => openUniverse(p.un.id)}>{p.un.name}</button></h3>
							<p>{p.un.misfit}</p>
						</article>
					{/each}
				</div>
			</section>

			<section class="method">
				<h2>How to read it</h2>
				<div class="cols">
					<p>
						Every date and placement comes from a named source, listed inside each universe. Works are marked as canon, adaptation, Star Wars Legends or a scholar's estimate. The
						Bible is shown as scripture and as literature, placed by the order of its story; its release order is the scholarly estimate of when each book was written, and those
						estimates are wide and debated.
					</p>
					<p>
						The beats and the fortune lines are this page's own reading, not facts from the stories. "Line up the beats" finds, in each universe, the longest run of beats that
						already follows the shared order, and stretches the band between them. Whatever is left over is drawn in red: that's where the universe goes its own way.
					</p>
				</div>
				<ul class="statuses">
					{#each Object.entries(STATUS) as [k, s]}<li><strong>{s.name}.</strong> {s.gloss}</li>{/each}
				</ul>
			</section>
		{:else}
			{#key open.un.id}
				<UniverseView P={open} {beat} {reduced} onbeat={pickBeat} onclose={close} />
			{/key}
		{/if}
	</div>
</div>

<style>
	.arc {
		--display: 'Hedvig Letters Serif', 'Newsreader', Georgia, serif;
		--ui: 'Google Sans Flex', 'Inter', system-ui, sans-serif;
		--bg: #121a2e;
		--panel: #1a2340;
		--ink: #ece6d6;
		--ink-2: #c9c5ba;
		--muted: #8f99b1;
		--rule: rgb(236 230 214 / 0.12);
		--beat: #e6b450;
		--break: #f07c93;
		--focus: #8fc2ff;
		--s1: #338ced;
		--s2: #e76624;
		--s3: #00a888;
		--s4: #d28e05;
		--s5: #e24d8b;
		--s6: #8e6fe8;
		color-scheme: dark;
		background: var(--bg);
		color: var(--ink);
		min-height: 100vh;
		font-family: var(--ui);
		transition: background-color 0.4s, color 0.4s;
	}
	.arc[data-theme='light'] {
		--bg: #eef1f6;
		--panel: #ffffff;
		--ink: #18203a;
		--ink-2: #3b4560;
		--muted: #5d6680;
		--rule: rgb(24 32 58 / 0.13);
		--beat: #a06c0c;
		--break: #b8395a;
		--focus: #1f6fd1;
		--s1: #257de0;
		--s2: #f47230;
		--s3: #00b894;
		--s4: #f2a600;
		--s5: #ee7fac;
		--s6: #7a52d6;
		color-scheme: light;
	}
	.arc :global(.band),
	.arc :global(.uv) {
		--age-bg: color-mix(in oklab, var(--deep) 78%, var(--hue) 22%);
		--age-hover: color-mix(in oklab, var(--deep) 55%, var(--hue) 45%);
		--age-ink: color-mix(in oklab, var(--hue) 50%, white);
		--work-bg: var(--hue);
		--work-ink: var(--deep);
		--work-soft: color-mix(in oklab, var(--hue) 32%, var(--bg));
	}
	.arc[data-theme='light'] :global(.band),
	.arc[data-theme='light'] :global(.uv) {
		--age-bg: color-mix(in oklab, var(--hue) 26%, white);
		--age-hover: color-mix(in oklab, var(--hue) 45%, white);
		--age-ink: color-mix(in oklab, var(--hue) 30%, black);
		--work-bg: color-mix(in oklab, var(--hue) 68%, black);
		--work-ink: #fff;
		--work-soft: color-mix(in oklab, var(--hue) 30%, white);
	}
	/* The site's global styles colour every span and pad every button; undo that here. */
	:global(.arc button) {
		margin: 0;
		box-shadow: none;
		font-size: inherit;
	}
	:global(.arc :is(p, span, li, label, h2, h3, th, td)) {
		color: inherit;
		font-weight: inherit;
		font-family: inherit;
	}
	.arc :global(button:focus-visible) {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	.page {
		max-width: 1240px;
		margin: 0 auto;
		padding: clamp(24px, 5vw, 64px) clamp(16px, 4vw, 48px) 96px;
	}

	.masthead {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: end;
		gap: 12px 40px;
		margin-bottom: 36px;
	}
	h1 {
		margin: 0;
		font: 400 clamp(72px, 13vw, 168px) / 0.82 var(--display);
		letter-spacing: -0.035em;
		background: linear-gradient(100deg, var(--ink) 30%, var(--beat) 52%, var(--ink) 74%);
		background-size: 260% 100%;
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		animation: sheen 3.2s 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
	}
	@keyframes sheen {
		from {
			background-position: 100% 0;
		}
		to {
			background-position: 0 0;
		}
	}
	.lede {
		margin: 0;
		font: 400 clamp(16px, 1.6vw, 19px) / 1.5 var(--display);
		color: var(--ink-2);
		max-width: 60ch;
	}
	.theme {
		align-self: start;
		font: 500 12.5px/1 var(--ui);
		color: var(--muted);
		background: none;
		border: 1px solid var(--rule);
		border-radius: 99px;
		padding: 8px 14px;
		cursor: pointer;
	}
	.theme:hover {
		color: var(--ink);
	}

	.bar {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 18px;
		padding: 10px 0;
		background: color-mix(in oklab, var(--bg) 92%, transparent);
		backdrop-filter: blur(8px);
	}
	.orders {
		display: inline-flex;
		background: var(--panel);
		border: 1px solid var(--rule);
		border-radius: 12px;
		padding: 3px;
	}
	.orders button {
		font: 500 13.5px/1 var(--ui);
		color: var(--muted);
		background: none;
		border: 0;
		border-radius: 9px;
		padding: 10px 14px;
		cursor: pointer;
		transition: color 0.2s, background-color 0.25s;
	}
	.orders button.on {
		background: var(--ink);
		color: var(--bg);
	}
	.orders button:not(.on):hover {
		color: var(--ink);
	}
	.orders button:active {
		transform: scale(0.97);
	}
	.hint {
		margin: 0;
		font: 400 13px/1.4 var(--ui);
		color: var(--muted);
		max-width: 62ch;
	}

	.beats {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		margin: 14px 0 8px;
	}
	.chip {
		display: inline-flex;
		flex: none;
		height: auto;
		min-height: 0;
		align-items: center;
		gap: 7px;
		font: 500 12.5px/1 var(--ui);
		color: var(--ink-2);
		background: transparent;
		border: 1px solid var(--rule);
		border-radius: 99px;
		padding: 7px 10px 7px 9px;
		cursor: pointer;
		transition: border-color 0.2s, background-color 0.2s, color 0.2s;
	}
	.chip i {
		width: 7px;
		height: 7px;
		background: var(--beat);
		transform: rotate(45deg);
	}
	.chip.person i {
		border-radius: 50%;
		transform: none;
		background: transparent;
		box-shadow: inset 0 0 0 1.6px var(--beat);
	}
	.chip.person {
		font-style: italic;
	}
	.chip small {
		font-size: 11px;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.chip:hover {
		border-color: var(--beat);
		color: var(--ink);
	}
	.chip.on {
		background: color-mix(in oklab, var(--beat) 18%, transparent);
		border-color: var(--beat);
		color: var(--ink);
	}
	.chip:active {
		transform: scale(0.97);
	}

	.beatcard {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.beatcard.on {
		grid-template-rows: 1fr;
	}
	.beatcard-inner {
		min-height: 0;
		overflow: hidden;
	}
	.beatcard.on .beatcard-inner {
		padding: 14px 0 6px;
	}
	.bc-head h2 {
		margin: 0;
		font: 400 28px/1.1 var(--display);
		color: var(--beat);
	}
	.bc-head p {
		margin: 6px 0 12px;
		font: 400 15px/1.45 var(--display);
		color: var(--ink-2);
		max-width: 64ch;
	}
	.scope {
		color: var(--muted);
		font-family: var(--ui);
		font-size: 13px;
	}
	.beatcard ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 8px 24px;
	}
	.beatcard li {
		display: flex;
		flex-direction: column;
		gap: 2px;
		font: 400 13px/1.4 var(--ui);
		border-left: 2px solid var(--beat);
		padding-left: 10px;
	}
	.beatcard li.none {
		border-left-color: var(--rule);
		color: var(--muted);
	}
	.beatcard .u {
		font-weight: 600;
		color: var(--ink);
	}
	.beatcard li.none .u {
		color: var(--muted);
	}
	.beatcard .t small {
		color: var(--muted);
		margin-left: 4px;
	}
	.beatcard .t.brk {
		color: var(--break);
	}

	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 16px;
		margin: 10px 0 18px;
		font: 400 12px/1 var(--ui);
		color: var(--muted);
	}
	.key span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.key i {
		display: inline-block;
		width: 18px;
		height: 10px;
		border-radius: 3px;
	}
	.key .k-world {
		width: 7px;
		height: 7px;
		border-radius: 0;
		background: var(--beat);
		transform: rotate(45deg);
	}
	.key .k-hero {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.6px var(--beat);
	}
	.key .k-break {
		width: 7px;
		height: 7px;
		border-radius: 0;
		background: var(--break);
		transform: rotate(45deg);
	}
	.key .k-canon {
		background: var(--ink-2);
	}
	.key .k-adapt {
		background: repeating-linear-gradient(135deg, var(--ink-2) 0 3px, transparent 3px 5px);
	}
	.key .k-legends {
		border: 1px dashed var(--ink-2);
	}
	.key .k-est {
		border: 1px dotted var(--ink-2);
		background: color-mix(in oklab, var(--ink-2) 25%, transparent);
	}

	.atlas-scroll {
		overflow-x: auto;
		overflow-y: visible;
		margin: 0 -8px;
		padding: 0 8px;
	}
	.atlas-min {
		min-width: 780px;
		padding-top: 4px;
	}
	.note {
		font: 400 13px/1.5 var(--ui);
		color: var(--muted);
		max-width: 76ch;
		margin: 10px 0 64px;
	}

	section > h2 {
		font: 400 clamp(26px, 3vw, 34px) / 1.1 var(--display);
		margin: 0 0 8px;
	}
	.sub {
		font: 400 14px/1.5 var(--ui);
		color: var(--muted);
		max-width: 72ch;
		margin: 0 0 18px;
	}
	.matrix {
		margin-bottom: 72px;
	}
	.mx-scroll {
		overflow-x: auto;
	}
	.matrix table {
		border-collapse: collapse;
		font: 400 13px/1.2 var(--ui);
	}
	.matrix th,
	.matrix td {
		padding: 0;
		height: 30px;
	}
	.matrix thead th {
		vertical-align: bottom;
		padding: 0 4px 10px;
		width: 104px;
	}
	.mx-u {
		all: unset;
		cursor: pointer;
		font: 400 14px/1.15 var(--display);
		color: var(--ink);
		display: block;
		text-align: center;
	}
	.mx-u:hover {
		color: var(--beat);
	}
	.mx-b {
		all: unset;
		cursor: pointer;
		padding: 0 18px 0 0;
		white-space: nowrap;
		color: var(--ink-2);
	}
	.mx-b.hero {
		font-style: italic;
	}
	.mx-b:hover,
	tr.sel .mx-b {
		color: var(--beat);
	}
	.matrix tbody tr {
		border-top: 1px solid var(--rule);
	}
	.matrix tbody tr.sel {
		background: color-mix(in oklab, var(--beat) 10%, transparent);
	}
	.matrix td {
		text-align: center;
	}
	.matrix td i {
		display: inline-block;
		width: 10px;
		height: 10px;
		transform: rotate(45deg);
	}
	.matrix td.in i {
		background: var(--beat);
	}
	.matrix td.out i {
		box-shadow: inset 0 0 0 1.6px var(--break);
	}
	.matrix td.none i {
		width: 4px;
		height: 1px;
		transform: none;
		background: var(--rule);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	.fits {
		margin-bottom: 72px;
	}
	.fit-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 28px 40px;
		margin-top: 18px;
	}
	.fit-grid h3 {
		margin: 0 0 6px;
		font: 400 19px/1.2 var(--display);
	}
	.fit-grid h3 button {
		all: unset;
		cursor: pointer;
		border-bottom: 1px solid var(--rule);
	}
	.fit-grid h3 button:hover {
		border-color: var(--beat);
	}
	.fit-grid p {
		margin: 0;
		font: 400 14px/1.55 var(--ui);
		color: var(--ink-2);
	}

	.method .cols {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 12px 40px;
	}
	.method p {
		font: 400 14.5px/1.6 var(--ui);
		color: var(--ink-2);
		margin: 8px 0;
	}
	.statuses {
		list-style: none;
		padding: 0;
		margin: 16px 0 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 6px 40px;
		font: 400 13px/1.5 var(--ui);
		color: var(--muted);
	}
	.statuses strong {
		color: var(--ink);
		font-weight: 600;
	}

	@media (max-width: 760px) {
		.masthead {
			grid-template-columns: 1fr auto;
		}
		.lede {
			grid-column: 1 / -1;
			grid-row: 2;
		}
		.orders button {
			padding: 9px 10px;
			font-size: 12.5px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		h1 {
			animation: none;
			background-position: 0 0;
		}
		.beatcard,
		.arc {
			transition: none;
		}
	}
</style>
