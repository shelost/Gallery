<script>
	/** One of the essay's predictions, set apart from the history around it.
	 * @type {{ children: import('svelte').Snippet }} */
	let { children } = $props();
</script>

<p class="prediction">{@render children()}</p>

<style>
	.prediction {
		margin-block: 2rem !important;
		padding: 1rem 1.25rem;
		border-radius: 14px;
		background: color-mix(in srgb, var(--accent) 9%, var(--paper));
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 25%, transparent);
		color: var(--ink) !important;
	}
</style>
