import type { GeoMap, Journey, Pt, World } from './index';

/*
 * The Manden and the upper and middle Niger, where the griots set Sundiata's
 * story: the hunters' kingdom round Kangaba and Niani, the exile north by
 * Wagadou to Mema, the return to Kirina, and the empire after.
 *
 * Positions: English Wikipedia's coordinates (via its API, checked December
 * 2026), Wikidata for the village of Niani, and OpenStreetMap (ODbL) for
 * nothing but a cross-check. Many of the epic's places have no agreed site:
 * the capital Niani, Sosso, Do, Mema's royal town, Kouroukan Fouga, and the
 * exile's halts at Djedeba and Tabon. Candidates are marked uncertain with
 * the doubt in the note, and the halts nobody has placed are named in the
 * journey notes, not pinned. Story order and names follow D.T. Niane's
 * telling (1960) unless a note says otherwise. t values are the moments in
 * universes/sundiata.ts.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const WD = (id: string, name: string) => `Wikidata ${id} (${name})`;

type Places = GeoMap['places'];

const places: Places = [
	// The Manden
	{ name: 'Niani', lon: -8.3842, lat: 11.3797, kind: 'capital', rank: 1, uncertain: true, src: WD('Q3339489', 'Niani village'), note: 'Sundiata\u2019s city in Niane\u2019s telling, on the Sankarani; excavated in the 1960s, but many historians doubt it was the capital, and others look to Dakajalan or a site on the Niger.' },
	{ name: 'Kouroukan Fouga (Kangaba)', lon: -8.4167, lat: 11.9333, kind: 'holy', rank: 1, t: 8.3, uncertain: true, src: W('Kangaba'), note: 'The clearing where the allies proclaim Sundiata mansa and the clans get their places; Niane puts it by Kangaba, others at Dakajalan. Kangaba\u2019s Kamabolon, the sacred house of the Keita, is re-roofed here every seven years.' },
	{ name: 'Kirina', lon: -8.1516, lat: 12.3063, kind: 'battle', rank: 1, t: 7.5, src: W('Battle of Kirina'), note: 'The battle, about 1235: Sundiata\u2019s arrow tipped with a white cock\u2019s spur grazes Soumaoro, and his power leaves him.' },
	{ name: 'Siby', lon: -8.3333, lat: 12.3786, kind: 'town', rank: 2, t: 6.6, src: W('Siby, Mali'), note: 'Sibi, where the allies gather before Kirina: Kamandjan, king of Sibi, and Tiramakan, Fakoli and the others join Sundiata.' },
	{ name: 'Narena', lon: -8.3667, lat: 12.3667, kind: 'town', rank: 3, src: W('Narena'), note: 'A Manden town in the hills by Siby, on the old road to the gold of Bure.' },
	{ name: 'Koulikoro', lon: -7.5583, lat: 12.8611, kind: 'nature', rank: 2, t: 7.6, src: W('Koulikoro'), note: 'The hills where the beaten Soumaoro flees and vanishes into the rock.' },
	{ name: 'Sosso (by Boron)', lon: -7.5072, lat: 14.0075, kind: 'ruin', rank: 1, t: 5.1, uncertain: true, src: W('Sosso Empire'), note: 'Soumaoro\u2019s city, razed after Kirina. Since the 1880s griots have tied it to a village called Sosso near Boron, marked here at Boron; Stephan B\u00fchnen argues for the Futa Jallon instead.' },
	{ name: 'Niagassola', lon: -9.1167, lat: 12.3167, kind: 'holy', rank: 2, t: 5.3, src: W('Niagassola'), note: 'The Kouyat\u00e9 griots, Balla Fass\u00e9k\u00e9\u2019s line, keep the Sosso Bala here, said to be Soumaoro\u2019s own balafon.' },
	{ name: 'Sankarani river', lon: -8.3128, lat: 12.0042, kind: 'nature', rank: 2, t: 9.2, src: W('Sankarani River'), note: 'In most tellings Sundiata drowns in it, about 1255; in others an arrow kills him at a festival.' },
	{ name: 'Bamako', lon: -8.0028, lat: 12.6392, kind: 'town', rank: 3, src: W('Bamako'), note: 'Today\u2019s capital of Mali, on the Niger just below the Manden hills; a small place in Sundiata\u2019s time.' },
	{ name: 'Kita', lon: -9.4875, lat: 13.0389, kind: 'town', rank: 3, src: W('Kita, Mali'), note: 'Town under its flat-topped mountain on the western edge of the Manden.' },
	{ name: 'Kankan', lon: -9.3, lat: 10.3833, kind: 'town', rank: 3, src: W('Kankan'), note: 'The Milo river town where griots and scholars met in 1998 to write down the Kouroukan Fouga from their tellings.' },
	{ name: 'Bure goldfields (Siguiri)', lon: -9.1667, lat: 11.4167, kind: 'site', rank: 2, src: W('Siguiri'), note: 'The goldfields of Bure round Siguiri, at the meeting of the Tinkisso and the Niger, that made Mali rich.' },
	{ name: 'Kissidougou', lon: -10.1, lat: 9.1833, kind: 'town', rank: 3, t: 5.5, src: W('Kissidougou'), note: 'In Niane\u2019s telling, Dankaran Touman flees Soumaoro into the forest and founds it.' },
	{ name: 'Futa Jallon', lon: -12.2975, lat: 11.315, kind: 'nature', rank: 3, uncertain: true, src: W('Fouta Djallon'), note: 'Highlands where the Niger rises; one historian\u2019s candidate for Sosso\u2019s heartland, a minority view.' },
	// The buffalo of Do
	{ name: 'Do', lon: -5.2733, lat: 13.3681, kind: 'realm', rank: 2, t: 1.5, uncertain: true, src: W('S\u00e9gou Region'), note: 'The land of the buffalo woman, where the two hunters win Sogolon. Tellings put Do on the Niger downstream of the Manden, toward S\u00e9gou; it is marked at the region\u2019s centre.' },
	{ name: 'S\u00e9gou', lon: -6.2667, lat: 13.45, kind: 'town', rank: 3, src: W('S\u00e9gou'), note: 'The Bambara kingdom\u2019s capital from the 1700s, in the country tellings call Do.' },
	{ name: 'Nyamina', lon: -6.9819, lat: 13.3167, kind: 'port', rank: 3, src: W('Nyamina'), note: 'An old river port of the middle Niger, below the Manden.' },
	// The exile and the north
	{ name: 'Wagadou (Koumbi Saleh)', lon: -7.9686, lat: 15.7656, kind: 'ruin', rank: 1, src: W('Koumbi Saleh'), note: 'The old capital of Ghana, already fallen from its greatness; its king shelters the exiles before they go on to Mema.' },
	{ name: 'Mema', lon: -5.0, lat: 15.2, kind: 'realm', rank: 1, t: 4.7, uncertain: true, src: W('M\u00e9ma'), note: 'The Soninke kingdom west of Lake Debo whose king, Moussa Tounkara, makes Sundiata his heir and lends him horsemen. Its royal town is not known; marked at the region.' },
	{ name: 'Nara', lon: -7.2875, lat: 15.1681, kind: 'town', rank: 3, src: W('Nara, Mali'), note: 'A Sahel town on the old road between Wagadou and the Niger.' },
	{ name: 'N\u00e9ma', lon: -7.25, lat: 16.6167, kind: 'town', rank: 3, src: W('N\u00e9ma'), note: 'A Sahel town in what was Ghana\u2019s country.' },
	{ name: 'Walata', lon: -7.025, lat: 17.3, kind: 'town', rank: 2, src: W('Oualata'), note: 'Mali\u2019s northern gate on the desert road, where Ibn Battuta crossed into the empire in 1352.' },
	{ name: 'Awdaghust', lon: -10.4167, lat: 17.4167, kind: 'ruin', rank: 3, src: W('Aoudaghost'), note: 'Ghana\u2019s great caravan town on the desert road, long in ruins by Sundiata\u2019s time.' },
	// The Inland Delta and the empire
	{ name: 'Dia', lon: -4.9569, lat: 14.3519, kind: 'town', rank: 3, src: W('Dia, Mali'), note: 'One of the oldest towns of the Inland Delta, home of Muslim scholars long before Mali.' },
	{ name: 'Djenn\u00e9', lon: -4.555, lat: 13.9056, kind: 'city', rank: 2, src: W('Djenn\u00e9'), note: 'A trading city of the Inland Delta, on the gold and salt roads.' },
	{ name: 'Djenn\u00e9-Djenno', lon: -4.5403, lat: 13.8906, kind: 'ruin', rank: 3, src: W('Djenn\u00e9-Djenno'), note: 'The old city beside Djenn\u00e9, where the terracotta horsemen were made.' },
	{ name: 'Mopti', lon: -4.1986, lat: 14.4958, kind: 'port', rank: 3, src: W('Mopti'), note: 'Where the Bani meets the Niger, in the heart of the Inland Delta.' },
	{ name: 'Timbuktu', lon: -3.0094, lat: 16.7758, kind: 'city', rank: 1, t: 9.4, src: W('Timbuktu'), note: 'Mansa Musa builds the Djinguereber mosque here on his way home from Mecca, 1325.' },
	{ name: 'Gao', lon: -0.05, lat: 16.2667, kind: 'city', rank: 2, src: W('Gao'), note: 'The Songhai city on the Niger, held by Mali in its greatest years.' }
];

const at = (name: string): Pt => {
	const p = places.find((q) => q.name === name);
	if (!p) throw new Error(`sundiata map: no place called ${name}`);
	return [p.lon, p.lat];
};

function journey(
	name: string,
	legs: (Pt | { name: string; t?: number; note?: string; is?: 'real' | 'invented' | 'guess' })[],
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
		stops.push({ name: leg.name, at: where, t: leg.t ?? p?.t, note: leg.note, is: leg.is ?? (p?.uncertain ? 'guess' : 'real'), src: p?.src });
	}
	return { name, points, stops, ...extra };
}

const exile = journey(
	'Sogolon\u2019s exile',
	[
		{ name: 'Niani', t: 4.1, note: 'Sassouma\u2019s sorcery fails, but Sogolon takes her children away before worse comes.' },
		[-8.6, 12.6],
		[-8.4, 14.2],
		{ name: 'Wagadou (Koumbi Saleh)', note: 'After Djedeba and Tabon, whose places are not known, the king of Ghana receives them as kin.' },
		[-6.4, 15.6],
		{ name: 'Mema', note: 'Moussa Tounkara takes Sundiata to war, and makes him his heir.' }
	],
	{
		note: 'In Niane\u2019s order: from the Manden to Djedeba, to Tabon, to Wagadou, and on to Mema, seven years in all.',
		reading: 'Djedeba and Tabon are not on any map, and the line between the known halts is a sketch; the Gambian tellings send the exiles elsewhere.',
		dashed: true
	}
);

const ret = journey(
	'Sundiata\u2019s return',
	[
		{ name: 'Mema', t: 6.1, note: 'Messengers find him by the baobab leaves in Mema\u2019s market; he buries Sogolon and rides south with Mema\u2019s horsemen.' },
		[-5.9, 14.5],
		[-7.0, 13.4],
		[-7.9, 12.75],
		{ name: 'Siby', note: 'After the first fights at Tabon and Negueboria, the allies gather at Sibi under Kamandjan.' },
		{ name: 'Kirina', note: 'Nana Triban and Balla Fass\u00e9k\u00e9 bring Soumaoro\u2019s secret; the white cock\u2019s spur wins the day.' },
		{ name: 'Koulikoro', note: 'Soumaoro, chased by Sundiata, vanishes into the hills.' },
		{ name: 'Sosso (by Boron)', t: 7.6, note: 'Sundiata takes Sosso and razes it.' },
		[-7.9, 13.2],
		{ name: 'Kouroukan Fouga (Kangaba)', note: 'The allies proclaim him mansa.' }
	],
	{
		note: 'From Mema back to the Niger, the battle at Kirina, the fall of Sosso, and the assembly that founds Mali.',
		reading: 'One reading, after Niane: Sosso, Mema and Kouroukan Fouga are candidate sites, and the line between them is a sketch.'
	}
);

export const world: World = {
	title: 'The Mande world, as Majorca drew it in 1375',
	caption:
		'Forty years after Mansa Musa\u2019s pilgrimage, a mapmaker in Majorca drew the king of Mali enthroned in the middle of Africa with a nugget of gold. The map below marks the epic\u2019s places, from the Manden on the upper Niger to Mema, where Sundiata waited in exile.',
	image: {
		src: '/arc/worlds/sundiata.webp',
		alt: 'A painted medieval map: a crowned black king on a throne holds up a gold coin, among small towers for the cities of the Sahel and lines of writing in Catalan.',
		credit: 'Catalan Atlas, attributed to Abraham Cresques, sheet 6, Biblioth\u00e8que nationale de France. A European map, not a Mande one',
		made: '1375'
	},
	geo: {
		box: [-12.6, 9.0, 0.5, 17.8],
		places,
		routes: [exile, ret],
		regions: [
			{ name: 'Manden', lon: -8.75, lat: 11.75 },
			{ name: 'Ghana (Wagadou)', lon: -8.6, lat: 16.2 },
			{ name: 'Kaniaga', lon: -7.6, lat: 14.6 },
			{ name: 'Beledougou', lon: -7.95, lat: 13.55 },
			{ name: 'M\u00e9ma', lon: -5.3, lat: 15.5 },
			{ name: 'Inland Niger Delta', lon: -4.6, lat: 14.9 },
			{ name: 'Sahara', lon: -4.5, lat: 17.4 },
			{ name: 'Bambuk', lon: -11.4561, lat: 13.9005 },
			{ name: 'The forest', lon: -9.6, lat: 9.4 }
		],
		features: {
			water: [
				{ name: 'Niger', kind: 'river', at: [-6.7, 13.2], angle: -28, rank: 1 },
				{ name: 'Niger', kind: 'river', at: [-1.6, 16.45], angle: 10, rank: 3 },
				{ name: 'Sankarani', kind: 'river', at: [-8.3, 11.6], angle: 75, rank: 2 },
				{ name: 'Tinkisso', kind: 'river', at: [-10.0, 11.0], angle: 20, rank: 3 },
				{ name: 'Bani', kind: 'river', at: [-5.3, 13.0], angle: -40, rank: 2 },
				{ name: 'Bakoye', kind: 'river', at: [-9.0, 13.6], angle: -50, rank: 3 },
				{ name: 'Bafing', kind: 'river', at: [-10.9, 12.5], angle: 70, rank: 3 },
				{ name: 'Lake Debo', kind: 'lake', at: [-4.1, 15.3167], rank: 2 }
			],
			ranges: [
				{ name: 'Manding Mountains', rank: 2, hills: true, points: [[-7.95, 12.7], [-8.4167, 12.5667], [-8.9, 12.5], [-9.4, 12.75]] },
				{ name: 'Koulikoro hills', rank: 3, hills: true, points: [[-7.75, 12.88], [-7.45, 12.93]] },
				{ name: 'Futa Jallon', rank: 2, points: [[-12.4, 12.0], [-12.2, 11.4], [-11.9, 10.9], [-11.5, 10.5]] }
			]
		}
	}
};
