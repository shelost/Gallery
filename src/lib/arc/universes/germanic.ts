import type { Universe } from '../types';

/*
 * The myth and heroic legend of the continental Germans and the
 * Anglo-Saxons: everything Germanic that is not Norse. Norse myth is its own
 * universe (norse.ts) and nothing from the Eddas is borrowed to fill gaps
 * here; where a figure has a Norse double, the note points across.
 *
 * Very little pre-Christian myth survives from the continent or from
 * England. What there is comes through Roman writers (Tacitus), through
 * Christian historians of the tribes (Jordanes, Paul the Deacon), and
 * through a handful of charms and poems copied by monks. There is no
 * creation story, no account of the gods' deeds and no end of the world.
 * So the band starts with myth and soon becomes heroic legend: Beowulf, the
 * Nibelungs and Dietrich of Bern.
 *
 * Siegfried and Sigurd are the same hero. The Norse band carries the
 * Völsung version (Sigurd, Brynhild the valkyrie, Gudrun, Atli killing her
 * brothers for gold); this band carries the German one, the Nibelungenlied,
 * where Kriemhild kills her own brothers to avenge Siegfried. Only the German
 * Siegfried is drawn here.
 *
 * The legends grew out of real events of the Migration period and fold
 * centuries together. Ermanaric the Goth died c. 375; the Burgundian kingdom
 * on the Rhine was destroyed in 436–437; Attila (Etzel) died in 453;
 * Theodoric the Great (Dietrich), born about 454, took Italy from Odoacer in
 * 493 and died in 526. In the legends all of them are alive at once. Hygelac
 * of Beowulf is the Chlochilaicus whose raid on Frisia Gregory of Tours
 * records, c. 521.
 *
 * The legends give order, not dates, and no years are invented. t is a
 * position in story order, one unit per age:
 *   0–1  Tuisto and Mannus           5–6  the Nibelung hoard
 *   1–2  the gods of the charms      6–7  Kriemhild's revenge
 *   2–3  the heroic dawn             7–8  Dietrich of Bern
 *   3–4  Wayland the smith           8–9  the last heroes
 *   4–5  Beowulf
 * The first two ages have no order between them in any source; Wayland is
 * put before Beowulf because Beowulf wears mail that is "Weland's work"
 *, and Beowulf before the Nibelungs only because the Danish
 * and Geatish kings sit earlier in Widsith's catalogue. From the Nibelungs
 * on, the order is the legends' own: Dietrich is already an exile at Etzel's
 * court when the Burgundians come, and Hildebrand meets his son on the way
 * home thirty years after leaving.
 *
 * `released` is the manuscript date where only the manuscript can be dated,
 * or the composition date where scholars agree on one; the label says which.
 */
const AGE_NAMES = [
	'Tuisto and Mannus',
	'The gods of the charms',
	'The heroic dawn',
	'Wayland the smith',
	'Beowulf',
	'The Nibelung hoard',
	'Kriemhild\u2019s revenge',
	'Dietrich of Bern',
	'The last heroes'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(8, Math.floor(t)))];

export const germanic: Universe = {
	id: 'germanic',
	name: 'Germanic mythology',
	kicker: 'The continent and the Anglo-Saxons: a few gods, then Beowulf, the Nibelungs and Dietrich of Bern',
	nature: 'Myth and heroic legend of the continental Germans and the Anglo-Saxons: a handful of gods and tribal ancestors, then the heroes of Beowulf, the Nibelungs and Dietrich of Bern. They give order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#b49a5e', deep: '#221b10', glow: '#f4e4b8' },
	mark: 'interlace',
	cover: { src: '/arc/germanic/cover.webp', title: 'Gold and garnet from a king\u2019s ship burial: the world of Beowulf\u2019s mead-halls', credit: 'Purse lid from the Sutton Hoo ship burial, East Anglia, early 7th c., British Museum; photo Geni, 2016', licence: 'CC BY-SA 4.0', kind: 'art', alt: 'A curved gold purse lid with garnet inlay: interlaced beasts, two eagles seizing ducks, and a man standing between two wolves, on a pale ground.', t: 4.5 },
	picturesTitle: 'Charms, carvings and the Nibelung pictures',
	pictures: [
		{ src: '/arc/germanic/merseburg-charms.webp', title: 'The Merseburg Charms: Wodan heals Balder\u2019s horse', credit: 'Merseburg Charms, 10th c., Merseburg Cathedral Chapter Library', licence: 'Public domain', kind: 'art', alt: 'A worn parchment page of dense brown handwriting in Old High German.', t: 1.5 },
		{ src: '/arc/germanic/franks-casket-weland.webp', title: 'Weland in his smithy, holding a cup over the anvil, with the headless body of Nithhad\u2019s son at his feet', credit: 'Franks Casket, front panel, Northumbria, early 8th c., British Museum; photo John W. Schulze, 2006', licence: 'CC BY 2.0', kind: 'art', alt: 'A carved whalebone box front with runes round the edge: a smith at a forge on the left, the Magi on the right.', t: 3.5 },
		{ src: '/arc/germanic/beowulf-manuscript.webp', title: 'Hw\u00e6t: the first page of Beowulf', credit: 'Beowulf manuscript, c. 1000, British Library, Cotton Vitellius A xv', licence: 'Public domain', kind: 'art', alt: 'A browned, fire-damaged parchment page of Old English script, beginning with large capitals.', t: 4.1 },
		{ src: '/arc/germanic/hundeshagen-hoard-to-worms.webp', title: 'The Nibelung hoard is brought by boat to Worms', credit: 'Hundeshagen Codex of the Nibelungenlied, c. 1440, Staatsbibliothek zu Berlin', licence: 'Public domain', kind: 'art', alt: 'A coloured miniature above lines of German script: a seated queen, and boats laden with chests on blue water.', t: 5.6 },
		{ src: '/arc/germanic/hundeshagen-siegfried-corpse.webp', title: 'Siegfried\u2019s body is laid at Kriemhild\u2019s door', credit: 'Hundeshagen Codex of the Nibelungenlied, c. 1440, Staatsbibliothek zu Berlin', licence: 'Public domain', kind: 'art', alt: 'A miniature under lines of script: men in tunics look on as a dead man is propped at an arched door, where a woman throws up her hands.', t: 6.18 },
		{ src: '/arc/germanic/hundeshagen-hall-burning.webp', title: 'Etzel\u2019s hall burns with the Burgundians inside', credit: 'Hundeshagen Codex of the Nibelungenlied, c. 1440, Staatsbibliothek zu Berlin', licence: 'Public domain', kind: 'art', alt: 'A miniature of armoured men in a hall as red flames rise below the windows, above lines of German script.', t: 6.85 },
		{ src: '/arc/germanic/hundeshagen-dietrich-hagen.webp', title: 'Dietrich overpowers Hagen and binds him before Kriemhild', credit: 'Hundeshagen Codex of the Nibelungenlied, c. 1440, Staatsbibliothek zu Berlin', licence: 'Public domain', kind: 'art', alt: 'A miniature in a vaulted room: a crowned queen sits watching as an armoured knight kneels to bind a fallen man, while other knights fight behind.', t: 6.9 },
		{ src: '/arc/germanic/hildebrandslied.webp', title: 'The Hildebrandslied: father and son meet between two armies', credit: 'Hildebrandslied, c. 830s, Kassel University Library', licence: 'Public domain', kind: 'art', alt: 'A stained parchment leaf of early medieval German handwriting.', t: 8.3 }
	],
	lineage: {
		title: 'The Burgundian kings and their kin',
		people: [
			{ id: 'dankrat', name: 'Dankrat', partners: ['ute'] },
			{ id: 'ute', name: 'Ute' },
			{ id: 'siegmund', name: 'Siegmund', partners: ['sieglinde'] },
			{ id: 'sieglinde', name: 'Sieglinde' },
			{ id: 'gunther', name: 'Gunther', parents: ['dankrat', 'ute'], partners: ['brunhild'] },
			{ id: 'brunhild', name: 'Brunhild' },
			{ id: 'gernot', name: 'Gernot', parents: ['dankrat', 'ute'] },
			{ id: 'giselher', name: 'Giselher', parents: ['dankrat', 'ute'] },
			{ id: 'kriemhild', name: 'Kriemhild', parents: ['dankrat', 'ute'], partners: ['siegfried', 'etzel'], character: 'kriemhild' },
			{ id: 'hagen', name: 'Hagen', alt: { parents: ['ute'], who: 'Thidrekssaga, by an elf' }, character: 'hagen' },
			{ id: 'siegfried', name: 'Siegfried', parents: ['siegmund', 'sieglinde'], character: 'siegfried' },
			{ id: 'etzel', name: 'Etzel' },
			{ id: 'ortlieb', name: 'Ortlieb', parents: ['kriemhild', 'etzel'] },
			{ id: 'hildebrand', name: 'Hildebrand', character: 'hildebrand' },
			{ id: 'hadubrand', name: 'Hadubrand', parents: ['hildebrand'] }
		]
	},
	sources: {
		germania: { label: 'Tacitus, Germania (AD 98), trans. M. Hutton, rev. E.H. Warmington (Loeb, 1914/1970)', url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Tacitus/Germania*.html' },
		getica: { label: 'Jordanes, Getica (551), trans. Charles C. Mierow (Princeton, 1915)', url: 'https://people.ucalgary.ca/~vandersp/Courses/texts/jordgeti.html' },
		paul: { label: 'Paul the Deacon, History of the Lombards (787\u2013796), trans. W.D. Foulke (1907); with the Origo gentis Langobardorum (7th c.)', url: 'https://en.wikipedia.org/wiki/Origo_Gentis_Langobardorum' },
		merseburg: { label: 'The Merseburg Charms, Merseburg Cathedral Library MS 136 (10th c.)', url: 'https://en.wikipedia.org/wiki/Merseburg_charms' },
		lacnunga: { label: 'The Nine Herbs Charm, in Lacnunga, British Library MS Harley 585 (c. 1000)' },
		beowulf: { label: 'Beowulf, ed. R.D. Fulk, R.E. Bjork and J.D. Niles, Klaeber\u2019s Beowulf (4th ed., Toronto, 2008); British Library MS Cotton Vitellius A xv' },
		exeter: { label: 'Widsith and Deor, in the Exeter Book (Exeter Cathedral Library MS 3501, c. 965\u2013975), ed. Krapp and Dobbie (ASPR 3, 1936)' },
		franks: { label: 'The Franks Casket, Northumbria, early 8th c. (British Museum 1867,0120.1)', url: 'https://en.wikipedia.org/wiki/Franks_Casket' },
		hildebrand: { label: 'Hildebrandslied, Kassel, Universit\u00e4tsbibliothek 2\u00b0 Ms. theol. 54 (c. 830s)', url: 'https://en.wikipedia.org/wiki/Hildebrandslied' },
		waltharius: { label: 'Waltharius, ed. and trans. Abram Ring (Dallas Medieval Texts, 2016)' },
		nl: { label: 'The Nibelungenlied, trans. A.T. Hatto (Penguin, 1965); cited by aventiure' },
		thidrek: { label: 'The Saga of Thidrek of Bern, trans. Edward R. Haymes (Garland, 1988)' },
		dietrich: { label: 'Dietrichs Flucht and Die Rabenschlacht (13th c.), in Joachim Heinzle, Einf\u00fchrung in die mittelhochdeutsche Dietrichepik (de Gruyter, 1999)' },
		haymes: { label: 'Edward R. Haymes and Susann T. Samples, Heroic Legends of the North (Garland, 1996)' },
		history: { label: 'Prosper of Aquitaine, Chronicle (on the Burgundians, 436); Gregory of Tours, Histories 3.3 (on Chlochilaicus); in Haymes and Samples (1996)' },
		wagner: { label: 'Richard Wagner, Der Ring des Nibelungen (first complete cycle, Bayreuth, 1876)' },
		lang: { label: 'Fritz Lang, Die Nibelungen (Decla-Bioscop/Ufa, 1924)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'origins', name: 'Tuisto and Mannus', start: 0, end: 1, span: 'Germania; Getica; History of the Lombards', status: 'canon', src: 'germania', note: 'The earth-born god Tuisto, his son Mannus, and Mannus\u2019 three sons, ancestors of the Ingaevones, Herminones and Istaevones. The Goths and the Lombards come south out of Scandinavia.' },
		{ id: 'gods', name: 'The gods of the charms', start: 1, end: 2, span: 'Germania; Merseburg Charms; History of the Lombards', status: 'canon', src: 'merseburg', note: 'Nerthus, Mother Earth, rides in a wagon among her peoples and is washed in a hidden lake. Wodan heals Balder\u2019s lamed horse with a charm, and Godan and his wife Frea give the Lombards their name.' },
		{ id: 'dawn', name: 'The heroic dawn', start: 2, end: 3, span: 'Beowulf; Getica; Widsith', status: 'canon', src: 'beowulf', note: 'Scyld Scefing comes to the Danes as a foundling, and his line builds the hall Heorot. Ermanaric rules the Goths; at Finnsburg, Danes and Frisians break a peace and kill each other.' },
		{ id: 'wayland', name: 'Wayland the smith', start: 3, end: 4, span: 'Deor; Franks Casket', status: 'canon', src: 'exeter', note: 'King Nithhad hamstrings the smith Weland and keeps him to work; Weland kills the king\u2019s sons, makes cups of their skulls and rapes his daughter Beadohild.' },
		{ id: 'beowulf', name: 'Beowulf', start: 4, end: 5, span: 'Beowulf', status: 'canon', src: 'beowulf', key: true, note: 'The Geat Beowulf kills Grendel and Grendel\u2019s mother at Heorot, goes home, and rules fifty years before a dragon kills him.' },
		{ id: 'hoard', name: 'The Nibelung hoard', start: 5, end: 6, span: 'Nibelungenlied; Waltharius', status: 'canon', src: 'nl', key: true, note: 'At Worms the Burgundian kings Gunther, Gernot and Giselher rule with their vassal Hagen. Siegfried, who has won the Nibelung hoard and killed a dragon, wins Gunther a bride, Brunhild, by trickery and marries Kriemhild.' },
		{ id: 'revenge', name: 'Kriemhild\u2019s revenge', start: 6, end: 7, span: 'Nibelungenlied', status: 'canon', src: 'nl', key: true, note: 'Hagen kills Siegfried and sinks the hoard in the Rhine. Kriemhild marries Etzel, king of the Huns, invites her brothers, and has them all killed in his hall. In the Norse telling Atli kills them, for the gold.' },
		{ id: 'dietrich', name: 'Dietrich of Bern', start: 7, end: 8, span: 'Dietrichs Flucht; Rabenschlacht; Thidrekssaga', status: 'canon', src: 'dietrich', note: 'Dietrich of Bern (Verona), driven out by his uncle Ermenrich, spends thirty years at Etzel\u2019s court and comes home at last.' },
		{ id: 'last', name: 'The last heroes', start: 8, end: 9, span: 'Hildebrandslied; Thidrekssaga', status: 'canon', src: 'hildebrand', note: 'Old Hildebrand, Dietrich\u2019s master-at-arms, meets his grown son Hadubrand at a border and they fight. Then the heroes go: Dietrich rides away on a black horse and is not seen again.' }
	],
	sagas: [
		{ id: 'scyldings', name: 'The Scyldings and the Geats', start: 2.05, end: 5, status: 'canon', src: 'beowulf' },
		{ id: 'nibelungs', name: 'The Nibelungs', start: 5.05, end: 7, status: 'canon', src: 'nl' },
		{ id: 'dietrich', name: 'Dietrich of Bern', start: 5.7, end: 8.9, status: 'canon', src: 'thidrek' }
	],
	works: [
		// Roman and Christian historians
		{ id: 'germania', title: 'Tacitus, Germania', kind: 'book', start: 0, end: 1.4, released: 98, releasedLabel: 'AD 98', status: 'canon', src: 'germania', note: 'A Roman\u2019s account of the German tribes: their first ancestors, their gods, their war bands.' },
		{ id: 'getica', title: 'Jordanes, Getica', kind: 'book', start: 0.1, end: 2.7, released: 551, releasedLabel: '551', status: 'canon', src: 'getica', note: 'A history of the Goths, with Ermanaric\u2019s death and Attila\u2019s funeral.' },
		{ id: 'paul', title: 'Paul the Deacon, History of the Lombards', kind: 'book', start: 0.5, end: 1.6, released: 790, releasedLabel: '787\u2013796', releasedStatus: 'estimate', status: 'canon', src: 'paul', note: 'A history of the Lombards, from their leaving Scandinavia; tells how Godan and Frea gave them their name.' },

		// Charms
		{ id: 'merseburg', title: 'The Merseburg Charms', kind: 'poem', start: 1.2, end: 1.5, released: 950, releasedLabel: '10th c.', releasedStatus: 'estimate', status: 'canon', src: 'merseburg', note: 'Two spells: one looses a prisoner\u2019s bonds, the other heals Balder\u2019s horse.' },
		{ id: 'nine-herbs', title: 'The Nine Herbs Charm', kind: 'poem', start: 1.5, end: 1.7, released: 1000, releasedLabel: 'c. 1000', releasedStatus: 'estimate', status: 'canon', src: 'lacnunga', note: 'Woden takes nine glory-twigs and strikes a serpent into nine pieces.' },

		// Old English
		{ id: 'widsith', title: 'Widsith', kind: 'poem', start: 2, end: 7, released: 970, releasedLabel: 'by c. 970', releasedStatus: 'estimate', saga: 'scyldings', status: 'canon', src: 'exeter', note: 'A wandering poet lists the kings he has known, from Ermanaric to Attila and Gunther.' },
		{ id: 'deor', title: 'Deor', kind: 'poem', start: 3, end: 3.7, released: 970, releasedLabel: 'by c. 970', releasedStatus: 'estimate', status: 'canon', src: 'exeter', note: 'A poet who has lost his place recalls others\u2019 sorrows, Weland\u2019s and Beadohild\u2019s, Theodoric\u2019s and Ermanaric\u2019s, with the refrain: that passed; so may this.' },
		{ id: 'beowulf', title: 'Beowulf', kind: 'poem', start: 2, end: 5, released: 1000, releasedLabel: 'by c. 1000', releasedStatus: 'estimate', saga: 'scyldings', status: 'canon', src: 'beowulf', note: 'A Christian poet\u2019s story of pagan Danes and Geats: Grendel, his mother and the dragon, with the fight at Finnsburg sung in the hall.' },

		// Old High German and Latin
		{ id: 'hildebrandslied', title: 'Hildebrandslied', kind: 'poem', start: 8, end: 8.4, released: 830, releasedLabel: 'c. 830s', releasedStatus: 'estimate', saga: 'dietrich', status: 'canon', src: 'hildebrand', note: 'Father and son meet between two armies and fight; it breaks off mid-fight.' },
		{ id: 'waltharius', title: 'Waltharius', kind: 'poem', start: 5, end: 5.5, released: 920, releasedLabel: 'by c. 920', releasedStatus: 'estimate', status: 'canon', src: 'waltharius', note: 'Walter and Hildegund flee Attila\u2019s court; Gunther, king of the Franks here, and Hagen ambush them in the Vosges.' },

		// Middle High German and Norse
		{ id: 'nibelungenlied', title: 'The Nibelungenlied', kind: 'poem', start: 5.05, end: 7, released: 1200, releasedLabel: 'c. 1200', releasedStatus: 'estimate', saga: 'nibelungs', status: 'canon', src: 'nl', note: 'Siegfried\u2019s death and Kriemhild\u2019s revenge. It ends: this is the Nibelungs\u2019 doom.' },
		{ id: 'thidrekssaga', title: 'Thidrekssaga (The Saga of Thidrek of Bern)', kind: 'book', start: 5, end: 9, released: 1250, releasedLabel: 'c. 1250', releasedStatus: 'estimate', saga: 'dietrich', status: 'canon', src: 'thidrek', note: 'The fullest life of Dietrich, with Wayland, Siegfried and the Burgundians folded in.' },

		// Adaptations
		{ id: 'ring', title: 'Wagner, Der Ring des Nibelungen', kind: 'play', start: 5.05, end: 6.3, released: 1876, releasedLabel: '1876 (first complete cycle)', status: 'adaptation', src: 'wagner', note: 'Four operas. German names, but mostly the Norse story, joined to the end of the gods; drawn in full on the Norse band.' },
		{ id: 'lang', title: 'Fritz Lang, Die Nibelungen', kind: 'film', start: 5.05, end: 7, released: 1924, releasedLabel: '1924', status: 'adaptation', src: 'lang', note: 'Two silent films, Siegfried and Kriemhild\u2019s Revenge, following the Nibelungenlied.' }
	],
	characters: [
		{
			id: 'beowulf', name: 'Beowulf',
			blurb: 'The Geat who fights monsters bare-handed, rules fifty years, and dies taking a dragon\u2019s gold for his people.',
			points: [
				{ t: 4.02, f: 0.3, label: 'Hears of Grendel and sails to Heorot with fourteen men' },
				{ t: 4.1, f: 0.1, label: 'Unferth taunts him over his swimming match with Breca' },
				{ t: 4.2, f: 0.8, label: 'Tears off Grendel\u2019s arm in the dark hall', turn: true },
				{ t: 4.3, f: -0.3, label: 'Grendel\u2019s mother takes Hrothgar\u2019s friend \u00c6schere' },
				{ t: 4.4, f: 0.9, label: 'Dives into the mere and kills her with a giants\u2019 sword', turn: true },
				{ t: 4.5, f: 0.6, label: 'Home to Hygelac, with Hrothgar\u2019s gifts' },
				{ t: 4.6, f: -0.4, label: 'Hygelac falls in Frisia; Beowulf swims home with thirty men\u2019s armour' },
				{ t: 4.7, f: 0.6, label: 'King of the Geats for fifty winters' },
				{ t: 4.85, f: -0.4, label: 'A thief takes a cup from the hoard and the dragon wakes' },
				{ t: 4.95, f: -1, label: 'Kills the dragon with Wiglaf\u2019s help and dies of its bite', turn: true }
			]
		},
		{
			id: 'siegfried', name: 'Siegfried',
			blurb: 'The prince of Xanten with a horn-hard skin and one weak spot. The Norse Sigurd, told the German way.',
			points: [
				{ t: 5.1, f: 0.4, label: 'Grows up a king\u2019s son in Xanten on the lower Rhine' },
				{ t: 5.15, f: 0.8, label: 'Has won the Nibelung hoard and the cloak of invisibility, and bathed in a dragon\u2019s blood, as Hagen tells it', turn: true },
				{ t: 5.3, f: 0.4, label: 'Rides to Worms to win Kriemhild' },
				{ t: 5.5, f: 0.5, label: 'Invisible, wins Brunhild\u2019s contests for Gunther in Iceland', meet: 'brunhild' },
				{ t: 5.6, f: 0.9, label: 'Marries Kriemhild', meet: 'wedding', turn: true },
				{ t: 6.05, f: -0.2, label: 'His wife and Brunhild quarrel at the minster door', meet: 'quarrel' },
				{ t: 6.15, f: -1, label: 'Speared by Hagen between the shoulders as he drinks at a spring', meet: 'spring', turn: true }
			]
		},
		{
			id: 'kriemhild', name: 'Kriemhild',
			blurb: 'The Burgundian princess whose grief for Siegfried turns into the destruction of her own people.',
			points: [
				{ t: 5.2, f: 0.2, label: 'Dreams of a falcon torn by two eagles' },
				{ t: 5.6, f: 0.8, label: 'Marries Siegfried', meet: 'wedding' },
				{ t: 6.05, f: -0.2, label: 'Calls Brunhild Siegfried\u2019s mistress before the minster', meet: 'quarrel', turn: true },
				{ t: 6.1, f: -0.4, label: 'Sews a cross on Siegfried\u2019s coat to show Hagen where to guard him', meet: 'cross' },
				{ t: 6.15, f: -1, label: 'Finds Siegfried dead at her door', meet: 'spring' },
				{ t: 6.25, f: -0.9, label: 'Hagen takes her hoard and sinks it in the Rhine', meet: 'rhine' },
				{ t: 6.4, f: 0.2, label: 'Marries Etzel, king of the Huns', turn: true },
				{ t: 6.7, f: 0.4, label: 'Invites her brothers to Etzel\u2019s court' },
				{ t: 6.95, f: -1, label: 'Beheads Hagen with Siegfried\u2019s sword; Hildebrand cuts her down', meet: 'end', turn: true }
			]
		},
		{
			id: 'hagen', name: 'Hagen',
			blurb: 'Hagen of Tronje, the Burgundians\u2019 grim vassal: Siegfried\u2019s murderer, and the most loyal man in the poem.',
			points: [
				{ t: 5.05, f: 0.2, label: 'A hostage at Attila\u2019s court as a youth; escapes home' },
				{ t: 5.45, f: -0.4, label: 'Fights his friend Walter for Gunther and loses an eye' },
				{ t: 6.1, f: 0.3, label: 'Tricks Kriemhild into marking Siegfried\u2019s weak spot', meet: 'cross' },
				{ t: 6.15, f: 0.4, label: 'Kills Siegfried at the spring', meet: 'spring', turn: true },
				{ t: 6.25, f: 0.5, label: 'Sinks the hoard in the Rhine', meet: 'rhine' },
				{ t: 6.6, f: -0.3, label: 'Water-women at the Danube foretell that none will come home; he wrecks the ferry', turn: true },
				{ t: 6.9, f: -0.6, label: 'The last Burgundian standing with Gunther; Dietrich overpowers him', meet: 'captured' },
				{ t: 6.95, f: -1, label: 'Will not tell where the hoard lies; Kriemhild beheads him', meet: 'end' }
			]
		},
		{
			id: 'dietrich', name: 'Dietrich of Bern',
			blurb: 'The king of Bern driven into exile: thirty patient years at Etzel\u2019s court.',
			points: [
				{ t: 5.7, f: -0.4, label: 'Driven from Bern by his uncle Ermenrich; flees to Etzel', meet: 'flight', turn: true },
				{ t: 6.75, f: -0.2, label: 'Warns the Burgundians that Kriemhild still weeps for Siegfried' },
				{ t: 6.9, f: 0.2, label: 'His men all dead but Hildebrand, overpowers Hagen and Gunther', meet: 'captured', turn: true },
				{ t: 7.3, f: -0.6, label: 'At the Battle of Raven, Etzel\u2019s young sons in his care are killed' },
				{ t: 7.8, f: 0.8, label: 'Comes home to Bern after thirty years and takes back his kingdom', meet: 'home', turn: true },
				{ t: 8.8, f: -0.2, label: 'Mounts a black horse while bathing and rides away, never seen again' }
			]
		},
		{
			id: 'hildebrand', name: 'Hildebrand',
			blurb: 'Dietrich\u2019s old master-at-arms, who comes home after thirty years to fight his own son.',
			points: [
				{ t: 5.7, f: -0.3, label: 'Follows Dietrich into exile, leaving a wife and baby son', meet: 'flight' },
				{ t: 6.95, f: 0.2, label: 'Kills Kriemhild for killing Hagen', meet: 'end' },
				{ t: 7.8, f: 0.6, label: 'Rides home with Dietrich', meet: 'home' },
				{ t: 8.2, f: -0.4, label: 'At the border his son Hadubrand, who thinks him dead, calls him a trickster', turn: true },
				{ t: 8.3, f: -0.8, label: 'They fight; in one telling they make peace, in another the father kills his son', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.1, label: 'Not the world but the people: Tuisto, born of the earth, and his son Mannus', status: 'reading' },
		{ beat: 'hidden-heir', t: 2.1, label: 'Scyld Scefing arrives as a foundling and becomes king of the Danes', status: 'reading' },
		{ beat: 'hubris', t: 2.5, label: 'Ermanaric has Sunilda torn apart by horses; her brothers wound him', status: 'reading' },
		{ beat: 'betrayal', t: 2.8, label: 'At Finnsburg, Danes and Frisians break their peace', status: 'reading' },
		{ beat: 'long-defeat', t: 3.5, label: 'Weland, lamed and captive, works for his captor: that passed; so may this', status: 'reading' },
		{ beat: 'call', t: 4.02, label: 'Beowulf hears of Grendel and sails to help Hrothgar', who: 'beowulf', status: 'reading' },
		{ beat: 'fellowship', t: 4.03, label: 'Fourteen chosen Geats go with him', who: 'beowulf', status: 'reading' },
		{ beat: 'descent', t: 4.4, label: 'Beowulf dives into the mere to the hall of Grendel\u2019s mother', who: 'beowulf', status: 'reading' },
		{ beat: 'mentor', t: 4.45, label: 'Hrothgar warns him against pride and gold', who: 'beowulf', status: 'reading' },
		{ beat: 'return', t: 4.5, label: 'Beowulf goes home to Hygelac', who: 'beowulf', status: 'reading' },
		{ beat: 'sacrifice', t: 4.95, label: 'Beowulf dies winning the dragon\u2019s gold for his people', who: 'beowulf', status: 'reading' },
		{ beat: 'fall', t: 4.98, label: 'At his pyre a Geatish woman foresees invasion and slavery', status: 'reading' },
		{ beat: 'temptation', t: 5.15, label: 'Siegfried takes the Nibelung hoard', who: 'siegfried', status: 'reading' },
		{ beat: 'exile', t: 5.7, label: 'Dietrich driven from Bern to Etzel\u2019s court', who: 'dietrich', status: 'reading' },
		{ beat: 'betrayal', t: 6.15, label: 'Hagen kills Siegfried at the spring', who: 'hagen', status: 'reading' },
		{ beat: 'fall', t: 6.85, label: 'Etzel\u2019s hall burns with the Burgundians inside', status: 'reading' },
		{ beat: 'ending', t: 6.97, label: 'The hoard is lost for good: this is the Nibelungs\u2019 doom', status: 'reading' },
		{ beat: 'return', t: 7.8, label: 'Dietrich and Hildebrand come home after thirty years', who: 'dietrich', status: 'reading' },
		{ beat: 'restoration', t: 7.85, label: 'Dietrich is king in Bern again', who: 'dietrich', status: 'reading' },
		{ beat: 'next-generation', t: 8.2, label: 'Hildebrand meets the son he left as a baby, and they fight', who: 'hildebrand', status: 'reading' },
		{ beat: 'fading', t: 8.8, label: 'Dietrich rides off on a black horse and is not seen again', who: 'dietrich', status: 'reading' }
	],
	forces: {
		energy: null,
		noEnergy: 'There is no single power running through the world. What moves the stories is wyrd, the gold that brings ruin on whoever holds it, and words: charms that heal a horse or loose a prisoner\u2019s bonds.',
		divine: null,
		noDivine: 'No god rules this band. Wodan, the Old English Woden, the Norse Odin, appears only in two charms, the Lombard origin story and the family trees of kings, as their ancestor. Beowulf\u2019s heroes thank the one God. The fuller Odin belongs to the Norse band.',
		concepts: [
			{ name: 'Wyrd', gloss: 'Old English for what happens, and so for fate: "wyrd goes ever as it must". In Beowulf it sits beside God.', src: 'beowulf' },
			{ name: 'The hoard and its curse', gloss: 'Gold buried with a curse on whoever takes it and the Nibelung treasure that destroys every owner until Hagen sinks it in the Rhine.', src: 'nl' },
			{ name: 'Lord and retainer (comitatus)', gloss: 'The war band\u2019s bond: the lord gives gold, the men give their lives. It is a disgrace to leave the field alive when the chief has fallen; only Wiglaf stands by Beowulf.', src: 'germania' },
			{ name: 'Feud and revenge', gloss: 'A killing calls for a killing, unless wergild, a price in gold, is paid. Finnsburg, Kriemhild and Hildebrand all turn on revenge or kin killing kin.', src: 'haymes' }
		]
	},
	misfit:
		'This band has almost no myth: no creation, no gods\u2019 deeds, no end of the world, because none survives outside the North. It starts with the ancestors of tribes and soon turns into heroic legend, where kings of different centuries meet as friends and enemies. Its heroes mostly die; there is no restoration of a world, only Dietrich\u2019s homecoming, and the shape it repeats is the feud that ends in everyone\u2019s death. The Nibelungs and Hildebrand are the same stories the Norse tell with the loyalties reversed.'
};
