/**
 * Prepares the elevation the Kaliphate essay's ground is built from. Step one of two:
 *
 *   node scripts/caliphate-ground.js [plate ...]
 *   /Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/blender/caliphate.py -- [plate ...]
 *
 * For every plate in `src/lib/caliphate/plates.js` this writes, into
 * `node_modules/.cache/caliphate/`, an equirect grid at the plate's own pixels per degree,
 * row 0 at the north:
 *
 * - `<name>.dem`: Int16 metres, negative at sea, from the AWS Terrain Tiles (Terrarium
 *   encoding: SRTM and GMTED on land, ETOPO1 and GEBCO at sea; public, no key). Each cell
 *   is the mean of four samples.
 * - `<name>.mask`: Uint8 land cover, 255 on land, antialiased along the coast, rasterized
 *   from the same Natural Earth polygons the page paints (`earth.json`, `land.json`), so the
 *   coast of the mesh is the coast of the map.
 *
 * and `plates.json`, the list Blender reads.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { PLATES, SHORE, plateSize } from '../src/lib/caliphate/plates.js';

const SOURCE = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium';
const TILES = fileURLToPath(new URL('../node_modules/.cache/terrarium/', import.meta.url));
const OUT = fileURLToPath(new URL('../node_modules/.cache/caliphate/', import.meta.url));
const TILE = 256;

const read = (/** @type {string} */ file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
/** @type {number[][][][]} */
const earth = read('../src/lib/caliphate/earth.json').polygons;
/** @type {Record<string, number[][][]>} */
const countries = read('../src/lib/caliphate/land.json').modern;

/** The coarsest zoom whose tiles are about as fine as the plate, at the equator. */
const zoomFor = (/** @type {number} */ res) => Math.max(3, Math.ceil(Math.log2((360 * res * 0.9) / TILE)));

/** @type {Map<string, Int16Array | null>} */
const tiles = new Map();

/**
 * One tile as metres. The set has holes at sea: tiles that are flat zero where the ocean is
 * kilometres deep. A flat zero tile is refilled from its parent, one zoom up.
 * @param {number} z @param {number} x @param {number} y
 * @returns {Promise<Int16Array>}
 */
async function decodeTile(z, x, y) {
	const key = `${z}/${x}/${y}`;
	const file = join(TILES, `${z}-${x}-${y}.png`);
	if (!existsSync(file)) {
		for (let attempt = 0; ; attempt++) {
			const response = await fetch(`${SOURCE}/${key}.png`).catch(() => null);
			if (response?.ok) {
				writeFileSync(file, Buffer.from(await response.arrayBuffer()));
				break;
			}
			if (attempt > 5) throw new Error(`${key}: ${response?.status ?? 'no response'}`);
			await new Promise((done) => setTimeout(done, 800 * (attempt + 1)));
		}
	}
	const { data } = await sharp(readFileSync(file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
	const metres = new Int16Array(TILE * TILE);
	let flat = true;
	for (let i = 0; i < metres.length; i++) {
		const value = data[i * 3] * 256 + data[i * 3 + 1] + data[i * 3 + 2] / 256 - 32768;
		metres[i] = Math.max(-11000, Math.min(9000, Math.round(value)));
		if (metres[i] > 1 || metres[i] < -1) flat = false;
	}
	if (!flat || z <= 3) return metres;
	const parent = await decodeTile(z - 1, x >> 1, y >> 1);
	const ox = (x & 1) * (TILE / 2);
	const oy = (y & 1) * (TILE / 2);
	for (let row = 0; row < TILE; row++) {
		for (let col = 0; col < TILE; col++) {
			metres[row * TILE + col] = parent[(oy + (row >> 1)) * TILE + ox + (col >> 1)];
		}
	}
	holes++;
	return metres;
}

let holes = 0;

/** @param {number} z @param {number} x @param {number} y */
async function fetchTile(z, x, y) {
	tiles.set(`${z}/${x}/${y}`, await decodeTile(z, x, y));
}

/** Global Web Mercator pixel coordinates at zoom z. */
function pixel(lon, lat, z) {
	const scale = TILE * 2 ** z;
	const phi = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
	return [((lon + 180) / 360) * scale, ((1 - Math.log(Math.tan(phi) + 1 / Math.cos(phi)) / Math.PI) / 2) * scale];
}

/** @param {import('../src/lib/caliphate/plates.js').Plate} plate @param {number} z */
async function prefetch(plate, z) {
	const n = 2 ** z;
	const [x0, y0] = pixel(plate.lon0, plate.lat1, z);
	const [x1, y1] = pixel(plate.lon1, plate.lat0, z);
	const keys = [];
	for (let ty = Math.max(0, Math.floor(y0 / TILE) - 1); ty <= Math.min(n - 1, Math.floor(y1 / TILE) + 1); ty++) {
		for (let tx = Math.floor(x0 / TILE) - 1; tx <= Math.floor(x1 / TILE) + 1; tx++) {
			keys.push([((tx % n) + n) % n, ty]);
		}
	}
	for (let i = 0; i < keys.length; i += 16) {
		await Promise.all(keys.slice(i, i + 16).map(([tx, ty]) => fetchTile(z, tx, ty)));
	}
	return keys.length;
}

/** One tile pixel, clamped at the poles and wrapped at the dateline. */
function texel(z, px, py) {
	const n = 2 ** z;
	const size = n * TILE;
	const y = Math.max(0, Math.min(size - 1, py));
	const x = ((px % size) + size) % size;
	const tile = tiles.get(`${z}/${Math.floor(x / TILE)}/${Math.floor(y / TILE)}`);
	return tile ? tile[(y % TILE) * TILE + (x % TILE)] : 0;
}

/** Bilinear elevation at a mercator pixel position. */
function elevation(z, px, py) {
	const x = px - 0.5;
	const y = py - 0.5;
	const i = Math.floor(x);
	const j = Math.floor(y);
	const fx = x - i;
	const fy = y - j;
	return (
		(texel(z, i, j) * (1 - fx) + texel(z, i + 1, j) * fx) * (1 - fy) +
		(texel(z, i, j + 1) * (1 - fx) + texel(z, i + 1, j + 1) * fx) * fy
	);
}

/**
 * The painted land inside a plate, as an SVG the size of its grid.
 * @param {import('../src/lib/caliphate/plates.js').Plate} plate
 */
function landSvg(plate, w, h) {
	const paths = [];
	const trace = (/** @type {number[][]} */ ring) => {
		let d = '';
		for (let i = 0; i < ring.length; i++) {
			const x = ((ring[i][0] - plate.lon0) * plate.res).toFixed(1);
			const y = ((plate.lat1 - ring[i][1]) * plate.res).toFixed(1);
			d += `${i ? 'L' : 'M'}${x} ${y}`;
		}
		return `${d}Z`;
	};
	const near = (/** @type {number[][]} */ ring) => {
		let west = Infinity;
		let east = -Infinity;
		let south = Infinity;
		let north = -Infinity;
		for (const [lon, lat] of ring) {
			if (lon < west) west = lon;
			if (lon > east) east = lon;
			if (lat < south) south = lat;
			if (lat > north) north = lat;
		}
		return east >= plate.lon0 && west <= plate.lon1 && north >= plate.lat0 && south <= plate.lat1;
	};
	for (const polygon of earth) {
		if (near(polygon[0])) paths.push(`<path fill-rule="evenodd" d="${polygon.map(trace).join('')}"/>`);
	}
	for (const rings of Object.values(countries)) {
		for (const ring of rings) if (near(ring)) paths.push(`<path d="${trace(ring)}"/>`);
	}
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#000"/><g fill="#fff">${paths.join('')}</g></svg>`;
}

mkdirSync(TILES, { recursive: true });
mkdirSync(OUT, { recursive: true });

const wanted = process.argv.slice(2);
const plates = wanted.length ? PLATES.filter((plate) => wanted.includes(plate.name)) : PLATES;

for (const plate of plates) {
	tiles.clear();
	holes = 0;
	const z = zoomFor(plate.res);
	const count = await prefetch(plate, z);
	const { w, h } = plateSize(plate);
	const dem = new Int16Array(w * h);
	let min = Infinity;
	let max = -Infinity;
	for (let row = 0; row < h; row++) {
		for (let col = 0; col < w; col++) {
			let sum = 0;
			for (const dy of [0.25, 0.75]) {
				for (const dx of [0.25, 0.75]) {
					const [px, py] = pixel(plate.lon0 + (col + dx) / plate.res, plate.lat1 - (row + dy) / plate.res, z);
					sum += elevation(z, px, py);
				}
			}
			const metres = Math.round(sum / 4);
			dem[row * w + col] = metres;
			if (metres < min) min = metres;
			if (metres > max) max = metres;
		}
	}
	writeFileSync(join(OUT, `${plate.name}.dem`), Buffer.from(dem.buffer));
	const mask = await sharp(Buffer.from(landSvg(plate, w, h)), { limitInputPixels: false, unlimited: true })
		.resize(w, h, { fit: 'fill' })
		.greyscale()
		.raw()
		.toBuffer();
	if (mask.length !== w * h) throw new Error(`${plate.name}: mask is ${mask.length} bytes, wanted ${w * h}`);
	writeFileSync(join(OUT, `${plate.name}.mask`), mask);
	console.log(`${plate.name}: ${w}×${h} at ${plate.res}/°, zoom ${z}, ${count} tiles (${holes} refilled), ${min}…${max} m`);
}

writeFileSync(
	join(OUT, 'plates.json'),
	JSON.stringify({ shore: SHORE, plates: PLATES.map((plate) => ({ ...plate, ...plateSize(plate) })) }, null, '\t')
);
