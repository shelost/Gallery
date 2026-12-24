<script lang="ts">
	import { onMount, untrack, type Snippet } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { geoMercator, geoPath, geoGraticule10 } from 'd3-geo';
	import type { World, Place, PlaceKind, Features, Journey, Pt, Biome } from './worlds';
	import { loadGrid, loadRivers, sampleBaseAsync, reliefFromHeight, paintBase, paintBaseAsync, type BasePaint, rgbOf, gridsFor, metresOf, BASE_CREDIT, BASE_GRIDS, type Grid, type Sampled } from './basemap';
	import { contourPaths, blur, tintAt, geoLevels, drawnField, paintField, TINT_CSS, type Field } from './topo';
	import { BIOME_NAME, RESOLVE_BIOME, RESOLVE_RGB, rgbCss } from './biomes';
	import { smoothPath, polyPath, hachures, midAngle, turnedBox, stopDistances, lengthOf, upright, IDENT, applyA, invertA, thenA, svgA, foldTurn, upWords, type Affine, type XY } from './mapdraw';
	// @ts-expect-error: a plain JS module without types
	import { loadLand, loadCoarse } from '$lib/world/history.js';

	let {
		world,
		hue,
		onjump,
		mini = false,
		tools
	}: {
		world: World;
		hue: string;
		onjump?: (t: number) => void;
		mini?: boolean;
		/** Extra controls for the toggle row (a 3D switch, say). */
		tools?: Snippet;
	} = $props();

	// The board: everything is drawn in these units and the view zooms over it.
	const BW = 1000;
	const BH = 620;

	const geo = $derived(world.geo);
	const drawn = $derived(geo ? undefined : world.drawn);
	const space = $derived(!!drawn?.space);
	const F = $derived<Features>((geo ?? drawn)?.features ?? {});

	let reduced = $state(false);
	onMount(() => {
		const mq = matchMedia('(prefers-reduced-motion: reduce)');
		reduced = mq.matches;
		const on = () => (reduced = mq.matches);
		mq.addEventListener('change', on);
		return () => mq.removeEventListener('change', on);
	});

	// Big, never-mutated data: raw, so Svelte doesn't proxy every coordinate.
	let land = $state.raw<any>(null);
	let neRivers = $state.raw<{ rank: number; geo: any }[] | null>(null);
	$effect(() => {
		if (!geo) return;
		// Tiles never zoom: the coarse coastline is plenty.
		if (mini) loadCoarse().then((c: any) => (land = { coarse: c }));
		else loadLand().then((l: any) => (land = l));
		if (!mini) loadRivers().then((r) => (neRivers = r));
	});

	// ---- which way is up -------------------------------------------------------
	// A real map can be turned so east, south or west is up. Everything is drawn
	// north up on the board, then the land, water and lines are turned (and
	// shrunk to fit) by one affine map, M; names, marks and stops are placed at
	// their turned points but stay upright.
	const canTurn = $derived(!!geo && !mini);
	/** How far the map is turned, clockwise in degrees: 0 is north up, 180 south up. */
	let turn = $state(0);
	/** The turn the slow layers (raster, shading) were last worked out for; trails `turn` while it moves. */
	let settled = $state(0);
	const turned = $derived(settled !== 0);
	/** Once turned, draw the wider area for good (till the world changes), so turning back is cheap too. */
	let wide = $state(false);
	$effect(() => {
		if (turned) wide = true;
	});

	const fit = $derived.by(() => {
		if (!geo) return null;
		const [w, s, e, n] = geo.box;
		return geoMercator().fitExtent(
			[
				[16, 16],
				[BW - 16, BH - 16]
			],
			{ type: 'MultiPoint', coordinates: [[w, n], [e, n], [w, s], [e, s]] } as any
		);
	});
	/** The story's box on the north-up board. */
	const boxR = $derived.by(() => {
		if (!fit || !geo) return null;
		const [w, s, e, n] = geo.box;
		const a = fit([w, n])!, b = fit([e, s])!;
		return { cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, w: Math.abs(b[0] - a[0]), h: Math.abs(b[1] - a[1]) };
	});
	/** How much a box turned by t degrees must shrink to fit the frame. */
	function turnScale(t: number, r: { w: number; h: number }) {
		const q = (t * Math.PI) / 180, cs = Math.abs(Math.cos(q)), sn = Math.abs(Math.sin(q));
		return Math.min(1, (BW - 32) / (r.w * cs + r.h * sn), (BH - 32) / (r.w * sn + r.h * cs));
	}
	function affineFor(t: number): Affine {
		t = foldTurn(t);
		if (!t || !boxR) return IDENT;
		const q = (t * Math.PI) / 180, s = turnScale(t, boxR);
		const a = Math.cos(q) * s, b = Math.sin(q) * s, c = -b, d = a;
		return { a, b, c, d, e: BW / 2 - (a * boxR.cx + c * boxR.cy), f: BH / 2 - (b * boxR.cx + d * boxR.cy) };
	}
	/** North-up board to the board as shown, now and as last settled. */
	const M = $derived(affineFor(turn));
	const Ms = $derived(affineFor(settled));
	const mScale = $derived(Math.hypot(M.a, M.b));
	const rot = (p: XY): XY => (M === IDENT ? p : applyA(M, p));
	/**
	 * The north-up area worth drawing. North up, the board; once turned, the
	 * circle any turn could bring into the frame, so turning further redraws
	 * nothing but the raster.
	 */
	const cover = $derived.by<[XY, XY]>(() => {
		if (!wide || !boxR) return [[-20, -20], [BW + 20, BH + 20]];
		let smin = 1;
		for (let t = 0; t < 180; t += 3) smin = Math.min(smin, turnScale(t, boxR));
		const R = Math.hypot(BW / 2 + 20, BH / 2 + 20) / smin;
		return [[boxR.cx - R, boxR.cy - R], [boxR.cx + R, boxR.cy + R]];
	});
	const proj = $derived(fit ? geoMercator().scale(fit.scale()).translate(fit.translate()).clipExtent(cover) : null);
	/** The cover as a lon/lat box, joined to `box`. */
	function coverLL(box: number[]) {
		if (!wide || !fit) return box;
		const a = fit.invert!(cover[0]), b = fit.invert!(cover[1]);
		if (!a || !b) return box;
		return [Math.max(-180, Math.min(box[0], a[0])), Math.max(-84, Math.min(box[1], b[1])), Math.min(180, Math.max(box[2], b[0])), Math.min(84, Math.max(box[3], a[1]))];
	}
	const path = $derived(proj ? geoPath(proj) : null);

	// Only the land, lakes and rivers near the frame: projecting the whole
	// world's coastline for every map is the costliest step of a draw.
	type Geom = { type: string; coordinates: any[] };
	function nearBox(g: Geom | undefined, box: number[], poly: boolean): Geom | null {
		if (!g) return null;
		const [w, s, e, n] = box;
		const hit = (ring: number[][]) => {
			let x0 = 180, x1 = -180, y0 = 90, y1 = -90;
			for (const [x, y] of ring) {
				if (x < x0) x0 = x;
				if (x > x1) x1 = x;
				if (y < y0) y0 = y;
				if (y > y1) y1 = y;
			}
			return x0 <= e && x1 >= w && y0 <= n && y1 >= s;
		};
		return { type: g.type, coordinates: g.coordinates.filter((c: any) => hit(poly ? c[0] : c)) };
	}
	const near = $derived.by(() => {
		if (!geo || !land) return null;
		const [w, s, e, n] = geo.box;
		const m = Math.max(e - w, n - s) * 0.3;
		const box = coverLL([w - m, s - m, e + m, n + m]);
		return { land: nearBox(mini ? land.coarse : land.land, box, true), lakes: nearBox(land.lakes, box, true), rivers: nearBox(land.rivers, box, false) };
	});
	const landD = $derived(path && near?.land ? (path(near.land as any) ?? '') : '');
	const toXY = (p: Pt | [number, number]): XY => (fit ? (fit(p) as XY) : [(p[0] / 100) * BW, (p[1] / 62) * BH]);

	// Far places the story truly goes to, each in a small boxed map of its own.
	const IW = 210;
	const IH = 130;
	// Turned, the insets go to whichever bottom corner has fewer places under it.
	const insetRight = $derived.by(() => {
		if (!geo?.insets?.length || !turned || !fit) return false;
		const n = geo.insets.length;
		let l = 0, r = 0;
		for (const p of geo.places) {
			const [x, y] = applyA(Ms, fit([p.lon, p.lat]) as XY);
			if (y < BH - 14 - n * (IH + 10)) continue;
			if (x < 14 + IW + 10) l++;
			else if (x > BW - 24 - IW) r++;
		}
		return r < l;
	});
	const insets = $derived(
		(geo?.insets ?? []).map((ins, i) => {
			const [w, s, e, n] = ins.box;
			const x0 = 14;
			const y0 = BH - 14 - (i + 1) * (IH + 10);
			const p = geoMercator()
				.fitExtent(
					[
						[x0 + 8, y0 + 18],
						[x0 + IW - 8, y0 + IH - 8]
					],
					{ type: 'MultiPoint', coordinates: [[w, n], [e, n], [w, s], [e, s]] } as any
				)
				.clipExtent([
					[x0, y0],
					[x0 + IW, y0 + IH]
				]);
			const inside = (geo?.places ?? []).filter((q) => q.lon >= w && q.lon <= e && q.lat >= s && q.lat <= n);
			return { name: ins.name, x0, y0, path: geoPath(p), pins: inside.map((q) => ({ ...q, xy: p([q.lon, q.lat]) as XY })) };
		})
	);

	type Pin = Place & { x: number; y: number; id: string };
	const pins = $derived<Pin[]>(
		geo
			? geo.places.map((p, i) => {
					const [x, y] = rot(toXY([p.lon, p.lat]));
					return { ...p, x, y, id: 'p' + i };
				})
			: drawn
				? drawn.places.map((p, i) => ({ ...p, x: (p.x / 100) * BW, y: (p.y / 62) * BH, id: 'p' + i }))
				: []
	);
	const regions = $derived(
		geo ? (geo.regions ?? []).map((r) => ({ name: r.name, xy: rot(toXY([r.lon, r.lat])) })) : (drawn?.regions ?? []).map((r) => ({ name: r.name, xy: toXY([r.x, r.y]) }))
	);
	const shapes = $derived((drawn?.shapes ?? []).map((sh) => ({ ...sh, d: smoothPath(sh.points.map(toXY), true) })));

	// ---- features: biomes, water, rivers, lakes, ranges, lines ---------------
	const biomeAreas = $derived((F.biomes ?? []).map((b, i) => ({ ...b, i, pts: b.points.map(toXY), d: smoothPath(b.points.map(toXY), true) })));
	const lakes = $derived((F.lakes ?? []).map((l) => ({ ...l, d: smoothPath(l.points.map(toXY), true) })));
	const rivers = $derived((F.rivers ?? []).map((r) => ({ ...r, pts: r.points.map(toXY), d: smoothPath(r.points.map(toXY)) })));
	const ranges = $derived(
		(F.ranges ?? []).map((r) => {
			const pts = r.points.map(toXY);
			return { ...r, pts, d: smoothPath(pts), ticks: hachures(pts, r.hills ? 11 : 8, r.hills ? 3.2 : 4.6) };
		})
	);
	const lines = $derived((F.lines ?? []).map((l) => ({ ...l, d: smoothPath(l.points.map(toXY)) })));

	// ---- zoom and pan, as a view box over the board --------------------
	let view = $state({ x: 0, y: 0, w: BW, h: BH });
	let W = $state(900); // the map's width on screen, in CSS pixels
	// Read the width from a ResizeObserver entry: bind:clientWidth would force a layout.
	function width(node: HTMLElement) {
		const ro = new ResizeObserver((es) => {
			const w = Math.round(es[0].contentRect.width);
			if (w && w !== W) W = w;
		});
		ro.observe(node);
		return { destroy: () => ro.disconnect() };
	}
	const k = $derived(BW / view.w);
	/** Board units per screen pixel: marks and text are scaled by this to keep their size. */
	const u = $derived(view.w / Math.max(200, W));
	/** Screen pixels per board unit. */
	const ppu = $derived(1 / u);
	function clampView(v: { x: number; y: number; w: number; h: number }) {
		const w = Math.min(BW, Math.max(BW / 8, v.w));
		const h = (w * BH) / BW;
		return { x: Math.min(BW - w, Math.max(0, v.x)), y: Math.min(BH - h, Math.max(0, v.y)), w, h };
	}
	function zoomAt(f: number, cx = view.x + view.w / 2, cy = view.y + view.h / 2) {
		const w = view.w / f;
		const h = (w * BH) / BW;
		view = clampView({ x: cx - ((cx - view.x) / view.w) * w, y: cy - ((cy - view.y) / view.h) * h, w, h });
	}
	// Turning: by hand (the compass), by key, or in a short sweep to a quarter.
	let tween = 0;
	let tweening = $state(false);
	/** Where a sweep is headed, so keys pressed during it step on from there. */
	let aim = 0;
	function applyTurn(t: number) {
		t = foldTurn(t);
		// Zoomed in, keep the middle of the view where it is.
		if (k > 1.01) {
			const c: XY = [view.x + view.w / 2, view.y + view.h / 2];
			const p = applyA(affineFor(t), applyA(invertA(M), c));
			view = clampView({ ...view, x: view.x + p[0] - c[0], y: view.y + p[1] - c[1] });
		}
		turn = t;
	}
	function turnTo(t: number, animate = true) {
		cancelAnimationFrame(tween);
		const from = turn;
		const d = foldTurn(t - from);
		if (reduced || !animate || Math.abs(d) < 1) {
			tweening = false;
			applyTurn(t);
			return;
		}
		aim = t;
		const dur = 240 + Math.abs(d) * 1.8;
		const t0 = performance.now();
		tweening = true;
		const frame = (now: number) => {
			const q = Math.min(1, (now - t0) / dur);
			applyTurn(q < 1 ? from + d * cubicInOut(q) : t);
			if (q < 1) tween = requestAnimationFrame(frame);
			else tweening = false;
		};
		tween = requestAnimationFrame(frame);
	}
	let dial = $state<{ id: number; x: number; y: number; cx: number; cy: number; a0: number; t0: number; moved: boolean } | null>(null);
	// The slow layers follow once the turning stops.
	$effect(() => {
		const t = turn;
		if (dial?.moved || tweening) return;
		const id = setTimeout(() => (settled = t), 160);
		return () => clearTimeout(id);
	});
	function dialDown(e: PointerEvent) {
		if (e.button) return;
		const el = e.currentTarget as HTMLElement;
		const r = el.getBoundingClientRect();
		cancelAnimationFrame(tween);
		tweening = false;
		const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
		dial = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy, a0: Math.atan2(e.clientY - cy, e.clientX - cx), t0: turn, moved: false };
		el.setPointerCapture(e.pointerId);
	}
	function dialMove(e: PointerEvent) {
		if (!dial || e.pointerId !== dial.id) return;
		if (!dial.moved && Math.hypot(e.clientX - dial.x, e.clientY - dial.y) < 4) return;
		dial.moved = true;
		const a = Math.atan2(e.clientY - dial.cy, e.clientX - dial.cx);
		applyTurn(dial.t0 + ((a - dial.a0) * 180) / Math.PI);
	}
	function dialUp(e: PointerEvent) {
		if (!dial || e.pointerId !== dial.id) return;
		const dragged = dial.moved;
		dial = null;
		if (e.type !== 'pointerup') return;
		if (!dragged) return turnTo(0);
		// Let go near a quarter, settle on it.
		const q = Math.round(turn / 90) * 90;
		if (Math.abs(turn - q) < 6) turnTo(q);
	}
	function dialKey(e: KeyboardEvent) {
		const st = e.shiftKey ? 5 : 15;
		const at = tweening ? aim : turn;
		const to: Record<string, number> = { ArrowRight: at + st, ArrowUp: at + st, ArrowLeft: at - st, ArrowDown: at - st, PageUp: at + 90, PageDown: at - 90, Home: 0, '0': 0, n: 0, e: -90, s: 180, w: 90 };
		const t = to[e.key.length === 1 ? e.key.toLowerCase() : e.key];
		if (t === undefined || e.metaKey || e.ctrlKey || e.altKey) return;
		e.preventDefault();
		turnTo(t, e.key.length === 1 || e.key.startsWith('Page') || e.key === 'Home');
	}
	const CARD = [
		{ ch: 'N', name: 'North', t: 0, b: 0 },
		{ ch: 'E', name: 'East', t: -90, b: 90 },
		{ ch: 'S', name: 'South', t: 180, b: 180 },
		{ ch: 'W', name: 'West', t: 90, b: 270 }
	];

	let svgEl = $state<SVGSVGElement>();
	const boardPt = (e: { clientX: number; clientY: number }) => {
		const r = svgEl!.getBoundingClientRect();
		return { x: view.x + ((e.clientX - r.left) / r.width) * view.w, y: view.y + ((e.clientY - r.top) / r.height) * view.h };
	};
	function wheel(e: WheelEvent) {
		if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 40 && !zoomed) return; // let the page scroll
		e.preventDefault();
		const p = boardPt(e);
		zoomAt(e.deltaY < 0 ? 1.25 : 0.8, p.x, p.y);
	}
	let drag = $state<{ x: number; y: number; vx: number; vy: number; id: number } | null>(null);
	function down(e: PointerEvent) {
		if ((e.target as Element).closest('.pin,.stop')) return;
		drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, id: e.pointerId };
		svgEl!.setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return;
		const r = svgEl!.getBoundingClientRect();
		view = clampView({ ...view, x: drag.vx - ((e.clientX - drag.x) / r.width) * view.w, y: drag.vy - ((e.clientY - drag.y) / r.height) * view.h });
	}
	const up = () => (drag = null);
	const zoomed = $derived(k > 1.01);

	// ---- layers -------------------------------------------------------------
	let layers = $state({ relief: true, heights: true, biomes: true, pop: true, minor: true });

	// ---- journeys ------------------------------------------------------------
	const JCOL = ['var(--hue)', 'oklch(0.56 0.1 250)', 'oklch(0.58 0.1 160)', 'oklch(0.55 0.12 320)', 'oklch(0.6 0.08 205)', 'oklch(0.6 0.12 45)'];
	const journeys = $derived(
		((geo?.routes ?? drawn?.routes ?? []) as Journey[]).map((j, i) => {
			const stopXY = (j.stops ?? []).map((s) => toXY(s.at));
			const line = j.points?.length ? j.points.map(toXY) : stopXY;
			const L = lengthOf(line);
			return { j, i, col: j.history ? 'var(--ink-2)' : JCOL[i % JCOL.length], line, d: polyPath(line), L, stops: (j.stops ?? []).map((s, n) => ({ ...s, n, xy: stopXY[n] })), dist: stopDistances(line, stopXY) };
		})
	);
	let jSel = $state(0);
	const J = $derived(journeys[Math.min(jSel, journeys.length - 1)]);
	/** The stop the walk has reached; null shows the whole journey. */
	let step = $state<number | null>(null);
	let playing = $state(false);
	const reveal = new Tween(0, { easing: cubicInOut });
	let playTimer: ReturnType<typeof setTimeout> | null = null;
	function stopPlay() {
		playing = false;
		if (playTimer) clearTimeout(playTimer);
		playTimer = null;
	}
	function goTo(n: number, animate = true) {
		if (!J) return;
		step = n;
		const d = J.dist[n] ?? J.L;
		const dur = reduced || !animate ? 0 : Math.min(1400, 350 + Math.abs(d - reveal.current) * 2.2);
		reveal.set(reduced ? J.L : d, { duration: dur });
		return dur;
	}
	function play() {
		if (!J?.stops.length) return;
		if (playing) return stopPlay();
		playing = true;
		const from = step === null || step >= J.stops.length - 1 ? 0 : step + 1;
		if (from === 0) reveal.set(0, { duration: 0 });
		const walk = (n: number) => {
			if (!playing) return;
			const dur = goTo(n) ?? 0;
			if (n >= J.stops.length - 1) {
				playTimer = setTimeout(() => (playing = false), dur);
				return;
			}
			playTimer = setTimeout(() => walk(n + 1), dur + (reduced ? 1600 : 900));
		};
		walk(from);
	}
	function whole() {
		stopPlay();
		step = null;
		reveal.set(J?.L ?? 0, { duration: 0 });
	}
	// A new map or journey starts whole.
	$effect(() => {
		world;
		jSel;
		untrack(whole);
	});
	$effect(() => {
		world;
		// Only a new world resets: the journeys are redrawn when the map turns too.
		untrack(() => {
			view = { x: 0, y: 0, w: BW, h: BH };
			cancelAnimationFrame(tween);
			tweening = false;
			turn = 0;
			settled = 0;
			wide = false;
			jSel = Math.max(0, journeys.findIndex((x) => !x.j.history));
		});
		return stopPlay;
	});
	const shownTo = $derived(step === null ? Infinity : reveal.current);
	/** The chosen journey's stops where they are shown. */
	const sXY = $derived(J ? J.stops.map((s) => (s.xy ? rot(s.xy) : null)) : []);

	// ---- labels: rank 1 always, rank 2 where there is room, rank 3 once zoomed in
	type Lab = { id: string; text: string; sub?: string; x: number; y: number; a: number; anchor: 'start' | 'middle' | 'end'; cls: string };
	const RANK3_PPU = 1.7; // screen pixels per board unit past which rank 3 appears
	type Cand = { id: string; text: string; sub?: string; rank: number; cls: string; fs: number; ls: number; at: XY; a: number; pin?: number };
	const cands = $derived.by<Cand[]>(() => {
		const out: Cand[] = [];
		pins.forEach((p) => out.push({ id: p.id, text: p.name + (p.uncertain ? '?' : ''), sub: geo && p.height ? ` ${p.height.toLocaleString('en')} m` : undefined, rank: p.rank ?? 2, cls: 'lp' + ((p.rank ?? 2) === 1 ? ' r1' : (p.rank ?? 2) === 3 ? ' r3' : '') + (p.uncertain ? ' unsure' : ''), fs: (p.rank ?? 2) === 1 ? 12.5 : (p.rank ?? 2) === 3 ? 10.5 : 11.5, ls: 0, at: [p.x, p.y], a: 0, pin: 1 }));
		(F.water ?? []).forEach((w, i) => {
			const big = w.kind === 'ocean' || w.kind === 'sea';
			out.push({ id: 'w' + i, text: w.name, rank: w.rank ?? 2, cls: 'lw' + (big ? ' big' : ''), fs: big ? 12 : w.kind === 'river' ? 10 : 10.5, ls: big ? 1.4 : 0.4, at: rot(toXY(w.at)), a: w.angle ? upright(w.angle + turn) : 0 });
		});
		ranges.forEach((r, i) => {
			if (r.pts.length < 2) return;
			const m = midAngle(r.pts, turn);
			out.push({ id: 'g' + i, text: r.name, rank: r.rank ?? 2, cls: 'lr' + (r.hills ? ' hills' : ''), fs: 9.5, ls: 1.6, at: rot(m.p), a: m.a });
		});
		rivers.forEach((r, i) => {
			if (!r.name || r.pts.length < 2) return;
			const m = midAngle(r.pts, turn);
			out.push({ id: 'v' + i, text: r.name, rank: r.rank ?? 3, cls: 'lw', fs: 9.5, ls: 0.3, at: rot(m.p), a: m.a });
		});
		biomeAreas.forEach((b) => {
			if (!b.name || b.kind === 'ocean') return;
			const c = b.pts.reduce((a, p) => [a[0] + p[0] / b.pts.length, a[1] + p[1] / b.pts.length], [0, 0]);
			out.push({ id: 'b' + b.i, text: b.name, rank: b.rank ?? 3, cls: 'lb', fs: 10, ls: 0.6, at: rot(c as XY), a: 0 });
		});
		return out.sort((a, b) => a.rank - b.rank || (b.pin ?? 0) - (a.pin ?? 0));
	});
	const labels = $derived.by(() => {
		const out: Lab[] = [];
		const placed: { x: number; y: number; w: number; h: number }[] = [];
		// Region names claim their room first.
		for (const r of mini ? [] : regions) {
			const w = (r.name.length * 13 * 0.6 + r.name.length * 0.8) * u;
			placed.push({ x: r.xy[0] - w / 2, y: r.xy[1] - 12 * u, w, h: 16 * u });
		}
		const vx0 = view.x, vy0 = view.y, vx1 = view.x + view.w, vy1 = view.y + view.h;
		const hits = (r: { x: number; y: number; w: number; h: number }) => placed.some((q) => r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h);
		const inView = (r: { x: number; y: number; w: number; h: number }) => r.x >= vx0 && r.x + r.w <= vx1 && r.y >= vy0 && r.y + r.h <= vy1;
		// The compass and the zoom buttons sit over the map's top corners.
		if (!mini) {
			placed.push({ x: vx0 + view.w - 150 * u, y: vy0, w: 150 * u, h: 36 * u });
			if (canTurn) placed.push({ x: vx0, y: vy0, w: 78 * u, h: 78 * u });
		}
		// Pins' own marks are obstacles too, so names don't sit on other places.
		if (!mini) for (const p of pins) if (p.x >= vx0 && p.x <= vx1 && p.y >= vy0 && p.y <= vy1) placed.push({ x: p.x - 3 * u, y: p.y - 3 * u, w: 6 * u, h: 6 * u });
		// So are the numbered stops of the journey on show.
		if (!mini && J)
			J.stops.forEach((st) => {
				const q = sXY[st.n];
				if (q && J.dist[st.n] <= shownTo + 0.5) placed.push({ x: q[0] - 6 * u, y: q[1] - 6 * u, w: 12 * u, h: 12 * u });
			});
		let shown = 0;
		// A place that shares its name with a range or water label (Emyn Muil) is
		// named once: the feature first, the place only if the feature found no room.
		const feat = new Set(cands.filter((c) => !c.pin).map((c) => c.text));
		const ordered = [...cands.filter((c) => !(c.pin && feat.has(c.text.replace(/\?$/, '')))), ...cands.filter((c) => c.pin && feat.has(c.text.replace(/\?$/, '')))];
		const shownFeat = new Set<string>();
		for (const c of ordered) {
			if (c.pin && shownFeat.has(c.text.replace(/\?$/, ''))) continue;
			if (mini && (c.rank !== 1 || !c.pin || shown >= 5)) continue;
			if (c.rank === 3 && (!layers.minor || ppu < RANK3_PPU)) continue;
			if (c.at[0] < vx0 || c.at[0] > vx1 || c.at[1] < vy0 || c.at[1] > vy1) continue;
			const w = ((c.text.length + (c.sub?.length ?? 0) * 0.85) * (c.fs * 0.55 + c.ls) + 4) * u;
			const h = c.fs * 1.2 * u;
			if (c.pin) {
				const off = 6 * u;
				const [x, y] = c.at;
				const tries = [
					{ r: { x: x + off, y: y - h / 2, w, h }, at: [x + off, y + h * 0.32], anchor: 'start' as const },
					{ r: { x: x - off - w, y: y - h / 2, w, h }, at: [x - off, y + h * 0.32], anchor: 'end' as const },
					{ r: { x: x - w / 2, y: y - off - h, w, h }, at: [x, y - off - h * 0.2], anchor: 'middle' as const },
					{ r: { x: x - w / 2, y: y + off, w, h }, at: [x, y + off + h * 0.8], anchor: 'middle' as const }
				];
				// Placed pins' own marks were added as obstacles: ignore this pin's.
				const ok = tries.find((t) => inView(t.r) && !hits(t.r));
				if (ok || (c.rank === 1 && !mini)) {
					const pick = ok ?? tries.find((t) => inView(t.r)) ?? tries[0];
					placed.push(pick.r);
					out.push({ id: c.id, text: c.text, sub: c.sub, x: pick.at[0], y: pick.at[1], a: 0, anchor: pick.anchor, cls: c.cls });
					shown++;
				}
			} else {
				const r = turnedBox(c.at, w, h, c.a);
				if ((!hits(r) && inView(r)) || c.rank === 1) {
					placed.push(r);
					shownFeat.add(c.text);
					out.push({ id: c.id, text: c.text, x: c.at[0], y: c.at[1] + h * 0.32 * Math.cos((c.a * Math.PI) / 180), a: c.a, anchor: 'middle', cls: c.cls });
				}
			}
		}
		return out;
	});
	const labelled = $derived(new Set(labels.map((l) => l.id)));

	let hover = $state<Pin | null>(null);
	let hoverStop = $state<number | null>(null);
	const KIND: Record<PlaceKind, string> = {
		capital: 'Capital',
		city: 'City',
		town: 'Town',
		village: 'Village',
		fortress: 'Fortress',
		port: 'Port',
		holy: 'Holy place',
		ruin: 'Ruin',
		battle: 'Battle',
		nature: 'Landmark',
		realm: 'Realm',
		site: 'Site',
		planet: 'Planet',
		station: 'Station'
	};
	const kinds = $derived([...new Set(pins.map((p) => p.kind))]);
	const IS: Record<string, string> = { real: 'a real place', invented: 'the story’s own place', guess: 'a real place it has been identified with' };

	// ---- the raster under a geo map: relief, vegetation today, people today --
	let stage = $state<HTMLDivElement>();
	let canvas = $state<HTMLCanvasElement>();
	let grids = $state.raw<{ relief: Grid[]; pop: Grid[]; biome: Grid[]; height: Grid[] } | null>(null);
	let sampled: Sampled | null = null;
	let rasterScale = 1;
	/** The turn the canvas was sampled with. */
	let rasterM: Affine = IDENT;
	/** The same turn, for the canvas's CSS: while the map turns, the old canvas is turned with it until a new one is ready. */
	let rasterShownM = $state.raw<Affine>(IDENT);
	let rasterOn = $state(false);
	let biomeSeen = $state.raw<Biome[]>([]);
	$effect(() => {
		grids = null;
		rasterOn = false;
		if (!geo || mini) return;
		const ids = gridsFor(geo.box);
		let live = true;
		Promise.all((['relief', 'pop', 'biome', 'height'] as const).map((kd) => Promise.all(ids.map((id) => loadGrid(kd, id))))).then(([r, p, b, hh]) => {
			const ok = (gs: (Grid | null)[]) => gs.filter((g): g is Grid => !!g);
			if (live) grids = { relief: ok(r), pop: ok(p), biome: ok(b), height: ok(hh) };
		});
		return () => (live = false);
	});
	$effect(() => {
		const g = grids;
		const pr = fit;
		const w = W;
		const m = Ms;
		const t = settled;
		if (!g || !pr || !canvas || !geo) return;
		const lat0 = (geo.box[1] + geo.box[3]) / 2;
		// Source grids are no finer than ~1.5 pixels per board unit: don't sample finer.
		const scale = Math.max(0.8, Math.min(1.5, (w * (window.devicePixelRatio || 1)) / BW));
		const cw = Math.round(BW * scale);
		const ch = Math.round(BH * scale);
		let dead = false;
		// Wait for the width to settle, then sample in slices that yield to the page.
		const id = setTimeout(async () => {
			// Turned, sample through the turn too, and keep the heights to shade from.
			let src: any = pr;
			if (m !== IDENT) {
				const mi = invertA(m);
				src = (p: [number, number]) => {
					const q = pr(p);
					return q && applyA(m, q as XY);
				};
				src.invert = (xy: [number, number]) => pr.invert!(applyA(mi, xy));
			}
			const got = await sampleBaseAsync(src, cw, ch, scale, g.relief, g.pop, g.biome, g.height, () => dead, !!t);
			if (!got || dead || !canvas) return;
			if (t && got.metres) {
				// Ground metres per canvas pixel at the middle of the map (Mercator).
				const mPer = (6371008 * Math.cos((lat0 * Math.PI) / 180)) / pr.scale() / (Math.hypot(m.a, m.b) * scale);
				// How wide a cell of the finest height grid under the middle is, in canvas pixels.
				const lon0 = (geo.box[0] + geo.box[2]) / 2;
				const ppd = Math.max(...g.height.filter((q) => q.box[0] <= lon0 && q.box[2] >= lon0 && q.box[1] <= lat0 && q.box[3] >= lat0).map((q) => q.ppd), 1);
				const cellPx = ((pr.scale() * Math.PI) / 180) * Math.hypot(m.a, m.b) * scale / ppd;
				const it = reliefFromHeight(got, mPer, cellPx);
				for (;;) {
					const t0 = performance.now();
					let r = it.next();
					while (!r.done && performance.now() - t0 < 12) r = it.next();
					if (r.done) break;
					await new Promise((res) => setTimeout(res, 0));
					if (dead) return;
				}
			}
			got.metres = undefined;
			if (!stage) return;
			const img = await paintBaseAsync(new ImageData(cw, ch), got, paintOpts(), () => dead);
			if (!img || dead || !canvas) return;
			sampled = got;
			rasterScale = scale;
			rasterM = m;
			const seen = new Set<Biome>();
			if (sampled.biA) for (let i = 0; i < sampled.biA.length; i += 37) {
				const b = RESOLVE_BIOME[sampled.biA[i]];
				if (b) seen.add(b);
			}
			biomeSeen = [...seen];
			canvas.width = cw;
			canvas.height = ch;
			canvas.getContext('2d')!.putImageData(img, 0, 0);
			clipToLand();
			rasterShownM = m;
			rasterOn = true;
		}, 120);
		return () => {
			dead = true;
			clearTimeout(id);
		};
	});

	// ---- topography: contours and tints ---------------------------------------
	/** Contour paths on the board, and the field they came from. */
	let contours = $state.raw<{ level: number; major: boolean; d: string }[]>([]);
	let topStep = $state({ step: 0, every: 0 });
	// Geo: the finest height grid that holds the whole frame.
	$effect(() => {
		const g = grids;
		const pr = fit;
		if (!g || !pr || !geo || !g.height.length) {
			if (!drawn) contours = [];
			return;
		}
		const [w0, s0, e0, n0] = geo.box;
		const m = Math.max(e0 - w0, n0 - s0) * 0.15;
		const box0 = [w0 - m, s0 - m, e0 + m, n0 + m];
		const hg = [...g.height].sort((a, b) => b.ppd - a.ppd).find((q) => q.box[0] <= box0[0] && q.box[1] <= box0[1] && q.box[2] >= box0[2] && q.box[3] >= box0[3]) ?? g.height.find((q) => q.id === 'world');
		if (!hg) return;
		// Turned, the frame reaches further out: draw as far as the grid goes.
		const box = coverLL(box0);
		let dead = false;
		const id = setTimeout(async () => {
			const x0 = Math.max(0, Math.floor((box[0] - hg.box[0]) * hg.ppd)), x1 = Math.min(hg.w, Math.ceil((box[2] - hg.box[0]) * hg.ppd));
			const y0 = Math.max(0, Math.floor((hg.box[3] - box[3]) * hg.ppd)), y1 = Math.min(hg.h, Math.ceil((hg.box[3] - box[1]) * hg.ppd));
			const fw = x1 - x0, fh = y1 - y0;
			if (fw < 3 || fh < 3) return;
			const data = new Float32Array(fw * fh);
			let max = 0;
			for (let y = 0; y < fh; y++)
				for (let x = 0; x < fw; x++) {
					const v = metresOf(hg.data[(y + y0) * hg.w + x + x0]);
					data[y * fw + x] = v;
				}
			const f: Field = blur({ w: fw, h: fh, data }, 1);
			// The highest ground inside the frame itself sets the contour interval.
			for (let y = 0; y < fh; y++)
				for (let x = 0; x < fw; x++) {
					const lon = hg.box[0] + (x + x0 + 0.5) / hg.ppd, lat = hg.box[3] - (y + y0 + 0.5) / hg.ppd;
					if (lon >= w0 && lon <= e0 && lat >= s0 && lat <= n0) max = Math.max(max, f.data[y * fw + x]);
				}
			const { levels, every, step } = geoLevels(max);
			// A level at a time, so no task runs long; the old lines stay till the new are done.
			const out: typeof contours = [];
			for (let i = 0; i < levels.length; i++) {
				const [c] = contourPaths(f, [levels[i]], (x, y) => pr([hg.box[0] + (x + x0 + 0.5) / hg.ppd, hg.box[3] - (y + y0 + 0.5) / hg.ppd]) as XY);
				out.push({ ...c, major: (i + 1) % every === 0 });
				await new Promise((res) => setTimeout(res, 0));
				if (dead) return;
			}
			topStep = { step, every };
			contours = out;
		}, 160);
		return () => {
			dead = true;
			clearTimeout(id);
		};
	});
	// Drawn worlds: a field estimated from the map's own features.
	let field = $state.raw<Field | null>(null);
	let fieldCanvas = $state<HTMLCanvasElement>();
	$effect(() => {
		field = null;
		if (!drawn || space || mini) return;
		const d = drawn;
		const id = setTimeout(() => {
			const f = drawnField(d.features ?? {}, d.shapes ?? []);
			field = f;
			contours = contourPaths(f, [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2], (x, y) => [x * 5, y * 5], 2);
		}, 60);
		return () => clearTimeout(id);
	});
	function paintDrawn() {
		if (!fieldCanvas || !field || !stage) return;
		const cs = getComputedStyle(stage);
		const v = (k: string) => cs.getPropertyValue(k).trim();
		fieldCanvas.width = field.w;
		fieldCanvas.height = field.h;
		fieldCanvas.getContext('2d')!.putImageData(
			paintField(field, {
				tint: layers.heights,
				shade: layers.relief,
				scaleM: 3200,
				shadeRGB: rgbOf(v('--relief-shade')),
				shadeA: (+v('--relief-shade-a') || 0.4) * 0.8,
				lightRGB: rgbOf(v('--relief-light')),
				lightA: +v('--relief-light-a') || 0.2,
				tintA: +v('--tint-a') || 1
			}),
			0,
			0
		);
	}
	$effect(() => {
		field;
		fieldCanvas;
		layers.heights;
		layers.relief;
		paintDrawn();
	});
	// Tints by height code, cached per theme strength.
	let tintCache: { a: number; t: number[][] } | null = null;
	function tintCode(a: number) {
		if (!tintCache || tintCache.a !== a) tintCache = { a, t: Array.from({ length: 256 }, (_, c) => tintAt(metresOf(c), a)) };
		const t = tintCache.t;
		return (c: number) => t[c];
	}
	function paintOpts(): BasePaint {
		const cs = getComputedStyle(stage!);
		const v = (k: string) => cs.getPropertyValue(k).trim();
		return {
			relief: layers.relief,
			pop: layers.pop,
			shade: rgbOf(v('--relief-shade')),
			light: rgbOf(v('--relief-light')),
			people: rgbOf(v('--people')),
			shadeAlpha: +v('--relief-shade-a') || 0.4,
			lightAlpha: +v('--relief-light-a') || 0.2,
			peopleAlpha: +v('--people-a') || 0.6,
			biomes: layers.biomes ? RESOLVE_RGB : null,
			biomeAlpha: +v('--biome-a') || 0.4,
			tint: layers.heights ? tintCode(+v('--tint-a') || 1) : null
		};
	}
	function paint() {
		if (!canvas || !sampled || !stage || !near?.land || !fit) return;
		paintBase(canvas.getContext('2d')!, sampled, paintOpts());
		clipToLand();
	}
	let landClip: { d: string; p: Path2D } | null = null;
	/** Keep the raster inside the map's own (finer) coastline. */
	function clipToLand() {
		if (!canvas || !landD) return;
		// The land's SVG path, reused: projecting the coastline again is the slow part.
		if (landClip?.d !== landD) landClip = { d: landD, p: new Path2D(landD) };
		const ctx = canvas.getContext('2d')!;
		ctx.save();
		ctx.globalCompositeOperation = 'destination-in';
		const m = rasterM, rs = rasterScale;
		ctx.setTransform(rs * m.a, rs * m.b, rs * m.c, rs * m.d, rs * m.e, rs * m.f);
		ctx.fill(landClip.p);
		ctx.restore();
	}
	$effect(() => {
		layers.relief;
		layers.pop;
		layers.biomes;
		layers.heights;
		near;
		// A raster for another turn is about to be replaced: don't paint it.
		if (untrack(() => rasterShownM === Ms)) paint();
	});
	onMount(() => {
		const themed = stage?.closest('[data-theme]');
		if (!themed) return;
		const mo = new MutationObserver(() => requestAnimationFrame(() => (paint(), paintDrawn())));
		mo.observe(themed, { attributes: true, attributeFilter: ['data-theme'] });
		return () => mo.disconnect();
	});

	// The legend's biome swatches: drawn areas plus, with the layer on, the raster's.
	const legendBiomes = $derived(
		[...new Set([...biomeAreas.filter((b) => b.kind !== 'ocean').map((b) => b.kind), ...(layers.biomes && rasterOn ? biomeSeen : []), ...pins.filter((p) => p.terrain).map((p) => p.terrain!)])].filter((b) => b !== 'ocean')
	);
	const bgs = $derived(geo ? 'geo' : space ? 'space' : 'drawn');
	/** CSS for the canvas: the view, after any turn since it was sampled. */
	const rasterCss = $derived.by(() => {
		let t = `transform:scale(${k}) translate(${(-view.x / BW) * 100}%, ${(-view.y / BH) * 100}%)`;
		if (M !== rasterShownM) {
			const d = thenA(invertA(rasterShownM), M);
			const px = W / BW;
			if (Math.abs(d.a - 1) > 1e-6 || Math.abs(d.b) > 1e-6 || Math.abs(d.e) > 1e-3 || Math.abs(d.f) > 1e-3) t += ` matrix(${d.a}, ${d.b}, ${d.c}, ${d.d}, ${d.e * px}, ${d.f * px})`;
		}
		return t;
	});
</script>

{#snippet mark(kd: PlaceKind, terrain?: Biome)}
	{#if kd === 'capital'}
		<circle r="5" class="ring thin" /><circle r="2.6" class="mk" />
	{:else if kd === 'city'}
		<circle r="3.1" class="mk" />
	{:else if kd === 'town'}
		<circle r="2.3" class="mk" />
	{:else if kd === 'village'}
		<circle r="1.6" class="mk soft" />
	{:else if kd === 'fortress'}
		<path d="M-3.2 3.2V-1.6H-1.6V-3.2H1.6V-1.6H3.2V3.2Z" class="ring" />
	{:else if kd === 'port'}
		<path d="M0-3.6V3.2M-3.2 0.6A3.2 3.2 0 0 0 3.2 0.6M-1.6-2.2H1.6" class="ln" />
	{:else if kd === 'holy'}
		<circle r="4" class="ring" /><circle r="1.3" class="mk" />
	{:else if kd === 'ruin'}
		<circle r="3.4" class="ring broken" />
	{:else if kd === 'battle'}
		<path d="M-3-3L3 3M3-3L-3 3" class="x" />
	{:else if kd === 'nature'}
		<path d="M0-3.8L3.4 2.8H-3.4Z" class="ring" />
	{:else if kd === 'realm'}
		<path d="M0-4L4 0L0 4L-4 0Z" class="ring" />
	{:else if kd === 'planet'}
		<circle r="3.5" class="planet" style:fill={terrain ? rgbCss(terrain) : undefined} />
	{:else if kd === 'station'}
		<path d="M-2.6-2.6H2.6V2.6H-2.6Z" class="ring" /><path d="M-4.4 0H4.4" class="ln" />
	{:else}
		<rect x="-2.2" y="-2.2" width="4.4" height="4.4" class="mk" />
	{/if}
{/snippet}

<div class="smap {bgs}" class:mini style="--hue:{hue}">


	{#if !mini && journeys.length > 1}
		<div class="jsw" role="radiogroup" aria-label="Which journey">
			{#each journeys as x}
				<button role="radio" aria-checked={jSel === x.i} class:on={jSel === x.i} onclick={() => (jSel = x.i)} style="--jc:{x.col}"
					><i aria-hidden="true"></i>{x.j.name}{#if x.j.history}<span class="k"> (history)</span>{/if}</button
				>
			{/each}
		</div>
	{/if}

	<div class="stage" bind:this={stage} use:width>
	{#if !mini}<div class="tools">
			<button onclick={() => zoomAt(1.5)} aria-label="Zoom in">+</button>
			<button onclick={() => zoomAt(1 / 1.5)} aria-label="Zoom out" disabled={!zoomed}>−</button>
			<button onclick={() => (view = { x: 0, y: 0, w: BW, h: BH })} disabled={!zoomed}>Whole map</button>
		</div>{/if}
		{#if canTurn}
			<div class="compass" class:off={turn !== 0}>
				<div
					class="dial"
					class:grab={dial?.moved}
					role="slider"
					tabindex="0"
					aria-label="Map direction"
					aria-valuemin={-179}
					aria-valuemax={180}
					aria-valuenow={Math.round(turn)}
					aria-valuetext={upWords(turn)}
					title="Map direction: {upWords(turn)}. Drag to turn, click for north up."
					onpointerdown={dialDown}
					onpointermove={dialMove}
					onpointerup={dialUp}
					onpointercancel={dialUp}
					onkeydown={dialKey}
				>
					<svg viewBox="-20 -20 40 40" aria-hidden="true">
						<circle r="19" class="face" />
						<g transform="rotate({turn})">
							{#each [45, 135, 225, 315] as b}<path d="M0 -18.5V-16" transform="rotate({b})" class="tick" />{/each}
							<path d="M0 -15L4.2 0H-4.2Z" class="needle" />
							<path d="M0 15L4.2 0H-4.2Z" class="needle s" />
						</g>
						<circle r="1.6" class="hub" />
					</svg>
				</div>
				{#each CARD as c}
					{@const q = ((turn + c.b) * Math.PI) / 180}
					<button
						class="cp"
						class:n={c.ch === 'N'}
						aria-label="{c.name} up"
						aria-pressed={Math.abs(foldTurn(turn - c.t)) < 0.5}
						style="transform:translate({Math.sin(q) * 27}px, {-Math.cos(q) * 27}px)"
						onclick={() => turnTo(c.t)}>{c.ch}</button
					>
				{/each}
			</div>
		{/if}
		<svg class="board base" viewBox="{view.x} {view.y} {view.w} {view.h}" aria-hidden="true" style="--u:{u}">
			{#if !space}<rect width={BW} height={BH} class="sea" />{/if}
			<g transform={M === IDENT ? undefined : svgA(M)} style="--u:{u / mScale}">
				{#if path}
					<path d={path(geoGraticule10()) ?? ''} class="grat" />
					{#if landD}<path d={landD} class="land" />{/if}
				{/if}
				{#if !space}
					{#each shapes as sh}
						<path d={sh.d} class={sh.water ? 'water' : 'land'} />
					{/each}
				{/if}
			</g>
		</svg>
		{#if drawn && !space && !mini}
			<canvas
				bind:this={fieldCanvas}
				class="raster field"
				class:shown={!!field}
				style="transform:scale({k}) translate({(-view.x / BW) * 100}%, {(-view.y / BH) * 100}%)"
				aria-hidden="true"
			></canvas>
		{/if}
		{#if geo && !mini}
			<canvas
				bind:this={canvas}
				class="raster"
				class:shown={rasterOn}
				style={rasterCss}
				aria-hidden="true"
			></canvas>
		{/if}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<svg
			bind:this={svgEl}
			viewBox="{view.x} {view.y} {view.w} {view.h}"
			class="board top"
			class:grab={!!drag}
			style="--u:{u}"
			role={mini ? 'img' : 'group'}
			aria-label="Map: {pins.length} places"
			onwheel={mini ? undefined : wheel}
			onpointerdown={mini ? undefined : down}
			onpointermove={move}
			onpointerup={up}
			onpointercancel={up}
		>
			<g transform={M === IDENT ? undefined : svgA(M)} style="--u:{u / mScale}">
			{#if geo && !mini}
				<path d={near?.lakes ? (path?.(near.lakes as any) ?? '') : ''} class="water" />
			{/if}
			{#if space}
				{#each shapes as sh}
					<path d={sh.d} class="area" />
				{/each}
			{/if}
			{#each biomeAreas as b}
				{#if b.kind === 'ocean'}
					<path d={b.d} class="water" />
				{:else}
					<path d={b.d} class="biome" class:faint={mini} class:spacey={space} style:fill={rgbCss(b.kind)}><title>{b.name ?? BIOME_NAME[b.kind]}</title></path>
				{/if}
			{/each}
			{#each lakes as l}
				<path d={l.d} class="water"><title>{l.name ?? ''}</title></path>
			{/each}
			{#if layers.heights && !mini}
				<g class="contours" class:est={!!drawn}>
					{#each contours as c (c.level)}<path d={c.d} class:major={c.major} />{/each}
				</g>
			{/if}
			{#if geo && !mini && neRivers}
				{#each neRivers as r (r.rank)}
					<path d={path?.(r.geo) ?? ''} class="river" style="stroke-width:calc(var(--u) * {r.rank <= 1 ? 1.1 : r.rank <= 3 ? 0.8 : 0.55}px)" />
				{/each}
			{:else if geo && mini && land}
				<path d={near?.rivers ? (path?.(near.rivers as any) ?? '') : ''} class="river" style="stroke-width:calc(var(--u) * 0.6px)" />
			{/if}
			{#each rivers as r}
				<path d={r.d} class="river" style="stroke-width:calc(var(--u) * {(r.rank ?? 2) === 1 ? 1.3 : 0.9}px)" />
			{/each}
			{#each mini ? [] : ranges as r}
				<g class="range" class:hills={r.hills}>
					<path d={r.ticks} class="hach" />
					<path d={r.d} class="ridge" />
				</g>
			{/each}
			{#each mini ? lines.filter((l) => l.kind !== 'road') : lines as l}
				<path d={l.d} class="line {l.kind}"><title>{l.name ?? ''}</title></path>
			{/each}
			</g>
			{#each mini || W < 520 ? [] : insets as ins}
				<g class="inset" transform={insetRight ? `translate(${BW - 28 - IW} 0)` : undefined}>
					<rect x={ins.x0} y={ins.y0} width={IW} height={IH} class="inset-bg" />
					{#if land}<path d={ins.path(land.coarse) ?? ''} class="land" />{/if}
					<text x={ins.x0 + 8} y={ins.y0 + 13} class="inset-name">{ins.name}</text>
					{#each ins.pins as q}
						<circle cx={q.xy[0]} cy={q.xy[1]} r="3" class="mk" /><text x={q.xy[0] + 6} y={q.xy[1] + 4} class="inset-lab">{q.name}</text>
					{/each}
				</g>
			{/each}
			{#each mini ? [] : regions as r}
				<text transform="translate({r.xy[0]} {r.xy[1]}) scale({u})" class="region" class:spacey={space}>{r.name}</text>
			{/each}

			<!-- journeys: the others quiet, the chosen one walked stop by stop -->
			<g transform={M === IDENT ? undefined : svgA(M)} style="--u:{u / mScale}">
			{#each journeys as x (x.i)}
				{@const sel = J === x}
				<path
					d={x.d}
					class="route"
					class:sel={sel && !mini}
					class:hist={x.j.history}
					class:dashed={x.j.dashed}
					pathLength={x.L || 1}
					style="stroke:{x.col};{sel && !mini && step !== null ? `stroke-dasharray:${reveal.current} ${x.L + 1}` : ''}"><title>{x.j.name}</title></path
				>
			{/each}
			{#if J && !mini && step !== null}
				<!-- the rest of the chosen journey, faint, so the walk has somewhere to go -->
				<path d={J.d} class="route ghost" style="stroke:{J.col}" />
			{/if}
			</g>

			{#each mini ? [] : pins as p (p.id)}
				<g
					class="pin {p.kind}"
					class:on={hover === p}
					class:unsure={p.uncertain}
					class:minor={(p.rank ?? 2) === 3}
					role="button"
					tabindex="0"
					aria-label="{p.name}, {KIND[p.kind]?.toLowerCase() ?? p.kind}{p.uncertain ? ', place uncertain' : ''}. {p.note}{p.t !== undefined && onjump ? ' Enter shows it on the timeline.' : ''}"
					onpointerenter={() => (hover = p)}
					onpointerleave={() => (hover = null)}
					onfocus={() => (hover = p)}
					onblur={() => (hover = null)}
					onclick={() => p.t !== undefined && onjump?.(p.t)}
					onkeydown={(e) => e.key === 'Enter' && p.t !== undefined && onjump?.(p.t)}
					transform="translate({p.x} {p.y}) scale({u})"
				>
					<circle r="9" class="hit" />
					{@render mark(p.kind, p.terrain)}
					{#if p.uncertain}<circle r="6.5" class="unsure-ring" />{/if}
				</g>
			{/each}

			{#if J && !mini}
				{#each J.stops as s (s.n)}
					{@const q = sXY[s.n]}
					{#if q && J.dist[s.n] <= shownTo + 0.5}
						<g
							class="stop {s.is ?? 'real'}"
							class:cur={step === s.n}
							style="--jc:{J.col}"
							role="button"
							tabindex="0"
							aria-label="Stop {s.n + 1}: {s.name}{s.is ? ', ' + IS[s.is] : ''}. {s.note ?? ''}{s.t !== undefined && onjump ? ' Enter shows it on the timeline.' : ''}"
							transform="translate({q[0]} {q[1]}) scale({u})"
							onpointerenter={() => (hoverStop = s.n)}
							onpointerleave={() => (hoverStop = null)}
							onfocus={() => (hoverStop = s.n)}
							onblur={() => (hoverStop = null)}
							onclick={() => {
								stopPlay();
								goTo(s.n, false);
								if (s.t !== undefined) onjump?.(s.t);
							}}
							onkeydown={(e) => {
								if (e.key !== 'Enter') return;
								stopPlay();
								goTo(s.n, false);
								if (s.t !== undefined) onjump?.(s.t);
							}}
						>
							<circle r="9" class="hit" />
							<circle r="5.6" class="sdot" />
							<text y="2.6" class="snum">{s.n + 1}</text>
							{#if hoverStop === s.n || step === s.n}<text x="9" y="3.6" class="sname">{s.name}</text>{/if}
						</g>
					{/if}
				{/each}
			{/if}

			<!-- every name in one pass, sized for the screen -->
			<g class="labels" aria-hidden="true">
				{#each labels as l (l.id)}
					<text transform="translate({l.x} {l.y}) scale({u}){l.a ? ` rotate(${l.a})` : ''}" text-anchor={l.anchor} class={l.cls}>{l.text}{#if l.sub}<tspan class="hgt">{l.sub}</tspan>{/if}</text>
				{/each}
				{#if hover && !labelled.has(hover.id)}
					<text transform="translate({hover.x} {hover.y}) scale({u})" x="7" y="4" class="lp">{hover.name}</text>
				{/if}
			</g>
			{#if mini}
				{#each pins as p (p.id)}
					<circle cx={p.x} cy={p.y} r={((p.rank ?? 2) === 1 ? 2.6 : 1.5) * u} class="mk" class:soft={(p.rank ?? 2) === 3} />
				{/each}
			{/if}
		</svg>
	</div>

	{#if !mini}
		{#if J && J.stops.length}
			<div class="walk">
				<button class="play" onclick={play} aria-label={playing ? 'Pause the journey' : 'Walk the journey stop by stop'}>{playing ? 'Pause' : step === null ? 'Walk the journey' : 'Go on'}</button>
				<input
					type="range"
					min="0"
					max={J.stops.length - 1}
					value={step ?? J.stops.length - 1}
					aria-label="Stop on {J.j.name}"
					aria-valuetext={step === null ? 'Whole journey' : `${step + 1}: ${J.stops[step].name}`}
					oninput={(e) => {
						stopPlay();
						goTo(+(e.currentTarget as HTMLInputElement).value, false);
					}}
				/>
				<button class="plain" onclick={whole} disabled={step === null}>Whole route</button>
			</div>
			{#if J.j.reading}<p class="fine">{J.j.reading}</p>{/if}
		{/if}
		<p class="note" aria-live="polite">
			{#if hover}
				<b>{hover.name}</b> <span class="k">{KIND[hover.kind] ?? hover.kind}{hover.height ? `, ${hover.height.toLocaleString('en')} m` : ''}{hover.uncertain ? ', place uncertain' : ''}.</span>
				{hover.note}
				{#if hover.t !== undefined && onjump}<span class="k"> Click to see it on the timeline.</span>{/if}
			{:else if J && (hoverStop ?? step) !== null}
				{@const s = J.stops[(hoverStop ?? step)!]}
				<b>{s.n + 1}. {s.name}</b>
				{#if s.is}<span class="k">{IS[s.is][0].toUpperCase() + IS[s.is].slice(1)}.</span>{/if}
				{s.note ?? ''}
				{#if s.t !== undefined && onjump}<span class="k"> Click it to see it on the timeline.</span>{/if}
			{:else}
				{#if J?.j.note}{J.j.note}{' '}{/if}Hover a place to read what happens there. Drag to move about and zoom with the buttons; smaller places appear as you zoom in.{#if canTurn}{' '}Turn the compass, or pick a letter on it, to put another direction up.{/if}
			{/if}
		</p>

		<div class="legend">
			{#if !space}
				<button aria-pressed={layers.heights} onclick={() => (layers.heights = !layers.heights)}><span class="sw tint" style:background={TINT_CSS} aria-hidden="true"></span>Heights</button>
				<button aria-pressed={layers.relief} onclick={() => (layers.relief = !layers.relief)}><span class="sw relief" aria-hidden="true"></span>Shading</button>
			{/if}
			{#if geo}
				<button aria-pressed={layers.biomes} onclick={() => (layers.biomes = !layers.biomes)}><span class="sw veg" aria-hidden="true"></span>Vegetation</button>
				<button aria-pressed={layers.pop} onclick={() => (layers.pop = !layers.pop)}><span class="sw ramp" aria-hidden="true"></span>People today</button>
			{/if}
			<button aria-pressed={layers.minor} onclick={() => (layers.minor = !layers.minor)}><span class="sw minor" aria-hidden="true">Aa</span>Small names on zoom</button>
			{@render tools?.()}
		</div>
		<div class="legend keys">
			{#each kinds as kd}<span class="lg"
					><svg viewBox="-6 -6 12 12" width="12" height="12" aria-hidden="true">{@render mark(kd)}</svg>{KIND[kd] ?? kd}</span
				>{/each}
			{#if pins.some((p) => p.uncertain)}<span class="lg">Name?: place uncertain</span>{/if}
			{#if J?.stops.length}<span class="lg"><svg viewBox="-6 -6 12 12" width="12" height="12" aria-hidden="true"><circle r="4.6" class="sdot k-real" /></svg>Real stop</span><span class="lg"><svg viewBox="-6 -6 12 12" width="12" height="12" aria-hidden="true"><circle r="4.6" class="sdot k-inv" /></svg>Invented</span><span class="lg"><svg viewBox="-6 -6 12 12" width="12" height="12" aria-hidden="true"><circle r="4.6" class="sdot k-guess" /></svg>Identified, a guess</span>{/if}
			{#each legendBiomes as b}<span class="lg"><i class="bsw" style:background={rgbCss(b)}></i>{BIOME_NAME[b]}</span>{/each}
		</div>
		{#if geo}
			{#if layers.heights}<p class="hkey" aria-label="Height key">
					<span class="scale"><span class="ramp" style:background={TINT_CSS}></span><span class="ticks"><span>0</span><span>1,000</span><span>2,000</span><span>3,500</span><span>5,500 m</span></span></span>
					{#if topStep.step}<span class="k">Contours every {topStep.step} m, bolder every {(topStep.step * topStep.every).toLocaleString('en')} m.</span>{/if}
				</p>{/if}
			<p class="credit">
				{#if geo.period}{geo.period}{' '}{/if}Vegetation is today’s potential natural cover, not the ancient land: {BASE_CREDIT.biome}. Heights: {BASE_CREDIT.height}. Shading and rivers: {BASE_CREDIT.relief}. People today: {BASE_CREDIT.pop}.{#if geo.credit}{' '}Places: {geo.credit}.{/if}
			</p>
		{:else if drawn && !space && layers.heights}
			<p class="hkey"><span class="scale"><span class="ramp" style:background={TINT_CSS}></span><span class="ticks"><span>low</span><span>high</span></span></span><span class="k">Heights estimated from the books’ maps.</span></p>
		{/if}
	{/if}
</div>

<style>
	.smap {
		position: relative;
		max-width: 980px;
		/* Base layer colours, read by the canvas painter and the legend. */
		--relief-shade: #050a18;
		--relief-shade-a: 0.5;
		--relief-light: #ffffff;
		--relief-light-a: 0.07;
		--people: #e6a3a0;
		--people-a: 0.36;
		--biome-a: 0.32;
		--biome-fill-a: 0.3;
		--river: #6f9fd6;
		--water-ink: #8fb3d6;
		--range-ink: color-mix(in oklab, var(--ink-2) 70%, #a08770);
		--contour: #7d6d5e;
		--tint-a: 0.3;
	}
	:global(.arc[data-theme='light']) .smap {
		--relief-shade: #1c2747;
		--relief-shade-a: 0.3;
		--relief-light: #ffffff;
		--relief-light-a: 0.45;
		--people: #9a4a52;
		--people-a: 0.34;
		--biome-a: 0.5;
		--biome-fill-a: 0.45;
		--river: #4a7fbf;
		--water-ink: #3f6f9c;
		--range-ink: #7a6656;
		--contour: #8c7460;
		--tint-a: 1;
	}
	.tools {
		position: absolute;
		top: 8px;
		right: 8px;
		z-index: 3;
		display: flex;
		gap: 4px;
	}
	.tools button,
	.walk button {
		all: unset;
		cursor: pointer;
		min-width: 26px;
		height: 26px;
		padding: 0 8px;
		box-sizing: border-box;
		text-align: center;
		border-radius: 4px;
		font: 400 13px/26px var(--ui);
		color: var(--ink);
		background: color-mix(in oklab, var(--bg) 88%, transparent);
		box-shadow: inset 0 0 0 1px var(--rule);
	}
	.tools button:disabled,
	.walk button:disabled {
		opacity: 0.4;
		cursor: default;
	}
	.tools button:focus-visible,
	.walk button:focus-visible,
	.jsw button:focus-visible,
	.legend button:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.compass {
		position: absolute;
		top: 4px;
		left: 4px;
		z-index: 3;
		width: 72px;
		height: 72px;
	}
	.dial {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 38px;
		height: 38px;
		margin: -19px 0 0 -19px;
		border-radius: 50%;
		cursor: grab;
		touch-action: none;
		-webkit-tap-highlight-color: transparent;
	}
	.dial.grab {
		cursor: grabbing;
	}
	.dial svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.dial:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.face {
		fill: color-mix(in oklab, var(--bg) 88%, transparent);
		stroke: var(--rule);
		stroke-width: 1;
	}
	.tick {
		stroke: var(--muted);
		stroke-width: 1;
		opacity: 0.6;
	}
	.needle {
		fill: var(--hue);
		stroke: var(--bg);
		stroke-width: 0.6;
		stroke-linejoin: round;
	}
	.needle.s {
		fill: color-mix(in oklab, var(--ink-2) 35%, var(--bg));
	}
	.hub {
		fill: var(--bg);
		stroke: var(--ink-2);
		stroke-width: 0.8;
	}
	.cp {
		all: unset;
		position: absolute;
		left: 50%;
		top: 50%;
		width: 18px;
		height: 18px;
		margin: -9px 0 0 -9px;
		border-radius: 50%;
		cursor: pointer;
		text-align: center;
		font: 600 10px/18px var(--ui);
		color: var(--ink-2);
		background: color-mix(in oklab, var(--bg) 82%, transparent);
		-webkit-tap-highlight-color: transparent;
	}
	.cp.n {
		color: var(--hue);
	}
	.cp[aria-pressed='true'] {
		box-shadow: inset 0 0 0 1px var(--rule);
	}
	.cp:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 1px;
	}
	@media (hover: hover) {
		.cp:hover {
			color: var(--ink);
		}
	}
	.stage {
		position: relative;
		aspect-ratio: 1000 / 620;
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 0 0 1px var(--rule);
	}
	.space .stage {
		box-shadow: none;
	}
	.board {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
	}
	.board.top {
		touch-action: pan-y;
		cursor: grab;
		user-select: none;
	}
	.board.grab {
		cursor: grabbing;
	}
	.raster {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		transform-origin: 0 0;
		pointer-events: none;
		opacity: 0;
	}
	.raster.shown {
		opacity: 1;
	}
	@media (prefers-reduced-motion: no-preference) {
		.raster {
			transition: opacity 0.5s;
		}
	}
	.raster.field {
		width: 100.5%;
		height: 100.8%;
		image-rendering: auto;
	}
	/* Lines nobody points at: hit testing them is costly. */
	.contours,
	.river,
	.range,
	.route,
	.grat {
		pointer-events: none;
	}
	.contours path {
		fill: none;
		stroke: var(--contour);
		stroke-width: calc(var(--u) * 0.45px);
		opacity: 0.55;
	}
	.contours path.major {
		stroke-width: calc(var(--u) * 0.7px);
		opacity: 0.75;
	}
	.contours.est path {
		opacity: 0.45;
	}
	.hkey {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
		margin: 6px 0 0;
		font: 400 11px/1.4 var(--ui);
		color: var(--muted);
	}
	.hkey .scale {
		display: inline-flex;
		flex-direction: column;
		gap: 2px;
		width: 190px;
	}
	.hkey .ramp {
		height: 5px;
		border-radius: 1px;
		box-shadow: inset 0 0 0 1px var(--rule);
	}
	.hkey .ticks {
		display: flex;
		justify-content: space-between;
		font-size: 10px;
	}
	.sw.tint {
		box-shadow: inset 0 0 0 1px var(--rule);
	}
	.sea {
		fill: color-mix(in oklab, var(--hue) 4%, var(--bg));
	}
	.geo .sea {
		fill: color-mix(in oklab, var(--river) 8%, var(--bg));
	}
	.grat {
		fill: none;
		stroke: var(--rule);
		stroke-width: calc(var(--u) * 0.5px);
		opacity: 0.45;
	}
	.land {
		fill: color-mix(in oklab, var(--ink-2) 8%, var(--bg));
		stroke: color-mix(in oklab, var(--ink-2) 38%, transparent);
		stroke-width: calc(var(--u) * 0.6px);
	}
	.water {
		fill: color-mix(in oklab, var(--river) 14%, var(--bg));
		stroke: color-mix(in oklab, var(--river) 40%, transparent);
		stroke-width: calc(var(--u) * 0.5px);
	}
	.area {
		fill: color-mix(in oklab, var(--hue) 5%, transparent);
		stroke: color-mix(in oklab, var(--hue) 30%, transparent);
		stroke-width: calc(var(--u) * 0.6px);
		stroke-dasharray: calc(var(--u) * 2px) calc(var(--u) * 3px);
	}
	.biome {
		fill-opacity: var(--biome-fill-a);
		stroke: none;
	}
	.biome.faint {
		fill-opacity: calc(var(--biome-fill-a) * 0.6);
	}
	.biome.spacey {
		fill-opacity: calc(var(--biome-fill-a) * 0.35);
	}
	.river {
		fill: none;
		stroke: var(--river);
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0.6;
	}
	.ridge {
		fill: none;
		stroke: var(--range-ink);
		stroke-width: calc(var(--u) * 0.7px);
		stroke-linecap: round;
		opacity: 0.75;
	}
	.hach {
		fill: none;
		stroke: var(--range-ink);
		stroke-width: calc(var(--u) * 0.55px);
		stroke-linecap: round;
		opacity: 0.6;
	}
	.range.hills .ridge,
	.range.hills .hach {
		opacity: 0.38;
	}
	.line {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.line.road {
		stroke: color-mix(in oklab, var(--ink-2) 55%, transparent);
		stroke-width: calc(var(--u) * 0.6px);
	}
	.line.wall {
		stroke: var(--ink-2);
		stroke-width: calc(var(--u) * 1.6px);
		opacity: 0.7;
	}
	.line.border {
		stroke: color-mix(in oklab, var(--ink-2) 60%, transparent);
		stroke-width: calc(var(--u) * 0.7px);
		stroke-dasharray: calc(var(--u) * 6px) calc(var(--u) * 2.5px) calc(var(--u) * 1px) calc(var(--u) * 2.5px);
	}
	.line.lane {
		stroke: color-mix(in oklab, var(--hue) 55%, transparent);
		stroke-width: calc(var(--u) * 0.6px);
		stroke-dasharray: calc(var(--u) * 1.5px) calc(var(--u) * 3px);
	}
	.region {
		fill: var(--muted);
		font: italic 400 13px var(--ui);
		letter-spacing: 0.06em;
		text-anchor: middle;
		pointer-events: none;
	}
	.region.spacey {
		font-style: normal;
		font-size: 10.5px;
		letter-spacing: 0.22em;
		text-transform: uppercase;
	}
	.route {
		fill: none;
		stroke-width: calc(var(--u) * 1px);
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0.4;
	}
	.route.sel {
		stroke-width: calc(var(--u) * 1.5px);
		opacity: 0.9;
	}
	.route.dashed {
		stroke-dasharray: calc(var(--u) * 4px) calc(var(--u) * 3px);
	}
	.route.hist {
		stroke-dasharray: calc(var(--u) * 1px) calc(var(--u) * 2.5px);
		opacity: 0.35;
	}
	.route.hist.sel {
		opacity: 0.7;
	}
	.route.ghost {
		opacity: 0.15;
		stroke-width: calc(var(--u) * 1px);
	}
	.mini .route {
		opacity: 0.6;
		stroke-width: calc(var(--u) * 1px);
	}
	.pin,
	.stop {
		cursor: pointer;
		outline: none;
	}
	.hit {
		fill: transparent;
	}
	.mk {
		fill: var(--hue);
		stroke: var(--bg);
		stroke-width: 0.8;
	}
	.mk.soft {
		fill: color-mix(in oklab, var(--hue) 70%, var(--bg));
	}
	.ring {
		fill: var(--bg);
		stroke: var(--hue);
		stroke-width: 1.1;
		stroke-linejoin: round;
	}
	.ring.thin {
		fill: none;
		stroke-width: 0.9;
	}
	.ring.broken {
		stroke-dasharray: 2 1.6;
	}
	.ln {
		fill: none;
		stroke: var(--hue);
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.x {
		stroke: var(--ink-2);
		stroke-width: 1.2;
		stroke-linecap: round;
	}
	.planet {
		fill: color-mix(in oklab, var(--hue) 30%, var(--bg));
		stroke: color-mix(in oklab, var(--hue) 70%, var(--bg));
		stroke-width: 0.6;
	}
	.pin.minor {
		opacity: 0.85;
	}
	.unsure-ring {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 0.6;
		stroke-dasharray: 1.6 1.6;
	}
	.pin.on .mk,
	.pin:focus-visible .mk {
		stroke: var(--ink);
	}
	.pin:focus-visible .hit,
	.stop:focus-visible .hit {
		stroke: var(--focus);
		stroke-width: 2;
	}
	.sdot {
		fill: var(--jc, var(--hue));
		stroke: var(--bg);
		stroke-width: 1;
	}
	.stop.invented .sdot,
	.sdot.k-inv {
		fill: var(--bg);
		stroke: var(--jc, var(--hue));
		stroke-width: 1.1;
	}
	.stop.guess .sdot,
	.sdot.k-guess {
		fill: var(--bg);
		stroke: var(--jc, var(--hue));
		stroke-width: 1.1;
		stroke-dasharray: 1.8 1.4;
	}
	.sdot.k-real {
		fill: var(--hue);
	}
	.stop.cur .sdot {
		stroke: var(--ink);
		stroke-width: 1.4;
	}
	.snum {
		font: 600 7px var(--ui);
		text-anchor: middle;
		fill: var(--bg);
		pointer-events: none;
	}
	.stop.invented .snum,
	.stop.guess .snum {
		fill: var(--jc, var(--hue));
	}
	.sname {
		font: 500 11.5px var(--ui);
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--bg);
		stroke-width: 3px;
		stroke-linejoin: round;
	}
	.labels text {
		pointer-events: none;
		paint-order: stroke;
		stroke: var(--bg);
		stroke-width: 3px;
		stroke-linejoin: round;
	}
	.lp {
		font: 400 11.5px var(--ui);
		fill: var(--ink);
	}
	.lp.r1 {
		font-weight: 500;
		font-size: 12.5px;
	}
	.lp.r3 {
		font-size: 10.5px;
		fill: var(--ink-2);
	}
	.hgt {
		font-size: 0.82em;
		font-weight: 400;
		fill: var(--muted);
	}
	.lp.unsure {
		font-style: italic;
	}
	.lw {
		font: italic 400 10.5px var(--ui);
		letter-spacing: 0.04em;
		fill: var(--water-ink);
	}
	.lw.big {
		font-size: 12px;
		letter-spacing: 0.12em;
	}
	.lr {
		font: 400 9.5px var(--ui);
		letter-spacing: 0.17em;
		text-transform: uppercase;
		fill: var(--range-ink);
	}
	.lr.hills {
		opacity: 0.8;
	}
	.lb {
		font: italic 400 10px var(--ui);
		letter-spacing: 0.06em;
		fill: var(--muted);
	}
	.mini .lp {
		font-size: 10px;
		font-weight: 500;
	}
	.jsw {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 0 0 8px;
	}
	.jsw button {
		all: unset;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 3px 10px;
		border-radius: 999px;
		font: 400 12px/1.3 var(--ui);
		color: var(--muted);
		box-shadow: inset 0 0 0 1px var(--rule);
	}
	.jsw button.on {
		color: var(--ink);
		box-shadow: inset 0 0 0 1px var(--ink-2);
	}
	.jsw i {
		width: 12px;
		height: 2px;
		border-radius: 1px;
		background: var(--jc);
	}
	.walk {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 10px 0 0;
	}
	.walk input {
		flex: 1;
		max-width: 320px;
		height: 18px;
		margin: 0;
		background: transparent;
		appearance: none;
		-webkit-appearance: none;
		cursor: pointer;
	}
	.walk input::-webkit-slider-runnable-track {
		height: 1px;
		background: var(--rule);
	}
	.walk input::-moz-range-track {
		height: 1px;
		background: var(--rule);
	}
	.walk input::-webkit-slider-thumb {
		-webkit-appearance: none;
		width: 11px;
		height: 11px;
		margin-top: -5px;
		border-radius: 50%;
		background: var(--hue);
		border: 1.5px solid var(--bg);
		box-shadow: 0 0 0 1px var(--hue);
	}
	.walk input::-moz-range-thumb {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--hue);
		border: 1.5px solid var(--bg);
	}
	.walk input:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.walk .plain {
		box-shadow: none;
		color: var(--muted);
		font-size: 12px;
	}
	.fine {
		margin: 6px 0 0;
		max-width: 68ch;
		font: italic 400 12px/1.45 var(--ui);
		color: var(--muted);
	}
	.note {
		min-height: 3em;
		margin: 10px 0 0;
		max-width: 68ch;
		font: 400 13px/1.5 var(--ui);
		color: var(--ink-2);
	}
	.note b {
		font-weight: 500;
		color: var(--ink);
	}
	.k {
		color: var(--muted);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 14px;
		margin: 6px 0 0;
		font: 400 12px/1.4 var(--ui);
		color: var(--muted);
	}
	.legend button {
		all: unset;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--ink-2);
		opacity: 0.5;
	}
	.legend button[aria-pressed='true'] {
		opacity: 1;
	}
	.keys {
		font-size: 11.5px;
	}
	.lg {
		display: inline-flex;
		align-items: center;
		gap: 5px;
	}
	.sw {
		display: inline-block;
		width: 22px;
		height: 10px;
		border-radius: 2px;
		box-shadow: inset 0 0 0 1px var(--rule);
	}
	.sw.relief {
		background: linear-gradient(135deg, color-mix(in srgb, var(--relief-light) 40%, transparent), transparent 45%, color-mix(in srgb, var(--relief-shade) 50%, transparent));
	}
	.sw.veg {
		background: linear-gradient(90deg, rgb(126 160 124 / 0.7), rgb(190 198 146 / 0.7), rgb(218 196 182 / 0.8));
	}
	.sw.ramp {
		width: 30px;
		background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--people) 80%, transparent));
	}
	.sw.minor {
		box-shadow: none;
		width: auto;
		height: auto;
		font-size: 10px;
		color: var(--ink-2);
	}
	.bsw {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 2px;
		opacity: 0.8;
	}
	.credit {
		margin: 6px 0 0;
		max-width: 80ch;
		font: 400 11px/1.45 var(--ui);
		color: var(--muted);
	}
	.mini .stage {
		box-shadow: none;
		border-radius: 0;
	}
	.mini .board.top {
		cursor: inherit;
		pointer-events: none;
	}
	.inset-bg {
		fill: color-mix(in oklab, var(--river) 6%, var(--bg));
		stroke: var(--rule);
		stroke-width: calc(var(--u) * 1px);
	}
	.inset-name {
		font: italic 400 11px var(--ui);
		fill: var(--muted);
	}
	.inset-lab {
		font: 400 11px var(--ui);
		fill: var(--ink);
	}
	@media (max-width: 560px) {
		.walk input {
			max-width: none;
		}
	}
</style>
