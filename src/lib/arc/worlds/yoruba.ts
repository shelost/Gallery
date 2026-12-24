import type { GeoMap, Journey, Pt, World } from './index';

/*
 * The Yoruba country between the Niger and the lagoons: Ife, where the earth
 * was made, the crowned towns its princes founded, Oyo and Shango, the
 * places where the orisha went into the earth and the rivers, and the slave
 * ports. Bahia and Cuba, where the orisha crossed, are insets.
 *
 * Positions: English Wikipedia's coordinates (via its API, checked December
 * 2026), Wikidata for Ire-Ekiti, Ila-Orangun, Ketu, Ondo, Olumo Rock, the
 * Idanre hills, the Opa Oranmiyan and the two Salvador terreiros, and
 * OpenStreetMap (ODbL) for the Oke Mogun shrine, Ira and Koso. The groves of
 * Ore and Olokun inside Ife have no published position and are named in
 * Ife's note instead of pinned. Story order follows Samuel Johnson's History
 * of the Yorubas and Idowu's Olodumare; t values are the moments in
 * universes/yoruba.ts. The Ogun and Osun river lines are drawn by hand from
 * the general map and are approximate.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const WD = (id: string, name: string) => `Wikidata ${id} (${name})`;
const OSM = (name: string) => `OpenStreetMap: ${name}`;

type Places = GeoMap['places'];

const places: Places = [
	// Ife
	{ name: 'Ile-Ife', lon: 4.5592, lat: 7.4833, kind: 'holy', rank: 1, t: 1.6, src: W('If\u1eb9'), note: 'The first dry land, where the earth was poured on the water; Oduduwa\u2019s city. Its groves include Ore\u2019s, where the stone figures stand, and Olokun\u2019s, where the brass heads were found.' },
	{ name: 'Oke Mogun', lon: 4.5622, lat: 7.4844, kind: 'holy', rank: 2, t: 3.1, src: OSM('Oke Mogun Shrine, Ife'), note: 'Ogun\u2019s shrine at the heart of Ife, where his festival begins; iron and stone stand for the god who cut the first road.' },
	{ name: 'Opa Oranmiyan', lon: 4.5575, lat: 7.4765, kind: 'holy', rank: 2, src: WD('Q97262547', 'Opa Oranmiyan'), note: 'A granite pillar over five metres high, Oranmiyan\u2019s staff, marking where Ife says the founder of Oyo and Benin was buried.' },
	// The crowned towns
	{ name: 'Oyo-Ile', lon: 4.3075, lat: 8.9747, kind: 'capital', rank: 1, t: 6.3, src: W('Old Oyo'), note: 'Old Oyo, founded by Oranmiyan, the capital of Shango and the Alaafins; abandoned about 1835.' },
	{ name: 'Koso', lon: 3.7667, lat: 8.0333, kind: 'holy', rank: 1, t: 6.8, uncertain: true, src: OSM('Koso, Oyo West'), note: 'Shango dies at Koso, and his followers cry \u201coba ko so\u201d, the king did not hang. The Koso by the old capital is lost; this village of the name near modern Oyo is one candidate.' },
	{ name: 'Igboho', lon: 3.75, lat: 8.8333, kind: 'town', rank: 3, src: W('Igboho'), note: 'Oyo\u2019s kings rule from here in exile in the 1500s, when the Nupe drive them out of Oyo-Ile.' },
	{ name: 'Oyo', lon: 3.9306, lat: 7.8417, kind: 'capital', rank: 2, t: 8.2, src: W('Oyo City'), note: 'The new capital the Alaafin builds in the south after Oyo-Ile is abandoned.' },
	{ name: 'Ilorin', lon: 4.55, lat: 8.5, kind: 'city', rank: 2, src: W('Ilorin'), note: 'Afonja, Oyo\u2019s general here, revolts in 1817; the town passes to the Fulani and the empire comes apart.' },
	{ name: 'Ogbomoso', lon: 4.25, lat: 8.1333, kind: 'town', rank: 3, src: W('Ogbomosho'), note: 'A town of Oyo\u2019s northern marches, founded by a hunter.' },
	{ name: 'Ede', lon: 4.4361, lat: 7.7389, kind: 'town', rank: 3, src: W('Ede, Osun State'), note: 'Johnson says an Oyo war captain, the first Timi, was sent to found it on the Osun river.' },
	{ name: 'Osun-Osogbo Grove', lon: 4.5522, lat: 7.7556, kind: 'holy', rank: 1, t: 5.6, src: W('Osun-Osogbo'), note: 'Oshun\u2019s forest and river, where she made her covenant with the founders of Osogbo; her festival is held here every August.' },
	{ name: 'Osogbo', lon: 4.5667, lat: 7.7667, kind: 'town', rank: 3, t: 5.6, src: W('Osogbo'), note: 'The town whose founders Oshun welcomed, on condition they leave her grove alone.' },
	{ name: 'Ira', lon: 4.6062, lat: 8.0834, kind: 'holy', rank: 2, t: 7.7, uncertain: true, src: OSM('Ira, Oyun, Kwara'), note: 'Oya\u2019s home town in Oyo tradition, in Igbomina country.' },
	{ name: 'Esie', lon: 4.8882, lat: 8.1963, kind: 'ruin', rank: 3, src: W('Esi\u1eb9 Museum'), note: 'Over a thousand soapstone figures found in the bush here, made by a people no one remembers.' },
	{ name: 'Ila-Orangun', lon: 4.9, lat: 8.0167, kind: 'town', rank: 3, t: 5.2, src: WD('Q3498903', 'Ila Orangun'), note: 'One of the crowned towns founded by Oduduwa\u2019s grandchildren.' },
	{ name: 'Ire', lon: 5.394, lat: 7.745, kind: 'holy', rank: 1, t: 7.2, src: WD('Q30593795', 'Ire Ekiti'), note: 'Ogun\u2019s town: he comes back on a day of silence, is greeted by no one, kills in rage, and sinks into the earth.' },
	{ name: 'Ilesa', lon: 4.7167, lat: 7.6167, kind: 'capital', rank: 2, t: 5.2, src: W('Ilesa'), note: 'Seat of the Owa Obokun of Ijesa, whose crown is traced to Oduduwa\u2019s youngest son.' },
	{ name: 'Ado-Ekiti', lon: 5.2214, lat: 7.6211, kind: 'town', rank: 3, t: 5.2, src: W('Ado Ekiti'), note: 'Seat of the Ewi, one of the Ekiti crowns traced to Ife.' },
	{ name: 'Ikere', lon: 5.2333, lat: 7.5, kind: 'town', rank: 3, t: 8.3, src: W('Ikere-Ekiti'), note: 'Its palace door, carved by Olowe of Ise about 1910, is now in London.' },
	{ name: 'Akure', lon: 5.195, lat: 7.25, kind: 'town', rank: 3, src: W('Akure'), note: 'Seat of the Deji, another kingdom tracing its crown to Ife.' },
	{ name: 'Idanre hills', lon: 5.107, lat: 7.111, kind: 'nature', rank: 3, src: WD('Q10608106', 'Idanre Hills'), note: 'Granite hills of the Idanre people, and the setting of Soyinka\u2019s long poem of Ogun.' },
	{ name: 'Ondo', lon: 4.8333, lat: 7.0833, kind: 'town', rank: 3, src: WD('Q1853310', 'Ondo'), note: 'Founded, its tradition says, by a princess of Oyo sent away with twins.' },
	{ name: 'Owo', lon: 5.5864, lat: 7.1961, kind: 'town', rank: 3, src: W('Owo'), note: 'A kingdom of ivory carvers, makers of diviners\u2019 tappers.' },
	{ name: 'Benin City', lon: 5.6222, lat: 6.3333, kind: 'capital', rank: 1, src: W('Benin City'), note: 'Oranmiyan comes here from Ife, and his son Eweka begins the line of the obas of Benin.' },
	{ name: 'Ijebu-Ode', lon: 3.9208, lat: 6.8208, kind: 'capital', rank: 2, t: 5.2, src: W('Ijebu Ode'), note: 'Seat of the Awujale of Ijebu, whose line is traced to Ife.' },
	{ name: 'Sungbo\u2019s Eredo', lon: 3.9937, lat: 6.6481, kind: 'ruin', rank: 3, src: W('Sungbo\u2019s Eredo'), note: 'A ditch and rampart round the Ijebu kingdom, over 160 km long, dug about 1000 years ago and tied in legend to a queen Bilikisu Sungbo.' },
	{ name: 'Ketu', lon: 2.6075, lat: 7.3581, kind: 'capital', rank: 2, t: 5.2, src: WD('Q2474638', 'K\u00e9tou'), note: 'The Alaketu\u2019s kingdom, founded from Ife in the west.' },
	{ name: 'Sabe', lon: 2.4833, lat: 8.0333, kind: 'capital', rank: 3, t: 5.2, src: W('Sav\u00e8'), note: 'The Onisabe\u2019s kingdom, one of the seven crowns.' },
	{ name: 'Jebba', lon: 4.8119, lat: 9.1539, kind: 'nature', rank: 3, t: 7.7, src: W('Jebba'), note: 'The Niger crossing north of Oyo; the river is Odo Oya, Oya\u2019s river, the orisha of wind who became it.' },
	{ name: 'Bida', lon: 6.0167, lat: 9.0833, kind: 'town', rank: 3, t: 6.9, src: W('Bida'), note: 'Capital of the Nupe, Shango\u2019s mother\u2019s people in Oyo tradition, and Oyo\u2019s rivals across the Niger.' },
	// The coast and the 19th century
	{ name: 'Ibadan', lon: 3.9167, lat: 7.3964, kind: 'city', rank: 2, t: 8.2, src: W('Ibadan'), note: 'A war camp of the 1820s that became the largest Yoruba city.' },
	{ name: 'Abeokuta', lon: 3.3483, lat: 7.1608, kind: 'city', rank: 3, t: 8.2, src: W('Abeokuta'), note: 'Founded about 1830 by Egba refugees of the wars.' },
	{ name: 'Olumo Rock', lon: 3.3426, lat: 7.1673, kind: 'holy', rank: 3, t: 8.2, src: WD('Q18357041', 'Olumo Rock'), note: 'The rock that sheltered the Egba refugees, a shrine above Abeokuta.' },
	{ name: 'Badagry', lon: 2.8833, lat: 6.4167, kind: 'port', rank: 1, t: 8.4, src: W('Badagry'), note: 'A slave port: from here and the coast beside it the orisha crossed the ocean.' },
	{ name: 'Porto-Novo', lon: 2.605, lat: 6.4972, kind: 'port', rank: 3, t: 8.4, src: W('Porto-Novo'), note: 'Ajase, another lagoon port of the trade.' },
	{ name: 'Ouidah', lon: 2.0833, lat: 6.3667, kind: 'port', rank: 2, t: 8.4, src: W('Ouidah'), note: 'The great slave port of Dahomey, where many Yoruba captives were sold.' },
	{ name: 'Lagos', lon: 3.3936, lat: 6.4561, kind: 'port', rank: 2, src: W('Lagos'), note: 'Eko, the port town; returnees from Brazil and Cuba settle here in the 19th century.' },
	// Across the ocean (insets)
	{ name: 'Salvador', lon: -38.4767, lat: -12.9747, kind: 'city', rank: 2, t: 8.8, src: W('Salvador, Bahia'), note: 'Bahia\u2019s port, where most of the Yoruba carried to Brazil landed; Candombl\u00e9 grew here.' },
	{ name: 'Casa Branca', lon: -38.4949, lat: -12.9971, kind: 'holy', rank: 3, t: 8.8, src: WD('Q18242617', 'Il\u00ea Ax\u00e9 Iy\u00e1 Nass\u00f4 Ok\u00e1'), note: 'Il\u00ea Ax\u00e9 Iy\u00e1 Nass\u00f4 Ok\u00e1, the oldest Candombl\u00e9 house still open, founded in the 1800s.' },
	{ name: 'Op\u00f4 Afonj\u00e1', lon: -38.4681, lat: -12.9497, kind: 'holy', rank: 3, t: 8.8, src: WD('Q10301397', 'Il\u00ea Ax\u00e9 Op\u00f4 Afonj\u00e1'), note: 'A great Candombl\u00e9 house of Shango, founded in 1910.' },
	{ name: 'Cachoeira', lon: -38.9558, lat: -12.5844, kind: 'town', rank: 3, t: 8.8, src: W('Cachoeira'), note: 'Town of the Sisterhood of Good Death, women of African birth who kept the faith and bought freedom for others.' },
	{ name: 'Havana', lon: -82.3589, lat: 23.1367, kind: 'city', rank: 2, t: 8.8, src: W('Havana'), note: 'Lucum\u00ed, the Yoruba of Cuba, kept the orisha in their cabildos here, and Santer\u00eda grew from them.' },
	{ name: 'Regla', lon: -82.3364, lat: 23.1317, kind: 'holy', rank: 3, t: 8.8, src: W('Regla'), note: 'Across the harbour from Havana; its black Virgin is honoured as Yemaya, mother of the waters.' },
	{ name: 'Matanzas', lon: -81.5753, lat: 23.0511, kind: 'city', rank: 3, t: 8.8, src: W('Matanzas'), note: 'A sugar port east of Havana with old Lucum\u00ed and Arar\u00e1 cabildos.' }
];

const at = (name: string): Pt => {
	const p = places.find((q) => q.name === name);
	if (!p) throw new Error(`yoruba map: no place called ${name}`);
	return [p.lon, p.lat];
};

function journey(
	name: string,
	legs: (Pt | { name: string; t?: number; note?: string })[],
	extra: Partial<Journey> = {}
): Journey {
	const points: Pt[] = [];
	const stops: NonNullable<Journey['stops']> = [];
	for (const leg of legs) {
		if (Array.isArray(leg)) {
			points.push(leg);
			continue;
		}
		const p = places.find((q) => q.name === leg.name);
		const where = at(leg.name);
		points.push(where);
		stops.push({ name: leg.name, at: where, t: leg.t ?? p?.t, note: leg.note, is: p?.uncertain ? 'guess' : 'real', src: p?.src });
	}
	return { name, points, stops, ...extra };
}

const oranmiyan = journey(
	'Oranmiyan\u2019s road',
	[
		{ name: 'Ile-Ife', t: 5.2, note: 'The warrior prince, Oduduwa\u2019s grandson, goes out from Ife.' },
		[5.1, 6.9],
		{ name: 'Benin City', note: 'He rules a while, leaves his son Eweka as the first oba, and goes.' },
		[5.0, 7.4],
		[4.7, 8.2],
		{ name: 'Oyo-Ile', note: 'He founds Oyo, and his sons rule it after him; Shango is one of them.' },
		[4.4, 8.2],
		{ name: 'Opa Oranmiyan', note: 'He comes home to Ife to die, and his staff marks the grave.' }
	],
	{
		note: 'Oranmiyan, warrior founder of two kingdoms, as Ife, Benin and Oyo remember him.',
		reading: 'Benin\u2019s tradition puts his time there first and Oyo\u2019s says little of it; the order here is one reading, and the line between towns is a sketch.',
		dashed: true
	}
);

const oyoSouth = journey(
	'Oyo moves south',
	[
		{ name: 'Oyo-Ile', t: 8.2, note: 'The old capital is abandoned in the wars, about 1835.' },
		[4.1, 8.4],
		{ name: 'Oyo', note: 'Alaafin Atiba builds a new Oyo in the south.' }
	],
	{ note: 'The court leaves the savanna capital for the edge of the forest.' }
);

export const world: World = {
	title: 'The Yoruba country, with orun above it',
	caption:
		'The world is two halves, like a closed calabash: orun, the sky, where Olodumare and the orisha live, and aye, the earth, made at Ife on the waters of Olokun. On earth the story runs from Ife out to the crowned towns it founded, north to Oyo and south to the ports the slave ships sailed from, and across the ocean to Bahia and Cuba.',
	diagram: {
		layers: ['Orun: Olodumare, the orisha and the ancestors', 'Aye: the earth and its people', 'The waters of Olokun'],
		places: [
			{ id: 'olodumare', name: 'Olodumare', x: 50, y: 8, weight: 1, gloss: 'Far above, with no shrines' },
			{ id: 'ife', name: 'Ife', x: 50, y: 36, weight: 1, gloss: 'The first dry land, where the chain came down' },
			{ id: 'olokun', name: 'Olokun', x: 50, y: 55, weight: 2, gloss: 'Owner of the sea and the deep water' }
		],
		links: [
			{ a: 'olodumare', b: 'ife', label: 'the chain', dashed: true },
			{ a: 'ife', b: 'olokun' }
		]
	},
	geo: {
		box: [1.7, 6.0, 6.3, 9.5],
		credit: 'Some positions \u00a9 OpenStreetMap contributors (ODbL)',
		places,
		routes: [oranmiyan, oyoSouth],
		insets: [
			{ name: 'Bahia', box: [-39.2, -13.2, -38.3, -12.4] },
			{ name: 'Havana and Matanzas', box: [-82.6, 22.85, -81.4, 23.3] }
		],
		regions: [
			{ name: 'Oyo', lon: 3.6, lat: 8.55 },
			{ name: 'Nupe', lon: 5.6, lat: 9.3 },
			{ name: 'Igbomina', lon: 4.95, lat: 8.35 },
			{ name: 'Ijesa', lon: 4.85, lat: 7.5 },
			{ name: 'Ekiti', lon: 5.4, lat: 7.95 },
			{ name: 'Ijebu', lon: 4.2, lat: 6.95 },
			{ name: 'Egba', lon: 3.2, lat: 7.35 },
			{ name: 'Ketu', lon: 2.45, lat: 7.6 },
			{ name: 'Dahomey', lon: 2.1, lat: 7.1 },
			{ name: 'Benin (Edo)', lon: 5.85, lat: 6.7 }
		],
		features: {
			water: [
				{ name: 'Bight of Benin', kind: 'gulf', at: [3.3, 6.12], rank: 1 },
				{ name: 'Lagos Lagoon', kind: 'lake', at: [3.5225, 6.5016], rank: 2 },
				{ name: 'Niger (Odo Oya)', kind: 'river', at: [5.4, 8.85], angle: -25, rank: 1 },
				{ name: 'Ogun', kind: 'river', at: [3.42, 7.6], angle: 80, rank: 2 },
				{ name: 'Osun', kind: 'river', at: [4.3, 7.45], angle: 60, rank: 2 },
				{ name: 'Oba', kind: 'river', at: [4.1457, 7.4739], angle: 70, rank: 3 },
				{ name: 'Ou\u00e9m\u00e9', kind: 'river', at: [2.45, 7.0], angle: 85, rank: 3 }
			],
			rivers: [
				{ name: 'Ogun', rank: 2, points: [[3.45, 8.6], [3.5, 8.2], [3.45, 7.8], [3.38, 7.4], [3.35, 7.16], [3.36, 6.9], [3.4, 6.6]] },
				{ name: 'Osun', rank: 2, points: [[5.0, 7.95], [4.8, 7.85], [4.56, 7.76], [4.44, 7.73], [4.3, 7.55], [4.15, 7.2], [4.06, 6.85], [4.062, 6.5632]] }
			],
			ranges: [{ name: 'Idanre hills', rank: 3, hills: true, points: [[5.05, 7.16], [5.11, 7.11], [5.16, 7.06]] }]
		}
	}
};
