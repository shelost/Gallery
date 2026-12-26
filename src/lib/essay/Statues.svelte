<script>
	/**
	 * An original page's header: two figures either side of a calligraphic mark, over the
	 * essay's Korean title.
	 * @typedef {{ src: string, alt: string, width: number, height: number }} Picture
	 * @type {{ left: Picture, mark: Picture, right: Picture, caption: string }}
	 */
	let { left, mark, right, caption } = $props();
</script>

<figure class="statues notoc">
	<!-- Each figure gets width in proportion to its shape, so both stand the same height. -->
	<div class="stage" style:grid-template-columns="{left.width / left.height}fr auto {right.width / right.height}fr">
		<img {...left} />
		<img class="mark" {...mark} />
		<img {...right} />
	</div>
	<figcaption lang="ko">{caption}</figcaption>
</figure>

<style>
	.statues {
		margin: 2rem 0 2.5rem !important;
	}

	.stage {
		display: grid;
		align-items: end;
		gap: 0.5rem;
		max-width: 560px;
		margin: 0 auto;
		padding: 1.5rem 1.5rem 0;
		border-radius: 18px;
		background: linear-gradient(to bottom, var(--paper-2), color-mix(in srgb, var(--accent) 10%, var(--paper-2)));
		box-shadow: 0 0 0 1px var(--rule);
		overflow: hidden;
	}

	img {
		width: 100% !important;
		height: auto !important;
		margin: 0 !important;
		border-radius: 0 !important;
		box-shadow: none !important;
	}

	/* The character is white in the original; inked here so it reads on paper. */
	.mark {
		width: clamp(3rem, 12vw, 5.5rem) !important;
		align-self: center;
		filter: brightness(0) opacity(0.82);
	}

	figcaption {
		font-size: 14px !important;
		letter-spacing: 0.02em;
	}
</style>
