/**
 * Bakes the Indo-European map's countries from Natural Earth's 1:50m layer (public domain).
 *
 *   node scripts/indo-european-map.js
 *
 * writes `src/lib/indo-european/world.json`: every inhabited country as one SVG path in the
 * Equal Earth projection, a thousand units wide, with a dot for each country too small to see.
 */
import { writeFileSync } from 'node:fs';
import { naturalEarth } from './natural-earth.js';

const OUT = new URL('../src/lib/indo-european/world.json', import.meta.url);

/** Uninhabited, or without a language of their own: left off the map. */
const SKIP = new Set(['ATA', 'ATF', 'HMD', 'IOA', 'IOT', 'SGS', 'ATC', 'KAS']);

/** Natural Earth's long names, where its short form reads better. */
const NAMES = {
	KOR: 'South Korea',
	PRK: 'North Korea',
	RUS: 'Russia',
	LAO: 'Laos',
	SWZ: 'Eswatini',
	CZE: 'Czechia',
	CPV: 'Cabo Verde',
	BRN: 'Brunei',
	FLK: 'Falkland Islands',
	FRO: 'Faroe Islands',
	GMB: 'Gambia'
};

const WIDTH = 1000;

// Equal Earth (Šavrič, Patterson and Jenny, 2018)
const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const M = Math.sqrt(3) / 2;

/** @param {number} lon @param {number} lat */
function project(lon, lat) {
	const l = (lon * Math.PI) / 180;
	const t = Math.asin(M * Math.sin((lat * Math.PI) / 180));
	const t2 = t * t;
	const t6 = t2 * t2 * t2;
	const x = (l * Math.cos(t)) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
	const y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
	return [x, -y];
}

// The projection's full width is 2 × 2.7064 units; scale it to WIDTH.
const [east] = project(180, 0);
const SCALE = WIDTH / (2 * east);
// Top at the North Pole's latitude band the map shows, bottom at 58°S (Tierra del Fuego).
const TOP = project(0, 84)[1] * SCALE;
const BOTTOM = project(0, -57)[1] * SCALE;

/** @param {number} lon @param {number} lat */
const point = (lon, lat) => {
	const [x, y] = project(lon, lat);
	return [x * SCALE + WIDTH / 2, y * SCALE - TOP];
};

const r1 = (/** @type {number} */ n) => Math.round(n * 10) / 10;

const features = await naturalEarth('ne_50m_admin_0_countries');
const countries = [];

for (const f of features) {
	const p = f.properties;
	const iso = p.ADM0_A3;
	if (SKIP.has(iso)) continue;
	const { type, coordinates } = f.geometry;
	const polygons = type === 'Polygon' ? [coordinates] : coordinates;
	let d = '';
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const polygon of polygons) {
		for (const ring of polygon) {
			/** @type {number[][]} */
			const pts = [];
			for (const [lon, lat] of ring) {
				const [x, y] = point(lon, lat);
				const last = pts[pts.length - 1];
				if (last && Math.hypot(x - last[0], y - last[1]) < 0.45) continue;
				pts.push([x, y]);
				minX = Math.min(minX, x);
				maxX = Math.max(maxX, x);
				minY = Math.min(minY, y);
				maxY = Math.max(maxY, y);
			}
			if (pts.length < 3) continue;
			d += 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + 'Z';
		}
	}
	const small = Math.max(maxX - minX, maxY - minY) < 3.5;
	const entry = { iso, name: NAMES[iso] ?? p.NAME_LONG, d };
	if (small || !d) entry.dot = point(p.LABEL_X, p.LABEL_Y).map(r1);
	countries.push(entry);
}

countries.sort((a, b) => a.name.localeCompare(b.name));
const height = Math.round(BOTTOM - TOP);
writeFileSync(OUT, JSON.stringify({ width: WIDTH, height, countries }));
console.log(`${countries.length} countries, ${height} high, ${countries.filter((c) => c.dot).length} dots`);
