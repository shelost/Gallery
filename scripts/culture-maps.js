/**
 * Bakes the world map for "Whoever Writes the Heroes" (`src/posts/cultural-capture.md`).
 *
 *   node scripts/culture-maps.js
 *
 * Writes `src/lib/culture/world.json`: Natural Earth's countries (public domain), projected with
 * Equal Earth and merged into the seven regions of the essay's reach table, as one SVG path per
 * region, plus the projected home and routes of every wave in SPREAD. The small per-wave maps and
 * the larger spread map both draw from it.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { geoEqualEarth, geoPath } from 'd3-geo';
import { naturalEarth } from './natural-earth.js';
import { SPREAD } from '../src/lib/culture/waves.js';

const OUT = fileURLToPath(new URL('../src/lib/culture/world.json', import.meta.url));
const WIDTH = 960;

/** Natural Earth subregion to the essay's regions. Oceania and Central Asia stay unshaded. */
const BY_SUBREGION = {
	'Northern America': 'west',
	'Western Europe': 'west',
	'Northern Europe': 'west',
	'Southern Europe': 'west',
	'Eastern Europe': 'west',
	'South America': 'latam',
	'Central America': 'latam',
	Caribbean: 'latam',
	'Western Asia': 'mena',
	'Northern Africa': 'mena',
	'Eastern Africa': 'africa',
	'Middle Africa': 'africa',
	'Southern Africa': 'africa',
	'Western Africa': 'africa',
	'Southern Asia': 'south',
	'South-Eastern Asia': 'sea',
	'Eastern Asia': 'east'
};

/** Exceptions to the subregion: Iran belongs with the Middle East. */
const BY_COUNTRY = { IRN: 'mena' };

const features = (await naturalEarth('ne_110m_admin_0_countries')).filter(
	(/** @type {any} */ f) => f.properties.CONTINENT !== 'Antarctica'
);
const all = { type: 'FeatureCollection', features };

/** The inhabited band the essay covers: the Americas to Japan, the Arctic coast to the Cape. */
const WINDOW = { type: 'Polygon', coordinates: [[[-118, -38], [-118, 66], [152, 66], [152, -38], [-118, -38]]] };
const frame = { type: 'MultiPoint', coordinates: WINDOW.coordinates[0].flatMap(([lon, lat], i, ring) => {
	const [lon2, lat2] = ring[(i + 1) % ring.length];
	return Array.from({ length: 24 }, (_, k) => [lon + ((lon2 - lon) * k) / 24, lat + ((lat2 - lat) * k) / 24]);
}) };
const projection = geoEqualEarth().fitWidth(WIDTH, /** @type {any} */ (frame));
const [[, top], [, bottom]] = geoPath(projection).bounds(/** @type {any} */ (frame));
const [tx, ty] = projection.translate();
projection.translate([tx, ty - top]);
const height = Math.ceil(bottom - top);
projection.clipExtent([[-4, -4], [WIDTH + 4, height + 4]]);
const path = geoPath(projection).digits(1);

/** @type {Record<string, string>} */
const regions = {};
let rest = '';
for (const f of features) {
	const id =
		BY_COUNTRY[/** @type {keyof typeof BY_COUNTRY} */ (f.properties.ADM0_A3)] ??
		BY_SUBREGION[/** @type {keyof typeof BY_SUBREGION} */ (f.properties.SUBREGION)];
	const d = path(f) ?? '';
	if (id) regions[id] = (regions[id] ?? '') + d;
	else rest += d;
}

/** @param {[number, number]} at @returns {[number, number]} */
const xy = (at) => {
	const p = /** @type {[number, number]} */ (projection(at));
	return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
};

const spread = Object.fromEntries(
	Object.entries(SPREAD).map(([id, s]) => [
		id,
		{ home: xy(s.home.at), routes: s.routes.map((r) => ({ from: xy(r.from.at), to: xy(r.to.at) })) }
	])
);

writeFileSync(OUT, JSON.stringify({ width: WIDTH, height, regions, rest, spread }));
console.log(`world.json: ${WIDTH}×${height}, ${Object.keys(regions).length} regions`);
