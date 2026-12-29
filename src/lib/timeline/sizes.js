/**
 * How wide each bar is in each year: the square root of the realm's weight in the world that
 * year. Weight blends its shares of the world's people, the world's economy and the world's
 * land, from the globe's borders (static/blog/world/index.json) and the population and GDP
 * inside them (static/blog/timeline/power.json, built from HYDE and the Maddison Project).
 */

/** How much each share counts. People and wealth make a power; land matters less. */
export const MIX = { pop: 0.4, gdp: 0.4, land: 0.2 };
/** Pixels per √(share of the world). A realm with a quarter of the world draws 62 px wide. */
export const KW = 124;
/** The narrowest a state is drawn, so the smallest still shows. */
export const MIN = 3;
/** A province of a bigger realm, drawn in its color. */
export const PART = 6;
/** Years between samples. */
export const STEP = 5;
/** The world's land outside Antarctica, km². */
export const LAND = 1.34e8;

/**
 * @typedef {import('./data.js').Bar} Bar
 * @typedef {{ from: number, step: number, world: { pop: number[], gdp: number[] }, names: Record<string, [number, number, number][]>, boxes: Record<string, { pop: number[], gdp: number[] }> }} Power
 * @typedef {{
 *   years: number[], km2: (number | null)[], pop: (number | null)[], gdp: (number | null)[],
 *   share: (number | null)[], parts: ({ pop: number, gdp: number, land: number } | null)[],
 *   globe: boolean[], width: number[], peak: number, peakYear: number, peakKm2: number,
 *   covered: [number, number] | null, hand: boolean, estimated: boolean
 * }} Profile
 */

/** @param {import('$lib/world/history.js').Index} index */
export function rowsByName(index) {
	/** @type {Map<string, number[][]>} */
	const map = new Map();
	for (const row of index.rows) {
		const name = index.names[row[0]];
		let list = map.get(name);
		if (!list) map.set(name, (list = []));
		list.push(row);
	}
	return map;
}

/** Each realm's people and GDP by year, keyed for quick lookup. @param {Power} power */
export function powerByName(power) {
	/** @type {Map<string, Map<number, [number, number]>>} */
	const map = new Map();
	for (const [name, list] of Object.entries(power.names)) map.set(name, new Map(list.map(([y, p, g]) => [y, [p, g]])));
	return map;
}

/** A world or regional series by decade, read at any year. @param {number[]} list @param {Power} power @param {number} year */
const decade = (list, power, year) => {
	const t = (year - power.from) / power.step;
	const i = Math.max(0, Math.min(list.length - 2, Math.floor(t)));
	const f = Math.max(0, Math.min(1, t - i));
	return list[i] * (1 - f) + list[i + 1] * f;
};

/**
 * @param {Map<string, number[][]> | null} rows
 * @param {{ power: Power, byName: Map<string, Map<number, [number, number]>> } | null} pw
 * @param {Bar & { col?: { id: string } }} bar
 * @returns {Profile}
 */
export function profile(rows, pw, bar) {
	const names = bar.part ? [bar.part] : (bar.g ?? []);
	/** @type {number[]} */ const years = [];
	/** @type {(number | null)[]} */ const km2 = [];
	/** @type {(number | null)[]} */ const pop = [];
	/** @type {(number | null)[]} */ const gdp = [];
	/** @type {boolean[]} */ const globe = [];
	/** @type {[number, number] | null} */ let covered = null;
	for (let y = bar.f; ; y += STEP) {
		const year = Math.min(y, bar.t);
		const key = Math.round(year / 5) * 5;
		let sum = 0;
		let p = 0;
		let g = 0;
		for (const name of names) {
			if (rows) for (const row of rows.get(name) ?? []) if (row[1] <= year && year <= row[2]) sum += row[5];
			const hit = pw?.byName.get(name)?.get(key);
			if (hit) {
				p += hit[0];
				g += hit[1];
			}
		}
		years.push(year);
		if (sum > 0) {
			km2.push(sum);
			pop.push(pw ? p : null);
			gdp.push(pw ? g : null);
			globe.push(true);
			covered = covered ? [covered[0], year] : [year, year];
		} else {
			km2.push(null);
			pop.push(null);
			gdp.push(null);
			globe.push(false);
		}
		if (year >= bar.t) break;
	}

	// Where the globe has no borders for a year: with a size set by hand, people and wealth at
	// that size from the region's density that year; otherwise hold the nearest year it has.
	const hand = !names.length || globe.every((g) => !g);
	let estimated = false;
	const box = pw && bar.col ? pw.power.boxes[bar.col.id] : null;
	for (let i = 0; i < km2.length; i++) {
		if (km2[i] != null) continue;
		if (bar.km != null) {
			const a = bar.km * 1000;
			km2[i] = a;
			if (box && pw) {
				// The region's density is in people and dollars per km²; realms are in thousands
				// of people and millions of dollars.
				pop[i] = (a * decade(box.pop, pw.power, years[i])) / 1e3;
				gdp[i] = (a * decade(box.gdp, pw.power, years[i])) / 1e6;
				estimated = true;
			}
			continue;
		}
		for (let d = 1; d < km2.length; d++) {
			const j = globe[i - d] ? i - d : globe[i + d] ? i + d : -1;
			if (j < 0) continue;
			km2[i] = km2[j];
			pop[i] = pop[j];
			gdp[i] = gdp[j];
			break;
		}
	}

	/** @type {Profile['parts']} */
	const parts = [];
	const share = km2.map((a, i) => {
		if (a == null) {
			parts.push(null);
			return null;
		}
		const land = a / LAND;
		if (!pw || pop[i] == null || gdp[i] == null) {
			parts.push({ pop: 0, gdp: 0, land });
			return land;
		}
		const sp = /** @type {number} */ (pop[i]) / Math.max(1, decade(pw.power.world.pop, pw.power, years[i]));
		const sg = /** @type {number} */ (gdp[i]) / Math.max(1, decade(pw.power.world.gdp, pw.power, years[i]));
		parts.push({ pop: sp, gdp: sg, land });
		const f = 1e-6;
		return Math.exp(MIX.pop * Math.log(Math.max(sp, f)) + MIX.gdp * Math.log(Math.max(sg, f)) + MIX.land * Math.log(Math.max(land, f)));
	});

	let peak = 0;
	let peakYear = bar.f;
	let peakKm2 = 0;
	share.forEach((s, i) => {
		if (s != null && s > peak) {
			peak = s;
			peakYear = years[i];
		}
		if ((km2[i] ?? 0) > peakKm2) peakKm2 = /** @type {number} */ (km2[i]);
	});

	const kind = bar.k ?? 'bar';
	const raw = share.map((s) => {
		if (bar.part) return PART;
		if (kind === 'line') return 1.6;
		return s == null ? MIN : Math.max(MIN, KW * Math.sqrt(s));
	});
	// Smooth with a bell curve about thirty years wide (σ = 10 years), so a bar swells and
	// narrows without the kinks of 5-year steps. Only samples inside the realm's own dates count,
	// so its first and last years keep their own width: no bar tapers in or out of existence.
	const SIGMA = 2; // in samples of STEP years
	const R = 6;
	const kernel = Array.from({ length: 2 * R + 1 }, (_, k) => Math.exp(-((k - R) ** 2) / (2 * SIGMA * SIGMA)));
	const width = raw.map((_, i) => {
		let s = 0;
		let n = 0;
		for (let d = -R; d <= R; d++) {
			const v = raw[i + d];
			if (v == null) continue;
			s += v * kernel[d + R];
			n += kernel[d + R];
		}
		return s / n;
	});
	return { years, km2, pop, gdp, share, parts, globe, width, peak, peakYear, peakKm2, covered, hand, estimated };
}

/** @param {Profile} p @param {number} year */
export function sizeAt(p, year) {
	const i = Math.max(0, Math.min(p.years.length - 1, Math.round((year - p.years[0]) / STEP)));
	return { km2: p.km2[i], pop: p.pop[i], gdp: p.gdp[i], share: p.share[i], parts: p.parts[i], globe: p.globe[i], width: p.width[i] };
}

/** @param {number | null | undefined} km2 */
export const formatArea = (km2) =>
	km2 == null ? '—' : km2 >= 1e6 ? `${(km2 / 1e6).toFixed(1)} million km²` : km2 >= 1e4 ? `${Math.round(km2 / 1000).toLocaleString()} thousand km²` : `${Math.round(km2).toLocaleString()} km²`;

/** People, given in thousands. @param {number | null | undefined} k */
export const formatPeople = (k) =>
	k == null ? '—' : k >= 1e6 ? `${(k / 1e6).toFixed(2)} billion people` : k >= 1e3 ? `${Math.round(k / 1e3).toLocaleString()} million people` : `${Math.round(k).toLocaleString()} thousand people`;

/** An economy, given in millions of 2011 dollars. @param {number | null | undefined} m */
export const formatMoney = (m) =>
	m == null ? '—' : m >= 1e6 ? `$${(m / 1e6).toFixed(1)} trillion` : m >= 1e3 ? `$${Math.round(m / 1e3).toLocaleString()} billion` : `$${Math.round(m).toLocaleString()} million`;

/** A share of the world. @param {number | null | undefined} s */
export const formatShare = (s) => (s == null ? '—' : s >= 0.1 ? `${Math.round(s * 100)}%` : s >= 0.01 ? `${(s * 100).toFixed(1)}%` : s >= 0.001 ? `${(s * 100).toFixed(2)}%` : '<0.1%');
