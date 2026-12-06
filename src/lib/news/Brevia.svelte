<script>
	import Rich from './Rich.svelte';

	/** @type {{ briefs: any[], lexicon: Map<string, any>, mode: 'local' | 'modern' | 'original', wide?: boolean }} */
	let { briefs, lexicon, mode, wide = false } = $props();
</script>

<aside class="brevia" class:wide>
	<h4>Brevia <span>In brief</span></h4>
	<ul>
		{#each briefs as b, i (i)}
			<li>
				{#if mode === 'original'}
					{b.modern}
				{:else}
					<Rich text={b.headline} {lexicon} modern={mode === 'modern'} />
				{/if}
				<span class="links">
					{#each b.sources.slice(0, 2) as s (s.url)}<a href={s.url} target="_blank" rel="noopener noreferrer" title={s.title}>{s.outlet}&nbsp;↗</a>{/each}
				</span>
			</li>
		{/each}
	</ul>
</aside>

<style>
	.brevia {
		min-width: 0;
	}

	.brevia h4 {
		margin: 0 0 8px;
		font: 700 13px/1 var(--display);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--porphyry);
	}

	.brevia h4 span {
		font: italic 400 14px/1 var(--serif);
		letter-spacing: 0;
		text-transform: none;
		color: var(--ink-soft);
		margin-left: 6px;
	}

	.brevia ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.brevia.wide ul {
		columns: 3 16em;
		column-gap: 32px;
	}

	.brevia li {
		break-inside: avoid;
		padding: 9px 0 10px;
		border-top: 1px solid color-mix(in srgb, var(--rule) 20%, transparent);
		font-size: 16.5px;
		line-height: 1.3;
		font-weight: 600;
		text-wrap: pretty;
	}

	.brevia .links {
		display: inline-flex;
		gap: 8px;
		margin-left: 6px;
		font: 500 11.5px/1 'Inter', system-ui, sans-serif;
		white-space: nowrap;
	}

	.brevia .links a {
		color: var(--ink-soft);
		text-decoration: none;
	}

	.brevia .links a:hover {
		color: var(--porphyry);
		text-decoration: underline;
	}
</style>
