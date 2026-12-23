import type { Universe, Work, BeatTag } from './types';
import { BEATS, BEAT_INDEX } from './beats';

/*
 * Every universe is drawn on its own 0..1 track, `u`.
 *
 * In-world: time is compressed. The page collects every moment the data
 * mentions (age edges, works, beats, arc points), sorts them, and gives each
 * gap a share of the track proportional to gap^p. Ten thousand empty years
 * become a short stretch; the one year of the War of the Ring gets room to
 * breathe. Ticks always print the real year, so the squeeze is visible.
 */

export interface Scale {
	toU: (t: number) => number;
	fromU: (u: number) => number;
	knots: number[];
}

export function worldScale(un: Universe): Scale {
	const raw: number[] = [];
	for (const a of un.ages) raw.push(a.start, a.end);
	for (const w of un.works) raw.push(w.start, w.end);
	for (const b of un.beats) raw.push(b.t);
	for (const c of un.characters) for (const p of c.points) raw.push(p.t);
	const sorted = [...new Set(raw)].sort((a, b) => a - b);
	const knots: number[] = [];
	for (const t of sorted) if (!knots.length || t - knots[knots.length - 1] > 1e-6) knots.push(t);

	const p = un.timeKind === 'order' ? 0.55 : 0.22;
	// The smallest gap still gets a little room so near-simultaneous events separate.
	const span = knots[knots.length - 1] - knots[0] || 1;
	const floor = span * 1e-6;
	const w: number[] = [];
	for (let i = 1; i < knots.length; i++) w.push(Math.pow(Math.max(knots[i] - knots[i - 1], floor), p));

	// Every era gets a floor share of the width, and the eras a story is best
	// known for a larger one, so a short but central era (the Argo's voyage,
	// the Clone Wars) is never squeezed below the width of its own name.
	const want = (key?: boolean) => (key ? 0.1 : 0.035);
	const budget = un.ages.reduce((s, a) => s + want(a.key), 0);
	const k = budget > 0.75 ? 0.75 / budget : 1;
	for (let pass = 0; pass < 4; pass++) {
		const total = w.reduce((s, x) => s + x, 0);
		for (const a of un.ages) {
			const idx: number[] = [];
			for (let i = 0; i < w.length; i++) if (knots[i] >= a.start - 1e-9 && knots[i + 1] <= a.end + 1e-9) idx.push(i);
			const have = idx.reduce((s, i) => s + w[i], 0);
			const need = want(a.key) * k * total;
			if (idx.length && have > 0 && have < need) for (const i of idx) w[i] *= need / have;
		}
	}
	const cum = [0];
	for (let i = 0; i < w.length; i++) cum.push(cum[i] + w[i]);
	const total = cum[cum.length - 1] || 1;
	const us = cum.map((c) => c / total);

	const toU = (t: number) => {
		if (t <= knots[0]) return 0;
		if (t >= knots[knots.length - 1]) return 1;
		let lo = 0,
			hi = knots.length - 1;
		while (hi - lo > 1) {
			const mid = (lo + hi) >> 1;
			if (knots[mid] <= t) lo = mid;
			else hi = mid;
		}
		const f = (t - knots[lo]) / (knots[hi] - knots[lo] || 1);
		return us[lo] + f * (us[hi] - us[lo]);
	};
	const fromU = (u: number) => {
		if (u <= 0) return knots[0];
		if (u >= 1) return knots[knots.length - 1];
		let lo = 0,
			hi = us.length - 1;
		while (hi - lo > 1) {
			const mid = (lo + hi) >> 1;
			if (us[mid] <= u) lo = mid;
			else hi = mid;
		}
		const f = (u - us[lo]) / (us[hi] - us[lo] || 1);
		return knots[lo] + f * (knots[hi] - knots[lo]);
	};
	return { toU, fromU, knots };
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
