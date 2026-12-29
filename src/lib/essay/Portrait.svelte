<script>
	/**
	 * A small portrait beside the paragraph about that person.
	 * @type {{ children: import('svelte').Snippet, src: string, alt: string, width: number, height: number }}
	 */
	let { children, src, alt, width, height } = $props();
</script>

<div class="portrait">
	<img {src} {alt} {width} {height} loading="lazy" decoding="async" />
	<p>{@render children()}</p>
</div>

<style>
	.portrait {
		display: grid;
		grid-template-columns: 5.5rem minmax(0, 1fr);
		gap: 1.1rem;
		align-items: center;
		max-width: 680px;
		margin: 1.5rem auto;
	}

	img {
		width: 100% !important;
		height: auto !important;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		margin: 0 !important;
		border-radius: 10px !important;
	}

	p {
		margin: 0 !important;
	}
</style>
