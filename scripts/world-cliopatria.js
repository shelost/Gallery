/**
 * Bakes the /world timeline from Cliopatria, the Seshat Global History Databank's map of every
 * polity from 3400 BC to 2024 (CC BY 4.0, https://github.com/Seshat-Global-History-Databank/cliopatria).
 *
 *   node scripts/world-cliopatria.js
 *
 * Downloads the release zip into node_modules/.cache/cliopatria the first time, then writes
 * static/blog/world/: an index of every row (name, first and last year, which shape it uses) and
 * the shapes in chunks, grouped by the year they first appear, so a page loads only the
 * chunks the year on screen needs.
 *
 * Changes from the source, as CC BY asks us to say: coordinates are rounded to a hundredth of
 * a degree (about a kilometre), points that lie on a straight line between their neighbours
 * are dropped, identical shapes are stored once, and RELATION rows (alliances) are left out.
 * Each ring is [lon, lat, dlon, dlat, ...] in hundredths of a degree.
 *
 * Also writes static/blog/world/land.json from Natural Earth's 10m layers (public domain): the
 * coastlines, lakes, and rivers drawn under every year.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { naturalEarth } from './natural-earth.js';

const ZIP = 'https://github.com/Seshat-Global-History-Databank/cliopatria/raw/main/cliopatria.geojson.zip';
const CACHE = new URL('../node_modules/.cache/cliopatria/', import.meta.url);
const OUT = new URL('../static/blog/world/', import.meta.url);
/** Roughly this many characters of shapes per chunk. */
const CHUNK = 1_600_000;

if (!existsSync(new URL('cliopatria.geojson', CACHE))) {
	mkdirSync(CACHE, { recursive: true });
	const zip = new URL('cliopatria.geojson.zip', CACHE).pathname;
	console.log('Downloading Cliopatria…');
	execFileSync('curl', ['-sL', '-o', zip, ZIP]);
	execFileSync('unzip', ['-o', '-q', zip, '-d', CACHE.pathname]);
}

const source = JSON.parse(readFileSync(new URL('cliopatria.geojson', CACHE), 'utf8'));

/** @param {number[][]} ring */
function packRing(ring) {
	/** @type {[number, number][]} */
	const pts = [];
	for (const [lon, lat] of ring) {
		const x = Math.round(lon * 100);
		const y = Math.round(lat * 100);
		const last = pts.at(-1);
		if (last && last[0] === x && last[1] === y) continue;
		pts.push([x, y]);
	}
	if (pts.length > 1 && pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1]) pts.pop();
	// Drop points exactly on the line between their neighbours: the raster's long straight edges.
	/** @type {[number, number][]} */
	const kept = [];
	for (let i = 0; i < pts.length; i++) {
		const a = kept.at(-1) ?? pts.at(-1);
		const b = pts[i];
		const c = pts[(i + 1) % pts.length];
		if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) === 0 && pts.length > 3) continue;
		kept.push(b);
	}
	if (kept.length < 3) return null;
	const flat = [kept[0][0], kept[0][1]];
	for (let i = 1; i < kept.length; i++) flat.push(kept[i][0] - kept[i - 1][0], kept[i][1] - kept[i - 1][1]);
	return flat;
}

/** @param {any} geometry */
function packGeometry(geometry) {
	if (!geometry) return null;
	const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : [];
	const out = [];
	for (const polygon of polygons) {
		const rings = polygon.map(packRing);
		if (!rings[0]) continue;
		out.push(rings.filter(Boolean));
	}
	return out.length ? out : null;
}

/** @type {Map<string, { id: number, text: string, from: number }>} */
const shapes = new Map();
const rows = [];
for (const feature of source.features) {
	const p = feature.properties;
	if (p.Type !== 'POLITY') continue;
	const packed = packGeometry(feature.geometry);
	if (!packed) continue;
	const text = JSON.stringify(packed);
	const key = createHash('sha1').update(text).digest('hex');
	let shape = shapes.get(key);
	if (!shape) {
		shape = { id: shapes.size, text, from: p.FromYear };
		shapes.set(key, shape);
	}
	shape.from = Math.min(shape.from, p.FromYear);
	rows.push({ name: p.Name, from: p.FromYear, to: p.ToYear, shape: shape.id, area: Math.round(p.Area), wiki: p.Wikipedia || '', of: p.MemberOf || '' });
}

// Chunk the shapes in order of the year they first appear.
const ordered = [...shapes.values()].sort((a, b) => a.from - b.from || a.id - b.id);
/** @type {number[]} chunk of each shape id */
const chunkOf = [];
/** @type {{ ids: number[], texts: string[], size: number }[]} */
const chunks = [];
for (const shape of ordered) {
	let chunk = chunks.at(-1);
	if (!chunk || chunk.size > CHUNK) {
		chunk = { ids: [], texts: [], size: 0 };
		chunks.push(chunk);
	}
	chunkOf[shape.id] = chunks.length - 1;
	chunk.ids.push(shape.id);
	chunk.texts.push(shape.text);
	chunk.size += shape.text.length;
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(new URL('chunks/', OUT), { recursive: true });
let total = 0;
chunks.forEach((chunk, i) => {
	const body = `{"ids":${JSON.stringify(chunk.ids)},"shapes":[${chunk.texts.join(',')}]}`;
	total += body.length;
	writeFileSync(new URL(`chunks/${i}.json`, OUT), body);
});

// Names are repeated across rows, so the index keeps a list of them and points into it.
const names = [...new Set(rows.map((r) => r.name))];
const wikis = [...new Set(rows.map((r) => r.wiki))];
const nameIndex = new Map(names.map((n, i) => [n, i]));
const wikiIndex = new Map(wikis.map((n, i) => [n, i]));
const index = {
	source: 'Cliopatria, Seshat Global History Databank, CC BY 4.0',
	range: [Math.min(...rows.map((r) => r.from)), Math.max(...rows.map((r) => r.to))],
	names,
	wikis,
	// [name, from, to, shape, chunk, area, wiki, memberOf name or -1]
	rows: rows
		.sort((a, b) => b.area - a.area)
		.map((r) => [nameIndex.get(r.name), r.from, r.to, r.shape, chunkOf[r.shape], r.area, wikiIndex.get(r.wiki), r.of ? (nameIndex.get(r.of) ?? -1) : -1])
};
const indexText = JSON.stringify(index);
writeFileSync(new URL('index.json', OUT), indexText);
console.log(`${rows.length} rows, ${shapes.size} shapes, ${chunks.length} chunks, ${(total / 1e6).toFixed(1)} MB of shapes, index ${(indexText.length / 1e6).toFixed(2)} MB`);

// The ground under every year: Natural Earth at its finest scale.
/** @param {number[][]} line */
function packLine(line) {
	/** @type {number[]} */
	const flat = [];
	let px = NaN;
	let py = NaN;
	for (const [lon, lat] of line) {
		const x = Math.round(lon * 100);
		const y = Math.round(lat * 100);
		if (x === px && y === py) continue;
		if (Number.isNaN(px)) flat.push(x, y);
		else flat.push(x - px, y - py);
		px = x;
		py = y;
	}
	return flat.length >= 4 ? flat : null;
}
/** @param {any[]} features */
const polygonsOf = (features) =>
	features
		.flatMap((f) => (f.geometry?.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry?.type === 'MultiPolygon' ? f.geometry.coordinates : []))
		.map((polygon) => polygon.map(packRing).filter(Boolean))
		.filter((polygon) => polygon.length);
const [coarse, land, lakes, rivers] = await Promise.all([
	naturalEarth('ne_50m_land'),
	naturalEarth('ne_10m_land'),
	naturalEarth('ne_10m_lakes'),
	naturalEarth('ne_10m_rivers_lake_centerlines')
]);
const ground = {
	coarse: polygonsOf(coarse),
	land: polygonsOf(land),
	lakes: polygonsOf(lakes.filter((f) => (f.properties.scalerank ?? 0) <= 6)),
	rivers: rivers
		.filter((f) => (f.properties.scalerank ?? 0) <= 6)
		.flatMap((f) => (f.geometry?.type === 'LineString' ? [f.geometry.coordinates] : f.geometry?.coordinates ?? []))
		.map(packLine)
		.filter(Boolean)
};
const groundText = JSON.stringify(ground);
writeFileSync(new URL('land.json', OUT), groundText);
console.log(`land ${(groundText.length / 1e6).toFixed(1)} MB`);
