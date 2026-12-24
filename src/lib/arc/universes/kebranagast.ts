import type { Universe } from '../types';

const pic = (file: string) => `/arc/kebranagast/${file}.webp`;

/*
 * The Kebra Nagast (Glory of the Kings), Ethiopia's national epic: the Queen
 * of Sheba's visit to Solomon, the birth of their son Menelik, and the
 * coming of Zion, the Ark of the Covenant, from Jerusalem to Aksum. It is
 * still held in deep honour by the Ethiopian Orthodox Tewahedo Church and by
 * many Ethiopians as history; it is drawn here with the respect the page
 * gives the Bible. It is not part of the church's biblical canon, so its
 * status is 'canon' (the published text), not 'scripture'.
 *
 * The colophon dates the Ge'ez text to c. 1314–1322, under Amda Seyon, and
 * names Yeshaq (Isaac), nebura'ed of Aksum, among those who made it. The
 * frame is a council of the 318 fathers of Nicaea; Gregory tells most of it.
 * Chapter numbers follow Budge's translation.
 *
 * The book gives order, not dates, and no years are invented. t is a
 * position in story order, one unit per age:
 *   0–1  Zion and the fathers (chs. 1–20)      5–6  Zion leaves Jerusalem (45–60)
 *   1–2  Makeda goes to Solomon (21–28)         6–7  Zion comes to Aksum (84–94)
 *   2–3  The oath and the ring (29–31)          7–8  Israel turns away (61–83, 95–113)
 *   3–4  Menelik grows up (32–33)               8–9  The kings of Aksum (114–117)
 *   4–5  Menelik in Jerusalem (34–44)           9–10 The Solomonic line (the book written)
 * The last two ages are where the story meets recorded history: Ezana's
 * conversion (c. 330s), Kaleb's war in Himyar (c. 525), the restoration of
 * 1270 and the writing of the book itself. Their years go in the text, as
 * 'estimate', and never on the axis.
 */
const AGE_NAMES = [
	'Zion and the fathers',
	'Makeda goes to Solomon',
	'The oath and the ring',
	'Menelik grows up',
	'Menelik in Jerusalem',
	'Zion leaves Jerusalem',
	'Zion comes to Aksum',
	'Israel turns away',
	'The kings of Aksum',
	'The Solomonic line'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(9, Math.floor(t)))];

export const kebranagast: Universe = {
	id: 'kebranagast',
	name: 'Kebra Nagast',
	kicker: 'The Queen of Sheba, Solomon, their son Menelik, and the Ark of the Covenant\u2019s journey to Aksum',
	nature: 'Ethiopia\u2019s national epic, the Glory of the Kings, written in Ge\u2019ez in the early 14th century from older traditions. Held in deep honour by the Ethiopian Orthodox Tewahedo Church and read by many Ethiopians as their history. It gives order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#6aa36f', deep: '#102016', glow: '#f2c94c' },
	mark: 'stele',
	sources: {
		budge: { label: 'The Queen of Sheba and Her Only Son Menyelek (Kebra Nagast), trans. E.A. Wallis Budge (Medici Society, 1922; 2nd ed. 1932)', url: 'https://en.wikisource.org/wiki/Kebra_Nagast' },
		bezold: { label: 'Carl Bezold, Kebra Nagast: Die Herrlichkeit der K\u00f6nige (Munich, 1905)' },
		littmann: { label: 'Enno Littmann, The Legend of the Queen of Sheba in the Tradition of Axum (Bibliotheca Abessinica 1, 1904)' },
		wiki: { label: 'Wikipedia, \u201cKebra Nagast\u201d', url: 'https://en.wikipedia.org/wiki/Kebra_Nagast' },
		munro: { label: 'Stuart Munro-Hay, Aksum: An African Civilisation of Late Antiquity (Edinburgh, 1991)' },
		ark: { label: 'Stuart Munro-Hay, The Quest for the Ark of the Covenant: The True History of the Tablets of Moses (Tauris, 2005)' },
		tamrat: { label: 'Taddesse Tamrat, Church and State in Ethiopia, 1270\u20131527 (Oxford, 1972)' },
		kings: { label: '1 Kings 10:1\u201313; 2 Chronicles 9:1\u201312' },
		gospel: { label: 'Matthew 12:42; Luke 11:31' },
		quran: { label: 'The Qur\u2019an, Sura 27 (al-Naml), 20\u201344' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'fathers', name: 'Zion and the fathers', start: 0, end: 1, span: 'Chs. 1\u201320: the council of the 318', status: 'canon', src: 'budge', note: 'The 318 fathers of Nicaea ask where the glory of kings lies. Gregory answers from the beginning: from Adam through Noah and Abraham to Moses, who makes Zion, the Ark that holds the tablets of the Law, at God\u2019s command.' },
		{ id: 'visit', name: 'Makeda goes to Solomon', start: 1, end: 2, span: 'Chs. 21\u201328', status: 'canon', src: 'budge', key: true, note: 'The merchant Tamrin tells Makeda, queen of the south, of Solomon\u2019s wisdom. She travels to Jerusalem, listens to him for months, and turns from the sun she worshipped to the God of Israel.' },
		{ id: 'ring', name: 'The oath and the ring', start: 2, end: 3, span: 'Chs. 29\u201331', status: 'canon', src: 'budge', note: 'Solomon makes her swear to take nothing of his, then serves spiced food. At night she drinks his water and he holds her to the broken oath; she sleeps with him. He gives her a ring for their child, and dreams that the sun leaves Israel for Ethiopia.' },
		{ id: 'grows', name: 'Menelik grows up', start: 3, end: 4, span: 'Chs. 32\u201333', status: 'canon', src: 'budge', note: 'Back home Makeda bears a son, Bayna-Lehkem, later called Menelik. At twenty-two he asks who his father is, and she sends him with Tamrin and the ring to Jerusalem.' },
		{ id: 'jerusalem', name: 'Menelik in Jerusalem', start: 4, end: 5, span: 'Chs. 34\u201344', status: 'canon', src: 'budge', note: 'At Gaza people take him for Solomon himself. Solomon knows him at once and begs him to stay; he will not. Zadok anoints him king in the Temple and names him David, and Solomon sends the firstborn sons of his nobles to go with him.' },
		{ id: 'zion-leaves', name: 'Zion leaves Jerusalem', start: 5, end: 6, span: 'Chs. 45\u201360', status: 'canon', src: 'budge', key: true, note: 'Azariah, Zadok\u2019s son, guided by an angel, takes Zion from the Temple and leaves a wooden copy in its place. The wagons rise above the ground and cross the Red Sea in a day. Solomon sends riders after them too late, and mourns.' },
		{ id: 'aksum', name: 'Zion comes to Aksum', start: 6, end: 7, span: 'Chs. 84\u201394', status: 'canon', src: 'budge', key: true, note: 'Zion comes to Aksum with singing. Makeda hands the kingdom to her son, and it is made law that only men of Menelik\u2019s line will reign. The tradition holds that Zion is kept at Aksum still, by St Mary of Zion.' },
		{ id: 'israel', name: 'Israel turns away', start: 7, end: 8, span: 'Chs. 61\u201383, 95\u2013113', status: 'canon', src: 'budge', note: 'Solomon, led by Pharaoh\u2019s daughter, bows to idols; Rehoboam reigns over a shrunken Israel. The fathers trace the kings of Rome, Ethiopia and Israel, and the line of David down to Christ, born of Mary in Zion\u2019s place.' },
		{ id: 'kings', name: 'The kings of Aksum', start: 8, end: 9, span: 'Chs. 114\u2013117', status: 'estimate', src: 'munro', note: 'The book closes with a prophecy that Kaleb of Aksum will avenge the Christians of Najran. Here it meets history: Aksum was a real kingdom; King Ezana turned to Christ in the 330s, and Kaleb did invade Himyar, in Yemen, around 525.' },
		{ id: 'solomonic', name: 'The Solomonic line', start: 9, end: 10, span: 'From 1270: the book is written', status: 'estimate', src: 'tamrat', key: true, note: 'In 1270 Yekuno Amlak took the throne from the Zagwe kings and claimed Menelik\u2019s line. Under his grandson Amda Seyon, c. 1314\u20131322, the book was set down in Ge\u2019ez. The line reigned until Haile Selassie was deposed in 1974.' }
	],
	sagas: [
		{ id: 'council', name: 'The council of the 318', start: 0, end: 1, status: 'canon', src: 'budge' },
		{ id: 'sheba', name: 'The Queen of Sheba', start: 1, end: 4, status: 'canon', src: 'budge' },
		{ id: 'zion', name: 'The journey of Zion', start: 4.7, end: 6.6, status: 'canon', src: 'budge' },
		{ id: 'prophecies', name: 'Gregory\u2019s prophecies', start: 7, end: 9, status: 'canon', src: 'budge' }
	],
	works: [
		// The older tellings it grows from
		{ id: 'kings', title: '1 Kings 10 (the queen of Sheba visits Solomon)', kind: 'scripture', start: 1, end: 1.95, released: -550, releasedLabel: 'c. 6th century BC', releasedStatus: 'estimate', saga: 'sheba', status: 'scripture', src: 'kings', note: 'The queen of Sheba comes to test Solomon with hard questions, gives him gold and spices, and goes home. No son, no Ark.' },
		{ id: 'gospel', title: 'Matthew 12:42 (the queen of the south)', kind: 'scripture', start: 1.2, end: 1.8, released: 80, releasedLabel: 'c. AD 80', releasedStatus: 'estimate', saga: 'sheba', status: 'scripture', src: 'gospel', note: 'Jesus says the queen of the south will rise at the judgement. The Kebra Nagast takes her name from here: she came from the ends of the earth to hear Solomon.' },
		{ id: 'quran', title: 'The Qur\u2019an, Sura 27', kind: 'scripture', start: 1, end: 1.95, released: 625, releasedLabel: 'early 7th century', releasedStatus: 'estimate', saga: 'sheba', status: 'scripture', src: 'quran', note: 'Another telling: a hoopoe brings Solomon news of a queen of Saba who worships the sun; her throne is brought to him and she submits to God. Later tradition names her Bilqis.' },
		// The book
		{ id: 'kn', title: 'Kebra Nagast', kind: 'book', start: 0, end: 9, released: 1318, releasedLabel: 'c. 1314\u20131322', releasedStatus: 'estimate', status: 'canon', src: 'wiki', note: 'One hundred and seventeen chapters in Ge\u2019ez, presented as a translation from Arabic. Its colophon names Yeshaq of Aksum and his companions.' },
		{ id: 'littmann', title: 'The Legend of the Queen of Sheba in the Tradition of Axum', kind: 'book', start: 1, end: 3.5, released: 1904, saga: 'sheba', status: 'canon', src: 'littmann', note: 'A Tigrinya telling from Aksum itself, edited by Enno Littmann: the queen\u2019s father kills the serpent Arwe that ruled the land, and she is made queen.' },
		{ id: 'bezold', title: 'Kebra Nagast (Bezold\u2019s edition)', kind: 'book', start: 0, end: 9, released: 1905, status: 'canon', src: 'bezold', note: 'The first full printed Ge\u2019ez text, with a German translation.' },
		{ id: 'budge', title: 'The Queen of Sheba and Her Only Son Menyelek', kind: 'book', start: 0, end: 9, released: 1922, status: 'canon', src: 'budge', note: 'Budge\u2019s English translation, the one most English readers know, with pictures from Ethiopian manuscripts.' }
	],
	characters: [
		{
			id: 'makeda', name: 'Makeda',
			blurb: 'The queen of the south, who goes to hear Solomon\u2019s wisdom and comes home with his child.',
			points: [
				{ t: 1.1, f: 0.3, label: 'Hears Tamrin tell of Solomon\u2019s wisdom', meet: 'tamrin' },
				{ t: 1.4, f: 0.6, label: 'Arrives in Jerusalem with gifts', meet: 'arrive' },
				{ t: 1.7, f: 0.8, label: 'Turns from the sun to the God of Israel', turn: true },
				{ t: 2.4, f: -0.2, label: 'Drinks his water and is held to her oath', meet: 'oath', turn: true },
				{ t: 2.7, f: 0.3, label: 'Goes home with his ring, carrying his child' },
				{ t: 3.2, f: 0.7, label: 'Bears a son' },
				{ t: 3.8, f: 0.1, label: 'Lets him go to his father' },
				{ t: 6.3, f: 0.9, label: 'Meets Zion at Aksum', meet: 'zion-arrives' },
				{ t: 6.5, f: 1, label: 'Hands the kingdom to her son', meet: 'throne', turn: true }
			]
		},
		{
			id: 'solomon', name: 'Solomon',
			blurb: 'King of Israel, wise and worldly, who loses a son and Zion in one season.',
			points: [
				{ t: 1.4, f: 0.9, label: 'Receives the queen in his glory', meet: 'arrive' },
				{ t: 2.4, f: 0.7, label: 'Catches her in her oath', meet: 'oath' },
				{ t: 2.8, f: -0.3, label: 'Dreams that the sun leaves Israel', turn: true },
				{ t: 4.4, f: 0.9, label: 'Knows his son at once', meet: 'recognise' },
				{ t: 4.7, f: 0.4, label: 'Cannot keep him; sends the firstborn of Israel with him', meet: 'anoint' },
				{ t: 5.6, f: -0.9, label: 'Finds Zion gone; his riders come too late', turn: true },
				{ t: 7.3, f: -0.8, label: 'Bows to idols, led by Pharaoh\u2019s daughter' }
			]
		},
		{
			id: 'menelik', name: 'Menelik',
			blurb: 'Bayna-Lehkem, son of Solomon and Makeda, the first king of the Solomonic line.',
			points: [
				{ t: 3.2, f: 0.4, label: 'Born in his mother\u2019s country' },
				{ t: 3.6, f: 0.1, label: 'At twenty-two, asks who his father is', turn: true },
				{ t: 4.1, f: 0.5, label: 'At Gaza, people take him for Solomon' },
				{ t: 4.4, f: 0.8, label: 'His father knows him', meet: 'recognise' },
				{ t: 4.7, f: 0.9, label: 'Anointed king in the Temple and named David', meet: 'anoint', turn: true },
				{ t: 5.3, f: 0.3, label: 'Learns Zion is with them; fears, then rejoices', meet: 'reveal' },
				{ t: 5.5, f: 0.9, label: 'The wagons cross the Red Sea above the water', meet: 'sea' },
				{ t: 6.5, f: 1, label: 'King at Aksum, with Zion', meet: 'throne', turn: true }
			]
		},
		{
			id: 'azariah', name: 'Azariah',
			blurb: 'Son of Zadok the high priest, sent to Ethiopia against his will, who takes Zion with him.',
			points: [
				{ t: 4.8, f: -0.3, label: 'Ordered to leave Jerusalem with the firstborn sons' },
				{ t: 5.1, f: 0.4, label: 'An angel shows him how to take Zion', turn: true },
				{ t: 5.2, f: 0.6, label: 'Leaves a wooden copy in its place' },
				{ t: 5.3, f: 0.8, label: 'Shows Menelik what they carry', meet: 'reveal' },
				{ t: 5.5, f: 0.9, label: 'Crosses the sea with Zion', meet: 'sea' },
				{ t: 6.6, f: 0.8, label: 'Praises the queen and her city; serves Zion at Aksum' }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.2, label: 'Gregory begins from Adam', status: 'reading' },
		{ beat: 'golden-age', t: 1.4, label: 'Solomon\u2019s Jerusalem, with Zion in the Temple', status: 'reading' },
		{ beat: 'call', t: 1.1, label: 'Tamrin\u2019s report reaches the queen', who: 'makeda', status: 'reading' },
		{ beat: 'mentor', t: 1.6, label: 'Solomon teaches her', who: 'makeda', status: 'reading' },
		{ beat: 'temptation', t: 2.4, label: 'The oath and the water', who: 'makeda', status: 'reading' },
		{ beat: 'hidden-heir', t: 3.3, label: 'Solomon\u2019s firstborn grows up far from him', who: 'menelik', status: 'reading' },
		{ beat: 'call', t: 3.6, label: 'Menelik asks to see his father', who: 'menelik', status: 'reading' },
		{ beat: 'fellowship', t: 4.8, label: 'The firstborn sons of Israel go with him', who: 'menelik', status: 'reading' },
		{ beat: 'exile', t: 4.8, label: 'They leave Israel for good, unwilling', status: 'reading' },
		{ beat: 'betrayal', t: 5.2, label: 'Azariah takes Zion from the Temple', who: 'azariah', status: 'reading' },
		{ beat: 'turn', t: 5.3, label: 'Zion goes willingly: God has chosen Ethiopia', status: 'reading' },
		{ beat: 'fall', t: 5.6, label: 'Jerusalem loses Zion', status: 'reading' },
		{ beat: 'return', t: 6.2, label: 'Menelik comes home with Zion', who: 'menelik', status: 'reading' },
		{ beat: 'restoration', t: 6.5, label: 'A king of David\u2019s line on the throne of Aksum', status: 'reading' },
		{ beat: 'fading', t: 7.3, label: 'Solomon turns to idols; Israel shrinks', status: 'reading' },
		{ beat: 'next-generation', t: 8.4, label: 'Kaleb and the kings of Aksum', status: 'reading' },
		{ beat: 'long-defeat', t: 9.05, label: 'The Zagwe kings, outside the line, rule before 1270', status: 'reading' },
		{ beat: 'restoration', t: 9.2, label: 'Yekuno Amlak restores the line; the book is written', status: 'reading' }
	],
	forces: {
		energy: null,
		noEnergy: 'No power runs through the world of its own. Strength and blessing come from God, and go where Zion goes.',
		divine: { name: 'The God of Israel', gloss: 'One God, who dwells among his people in Zion and chooses Ethiopia when Israel turns away. In the closing chapters he is shown in Christ, born of David\u2019s line.', src: 'budge' },
		concepts: [
			{ name: 'Zion', gloss: 'The Ark of the Covenant, holding the tablets of the Law: the seat of God\u2019s presence, more a living being than an object. Every Ethiopian Orthodox church keeps a tabot, a tablet standing for it.', src: 'ark' },
			{ name: 'The pearl', gloss: 'A pearl set in Adam\u2019s body and handed down through the righteous fathers, from whom it passes to Mary: the thread that ties creation to Christ.', src: 'budge' },
			{ name: 'The Solomonic line', gloss: 'Only men descended from Menelik may reign. The law the book sets down at Aksum was claimed by Ethiopia\u2019s kings from 1270 to 1974.', src: 'tamrat' },
			{ name: 'Ethiopia as the new Israel', gloss: 'With Zion and the firstborn of Israel, Ethiopia becomes the chosen kingdom, and its king the heir of David.', src: 'wiki' }
		]
	},
	lineage: {
		title: 'The house of David and the queen of the south',
		people: [
			{ id: 'angabo', name: 'Angabo' },
			{ id: 'david', name: 'David', partners: ['bathsheba'] },
			{ id: 'bathsheba', name: 'Bathsheba' },
			{ id: 'solomon', name: 'Solomon', parents: ['david', 'bathsheba'], partners: ['makeda'], character: 'solomon' },
			{ id: 'makeda', name: 'Makeda', alt: { parents: ['angabo'], who: 'Aksum legend: daughter of Angabo, who killed the serpent Arwe' }, character: 'makeda' },
			{ id: 'menelik', name: 'Menelik', parents: ['solomon', 'makeda'], character: 'menelik' },
			{ id: 'rehoboam', name: 'Rehoboam', parents: ['solomon'] },
			{ id: 'zadok', name: 'Zadok' },
			{ id: 'azariah', name: 'Azariah', parents: ['zadok'], character: 'azariah' }
		]
	},
	cover: {
		src: pic('cover-sheba-story'),
		title: 'The story of the Queen of Sheba, in panels',
		credit: 'Ethiopian painting on cloth, anonymous; date unknown. From the serpent Arwe to Solomon\u2019s palace and the queen\u2019s journey home. Scan via Wikimedia Commons',
		licence: 'Public domain',
		kind: 'art',
		alt: 'Rows of brightly painted panels in red, yellow and green: crowds of figures with spears, a feast, boats on a lake, a queen in a palace, Ge\u2019ez captions under each scene.',
		t: 2.4
	},
	picturesTitle: 'Ethiopian church painting and the stones of Aksum',
	pictures: [
		{ src: pic('solomon-and-sheba'), title: 'Queen Azeb and King Solomon', credit: 'Ethiopian painting, c. 1965\u20131975; Nationaal Museum van Wereldculturen (Tropenmuseum), TM-5956-6. Azeb is an Ethiopian name for the queen', licence: 'CC BY-SA 3.0', kind: 'art', alt: 'A painting in Ethiopian church style: the crowned queen in a long blue cloak, her attendants carrying gifts, meets King Solomon at a curtained door.', t: 1.5 },
		{ src: pic('ark-to-ethiopia'), title: 'Zion brought to Ethiopia by Menelik', credit: 'Painting at Aksum, photographed by Martijn Munneke, 2012, via Wikimedia Commons', licence: 'CC BY 2.0', kind: 'art', alt: 'A church painting: priests carry the Ark on their shoulders under a fringed umbrella, past palm trees, towards crowned men and soldiers, with Ge\u2019ez captions.', t: 6.2 },
		{ src: pic('aksum-stelae'), title: 'The main stelae field, Aksum', credit: 'Carved granite stelae of the Aksumite kings, c. 3rd\u20134th century AD; photograph by Adam Jones, 2013, via Wikimedia Commons', licence: 'CC BY-SA 2.0', kind: 'place', alt: 'Tall carved granite stelae standing in a field at sunset, the tallest carved with false doors and windows like a tower house.', t: 8.3 },
		{ src: pic('ezana-coin'), title: 'A gold coin of King Ezana, with crosses', credit: 'Aksum, c. 340\u2013400; British Museum 1921,0316.1. Photograph by Ismoon, 2020, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'art', alt: 'A small gold coin: a crowned king\u2019s bust between two stalks of wheat, ringed with a Greek inscription and small crosses.', t: 8.5 },
		{ src: pic('gunda-gunde-john'), title: 'John the Evangelist, from the Gunda Gunde Gospels', credit: 'Ethiopian illuminated manuscript, c. 1540; Walters Art Museum, W.850, fol. 153v', licence: 'Public domain', kind: 'art', alt: 'A manuscript painting of a haloed saint in blue and yellow, writing on a page, framed in red with a patterned panel beside him.', t: 9.5 }
	],
	misfit:
		'The Kebra Nagast is not one hero\u2019s journey: its true hero is Zion, which moves from one people to another, and the theft at its centre is told as God\u2019s will. One kingdom\u2019s fall is the other\u2019s restoration, and both happen in the same chapters, at the middle of the book. It is framed as a debate among bishops, ends in prophecy rather than an ending, and runs on into recorded history: it was written to show who had the right to rule, and is read by many still as history.'
};
