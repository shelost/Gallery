import type { World, DrawnMap, Journey, Pt, Biome } from './index';

/*
 * One Piece gives no fixed map positions for most islands. The frame is
 * canon (One Piece Wiki: Blue Planet, Red Line, Grand Line, Calm Belt): the
 * Red Line and the Grand Line cross at right angles and split the sea into
 * four Blues; Paradise runs between the East and South Blues, the New World
 * between the North and West; the Calm Belts line both sides of the Grand
 * Line. The world is round, so this board is centred on Mary Geoise and
 * Fish-Man Island, under the middle Red Line, and Reverse Mountain is at both
 * edges: East and South Blue lie left, North and West Blue right. Islands are set out in the order the Straw Hats
 * reach them, at even spacing, not where they lie; the island fills follow
 * how the manga draws each island. Chapter numbers are from the One Piece
 * Wiki\u2019s Story Arcs page (CC BY-SA), checked December 2026; the Elbaph arc
 * is still running.
 */
type Places = DrawnMap['places'];
type Stop = NonNullable<Journey['stops']>[number];
const OW = (s: string) => `One Piece Wiki: ${s}`;

const P = 29.5; // the two rows of islands inside the Grand Line
const Q = 32.5;
/** Paradise: east from Reverse Mountain at the left edge; the New World: east from Fish-Man Island under the middle Red Line. */
const para = (i: number) => 4.5 + i * 3.2;
const nw = (i: number) => 54 + i * 4.6;

const places: Places = [
	// East Blue, in the order of Luffy\u2019s voyage
	{ name: 'Foosha Village', kind: 'village', x: 43, y: 5, rank: 1, t: 0, src: OW('Foosha Village; Romance Dawn Arc (ch. 1\u20137)'), note: 'Luffy\u2019s home on Dawn Island, where he sets out alone in a rowboat.' },
	{ name: 'Shells Town', kind: 'fortress', x: 37, y: 9.5, rank: 3, t: 0.02, src: OW('Shells Town; Romance Dawn Arc (ch. 1\u20137)'), note: 'Marine base town where Luffy frees Zoro, his first crewmate.' },
	{ name: 'Orange Town', kind: 'town', x: 31, y: 5.5, rank: 3, t: 0.03, src: OW('Orange Town; Orange Town Arc (ch. 8\u201321)'), note: 'Buggy the Clown\u2019s gang holds the town; Nami first joins Luffy here.' },
	{ name: 'Syrup Village', kind: 'village', x: 25, y: 10.5, rank: 3, t: 0.04, src: OW('Syrup Village; Syrup Village Arc (ch. 22\u201341)'), note: 'Usopp\u2019s village; the crew beats Kuro and is given the Going Merry.' },
	{ name: 'Baratie', kind: 'port', x: 19, y: 6.5, rank: 3, t: 0.06, src: OW('Baratie; Baratie Arc (ch. 42\u201368)'), note: 'The floating restaurant where Mihawk cuts Zoro down and Sanji joins.' },
	{ name: 'Arlong Park', kind: 'fortress', x: 13, y: 11.5, rank: 2, t: 0.08, src: OW('Arlong Park; Arlong Park Arc (ch. 69\u201395)'), note: 'Arlong\u2019s fortress over Nami\u2019s home, Cocoyasi Village; Luffy brings it down.' },
	{ name: 'Loguetown', kind: 'town', x: 7, y: 16.5, rank: 2, t: 0.11, src: OW('Loguetown; Loguetown Arc (ch. 96\u2013100)'), note: 'The town of the beginning and the end, where Gol D. Roger was executed; the last port before the Grand Line.' },
	{ name: 'Shimotsuki Village', kind: 'village', x: 38, y: 16, rank: 3, uncertain: true, t: -9, src: OW('Shimotsuki Village'), note: 'Zoro\u2019s home village and dojo in the East Blue; where in the Blue is not shown.' },
	// Paradise
	{ name: 'Reverse Mountain', kind: 'nature', x: 1.4, y: 31, rank: 1, t: 0.12, src: OW('Reverse Mountain; Reverse Mountain Arc (ch. 101\u2013105)'), note: 'The four Blues flow up the Red Line and down into the Grand Line; Laboon the whale waits at its foot.' },
	{ name: 'Whisky Peak', kind: 'town', x: para(0), y: P, rank: 3, t: 0.13, src: OW('Whisky Peak; Whisky Peak Arc (ch. 106\u2013114)'), note: 'A town of bounty hunters on Cactus Island, where the crew meets Vivi.' },
	{ name: 'Little Garden', kind: 'nature', x: para(1), y: Q, rank: 3, t: 0.15, src: OW('Little Garden; Little Garden Arc (ch. 115\u2013129)'), note: 'A prehistoric jungle where two giants have duelled for a century.' },
	{ name: 'Drum Island', kind: 'capital', x: para(2), y: P, rank: 2, t: 0.17, src: OW('Drum Island; Drum Island Arc (ch. 130\u2013154)'), note: 'A winter kingdom of drum-shaped peaks, where Chopper joins.' },
	{ name: 'Alabasta', kind: 'capital', x: para(3), y: Q, rank: 1, t: 0.25, src: OW('Arabasta Kingdom; Arabasta Arc (ch. 155\u2013217)'), note: 'Vivi\u2019s desert kingdom; Luffy beats Crocodile, the rain returns, and Robin joins.' },
	{ name: 'Jaya', kind: 'town', x: para(4), y: P, rank: 3, t: 0.27, src: OW('Jaya; Jaya Arc (ch. 218\u2013236)'), note: 'Half an island, with the pirate town of Mock Town; the Knock Up Stream throws the Merry skyward.' },
	{ name: 'Skypiea', kind: 'holy', x: para(4.4), y: 24.6, rank: 2, t: 0.3, src: OW('Skypiea; Skypiea Arc (ch. 237\u2013302)'), note: 'A sky island in the White Sea of clouds over Jaya, ruled by the god Enel; the other half of Jaya is up here.' },
	{ name: 'Long Ring Long Land', kind: 'nature', x: para(5), y: Q, rank: 3, t: 0.36, src: OW('Long Ring Long Land; Long Ring Long Land Arc (ch. 303\u2013321)'), note: 'Islands joined at low tide, where the Davy Back Fight is played.' },
	{ name: 'Water 7', kind: 'port', x: para(6), y: P, rank: 2, t: 0.4, src: OW('Water 7; Water 7 Arc (ch. 322\u2013374)'), note: 'The shipwrights\u2019 city of canals, where Franky builds the Thousand Sunny.' },
	{ name: 'Enies Lobby', kind: 'fortress', x: para(7), y: Q, rank: 1, t: 0.45, src: OW('Enies Lobby; Enies Lobby Arc (ch. 375\u2013430)'), note: 'The judicial island; Luffy declares war on the World Government to save Robin.' },
	{ name: 'Thriller Bark', kind: 'ruin', x: para(8), y: P, rank: 3, t: 0.48, src: OW('Thriller Bark; Thriller Bark Arc (ch. 442\u2013489)'), note: 'Gecko Moria\u2019s ghost-ship island adrift in the Florian Triangle; Brook joins.' },
	{ name: 'Sabaody Archipelago', kind: 'port', x: para(9), y: Q, rank: 1, t: 0.5, src: OW('Sabaody Archipelago; Sabaody Archipelago Arc (ch. 490\u2013513)'), note: 'Giant mangroves at the foot of the Red Line; Kuma scatters the crew, and they meet again here two years later.' },
	{ name: 'Marineford', kind: 'fortress', x: para(11), y: P, rank: 1, t: 0.58, src: OW('Marineford; Marineford Arc (ch. 550\u2013580)'), note: 'Marine headquarters, where Ace dies and Whitebeard falls.' },
	{ name: 'Amazon Lily', kind: 'capital', x: para(10.3), y: 37.5, rank: 3, t: 0.52, src: OW('Amazon Lily; Amazon Lily Arc (ch. 514\u2013524)'), note: 'The island of women in the Calm Belt, where Kuma sends Luffy.' },
	{ name: 'Impel Down', kind: 'fortress', x: para(8.2), y: 37.5, rank: 2, t: 0.55, src: OW('Impel Down; Impel Down Arc (ch. 525\u2013549)'), note: 'The great prison below the sea in the Calm Belt; Luffy breaks in for Ace.' },
	{ name: 'Mary Geoise', kind: 'capital', x: 50, y: 26, rank: 2, t: 2.85, src: OW('Mary Geoise; Levely Arc (ch. 903\u2013908)'), note: 'The World Nobles\u2019 holy land on top of the Red Line, where the kings meet at the Levely.' },
	// New World, entered under the Red Line through Fish-Man Island
	{ name: 'Fish-Man Island', kind: 'capital', x: nw(0), y: Q, rank: 1, t: 2.61, src: OW('Fish-Man Island; Fish-Man Island Arc (ch. 603\u2013653)'), note: 'The kingdom ten thousand metres down, beneath the Red Line, under a bubble of air.' },
	{ name: 'Punk Hazard', kind: 'ruin', x: nw(1), y: P, rank: 3, t: 2.62, src: OW('Punk Hazard; Punk Hazard Arc (ch. 654\u2013699)'), note: 'Half fire, half ice; Luffy and Law form their alliance.' },
	{ name: 'Dressrosa', kind: 'capital', x: nw(2), y: Q, rank: 1, t: 2.75, src: OW('Dressrosa; Dressrosa Arc (ch. 700\u2013801)'), note: 'Doflamingo\u2019s kingdom of toys and fighting; Luffy and Law topple him.' },
	{ name: 'Zou', kind: 'town', x: nw(3), y: P, rank: 3, t: 2.78, src: OW('Zou; Zou Arc (ch. 802\u2013824)'), note: 'The minks\u2019 forest on the back of a giant elephant walking the sea.' },
	{ name: 'Whole Cake Island', kind: 'capital', x: nw(4), y: Q, rank: 2, t: 2.8, src: OW('Whole Cake Island; Whole Cake Island Arc (ch. 825\u2013902)'), note: 'Big Mom\u2019s island of sweets in Totto Land, where the crew fetches Sanji back.' },
	{ name: 'Wano', kind: 'capital', x: nw(5), y: P, rank: 1, t: 2.92, src: OW('Wano Country; Wano Country Arc (ch. 909\u20131057)'), note: 'The closed land of samurai behind its waterfalls; on Onigashima Luffy wakes as Nika and beats Kaido.' },
	{ name: 'Egghead', kind: 'site', x: nw(6), y: Q, rank: 2, t: 3.0, src: OW('Egghead; Egghead Arc (ch. 1058\u20131125)'), note: 'Dr. Vegapunk\u2019s island of the future; the Five Elders come and Vegapunk tells the world the sea will rise.' },
	{ name: 'Elbaph', kind: 'capital', x: nw(7), y: P, rank: 2, t: 3.08, src: OW('Elbaph; Elbaph Arc (ch. 1126\u2013)'), note: 'The land of the giants under a vast tree, where Robin finds Saul alive. The story is still here.' },
	{ name: 'Laugh Tale', kind: 'holy', x: 95.5, y: 31, rank: 1, uncertain: true, src: OW('Laugh Tale'), note: 'The last island of the Grand Line, reached only by Roger\u2019s crew; where it is is unknown.' },
	// The other Blues
	{ name: 'Ohara', kind: 'ruin', x: 70, y: 50, rank: 2, t: -20, src: OW('Ohara'), note: 'Robin\u2019s island of scholars in the West Blue, burned by a Buster Call.' },
	{ name: 'Flevance', kind: 'ruin', x: 68, y: 10, rank: 3, t: -14, src: OW('Flevance'), note: 'Law\u2019s white town in the North Blue, destroyed over amber lead poisoning.' },
	{ name: 'Lvneel', kind: 'capital', x: 82, y: 6, rank: 3, src: OW('Lvneel Kingdom'), note: 'The North Blue kingdom of Noland the liar, who saw the city of gold.' },
	{ name: 'Baterilla', kind: 'village', x: 28, y: 52, rank: 3, t: -20, src: OW('Baterilla'), note: 'South Blue island where Ace is born, after his mother carries him twenty months.' }
];

const where = (n: string): Pt => {
	const p = places.find((q) => q.name === n);
	if (!p) throw new Error(`onepiece map: no place called ${n}`);
	return [p.x, p.y];
};

/** A small island fill round a place, in the biome the manga shows. */
const isle = (n: string, kind: Biome, r = 1.4) => {
	const [x, y] = where(n);
	const points: Pt[] = [0, 1, 2, 3, 4, 5].map((k) => {
		const a = (k / 6) * Math.PI * 2 + 0.3;
		return [+(x + Math.cos(a) * r * (k % 2 ? 1 : 0.8)).toFixed(1), +(y + Math.sin(a) * r * 0.75).toFixed(1)];
	});
	return { kind, points, name: n, rank: 3 as const };
};

/** A journey from its halts in story order; bare points are bends. */
function journey(name: string, legs: (Pt | { name: string; t?: number; note: string; ch: string; at?: Pt })[], extra: Partial<Journey> = {}): Journey {
	const points: Pt[] = [];
	const stops: Stop[] = [];
	for (const leg of legs) {
		if (Array.isArray(leg)) {
			points.push(leg);
			continue;
		}
		const at = leg.at ?? where(leg.name);
		points.push(at);
		stops.push({ name: leg.name, at, t: leg.t, note: leg.note, is: 'invented', src: `One Piece, ${leg.ch}` });
	}
	return { name, points, stops, ...extra };
}

const map: DrawnMap = {
	shapes: [
		{ name: 'North Calm Belt', water: true, points: [[0, 22.5], [100, 22.5], [100, 27], [0, 27]] },
		{ name: 'South Calm Belt', water: true, points: [[0, 35], [100, 35], [100, 39.5], [0, 39.5]] },
		{ name: 'Red Line', points: [[48.8, 0], [51.2, 0], [51.2, 62], [48.8, 62]] },
		{ name: 'Red Line, west edge', points: [[0, 0], [1.4, 0], [1.4, 62], [0, 62]] },
		{ name: 'Red Line, east edge', points: [[98.6, 0], [100, 0], [100, 62], [98.6, 62]] }
	],
	regions: [
		{ name: 'Grand Line: New World', x: 75, y: 43 },
		{ name: 'Grand Line: Paradise', x: 25, y: 43 },
		{ name: 'Red Line', x: 50, y: 60 }
	],
	features: {
		water: [
			{ name: 'North Blue', kind: 'ocean', at: [75, 15], rank: 1 },
			{ name: 'East Blue', kind: 'ocean', at: [25, 19.5], rank: 1 },
			{ name: 'West Blue', kind: 'ocean', at: [75, 55], rank: 1 },
			{ name: 'South Blue', kind: 'ocean', at: [25, 56], rank: 1 },
			{ name: 'Grand Line', kind: 'sea', at: [16, 34.2], rank: 2 },
			{ name: 'Calm Belt', kind: 'sea', at: [80, 24.8], rank: 2 },
			{ name: 'Calm Belt', kind: 'sea', at: [80, 37.3], rank: 2 },
			{ name: 'White Sea', kind: 'sea', at: [para(4.4), 23.3], rank: 3 },
			{ name: 'Florian Triangle', kind: 'sea', at: [para(8), 28], rank: 3 }
		],
		ranges: [
			{ name: 'Red Line', points: [[50, 1], [50, 61]], rank: 2 },
			{ name: 'Red Line', points: [[0.7, 1], [0.7, 61]], rank: 3 },
			{ name: 'Red Line', points: [[99.3, 1], [99.3, 61]], rank: 3 }
		],
		lines: [{ name: 'Sea Train', kind: 'road', rank: 3, points: [where('Water 7'), where('Enies Lobby')] }],
		biomes: [
			isle('Little Garden', 'jungle'),
			isle('Drum Island', 'ice'),
			isle('Alabasta', 'desert', 2),
			isle('Jaya', 'jungle'),
			isle('Water 7', 'city'),
			isle('Sabaody Archipelago', 'marsh'),
			isle('Amazon Lily', 'jungle'),
			isle('Punk Hazard', 'volcanic'),
			isle('Dressrosa', 'farmland'),
			isle('Zou', 'forest'),
			isle('Wano', 'mountain', 1.8),
			isle('Elbaph', 'forest', 1.8)
		]
	},
	places,
	routes: [
		journey(
			'The Straw Hats, from Foosha Village to Elbaph',
			[
				{ name: 'Foosha Village', t: 0, ch: 'ch. 1\u20132', note: 'Luffy sets out alone, aged seventeen, in a rowboat.' },
				{ name: 'Shells Town', t: 0.02, ch: 'ch. 3\u20137', note: 'He frees Zoro from the Marines and makes him his first crewmate.' },
				{ name: 'Orange Town', t: 0.03, ch: 'ch. 8\u201321', note: 'Beats Buggy; Nami sails along.' },
				{ name: 'Syrup Village', t: 0.04, ch: 'ch. 22\u201341', note: 'Beats Kuro; Usopp joins and the Going Merry is theirs.' },
				{ name: 'Baratie', t: 0.06, ch: 'ch. 42\u201368', note: 'Zoro loses to Mihawk; Luffy beats Don Krieg and Sanji joins.' },
				{ name: 'Arlong Park', t: 0.08, ch: 'ch. 69\u201395', note: 'Nami asks for help; Luffy brings Arlong Park down and she joins for good.' },
				{ name: 'Loguetown', t: 0.11, ch: 'ch. 96\u2013100', note: 'Where Roger died; Smoker nearly catches Luffy and a storm carries them off.' },
				{ name: 'Reverse Mountain', t: 0.12, ch: 'ch. 101\u2013105', note: 'Up the canal over the Red Line and down into the Grand Line; Luffy promises Laboon a fight.' },
				{ name: 'Whisky Peak', t: 0.13, ch: 'ch. 106\u2013114', note: 'A town of bounty hunters; they take Vivi home.' },
				{ name: 'Little Garden', t: 0.15, ch: 'ch. 115\u2013129', note: 'The giants\u2019 century-long duel; Baroque Works ambush them.' },
				{ name: 'Drum Island', t: 0.17, ch: 'ch. 130\u2013154', note: 'Nami falls ill; Chopper the doctor joins.' },
				{ name: 'Alabasta', t: 0.25, ch: 'ch. 155\u2013217', note: 'Luffy beats Crocodile; Vivi stays home and Robin stows away.' },
				{ name: 'Jaya', t: 0.27, ch: 'ch. 218\u2013236', note: 'Mock Town laughs at their dream; the Knock Up Stream throws them into the sky.' },
				{ name: 'Skypiea', t: 0.3, ch: 'ch. 237\u2013302', note: 'Luffy beats the god Enel and rings the golden bell.' },
				{ name: 'Long Ring Long Land', t: 0.36, ch: 'ch. 303\u2013321', note: 'The Davy Back Fight; Aokiji freezes Robin.' },
				{ name: 'Water 7', t: 0.4, ch: 'ch. 322\u2013374', note: 'The Merry cannot be fixed; Usopp quits and Robin is taken.' },
				{ name: 'Enies Lobby', t: 0.45, ch: 'ch. 375\u2013430', note: 'They burn the World Government\u2019s flag to save Robin; the Merry carries them out and dies.' },
				{ name: 'Water 7', t: 0.46, ch: 'ch. 431\u2013441', note: 'Franky builds the Thousand Sunny and joins; Usopp comes back.' },
				{ name: 'Thriller Bark', t: 0.48, ch: 'ch. 442\u2013489', note: 'Beat Gecko Moria; Brook joins. Zoro takes all of Luffy\u2019s pain from Kuma.' },
				{ name: 'Sabaody Archipelago', t: 0.5, ch: 'ch. 490\u2013513', note: 'Luffy punches a World Noble; Kuma scatters the crew.' },
				{ name: 'Sabaody Archipelago', t: 2.6, ch: 'ch. 598\u2013602', note: 'Two years later, all nine meet again on the Sunny.' },
				[46, Q],
				[48.6, 33.5],
				[51.4, 33.5],
				{ name: 'Fish-Man Island', t: 2.61, ch: 'ch. 603\u2013653', note: 'Down under the Red Line to the fish-men\u2019s kingdom; Luffy declares Big Mom his enemy.' },
				{ name: 'Punk Hazard', t: 2.62, ch: 'ch. 654\u2013699', note: 'Alliance with Law against Caesar Clown.' },
				{ name: 'Dressrosa', t: 2.75, ch: 'ch. 700\u2013801', note: 'Luffy and Law topple Doflamingo.' },
				{ name: 'Zou', t: 2.78, ch: 'ch. 802\u2013824', note: 'The crew meets again on the elephant\u2019s back; Sanji has been taken to Big Mom.' },
				{ name: 'Whole Cake Island', t: 2.8, ch: 'ch. 825\u2013902', note: 'Luffy\u2019s party fetches Sanji back from his wedding; the rest have gone ahead to Wano.' },
				{ name: 'Wano', t: 2.92, ch: 'ch. 909\u20131057', note: 'The raid on Onigashima; Luffy wakes as Nika and beats Kaido.' },
				{ name: 'Egghead', t: 3.0, ch: 'ch. 1058\u20131125', note: 'Vegapunk\u2019s island; they escape with the giants as the Elders attack.' },
				{ name: 'Elbaph', t: 3.08, ch: 'ch. 1126\u2013', note: 'The land of giants, where the story is now.' }
			],
			{ note: 'The whole voyage so far, in the order of the manga, chapter by chapter.', reading: 'No official map fixes where the islands lie, so they are evenly spaced here: the line shows the order of the voyage, not distance.' }
		),
		journey(
			'Luffy alone: the Summit War',
			[
				{ name: 'Sabaody Archipelago', t: 0.5, ch: 'ch. 513', note: 'Kuma sends Luffy flying.' },
				{ name: 'Amazon Lily', t: 0.52, ch: 'ch. 514\u2013524', note: 'He lands on the island of women; Hancock carries him towards the prison.' },
				{ name: 'Impel Down', t: 0.55, ch: 'ch. 525\u2013549', note: 'He breaks in for Ace and out again with a mob of prisoners.' },
				{ name: 'Marineford', t: 0.58, ch: 'ch. 550\u2013580', note: 'He reaches the war; Ace dies saving him.' },
				{ name: 'Sabaody Archipelago', t: 0.6, ch: 'ch. 581\u2013597', note: 'After two years\u2019 training on Rusukaina, he is back where he left them.' }
			],
			{ dashed: true, note: 'Apart from the crew: Amazon Lily and Impel Down lie in the Calm Belt, Marineford by the Red Line.' }
		)
	]
};

export const world: World = {
	title: 'The Red Line, the Grand Line and the four Blues',
	caption:
		'One Piece\u2019s world is almost all sea, cut into four Blues by a ring of land, the Red Line, and a ring of sea, the Grand Line, guarded by the windless Calm Belts. The islands are set out in the order the Straw Hats reach them, east from Reverse Mountain through Paradise and, past the Red Line, on through the New World; their spacing shows order, not real distance.',
	drawn: map
};
