import type { World, DrawnMap, Journey, Pt } from './index';

type Places = DrawnMap['places'];
type Stop = NonNullable<Journey['stops']>[number];

/*
 * Laid out after the Map of the Valley that Mark Crilley drew for the books
 * (boneville.com says so), redrawn coarsely in our own lines: the desert off to
 * the west, the Valley a green bowl under the western cliffs, the Eastern
 * Mountains along its north and east, Flint Ridge and the Great Basin, Stony
 * Gulch along the south, and the Pawa Road running down to Atheia in the
 * south-east. Only labels legible on the printed map are placed from it; the
 * rest come from the books and are marked uncertain.
 */
const MAP = 'Map of the Valley (Mark Crilley), boneville.com';
const WIKI = 'Wikipedia: Bone (comics)';
const vol = (n: number, title: string) => `Bone vol. ${n}, ${title}`;

/** A journey from its halts in story order; named halts are looked up on the map. */
function journey(
	places: Places,
	name: string,
	legs: (Pt | { name: string; t?: number; note?: string; at?: Pt; src?: string })[],
	extra: Partial<Journey> = {}
): Journey {
	const where = (n: string): Pt => {
		const p = places.find((q) => q.name === n);
		if (!p) throw new Error(`bone map: no place called ${n}`);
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
	// West of the Valley
	{ name: 'Boneville', kind: 'town', x: 2.4, y: 30, rank: 1, uncertain: true, src: WIKI, note: 'The cousins\u2019 modern home town, somewhere across the desert; never shown on the page.', t: 5 },
	{ name: 'The desert', kind: 'site', x: 9.4, y: 24, rank: 3, uncertain: true, src: `${WIKI}; ${vol(1, 'Out from Boneville')}`, note: 'Run out of Boneville, the cousins are lost here; Smiley finds a map, and a locust swarm scatters them.', t: 5.03 },
	{ name: 'Dragon\u2019s Stair', kind: 'nature', x: 18, y: 9.6, rank: 2, src: MAP, note: 'Rock spires at the Valley\u2019s north-western edge; baby Thorn is handed to her grandmother here as her parents are killed.', t: 3.6 },

	// The Valley
	{ name: 'Waterfall', kind: 'nature', x: 26.6, y: 8.6, rank: 3, src: MAP, note: 'Where the Valley\u2019s river falls from the western cliffs.' },
	{ name: 'Hot springs', kind: 'nature', x: 23.6, y: 20.4, rank: 3, src: MAP, note: 'Springs under the western cliffs, below the falls.' },
	{ name: 'Gran\u2019ma Ben\u2019s farm', kind: 'village', x: 32.4, y: 20.6, rank: 1, src: `${MAP}; ${vol(1, 'Out from Boneville')}`, note: 'Where the hidden queen raises Thorn and Fone Bone is taken in; burned in the war.', t: 5.1 },
	{ name: 'Barrelhaven', kind: 'town', x: 31.6, y: 28, rank: 1, src: `${MAP}; ${WIKI}`, note: 'Lucius Down\u2019s tavern and the village round it, where the cousins find each other again; burned by the Rat Creatures and rebuilt.', t: 5.3 },
	{ name: 'Lucius\u2019s grave', kind: 'site', x: 33.2, y: 29.4, rank: 3, uncertain: true, src: 'Wikipedia: Crown of Horns (comic)', note: 'Lucius is buried behind the rebuilt tavern.', t: 7.95 },
	{ name: 'The Fairgrounds', kind: 'site', x: 28.6, y: 34, rank: 2, src: `${MAP}; ${vol(2, 'The Great Cow Race')}`, note: 'The spring fair below Barrelhaven, where Gran\u2019ma Ben outruns the cows and Phoney\u2019s swindle collapses.', t: 5.45 },
	{ name: 'Old Man\u2019s Cave', kind: 'nature', x: 46.6, y: 19.4, rank: 1, src: `${MAP}; ${WIKI}`, note: 'A great cave in the woods: the Valley\u2019s refuge and Lucius\u2019s base when the war comes.', t: 6.8 },
	{ name: 'Rat Creature Temple', kind: 'fortress', x: 65, y: 9.6, rank: 2, src: MAP, note: 'A stronghold of the Rat Creatures high in the Eastern Mountains.' },
	{ name: 'Rock Jaw\u2019s border', kind: 'site', x: 74, y: 17.6, rank: 3, uncertain: true, src: `${vol(4, 'The Dragonslayer')}; ${vol(5, 'Rock Jaw: Master of the Eastern Border')}`, note: 'The mountain lion Rock Jaw holds the eastern border; Fone and Smiley fall into his hands taking the orphan cub home. The map does not mark it.', t: 6.45 },
	{ name: 'Deren Gard', kind: 'holy', x: 88, y: 14, rank: 3, uncertain: true, src: 'Bone no. 37, via comicspriceguide.com', note: 'Where the council of dragons refuses to join the war; not on the printed map, so placed here as a guess.', t: 6.9 },

	// The Basin and the south-east
	{ name: 'Flint Ridge', kind: 'nature', x: 55, y: 42, rank: 3, src: MAP, note: 'A ridge on the western rim of the Great Basin.' },
	{ name: 'Tanen Gard', kind: 'holy', x: 75.6, y: 38.4, rank: 2, src: MAP, note: 'A green hollow at the eastern end of the Great Basin; at the end the dragons carry the stone Mim home here.', t: 7.95 },
	{ name: 'Ghost circles', kind: 'site', x: 70, y: 50, rank: 2, uncertain: true, src: `${WIKI}; ${vol(7, 'Ghost Circles')}`, note: 'Rings of dead ground the travellers cross with Thorn leading by the Dreaming; the printed map does not mark them.', t: 7.1 },
	{ name: 'Atheia', kind: 'capital', x: 86, y: 56, rank: 1, src: `${MAP}; ${WIKI}`, note: 'The old royal city, held by the Vedu and besieged by the Rat Creatures; Thorn is crowned here.', t: 7.95 },
	{ name: 'Sinner\u2019s Rock', kind: 'battle', x: 92.4, y: 59.8, rank: 2, src: `${MAP}; ${WIKI}`, note: 'Lucius leads the farmers and Veni Yan south and arrives in time for the battle on the rock.' }
];

const map: DrawnMap = {
	features: {
		biomes: [
			{ kind: 'desert', name: 'The desert', rank: 1, points: [[0, 0], [16, 0], [17, 6], [19, 14], [18.4, 24], [17.4, 34], [19, 44], [22, 52], [30, 58], [38, 62], [0, 62]] },
			{ kind: 'forest', points: [[18.4, 8], [24, 5.4], [34, 6], [46, 8.4], [56, 12], [62, 18], [60, 26], [56, 34], [52, 39], [46, 46], [38, 50], [28, 46], [21, 38], [19, 26]] },
			{ kind: 'farmland', points: [[25, 17], [36, 16.6], [37.4, 24], [35.4, 32], [27, 36], [24, 28]] },
			{ kind: 'mountain', name: 'Eastern Mountains', rank: 1, points: [[30, 0], [100, 0], [100, 40], [94, 34], [86, 24], [76, 16], [64, 12], [50, 7.6], [38, 4]] },
			{ kind: 'grassland', points: [[58, 26], [72, 22.6], [84, 26], [86, 32], [74, 35], [60, 34]] },
			{ kind: 'farmland', points: [[65, 31.4], [76, 30.4], [80, 33.6], [68, 35]] },
			{ kind: 'scrub', name: 'The Great Basin', rank: 2, points: [[52, 38.6], [60, 37], [72, 36.6], [77, 40.6], [72, 47], [62, 48], [55, 46]] },
			{ kind: 'scrub', points: [[78, 36], [90, 32], [100, 40], [100, 62], [86, 62], [78, 54], [74, 46]] },
			{ kind: 'mountain', points: [[22, 54], [40, 52], [60, 52.6], [76, 56.6], [88, 62], [22, 62]] }
		],
		lakes: [{ name: 'Hot springs', points: [[22.8, 19.6], [24.2, 19.6], [24.4, 20.8], [23, 21]] }],
		rivers: [
			{ name: 'The Valley\u2019s river', rank: 3, points: [[26.6, 8.6], [29, 12], [36, 13.6], [44, 17.4], [46.2, 22], [45, 28], [48, 33], [50.6, 38], [55, 40.4], [62, 38.6], [68, 38.6], [74, 38]] },
			{ points: [[46.6, 19.6], [52, 22], [57, 24], [58.4, 28], [55, 31]] },
			{ points: [[82.6, 40], [84, 45], [82.4, 50], [85, 54]] }
		],
		water: [
			{ name: 'Hot springs', kind: 'lake', at: [21.6, 22], rank: 3 }
		],
		ranges: [
			{ name: 'Eastern Mountains', rank: 1, points: [[36, 3], [48, 5], [60, 6.6], [72, 9.6], [84, 15], [92, 24], [97, 34]] },
			{ name: 'Western cliffs', rank: 3, hills: true, points: [[19, 7], [19.6, 16], [18.8, 26], [19.4, 38], [22, 48]] },
			{ name: 'Flint Ridge', rank: 2, hills: true, points: [[51, 44], [54, 40.6], [58, 38.6]] },
			{ name: 'Stony Gulch', rank: 2, hills: true, points: [[28, 52], [40, 53], [52, 54], [64, 54.6], [76, 57.6]] }
		],
		lines: [{ name: 'Pawa Road', kind: 'road', rank: 2, points: [[77.6, 40], [76.4, 45], [77, 50], [80, 53.6], [86, 56]] }]
	},
	regions: [
		{ name: 'The Valley', x: 38, y: 38 },
		{ name: 'Pawa', x: 90, y: 38 },
		{ name: 'Stony Gulch', x: 46, y: 48.6 }
	],
	places,
	routes: [
		journey(
			places,
			'The cousins: from Boneville to Atheia',
			[
				{ name: 'Boneville', t: 5, note: 'Phoney\u2019s run for mayor goes wrong and the three cousins are chased out of town.', src: vol(1, 'Out from Boneville') },
				{ name: 'The desert', t: 5.03, note: 'Smiley finds a map; a locust swarm scatters them, and Fone walks on alone into the Valley.', src: vol(1, 'Out from Boneville') },
				[19.6, 15],
				{ name: 'Gran\u2019ma Ben\u2019s farm', t: 5.1, note: 'Fone meets Thorn and falls for her; she takes him home.', src: vol(1, 'Out from Boneville') },
				{ name: 'Barrelhaven', t: 5.3, note: 'The cousins find each other again at Lucius\u2019s tavern.', src: vol(1, 'Out from Boneville') },
				{ name: 'The Fairgrounds', t: 5.45, note: 'The Great Cow Race; Phoney\u2019s bets sink him into debt to Lucius.', src: vol(2, 'The Great Cow Race') },
				{ name: 'Rock Jaw\u2019s border', t: 6.45, note: 'Taking the orphan cub home, Fone and Smiley are caught by Rock Jaw.', src: vol(5, 'Rock Jaw: Master of the Eastern Border') },
				{ name: 'Old Man\u2019s Cave', t: 6.8, note: 'The farm and tavern burned, the Valley folk take refuge in the cave.', src: vol(6, 'Old Man\u2019s Cave') },
				[52, 36],
				{ name: 'Ghost circles', t: 7.1, note: 'Thorn leads Fone, Smiley and Bartleby east across the dead circles.', src: vol(7, 'Ghost Circles') },
				{ name: 'Atheia', t: 7.95, note: 'The city under siege; Fone and Thorn reach the Crown of Horns, and Thorn is crowned.', src: `${vol(8, 'Treasure Hunters')}; ${vol(9, 'Crown of Horns')}` }
			],
			{ note: 'Story order through the nine volumes. The order of the Rock Jaw and Old Man\u2019s Cave halts follows this page\u2019s timeline; the books\u2019 map marks neither the border nor the circles.' }
		),
		journey(
			places,
			'Home to Boneville',
			[
				{ name: 'Atheia', t: 8.1, note: 'The war over, the cousins choose to go home.', src: vol(9, 'Crown of Horns') },
				[72, 44],
				[50, 30],
				{ name: 'Barrelhaven', t: 8.1, note: 'They say goodbye at the rebuilt tavern.', src: vol(9, 'Crown of Horns') },
				{ name: 'Dragon\u2019s Stair', t: 8.1, note: 'They leave the Valley by the rocks at its western edge.', src: vol(9, 'Crown of Horns') },
				{ name: 'The desert', t: 8.5, note: 'Back across the desert towards Boneville.', src: vol(9, 'Crown of Horns') }
			],
			{ dashed: true }
		)
	]
};

export const world: World = {
	title: 'The Valley, from Boneville\u2019s desert to Atheia',
	caption:
		'The cousins come out of the western desert into a hidden valley of farms and forest under the Eastern Mountains; beyond Flint Ridge lie the Great Basin, Tanen Gard and the Pawa Road down to the old royal city of Atheia.',
	drawn: map
};
