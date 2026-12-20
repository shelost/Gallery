<script>
	import Globe from '$lib/kaliphate/Globe.svelte';
	import History from './History.svelte';

	/**
	 * The world, in more than one setting: what really happened, from the first cities to now,
	 * and the Kaliphate, a fiction set after it.
	 */
	let setting = $state(/** @type {'history' | 'kaliphate'} */ ('history'));
</script>

<div class="settings" role="tablist" aria-label="Setting">
	<button type="button" role="tab" aria-selected={setting === 'history'} onclick={() => (setting = 'history')}>
		<strong>Recorded history</strong>
		<span>Every year, 3400 BC to 2024</span>
	</button>
	<button type="button" role="tab" aria-selected={setting === 'kaliphate'} onclick={() => (setting = 'kaliphate')}>
		<strong>The Kaliphate</strong>
		<span>A fiction, 2030 to 2079</span>
	</button>
</div>

{#if setting === 'history'}
	<History />
{:else}
	<Globe />
{/if}

<style>
	.settings {
		display: flex;
		gap: 0.5rem;
		margin: 1.5rem 0 1rem;
	}

	.settings button {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.1rem;
		padding: 0.55rem 0.9rem;
		border: 1px solid rgba(127, 127, 127, 0.35);
		border-radius: 10px;
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	.settings button[aria-selected='true'] {
		border-color: #4a8c2a;
		background: rgba(74, 140, 42, 0.16);
	}

	.settings strong {
		font-size: 0.92rem;
	}

	.settings span {
		font-size: 0.75rem;
		opacity: 0.7;
	}
</style>
