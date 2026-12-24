import type { World, DrawnMap, Journey, Pt } from './index';

/*
 * Earth follows the world map in Dragon Ball Daizenshuu 4: World Guide
 * (pp. 74\u201375), as listed on Kanzenshuu\u2019s \u201cEarth\u201d page (checked December
 * 2026): a grid of rows A (north) to C (south) and columns 1 (west) to 4
 * (east), here 25 units wide and about 20.7 tall. The book gives each place\u2019s
 * square, not its spot within it, so positions inside a square are this
 * page\u2019s own. The coastline is drawn loosely, and the deserts, forests and
 * snowfields are only where the manga shows them round a named place.
 */
type Places = DrawnMap['places'];
type Stop = NonNullable<Journey['stops']>[number];
const K = (sq: string) => `Kanzenshuu: Earth (Daizenshuu 4 grid ${sq})`;

const places: Places = [
	// A: the north
	{ name: 'Yunzabit Heights', kind: 'nature', x: 10, y: 8, rank: 3, src: K('A-1'), note: 'A bare, cold highland at the top of the world, where Kami found the Dragon Balls\u2019 old home of the Kais.' },
	{ name: 'Buu\u2019s house', kind: 'site', x: 19, y: 13, rank: 3, t: 774.3, src: K('A-1'), note: 'The candy house where Fat Buu lives with Mr. Satan and the puppy Bee.' },
	{ name: 'Central City', kind: 'capital', x: 42, y: 9, rank: 2, src: K('A-2'), note: 'The biggest city in the world, where the King of Earth lives.' },
	{ name: 'Ginger Town', kind: 'town', x: 29, y: 15, rank: 3, t: 763.5, src: K('A-2'), note: 'The first town Cell drains of its people after he comes from the future.' },
	{ name: 'Saiyan battleground', kind: 'battle', x: 34, y: 5, rank: 3, t: 762.8, src: K('A-2') + ' (\u201cGoku and Vegeta\u2019s battleground\u201d)', note: 'Rocky wastes where the Z Fighters face Nappa and Goku fights Vegeta.' },
	{ name: 'Cell Games arena', kind: 'battle', x: 46, y: 16, rank: 2, t: 767.4, src: K('A-2'), note: 'Cell\u2019s ring in the wilderness, where Gohan beats him.' },
	{ name: 'North City', kind: 'city', x: 62, y: 9, rank: 3, src: K('A-3'), note: 'The largest city in the north.' },
	{ name: 'Dr. Gero\u2019s laboratory', kind: 'fortress', x: 68, y: 15, rank: 3, t: 767, src: K('A-3'), note: 'Hidden lab in the mountains where Gero wakes Androids 17 and 18.' },
	{ name: 'East City', kind: 'city', x: 80, y: 9, rank: 2, t: 762.8, src: K('A-4'), note: 'The biggest city in the east; the Saiyans land nearby and Nappa wipes it out.' },
	{ name: 'Raditz\u2019s landing', kind: 'site', x: 76, y: 17, rank: 3, t: 761, src: K('A-4') + ' (\u201cRaditz\u2019s arrival point\u201d)', note: 'Raditz\u2019s pod comes down in a farmer\u2019s field.' },
	{ name: 'Jingle Village', kind: 'village', x: 87, y: 7, rank: 3, t: 750, src: K('A-4'), note: 'A snowbound village held down by the Red Ribbon Army.' },
	{ name: 'Muscle Tower', kind: 'fortress', x: 92, y: 14, rank: 3, t: 750, src: K('A-4'), note: 'General White\u2019s Red Ribbon tower in the snow, where Goku meets Android 8.' },
	// B: the middle
	{ name: 'Karin Tower', kind: 'holy', x: 13, y: 32, rank: 2, t: 750, src: K('B-1') + ' (Karin Holy Land)', note: 'Korin\u2019s tower in the Holy Land forest, where Goku climbs for the sacred water.' },
	{ name: 'Kami\u2019s Lookout', kind: 'holy', x: 13, y: 26.5, rank: 2, src: 'Kanzenshuu: Earth (God\u2019s Temple, over Karin Tower)', note: 'The guardian of Earth\u2019s palace, floating in the sky straight above Karin Tower.' },
	{ name: 'Red Ribbon Army HQ', kind: 'fortress', x: 6, y: 37, rank: 2, t: 750, src: K('B-1'), note: 'The army\u2019s main base, which Goku storms alone.' },
	{ name: 'West City', kind: 'capital', x: 36, y: 30, rank: 1, t: 749, src: K('B-2'), note: 'Bulma\u2019s home and the Capsule Corporation, the world\u2019s most advanced city.' },
	{ name: 'Parsley City', kind: 'city', x: 28, y: 37, rank: 3, src: K('B-2'), note: 'A city in the middle of the world.' },
	{ name: 'Gohan\u2019s training ground', kind: 'nature', x: 45, y: 38, rank: 3, t: 761.5, src: K('B-2'), note: 'The wilds where Piccolo leaves four-year-old Gohan to survive for six months.' },
	{ name: 'Pilaf\u2019s castle', kind: 'fortress', x: 60, y: 29, rank: 2, t: 749.4, src: K('B-3'), note: 'Where Pilaf gathers the Dragon Balls and Oolong spoils his wish.' },
	{ name: 'Rabbit Gang\u2019s town', kind: 'town', x: 70, y: 24, rank: 3, t: 749.5, src: K('B-3'), note: 'Goku sends the Rabbit Boss to the moon.' },
	{ name: 'Diablo Desert', kind: 'nature', x: 66, y: 36, rank: 2, t: 749.2, src: K('B-3') + ' (\u201cYamcha\u2019s hideout\u201d)', note: 'The desert where Yamcha and Puar rob travellers from their hideout.' },
	{ name: 'Mount Paozu', kind: 'nature', x: 81, y: 27, rank: 1, t: 749, src: K('B-4') + ' (Son Goku\u2019s and Son Gohan\u2019s houses)', note: 'Where Grandpa Gohan raises Goku, and later Goku\u2019s family home.' },
	{ name: 'Aru Village', kind: 'village', x: 74, y: 34, rank: 3, t: 749.1, src: K('B-4') + ' (\u201cOolong\u2019s village\u201d)', note: 'The village Oolong terrorises, until Goku catches him.' },
	{ name: 'Satan City', kind: 'city', x: 90, y: 34, rank: 2, t: 774, src: K('B-4'), note: 'Mr. Satan\u2019s town, where Gohan goes to high school.' },
	{ name: 'Pirate cave', kind: 'site', x: 95, y: 39, rank: 3, t: 750, src: K('B-4') + ' (\u201cPirates\u2019 cave\u201d)', note: 'A sea cave of pirate treasure, raced for against the Red Ribbon Army.' },
	// C: the south and the islands
	{ name: 'Namu\u2019s village', kind: 'village', x: 9, y: 49, rank: 3, t: 750, src: K('C-1'), note: 'Namu\u2019s drought-stricken village, the reason he enters the tournament.' },
	{ name: 'Fortuneteller Baba\u2019s palace', kind: 'holy', x: 18, y: 52, rank: 3, t: 750, src: K('C-1'), note: 'Baba\u2019s palace, where Goku fights her five warriors and meets his dead grandfather.' },
	{ name: 'South City', kind: 'city', x: 37, y: 52, rank: 3, src: K('C-2'), note: 'The southernmost of the big cities.' },
	{ name: 'Android 19 battleground', kind: 'battle', x: 42, y: 57, rank: 3, t: 767, src: K('C-2'), note: 'An island town where Androids 19 and 20 attack and Goku\u2019s heart gives out.' },
	{ name: 'Mount Frypan', kind: 'nature', x: 55.5, y: 48, rank: 2, t: 749.3, src: K('C-3'), note: 'The Ox-King\u2019s mountain castle, ringed by fire; home of Chi-Chi.' },
	{ name: 'Papaya Island', kind: 'holy', x: 62, y: 55, rank: 1, t: 756, src: K('C-3'), note: 'Home of the World Martial Arts Tournament, where Goku fights Jackie Chun, Tien, Piccolo, and later meets Uub.' },
	{ name: 'Kame House', kind: 'site', x: 80, y: 53.5, rank: 1, t: 750, src: K('C-4'), note: 'Master Roshi\u2019s house on a tiny southern island, where Goku and Krillin train.' },
	{ name: 'Penguin Village', kind: 'village', x: 92, y: 48, rank: 3, src: K('C-4'), note: 'Arale\u2019s village from Dr. Slump, on a warm island of endless summer.' }
];

const where = (n: string): Pt => {
	const p = places.find((q) => q.name === n);
	if (!p) throw new Error(`dragonball map: no place called ${n}`);
	return [p.x, p.y];
};

function journey(name: string, legs: (Pt | { name: string; t?: number; note: string; src: string; at?: Pt })[], extra: Partial<Journey> = {}): Journey {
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

const earth: DrawnMap = {
	shapes: [
		{ name: 'The main continent', points: [[2, 4], [20, 2], [45, 3], [70, 2], [96, 4], [98, 18], [97, 38], [88, 42], [74, 43], [62, 41], [52, 42], [46, 48], [34, 56], [18, 58], [6, 55], [2, 44], [1, 24]] },
		{ name: 'Frypan', points: [[52, 46.5], [56, 45], [59.5, 46.5], [59, 50], [55, 51], [52, 49.5]] },
		{ name: 'Papaya Island', points: [[58.5, 53], [62, 51.5], [66, 53], [65.5, 57], [61, 58], [58.5, 56]] },
		{ name: 'Android 19 island', points: [[39.5, 56], [43, 55], [45, 57], [43.5, 59], [40, 58.6]] },
		{ name: 'Kame House island', points: [[78.5, 52.5], [80.5, 51.8], [82, 53], [81, 55], [79, 55]] },
		{ name: 'Penguin Village island', points: [[88.5, 46], [93, 44.5], [96.5, 46.5], [96, 50.5], [91, 51.5], [88.5, 49.5]] }
	],
	regions: [
		{ name: 'North West (A-1)', x: 12.5, y: 19 },
		{ name: 'North Central (A-2)', x: 37.5, y: 19.5 },
		{ name: 'North East (A-4)', x: 87.5, y: 20.5 },
		{ name: 'Central West (B-1)', x: 12.5, y: 40.5 },
		{ name: 'Center (B-2)', x: 37.5, y: 41.5 },
		{ name: 'Central East (B-4)', x: 87.5, y: 41 },
		{ name: 'South West (C-1)', x: 12.5, y: 56 },
		{ name: 'South Islands (C-3)', x: 62.5, y: 61 },
		{ name: 'South East Islands (C-4)', x: 86, y: 59.5 }
	],
	features: {
		water: [
			{ name: 'Southern sea', kind: 'sea', at: [72, 49], rank: 2 },
			{ name: 'Northern sea', kind: 'sea', at: [50, 0.8], rank: 3 }
		],
		ranges: [
			{ name: 'Mount Paozu', points: [[77, 24], [80, 25.5], [84, 25], [86.5, 27]], rank: 2 },
			{ name: 'Yunzabit Heights', points: [[5, 6], [9, 10], [14, 8.5]], rank: 3, hills: true },
			{ name: 'Mountains round Gero\u2019s lab', points: [[64.5, 13], [68, 12.5], [71.5, 14]], rank: 3 }
		],
		biomes: [
			{ kind: 'desert', name: 'Diablo Desert', rank: 2, points: [[61, 33.5], [66, 32], [71, 34], [70.5, 38.5], [65, 39.5], [60.5, 37.5]] },
			{ kind: 'forest', name: 'Karin Holy Land', rank: 3, points: [[9, 29], [14, 27.5], [18, 30], [17.5, 35.5], [12, 36.5], [8.5, 33.5]] },
			{ kind: 'ice', name: 'Northern snowfields', rank: 3, points: [[83, 3.5], [96, 4.5], [97.5, 16], [88, 18], [82.5, 12]] },
			{ kind: 'volcanic', name: 'Fire Mountain', rank: 3, points: [[53.5, 47], [56, 46], [58.5, 47.5], [57.5, 49.5], [54.5, 49.8]] }
		]
	},
	places,
	routes: [
		journey(
			'The first Dragon Ball hunt',
			[
				{ name: 'Mount Paozu', t: 749, note: 'Bulma\u2019s car nearly runs Goku over; he has the four-star ball, his grandfather\u2019s keepsake, and comes along.', src: 'Dragon Ball, vol. 1' },
				{ name: 'Turtle Hermit\u2019s shore', at: [83, 42.6], t: 749.05, note: 'Goku carries a lost sea turtle back to the sea; Master Roshi gives him the Flying Nimbus and Bulma the three-star ball. Which beach is not shown.', src: 'Dragon Ball, vol. 1' },
				{ name: 'Aru Village', t: 749.1, note: 'Goku beats the shape-shifter Oolong, who joins them.', src: 'Dragon Ball, vol. 1' },
				{ name: 'Diablo Desert', t: 749.2, note: 'Yamcha attacks them for their capsules, then trails them, wanting the wish for himself.', src: 'Dragon Ball, vol. 1' },
				{ name: 'Mount Frypan', t: 749.3, note: 'The Ox-King\u2019s castle is on fire with a Dragon Ball inside; Goku meets Chi-Chi.', src: 'Dragon Ball, vol. 1\u20132' },
				{ name: 'Kame House', t: 749.32, note: 'Goku and Chi-Chi fly on the Nimbus to fetch Roshi\u2019s Bansho Fan.', src: 'Dragon Ball, vol. 1\u20132' },
				{ name: 'Mount Frypan', t: 749.34, note: 'Roshi puts out the fire with his first Kamehameha, and the mountain with it.', src: 'Dragon Ball, vol. 1\u20132' },
				{ name: 'Pilaf\u2019s castle', t: 749.4, note: 'Pilaf takes the seven balls and calls Shenron, but Oolong wishes first, for a pair of panties.', src: 'Dragon Ball, vol. 2' }
			],
			{ note: 'Goku\u2019s first journey with Bulma, in Age 749; the spots inside each grid square are this page\u2019s own.' }
		)
	]
};

export const world: World = {
	title: 'Earth, and the Other World beyond it',
	caption:
		'Goku\u2019s Earth is one big continent with warm islands to the south, divided on the official map into squares from A-1 in the north-west to C-4 in the south-east; each place sits in its own square. Above and beyond it, the dead check in with King Yemma, and the gods called Kais watch over the universe from their planets.',
	drawn: earth,
	diagram: {
		layers: ['Kais', 'Grand Kai', 'Other World', 'Living', 'Hell'],
		places: [
			{ id: 'sacred', name: 'Sacred World of the Kai', x: 40, y: 4, weight: 2, gloss: 'Home of the Supreme Kai, at the top of the universe' },
			{ id: 'beerus', name: 'Beerus\u2019s planet', x: 72, y: 4, weight: 3, gloss: 'Home of the god of destruction' },
			{ id: 'grandkai', name: 'Grand Kai\u2019s planet', x: 52, y: 16.5, weight: 2, gloss: 'Where great fighters live on after death' },
			{ id: 'yemma', name: 'King Yemma\u2019s palace', x: 34, y: 29, weight: 1, gloss: 'Where every soul is judged' },
			{ id: 'kingkai', name: 'King Kai\u2019s planet', x: 72, y: 29, weight: 2, gloss: 'A tiny planet with heavy gravity, for training' },
			{ id: 'lookout', name: 'Kami\u2019s Lookout', x: 26, y: 37, weight: 3, gloss: 'Earth\u2019s guardian, high above the clouds' },
			{ id: 'earth', name: 'Earth', x: 30, y: 41.5, weight: 1, gloss: 'Goku\u2019s home, and where the Dragon Balls are' },
			{ id: 'namek', name: 'Namek', x: 58, y: 41.5, weight: 2, gloss: 'The Namekians\u2019 world, with Dragon Balls of its own' },
			{ id: 'vegeta', name: 'Planet Vegeta', x: 80, y: 41.5, weight: 3, gloss: 'The Saiyans\u2019 home, destroyed by Frieza' },
			{ id: 'hell', name: 'Hell', x: 50, y: 56, weight: 2, gloss: 'Where the wicked are sent' }
		],
		links: [
			{ a: 'yemma', b: 'kingkai', label: 'Snake Way' },
			{ a: 'kingkai', b: 'grandkai' },
			{ a: 'earth', b: 'yemma', dashed: true },
			{ a: 'yemma', b: 'hell', dashed: true },
			{ a: 'earth', b: 'namek', label: 'by spaceship', dashed: true }
		]
	}
};
