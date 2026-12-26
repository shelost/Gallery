<script>
	/**
	 * Three movements side by side, each a picture, a name, what kind it was and a line on it.
	 * The words are the original page's, with its inline markup, so they come in as HTML.
	 * @type {{ items: { src: string, alt: string, title: string, href?: string | null, kind: string, text: string, sub?: string }[] }}
	 */
	let { items } = $props();
</script>

<div class="panels notoc">
	{#each items as item (item.src)}
		<div class="item">
			<img src={item.src} alt={item.alt} width="520" height="520" loading="lazy" decoding="async" />
			<div class="expo">
				<h4>
					{#if item.href}
						<a href={item.href} target="_blank" rel="noopener">{@html item.title}</a>
					{:else}
						{@html item.title}
					{/if}
				</h4>
				<div class="kind">{item.kind}</div>
				<div class="text">{@html item.text}</div>
				{#if item.sub}<div class="sub">{@html item.sub}</div>{/if}
			</div>
		</div>
	{/each}
</div>

<style>
	.panels {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.25rem;
		margin: 2.25rem 0 2.5rem;
	}

	.item {
		min-width: 0;
	}

	.item img {
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		object-fit: cover;
		margin: 0 0 0.9rem !important;
		border-radius: 14px !important;
	}

	h4 {
		margin: 0 0 0.25rem !important;
		font-size: 16px !important;
		font-weight: 550 !important;
		line-height: 1.3;
	}

	h4 :global(i) {
		color: var(--ink-3);
		font-weight: 400;
	}

	.kind {
		margin-bottom: 0.5rem;
		color: var(--ink-3);
		font-size: 13px;
		font-style: italic;
	}

	.text {
		font-size: 14.5px;
		line-height: 1.5;
	}

	/* Longer panels carry paragraphs, and a break before what the companies do today. */
	.text :global(p) {
		margin: 0 0 0.5rem !important;
	}

	.text :global(.br) {
		width: 2rem;
		margin: 0.75rem 0;
		border-top: 1px solid var(--rule);
	}

	.sub {
		margin-top: 0.6rem;
		color: var(--ink-3);
		font-size: 13px;
	}

	@media (max-width: 640px) {
		.panels {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.5rem;
		}

		/* A thumbnail beside the words, so three panels don't fill three screens. */
		.item {
			display: grid;
			grid-template-columns: 6.5rem minmax(0, 1fr);
			gap: 0.9rem;
			align-items: start;
		}

		.item img {
			margin: 0 !important;
			border-radius: 10px !important;
		}
	}
</style>
