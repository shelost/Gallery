<script>
	/**
	 * Two subjects compared row by row: a header row of the two, then for each stage a
	 * subtitle and a row of two cells. The markup inside is the original pages', kept as
	 * written. On a phone the two sides stack, each labelled with `left` or `right`.
	 * @type {{ children: import('svelte').Snippet, left: string, right: string }}
	 */
	let { children, left, right } = $props();
</script>

<div class="versus notoc" style:--left={JSON.stringify(left)} style:--right={JSON.stringify(right)}>
	{@render children()}
</div>

<style>
	.versus {
		margin: 3rem 0;
	}

	.versus :global(.table) {
		display: flex;
		flex-direction: column;
	}

	.versus :global(.row) {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;
	}

	.versus :global(.cell) {
		min-width: 0;
		display: flex;
		flex-direction: column;
		padding: 1.25rem 1.35rem 1.35rem;
		border-radius: 16px;
		background: var(--paper-2);
		box-shadow: 0 0 0 1px var(--rule);
	}

	/* The two flags and names on top. */
	.versus :global(.row.header .cell) {
		align-items: center;
		padding: 1.5rem 1rem 1.25rem;
		text-align: center;
	}

	.versus :global(.row.header img) {
		width: auto;
		height: 56px;
		margin: 0 0 0.9rem !important;
		border-radius: 6px !important;
		box-shadow: 0 0 0 1px var(--rule) !important;
	}

	/* A picture banner instead of a flag. */
	.versus :global(.row.header img.banner) {
		width: 100%;
		height: auto;
		aspect-ratio: 800 / 440;
		object-fit: cover;
		border-radius: 10px !important;
	}

	.versus :global(.row.header h2) {
		margin: 0;
		font-size: 21px;
	}

	.versus :global(.row.header h4) {
		margin: 0.3rem 0 0;
		color: var(--ink-3);
		font-size: 14px;
		font-weight: 400;
		font-variant-numeric: tabular-nums;
	}

	/* Each stage, between the rows. */
	.versus :global(.subtitle) {
		margin: 2.75rem 0 1.1rem;
		text-align: center;
	}

	.versus :global(.subtitle h4) {
		margin: 0;
		font-size: 19px;
		font-weight: 550;
		letter-spacing: -0.025em;
	}

	.versus :global(.subtitle h5) {
		margin: 0.3rem 0 0;
		color: var(--ink-3);
		font-size: 15px;
		font-style: italic;
		font-weight: 400;
	}

	.versus :global(.cell_title) {
		margin: 0 0 0.85rem;
		font-size: 17px;
		font-weight: 550;
	}

	.versus :global(.cell_title i) {
		color: var(--ink-3);
		font-weight: 400;
	}

	.versus :global(.cell p) {
		margin: 0 0 0.7rem;
		font-size: 15px;
		line-height: 1.55;
	}

	.versus :global(.quote) {
		margin: 0 0 1rem;
		padding: 0.1rem 0 0.1rem 0.9rem;
		border-left: 2px solid var(--accent);
	}

	.versus :global(.quote p) {
		margin: 0 0 0.45rem;
		color: var(--ink);
		font-style: italic;
	}

	.versus :global(.quote h4) {
		margin: 0;
		color: var(--ink-3);
		font-size: 13px;
		font-weight: 450;
		letter-spacing: 0;
	}

	.versus :global(.quote h4::before) {
		content: '— ';
	}

	.versus :global(.timeline) {
		margin: 0.25rem 0 0.7rem;
		padding-left: 0.9rem;
		border-left: 1px dashed var(--rule);
	}

	.versus :global(.timeline span) {
		color: var(--ink);
		font-weight: 550;
		font-variant-numeric: tabular-nums;
	}

	.versus :global(.cell u) {
		text-decoration-color: var(--accent);
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}

	.versus :global(.cell > img) {
		/* Pinned to the bottom of the cell, so the pictures in a row line up. */
		width: 100%;
		height: auto;
		aspect-ratio: 800 / 440;
		object-fit: cover;
		margin: auto 0 0 !important;
		border-radius: 12px !important;
		box-shadow: 0 0 0 1px var(--rule) !important;
	}

	/* Room between the words and the picture pinned under them. */
	.versus :global(.cell > :nth-last-child(2)) {
		margin-bottom: 1.1rem;
	}

	@media (max-width: 640px) {
		.versus :global(.row:not(.header)) {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.75rem;
		}

		.versus :global(.row.header) {
			gap: 0.6rem;
		}

		.versus :global(.row.header img:not(.banner)) {
			height: 40px;
		}

		.versus :global(.row.header h2) {
			font-size: 17px;
		}

		/* Stacked, each side says which it is. */
		.versus :global(.row:not(.header) .cell::before) {
			margin-bottom: 0.6rem;
			color: var(--ink-3);
			font-size: 11px;
			font-weight: 500;
			letter-spacing: 0.06em;
			text-transform: uppercase;
		}

		.versus :global(.row:not(.header) .cell:first-child::before) {
			content: var(--left);
		}

		.versus :global(.row:not(.header) .cell:last-child::before) {
			content: var(--right);
		}
	}
</style>
