/**
 * Bakes the maps for "India and Europe are the same thing" (`src/posts/india-europe.md`).
 *
 *   node scripts/india-europe-maps.js
 *
 * For every window in `src/lib/india-europe/panels.js` it writes
 *   - `static/blog/india-europe/<name>.webp`: shaded relief at twice the panel's pixel size,
 *     from the same AWS Terrain Tiles the Kaliphate maps use (SRTM and GMTED on land, ETOPO1
 *     and GEBCO at sea), on Natural Earth's land, with the sea tinted by depth;
 * and `static/blog/india-europe/<name>.json` with the window's regions as SVG paths in panel
 * pixels: countries, India's and Pakistan's states and provinces, Britain's four nations and
 * Sri Lanka's districts, so the essay can colour them by language.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { naturalEarth } from './natural-earth.js';
import { PANELS, kmPerPx, project, unproject } from '../src/lib/india-europe/panels.js';

const SOURCE = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium';
const CACHE = fileURLToPath(new URL('../node_modules/.cache/terrarium/', import.meta.url));
const OUT = fileURLToPath(new URL('../static/blog/india-europe/', import.meta.url));
const TILE = 256;
const SCALE = 2;

/** Split into first-level regions; everywhere else is one region per country. */
const SPLIT = new Set(['IND', 'PAK', 'LKA', 'GBR', 'RUS', 'CHN']);

/** Russia east of the Urals: the Urals, Siberian and Far Eastern federal districts. */
const ASIAN_RUSSIA = new Set(['Urals', 'Siberian', 'Far Eastern']);

/** China proper, roughly the fifteen provinces of the Ming. */
const CHINA_PROPER = new Set([
	'Beijing', 'Tianjin', 'Hebei', 'Shanxi', 'Shandong', 'Henan', 'Shaanxi', 'Gansu', 'Ningxia',
	'Sichuan', 'Chongqing', 'Hubei', 'Hunan', 'Jiangxi', 'Anhui', 'Jiangsu', 'Shanghai', 'Zhejiang',
	'Fujian', 'Guangdong', 'Guangxi', 'Hainan', 'Yunnan', 'Guizhou', 'Liaoning'
]);

/** Split countries whose inner lines are not drawn: only the colour shows where they divide. */
const QUIET = new Set(['RUS', 'CHN']);

/** Republics of European Russia whose own people are the majority, coloured apart from Russian. */
const REPUBLICS = new Set(['Dagestan', 'Chechnya', 'Ingush', 'Kabardin-Balkar', 'Karachay-Cherkess', 'Kalmyk', 'Tatarstan', 'Chuvash']);

/** Only the maps are rebaked with `--geo`; the relief is kept. `--only=name` bakes one panel's relief. */
const GEO_ONLY = process.argv.includes('--geo');
const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice(7);

const PAPER = [238, 231, 214];
const SHALLOW = [196, 214, 226];
const DEEP = [133, 162, 189];
/** Sun from the north-west, 45° up. */
const LIGHT = [-0.5, 0.5, Math.SQRT1_2];

mkdirSync(CACHE, { recursive: true });
mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- elevation

/** @type {Map<string, Uint8Array | null>} */
const tiles = new Map();

async function fetchTile(z, x, y) {
	const n = 2 ** z;
	if (y < 0 || y >= n) return null;
	x = ((x % n) + n) % n;
	const key = `${z}/${x}/${y}`;
	if (tiles.has(key)) return tiles.get(key);
	const file = join(CACHE, `${z}-${x}-${y}.png`);
	if (!existsSync(file)) {
		for (let attempt = 0; ; attempt++) {
			const response = await fetch(`${SOURCE}/${key}.png`).catch(() => null);
			if (response?.ok) {
				writeFileSync(file, Buffer.from(await response.arrayBuffer()));
				break;
			}
			if (attempt > 4) throw new Error(`${key}: ${response?.status}`);
			await new Promise((done) => setTimeout(done, 800 * (attempt + 1)));
		}
	}
	const { data } = await sharp(readFileSync(file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
	const tile = new Uint8Array(data);
	tiles.set(key, tile);
	return tile;
}

function mercator(lon, lat, z) {
	const scale = TILE * 2 ** z;
	const phi = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
	return [((lon + 180) / 360) * scale, ((1 - Math.log(Math.tan(phi) + 1 / Math.cos(phi)) / Math.PI) / 2) * scale];
}

function raw(z, px, py) {
	const n = 2 ** z;
	const tx = Math.floor(px / TILE);
	const ty = Math.floor(py / TILE);
	const tile = tiles.get(`${z}/${((tx % n) + n) % n}/${ty}`);
	if (!tile) return 0;
	const i = ((Math.floor(py) - ty * TILE) * TILE + (Math.floor(px) - tx * TILE)) * 3;
	return tile[i] * 256 + tile[i + 1] + tile[i + 2] / 256 - 32768;
}

function metres(z, lon, lat) {
	const [px, py] = mercator(lon, lat, z);
	const x = px - 0.5;
	const y = py - 0.5;
	const i = Math.floor(x);
	const j = Math.floor(y);
	const fx = x - i;
	const fy = y - j;
	return (
		(raw(z, i, j) * (1 - fx) + raw(z, i + 1, j) * fx) * (1 - fy) +
		(raw(z, i, j + 1) * (1 - fx) + raw(z, i + 1, j + 1) * fx) * fy
	);
}

/** The tile zoom whose pixels are a little finer than the image's. */
function zoomFor(panel) {
	const km = kmPerPx(panel) / SCALE;
	const metresPerPixelAtZ0 = (40075 * Math.cos((panel.lat * Math.PI) / 180)) / TILE;
	return Math.min(9, Math.max(3, Math.ceil(Math.log2(metresPerPixelAtZ0 / km)) + 1));
}

async function prefetch(panel, z) {
	const W = panel.px[0];
	const H = panel.px[1];
	const keys = new Set();
	for (let y = 0; y <= H; y += 4) {
		for (let x = 0; x <= W; x += 4) {
			const [lon, lat] = unproject(panel, x, y);
			const [px, py] = mercator(lon, lat, z);
			for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) {
				keys.add(`${Math.floor((px + dx) / TILE)},${Math.floor((py + dy) / TILE)}`);
			}
		}
	}
	const list = [...keys].map((k) => k.split(',').map(Number));
	for (let i = 0; i < list.length; i += 12) {
		await Promise.all(list.slice(i, i + 12).map(([tx, ty]) => fetchTile(z, tx, ty)));
	}
	return list.length;
}

// ---------------------------------------------------------------- geometry

/** @param {any} feature @returns {number[][][]} every ring, outer and inner */
function rings(feature) {
	const { type, coordinates } = feature.geometry;
	const polygons = type === 'Polygon' ? [coordinates] : coordinates;
	return polygons.flat();
}

/** Sutherland–Hodgman against the panel with a margin. */
function clip(points, W, H, pad = 20) {
	const edges = [
		(p) => p[0] >= -pad,
		(p) => p[0] <= W + pad,
		(p) => p[1] >= -pad,
		(p) => p[1] <= H + pad
	];
	const cut = [
		(a, b) => at(a, b, (-pad - a[0]) / (b[0] - a[0])),
		(a, b) => at(a, b, (W + pad - a[0]) / (b[0] - a[0])),
		(a, b) => at(a, b, (-pad - a[1]) / (b[1] - a[1])),
		(a, b) => at(a, b, (H + pad - a[1]) / (b[1] - a[1]))
	];
	let out = points;
	for (let e = 0; e < 4; e++) {
		const input = out;
		out = [];
		for (let i = 0; i < input.length; i++) {
			const a = input[(i + input.length - 1) % input.length];
			const b = input[i];
			const ina = edges[e](a);
			const inb = edges[e](b);
			if (inb) {
				if (!ina) out.push(cut[e](a, b));
				out.push(b);
			} else if (ina) out.push(cut[e](a, b));
		}
		if (!out.length) return out;
	}
	return out;
}

const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Projects, clips and thins every ring into one SVG path, or null if none is on the panel. */
function pathOf(panel, feature, step) {
	const parts = [];
	for (const ring of rings(feature)) {
		// Skip rings on the far side of the globe from the window before projecting them.
		const projected = ring.map(([lon, lat]) => project(panel, lon, lat));
		const clipped = clip(projected, panel.px[0], panel.px[1]);
		if (clipped.length < 3) continue;
		const kept = [];
		for (const p of clipped) {
			const last = kept[kept.length - 1];
			if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < step) continue;
			kept.push(p);
		}
		if (kept.length < 3) continue;
		let area = 0;
		for (let i = 0; i < kept.length; i++) {
			const a = kept[i];
			const b = kept[(i + 1) % kept.length];
			area += a[0] * b[1] - b[0] * a[1];
		}
		if (Math.abs(area) / 2 < step * step) continue;
		parts.push('M' + kept.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z');
	}
	return parts.length ? parts.join('') : null;
}

/** Rough great-circle test: is any vertex of the feature within ~100° of the window's centre? */
function near(panel, feature) {
	const c = Math.cos;
	const s = Math.sin;
	const p0 = (panel.lat * Math.PI) / 180;
	const l0 = (panel.lon * Math.PI) / 180;
	for (const ring of rings(feature)) {
		for (let i = 0; i < ring.length; i += 5) {
			const p = (ring[i][1] * Math.PI) / 180;
			const l = (ring[i][0] * Math.PI) / 180;
			if (s(p0) * s(p) + c(p0) * c(p) * c(l - l0) > -0.15) return true;
		}
	}
	return false;
}

// ---------------------------------------------------------------- overlay

const EU = new Set([
	'AUT', 'BEL', 'BGR', 'HRV', 'CYP', 'CZE', 'DNK', 'EST', 'FIN', 'ALD', 'FRA', 'DEU', 'GRC', 'HUN',
	'IRL', 'ITA', 'LVA', 'LTU', 'LUX', 'MLT', 'NLD', 'POL', 'PRT', 'ROU', 'SVK', 'SVN', 'ESP', 'SWE'
]);

/** Europe to the Urals and the Caucasus: every country wholly in it, and Russia's European part. */
const EUROPE = new Set([
	...EU, 'GBR', 'IMN', 'JEY', 'GGY', 'NOR', 'ISL', 'FRO', 'CHE', 'LIE', 'AND', 'MCO', 'SMR', 'VAT',
	'ALB', 'KOS', 'MKD', 'MNE', 'SRB', 'BIH', 'MDA', 'UKR', 'BLR'
]);
EUROPE.delete('CYP');

/** The subcontinent the overlay is measured against. */
const SUBCONTINENT = new Set(['IND', 'PAK', 'BGD', 'NPL', 'BTN', 'LKA']);

const toVec = ([lon, lat]) => {
	const l = (lon * Math.PI) / 180;
	const p = (lat * Math.PI) / 180;
	return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
};
const toLonLat = ([x, y, z]) => [(Math.atan2(y, x) * 180) / Math.PI, (Math.asin(Math.max(-1, Math.min(1, z))) * 180) / Math.PI];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The rotation of the globe that carries point `from` to point `to` (Rodrigues). */
function rotation(from, to) {
	const a = toVec(from);
	const b = toVec(to);
	let k = cross(a, b);
	const sin = Math.hypot(...k);
	const cos = dot(a, b);
	k = k.map((v) => v / (sin || 1));
	return (lonlat) => {
		const v = toVec(lonlat);
		const kv = cross(k, v);
		const kd = dot(k, v);
		return toLonLat(v.map((c, i) => c * cos + kv[i] * sin + k[i] * kd * (1 - cos)));
	};
}

/** Area in km² and the area-weighted centre of a set of features, measured on an equal-area window. */
function measure(features, centre) {
	const panel = { name: 'measure', lon: centre[0], lat: centre[1], km: [20000, 20000], px: [20000, 20000] };
	let area = 0;
	let cx = 0;
	let cy = 0;
	for (const f of features) {
		for (const ring of rings(f)) {
			const pts = ring.map(([lon, lat]) => project(panel, lon, lat));
			let a = 0;
			let x = 0;
			let y = 0;
			for (let i = 0; i < pts.length; i++) {
				const [x1, y1] = pts[i];
				const [x2, y2] = pts[(i + 1) % pts.length];
				const c = x1 * y2 - x2 * y1;
				a += c;
				x += (x1 + x2) * c;
				y += (y1 + y2) * c;
			}
			area += a / 2;
			cx += x / 6;
			cy += y / 6;
		}
	}
	return { km2: Math.abs(area), centre: unproject(panel, cx / area, cy / area) };
}

/** Europe's countries carried across the globe onto the subcontinent's centre, as the essay's overlay. */
function ghosts(panel) {
	const pick = (set) => [
		...countries50.filter((f) => set.has(f.properties.ADM0_A3)),
		...(set === EUROPE ? states.filter((f) => f.properties.adm0_a3 === 'RUS' ? stateId(f) !== 'RUS:Asia' : stateId(f) === 'UKR') : [])
	];
	const sub = [
		...countries50.filter((f) => SUBCONTINENT.has(f.properties.ADM0_A3) && f.properties.ADM0_A3 !== 'IND'),
		...countries10.filter((f) => f.properties.ADM0_A3 === 'IND')
	];
	const target = measure(sub, [79, 22]);
	console.log(`subcontinent: ${Math.round(target.km2 / 1e3)}k km², centre ${target.centre.map((v) => v.toFixed(1))}`);
	const out = {};
	for (const [name, set] of [['eu', EU], ['europe', EUROPE]]) {
		const features = pick(set);
		const m = measure(features, [15, 52]);
		console.log(`${name}: ${Math.round(m.km2 / 1e3)}k km², centre ${m.centre.map((v) => v.toFixed(1))}`);
		// Slide along the parallel, then along the meridian, so north stays up at the centre.
		const [lonA, latA] = m.centre;
		const [lonB, latB] = target.centre;
		const tilt = rotation([lonB, latA], [lonB, latB]);
		const turn = ([lon, lat]) => tilt([lon + lonB - lonA, lat]);
		const moved = features.map((f) => ({
			geometry: {
				type: 'MultiPolygon',
				coordinates: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((poly) =>
					poly.map((ring) => ring.map(turn))
				)
			}
		}));
		out[name] = moved.map((f) => pathOf(panel, f, 0.9)).filter(Boolean).join('');
	}
	const proper = states.filter((f) => stateId(f) === 'CHN:Proper');
	console.log(`china proper: ${Math.round(measure(proper, [110, 30]).km2 / 1e3)}k km²`);
	return out;
}

// ---------------------------------------------------------------- layers

const countries50 = await naturalEarth('ne_50m_admin_0_countries');
const countries10 = await naturalEarth('ne_10m_admin_0_countries');
const states = (await naturalEarth('ne_10m_admin_1_states_provinces')).filter((f) =>
	SPLIT.has(f.properties.adm0_a3)
);
const lakes50 = await naturalEarth('ne_50m_lakes');
const lakes10 = await naturalEarth('ne_10m_lakes');

/** A region's id: ISO code, or ISO and region name for the split countries. */
function stateId(f) {
	const p = f.properties;
	if (p.adm0_a3 === 'GBR') return `GBR:${p.geonunit}`;
	// Natural Earth draws Crimea inside Russia; the essay keeps the internationally recognised border.
	if (p.adm0_a3 === 'RUS' && (p.name === 'Crimea' || p.name === 'Sevastopol')) return 'UKR';
	if (p.adm0_a3 === 'RUS' && REPUBLICS.has(p.name)) return `RUS:${p.name}`;
	if (p.adm0_a3 === 'RUS') return ASIAN_RUSSIA.has(p.region) ? 'RUS:Asia' : 'RUS:Europe';
	if (p.adm0_a3 === 'CHN') return CHINA_PROPER.has(p.name) ? 'CHN:Proper' : 'CHN:Outer';
	return `${p.adm0_a3}:${p.name}`;
}

const geo = {};

for (const panel of Object.values(PANELS)) {
	const fine = kmPerPx(panel) < 3;
	const countries = (fine ? countries10 : countries50).filter((f) => near(panel, f));
	const lakes = (fine ? lakes10 : lakes50).filter((f) => near(panel, f) && (f.properties.scalerank ?? 0) <= (fine ? 6 : 4));
	const step = 0.9;

	/** @type {Record<string, string>} */
	const regions = {};
	const borders = [];
	for (const f of countries) {
		const iso = f.properties.ADM0_A3;
		const d = pathOf(panel, f, step);
		if (!d) continue;
		borders.push(d);
		if (!SPLIT.has(iso)) regions[iso] = (regions[iso] ?? '') + d;
	}
	const inner = [];
	for (const f of states) {
		if (!near(panel, f)) continue;
		const d = pathOf(panel, f, step);
		if (!d) continue;
		const id = stateId(f);
		regions[id] = (regions[id] ?? '') + d;
		if (!QUIET.has(f.properties.adm0_a3) || id === 'UKR') inner.push(d);
	}
	const water = lakes.map((f) => pathOf(panel, f, step)).filter(Boolean);
	geo[panel.name] = {
		w: panel.px[0],
		h: panel.px[1],
		km: kmPerPx(panel),
		regions,
		borders: borders.join(''),
		inner: inner.join(''),
		lakes: water.join('')
	};
	if (panel.name === 'india') geo.india.ghosts = ghosts(panel);
	if (GEO_ONLY || (ONLY && panel.name !== ONLY)) {
		console.log(`${panel.name}: ${Object.keys(regions).length} regions`);
		continue;
	}

	// ---- relief
	const W = panel.px[0] * SCALE;
	const H = panel.px[1] * SCALE;
	const z = zoomFor(panel);
	const count = await prefetch(panel, z);

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${panel.px[0]} ${panel.px[1]}"><path fill="#fff" fill-rule="evenodd" d="${borders.join('')}"/><path fill="#000" d="${water.join('')}"/></svg>`;
	const mask = await sharp(Buffer.from(svg)).greyscale().raw().toBuffer();

	const ground = new Float32Array(W * H);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const [lon, lat] = unproject(panel, (x + 0.5) / SCALE, (y + 0.5) / SCALE);
			ground[y * W + x] = metres(z, lon, lat);
		}
	}

	const cell = (kmPerPx(panel) / SCALE) * 1000;
	const exaggerate = Math.min(14, Math.max(2.2, cell / 450));
	const height = (x, y) => Math.max(0, ground[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))]);
	const pixels = Buffer.alloc(W * H * 3);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const i = y * W + x;
			const o = i * 3;
			const land = mask[i] / 255;
			const depth = Math.min(0, ground[i]);
			const sea = mix(SHALLOW, DEEP, Math.min(1, Math.sqrt(-depth / 5000)));
			const gx = ((height(x + 1, y) - height(x - 1, y)) / (2 * cell)) * exaggerate;
			const gy = ((height(x, y - 1) - height(x, y + 1)) / (2 * cell)) * exaggerate;
			const len = Math.hypot(gx, gy, 1);
			const lit = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / len;
			const shade = Math.max(0.5, Math.min(1.12, 1 + (lit - LIGHT[2]) * 1.15));
			const lift = Math.min(1, height(x, y) / 5000);
			const paper = [PAPER[0] - lift * 22, PAPER[1] - lift * 26, PAPER[2] - lift * 30];
			for (let c = 0; c < 3; c++) {
				const ink = Math.min(255, paper[c] * shade);
				pixels[o + c] = Math.round(ink * land + sea[c] * (1 - land));
			}
		}
	}
	await sharp(pixels, { raw: { width: W, height: H, channels: 3 } })
		.webp({ quality: 80 })
		.toFile(join(OUT, `${panel.name}.webp`));
	console.log(`${panel.name}: ${W}×${H}, zoom ${z}, ${count} tiles, ${Object.keys(regions).length} regions`);
}

for (const [name, layers] of Object.entries(geo)) writeFileSync(join(OUT, `${name}.json`), JSON.stringify(layers));

function mix(a, b, t) {
	return a.map((v, i) => v + (b[i] - v) * t);
}
