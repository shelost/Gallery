/**
 * Bakes the Kaliphate globe from Natural Earth (public domain).
 *
 *   node scripts/kaliphate-atlas.js
 *
 * writes `src/lib/kaliphate/atlas.json`: every country, the provinces of the five countries
 * the fiction carves up, and the lakes and rivers. Each ring is a flat list of whole numbers
 * in twentieths of a degree: the first vertex, then each step from the one before,
 * [lon, lat, dlon, dlat, ...]. Vertices snap to that grid, so two provinces that share a
 * border still share it exactly.
 */
import { writeFileSync } from 'node:fs';
import { naturalEarth } from './natural-earth.js';

const OUT = new URL('../src/lib/kaliphate/atlas.json', import.meta.url);
const CARVED = ['CHN', 'RUS', 'KOR', 'PRK', 'MNG', 'PAK'];
/** Island states drawn from Natural Earth's finest layer, so the small ones show. */
const PACIFIC = ['FJI', 'PNG', 'SLB', 'VUT', 'NCL', 'WSM', 'TON', 'KIR', 'TUV', 'NRU', 'MHL', 'FSM', 'PLW', 'PYF', 'COK', 'NIU', 'WLF', 'PCN', 'ASM', 'GUM', 'MNP', 'UMI', 'NFK', 'TKL'];

/** @param {any} geometry @returns {number[][][]} */
function ringsOf(geometry) {
	if (geometry.type === 'Polygon') return geometry.coordinates;
	if (geometry.type === 'MultiPolygon') return geometry.coordinates.flat();
	if (geometry.type === 'LineString') return [geometry.coordinates];
	if (geometry.type === 'MultiLineString') return geometry.coordinates;
	return [];
}

/**
 * @param {number[][][]} rings
 * @param {number} grid twentieths of a degree per step
 * @param {boolean} closed
 * @param {number} [minArea] smallest ring kept, in grid cells; finer for islands
 */
function pack(rings, grid, closed = true, minArea) {
	const out = [];
	for (const ring of rings) {
		const flat = [];
		let px = NaN;
		let py = NaN;
		let area = 0;
		for (const [lon, lat] of ring) {
			const x = Math.round((lon * 20) / grid) * grid;
			const y = Math.round((lat * 20) / grid) * grid;
			if (x === px && y === py) continue;
			if (flat.length) area += px * y - x * py;
			flat.push(x, y);
			px = x;
			py = y;
		}
		if (closed && (flat.length < (minArea ? 6 : 8) || Math.abs(area) / 2 < (minArea ?? 2) * grid * grid)) continue;
		if (!closed && flat.length < 4) continue;
		const delta = flat.slice(0, 2);
		for (let i = 2; i < flat.length; i++) delta.push(flat[i] - flat[i - 2]);
		out.push(delta);
	}
	return out;
}

const countries = await naturalEarth('ne_50m_admin_0_countries');
/** @type {Record<string, number[][]>} */
const outCountries = {};
for (const f of countries) {
	const iso = f.properties.ADM0_A3;
	if (PACIFIC.includes(iso)) continue;
	outCountries[iso] = [...(outCountries[iso] ?? []), ...pack(ringsOf(f.geometry), 2)];
}
// The Pacific's island states, from the finest layer and on a finer grid, so atolls survive.
const fine = await naturalEarth('ne_10m_admin_0_countries');
for (const f of fine) {
	const iso = f.properties.ADM0_A3;
	if (!PACIFIC.includes(iso)) continue;
	outCountries[iso] = [...(outCountries[iso] ?? []), ...pack(ringsOf(f.geometry), 1, true, 0.25)];
}

const admin = await naturalEarth('ne_10m_admin_1_states_provinces');
const units = [];
for (const f of admin) {
	const iso = f.properties.adm0_a3;
	if (!CARVED.includes(iso)) continue;
	const rings = pack(ringsOf(f.geometry), 1);
	if (rings.length) units.push({ iso, name: f.properties.name, rings });
}

const lakes = await naturalEarth('ne_50m_lakes');
const rivers = await naturalEarth('ne_50m_rivers_lake_centerlines');

const result = {
	countries: outCountries,
	units,
	lakes: lakes.flatMap((f) => pack(ringsOf(f.geometry), 1)),
	rivers: rivers.flatMap((f) => pack(ringsOf(f.geometry), 1, false))
};
writeFileSync(OUT, JSON.stringify(result));
console.log(
	`${Object.keys(outCountries).length} countries, ${units.length} provinces,`,
	`${Math.round(JSON.stringify(result).length / 1024)} KB`
);
