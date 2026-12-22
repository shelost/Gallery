<script>
	/** For each wave, a bar split by the kinds of hero it exported: the drift from gods to pop stars. */
	import { WAVES, KINDS } from './waves.js';

	const rows = WAVES.map((w) => ({
		w,
		total: w.heroes.length,
		parts: KINDS.map((k) => ({ k, n: w.heroes.filter((h) => h.kind === k.id).length })).filter((p) => p.n)
	}));
</script>

<figure class="mix">
	<div class="legend">
		{#each KINDS as k (k.id)}
			<span class="lg" title={k.note}><span class="swatch" style="background: {k.color}"></span>{k.name}</span>
		{/each}
	</div>
	<div class="rows">
		{#each rows as r (r.w.id)}
			<span class="wname" style="color: {r.w.color}">{r.w.n}. {r.w.name}</span>
			<span class="bar">
				{#each r.parts as p (p.k.id)}
					<span class="seg" style="flex: {p.n}; background: {p.k.color}" title="{p.k.name}: {p.n} of {r.total}">{p.n}</span>
				{/each}
			</span>
		{/each}
	</div>
	<figcaption>
		The heroes in this essay, counted by kind. The early waves exported gods, prophets and philosophers. The latest export singers, shows and games.
	</figcaption>
</figure>

<style>
	.mix {
		max-width: 860px;
		margin: 2rem auto 2.5rem;
	}

	.mix .legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1rem;
		margin-bottom: 0.9rem;
		color: var(--ink-2);
		font-size: 0.78rem;
	}

	.mix .lg {
		display: inline-flex;
		gap: 0.35rem;
		align-items: center;
	}

	.mix .swatch {
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 3px;
	}

	.mix .rows {
		display: grid;
		grid-template-columns: 8rem 1fr;
		gap: 0.4rem 0.8rem;
		align-items: center;
	}

	.mix .wname {
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 0.98rem;
	}

	.mix .bar {
		display: flex;
		gap: 2px;
		height: 1.5rem;
	}

	.mix .seg {
		display: grid;
		place-items: center;
		min-width: 0;
		border-radius: 4px;
		color: #fff;
		font-size: 0.7rem;
		font-variant-numeric: tabular-nums;
	}
</style>
