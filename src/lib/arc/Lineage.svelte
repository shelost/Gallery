<script lang="ts">
	import type { Kin, Character } from './types';

	let {
		title,
		people,
		characters,
		follow,
		onfollow
	}: {
		title: string;
		people: Kin[];
		characters: Character[];
		follow: string | null;
		onfollow: (id: string | null) => void;
	} = $props();

	const COL = 104;
	const ROW = 76;
	const NODE_H = 30;

	const byId = $derived(new Map(people.map((k) => [k.id, k])));

	/** Generation of each person: one below their deepest parent, or level with a partner. */
	const gen = $derived.by(() => {
		const g = new Map<string, number>(people.map((k) => [k.id, 0]));
		for (let pass = 0; pass < people.length + 2; pass++) {
			let moved = false;
			for (const k of people) {
				const ps = (k.parents ?? []).filter((p) => byId.has(p));
				let v = ps.length ? Math.max(...ps.map((p) => g.get(p)!)) + 1 : 0;
				if (!ps.length)
					for (const q of people)
						if ((q.partners?.includes(k.id) || k.partners?.includes(q.id)) && (q.parents ?? []).some((p) => byId.has(p))) v = Math.max(v, g.get(q.id)!);
				if (v !== g.get(k.id)) {
					g.set(k.id, v);
					moved = true;
				}
			}
			if (!moved) break;
		}
		return g;
	});

	const partnersOf = (id: string) =>
		people.filter((q) => q.id !== id && (q.partners?.includes(id) || byId.get(id)?.partners?.includes(q.id))).map((q) => q.id);

	/** Rows of ids, ordered so children sit under their parents and partners side by side. */
	const layout = $derived.by(() => {
		const rows: string[][] = [];
		const nG = Math.max(0, ...gen.values()) + 1;
		const x = new Map<string, number>();
		for (let r = 0; r < nG; r++) {
			const here = people.filter((k) => gen.get(k.id) === r);
			const key = (k: Kin) => {
				const ps = (k.parents ?? []).filter((p) => x.has(p));
				if (ps.length) return ps.reduce((s, p) => s + x.get(p)!, 0) / ps.length;
				const pt = partnersOf(k.id).find((p) => x.has(p) || (byId.get(p)?.parents ?? []).some((q) => x.has(q)));
				if (pt) {
					const pk = byId.get(pt)!;
					const pps = (pk.parents ?? []).filter((p) => x.has(p));
					return (pps.length ? pps.reduce((s, p) => s + x.get(p)!, 0) / pps.length : (x.get(pt) ?? 0)) + 0.01;
				}
				return people.indexOf(k) * 0.001 - 1000;
			};
			const sorted = [...here].sort((a, b) => key(a) - key(b));
			// Pull each partner next to the person they partner.
			const row: string[] = [];
			for (const k of sorted) {
				if (row.includes(k.id)) continue;
				row.push(k.id);
				for (const p of partnersOf(k.id)) if (gen.get(p) === r && !row.includes(p)) row.push(p);
			}
			// Place the row: each family centred under its parents, never overlapping.
			const groups: { ids: string[]; want: number }[] = [];
			row.forEach((id, i) => {
				const k = key(byId.get(id)!);
				const want = k > -500 ? k : i;
				const g = groups[groups.length - 1];
				if (g && Math.abs(Math.round(g.want * 100) - Math.round(want * 100)) <= 1) g.ids.push(id);
				else groups.push({ ids: [id], want });
			});
			let last = -Infinity;
			for (const g of groups) {
				let start = Math.max(g.want - (g.ids.length - 1) / 2, last + 1);
				g.ids.forEach((id, j) => x.set(id, start + j));
				last = start + g.ids.length - 1;
			}
			rows.push(row);
		}
		const min = Math.min(0, ...x.values());
		for (const [k, v] of x) x.set(k, v - min);
		return { rows, x };
	});

	const width = $derived((Math.max(0, ...layout.x.values()) + 1) * COL);
	const height = $derived(layout.rows.length * ROW - (ROW - NODE_H) + 8);
	const cx = (id: string) => (layout.x.get(id) ?? 0) * COL + COL / 2;
	const cy = (id: string) => (gen.get(id) ?? 0) * ROW + 4;

	/** Elbow links from the middle of the parents down to each child. */
	function links(k: Kin, parents: string[] | undefined) {
		const ps = (parents ?? []).filter((p) => byId.has(p));
		if (!ps.length) return '';
		const px = ps.reduce((s, p) => s + cx(p), 0) / ps.length;
		const py = Math.max(...ps.map(cy)) + NODE_H;
		const mid = cy(k.id) - 14;
		return `M${px} ${py}V${mid}H${cx(k.id)}V${cy(k.id)}`;
	}

	const pairs = $derived.by(() => {
		const seen = new Set<string>();
		const out: [string, string][] = [];
		for (const k of people)
			for (const p of partnersOf(k.id)) {
				const key = [k.id, p].sort().join('|');
				if (!seen.has(key) && gen.get(k.id) === gen.get(p)) {
					seen.add(key);
					out.push([k.id, p]);
				}
			}
		return out;
	});

	const variants = $derived(people.filter((k) => k.alt));
	const slot = (cid?: string) => {
		const i = characters.findIndex((c) => c.id === cid);
		return i < 0 ? null : `var(--s${i + 1})`;
	};
</script>

<section class="lineage" aria-label={title}>
	<h3>{title}</h3>
	<div class="scroll">
		<svg {width} {height} role="img" aria-label="Family tree: {people.map((k) => k.name).join(', ')}">
			{#each pairs as [a, b]}
				<line class="pair" x1={Math.min(cx(a), cx(b)) + 46} x2={Math.max(cx(a), cx(b)) - 46} y1={cy(a) + NODE_H / 2} y2={cy(b) + NODE_H / 2} />
			{/each}
			{#each people as k}
				{@const d = links(k, k.parents)}
				{#if d}<path class="link" {d} />{/if}
				{#if k.alt}
					{@const d2 = links(k, k.alt.parents)}
					{#if d2}<path class="link alt" d={d2}><title>{k.name}, in another telling: {k.alt.who}</title></path>{/if}
				{/if}
			{/each}
			{#each people as k}
				{@const c = slot(k.character)}
				<g
					class="node"
					class:char={!!c}
					class:on={k.character && follow === k.character}
					transform="translate({cx(k.id)} {cy(k.id)})"
					style={c ? `--c:${c}` : ''}
				>
					{#if c}
						<foreignObject x="-47" y="0" width="94" height={NODE_H}>
							<button onclick={() => onfollow(follow === k.character ? null : k.character!)} aria-pressed={follow === k.character}>{k.name}</button>
						</foreignObject>
					{:else}
						<rect x="-46" y="0" width="92" height={NODE_H} rx="3" />
						<text y={NODE_H / 2 + 4} text-anchor="middle">{k.name.length > 14 ? k.name.slice(0, 13) + '…' : k.name}<title>{k.name}</title></text>
					{/if}
				</g>
			{/each}
		</svg>
	</div>
	{#if variants.length}
		<ul class="variants">
			{#each variants as k}
				<li><i aria-hidden="true"></i>{k.name}, in another telling: {k.alt!.who}</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.lineage {
		margin: 56px 0 0;
	}
	h3 {
		margin: 0 0 18px;
		font: 400 19px/1.2 var(--display);
		color: var(--ink);
	}
	.scroll {
		overflow-x: auto;
		padding-bottom: 6px;
	}
	svg {
		display: block;
		margin: 0 auto;
		overflow: visible;
	}
	.link {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 0.75;
		opacity: 0.6;
	}
	.link.alt {
		stroke-dasharray: 3 3;
		stroke: var(--break);
		opacity: 0.9;
	}
	.pair {
		stroke: var(--ink-2);
		stroke-width: 0.75;
		stroke-dasharray: 1 2;
	}
	.node rect {
		fill: var(--bg);
		stroke: var(--rule);
		stroke-width: 1;
	}
	.node text {
		font: 400 11.5px var(--ui);
		fill: var(--ink-2);
	}
	.node button {
		all: unset;
		box-sizing: border-box;
		display: block;
		width: 100%;
		height: 100%;
		padding: 0 4px;
		text-align: center;
		font: 500 11.5px/28px var(--ui);
		color: var(--ink);
		border: 1px solid var(--c);
		border-radius: 3px;
		background: var(--bg);
		cursor: pointer;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.node button:hover,
	.node.on button {
		background: color-mix(in oklab, var(--c) 22%, var(--bg));
	}
	.node button:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 1px;
	}
	.variants {
		margin: 14px 0 0;
		padding: 0;
		list-style: none;
		font: 400 12.5px/1.5 var(--ui);
		color: var(--muted);
	}
	.variants i {
		display: inline-block;
		width: 16px;
		margin-right: 8px;
		vertical-align: middle;
		border-top: 1px dashed var(--break);
	}
</style>
