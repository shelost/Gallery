<script>
	import Atlas from './Atlas.svelte';
	import { formatYear } from './atlas.js';

	/**
	 * Two atlases side by side on one rail of matching stages. Each stage puts both maps at their
	 * own year, and says what happened on each side; a stage one side lacks shows a dash there.
	 * @typedef {{ year: number, label?: string, text: string }} Side
	 * @typedef {{ name: string, left?: Side, right?: Side }} Stage
	 * @type {{
	 *   left: { atlas: import('./atlas.js').Atlas, name: string, places?: string[] },
	 *   right: { atlas: import('./atlas.js').Atlas, name: string, places?: string[] },
	 *   stages: Stage[],
	 *   title?: string,
	 *   caption?: string
	 * }}
	 */
	let { left, right, stages, title, caption } = $props();

	const uid = $props.id();
	let index = $state(0);
	let stage = $derived(stages[index]);

	/** The year a map shows at the current stage: its own, or the nearest earlier stage's. @param {'left' | 'right'} side */
	function yearOf(side) {
		for (let i = index; i >= 0; i--) {
			const year = stages[i][side]?.year;
			if (year !== undefined) return year;
		}
		return (side === 'left' ? left : right).atlas.range.from;
	}

	let leftYear = $derived(yearOf('left'));
	let rightYear = $derived(yearOf('right'));

	/** @param {KeyboardEvent} event */
	function keys(event) {
		const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
		if (!step) return;
		event.preventDefault();
		index = (index + step + stages.length) % stages.length;
		document.getElementById(`${uid}-stage-${index}`)?.focus();
	}
</script>

<figure class="pair">
	<div class="maps">
		{#each [{ side: left, year: leftYear, key: 'left' }, { side: right, year: rightYear, key: 'right' }] as m (m.key)}
			{@const now = stage[/** @type {'left' | 'right'} */ (m.key)]}
			<div class="map">
				<div class="heading">
					<span class="who">{m.side.name}</span>
					<span class="when">{now?.label ?? formatYear(m.year)}</span>
				</div>
				<Atlas
					atlas={m.side.atlas}
					year={m.year}
					places={m.side.places ?? m.side.atlas.highlights}
					label="{m.side.name}, {formatYear(m.year)}"
				/>
				<p class="note" aria-live="polite">{now?.text ?? '—'}</p>
			</div>
		{/each}
	</div>

	<div class="rail" role="tablist" aria-label="Stages" tabindex="-1" onkeydown={keys}>
		{#each stages as s, i (s.name)}
			<button
				type="button"
				role="tab"
				id="{uid}-stage-{i}"
				aria-selected={i === index}
				tabindex={i === index ? 0 : -1}
				class={['stage', i === index && 'on', i < index && 'past']}
				onclick={() => (index = i)}
			>
				<span class="n">{i + 1}</span>
				<span class="name">{s.name}</span>
				<span class="years">
					<span>{s.left ? (s.left.label ?? formatYear(s.left.year)) : '—'}</span>
					<span>{s.right ? (s.right.label ?? formatYear(s.right.year)) : '—'}</span>
				</span>
			</button>
		{/each}
	</div>

	{#if title || caption}
		<figcaption>
			{#if title}<span class="title">{title}</span>{/if}
			{#if caption}<span class="caption">{caption}</span>{/if}
		</figcaption>
	{/if}
</figure>

<style>
	.pair {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		margin: 2rem 0;
		font-family: var(--sans);
		letter-spacing: 0;
	}

	.maps {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.9rem;
	}

	@container (max-width: 640px) {
		.maps {
			grid-template-columns: 1fr;
		}
	}

	.heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.4rem;
		font-size: 0.82rem;
		line-height: 1.3;
	}

	.who {
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink);
	}

	.when {
		font-variant-numeric: tabular-nums;
		color: var(--ink-2);
	}

	.note {
		min-height: 2.6em;
		margin: 0.5rem 0 0;
		font-size: 0.86rem;
		line-height: 1.4;
		color: var(--ink-2);
	}

	.rail {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(7.2rem, 1fr));
		gap: 0.35rem;
		margin-top: 0.9rem;
	}

	.stage {
		display: grid;
		gap: 0.15rem;
		align-content: start;
		padding: 0.5rem 0.6rem;
		border: 1px solid var(--rule);
		border-radius: 10px;
		background: transparent;
		color: var(--ink-2);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition:
			background 200ms var(--ease-out),
			border-color 200ms var(--ease-out),
			color 200ms var(--ease-out);
	}

	@media (hover: hover) {
		.stage:hover {
			border-color: color-mix(in srgb, var(--ink) 35%, transparent);
			color: var(--ink);
		}
	}

	.stage:focus-visible {
		outline: 2px solid #d4890f;
		outline-offset: 2px;
	}

	.stage.on {
		border-color: #d4890f;
		background: color-mix(in srgb, #d4890f 14%, transparent);
		color: var(--ink);
	}

	.n {
		font-size: 0.68rem;
		font-variant-numeric: tabular-nums;
		opacity: 0.6;
	}

	.name {
		font-size: 0.84rem;
		font-weight: 600;
		line-height: 1.2;
	}

	.years {
		display: grid;
		gap: 0.05rem;
		font-size: 0.72rem;
		font-variant-numeric: tabular-nums;
		line-height: 1.3;
		opacity: 0.8;
	}

	figcaption {
		display: grid;
		gap: 0.2rem;
		margin-top: 0.75rem;
		font-size: 0.86rem;
		line-height: 1.45;
		color: var(--ink-2);
	}

	.title {
		font-weight: 600;
		color: var(--ink);
	}

	/* On a narrow column the maps stack, so the stages move above them into one row that
	   scrolls sideways and sticks to the top while both maps go past. */
	@container (max-width: 640px) {
		.rail {
			order: -1;
			position: sticky;
			top: 0;
			z-index: 5;
			display: flex;
			margin: 0 0 0.9rem;
			padding: 0.5rem 0;
			overflow-x: auto;
			overscroll-behavior-x: contain;
			scroll-snap-type: x proximity;
			scrollbar-width: none;
			background: var(--paper, #f6f4ef);
		}

		.rail::-webkit-scrollbar {
			display: none;
		}

		.stage {
			flex: 0 0 auto;
			min-width: 7.4rem;
			scroll-snap-align: start;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.stage {
			transition: none;
		}
	}
</style>
