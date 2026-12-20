<script>
	import { CULTURE, EPICS } from './compare.js';

	/** @type {{ table: 'epics' | 'culture' }} */
	let { table } = $props();

	const data = $derived(table === 'epics' ? EPICS : CULTURE);

	/** Cells are plain text with *italic* titles; everything else is escaped. */
	const html = (/** @type {string} */ text) =>
		text
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/\*([^*]+)\*/g, '<em>$1</em>');
</script>

<div class="compare" style:--n={data.columns.length}>
	<div class="row names" aria-hidden="true">
		<span></span>
		{#each data.columns as column (column.name)}
			<span class="name" style:--c={column.color}>{column.name}</span>
		{/each}
	</div>
	{#each data.rows as row (row.theme)}
		<div class="row">
			<span class="theme">{row.theme}</span>
			{#each row.cells as cell, i (i)}
				<span class="cell" style:--c={data.columns[i].color}>
					<span class="who">{data.columns[i].name}</span>
					{@html html(cell)}
				</span>
			{/each}
		</div>
	{/each}
</div>

<style>
	.compare {
		max-width: 860px;
		margin: 2rem auto 2.5rem;
		font-size: 0.9rem;
		line-height: 1.5;
	}

	.row {
		display: grid;
		grid-template-columns: 9.5rem repeat(var(--n), minmax(0, 1fr));
		gap: 0 1.5rem;
		padding: 0.85rem 0;
		border-bottom: 1px solid var(--rule);
	}

	.names {
		padding-bottom: 0.5rem;
		border-bottom-color: var(--ink-3);
	}

	.name {
		color: var(--c);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.2rem;
		font-style: italic;
	}

	.theme {
		color: var(--ink-3);
		font-size: 0.78rem;
		line-height: 1.35;
		padding-top: 0.15rem;
	}

	.cell {
		color: var(--ink);
	}

	.cell :global(em) {
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.05em;
	}

	.who {
		display: none;
	}

	/* On a phone the columns stack under each theme, each named in its own colour. */
	@media (max-width: 640px) {
		.names {
			display: none;
		}

		.row {
			grid-template-columns: 1fr;
			gap: 0.45rem;
		}

		.theme {
			color: var(--ink);
			font-size: 0.82rem;
			font-weight: 600;
		}

		.who {
			display: block;
			color: var(--c);
			font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
			font-style: italic;
		}
	}
</style>
