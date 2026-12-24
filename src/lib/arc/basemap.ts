// Raster base layers for the real-world maps: shaded relief and where people
// live today. The images in static/arc/base/ are plain equirectangular grids
// (one grey value per pixel). They are drawn into a canvas by inverting the
// map's own projection, so they sit exactly under the land and dots whatever
// projection or frame the map uses (Natural Earth here, Mercator in StoryMap).
//
// Built by a one-off script from:
//   relief  Natural Earth 1:50m shaded relief, SR_50M (public domain)
//   pop     Kontur Population, 1 December 2026 release, H3 r6 (CC BY 4.0),
//           as log density: 0 is under 4 people per km², 255 is 8,000 or more
//   rivers  Natural Earth 1:50m rivers and lake centrelines (public domain)
//   height  AWS Terrain Tiles (Terrarium) from ETOPO1, GMTED2010, SRTM (public
//           domain), land height as round(255·sqrt(m/8800)), 0 at sea
//   biome   RESOLVE Ecoregions 2017 (CC BY 4.0), the biome of each ecoregion:
//           modern potential natural vegetation, lossless, one class × 16

import type { GeoProjection } from 'd3-geo';

export type BaseKind = 'relief' | 'pop' | 'biome' | 'height';

/** Each grid covers [west, south, east, north] at `ppd` pixels per degree. */
export const BASE_GRIDS = [
	{ id: 'world', box: [-180, -60, 180, 84], ppd: 7, bppd: 4, hppd: 3 },
	{ id: 'europe', box: [-52, 22, 78, 72], ppd: 18, bppd: 10, hppd: 10 },
	{ id: 'asia', box: [94, 18, 160, 50], ppd: 28, bppd: 12, hppd: 12 },
	{ id: 'africa', box: [-48, -18, 84, 42], ppd: 15, bppd: 8, hppd: 8 },
	{ id: 'med', box: [8, 28, 50, 46], ppd: 30, bppd: 16, hppd: 20 },
	{ id: 'india', box: [58, 4, 100, 42], ppd: 16, bppd: 10, hppd: 10 },
	{ id: 'americas', box: [-120, -40, -58, 36], ppd: 12, bppd: 8, hppd: 8 }
] as const;
export type GridId = (typeof BASE_GRIDS)[number]['id'];

export const BASE_CREDIT = {
	relief: 'Natural Earth 1:50m shaded relief and rivers (public domain)',
	pop: 'Kontur Population, December 2026 release (CC BY 4.0)',
	biome: 'RESOLVE Ecoregions 2017, Dinerstein et al. (CC BY 4.0)',
	height: 'AWS Terrain Tiles from ETOPO1, GMTED2010 and SRTM (public domain)'
};

/** Height grids hold round(255 * sqrt(m / 8800)); 0 is sea. */
export const metresOf = (code: number) => 8800 * (code / 255) ** 2;

export type Grid = { id: GridId; box: readonly number[]; ppd: number; w: number; h: number; data: Uint8Array };

const cache = new Map<string, Promise<Grid | null>>();

/** Fetch and decode one grid (cached). Resolves to null if it cannot load. */
export function loadGrid(kind: BaseKind, id: GridId, base = '/arc/base'): Promise<Grid | null> {
	const key = `${base}/${kind}-${id}`;
	let p = cache.get(key);
	if (!p) {
		const spec = BASE_GRIDS.find((g) => g.id === id)!;
		p = (async () => {
			try {
				const res = await fetch(`${key}.webp`);
				if (!res.ok) return null;
				const bmp = await createImageBitmap(await res.blob());
				const c = document.createElement('canvas');
				c.width = bmp.width;
				c.height = bmp.height;
				const g = c.getContext('2d', { willReadFrequently: true })!;
				g.drawImage(bmp, 0, 0);
				const rgba = g.getImageData(0, 0, bmp.width, bmp.height).data;
				const data = new Uint8Array(bmp.width * bmp.height);
				for (let i = 0, j = 0; j < data.length; i += 4, j++) data[j] = rgba[i];
				bmp.close?.();
				if (kind === 'biome') for (let j = 0; j < data.length; j++) data[j] = (data[j] + 8) >> 4;
				return { id, box: spec.box, ppd: kind === 'biome' ? spec.bppd : kind === 'height' ? spec.hppd : spec.ppd, w: c.width, h: c.height, data };
			} catch {
				return null;
			}
		})();
		cache.set(key, p);
	}
	return p;
}

/** The grids worth loading for a view: the world, plus any finer grid that overlaps it. */
export function gridsFor(view: readonly number[]): GridId[] {
	const [w, s, e, n] = view;
	return BASE_GRIDS.filter((g) => g.id === 'world' || (g.box[0] < e && w < g.box[2] && g.box[1] < n && s < g.box[3] && e - w < 160)).map((g) => g.id);
}

function sampleGrid(g: Grid, lon: number, lat: number): number {
	const fx = (lon - g.box[0]) * g.ppd - 0.5;
	const fy = (g.box[3] - lat) * g.ppd - 0.5;
	const x0 = Math.max(0, Math.min(g.w - 2, Math.floor(fx)));
	const y0 = Math.max(0, Math.min(g.h - 2, Math.floor(fy)));
	const tx = Math.max(0, Math.min(1, fx - x0));
	const ty = Math.max(0, Math.min(1, fy - y0));
	const i = y0 * g.w + x0;
	const d = g.data;
	const a = d[i] + (d[i + 1] - d[i]) * tx;
	const b = d[i + g.w] + (d[i + g.w + 1] - d[i + g.w]) * tx;
	return a + (b - a) * ty;
}

/** The finest grid that holds the point, a little inside its edge. */
function pick(gs: Grid[], lon: number, lat: number): Grid | null {
	for (const g of gs) {
		const m = 1 / g.ppd;
		if (lon >= g.box[0] + m && lon <= g.box[2] - m && lat >= g.box[1] + m && lat <= g.box[3] - m) return g;
	}
	return null;
}

/** biA/biB: the two biome classes nearest a pixel (0 = none); biM: how much of biB to mix in, 0–255. */
export type Sampled = { w: number; h: number; relief: Uint8Array; pop: Uint8Array; inside: Uint8Array; height?: Uint8Array; biA?: Uint8Array; biB?: Uint8Array; biM?: Uint8Array; /** Land height in metres, unrounded, when asked for. */ metres?: Float32Array };

const acc = new Float32Array(16);
/** Blend the four biome cells round a point into the two strongest classes. */
function sampleClass(g: Grid, lon: number, lat: number, p: number, A: Uint8Array, B: Uint8Array, M: Uint8Array) {
	const fx = (lon - g.box[0]) * g.ppd - 0.5;
	const fy = (g.box[3] - lat) * g.ppd - 0.5;
	const x0 = Math.max(0, Math.min(g.w - 2, Math.floor(fx)));
	const y0 = Math.max(0, Math.min(g.h - 2, Math.floor(fy)));
	const tx = Math.max(0, Math.min(1, fx - x0));
	const ty = Math.max(0, Math.min(1, fy - y0));
	const i = y0 * g.w + x0;
	const c = [g.data[i], g.data[i + 1], g.data[i + g.w], g.data[i + g.w + 1]];
	const wt = [(1 - tx) * (1 - ty), tx * (1 - ty), (1 - tx) * ty, tx * ty];
	acc.fill(0);
	for (let k = 0; k < 4; k++) acc[c[k]] += wt[k];
	let a = 0, b = 0;
	for (let k = 0; k < 16; k++) {
		if (acc[k] > acc[a]) (b = a), (a = k);
		else if (k !== a && acc[k] > acc[b]) b = k;
	}
	A[p] = a;
	B[p] = b;
	// Water (class 0) counts: a coast fades out instead of ending in a step.
	M[p] = Math.round((acc[b] / (acc[a] + acc[b] || 1)) * 255);
}

/**
 * Read the grids under every pixel of a w×h canvas whose pixel (x, y) is the
 * map point (x / scale, y / scale). The projection is inverted on a coarse
 * lattice and interpolated between, which is exact to well under a pixel for
 * smooth projections and keeps this to a few tens of milliseconds.
 */
export function sampleBase(proj: GeoProjection, w: number, h: number, scale: number, relief: Grid[], pop: Grid[], biome: Grid[] = [], height: Grid[] = []): Sampled {
	const it = sampleRows(proj, w, h, scale, relief, pop, biome, height);
	let r = it.next();
	while (!r.done) r = it.next();
	return r.value;
}

/**
 * The same, in slices of rows that yield to the browser between them so no
 * task runs long. Resolves to null if `cancelled()` turns true.
 */
export async function sampleBaseAsync(proj: GeoProjection, w: number, h: number, scale: number, relief: Grid[], pop: Grid[], biome: Grid[] = [], height: Grid[] = [], cancelled = () => false, metres = false): Promise<Sampled | null> {
	const it = sampleRows(proj, w, h, scale, relief, pop, biome, height, metres);
	for (;;) {
		const t0 = performance.now();
		let r = it.next();
		while (!r.done && performance.now() - t0 < 12) r = it.next();
		if (r.done) return r.value;
		await new Promise((res) => setTimeout(res, 0));
		if (cancelled()) return null;
	}
}

function* sampleRows(proj: GeoProjection, w: number, h: number, scale: number, relief: Grid[], pop: Grid[], biome: Grid[], height: Grid[], metres = false): Generator<void, Sampled> {
	const sort = (gs: Grid[]) => [...gs].sort((a, b) => b.ppd - a.ppd);
	const R = sort(relief);
	const P = sort(pop);
	const Bm = sort(biome);
	const Hm = sort(height);
	
	const step = 4;
	const cw = Math.ceil(w / step) + 1;
	const ch = Math.ceil(h / step) + 1;
	const lons = new Float64Array(cw * ch);
	const lats = new Float64Array(cw * ch);
	const ok = new Uint8Array(cw * ch);
	const inv = (x: number, y: number): [number, number] | null => {
		const g = proj.invert!([x / scale, y / scale]);
		if (!g || !isFinite(g[0]) || !isFinite(g[1]) || Math.abs(g[0]) > 180 || Math.abs(g[1]) > 90) return null;
		// Points off the edge of the globe invert to somewhere; keep only those that round-trip.
		const back = proj(g);
		if (!back || Math.abs(back[0] * scale - x) > 1 || Math.abs(back[1] * scale - y) > 1) return null;
		return g as [number, number];
	};
	for (let j = 0; j < ch; j++)
		for (let i = 0; i < cw; i++) {
			const g = inv(i * step + 0.5, j * step + 0.5);
			const k = j * cw + i;
			if (g) {
				lons[k] = g[0];
				lats[k] = g[1];
				ok[k] = 1;
			}
		}
	const out: Sampled = { w, h, relief: new Uint8Array(w * h), pop: new Uint8Array(w * h), inside: new Uint8Array(w * h) };
	if (Hm.length) out.height = new Uint8Array(w * h);
	if (Hm.length && metres) out.metres = new Float32Array(w * h);
	if (Bm.length) {
		out.biA = new Uint8Array(w * h);
		out.biB = new Uint8Array(w * h);
		out.biM = new Uint8Array(w * h);
	}
	for (let y = 0; y < h; y++) {
		if (y % 8 === 0) yield;
		const j = Math.min(ch - 2, Math.floor(y / step));
		const ty = (y - j * step) / step;
		for (let x = 0; x < w; x++) {
			const i = Math.min(cw - 2, Math.floor(x / step));
			const tx = (x - i * step) / step;
			const k = j * cw + i;
			let lon: number, lat: number;
			if (ok[k] && ok[k + 1] && ok[k + cw] && ok[k + cw + 1] && Math.abs(lons[k] - lons[k + 1]) < 20 && Math.abs(lons[k] - lons[k + cw]) < 20) {
				const a = lons[k] + (lons[k + 1] - lons[k]) * tx;
				const b = lons[k + cw] + (lons[k + cw + 1] - lons[k + cw]) * tx;
				lon = a + (b - a) * ty;
				const c = lats[k] + (lats[k + 1] - lats[k]) * tx;
				const d = lats[k + cw] + (lats[k + cw + 1] - lats[k + cw]) * tx;
				lat = c + (d - c) * ty;
			} else if (ok[k] || ok[k + 1] || ok[k + cw] || ok[k + cw + 1]) {
				// Near the edge of the globe: invert this pixel exactly.
				const g = inv(x + 0.5, y + 0.5);
				if (!g) continue;
				[lon, lat] = g;
			} else continue;
			const p = y * w + x;
			out.inside[p] = 1;
			const gr = pick(R, lon, lat);
			out.relief[p] = gr ? Math.round(sampleGrid(gr, lon, lat)) : 128;
			const gp = pick(P, lon, lat);
			out.pop[p] = gp ? Math.round(sampleGrid(gp, lon, lat)) : 0;
			if (out.height) {
				const gh = pick(Hm, lon, lat);
				const code = gh ? sampleGrid(gh, lon, lat) : 0;
				out.height[p] = Math.round(code);
				if (out.metres) out.metres[p] = metresOf(code);
			}
			if (out.biA) {
				const gb = pick(Bm, lon, lat);
				if (gb) sampleClass(gb, lon, lat, p, out.biA, out.biB!, out.biM!);
			}
		}
	}
	return out;
}

/**
 * Replace the relief with hillshading worked out from the sampled heights, lit
 * from the upper left of the canvas as it is now. The shaded relief images are
 * lit from the north-west of the ground, which reads wrong (valleys as ridges)
 * once a map is turned, so a turned map is shaded afresh.
 * `mPerPx` is ground metres per canvas pixel; `cellPx` how many canvas pixels
 * one cell of the height grid spans. Yields between slices of rows.
 */
export function* reliefFromHeight(s: Sampled, mPerPx: number, cellPx = 2): Generator<void, void> {
	const { w, h } = s;
	const src = s.metres;
	if (!src) return;
	// Soften the grid's cells (box blurs as wide as a cell, across then down,
	// twice) so the light doesn't pick out each one.
	const r = Math.max(1, Math.min(12, Math.round(cellPx * 0.6)));
	const tmp = new Float32Array(w * h);
	const hm = new Float32Array(src);
	for (let pass = 0; pass < 2; pass++) yield* boxBlur(hm, tmp, w, h, r);
	// Light 45 degrees up, from the upper left; heights exaggerated about as
	// much as on the shaded relief images.
	const alt = Math.PI / 4;
	const lxy = Math.cos(alt) / Math.SQRT2, lz = Math.sin(alt);
	const ex = 20 / (2 * mPerPx);
	for (let y = 0; y < h; y++) {
		if (y % 48 === 0) yield;
		const up = Math.max(0, y - 1) * w, dn = Math.min(h - 1, y + 1) * w, o = y * w;
		for (let x = 0; x < w; x++) {
			const p = o + x;
			if (!s.inside[p]) continue;
			if (!src[p]) {
				s.relief[p] = 128;
				continue;
			}
			const dx = (hm[o + Math.min(w - 1, x + 1)] - hm[o + Math.max(0, x - 1)]) * ex;
			const dy = (hm[dn + x] - hm[up + x]) * ex;
			const hs = (dx * lxy + dy * lxy + lz) / Math.sqrt(dx * dx + dy * dy + 1);
			s.relief[p] = Math.max(0, Math.min(255, Math.round(128 + 40 * 3 * (hs - lz))));
		}
	}
}

/** A box blur of radius r, across then down, in place (tmp is scratch). */
function* boxBlur(a: Float32Array, tmp: Float32Array, w: number, h: number, r: number): Generator<void, void> {
	const n = 2 * r + 1;
	for (let y = 0; y < h; y++) {
		if (y % 64 === 0) yield;
		const o = y * w;
		let acc = 0;
		for (let x = -r; x <= r; x++) acc += a[o + Math.max(0, Math.min(w - 1, x))];
		for (let x = 0; x < w; x++) {
			tmp[o + x] = acc / n;
			acc += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)];
		}
	}
	for (let x = 0; x < w; x++) {
		if (x % 128 === 0) yield;
		let acc = 0;
		for (let y = -r; y <= r; y++) acc += tmp[Math.max(0, Math.min(h - 1, y)) * w + x];
		for (let y = 0; y < h; y++) {
			a[y * w + x] = acc / n;
			acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
		}
	}
}

export type BasePaint = {
	relief: boolean;
	pop: boolean;
	/** Shadow and highlight colours for relief, and the colour for people. */
	shade: [number, number, number];
	light: [number, number, number];
	people: [number, number, number];
	/** Peak opacities. */
	shadeAlpha: number;
	lightAlpha: number;
	peopleAlpha: number;
	/** Biome colours by class number (index 0 unused); null leaves biomes out. */
	biomes?: ([number, number, number] | null)[] | null;
	biomeAlpha?: number;
	/** Hypsometric tint for a height code (see metresOf), or null for none. */
	tint?: ((code: number) => readonly number[]) | null;
};

/** Colour sampled values into the canvas. Cheap: rerun on theme or toggle changes. */
export function paintBase(ctx: CanvasRenderingContext2D, s: Sampled, o: BasePaint) {
	const it = paintRows(ctx.createImageData(s.w, s.h), s, o);
	let r = it.next();
	while (!r.done) r = it.next();
	ctx.putImageData(r.value, 0, 0);
}

/** The same colouring, into fresh image data, in slices of rows that yield to the page between them. */
export async function paintBaseAsync(img: ImageData, s: Sampled, o: BasePaint, cancelled = () => false): Promise<ImageData | null> {
	const it = paintRows(img, s, o);
	for (;;) {
		const t0 = performance.now();
		let r = it.next();
		while (!r.done && performance.now() - t0 < 12) r = it.next();
		if (r.done) return r.value;
		await new Promise((res) => setTimeout(res, 0));
		if (cancelled()) return null;
	}
}

function* paintRows(img: ImageData, s: Sampled, o: BasePaint): Generator<void, ImageData> {
	const px = img.data;
	for (let p = 0, q = 0; p < s.w * s.h; p++, q += 4) {
		if (p % (s.w * 24) === 0) yield;
		if (!s.inside[p]) continue;
		// Relief: 128 is flat ground; lower is in shadow, higher faces the light.
		let r = 0, g = 0, b = 0, a = 0;
		if (o.tint && s.height && s.height[p]) [r, g, b, a] = o.tint(s.height[p]);
		if (o.biomes && s.biA) {
			// Two classes blended; class 0 (water or no data) is clear.
			const ca = o.biomes[s.biA[p]];
			const cb = o.biomes[s.biB![p]];
			const m = s.biM![p] / 255;
			const wa = ca ? 1 - m : 0;
			const wb = cb ? m : 0;
			const ww = wa + wb;
			if (ww > 0) {
				const br = ((ca ? ca[0] * wa : 0) + (cb ? cb[0] * wb : 0)) / ww;
				const bg = ((ca ? ca[1] * wa : 0) + (cb ? cb[1] * wb : 0)) / ww;
				const bb = ((ca ? ca[2] * wa : 0) + (cb ? cb[2] * wb : 0)) / ww;
				const ba = ww * (o.biomeAlpha ?? 0.5);
				const na = ba + a * (1 - ba);
				r = (br * ba + r * a * (1 - ba)) / na;
				g = (bg * ba + g * a * (1 - ba)) / na;
				b = (bb * ba + b * a * (1 - ba)) / na;
				a = na;
			}
		}
		if (o.relief) {
			const d = (s.relief[p] - 128) / 40;
			const ra = d < 0 ? Math.min(1, -d) * o.shadeAlpha : Math.min(1, d * 2) * o.lightAlpha;
			const c = d < 0 ? o.shade : o.light;
			// Source-over of relief on top of the biome colour.
			const na = ra + a * (1 - ra);
			if (na > 0) {
				r = (c[0] * ra + r * a * (1 - ra)) / na;
				g = (c[1] * ra + g * a * (1 - ra)) / na;
				b = (c[2] * ra + b * a * (1 - ra)) / na;
			}
			a = na;
		}
		if (o.pop && s.pop[p] > 0) {
			const t = Math.min(1, (s.pop[p] / 255) * 1.25);
			const pa = Math.pow(t, 1.4) * o.peopleAlpha;
			// Source-over of people on top of relief.
			const na = pa + a * (1 - pa);
			if (na > 0) {
				r = (o.people[0] * pa + r * a * (1 - pa)) / na;
				g = (o.people[1] * pa + g * a * (1 - pa)) / na;
				b = (o.people[2] * pa + b * a * (1 - pa)) / na;
			}
			a = na;
		}
		px[q] = r;
		px[q + 1] = g;
		px[q + 2] = b;
		px[q + 3] = Math.round(a * 255);
	}
	return img;
}

type RiverLine = number[];
let riversP: Promise<RiverLine[] | null> | null = null;
/** Major rivers as GeoJSON, grouped by Natural Earth scale rank (1 is largest). */
export function loadRivers(base = '/arc/base') {
	riversP ??= fetch(`${base}/rivers.json`)
		.then((r) => (r.ok ? r.json() : null))
		.catch(() => null);
	return riversP.then((lines) => {
		if (!lines) return null;
		const byRank = new Map<number, number[][][]>();
		for (const l of lines) {
			const pts: number[][] = [];
			for (let i = 1; i < l.length; i += 2) pts.push([l[i], l[i + 1]]);
			const arr = byRank.get(l[0]) ?? [];
			arr.push(pts);
			byRank.set(l[0], arr);
		}
		return [...byRank.entries()]
			.sort((a, b) => a[0] - b[0])
			.map(([rank, coordinates]) => ({ rank, geo: { type: 'MultiLineString' as const, coordinates } }));
	});
}

/** Parse a CSS colour, "#rgb", "#rrggbb" or "rgb(1, 2, 3)", into numbers. */
export function rgbOf(css: string): [number, number, number] {
	const hex = css.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
	if (hex) {
		const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
		return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
	}
	const m = css.match(/[\d.]+/g);
	return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : [128, 128, 128];
}
