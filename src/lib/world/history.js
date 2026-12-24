/**
 * Who held what, in any year from 3400 BC to 2024, from Cliopatria: the Seshat Global History
 * Databank's map of every polity (CC BY 4.0), baked by scripts/world-cliopatria.js into
 * static/blog/world/. Coastlines, lakes, and rivers are Natural Earth's (public domain).
 */

import { geoArea } from 'd3-geo';

export const DATASET = {
	name: 'Cliopatria',
	author: 'the Seshat Global History Databank',
	url: 'https://github.com/Seshat-Global-History-Databank/cliopatria',
	paper: 'https://doi.org/10.1038/s41597-025-04516-9',
	license: 'CC BY 4.0',
	licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'
};

export const RANGE = { from: -3400, to: 2024 };

/** Rough eras, for a word under the year. */
const ERAS = [
	[-3400, 'The first cities and writing'],
	[-2334, 'The first empires'],
	[-1600, 'The age of chariots'],
	[-1177, 'The Bronze Age collapse and after'],
	[-800, 'The Axial Age'],
	[-550, 'The Persian world'],
	[-323, 'The Hellenistic world'],
	[-221, 'Rome and Han'],
	[220, 'The late antique world'],
	[476, 'After Rome'],
	[632, 'The Caliphate and the Tang'],
	[900, 'The age of fragments'],
	[1000, 'The high Middle Ages'],
	[1206, 'The Mongol world'],
	[1350, 'Plague and gunpowder'],
	[1492, 'The age of sail'],
	[1648, 'Empires of trade'],
	[1789, 'Revolutions'],
	[1870, 'High imperialism'],
	[1914, 'The world wars'],
	[1945, 'The Cold War'],
	[1991, 'One world, many states']
];

/** @param {number} year */
export const eraOf = (year) => ERAS.filter(([from]) => from <= year).at(-1)?.[1] ?? '';

/** There is no year zero: 1 BC is followed by 1 AD. @param {number} year */
export const formatYear = (year) => (year < 0 ? `${-year} BC` : `${Math.max(1, year)} AD`);

export const INK = {
	sea: '#cfe7f5',
	land: '#f6dca6',
	border: 'rgba(40, 36, 30, 0.55)',
	coast: 'rgba(60, 100, 140, 0.55)',
	river: 'rgba(80, 140, 200, 0.75)'
};

/**
 * @typedef {[number, number][]} Ring
 * @typedef {{
 *   name: string,
 *   from: number,
 *   to: number,
 *   area: number,
 *   wiki: string,
 *   memberOf: string | null,
 *   color: string,
 *   geo: { type: 'MultiPolygon', coordinates: Ring[][] },
 *   polygons: Ring[][],
 *   box: [number, number, number, number],
 *   at: [number, number]
 * }} Feature
 * @typedef {{ year: number, features: Feature[] }} Snapshot
 * @typedef {{ names: string[], wikis: string[], range: [number, number], rows: number[][] }} Index
 */

/** @param {string} text */
function hash(text) {
	let h = 2166136261;
	for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
	return h >>> 0;
}

/**
 * A flat, bright color for a polity, the same in every year it appears. Members of a larger
 * polity share its hue, paler.
 * @param {string} key
 * @param {boolean} member
 */
function colorOf(key, member) {
	const h = hash(key);
	const hue = h % 360;
	const sat = 50 + ((h >>> 9) % 26);
	const light = (member ? 74 : 57) + ((h >>> 17) % 10);
	return `hsl(${hue} ${sat}% ${light}%)`;
}

/** @param {number[]} flat delta-coded hundredths of a degree @returns {Ring} */
function decodeRing(flat) {
	/** @type {Ring} */
	const ring = [];
	let x = 0;
	let y = 0;
	for (let i = 0; i < flat.length; i += 2) {
		x += flat[i];
		y += flat[i + 1];
		ring.push([x / 100, y / 100]);
	}
	ring.push(ring[0]);
	return ring;
}

/**
 * d3 draws on the sphere, so a ring's winding says which side is inside: an outer ring must
 * enclose less than a hemisphere, a hole more.
 * @param {Ring[][]} polygons
 */
function rewind(polygons) {
	return polygons.map((polygon) =>
		polygon.map((ring, i) => {
			const big = geoArea({ type: 'Polygon', coordinates: [ring] }) > 2 * Math.PI;
			return big === (i === 0) ? [...ring].reverse() : ring;
		})
	);
}

/** Area of a ring in square degrees, shrunk toward the poles. @param {Ring} ring */
function areaOf(ring) {
	let sum = 0;
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) sum += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
	return Math.abs(sum / 2) * Math.cos((ring[0][1] * Math.PI) / 180);
}

/** @param {Ring} ring @returns {[number, number]} */
function centreOf(ring) {
	let a = 0;
	let x = 0;
	let y = 0;
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
		const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
		a += f;
		x += (ring[j][0] + ring[i][0]) * f;
		y += (ring[j][1] + ring[i][1]) * f;
	}
	return Math.abs(a) < 1e-9 ? ring[0] : [x / (3 * a), y / (3 * a)];
}

/** @type {Promise<Index> | null} */
let indexing = null;
export const loadIndex = () => (indexing ??= fetch('/blog/world/index.json').then((r) => r.json()));

/** @type {Map<number, Promise<void>>} */
const chunks = new Map();
/** Raw shapes by id, once their chunk is in. @type {Map<number, number[][][]>} */
const raw = new Map();
/** @param {number} chunk */
function loadChunk(chunk) {
	let pending = chunks.get(chunk);
	if (!pending) {
		pending = fetch(`/blog/world/chunks/${chunk}.json`)
			.then((r) => r.json())
			.then((/** @type {{ ids: number[], shapes: number[][][][] }} */ body) => {
				body.ids.forEach((id, i) => raw.set(id, body.shapes[i]));
			});
		pending.catch(() => chunks.delete(chunk));
		chunks.set(chunk, pending);
	}
	return pending;
}

/**
 * The shapes, decoded once each.
 * @type {Map<number, { geo: Feature['geo'], polygons: Ring[][], box: Feature['box'], at: [number, number] }>}
 */
const decoded = new Map();
/** @param {number} id */
function shapeOf(id) {
	let shape = decoded.get(id);
	if (!shape) {
		const polygons = /** @type {number[][][][]} */ (/** @type {unknown} */ (raw.get(id) ?? [])).map((polygon) => polygon.map(decodeRing));
		let x0 = 180;
		let y0 = 90;
		let x1 = -180;
		let y1 = -90;
		let best = -1;
		/** @type {[number, number]} */
		let at = [0, 0];
		for (const polygon of polygons) {
			for (const [x, y] of polygon[0]) {
				if (x < x0) x0 = x;
				if (x > x1) x1 = x;
				if (y < y0) y0 = y;
				if (y > y1) y1 = y;
			}
			const a = areaOf(polygon[0]);
			if (a > best) {
				best = a;
				at = centreOf(polygon[0]);
			}
		}
		shape = { geo: { type: 'MultiPolygon', coordinates: rewind(polygons) }, polygons, box: [x0, y0, x1, y1], at };
		decoded.set(id, shape);
	}
	return shape;
}

/** @param {Index} index @param {number} year */
const rowsAt = (index, year) => index.rows.filter((row) => row[1] <= year && year <= row[2]);

/**
 * The map for a year, if everything it needs is already loaded; otherwise null.
 * @param {Index | null} index @param {number} year @returns {Snapshot | null}
 */
export function ready(index, year) {
	if (!index) return null;
	const rows = rowsAt(index, year);
	if (rows.some((row) => !raw.has(row[3]))) return null;
	return {
		year,
		features: rows.map((row) => {
			const name = index.names[row[0]];
			const memberOf = row[7] >= 0 ? index.names[row[7]] : null;
			const shape = shapeOf(row[3]);
			return {
				name,
				from: row[1],
				to: row[2],
				area: row[5],
				wiki: index.wikis[row[6]],
				memberOf,
				color: colorOf(memberOf ?? name, Boolean(memberOf)),
				...shape
			};
		})
	};
}

/** Loads whatever a year needs, then gives its map. @param {number} year */
export async function at(year) {
	const index = await loadIndex();
	const need = new Set(rowsAt(index, year).map((row) => row[4]));
	await Promise.all([...need].map(loadChunk));
	return /** @type {Snapshot} */ (ready(index, year));
}

/** Coastlines, lakes, and rivers, for under every year. */
export const loadLand = (() => {
	/** @type {Promise<any> | null} */
	let pending = null;
	return () =>
		(pending ??= fetch('/blog/world/land.json')
			.then((r) => r.json())
			.then((/** @type {{ coarse: number[][][][], land: number[][][][], lakes: number[][][][], rivers: number[][] }} */ body) => {
				/** @param {number[][][][]} polygons */
				const multi = (polygons) => ({
					type: 'MultiPolygon',
					coordinates: rewind(polygons.map((polygon) => polygon.map(decodeRing)))
				});
				return {
					coarse: multi(body.coarse),
					land: multi(body.land),
					lakes: multi(body.lakes),
					rivers: {
						type: 'MultiLineString',
						coordinates: body.rivers.map((flat) => decodeRing(flat).slice(0, -1))
					}
				};
			}));
})();

/**
 * Only the coarse world outline from land.json (about a ninth of its size),
 * for small maps that never zoom in. Built from land.json's `coarse` field.
 */
export const loadCoarse = (() => {
	/** @type {Promise<any> | null} */
	let pending = null;
	return () =>
		(pending ??= fetch('/blog/world/coarse.json')
			.then((r) => r.json())
			.then((/** @type {{ coarse: number[][][][] }} */ body) => ({
				type: 'MultiPolygon',
				coordinates: rewind(body.coarse.map((polygon) => polygon.map(decodeRing)))
			})));
})();

/** @param {Ring} ring @param {number} lon @param {number} lat */
function inside(ring, lon, lat) {
	let hit = false;
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
		const [xi, yi] = ring[i];
		const [xj, yj] = ring[j];
		if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
	}
	return hit;
}

/**
 * The polity at a point: the smallest one there, since members are drawn over their whole.
 * @param {Snapshot | null} snap @param {number} lon @param {number} lat
 */
export function pick(snap, lon, lat) {
	if (!snap) return null;
	for (let i = snap.features.length - 1; i >= 0; i--) {
		const feature = snap.features[i];
		const [x0, y0, x1, y1] = feature.box;
		if (lon < x0 || lon > x1 || lat < y0 || lat > y1) continue;
		for (const polygon of feature.polygons) {
			if (!inside(polygon[0], lon, lat)) continue;
			if (polygon.slice(1).some((hole) => inside(hole, lon, lat))) continue;
			return feature;
		}
	}
	return null;
}
