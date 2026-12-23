<script>
	/** A wave's script as one glyph on a tile tinted in the wave's colour. */
	import { SCRIPTS } from './waves.js';

	/** @type {{ wave: { id: string, color: string, ink: string, name: string }, size?: string }} */
	let { wave, size = '1.6rem' } = $props();

	const s = $derived(SCRIPTS[/** @type {keyof typeof SCRIPTS} */ (wave.id)]);
</script>

<span
	class="tile"
	role="img"
	aria-label="{wave.name}: {s.name}"
	title={s.name}
	style:--wave={wave.color}
	style:--wave-ink={wave.ink}
	style:--size={size}
>
	<span class="glyph" lang={s.lang} dir={s.dir} style:font-family={s.font} aria-hidden="true">{s.glyph}</span>
</span>

<style>
	.tile {
		display: inline-grid;
		flex: none;
		place-items: center;
		width: var(--size);
		height: var(--size);
		border-radius: calc(var(--size) * 0.28);
		background: color-mix(in srgb, var(--wave) 16%, var(--paper));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wave) 30%, transparent);
		vertical-align: middle;
	}

	.glyph {
		color: var(--wave-ink);
		font-size: calc(var(--size) * 0.6);
		line-height: 1;
		/* Optical centring: most of these glyphs sit high on their baseline. */
		transform: translateY(0.02em);
	}
</style>
