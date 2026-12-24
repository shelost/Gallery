import type { World, DrawnMap, Journey, Pt } from './index';

type Places = DrawnMap['places'];
type Stop = NonNullable<Journey['stops']>[number];

/*
 * The geography of the world map shown in the show\u2019s own opening titles,
 * redrawn by hand in our own lines from where things lie (nothing traced):
 * the Fire Nation as a volcanic archipelago in the west, a thick crescent of
 * a main island with the capital on it and a chain of smaller islands running
 * east; the Earth Kingdom as one huge continent to the east, with a long arm
 * reaching west along its north side and a deep inlet under that arm; the
 * Water Tribes on ice at the poles; the Air Temples on islands and peaks at
 * the four quarters (west on islands north of the Fire Nation, south on the
 * Patola islands, east on islands off the far south-east, north on the Earth
 * Kingdom\u2019s north coast).
 *
 * Positions were checked against a fan-made \u201cAang\u2019s Journey\u201d map that
 * follows the official one; it is used only for where places sit, as
 * fractions across and down, mapped to this board as x = (fx \u2212 0.07) \u00d7 105
 * and y = (fy \u2212 0.09) \u00d7 78. Two places follow the episodes over that map:
 * Serpent\u2019s Pass is drawn as a strip of land between the East Lake and the
 * head of the inlet (the episode calls it a narrow path between lake and
 * sea), and Full Moon Bay sits on the inlet\u2019s south shore just west of it.
 * Where a place is seen in an episode but its spot on the world map is not
 * clear, it is marked uncertain and set only near where the story puts it.
 *
 * Republic City and the other places of The Legend of Korra, seventy years
 * on, are on their own map in `ages`, not on the map of Aang\u2019s war.
 */
const MAP = 'The show\u2019s world map (opening titles, Avatar: The Last Airbender)';
const ep = (book: number, n: number | string, title: string) => `ATLA Book ${book}, ep. ${n}, \u201c${title}\u201d`;
const LIST = 'Wikipedia: List of Avatar: The Last Airbender episodes';

/** A ring of points round a centre, for walls and round islands. */
function ring(cx: number, cy: number, rx: number, ry: number, n = 14): Pt[] {
	return Array.from({ length: n }, (_, i) => {
		const a = (i / n) * Math.PI * 2;
		return [+(cx + Math.cos(a) * rx).toFixed(2), +(cy + Math.sin(a) * ry).toFixed(2)] as Pt;
	});
}

/** A journey from its halts in story order; named halts are looked up on the map. */
function journey(
	places: Places,
	name: string,
	legs: (Pt | { name: string; t?: number; note?: string; at?: Pt; src?: string })[],
	extra: Partial<Journey> = {}
): Journey {
	const where = (n: string): Pt => {
		const p = places.find((q) => q.name === n);
		if (!p) throw new Error(`avatar map: no place called ${n}`);
		return [p.x, p.y];
	};
	const points: Pt[] = [];
	const stops: Stop[] = [];
	for (const leg of legs) {
		if (Array.isArray(leg)) {
			points.push(leg);
			continue;
		}
		const at = leg.at ?? where(leg.name);
		points.push(at);
		stops.push({ name: leg.name, at, t: leg.t, note: leg.note, is: 'invented', src: leg.src });
	}
	return { name, points, stops, ...extra };
}

// ---- The land -------------------------------------------------------------

const northIce: Pt[] = [
	[30, -1], [68, -1], [67.4, 1.6], [64.6, 2.4], [62.8, 4.4], [59.6, 4.8], [57.4, 6.6], [54.2, 6.4], [52, 7.8], [49.4, 7], [47.6, 8],
	[45, 7.2], [42.4, 7.4], [40.4, 5.8], [37.4, 5.6], [35.6, 3.8], [32.6, 3.2], [31, 1.4]
];
const southIce: Pt[] = [
	[26, 63], [27.4, 61], [30.4, 60.4], [32.2, 58.6], [35.6, 58.4], [38, 56.8], [41.4, 57], [43.6, 55.8], [45.8, 56.6], [47.4, 55.4],
	[49.6, 56.4], [52.8, 56], [55, 57.2], [58.2, 57.4], [60.4, 59], [63.6, 59.4], [66, 61.4], [68, 63]
];

/** The Earth Kingdom, clockwise from the tip of its north-western arm. */
const earthKingdom: Pt[] = [
	// the arm\u2019s north coast
	[28, 15.8], [28.8, 13.6], [31.4, 12.6], [33.6, 11.2], [36.6, 12], [39.6, 11.6], [42, 10.4], [45, 11], [48, 10.2], [51.4, 10.8], [54.6, 9.4],
	// the north coast, past the Northern Air Temple
	[57.8, 9.6], [60.6, 8.6], [63.6, 9.8], [66.6, 9.2], [69.4, 10.4], [72.4, 9.6], [76, 10.2], [79.4, 9.8], [82.2, 11.4], [85.4, 12.2], [87.2, 14.6],
	// the east coast, with a bay
	[89.6, 16.8], [90, 20], [88.2, 22.4], [86.8, 24.6], [88.4, 26.4], [90.2, 28.6], [89.8, 31.6], [87.6, 33.2], [86.6, 35.6],
	// the south coast, with a cape running south below Gaoling
	[83.4, 36.6], [80.8, 38.8], [78.6, 41.6], [75.4, 42.6], [72.6, 45.2], [69.4, 45.6], [67, 47.6], [64.4, 48.4], [62.6, 46.8], [59.8, 46.6], [57.4, 45.2], [55.4, 45],
	// the south-west, facing Kyoshi Island and the Fire Nation
	[53.8, 43.2], [52.4, 41.6], [52.8, 39.4], [51.8, 37.2], [52.6, 34.6], [51.8, 32.2], [52.6, 29.6],
	// the inlet: its south shore, its head, its north shore
	[53.4, 28.2], [56, 27.6], [58.8, 27.4], [61, 26.4], [62.2, 24.6], [61.6, 23], [59.6, 22.2], [56.8, 22], [53.8, 21.4],
	// the arm\u2019s south coast, back west to the tip
	[50.6, 21.8], [47.6, 20.8], [44.6, 21.2], [41.6, 20.4], [38.6, 20.6], [35.4, 19.4], [32.6, 19.2], [30, 17.6]
];

/** The Fire Nation\u2019s main island: a thick crescent, its back to the open sea in the west. */
const fireMain: Pt[] = [
	[17.6, 27.4], [14.4, 27.4], [11, 28.4], [8.2, 30.4], [6.6, 33.2], [6.4, 36.4], [7.8, 39.2], [10.4, 41.2], [13.6, 42], [16.8, 41.6], [18.2, 40.4],
	[16.4, 39], [15, 37], [14.8, 34.6], [15.8, 32.2], [17.6, 30.6], [19, 29]
];
const crescentIsland: Pt[] = [[35, 28.6], [37, 28.4], [38.8, 29.4], [39.4, 31.2], [38.2, 32.8], [36.4, 33], [37.6, 31.6], [37.6, 30.2], [36, 29.6]];

const outerWall = ring(72.5, 19.5, 6, 4.6, 18);
const innerWall = ring(72.6, 19.2, 2.2, 1.7, 12);

const shapes: DrawnMap['shapes'] = [
	{ name: 'Northern ice', points: northIce },
	{ name: 'Southern ice', points: southIce },
	{ name: 'Earth Kingdom', points: earthKingdom },
	{ name: 'Islands off the east coast', points: [[91.2, 20], [92.8, 20.6], [93.2, 23.4], [92, 25], [90.8, 23.2]] },
	{ name: 'Island off the east coast', points: ring(91.6, 30.6, 0.9, 0.8, 8) },
	{ name: 'Islands off the south coast', points: ring(61.6, 50, 1.6, 0.9, 9) },
	{ name: 'Island off the south coast', points: ring(67.8, 49.6, 1.1, 0.7, 8) },
	{ name: 'Kyoshi Island', points: [[49.4, 46.2], [51.2, 45.4], [53, 46], [53, 47.8], [51.4, 48.6], [49.6, 48]] },
	{ name: 'Patola islands', points: [[35, 48.6], [37.4, 47.4], [40, 47.8], [40.8, 49.6], [39, 51], [36, 50.8]] },
	{ name: 'Patola islands, east', points: ring(42.2, 50.8, 0.9, 0.7, 8) },
	{ name: 'Eastern Air Temple islands', points: [[84.4, 39.4], [86.4, 38.6], [88, 39.6], [87.8, 41.4], [85.8, 41.8], [84.4, 41]] },
	{ name: 'Eastern Air Temple islands, east', points: ring(89.8, 38, 0.8, 0.6, 8) },
	{ name: 'Western Air Temple islands', points: [[14.8, 17.6], [16.8, 15.6], [19.8, 15], [22.4, 16.2], [22.6, 18.4], [20.4, 19.6], [17, 19.6]] },
	{ name: 'Western Air Temple islands, east', points: ring(24.8, 15.2, 1, 0.8, 8) },
	{ name: 'Fire Nation', points: fireMain },
	{ name: 'Fire Fountain City\u2019s island', points: ring(21.6, 34.4, 2.2, 1.4, 10) },
	{ name: 'Ember Island', points: [[24.6, 36.2], [26.4, 35.2], [28.4, 35.6], [28.6, 37.2], [26.6, 37.8], [24.8, 37.4]] },
	{ name: 'Lion turtle', points: ring(30.6, 37.8, 0.7, 0.5, 8) },
	{ name: 'Jang Hui\u2019s island', points: ring(22.4, 39.8, 1.6, 1, 9) },
	{ name: 'Boiling Rock island', points: ring(28.8, 41.4, 1.4, 1.1, 9) },
	{ name: 'Sun Warriors\u2019 island', points: ring(24.2, 30.8, 1.6, 1.1, 9) },
	{ name: 'Roku\u2019s island', points: ring(31, 33, 1.2, 0.9, 8) },
	{ name: 'Crescent Island', points: crescentIsland },
	{ name: 'Small Fire Nation islands', points: ring(33.8, 38.6, 0.8, 0.6, 8) }
];

const features: DrawnMap['features'] = {
	biomes: [
		{ kind: 'ice', points: northIce },
		{ kind: 'ice', points: southIce },
		{ kind: 'volcanic', points: [[16.6, 28.2], [11.4, 29.2], [8, 32.4], [7.4, 36.2], [9.6, 39.8], [13.6, 41.2], [16.4, 40.6], [14.2, 37.6], [14, 34.2], [15.6, 31]] },
		{ kind: 'volcanic', points: ring(21.6, 34.4, 1.6, 1, 9) },
		{ kind: 'volcanic', points: ring(28.8, 41.4, 1, 0.8, 8) },
		{ kind: 'volcanic', points: ring(31, 33, 0.9, 0.6, 8) },
		{ kind: 'mountain', points: [[16, 16.8], [19.6, 15.6], [22, 16.8], [20.6, 18.8], [17, 18.8]] },
		{ kind: 'mountain', points: [[36, 48.6], [38.4, 47.8], [40, 49], [38.6, 50.4], [36.4, 50.2]] },
		{ kind: 'woodland', points: [[29.6, 15.4], [33.4, 12.8], [40, 13], [46, 12.4], [48.6, 15.4], [47.4, 19.6], [40, 19.6], [33, 18.4]] },
		{ kind: 'mountain', points: [[49.4, 11.6], [55, 10.8], [62, 11], [63.4, 13], [57, 14.2], [50.4, 13.8]] },
		{ kind: 'grassland', points: [[50.6, 15.2], [58, 15], [65.4, 13], [70, 14.2], [66.4, 17], [64.6, 21.4], [60, 21.2], [52, 20.2]] },
		{ kind: 'forest', points: [[79.6, 12.6], [85.4, 14.6], [88, 19.6], [87, 25.6], [84.4, 29.4], [80.4, 27], [79.6, 21.4], [78.6, 16]] },
		{ kind: 'farmland', name: 'Agrarian Zone', rank: 3, points: outerWall },
		{ kind: 'city', points: innerWall },
		{ kind: 'mountain', points: [[54.6, 30.4], [58.4, 30.2], [60.6, 32.6], [59.8, 36.2], [56.4, 36.8], [54.4, 34]] },
		{ kind: 'scrub', points: [[54.4, 28.8], [59.6, 28.4], [62.8, 27.8], [61.4, 30.6], [57, 30.8], [54, 30.4]] },
		{ kind: 'desert', name: 'Si Wong Desert', rank: 1, points: [[61.6, 31.4], [66, 29.2], [72.4, 29.2], [77.4, 32], [76.6, 36.4], [71, 38], [64.8, 37.6], [61.4, 35]] },
		{ kind: 'marsh', name: 'Foggy Swamp', rank: 2, points: [[53.8, 38.2], [57.4, 37.6], [58.8, 39.8], [57.6, 42], [54.4, 41.8]] },
		{ kind: 'grassland', points: [[58.8, 42.6], [64, 39.6], [70, 39.4], [76.6, 38], [82.6, 35.8], [80.6, 39.4], [75.4, 43.4], [69, 45.8], [62.6, 46.4], [58.4, 45.4]] },
		{ kind: 'woodland', points: [[78.4, 29.8], [84, 30.8], [86.6, 33.2], [82.4, 35.6], [78.6, 35]] }
	],
	lakes: [
		{ name: 'East Lake', points: [[64.2, 24.4], [66, 23.6], [67.2, 24.8], [66.6, 26.4], [64.8, 26.6], [63.8, 25.6]] },
		{ name: 'Lake Laogai', points: ring(75.4, 21.7, 0.8, 0.5, 8) },
		{ name: 'Boiling lake', points: ring(28.8, 41.4, 0.6, 0.45, 8) }
	],
	water: [
		{ name: 'East Lake', kind: 'lake', at: [65.6, 27.6], rank: 3 },
		{ name: 'Lake Laogai', kind: 'lake', at: [76.6, 22.8], rank: 3 }
	],
	ranges: [
		{ name: 'Northern mountains', rank: 3, points: [[50, 12.6], [54, 11.8], [58.6, 12], [62.4, 12.4]] },
		{ name: 'Mountains round Omashu', rank: 3, points: [[55, 31.2], [57.6, 30.8], [59.8, 32.8], [59.4, 35.8]] },
		{ name: 'Patola Mountains', rank: 2, points: [[36.2, 49.6], [37.8, 48.4], [39.6, 49.4]] },
		{ name: 'Fire Nation volcanoes', rank: 3, points: [[11.4, 30.2], [8.8, 33.4], [8.8, 37], [11, 40]] },
		{ name: 'Western Air Temple peaks', rank: 3, hills: true, points: [[16.6, 17.8], [19, 16.4], [21.4, 17.4]] }
	],
	lines: [
		{ name: 'Outer Wall', kind: 'wall', rank: 2, points: [...outerWall, outerWall[0]] },
		{ name: 'Inner Wall', kind: 'wall', rank: 3, points: [...innerWall, innerWall[0]] }
	]
};

// ---- Aang\u2019s war, 99\u2013100 AG ----------------------------------------------

const places: Places = [
	// The poles
	{ name: 'Northern Water Tribe', kind: 'capital', x: 47.6, y: 6.2, rank: 1, src: `${MAP}; ${ep(1, 18, 'The Waterbending Master')}`, note: 'Agna Qel\u2019a, a city of ice and canals at the North Pole; Admiral Zhao\u2019s siege fails when Yue gives her life to the Moon Spirit.' },
	{ name: 'Southern Water Tribe', kind: 'village', x: 46.4, y: 57.4, rank: 1, src: `${MAP}; ${ep(1, 1, 'The Boy in the Iceberg')}`, note: 'Katara and Sokka\u2019s small village near the South Pole, where they break Aang out of the iceberg.', t: 99 },

	// The Fire Nation
	{ name: 'Fire Nation capital', kind: 'capital', x: 12, y: 33.2, rank: 1, src: `${MAP}; ${ep(3, 11, 'The Day of Black Sun, Part 2')}`, note: 'The Caldera City and royal palace inside a volcano\u2019s crater; the eclipse invasion fails, and Zuko and Katara beat Azula here as the comet passes.', t: 100 },
	{ name: 'Royal Palace', kind: 'fortress', x: 11.4, y: 32.4, rank: 3, src: ep(3, 20, 'Sozin\u2019s Comet, Part 3'), note: 'The Fire Lord\u2019s palace in the Caldera; Zuko is crowned in its plaza.', t: 100.05 },
	{ name: 'Fire Nation school', kind: 'village', x: 15.6, y: 30.2, rank: 3, uncertain: true, src: ep(3, 2, 'The Headband'), note: 'A colonial-style village school where Aang enrols in disguise as \u201cKuzon\u201d and throws a secret dance party.' },
	{ name: 'Jang Hui', kind: 'village', x: 22.4, y: 39.8, rank: 3, uncertain: true, src: ep(3, 3, 'The Painted Lady'), note: 'A village on a river fouled by a Fire Nation factory; Katara becomes the Painted Lady to help it.' },
	{ name: 'Shu Jing', kind: 'village', x: 12.4, y: 39.4, rank: 3, uncertain: true, src: ep(3, 4, 'Sokka\u2019s Master'), note: 'Master Piandao\u2019s castle, where Sokka learns the sword and forges his own from meteorite.' },
	{ name: 'Fire Fountain City', kind: 'town', x: 21.6, y: 34.4, rank: 2, src: `${MAP}; ${ep(3, 7, 'The Runaway')}`, note: 'A port town round a great fountain in the shape of Ozai; Toph and Sokka run scams here until Combustion Man nearly catches them.' },
	{ name: 'Ember Island', kind: 'town', x: 26.6, y: 36.4, rank: 2, src: `${MAP}; ${ep(3, 5, 'The Beach')}`, note: 'The royal family\u2019s beach resort; the heroes hide in Ozai\u2019s old house before the comet and see a bad play about themselves.' },
	{ name: 'The Boiling Rock', kind: 'fortress', x: 28.8, y: 41.4, rank: 2, uncertain: true, src: ep(3, 14, 'The Boiling Rock'), note: 'The Fire Nation\u2019s highest-security prison on an island in a boiling lake; Sokka and Zuko break out Hakoda and Suki by gondola.' },
	{ name: 'Lion turtle island', kind: 'nature', x: 30.6, y: 37.8, rank: 3, uncertain: true, src: ep(3, 18, 'Sozin\u2019s Comet, Part 1'), note: 'What Aang takes for an island off Ember Island is a sleeping lion turtle, which teaches him energybending.', t: 99.99 },
	{ name: 'Sun Warriors\u2019 city', kind: 'ruin', x: 24.2, y: 30.8, rank: 3, uncertain: true, src: ep(3, 13, 'The Firebending Masters'), note: 'An ancient ruined city where the dragons Ran and Shaw show Aang and Zuko what fire really is.' },
	{ name: 'Western Air Temple', kind: 'holy', x: 19, y: 17, rank: 2, src: `${MAP}; ${ep(3, 12, 'The Western Air Temple')}`, note: 'Built upside down under a canyon cliff; after the failed invasion Zuko comes here and joins the heroes.', t: 99.85 },
	{ name: 'Crescent Island', kind: 'holy', x: 37.8, y: 30.6, rank: 2, src: `${MAP}; ${ep(1, 8, 'Winter Solstice, Part 2')}`, note: 'The Fire Temple, where Avatar Roku speaks to Aang through the solstice light.', t: 99.1 },
	{ name: 'Roku\u2019s island', kind: 'ruin', x: 31, y: 33, rank: 3, src: `${MAP}; ${ep(3, 6, 'The Avatar and the Fire Lord')}`, note: 'Roku\u2019s home island, buried when its volcano erupted; Sozin let him die there.', t: -12 },

	// The north-western arm: the old Fire Nation colonies, and the north coast
	{ name: 'Senlin Village', kind: 'village', x: 37.4, y: 18.8, rank: 3, uncertain: true, src: ep(1, 7, 'Winter Solstice, Part 1'), note: 'A village by a burned forest, haunted by the spirit Hei Bai until Aang calms him.' },
	{ name: 'Jet\u2019s hideout', kind: 'site', x: 43.4, y: 17.4, rank: 3, uncertain: true, src: ep(1, 10, 'Jet'), note: 'Tree-houses of the Freedom Fighters above Gaipan; Jet means to flood the town.' },
	{ name: 'Pohuai Stronghold', kind: 'fortress', x: 49.4, y: 15.8, rank: 3, uncertain: true, src: ep(1, 13, 'The Blue Spirit'), note: 'Zhao\u2019s fortress; Zuko, masked as the Blue Spirit, gets Aang out.' },
	{ name: 'Makapu Village', kind: 'village', x: 53.6, y: 14.6, rank: 3, uncertain: true, src: ep(1, 14, 'The Fortuneteller'), note: 'Aunt Wu\u2019s village under a volcano; Aang and Katara turn the lava away.' },
	{ name: 'Northern Air Temple', kind: 'holy', x: 57.8, y: 11, rank: 2, src: `${MAP}; ${ep(1, 17, 'The Northern Air Temple')}`, note: 'High in the northern mountains, taken over by the Mechanist and his people.' },
	{ name: 'Wulong Forest', kind: 'battle', x: 32.4, y: 15.6, rank: 2, uncertain: true, src: ep(3, 21, 'Sozin\u2019s Comet, Part 4'), note: 'Stone pillars in the Earth Kingdom where Aang fights the Phoenix King Ozai and takes his bending.', t: 100 },

	// The south-west, round the inlet and Omashu
	{ name: 'The Great Divide', kind: 'nature', x: 56.6, y: 29.6, rank: 2, src: `${MAP}; ${ep(1, 11, 'The Great Divide')}`, note: 'The largest canyon in the world, which Aang guides two feuding tribes across.' },
	{ name: 'Haru\u2019s village', kind: 'village', x: 53.8, y: 30.4, rank: 3, uncertain: true, src: ep(1, 6, 'Imprisoned'), note: 'An occupied mining village; Katara gets herself taken to the prison rig at sea and frees the earthbenders.' },
	{ name: 'General Fong\u2019s base', kind: 'fortress', x: 60.4, y: 28.6, rank: 3, uncertain: true, src: ep(2, 1, 'The Avatar State'), note: 'An Earth Kingdom fortress whose general forces Aang into the Avatar State.' },
	{ name: 'Cave of Two Lovers', kind: 'nature', x: 55.2, y: 33.4, rank: 3, uncertain: true, src: ep(2, 2, 'The Cave of Two Lovers'), note: 'A secret tunnel under the mountains to Omashu, lit by crystals.' },
	{ name: 'Omashu', kind: 'city', x: 57.8, y: 34.2, rank: 1, src: `${MAP}; ${ep(1, 5, 'The King of Omashu')}`, note: 'King Bumi\u2019s mountain city with its mail chutes; it falls to the Fire Nation, and Bumi takes it back alone during the eclipse.' },
	{ name: 'Foggy Swamp', kind: 'nature', x: 55.8, y: 39.8, rank: 2, src: `${MAP}; ${ep(2, 4, 'The Swamp')}`, note: 'A swamp held together by one great banyan tree; Toph lives here in old age and heals Korra.', t: 174 },
	{ name: 'Chin Village', kind: 'village', x: 54.6, y: 43.2, rank: 3, uncertain: true, src: ep(2, 5, 'Avatar Day'), note: 'A cliffside town across from Kyoshi Island, still bitter about Chin the Conqueror; it tries Aang for Kyoshi\u2019s crime.' },
	{ name: 'Kyoshi Island', kind: 'village', x: 51.2, y: 47, rank: 1, src: `${MAP}; ${ep(1, 4, 'The Warriors of Kyoshi')}`, note: 'Home of the Kyoshi Warriors; Avatar Kyoshi split it from the mainland to stop Chin the Conqueror.', t: -270 },
	{ name: 'Southern Air Temple', kind: 'holy', x: 37.8, y: 49, rank: 1, src: `${MAP}; ${ep(1, 3, 'The Southern Air Temple')}`, note: 'Aang\u2019s first home in the Patola Mountains, where he finds Gyatso\u2019s bones.', t: 99.05 },

	// The south and the desert
	{ name: 'Gaoling', kind: 'town', x: 63, y: 41.4, rank: 2, src: `${MAP}; ${ep(2, 6, 'The Blind Bandit')}`, note: 'A rich town in the south, Toph\u2019s home; she wins the Earth Rumble and leaves to teach Aang.', t: 99.4 },
	{ name: 'Abandoned town', kind: 'ruin', x: 71.4, y: 39.2, rank: 3, uncertain: true, src: ep(2, 8, 'The Chase'), note: 'An empty old mining town where Zuko, Iroh, Azula and the heroes all meet; Azula is cornered and gets away.' },
	{ name: 'Misty Palms Oasis', kind: 'town', x: 63.4, y: 32.8, rank: 3, src: ep(2, 10, 'The Library'), note: 'A drying-up oasis town on the edge of the desert, where the heroes meet Professor Zei.' },
	{ name: 'Wan Shi Tong\u2019s library', kind: 'ruin', x: 69.4, y: 32, rank: 2, src: `${MAP}; ${ep(2, 10, 'The Library')}`, note: 'The spirit of knowledge\u2019s library, half sunk in the sand; Sokka finds the day of the eclipse and Appa is stolen outside.' },

	// Ba Sing Se and the east
	{ name: 'Ba Sing Se', kind: 'capital', x: 72.6, y: 19.8, rank: 1, src: `${MAP}; ${ep(2, 14, 'City of Walls and Secrets')}`, note: 'The walled capital of the Earth Kingdom; it falls from within to Azula, and Aang is struck down in the crystal catacombs under it.', t: 99.75 },
	{ name: 'Earth King\u2019s palace', kind: 'fortress', x: 72.8, y: 18.6, rank: 3, src: ep(2, 18, 'The Earth King'), note: 'In the Upper Ring; the heroes break in to tell Kuei about the war he has never heard of.' },
	{ name: 'Lake Laogai', kind: 'site', x: 75.4, y: 21.7, rank: 3, src: ep(2, 17, 'Lake Laogai'), note: 'A lake inside the walls hiding the Dai Li\u2019s secret base, where Appa is kept.' },
	{ name: 'Outer Wall', kind: 'fortress', x: 66.9, y: 21, rank: 3, src: ep(2, 13, 'The Drill'), note: 'The Fire Nation\u2019s great drill nearly breaks through; Aang splits it with a strike to its weak point.' },
	{ name: 'Serpent\u2019s Pass', kind: 'nature', x: 63.2, y: 24.8, rank: 2, src: `${MAP}; ${ep(2, 12, 'The Serpent\u2019s Pass')}`, note: 'A narrow path between the East Lake and the sea on the way to Ba Sing Se, guarded by a sea serpent.' },
	{ name: 'Full Moon Bay', kind: 'port', x: 58.4, y: 27.8, rank: 3, uncertain: true, src: ep(2, 12, 'The Serpent\u2019s Pass'), note: 'A hidden cove where refugees take ferries to Ba Sing Se.' },
	{ name: 'Eastern Air Temple', kind: 'holy', x: 86.2, y: 40.2, rank: 2, src: `${MAP}; ${ep(2, 19, 'The Guru')}`, note: 'Where Guru Pathik teaches Aang to open his chakras.' }
];

const map: DrawnMap = {
	shapes,
	features,
	regions: [
		{ name: 'Fire Nation', x: 11, y: 25.4 },
		{ name: 'Earth Kingdom', x: 76, y: 27.4 },
		{ name: 'Fire Nation colonies', x: 36, y: 14.6 },
		{ name: 'North Pole', x: 56, y: 2.6 },
		{ name: 'South Pole', x: 56, y: 60.4 }
	],
	places,
	routes: [
		journey(
			places,
			'Book One: Water, south to north',
			[
				{ name: 'Southern Water Tribe', t: 99, note: 'Katara and Sokka break Aang out of the ice; Zuko comes for him, and the three fly off on Appa.', src: ep(1, 1, 'The Boy in the Iceberg') },
				{ name: 'Southern Air Temple', t: 99.05, note: 'Aang finds Gyatso\u2019s bones and learns his people are gone.', src: ep(1, 3, 'The Southern Air Temple') },
				{ name: 'Kyoshi Island', note: 'The Kyoshi Warriors; Suki and Sokka.', src: ep(1, 4, 'The Warriors of Kyoshi') },
				{ name: 'Omashu', note: 'King Bumi, Aang\u2019s old friend, sets him three tests.', src: ep(1, 5, 'The King of Omashu') },
				{ name: 'Haru\u2019s village', note: 'Katara frees the earthbenders from the prison rig.', src: ep(1, 6, 'Imprisoned') },
				{ name: 'Senlin Village', note: 'Aang calms the spirit Hei Bai and visits the Spirit World.', src: ep(1, 7, 'Winter Solstice, Part 1') },
				{ name: 'Crescent Island', t: 99.1, note: 'Into the Fire Nation for the solstice; Roku warns of Sozin\u2019s Comet.', src: ep(1, 8, 'Winter Solstice, Part 2') },
				{ name: 'Jet\u2019s hideout', note: 'Jet\u2019s Freedom Fighters, and his plan to drown a town.', src: ep(1, 10, 'Jet') },
				{ name: 'The Great Divide', note: 'A canyon and two feuding tribes.', src: ep(1, 11, 'The Great Divide') },
				{ name: 'Pohuai Stronghold', note: 'Aang is taken by Zhao and freed by the Blue Spirit.', src: ep(1, 13, 'The Blue Spirit') },
				{ name: 'Makapu Village', note: 'The fortuneteller and the volcano.', src: ep(1, 14, 'The Fortuneteller') },
				{ name: 'Northern Air Temple', note: 'The Mechanist\u2019s people and their balloons.', src: ep(1, 17, 'The Northern Air Temple') },
				{ name: 'Northern Water Tribe', note: 'Aang and Katara learn from Master Pakku; the siege, and the Ocean Spirit\u2019s answer.', src: ep(1, 18, 'The Waterbending Master') }
			],
			{ note: 'Book One, after the episode order (Wikipedia list of episodes). Several stops are placed only near where the episodes put them.' }
		),
		journey(
			places,
			'Book Two: Earth, to Ba Sing Se',
			[
				{ name: 'Northern Water Tribe', note: 'They leave the North Pole for the Earth Kingdom to find an earthbending teacher.', src: LIST },
				[58, 17],
				{ name: 'General Fong\u2019s base', note: 'Fong forces the Avatar State on Aang.', src: ep(2, 1, 'The Avatar State') },
				{ name: 'Cave of Two Lovers', note: 'Through the secret tunnel under the mountains.', src: ep(2, 2, 'The Cave of Two Lovers') },
				{ name: 'Omashu', note: 'Omashu has fallen; Bumi will not be rescued.', src: ep(2, 3, 'Return to Omashu') },
				{ name: 'Foggy Swamp', note: 'Appa is pulled down into the swamp; Aang sees a vision of Toph.', src: ep(2, 4, 'The Swamp') },
				{ name: 'Chin Village', note: 'Aang is put on trial for Kyoshi\u2019s crime.', src: ep(2, 5, 'Avatar Day') },
				{ name: 'Gaoling', t: 99.4, note: 'Toph wins the Earth Rumble and runs away to teach Aang.', src: ep(2, 6, 'The Blind Bandit') },
				{ name: 'Abandoned town', note: 'Azula catches up with them; Zuko and Iroh are there too.', src: ep(2, 8, 'The Chase') },
				{ name: 'Misty Palms Oasis', note: 'Professor Zei takes them to the buried library.', src: ep(2, 10, 'The Library') },
				{ name: 'Wan Shi Tong\u2019s library', note: 'They learn of the coming eclipse; sandbenders steal Appa.', src: ep(2, '10\u201311', 'The Library') },
				[62, 29.6],
				{ name: 'Full Moon Bay', note: 'A ferry for refugees, which they cannot take.', src: ep(2, 12, 'The Serpent\u2019s Pass') },
				{ name: 'Serpent\u2019s Pass', note: 'The narrow path past the serpent.', src: ep(2, 12, 'The Serpent\u2019s Pass') },
				{ name: 'Outer Wall', note: 'They stop the Fire Nation\u2019s drill at the outer wall.', src: ep(2, 13, 'The Drill') },
				{ name: 'Lake Laogai', note: 'They find the Dai Li\u2019s base, and Appa.', src: ep(2, 17, 'Lake Laogai') },
				{ name: 'Earth King\u2019s palace', note: 'They tell the Earth King about the war.', src: ep(2, 18, 'The Earth King') },
				{ name: 'Eastern Air Temple', note: 'Aang trains with Guru Pathik and breaks off to save Katara.', src: ep(2, 19, 'The Guru') },
				{ name: 'Ba Sing Se', t: 99.75, note: 'Azula takes the city; Aang is struck down in the catacombs and Katara brings him back.', src: ep(2, 20, 'The Crossroads of Destiny') }
			],
			{ note: 'Book Two, after the episode order.' }
		),
		journey(
			places,
			'Book Three: Fire, into the Fire Nation',
			[
				{ name: 'Ba Sing Se', t: 99.75, note: 'They escape the fallen city with Aang unconscious.', src: ep(2, 20, 'The Crossroads of Destiny') },
				[70, 28],
				[60, 44.6],
				[46, 42],
				[32, 44],
				[20, 43.6],
				{ name: 'Fire Nation school', note: 'Aang wakes on a Fire Nation ship; in disguise he goes to school.', src: ep(3, '1\u20132', 'The Awakening; The Headband') },
				{ name: 'Jang Hui', note: 'Katara as the Painted Lady.', src: ep(3, 3, 'The Painted Lady') },
				{ name: 'Shu Jing', note: 'Sokka trains with Piandao.', src: ep(3, 4, 'Sokka\u2019s Master') },
				{ name: 'Ember Island', note: 'They hide in an abandoned royal house.', src: ep(3, 5, 'The Beach') },
				{ name: 'Roku\u2019s island', note: 'Roku shows Aang how he and Sozin fell out.', src: ep(3, 6, 'The Avatar and the Fire Lord') },
				{ name: 'Fire Fountain City', note: 'Toph and Sokka\u2019s scams, and a bounty hunter on their trail.', src: ep(3, 7, 'The Runaway') },
				{ name: 'Fire Nation capital', note: 'The eclipse invasion fails; Zuko leaves his father.', src: ep(3, '10\u201311', 'The Day of Black Sun') },
				{ name: 'Western Air Temple', t: 99.85, note: 'Zuko joins them and becomes Aang\u2019s teacher.', src: ep(3, 12, 'The Western Air Temple') },
				{ name: 'Sun Warriors\u2019 city', note: 'The dragons Ran and Shaw.', src: ep(3, 13, 'The Firebending Masters') },
				{ name: 'The Boiling Rock', note: 'Sokka and Zuko break out Hakoda and Suki.', src: ep(3, '14\u201315', 'The Boiling Rock') },
				{ name: 'Ember Island', note: 'Back on Ember Island to wait for the comet.', src: ep(3, 17, 'The Ember Island Players') },
				{ name: 'Lion turtle island', t: 99.99, note: 'Aang vanishes to the lion turtle and learns energybending.', src: ep(3, 18, 'Sozin\u2019s Comet, Part 1') },
				{ name: 'Wulong Forest', t: 100, note: 'He fights Ozai and takes his bending away.', src: ep(3, 21, 'Sozin\u2019s Comet, Part 4') },
				{ name: 'Fire Nation capital', t: 100.05, note: 'Zuko is crowned and the war ends.', src: ep(3, 21, 'Sozin\u2019s Comet, Part 4') }
			],
			{ note: 'Book Three, after the episode order. Zuko and Katara\u2019s trip after Yon Rha is left off.' }
		)
	]
};

// ---- Korra\u2019s world, seventy years on -------------------------------------

const KEEP = ['Northern Water Tribe', 'Southern Water Tribe', 'Fire Nation capital', 'Ba Sing Se', 'Omashu', 'Foggy Swamp', 'Kyoshi Island', 'Northern Air Temple', 'Southern Air Temple', 'Eastern Air Temple', 'Western Air Temple'];

const korraMap: DrawnMap = {
	shapes: [...(shapes ?? []), { name: 'Air Temple Island', points: ring(40.6, 21.8, 0.6, 0.45, 8) }],
	features: { ...features, water: [...(features?.water ?? []), { name: 'Yue Bay', kind: 'bay', at: [42.6, 22.8], rank: 3 }] },
	regions: [
		{ name: 'Fire Nation', x: 11, y: 25.4 },
		{ name: 'Earth Kingdom', x: 76, y: 27.4 },
		{ name: 'United Republic', x: 35, y: 14.6 },
		{ name: 'North Pole', x: 56, y: 2.6 },
		{ name: 'South Pole', x: 56, y: 60.4 }
	],
	places: [
		{ name: 'Republic City', kind: 'capital', x: 40.4, y: 20, rank: 1, src: 'The Legend of Korra, Book 1', note: 'Founded by Aang and Zuko on the old colony lands after the war; Korra\u2019s city, seventy years on.', t: 170 },
		{ name: 'Air Temple Island', kind: 'holy', x: 40.6, y: 21.8, rank: 3, src: 'The Legend of Korra, Book 1', note: 'Tenzin\u2019s home in the bay, where Korra learns airbending.', t: 170 },
		{ name: 'Zaofu', kind: 'city', x: 61, y: 37.6, rank: 2, uncertain: true, src: 'The Legend of Korra, Book 3\u20134', note: 'Suyin Beifong\u2019s metal city, later taken over by Kuvira.' },
		...places.filter((p) => KEEP.includes(p.name))
	]
};

export const world: World = {
	title: 'The Four Nations',
	caption:
		'The world of Avatar as the show\u2019s own map draws it: the Fire Nation\u2019s volcanic islands in the west, the great Earth Kingdom to the east with walled Ba Sing Se, and the Water Tribes on the polar ice. Aang\u2019s three books are three journeys, from the South Pole to the North, then to Ba Sing Se, then into the Fire Nation.',
	drawn: map,
	ages: [
		{ name: 'Korra\u2019s world', from: 170, to: 175, caption: 'Seventy years on: Republic City stands on the old colony lands of the north-western arm, and Zaofu in the south.', map: korraMap },
		{ name: 'Aang\u2019s war', from: 99, to: 100, caption: 'The year of the series, from the iceberg to the comet, with Aang\u2019s three journeys.', map }
	]
};
