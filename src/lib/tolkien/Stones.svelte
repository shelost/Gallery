<script>
	/** The three palantíri that matter in the War of the Ring: who held each, and what Sauron did through it. From the book, not the films. */
	const SIDES = [
		{
			stone: 'The Orthanc-stone',
			place: 'Isengard',
			users: [
				['Saruman', 'looks often, and is drawn into Sauron’s service'],
				['Pippin', 'steals one look, and is seen by the Eye at once'],
				['Aragorn', 'wrenches it to his own will, and shows Sauron the reforged sword']
			]
		},
		{
			stone: 'The Anor-stone',
			place: 'Minas Tirith',
			users: [['Denethor', 'sees only what Sauron lets him see, despairs, and burns himself alive']]
		}
	];
</script>

<figure class="stones">
	<div class="map">
		<div class="side">
			<div class="stone">{SIDES[0].stone}</div>
			<div class="place">{SIDES[0].place}</div>
			<div>
				{#each SIDES[0].users as [who, what] (who)}
					<div class="item"><b>{who}</b> {what}</div>
				{/each}
			</div>
		</div>

		<div class="link left" aria-hidden="true"><span></span></div>

		<div class="eye">
			<svg viewBox="0 0 48 48" aria-hidden="true">
				<path d="M4 24 q20 -18 40 0 q-20 18 -40 0 z" />
				<path d="M24 14 q-3 10 0 20 q3 -10 0 -20 z" />
			</svg>
			<div class="stone">The Ithil-stone</div>
			<div class="place">Barad-dûr</div>
			<div class="holder"><b>Sauron</b> holds it, and chooses what the others see</div>
		</div>

		<div class="link right" aria-hidden="true"><span></span></div>

		<div class="side">
			<div class="stone">{SIDES[1].stone}</div>
			<div class="place">{SIDES[1].place}</div>
			<div>
				{#each SIDES[1].users as [who, what] (who)}
					<div class="item"><b>{who}</b> {what}</div>
				{/each}
			</div>
		</div>
	</div>
	<figcaption>
		Seven seeing-stones came to Middle-earth. By the War of the Ring, these three were the ones in use,
		and every line between them ran through Sauron’s stone.
	</figcaption>
</figure>

<style>
	.stones {
		clear: both;
		margin-inline: auto !important;
		max-width: 860px;
		margin: 2.5rem auto;
	}

	.map {
		display: grid;
		grid-template-columns: 1fr 2.5rem 0.9fr 2.5rem 1fr;
		align-items: center;
	}

	.side,
	.eye {
		padding: 1rem 1.1rem;
		border: 1px solid var(--rule);
		border-radius: 14px;
	}

	.eye {
		text-align: center;
		background: var(--paper-2, transparent);
	}

	.eye svg {
		width: 2.6rem;
		height: 2.6rem;
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
		stroke-linejoin: round;
	}

	.stones .map div {
		margin: 0;
		line-height: 1.4;
	}

	.stone {
		color: var(--ink);
		font-weight: 600;
		font-size: 0.95rem;
	}

	.place {
		margin-bottom: 0.6rem !important;
		color: var(--ink-3);
		font-size: 0.78rem;
	}

	.holder,
	.stones .item {
		color: var(--ink-2);
		font-size: 0.84rem;
		line-height: 1.4;
	}

	.stones .map .item {
		margin: 0 0 0.45rem;
	}

	.stones b {
		color: var(--ink);
		font-weight: 600;
	}

	.link span {
		display: block;
		height: 0;
		border-top: 1.5px dashed var(--ink-3);
	}

	.stones figcaption {
		margin-top: 0.9rem;
		color: var(--ink-3);
		font-size: 0.8rem;
		text-align: center;
	}

	@media (max-width: 700px) {
		.map {
			grid-template-columns: 1fr;
		}

		.eye {
			order: -1;
		}

		.link {
			height: 1.4rem;
		}

		.link span {
			width: 0;
			height: 100%;
			margin: 0 auto;
			border-top: 0;
			border-left: 1.5px dashed var(--ink-3);
		}

		.link.right {
			order: -1;
		}

		/* One line, from Sauron's stone down; the other two stones each hang from it, not from each other. */
		.link.left {
			height: 0.9rem;
			visibility: hidden;
		}
	}
</style>
