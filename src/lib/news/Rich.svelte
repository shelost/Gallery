<script>
	import { tokenize, withoutDoubleArticle, modernFor } from './markup.js';

	/** @type {{ text: string, lexicon: Map<string, any>, modern?: boolean }} */
	let { text, lexicon, modern = false } = $props();

	// Resolve each name to what it prints, minding the article the text already has.
	const tokens = $derived.by(() => {
		let before = '';
		return tokenize(text).map((t) => {
			if (t.type !== 'name') {
				before += t.text;
				return t;
			}
			const entry = lexicon.get(t.id);
			if (!entry) {
				before += t.text ?? t.id;
				return { type: 'text', text: t.text ?? t.id };
			}
			const local = withoutDoubleArticle(before, t.text ?? entry.name);
			const modernName = withoutDoubleArticle(before, modernFor(entry, t.text));
			before += local;
			return { ...t, local, modernName, entry };
		});
	});
</script>

{#each tokens as t, i (i)}{#if t.type === 'text'}{t.text}{:else if t.type === 'em'}<em>{t.text}</em>{:else if modern}<span class="name modern" title={t.local}>{t.modernName}</span>{:else}<span class="name" tabindex="0" role="note" aria-label="{t.local}: {t.modernName}" data-modern={t.modernName}>{t.local}</span>{/if}{/each}

<style>
	.name {
		position: relative;
		text-decoration: underline dotted;
		text-decoration-color: color-mix(in srgb, var(--porphyry) 55%, transparent);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
		cursor: help;
		outline: none;
	}

	/* Laid out only while shown, so a hidden tooltip near the edge never widens the page. */
	.name::after {
		content: attr(data-modern);
		display: none;
		position: absolute;
		left: 50%;
		bottom: calc(100% + 6px);
		transform: translate(-50%, 4px);
		padding: 3px 8px 4px;
		border-radius: 3px;
		background: var(--ink);
		color: var(--paper);
		font: 500 12px/1.3 'Inter', system-ui, sans-serif;
		letter-spacing: 0;
		text-transform: none;
		font-style: normal;
		width: max-content;
		max-width: min(70vw, 280px);
		white-space: normal;
		text-align: center;
		pointer-events: none;
		z-index: 5;
	}

	.name:hover::after,
	.name:focus-visible::after {
		display: block;
		animation: rise 0.12s ease forwards;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translate(-50%, 4px);
		}
		to {
			opacity: 1;
			transform: translate(-50%, 0);
		}
	}

	/* On touch screens a tap focuses the name, which shows its modern name. */
	@media (hover: none) {
		.name {
			cursor: pointer;
			-webkit-tap-highlight-color: transparent;
		}

		.name:focus::after {
			display: block;
			animation: rise 0.12s ease forwards;
		}
	}

	.modern {
		background: color-mix(in srgb, var(--porphyry) 13%, transparent);
		border-radius: 2px;
		box-decoration-break: clone;
		-webkit-box-decoration-break: clone;
		text-decoration: none;
		cursor: default;
	}

	.modern::after {
		content: none;
	}
</style>
