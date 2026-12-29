<script>
	/**
	 * Who started or worked at which Tolkien-named firm, across the Thiel circle.
	 * 'f' founded it; 'w' worked there, invested or backed it (the note says which).
	 */
	const FIRMS = [
		{ name: 'Palantir', year: 2003 },
		{ name: 'Founders Fund', year: 2005 },
		{ name: 'Valar', year: 2010 },
		{ name: 'Mithril', year: 2012 },
		{ name: 'Anduril', year: 2017 },
		{ name: 'Narya', year: 2019 },
		{ name: 'Erebor', year: 2025 }
	];

	/** @type {{ name: string, ties: Record<string, ['f' | 'w', string]> }[]} */
	const PEOPLE = [
		{
			name: 'Peter Thiel',
			ties: {
				Palantir: ['f', 'co-founder'],
				'Founders Fund': ['f', 'founder'],
				Valar: ['f', 'co-founder'],
				Mithril: ['f', 'co-founder'],
				Anduril: ['w', 'his Founders Fund seeded it'],
				Narya: ['w', 'investor'],
				Erebor: ['w', 'reported backer']
			}
		},
		{ name: 'Alex Karp', ties: { Palantir: ['f', 'co-founder, chief executive'] } },
		{ name: 'Joe Lonsdale', ties: { Palantir: ['f', 'co-founder'], Erebor: ['f', 'co-founder'] } },
		{
			name: 'Trae Stephens',
			ties: {
				Palantir: ['w', 'early employee'],
				'Founders Fund': ['w', 'partner'],
				Anduril: ['f', 'co-founder']
			}
		},
		{ name: 'Palmer Luckey', ties: { Anduril: ['f', 'founder'], Erebor: ['f', 'co-founder'] } },
		{ name: 'JD Vance', ties: { Mithril: ['w', 'principal'], Narya: ['f', 'co-founder'] } }
	];
</script>

<figure class="circle">
	<div class="scroll">
		<table class="chart">
			<thead>
				<tr>
					<th></th>
					{#each FIRMS as f (f.name)}
						<th scope="col"><span class="firm">{f.name}</span><span class="year">{f.year}</span></th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each PEOPLE as p (p.name)}
					<tr>
						<th scope="row">{p.name}</th>
						{#each FIRMS as f (f.name)}
							{@const tie = p.ties[f.name]}
							<td>
								{#if tie}
									<span class={['dot', tie[0] === 'f' ? 'founded' : 'worked']} title="{p.name}, {f.name}: {tie[1]}"
										><span class="sr">{tie[1]}</span></span
									>
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="legend">
		<span><span class="dot founded"></span> founded it</span>
		<span><span class="dot worked"></span> worked there, or put money in</span>
	</div>
	<figcaption>
		Six people, seven firms. Thiel's Erebor tie is reported, not confirmed by the bank. Founders Fund is
		not a Tolkien name, but it seeded Anduril, so it belongs on the chart.
	</figcaption>
</figure>

<style>
	.circle {
		clear: both;
		margin-inline: auto !important;
		max-width: 760px;
		margin: 2.5rem auto;
	}

	.scroll {
		overflow-x: auto;
	}

	.circle .chart {
		width: 100%;
		margin: 0;
		border-collapse: collapse;
		font-size: 0.84rem;
	}

	.circle .chart th,
	.circle .chart td {
		box-shadow: none;
		font-family: inherit;
		padding: 0.55rem 0.3rem;
		border: 0;
		border-bottom: 1px solid var(--rule);
		background: none;
		text-align: center;
	}

	.circle .chart thead th {
		vertical-align: bottom;
		font-weight: 600;
	}

	.firm,
	.year {
		display: block;
		line-height: 1.25;
	}

	.firm {
		color: var(--ink);
		font-size: 0.8rem;
	}

	.year {
		color: var(--ink-3);
		font-weight: 400;
		font-size: 0.72rem;
	}

	.circle .chart tbody th {
		font-family: inherit;
		font-size: 0.84rem;
		color: var(--ink);
		font-weight: 600;
		white-space: nowrap;
		text-align: left;
	}

	.dot {
		display: inline-block;
		width: 0.85rem;
		height: 0.85rem;
		vertical-align: middle;
		border: 2px solid var(--ink);
		border-radius: 50%;
	}

	.dot.founded {
		background: var(--ink);
	}

	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	.legend {
		display: flex;
		justify-content: center;
		gap: 1.5rem;
		margin: 0.8rem 0 0;
		color: var(--ink-2);
		font-size: 0.8rem;
	}

	.legend .dot {
		width: 0.7rem;
		height: 0.7rem;
		margin-right: 0.3rem;
	}

	.circle figcaption {
		margin-top: 0.6rem;
		color: var(--ink-3);
		font-size: 0.8rem;
		text-align: center;
	}

	@media (max-width: 560px) {
		.circle .chart {
			font-size: 0.78rem;
		}

		.circle .chart th,
		.circle .chart td {
			padding: 0.5rem 0.08rem;
		}

		.circle .chart tbody th {
			width: 4.2rem;
			padding-right: 0.3rem;
			white-space: normal;
			font-size: 0.74rem;
		}

		.firm {
			font-size: 0.6rem;
		}

		.year {
			font-size: 0.58rem;
		}

		.dot {
			width: 0.7rem;
			height: 0.7rem;
		}
	}
</style>
