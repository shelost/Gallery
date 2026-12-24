// Builds static/blog/timeline/power.json: population and economy inside each of the globe's
// polities, year by year, so the timeline can size bars by their share of the world.
//
// Population: HYDE 3.x. Country totals by year (Our World in Data's "population" series,
// HYDE before 1950), spread over each country's land by the 1850 HYDE grid (ISIMIP3a,
// 30 arc-minutes); from 1850 on, the ISIMIP3a grid itself, by decade.
// Economy: population × Maddison Project GDP per person (2011 international $), per modern
// country, interpolated; where a country has no estimate, the median of the countries that
// do in that benchmark year.
import fs from 'node:fs';
import path from 'node:path';
import h5wasm from 'h5wasm/node';

// Usage: node scripts/timeline-power.mjs <folder with the raw downloads>
// Needs h5wasm (npm i --no-save h5wasm) and, in that folder: population.csv and gdppc.csv from
// Our World in Data, the two ISIMIP3a 30-arc-minute histsoc population files, and Natural
// Earth's ne_50m_admin_0_countries.geojson.
const RAW = path.resolve(process.argv[2]);
const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WORLD = path.join(REPO, 'static/blog/world');
const OUT = path.join(REPO, 'static/blog/timeline/power.json');

const { GROUPS, RANGE } = await import(path.join(REPO, 'src/lib/timeline/data.js'));

// ── Grid ────────────────────────────────────────────────────────────────────────────────
await h5wasm.ready;
const NX = 720;
const NY = 360;
const grids = []; // [{ year, pop: Float32Array }]
for (const [file, first] of [
	['population_histsoc_30arcmin_annual_1850_1900.nc', 1850],
	['population_histsoc_30arcmin_annual_1901_2021.nc', 1901]
]) {
	const f = new h5wasm.File(path.join(RAW, file), 'r');
	const lat = f.get('lat').value;
	if (!(lat[0] > lat[1])) throw new Error('expected latitude to run north to south');
	const ds = f.get('total-population');
	const n = ds.shape[0];
	for (let t = 0; t < n; t++) {
		const year = first + t;
		if (year % 10 !== 0 && year !== 2021) continue;
		const v = ds.slice([[t, t + 1], [], []]);
		const pop = new Float32Array(NX * NY);
		for (let i = 0; i < pop.length; i++) pop[i] = v[i] > 1e19 || !(v[i] > 0) ? 0 : v[i];
		grids.push({ year, pop });
	}
	f.close();
}
grids.sort((a, b) => a.year - b.year);
console.log('grids', grids.map((g) => g.year).join(' '));
const lonOf = (i) => -179.75 + (i % NX) * 0.5;
const latOf = (i) => 89.75 - Math.floor(i / NX) * 0.5;
const cellKm2 = (i) => (0.5 * 111.32) ** 2 * Math.cos((latOf(i) * Math.PI) / 180);

// Cells anyone lived in, in 1850 or later.
const live = [];
for (let i = 0; i < NX * NY; i++) if (grids.some((g) => g.pop[i] > 0)) live.push(i);
console.log('populated cells', live.length);

// ── Point in polygon (planar, even-odd over every ring) ─────────────────────────────────
function inside(rings, x, y) {
	let c = false;
	for (const ring of rings)
		for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) {
			const [xa, ya] = ring[a];
			const [xb, yb] = ring[b];
			if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) c = !c;
		}
	return c;
}
function boxOf(rings) {
	let x0 = 180, y0 = 90, x1 = -180, y1 = -90;
	for (const r of rings) for (const [x, y] of r) {
		if (x < x0) x0 = x;
		if (x > x1) x1 = x;
		if (y < y0) y0 = y;
		if (y > y1) y1 = y;
	}
	return [x0, y0, x1, y1];
}
/** Cells of `live` inside a set of polygons (each polygon a list of rings). */
function cellsIn(polygons) {
	const out = [];
	for (const rings of polygons) {
		const [x0, y0, x1, y1] = boxOf(rings);
		const j0 = Math.max(0, Math.floor((89.75 - y1) / 0.5) - 1);
		const j1 = Math.min(NY - 1, Math.ceil((89.75 - y0) / 0.5) + 1);
		const i0 = Math.max(0, Math.floor((x0 + 179.75) / 0.5) - 1);
		const i1 = Math.min(NX - 1, Math.ceil((x1 + 179.75) / 0.5) + 1);
		for (let j = j0; j <= j1; j++)
			for (let i = i0; i <= i1; i++) {
				const k = j * NX + i;
				if (!liveSet.has(k)) continue;
				if (inside(rings, lonOf(k), latOf(k))) out.push(k);
			}
	}
	return [...new Set(out)];
}
const liveSet = new Set(live);

// ── Modern countries ────────────────────────────────────────────────────────────────────
const ne = JSON.parse(fs.readFileSync(path.join(RAW, 'ne_50m_countries.geojson'), 'utf8'));
const FOLD = { KOS: 'OWID_KOS', SOL: 'SOM', CYN: 'CYP', SAH: 'ESH', KAS: 'IND', PSX: 'PSE' };
const country = new Int16Array(NX * NY).fill(-1);
const codes = [];
for (const feat of ne.features) {
	const p = feat.properties;
	let code = p.ISO_A3_EH !== '-99' ? p.ISO_A3_EH : p.ADM0_A3;
	code = FOLD[code] ?? code;
	let idx = codes.indexOf(code);
	if (idx < 0) idx = codes.push(code) - 1;
	const polys = feat.geometry.type === 'Polygon' ? [feat.geometry.coordinates] : feat.geometry.coordinates;
	for (const k of cellsIn(polys)) country[k] = idx;
}
// Coastal cells the 1:50m borders miss: take the nearest country within a cell or two.
let fixed = 0;
for (const k of live) {
	if (country[k] >= 0) continue;
	const i = k % NX, j = Math.floor(k / NX);
	search: for (let r = 1; r <= 2; r++)
		for (let dj = -r; dj <= r; dj++)
			for (let di = -r; di <= r; di++) {
				const jj = j + dj, ii = (i + di + NX) % NX;
				if (jj < 0 || jj >= NY) continue;
				const c = country[jj * NX + ii];
				if (c >= 0) { country[k] = c; fixed++; break search; }
			}
}
const unassigned = live.filter((k) => country[k] < 0).length;
console.log('countries', codes.length, 'coastal fixes', fixed, 'still unassigned', unassigned);

// ── Series by country ───────────────────────────────────────────────────────────────────
function readCsv(file) {
	const lines = fs.readFileSync(path.join(RAW, file), 'utf8').trim().split('\n').slice(1);
	const by = new Map();
	for (const line of lines) {
		const parts = line.match(/("[^"]*"|[^,]*)(,|$)/g).map((s) => s.replace(/,$/, '').replace(/^"|"$/g, ''));
		const [, code, year, value] = parts;
		if (!code) continue;
		let list = by.get(code);
		if (!list) by.set(code, (list = []));
		list.push([Number(year), Number(value)]);
	}
	for (const list of by.values()) list.sort((a, b) => a[0] - b[0]);
	return by;
}
const owidPop = readCsv('population.csv');
const owidGdp = readCsv('gdppc.csv');

/** Log-linear between points, held flat past the ends. */
function interp(list, year) {
	if (!list?.length) return null;
	if (year <= list[0][0]) return list[0][1];
	if (year >= list.at(-1)[0]) return list.at(-1)[1];
	let lo = 0, hi = list.length - 1;
	while (hi - lo > 1) {
		const mid = (lo + hi) >> 1;
		if (list[mid][0] <= year) lo = mid;
		else hi = mid;
	}
	const [ya, va] = list[lo];
	const [yb, vb] = list[hi];
	const t = (year - ya) / (yb - ya);
	if (va > 0 && vb > 0) return Math.exp(Math.log(va) + t * (Math.log(vb) - Math.log(va)));
	return va + t * (vb - va);
}

// Benchmark GDP per person where a country has none: the median of countries that do.
const BENCH_YEARS = [1, 1000, 1500, 1600, 1700];
const bench = BENCH_YEARS.map((y) => {
	const vals = [];
	for (const [code, list] of owidGdp) {
		if (code.startsWith('OWID') || code.startsWith('MADDISON')) continue;
		const hit = list.find(([yy]) => Math.abs(yy - y) <= (y < 1500 ? 0 : 10));
		if (hit) vals.push(hit[1]);
	}
	vals.sort((a, b) => a - b);
	return [y, vals.length ? vals[vals.length >> 1] : null, vals.length];
}).filter(([, v]) => v != null);
const world = owidGdp.get('OWID_WRL') ?? [];
const benchSeries = [...bench.map(([y, v]) => [y, v]), ...world.filter(([y]) => y >= 1820)];
console.log('benchmark GDP/person', bench.map(([y, v, n]) => `${y}: ${Math.round(v)} (${n} countries)`).join(', '));

const gdpCache = new Map();
function gdppc(code, year) {
	let list = gdpCache.get(code);
	if (!list) {
		const own = owidGdp.get(code) ?? [];
		const first = own.length ? own[0][0] : Infinity;
		// Benchmarks before the country's own first estimate, then its own.
		list = [...benchSeries.filter(([y]) => y < first - 50), ...own];
		if (!own.length) list = benchSeries;
		list.sort((a, b) => a[0] - b[0]);
		gdpCache.set(code, list);
	}
	return interp(list, year);
}

// Each cell's share of its country's people in 1850, for spreading earlier totals.
const g1850 = grids[0].pop;
const countryTotal1850 = new Float64Array(codes.length);
for (const k of live) if (country[k] >= 0) countryTotal1850[country[k]] += g1850[k];
// Countries with nobody in the 1850 grid (tiny islands): spread evenly over their cells.
const cellsOfCountry = codes.map(() => 0);
for (const k of live) if (country[k] >= 0) cellsOfCountry[country[k]]++;
const weight = new Float64Array(NX * NY);
for (const k of live) {
	const c = country[k];
	if (c < 0) continue;
	weight[k] = countryTotal1850[c] > 0 ? g1850[k] / countryTotal1850[c] : 1 / cellsOfCountry[c];
}
const popCache = new Map();
function countryPop(c, year) {
	const key = c * 100000 + (year + 20000);
	let v = popCache.get(key);
	if (v == null) {
		v = interp(owidPop.get(codes[c]), year) ?? 0;
		popCache.set(key, v);
	}
	return v;
}
function gridAt(year) {
	let a = grids[0], b = grids[0];
	for (const g of grids) {
		if (g.year <= year) a = g;
		if (g.year >= year) { b = g; break; }
		b = g;
	}
	return [a, b, a.year === b.year ? 0 : (year - a.year) / (b.year - a.year)];
}
/** People and GDP in a set of cells in a year. */
function measure(cells, year) {
	let pop = 0, gdp = 0;
	if (year < 1850) {
		const byC = new Map();
		for (const k of cells) {
			const c = country[k];
			if (c < 0) continue;
			byC.set(c, (byC.get(c) ?? 0) + weight[k]);
		}
		for (const [c, w] of byC) {
			const p = countryPop(c, year) * w;
			pop += p;
			gdp += p * (gdppc(codes[c], year) ?? 0);
		}
	} else {
		const [a, b, t] = gridAt(Math.min(year, 2021));
		for (const k of cells) {
			const p = a.pop[k] * (1 - t) + b.pop[k] * t;
			pop += p;
			gdp += p * (gdppc(country[k] >= 0 ? codes[country[k]] : 'OWID_WRL', year) ?? 0);
		}
	}
	return [pop, gdp];
}

// ── World, by decade ────────────────────────────────────────────────────────────────────
const STEP = 10;
const FROM = Math.floor(RANGE.from / 100) * 100;
const TO = 2030;
const worldPop = [], worldGdp = [];
for (let y = FROM; y <= TO; y += STEP) {
	const [p, g] = measure(live, Math.min(y, 2024));
	worldPop.push(Math.round(p / 1000));
	worldGdp.push(Math.round(g / 1e6));
}
console.log('world pop (thousands) at 1, 1500, 1900, 2020:', [1, 1500, 1900, 2020].map((y) => worldPop[Math.round((y - FROM) / STEP)]).join(', '));

// ── The polities the timeline uses ──────────────────────────────────────────────────────
const wanted = new Set();
for (const g of GROUPS) for (const col of g.cols) for (const bar of col.bars) {
	for (const n of bar.g ?? []) wanted.add(n);
	if (bar.part) wanted.add(bar.part);
}
const index = JSON.parse(fs.readFileSync(path.join(WORLD, 'index.json'), 'utf8'));
const chunkCache = new Map();
function shape(id, chunk) {
	let c = chunkCache.get(chunk);
	if (!c) {
		const body = JSON.parse(fs.readFileSync(path.join(WORLD, 'chunks', `${chunk}.json`), 'utf8'));
		c = new Map(body.ids.map((sid, i) => [sid, body.shapes[i]]));
		chunkCache.set(chunk, c);
	}
	const raw = c.get(id) ?? [];
	return raw.map((poly) =>
		poly.map((flat) => {
			const ring = [];
			let x = 0, y = 0;
			for (let i = 0; i < flat.length; i += 2) {
				x += flat[i];
				y += flat[i + 1];
				ring.push([x / 100, y / 100]);
			}
			ring.push(ring[0]);
			return ring;
		})
	);
}
/** name → Map(year → [pop, gdp]) */
const series = new Map();
let rowsDone = 0;
for (const row of index.rows) {
	const name = index.names[row[0]];
	if (!wanted.has(name)) continue;
	const [, from, to, id, chunk] = row;
	const cells = cellsIn(shape(id, chunk));
	let s = series.get(name);
	if (!s) series.set(name, (s = new Map()));
	// Every multiple of 5 the row covers: the chart samples every 5 years.
	for (let y = Math.ceil(from / 5) * 5; y <= to; y += 5) {
		const [p, g] = measure(cells, y);
		const prev = s.get(y) ?? [0, 0];
		s.set(y, [prev[0] + p, prev[1] + g]);
	}
	if (++rowsDone % 500 === 0) console.log('rows', rowsDone);
}
const missing = [...wanted].filter((n) => !series.has(n));
console.log('names', series.size, 'of', wanted.size, missing.length ? `missing: ${missing.join('; ')}` : '');

// ── Each column's region, for realms the globe has no borders for ───────────────────────
const boxes = {};
for (const g of GROUPS)
	for (const col of g.cols) {
		const [x0, y0, x1, y1] = col.box;
		const cells = cellsIn([[[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]]]);
		const km2 = cells.reduce((s, k) => s + cellKm2(k), 0);
		const pop = [], gdp = [];
		for (let y = FROM; y <= TO; y += STEP) {
			const [p, gg] = measure(cells, Math.min(y, 2024));
			pop.push(km2 ? +(p / km2).toFixed(3) : 0);
			gdp.push(km2 ? +(gg / km2).toFixed(1) : 0);
		}
		boxes[col.id] = { pop, gdp };
	}

const names = {};
for (const [name, s] of series) {
	names[name] = [...s.entries()]
		.sort((a, b) => a[0] - b[0])
		.map(([y, [p, g]]) => [y, Math.round(p / 1000), Math.round(g / 1e6)]);
}
const out = {
	about:
		'Population: HYDE 3.x country totals (via Our World in Data) spread by the 1850 HYDE grid, and the ISIMIP3a HYDE grid from 1850. Economy: population × Maddison Project 2023 GDP per person (2011 int. $), via Our World in Data; countries without an estimate take the median of those with one. Borders: Cliopatria via the globe. Units: thousands of people, millions of $.',
	from: FROM,
	step: STEP,
	world: { pop: worldPop, gdp: worldGdp },
	bench: bench.map(([y, v, n]) => [y, Math.round(v), n]),
	names,
	boxes
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out));
console.log('wrote', OUT, (fs.statSync(OUT).size / 1024).toFixed(0), 'KB');
