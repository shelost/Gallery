<script>
	// The walk-in Sistine Chapel: a three.js hall (hall.js) with a time
	// control, filters, a hover label and a side card for the picked fresco.
	// three.js is loaded only in the browser, after mount.
	import { onMount } from 'svelte';
	import { base as appBase } from '$app/paths';
	import { FRESCOES, CYCLES, ARTISTS, ERAS } from './frescoes.js';

	let {
		focused = $bindable(null),
		era = $bindable(1541),
		onpick = undefined,
		frescoes = FRESCOES,
		base = appBase
	} = $props();

	const CAPTIONS = {
		1483: "The wall cycles under Piermatteo d'Amelia's starry vault, with Perugino's altar wall.",
		1512: "Michelangelo's ceiling, unveiled in October 1512.",
		1541: 'The Last Judgment fills the altar wall: the chapel as it is today.'
	};

	const byId = $derived(new Map(frescoes.map((f) => [f.id, f])));
	const artistsHere = $derived(
		Object.entries(ARTISTS).filter(([key]) => frescoes.some((f) => f.artist === key))
	);

	let container = $state();
	let canvas = $state();
	/** @type {ReturnType<typeof import('./hall.js').createHall> | null} */
	let hall = $state.raw(null);
	let status = $state('loading'); // loading | ready | nowebgl | error
	let progress = $state(0);
	let hover = $state(null);
	let cycle = $state('');
	let artist = $state('');
	let usedModel = $state(true);

	const card = $derived(focused ? byId.get(focused) : null);

	/** Focus a fresco from outside (the article's "show me in the chapel"). */
	export function focus(id) {
		focused = id ?? null;
	}

	onMount(() => {
		let disposed = false;
		let instance = null;
		let observer = null;

		(async () => {
			const mod = await import('./hall.js');
			if (disposed) return;
			if (!mod.webglAvailable()) {
				status = 'nowebgl';
				return;
			}
			try {
				instance = mod.createHall(canvas, {
					frescoes,
					base,
					era,
					onProgress: (p) => (progress = p),
					onReady: (info) => {
						usedModel = info.model;
						status = 'ready';
					}
				});
			} catch (err) {
				console.warn('[sistine] the 3D hall could not start', err);
				status = 'nowebgl';
				return;
			}
			instance.onFocusChange((id) => {
				if (focused !== id) focused = id;
			});
			instance.onEraChange((e) => {
				if (era !== e) era = e;
			});
			instance.onPick((id) => onpick?.(id));
			instance.onHover((h) => (hover = h));
			observer = new ResizeObserver(() => instance?.resize());
			observer.observe(container);
			hall = instance;
		})();

		return () => {
			disposed = true;
			observer?.disconnect();
			instance?.dispose();
			hall = null;
		};
	});

	$effect(() => {
		const id = focused;
		if (hall && hall.focused !== id) hall.focus(id);
	});

	$effect(() => {
		const e = era;
		if (hall && hall.era !== e) hall.setEra(e);
	});

	$effect(() => {
		const next = { cycle: cycle || null, artist: artist || null };
		hall?.setFilter(next);
	});

	function close() {
		focused = null;
		canvas?.focus({ preventScroll: true });
	}

	function onCardKey(e) {
		if (e.key === 'Escape') close();
	}
</script>

<div class="hall" bind:this={container}>
	<canvas
		bind:this={canvas}
		tabindex="0"
		aria-label="A walk-in model of the Sistine Chapel. Drag to look around, use the arrow keys or W A S D to walk, click a painting to see it."
	></canvas>

	{#if status === 'loading'}
		<div class="veil" role="status" aria-live="polite">
			<p class="veil-title">Entering the chapel</p>
			<div class="bar" aria-hidden="true"><span style="width: {Math.round(progress * 100)}%"></span></div>
			<p class="veil-note">{Math.round(progress * 100)} percent</p>
		</div>
	{:else if status === 'nowebgl'}
		<div class="veil" role="status">
			<p class="veil-title">The 3D chapel needs WebGL</p>
			<p class="veil-note">
				This browser cannot draw it. Every fresco is described below, with its photograph, in the
				order it was painted.
			</p>
		</div>
	{/if}

	{#if status !== 'nowebgl'}
		<div class="top">
			<fieldset class="eras">
				<legend class="sr">Year</legend>
				{#each ERAS as e (e)}
					<label class:on={era === e}>
						<input type="radio" name="sistine-era" value={e} bind:group={era} />
						<span>{e}</span>
					</label>
				{/each}
			</fieldset>
			<p class="caption" aria-live="polite">{CAPTIONS[era]}</p>
		</div>

		<div class="filters" role="group" aria-label="Filter the frescoes">
			<div class="chips">
				<button type="button" class="chip" aria-pressed={!cycle} onclick={() => (cycle = '')}>
					All
				</button>
				{#each Object.entries(CYCLES) as [key, c] (key)}
					<button
						type="button"
						class="chip"
						aria-pressed={cycle === key}
						onclick={() => (cycle = cycle === key ? '' : key)}
					>
						{c.label}
					</button>
				{/each}
			</div>
			<label class="artist">
				<span class="sr">Artist</span>
				<select bind:value={artist}>
					<option value="">Every artist</option>
					{#each artistsHere as [key, a] (key)}
						<option value={key}>{a.name}</option>
					{/each}
				</select>
			</label>
		</div>

		{#if hover && hover.id !== focused}
			<div class="label" style="left: {hover.x}px; top: {hover.y}px" aria-hidden="true">
				{hover.label}
			</div>
		{/if}

		{#if status === 'ready'}
			<p class="hint">
				Drag to look. Click inside, then scroll or use W A S D to walk. Click a painting.
				{#if !usedModel}<span> (Simplified room: the full model did not load.)</span>{/if}
			</p>
		{/if}

		{#if card}
			<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
			<aside class="card" aria-label={card.title} onkeydown={onCardKey}>
				<button type="button" class="close" aria-label="Close" onclick={close}>
					<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
						<path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" fill="none" />
					</svg>
				</button>
				<p class="kicker">{CYCLES[card.cycle]?.label}</p>
				<h2>{card.title}</h2>
				<p class="meta">
					{ARTISTS[card.artist]?.name ?? card.artist}<span class="dot">·</span>{card.date}
				</p>
				<p class="where">{card.where}</p>
				{#if card.reconstruction}<p class="tag">Reconstruction</p>{/if}
				<p class="shows">{card.shows}</p>
				<a class="more" href="#{card.id}">Read more</a>
			</aside>
		{/if}
	{/if}
</div>

<style lang="scss">
	$ink: #f3ece0;
	$muted: rgba(243, 236, 224, 0.68);
	$panel: rgba(18, 14, 10, 0.72);
	$line: rgba(243, 236, 224, 0.16);
	$gold: #d9b26a;
	$serif: var(--serif, 'Instrument Serif', 'Cormorant Garamond', Georgia, serif);
	$sans: var(--sans, 'DM Sans', 'Inter', system-ui, sans-serif);

	.hall {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 420px;
		overflow: hidden;
		background: #15110d;
		color: $ink;
		font-family: $sans;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
		touch-action: none;
		outline: none;

		&:focus-visible {
			box-shadow: inset 0 0 0 2px $gold;
		}
	}

	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	%panel {
		background: $panel;
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		border: 1px solid $line;
		border-radius: 3px;
	}

	%smallcaps {
		font-variant: all-small-caps;
		letter-spacing: 0.08em;
	}

	// The page may style bare elements; the hall's controls set their own.
	button,
	select,
	input {
		font: inherit;
		color: inherit;
		margin: 0;
		width: auto;
		min-width: 0;
		height: auto;
		line-height: 1.3;
		box-shadow: none;
		text-transform: none;
	}

	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	p {
		line-height: 1.4;
	}

	span,
	label,
	legend {
		color: inherit;
	}

	:focus-visible {
		outline: 2px solid $gold;
		outline-offset: 2px;
	}

	.top {
		position: absolute;
		top: 16px;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		max-width: calc(100% - 32px);
		pointer-events: none;

		> * {
			pointer-events: auto;
		}
	}

	.eras {
		@extend %panel;
		display: flex;
		margin: 0;
		padding: 3px;
		border-radius: 999px;

		label {
			position: relative;
			cursor: pointer;
			padding: 6px 16px;
			border-radius: 999px;
			font-family: $serif;
			font-size: 1.05rem;
			color: $muted;
			transition: background 160ms ease, color 160ms ease;

			&.on {
				background: rgba(243, 236, 224, 0.14);
				color: $ink;
			}

			&:has(input:focus-visible) {
				outline: 2px solid $gold;
				outline-offset: 1px;
			}
		}

		input {
			position: absolute;
			opacity: 0;
			inset: 0;
			margin: 0;
			cursor: pointer;
		}
	}

	.caption {
		@extend %panel;
		margin: 0;
		padding: 5px 12px;
		font-size: 0.82rem;
		color: $muted;
		text-align: center;
	}

	.filters {
		position: absolute;
		left: 16px;
		bottom: 16px;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
		max-width: min(560px, calc(100% - 32px));
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
	}

	.chip {
		@extend %panel;
		@extend %smallcaps;
		cursor: pointer;
		padding: 3px 10px;
		border-radius: 999px;
		font-size: 0.86rem;
		color: $muted;

		&:hover {
			color: $ink;
		}

		&[aria-pressed='true'] {
			color: #1a140d;
			background: rgba(243, 236, 224, 0.9);
			border-color: transparent;
		}
	}

	.artist select {
		@extend %panel;
		max-width: 240px;
		padding: 4px 8px;
		font-size: 0.82rem;
		cursor: pointer;

		option {
			color: #1a140d;
		}
	}

	.label {
		@extend %panel;
		@extend %smallcaps;
		position: absolute;
		transform: translate(14px, -50%);
		padding: 2px 9px;
		font-size: 0.9rem;
		white-space: nowrap;
		pointer-events: none;
	}

	.hint {
		position: absolute;
		right: 16px;
		bottom: 16px;
		margin: 0;
		max-width: 260px;
		font-size: 0.74rem;
		color: $muted;
		text-align: right;
		pointer-events: none;
	}

	.card {
		@extend %panel;
		position: absolute;
		top: 16px;
		right: 16px;
		width: min(340px, calc(100% - 32px));
		max-height: calc(100% - 32px);
		overflow-y: auto;
		padding: 18px 20px 20px;

		h2 {
			margin: 2px 28px 6px 0;
			font-family: $serif;
			font-weight: 400;
			font-size: 1.45rem;
			line-height: 1.15;
			color: $ink;
			letter-spacing: 0;
		}
	}

	.close {
		position: absolute;
		top: 10px;
		right: 10px;
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		padding: 0;
		border: 1px solid $line;
		border-radius: 50%;
		background: transparent;
		cursor: pointer;
		color: $muted;

		&:hover {
			color: $ink;
		}
	}

	.kicker,
	.where {
		@extend %smallcaps;
		margin: 0;
		font-size: 0.82rem;
		color: $muted;
	}

	.meta {
		color: $ink;
		margin: 0 0 2px;
		font-size: 0.88rem;
	}

	.dot {
		margin: 0 0.4em;
		color: $muted;
	}

	.tag {
		@extend %smallcaps;
		display: inline-block;
		margin: 10px 0 0;
		padding: 1px 8px;
		border: 1px solid $gold;
		border-radius: 999px;
		color: $gold;
		font-size: 0.8rem;
	}

	.shows {
		margin: 12px 0 14px;
		font-size: 0.9rem;
		line-height: 1.55;
		color: rgba(243, 236, 224, 0.88);
	}

	.more {
		@extend %smallcaps;
		color: $gold;
		font-size: 0.92rem;
		text-decoration: none;
		border-bottom: 1px solid rgba(217, 178, 106, 0.4);

		&:hover {
			border-bottom-color: $gold;
		}
	}

	.veil {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10px;
		padding: 24px;
		text-align: center;
		background: rgba(21, 17, 13, 0.86);
	}

	.veil-title {
		margin: 0;
		font-family: $serif;
		font-size: 1.6rem;
	}

	.veil-note {
		margin: 0;
		max-width: 420px;
		font-size: 0.88rem;
		color: $muted;
	}

	.bar {
		width: 180px;
		height: 2px;
		background: $line;

		span {
			display: block;
			height: 100%;
			background: $gold;
			transition: width 200ms linear;
		}
	}

	@media (max-width: 640px) {
		.card {
			top: auto;
			bottom: 0;
			right: 0;
			left: 0;
			width: auto;
			max-height: 55%;
			border-radius: 3px 3px 0 0;
		}

		.chips {
			flex-wrap: nowrap;
			overflow-x: auto;
			max-width: calc(100vw - 32px);
		}

		.hint {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.eras label,
		.bar span {
			transition: none;
		}
	}
</style>
