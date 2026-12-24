import type { World } from './index';

/*
 * Mwindo's world has two maps. The epic's own places (Tubondo, Iyangura's
 * village up the river, Muisa's land below, Nkuba's sky above) are not on
 * any real map, so they go in the layered diagram. The geo map shows the
 * real country the epic comes from: Nyanga land in Walikale territory, the
 * Lowa valley, between the Congo forest and the Kivu highlands. The source
 * is thin on geography, so the map is kept small. Coordinates from
 * Wikipedia and Wikidata. Bese, the village where Rureke performed in 1956,
 * is not placed: no source found gives its position.
 */
const W = (title: string) => `Wikipedia: ${title}`;

export const world: World = {
	title: 'Nyanga country, and the three worlds above and below it',
	caption: 'The epic moves between three layers: the sky of the lightning and the creator, the forest and rivers of the living, and the land of the dead under the roots. Its tellers live in the rainforest of the Lowa valley around Walikale, west of Lake Kivu.',
	geo: {
		box: [26.4, -3.8, 30.1, 0.4],
		places: [
			{ name: 'Walikale', kind: 'town', lon: 28.07, lat: -1.43, rank: 1, t: 0.4, src: W('Walikale Territory'), note: 'Centre of Nyanga country in the Lowa valley, where Biebuyck recorded the epic in the 1950s.' },
			{ name: 'Pinga', kind: 'town', lon: 28.7, lat: -0.98, rank: 3, src: W('Pinga, Democratic Republic of the Congo'), note: 'A town in northern Walikale territory, in the same forest.' },
			{ name: 'Lubutu', kind: 'town', lon: 26.58, lat: -0.74, rank: 2, src: W('Lubutu'), note: 'Town at the western end of the road through Walikale.' },
			{ name: 'Lulingu', kind: 'village', lon: 27.6, lat: -2.34, rank: 3, src: W('Lulingu'), note: 'A town to the south, in Lega country.' },
			{ name: 'Bunyakiri', kind: 'village', lon: 28.57, lat: -2.09, rank: 3, src: W('Bunyakiri'), note: 'Tembo country, on the road from Walikale to Bukavu.' },
			{ name: 'Sake', kind: 'town', lon: 29.04, lat: -1.57, rank: 3, src: W('Sake, Democratic Republic of the Congo'), note: 'Town at the north-west corner of Lake Kivu.' },
			{ name: 'Rutshuru', kind: 'town', lon: 29.45, lat: -1.19, rank: 3, src: W('Rutshuru'), note: 'Town north of the Virunga volcanoes.' },
			{ name: 'Goma', kind: 'city', lon: 29.23, lat: -1.68, rank: 2, src: W('Goma'), note: 'The city at the north end of Lake Kivu.' },
			{ name: 'Bukavu', kind: 'city', lon: 28.86, lat: -2.51, rank: 2, src: W('Bukavu'), note: 'The city at the south end of Lake Kivu.' },
			{ name: 'Masisi', kind: 'realm', lon: 28.8, lat: -1.4, rank: 3, src: W('Masisi Territory'), note: 'Hunde highlands between the Nyanga forest and the lake.' },
			{ name: 'Kalehe', kind: 'realm', lon: 28.46, lat: -2.1, rank: 3, src: W('Kalehe Territory'), note: 'Havu and Tembo land west of the lake.' },
			{ name: 'Shabunda', kind: 'realm', lon: 27.35, lat: -2.7, rank: 3, src: W('Shabunda Territory'), note: 'Lega country to the south-west.' },
			{ name: 'Mwenga', kind: 'realm', lon: 28.43, lat: -3.05, rank: 3, src: W('Mwenga Territory'), note: 'Lega country, neighbours of the Nyanga to the south.' },
			{ name: 'Maiko forest', kind: 'nature', lon: 27.57, lat: -0.4, rank: 2, t: 7.5, src: W('Maiko National Park'), note: 'Deep lowland rainforest to the north, the kind of forest where Mwindo\u2019s hunters meet Kirimu.' },
			{ name: 'Kahuzi-Bi\u00e9ga forest', kind: 'nature', lon: 28.76, lat: -2.31, rank: 2, src: 'Wikidata: Kahuzi-Bi\u00e9ga National Park', note: 'Mountain and lowland forest between Nyanga land and Lake Kivu.' },
			{ name: 'Mount Kahuzi', kind: 'nature', lon: 28.69, lat: -2.25, rank: 3, src: W('Mount Kahuzi'), note: 'An old volcano at the forest\u2019s eastern edge.' },
			{ name: 'Nyiragongo', kind: 'nature', lon: 29.25, lat: -1.52, rank: 2, t: 8.3, src: W('Mount Nyiragongo'), note: 'A live volcano above the lake, under the storms that are Nkuba\u2019s.' },
			{ name: 'Nyamuragira', kind: 'nature', lon: 29.2, lat: -1.41, rank: 3, src: W('Nyamuragira'), note: 'Africa\u2019s most active volcano, beside Nyiragongo.' },
			{ name: 'Mikeno', kind: 'nature', lon: 29.42, lat: -1.46, rank: 3, src: W('Mount Mikeno'), note: 'One of the old Virunga volcanoes.' },
			{ name: 'Karisimbi', kind: 'nature', lon: 29.45, lat: -1.51, rank: 3, src: W('Mount Karisimbi'), note: 'The highest of the Virunga volcanoes.' },
			{ name: 'Idjwi', kind: 'nature', lon: 29.06, lat: -2.1, rank: 3, src: W('Idjwi'), note: 'The great island in Lake Kivu.' }
		],
		regions: [
			{ name: 'Nyanga', lon: 27.9, lat: -1.15 },
			{ name: 'Hunde', lon: 28.9, lat: -1.15 },
			{ name: 'Tembo', lon: 28.3, lat: -1.95 },
			{ name: 'Lega', lon: 27.6, lat: -2.95 },
			{ name: 'Congo rainforest', lon: 26.9, lat: -1.7 },
			{ name: 'Albertine Rift', lon: 29.75, lat: -2.8 }
		],
		features: {
			water: [
				{ name: 'Lake Kivu', kind: 'lake', at: [29.14, -1.85], rank: 1 },
				{ name: 'Lake Edward', kind: 'lake', at: [29.6, -0.33], rank: 2 },
				{ name: 'Lowa', kind: 'river', at: [27.6, -1.3], rank: 2 },
				{ name: 'Ruzizi', kind: 'river', at: [29.1, -2.75], angle: 80, rank: 3 }
			],
			ranges: [
				{ name: 'Virunga volcanoes', points: [[29.2, -1.41], [29.25, -1.52], [29.42, -1.46], [29.45, -1.51], [29.6, -1.4]], rank: 2 },
				{ name: 'Mitumba Mountains', points: [[28.9, -3.6], [28.75, -2.8], [28.65, -2.2], [28.75, -1.6], [29.0, -0.9]], rank: 2 }
			],
			lines: [
				{ name: 'National Road 3', kind: 'road', points: [[28.86, -2.51], [28.57, -2.09], [28.07, -1.43], [26.58, -0.74]], rank: 3 }
			]
		}
	},
	diagram: {
		layers: ['The sky: Nkuba, Sheburungu, Sun, Moon and stars', 'The earth: forest, rivers and villages', 'The land of the dead: Muisa\u2019s country'],
		places: [
			{ id: 'sky', name: 'Nkuba\u2019s sky', x: 50, y: 8, weight: 2, gloss: 'Mwindo\u2019s year of penance' },
			{ id: 'sheburungu', name: 'Sheburungu\u2019s village', x: 78, y: 10, weight: 3, gloss: 'Where Mwindo wins the game' },
			{ id: 'tubondo', name: 'Tubondo', x: 25, y: 30, weight: 1, gloss: 'Shemwindo\u2019s village, burnt and rebuilt' },
			{ id: 'iyangura', name: 'Iyangura\u2019s village', x: 72, y: 30, weight: 2, gloss: 'Up the river, beside Mukiti\u2019s pool' },
			{ id: 'forest', name: 'The forest', x: 48, y: 36, weight: 3, gloss: 'Where Kirimu is killed' },
			{ id: 'muisa', name: 'Muisa\u2019s land', x: 40, y: 54, weight: 2, gloss: 'The dead, Kahindo, the banana grove' }
		],
		links: [
			{ a: 'tubondo', b: 'iyangura', label: 'in a drum, up the river' },
			{ a: 'tubondo', b: 'muisa', label: 'down through the roots', dashed: true },
			{ a: 'forest', b: 'sky', label: 'carried by the lightning', dashed: true }
		]
	}
};
