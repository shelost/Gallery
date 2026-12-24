<script lang="ts">
	import type { World } from './worlds';

	let { world, hue }: { world: World; hue: string } = $props();

	let dlg = $state<HTMLDialogElement>();
	const d = $derived(world.diagram);
	const at = (id: string) => d?.places.find((p) => p.id === id);
	let hover = $state<string | null>(null);
</script>

<figure class="world" style="--hue:{hue}">
	{#if world.image}
		<button class="frame" onclick={() => dlg?.showModal()} aria-label="Open {world.title} larger">
			<img src={world.image.src} alt={world.image.alt} loading="lazy" />
		</button>
	{:else if d}
		<svg class="frame diagram" viewBox="0 0 100 62" role="img" aria-label="{world.title}: {d.places.map((p) => p.name).join(', ')}">
			{#if d.rings?.length}
				{#each d.rings as r, i}
					{@const R = 6 + (i * 21) / Math.max(1, d.rings.length - 1)}
					<circle cx="50" cy="31" r={R} class="ring" />
					<text x="50" y={31 - R - 1} class="ring-name">{r}</text>
				{/each}
			{/if}
			{#if d.layers?.length}
				{#each d.layers as l, i}
					{@const y = 6 + (i * 50) / Math.max(1, d.layers.length - 1)}
					<line x1="14" x2="86" y1={y} y2={y} class="layer" />
					<text x="12" {y} class="layer-name" dy="0.9">{l}</text>
				{/each}
			{/if}
			{#each d.areas ?? [] as a}
				<ellipse cx={a.x} cy={a.y} rx={a.rx} ry={a.ry} class="area" />
				<text x={a.x} y={a.y - a.ry + 3} class="area-name">{a.name}</text>
			{/each}
			{#each d.links ?? [] as l}
				{@const A = at(l.a)}
				{@const B = at(l.b)}
				{#if A && B}
					<line x1={A.x} y1={A.y} x2={B.x} y2={B.y} class="link" class:dashed={l.dashed} class:on={hover === l.a || hover === l.b} />
					{#if l.label}<text x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 - 1} class="link-name">{l.label}</text>{/if}
				{/if}
			{/each}
			{#each d.places as p}
				<g
					class="place w{p.weight ?? 2}"
					transform="translate({p.x} {p.y})"
					role="img"
					aria-label="{p.name}{p.gloss ? `: ${p.gloss}` : ''}"
					onpointerenter={() => (hover = p.id)}
					onpointerleave={() => (hover = null)}
				>
					<circle r={p.weight === 1 ? 1.6 : p.weight === 3 ? 0.8 : 1.15} />
					<text y={p.y > 54 ? -2.4 : 3.6}>{p.name}</text>
					{#if p.gloss}<title>{p.gloss}</title>{/if}
				</g>
			{/each}
		</svg>
	{/if}
	<figcaption>
		<strong>{world.title}</strong>
		<span>{world.caption}</span>
		{#if world.image}
			<small>Made {world.image.made}. {world.image.credit}. {world.image.licence ?? 'Public domain'}.</small>
		{:else}
			<small>A diagram drawn for this page, not an official map.</small>
		{/if}
	</figcaption>
</figure>

{#if world.image}
	<dialog bind:this={dlg} class="big" onclick={(e) => e.target === dlg && dlg?.close()} aria-label={world.title}>
		<img src={world.image.src} alt={world.image.alt} />
		<p><strong>{world.title}.</strong> Made {world.image.made}. {world.image.credit}.</p>
		<button onclick={() => dlg?.close()}>Close</button>
	</dialog>
{/if}

<style>
	.world {
		margin: 0;
		max-width: 760px;
	}
	.frame {
		all: unset;
		display: block;
		width: 100%;
		aspect-ratio: 100 / 62;
		border-radius: 4px;
		box-shadow: 0 0 0 1px var(--rule);
		overflow: hidden;
		background: color-mix(in oklab, var(--hue) 5%, var(--bg));
	}
	button.frame {
		cursor: zoom-in;
	}
	button.frame:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.frame img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		display: block;
	}
	.diagram {
		font-family: var(--ui);
	}
	.ring,
	.layer {
		fill: none;
		stroke: var(--rule);
		stroke-width: 0.25;
	}
	.ring-name,
	.layer-name,
	.area-name,
	.link-name {
		font-size: 1.9px;
		fill: var(--muted);
	}
	.ring-name,
	.area-name,
	.link-name {
		text-anchor: middle;
	}
	.layer-name {
		text-anchor: end;
	}
	.area {
		fill: color-mix(in oklab, var(--hue) 8%, transparent);
		stroke: color-mix(in oklab, var(--hue) 35%, transparent);
		stroke-width: 0.2;
	}
	.link {
		stroke: var(--ink-2);
		stroke-width: 0.22;
		opacity: 0.55;
	}
	.link.dashed {
		stroke-dasharray: 0.8 0.8;
	}
	.link.on {
		opacity: 1;
		stroke: var(--hue);
		stroke-width: 0.35;
	}
	.place circle {
		fill: var(--hue);
		stroke: var(--bg);
		stroke-width: 0.3;
	}
	.place text {
		font-size: 2.1px;
		text-anchor: middle;
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--bg);
		stroke-width: 0.5px;
	}
	.place.w1 text {
		font-size: 2.6px;
		font-weight: 500;
	}
	.place.w3 text {
		font-size: 1.8px;
		fill: var(--ink-2);
	}
	figcaption {
		display: flex;
		flex-direction: column;
		gap: 3px;
		margin-top: 10px;
		font: 400 13px/1.5 var(--ui);
		color: var(--ink-2);
		max-width: 64ch;
	}
	figcaption strong {
		font-weight: 500;
		color: var(--ink);
	}
	figcaption small {
		font-size: 12px;
		color: var(--muted);
	}
	.big {
		max-width: min(96vw, 1400px);
		max-height: 94vh;
		padding: 12px;
		border: 0;
		border-radius: 6px;
		background: var(--bg, #fff);
		color: var(--ink, #111);
	}
	.big::backdrop {
		background: rgb(0 0 0 / 0.7);
	}
	.big img {
		display: block;
		max-width: 100%;
		max-height: 80vh;
		margin: 0 auto;
	}
	.big p {
		font: 400 13px/1.5 var(--ui);
		margin: 8px 0;
	}
	.big button {
		font: 400 13px var(--ui);
		padding: 6px 12px;
		border-radius: 4px;
		border: 1px solid var(--rule);
		background: none;
		color: inherit;
		cursor: pointer;
	}
</style>
