<script>
	/**
	 * @type {{
	 *   lexicon: Map<string, any>,
	 *   today: { entry: any, stories: { id: string, label: string }[] }[],
	 *   open: boolean
	 * }}
	 */
	let { lexicon, today, open = $bindable(false) } = $props();

	/** @type {HTMLDialogElement | undefined} */
	let dialog = $state();
	let tab = $state(/** @type {'today' | 'all'} */ ('today'));
	let query = $state('');

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});

	const byName = (a, b) => a.name.replace(/^the /i, '').localeCompare(b.name.replace(/^the /i, ''));
	const all = $derived([...lexicon.values()].sort(byName).map((entry) => ({ entry, stories: [] })));

	/** @param {string} s */
	const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
	const rows = $derived.by(() => {
		const list = tab === 'today' ? today : all;
		const q = fold(query.trim());
		if (!q) return list;
		return list.filter(({ entry: e }) => fold(`${e.name} ${(e.forms ?? []).join(' ')} ${e.modern} ${e.gloss ?? ''}`).includes(q));
	});

	/** Close when the backdrop, not the panel, is clicked. @param {MouseEvent} e */
	function backdrop(e) {
		if (e.target === dialog) open = false;
	}
</script>

<dialog bind:this={dialog} onclose={() => (open = false)} onclick={backdrop} aria-labelledby="index-heading">
	<div class="panel">
		<header>
			<h2 id="index-heading">Index Nōminum</h2>
			<button class="close" onclick={() => (open = false)} aria-label="Close the index">×</button>
		</header>
		<div class="controls">
			<div class="tabs" role="tablist">
				<button role="tab" aria-selected={tab === 'today'} onclick={() => (tab = 'today')}>Hodiē <span>{today.length}</span></button>
				<button role="tab" aria-selected={tab === 'all'} onclick={() => (tab = 'all')}>Omnia <span>{lexicon.size}</span></button>
			</div>
			<input type="search" placeholder="Search a name, ancient or modern" bind:value={query} aria-label="Search the index" />
		</div>
		<dl>
			{#each rows as { entry: e, stories } (e.id)}
				<div>
					<dt>{e.name}{#if e.greek}<span class="g"> {e.greek}</span>{/if}</dt>
					<dd>
						<strong>{e.modern}</strong>
						{#if e.gloss && !e.gloss.startsWith(e.modern)}<span class="gloss">{e.gloss}</span>{:else if e.gloss}<span class="gloss">{e.gloss.slice(e.modern.length).replace(/^[\s,.:]+/, '')}</span>{/if}
						{#if stories.length}
							<span class="in">
								In
								{#each stories as s, i (s.id)}{#if i}, {/if}<a href="#{s.id}" onclick={() => (open = false)}>{s.label}</a>{/each}
							</span>
						{/if}
					</dd>
				</div>
			{:else}
				<p class="none">No name matches.</p>
			{/each}
		</dl>
	</div>
</dialog>

<style>
	dialog {
		width: min(880px, calc(100vw - 32px));
		max-height: min(84vh, 900px);
		padding: 0;
		border: 1px solid var(--rule);
		border-radius: 6px;
		background: var(--paper);
		color: var(--ink);
		box-shadow: 0 30px 80px rgb(0 0 0 / 0.35);
		overflow: hidden;
	}

	dialog::backdrop {
		background: rgb(20 14 8 / 0.45);
		backdrop-filter: blur(2px);
	}

	.panel {
		display: flex;
		flex-direction: column;
		max-height: min(84vh, 900px);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 18px 22px 10px;
		border-bottom: 3px double var(--rule);
	}

	dialog h2 {
		margin: 0;
		font: 700 22px/1 var(--display);
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	dialog .close {
		margin: 0;
		box-shadow: none;
		width: 34px;
		height: 34px;
		border: 1px solid color-mix(in srgb, var(--rule) 40%, transparent);
		border-radius: 50%;
		background: transparent;
		color: var(--ink);
		font: 400 22px/1 var(--serif);
		cursor: pointer;
	}

	dialog .close:hover {
		background: var(--paper-deep);
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 16px;
		align-items: center;
		justify-content: space-between;
		padding: 12px 22px;
		border-bottom: 1px solid color-mix(in srgb, var(--rule) 25%, transparent);
	}

	.tabs {
		display: flex;
		gap: 4px;
	}

	.tabs button {
		margin: 0;
		box-shadow: none;
		padding: 6px 12px 7px;
		border: 1px solid transparent;
		border-radius: 999px;
		background: transparent;
		color: var(--ink-soft);
		font: 600 12px/1 var(--display);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		cursor: pointer;
	}

	.tabs button[aria-selected='true'] {
		border-color: var(--rule);
		color: var(--ink);
	}

	.tabs span {
		font-family: 'Inter', system-ui, sans-serif;
		font-weight: 500;
		letter-spacing: 0;
		opacity: 0.6;
		margin-left: 4px;
	}

	input {
		flex: 1 1 220px;
		max-width: 320px;
		padding: 8px 12px;
		border: 1px solid color-mix(in srgb, var(--rule) 35%, transparent);
		border-radius: 6px;
		background: var(--paper-deep);
		color: var(--ink);
		font: 400 15px/1.2 var(--serif);
	}

	dialog dl {
		margin: 0;
		padding: 16px 22px 22px;
		overflow-y: auto;
		columns: 2 18em;
		column-gap: 32px;
		font-size: 15px;
		line-height: 1.35;
	}

	dialog dl > div {
		break-inside: avoid;
		margin-bottom: 12px;
	}

	dialog dt {
		font-weight: 700;
		font-size: 16px;
	}

	dialog .g {
		font-weight: 400;
		font-style: italic;
		color: var(--porphyry);
	}

	dialog dd {
		margin: 1px 0 0;
		color: var(--ink-soft);
	}

	dd strong {
		color: var(--ink);
		font-weight: 600;
		margin-right: 4px;
	}

	dialog .in {
		display: block;
		margin-top: 2px;
		font: 500 12px/1.4 'Inter', system-ui, sans-serif;
	}

	dialog .in a {
		color: var(--porphyry);
		text-underline-offset: 2px;
	}

	/* On phones the index fills the screen, one column. */
	@media (max-width: 680px) {
		dialog {
			width: 100vw;
			max-width: 100vw;
			height: 100dvh;
			max-height: 100dvh;
			margin: 0;
			border: none;
			border-radius: 0;
		}

		.panel {
			height: 100dvh;
			max-height: 100dvh;
		}

		header {
			padding: 14px 16px 8px;
		}

		.controls {
			padding: 10px 16px;
		}

		input {
			flex-basis: 100%;
			max-width: none;
			font-size: 16px;
		}

		dialog dl {
			columns: 1;
			padding: 14px 16px 28px;
		}
	}

	dialog .none {
		font-style: italic;
		color: var(--ink-soft);
	}
</style>
