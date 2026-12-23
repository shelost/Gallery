<script lang="ts">
	import { untrack } from 'svelte';
	import type { Universe, Work, BeatTag } from './types';
	import { BEATS, BEAT_BY_ID } from './beats';
	import { STATUS, KIND_NAME } from './index';
	import { spinePos, fmtT, workSpan, fmtRelease } from './layout';
	import { layoutAtlas, mix, easeInOut, HEADER, type Prepared, type Mode, type Layout, type Box } from './atlas';
	import { markSvg, texture } from './marks';
	import { eraHues, eraOfWork } from './era';

	let {
		list,
		mode,
		beat,
		reduced = false,
		onopen,
		onbeat
	}: {
		list: Prepared[];
		mode: Mode;
		beat: string | null;
		reduced?: boolean;
		onopen: (id: string) => void;
		onbeat: (id: string | null) => void;
	} = $props();

	let W = $state(900);

	// ---- the travelling layout -------------------------------------------
	const first = layoutAtlas(list, mode);
	let from: Layout = {};
	let to = $state<Layout>(first.boxes);
	let fromH = first.height;
	let toH = $state(first.height);
	let prog = $state(1);
	let raf = 0;

	const DELAY = 0.35;
	function local(b: Box) {
		const d = DELAY * Math.min(1, Math.max(0, b.x0));
		return easeInOut(Math.min(1, Math.max(0, (prog - d) / (1 - DELAY))));
	}
	const cur = (k: string): Box => mix(from[k], to[k], local(to[k]));

	let lastMode = mode;
	$effect(() => {
		const m = mode;
		untrack(() => {
			if (m === lastMode) return;
			lastMode = m;
			const next = layoutAtlas(list, m);
			const snap: Layout = {};
			for (const k in to) snap[k] = cur(k);
			const hNow = fromH + (toH - fromH) * easeInOut(prog);
			from = snap;
			fromH = hNow;
			to = next.boxes;
			toH = next.height;
			cancelAnimationFrame(raf);
			if (reduced) {
				prog = 1;
				return;
			}
			prog = 0;
			const t0 = performance.now();
			const dur = 1100;
			const step = (now: number) => {
				prog = Math.min(1, (now - t0) / dur);
				if (prog < 1) raf = requestAnimationFrame(step);
			};
			raf = requestAnimationFrame(step);
		});
	});

	const height = $derived(fromH + (toH - fromH) * easeInOut(prog));

	function place(b: Box, minW = 0) {
		const x = b.x0 * W;
		const w = Math.max(minW, (b.x1 - b.x0) * W);
		return `transform:translate3d(${x.toFixed(1)}px,${b.y.toFixed(1)}px,0);width:${w.toFixed(1)}px;height:${b.h.toFixed(1)}px;opacity:${b.o.toFixed(3)}`;
	}

	// ---- beats: which tag in each universe carries the thread ----------------
	function tagFor(P: Prepared, id: string): number {
		const tags = P.un.beats;
		if (mode === 'align') {
			const a = P.alignment.anchors.find((t) => t.beat === id);
			if (a) return tags.indexOf(a);
		}
		return tags.findIndex((t) => t.beat === id);
	}
	const isBreak = (P: Prepared, t: BeatTag) => P.alignment.breaks.includes(t);

	const threads = $derived.by(() => {
		if (!beat || mode === 'release') return [];
		prog; // follow the animation
		const pts: { x: number; y: number; id: string }[] = [];
		for (const P of list) {
			const i = tagFor(P, beat);
			if (i < 0) continue;
			const b = cur(`k:${P.un.id}:${i}`);
			pts.push({ x: b.x0 * W, y: b.y + b.h / 2, id: P.un.id });
		}
		const out: string[] = [];
		for (let i = 1; i < pts.length; i++) {
			const a = pts[i - 1],
				c = pts[i];
			const my = (a.y + c.y) / 2;
			out.push(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}C${a.x.toFixed(1)} ${my.toFixed(1)} ${c.x.toFixed(1)} ${my.toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`);
		}
		return out;
	});

	// ---- release ticks ------------------------------------------------------
	function releaseTicks(P: Prepared) {
		const ws = [...P.un.works].sort((a, b) => P.release.get(a.id)!.rank - P.release.get(b.id)!.rank);
		const ticks: { x: number; label: string }[] = [];
		let lastX = -1,
			lastLabel = '';
		for (const w of ws) {
			const r = P.release.get(w.id)!;
			const label = w.released < 0 ? `${-w.released} BC` : `${w.released}`;
			if (label === lastLabel) continue;
			lastLabel = label;
			if (r.u0 - lastX < 0.07) continue;
			ticks.push({ x: r.u0, label });
			lastX = r.u0;
		}
		return ticks;
	}

	// ---- tooltip ------------------------------------------------------------
	type Tip = { x: number; y: number; title: string; lines: string[]; status?: string; uni: string };
	let tip = $state<Tip | null>(null);

	function srcLabel(un: Universe, key: string) {
		return un.sources[key]?.label ?? key;
	}
	function showWork(P: Prepared, w: Work, b: Box) {
		const lines = [
			`${KIND_NAME[w.kind]}, released ${fmtRelease(w)}`,
			un(P).timeKind === 'order' ? `Covers ${workSpan(P.un, w)}` : `Set ${workSpan(P.un, w)}`
		];
		if (w.note) lines.push(w.note);
		lines.push(`Source: ${srcLabel(P.un, w.src)}`);
		tip = { x: ((b.x0 + b.x1) / 2) * W, y: b.y, title: w.title, lines, status: w.status, uni: P.un.name };
	}
	const un = (P: Prepared) => P.un;
	function showAge(P: Prepared, id: string, b: Box) {
		const a = P.un.ages.find((x) => x.id === id)!;
		const lines = [a.span];
		if (a.note) lines.push(a.note);
		lines.push(`Source: ${srcLabel(P.un, a.src)}`);
		tip = { x: ((b.x0 + b.x1) / 2) * W, y: b.y, title: a.name, lines, status: a.status, uni: P.un.name };
	}
	function showSaga(P: Prepared, id: string, b: Box) {
		const s = P.un.sagas.find((x) => x.id === id)!;
		tip = { x: ((b.x0 + b.x1) / 2) * W, y: b.y, title: s.name, lines: [`Source: ${srcLabel(P.un, s.src)}`], status: s.status, uni: P.un.name };
	}
	function showBeat(P: Prepared, t: BeatTag, b: Box) {
		const B = BEAT_BY_ID[t.beat];
		const lines = [t.label, fmtT(P.un, t.t)];
		if (mode === 'align' && isBreak(P, t)) lines.push('Out of the shared order: this beat breaks the shape here.');
		tip = { x: b.x0 * W, y: b.y, title: B.name, lines, status: 'reading', uni: P.un.name };
	}

	// ---- keyboard: arrows walk a band ------------------------------------------
	let focusKey = $state<string | null>(null);
	function items(P: Prepared) {
		const keys: { key: string; x: number; act: () => void; show: () => void }[] = [];
		for (const w of P.un.works) {
			const key = `w:${P.un.id}:${w.id}`;
			keys.push({ key, x: to[key].x0, act: () => onopen(P.un.id), show: () => showWork(P, w, cur(key)) });
		}
		if (mode !== 'release')
			P.un.beats.forEach((t, i) => {
				const key = `k:${P.un.id}:${i}`;
				keys.push({ key, x: to[key].x0, act: () => onbeat(beat === t.beat ? null : t.beat), show: () => showBeat(P, t, cur(key)) });
			});
		return keys.sort((a, b) => a.x - b.x);
	}
	function keyTrack(e: KeyboardEvent, P: Prepared) {
		const list = items(P);
		let i = list.findIndex((k) => k.key === focusKey);
		if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
			e.preventDefault();
			i = i < 0 ? 0 : (i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
			focusKey = list[i].key;
			list[i].show();
		} else if ((e.key === 'Enter' || e.key === ' ') && i >= 0) {
			e.preventDefault();
			list[i].act();
		} else if (e.key === 'Escape') {
			focusKey = null;
			tip = null;
		}
	}

	const marks = $derived(Object.fromEntries(list.map((P) => [P.un.id, markSvg(P.un.mark, P.un.palette.hue, 34)])));
	const hues = $derived(Object.fromEntries(list.map((P) => [P.un.id, eraHues(P.un)])));
	const textures = $derived(Object.fromEntries(list.map((P) => [P.un.id, texture(P.un.mark, P.un.palette.hue)])));
</script>

<div class="spine" class:on={mode === 'align'} aria-hidden={mode !== 'align'}>
	<div class="spine-inner">
		{#each BEATS as B, i}
			<button
				class="spine-label"
				class:hero={B.scope === 'hero'}
				class:sel={beat === B.id}
				class:low={i % 2 === 1}
				style="left:{spinePos(B.id) * 100}%"
				tabindex={mode === 'align' ? 0 : -1}
				onclick={() => onbeat(beat === B.id ? null : B.id)}>{B.name}</button
			>
		{/each}
	</div>
</div>

<div class="atlas" bind:clientWidth={W} style="height:{height}px" class:has-beat={!!beat}>
	<div class="guides" class:on={mode === 'align'} aria-hidden="true">
		{#each BEATS as B}
			<i style="left:{spinePos(B.id) * 100}%" class:sel={beat === B.id}></i>
		{/each}
	</div>

	{#each list as P (P.un.id)}
		{@const band = cur(`b:${P.un.id}`)}
		{@const lacks = beat && !P.un.beats.some((t) => t.beat === beat)}
		<section
			class="band"
			style="--hue:{P.un.palette.hue};--deep:{P.un.palette.deep};--glow:{P.un.palette.glow};--tex:{textures[P.un.id]}"
			aria-label={P.un.name}
		>
			<header class="band-head" style="transform:translateY({band.y}px)">
				<span class="emblem" aria-hidden="true">{@html marks[P.un.id]}</span>
				<div class="titles">
					<h2><button class="open" onclick={() => onopen(P.un.id)}>{P.un.name}</button></h2>
					<p>{P.un.kicker}</p>
				</div>
				{#if P.un.forces}
				<p class="forces">
					<span title={P.un.forces.energy?.gloss ?? P.un.forces.noEnergy}><i class="f-energy" aria-hidden="true"></i><b>Energy</b> {P.un.forces.energy?.name ?? 'none'}</span>
					<span title={P.un.forces.divine?.gloss ?? P.un.forces.noDivine}><i class="f-divine" aria-hidden="true"></i><b>God-figure</b> {P.un.forces.divine?.name ?? 'none'}</span>
				</p>
				{/if}
				{#if lacks}
					<span class="absent">No {BEAT_BY_ID[beat!].name.toLowerCase()} here</span>
				{/if}
			</header>

			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div
				class="track"
				role="group"
				tabindex="0"
				aria-label="{P.un.name}: use left and right arrows to walk through its works and beats, Enter to open"
				style="top:{band.y + HEADER}px;height:{band.h}px"
				onkeydown={(e) => keyTrack(e, P)}
				onblur={() => {
					focusKey = null;
					tip = null;
				}}
			></div>

			{#each P.un.ages as a (a.id)}
				{@const b = cur(`a:${P.un.id}:${a.id}`)}
				<div
					class="age"
					class:key={a.key}
					class:lore={a.depicted === false}
					style="{place(b)};--eh:{hues[P.un.id][a.id]}"
					role="presentation"
					onpointerenter={() => showAge(P, a.id, b)}
					onpointerleave={() => (tip = null)}
				>
					{#if (b.x1 - b.x0) * W > 70}<span>{a.name}</span>{/if}
				</div>
			{/each}

			{#each P.un.sagas as s (s.id)}
				{@const b = cur(`s:${P.un.id}:${s.id}`)}
				<div class="saga" style={place(b, 3)} role="presentation" onpointerenter={() => showSaga(P, s.id, b)} onpointerleave={() => (tip = null)}>
					{#if (b.x1 - b.x0) * W > 80}<span>{s.name}</span>{/if}
				</div>
			{/each}

			{#each P.un.works as w (w.id)}
				{@const key = `w:${P.un.id}:${w.id}`}
				{@const b = cur(key)}
				<div
					class="work {w.status} {w.kind}"
					class:focus={focusKey === key}
					style="{place(b, 4)};--eh:{hues[P.un.id][eraOfWork(P.un, w).id]}"
					role="presentation"
					onpointerenter={() => showWork(P, w, b)}
					onpointerleave={() => (tip = null)}
					onclick={() => onopen(P.un.id)}
				>
					{#if (b.x1 - b.x0) * W > 38}<span>{w.title}</span>{/if}
				</div>
			{/each}

			{#each P.un.beats as t, i}
				{@const key = `k:${P.un.id}:${i}`}
				{@const b = cur(key)}
				{@const brk = mode === 'align' && isBreak(P, t)}
				{#if brk && b.o > 0.01}
					{@const cx = spinePos(t.beat) * W}
					<i
						class="breakline"
						aria-hidden="true"
						style="transform:translate3d({Math.min(cx, b.x0 * W)}px,{b.y + b.h / 2}px,0);width:{Math.abs(cx - b.x0 * W)}px;opacity:{local(to[key])}"
					></i>
				{/if}
				<button
					class="beat"
					class:hero={BEAT_BY_ID[t.beat].scope === 'hero'}
					class:sel={beat === t.beat}
					class:dim={beat && beat !== t.beat}
					class:brk
					class:focus={focusKey === key}
					tabindex="-1"
					aria-label="{BEAT_BY_ID[t.beat].name}: {t.label}"
					style="transform:translate3d({b.x0 * W}px,{b.y}px,0);opacity:{b.o};pointer-events:{b.o > 0.5 ? 'auto' : 'none'}"
					onpointerenter={() => showBeat(P, t, b)}
					onpointerleave={() => (tip = null)}
					onclick={() => onbeat(beat === t.beat ? null : t.beat)}
				><i></i></button>
			{/each}

			{#if mode === 'release'}
				{@const by = to[`k:${P.un.id}:0`]?.y ?? band.y + band.h + HEADER - 20}
				<div class="ticks" style="top:{by + 2}px">
					{#each releaseTicks(P) as tk}
						<span style="left:{tk.x * 100}%">{tk.label}</span>
					{/each}
				</div>
			{/if}
		</section>
	{/each}

	<svg class="threads" width={W} height={height} aria-hidden="true">
		{#each threads as d}
			<path {d} class="glow" />
			<path {d} />
		{/each}
	</svg>

	{#if tip}
		<div class="tip" style="left:{Math.min(Math.max(tip.x, 140), W - 140)}px;top:{tip.y}px" role="status">
			<small>{tip.uni}</small>
			<strong>{tip.title}</strong>
			{#each tip.lines as l}<span>{l}</span>{/each}
			{#if tip.status}<em class="badge {tip.status}">{STATUS[tip.status as keyof typeof STATUS].name}</em>{/if}
		</div>
	{/if}
</div>

<style>
	.spine {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.4s;
		opacity: 0;
	}
	.spine.on {
		grid-template-rows: 1fr;
		opacity: 1;
	}
	.spine-inner {
		position: relative;
		min-height: 0;
		overflow: hidden;
		height: 52px;
	}
	.spine:not(.on) .spine-inner {
		height: 0;
	}
	.spine-label {
		position: absolute;
		top: 6px;
		transform: translateX(-50%);
		font: 500 11px/1.2 var(--ui);
		color: var(--muted);
		background: none;
		border: 0;
		padding: 2px 3px;
		white-space: nowrap;
		cursor: pointer;
		border-radius: 4px;
	}
	.spine-label.low {
		top: 26px;
	}
	.spine-label.hero {
		font-style: italic;
	}
	.spine-label.sel,
	.spine-label:hover {
		color: var(--beat);
	}

	.atlas {
		position: relative;
		contain: layout;
	}
	.guides {
		position: absolute;
		inset: 0;
		opacity: 0;
		transition: opacity 0.6s;
		pointer-events: none;
	}
	.guides.on {
		opacity: 1;
	}
	.guides i {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 1px;
		background: var(--rule);
	}
	.guides i.sel {
		background: var(--beat);
		opacity: 0.4;
	}

	.band-head {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 52px;
		display: flex;
		align-items: center;
		gap: 12px;
		will-change: transform;
	}
	.emblem {
		width: 34px;
		height: 34px;
		flex: none;
		display: grid;
		place-items: center;
		transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.band-head:hover .emblem {
		transform: rotate(-24deg) scale(1.08);
	}
	.titles {
		min-width: 0;
		flex: 1;
	}
	.forces {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 4px 14px;
		font: 400 12px/1.3 var(--ui);
		color: var(--ink-2);
		max-width: 46%;
		text-align: right;
	}
	.forces span {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		white-space: nowrap;
		cursor: help;
	}
	.forces b {
		font-weight: 500;
		color: var(--muted);
	}
	.forces i {
		width: 9px;
		height: 9px;
		flex: none;
	}
	/* Energy: a small wave. God-figure: a ring with a dot. Both drawn, not icons. */
	.f-energy {
		background: radial-gradient(circle at 50% 50%, var(--glow) 0 2px, transparent 2.5px),
			conic-gradient(from 0deg, var(--hue), transparent 60%, var(--hue));
		border-radius: 50%;
	}
	.f-divine {
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px var(--glow);
		background: radial-gradient(circle, var(--glow) 0 1.5px, transparent 2px);
	}
	.titles h2 {
		margin: 0;
		font: 400 21px/1.1 var(--display);
		letter-spacing: -0.005em;
	}
	.open {
		all: unset;
		cursor: pointer;
		color: var(--ink);
		border-bottom: 1px solid transparent;
		transition: border-color 0.2s;
	}
	.open:hover {
		border-bottom-color: var(--hue);
	}
	.open:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
		border-radius: 2px;
	}
	.titles p {
		margin: 2px 0 0;
		font: 400 12.5px/1.3 var(--ui);
		color: var(--muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.absent {
		margin-left: auto;
		font: italic 400 12.5px/1 var(--ui);
		color: var(--break);
		white-space: nowrap;
	}
	.absent.quiet {
		color: var(--muted);
	}

	.track {
		position: absolute;
		left: -6px;
		right: -6px;
		border-radius: 8px;
		pointer-events: none;
	}
	.track:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	.age,
	.saga,
	.work {
		position: absolute;
		left: 0;
		top: 0;
		will-change: transform, width;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	/* Each era has its own hue (--eh); lightness and chroma come from the theme. */
	.age {
		--age-bg: oklch(0.37 0.065 var(--eh));
		--age-ink: oklch(0.94 0.035 var(--eh));
		background-color: var(--age-bg);
		background-image: var(--tex);
		border-radius: 3px;
		box-shadow: inset -2px 0 0 var(--bg);
		font: 500 11.5px/24px var(--ui);
		color: var(--age-ink);
		padding: 0 8px;
		box-sizing: border-box;
	}
	.age.key {
		--age-bg: oklch(0.5 0.12 var(--eh));
		--age-ink: oklch(0.98 0.02 var(--eh));
		font-weight: 700;
		box-shadow:
			inset 0 3px 0 oklch(0.8 0.14 var(--eh)),
			inset -2px 0 0 var(--bg);
	}
	/* Backstory only: hatched and dashed, so it reads without colour too. */
	.age.lore {
		--age-ink: oklch(0.82 0.05 var(--eh));
		background-color: transparent;
		background-image: repeating-linear-gradient(135deg, oklch(0.37 0.065 var(--eh) / 0.8) 0 3px, transparent 3px 7px);
		box-shadow: inset 0 0 0 1px oklch(0.6 0.08 var(--eh) / 0.8);
		font-style: italic;
	}
	:global(.arc[data-theme='light']) .age {
		--age-bg: oklch(0.9 0.05 var(--eh));
		--age-ink: oklch(0.3 0.08 var(--eh));
	}
	:global(.arc[data-theme='light']) .age.key {
		--age-bg: oklch(0.78 0.12 var(--eh));
		--age-ink: oklch(0.22 0.08 var(--eh));
		box-shadow:
			inset 0 3px 0 oklch(0.5 0.16 var(--eh)),
			inset -2px 0 0 var(--bg);
	}
	:global(.arc[data-theme='light']) .age.lore {
		--age-ink: oklch(0.38 0.07 var(--eh));
		background-image: repeating-linear-gradient(135deg, oklch(0.86 0.06 var(--eh)) 0 3px, transparent 3px 7px);
		box-shadow: inset 0 0 0 1px oklch(0.6 0.09 var(--eh));
	}
	.saga {
		border-radius: 2px;
		border-top: 2px solid var(--hue);
		font: 500 10px/1 var(--ui);
		color: var(--muted);
		padding: 2px 4px 0;
		box-sizing: border-box;
		opacity: 0.9;
	}
	.work {
		--work-bg: oklch(0.8 0.09 var(--eh));
		--work-ink: oklch(0.22 0.04 var(--eh));
		--work-soft: oklch(0.42 0.06 var(--eh));
		border-radius: 4px;
		background: var(--work-bg);
		color: var(--work-ink);
		font: 500 11px/16px var(--ui);
		padding: 0 6px;
		box-sizing: border-box;
		cursor: pointer;
		box-shadow: 0 0 0 1px var(--bg);
	}
	:global(.arc[data-theme='light']) .work {
		--work-bg: oklch(0.5 0.11 var(--eh));
		--work-ink: #fff;
		--work-soft: oklch(0.88 0.05 var(--eh));
	}
	.work span,
	.age span,
	.saga span {
		display: block;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.work.adaptation {
		background: repeating-linear-gradient(
			135deg,
			var(--work-bg) 0 5px,
			color-mix(in oklab, var(--work-bg) 55%, var(--work-soft)) 5px 8px
		);
		text-shadow:
			0 0 2px var(--work-bg),
			0 0 4px var(--work-bg),
			0 0 6px var(--work-bg);
	}
	.work.legends {
		background: transparent;
		color: var(--work-bg);
		border: 1px dashed var(--work-bg);
	}
	.work.estimate {
		background: var(--work-soft);
		color: var(--ink);
		outline: 1px dotted var(--work-bg);
		outline-offset: -1px;
	}
	.work:hover,
	.work.focus {
		filter: brightness(1.15);
		box-shadow: 0 0 0 1px var(--bg), 0 0 0 2px var(--ink);
		z-index: 2;
	}

	.beat {
		position: absolute;
		left: -9px;
		top: 0;
		width: 18px;
		height: 18px;
		padding: 0;
		background: none;
		border: 0;
		cursor: pointer;
		display: grid;
		place-items: center;
		will-change: transform;
		z-index: 3;
	}
	.beat i {
		width: 8px;
		height: 8px;
		background: var(--beat);
		transform: rotate(45deg);
		transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), background 0.2s, box-shadow 0.2s;
	}
	.beat.hero i {
		border-radius: 50%;
		transform: none;
		background: transparent;
		box-shadow: inset 0 0 0 2px var(--beat);
	}
	.beat.dim i {
		opacity: 0.25;
	}
	.beat.sel i {
		transform: rotate(45deg) scale(1.55);
		box-shadow: 0 0 0 3px var(--bg), 0 0 12px var(--beat);
	}
	.beat.hero.sel i {
		transform: scale(1.55);
		box-shadow: inset 0 0 0 2px var(--beat), 0 0 0 3px var(--bg), 0 0 12px var(--beat);
	}
	.beat.brk i {
		background: var(--break);
	}
	.beat.hero.brk i {
		background: transparent;
		box-shadow: inset 0 0 0 2px var(--break);
	}
	.beat:hover i,
	.beat.focus i {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.breakline {
		position: absolute;
		left: 0;
		top: 0;
		height: 0;
		border-top: 1px dashed var(--break);
		pointer-events: none;
	}

	.ticks {
		position: absolute;
		left: 0;
		right: 0;
		height: 18px;
		animation: fade 0.6s 0.5s both;
	}
	.ticks span {
		position: absolute;
		font: 500 10.5px/18px var(--ui);
		font-variant-numeric: tabular-nums;
		color: var(--muted);
		border-left: 1px solid var(--rule);
		padding-left: 4px;
		white-space: nowrap;
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	.threads {
		position: absolute;
		inset: 0;
		pointer-events: none;
		overflow: visible;
		z-index: 2;
	}
	.threads path {
		fill: none;
		stroke: var(--beat);
		stroke-width: 1.5;
	}
	.threads path.glow {
		stroke-width: 6;
		opacity: 0.18;
	}

	.tip {
		position: absolute;
		transform: translate(-50%, calc(-100% - 10px));
		z-index: 10;
		width: max-content;
		max-width: 280px;
		background: var(--panel);
		color: var(--ink);
		border: 1px solid var(--rule);
		border-radius: 10px;
		padding: 10px 12px;
		box-shadow: 0 12px 32px rgb(0 0 0 / 0.28);
		display: flex;
		flex-direction: column;
		gap: 3px;
		font: 400 12.5px/1.4 var(--ui);
		pointer-events: none;
		animation: pop 0.16s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translate(-50%, calc(-100% - 4px)) scale(0.97);
		}
	}
	.tip small {
		color: var(--muted);
		font-size: 11px;
	}
	.tip strong {
		font: 400 16px/1.2 var(--display);
	}
	.tip span {
		color: var(--ink-2);
	}
	.badge {
		align-self: flex-start;
		margin-top: 4px;
		font: normal 500 10.5px/1 var(--ui);
		padding: 3px 7px;
		border-radius: 99px;
		border: 1px solid var(--rule);
		color: var(--muted);
	}
	.badge.legends,
	.badge.estimate {
		border-style: dashed;
	}
	.badge.reading {
		color: var(--beat);
		border-color: var(--beat);
	}

	@media (prefers-reduced-motion: reduce) {
		.emblem,
		.beat i {
			transition: none;
		}
		.tip,
		.ticks {
			animation: none;
		}
	}
</style>
