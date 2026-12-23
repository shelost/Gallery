import type { Universe } from './types';
import { worldScale, releaseOrder, align, packLanes, type Scale, type Alignment } from './layout';

export type Mode = 'world' | 'release' | 'align';

export interface Box {
	x0: number;
	x1: number;
	y: number;
	h: number;
	o: number;
}
export type Layout = Record<string, Box>;

export interface Prepared {
	un: Universe;
	scale: Scale;
	release: ReturnType<typeof releaseOrder>;
	alignment: Alignment;
}

export function prepare(un: Universe): Prepared {
	const scale = worldScale(un);
	return { un, scale, release: releaseOrder(un), alignment: align(un, scale) };
}

export const HEADER = 58;
export const GAP = 30;
const AGE_H = 24;
const SAGA_H = 12;
const SAGA_STEP = 15;
const WORK_H = 16;
const WORK_STEP = 19;
const BEAT_ROW = 24;

/** Where every age, saga, work and beat of every universe sits in one mode. */
export function layoutAtlas(list: Prepared[], mode: Mode): { boxes: Layout; height: number } {
	const boxes: Layout = {};
	let acc = 0;
	for (const P of list) {
		const { un, scale, release, alignment } = P;
		const top = acc + HEADER;
		const X = (u: number) => (mode === 'align' ? alignment.map(u) : u);

		// Works
		const wx = un.works.map((w) => {
			if (mode === 'release') {
				const r = release.get(w.id)!;
				return { w, x0: r.u0, x1: r.u1 };
			}
			const x0 = X(scale.toU(w.start));
			const x1 = Math.max(X(scale.toU(w.end)), x0 + 0.006);
			return { w, x0, x1 };
		});

		// Sagas
		const sx = un.sagas.map((s) => {
			if (mode === 'release') {
				const mine = wx.filter((p) => p.w.saga === s.id);
				if (!mine.length) return { s, x0: 0.5, x1: 0.5, o: 0 };
				return { s, x0: Math.min(...mine.map((m) => m.x0)), x1: Math.max(...mine.map((m) => m.x1)), o: 1 };
			}
			return { s, x0: X(scale.toU(s.start)), x1: Math.max(X(scale.toU(s.end)), X(scale.toU(s.start)) + 0.004), o: 1 };
		});

		const sLanes = packLanes(sx.filter((s) => s.o), (p) => p.x0, (p) => p.x1, 0.01);
		const nS = Math.max(1, ...[...sLanes.values()].map((l) => l + 1));
		const wLanes = packLanes(wx, (p) => p.x0, (p) => p.x1);
		const nW = Math.max(1, ...[...wLanes.values()].map((l) => l + 1));

		const sagaTop = top + AGE_H + 6;
		const workTop = sagaTop + nS * SAGA_STEP + 4;
		const beatTop = workTop + nW * WORK_STEP + 4;
		const trackH = beatTop + BEAT_ROW - top;

		boxes[`b:${un.id}`] = { x0: 0, x1: 1, y: acc, h: trackH, o: 1 };

		for (const a of un.ages) {
			const x0 = X(scale.toU(a.start));
			const x1 = X(scale.toU(a.end));
			boxes[`a:${un.id}:${a.id}`] = { x0, x1, y: top, h: AGE_H, o: mode === 'release' ? 0 : 1 };
		}
		for (const s of sx) {
			const lane = sLanes.get(s) ?? 0;
			boxes[`s:${un.id}:${s.s.id}`] = { x0: s.x0, x1: s.x1, y: sagaTop + lane * SAGA_STEP, h: SAGA_H, o: s.o };
		}
		for (const p of wx) {
			const lane = wLanes.get(p) ?? 0;
			boxes[`w:${un.id}:${p.w.id}`] = { x0: p.x0, x1: p.x1, y: workTop + lane * WORK_STEP, h: WORK_H, o: 1 };
		}
		un.beats.forEach((b, i) => {
			const x = X(scale.toU(b.t));
			boxes[`k:${un.id}:${i}`] = { x0: x, x1: x, y: beatTop + 3, h: 18, o: mode === 'release' ? 0 : 1 };
		});

		acc = top + trackH + GAP;
	}
	return { boxes, height: acc };
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function mix(from: Box | undefined, to: Box, t: number): Box {
	if (!from || t >= 1) return to;
	return {
		x0: lerp(from.x0, to.x0, t),
		x1: lerp(from.x1, to.x1, t),
		y: lerp(from.y, to.y, t),
		h: lerp(from.h, to.h, t),
		o: lerp(from.o, to.o, t)
	};
}

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
