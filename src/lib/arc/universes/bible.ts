import type { Universe } from '../types';

/*
 * The Bible is placed by the order of its story, not by dates: t is a
 * position along the narrative, one unit per age. "Released" is an
 * estimate of when each book was written, kept as data for the release
 * view; reader-facing text tells the story only. The lineage follows the
 * biblical text from Abraham to Solomon.
 */
const fig = (file: string) => `/sistine/frescoes/${file}.webp`;

export const bible: Universe = {
	id: 'bible',
	name: 'The Bible',
	kicker: 'From the creation to the new heaven and new earth, in the order the books tell it',
	nature: 'Scripture for Jews and Christians, and great literature. Placed in the order of its story, with no years given.',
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
		{ id: 'primeval', name: 'Creation to Babel', start: 0, end: 1, span: 'Bereshit, from creation to Bavel', status: 'scripture', src: 'text', note: 'Creation, Eden, the flood, the tower of Bavel (Babel, בבל).' },
		{ id: 'patriarchs', name: 'The patriarchs', start: 1, end: 2, span: 'Bereshit, from Avraham to Yosef', status: 'scripture', src: 'text', note: 'Avraham (Abraham, אברהם), Yitshaq (Isaac, יצחק), Yaaqov (Jacob, יעקב) and Yosef (Joseph, יוסף).' },
		{ id: 'exodus', name: 'The Exodus', start: 2, end: 3, span: 'Shemot to Devarim', status: 'scripture', src: 'text', key: true, note: 'Slavery in Mitsrayim (Egypt, מצרים), Moshe (Moses), the sea, the law at Sinai and forty years in the wilderness.' },
		{ id: 'judges', name: 'Joshua and the judges', start: 3, end: 4, span: 'Yehoshua, Shofetim, Rut, the start of 1 Shemuel', status: 'scripture', src: 'text', note: 'The land is taken; judges lead until Shemuel (Samuel).' },
		{ id: 'kingdom', name: 'David and Solomon', start: 4, end: 5, span: '1 Shemuel to the start of 1 Melakhim', status: 'scripture', src: 'text', key: true, note: 'Shaul (Saul), the first king, then David (דוד), who takes Yerushalayim (Jerusalem, ירושלים), and Shelomoh (Solomon, שלמה), who builds the temple.' },
		{ id: 'divided', name: 'Israel and Judah', start: 5, end: 6, span: '1 and 2 Melakhim', status: 'scripture', src: 'text', note: 'The kingdom splits in two. Ashshur (Assyria) destroys Yisrael (Israel) in the north; Bavel (Babylon) takes Yehudah (Judah).' },
		{ id: 'exile', name: 'The exile', start: 6, end: 6.6, span: 'End of 2 Melakhim; Ekhah, Yehezqel, Daniyyel', status: 'scripture', src: 'text', key: true, note: 'Bavel destroys Yerushalayim and the temple and takes Yehudah into exile.' },
		{ id: 'return', name: 'Return from exile', start: 6.6, end: 7.2, span: 'Ezra, Nehemyah, Ester, Haggai, Zekharyah, Malakhi', status: 'scripture', src: 'text', note: 'Koresh (Cyrus) of Paras (Persia) lets the exiles go home; the temple and the walls are rebuilt.' },
		{ id: 'between', name: 'Between the testaments', start: 7.2, end: 7.8, span: '1–2 Makkabaion, in Catholic and Orthodox Bibles', status: 'scripture', src: 'oxford', note: 'The Maccabees rise against a Greek king who has defiled the temple, and rededicate it.' },
		{ id: 'jesus', name: 'The life of Jesus', start: 7.8, end: 9, span: 'Kata Matthaion, Kata Markon, Kata Loukan, Kata Ioannen', status: 'scripture', src: 'text', key: true },
		{ id: 'church', name: 'The early church', start: 9, end: 9.8, span: 'Praxeis and the letters', status: 'scripture', src: 'text' },
		{ id: 'apocalypse', name: 'The end of days', start: 9.8, end: 10.4, span: 'Apokalypsis', status: 'scripture', src: 'text', note: 'A vision, not a narrative of events in sequence.' }
	],
	sagas: [
		{ id: 'torah', name: 'Torah', start: 0, end: 3, status: 'scripture', src: 'oxford' },
		{ id: 'dtr', name: 'The Former Prophets', start: 3, end: 6.3, status: 'scripture', src: 'collins' },
		{ id: 'prophets', name: 'The writing prophets', start: 5.45, end: 7.03, status: 'scripture', src: 'oxford' },
		{ id: 'gospels', name: 'Gospels', start: 7.8, end: 9, status: 'scripture', src: 'ehrman' }
	],
	works: [
		{ id: 'gen', title: 'Bereshit (Genesis)', kind: 'scripture', start: 0, end: 2, released: -520, releasedLabel: 'c. 6th–5th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: בראשית.' },
		{ id: 'exod', title: 'Shemot (Exodus)', kind: 'scripture', start: 2, end: 2.45, released: -510, releasedLabel: 'c. 6th–5th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: שמות. From the slavery in Mitsrayim (Egypt) to the tabernacle set up at Sinai.' },
		{ id: 'lev', title: 'Vayyiqra (Leviticus)', kind: 'scripture', start: 2.45, end: 2.48, released: -500, releasedLabel: 'c. 6th–5th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: ויקרא. Laws given at Sinai, within about a month.' },
		{ id: 'num', title: 'Bemidbar (Numbers)', kind: 'scripture', start: 2.48, end: 2.95, released: -495, releasedLabel: 'c. 6th–5th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: במדבר. From Sinai to the plains of Moav (Moab): the wilderness years.' },
		{ id: 'deut', title: 'Devarim (Deuteronomy)', kind: 'scripture', start: 2.95, end: 3, released: -620, releasedLabel: 'c. 7th c. BC', saga: 'torah', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: דברים. Moshe\u2019s last speeches on the plains of Moav, and his death.' },
		{ id: 'josh', title: 'Yehoshua (Joshua)', kind: 'scripture', start: 3, end: 3.3, released: -590, releasedLabel: 'c. 7th–6th c. BC', saga: 'dtr', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: יהושע.' },
		{ id: 'judg', title: 'Shofetim (Judges)', kind: 'scripture', start: 3.3, end: 3.9, released: -585, releasedLabel: 'c. 7th–6th c. BC', saga: 'dtr', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: שופטים.' },
		{ id: 'ruth', title: 'Rut (Ruth)', kind: 'scripture', start: 3.6, end: 3.7, released: -450, releasedLabel: 'c. 6th–4th c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Hebrew: רות. Set \u201cin the days when the judges ruled\u201d: a Moabite widow stays with her mother-in-law and becomes David\u2019s great-grandmother.' },
		{ id: 'sam', title: 'Shemuel (1–2 Samuel)', kind: 'scripture', start: 3.9, end: 4.82, released: -580, releasedLabel: 'c. 7th–6th c. BC', saga: 'dtr', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: שמואל. From Shemuel\u2019s birth, in the last days of the judges, to David\u2019s old age.' },
		{ id: 'kgs', title: 'Melakhim (1–2 Kings)', kind: 'scripture', start: 4.82, end: 6.3, released: -560, releasedLabel: 'c. 560 BC', saga: 'dtr', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: מלכים. From David\u2019s death to the release of the exiled king Yehoyakhin (Jehoiachin) in Bavel (Babylon).' },
		{ id: 'chr', title: 'Divre Hayyamim (1–2 Chronicles)', kind: 'scripture', start: 4.4, end: 6.6, released: -325, releasedLabel: 'c. 400–250 BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Hebrew: דברי הימים. The kings again, from Shaul\u2019s death to Koresh\u2019s (Cyrus\u2019s) decree, after family lists that reach back to Adam.' },
		{ id: 'ps', title: 'Tehillim (Psalms)', kind: 'scripture', start: 4.15, end: 6.9, released: -300, releasedLabel: 'collected c. 10th–3rd c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Hebrew: תהלים. Songs, not story: many are David\u2019s, one is a prayer of Moshe, and one mourns by the rivers of Bavel.' },
		{ id: 'prov', title: 'Mishle and Qohelet (Proverbs and Ecclesiastes)', kind: 'scripture', start: 4.87, end: 5, released: -350, releasedLabel: 'c. 6th–3rd c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Hebrew: משלי and קהלת. Wisdom, not story. Both open by naming Shelomoh (Solomon), so they sit in his reign.' },
		{ id: 'job', title: 'Iyyov (Job)', kind: 'scripture', start: 1.4, end: 1.5, released: -480, releasedLabel: 'c. 6th–4th c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Hebrew: איוב. A good man loses everything and questions God. The setting reads like the patriarchs\u2019 time: wealth in herds, his own sacrifices, a life of 140 years.' },
		{ id: 'jonah', title: 'Yonah (Jonah)', kind: 'scripture', start: 5.45, end: 5.47, released: -400, releasedLabel: 'c. 5th–4th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Hebrew: יונה. Yonah son of Amittai, a prophet in the days of Yarovam II (Jeroboam II) of Yisrael, runs from God\u2019s call to Ninveh (Nineveh).' },
		{ id: 'amos', title: 'Amos', kind: 'scripture', start: 5.49, end: 5.51, released: -750, releasedLabel: 'c. 750 BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: עמוס.' },
		{ id: 'hos', title: 'Hoshea (Hosea)', kind: 'scripture', start: 5.5, end: 5.6, released: -740, releasedLabel: 'c. 750–720 BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: הושע.' },
		{ id: 'mic', title: 'Mikhah (Micah)', kind: 'scripture', start: 5.53, end: 5.65, released: -700, releasedLabel: 'core late 8th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: מיכה.' },
		{ id: 'isa', title: 'Yeshayahu (Isaiah)', kind: 'scripture', start: 5.55, end: 6.7, released: -520, releasedLabel: 'c. 8th–5th c. BC, in stages', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: ישעיהו. From the death of King Uzziyyahu (Uzziah) to the reign of Hizqiyyahu (Hezekiah), then words of comfort to the exiles that name Koresh (Cyrus), and to those back home.' },
		{ id: 'jer', title: 'Yirmeyahu (Jeremiah)', kind: 'scripture', start: 5.88, end: 6.05, released: -570, releasedLabel: 'c. 6th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: ירמיהו. From the thirteenth year of Yoshiyyahu (Josiah) to the flight to Mitsrayim (Egypt) after Yerushalayim (Jerusalem) falls.' },
		{ id: 'dan', title: 'Daniyyel (Daniel)', kind: 'scripture', start: 5.95, end: 6.62, released: -165, releasedLabel: 'c. 165 BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: דניאל. From the first siege of Nevukhadnetsar (Nebuchadnezzar) to the third year of Koresh (Cyrus): the fiery furnace, the lions\u2019 den, and visions of the end.' },
		{ id: 'ezek', title: 'Yehezqel (Ezekiel)', kind: 'scripture', start: 5.98, end: 6.2, released: -565, releasedLabel: 'c. 6th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: יחזקאל. A priest taken to Bavel (Babylon) in the first deportation, who sees God\u2019s glory leave the temple and a valley of dry bones live.' },
		{ id: 'lam', title: 'Ekhah (Lamentations)', kind: 'scripture', start: 6, end: 6.03, released: -550, releasedLabel: 'c. 6th c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Hebrew: איכה. Five poems of grief over fallen Yerushalayim (Jerusalem).' },
		{ id: 'ezra', title: 'Ezra–Nehemyah (Ezra–Nehemiah)', kind: 'scripture', start: 6.6, end: 7.2, released: -400, releasedLabel: 'c. 4th c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Hebrew: עזרא and נחמיה. From the decree of Koresh (Cyrus) to Nehemyah\u2019s second term in Yerushalayim.' },
		{ id: 'hag', title: 'Haggai and Zekharyah (Zechariah)', kind: 'scripture', start: 6.7, end: 6.73, released: -518, releasedLabel: 'c. 520 BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: חגי and זכריה. Urging the returned exiles to rebuild the temple.' },
		{ id: 'esth', title: 'Ester (Esther)', kind: 'scripture', start: 6.91, end: 6.96, released: -330, releasedLabel: 'c. 4th–3rd c. BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Hebrew: אסתר. At the Persian court of Ahashverosh (Ahasuerus), a Jewish queen saves her people from a plot to destroy them.' },
		{ id: 'mal', title: 'Malakhi (Malachi)', kind: 'scripture', start: 7, end: 7.03, released: -460, releasedLabel: 'c. 5th c. BC', saga: 'prophets', status: 'scripture', releasedStatus: 'estimate', src: 'collins', note: 'Hebrew: מלאכי. The last of the prophets, after the temple is rebuilt.' },
		{ id: 'macc', title: '1 Makkabaion (1 Maccabees)', kind: 'scripture', start: 7.55, end: 7.62, released: -100, releasedLabel: 'c. 100 BC', status: 'scripture', releasedStatus: 'estimate', src: 'oxford', note: 'Greek: Μακκαβαίων Αʹ. The revolt against Antiochos IV (Antiochus), led by Yehudah the Maccabee (Judas Maccabeus) and his brothers.' },
		{ id: 'matt', title: 'Kata Matthaion (Matthew)', kind: 'scripture', start: 7.83, end: 8.97, released: 85, releasedLabel: 'c. AD 80–90', saga: 'gospels', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Greek: Κατὰ Ματθαῖον. From the birth of Yeshua (Jesus) to the resurrection; its opening genealogy runs from Avraham.' },
		{ id: 'luke', title: 'Kata Loukan (Luke)', kind: 'scripture', start: 7.8, end: 8.99, released: 86, releasedLabel: 'c. AD 80–90', saga: 'gospels', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Greek: Κατὰ Λουκᾶν. From the birth of Yohanan (John) the Baptist to the ascension; its genealogy (Luke 3) reaches back to Adam.' },
		{ id: 'mark', title: 'Kata Markon (Mark)', kind: 'scripture', start: 8.15, end: 8.96, released: 70, releasedLabel: 'c. AD 70', saga: 'gospels', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Greek: Κατὰ Μᾶρκον. From Yohanan (John) the Baptist to the empty tomb.' },
		{ id: 'john', title: 'Kata Ioannen (John)', kind: 'scripture', start: 8.15, end: 8.97, released: 95, releasedLabel: 'c. AD 90–100', saga: 'gospels', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Greek: Κατὰ Ἰωάννην. It opens with the Word \u201cin the beginning\u201d, then the story starts with Yohanan (John) the Baptist.' },
		{ id: 'acts', title: 'Praxeis (Acts)', kind: 'scripture', start: 8.99, end: 9.55, released: 90, releasedLabel: 'c. AD 80–90', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Greek: Πράξεις Ἀποστόλων. From the ascension and Pentecost to Shaul (Paul) under guard in Rome.' },
		{ id: 'paul', title: 'Letters of Shaul (Paul)', kind: 'scripture', start: 9.25, end: 9.55, released: 55, releasedLabel: 'c. AD 50–60', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Shaul (שאול), called by his Greek name Παῦλος in the letters. Letters to the churches he founded or hoped to visit, from Corinth to Rome.' },
		{ id: 'heb', title: 'Pros Hebraious (Hebrews) and other letters', kind: 'scripture', start: 9.4, end: 9.8, released: 90, releasedLabel: 'c. AD 60–110', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Greek: Πρὸς Ἑβραίους. Pros Hebraious, Yaaqov (James), 1–2 Kefa (Peter), 1–3 Yohanan (John) and Yehudah (Jude). Letters, not story: placed in the time of the churches they address.' },
		{ id: 'rev', title: 'Apokalypsis (Revelation)', kind: 'scripture', start: 9.8, end: 10.4, released: 96, releasedLabel: 'c. AD 95', status: 'scripture', releasedStatus: 'estimate', src: 'ehrman', note: 'Greek: Ἀποκάλυψις. A vision given to Yohanan (John) on Patmos, reaching to the end of the age.' }
	],
	characters: [
		{
			id: 'joseph', name: 'Yosef (Joseph)', short: 'Yosef', color: '#e6c27a',
			blurb: 'Yosef (יוסף): sold by his brothers, raised over Mitsrayim (Egypt), and reconciled with them.',
			points: [
				{ t: 1.6, f: 0.5, label: 'The favoured son and his coat' },
				{ t: 1.62, f: -0.8, label: 'Thrown into a pit and sold into slavery', turn: true },
				{ t: 1.68, f: 0.2, label: 'Trusted in the house of Potifar (Potiphar)' },
				{ t: 1.72, f: -0.7, label: 'Falsely accused and imprisoned' },
				{ t: 1.78, f: 0.8, label: 'Reads the dreams of Paroh (Pharaoh); made ruler of Mitsrayim', turn: true },
				{ t: 1.88, f: 0.9, label: '"I am Yosef your brother"', turn: true },
				{ t: 1.99, f: 0.5, label: 'Dies in Mitsrayim and asks that his bones go home' }
			]
		},
		{
			id: 'moses', name: 'Moshe (Moses)', short: 'Moshe', color: '#9cc0d8',
			blurb: 'Moshe (משה): the hidden child who leads his people out and does not enter the land.',
			points: [
				{ t: 2.02, f: 0.1, label: 'Hidden in the Nile and raised in the house of Paroh (Pharaoh)' },
				{ t: 2.06, f: -0.6, label: 'Kills an Egyptian and flees to Midyan (Midian)' },
				{ t: 2.1, f: 0.3, label: 'The burning bush', turn: true },
				{ t: 2.3, f: 0.8, label: 'Leads Yisrael (Israel) through the sea', meet: 'sea' },
				{ t: 2.38, f: 0.7, label: 'Receives the law at Sinai' },
				{ t: 2.42, f: -0.6, label: 'The golden calf; he breaks the tablets', turn: true },
				{ t: 2.8, f: -0.3, label: 'Forty years in the wilderness; told he will not enter the land' },
				{ t: 2.99, f: 0.3, label: 'Sees the land from Har Nevo (Mount Nebo) and dies' }
			]
		},
		{
			id: 'david', name: 'David', color: '#d98a6a',
			blurb: 'David (דוד): shepherd, outlaw, king, adulterer, mourning father.',
			points: [
				{ t: 4.15, f: 0.3, label: 'The youngest son, anointed by Shemuel (Samuel)', turn: true },
				{ t: 4.2, f: 0.7, label: 'Kills Golyat (Goliath)' },
				{ t: 4.3, f: -0.6, label: 'Hunted by Shaul (Saul); an outlaw in the wilderness' },
				{ t: 4.42, f: 0.6, label: 'Laments Shaul and Yehonatan (Jonathan); becomes king' },
				{ t: 4.48, f: 0.9, label: 'Brings the ark to Yerushalayim (Jerusalem), dancing' },
				{ t: 4.55, f: -0.4, label: 'Bat-sheva (Bathsheba), and the death of Uriyyah (Uriah)', turn: true },
				{ t: 4.6, f: -0.7, label: '"You are the man": the rebuke of Natan (Nathan); the child dies' },
				{ t: 4.7, f: -0.8, label: 'Flees Yerushalayim before the revolt of Avshalom (Absalom)' },
				{ t: 4.75, f: -0.6, label: '"O my son Avshalom"', turn: true },
				{ t: 4.85, f: 0.4, label: 'Dies; Shelomoh (Solomon) king' }
			]
		},
		{
			id: 'peter', name: 'Shimon Kefa (Peter)', short: 'Kefa', color: '#a8b8e8',
			blurb: 'Shimon Kefa (Aramaic כיפא; Greek Πέτρος): the fisherman who denies and is restored.',
			points: [
				{ t: 8.2, f: 0.3, label: 'Called from his nets', turn: true },
				{ t: 8.6, f: 0.7, label: '"You are the Messiah"' },
				{ t: 8.9, f: -0.9, label: 'Denies Yeshua (Jesus) three times before the cock crows', turn: true, meet: 'passion' },
				{ t: 8.97, f: 0.6, label: '"Feed my sheep"', turn: true },
				{ t: 9.05, f: 0.8, label: 'Preaches at Pentecost' },
				{ t: 9.2, f: 0.3, label: 'Imprisoned and freed' },
				{ t: 9.6, f: 0.4, label: 'Martyred in Rome, by early church tradition' }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.04, label: 'In the beginning', status: 'reading' },
		{ beat: 'golden-age', t: 0.1, label: 'The garden of Eden', status: 'reading' },
		{ beat: 'temptation', t: 0.13, label: 'The serpent', status: 'reading' },
		{ beat: 'betrayal', t: 0.15, label: 'The fruit is eaten', status: 'reading' },
		{ beat: 'fall', t: 0.17, label: 'The expulsion from Eden', status: 'reading' },
		{ beat: 'hubris', t: 0.85, label: 'The tower of Bavel (Babel)', status: 'reading' },
		{ beat: 'call', t: 1.0, label: 'Avram (Abram) called out of Haran', status: 'reading' },
		{ beat: 'long-defeat', t: 2.0, label: 'Slavery in Mitsrayim (Egypt)', status: 'reading' },
		{ beat: 'hidden-heir', t: 2.02, label: 'Moshe hidden in the Nile', who: 'moses', status: 'reading' },
		{ beat: 'turn', t: 2.3, label: 'The sea parts', status: 'reading' },
		{ beat: 'mentor-death', t: 5.24, label: 'Eliyyahu (Elijah) taken up; Elisha takes his mantle', status: 'reading' },
		{ beat: 'descent', t: 5.46, label: 'Yonah (Jonah) in the belly of the fish', status: 'reading' },
		{ beat: 'exile', t: 6.0, label: 'Yerushalayim falls; exile to Bavel (Babylon)', status: 'reading' },
		{ beat: 'return', t: 6.6, label: 'Koresh (Cyrus) lets the exiles go home', status: 'reading' },
		{ beat: 'restoration', t: 6.75, label: 'The temple rebuilt', status: 'reading' },
		{ beat: 'fading', t: 7.25, label: 'After Malakhi (Malachi), the prophets fall silent', status: 'reading' },
		{ beat: 'hidden-heir', t: 7.85, label: 'A son of David born in Bet Lehem (Bethlehem), as the Gospels tell it', status: 'reading' },
		{ beat: 'fellowship', t: 8.2, label: 'The twelve', status: 'reading' },
		{ beat: 'sacrifice', t: 8.93, label: 'The crucifixion', status: 'reading' },
		{ beat: 'turn', t: 8.96, label: 'The resurrection, as the Gospels proclaim it', status: 'reading' },
		{ beat: 'next-generation', t: 9.05, label: 'Pentecost and the first churches', status: 'reading' },
		{ beat: 'ending', t: 10.3, label: 'A new heaven and a new earth', status: 'reading' }
	],
	cover: {
		src: fig('michelangelo-creation-of-adam'),
		title: 'The Creation of Adam',
		credit: 'Michelangelo, Sistine Chapel ceiling, c. 1511, Vatican',
		licence: 'Public domain',
		kind: 'art',
		alt: 'Adam reclines on a bare green slope and lifts a hand towards God, who reaches back from a wheeling red cloak full of angels; their fingers almost touch.',
		t: 0.07
	},
	picturesTitle: 'In the Sistine Chapel',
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
			'There is no impersonal energy like the Force or chakra. In the text, power belongs to God. The Spirit (Hebrew ruah, רוח; Greek pneuma, πνεῦμα: breath, wind) is God\u2019s own presence and action, not a force people own or wield: it comes on judges, kings and prophets as God gives it, is poured out on the church at Pentecost, and cannot be bought.',
		divine: {
			name: 'God',
			gloss: 'The one creator, named YHWH (יהוה) in the Hebrew Bible (\u201cthe LORD\u201d in most English Bibles) and also called Elohim (אלהים). In the New Testament God is known as Father, Son and Holy Spirit, which later Christian teaching calls the Trinity.',
			src: 'text'
		},
		concepts: [
			{ name: 'Covenant', gloss: 'A binding promise between God and people: with Noah, with Avraham, with Yisrael at Sinai, with David, and the \u201cnew covenant\u201d Yirmeyahu (Jeremiah) promises, which the New Testament sees in Yeshua (Jesus).', src: 'text' },
			{ name: 'The law (Torah)', gloss: 'Torah means teaching: the commandments given at Sinai and the five books that tell of them. Keeping it is Yisrael\u2019s side of the covenant.', src: 'oxford' },
			{ name: 'Sin and redemption', gloss: 'Sin is turning away from God, from Eden on; redemption is God setting free or buying back, as from slavery in Mitsrayim. The New Testament teaches that Yeshua\u2019s death and resurrection redeem people from sin.', src: 'text' },
			{ name: 'The kingdom of God', gloss: 'God\u2019s reign over the world. The prophets look ahead to it; Yeshua announces it as near, and it is the heart of his teaching.', src: 'ehrman' }
		]
	},
	lineage: {
		title: 'From Avraham to Shelomoh (Abraham to Solomon)',
		people: [
			{ id: 'abraham', name: 'Avraham', partners: ['sarah'] },
			{ id: 'sarah', name: 'Sarah' },
			{ id: 'isaac', name: 'Yitshaq', parents: ['abraham', 'sarah'], partners: ['rebekah'] },
			{ id: 'rebekah', name: 'Rivqah' },
			{ id: 'jacob', name: 'Yaaqov (Yisrael)', parents: ['isaac', 'rebekah'], partners: ['leah', 'rachel'] },
			{ id: 'leah', name: 'Leah' },
			{ id: 'rachel', name: 'Rahel' },
			{ id: 'judah', name: 'Yehudah', parents: ['jacob', 'leah'], partners: ['tamar'] },
			{ id: 'tamar', name: 'Tamar' },
			{ id: 'joseph', name: 'Yosef', parents: ['jacob', 'rachel'], character: 'joseph' },
			{ id: 'perez', name: 'Perets', parents: ['judah', 'tamar'] },
			{ id: 'boaz', name: 'Boaz, of Perets\u2019 line', partners: ['ruth'] },
			{ id: 'ruth', name: 'Rut' },
			{ id: 'obed', name: 'Oved', parents: ['boaz', 'ruth'] },
			{ id: 'jesse', name: 'Yishai', parents: ['obed'] },
			{ id: 'david', name: 'David', parents: ['jesse'], partners: ['bathsheba'], character: 'david' },
			{ id: 'bathsheba', name: 'Bat-sheva' },
			{ id: 'solomon', name: 'Shelomoh', parents: ['david', 'bathsheba'] }
		]
	},
	misfit:
		'The Bible holds the most beats of any universe here, but not in one sequence: the fall comes in its third chapter, the cycle of exile and return runs again and again, and the Christian canon closes with a second, cosmic restoration after the first. And much of it is not narrative at all: songs, laws, proverbs, letters and visions sit beside the story, placed where they speak.'
};
