<script>
	/**
	 * A copyrighted picture (a film still, one of Tolkien's own drawings), kept small and set
	 * beside the text, with where it came from under it. Stacks above the text on a phone.
	 * @type {{ src: string, alt: string, caption: string, source: string, width: number, height: number }}
	 */
	let { src, alt, caption, source, width, height } = $props();
</script>

<figure class="still">
	<img {src} {alt} {width} {height} loading="lazy" decoding="async" />
	<figcaption>
		{caption}
		<span class="source">{source}</span>
	</figcaption>
</figure>

<style>
	.still {
		float: right;
		width: 210px;
		margin: 0.4rem 0 1.25rem 1.75rem;
	}

	.still img {
		display: block;
		width: 100%;
		height: auto;
		margin: 0;
		border-radius: 10px;
	}

	.still figcaption {
		margin-top: 0.6rem;
		color: var(--ink-3);
		font-size: 12px;
		line-height: 1.4;
		text-align: left;
	}

	.still .source {
		display: block;
		margin-top: 0.25rem;
		font-size: 11px;
		font-style: italic;
	}

	@media (max-width: 560px) {
		.still {
			float: none;
			width: 190px;
			margin: 1.5rem auto !important;
		}
	}
</style>
