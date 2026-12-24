<script>
	/** How sure we are of a name, as a small seal: solid red for the record, outlines for the rest. */
	import { TRUTH } from './names.js';

	/** @type {{ truth: 'record' | 'legend' | 'reading' | 'invention' | 'open' }} */
	let { truth } = $props();

	const t = $derived(TRUTH[truth]);
</script>

<span class="seal {truth}" title={t.en} aria-label={t.en} role="img"><span aria-hidden="true">{t.seal}</span></span>

<style>
	.seal {
		display: inline-grid;
		flex: none;
		place-items: center;
		width: 1.15rem;
		height: 1.15rem;
		border: 1.5px solid #b3352b;
		border-radius: 3px;
		color: #b3352b;
		font-family: 'Songti TC', 'Songti SC', 'Noto Serif CJK TC', serif;
		font-size: 0.72rem;
		line-height: 1;
		vertical-align: middle;
	}

	.seal.record {
		background: #b3352b;
		color: #fff;
	}

	.seal.reading {
		border-style: dashed;
	}

	.seal.invention {
		border-color: light-dark(#6b4fa3, #a98be0);
		color: light-dark(#6b4fa3, #a98be0);
	}

	.seal.open {
		border-color: var(--ink-3);
		border-style: dotted;
		color: var(--ink-3);
		font-family: inherit;
	}
</style>
