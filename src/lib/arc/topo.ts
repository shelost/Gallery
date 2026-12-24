// Topography for the story maps: contour lines from a height field, soft
// hypsometric tints, and, for invented worlds, a height field estimated from
// the map's own features (ranges high, hills medium, rivers, coasts and
// marshes low). Nothing here is reactive: callers keep the results in
// $state.raw or plain consts.
import type { Features, Pt } from './worlds';
import { smoothPath, type XY } from './mapdraw';

export type Field = { w: number; h: number; data: Float32Array };

/**
 * Contour lines at `level` through a field, as polylines in field cells
 * (x + 0.5, y + 0.5 is a cell centre). Marching squares, segments joined.
 */
export function contour(f: Field, level: number): XY[][] {
	const { w, h, data } = f;
	const segs: [XY, XY][] = [];
	const at = (x: number, y: number) => data[y * w + x];
	const lerp = (a: number, b: number) => (level - a) / (b - a || 1e-9);
	for (let y = 0; y < h - 1; y++) {
		for (let x = 0; x < w - 1; x++) {
			const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1);
			const k = (a >= level ? 8 : 0) | (b >= level ? 4 : 0) | (c >= level ? 2 : 0) | (d >= level ? 1 : 0);
			if (k === 0 || k === 15) continue;
			const T: XY = [x + lerp(a, b), y];
			const R: XY = [x + 1, y + lerp(b, c)];
			const B: XY = [x + lerp(d, c), y + 1];
			const L: XY = [x, y + lerp(a, d)];
			switch (k) {
				case 1: case 14: segs.push([L, B]); break;
				case 2: case 13: segs.push([B, R]); break;
				case 3: case 12: segs.push([L, R]); break;
				case 4: case 11: segs.push([T, R]); break;
				case 6: case 9: segs.push([T, B]); break;
				case 7: case 8: segs.push([L, T]); break;
				case 5: segs.push([L, T], [B, R]); break;
				case 10: segs.push([T, R], [L, B]); break;
			}
		}
	}
	// Join segments end to end.
	const key = (p: XY) => `${Math.round(p[0] * 1000)},${Math.round(p[1] * 1000)}`;
	const ends = new Map<string, number[]>();
	segs.forEach((s, i) => {
		for (const p of s) {
			const kk = key(p);
			const l = ends.get(kk);
			if (l) l.push(i);
			else ends.set(kk, [i]);
		}
	});
	const used = new Uint8Array(segs.length);
	const lines: XY[][] = [];
	const nextFrom = (p: XY) => (ends.get(key(p)) ?? []).find((j) => !used[j]);
	for (let i = 0; i < segs.length; i++) {
		if (used[i]) continue;
		used[i] = 1;
		const line: XY[] = [segs[i][0], segs[i][1]];
		for (const dir of [1, -1]) {
			for (;;) {
				const tip = dir === 1 ? line[line.length - 1] : line[0];
				const j = nextFrom(tip);
				if (j === undefined) break;
				used[j] = 1;
				const [p, q] = segs[j];
				const other = key(p) === key(tip) ? q : p;
				if (dir === 1) line.push(other);
				else line.unshift(other);
			}
		}
		if (line.length >= 4) lines.push(line);
	}
	return lines;
}

/** Contour paths for several levels, mapped to board coordinates. Every `minor`-th level is drawn stronger. */
export function contourPaths(f: Field, levels: number[], toBoard: (x: number, y: number) => XY | null, every = 1e9): { level: number; major: boolean; d: string }[] {
	return levels.map((level, i) => {
		const d = contour(f, level)
			.map((line) => {
				const pts = line.map(([x, y]) => toBoard(x, y)).filter((p): p is XY => !!p && isFinite(p[0]) && isFinite(p[1]));
				return pts.length > 2 ? smoothPath(thin(pts, 1.2)) : '';
			})
			.join('');
		return { level, major: (i + 1) % every === 0, d };
	});
}

/** Drop points closer than `min` to the last kept one. */
function thin(pts: XY[], min: number): XY[] {
	const out = [pts[0]];
	for (let i = 1; i < pts.length - 1; i++) {
		const q = out[out.length - 1];
		if (Math.abs(pts[i][0] - q[0]) + Math.abs(pts[i][1] - q[1]) >= min) out.push(pts[i]);
	}
	out.push(pts[pts.length - 1]);
	return out;
}

/** A 3×3 box blur, `n` times. */
export function blur(f: Field, n = 1): Field {
	let a = f.data;
	const { w, h } = f;
	for (let k = 0; k < n; k++) {
		const b = new Float32Array(a.length);
		for (let y = 0; y < h; y++)
			for (let x = 0; x < w; x++) {
				let s = 0, c = 0;
				for (let dy = -1; dy <= 1; dy++)
					for (let dx = -1; dx <= 1; dx++) {
						const X = x + dx, Y = y + dy;
						if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
						s += a[Y * w + X];
						c++;
					}
				b[y * w + x] = s / c;
			}
		a = b;
	}
	return { w, h, data: a };
}

// ---- hypsometric tints ----------------------------------------------------
// Lowlands stay clear (the land colour and biomes show); the tint warms
// through pale olive and tan to a grey-white on the high peaks. No gold.
const STOPS: [number, number, number, number, number][] = [
	// metres, r, g, b, alpha
	[0, 196, 204, 170, 0],
	[200, 200, 204, 168, 0.1],
	[600, 206, 196, 160, 0.22],
	[1200, 196, 176, 150, 0.32],
	[2200, 176, 158, 144, 0.4],
	[3500, 206, 200, 198, 0.42],
	[5500, 240, 240, 242, 0.5]
];
export function tintAt(m: number, alpha = 1): [number, number, number, number] {
	let i = 1;
	while (i < STOPS.length - 1 && m > STOPS[i][0]) i++;
	const a = STOPS[i - 1], b = STOPS[i];
	const t = Math.max(0, Math.min(1, (m - a[0]) / (b[0] - a[0])));
	return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t, (a[4] + (b[4] - a[4]) * t) * alpha];
}
/** CSS gradient for the height key. */
export const TINT_CSS = `linear-gradient(90deg, ${STOPS.slice(1)
	.map(([m, r, g, b, a], i, all) => `rgb(${r} ${g} ${b} / ${Math.min(1, a * 2)}) ${Math.round((i / (all.length - 1)) * 100)}%`)
	.join(', ')})`;

/** Contour levels in metres for the relief in view, with every `every`-th drawn stronger. */
export function geoLevels(maxM: number): { levels: number[]; every: number; step: number } {
	const [step, every] = maxM > 3500 ? [500, 2] : maxM > 1500 ? [250, 4] : [100, 5];
	const levels: number[] = [];
	for (let m = step; m <= Math.max(maxM, step); m += step) levels.push(m);
	return { levels, every, step };
}

// ---- an estimated height field for invented worlds -------------------------
const inPoly = (pts: XY[], x: number, y: number) => {
	let hit = false;
	for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
		const [xi, yi] = pts[i], [xj, yj] = pts[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
	}
	return hit;
};
function segDist(px: number, py: number, a: XY, b: XY) {
	const vx = b[0] - a[0], vy = b[1] - a[1];
	const t = Math.max(0, Math.min(1, ((px - a[0]) * vx + (py - a[1]) * vy) / (vx * vx + vy * vy || 1)));
	return Math.hypot(a[0] + vx * t - px, a[1] + vy * t - py);
}

/**
 * Height (0 to about 1) over the 100 × 62 board, estimated from a drawn
 * map: land from its outlines, mountain ranges as ridges, hills lower, river
 * valleys and marshes low, coasts falling to the sea. Cells are 0.5 units.
 */
export function drawnField(F: Features, shapes: { points: Pt[]; water?: boolean }[]): Field {
	const S = 2; // cells per board unit
	const w = 100 * S + 1, h = 62 * S + 1;
	const data = new Float32Array(w * h);
	const landShapes = shapes.filter((s) => !s.water).map((s) => s.points as XY[]);
	const waterShapes = [...shapes.filter((s) => s.water).map((s) => s.points as XY[]), ...(F.lakes ?? []).map((l) => l.points as XY[]), ...(F.biomes ?? []).filter((b) => b.kind === 'ocean').map((b) => b.points as XY[])];
	const mask = new Float32Array(w * h);
	for (let j = 0; j < h; j++)
		for (let i = 0; i < w; i++) {
			const x = i / S, y = j / S;
			let land = landShapes.length ? landShapes.some((p) => inPoly(p, x, y)) : true;
			if (land && waterShapes.some((p) => inPoly(p, x, y))) land = false;
			mask[j * w + i] = land ? 1 : 0;
		}
	// Base: a gentle rise away from the coast.
	const coast = blur({ w, h, data: mask }, 6).data;
	for (let k = 0; k < data.length; k++) data[k] = mask[k] ? 0.06 + 0.12 * Math.min(1, coast[k] * 1.2) : 0;
	// Ridges.
	for (const r of F.ranges ?? []) {
		const pts = r.points as XY[];
		const H = r.hills ? 0.32 : 1;
		const sig = r.hills ? 2.4 : 1.8; // board units
		const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
		const x0 = Math.max(0, Math.floor((Math.min(...xs) - sig * 3) * S)), x1 = Math.min(w - 1, Math.ceil((Math.max(...xs) + sig * 3) * S));
		const y0 = Math.max(0, Math.floor((Math.min(...ys) - sig * 3) * S)), y1 = Math.min(h - 1, Math.ceil((Math.max(...ys) + sig * 3) * S));
		for (let j = y0; j <= y1; j++)
			for (let i = x0; i <= x1; i++) {
				const x = i / S, y = j / S;
				let d = Infinity;
				for (let q = 0; q < pts.length - 1; q++) d = Math.min(d, segDist(x, y, pts[q], pts[q + 1]));
				if (pts.length === 1) d = Math.hypot(x - pts[0][0], y - pts[0][1]);
				const k = j * w + i;
				if (mask[k]) data[k] = Math.max(data[k], data[k] + H * Math.exp(-((d / sig) ** 2)) * (0.8 + 0.2 * Math.sin(x * 1.7 + y * 2.3)));
			}
	}
	// Areas the map calls high or low.
	for (const b of F.biomes ?? []) {
		const pts = b.points as XY[];
		const lift = b.kind === 'mountain' ? 0.45 : b.kind === 'volcanic' ? 0.5 : b.kind === 'ice' ? 0.25 : b.kind === 'marsh' ? -1 : b.kind === 'tundra' ? 0.08 : 0;
		if (!lift) continue;
		const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
		for (let j = Math.max(0, Math.floor(Math.min(...ys) * S)); j <= Math.min(h - 1, Math.ceil(Math.max(...ys) * S)); j++)
			for (let i = Math.max(0, Math.floor(Math.min(...xs) * S)); i <= Math.min(w - 1, Math.ceil(Math.max(...xs) * S)); i++) {
				if (!inPoly(pts, i / S, j / S)) continue;
				const k = j * w + i;
				if (!mask[k]) continue;
				data[k] = lift < 0 ? Math.min(data[k], 0.05) : data[k] + lift;
			}
	}
	// River valleys.
	for (const r of F.rivers ?? []) {
		const pts = r.points as XY[];
		const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
		for (let j = Math.max(0, Math.floor((Math.min(...ys) - 3) * S)); j <= Math.min(h - 1, Math.ceil((Math.max(...ys) + 3) * S)); j++)
			for (let i = Math.max(0, Math.floor((Math.min(...xs) - 3) * S)); i <= Math.min(w - 1, Math.ceil((Math.max(...xs) + 3) * S)); i++) {
				let d = Infinity;
				for (let q = 0; q < pts.length - 1; q++) d = Math.min(d, segDist(i / S, j / S, pts[q], pts[q + 1]));
				data[j * w + i] *= 1 - 0.6 * Math.exp(-((d / 1.2) ** 2));
			}
	}
	const out = blur({ w, h, data }, 2);
	for (let k = 0; k < out.data.length; k++) if (!mask[k]) out.data[k] = 0;
	return out;
}

/** Paint tints and a soft hillshade for a field into an RGBA image of the field's size. */
export function paintField(f: Field, opts: { tint: boolean; shade: boolean; scaleM: number; shadeRGB: number[]; shadeA: number; lightRGB: number[]; lightA: number; tintA: number }): ImageData {
	const { w, h, data } = f;
	const img = new ImageData(w, h);
	const px = img.data;
	for (let y = 0; y < h; y++)
		for (let x = 0; x < w; x++) {
			const k = y * w + x;
			const v = data[k];
			if (v <= 0) continue;
			let r = 0, g = 0, b = 0, a = 0;
			if (opts.tint) [r, g, b, a] = tintAt(v * opts.scaleM, opts.tintA);
			const coastal = (x > 0 && data[k - 1] <= 0) || (x < w - 1 && data[k + 1] <= 0) || (y > 0 && data[k - w] <= 0) || (y < h - 1 && data[k + w] <= 0);
			if (opts.shade && !coastal) {
				const dx = data[k + (x < w - 1 ? 1 : 0)] - data[k - (x > 0 ? 1 : 0)];
				const dy = data[k + (y < h - 1 ? w : 0)] - data[k - (y > 0 ? w : 0)];
				// Light from the north-west.
				const s = (-dx - dy) * 6;
				const sa = s < 0 ? Math.min(1, -s) * opts.shadeA : Math.min(1, s) * opts.lightA;
				const c = s < 0 ? opts.shadeRGB : opts.lightRGB;
				const na = sa + a * (1 - sa);
				if (na > 0) {
					r = (c[0] * sa + r * a * (1 - sa)) / na;
					g = (c[1] * sa + g * a * (1 - sa)) / na;
					b = (c[2] * sa + b * a * (1 - sa)) / na;
				}
				a = na;
			}
			const q = k * 4;
			px[q] = r;
			px[q + 1] = g;
			px[q + 2] = b;
			px[q + 3] = Math.round(a * 255);
		}
	return img;
}
