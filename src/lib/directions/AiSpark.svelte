<script>
	/** A four-pointed spark marking work made with AI. @type {{ label?: string }} */
	let { label = 'AI assisted' } = $props();
</script>

<svg class="spark" viewBox="0 0 16 16" role="img" aria-label={label}>
	<title>{label}</title>
	<path d="M8 1c.4 3.4 2.6 5.6 6 6v.1c-3.4.4-5.6 2.6-6 6h-.1c-.4-3.4-2.6-5.6-6-6V7c3.4-.4 5.6-2.6 6-6H8Z" />
</svg>

<style>
	.spark {
		display: inline-block;
		width: 0.8em;
		height: 0.8em;
		fill: var(--accent);
		vertical-align: 0.05em;
		flex: none;
	}
</style>
