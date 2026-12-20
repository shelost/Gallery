/**
 * Each sphere's people, money, and land at one step of the story: today's numbers, moved to
 * whoever holds each country or province on the map. The fiction redraws the borders; it does
 * not guess what 2070's economies will be.
 */
import STATS from './stats.json' with { type: 'json' };
import { INK, REGIONS } from './story.js';

/** @typedef {import('./story.js').Fill} Fill */

/** Broad ancestry groups, as the stats panel names and colors them. */
export const GROUPS = [
	{ key: 'eu', name: 'European', color: '#e9dcc4' },
	{ key: 'ea', name: 'East Asian', color: '#d9534f' },
	{ key: 'sea', name: 'Southeast Asian', color: '#e89a5b' },
	{ key: 'sa', name: 'South Asian', color: '#e6c14d' },
	{ key: 'it', name: 'Iranic and Turkic', color: '#4fb3a6' },
	{ key: 'me', name: 'Arab and North African', color: '#6aa84f' },
	{ key: 'af', name: 'Sub-Saharan African', color: '#8a6a4a' },
	{ key: 'la', name: 'Latino and mixed', color: '#b37fd1' },
	{ key: 'ind', name: 'Indigenous and Pacific', color: '#5b8de0' }
];

/** @type {{ key: string, name: string, color: string, hatch?: boolean }[]} */
export const SPHERES = [
	{ key: 'kaliphate', name: 'The Kaliphate', color: INK.blue },
	{ key: 'emirate', name: 'Northern Emirate', color: INK.emirate },
	{ key: 'america', name: 'America', color: INK.red },
	{ key: 'clients', name: 'American clients', color: '#c49aa0' },
	{ key: 'china', name: 'China', color: INK.gold },
	{ key: 'europe', name: 'Europe', color: INK.europe },
	{ key: 'turan', name: 'Turan', color: INK.turan },
	{ key: 'india', name: 'India', color: INK.india },
	{ key: 'arab', name: 'Arab League', color: INK.arab },
	{ key: 'asean', name: 'ASEAN', color: INK.asean },
	{ key: 'africa', name: 'African Union', color: INK.africa },
	{ key: 'latam', name: 'Latin America', color: INK.latam },
	{ key: 'tibet', name: 'Tibet', color: INK.tibet },
	{ key: 'between', name: 'Nepal and Bhutan', color: INK.tibet, hatch: true },
	{ key: 'other', name: 'Unaligned', color: '#8f887b' }
];

const BY_COLOR = {
	[INK.blue]: 'kaliphate',
	[INK.emirate]: 'emirate',
	[INK.gold]: 'china',
	[INK.europe]: 'europe',
	[INK.russia]: 'europe',
	[INK.turan]: 'turan',
	[INK.india]: 'india',
	[INK.arab]: 'arab',
	[INK.asean]: 'asean',
	[INK.africa]: 'africa',
	[INK.latam]: 'latam',
	[INK.tibet]: 'tibet'
};

/** @param {Fill | undefined} fill */
export function sphereOf(fill) {
	if (!fill) return 'other';
	if (fill.hatch) return 'between';
	if (fill.color === INK.red) return fill.alpha >= 0.9 ? 'america' : 'clients';
	return BY_COLOR[fill.color] ?? 'other';
}

/** @type {Record<string, [number, number, number]>} */
const COUNTRIES = /** @type {any} */ (STATS.countries);
/** @type {Record<string, [number, number, number]>} */
const UNITS = /** @type {any} */ (STATS.units);
const CARVED = new Set(Object.keys(UNITS).map((k) => k.split(':')[0]));
/** @type {Record<string, [number, number, number]>} */
const TREND = /** @type {any} */ (STATS.trend);
/** @type {Record<string, Record<string, number>>} */
const ANCESTRY = /** @type {any} */ (STATS.ancestry);
/** @type {Record<string, Record<string, number>>} */
const UNIT_ANCESTRY = /** @type {any} */ (STATS.unitAncestry);
/** @type {Record<string, string>} */
const MIGRANTS = /** @type {any} */ (STATS.migrants);
/** @type {Record<string, Record<string, number>>} */
const MIGRANT_MIX = /** @type {any} */ (STATS.migrantMix);

/** Output per head at the frontier, 2019 dollars: America's in 2019, growing 1% a year. */
const FRONTIER = COUNTRIES.USA[1] / COUNTRIES.USA[0];
/**
 * The fiction's one thumb on the scale: land the Kaliphate holds grows faster per head, from
 * unification on, with Korean capital, Korean firms, and one market from Busan to the Arctic.
 */
const KALIPHATE_DIVIDEND = 0.008;
/** @type {Map<string, number>} */
const richer = new Map();

/** @param {string} sphere @param {number} year */
const dividend = (sphere, year) => (sphere === 'kaliphate' || sphere === 'emirate' ? (1 + KALIPHATE_DIVIDEND) ** Math.max(0, year - 2041) : 1);

/**
 * How much richer each person in a country is in a given year than in 2019. Every economy
 * grows 1% a year per head, and the ones behind the frontier grow faster the further behind
 * they are, up to 4.5%: the catch-up that took Japan, Korea, and China most of the way.
 * @param {string} iso
 * @param {number} year
 */
export function richerBy(iso, year) {
	const key = `${iso}:${year}`;
	const cached = richer.get(key);
	if (cached !== undefined) return cached;
	const c = COUNTRIES[iso];
	const start = c && c[0] > 0 && c[1] > 0 ? c[1] / c[0] : FRONTIER / 4;
	let x = start;
	let frontier = FRONTIER;
	for (let y = 2019; y < year; y++) {
		const gap = Math.max(0, Math.log(frontier / x) - 0.5);
		x *= 1 + Math.min(0.045, 0.01 + 0.018 * gap);
		frontier *= 1.01;
	}
	richer.set(key, x / start);
	return x / start;
}

/**
 * A country's or province's ancestry in a given year: today's, drifting toward where its
 * newcomers come from as they and their children make up more of it.
 * @param {string} key a country code or `ISO:province`
 * @param {number} year
 * @returns {Record<string, number>}
 */
function ancestryOf(key, year) {
	const iso = key.split(':')[0];
	const base = UNIT_ANCESTRY[key] ?? ANCESTRY[iso] ?? { eu: 1 };
	const mix = MIGRANTS[iso] && MIGRANT_MIX[MIGRANTS[iso]];
	const migration = TREND[iso]?.[2] ?? 0;
	if (!mix || migration <= 0 || year <= 2019) return base;
	// Newcomers since 2019, and their children: about half again as many as arrived.
	const share = Math.min(0.6, 1.5 * (1 - (1 + migration / 1000) ** -(year - 2019)));
	/** @type {Record<string, number>} */
	const out = {};
	for (const g of GROUPS) out[g.key] = (base[g.key] ?? 0) * (1 - share) + (mix[g.key] ?? 0) * share;
	return out;
}

/**
 * How many people a country has in a given year, as a multiple of 2019: births and deaths on
 * the UN's medium path, compounded with net migration. Output per head stays at today's level.
 * @param {string} iso
 * @param {number} year
 */
export function growth(iso, year) {
	const [n50, n80, migration] = TREND[iso] ?? [1, 1, 0];
	const natural = year <= 2050 ? n50 ** ((year - 2019) / 31) : n50 * (n80 / n50) ** ((year - 2050) / 30);
	return natural * (1 + migration / 1000) ** (year - 2019);
}

/**
 * @param {Record<string, Fill>} fills one step's fills
 * @param {number} [year] project the people to this year
 * @returns {{ key: string, name: string, color: string, hatch?: boolean, pop: number, gdp: number, area: number, ancestry: Record<string, number> }[]}
 *   population in millions, GDP in billions of dollars, area in square kilometres, richest first
 */
export function tally(fills, year = 2019) {
	/** Who holds each country, or each province of a carved country. */
	/** @type {Record<string, string>} */
	const owner = {};
	for (const iso of Object.keys(COUNTRIES)) if (!CARVED.has(iso)) owner[iso] = 'other';
	for (const key of Object.keys(UNITS)) owner[key] = 'other';

	const painted = REGIONS.filter((r) => fills[r.id]);
	// Whole countries first, then the provinces carved out of them.
	for (const r of painted) {
		const s = sphereOf(fills[r.id]);
		for (const iso of r.countries ?? []) {
			if (!CARVED.has(iso)) {
				if (iso in COUNTRIES) owner[iso] = s;
			}
			else for (const key of Object.keys(UNITS)) if (key.startsWith(`${iso}:`)) owner[key] = s;
		}
	}
	for (const r of painted) for (const key of r.units ?? []) if (key in owner) owner[key] = sphereOf(fills[r.id]);

	/** @type {Record<string, { pop: number, gdp: number, area: number }>} */
	const sums = Object.fromEntries(SPHERES.map((s) => [s.key, { pop: 0, gdp: 0, area: 0, ancestry: /** @type {Record<string, number>} */ ({}) }]));
	/** @param {string} s @param {string} key @param {number} people millions, negative to take away */
	const addPeople = (s, key, people) => {
		const a = ancestryOf(key, year);
		for (const [g, share] of Object.entries(a)) sums[s].ancestry[g] = (sums[s].ancestry[g] ?? 0) + share * people;
	};
	/** @type {Record<string, number>} */
	const g = {};
	const factor = (/** @type {string} */ key) => (g[key.split(':')[0]] ??= growth(key.split(':')[0], year));
	for (const [key, s] of Object.entries(owner)) {
		const [pop, gdp, area] = COUNTRIES[key] ?? UNITS[key];
		sums[s].pop += pop * factor(key);
		addPeople(s, key, pop * factor(key));
		sums[s].gdp += gdp * factor(key) * richerBy(key.split(':')[0], year) * dividend(s, year);
		sums[s].area += area;
	}
	// Bands drawn across provinces move a share of each one to their own sphere.
	for (const r of painted) {
		const to = sphereOf(fills[r.id]);
		for (const [key, people, land] of r.share ?? []) {
			const from = owner[key];
			const unit = UNITS[key];
			if (!from || !unit || from === to) continue;
			const f = factor(key);
			const moved = { pop: unit[0] * people * f, gdp: unit[1] * people * f * richerBy(key.split(':')[0], year), area: unit[2] * land };
			const gdpFrom = moved.gdp * dividend(from, year);
			const gdpTo = moved.gdp * dividend(to, year);
			addPeople(from, key, -moved.pop);
			addPeople(to, key, moved.pop);
			for (const k of /** @type {const} */ (['pop', 'area'])) {
				sums[from][k] -= moved[k];
				sums[to][k] += moved[k];
			}
			sums[from].gdp -= gdpFrom;
			sums[to].gdp += gdpTo;
		}
	}
	for (const s of Object.values(sums)) {
		for (const g of Object.keys(s.ancestry)) s.ancestry[g] = s.pop > 0 ? Math.max(0, s.ancestry[g]) / s.pop : 0;
	}
	return SPHERES.map((s) => ({ ...s, ...sums[s.key] }))
		.filter((s) => s.pop > 0.05)
		.sort((a, b) => (a.key === 'other' ? 1 : b.key === 'other' ? -1 : b.gdp - a.gdp));
}
