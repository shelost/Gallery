import type { Universe } from '../types';

/*
 * Norse myth, from the first gap to Ragnarök and the green world after it,
 * as the Icelandic sources tell it: the Poetic Edda (the Codex Regius, an
 * Icelandic manuscript of c. 1270, plus a few poems kept elsewhere) and
 * Snorri Sturluson's Prose Edda (c. 1220), with Snorri's Ynglinga saga and
 * Saxo Grammaticus' Gesta Danorum where they add or differ.
 *
 * Everything was written down by Christians, two centuries or more after
 * Iceland took the new faith in about 1000. Snorri above all: his Prologue
 * makes the Æsir men from Troy who were later taken for gods, and he frames
 * Gylfaginning as a trick played on a Swedish king. Where his tidy system
 * (Audhumla, the three winters, the named survivors) has no older witness,
 * the age or work note says so.
 *
 * The myths give order, not dates, and no years are invented. t is a
 * position in mythic order, one unit per age:
 *   0–1  Ginnungagap and Ymir          6–7   the death of Baldr
 *   1–2  the making of the world       7–8   Loki bound
 *   2–3  the war of Æsir and Vanir     8–9   Fimbulwinter
 *   3–4  Asgard's wall                 9–10  Ragnarök
 *   4–6  the gods' deeds               10–11 the world rises again
 * The first, third and fourth ages and the last five follow Völuspá and
 * Gylfaginning. The gods' deeds (Odin's quests, Thor's journeys) are told as
 * separate episodes with no order between them; their order here is this
 * page's.
 *
 * The Völsung cycle (Sigurd and the dragon, Brynhild, the Burgundians) is
 * set alongside as a saga inside the gods' deeds. Odin and Loki act in it
 * (Loki kills the otter whose ransom is the cursed gold; Odin gives Sigurd
 * his horse), and its poems fill the second half of the Codex Regius, but
 * no source places it before or after Baldr. Only Sigurd's part is drawn.
 *
 * `released` is the composition estimate where scholars give one, or else
 * the date it was written down.
 */
const AGE_NAMES = [
	'Ginnungagap and Ymir',
	'Making the world',
	'War of Æsir and Vanir',
	'Asgard\u2019s wall',
	'The gods\u2019 deeds',
	'The gods\u2019 deeds',
	'The death of Baldr',
	'Loki bound',
	'Fimbulwinter',
	'Ragnarök',
	'The world rises again'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(10, Math.floor(t)))];

export const norse: Universe = {
	id: 'norse',
	name: 'Norse mythology',
	kicker: 'From the yawning gap to the gods\u2019 last battle and the green earth after it',
	nature: 'The myths of the pagan North, told in Old Norse poems and Icelandic prose: the gods, the giants and the end of the world. They give order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#8fb3d9', deep: '#111b28', glow: '#e9dcae' },
	mark: 'roots',
	cyclic: true,
	cover: { src: '/arc/norse/cover.webp', title: 'The Wild Hunt of Odin: the god and his riders storm across the night sky', credit: 'Peter Nicolai Arbo, \u00c5sg\u00e5rdsreien, 1872, National Museum of Norway, Oslo', licence: 'Public domain', kind: 'art', alt: 'A dark storm sky filled with riders on black horses, swords raised, half-dressed warriors and women streaming across it from left to right, a glow of fire behind them and ravens below.', t: 4.1 },
	picturesTitle: 'Viking-age stones and Romantic painters',
	pictures: [
		{ src: '/arc/norse/abildgaard-ymir-audhumla.webp', title: 'Ymir drinks from the cow Audhumla as she licks the first god out of the ice', credit: 'Nicolai Abildgaard, Ymir Suckles the Cow Audhumla, c. 1777, Statens Museum for Kunst, Copenhagen', licence: 'Public domain', kind: 'art', alt: 'A naked giant kneels under a dark cow and drinks from her udder, with streaks of red fire in a grey sky behind.', t: 0.5 },
		{ src: '/arc/norse/tjangvide-stone.webp', title: 'A rider on an eight-legged horse is welcomed by a woman with a horn, above a ship under sail', credit: 'Tj\u00e4ngvide image stone, Gotland, 8th\u20139th c.; photo Ola Myrin, Swedish History Museum (Historiska museet)', licence: 'CC BY 2.5', kind: 'art', alt: 'A keyhole-shaped carved stone, painted red and white, on a black ground: a horseman and figures in the top half, a ship with a chequered sail below.', t: 5 },
		{ src: '/arc/norse/altuna-thor-fishing.webp', title: 'Thor fishes for the Midgard Serpent, his foot breaking through the boat', credit: 'Altuna runestone (U 1161), Uppland, 11th c.; photo Gunnar Creutz, 2010', licence: 'CC0', kind: 'art', alt: 'A tall grey granite runestone with lichen, carved with a runic band and a man in a boat holding a line.', t: 5.4 },
		{ src: '/arc/norse/sam66-death-of-baldr.webp', title: 'Loki guides the blind H\u00f6\u00f0r\u2019s hand to throw the mistletoe at Baldr', credit: 'Jakob Sigur\u00f0sson, SÁM 66, Iceland, 1765\u201366, \u00c1rni Magn\u00fasson Institute, Reykjav\u00edk', licence: 'Public domain', kind: 'art', alt: 'Two men in coloured eighteenth-century dress, one with a long beard guiding the other\u2019s arm as he throws a branch, with a caption box above.', t: 6.4 },
		{ src: '/arc/norse/eckersberg-baldr-dead.webp', title: 'The gods gather around the fallen Baldr', credit: 'C.W. Eckersberg, The Death of Balder, 1817, Royal Danish Academy of Fine Arts, Charlottenborg', licence: 'Public domain', kind: 'art', alt: 'A crowd of gods and goddesses in robes under a tree, looking down in grief at a young man lying dead on the ground.', t: 6.5 },
		{ src: '/arc/norse/winge-loki-sigyn.webp', title: 'Sigyn holds a bowl over the bound Loki to catch the serpent\u2019s venom', credit: 'M\u00e5rten Eskil Winge, Loki and Sigyn, 1863, Nationalmuseum, Stockholm', licence: 'Public domain', kind: 'art', alt: 'A woman in white and red lifts a bowl above a muscular man chained to a rock in a dark cave, a snake over them.', t: 7.5 },
		{ src: '/arc/norse/gosforth-vidarr.webp', title: 'V\u00ed\u00f0arr fights the wolf Fenrir at Ragnar\u00f6k', credit: 'Gosforth Cross, Cumbria, 10th c.; drawing by Julius Magnus Petersen, published 1913', licence: 'Public domain', kind: 'art', alt: 'A drawing of a long carved stone shaft: a small figure at the left faces a wolf-like beast\u2019s open jaws among knotted interlace.', t: 9.6 }
	],
	lineage: {
		title: 'Odin\u2019s family and Loki\u2019s',
		people: [
			{ id: 'borr', name: 'Borr', partners: ['bestla'] },
			{ id: 'bestla', name: 'Bestla' },
			{ id: 'njord', name: 'Nj\u00f6r\u00f0r' },
			{ id: 'odin', name: 'Odin', parents: ['borr', 'bestla'], partners: ['frigg', 'jord'], character: 'odin' },
			{ id: 'frigg', name: 'Frigg' },
			{ id: 'jord', name: 'J\u00f6r\u00f0' },
			{ id: 'loki', name: 'Loki', partners: ['angrboda', 'sigyn'], character: 'loki' },
			{ id: 'angrboda', name: 'Angrbo\u00f0a' },
			{ id: 'sigyn', name: 'Sigyn' },
			{ id: 'freyja', name: 'Freyja', parents: ['njord'], character: 'freyja' },
			{ id: 'thor', name: 'Thor', parents: ['odin', 'jord'], character: 'thor' },
			{ id: 'baldr', name: 'Baldr', parents: ['odin', 'frigg'], character: 'baldr' },
			{ id: 'hodr', name: 'H\u00f6\u00f0r', parents: ['odin'] },
			{ id: 'vidarr', name: 'V\u00ed\u00f0arr', parents: ['odin'] },
			{ id: 'vali', name: 'V\u00e1li', parents: ['odin'] },
			{ id: 'fenrir', name: 'Fenrir', parents: ['loki', 'angrboda'] },
			{ id: 'jormungandr', name: 'J\u00f6rmungandr, the Midgard Serpent', parents: ['loki', 'angrboda'] },
			{ id: 'hel', name: 'Hel', parents: ['loki', 'angrboda'] }
		]
	},
	sources: {
		edda: { label: 'The Poetic Edda, trans. Carolyne Larrington (Oxford World\u2019s Classics, 2nd ed., 2014)', url: 'https://sacred-texts.com/neu/poe/index.htm' },
		voluspa: { label: 'V\u00f6lusp\u00e1, in the Codex Regius (c. 1270) and Hauksb\u00f3k (early 14th c.), trans. Larrington', url: 'https://sacred-texts.com/neu/poe/poe03.htm' },
		snorri: { label: 'Snorri Sturluson, Edda: Prologue, Gylfaginning, Sk\u00e1ldskaparm\u00e1l, trans. Anthony Faulkes (Everyman, 1987)', url: 'https://sacred-texts.com/neu/pre/index.htm' },
		ynglinga: { label: 'Snorri Sturluson, Heimskringla: Ynglinga saga 4\u20137, trans. Lee M. Hollander (Texas, 1964)' },
		volsunga: { label: 'The Saga of the Volsungs, trans. Jesse L. Byock (Penguin, 1990)' },
		saxo: { label: 'Saxo Grammaticus, Gesta Danorum, book 3, ed. K. Friis-Jensen, trans. P. Fisher (Oxford Medieval Texts, 2015)' },
		husdrapa: { label: '\u00dalfr Uggason, H\u00fasdr\u00e1pa, in Skaldic Poetry of the Scandinavian Middle Ages', url: 'https://skaldic.org' },
		wagner: { label: 'Richard Wagner, Der Ring des Nibelungen (first complete cycle, Bayreuth, 1876)' },
		lindow: { label: 'John Lindow, Norse Mythology: A Guide to the Gods, Heroes, Rituals, and Beliefs (Oxford, 2001)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'gap', name: 'Ginnungagap and Ymir', start: 0, end: 1, span: 'V\u00f6lusp\u00e1; Gylfaginning', status: 'canon', src: 'snorri', note: 'Frost from Niflheim meets fire from Muspell in the empty gap, and the giant Ymir forms in the melt. The cow Audhumla feeds him, and licks the first god out of the ice.' },
		{ id: 'making', name: 'Making the world', start: 1, end: 2, span: 'V\u00f6lusp\u00e1; Gr\u00edmnism\u00e1l; Gylfaginning', status: 'canon', src: 'voluspa', key: true, note: 'Odin and his brothers kill Ymir and make earth from his flesh and sky from his skull. They set the sun and moon on their courses and make the first people, Ask and Embla, from two trees. A golden age ends when three giant women arrive.' },
		{ id: 'war', name: 'War of Æsir and Vanir', start: 2, end: 3, span: 'V\u00f6lusp\u00e1; Ynglinga saga', status: 'canon', src: 'voluspa', note: 'The first war in the world, after the Æsir burn the witch Gullveig three times. It ends in a truce and an exchange of hostages: Nj\u00f6r\u00f0r, Freyr and Freyja join the Æsir.' },
		{ id: 'wall', name: 'Asgard\u2019s wall', start: 3, end: 4, span: 'V\u00f6lusp\u00e1; Gylfaginning', status: 'canon', src: 'snorri', note: 'A giant offers to wall Asgard for Freyja, the sun and the moon. Loki, as a mare, lures away his stallion; the work goes unfinished, and Thor kills him. The gods have broken their oaths.' },
		{ id: 'deeds', name: 'The gods\u2019 deeds', start: 4, end: 6, span: 'H\u00e1vam\u00e1l; Hymiskvi\u00f0a; \u00derymskvi\u00f0a; Gylfaginning; Sk\u00e1ldskaparm\u00e1l', status: 'canon', src: 'snorri', note: 'Odin wins wisdom with an eye, with nine nights on the tree and by stealing the mead of poetry. Thor travels east to fight giants. The episodes have no fixed order; this page\u2019s is one reading.' },
		{ id: 'baldr', name: 'The death of Baldr', start: 6, end: 7, span: 'Baldrs draumar; V\u00f6lusp\u00e1; Gylfaginning', status: 'canon', src: 'snorri', key: true, note: 'Frigg makes every thing swear not to harm Baldr but the mistletoe, and Loki puts a dart of it in the blind H\u00f6\u00f0r\u2019s hand. Hel will let Baldr go if every thing weeps for him, and one giantess will not. In one telling H\u00f6\u00f0r is his rival and kills him with a sword.' },
		{ id: 'bound', name: 'Loki bound', start: 7, end: 8, span: 'V\u00f6lusp\u00e1; Lokasenna; Gylfaginning', status: 'canon', src: 'snorri', note: 'Loki insults every god at \u00c6gir\u2019s feast, flees, and is caught as a salmon. He is bound on three rocks with his son\u2019s guts, with a snake dripping venom on his face.' },
		{ id: 'fimbul', name: 'Fimbulwinter', start: 8, end: 9, span: 'Vaf\u00ear\u00fa\u00f0nism\u00e1l; Gylfaginning', status: 'canon', src: 'snorri', note: 'The mighty winter: three winters with no summer between, and wars in which brothers kill brothers. Two people, L\u00edf and L\u00edf\u00ferasir, hide in a wood and live through what follows.' },
		{ id: 'ragnarok', name: 'Ragnar\u00f6k', start: 9, end: 10, span: 'V\u00f6lusp\u00e1; Gylfaginning', status: 'canon', src: 'voluspa', key: true, note: 'The doom of the gods. Loki and the wolf Fenrir break loose; Odin is swallowed, Thor and the serpent kill each other, Surtr\u2019s fire burns the world and the earth sinks into the sea.' },
		{ id: 'after', name: 'The world rises again', start: 10, end: 11, span: 'V\u00f6lusp\u00e1; Vaf\u00ear\u00fa\u00f0nism\u00e1l; Gylfaginning', status: 'canon', src: 'voluspa', note: 'The earth comes up green from the sea; Baldr and H\u00f6\u00f0r return and the gods\u2019 sons inherit.' }
	],
	sagas: [
		{ id: 'odin', name: 'Odin\u2019s quests for wisdom', start: 4, end: 4.2, status: 'canon', src: 'edda' },
		{ id: 'thor', name: 'Thor\u2019s journeys', start: 3.7, end: 5.15, status: 'canon', src: 'snorri' },
		{ id: 'volsungs', name: 'The V\u00f6lsungs', start: 4.3, end: 4.9, status: 'canon', src: 'volsunga' },
		{ id: 'doom', name: 'The doom of the gods', start: 5.8, end: 10.2, status: 'canon', src: 'voluspa' }
	],
	works: [
		// The Poetic Edda
		{ id: 'voluspa', title: 'V\u00f6lusp\u00e1 (The Seeress\u2019s Prophecy)', kind: 'poem', start: 0, end: 11, released: 1000, releasedLabel: 'c. 1000', releasedStatus: 'estimate', saga: 'doom', status: 'canon', src: 'voluspa', note: 'A dead seeress tells Odin the whole history of the world, from Ymir to its rebirth.' },
		{ id: 'vafthrudnismal', title: 'Vaf\u00ear\u00fa\u00f0nism\u00e1l', kind: 'poem', start: 0, end: 10.8, released: 950, releasedLabel: '10th c.', releasedStatus: 'estimate', status: 'canon', src: 'edda', note: 'Odin and a wise giant trade questions about the beginning and end of the world.' },
		{ id: 'havamal', title: 'H\u00e1vam\u00e1l (Sayings of the High One)', kind: 'poem', start: 4.05, end: 4.2, released: 900, releasedLabel: '9th\u201310th c.', releasedStatus: 'estimate', saga: 'odin', status: 'canon', src: 'edda', note: 'Proverbs, then Odin\u2019s own account of winning the mead of poetry and of hanging on the tree to take the runes.' },
		{ id: 'hymiskvida', title: 'Hymiskvi\u00f0a', kind: 'poem', start: 4.55, end: 4.65, released: 1270, releasedLabel: 'by c. 1270', releasedStatus: 'estimate', saga: 'thor', status: 'canon', src: 'edda', note: 'Thor rows out with the giant Hymir and hooks the Midgard Serpent.' },
		{ id: 'thrymskvida', title: '\u00derymskvi\u00f0a', kind: 'poem', start: 4.75, end: 4.85, released: 1270, releasedLabel: 'by c. 1270', releasedStatus: 'estimate', saga: 'thor', status: 'canon', src: 'edda', note: 'A giant steals Thor\u2019s hammer and asks for Freyja; Thor goes in her bridal veil.' },
		{ id: 'sigurd-poems', title: 'The Sigurd poems of the Poetic Edda', kind: 'poem', start: 4.3, end: 4.9, released: 1270, releasedLabel: 'by c. 1270', releasedStatus: 'estimate', saga: 'volsungs', status: 'canon', src: 'edda', note: 'A run of short poems: Sigurd\u2019s youth, the dragon F\u00e1fnir, the valkyrie on the mountain, his death and Gudrun\u2019s grief.' },
		{ id: 'baldrs-draumar', title: 'Baldrs draumar (Baldr\u2019s Dreams)', kind: 'poem', start: 5.8, end: 6.1, released: 1300, releasedLabel: 'by c. 1300', releasedStatus: 'estimate', saga: 'doom', status: 'canon', src: 'edda', note: 'Odin rides to Hel to ask a dead seeress why Baldr dreams of harm.' },
		{ id: 'lokasenna', title: 'Lokasenna (Loki\u2019s Quarrel)', kind: 'poem', start: 7, end: 7.5, released: 950, releasedLabel: '10th c.?', releasedStatus: 'estimate', saga: 'doom', status: 'canon', src: 'edda', note: 'Loki insults the gods one by one at \u00c6gir\u2019s feast; a prose ending tells of his binding.' },

		// Skaldic verse
		{ id: 'husdrapa', title: '\u00dalfr Uggason, H\u00fasdr\u00e1pa', kind: 'poem', start: 4.6, end: 6.65, released: 985, releasedLabel: 'late 10th c.', releasedStatus: 'estimate', status: 'canon', src: 'husdrapa', note: 'A poem on the carvings in an Icelandic hall: Thor\u2019s fishing and Baldr\u2019s funeral.' },

		// Snorri and Saxo
		{ id: 'gylfaginning', title: 'Snorri Sturluson, Gylfaginning (Prose Edda)', kind: 'book', start: 0, end: 11, released: 1220, releasedLabel: 'c. 1220', releasedStatus: 'estimate', saga: 'doom', status: 'canon', src: 'snorri', note: 'The myths told straight through, from the gap to the new world, as a Swedish king questions three mysterious figures.' },
		{ id: 'skaldskaparmal', title: 'Snorri Sturluson, Sk\u00e1ldskaparm\u00e1l (Prose Edda)', kind: 'book', start: 2.9, end: 5.2, released: 1220, releasedLabel: 'c. 1220', releasedStatus: 'estimate', status: 'canon', src: 'snorri', note: 'The myths behind the poets\u2019 words: the mead of poetry, Sif\u2019s hair and the dwarves\u2019 gifts, Hrungnir, the otter\u2019s ransom.' },
		{ id: 'volsunga', title: 'V\u00f6lsunga saga', kind: 'book', start: 4.3, end: 4.9, released: 1275, releasedLabel: 'late 13th c.', releasedStatus: 'estimate', saga: 'volsungs', status: 'canon', src: 'volsunga', note: 'The V\u00f6lsungs in prose, from Odin\u2019s son Sigi to the deaths of Gudrun\u2019s last sons.' },
		{ id: 'saxo', title: 'Saxo Grammaticus, Gesta Danorum', kind: 'book', start: 5.8, end: 6.95, released: 1208, releasedLabel: 'early 13th c.', releasedStatus: 'estimate', status: 'canon', src: 'saxo', note: 'A history of the Danes in which the gods are powerful humans. Baldr is a warrior, killed with a sword by his rival H\u00f6therus.' },

		// The adaptation
		{ id: 'ring', title: 'Wagner, Der Ring des Nibelungen', kind: 'play', start: 4.3, end: 9.9, released: 1876, releasedLabel: '1876 (first complete cycle)', status: 'adaptation', src: 'wagner', note: 'Four operas. Folds the V\u00f6lsung story into the end of the gods.' }
	],
	characters: [
		{
			id: 'odin', name: 'Odin', color: '#9fb8d8',
			blurb: 'The Allfather, who gives an eye and nine nights of pain for wisdom and still cannot change his death.',
			points: [
				{ t: 0.9, f: 0.5, label: 'With his brothers Vili and V\u00e9, kills Ymir', turn: true },
				{ t: 1.5, f: 0.7, label: 'Gives breath to Ask and Embla, the first people' },
				{ t: 2.2, f: -0.1, label: 'Hurls his spear over the Vanir: the first war in the world', turn: true },
				{ t: 2.8, f: -0.3, label: 'The Vanir send back M\u00edmir\u2019s head; he keeps it with herbs and charms' },
				{ t: 4.04, f: -0.4, label: 'Pledges an eye at M\u00edmir\u2019s well' },
				{ t: 4.08, f: 0.5, label: 'Wins the mead of poetry from Gunnl\u00f6\u00f0' },
				{ t: 4.14, f: 0.8, label: 'Hangs nine nights on the wind-swept tree and takes up the runes', turn: true },
				{ t: 4.4, f: 0.5, label: 'An old man in the forest, picks out the horse Grani for Sigurd', meet: 'grani' },
				{ t: 5.85, f: -0.4, label: 'Rides to Hel and learns from a dead seeress that Baldr will die' },
				{ t: 6.6, f: -0.9, label: 'Lays his ring Draupnir on Baldr\u2019s pyre', meet: 'pyre', turn: true },
				{ t: 6.8, f: 0, label: 'Fathers V\u00e1li on Rindr to avenge Baldr' },
				{ t: 9.4, f: -1, label: 'Swallowed by the wolf Fenrir', turn: true }
			]
		},
		{
			id: 'thor', name: 'Thor', color: '#e0a070',
			blurb: 'Odin\u2019s son, the thunder god and guard of gods and men against the giants.',
			points: [
				{ t: 3.7, f: 0.6, label: 'Comes home from the east and kills the giant builder', meet: 'builder', turn: true },
				{ t: 4.2, f: 0.7, label: 'Gets the hammer Mj\u00f6lnir from the dwarves, after Loki\u2019s trick on Sif', meet: 'sif' },
				{ t: 4.25, f: -0.4, label: 'Fooled by \u00datgar\u00f0a-Loki\u2019s illusions: drinks from the sea, wrestles old age' },
				{ t: 4.6, f: 0.3, label: 'Hooks the Midgard Serpent; Hymir cuts the line' },
				{ t: 4.78, f: -0.5, label: 'Wakes to find his hammer stolen by \u00derymr', meet: 'thrym' },
				{ t: 4.82, f: 0.8, label: 'Goes as the bride in Freyja\u2019s veil and takes it back', turn: true },
				{ t: 5.1, f: 0.4, label: 'Kills the giant Hrungnir; a piece of whetstone stays in his head' },
				{ t: 7.2, f: 0.4, label: 'Arrives last at \u00c6gir\u2019s feast and drives Loki out with threats', meet: 'feast' },
				{ t: 7.4, f: 0.5, label: 'Catches Loki by the tail as a salmon', meet: 'salmon' },
				{ t: 9.5, f: -1, label: 'Kills the serpent, walks nine steps and falls dead from its venom', turn: true }
			]
		},
		{
			id: 'loki', name: 'Loki', color: '#d86a6a',
			blurb: 'The giant\u2019s son who lives among the gods, gets them out of the trouble he gets them into, and leads their enemies at the end.',
			points: [
				{ t: 3.3, f: 0.2, label: 'Talks the gods into letting the builder use his stallion', meet: 'bargain' },
				{ t: 3.6, f: -0.3, label: 'As a mare, lures the stallion away; later bears Sleipnir', turn: true },
				{ t: 4.2, f: -0.2, label: 'Cuts off Sif\u2019s hair and has to bring back the dwarves\u2019 treasures', meet: 'sif' },
				{ t: 4.32, f: 0.1, label: 'Kills an otter, Otr, and takes Andvari\u2019s cursed gold for his ransom' },
				{ t: 4.9, f: -0.4, label: 'His son Fenrir is bound by the gods' },
				{ t: 6.45, f: 0.5, label: 'Puts the mistletoe dart in H\u00f6\u00f0r\u2019s hand', turn: true },
				{ t: 6.75, f: 0.4, label: 'As the giantess \u00de\u00f6kk, will not weep Baldr out of Hel', meet: 'thokk' },
				{ t: 7.2, f: 0.3, label: 'Insults every god at \u00c6gir\u2019s feast', meet: 'feast' },
				{ t: 7.4, f: -0.7, label: 'Hides as a salmon and is caught', meet: 'salmon' },
				{ t: 7.5, f: -1, label: 'Bound with his son\u2019s guts; Sigyn holds a bowl under the venom', turn: true },
				{ t: 9.2, f: 0.5, label: 'Breaks free and steers the dead against the gods', turn: true },
				{ t: 9.6, f: -1, label: 'He and Heimdallr kill each other' }
			]
		},
		{
			id: 'baldr', name: 'Baldr', color: '#f0e0a0',
			blurb: 'Odin\u2019s fairest son, whose death begins the end.',
			points: [
				{ t: 5.8, f: -0.3, label: 'Dreams of harm to his life' },
				{ t: 6.2, f: 0.7, label: 'Frigg takes oaths from all things; the gods throw weapons at him for sport' },
				{ t: 6.5, f: -1, label: 'Killed by the mistletoe thrown by his blind brother H\u00f6\u00f0r', turn: true },
				{ t: 6.6, f: -0.9, label: 'Burned on his ship Hringhorni; his wife Nanna dies of grief', meet: 'pyre' },
				{ t: 6.7, f: -0.5, label: 'Hel will let him go if every thing weeps for him' },
				{ t: 6.75, f: -0.9, label: 'One giantess will not weep, and he stays', meet: 'thokk' },
				{ t: 10.4, f: 0.8, label: 'Comes back from Hel with H\u00f6\u00f0r to the new world', turn: true }
			]
		},
		{
			id: 'freyja', name: 'Freyja', color: '#c9a0d8',
			blurb: 'The Vanir goddess of love and of seidr, who takes half the slain. Her fate at Ragnar\u00f6k is not told.',
			points: [
				{ t: 2.9, f: 0.4, label: 'Comes to the \u00c6sir after the war and teaches them seidr' },
				{ t: 3.3, f: -0.6, label: 'The builder asks for her, with the sun and moon, as his wage', meet: 'bargain' },
				{ t: 3.7, f: 0.5, label: 'The wall goes unfinished and she stays', meet: 'builder' },
				{ t: 4, f: 0.7, label: 'Chooses half the slain for her hall F\u00f3lkvangr' },
				{ t: 4.78, f: -0.3, label: 'Told to marry \u00derymr, she snorts so hard her necklace Br\u00edsingamen bursts', meet: 'thrym' },
				{ t: 5.3, f: -0.5, label: 'Weeps tears of red gold for her lost husband \u00d3\u00f0r' }
			]
		},
		{
			id: 'sigurd', name: 'Sigurd', color: '#8fd0a0',
			blurb: 'The V\u00f6lsung who kills the dragon F\u00e1fnir and dies for the gold, the oaths and Brynhild.',
			points: [
				{ t: 4.35, f: -0.2, label: 'Born after his father Sigmund falls; fostered by the smith Regin' },
				{ t: 4.4, f: 0.3, label: 'Given the horse Grani, of Sleipnir\u2019s line', meet: 'grani' },
				{ t: 4.45, f: 0.5, label: 'Regin forges the sword Gram from Sigmund\u2019s broken blade' },
				{ t: 4.5, f: 0.9, label: 'Kills F\u00e1fnir, tastes his heart\u2019s blood and understands the birds', turn: true },
				{ t: 4.55, f: 0.8, label: 'Wakes the valkyrie on the mountain; the saga calls her Brynhild' },
				{ t: 4.65, f: -0.1, label: 'Given a drink of forgetting; marries Gudrun', turn: true },
				{ t: 4.7, f: -0.3, label: 'Rides through the fire in Gunnar\u2019s shape to win Brynhild for him' },
				{ t: 4.85, f: -1, label: 'Stabbed in his bed by Gutthorm; kills him with a throw of Gram', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.05, label: 'Frost from Niflheim meets fire from Muspell in the empty gap', status: 'reading' },
		{ beat: 'creation', t: 1.1, label: 'The gods make the world from Ymir\u2019s body', status: 'reading' },
		{ beat: 'golden-age', t: 1.6, label: 'The gods play at tables in the grass and want for no gold', status: 'reading' },
		{ beat: 'fall', t: 1.95, label: 'Three giant women come and the golden age ends', status: 'reading' },
		{ beat: 'hubris', t: 2.1, label: 'The \u00c6sir burn Gullveig three times and bring on the first war', status: 'reading' },
		{ beat: 'betrayal', t: 3.7, label: 'The gods break their oaths to the builder', status: 'reading' },
		{ beat: 'mentor', t: 4.04, label: 'M\u00edmir, the wise head at the well, counsels Odin', who: 'odin', status: 'reading' },
		{ beat: 'sacrifice', t: 4.14, label: 'Odin hangs on the tree, \u201cmyself given to myself\u201d', who: 'odin', status: 'reading' },
		{ beat: 'hidden-heir', t: 4.35, label: 'Sigurd, born after his father\u2019s death, grows up with Regin', who: 'sigurd', status: 'reading' },
		{ beat: 'call', t: 4.42, label: 'Regin urges Sigurd to kill F\u00e1fnir', who: 'sigurd', status: 'reading' },
		{ beat: 'temptation', t: 4.52, label: 'F\u00e1fnir\u2019s hoard, carrying Andvari\u2019s curse', who: 'sigurd', status: 'reading' },
		{ beat: 'sacrifice', t: 4.9, label: 'T\u00fdr puts his hand in Fenrir\u2019s mouth so the wolf can be bound', status: 'reading' },
		{ beat: 'betrayal', t: 6.45, label: 'Loki guides the mistletoe', who: 'loki', status: 'reading' },
		{ beat: 'fall', t: 6.5, label: 'Baldr dies, the first sure sign of the end', status: 'reading' },
		{ beat: 'descent', t: 6.7, label: 'Herm\u00f3\u00f0r rides nine nights down to Hel to ask Baldr back', status: 'reading' },
		{ beat: 'exile', t: 7.5, label: 'Loki bound under the earth until the end', who: 'loki', status: 'reading' },
		{ beat: 'long-defeat', t: 8.3, label: 'Fimbulwinter: three winters with no summer, and brothers kill brothers', status: 'reading' },
		{ beat: 'ending', t: 9.5, label: 'Ragnar\u00f6k: the gods fall and the earth sinks in fire and sea', status: 'reading' },
		{ beat: 'restoration', t: 10.2, label: 'The earth rises green from the sea, and fields grow unsown', status: 'reading' },
		{ beat: 'return', t: 10.4, label: 'Baldr and H\u00f6\u00f0r come back from Hel', who: 'baldr', status: 'reading' },
		{ beat: 'next-generation', t: 10.5, label: 'V\u00ed\u00f0arr, V\u00e1li, M\u00f3\u00f0i and Magni inherit, with Thor\u2019s hammer', status: 'reading' },
		{ beat: 'next-generation', t: 10.6, label: 'L\u00edf and L\u00edf\u00ferasir, hidden in a wood, repeople the world', status: 'reading' }
	],
	forces: {
		energy: null,
		noEnergy: 'There is no single power running through the world. The nearest things are seidr, a magic of seeing and shaping fate that Freyja taught the gods, and fate itself, which nothing escapes.',
		divine: { name: 'Odin, the Allfather', gloss: 'Chief of the \u00c6sir and father of gods and men. But he is not all-powerful and not eternal: he gathers wisdom because he knows the gods are doomed, and he is killed at Ragnar\u00f6k.', src: 'snorri' },
		concepts: [
			{ name: 'The Norns (ur\u00f0r)', gloss: 'Three women at the well under the world tree who set the lives of men. Ur\u00f0r, the name of the first, means fate.', src: 'voluspa' },
			{ name: 'Yggdrasil', gloss: 'The ash tree at the centre of the worlds, whose roots reach the gods, the giants and the dead. It shakes at Ragnar\u00f6k but stands.', src: 'snorri' },
			{ name: 'Ragnar\u00f6k', gloss: 'The doom of the gods, foretold from the start: the wolf, the serpent, the fire and the flood. It is also called the twilight of the gods.', src: 'lindow' },
			{ name: 'The runes', gloss: 'The letters of the North, and with them hidden knowledge and spells. Odin wins them by hanging nine nights on the tree, pierced with a spear.', src: 'edda' }
		]
	},
	misfit:
		'Norse myth knows its ending from the start: V\u00f6lusp\u00e1 is a prophecy, and the gods spend the middle of the story preparing for a battle they will lose. So the fall comes late, as Baldr\u2019s death, and the ending is followed by a restoration instead of preceded by one. There is no single hero; the gods\u2019 deeds have no fixed order, and Sigurd\u2019s saga runs alongside without touching Ragnar\u00f6k. And the end is not final: a green world rises, and the story turns over into a new one.'
};
