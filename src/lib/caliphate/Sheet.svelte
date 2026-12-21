<script>
	import { browser } from '$app/environment';
	import { Canvas } from '@threlte/core';
	import { NeutralToneMapping } from 'three';
	import { COASTS, PERIODS, asianBox, captionLabels, periodView } from './sheets.js';
	import FlatView from './FlatView.svelte';
	import FloatLabels from './FloatLabels.svelte';
	import MapModal from './MapModal.svelte';
	import View from './View.svelte';
	import { mapView } from './view.svelte.js';

	/** @type {{ world: import('./sheets.js').World, when: string, origin: number, index: number, t: number }} */
	let { world, when, origin, index, t } = $props();

	const dpr = browser ? Math.min(devicePixelRatio, 2) : 1;
	const frame = $derived(periodView(world, index));
	const names = $derived(captionLabels(world, frame, index));

	/**
	 * The windows this map shows. The antique map is one. The modern map always keeps an Asian
	 * pane and an American pane mounted; a moment that needs one side slides the other shut, and
	 * a moment that needs both opens them side by side, so nothing is ever rebuilt mid-story.
	 */
	const panes = $derived.by(() => {
		if (world.mode !== 'pacific') return [{ id: 'main', frame, grow: 1 }];
		const east = frame ? asianBox(frame) : true;
		return [
			{ id: 'asia', frame: frame && east ? frame : COASTS.asia, grow: !frame || east ? 1 : 0 },
			{ id: 'america', frame: frame && !east ? frame : COASTS.america, grow: !frame || !east ? 1 : 0 }
		];
	});

	/** @type {Record<string, import('./window.js').Pin[]>} */
	let pins = $state.raw({});

	/** @type {HTMLButtonElement | undefined} */
	let stage = $state();
	/** @type {import('./window.js').MapSpec | null} */
	let opened = $state(null);

	function expand() {
		opened = { world, period: index, from: origin !== index ? origin : Math.max(0, index - 1) };
	}
</script>

<figure>
	<figcaption>
		<span>{world.title}</span>
		<time>{when}</time>
	</figcaption>
	{#if names.length}
		<p class="places" aria-hidden="true">
			{[...names.map((item) => item.text), world.holy.name].join(' · ')}
		</p>
	{/if}
	<button
		type="button"
		class="stage"
		aria-label="Expand map: {world.title}, {when}"
		{@attach (node) => {
			stage = node;
		}}
		onclick={expand}
	>
		{#if browser}
			<div class="panes">
				{#each panes as pane (pane.id)}
					<div class="pane" style:flex-grow={pane.grow}>
						{#if mapView.relief}
							<Canvas toneMapping={NeutralToneMapping} {dpr}>
								<View
									{world}
									{origin}
									{index}
									{t}
									frame={pane.frame}
									onpins={(next) => {
										pins = { ...pins, [pane.id]: next };
									}}
								/>
							</Canvas>
						{:else}
							<FlatView
								{world}
								{origin}
								{index}
								{t}
								frame={pane.frame}
								onpins={(next) => {
									pins = { ...pins, [pane.id]: next };
								}}
							/>
						{/if}
						<FloatLabels pins={pins[pane.id] ?? []} />
					</div>
				{/each}
			</div>
		{/if}
	</button>
</figure>

{#if opened && stage}
	<MapModal
		map={opened}
		source={stage}
		label="{world.title}: {PERIODS[opened.period ?? 0].title}, {when}"
		onclose={() => (opened = null)}
	/>
{/if}

<style>
	figure {
		margin: 0;
		min-width: 0;
	}

	figcaption {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.2rem;
		color: var(--ink-3, #6d6860);
		font-size: 0.78rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	figcaption span {
		color: var(--ink, #1c1b18);
		font-weight: 550;
	}

	.places {
		margin: 0 0 0.35rem;
		color: var(--ink-3, #6d6860);
		font-size: 0.72rem;
		letter-spacing: 0.03em;
	}

	.stage {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 1;
		padding: 0;
		border: 0;
		overflow: hidden;
		border-radius: 12px;
		background: #9cb7d1;
		cursor: zoom-in;
	}

	.panes {
		display: flex;
		width: 100%;
		height: 100%;
	}

	.pane {
		position: relative;
		flex: 0 1 0;
		min-width: 0;
		overflow: hidden;
		transition: flex-grow 1.2s cubic-bezier(0.65, 0, 0.35, 1);
	}

	.pane + .pane::before {
		content: '';
		position: absolute;
		z-index: 3;
		inset: 0 auto 0 0;
		width: 3px;
		background: #1c1b18;
		pointer-events: none;
	}

	.stage :global(canvas) {
		display: block;
		width: 100% !important;
		height: 100% !important;
	}

	@media (prefers-reduced-motion: reduce) {
		.pane {
			transition: none;
		}
	}
</style>
