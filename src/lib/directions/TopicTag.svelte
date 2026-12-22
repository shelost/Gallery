<script>
	/** A quiet pill naming a post's topic, with its icon. @type {{ topic: import('./topics.js').Topic }} */
	let { topic } = $props();
</script>

<span class="topic" title={topic.note}>
	<svg viewBox="0 0 16 16" aria-hidden="true">
		{#each topic.paths as d (d)}<path {d} />{/each}
	</svg>
	{topic.label}
</span>

<style>
	.topic {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		height: 1.25rem;
		padding: 0 0.5rem 0 0.4rem;
		border-radius: 999px;
		background: var(--paper-2);
		color: var(--ink-3);
		font-family: var(--sans);
		font-size: 11px;
		font-weight: 450;
		letter-spacing: 0;
		line-height: 1;
		white-space: nowrap;
		vertical-align: 0.1em;
	}

	svg {
		width: 12px;
		height: 12px;
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
