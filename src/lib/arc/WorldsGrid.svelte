<script lang="ts">
	import type { Prepared } from './atlas';
	import { loadWorld, peekWorld, WORLD_IDS, type World } from './worlds';
	import { shortName, isMyth, categoryOf } from './index';
	import { GOLD_ID } from './era';
	import StoryMap from './StoryMap.svelte';
	import WorldPicture from './WorldPicture.svelte';

	let { list, onopen }: { list: Prepared[]; onopen: (id: string, at?: string) => void } = $props();

	// Draw a tile's map only once it scrolls near the screen, so two dozen
	// maps don't all draw at once.
	// Each tile's world data is fetched at the same moment.
	let seen = $state<Record<string, boolean>>({});
	let worlds = $state.raw<Record<string, World | undefined>>({});
	function lazy(node: HTMLElement, id: string) {
		const io = new IntersectionObserver(
			(es) => {
				if (es.some((e) => e.isIntersecting)) {
					seen[id] = true;
					if (WORLD_IDS.has(id)) {
						const have = peekWorld(id);
						if (have) worlds = { ...worlds, [id]: have };
						else loadWorld(id).then((w) => (worlds = { ...worlds, [id]: w }));
					}
					io.disconnect();
				}
			},
			{ rootMargin: '300px' }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}

	// What a tile shows: the map if the story has one, else a cosmos picture,
	// else nothing yet.
	const kindOf = (id: string) => {
		const w = worlds[id];
		if (!w) return WORLD_IDS.has(id) ? 'loading' : 'none';
		if (w.geo || w.drawn) return 'map';
		if (w.image) return 'picture';
		return 'none';
	};
	// Stories still without a map (known once their tile has loaded, or at once if there is no world file).
	const pending = $derived(list.filter((P) => { const k = kindOf(P.un.id); return k === 'picture' || k === 'none'; }).map((P) => shortName(P.un)));
</script>

<ul class="worlds">
	{#each list as P (P.un.id)}
		{@const w = worlds[P.un.id]}
		{@const k = kindOf(P.un.id)}
		<li class:gold={P.un.id === GOLD_ID} style="--hue:{P.un.palette.hue}" use:lazy={P.un.id}>
			<button class="tile" onclick={() => onopen(P.un.id, 'known-h')} aria-label="{P.un.name}: open its world map">
				<span class="frame">
					{#if !seen[P.un.id] || k === 'loading'}
						<span class="wait"></span>
					{:else if k === 'map'}
						<StoryMap world={w!} hue={P.un.palette.hue} mini />
					{:else if k === 'picture'}
						<span class="pic"><WorldPicture world={w!} hue={P.un.palette.hue} /></span>
					{:else}
						<span class="wait empty">Map in progress</span>
					{/if}
				</span>
				<span class="name"
					><i aria-hidden="true"></i>{#if isMyth(P.un.id)}<span class="myth" aria-hidden="true">✦</span>{/if}{shortName(P.un)}<span class="sr">, {categoryOf(P.un.id).name}</span></span
				>
				{#if w?.title}<span class="sub">{w.title}</span>{/if}
			</button>
		</li>
	{/each}
</ul>
<p class="foot">
	Each story's own world, drawn on the same small tile: real lands for stories set on Earth, maps drawn from the stories for invented worlds. Open one for every place, with what happens there. A ✦ marks a mythology.
	{#if pending.length}Still being drawn: {pending.join(', ')}.{/if}
</p>

<style>
	.worlds {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 28px 22px;
	}
	.tile {
		all: unset;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		gap: 6px;
		width: 100%;
	}
	.frame {
		display: block;
		aspect-ratio: 1000 / 620;
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 0 0 1px var(--rule);
		transition: box-shadow 0.2s;
		position: relative;
	}
	.tile:hover .frame,
	.tile:focus-visible .frame {
		box-shadow: 0 0 0 1.5px var(--hue);
	}
	.tile:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 4px;
		border-radius: 4px;
	}
	.frame :global(.smap),
	.frame :global(.board) {
		max-width: none;
		border-radius: 0;
	}
	.pic {
		display: block;
		pointer-events: none;
		height: 100%;
		overflow: hidden;
	}
	.pic :global(figcaption),
	.pic :global(.cap) {
		display: none;
	}
	.wait {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: color-mix(in oklab, var(--hue) 5%, var(--bg));
		font: 400 12px var(--ui);
		color: var(--muted);
	}
	.name {
		display: flex;
		align-items: center;
		gap: 7px;
		font: 400 16px/1.2 var(--display);
		color: var(--ink);
	}
	.name i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--hue);
		flex: none;
	}
	.myth {
		color: var(--muted);
		font-size: 0.8em;
	}
	.sub {
		font: 400 12px/1.35 var(--ui);
		color: var(--muted);
	}
	li.gold .frame {
		box-shadow:
			0 0 0 1px oklch(0.8 0.13 85 / 0.8),
			0 0 18px -4px oklch(0.85 0.14 88 / 0.7);
	}
	li.gold .name {
		color: oklch(0.72 0.13 80);
	}
	li.gold .name i {
		background: oklch(0.8 0.14 85);
		box-shadow: 0 0 6px oklch(0.85 0.14 88);
	}
	.foot {
		margin: 18px 0 0;
		max-width: 68ch;
		font: 400 13px/1.5 var(--ui);
		color: var(--muted);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
	@media (max-width: 560px) {
		.worlds {
			grid-template-columns: 1fr 1fr;
			gap: 20px 12px;
		}
		.name {
			font-size: 14px;
		}
		.sub {
			display: none;
		}
	}
</style>
