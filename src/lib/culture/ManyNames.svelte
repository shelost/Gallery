<script>
	/** Kim Yongsu's names in King for All: what the record says beside what the story adds, kept in separate columns. */
	import { YONGSU } from './names.js';
	import Seal from './Seal.svelte';
</script>

<figure class="many">
	<div class="row cols">
		<span>Name</span>
		<span>In the record</span>
		<span>In King for All</span>
	</div>
	{#each YONGSU as n (n.name)}
		<div class="row">
			<span class="name">
				<span class="roman">{n.name}</span>
				<span class="forms"><span lang="ko">{n.ko}</span>{#if n.hanja} <span class="hanja" lang="zh-Hant">{n.hanja}</span>{/if}</span>
				<span class="layer">{n.layer}</span>
			</span>
			<span class="record"><Seal truth={/** @type {any} */ (n.truth)} /> <span>{n.record}</span></span>
			<span class="story"><Seal truth="invention" /> <span>{n.story}</span></span>
		</div>
	{/each}
	<figcaption>One man, five names. Each name in King for All carries a seal for how much of it is history: the left column is the sources, the right is the story.</figcaption>
</figure>

<style>
	.many {
		max-width: 900px;
		margin: 2rem auto 2.5rem;
	}

	.many .row {
		display: grid;
		grid-template-columns: 11rem 1fr 1fr;
		gap: 0.4rem 1.2rem;
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--rule);
	}

	.many .cols {
		padding-top: 0;
		border-bottom: 2px solid var(--ink-3);
		color: var(--ink-3);
		font-size: 0.72rem;
		letter-spacing: 0.03em;
		text-transform: uppercase;
	}

	.many .name {
		display: flex;
		flex-direction: column;
	}

	.many .roman {
		color: var(--ink);
		font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		font-size: 1.12rem;
	}

	.many .forms {
		color: var(--ink-2);
		font-size: 0.9rem;
	}

	.many .hanja {
		font-family: 'Songti TC', 'Songti SC', 'Noto Serif CJK TC', serif;
	}

	.many .layer {
		color: var(--ink-3);
		font-size: 0.74rem;
	}

	.many .record,
	.many .story {
		display: flex;
		gap: 0.45rem;
		align-items: flex-start;
		font-size: 0.86rem;
		line-height: 1.45;
	}

	.many .record {
		color: var(--ink);
	}

	.many .story {
		color: var(--ink-2);
	}

	.many figcaption {
		margin-top: 0.8rem;
		color: var(--ink-3);
		font-size: 0.8rem;
		line-height: 1.5;
	}

	@media (max-width: 680px) {
		.many .row {
			grid-template-columns: 1fr;
		}

		.many .cols {
			display: none;
		}
	}
</style>
