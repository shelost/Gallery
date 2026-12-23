<script>
	/** Korean names over two thousand years, oldest first, each tagged with the wave it came from and how sure we are of it. */
	import { WAVES } from './waves.js';
	import { CHAIN, NATIVE, TRUTH } from './names.js';
	import ScriptTile from './ScriptTile.svelte';
	import Seal from './Seal.svelte';

	const byId = /** @type {Record<string, any>} */ (Object.fromEntries(WAVES.map((w) => [w.id, w])));
</script>

<figure class="chain">
	<ol>
		{#each CHAIN as n (n.name)}
			{@const w = n.wave === 'native' ? NATIVE : byId[n.wave]}
			<li style="--wave: {w.color}; --wave-ink: {w.ink}">
				<div class="tile">
					{#if n.wave === 'native'}
						<span class="native" role="img" aria-label="Korean speech" title="Korean speech, before any script">말</span>
					{:else}
						<ScriptTile wave={w} size="2.2rem" />
					{/if}
				</div>
				<div class="body">
					<p class="top">
						<span class="name">{n.name}</span>
						<span class="ko" lang="ko">{n.ko}</span>
						{#if n.hanja}<span class="hanja" lang="zh-Hant">{n.hanja}</span>{/if}
						{#if n.truth}<Seal truth={n.truth} />{/if}
					</p>
					<p class="meta"><span class="layer">{n.layer}</span> · {n.when}</p>
					<p class="means">{n.means}</p>
					<p class="note">{n.note}</p>
				</div>
			</li>
		{/each}
	</ol>
	<figcaption>
		{#each Object.entries(TRUTH) as [id, t] (id)}
			<span class="sealkey"><Seal truth={/** @type {any} */ (id)} /> {t.en}</span>
		{/each}
		<span class="sealkey">No seal: a type of name, not one person.</span>
	</figcaption>
</figure>

<style>
	.chain {
		max-width: 860px;
		margin: 2rem auto 2.5rem;
	}

	.chain ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chain li {
		position: relative;
		display: grid;
		grid-template-columns: 3rem 1fr;
		gap: 0.9rem;
		padding: 0.85rem 0;
		border-bottom: 1px solid var(--rule);
	}

	/* A thread down the tiles, so the names read as one line of descent. */
	.chain li::before {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 1.5rem;
		width: 2px;
		background: color-mix(in srgb, var(--wave) 30%, transparent);
		content: '';
	}

	.chain li:first-child::before {
		top: 1.6rem;
	}

	.chain li:last-child::before {
		bottom: calc(100% - 1.6rem);
	}

	.chain .tile {
		position: relative;
		display: grid;
		justify-items: center;
		padding-top: 0.1rem;
	}

	.chain .native {
		display: grid;
		place-items: center;
		width: 2.2rem;
		height: 2.2rem;
		border: 1.5px dashed var(--wave-ink);
		border-radius: 0.6rem;
		background: var(--paper);
		color: var(--wave-ink);
		font-family: 'AppleMyungjo', 'Nanum Myeongjo', 'Noto Serif CJK KR', serif;
		font-size: 1.25rem;
	}

	.chain .body :where(p) {
		margin: 0;
	}

	.chain .top {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.6rem;
		align-items: baseline;
	}

	.chain .name {
		color: var(--ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.3rem;
	}

	.chain .ko {
		color: var(--wave-ink);
		font-size: 1rem;
	}

	.chain .hanja {
		color: var(--wave-ink);
		font-family: 'Songti TC', 'Songti SC', 'Noto Serif CJK TC', serif;
		font-size: 1.05rem;
	}

	.chain .meta {
		margin-top: 0.1rem;
		color: var(--ink-3);
		font-size: 0.76rem;
	}

	.chain .layer {
		color: var(--wave-ink);
	}

	.chain .means {
		margin-top: 0.35rem;
		color: var(--ink);
		font-size: 0.92rem;
		line-height: 1.45;
	}

	.chain .note {
		margin-top: 0.2rem;
		color: var(--ink-2);
		font-size: 0.84rem;
		line-height: 1.45;
	}

	.chain figcaption {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		gap: 0.4rem 1.1rem;
		margin-top: 0.9rem;
		color: var(--ink-3);
		font-size: 0.76rem;
	}

	.chain .sealkey {
		display: inline-flex;
		gap: 0.35rem;
		align-items: center;
	}
</style>
