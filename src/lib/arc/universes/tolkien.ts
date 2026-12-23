import type { Universe } from '../types';

/*
 * t counts years of the Sun from the first sunrise (First Age 1 = 0).
 * Before the Sun, Tolkien counts Valian Years and the conversions are
 * uncertain, so those ages are spaced as order and marked "estimate".
 */
const SA = 590; // First Age ends FA 590
const TA = SA + 3441; // Second Age ends SA 3441
const FO = TA + 3021; // Third Age ends TA 3021

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const fmt = (t: number) => {
	if (t < 0) return 'before the Sun';
	const [era, base] = t < SA ? ['FA', 0] : t < TA ? ['SA', SA] : t < FO + 0.75 ? ['TA', TA] : ['FoA', FO];
	const y = t - (base as number);
	const year = Math.max(1, Math.floor(y + 1e-6));
	const frac = y - Math.floor(y + 1e-6);
	// Dates inside a year come from Appendix B; show the month when there is one.
	return frac > 0.004 ? `${MONTHS[Math.min(11, Math.floor(frac * 12 + 1e-6))]} ${era} ${year}` : `${era} ${year}`;
};

/** TA year plus a fraction of the year, e.g. ta(3019, 3, 25). */
const ta = (y: number, m = 1, d = 1) => TA + y + (m - 1) / 12 + (d - 1) / 365;

export const tolkien: Universe = {
	id: 'tolkien',
	name: 'Middle-earth',
	kicker: 'Tolkien\u2019s legendarium, from the Music of the Ainur to the Fourth Age',
	nature: 'Fiction, written by J.R.R. Tolkien and edited after his death by Christopher Tolkien.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#b7c98a', deep: '#1f2a1c', glow: '#f0d68a' },
	mark: 'rings',
	sources: {
		appb: { label: 'Tolkien, The Lord of the Rings, Appendix B: The Tale of Years' },
		silm: { label: 'Tolkien, The Silmarillion (ed. C. Tolkien, 1977)' },
		home: { label: 'Tolkien, The History of Middle-earth, vols. 10–11 (Annals of Aman, Grey Annals)' },
		fonstad: { label: 'Karen Wynn Fonstad, The Atlas of Middle-earth (1991)' },
		release: { label: 'Publication and release dates' },
		est: { label: 'This page\u2019s spacing of the years before the Sun' },
		gateway: { label: 'Tolkien Gateway, timelines and year pages (after the Annals of Aman and Grey Annals)', url: 'https://tolkiengateway.net/wiki/Timeline' },
		arda: { label: 'The Encyclopedia of Arda', url: 'https://www.encyclopedia-of-arda.com/' },
		gladden: { label: 'Tolkien, Unfinished Tales (1980), \u201cThe Disaster of the Gladden Fields\u201d' }
	},
	ages: [
		{ id: 'music', name: 'The Music and the Lamps', start: -30000, end: -15000, span: 'before time; the Years of the Lamps', status: 'estimate', src: 'est', note: 'Tolkien gives order, not sun-years, for these ages.' },
		{ id: 'trees', name: 'The Years of the Trees', start: -15000, end: 0, span: 'Valian Years 1–1500', status: 'estimate', src: 'home', note: 'A Valian Year is about ten years of the Sun in the later annals; the page spaces them by order.' },
		{ id: 'first', name: 'The First Age', start: 0, end: SA, span: 'FA 1–590', status: 'canon', src: 'home' },
		{ id: 'second', name: 'The Second Age', start: SA, end: TA, span: 'SA 1–3441', status: 'canon', src: 'appb' },
		{ id: 'third', name: 'The Third Age', start: TA, end: FO, span: 'TA 1–3021', status: 'canon', src: 'appb' },
		{ id: 'fourth', name: 'The Fourth Age', start: FO, end: FO + 125, span: 'FoA 1–120 and after', status: 'canon', src: 'appb' }
	],
	sagas: [
		{ id: 'silm', name: 'The War of the Jewels', start: -1200, end: SA, status: 'canon', src: 'silm' },
		{ id: 'beren-saga', name: 'The tale of Beren and Lúthien', start: 455, end: 503, status: 'canon', src: 'gateway' },
		{ id: 'hurin-saga', name: 'The tale of the children of Húrin', start: 464, end: 499, status: 'canon', src: 'gateway' },
		{ id: 'gondolin-saga', name: 'The fall of Gondolin', start: 495, end: 510, status: 'canon', src: 'gateway' },
		{ id: 'numenor', name: 'The Downfall of Númenor', start: SA + 32, end: SA + 3319, status: 'canon', src: 'appb' },
		{ id: 'rings', name: 'The forging of the Rings', start: SA + 1500, end: SA + 1701, status: 'canon', src: 'appb' },
		{ id: 'alliance', name: 'The Last Alliance', start: SA + 3430, end: SA + 3441, status: 'canon', src: 'appb' },
		{ id: 'ring', name: 'The War of the Ring', start: ta(2941), end: ta(3021, 9, 29), status: 'canon', src: 'appb' }
	],
	works: [
		{ id: 'silmarillion', title: 'The Silmarillion', kind: 'book', start: -30000, end: SA, released: 1977, saga: 'silm', status: 'canon', src: 'silm', note: 'Also tells the fall of Númenor and the making of the Rings.' },
		{ id: 'beren', title: 'Beren and Lúthien', kind: 'book', start: 455, end: 470, released: 2017, saga: 'beren-saga', status: 'canon', src: 'home' },
		{ id: 'hurin', title: 'The Children of Húrin', kind: 'book', start: 465, end: 501, released: 2007, saga: 'hurin-saga', status: 'canon', src: 'home' },
		{ id: 'gondolin', title: 'The Fall of Gondolin', kind: 'book', start: 495, end: 510, released: 2018, saga: 'gondolin-saga', status: 'canon', src: 'home' },
		{ id: 'fon', title: 'The Fall of Númenor', kind: 'book', start: SA + 32, end: SA + 3320, released: 2022, saga: 'numenor', status: 'canon', src: 'appb' },
		{ id: 'rop', title: 'The Rings of Power', kind: 'series', start: SA + 1500, end: SA + 3300, released: 2022, saga: 'numenor', status: 'adaptation', src: 'release', note: 'Compresses three thousand years of the Second Age into one lifetime.' },
		{ id: 'rohirrim', title: 'The War of the Rohirrim', kind: 'film', start: ta(2758), end: ta(2759), released: 2024, status: 'adaptation', src: 'appb' },
		{ id: 'hobbit', title: 'The Hobbit', kind: 'book', start: ta(2941, 4, 27), end: ta(2942, 6, 22), released: 1937, saga: 'ring', status: 'canon', src: 'appb' },
		{ id: 'hobbit-films', title: 'The Hobbit (Jackson films)', kind: 'film', start: ta(2941, 4, 27), end: ta(2942, 6, 22), released: 2012, saga: 'ring', status: 'adaptation', src: 'release' },
		{ id: 'lotr', title: 'The Lord of the Rings', kind: 'book', start: ta(3018, 9, 23), end: ta(3021, 9, 29), released: 1954, releasedLabel: '1954–55', saga: 'ring', status: 'canon', src: 'appb' },
		{ id: 'lotr-films', title: 'The Lord of the Rings (Jackson films)', kind: 'film', start: ta(3018, 9, 23), end: ta(3021, 9, 29), released: 2001, releasedLabel: '2001–03', saga: 'ring', status: 'adaptation', src: 'release' },
		{ id: 'lost-tales', title: 'The Book of Lost Tales, parts 1–2', kind: 'book', start: -30000, end: 510, released: 1983, releasedLabel: '1983–84', saga: 'silm', status: 'canon', src: 'release', note: 'Tolkien\u2019s first version of the legends, written from 1916; many names and events differ from The Silmarillion.' },
		{ id: 'lays', title: 'The Lays of Beleriand', kind: 'poem', start: 460, end: 489, released: 1985, status: 'canon', src: 'release', note: 'The unfinished verse tellings of Túrin and of Beren and Lúthien (the Lay of Leithian).' },
		{ id: 'home', title: 'The History of Middle-earth (12 vols.)', kind: 'book', start: -30000, end: FO + 120, released: 1983, releasedLabel: '1983–96', status: 'canon', src: 'release', note: 'Christopher Tolkien\u2019s edition of the drafts, from the Lost Tales to the appendices of The Lord of the Rings.' },
		{ id: 'nature', title: 'The Nature of Middle-earth', kind: 'book', start: -15000, end: FO, released: 2021, status: 'canon', src: 'release', note: 'Late essays on time, ageing and Elvish lives, edited by Carl F. Hostetter.' },
		{ id: 'ut', title: 'Unfinished Tales', kind: 'book', start: 470, end: ta(3019), released: 1980, status: 'canon', src: 'release' }
	],
	characters: [
		{
			id: 'feanor', name: 'Fëanor',
			blurb: 'The maker whose jewels and oath drive the whole First Age.',
			points: [
				{ t: -3310, f: 0.3, label: 'Born in Tirion; his mother Míriel dies of the bearing' },
				{ t: -1200, f: 0.9, label: 'Makes the Silmarils', turn: true },
				{ t: -150, f: -0.1, label: 'Draws a sword on Fingolfin; banished to Formenos' },
				{ t: -100, f: -0.6, label: 'Finwë killed, the jewels stolen; swears the Oath', turn: true },
				{ t: -60, f: -0.7, label: 'The Kinslaying at Alqualondë; leads the Noldor out' },
				{ t: -30, f: -1, label: 'Dies after the Battle-under-Stars, before the Sun rises', turn: true }
			]
		},
		{
			id: 'beren', name: 'Beren',
			blurb: 'The outlaw who goes into Hell for a jewel and comes back from death.',
			points: [
				{ t: 455, f: -0.3, label: 'The Battle of Sudden Flame overruns Dorthonion' },
				{ t: 460, f: -0.7, label: 'His father Barahir killed; alone in the wild', turn: true },
				{ t: 465, f: 0.5, label: 'Sees Lúthien dancing in Doriath', turn: true },
				{ t: 465.003, f: -0.5, label: 'Finrod dies for him in Sauron\u2019s dungeon' },
				{ t: 466, f: 0.8, label: 'Cuts a Silmaril from Morgoth\u2019s crown', turn: true },
				{ t: 466.003, f: -0.9, label: 'Killed by the wolf Carcharoth' },
				{ t: 467, f: 0.5, label: 'Returns from the dead with Lúthien, both mortal' },
				{ t: 503, f: 0.3, label: 'Dies the second time, after Sarn Athrad' }
			]
		},
		{
			id: 'turin', name: 'Túrin Turambar',
			blurb: 'The cursed hero: every rescue he tries makes it worse.',
			points: [
				{ t: 464, f: 0.3, label: 'Born in Dor-lómin, son of Húrin' },
				{ t: 472, f: -0.5, label: 'Húrin taken at the Unnumbered Tears; Morgoth curses his kin', turn: true },
				{ t: 489, f: -0.9, label: 'Kills Beleg, his friend, in the dark', turn: true },
				{ t: 490, f: 0.5, label: 'The Black Sword of Nargothrond' },
				{ t: 495, f: -0.7, label: 'Nargothrond falls; Glaurung bewitches him' },
				{ t: 499, f: 0.4, label: 'Kills the dragon Glaurung' },
				{ t: 499.003, f: -1, label: 'Learns his wife is his sister; falls on his sword', turn: true }
			]
		},
		{
			id: 'frodo', name: 'Frodo Baggins', color: '#9fd0b0',
			blurb: 'The ring-bearer who succeeds by failing, and cannot go home.',
			points: [
				{ t: ta(3001, 9, 22), f: 0.4, label: 'Inherits Bag End and the ring' },
				{ t: ta(3018, 9, 23), f: 0.1, label: 'Leaves the Shire' },
				{ t: ta(3018, 10, 6), f: -0.6, label: 'Stabbed on Weathertop', meet: 'weathertop', turn: true },
				{ t: ta(3018, 10, 25), f: 0.4, label: 'The Council of Elrond: "I will take the Ring"' },
				{ t: ta(3019, 1, 15), f: -0.5, label: 'Gandalf falls in Moria', meet: 'moria' },
				{ t: ta(3019, 1, 20), f: 0.1, label: 'Offers the Ring to Galadriel', meet: 'lorien' },
				{ t: ta(3019, 3, 13), f: -0.8, label: 'Stung by Shelob, taken by orcs', meet: 'shelob' },
				{ t: ta(3019, 3, 25), f: -1, label: 'Claims the Ring at the Crack of Doom', meet: 'doom', turn: true },
				{ t: ta(3019, 4, 6), f: 0.6, label: 'Honoured on the Field of Cormallen' },
				{ t: ta(3019, 11, 3), f: 0.1, label: 'The Shire scoured; Frodo will not fight' },
				{ t: ta(3021, 9, 29), f: 0.2, label: 'Sails into the West, unhealed', meet: 'havens' }
			]
		},
		{
			id: 'aragorn', name: 'Aragorn', color: '#8fb3e0',
			blurb: 'The hidden heir who waits seventy years for his crown.',
			points: [
				{ t: ta(2933), f: -0.4, label: 'His father killed; hidden as "Estel" in Rivendell' },
				{ t: ta(2951), f: 0.3, label: 'Told his name; meets Arwen', turn: true },
				{ t: ta(2990), f: -0.1, label: 'Decades as a nameless Ranger' },
				{ t: ta(3018, 9, 29), f: 0, label: 'Meets the hobbits at Bree' },
				{ t: ta(3018, 10, 6), f: -0.2, label: 'Defends Frodo at Weathertop', meet: 'weathertop' },
				{ t: ta(3019, 1, 15), f: -0.4, label: 'Leads the Fellowship out of Moria', meet: 'moria' },
				{ t: ta(3019, 3, 8), f: 0.2, label: 'Takes the Paths of the Dead', turn: true },
				{ t: ta(3019, 3, 15), f: 0.6, label: 'Comes up the river with the black ships' },
				{ t: ta(3019, 5, 1), f: 0.95, label: 'Crowned King Elessar', turn: true },
				{ t: FO + 120, f: 0.6, label: 'Gives up his life in his own time' }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: -29000, label: 'The Music of the Ainur', status: 'reading' },
		{ beat: 'golden-age', t: -8000, label: 'The light of the Two Trees', status: 'reading' },
		{ beat: 'hubris', t: -1200, label: 'Fëanor makes the Silmarils', status: 'reading' },
		{ beat: 'betrayal', t: -100, label: 'Melkor and Ungoliant kill the Trees and steal the jewels', status: 'reading' },
		{ beat: 'fall', t: -90, label: 'The Darkening of Valinor', status: 'reading' },
		{ beat: 'exile', t: -60, label: 'The Noldor leave Valinor', status: 'reading' },
		{ beat: 'descent', t: 466, label: 'Beren and Lúthien go down into Angband', who: 'beren', status: 'reading' },
		{ beat: 'sacrifice', t: 465, label: 'Finrod gives his life for Beren', who: 'beren', status: 'reading' },
		{ beat: 'long-defeat', t: 472, label: 'The Unnumbered Tears; Morgoth\u2019s curse on Húrin\u2019s house', status: 'reading' },
		{ beat: 'fall', t: 495, label: 'Nargothrond is sacked', status: 'reading' },
		{ beat: 'fall', t: 510, label: 'Gondolin falls', status: 'reading' },
		{ beat: 'turn', t: 542, label: 'Eärendil sails to Valinor and the Valar answer', status: 'reading' },
		{ beat: 'golden-age', t: SA + 600, label: 'Númenor at its height; its first ships come back to Middle-earth', status: 'reading' },
		{ beat: 'temptation', t: SA + 1200, label: 'Sauron, fair-seeming, wins over the smiths of Eregion', status: 'reading' },
		{ beat: 'betrayal', t: SA + 1600, label: 'Sauron forges the One Ring to rule the others', status: 'reading' },
		{ beat: 'hubris', t: SA + 3319, label: 'Ar-Pharazôn sails against Valinor', status: 'reading' },
		{ beat: 'fall', t: SA + 3319, label: 'The Downfall of Númenor', status: 'reading' },
		{ beat: 'exile', t: SA + 3320, label: 'The Faithful found Arnor and Gondor', status: 'reading' },
		{ beat: 'sacrifice', t: TA - 1e-7, label: 'Gil-galad and Elendil die overthrowing Sauron', status: 'reading' },
		{ beat: 'temptation', t: TA - 1e-7, label: 'Isildur keeps the Ring', who: 'isildur', status: 'reading' },
		{ beat: 'long-defeat', t: 455, label: 'The Battle of Sudden Flame; the long defeat', status: 'reading' },
		{ beat: 'hidden-heir', t: ta(2933), label: 'Aragorn raised in Rivendell', who: 'aragorn', status: 'reading' },
		{ beat: 'call', t: ta(3018, 4), label: 'Gandalf tells Frodo what the Ring is', who: 'frodo', status: 'reading' },
		{ beat: 'mentor', t: ta(3018, 5), label: 'Gandalf', who: 'frodo', status: 'reading' },
		{ beat: 'fellowship', t: ta(3018, 12, 25), label: 'Nine walkers leave Rivendell', status: 'reading' },
		{ beat: 'mentor-death', t: ta(3019, 1, 15), label: 'Gandalf falls in Moria', who: 'frodo', status: 'reading' },
		{ beat: 'temptation', t: ta(3019, 1, 20), label: 'Galadriel is offered the Ring', who: 'galadriel', status: 'reading' },
		{ beat: 'descent', t: ta(3019, 3, 13), label: 'Shelob\u2019s lair and the Black Land', who: 'frodo', status: 'reading' },
		{ beat: 'sacrifice', t: ta(3019, 3, 24), label: 'Frodo and Sam give up any thought of return', who: 'frodo', status: 'reading' },
		{ beat: 'turn', t: ta(3019, 3, 25), label: 'Gollum falls with the Ring: the eucatastrophe', status: 'reading' },
		{ beat: 'restoration', t: ta(3019, 5, 1), label: 'The King returns', status: 'reading' },
		{ beat: 'return', t: ta(3019, 11, 3), label: 'The hobbits come home to a ruined Shire', who: 'frodo', status: 'reading' },
		{ beat: 'fading', t: ta(3021, 9, 29), label: 'The Ring-bearers and the Elves sail West', status: 'reading' },
		{ beat: 'next-generation', t: FO + 20, label: 'Sam\u2019s children and the Dominion of Men', status: 'reading' }
	],
	misfit:
		'Middle-earth is close to the template because Tolkien wrote much of it: the "sudden turn" is his own word, eucatastrophe. It breaks the shape by repeating it, with a betrayal and a fall in every age, from Fëanor to Númenor to Isildur, so the beats come round as a cycle rather than once. At the end the return home is not a triumph, and the world does not end but fades.'
};
