import type { World, DrawnMap, Journey, Pt } from './index';

type Places = DrawnMap['places'];
type Stop = NonNullable<Journey['stops']>[number];

/*
 * Laid out after the series\u2019 own map of the shinobi world (the databook map,
 * as redrawn on Narutopedia\u2019s Five Great Shinobi Countries page), drawn again
 * by hand in our own coarse lines. Board x is the fraction across that map
 * times 100; board y is the fraction down it times 62.
 *
 * Earth fills the north-west and Wind the south-west, with the small lands of
 * Stone, Grass, Rain and Rivers between them and Fire. A northern sea cuts in
 * from the top, split by a peninsula (the Mountains\u2019 Graveyard) between
 * Waterfalls and Sound. Lightning is a broad arm in the north-east, joined to
 * the mainland only by the Land of Frost. Water is an archipelago across an
 * eastern sea, with a long double island between it and Fire, and the old
 * Whirlpool island just off Fire\u2019s east coast. The seas have no names in
 * the series, so none are given.
 *
 * Where sources disagree:
 * - The Land of Waves. The map marks it with a question mark in a southern bay
 *   and draws no island there; Narutopedia cites TV Tokyo\u2019s site for Waves
 *   lying on the former Whirlpool island, south-east of Konoha. We follow the
 *   map and draw a small island in the bay, marked uncertain.
 * - The Land of Iron is not on the map. It is set on the northern peninsula
 *   as a guess, and marked uncertain.
 * - Places the map does not fix (the post town, the toads\u2019 mountain, the
 *   Uchiha hideout) stay marked uncertain.
 */
const MAP = 'Naruto, the shinobi world map (Kishimoto; databooks and anime)';
const WIKI = (page: string) => `https://naruto.fandom.com/wiki/${page}`;
const ch = (n: string) => `Naruto, ch. ${n}`;

/** A journey from its halts in story order; named halts are looked up on the map. */
function journey(
	places: Places,
	name: string,
	legs: (Pt | { name: string; t?: number; note?: string; at?: Pt; src?: string })[],
	extra: Partial<Journey> = {}
): Journey {
	const where = (n: string): Pt => {
		const p = places.find((q) => q.name === n);
		if (!p) throw new Error(`naruto map: no place called ${n}`);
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

const places: Places = [
	// Land of Fire
	{ name: 'Konohagakure', kind: 'capital', x: 42.3, y: 39.1, rank: 1, src: MAP, note: 'The Hidden Leaf, Naruto\u2019s village; flattened by Pain and saved when Naruto talks him down.', t: 16.3 },
	{ name: 'Hokage Rock', kind: 'nature', x: 42.7, y: 38, rank: 3, src: ch('1'), note: 'The cliff over the village carved with the Hokage\u2019s faces, which Naruto paints in the first chapter.', t: 12 },
	{ name: 'Forest of Death', kind: 'nature', x: 44.7, y: 37.5, rank: 3, src: ch('45\u201390'), note: 'Training Ground 44, the second stage of the Ch\u016bnin Exam; Orochimaru bites Sasuke and leaves the curse mark.', t: 12.8 },
	{ name: 'Ch\u016bnin Exam arena', kind: 'site', x: 41.1, y: 39.9, rank: 3, src: ch('100\u2013138'), note: 'The finals stadium; Naruto beats Neji, Sand and Sound attack, and the Third Hokage dies fighting Orochimaru.' },
	{ name: 'Post town', kind: 'town', x: 40.6, y: 41.6, rank: 3, uncertain: true, src: ch('142\u2013147'), note: 'An inn town where Itachi and Kisame come for Naruto and Jiraiya drives them off.' },
	{ name: 'Tanzaku Town', kind: 'town', x: 39.3, y: 41.3, rank: 2, src: `${MAP}; ${ch('148\u2013171')}`, note: 'A gambling town where Jiraiya and Naruto find Tsunade; Naruto masters the Rasengan and Tsunade fights Orochimaru outside it.', t: 12.7 },
	{ name: 'Mount My\u014dboku', kind: 'holy', x: 49, y: 46, rank: 3, uncertain: true, src: ch('409\u2013414'), note: 'The hidden home of the toads, where Naruto learns sage mode; no map gives its place.' },
	{ name: 'Valley of the End', kind: 'battle', x: 45.6, y: 30.7, rank: 1, src: `${MAP}; ${ch('199\u2013234')}`, note: 'Statues of Hashirama and Madara at a waterfall on the border; Naruto fails to bring Sasuke back, and years later they fight here once more.', t: 13 },

	// Land of Waves, in the southern bay
	{ name: 'Great Naruto Bridge', kind: 'site', x: 44, y: 55.6, rank: 2, src: `${MAP}; ${ch('9\u201333')}`, note: 'Tazuna\u2019s bridge from the Land of Waves to the mainland; Team 7\u2019s first real fight, against Zabuza and Haku, and named for Naruto after.', t: 12.05 },
	{ name: 'Tazuna\u2019s house', kind: 'village', x: 47, y: 57.2, rank: 3, uncertain: true, src: ch('14\u201321'), note: 'The bridge-builder\u2019s home on the island, where Kakashi recovers and the team trains on trees.', t: 12.05 },

	// The small lands between
	{ name: 'Amegakure', kind: 'city', x: 27.3, y: 38.4, rank: 1, src: MAP, note: 'The Hidden Rain, a city of towers under endless rain; Pain\u2019s village and the Akatsuki\u2019s base, where Jiraiya dies.', t: 16 },
	{ name: 'Kusagakure', kind: 'town', x: 28.6, y: 33.8, rank: 3, src: MAP, note: 'The Hidden Grass, a small village between the great nations.' },
	{ name: 'Kannabi Bridge', kind: 'battle', x: 30.7, y: 30.9, rank: 3, src: `${MAP}; ${ch('239\u2013244')}`, note: 'In the Land of Grass in the Third Great Ninja War; Obito is crushed by a rock and gives Kakashi his eye.', t: -1.2 },
	{ name: 'Tenchi Bridge', kind: 'battle', x: 30.8, y: 33.5, rank: 3, src: `${MAP}; ${WIKI('Tenchi_Bridge')}`, note: 'A bridge over a deep ravine in the Land of Grass; Team Yamato\u2019s meeting with Sasori\u2019s spy turns into a fight with Orochimaru, and the bridge falls.' },
	{ name: 'Takigakure', kind: 'town', x: 34.8, y: 24.8, rank: 3, src: MAP, note: 'The Hidden Waterfall, home of the Seven-Tails\u2019 host.' },
	{ name: 'Mountains\u2019 Graveyard', kind: 'site', x: 47.3, y: 14.8, rank: 3, src: `${MAP}; ${WIKI('Mountains%27_Graveyard')}`, note: 'Wooded mountains strewn with the bones of giant beasts, the northmost land between Waterfalls and Sound; Madara\u2019s hideout lies beneath, where he saves Obito.' },
	{ name: 'Otogakure', kind: 'town', x: 46.1, y: 27.3, rank: 2, src: `${MAP}; ${ch('234\u2013238')}`, note: 'The Hidden Sound in the Land of Rice Fields, Orochimaru\u2019s village; Sasuke goes to him for power.' },
	{ name: 'Yugakure', kind: 'town', x: 50.7, y: 27.5, rank: 3, src: MAP, note: 'The hot-spring village of the Land of Hot Water, Hidan\u2019s home.' },
	{ name: 'Hot springs', kind: 'nature', x: 54.9, y: 31.8, rank: 3, src: `${MAP}; ${WIKI('Land_of_Hot_Water')}`, note: 'The hot-spring mark of the Land of Hot Water, a peaceful land of spa towns.' },
	{ name: 'Shimogakure', kind: 'town', x: 55.9, y: 25, rank: 3, src: `${MAP}; ${WIKI('Land_of_Frost')}`, note: 'The Hidden Frost, in the narrow Land of Frost between Hot Water and Lightning; its people are moved to Konoha in the Fourth War.' },
	{ name: 'Tanigakure', kind: 'village', x: 34.7, y: 50.5, rank: 3, src: MAP, note: 'The Hidden Valley, a small village in the Land of Rivers.' },
	{ name: 'Akatsuki hideout', kind: 'fortress', x: 32.9, y: 48, rank: 3, src: `${MAP}; ${ch('260\u2013280')}`, note: 'A cave in the Land of Rivers sealed with a boulder, where the Akatsuki draw the One-Tail out of Gaara.', t: 15.5 },
	{ name: 'Uchiha hideout', kind: 'ruin', x: 41, y: 26.6, rank: 3, uncertain: true, src: ch('385\u2013394'), note: 'An old Uchiha base where Sasuke fights Itachi and Itachi dies smiling.', t: 16 },
	{ name: 'Uzushiogakure', kind: 'ruin', x: 63.3, y: 44.3, rank: 3, src: MAP, note: 'The ruined Whirlpool village of the Uzumaki clan, Naruto\u2019s mother\u2019s people.' },

	// The five great nations
	{ name: 'Sunagakure', kind: 'capital', x: 20.3, y: 52.6, rank: 1, src: MAP, note: 'The Hidden Sand behind its desert cliffs; Gaara becomes Kazekage and is taken by the Akatsuki.', t: 15.5 },
	{ name: 'Iwagakure', kind: 'capital', x: 27, y: 19.7, rank: 1, src: MAP, note: 'The Hidden Stone among rock pillars, ruled by the Tsuchikage, an old enemy of Konoha.' },
	{ name: 'Kumogakure', kind: 'capital', x: 70.9, y: 18.6, rank: 1, src: MAP, note: 'The Hidden Cloud on the mountain peaks of the northern peninsula, ruled by the Raikage.' },
	{ name: 'Kirigakure', kind: 'capital', x: 82.5, y: 45.9, rank: 1, src: MAP, note: 'The Hidden Mist on the islands, once called the Bloody Mist for its cruel exams; Zabuza and Haku came from here.' },
	{ name: 'Land of Iron', kind: 'realm', x: 46.8, y: 11.4, rank: 2, uncertain: true, src: ch('454\u2013480'), note: 'A cold neutral land of samurai; the Five Kage meet here, Sasuke breaks in, and the Fourth War is declared.', t: 16.5 },
	{ name: 'Island Turtle', kind: 'nature', x: 78.9, y: 25, rank: 3, uncertain: true, src: `${MAP}; ${ch('493\u2013499')}`, note: 'A giant turtle that swims off the Land of Lightning; Naruto meets his mother inside the seal here.', t: 16.8 }
];

// Fire\u2019s land border, from the southern bay round by the west and north to
// the east coast; then its coast, round the south-east and back to the bay.
const fireBorder: Pt[] = [[39.7, 57.2], [39.7, 52], [38.7, 49.2], [34.7, 44.3], [31.7, 40.4], [32.3, 38.3], [32, 36.6], [31.3, 33], [32.7, 28.8], [39.3, 29.5], [42.7, 28.8], [49, 30.2], [53.3, 30.6], [56, 32.4], [59.3, 33.7]];
const fireCoast: Pt[] = [[62.7, 34.4], [64, 36.5], [62, 38.3], [60, 39.4], [60.3, 42.2], [59.3, 45], [58.7, 49.2], [62, 49.2], [66.7, 48.5], [71.3, 48.8], [71.3, 50.6], [66.7, 52], [61.7, 53.8], [60.7, 56.2], [58.7, 59], [57.7, 63], [52.7, 63], [52.3, 58.3], [52.7, 55.5], [50.7, 53.4], [46.7, 53.2], [43.3, 54.1], [41, 56.2]];
const fire: Pt[] = [...fireBorder, ...fireCoast];

const map: DrawnMap = {
	shapes: [
		{
			// The mainland, with Lightning joined at Frost; clockwise from the north-west corner.
			name: 'The continent',
			points: [
				[-1, -1], [27.9, -1], [28.7, 2.1], [29.3, 6.7], [28, 10.5], [29.7, 13.7], [30.3, 15.8], [32.7, 14.9], [35.3, 15.1], [35.9, 16.5], [34.1, 17.6], [33.7, 18.8],
				[37.3, 19], [40, 18.6], [42.7, 15.1], [43.3, 13.7], [46, 12], [47.3, 10.5], [49.3, 11.6], [51, 13.4], [50.7, 16.2], [49.3, 18.6], [46.7, 20.4], [46, 22.5], [46.7, 23.4],
				[50.7, 23.2], [51.3, 21.8], [55.3, 21.4], [58, 21.1], [60, 20.4], [61.7, 18.6], [64.7, 14.1], [67.3, 7.7], [69.3, 4.2], [70.7, -1],
				[87.7, -1], [86, 2.8], [84, 7.7], [83.3, 10.5], [84.7, 14.1], [84, 19.7], [82, 23.2], [78.7, 22.8], [77.3, 24.2], [71.3, 23.9], [68.7, 27.1], [65.3, 26], [59.3, 26.7], [56, 28.1],
				[56.7, 30.9], [59.3, 33.7], ...fireCoast,
				[38, 58], [34.7, 59.7], [32.3, 63], [-1, 63]
			]
		},
		{ name: 'Land of Waves', points: [[44.8, 56.6], [46.6, 55.8], [48.4, 56.4], [48.6, 57.8], [46.8, 58.8], [45, 58.2]] },
		{ name: 'Land of Whirlpools', points: [[62.2, 44.2], [63.4, 43.3], [64.4, 43.9], [64, 45.4], [62.6, 45.8]] },
		{ name: 'Island Turtle', points: [[78.3, 24.6], [79.3, 24.4], [79.6, 25.3], [78.6, 25.6]] },
		{ name: 'The long islands', points: [[70, 34.4], [71.3, 30.2], [74, 28.8], [77, 28.5], [76.7, 30.2], [74, 33], [71.3, 34.8]] },
		{ name: 'The long islands', points: [[66.7, 39.6], [67.6, 36.8], [69.4, 34.9], [70.6, 35.1], [69, 37.8], [67.4, 40]] },
		{ name: 'Land of Water', points: [[81, 42.2], [86, 40.8], [89, 42.9], [89.3, 47.1], [86.7, 50.6], [82.7, 50.2], [80.7, 47.1]] },
		{ name: 'Land of Water', points: [[77.6, 39.6], [79.6, 39], [80.3, 41], [79.4, 42.9], [77.8, 42.4], [77.3, 40.8]] },
		{ name: 'Land of Water', points: [[83.2, 37.8], [85, 37.2], [86.3, 38.2], [85.6, 39.9], [83.6, 40]] },
		{ name: 'Land of Water', points: [[87.6, 36], [89.4, 35.5], [90.3, 37.4], [90.7, 40.6], [89.4, 42.2], [88, 41], [87.4, 38.4]] },
		{ name: 'Land of Water', points: [[90, 44.8], [91.6, 44.3], [92, 46.4], [91, 47.8], [89.8, 47]] },
		{ name: 'Land of Water', points: [[75.3, 46.8], [77.2, 46], [78.3, 47.4], [77.6, 49.2], [75.6, 49]] },
		{ name: 'Land of Water', points: [[73.2, 49.8], [74.6, 49.2], [75, 50.6], [73.8, 51.3]] },
		{ name: 'Land of Water', points: [[75.3, 51], [77.4, 50.2], [78, 52], [77, 53.8], [75.4, 53.2]] },
		{ name: 'Land of Water', points: [[80.2, 50.2], [81.8, 49.5], [83, 50.6], [82.2, 52], [80.6, 51.7]] },
		{ name: 'Land of Water', points: [[84.1, 52.1], [85, 51.7], [85.3, 52.9], [84.4, 53.4]] },
		{ name: 'Land of Water', points: [[87.2, 50.8], [89, 50.2], [89.7, 51.8], [88.8, 53.4], [87.4, 52.8]] },
		{ name: 'Land of Water', points: [[84.1, 54.8], [84.9, 54.5], [85, 55.8], [84.2, 56.2]] },
		{ name: 'Land of Water', points: [[90.4, 54.6], [92.6, 53], [94, 54.4], [93.4, 56.8], [91.4, 58], [90.2, 56.6]] },
		{ name: 'Land of Water', points: [[73.4, 55.6], [75.6, 54.1], [77.6, 55.2], [78.7, 58.4], [78.2, 63], [73.6, 63], [73, 59]] },
		{ name: 'Eastern shores', points: [[101, 15.6], [98.4, 17.8], [95.6, 20.2], [92, 22.4], [90.7, 24.6], [91.6, 27.2], [94, 29.5], [97.4, 28.8], [101, 28.6]] },
		{ name: 'Eastern shores', points: [[101, 37.6], [98, 40.2], [95.4, 43.6], [93, 47.6], [92.2, 50.6], [94.6, 51.3], [97.6, 48.6], [101, 45.2]] }
	],
	features: {
		biomes: [
			{ kind: 'forest', points: fire },
			{ kind: 'mountain', points: [[-1, -1], [27.9, -1], [28.7, 2.1], [29.3, 6.7], [28, 10.5], [29.7, 13.7], [30.3, 15.8], [32.7, 14.9], [35.3, 15.1], [35.9, 16.5], [34.1, 17.6], [33.7, 18.8], [33, 23.2], [32.7, 28.8], [30.7, 29.2], [27, 31.3], [23, 33], [20, 32.2], [15, 32.7], [12.7, 28.5], [6, 28.7], [-1, 28.5]] },
			{ kind: 'steppe', points: [[-1, 28.5], [6, 28.7], [12.7, 28.5], [15, 32.7], [10, 32.3], [4, 34.1], [-1, 33]] },
			{ kind: 'desert', points: [[-1, 33], [4, 34.1], [10, 32.3], [15, 32.7], [14.3, 35.1], [16.7, 36.5], [20, 38.3], [23.3, 39], [28.7, 41.5], [29.3, 45.7], [30.7, 49.2], [30.3, 55.5], [31.3, 59], [32, 63], [-1, 63]] },
			{ kind: 'scrub', points: [[15, 32.7], [20, 32.2], [23, 33], [23.3, 39], [20, 38.3], [16.7, 36.5], [14.3, 35.1]] },
			{ kind: 'grassland', points: [[27, 31.3], [30.7, 29.2], [32.7, 28.8], [31.3, 33], [32, 36.6], [29.5, 35.6], [27, 35.1], [26.6, 33.4]] },
			{ kind: 'marsh', points: [[23, 33], [27, 31.3], [26.6, 33.4], [27, 35.1], [29.5, 35.6], [32, 36.6], [32.3, 38.3], [31.7, 40.4], [28.7, 41.5], [23.3, 39]] },
			{ kind: 'grassland', points: [[28.7, 41.5], [31.7, 40.4], [34.7, 44.3], [38.7, 49.2], [39.7, 52], [39.7, 57.2], [38, 58], [34.7, 59.7], [32.3, 63], [32, 63], [31.3, 59], [30.3, 55.5], [30.7, 49.2], [29.3, 45.7]] },
			{ kind: 'woodland', points: [[33.7, 18.8], [37.3, 19], [39.4, 18.8], [39, 23.2], [39.3, 29.5], [32.7, 28.8], [33, 23.2]] },
			{ kind: 'mountain', points: [[39.4, 18.8], [40, 18.6], [42.7, 15.1], [43.3, 13.7], [46, 12], [47.3, 10.5], [49.3, 11.6], [51, 13.4], [50.7, 16.2], [49.3, 18.6], [46.7, 20.4], [46, 22.5], [46.7, 23.4], [42.7, 24.4], [42.7, 28.8], [39.3, 29.5], [39, 23.2]] },
			{ kind: 'farmland', points: [[42.7, 24.4], [46.7, 23.4], [48.7, 23.3], [48.4, 26.5], [49, 30.2], [42.7, 28.8]] },
			{ kind: 'scrub', points: [[48.7, 23.3], [50.7, 23.2], [51.2, 22.6], [52, 25.5], [53.3, 28.1], [56, 28.4], [56.7, 30.9], [59.3, 33.7], [56, 32.4], [53.3, 30.6], [49, 30.2], [48.4, 26.5]] },
			{ kind: 'tundra', points: [[51.2, 22.6], [51.3, 21.8], [55.3, 21.4], [58, 21.1], [58.4, 21], [58.6, 24], [59.3, 26.7], [56, 28.1], [53.3, 28.1], [52, 25.5]] },
			{ kind: 'mountain', points: [[58.4, 21], [60, 20.4], [61.7, 18.6], [64.7, 14.1], [67.3, 7.7], [69.3, 4.2], [70.7, -1], [87.7, -1], [86, 2.8], [84, 7.7], [83.3, 10.5], [84.7, 14.1], [84, 19.7], [82, 23.2], [78.7, 22.8], [77.3, 24.2], [71.3, 23.9], [68.7, 27.1], [65.3, 26], [59.3, 26.7], [58.6, 24]] },
			{ kind: 'woodland', points: [[81, 42.2], [86, 40.8], [89, 42.9], [89.3, 47.1], [86.7, 50.6], [82.7, 50.2], [80.7, 47.1]] },
			{ kind: 'woodland', points: [[70, 34.4], [71.3, 30.2], [74, 28.8], [77, 28.5], [76.7, 30.2], [74, 33], [71.3, 34.8]] },
			{ kind: 'woodland', points: [[66.7, 39.6], [67.6, 36.8], [69.4, 34.9], [70.6, 35.1], [69, 37.8], [67.4, 40]] },
			{ kind: 'jungle', points: [[44.8, 56.6], [46.6, 55.8], [48.4, 56.4], [48.6, 57.8], [46.8, 58.8], [45, 58.2]] }
		],
		rivers: [
			{ name: 'River at the Valley of the End', rank: 3, points: [[45.4, 24.2], [45.5, 28], [45.6, 30.7], [47, 34], [50, 37], [54, 40], [59.6, 43.4]] },
			{ points: [[30.6, 41.6], [32, 46], [33.4, 51], [33.2, 56], [33.4, 61]] },
			{ points: [[35, 45], [36.2, 49], [36.4, 54], [37.2, 58.4]] }
		],
		water: [
			{ name: 'Valley of the End falls', kind: 'river', at: [46.8, 32.2], rank: 3 }
		],
		ranges: [
			{ name: 'Mountains of the Land of Earth', rank: 3, points: [[4, 25], [12, 25.6], [18, 26.4], [24, 27.6], [29, 26]] },
			{ name: 'Mountains of the Land of Lightning', rank: 3, points: [[67, 9], [71, 5], [76, 4], [81, 6]] },
			{ name: 'Cliffs of the Hidden Sand', rank: 3, hills: true, points: [[17.9, 50.6], [19.7, 50.2], [22.3, 51], [22.9, 53.6]] }
		],
		lines: [
			{ name: 'Great Naruto Bridge', kind: 'road', rank: 3, points: [[43.4, 54], [44, 55.6], [45.2, 56.8]] },
			{ name: 'Border of the Land of Fire', kind: 'border', rank: 3, points: fireBorder },
			{ name: 'Border of the Land of Earth', kind: 'border', rank: 3, points: [[-1, 28.5], [6, 28.7], [12.7, 28.5], [15, 32.7], [20, 32.2], [23, 33], [27, 31.3], [30.7, 29.2], [32.7, 28.8], [33, 23.2], [33.7, 18.8]] },
			{ name: 'Border of the Land of Wind', kind: 'border', rank: 3, points: [[-1, 33], [4, 34.1], [10, 32.3], [15, 32.7], [14.3, 35.1], [16.7, 36.5], [20, 38.3], [23.3, 39], [28.7, 41.5], [29.3, 45.7], [30.7, 49.2], [30.3, 55.5], [31.3, 59], [32, 62.4]] },
			{ kind: 'border', rank: 3, points: [[23, 33], [23.3, 39]] },
			{ kind: 'border', rank: 3, points: [[27, 31.3], [26.6, 33.4], [27, 35.1], [29.5, 35.6], [32, 36.6]] },
			{ kind: 'border', rank: 3, points: [[28.7, 41.5], [31.7, 40.4]] },
			{ kind: 'border', rank: 3, points: [[39.4, 18.8], [39, 23.2], [39.3, 29.5]] },
			{ kind: 'border', rank: 3, points: [[42.7, 28.8], [42.7, 24.4], [46.2, 23.4]] },
			{ kind: 'border', rank: 3, points: [[48.7, 23.3], [48.4, 26.5], [49, 30.2]] },
			{ kind: 'border', rank: 3, points: [[51.2, 22.4], [52, 25.5], [53.3, 28.1], [56.2, 28.3]] },
			{ kind: 'border', rank: 3, points: [[58.4, 21], [58.6, 24], [59.3, 26.7]] }
		]
	},
	regions: [
		{ name: 'Land of Fire', x: 51.7, y: 42.2 },
		{ name: 'Land of Wind', x: 11.3, y: 46.4 },
		{ name: 'Land of Earth', x: 14.3, y: 14.1 },
		{ name: 'Land of Lightning', x: 75.7, y: 11.6 },
		{ name: 'Land of Water', x: 80, y: 36.5 },
		{ name: 'Land of Rivers', x: 35, y: 55.4 },
		{ name: 'Land of Rain', x: 26.6, y: 40.6 },
		{ name: 'Land of Grass', x: 29.6, y: 32.2 },
		{ name: 'Land of Stone', x: 19.2, y: 35.6 },
		{ name: 'Land of Waterfalls', x: 36.2, y: 21.4 },
		{ name: 'Land of Sound', x: 45.6, y: 25.8 },
		{ name: 'Land of Hot Water', x: 53.6, y: 29.4 },
		{ name: 'Land of Frost', x: 55.4, y: 23 },
		{ name: 'Land of Waves', x: 47.2, y: 60.2 }
	],
	places,
	routes: [
		journey(
			places,
			'The Land of Waves mission',
			[
				{ name: 'Konohagakure', t: 12.05, note: 'Team 7 takes what is meant to be a simple escort: the bridge-builder Tazuna, home to the Land of Waves.', src: ch('9') },
				[42.8, 44],
				[43.2, 50],
				{ name: 'Crossing to the Land of Waves', at: [43.4, 54], t: 12.05, note: 'The Demon Brothers ambush them on the road; they cross the sea by boat past the unfinished bridge.', src: ch('9\u201313') },
				[45.6, 56.8],
				{ name: 'Tazuna\u2019s house', t: 12.05, note: 'Zabuza attacks on the shore; Kakashi beats him, then the team trains while Kakashi heals.', src: ch('14\u201321') },
				{ name: 'Great Naruto Bridge', t: 12.05, note: 'The fight on the bridge; Haku dies shielding Zabuza, Zabuza dies beside him, and the bridge is named for Naruto.', src: ch('22\u201333') }
			],
			{ note: 'Naruto, chapters 9\u201333.' }
		),
		journey(
			places,
			'The search for Tsunade',
			[
				{ name: 'Konohagakure', note: 'After the Third Hokage\u2019s death Jiraiya takes Naruto to find Tsunade.', src: ch('140') },
				{ name: 'Post town', note: 'Itachi and Kisame come for Naruto at the inn; Jiraiya drives them off.', src: ch('142\u2013147') },
				{ name: 'Tanzaku Town', t: 12.7, note: 'They find Tsunade; Naruto masters the Rasengan and bets his life she will take the hat, and she fights Orochimaru outside the town.', src: ch('148\u2013171') },
				{ name: 'Konohagakure', note: 'Tsunade comes home as the Fifth Hokage.', src: ch('171') }
			],
			{ dashed: true, note: 'Naruto, chapters 140\u2013171. The post town is not on the series\u2019 map; its place is a guess.' }
		),
		journey(
			places,
			'The Sasuke retrieval',
			[
				{ name: 'Konohagakure', t: 13, note: 'Sasuke leaves the village at night with the Sound Four; Shikamaru leads Naruto and four friends after them.', src: ch('183\u2013185') },
				[43.2, 36],
				[44.6, 33],
				{ name: 'Valley of the End', t: 13, note: 'One by one the others stay behind to fight; Naruto catches Sasuke at the valley, loses, and is carried home by Kakashi.', src: ch('199\u2013234') }
			],
			{ note: 'Naruto, chapters 183\u2013234.' }
		)
	]
};

export const world: World = {
	title: 'The shinobi world',
	caption:
		'One continent of many small lands. The five strongest, Fire, Wind, Earth, Lightning and Water, each keep a hidden village of ninja under a Kage, and small lands such as Rain, Grass and Waterfalls lie between them and suffer their wars.',
	drawn: map
};
