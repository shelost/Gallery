import type { Universe } from '../types';

/*
 * The Shahnameh, Ferdowsi's Book of Kings, finished in 1010: Iran's story
 * from the first king to the Arab conquest, in about 50,000 couplets. It
 * runs in three ages, mythical, heroic and historical, and the line between
 * legend and record falls inside it: Alexander and the Sasanian kings are
 * real, with real dates, while the kings before them are not. Reader-facing
 * text tells the story only; `sources` and `released` keep it checkable.
 *
 * The poem counts reigns (Jamshid 700 years, Zahhak 1,000, Fereydun 500) but
 * these are the poem's own figures, not a calendar, and no years are
 * invented. t is a position in the poem's order, one unit per age:
 *   0–1  the first kings               6–7   Siyavash
 *   1–2  Jamshid                       7–8   Kay Khosrow's war
 *   2–3  Zahhak                        8–9   Rostam and Esfandiyar
 *   3–4  Fereydun and his sons         9–10  Dara and Alexander
 *   4–5  Manuchehr and Zal             10–11 the Sasanian kings
 *   5–6  Kay Kavus and Rostam          11–12 the fall of Iran
 * Ages 0 to 5 are the Pishdadians, 5 to 10 the Kayanians. From 9.5 on the
 * eras match recorded history (Darius III and Alexander, 330 BC; Ardashir I,
 * AD 224; Yazdegerd III, killed 651), and the era notes give those dates.
 * Spacing inside an age only keeps events in the poem's sequence.
 */
const AGE_NAMES = [
	'The first kings',
	'Jamshid\u2019s golden age',
	'The reign of Zahhak',
	'Fereydun and his sons',
	'Manuchehr and Zal',
	'Kay Kavus and Rostam',
	'Siyavash',
	'Kay Khosrow\u2019s war',
	'Rostam and Esfandiyar',
	'Dara and Alexander',
	'The Sasanian kings',
	'The fall of Iran'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(11, Math.floor(t)))];

const pic = (file: string) => `/arc/shahnameh/${file}.webp`;
const MET = 'Public domain (Met Open Access, CC0)';

export const shahnameh: Universe = {
	id: 'shahnameh',
	name: 'Shahnameh',
	kicker: 'From the first king to the last Sasanian, in Ferdowsi\u2019s Book of Kings',
	nature: 'A Persian epic poem of about 50,000 couplets, finished by Ferdowsi in 1010, that tells Iran\u2019s myths, legends and history as one line of kings. It gives order, not dates, until Alexander and the Sasanians, who are history.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#6b7fe3', deep: '#121633', glow: '#f0b860' },
	// Temporary: every mark is taken; this one is shared with the Mahabharata until Shahnameh gets its own.
	mark: 'plume',
	sources: {
		shahnameh: { label: 'Abolqasem Ferdowsi, Shahnameh, ed. Djalal Khaleghi-Motlagh, 8 vols (Persian Heritage Foundation, 1988\u20132008)', url: 'https://en.wikipedia.org/wiki/Shahnameh' },
		davis: { label: 'Ferdowsi, Shahnameh: The Persian Book of Kings, trans. Dick Davis (Viking, 2006; Penguin, 2016)' },
		warner: { label: 'The Sh\u00e1hn\u00e1ma of Firdaus\u00ed, trans. A.G. Warner and E. Warner, 9 vols (Kegan Paul, 1905\u20131925)' },
		yarshater: { label: 'Ehsan Yarshater, \u201cIranian National History\u201d, in The Cambridge History of Iran, vol. 3(1) (Cambridge, 1983)' },
		pishdadian: { label: 'Pishdadian dynasty, Wikipedia', url: 'https://en.wikipedia.org/wiki/Pishdadian_dynasty' },
		kayanian: { label: 'Kayanian dynasty, Wikipedia', url: 'https://en.wikipedia.org/wiki/Kayanian_dynasty' },
		farr: { label: 'Encyclopaedia Iranica, \u201cFarr(ah)\u201d', url: 'https://www.iranicaonline.org/articles/farrah' },
		avesta: { label: 'The Zend-Avesta, Part II: the Yashts, trans. James Darmesteter (Sacred Books of the East 23, 1883)', url: 'https://www.avesta.org/ka/' },
		bundahishn: { label: 'The Bundahishn, trans. E.W. West (Sacred Books of the East 5, 1880), ch. 5 and 11', url: 'https://www.wisdomlib.org/zoroastrianism/book/the-bundahishn/d/doc4453.html' },
		qadisiyyah: { label: 'Battle of al-Qadisiyyah, Wikipedia', url: 'https://en.wikipedia.org/wiki/Battle_of_al-Qadisiyyah' },
		arnold: { label: 'Matthew Arnold, \u201cSohrab and Rustum\u201d, in Poems (Longman, 1853)' },
		film: { label: 'Rustam and Suhrab, dir. Boris Kimyagarov (Tajikfilm, 1971)' },
		met: { label: 'The Metropolitan Museum of Art, Open Access collection', url: 'https://www.metmuseum.org/about-the-met/policies-and-documents/open-access' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'first', name: 'The first kings', start: 0, end: 1, span: 'Keyumars, Hushang, Tahmuras', status: 'canon', src: 'shahnameh', note: 'Keyumars, the first king, lives in the mountains dressed in leopard skin. His grandson Hushang strikes fire from a rock, and Tahmuras binds the divs, who teach him to write.' },
		{ id: 'jamshid', name: 'Jamshid\u2019s golden age', start: 1, end: 2, span: 'Jamshid, 700 years', status: 'canon', src: 'shahnameh', note: 'Jamshid gives men weapons, cloth, crafts and the orders of society; the divs lift his throne into the sky, the first Nowruz. Then he calls himself the maker of the world, and the royal glory leaves him.' },
		{ id: 'zahhak', name: 'The reign of Zahhak', start: 2, end: 3, span: 'Zahhak, 1,000 years', status: 'canon', src: 'shahnameh', key: true, note: 'Iblis tempts the Arab prince Zahhak to kill his father, then kisses his shoulders, and two serpents grow there that must be fed the brains of two young men each day. He takes Iran and has Jamshid sawn in half.' },
		{ id: 'fereydun', name: 'Fereydun and his sons', start: 3, end: 4, span: 'Fereydun, 500 years', status: 'canon', src: 'shahnameh', note: 'Kaveh the smith raises his leather apron as a banner; Fereydun strikes Zahhak down and chains him inside Mount Damavand. He divides the world among his sons: Rum to Salm, Turan to Tur, Iran to Iraj. The elder two murder Iraj, and the feud of Iran and Turan begins.' },
		{ id: 'zal', name: 'Manuchehr and Zal', start: 4, end: 5, span: 'Manuchehr to Garshasp', status: 'canon', src: 'shahnameh', note: 'Zal, born white-haired, is left on Mount Alborz and raised by the Simurgh. He marries Rudabeh of Kabul and Rostam is born. Afrasiyab of Turan invades and kills King Nowzar; the Pishdadian line runs out.' },
		{ id: 'kavus', name: 'Kay Kavus and Rostam', start: 5, end: 6, span: 'Kay Qobad and Kay Kavus', status: 'canon', src: 'shahnameh', key: true, note: 'Rostam brings Kay Qobad from Alborz to found the Kayanian line. The rash Kay Kavus is blinded and caught in Mazandaran; Rostam rides the seven labours to free him. In Samangan Rostam fathers Sohrab, and years later kills him in single combat, not knowing him.' },
		{ id: 'siyavash', name: 'Siyavash', start: 6, end: 7, span: 'The story of Siyavash', status: 'canon', src: 'shahnameh', key: true, note: 'Prince Siyavash refuses his stepmother Sudabeh and rides through fire to prove it. Rather than break his word to Afrasiyab he goes into Turan, marries Afrasiyab\u2019s daughter Farangis, and is murdered there.' },
		{ id: 'khosrow', name: 'Kay Khosrow\u2019s war', start: 7, end: 8, span: 'Kay Khosrow', status: 'canon', src: 'shahnameh', note: 'Siyavash\u2019s son Kay Khosrow grows up among shepherds in Turan; Giv searches seven years and brings him home. Iran and Turan fight their longest war until Afrasiyab is caught and killed. Then Kay Khosrow gives up the throne and vanishes in the snow.' },
		{ id: 'esfandiyar', name: 'Rostam and Esfandiyar', start: 8, end: 9, span: 'Lohrasp and Goshtasp', status: 'canon', src: 'shahnameh', key: true, note: 'Zoroaster comes to King Goshtasp, and Iran takes his faith. Goshtasp sends his son Esfandiyar, champion of the faith, to bring Rostam in chains; Rostam kills him with the Simurgh\u2019s help. Soon after, Rostam dies in a pit his half-brother dug.' },
		{ id: 'alexander', name: 'Dara and Alexander', start: 9, end: 10, span: 'Bahman to Eskandar', status: 'canon', src: 'yarshater', note: 'Bahman destroys Rostam\u2019s house; Homay sets her son Darab adrift on a river. Here legend meets history: Dara is Darius III, killed by his own men in 330 BC, and Eskandar, Alexander, is made Darab\u2019s son and Dara\u2019s half-brother. He dies at Babylon, as Alexander did in 323 BC.' },
		{ id: 'sasanians', name: 'The Sasanian kings', start: 10, end: 11, span: 'Ardashir to Anushirvan', status: 'canon', src: 'yarshater', note: 'The Parthians get a few lines. Then the Sasanians, real kings told mostly true: Ardashir founds the dynasty in AD 224, Bahram Gur hunts and loves, and Anushirvan rules with his minister Bozorgmehr, who masters chess.' },
		{ id: 'fall', name: 'The fall of Iran', start: 11, end: 12, span: 'Hormozd IV to Yazdegerd III', status: 'canon', src: 'yarshater', note: 'Bahram Chobin rebels, Khosrow Parviz loves Shirin and is murdered in 628, and kings come and go. The Arabs defeat Iran at Qadisiyyah in 636, and Yazdegerd III, the last king, is killed in a mill near Merv in 651.' }
	],
	sagas: [
		{ id: 'pishdadian', name: 'The Pishdadians', start: 0, end: 5, status: 'canon', src: 'pishdadian' },
		{ id: 'kayanian', name: 'The Kayanians', start: 5, end: 9.65, status: 'canon', src: 'kayanian' },
		{ id: 'sam', name: 'The house of Sam', start: 4, end: 9.15, status: 'canon', src: 'shahnameh' },
		{ id: 'turan', name: 'Iran and Turan', start: 3.5, end: 7.85, status: 'canon', src: 'shahnameh' },
		{ id: 'eskandar', name: 'Alexander\u2019s journeys', start: 9.6, end: 9.95, status: 'canon', src: 'shahnameh' },
		{ id: 'sasanian', name: 'The Sasanians', start: 10.05, end: 12, status: 'canon', src: 'yarshater' }
	],
	works: [
		{ id: 'yashts', title: 'Avesta, the Yashts', kind: 'scripture', start: 1, end: 8.3, released: -800, releasedLabel: 'composed c. 1500\u2013500 BC; written down c. AD 500', releasedStatus: 'estimate', status: 'canon', src: 'avesta', note: 'Zoroastrian hymns that already know Yima (Jamshid), Thraetaona (Fereydun), the dragon Azhi Dahaka (Zahhak), Kavi Haosravah (Kay Khosrow) and Vishtaspa (Goshtasp).' },
		{ id: 'khwaday', title: 'Khwaday-Namag (Book of Lords)', kind: 'book', start: 0, end: 11.5, released: 600, releasedLabel: 'c. 6th\u20137th c. AD', releasedStatus: 'estimate', status: 'estimate', src: 'yarshater', note: 'Lost. The Middle Persian royal chronicle of the late Sasanian court, the root of every later Book of Kings.' },
		{ id: 'karnamag', title: 'Karnamag of Ardashir', kind: 'book', start: 10.05, end: 10.2, released: 600, releasedLabel: 'c. 6th\u20137th c. AD', releasedStatus: 'estimate', saga: 'sasanian', status: 'canon', src: 'yarshater', note: 'Survives. A Middle Persian romance of how Ardashir won the throne, one of Ferdowsi\u2019s sources.' },
		{ id: 'bundahishn', title: 'Bundahishn', kind: 'scripture', start: 0, end: 8.3, released: 850, releasedLabel: 'compiled 9th c. AD', releasedStatus: 'estimate', status: 'canon', src: 'bundahishn', note: 'Survives. A Zoroastrian account of creation and of the first kings, with the seven regions of the world.' },
		{ id: 'abumansuri', title: 'Prose Shahnameh of Abu Mansur', kind: 'book', start: 0, end: 12, released: 957, status: 'estimate', src: 'yarshater', note: 'Lost but for its preface. A Persian prose Book of Kings made at Tus, Ferdowsi\u2019s main source.' },
		{ id: 'daqiqi', title: 'Daqiqi, the thousand verses', kind: 'poem', start: 8.1, end: 8.3, released: 977, releasedLabel: 'c. 976\u2013977', releasedStatus: 'estimate', status: 'canon', src: 'shahnameh', note: 'Survives inside the Shahnameh. Daqiqi began the epic in verse and was killed; Ferdowsi kept his lines on Goshtasp and Zoroaster.' },
		{ id: 'shahnameh', title: 'Ferdowsi, Shahnameh', kind: 'poem', start: 0, end: 12, released: 1010, status: 'canon', src: 'shahnameh', note: 'Survives whole. Begun about 977 and finished on 8 March 1010, after some thirty years\u2019 work.' },
		{ id: 'garshasp', title: 'Asadi Tusi, Garshaspnameh', kind: 'poem', start: 2.3, end: 3.5, released: 1066, status: 'canon', src: 'yarshater', note: 'Survives. An epic of the hero Garshasp, Rostam\u2019s ancestor, in the years of Zahhak and Fereydun.' },
		{ id: 'warner', title: 'Warner, The Shahnama of Firdausi', kind: 'book', start: 0, end: 12, released: 1905, releasedLabel: '1905\u20131925', status: 'canon', src: 'warner', note: 'The first complete English translation, in nine volumes.' },
		{ id: 'arnold', title: 'Matthew Arnold, Sohrab and Rustum', kind: 'poem', start: 5.75, end: 5.86, released: 1853, status: 'adaptation', src: 'arnold', note: 'An English poem in blank verse retelling the duel of father and son.' },
		{ id: 'film', title: 'Rustam and Suhrab', kind: 'film', start: 5.6, end: 5.86, released: 1971, status: 'adaptation', src: 'film', note: 'A Soviet Tajik film of the story of Rostam and Sohrab.' },
		{ id: 'davis', title: 'Davis, Shahnameh: The Persian Book of Kings', kind: 'book', start: 0, end: 12, released: 2006, status: 'canon', src: 'davis', note: 'An abridged English version in verse and prose.' }
	],
	characters: [
		{
			id: 'jamshid', name: 'Jamshid',
			blurb: 'The king of the golden age, who forgets who gave him his glory.',
			points: [
				{ t: 1.05, f: 0.5, label: 'Takes his father Tahmuras\u2019s throne, with the royal glory' },
				{ t: 1.2, f: 0.7, label: 'Makes weapons and cloth, and sets men into four classes' },
				{ t: 1.45, f: 1, label: 'The divs lift his throne into the sky: the first Nowruz', turn: true },
				{ t: 1.6, f: 0.9, label: 'Three hundred years with no death or sickness' },
				{ t: 1.8, f: 0.4, label: 'Tells his nobles he alone made the world', turn: true },
				{ t: 1.9, f: -0.6, label: 'The glory leaves him; his nobles go over to Zahhak' },
				{ t: 2.15, f: -0.8, label: 'Hides for a hundred years' },
				{ t: 2.2, f: -1, label: 'Found by the Sea of China and sawn in half', turn: true }
			]
		},
		{
			id: 'zal', name: 'Zal',
			blurb: 'The white-haired child left to die, raised by the Simurgh, and the wisest of the paladins.',
			points: [
				{ t: 4.05, f: -0.8, label: 'Born with white hair; his father Sam leaves him on Mount Alborz', turn: true },
				{ t: 4.1, f: 0.2, label: 'The Simurgh carries him to her nest and raises him' },
				{ t: 4.2, f: 0.5, label: 'Sam repents and takes him back; the Simurgh gives him a feather' },
				{ t: 4.35, f: 0.6, label: 'Falls in love with Rudabeh of Kabul, of Zahhak\u2019s line' },
				{ t: 4.45, f: 0.8, label: 'Answers the riddles of the magi; Manuchehr allows the marriage', turn: true },
				{ t: 4.6, f: 0.9, label: 'Burns the feather; the Simurgh saves Rudabeh in Rostam\u2019s birth', meet: 'birth' },
				{ t: 8.75, f: 0.3, label: 'Calls the Simurgh again to heal Rostam', meet: 'simurgh' },
				{ t: 9.1, f: -0.8, label: 'Bahman sacks Zabulistan and puts the old man in chains', turn: true }
			]
		},
		{
			id: 'rostam', name: 'Rostam',
			blurb: 'Iran\u2019s greatest champion, never king, who outlives many kings and kills his own son.',
			points: [
				{ t: 4.6, f: 0.6, label: 'Born, too big to be delivered, with the Simurgh\u2019s help', meet: 'birth' },
				{ t: 4.65, f: 0.7, label: 'As a boy kills a raging white elephant with his grandfather\u2019s mace' },
				{ t: 5.02, f: 0.8, label: 'Chooses Rakhsh and brings Kay Qobad down from Alborz to be king', turn: true },
				{ t: 5.42, f: 1, label: 'The seven labours: kills the White Div and frees Kay Kavus' },
				{ t: 5.6, f: 0.6, label: 'In Samangan, a night with Tahmineh' },
				{ t: 5.85, f: -1, label: 'Kills Sohrab and learns too late he is his son', meet: 'duel', turn: true },
				{ t: 6.05, f: 0.2, label: 'Raises Prince Siyavash in Zabulistan', meet: 'raised' },
				{ t: 6.95, f: 0.3, label: 'Kills Sudabeh and lays Turan waste for Siyavash\u2019s death' },
				{ t: 7.5, f: 0.7, label: 'Pulls Bizhan out of Afrasiyab\u2019s pit' },
				{ t: 8.7, f: -0.6, label: 'Wounded near to death by Esfandiyar', meet: 'combat' },
				{ t: 8.8, f: -0.3, label: 'Kills Esfandiyar with the tamarisk arrow, knowing it dooms him', turn: true },
				{ t: 8.95, f: -1, label: 'Falls into his half-brother Shaghad\u2019s pit of spears in Kabul; kills him with a last arrow', turn: true }
			]
		},
		{
			id: 'sohrab', name: 'Sohrab',
			blurb: 'Rostam\u2019s son by Tahmineh, who goes looking for his father with an army.',
			points: [
				{ t: 5.62, f: 0.4, label: 'Born in Samangan, with his father\u2019s token on his arm' },
				{ t: 5.7, f: 0.6, label: 'Learns who his father is and plans to make him king' },
				{ t: 5.75, f: 0.7, label: 'Leads a Turanian army into Iran, as Afrasiyab means him to' },
				{ t: 5.77, f: 0.6, label: 'Fights Gordafarid at the White Fortress and is fooled by her' },
				{ t: 5.82, f: 0.8, label: 'Throws Rostam in the second fight and spares him', meet: 'duel', turn: true },
				{ t: 5.85, f: -1, label: 'Stabbed by Rostam; Kay Kavus holds back the cure', turn: true }
			]
		},
		{
			id: 'siyavash', name: 'Siyavash',
			blurb: 'The innocent prince who keeps his word and dies for it.',
			points: [
				{ t: 6.05, f: 0.5, label: 'Raised by Rostam in Zabulistan', meet: 'raised' },
				{ t: 6.2, f: -0.4, label: 'Refuses his stepmother Sudabeh; she accuses him' },
				{ t: 6.3, f: 0.7, label: 'Rides through the fire unburned', turn: true },
				{ t: 6.4, f: 0.5, label: 'Makes peace with Afrasiyab and takes hostages' },
				{ t: 6.5, f: -0.4, label: 'Kay Kavus orders him to break it; he goes into Turan', turn: true },
				{ t: 6.6, f: 0.6, label: 'Marries Jarira, then Farangis, Afrasiyab\u2019s daughter' },
				{ t: 6.7, f: 0.7, label: 'Builds his city, Siyavashgird' },
				{ t: 6.85, f: -1, label: 'Slandered by Garsivaz and killed on Afrasiyab\u2019s order', turn: true }
			]
		},
		{
			id: 'esfandiyar', name: 'Esfandiyar',
			blurb: 'The prince of the new faith, made invulnerable, sent by his father to his death.',
			points: [
				{ t: 8.2, f: 0.6, label: 'Fights for the faith of Zoroaster against Arjasp' },
				{ t: 8.3, f: -0.6, label: 'Slandered, and chained in a fortress by his father', turn: true },
				{ t: 8.35, f: 0.5, label: 'Freed to save Iran, and wins' },
				{ t: 8.45, f: 0.9, label: 'His seven labours: storms the Brazen Hold and frees his sisters', turn: true },
				{ t: 8.6, f: 0.4, label: 'Goshtasp promises him the throne if he brings Rostam in chains' },
				{ t: 8.7, f: 0.7, label: 'Wounds Rostam and Rakhsh almost to death', meet: 'combat' },
				{ t: 8.8, f: -1, label: 'Shot in the eyes with the tamarisk arrow; gives his son to Rostam to raise', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.02, label: 'The poem opens on God making the world, the sky and mankind', status: 'reading' },
		{ beat: 'golden-age', t: 1.6, label: 'Jamshid\u2019s three hundred years without death', status: 'reading' },
		{ beat: 'hubris', t: 1.8, label: 'Jamshid claims he alone made the world', who: 'jamshid', status: 'reading' },
		{ beat: 'fall', t: 1.9, label: 'The royal glory leaves Jamshid', status: 'reading' },
		{ beat: 'temptation', t: 2.03, label: 'Iblis offers Zahhak the throne for his father\u2019s life', status: 'reading' },
		{ beat: 'betrayal', t: 2.06, label: 'Zahhak kills his father in a pit Iblis dug', status: 'reading' },
		{ beat: 'long-defeat', t: 2.4, label: 'A thousand years of Zahhak; two young men a day fed to his serpents', status: 'reading' },
		{ beat: 'hidden-heir', t: 2.6, label: 'Fereydun is raised in hiding on Mount Alborz', status: 'reading' },
		{ beat: 'call', t: 2.9, label: 'Kaveh the smith raises his apron as a banner', status: 'reading' },
		{ beat: 'restoration', t: 3.05, label: 'Fereydun chains Zahhak inside Mount Damavand', status: 'reading' },
		{ beat: 'betrayal', t: 3.5, label: 'Salm and Tur murder their brother Iraj', status: 'reading' },
		{ beat: 'next-generation', t: 3.85, label: 'Iraj\u2019s grandson Manuchehr avenges him', status: 'reading' },
		{ beat: 'mentor', t: 4.1, label: 'The Simurgh raises Zal in her nest', who: 'zal', status: 'reading' },
		{ beat: 'descent', t: 5.35, label: 'Rostam\u2019s seven labours to the White Div\u2019s cave', who: 'rostam', status: 'reading' },
		{ beat: 'hubris', t: 5.55, label: 'Kay Kavus tries to fly to heaven on a throne drawn by eagles', status: 'reading' },
		{ beat: 'exile', t: 6.5, label: 'Siyavash goes into Turan rather than break his word', who: 'siyavash', status: 'reading' },
		{ beat: 'sacrifice', t: 6.85, label: 'Siyavash is killed; a plant grows from his blood', who: 'siyavash', status: 'reading' },
		{ beat: 'hidden-heir', t: 7.0, label: 'Kay Khosrow grows up among shepherds in Turan', status: 'reading' },
		{ beat: 'return', t: 7.15, label: 'Kay Khosrow rides across the Oxus into Iran', status: 'reading' },
		{ beat: 'restoration', t: 7.8, label: 'Afrasiyab is caught and killed; Siyavash is avenged', status: 'reading' },
		{ beat: 'fading', t: 7.95, label: 'Kay Khosrow gives up the throne and vanishes in the snow', status: 'reading' },
		{ beat: 'mentor', t: 8.75, label: 'The Simurgh shows Rostam the tamarisk branch', who: 'rostam', status: 'reading' },
		{ beat: 'fading', t: 8.95, label: 'Rostam dies, and the age of heroes with him', status: 'reading' },
		{ beat: 'fall', t: 9.6, label: 'Dara is killed by his own men; Alexander takes Iran', status: 'reading' },
		{ beat: 'fall', t: 11.75, label: 'The Arabs defeat Iran at Qadisiyyah', status: 'reading' },
		{ beat: 'ending', t: 11.95, label: 'Yazdegerd III, the last king, is killed in a mill near Merv', status: 'reading' }
	],
	forces: {
		energy: { name: 'Farr, the royal glory', gloss: 'A divine radiance that marks the rightful king and leaves him when he does wrong. Jamshid loses it by claiming to be the maker of the world; Fereydun and Kay Khosrow shine with it. In the Avesta it flies from Yima as a bird.', src: 'farr' },
		divine: { name: 'God (Yazdan)', gloss: 'One God, maker of the world, whom the poem calls Yazdan, Dadar or Khoda, and whom every good king prays to. There is no pantheon and no god acts in the story. Ferdowsi, a Muslim, wrote of a Zoroastrian past, and his kings worship the one God at fire temples.', src: 'shahnameh' },
		concepts: [
			{ name: 'Iran and Turan', gloss: 'The two lands of Fereydun\u2019s murdered and murdering sons. Their feud runs through the heroic age, though the two peoples marry, raise each other\u2019s children and change sides.', src: 'shahnameh' },
			{ name: 'The turning sky', gloss: 'The heavens turn and bring every king and hero down in time. The poet stops again and again to say so: nothing under the sky lasts.', src: 'davis' },
			{ name: 'The Simurgh', gloss: 'A wise and mighty bird on Mount Alborz who raises Zal, helps at Rostam\u2019s birth and shows him how to kill Esfandiyar.', src: 'shahnameh' },
			{ name: 'Divs', gloss: 'Demons of the old Iranian faith, enemies of good order. Kings bind them and heroes kill them; the White Div rules Mazandaran.', src: 'shahnameh' }
		]
	},
	cover: {
		src: pic('cover'),
		title: 'The funeral of Esfandiyar',
		credit: 'Folio from the Great Mongol Shahnameh, Tabriz, 1330s; Metropolitan Museum of Art 33.70',
		licence: MET,
		kind: 'art',
		alt: 'Crowds of mourners with long black hair tear at their heads and clothes around a gold coffin on a cart, led by a black horse with an empty saddle, under a blue sky with white birds.',
		t: 8.82
	},
	picturesTitle: 'Persian miniatures from manuscripts of the Shahnameh',
	pictures: [
		{ src: pic('feast-of-sada'), title: 'The feast of Sada: Hushang finds fire', credit: 'Painting attributed to Sultan Muhammad, folio 22v from the Shahnameh of Shah Tahmasp, Tabriz, c. 1525; Metropolitan Museum of Art 1970.301.2', licence: MET, kind: 'art', alt: 'King Hushang sits among his court in a rocky landscape of pink and blue hills, around a blazing fire, with animals at their feet.', t: 0.5 },
		{ src: pic('zahhak-before-fereydun'), title: 'Zahhak brought before Fereydun', credit: 'Folio from a Shahnameh, Shiraz, late 15th century; Metropolitan Museum of Art 1975.192.23', licence: MET, kind: 'art', alt: 'A crowned king sits on a throne; before him a captive kneels, bare-chested and bound, two black serpents rising from his shoulders.', t: 3.05 },
		{ src: pic('zal-simurgh-nest'), title: 'Zal in the Simurgh\u2019s nest', credit: 'Folio from a small Shahnameh, probably Isfahan, c. 1330\u201340; Metropolitan Museum of Art 1974.290.2', licence: MET, kind: 'art', alt: 'A great crested bird in red and blue faces a pale naked child sitting on a mountain peak among bright rocks and trees.', t: 4.1 },
		{ src: pic('rostam-white-div'), title: 'Rostam kills the White Div', credit: 'Folio from a small Shahnameh, probably Isfahan, c. 1330\u201340; Metropolitan Museum of Art 1974.290.7', licence: MET, kind: 'art', alt: 'A warrior in a red helmet drives a dagger into a horned white demon in a dark cave, while his horse waits outside.', t: 5.42 },
		{ src: pic('sohrab-slain'), title: 'Rostam mourns Sohrab', credit: 'Folio from a Shahnameh, Bijapur, India, c. 1610; Metropolitan Museum of Art 1985.404.1', licence: MET, kind: 'art', alt: 'A grey-bearded warrior in a tiger-skin coat tears at his clothes beside a young warrior lying dying in orange armour; two horses stand by.', t: 5.85 },
		{ src: pic('siyavash-fire'), title: 'Siyavash rides through the fire', credit: 'Folio from a Shahnameh dated 1482, probably Shiraz; Metropolitan Museum of Art 45.150', licence: MET, kind: 'art', alt: 'A rider in white on a black horse passes through a mound of golden flames, watched by a king and a woman from a palace window.', t: 6.3 }
	],
	lineage: {
		title: 'Fereydun\u2019s sons, the Kayanian line, and the house of Sam',
		people: [
			{ id: 'fereydun', name: 'Fereydun', partners: ['shahrnaz', 'arnavaz'] },
			{ id: 'shahrnaz', name: 'Shahrnaz' },
			{ id: 'arnavaz', name: 'Arnavaz' },
			{ id: 'salm', name: 'Salm, king of Rum', parents: ['fereydun', 'shahrnaz'] },
			{ id: 'tur', name: 'Tur, king of Turan', parents: ['fereydun', 'shahrnaz'] },
			{ id: 'iraj', name: 'Iraj, king of Iran', parents: ['fereydun', 'arnavaz'] },
			{ id: 'afrasiyab', name: 'Afrasiyab, of Tur\u2019s line' },
			{ id: 'kavus', name: 'Kay Kavus', partners: ['sudabeh'] },
			{ id: 'sudabeh', name: 'Sudabeh' },
			{ id: 'siyavash', name: 'Siyavash', parents: ['kavus'], partners: ['farangis'], character: 'siyavash' },
			{ id: 'farangis', name: 'Farangis', parents: ['afrasiyab'] },
			{ id: 'khosrow', name: 'Kay Khosrow', parents: ['siyavash', 'farangis'] },
			{ id: 'sam', name: 'Sam' },
			{ id: 'zal', name: 'Zal', parents: ['sam'], partners: ['rudabeh'], character: 'zal' },
			{ id: 'rudabeh', name: 'Rudabeh of Kabul' },
			{ id: 'rostam', name: 'Rostam', parents: ['zal', 'rudabeh'], partners: ['tahmineh'], character: 'rostam' },
			{ id: 'tahmineh', name: 'Tahmineh of Samangan' },
			{ id: 'sohrab', name: 'Sohrab', parents: ['rostam', 'tahmineh'], character: 'sohrab' }
		]
	},
	misfit:
		'The Shahnameh is a line of kings, not one hero\u2019s story, so the shared shape repeats inside it: two hidden heirs, Fereydun and Kay Khosrow, each restore the throne, and the betrayals and falls come again in every age. Its greatest hero, Rostam, is never king, serves a foolish one, and kills his own son; the turn that saves him from Esfandiyar is a trick that dooms him. And it does not end in myth. Legend runs into recorded history with Alexander and the Sasanians, and the last beat is a real defeat and a real murder in 651.'
};
