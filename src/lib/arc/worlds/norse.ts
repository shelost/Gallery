import type { Pt, World } from './index';

/*
 * The world of the people who told the Norse myths: Scandinavia, Iceland and
 * the islands and coasts of the North Atlantic, with the places where the
 * poems and sagas were set, carved and written down.
 *
 * Positions: Wikipedia\u2019s coordinates (via its API, December 2026), and
 * Wikidata or Swedish and Norwegian Wikipedia where English had none (the
 * Ramsund carving, the Altuna, Tj\u00e4ngvide and Ardre stones, the Gokstad
 * mound, Reykholt, Helgafell, the Hylestad church). Story references are to
 * the Poetic Edda, Snorri\u2019s Prose Edda and Heimskringla, Landn\u00e1mab\u00f3k
 * and the sagas. t values are the moments in universes/norse.ts.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const WD = (title: string) => `Wikidata: ${title}`;

const HAFRSFJORD: Pt = [5.6486, 58.928];
const SHETLAND: Pt = [-1.291, 59.8694];
const FAROE: Pt = [-6.7675, 62.0117];
const INGOLF: Pt = [-16.64, 63.8];
const REYKJAVIK: Pt = [-21.9425, 64.1458];
const LINDISFARNE: Pt = [-1.8025, 55.68];
const IONA: Pt = [-6.41, 56.33];
const DUBLIN: Pt = [-6.2603, 53.35];
const YORK: Pt = [-1.08, 53.96];

export const world: World = {
	title: 'Yggdrasil, and the Norse world',
	caption:
		'The ash Yggdrasil holds up the worlds: the gods above, the ring of land and sea with the serpent round it in the middle, and Hel\u2019s roots below. The picture was made for an English book in 1847, centuries after the poems. The map is the world of the people who told them: Scandinavia, Iceland and the isles they raided.',
	image: {
		src: '/arc/worlds/norse.webp',
		alt: 'A coloured engraving of a great tree rising through a round world: a disc of land in a sea ringed by a serpent, a rainbow bridge arching up, and the tree\u2019s roots reaching down to wells and coiling snakes.',
		credit: 'Oluf Olufsen Bagge, Yggdrasil, the mundane tree, in Northern Antiquities, London',
		made: 'published 1847'
	},
	diagram: {
		layers: ['The gods\u2019 worlds, at the top of the tree', 'Midgard and the giants, round the middle', 'Niflheim and Hel, under the roots'],
		places: [
			{ id: 'asgard', name: '\u00c1sgar\u00f0r', x: 50, y: 8, weight: 1, gloss: 'Home of the \u00c6sir, with Valhalla' },
			{ id: 'vanaheim', name: 'Vanaheimr', x: 28, y: 10, weight: 3, gloss: 'Home of the Vanir, Freyr and Freyja\u2019s kin' },
			{ id: 'alfheim', name: '\u00c1lfheimr', x: 72, y: 10, weight: 3, gloss: 'The light elves, given to Freyr' },
			{ id: 'midgard', name: 'Mi\u00f0gar\u00f0r', x: 50, y: 31, weight: 1, gloss: 'The world of people, walled with Ymir\u2019s brows' },
			{ id: 'jotunheim', name: 'J\u00f6tunheimr', x: 24, y: 31, weight: 2, gloss: 'The giants, out past the wall' },
			{ id: 'svartalfheim', name: 'Svart\u00e1lfaheimr', x: 76, y: 31, weight: 3, gloss: 'The dark elves and dwarves, who forge the gods\u2019 treasures' },
			{ id: 'muspell', name: 'Muspellsheimr', x: 82, y: 52, weight: 3, gloss: 'The fire in the south, where Surtr waits' },
			{ id: 'niflheim', name: 'Niflheimr', x: 18, y: 52, weight: 3, gloss: 'The mist and ice in the north' },
			{ id: 'hel', name: 'Hel', x: 50, y: 56, weight: 2, gloss: 'The dead who did not fall in battle; Baldr goes here' }
		],
		links: [
			{ a: 'asgard', b: 'midgard', label: 'Bifr\u00f6st' },
			{ a: 'midgard', b: 'hel', label: 'Herm\u00f3\u00f0r\u2019s road', dashed: true },
			{ a: 'asgard', b: 'vanaheim' },
			{ a: 'asgard', b: 'alfheim' },
			{ a: 'midgard', b: 'jotunheim' },
			{ a: 'midgard', b: 'svartalfheim' }
		]
	},
	geo: {
		box: [-25, 51, 24, 67.2],
		period: 'Coasts are today\u2019s. In the Viking age the land around Lake M\u00e4laren stood lower, so the lake was still an arm of the Baltic and Birka and Sigtuna were sea ports.',
		places: [
			// Sweden
			{ name: 'Gamla Uppsala', lon: 17.629, lat: 59.897, kind: 'holy', rank: 1, src: W('Gamla Uppsala'), note: 'The great temple of Thor, Odin and Freyr that Adam of Bremen describes, by the mounds of the Yngling kings.' },
			{ name: 'Sigtuna', lon: 17.7167, lat: 59.6167, kind: 'town', rank: 2, src: W('Sigtuna'), note: 'Ynglinga saga has Odin come from the east and settle by Lake M\u00e4laren at Old Sigtuna, close to the later town.' },
			{ name: 'Birka', lon: 17.5453, lat: 59.3361, kind: 'port', rank: 3, src: W('Birka'), note: 'The Swedish trading town on Bj\u00f6rk\u00f6, where Ansgar first preached Christ.' },
			{ name: 'Ramsund carving', lon: 16.6344, lat: 59.4413, kind: 'site', rank: 2, t: 4.5, src: 'Swedish Wikipedia: Sigurdsristningen', note: 'Sigurd stabs F\u00e1fnir from below and roasts his heart, cut in rock about 1030.' },
			{ name: 'Altuna stone', lon: 16.9318, lat: 59.8195, kind: 'site', rank: 3, t: 4.6, src: WD('Altuna Runestone'), note: 'Thor fishing for the Midgard Serpent, his foot through the bottom of the boat.' },
			{ name: 'Vendel', lon: 17.6017, lat: 60.1631, kind: 'site', rank: 3, src: W('Vendel'), note: 'Boat graves with helmets and swords of the age before the Vikings.' },
			{ name: 'R\u00f6k runestone', lon: 14.7756, lat: 58.295, kind: 'site', rank: 3, src: W('R\u00f6k runestone'), note: 'The longest runic text: riddles, an old hero list, and Theodoric on his horse.' },
			{ name: 'Upp\u00e5kra', lon: 13.17, lat: 55.6667, kind: 'holy', rank: 3, src: W('Upp\u00e5kra'), note: 'A small temple house used for centuries, in the richest site of early Sk\u00e5ne.' },
			{ name: 'Tj\u00e4ngvide stone', lon: 18.6524, lat: 57.3442, kind: 'site', rank: 3, src: WD('Tj\u00e4ngvide image stone'), note: 'A Gotland picture stone: a rider on an eight-legged horse, Sleipnir, welcomed with a horn.' },
			{ name: 'Ardre stones', lon: 18.6968, lat: 57.3795, kind: 'site', rank: 3, t: 4.6, src: WD('Ardre image stones'), note: 'Gotland stones with Thor and Hymir fishing and V\u00f6lundr\u2019s smithy.' },
			{ name: 'Stora Hammars stones', lon: 19.0287, lat: 57.853, kind: 'site', rank: 3, src: W('Stora Hammars stones'), note: 'Picture stones with a sacrifice and the endless battle of Hildr\u2019s father and lover.' },
			// Denmark
			{ name: 'Lejre', lon: 11.975, lat: 55.6044, kind: 'capital', rank: 1, src: W('Lejre'), note: 'Seat of the Skj\u00f6ldungs, Odin\u2019s line in Denmark; Snorri says Gefjon\u2019s son Skj\u00f6ldr ruled here.' },
			{ name: 'Roskilde', lon: 12.0833, lat: 55.65, kind: 'port', rank: 3, src: W('Roskilde'), note: 'Five Viking ships were sunk in its fjord to block the way in.' },
			{ name: 'Jelling', lon: 9.415, lat: 55.7536, kind: 'capital', rank: 2, src: W('Jelling'), note: 'Harald Bluetooth\u2019s stone, carved with Christ, says he made the Danes Christian.' },
			{ name: 'Hedeby', lon: 9.5653, lat: 54.4911, kind: 'town', rank: 2, src: W('Hedeby'), note: 'The great Danish market at the neck of Jutland, behind the Danevirke.' },
			{ name: 'Ribe', lon: 8.7622, lat: 55.3283, kind: 'town', rank: 3, src: W('Ribe'), note: 'The oldest town in Scandinavia, a market by 710.' },
			{ name: 'Trelleborg', lon: 11.2653, lat: 55.3942, kind: 'fortress', rank: 3, src: W('Trelleborg (Slagelse)'), note: 'One of Harald Bluetooth\u2019s perfect ring forts.' },
			{ name: 'Odense', lon: 10.3886, lat: 55.3958, kind: 'town', rank: 3, src: W('Odense'), note: '\u00d3\u00f0insv\u00e9, Odin\u2019s shrine: the town is named for the god.' },
			// Norway
			{ name: 'Hla\u00f0ir', lon: 10.4434, lat: 63.4463, kind: 'capital', rank: 2, src: W('Lade, Trondheim'), note: 'The heathen earls\u2019 seat near Trondheim, where H\u00e1kon Jarl kept the sacrifices.' },
			{ name: 'M\u00e6re', lon: 11.3949, lat: 63.934, kind: 'holy', rank: 3, src: W('M\u00e6re Church'), note: 'A chief heathen temple of the Tr\u00f8ndelag; a church stands on it.' },
			{ name: 'Stiklestad', lon: 11.5588, lat: 63.796, kind: 'battle', rank: 2, src: W('Stiklestad'), note: 'Saint Olaf falls in 1030; the old gods give way in Norway.' },
			{ name: 'Hafrsfjord', lon: HAFRSFJORD[0], lat: HAFRSFJORD[1], kind: 'battle', rank: 2, src: W('Hafrsfjord'), note: 'Harald Fairhair\u2019s sea battle; the sagas say chiefs fled his rule to Iceland.' },
			{ name: 'Avaldsnes', lon: 5.2832, lat: 59.3539, kind: 'capital', rank: 3, src: W('Avaldsnes'), note: 'Harald Fairhair\u2019s royal farm on the sea road north.' },
			{ name: 'Oseberg', lon: 10.6844, lat: 59.905, kind: 'site', rank: 2, src: W('Oseberg ship'), note: 'A queen\u2019s ship burial of 834, with a wagon, sledges and carved beasts.' },
			{ name: 'Gokstad', lon: 10.2531, lat: 59.1408, kind: 'site', rank: 3, src: 'Norwegian Wikipedia: Gokstadhaugen', note: 'A king\u2019s ship burial of about 900; the ship could sail the open sea.' },
			{ name: 'Borre', lon: 10.4594, lat: 59.3825, kind: 'site', rank: 3, src: W('Borre mound cemetery'), note: 'Mounds of the Yngling kings of Vestfold, whose line Ynglingatal traces to Freyr.' },
			{ name: 'Kaupang', lon: 10.1075, lat: 59.0308, kind: 'port', rank: 3, src: W('Kaupang'), note: 'Sciringes healh, the market Ohthere sailed to from the far north.' },
			{ name: 'Urnes', lon: 7.3226, lat: 61.2981, kind: 'holy', rank: 3, src: W('Urnes Stave Church'), note: 'A stave church whose carved beasts bite and coil like the serpent under the tree.' },
			{ name: 'Hylestad', lon: 7.5267, lat: 59.1014, kind: 'holy', rank: 3, t: 4.5, src: WD('Hylestad stave church'), note: 'The church door carved with Sigurd\u2019s whole story: Regin\u2019s forge, F\u00e1fnir and the heart.' },
			// Iceland
			{ name: '\u00deingvellir', lon: -21.0373, lat: 64.2538, kind: 'site', rank: 1, src: W('\u00deingvellir'), note: 'Iceland\u2019s assembly, scene of saga lawsuits, where the island chose Christ in 1000.' },
			{ name: 'Reykholt', lon: -21.3, lat: 64.6667, kind: 'village', rank: 1, src: WD('Reykholt'), note: 'Snorri Sturluson\u2019s farm, where he wrote the Prose Edda and was killed in 1241.' },
			{ name: 'Sk\u00e1lholt', lon: -20.5242, lat: 64.1256, kind: 'holy', rank: 2, src: W('Sk\u00e1lholt'), note: 'The bishop\u2019s seat whose bishop owned the Codex Regius, the one book of the Eddic poems.' },
			{ name: 'Oddi', lon: -20.3989, lat: 63.7667, kind: 'village', rank: 3, src: W('Oddi'), note: 'The learned farm where Snorri grew up.' },
			{ name: 'Hl\u00ed\u00f0arendi', lon: -19.9507, lat: 63.7248, kind: 'village', rank: 2, src: W('Hl\u00ed\u00f0arendi'), note: 'Gunnar\u2019s farm in Nj\u00e1ls saga: he turns back, the slope too fair to leave, and dies defending it.' },
			{ name: 'Berg\u00fe\u00f3rshvoll', lon: -20.33, lat: 63.636, kind: 'village', rank: 3, src: W('Berg\u00fe\u00f3rshvoll'), note: 'Nj\u00e1ll and his family are burned in their house.' },
			{ name: 'Hekla', lon: -19.6658, lat: 63.9922, kind: 'nature', rank: 2, src: W('Hekla'), note: 'The volcano people called the mouth of hell; Surtr\u2019s fire made real.' },
			{ name: 'Surtshellir', lon: -20.7277, lat: 64.7842, kind: 'nature', rank: 3, src: W('Surtshellir'), note: 'A lava cave named for Surtr, the fire giant who burns the world.' },
			{ name: 'Borg \u00e1 M\u00fdrum', lon: -21.9154, lat: 64.5615, kind: 'village', rank: 3, src: W('Borg \u00e1 M\u00fdrum'), note: 'Egill Skalla-Gr\u00edmsson\u2019s home, where he made his poem on the loss of his sons.' },
			{ name: 'Helgafell', lon: -22.7279, lat: 65.0426, kind: 'holy', rank: 3, src: WD('Helgafell'), note: 'The holy hill of Eyrbyggja saga, into which the dead of the family go.' },
			{ name: 'H\u00f3lar', lon: -19.1136, lat: 65.7319, kind: 'holy', rank: 3, src: W('H\u00f3lar'), note: 'The northern bishop\u2019s seat.' },
			{ name: 'Drangey', lon: -19.6883, lat: 65.9467, kind: 'nature', rank: 3, src: W('Drangey'), note: 'The sheer island where the outlaw Grettir holds out and dies.' },
			{ name: 'Reykjav\u00edk', lon: REYKJAVIK[0], lat: REYKJAVIK[1], kind: 'village', rank: 2, src: W('Reykjav\u00edk'), note: 'Ing\u00f3lfr settles where his high-seat pillars wash ashore.' },
			// The North Atlantic and the raids
			{ name: 'T\u00f3rshavn', lon: FAROE[0], lat: FAROE[1], kind: 'site', rank: 2, src: W('T\u00f3rshavn'), note: 'Thor\u2019s harbour, where the Faroese met in assembly on Tinganes.' },
			{ name: 'Jarlshof', lon: SHETLAND[0], lat: SHETLAND[1], kind: 'village', rank: 3, src: W('Jarlshof'), note: 'A Norse farm on Shetland, the first landfall west of Norway.' },
			{ name: 'Birsay', lon: -3.3017, lat: 59.1333, kind: 'capital', rank: 3, src: W('Birsay'), note: 'Seat of the earls of Orkney in Orkneyinga saga.' },
			{ name: 'Maeshowe', lon: -3.1882, lat: 58.9966, kind: 'site', rank: 3, src: W('Maeshowe'), note: 'An old tomb broken into by Norsemen, who cut runes on its walls.' },
			{ name: 'Kirkwall', lon: -2.9589, lat: 58.9822, kind: 'holy', rank: 3, src: W('St Magnus Cathedral'), note: 'Saint Magnus\u2019s cathedral, built by Earl R\u00f6gnvaldr in 1137.' },
			{ name: 'Iona', lon: IONA[0], lat: IONA[1], kind: 'holy', rank: 3, src: W('Iona'), note: 'Columba\u2019s monastery, raided in 795 and again and again.' },
			{ name: 'Lindisfarne', lon: LINDISFARNE[0], lat: LINDISFARNE[1], kind: 'holy', rank: 1, src: W('Lindisfarne'), note: 'The raid of 793 on its monastery begins the Viking age in English memory.' },
			{ name: 'J\u00f3rv\u00edk', lon: YORK[0], lat: YORK[1], kind: 'capital', rank: 2, src: W('York'), note: 'York, taken by the Great Army in 866 and a Norse kingdom until 954.' },
			{ name: 'Dublin', lon: DUBLIN[0], lat: DUBLIN[1], kind: 'port', rank: 2, src: W('Dublin'), note: 'The Norse town on the Liffey, founded in 841.' },
			{ name: 'Gosforth Cross', lon: -3.4316, lat: 54.4193, kind: 'site', rank: 2, t: 9.4, src: W('Gosforth Cross'), note: 'V\u00ed\u00f0arr tears the wolf\u2019s jaws apart, carved on a cross in Cumbria.' },
			{ name: 'Kirk Andreas', lon: -4.445, lat: 54.367, kind: 'holy', rank: 3, t: 9.4, src: W('Andreas (parish)'), note: 'Thorwald\u2019s Cross on Man: Odin, a raven on his shoulder, in the wolf\u2019s mouth.' },
			{ name: 'Tynwald', lon: -4.4814, lat: 54.1508, kind: 'site', rank: 3, src: W('Tynwald'), note: 'The Norse assembly of Man, still meeting.' },
			{ name: 'Repton', lon: -1.549, lat: 52.838, kind: 'fortress', rank: 3, src: W('Repton'), note: 'The Great Army\u2019s winter camp of 873.' },
			{ name: 'Maldon', lon: 0.7008, lat: 51.7153, kind: 'battle', rank: 3, src: W('Battle of Maldon'), note: 'In 991 Byrhtnoth lets the Vikings cross the causeway and dies; the English poem remembers it.' },
			{ name: 'Stamford Bridge', lon: -0.9117, lat: 53.99, kind: 'battle', rank: 2, src: W('Stamford Bridge, East Riding of Yorkshire'), note: 'Harald Hardrada falls in 1066: the last great Norse invasion of England.' }
		],
		routes: [
			{
				name: 'The road west to Iceland',
				note: 'The way the settlers sailed after Harald Fairhair\u2019s wars, by Shetland and the Faroes, as Landn\u00e1mab\u00f3k tells it.',
				reading: 'Landn\u00e1mab\u00f3k\u2019s story, written down two centuries later; archaeology dates the settlement to about 870 but not every detail.',
				points: [HAFRSFJORD, [1.0, 60.2], SHETLAND, FAROE, [-12.0, 63.4], INGOLF, [-19.0, 63.35], [-22.6, 63.85], REYKJAVIK],
				stops: [
					{ name: 'Hafrsfjord', at: HAFRSFJORD, is: 'real', src: W('Hafrsfjord'), note: 'Harald Fairhair wins Norway; chiefs who will not bow take ship.' },
					{ name: 'Shetland', at: SHETLAND, is: 'real', src: W('Jarlshof'), note: 'The first islands west, a day or two\u2019s sail.' },
					{ name: 'Faroe Islands', at: FAROE, is: 'real', src: W('T\u00f3rshavn'), note: 'The stepping stone halfway to Iceland.' },
					{ name: 'Ing\u00f3lfsh\u00f6f\u00f0i', at: INGOLF, is: 'real', src: W('Ing\u00f3lfsh\u00f6f\u00f0i'), note: 'Ing\u00f3lfr sees land, throws his high-seat pillars overboard and winters on this headland.' },
					{ name: 'Reykjav\u00edk', at: REYKJAVIK, is: 'real', src: W('Reykjav\u00edk'), note: 'Three years later his slaves find the pillars washed up here, and he settles.' }
				]
			},
			{
				name: 'The first raids',
				history: true,
				note: 'The raids as the chronicles record them, from the Norwegian coast to the monasteries of the islands and then to towns and kingdoms.',
				points: [[5.3, 60.4], [0.5, 57.5], LINDISFARNE, [-1.6, 57.6], [-5.0, 58.7], [-7.0, 57.2], IONA, [-6.0, 55.0], DUBLIN, [-4.0, 53.5], [-2.0, 53.6], YORK],
				stops: [
					{ name: 'Lindisfarne', at: LINDISFARNE, is: 'real', src: W('Lindisfarne'), note: '793: the Anglo-Saxon Chronicle\u2019s heathen men destroy God\u2019s church.' },
					{ name: 'Iona', at: IONA, is: 'real', src: W('Iona'), note: '795: the first raid on Columba\u2019s island.' },
					{ name: 'Dublin', at: DUBLIN, is: 'real', src: W('Dublin'), note: '841: the raiders winter and build a fortified port.' },
					{ name: 'York', at: YORK, is: 'real', src: W('York'), note: '866: the Great Army takes the city, which becomes J\u00f3rv\u00edk.' }
				]
			}
		],
		regions: [
			{ name: 'Norway', lon: 9.0, lat: 61.5 },
			{ name: 'Sweden', lon: 15.0, lat: 62.0 },
			{ name: 'Gotland', lon: 18.5, lat: 57.6 },
			{ name: 'Denmark', lon: 9.6, lat: 56.4 },
			{ name: 'Iceland', lon: -18.5, lat: 65.0 },
			{ name: 'Orkney', lon: -3.0, lat: 59.15 },
			{ name: 'England', lon: -1.5, lat: 52.6 },
			{ name: 'Ireland', lon: -8.0, lat: 53.0 }
		],
		features: {
			water: [
				{ name: 'Norwegian Sea', kind: 'sea', at: [2.0, 65.0], rank: 1 },
				{ name: 'North Sea', kind: 'sea', at: [3.0, 56.5], rank: 1 },
				{ name: 'Atlantic Ocean', kind: 'ocean', at: [-15.0, 58.5], rank: 1 },
				{ name: 'Baltic Sea', kind: 'sea', at: [19.5, 56.5], rank: 1 },
				{ name: 'Gulf of Bothnia', kind: 'gulf', at: [20.6, 62.5], angle: 70, rank: 2 },
				{ name: 'Skagerrak', kind: 'strait', at: [9.0, 57.9], rank: 2 },
				{ name: 'Kattegat', kind: 'strait', at: [11.5, 56.9], rank: 2 },
				{ name: '\u00d8resund', kind: 'strait', at: [12.75, 55.85], angle: -70, rank: 3 },
				{ name: 'Irish Sea', kind: 'sea', at: [-4.9, 53.9], rank: 2 },
				{ name: 'Lake M\u00e4laren', kind: 'lake', at: [17.2, 59.5], rank: 2 },
				{ name: 'Lake V\u00e4nern', kind: 'lake', at: [13.2, 58.9], rank: 3 },
				{ name: 'Lake V\u00e4ttern', kind: 'lake', at: [14.55, 58.3], angle: 70, rank: 3 },
				{ name: 'Trondheimsfjord', kind: 'gulf', at: [10.7, 63.65], rank: 3 },
				{ name: 'Sognefjord', kind: 'gulf', at: [6.3, 61.1], rank: 3 },
				{ name: 'Oslofjord', kind: 'gulf', at: [10.6, 59.4], angle: -80, rank: 3 },
				{ name: 'Limfjord', kind: 'strait', at: [9.2, 56.95], rank: 3 },
				{ name: 'Faxafl\u00f3i', kind: 'bay', at: [-22.8, 64.4], rank: 3 },
				{ name: 'Brei\u00f0afj\u00f6r\u00f0ur', kind: 'bay', at: [-23.2, 65.25], rank: 3 },
				{ name: 'Pentland Firth', kind: 'strait', at: [-3.1, 58.7], rank: 3 },
				{ name: 'Humber', kind: 'gulf', at: [-0.3, 53.62], rank: 3 }
			],
			ranges: [
				{ name: 'Scandinavian Mountains', points: [[7.3, 58.9], [8.0, 60.0], [8.6, 61.4], [10.5, 62.4], [12.5, 63.6], [14.0, 65.0], [15.8, 66.8]], rank: 1 },
				{ name: 'Jotunheimen', points: [[7.9, 61.45], [8.6, 61.65]], rank: 3 },
				{ name: 'Dovrefjell', points: [[9.0, 62.15], [9.7, 62.3]], rank: 3 },
				{ name: 'Pennines', hills: true, points: [[-1.9, 53.1], [-2.0, 53.7], [-2.15, 54.3], [-2.45, 54.8]], rank: 3 },
				{ name: 'Highlands', points: [[-5.6, 56.5], [-5.0, 56.9], [-4.4, 57.2], [-3.6, 57.0], [-3.0, 56.85]], rank: 3 }
			],
			lines: [{ name: 'Danevirke', kind: 'wall', rank: 2, points: [[9.33, 54.43], [9.45, 54.47], [9.57, 54.49], [9.62, 54.52]] }]
		}
	}
};
