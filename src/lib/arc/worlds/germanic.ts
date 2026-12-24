import type { Pt, World } from './index';

/*
 * The heroes\u2019 world on real geography: the Rhine of the Burgundians, the
 * Danube road to Etzel\u2019s court, Dietrich\u2019s Verona and Ravenna, and
 * the Danish and Swedish halls of Beowulf.
 *
 * Positions: Wikipedia\u2019s coordinates (via its API, December 2026), and
 * Wikidata or German and Norwegian Wikipedia where English had none
 * (Pf\u00f6rring, Ottarsh\u00f6gen, the Ardre stones, the Gallehus horns).
 * Story places with no real site (Etzel\u2019s castle, the hoard\u2019s
 * resting place, Siegfried\u2019s spring, the Geats\u2019 land) are the usual
 * identifications, marked uncertain. The Nibelungenlied\u2019s Danube towns
 * are named in the poem itself (aventiure 21 for Kriemhild\u2019s journey,
 * 25\u201327 for the Burgundians\u2019). t values are the moments in
 * universes/germanic.ts.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const WD = (title: string) => `Wikidata: ${title}`;
const NL = (av: string, title: string) => `Nibelungenlied, aventiure ${av}; ${W(title)}`;

const WORMS: Pt = [8.3653, 49.6319];
const PFORRING: Pt = [11.6890, 48.8081];
const MEHRING: Pt = [11.5333, 48.7667];
const PASSAU: Pt = [13.4647, 48.5744];
const EFERDING: Pt = [14.0333, 48.3167];
const ENNS: Pt = [14.475, 48.2167];
const POCHLARN: Pt = [15.2, 48.2];
const MELK: Pt = [15.35, 48.2333];
const MAUTERN: Pt = [15.5768, 48.3943];
const TRAISMAUER: Pt = [15.7444, 48.35];
const TULLN: Pt = [16.05, 48.3333];
const VIENNA: Pt = [16.3725, 48.2083];
const HAINBURG: Pt = [16.9461, 48.1458];
const MOSON: Pt = [17.2687, 47.8737];
const ETZEL: Pt = [18.7403, 47.7856];
const LEJRE: Pt = [11.975, 55.6044];
const GEATLAND: Pt = [13.2, 58.2];

export const world: World = {
	title: 'Great Germania, after Ptolemy',
	caption:
		'Ptolemy\u2019s map of Germany, the lands between the Rhine, the Danube and the northern sea, as Tacitus\u2019s readers knew them; this Greek copy was made in 1420. The map is the world of the heroes: the Rhine of the Burgundians, Attila\u2019s court on the Danube, Dietrich\u2019s Verona and the Danish halls of Beowulf.',
	image: {
		src: '/arc/worlds/germanic.webp',
		alt: 'A hand-drawn manuscript map in blue and brown: a coastline along the top with islands, rivers running north across a gridded land, brown strokes for mountain ranges, and tiny Greek place names everywhere.',
		credit: 'Fourth map of Europe, Great Germania, from a Greek manuscript of Ptolemy\u2019s Geography, British Library, Burney MS 111, f. 28r',
		made: 'about 1420'
	},
	geo: {
		box: [-3, 44.6, 20.5, 60.4],
		period: 'Coasts and rivers are today\u2019s. The Rhine and Danube were not yet straightened, and the Wadden coast of Frisia, where Hygelac fell, has shifted since.',
		places: [
			// Beowulf and the North
			{ name: 'Heorot (Lejre)', lon: LEJRE[0], lat: LEJRE[1], kind: 'capital', rank: 1, t: 4.2, uncertain: true, src: W('Lejre'), note: 'Hrothgar\u2019s hall, where Beowulf tears off Grendel\u2019s arm. Lejre, seat of the Skj\u00f6ldung kings, is the usual identification; great halls have been dug up there.' },
			{ name: 'Land of the Geats', lon: GEATLAND[0], lat: GEATLAND[1], kind: 'realm', rank: 1, t: 4.7, uncertain: true, src: W('Geats'), note: 'Beowulf\u2019s home, where he rules fifty winters and dies fighting the dragon. Most place the Geats in V\u00e4sterg\u00f6tland; some argue for Gotland or Jutland.' },
			{ name: 'Gamla Uppsala', lon: 17.629, lat: 59.897, kind: 'holy', rank: 2, src: W('Gamla Uppsala'), note: 'The Swedish kings\u2019 mounds and temple; the Scylfings who fight the Geats in Beowulf are this royal house.' },
			{ name: 'Ottarsh\u00f6gen', lon: 17.5755, lat: 60.1415, kind: 'site', rank: 3, src: WD('Ottarsh\u00f6gen'), note: 'A mound at Vendel held to be the grave of Ohthere, the Swedish king whose wars with the Geats Beowulf recalls.' },
			{ name: 'Valsg\u00e4rde', lon: 17.6263, lat: 59.9261, kind: 'site', rank: 3, src: W('Valsg\u00e4rde'), note: 'Boat graves with helmets like Beowulf\u2019s boar-crested helms.' },
			{ name: 'Sutton Hoo', lon: 1.3389, lat: 52.0897, kind: 'site', rank: 1, t: 2.1, src: W('Sutton Hoo'), note: 'An English king\u2019s ship burial of about 625, very like the ship funeral of Scyld Scefing that opens Beowulf.' },
			{ name: 'Hygelac\u2019s last raid', lon: 5.9, lat: 51.9, kind: 'battle', rank: 3, t: 4.6, uncertain: true, src: W('Hygelac'), note: 'Hygelac falls raiding the Frisians and Franks; Gregory of Tours records the real raid, about 520, on the lower Rhine. Spot unknown.' },
			{ name: 'Finnsburg', lon: 5.8, lat: 53.15, kind: 'battle', rank: 3, t: 2.8, uncertain: true, src: W('Finnesburg Fragment'), note: 'Danes and Frisians break their peace at Finn\u2019s hall, sung at Heorot. Somewhere in Frisia; the hall itself is unknown.' },
			{ name: 'Gallehus horns', lon: 8.8126, lat: 54.9587, kind: 'site', rank: 3, src: WD('Golden Horns of Gallehus'), note: 'Two gold horns found here, one signed in runes by Hlewagastiz about 400: one of the oldest lines of verse in a Germanic tongue.' },
			{ name: 'R\u00f6k runestone', lon: 14.7756, lat: 58.295, kind: 'site', rank: 3, src: W('R\u00f6k runestone'), note: 'About 800, it remembers Theodoric riding his horse by the shore: the Swedes knew Dietrich of Bern too.' },
			{ name: 'Ardre stones', lon: 18.6968, lat: 57.3795, kind: 'site', rank: 3, t: 3.5, src: WD('Ardre image stones'), note: 'A Gotland picture stone shows Weland\u2019s smithy and his flight, the same tale as the English Deor.' },
			// Weland in England and France
			{ name: 'Wayland\u2019s Smithy', lon: -1.5961, lat: 51.5668, kind: 'ruin', rank: 3, t: 3.5, src: W('Wayland\u2019s Smithy'), note: 'A long barrow the Saxons called the smith\u2019s forge.' },
			{ name: 'Exeter', lon: -3.5297, lat: 50.7225, kind: 'holy', rank: 3, t: 3.5, src: W('Exeter Cathedral'), note: 'The cathedral keeps the Exeter Book, with Deor (Weland, Theodoric, Ermanaric) and Widsith, the poet who claims to have visited every king.' },
			{ name: 'Auzon (Franks Casket)', lon: 3.3725, lat: 45.3925, kind: 'site', rank: 3, t: 3.5, src: W('Auzon'), note: 'The whalebone Franks Casket, carved in Northumbria with Weland\u2019s revenge, turned up in a house here in the 1800s.' },
			// The Rhine
			{ name: 'Xanten', lon: 6.4539, lat: 51.6622, kind: 'capital', rank: 1, t: 5.1, src: NL('2', 'Xanten'), note: 'Siegfried grows up a king\u2019s son here, \u201cze Santen\u201d in the Netherlands of the poem.' },
			{ name: 'Worms', lon: WORMS[0], lat: WORMS[1], kind: 'capital', rank: 1, t: 5.3, src: NL('1', 'Worms, Germany'), note: 'Gunther\u2019s Burgundian court: Siegfried comes to win Kriemhild, the queens quarrel at the minster door, and Siegfried is brought home dead.' },
			{ name: 'Siegfried\u2019s spring', lon: 8.8833, lat: 49.6333, kind: 'nature', rank: 2, t: 6.15, uncertain: true, src: `Nibelungenlied, aventiure 16; ${W('Grasellenbach')}`, note: 'Hagen spears Siegfried as he drinks at a spring after the hunt in the Odenwald. Several villages claim the spring; Grasellenbach is one.' },
			{ name: 'The Rhine hoard', lon: 8.42, lat: 49.72, kind: 'nature', rank: 3, t: 6.25, uncertain: true, src: 'Nibelungenlied, aventiure 19', note: 'Hagen sinks the Nibelung gold in the Rhine \u201cze L\u00f4che\u201d, a place below Worms that has never been found.' },
			{ name: 'Lorsch Abbey', lon: 8.5697, lat: 49.6536, kind: 'holy', rank: 3, src: W('Lorsch Abbey'), note: 'In one version of the poem Queen Ute retires here and Siegfried\u2019s body is moved to the abbey.' },
			{ name: 'Wasigenstein', lon: 7.7017, lat: 49.0478, kind: 'battle', rank: 2, t: 5.45, uncertain: true, src: W('Ch\u00e2teau du Wasigenstein'), note: 'Walter of Aquitaine holds a pass in the Vosges against Gunther and his men; Hagen loses an eye (Waltharius). The rock castle is the traditional spot.' },
			{ name: 'Fulda', lon: 9.6753, lat: 50.5508, kind: 'holy', rank: 3, t: 8.2, src: W('Fulda'), note: 'The abbey where the Lay of Hildebrand was written down about 830.' },
			{ name: 'Merseburg', lon: 11.9928, lat: 51.3544, kind: 'holy', rank: 3, src: W('Merseburg'), note: 'The cathedral library that kept the two charms naming Wodan, Phol and Frija.' },
			{ name: 'Kalkriese', lon: 8.129, lat: 52.408, kind: 'battle', rank: 2, src: W('Kalkriese'), note: 'Arminius destroys three Roman legions in AD 9, the battle of the Teutoburg Forest; the field was found here in 1987.' },
			// The Danube road
			{ name: 'Pf\u00f6rring (Vergen)', lon: PFORRING[0], lat: PFORRING[1], kind: 'port', rank: 3, src: `Nibelungenlied, aventiure 21; German Wikipedia: Pf\u00f6rring`, note: 'Kriemhild reaches the Danube here on her way to marry Etzel.' },
			{ name: 'Gro\u00dfmehring (M\u00f6ringen)', lon: MEHRING[0], lat: MEHRING[1], kind: 'port', rank: 2, t: 6.6, uncertain: true, src: NL('25', 'Gro\u00dfmehring'), note: 'The Burgundians cross the flooded Danube; water-women tell Hagen none will come home, and he wrecks the ferry. Most identify M\u00f6ringen with Gro\u00dfmehring.' },
			{ name: 'Passau', lon: PASSAU[0], lat: PASSAU[1], kind: 'town', rank: 2, src: NL('21, 25', 'Passau'), note: 'Bishop Pilgrim\u2019s city, Kriemhild\u2019s uncle; both journeys stop here.' },
			{ name: 'Eferding', lon: EFERDING[0], lat: EFERDING[1], kind: 'village', rank: 3, src: NL('21', 'Eferding'), note: 'Everdingen, where Kriemhild\u2019s party camps.' },
			{ name: 'Enns', lon: ENNS[0], lat: ENNS[1], kind: 'town', rank: 3, src: `Nibelungenlied, aventiure 21; ${WD('Enns')}`, note: 'Ense, the border of R\u00fcdiger\u2019s march.' },
			{ name: 'P\u00f6chlarn (Bechelaren)', lon: POCHLARN[0], lat: POCHLARN[1], kind: 'fortress', rank: 1, src: NL('21, 27', 'P\u00f6chlarn'), note: 'Margrave R\u00fcdiger\u2019s castle, where he welcomes the Burgundians and betroths his daughter to Giselher, then must fight his guests at Etzel\u2019s court.' },
			{ name: 'Melk', lon: MELK[0], lat: MELK[1], kind: 'town', rank: 3, src: NL('21', 'Melk'), note: 'Medelike, a stop on the bridal road.' },
			{ name: 'Mautern', lon: MAUTERN[0], lat: MAUTERN[1], kind: 'town', rank: 3, src: NL('21', 'Mautern an der Donau'), note: 'Mutaren, a stop on the bridal road.' },
			{ name: 'Traismauer', lon: TRAISMAUER[0], lat: TRAISMAUER[1], kind: 'town', rank: 3, src: NL('21', 'Traismauer'), note: 'Treisenm\u00fbre, Etzel\u2019s town, where Kriemhild waits four days.' },
			{ name: 'Tulln', lon: TULLN[0], lat: TULLN[1], kind: 'town', rank: 3, src: NL('22', 'Tulln an der Donau'), note: 'Tulne, where Etzel rides out to meet his bride.' },
			{ name: 'Vienna', lon: VIENNA[0], lat: VIENNA[1], kind: 'city', rank: 2, t: 6.4, src: NL('22', 'Vienna'), note: 'Wiene, where Kriemhild marries Etzel in a feast of seventeen days.' },
			{ name: 'Hainburg', lon: HAINBURG[0], lat: HAINBURG[1], kind: 'fortress', rank: 3, src: NL('22', 'Hainburg an der Donau'), note: 'Heimburc, the old castle on the road east from Vienna.' },
			{ name: 'Moson (Misenburg)', lon: MOSON[0], lat: MOSON[1], kind: 'town', rank: 3, src: NL('22', 'Mosonmagyar\u00f3v\u00e1r'), note: 'Misenburc, the last stop before Etzel\u2019s castle.' },
			{ name: 'Etzel\u2019s castle', lon: ETZEL[0], lat: ETZEL[1], kind: 'capital', rank: 1, t: 6.85, uncertain: true, src: `${W('List of people, clan, and place names in Germanic heroic legend')}; ${W('Esztergom')}`, note: 'Etzelnburg, where Kriemhild has the Burgundians killed and the hall burned. Placed at Esztergom; Buda is the other candidate.' },
			{ name: '\u00d3buda', lon: 19.0333, lat: 47.55, kind: 'town', rank: 3, uncertain: true, src: W('\u00d3buda'), note: 'Old Buda, on the Roman town of Aquincum: the other place named as Etzel\u2019s castle.' },
			// Dietrich in Italy
			{ name: 'Verona (Bern)', lon: 10.9928, lat: 45.4386, kind: 'capital', rank: 1, t: 7.8, src: W('Verona'), note: 'Dietrich\u2019s city in the German poems: he is driven out by Ermenrich and comes home after thirty years.' },
			{ name: 'Ravenna (Raben)', lon: 12.2017, lat: 44.4161, kind: 'battle', rank: 2, t: 7.3, src: W('Ravenna'), note: 'At the battle of Raben, Etzel\u2019s young sons in Dietrich\u2019s care are killed. The real Theoderic ruled from here.' },
			{ name: 'Theoderic\u2019s tomb', lon: 12.2092, lat: 44.425, kind: 'holy', rank: 3, src: WD('Mausoleum of Theodoric'), note: 'The real Theoderic\u2019s mausoleum, found empty; in legend Dietrich never dies but rides off on a black horse.' }
		],
		routes: [
			{
				name: 'Kriemhild\u2019s bridal journey',
				note: 'From Worms down the Danube to marry Etzel, stop by stop as the poem names them (aventiure 21\u201322).',
				points: [WORMS, [9.4, 49.2], [10.8, 48.95], PFORRING, PASSAU, EFERDING, ENNS, POCHLARN, MELK, MAUTERN, TRAISMAUER, TULLN, VIENNA, HAINBURG, MOSON, ETZEL],
				stops: [
					{ name: 'Worms', at: WORMS, is: 'real', src: W('Worms, Germany'), note: 'Aventiure 21: Kriemhild leaves her mother and brothers with R\u00fcdiger.' },
					{ name: 'Pf\u00f6rring', at: PFORRING, is: 'real', src: 'German Wikipedia: Pf\u00f6rring', note: 'Vergen: the party reaches the Danube.' },
					{ name: 'Passau', at: PASSAU, is: 'real', src: W('Passau'), note: 'Bishop Pilgrim welcomes his niece.' },
					{ name: 'Eferding', at: EFERDING, is: 'real', src: W('Eferding'), note: 'Everdingen.' },
					{ name: 'Enns', at: ENNS, is: 'real', src: WD('Enns'), note: 'Ense: across the river into R\u00fcdiger\u2019s march.' },
					{ name: 'P\u00f6chlarn', at: POCHLARN, is: 'real', src: W('P\u00f6chlarn'), note: 'Bechelaren: R\u00fcdiger\u2019s wife and daughter receive her.' },
					{ name: 'Melk', at: MELK, is: 'real', src: W('Melk'), note: 'Medelike.' },
					{ name: 'Mautern', at: MAUTERN, is: 'real', src: W('Mautern an der Donau'), note: 'Mutaren.' },
					{ name: 'Traismauer', at: TRAISMAUER, is: 'real', src: W('Traismauer'), note: 'Treisenm\u00fbre: four days\u2019 rest.' },
					{ name: 'Tulln', at: TULLN, is: 'real', src: W('Tulln an der Donau'), note: 'Aventiure 22: Etzel meets her with his kings and Dietrich.' },
					{ name: 'Vienna', at: VIENNA, t: 6.4, is: 'real', src: W('Vienna'), note: 'The wedding, at Whitsun, with seventeen days of feasting.' },
					{ name: 'Hainburg', at: HAINBURG, is: 'real', src: W('Hainburg an der Donau'), note: 'Heimburc.' },
					{ name: 'Moson', at: MOSON, is: 'real', src: W('Mosonmagyar\u00f3v\u00e1r'), note: 'Misenburc.' },
					{ name: 'Etzel\u2019s castle', at: ETZEL, is: 'guess', src: W('Esztergom'), note: 'Etzelnburg; Esztergom or Buda.' }
				]
			},
			{
				name: 'The Burgundians\u2019 last ride',
				note: 'Gunther, Hagen and their men answer Kriemhild\u2019s invitation and ride to their deaths (aventiure 25\u201327).',
				points: [WORMS, [9.4, 49.6], [10.6, 49.1], MEHRING, PASSAU, ENNS, POCHLARN, [16.3, 48.2], ETZEL],
				stops: [
					{ name: 'Worms', at: WORMS, is: 'real', src: W('Worms, Germany'), note: 'Aventiure 25: they set out against Hagen\u2019s advice and Ute\u2019s dream.' },
					{ name: 'M\u00f6ringen', at: MEHRING, t: 6.6, is: 'guess', src: W('Gro\u00dfmehring'), note: 'At the Danube the water-women warn Hagen; he throws the chaplain in and wrecks the ferry. Most read M\u00f6ringen as Gro\u00dfmehring.' },
					{ name: 'Passau', at: PASSAU, is: 'real', src: W('Passau'), note: 'After a night fight with the Bavarians Gelfrat and Else, they reach Bishop Pilgrim.' },
					{ name: 'P\u00f6chlarn', at: POCHLARN, is: 'real', src: W('P\u00f6chlarn'), note: 'Aventiure 27: R\u00fcdiger feasts them, gives gifts and betroths his daughter to Giselher.' },
					{ name: 'Etzel\u2019s castle', at: ETZEL, t: 6.85, is: 'guess', src: W('Esztergom'), note: 'Dietrich rides out to warn them; in the end the hall burns and all are killed.' }
				]
			},
			{
				name: 'Beowulf\u2019s voyage to Heorot',
				note: 'Beowulf sails with fourteen men from the land of the Geats, and the next day sees the Danish cliffs (lines 194\u2013228).',
				reading: 'One reading: the Geats\u2019 land as V\u00e4sterg\u00f6tland and Heorot as Lejre are the usual identifications, not the poem\u2019s words.',
				points: [GEATLAND, [11.9, 57.7], [11.5, 56.6], [12.3, 56.0], LEJRE],
				stops: [
					{ name: 'Land of the Geats', at: GEATLAND, t: 4.02, is: 'guess', src: W('Geats'), note: 'He hears of Grendel and chooses fourteen men.' },
					{ name: 'Heorot', at: LEJRE, t: 4.2, is: 'guess', src: W('Lejre'), note: 'He waits for Grendel in the dark hall and tears off his arm.' }
				]
			}
		],
		regions: [
			{ name: 'Germania', lon: 10.5, lat: 51.8 },
			{ name: 'Burgundians', lon: 7.6, lat: 49.2 },
			{ name: 'Danes', lon: 9.3, lat: 56.2 },
			{ name: 'Geats', lon: 13.8, lat: 58.6 },
			{ name: 'Swedes', lon: 16.5, lat: 59.7 },
			{ name: 'Frisians', lon: 6.2, lat: 53.2 },
			{ name: 'Huns', lon: 18.6, lat: 46.6 },
			{ name: 'Goths in Italy', lon: 11.5, lat: 45.1 },
			{ name: 'Angles and Saxons', lon: -1.0, lat: 52.6 }
		],
		features: {
			water: [
				{ name: 'North Sea', kind: 'sea', at: [3.5, 55.5], rank: 1 },
				{ name: 'Baltic Sea', kind: 'sea', at: [17.0, 55.6], rank: 1 },
				{ name: 'Adriatic Sea', kind: 'sea', at: [13.6, 44.9], angle: -35, rank: 2 },
				{ name: 'English Channel', kind: 'sea', at: [-1.5, 50.2], rank: 2 },
				{ name: 'Kattegat', kind: 'strait', at: [11.6, 56.9], rank: 2 },
				{ name: 'Skagerrak', kind: 'strait', at: [9.2, 57.9], rank: 3 },
				{ name: '\u00d8resund', kind: 'strait', at: [12.75, 55.85], angle: -70, rank: 3 },
				{ name: 'Wadden Sea', kind: 'sea', at: [6.6, 53.6], rank: 3 },
				{ name: 'Rhine', kind: 'river', at: [7.75, 50.25], angle: -55, rank: 2 },
				{ name: 'Danube', kind: 'river', at: [14.8, 48.38], rank: 2 },
				{ name: 'Main', kind: 'river', at: [10.1, 50.0], rank: 3 },
				{ name: 'Lake V\u00e4nern', kind: 'lake', at: [13.4, 58.9], rank: 3 },
				{ name: 'Lake Garda', kind: 'lake', at: [10.65, 45.65], rank: 3 }
			],
			ranges: [
				{ name: 'Alps', points: [[6.9, 45.8], [8.5, 46.4], [10.5, 46.6], [12.5, 46.9], [14.5, 47.2], [16.0, 47.6]], rank: 1 },
				{ name: 'Vosges (Waskenwald)', points: [[6.9, 47.85], [7.1, 48.3], [7.35, 48.75], [7.7, 49.05]], rank: 2 },
				{ name: 'Odenwald', hills: true, points: [[8.65, 49.85], [8.85, 49.65], [9.05, 49.45]], rank: 3 },
				{ name: 'Black Forest', hills: true, points: [[8.0, 47.7], [8.2, 48.2], [8.4, 48.8]], rank: 3 },
				{ name: 'Teutoburg Forest', hills: true, points: [[7.9, 52.3], [8.4, 52.05], [8.9, 51.8]], rank: 3 },
				{ name: 'Bohemian Forest', hills: true, points: [[12.5, 49.6], [13.2, 49.1], [13.9, 48.75]], rank: 3 }
			],
			biomes: [
				{ kind: 'forest', name: 'Odenwald', rank: 3, points: [[8.62, 49.85], [8.95, 49.8], [9.2, 49.55], [9.15, 49.38], [8.85, 49.4], [8.65, 49.6]] }
			],
			lines: [
				{ name: 'Roman frontier, sketched', kind: 'border', rank: 3, points: [[7.33, 50.5], [8.0, 50.35], [8.7, 50.4], [8.95, 50.1], [9.35, 49.6], [9.6, 49.0], [10.1, 48.95], [11.0, 49.05], [11.78, 48.85]] }
			]
		}
	}
};
