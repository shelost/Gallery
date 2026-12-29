<script>
	/**
	 * The break between the Bonpuri Cycle (creation to 676) and the later books.
	 * @type {{ label?: string, note?: string }}
	 */
	let { label = '', note = '' } = $props();
</script>

<div class="divider" role="separator" aria-label={label || 'Section break'}>
	<div class="rule">
		<span class="line"></span>
		<svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true">
			<circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-width="1.4" />
			<path d="M20 7v26M7 20h26" stroke="currentColor" stroke-width="1.4" />
			<circle cx="20" cy="20" r="3.2" fill="currentColor" />
		</svg>
		<span class="line"></span>
	</div>
	{#if label}<p class="label">{label}</p>{/if}
	{#if note}<p class="note">{note}</p>{/if}
</div>

<style>
	.divider {
		margin: 5rem auto 3.5rem;
		max-width: 680px;
		color: var(--ink-3);
		text-align: center;
	}

	.rule {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.line {
		flex: 1;
		height: 1px;
		background: var(--rule);
	}

	.label {
		margin: 1.25rem 0 0.25rem;
		color: var(--ink-2, var(--ink-3));
		font-size: 12px;
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.note {
		margin: 0;
		font-size: 14px;
		line-height: 1.5;
		text-wrap: pretty;
	}
</style>
