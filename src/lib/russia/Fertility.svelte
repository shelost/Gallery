<script>
	/** Births per woman, latest year each country has. The neighbours Siberia would lean on have fewer children than Russia. */
	const ROWS = [
		{ name: 'Russia', value: 1.37, year: '2025, estimate', note: 'Vedomosti, from data Rosstat no longer publishes', main: true },
		{ name: 'Japan', value: 1.15, year: '2024', note: 'Ministry of Health' },
		{ name: 'China', value: 1.0, year: '2024, about', note: 'UN and World Bank estimates' },
		{ name: 'South Korea', value: 0.8, year: '2025', note: 'Statistics Korea, preliminary' }
	];
	const MAX = 2.1;
</script>

<figure class="tfr">
	<ul>
		{#each ROWS as r (r.name)}
			<li class:main={r.main}>
				<span class="who">{r.name}</span>
				<span class="track">
					<span class="bar" style="width: {(r.value / MAX) * 100}%"></span>
				</span>
				<span class="val">{r.value.toFixed(2)}</span>
				<span class="src">{r.year}. {r.note}</span>
			</li>
		{/each}
	</ul>
	<p class="line">Replacement is about 2.1, the right edge of each bar.</p>
	<figcaption>Births per woman. Every country Siberia might drift toward is having fewer children than Russia is.</figcaption>
</figure>

<style>
	.tfr {
		max-width: 720px;
		margin: 2rem auto 2.5rem;
	}

	.tfr ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.tfr li {
		display: grid;
		grid-template-columns: 6.5rem 1fr 2.6rem;
		gap: 0.2rem 0.8rem;
		align-items: center;
		margin: 0;
		padding: 0.45rem 0;
	}

	.tfr .who {
		color: var(--ink);
		font-size: 0.9rem;
	}

	.tfr .track {
		height: 0.75rem;
		border-right: 1.5px dashed var(--ink-3);
		background: color-mix(in srgb, var(--ink) 5%, transparent);
	}

	.tfr .bar {
		display: block;
		height: 100%;
		background: var(--ink-3);
	}

	.tfr .main .bar {
		background: #b03a2e;
	}

	.tfr .main .who {
		font-weight: 600;
	}

	.tfr .val {
		color: var(--ink);
		font-variant-numeric: tabular-nums;
		font-size: 0.9rem;
		text-align: right;
	}

	.tfr .src {
		grid-column: 2 / 4;
		color: var(--ink-3);
		font-size: 0.74rem;
	}

	.tfr .line,
	.tfr figcaption {
		margin: 0.6rem 0 0;
		color: var(--ink-3);
		font-size: 0.8rem;
	}
</style>
