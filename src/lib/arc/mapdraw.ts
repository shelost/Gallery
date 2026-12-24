// Small geometry helpers for StoryMap: smooth curves, ridge hachures, label
// angles and the walk along a journey.
export type XY = [number, number];

/** A smooth path through the points (Catmull-Rom as cubic Béziers). */
export function smoothPath(pts: XY[], closed = false): string {
	const n = pts.length;
	if (n < 2) return '';
	if (n === 2 && !closed) return `M${f(pts[0])}L${f(pts[1])}`;
	const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
	let d = `M${f(pts[0])}`;
	const segs = closed ? n : n - 1;
	for (let i = 0; i < segs; i++) {
		const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
		const c1: XY = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2: XY = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += `C${f(c1)} ${f(c2)} ${f(p2)}`;
	}
	return closed ? d + 'Z' : d;
}
const f = (p: XY) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

export const polyPath = (pts: XY[]) => (pts.length ? 'M' + pts.map(f).join('L') : '');

/** Points every `step` units along a polyline, with the unit direction there. */
export function along(pts: XY[], step: number, start = step / 2): { p: XY; dx: number; dy: number }[] {
	const out: { p: XY; dx: number; dy: number }[] = [];
	let next = start;
	let acc = 0;
	for (let i = 0; i < pts.length - 1; i++) {
		const [x0, y0] = pts[i];
		const [x1, y1] = pts[i + 1];
		const L = Math.hypot(x1 - x0, y1 - y0);
		if (!L) continue;
		const dx = (x1 - x0) / L, dy = (y1 - y0) / L;
		while (next <= acc + L) {
			const t = next - acc;
			out.push({ p: [x0 + dx * t, y0 + dy * t], dx, dy });
			next += step;
		}
		acc += L;
	}
	return out;
}

/** Short ticks either side of a ridge line, like the hachures of an old map. */
export function hachures(pts: XY[], step: number, len: number): string {
	let d = '';
	along(pts, step).forEach(({ p, dx, dy }, i) => {
		const l = len * (i % 2 ? 0.7 : 1);
		// Normal to the ridge, leaning a little downhill-forward.
		const nx = -dy, ny = dx;
		for (const sgn of [1, -1]) {
			const ax = p[0] + nx * sgn * len * 0.25, ay = p[1] + ny * sgn * len * 0.25;
			d += `M${ax.toFixed(1)} ${ay.toFixed(1)}l${((nx * sgn + dx * 0.3) * l).toFixed(1)} ${((ny * sgn + dy * 0.3) * l).toFixed(1)}`;
		}
	});
	return d;
}

/** Length of a polyline. */
export function lengthOf(pts: XY[]): number {
	let L = 0;
	for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
	return L;
}

/**
 * How far along the line each stop falls, searching forward from the last
 * stop so a journey that comes home is not matched to its start.
 */
export function stopDistances(line: XY[], stops: XY[]): number[] {
	const cum = [0];
	for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
	let seg = 0;
	return stops.map((s) => {
		let best = Infinity, bestD = cum[seg] ?? 0, bestSeg = seg;
		for (let i = seg; i < line.length - 1; i++) {
			const [x0, y0] = line[i], [x1, y1] = line[i + 1];
			const vx = x1 - x0, vy = y1 - y0;
			const L2 = vx * vx + vy * vy || 1;
			const t = Math.max(0, Math.min(1, ((s[0] - x0) * vx + (s[1] - y0) * vy) / L2));
			const dist = Math.hypot(x0 + vx * t - s[0], y0 + vy * t - s[1]);
			if (dist < best - 1e-6) {
				best = dist;
				bestD = cum[i] + Math.sqrt(L2) * t;
				bestSeg = i;
			}
		}
		seg = bestSeg;
		return bestD;
	});
}

/**
 * A readable angle (degrees) for a label along the middle of a line. `turn`
 * is how far the whole map is turned (clockwise), so the label follows the
 * line as it is shown and is never upside down.
 */
export function midAngle(pts: XY[], turn = 0): { p: XY; a: number } {
	const L = lengthOf(pts);
	let acc = 0;
	for (let i = 1; i < pts.length; i++) {
		const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
		if (acc + s >= L / 2 && s > 0) {
			const t = (L / 2 - acc) / s;
			const a0 = (Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) * 180) / Math.PI;
			let a = upright(a0 + turn);
			a = Math.max(-50, Math.min(50, a));
			return { p: [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t], a };
		}
		acc += s;
	}
	return { p: pts[0] ?? [0, 0], a: 0 };
}

/** The axis-aligned box of a w×h label centred at p and turned by a degrees. */
export function turnedBox(p: XY, w: number, h: number, a: number) {
	const r = (Math.abs(a) * Math.PI) / 180;
	const W = w * Math.cos(r) + h * Math.sin(r);
	const H = w * Math.sin(r) + h * Math.cos(r);
	return { x: p[0] - W / 2, y: p[1] - H / 2, w: W, h: H };
}

/** An angle in degrees folded into (-90, 90], so text drawn at it reads left to right. */
export function upright(a: number): number {
	a = ((((a + 180) % 360) + 360) % 360) - 180;
	if (a > 90) a -= 180;
	if (a <= -90) a += 180;
	return a;
}

/** A 2D affine map, as in SVG's matrix(a b c d e f). */
export type Affine = { a: number; b: number; c: number; d: number; e: number; f: number };
export const IDENT: Affine = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
export const applyA = (m: Affine, p: XY): XY => [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f];
export function invertA(m: Affine): Affine {
	const det = m.a * m.d - m.b * m.c || 1e-12;
	const a = m.d / det, b = -m.b / det, c = -m.c / det, d = m.a / det;
	return { a, b, c, d, e: -(a * m.e + c * m.f), f: -(b * m.e + d * m.f) };
}
/** m then n: the map p => n(m(p)). */
export const thenA = (m: Affine, n: Affine): Affine => ({
	a: n.a * m.a + n.c * m.b,
	b: n.b * m.a + n.d * m.b,
	c: n.a * m.c + n.c * m.d,
	d: n.b * m.c + n.d * m.d,
	e: n.a * m.e + n.c * m.f + n.e,
	f: n.b * m.e + n.d * m.f + n.f
});
export const svgA = (m: Affine) => `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`;

/** A turn in degrees folded into (-180, 180]. */
export function foldTurn(t: number): number {
	t = ((((t + 180) % 360) + 360) % 360) - 180;
	return t === -180 ? 180 : t;
}

const POINTS16 = ['north', 'north-northeast', 'northeast', 'east-northeast', 'east', 'east-southeast', 'southeast', 'south-southeast', 'south', 'south-southwest', 'southwest', 'west-southwest', 'west', 'west-northwest', 'northwest', 'north-northwest'];
/** Which way is up on a map turned `t` degrees clockwise, in words: "south up". */
export function upWords(t: number): string {
	const bearing = (((-t % 360) + 360) % 360);
	const name = POINTS16[Math.round(bearing / 22.5) % 16];
	return Math.abs(bearing - Math.round(bearing / 90) * 90) < 0.5 ? `${name} up` : `about ${name} up (${Math.round(bearing)}\u00b0)`;
}
