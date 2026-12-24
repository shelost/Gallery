import type { Universe, Work, BeatTag } from './types';
import { BEATS, BEAT_INDEX } from './beats';

/*
 * Every universe is drawn on its own 0..1 track, `u`.
 *
 * Dated universes are drawn to scale: one even rate of years per pixel along
 * the whole band. Where the story leaves a long stretch with nothing in it
 * (twenty thousand years before the Old Republic), that stretch is cut out
 * and drawn as a marked break that says how many years it skips, so the rest
 * can be read at a usable scale. Nothing is quietly stretched or squeezed.
 *
 * Order universes (myth, much of scripture) have no years to scale to. Their
 * `t` is a story position, one unit an age, drawn evenly spaced.
 */

export interface Break {
	t0: number;
	t1: number;
	u0: number;
	u1: number;
}

export interface Scale {
	toU: (t: number) => number;
	fromU: (u: number) => number;
	knots: number[];
	/** Skipped stretches, drawn as marked breaks. Empty for order universes. */
	breaks: Break[];
	/** Years per unit of track in the parts drawn to scale (years universes). */
	rate: number;
}

/** How wide a break is drawn, as a share of the track. */
const BREAK_W = 0.025;

export function worldScale(un: Universe): Scale {
	const raw: number[] = [];
	for (const a of un.ages) raw.push(a.start, a.end);
	for (const s of un.sagas) raw.push(s.start, s.end);
	for (const w of un.works) raw.push(w.start, w.end);
	for (const b of un.beats) raw.push(b.t);
	for (const c of un.characters) for (const p of c.points) raw.push(p.t);
	const knots = [...new Set(raw.filter(Number.isFinite))].sort((a, b) => a - b);
	const lo = knots[0] ?? 0;
	const hi = knots[knots.length - 1] ?? 1;
	const span = hi - lo || 1;

	// Which stretches are cut out: only those with no story in them (no work,
	// moment or beat starts, ends or sits there), the longest first, at most five.
	const cut: [number, number][] = [];
	if (un.timeKind === 'years') {
		const ev: number[] = [];
		for (const w of un.works) ev.push(w.start, w.end);
		for (const b of un.beats) ev.push(b.t);
		for (const c of un.characters) for (const p of c.points) ev.push(p.t);
		const pts = [...new Set([lo, hi, ...ev])].sort((a, b) => a - b);
		// A stretch counts as empty only if no work spans across it either.
		// Works that reach back over most of the band (a long series that
		// glimpses the distant past in flashback) don't count.
		const covered = (a: number, b: number) => un.works.some((w) => w.end - w.start < 0.3 * span && w.start < a + 1e-9 && w.end > b - 1e-9);
		const gaps = pts
			.slice(1)
			.map((t, i) => [pts[i], t] as [number, number])
			.filter(([a, b]) => !covered(a, b))
			.sort((x, y) => y[1] - y[0] - (x[1] - x[0]));
		let kept = span;
		for (const [a, b] of gaps) {
			if (cut.length >= 5) break;
			const g = b - a;
			const rest = kept - g;
			if (rest <= 0 || g < 0.45 * rest) break;
			// Leave a sliver of the stretch on each side so ages read where they start.
			const m = Math.min(g * 0.02, rest * 0.02);
			cut.push([a + m, b - m]);
			kept -= g - 2 * m;
		}
	}

	// Segments along the band: drawn to scale, or a fixed-width break.
	const segs: { t0: number; t1: number; u0: number; u1: number; brk: boolean }[] = [];
	const keptYears = span - cut.reduce((s, [a, b]) => s + (b - a), 0);
	const scaleW = 1 - cut.length * BREAK_W;
	let u = 0;
	let t = lo;
	for (const [a, b] of [...cut].sort((x, y) => x[0] - y[0])) {
		if (a > t) {
			const w = ((a - t) / keptYears) * scaleW;
			segs.push({ t0: t, t1: a, u0: u, u1: u + w, brk: false });
			u += w;
		}
		segs.push({ t0: a, t1: b, u0: u, u1: u + BREAK_W, brk: true });
		u += BREAK_W;
		t = b;
	}
	if (hi > t || !segs.length) segs.push({ t0: t, t1: hi, u0: u, u1: 1, brk: false });
	segs[segs.length - 1].u1 = 1;

	const toU = (x: number) => {
		if (x <= lo) return 0;
		if (x >= hi) return 1;
		const sg = segs.find((g) => x <= g.t1) ?? segs[segs.length - 1];
		return sg.u0 + ((x - sg.t0) / (sg.t1 - sg.t0 || 1)) * (sg.u1 - sg.u0);
	};
	const fromU = (v: number) => {
		if (v <= 0) return lo;
		if (v >= 1) return hi;
		const sg = segs.find((g) => v <= g.u1) ?? segs[segs.length - 1];
		return sg.t0 + ((v - sg.u0) / (sg.u1 - sg.u0 || 1)) * (sg.t1 - sg.t0);
	};
	return {
		toU,
		fromU,
		knots,
		breaks: segs.filter((g) => g.brk).map(({ t0, t1, u0, u1 }) => ({ t0, t1, u0, u1 })),
		rate: keptYears / scaleW
	};
}

/** Round tick years for a view showing `years` across `px` pixels, about one every 110px. */
export function tickStep(years: number, px: number): number {
	const raw = (years / Math.max(1, px)) * 110;
	const p = Math.pow(10, Math.floor(Math.log10(raw || 1)));
	for (const m of [1, 2, 5, 10]) if (m * p >= raw) return Math.max(1, m * p);
	return 10 * p;
}

/** How a skipped stretch reads: "about 4,500 years". */
export function breakLabel(b: Break): string {
	const y = b.t1 - b.t0;
	const r = y >= 1000 ? Math.round(y / 100) * 100 : y >= 100 ? Math.round(y / 10) * 10 : Math.round(y);
	return `${r.toLocaleString('en')} years`;
}

/** Release order: works evenly spaced by release, ties kept in story order. */
export function releaseOrder(un: Universe): Map<string, { u0: number; u1: number; rank: number }> {
	const ws = [...un.works].sort((a, b) => a.released - b.released || a.start - b.start);
	const n = ws.length;
	const m = new Map<string, { u0: number; u1: number; rank: number }>();
	ws.forEach((w, i) => m.set(w.id, { u0: i / n + 0.08 / n, u1: (i + 1) / n - 0.08 / n, rank: i }));
	return m;
}

export const spinePos = (beat: string) => (BEAT_INDEX[beat] + 0.5) / BEATS.length;

export interface Alignment {
	map: (u: number) => number;
	anchors: BeatTag[];
	breaks: BeatTag[];
	missing: string[];
}

/**
 * Align a universe to the shared spine. The beats that already run in the
 * shared order (the longest such run) become anchors; the track is stretched
 * piecewise between them. Every other tag "breaks the shape".
 */
export function align(un: Universe, scale: Scale): Alignment {
	const tags = [...un.beats].sort((a, b) => a.t - b.t || BEAT_INDEX[a.beat] - BEAT_INDEX[b.beat]);
	const n = tags.length;
	// Longest strictly increasing run of spine positions (patience-free O(n^2): n is small).
	const len = new Array(n).fill(1);
	const prev = new Array(n).fill(-1);
	for (let i = 0; i < n; i++)
		for (let j = 0; j < i; j++)
			if (BEAT_INDEX[tags[j].beat] < BEAT_INDEX[tags[i].beat] && tags[j].t <= tags[i].t && len[j] + 1 > len[i]) {
				len[i] = len[j] + 1;
				prev[i] = j;
			}
	let best = 0;
	for (let i = 1; i < n; i++) if (len[i] > len[best]) best = i;
	const keep = new Set<number>();
	for (let i = n ? best : -1; i >= 0; i = prev[i]) keep.add(i);

	const anchors = tags.filter((_, i) => keep.has(i));
	const breaks = tags.filter((_, i) => !keep.has(i));
	const pts: [number, number][] = [[0, 0]];
	for (const a of anchors) pts.push([scale.toU(a.t), spinePos(a.beat)]);
	pts.push([1, 1]);
	// Keep both coordinates non-decreasing.
	for (let i = 1; i < pts.length; i++) {
		if (pts[i][0] < pts[i - 1][0]) pts[i][0] = pts[i - 1][0];
		if (pts[i][1] < pts[i - 1][1]) pts[i][1] = pts[i - 1][1];
	}
	const map = (u: number) => {
		for (let i = 1; i < pts.length; i++) {
			const [u0, p0] = pts[i - 1];
			const [u1, p1] = pts[i];
			if (u <= u1) return u1 - u0 < 1e-9 ? p1 : p0 + ((u - u0) / (u1 - u0)) * (p1 - p0);
		}
		return 1;
	};
	const have = new Set(un.beats.map((b) => b.beat));
	const missing = BEATS.filter((b) => !have.has(b.id)).map((b) => b.id);
	return { map, anchors, breaks, missing };
}

/** Greedy lane packing: items sorted by start get the first lane they fit. */
export function packLanes<T>(items: T[], x0: (t: T) => number, x1: (t: T) => number, gap = 0.002): Map<T, number> {
	const sorted = [...items].sort((a, b) => x0(a) - x0(b));
	const ends: number[] = [];
	const lanes = new Map<T, number>();
	for (const it of sorted) {
		let lane = ends.findIndex((e) => e + gap <= x0(it) + 0.0025);
		if (lane < 0) {
			lane = ends.length;
			ends.push(0);
		}
		ends[lane] = Math.max(x1(it), x0(it) + 0.012);
		lanes.set(it, lane);
	}
	return lanes;
}

/** How a `t` reads in the universe's own terms. */
export function fmtT(un: Universe, t: number): string {
	if (un.fmt) return un.fmt(t);
	const age = un.ages.find((a) => t >= a.start && t <= a.end) ?? un.ages[un.ages.length - 1];
	return age.span;
}

export function workSpan(un: Universe, w: Work): string {
	const a = fmtT(un, w.start);
	const b = fmtT(un, w.end);
	return a === b ? a : `${a} to ${b}`;
}

export function fmtRelease(w: Work): string {
	const base = w.releasedLabel ?? (w.released < 0 ? `${-w.released} BC` : `${w.released}`);
	return w.releasedStatus === 'estimate' ? `${base} (scholars\u2019 estimate)` : base;
}
