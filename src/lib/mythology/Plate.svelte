<script>
	import { PLATES } from './plates.js';

	/**
	 * One or two King for All concept pictures under one caption.
	 * Two pictures share a row at the same height (each keeps its own shape) and stack on a phone.
	 * Each picture has a small and a large WebP; the browser loads the one the screen needs, when it nears the screen.
	 * @type {{ images: { id: string, alt: string }[], caption?: string }}
	 */
	let { images, caption = '' } = $props();
</script>

<figure class="plate" class:two={images.length > 1}>
	<div class="row">
		{#each images as image (image.id)}
			{@const [w, h] = PLATES[image.id] ?? [1280, 720]}
			<div class="cell" class:tall={h > w} style:flex-grow={w / h}>
				<img
					class="fit"
					src="/blog/mythology/{image.id}.webp"
					srcset="/blog/mythology/{image.id}-sm.webp {Math.round(w / 2)}w, /blog/mythology/{image.id}.webp {w}w"
					sizes={images.length > 1 ? '(max-width: 560px) 100vw, 340px' : '(max-width: 720px) 100vw, 680px'}
					width={w}
					height={h}
					alt={image.alt}
					loading="lazy"
					decoding="async"
				/>
			</div>
		{/each}
	</div>
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
	.plate {
		margin: 2.5rem 0;
	}

	.row {
		display: flex;
		gap: 0.75rem;
		align-items: flex-start;
	}

	.cell {
		flex-basis: 0;
		min-width: 0;
	}

	/* A lone tall picture would fill the whole screen; keep it to a portrait's width. */
	.plate:not(.two) .cell.tall {
		flex: 0 1 26rem;
		margin-inline: auto;
	}

	.cell img {
		display: block;
		width: 100%;
		height: auto;
		margin: 0;
		border-radius: 12px;
		background: var(--rule, #8882);
		box-shadow:
			0 0 0 1px var(--rule),
			0 18px 32px -22px rgba(28, 27, 24, 0.45);
	}

	figcaption {
		max-width: 34rem;
		margin: 0.75rem auto 0;
		color: var(--ink-3);
		font-size: 13px;
		line-height: 1.45;
		text-align: center;
		text-wrap: pretty;
	}

	@media (max-width: 560px) {
		.row {
			flex-direction: column;
		}

		/* Stacked, the row-height trick (flex-grow by shape) would stretch heights instead. */
		.cell {
			flex: none !important;
			width: 100%;
		}

		.plate:not(.two) .cell.tall {
			width: min(100%, 20rem);
			margin-inline: auto;
		}
	}
</style>
