<script>
	import {
		AMERICA_COMEBACK_MARKS,
		CHINA_STEAMROLL_MARKS,
		DUAL_600_MARKS,
		HERACLIUS_MARKS,
		TODAY_EAST_ASIA_MARKS,
		WAR_620_MARKS
	} from './empire.js';
	import Inset from './Inset.svelte';
	import { MARCH_AMERICA_BACK, MARCH_CHINA_WAR, MARCH_HERACLIUS, MARCH_PERSIA_WAR } from './marches.js';
	import { scrub } from './scrub.js';
	import { COASTS, antique, modern } from './sheets.js';

	const FRAME = { lon0: 18, lon1: 62, lat0: 20, lat1: 46 };

	/**
	 * Year-by-year border change. A move always starts from the border on screen, so stepping
	 * forward, back, or across several years never jumps. `spread` is the way the armies moved
	 * into a step: Persia west into Rome, Heraclius east into Persia. Stepping back runs it in
	 * reverse, and the marches only play going forward.
	 * @typedef {{ marks: import('./empire.js').Region[], spread?: import('./sheets.js').Heading, marches?: import('./marches.js').March[] }} Side
	 * @type {{ year: number, modernWhen: string, line: string, antique: Side, modern: Side }[]}
	 */
	const STEPS = [
		{
			year: 602,
			modernWhen: 'today',
			line: 'The border when the war starts, with client states between the two powers.',
			antique: { marks: DUAL_600_MARKS },
			modern: { marks: TODAY_EAST_ASIA_MARKS }
		},
		{
			year: 614,
			modernWhen: 'the first island',
			line: 'Persia takes Jerusalem. In the story, China pulls the first island chain into its orbit.',
			antique: { marks: WAR_620_MARKS, spread: 'west', marches: MARCH_PERSIA_WAR },
			modern: { marks: CHINA_STEAMROLL_MARKS, spread: 'east', marches: MARCH_CHINA_WAR }
		},
		{
			year: 620,
			modernWhen: 'the steamroll',
			line: 'Persia holds Egypt, and the island chain leans toward China. At this point it looks like the other side has lost.',
			antique: { marks: WAR_620_MARKS },
			modern: { marks: CHINA_STEAMROLL_MARKS }
		},
		{
			year: 627,
			modernWhen: 'the comeback',
			line: 'Heraclius pushes into Mesopotamia, and America wins its allies back.',
			antique: { marks: HERACLIUS_MARKS, spread: 'east', marches: MARCH_HERACLIUS },
			modern: { marks: AMERICA_COMEBACK_MARKS, spread: 'west', marches: MARCH_AMERICA_BACK }
		},
		{
			year: 628,
			modernWhen: 'the settled border',
			line: 'Both sides agree to the old border, and the map looks like 602 again.',
			antique: { marks: DUAL_600_MARKS, spread: 'west' },
			modern: { marks: AMERICA_COMEBACK_MARKS }
		}
	];

	/** @type {Record<string, import('./sheets.js').Heading>} */
	const BACK = {
		north: 'south',
		south: 'north',
		east: 'west',
		west: 'east',
		northeast: 'southwest',
		southwest: 'northeast',
		northwest: 'southeast',
		southeast: 'northwest'
	};
	/** One move: short, with no pause before it, so a scroll feels answered at once. */
	const MOVE = { duration: 1500, hold: 0 };
	const SETTLE = 1500;

	let index = $state(0);
	let previous = $state(0);
	const step = $derived(STEPS[index]);

	/** @param {number} next */
	function go(next) {
		if (next === index) return;
		previous = index;
		index = next;
	}

	/**
	 * The change from the step on screen to the one asked for, on one side of the comparison.
	 * @param {'antique' | 'modern'} side
	 */
	function change(side) {
		const to = STEPS[index][side];
		const from = STEPS[previous][side];
		const forward = index > previous;
		return {
			marks: to.marks,
			fromMarks: from.marks,
			spread: forward ? to.spread : from.spread && BACK[from.spread],
			marches: forward && index - previous === 1 ? to.marches : undefined,
			...MOVE
		};
	}

	const antiqueMove = $derived(change('antique'));
	const modernMove = $derived(change('modern'));
</script>

<section
	class="war"
	{@attach (node) => scrub(node, { index: () => index, count: STEPS.length, settle: SETTLE, go })}
>
	<div class="row">
		<article>
			<Inset
				map={{
					world: antique,
					star: false,
					...antiqueMove,
					focus: ['persia', 'romeEast'],
					frame: FRAME,
					autoplay: false
				}}
				label="Rome and Persia, {step.year}"
			/>
			<span class="tag">Rome and Persia</span>
		</article>
		<div class="stack">
			<article>
				<Inset
					half
					map={{
						world: modern,
						star: false,
						keepFrame: true,
						...modernMove,
						focus: ['persia', 'romeEast'],
						frame: COASTS.asia,
						autoplay: false
					}}
					label="East Asia, {step.modernWhen}"
				/>
				<span class="tag">East Asia</span>
			</article>
			<article>
				<Inset
					half
					map={{
						world: modern,
						star: false,
						keepFrame: true,
						...modernMove,
						marches: undefined,
						focus: ['romeEast'],
						frame: COASTS.america,
						autoplay: false
					}}
					label="The American west coast, {step.modernWhen}"
				/>
				<span class="tag">West coast</span>
			</article>
		</div>
	</div>

	<footer>
		<div class="rail" role="group" aria-label="Year by year">
			{#each STEPS as item, i (item.year)}
				<button type="button" aria-pressed={i === index} onclick={() => go(i)}>
					{item.year}
				</button>
			{/each}
		</div>
		<p class="line">{step.line}</p>
		<p class="hint"><span class="gold">Gold</span> advances. <span class="red">Red</span> pushes back. Scroll to move the year.</p>
	</footer>
</section>

<style>
	.war {
		margin: 0.75rem 0 1.25rem;
	}

	.row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.7rem;
		align-items: stretch;
	}

	article {
		position: relative;
		min-width: 0;
	}

	.stack {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.4rem;
		height: 0;
		min-height: 100%;
		min-width: 0;
	}

	.stack article {
		min-height: 0;
	}

	.tag {
		position: absolute;
		z-index: 2;
		left: 0.55rem;
		bottom: 0.45rem;
		color: #f6f4ef;
		font-size: 0.66rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-shadow: 0 1px 2px rgba(20, 16, 12, 0.55);
		pointer-events: none;
	}

	footer {
		margin-top: 0.85rem;
	}

	.rail {
		display: flex;
		justify-content: center;
		gap: 0.35rem;
	}

	.rail button {
		padding: 0.2rem 0.55rem;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--ink-3, #6d6860);
		cursor: pointer;
		font: inherit;
		font-size: 0.72rem;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.04em;
	}

	.rail button[aria-pressed='true'] {
		background: var(--ink, #1c1b18);
		color: var(--paper, #f6f4ef);
	}

	.line {
		margin: 0.55rem 0 0.2rem;
		font-family: Iowan Old Style, Palatino, Georgia, serif;
		font-size: 1.02rem;
		font-style: italic;
		text-align: center;
	}

	.hint {
		margin: 0;
		color: var(--ink-3, #6d6860);
		font-size: 0.72rem;
		letter-spacing: 0.02em;
		text-align: center;
	}

	.gold {
		color: #8a5a12;
	}

	.red {
		color: #8e1028;
	}

	@media (max-width: 720px) {
		.row {
			grid-template-columns: 1fr;
		}

		.stack {
			aspect-ratio: 1;
		}
	}
</style>
