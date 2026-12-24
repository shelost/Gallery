/**
 * Bakes the maps for "The End of Russia" (`src/posts/end-of-russia.md`).
 *
 *   node scripts/russia-maps.js
 *
 * Writes `src/lib/russia/maps.json`: Natural Earth 1:50m countries and Russia's regions (public
 * domain), projected with an equal-area conic centred on Russia. Crimea and Sevastopol are taken
 * out of Russia and drawn as occupied Ukraine; Natural Earth's default view puts them in Russia.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { geoArea, geoConicEqualArea, geoPath } from 'd3-geo';
import { naturalEarth, thin } from './natural-earth.js';

const OUT = fileURLToPath(new URL('../src/lib/russia/maps.json', import.meta.url));
const WIDTH = 960;
const HEIGHT = 600;

const USSR = ['RUS', 'UKR', 'BLR', 'MDA', 'LTU', 'LVA', 'EST', 'GEO', 'ARM', 'AZE', 'KAZ', 'UZB', 'TKM', 'KGZ', 'TJK'];
const EMPIRE = [...USSR, 'FIN'];
const OCCUPIED = new Set(['Crimea', 'Sevastopol']);
/** Natural Earth's grouping of Russia's regions, folded into the three parts the essay talks about. */
const PART = { Central: 'west', Northwestern: 'west', Volga: 'west', Urals: 'urals', Siberian: 'east', 'Far Eastern': 'east' };

const STEP = 0.3; // degrees between kept vertices; plenty at this size

/** A feature with its rings thinned and its slivers dropped. @param {any} f */
function simplify(f) {
	const { type, coordinates } = f.geometry;
	const polygons = (type === 'Polygon' ? [coordinates] : coordinates)
		.map((/** @type {number[][][]} */ poly) =>
			poly
				.map((ring) => thin(ring, STEP))
				.filter((ring) => ring.length > 4) // thinned specks of islands turn inside out
				.map((ring) => [...ring, ring[0]])
		)
		.filter((/** @type {number[][][]} */ poly) => poly.length)
		// d3 winds the other way from GeoJSON: a polygon bigger than half the globe is inside out.
		.map((/** @type {number[][][]} */ poly) =>
			geoArea({ type: 'Polygon', coordinates: poly }) > 2 * Math.PI ? poly.map((ring) => [...ring].reverse()) : poly
		)
		.filter((/** @type {number[][][]} */ poly) => geoArea({ type: 'Polygon', coordinates: poly }) < 2 * Math.PI);
	return { ...f, geometry: { type: 'MultiPolygon', coordinates: polygons } };
}

/** Countries that can show in the frame: anything touching the box from Europe to the Pacific. @param {any} f */
const near = (f) => {
	const [w, s, e, n] = f.bbox ?? [-180, -90, 180, 90];
	return n > 30 && (e > 10 || w < -160) && s < 82;
};

const countries = (await naturalEarth('ne_50m_admin_0_countries')).filter(near).map(simplify);
const regions = (await naturalEarth('ne_50m_admin_1_states_provinces')).filter((f) => f.properties.adm0_a3 === 'RUS').map(simplify);

const projection = geoConicEqualArea().rotate([-100, 0]).parallels([50, 70]);
const frame = { type: 'MultiPoint', coordinates: [[28, 41], [180, 64], [100, 80], [60, 40], [125, 31], [142, 33], [30, 70], [-172, 66]] };
projection.fitExtent([[12, 12], [WIDTH - 12, HEIGHT - 12]], frame);
const path = geoPath(projection);
const round = (/** @type {string|null} */ d) => (d ?? '').replace(/(\d+)\.\d+/g, '$1');

const a3 = (/** @type {any} */ f) => f.properties.ADM0_A3;
const merge = (/** @type {any[]} */ features) => round(path({ type: 'FeatureCollection', features }));

const russia = regions.filter((f) => !OCCUPIED.has(f.properties.name));
const crimea = regions.filter((f) => OCCUPIED.has(f.properties.name));
const parts = Object.fromEntries(
	['west', 'urals', 'east'].map((p) => [p, merge(russia.filter((f) => PART[f.properties.region] === p))])
);
const missing = russia.filter((f) => !PART[f.properties.region]).map((f) => f.properties.name);
if (missing.length) throw new Error(`No part for ${missing.join(', ')}`);

const others = countries.filter((f) => a3(f) !== 'RUS');
const out = {
	width: WIDTH,
	height: HEIGHT,
	world: merge(others),
	russia: parts,
	crimea: merge(crimea),
	ukraine: merge(countries.filter((f) => a3(f) === 'UKR')),
	ussr: merge(others.filter((f) => USSR.includes(a3(f)))),
	empire: merge(others.filter((f) => EMPIRE.includes(a3(f)))),
	east: {
		china: merge(countries.filter((f) => a3(f) === 'CHN')),
		korea: merge(countries.filter((f) => ['KOR', 'PRK'].includes(a3(f)))),
		japan: merge(countries.filter((f) => a3(f) === 'JPN'))
	},
	points: {
		moscow: projection([37.6, 55.75]).map(Math.round),
		urals: [[59, 69], [60, 65], [59.5, 60], [59, 56], [58.5, 52]].map((p) => projection(p).map(Math.round)),
		siberia: projection([105, 62]).map(Math.round),
		china: projection([114, 40]).map(Math.round),
		korea: projection([127.8, 36.5]).map(Math.round),
		japan: projection([138.5, 36.5]).map(Math.round),
		vladivostok: projection([131.9, 43.1]).map(Math.round),
		harbin: projection([126.6, 45.8]).map(Math.round),
		irkutsk: projection([104.3, 52.3]).map(Math.round),
		yakutsk: projection([129.7, 62]).map(Math.round)
	}
};
writeFileSync(OUT, JSON.stringify(out));
console.log('wrote', OUT, Math.round(JSON.stringify(out).length / 1024), 'KB');
