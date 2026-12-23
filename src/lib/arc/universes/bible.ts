import type { Universe } from '../types';

/*
 * The Bible is placed by the order of its story, not by dates: t is a
 * position along the narrative, one unit per age. "Released" is the
 * scholarly estimate of when each book reached roughly its present form;
 * these estimates are wide and debated, and traditional datings differ.
 * Which books are in the canon differs between Jewish, Protestant, Catholic
 * and Orthodox Bibles; 1 Maccabees is marked as deuterocanonical.
 */
const fig = (file: string) => `/sistine/frescoes/${file}.webp`;

export const bible: Universe = {
	id: 'bible',
	name: 'The Bible',
	kicker: 'From the creation to the new heaven and new earth, in the order the books tell it',
	nature: 'Scripture for Jews and Christians, and a library of ancient literature. Placed by story order; no years are invented.',
	timeKind: 'order',
	palette: { hue: '#d8c08c', deep: '#2a2416', glow: '#fff0c0' },
	mark: 'rays',
	sources: {
		text: { label: 'The Hebrew Bible and the New Testament (NRSVue, 2021)' },
		oxford: { label: 'The New Oxford Annotated Bible, 5th ed. (Coogan et al., 2018): introductions to each book' },
		collins: { label: 'John J. Collins, Introduction to the Hebrew Bible, 3rd ed. (2018)' },
		ehrman: { label: 'Bart D. Ehrman, The New Testament: A Historical Introduction, 7th ed. (2019)' },
		art: { label: 'Sistine Chapel frescoes, 1481–1541, public domain; photographs via Wikimedia Commons' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'primeval', name: 'Creation to Babel', start: 0, end: 1, span: 'Genesis 1–11', status: 'scripture', src: 'text', note: 'Creation, Eden, the flood, the tower of Babel.' },
		{ id: 'patriarchs', name: 'The patriarchs', start: 1, end: 2, span: 'Genesis 12–50', status: 'scripture', src: 'text', note: 'Abraham, Isaac, Jacob and Joseph.' },
		{ id: 'exodus', name: 'The Exodus', start: 2, end: 3, span: 'Exodus–Deuteronomy', status: 'scripture', src: 'text', key: true, note: 'Slavery in Egypt, Moses, the sea, the law at Sinai and forty years in the wilderness.' },
		{ id: 'judges', name: 'Joshua and the judges', start: 3, end: 4, span: 'Joshua, Judges, Ruth, 1 Samuel 1–8', status: 'scripture', src: 'text', note: 'The land is taken; judges lead until Samuel.' },
		{ id: 'kingdom', name: 'David and Solomon', start: 4, end: 5, span: '1 Samuel 9–1 Kings 11', status: 'scripture', src: 'text', key: true, note: 'Saul, the first king, then David, who takes Jerusalem, and Solomon, who builds the temple.' },
		{ id: 'divided', name: 'Israel and Judah', start: 5, end: 6, span: '1 Kings 12–2 Kings 25', status: 'scripture', src: 'text', note: 'The kingdom splits in two. Assyria destroys Israel in the north (2 Kgs 17); Babylon takes Judah.' },
		{ id: 'exile', name: 'The exile', start: 6, end: 6.6, span: '2 Kings 25; Lamentations; Ezekiel; Daniel', status: 'scripture', src: 'text', key: true, note: 'Babylon destroys Jerusalem and the temple and takes Judah into exile.' },
		{ id: 'return', name: 'Return from exile', start: 6.6, end: 7.2, span: 'Ezra, Nehemiah, Esther, Haggai, Zechariah, Malachi', status: 'scripture', src: 'text', note: 'Cyrus of Persia lets the exiles go home; the temple and the walls are rebuilt.' },
		{ id: 'between', name: 'Between the testaments', start: 7.2, end: 7.8, span: '1–2 Maccabees (deuterocanonical)', status: 'scripture', src: 'oxford', note: 'In Catholic and Orthodox Bibles; not in the Jewish or Protestant canon.' },
		{ id: 'jesus', name: 'The life of Jesus', start: 7.8, end: 9, span: 'Matthew, Mark, Luke, John', status: 'scripture', src: 'text', key: true },
		{ id: 'church', name: 'The early church', start: 9, end: 9.8, span: 'Acts and the letters', status: 'scripture', src: 'text' },
		{ id: 'apocalypse', name: 'The end of days', start: 9.8, end: 10.4, span: 'Revelation', status: 'scripture', src: 'text', note: 'A vision, not a narrative of events in sequence.' }
	],
	sagas: [
		{ id: 'torah', name: 'Torah', start: 0, end: 3, status: 'scripture', src: 'oxford' },
		{ id: 'dtr', name: 'The Deuteronomistic history', start: 3, end: 6.3, status: 'estimate', src: 'collins' },
		{ id: 'prophets', name: 'The writing prophets', start: 5.45, end: 7.03, status: 'scripture', src: 'oxford' },
		{ id: 'gospels', name: 'Gospels', start: 7.8, end: 9, status: 'scripture', src: 'ehrman' }
	],
	works: [
		{ id: 'gen', title: 'Genesis', kind: 'scripture', start: 0, end: 2, released: -520, releasedLabel: 'final form c. 6th–5th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins' },
		{ id: 'exod', title: 'Exodus', kind: 'scripture', start: 2, end: 2.45, released: -510, releasedLabel: 'final form c. 6th–5th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'From the slavery in Egypt to the tabernacle set up at Sinai.' },
		{ id: 'lev', title: 'Leviticus', kind: 'scripture', start: 2.45, end: 2.48, released: -500, releasedLabel: 'c. 6th–5th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Laws given at Sinai, within about a month.' },
		{ id: 'num', title: 'Numbers', kind: 'scripture', start: 2.48, end: 2.95, released: -495, releasedLabel: 'c. 6th–5th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'From Sinai to the plains of Moab: the wilderness years.' },
		{ id: 'deut', title: 'Deuteronomy', kind: 'scripture', start: 2.95, end: 3, released: -620, releasedLabel: 'core c. 7th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Moses\u2019 last speeches on the plains of Moab, and his death.' },
		{ id: 'josh', title: 'Joshua', kind: 'scripture', start: 3, end: 3.3, released: -590, releasedLabel: 'c. 7th–6th c. BC', saga: 'dtr', status: 'scripture', releasedStatus: 'estimate', src: 'collins' },
		{ id: 'judg', title: 'Judges', kind: 'scripture', start: 3.3, end: 3.9, released: -585, releasedLabel: 'c. 7th–6th c. BC', saga: 'dtr', status: 'scripture', releasedStatus: 'estimate', src: 'collins' },
		{ id: 'ruth', title: 'Ruth', kind: 'scripture', start: 3.6, end: 3.7, released: -450, releasedLabel: 'c. 6th–4th c. BC, debated', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Set \u201cin the days when the judges ruled\u201d (Ruth 1:1); ends with a genealogy down to David.' },
		{ id: 'sam', title: '1–2 Samuel', kind: 'scripture', start: 3.9, end: 4.82, released: -580, releasedLabel: 'c. 7th–6th c. BC', saga: 'dtr', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'From Samuel\u2019s birth, in the last days of the judges, to David\u2019s old age.' },
		{ id: 'kgs', title: '1–2 Kings', kind: 'scripture', start: 4.82, end: 6.3, released: -560, releasedLabel: 'c. 560 BC', saga: 'dtr', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'From David\u2019s death to the release of the exiled king Jehoiachin in Babylon, c. 562 BC (2 Kgs 25:27).' },
		{ id: 'chr', title: '1–2 Chronicles', kind: 'scripture', start: 4.4, end: 6.6, released: -350, releasedLabel: 'c. 4th c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'The story runs from Saul\u2019s death (1 Chr 10) to Cyrus\u2019s decree (2 Chr 36). The genealogies before it (1 Chr 1–9) reach back to Adam, but as lists, not story.' },
		{ id: 'ps', title: 'Psalms', kind: 'scripture', start: 4.15, end: 6.9, released: -300, releasedLabel: 'collected c. 10th–3rd c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Songs, not story. Many headings name David; Psalm 90 is ascribed to Moses, and Psalm 137 mourns by the rivers of Babylon.' },
		{ id: 'prov', title: 'Proverbs and Ecclesiastes', kind: 'scripture', start: 4.87, end: 5, released: -350, releasedLabel: 'c. 6th–3rd c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Wisdom, not story. Both open by naming Solomon, so they sit in his reign; scholars date them much later.' },
		{ id: 'job', title: 'Job', kind: 'scripture', start: 1.4, end: 1.5, released: -480, releasedLabel: 'c. 6th–4th c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'No date is given. The setting reads like the patriarchs\u2019 time: wealth in herds, Job offers his own sacrifices, and he lives 140 years.' },
		{ id: 'jonah', title: 'Jonah', kind: 'scripture', start: 5.45, end: 5.47, released: -400, releasedLabel: 'c. 5th–4th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Jonah son of Amittai prophesied under Jeroboam II of Israel (2 Kgs 14:25).' },
		{ id: 'amos', title: 'Amos', kind: 'scripture', start: 5.49, end: 5.51, released: -750, releasedLabel: 'c. 750 BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins' },
		{ id: 'hos', title: 'Hosea', kind: 'scripture', start: 5.5, end: 5.6, released: -740, releasedLabel: 'c. 750–720 BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins' },
		{ id: 'mic', title: 'Micah', kind: 'scripture', start: 5.53, end: 5.65, released: -700, releasedLabel: 'core late 8th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'One of the Twelve, the shorter prophets, with Hosea, Amos, Jonah, Haggai, Zechariah and Malachi.' },
		{ id: 'isa', title: 'Isaiah', kind: 'scripture', start: 5.55, end: 6.7, released: -520, releasedLabel: 'c. 8th–5th c. BC, in stages', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Chapters 1–39 are set from Uzziah\u2019s death to Hezekiah; 40–55 speak to the exiles and name Cyrus; 56–66 to those back home.' },
		{ id: 'jer', title: 'Jeremiah', kind: 'scripture', start: 5.88, end: 6.05, released: -570, releasedLabel: 'c. 6th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'From Josiah\u2019s thirteenth year (627 BC) to the flight to Egypt after Jerusalem falls.' },
		{ id: 'dan', title: 'Daniel', kind: 'scripture', start: 5.95, end: 6.62, released: -165, releasedLabel: 'c. 165 BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Set from Nebuchadnezzar\u2019s first siege (Dan 1:1) to the third year of Cyrus (Dan 10:1); written during the Maccabean crisis, on the scholarly reading.' },
		{ id: 'ezek', title: 'Ezekiel', kind: 'scripture', start: 5.98, end: 6.2, released: -565, releasedLabel: 'c. 6th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'A priest taken to Babylon in the first deportation; his visions are dated 593 to 571 BC.' },
		{ id: 'lam', title: 'Lamentations', kind: 'scripture', start: 6, end: 6.03, released: -550, releasedLabel: 'c. 6th c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Five poems of grief over fallen Jerusalem.' },
		{ id: 'ezra', title: 'Ezra–Nehemiah', kind: 'scripture', start: 6.6, end: 7.2, released: -400, releasedLabel: 'c. 4th c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'From Cyrus\u2019s decree (538 BC) to Nehemiah\u2019s second term in Jerusalem.' },
		{ id: 'hag', title: 'Haggai and Zechariah', kind: 'scripture', start: 6.7, end: 6.73, released: -518, releasedLabel: 'c. 520 BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Urging the rebuilding of the temple, 520–518 BC.' },
		{ id: 'esth', title: 'Esther', kind: 'scripture', start: 6.91, end: 6.96, released: -330, releasedLabel: 'c. 4th–3rd c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Set at the Persian court of Ahasuerus (Xerxes I), among the Jews who stayed in the east after the first return.' },
		{ id: 'mal', title: 'Malachi', kind: 'scripture', start: 7, end: 7.03, released: -460, releasedLabel: 'c. 5th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'The last book of the Christian Old Testament.' },
		{ id: 'macc', title: '1 Maccabees', kind: 'scripture', start: 7.55, end: 7.62, released: -100, releasedLabel: 'c. 100 BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Deuterocanonical. The revolt against Antiochus IV, 175–134 BC; it opens with a few verses on Alexander the Great.' },
		{ id: 'matt', title: 'Matthew', kind: 'scripture', start: 7.83, end: 8.97, released: 85, releasedLabel: 'c. AD 80–90', saga: 'gospels', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'From Jesus\u2019 birth to the resurrection; its opening genealogy runs from Abraham.' },
		{ id: 'luke', title: 'Luke', kind: 'scripture', start: 7.8, end: 8.99, released: 86, releasedLabel: 'c. AD 80–90', saga: 'gospels', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'From the birth of John the Baptist to the ascension; its genealogy (Luke 3) reaches back to Adam.' },
		{ id: 'mark', title: 'Mark', kind: 'scripture', start: 8.15, end: 8.96, released: 70, releasedLabel: 'c. AD 70', saga: 'gospels', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Begins with John the Baptist; the oldest manuscripts end at the empty tomb (Mark 16:8).' },
		{ id: 'john', title: 'John', kind: 'scripture', start: 8.15, end: 8.97, released: 95, releasedLabel: 'c. AD 90–95', saga: 'gospels', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Its prologue reaches back to \u201cthe beginning\u201d (John 1:1), but the story starts with John the Baptist.' },
		{ id: 'acts', title: 'Acts', kind: 'scripture', start: 8.99, end: 9.55, released: 90, releasedLabel: 'c. AD 80–90', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'From the ascension and Pentecost to Paul under guard in Rome, c. AD 60–62.' },
		{ id: 'paul', title: 'Paul\u2019s letters', kind: 'scripture', start: 9.25, end: 9.55, released: 55, releasedLabel: 'c. AD 50–60', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'The seven letters scholars agree Paul wrote are the oldest writings in the New Testament.' },
		{ id: 'heb', title: 'Hebrews and other letters', kind: 'scripture', start: 9.4, end: 9.8, released: 90, releasedLabel: 'c. AD 60–110, debated', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Hebrews, James, 1–2 Peter, 1–3 John and Jude. Letters, not story: placed in the time of the churches they address.' },
		{ id: 'rev', title: 'Revelation', kind: 'scripture', start: 9.8, end: 10.4, released: 96, releasedLabel: 'c. AD 95', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'A vision given to John on Patmos, reaching to the end of the age.' }
	],
	characters: [
		{
			id: 'joseph', name: 'Joseph', color: '#e6c27a',
			blurb: 'Sold by his brothers, raised over Egypt, and reconciled with them.',
			points: [
				{ t: 1.6, f: 0.5, label: 'The favoured son and his coat (Gen 37)' },
				{ t: 1.62, f: -0.8, label: 'Thrown into a pit and sold into slavery', turn: true },
				{ t: 1.68, f: 0.2, label: 'Trusted in Potiphar\u2019s house (Gen 39)' },
				{ t: 1.72, f: -0.7, label: 'Falsely accused and imprisoned' },
				{ t: 1.78, f: 0.8, label: 'Reads Pharaoh\u2019s dreams; made ruler of Egypt (Gen 41)', turn: true },
				{ t: 1.88, f: 0.9, label: '"I am Joseph your brother" (Gen 45)', turn: true },
				{ t: 1.99, f: 0.5, label: 'Dies in Egypt and asks that his bones go home (Gen 50)' }
			]
		},
		{
			id: 'moses', name: 'Moses', color: '#9cc0d8',
			blurb: 'The hidden child who leads his people out and does not enter the land.',
			points: [
				{ t: 2.02, f: 0.1, label: 'Hidden in the Nile and raised in Pharaoh\u2019s house (Exod 2)' },
				{ t: 2.06, f: -0.6, label: 'Kills an Egyptian and flees to Midian' },
				{ t: 2.1, f: 0.3, label: 'The burning bush (Exod 3)', turn: true },
				{ t: 2.3, f: 0.8, label: 'Leads Israel through the sea (Exod 14)', meet: 'sea' },
				{ t: 2.38, f: 0.7, label: 'Receives the law at Sinai' },
				{ t: 2.42, f: -0.6, label: 'The golden calf; he breaks the tablets (Exod 32)', turn: true },
				{ t: 2.8, f: -0.3, label: 'Forty years in the wilderness; told he will not enter the land' },
				{ t: 2.99, f: 0.3, label: 'Sees the land from Mount Nebo and dies (Deut 34)' }
			]
		},
		{
			id: 'david', name: 'David', color: '#d98a6a',
			blurb: 'Shepherd, outlaw, king, adulterer, mourning father.',
			points: [
				{ t: 4.15, f: 0.3, label: 'The youngest son, anointed by Samuel (1 Sam 16)', turn: true },
				{ t: 4.2, f: 0.7, label: 'Kills Goliath (1 Sam 17)' },
				{ t: 4.3, f: -0.6, label: 'Hunted by Saul; an outlaw in the wilderness' },
				{ t: 4.42, f: 0.6, label: 'Laments Saul and Jonathan; becomes king (2 Sam 1–5)' },
				{ t: 4.48, f: 0.9, label: 'Brings the ark to Jerusalem, dancing (2 Sam 6)' },
				{ t: 4.55, f: -0.4, label: 'Bathsheba, and the death of Uriah (2 Sam 11)', turn: true },
				{ t: 4.6, f: -0.7, label: '"You are the man": Nathan\u2019s rebuke; the child dies' },
				{ t: 4.7, f: -0.8, label: 'Flees Jerusalem before Absalom\u2019s revolt' },
				{ t: 4.75, f: -0.6, label: '"O my son Absalom" (2 Sam 18)', turn: true },
				{ t: 4.85, f: 0.4, label: 'Dies; Solomon king (1 Kgs 2)' }
			]
		},
		{
			id: 'peter', name: 'Peter', color: '#a8b8e8',
			blurb: 'The fisherman who denies and is restored.',
			points: [
				{ t: 8.2, f: 0.3, label: 'Called from his nets (Mark 1)', turn: true },
				{ t: 8.6, f: 0.7, label: '"You are the Messiah" (Mark 8)' },
				{ t: 8.9, f: -0.9, label: 'Denies Jesus three times before the cock crows', turn: true, meet: 'passion' },
				{ t: 8.97, f: 0.6, label: '"Feed my sheep" (John 21)', turn: true },
				{ t: 9.05, f: 0.8, label: 'Preaches at Pentecost (Acts 2)' },
				{ t: 9.2, f: 0.3, label: 'Imprisoned and freed (Acts 12)' },
				{ t: 9.6, f: 0.4, label: 'Martyred in Rome, by early tradition (not told in the New Testament)' }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.04, label: 'In the beginning (Gen 1)', status: 'reading' },
		{ beat: 'golden-age', t: 0.1, label: 'The garden of Eden', status: 'reading' },
		{ beat: 'temptation', t: 0.13, label: 'The serpent', status: 'reading' },
		{ beat: 'betrayal', t: 0.15, label: 'The fruit is eaten (Gen 3)', status: 'reading' },
		{ beat: 'fall', t: 0.17, label: 'The expulsion from Eden', status: 'reading' },
		{ beat: 'hubris', t: 0.85, label: 'The tower of Babel', status: 'reading' },
		{ beat: 'call', t: 1.0, label: 'Abram called out of Haran (Gen 12)', status: 'reading' },
		{ beat: 'long-defeat', t: 2.0, label: 'Slavery in Egypt', status: 'reading' },
		{ beat: 'hidden-heir', t: 2.02, label: 'Moses hidden in the Nile', who: 'moses', status: 'reading' },
		{ beat: 'turn', t: 2.3, label: 'The sea parts', status: 'reading' },
		{ beat: 'mentor-death', t: 5.24, label: 'Elijah taken up; Elisha takes his mantle (2 Kgs 2)', status: 'reading' },
		{ beat: 'descent', t: 5.46, label: 'Jonah in the belly of the fish', status: 'reading' },
		{ beat: 'exile', t: 6.0, label: 'Jerusalem falls; exile to Babylon', status: 'reading' },
		{ beat: 'return', t: 6.6, label: 'Cyrus lets the exiles go home', status: 'reading' },
		{ beat: 'restoration', t: 6.75, label: 'The temple rebuilt', status: 'reading' },
		{ beat: 'fading', t: 7.25, label: 'The traditional view that prophecy ceased after Malachi', status: 'reading' },
		{ beat: 'hidden-heir', t: 7.85, label: 'A son of David born in Bethlehem, as the Gospels tell it', status: 'reading' },
		{ beat: 'fellowship', t: 8.2, label: 'The twelve', status: 'reading' },
		{ beat: 'sacrifice', t: 8.93, label: 'The crucifixion', status: 'reading' },
		{ beat: 'turn', t: 8.96, label: 'The resurrection, as the Gospels proclaim it', status: 'reading' },
		{ beat: 'next-generation', t: 9.05, label: 'Pentecost and the first churches', status: 'reading' },
		{ beat: 'ending', t: 10.3, label: 'A new heaven and a new earth (Rev 21)', status: 'reading' }
	],
	pictures: [
		{ src: fig('michelangelo-separation-of-light-and-darkness'), title: 'The Separation of Light and Darkness', credit: 'Michelangelo, Sistine Chapel ceiling, 1512', t: 0.02 },
		{ src: fig('michelangelo-creation-of-adam'), title: 'The Creation of Adam', credit: 'Michelangelo, Sistine Chapel ceiling, 1511', t: 0.07 },
		{ src: fig('michelangelo-the-fall-and-expulsion'), title: 'The Fall and Expulsion', credit: 'Michelangelo, Sistine Chapel ceiling, 1509–10', t: 0.16 },
		{ src: fig('michelangelo-the-flood'), title: 'The Flood', credit: 'Michelangelo, Sistine Chapel ceiling, 1508–09', t: 0.5 },
		{ src: fig('rosselli-crossing-of-the-red-sea'), title: 'The Crossing of the Red Sea', credit: 'Cosimo Rosselli and workshop, Sistine Chapel, 1481–82', t: 2.3 },
		{ src: fig('michelangelo-david-and-goliath'), title: 'David and Goliath', credit: 'Michelangelo, Sistine Chapel ceiling, 1509', t: 4.2 },
		{ src: fig('michelangelo-jonah'), title: 'Jonah', credit: 'Michelangelo, Sistine Chapel ceiling, 1511', t: 5.46 },
		{ src: fig('perugino-delivery-of-the-keys'), title: 'The Delivery of the Keys', credit: 'Pietro Perugino, Sistine Chapel, 1481–82', t: 8.6 },
		{ src: fig('rosselli-last-supper'), title: 'The Last Supper', credit: 'Cosimo Rosselli, Sistine Chapel, 1481–82', t: 8.88 },
		{ src: fig('michelangelo-last-judgment'), title: 'The Last Judgment', credit: 'Michelangelo, Sistine Chapel altar wall, 1536–41', t: 10.3 }
	],
	forces: {
		energy: null,
		noEnergy:
			'There is no impersonal energy like the Force or chakra. In the text, power belongs to God. The Spirit (Hebrew ruach, Greek pneuma: breath, wind) is God\u2019s own presence and action, not a force people own or wield: it comes on judges, kings and prophets as God gives it, is poured out on the church at Pentecost (Acts 2), and cannot be bought (Acts 8:18–20).',
		divine: {
			name: 'God',
			gloss: 'The one creator, named YHWH in the Hebrew Bible (\u201cthe LORD\u201d in most English Bibles) and also called Elohim. In the New Testament God is known as Father, Son and Holy Spirit, which later Christian teaching calls the Trinity.',
			src: 'text'
		},
		concepts: [
			{ name: 'Covenant', gloss: 'A binding promise between God and people: with Noah, with Abraham, with Israel at Sinai, with David, and the \u201cnew covenant\u201d of Jeremiah 31 that the New Testament sees in Jesus.', src: 'text' },
			{ name: 'The law (Torah)', gloss: 'Torah means teaching: the commandments given at Sinai and the five books that tell of them. Keeping it is Israel\u2019s side of the covenant.', src: 'oxford' },
			{ name: 'Sin and redemption', gloss: 'Sin is turning away from God, from Eden on; redemption is God setting free or buying back, as from slavery in Egypt. The New Testament teaches that Jesus\u2019 death and resurrection redeem people from sin.', src: 'text' },
			{ name: 'The kingdom of God', gloss: 'God\u2019s reign over the world. The prophets look ahead to it; Jesus announces it as near (Mark 1:15), and it is the heart of his teaching in the first three Gospels.', src: 'ehrman' }
		]
	},
	misfit:
		'The Bible holds the most beats of any universe here, but not in one sequence: the fall comes in its third chapter, the cycle of exile and return runs again and again, and the Christian canon closes with a second, cosmic restoration after the first. It is also a library written over about a thousand years, so its story order and the order its books were written in are very different, which the release view shows.'
};
