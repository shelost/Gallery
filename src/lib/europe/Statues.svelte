<!--
	The original page's header: a terracotta warrior and a bust of Voltaire, either side of
	the character 清 (Qing), over the essay's Korean title.
-->
<figure class="statues notoc">
	<div class="stage">
		<img class="warrior" src="/blog/europe/terracotta.webp" alt="A terracotta warrior" width="560" height="672" />
		<img class="qing" src="/blog/europe/qing-calligraphy.svg" alt="清, the character for Qing" width="200" height="200" />
		<img class="voltaire" src="/blog/europe/voltaire.webp" alt="A bust of Voltaire" width="780" height="669" />
	</div>
	<figcaption lang="ko">유럽의 몰락, 청나라의 선례</figcaption>
</figure>

<style>
	.statues {
		margin: 2rem 0 2.5rem !important;
	}

	.stage {
		display: grid;
		grid-template-columns: 1fr auto 1.2fr;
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
	.qing {
		width: clamp(3rem, 12vw, 5.5rem) !important;
		align-self: center;
		filter: brightness(0) opacity(0.82);
	}

	figcaption {
		font-size: 14px !important;
		letter-spacing: 0.02em;
	}
</style>
