/**
 * Who held what, through recorded history: world borders at fifty-odd dates from 3000 BC to
 * 2012, from André Ourednik's historical-basemaps (GPL-3.0), loaded one date at a time.
 * https://github.com/aourednik/historical-basemaps
 */

/** Pinned to one commit, so the borders never change under the page. */
const SOURCE = 'https://cdn.jsdelivr.net/gh/aourednik/historical-basemaps@2bc211ee968eef5706857a171e68c199ae47c80f/geojson';

export const DATASET = {
	name: 'historical-basemaps',
	author: 'André Ourednik',
	url: 'https://github.com/aourednik/historical-basemaps',
	license: 'GPL-3.0',
	licenseUrl: 'https://github.com/aourednik/historical-basemaps/blob/master/LICENSE'
};

/** The dates the dataset has a map for, from the first writing on. */
export const SNAPSHOTS = [
	-3000, -2000, -1500, -1000, -700, -500, -400, -323, -300, -200, -100, -1, 100, 200, 300, 400, 500, 600,
	700, 800, 900, 1000, 1100, 1200, 1279, 1300, 1400, 1492, 1500, 1530, 1600, 1650, 1700, 1715, 1783, 1800,
	1815, 1880, 1900, 1914, 1920, 1930, 1938, 1945, 1960, 1994, 2000, 2010
];

/** Rough eras, for a word under the year. */
const ERAS = [
	[-3000, 'The first cities and writing'],
	[-1200, 'The Bronze Age collapse and after'],
	[-800, 'The Axial Age'],
	[-323, 'The Hellenistic world'],
	[-200, 'Rome and Han'],
	[400, 'The fall of the West'],
	[630, 'The Caliphate and the Tang'],
	[1000, 'The high Middle Ages'],
	[1206, 'The Mongol world'],
	[1400, 'Gunpowder empires'],
	[1492, 'The age of sail'],
	[1700, 'Empires of trade'],
	[1789, 'Revolutions'],
	[1870, 'High imperialism'],
	[1914, 'The world wars'],
	[1945, 'The Cold War'],
	[1991, 'One world, many states']
];

/** @param {number} year */
export const eraOf = (year) => ERAS.filter(([from]) => from <= year).at(-1)?.[1] ?? '';

/** @param {number} year */
export const formatYear = (year) => (year < 0 ? `${-year} BC` : `${Math.max(1, year)} AD`);

/** @param {number} year */
const fileOf = (year) => `world_${year < 0 ? `bc${-year}` : year}.geojson`;

export const INK = {
	sea: '#cfe7f5',
	land: '#f6dca6',
	border: 'rgba(40, 36, 30, 0.6)'
};

/**
 * @typedef {[number, number][]} Ring
 * @typedef {{
 *   id: number,
 *   name: string | null,
 *   subject: string | null,
 *   partOf: string | null,
 *   precision: number,
 *   polygons: Ring[][],
 *   box: [number, number, number, number],
 *   area: number,
 *   color: string
 * }} Feature
 * @typedef {{ name: string, lon: number, lat: number, area: number }} Label
 * @typedef {{ year: number, features: Feature[], labels: Label[], count: number }} Snapshot
 */

/** @param {string} text */
function hash(text) {
	let h = 2166136261;
	for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
	return h >>> 0;
}

/**
 * A flat, bright color for a realm, the same in every year it appears. Subjects share their
 * overlord's hue, paler.
 * @param {string} key
 * @param {boolean} subject
 */
function colorOf(key, subject) {
	const h = hash(key);
	const hue = h % 360;
	const sat = 52 + ((h >>> 9) % 24);
	const light = (subject ? 74 : 58) + ((h >>> 17) % 10);
	return `hsl(${hue} ${sat}% ${light}%)`;
}

/** Area of a ring in square degrees, shrunk toward the poles. @param {Ring} ring */
function areaOf(ring) {
	let sum = 0;
	let lat = 0;
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
		sum += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
		lat += ring[i][1];
	}
	return Math.abs(sum / 2) * Math.cos(((lat / ring.length) * Math.PI) / 180);
}

/** The centroid of a ring, or its middle if it is degenerate. @param {Ring} ring */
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
	if (Math.abs(a) < 1e-9) return ring[0];
	return [x / (3 * a), y / (3 * a)];
}

/** @param {any} json @param {number} year @returns {Snapshot} */
function prepare(json, year) {
	/** @type {Feature[]} */
	const features = [];
	/** @type {Map<string, { area: number, best: number, at: [number, number] }>} */
	const realms = new Map();
	for (const raw of json.features ?? []) {
		const geometry = raw.geometry;
		if (!geometry) continue;
		/** @type {Ring[][]} */
		const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : [];
		if (!polygons.length) continue;
		const p = raw.properties ?? {};
		const name = p.NAME || null;
		const subject = p.SUBJECTO || null;
		let x0 = 180;
		let y0 = 90;
		let x1 = -180;
		let y1 = -90;
		let area = 0;
		for (const polygon of polygons) {
			for (const [x, y] of polygon[0]) {
				if (x < x0) x0 = x;
				if (x > x1) x1 = x;
				if (y < y0) y0 = y;
				if (y > y1) y1 = y;
			}
			const a = areaOf(polygon[0]);
			area += a;
			if (name) {
				const realm = realms.get(name) ?? { area: 0, best: 0, at: /** @type {[number, number]} */ ([0, 0]) };
				realm.area += a;
				if (a > realm.best) {
					realm.best = a;
					realm.at = /** @type {[number, number]} */ (centreOf(polygon[0]));
				}
				realms.set(name, realm);
			}
		}
		const isSubject = Boolean(subject && name && subject !== name);
		features.push({
			id: features.length,
			name,
			subject,
			partOf: p.PARTOF || null,
			precision: p.BORDERPRECISION ?? 1,
			polygons,
			box: [x0, y0, x1, y1],
			area,
			color: name ? colorOf(isSubject ? /** @type {string} */ (subject) : name, isSubject) : INK.land
		});
	}
	const labels = [...realms.entries()]
		.map(([name, realm]) => ({ name, lon: realm.at[0], lat: realm.at[1], area: realm.area }))
		.sort((a, b) => b.area - a.area);
	return { year, features, labels, count: realms.size };
}

/** @type {Map<number, Promise<Snapshot>>} */
const cache = new Map();

/** Fetches and prepares one date's map, once. @param {number} year */
export function load(year) {
	let pending = cache.get(year);
	if (!pending) {
		pending = fetch(`${SOURCE}/${fileOf(year)}`)
			.then((response) => {
				if (!response.ok) throw new Error(`${response.status} for ${fileOf(year)}`);
				return response.json();
			})
			.then((json) => prepare(json, year));
		pending.catch(() => cache.delete(year));
		cache.set(year, pending);
	}
	return pending;
}

/**
 * Paints one date onto an equirectangular canvas, west edge at 180°W.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Snapshot | null} snap
 * @param {{ selected: string | null }} opts
 */
export function paint(ctx, snap, opts) {
	const { width: W, height: H } = ctx.canvas;
	const px = W / 8192;
	const X = (/** @type {number} */ lon) => ((lon + 180) * W) / 360;
	const Y = (/** @type {number} */ lat) => ((90 - lat) * H) / 180;
	ctx.save();
	ctx.lineJoin = 'round';
	ctx.fillStyle = INK.sea;
	ctx.fillRect(0, 0, W, H);

	ctx.strokeStyle = 'rgba(70,120,170,0.18)';
	ctx.lineWidth = 1.2 * px;
	ctx.beginPath();
	for (let lon = -180; lon <= 180; lon += 15) {
		ctx.moveTo(X(lon), 0);
		ctx.lineTo(X(lon), H);
	}
	for (let lat = -75; lat <= 75; lat += 15) {
		ctx.moveTo(0, Y(lat));
		ctx.lineTo(W, Y(lat));
	}
	ctx.stroke();
	ctx.strokeStyle = 'rgba(40,85,135,0.6)';
	ctx.lineWidth = 2.2 * px;
	ctx.beginPath();
	ctx.moveTo(0, Y(0));
	ctx.lineTo(W, Y(0));
	ctx.stroke();

	if (!snap) {
		ctx.restore();
		return;
	}
	/** @type {Path2D[]} */
	const chosen = [];
	for (const feature of snap.features) {
		const path = new Path2D();
		for (const polygon of feature.polygons) {
			for (const ring of polygon) {
				ring.forEach(([lon, lat], i) => (i ? path.lineTo(X(lon), Y(lat)) : path.moveTo(X(lon), Y(lat))));
				path.closePath();
			}
		}
		ctx.fillStyle = feature.color;
		ctx.fill(path, 'evenodd');
		if (feature.name) {
			ctx.strokeStyle = INK.border;
			ctx.lineWidth = 1.3 * px;
			ctx.stroke(path);
		} else {
			ctx.strokeStyle = 'rgba(90,70,40,0.35)';
			ctx.lineWidth = 1 * px;
			ctx.stroke(path);
		}
		if (opts.selected && feature.name === opts.selected) chosen.push(path);
	}
	for (const path of chosen) {
		ctx.strokeStyle = '#fffaf0';
		ctx.lineWidth = 5 * px;
		ctx.stroke(path);
		ctx.strokeStyle = '#1a140c';
		ctx.lineWidth = 2 * px;
		ctx.stroke(path);
	}
	ctx.restore();
}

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
 * The named realm at a point, if any.
 * @param {Snapshot | null} snap @param {number} lon @param {number} lat
 */
export function pick(snap, lon, lat) {
	if (!snap) return null;
	for (const feature of snap.features) {
		if (!feature.name) continue;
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
