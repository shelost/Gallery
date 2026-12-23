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
		ofs: { label: 'Tolkien, \u201cOn Fairy-Stories\u201d (lecture 1939, published 1947)' },
		gladden: { label: 'Tolkien, Unfinished Tales (1980), \u201cThe Disaster of the Gladden Fields\u201d' }
	},
	ages: [
		{ id: 'music', name: 'Creation and the Lamps', start: -30000, end: -15000, span: 'before time; the Years of the Lamps', status: 'estimate', src: 'est', depicted: true, note: 'Told in the Ainulindal\u00eb and the opening of The Silmarillion. Tolkien gives order, not sun-years, for these ages.' },
		{ id: 'trees', name: 'The Years of the Trees', start: -15000, end: 0, span: 'Valian Years 1\u20131500', status: 'estimate', src: 'home', depicted: true, note: 'The Elves wake, F\u00eanor makes the Silmarils, Morgoth kills the Trees. A Valian Year is about ten years of the Sun in the later annals; the page spaces them by order.' },
		{ id: 'first', name: 'The Siege of Angband', start: 0, end: 455, span: 'FA 1\u2013455', status: 'canon', src: 'home', depicted: true, note: 'The Sun rises; after the Dagor Aglareb (FA 60) the Elves hold Morgoth\u2019s fortress under siege for four centuries.' },
		{ id: 'beleriand', name: 'The Wars of Beleriand', start: 455, end: SA, span: 'FA 455\u2013590', key: true, status: 'canon', src: 'silm', depicted: true, note: 'From the Battle of Sudden Flame to the War of Wrath, when Beleriand sinks. The tales of Beren, T\u00farin and Gondolin fall here. Strictly the wars began before the Sun; these are the battles that break the Elves.' },
		{ id: 'second', name: 'The rise of N\u00famenor', start: SA, end: SA + 1500, span: 'SA 1\u20131500', status: 'canon', src: 'appb', depicted: true, note: 'Told in the Akallab\u00eath and, in full, in \u201cAldarion and Erendis\u201d (Unfinished Tales).' },
		{ id: 'rings-age', name: 'Forging the Rings', start: SA + 1500, end: SA + 1701, span: 'SA 1500\u20131701', status: 'canon', src: 'silm', depicted: true, note: 'The Rings are made in Eregion; Sauron forges the One about SA 1600, and the War of the Elves and Sauron follows (1693\u20131701).' },
		{ id: 'downfall', name: 'The Downfall of N\u00famenor', start: SA + 1701, end: SA + 3320, span: 'SA 1701\u20133319', key: true, status: 'canon', src: 'appb', depicted: true, note: 'The shadow grows on N\u00famenor; Ar-Pharaz\u00f4n takes Sauron captive, is corrupted by him, and sails on Valinor. The island sinks in SA 3319.' },
		{ id: 'alliance-age', name: 'The Last Alliance', start: SA + 3320, end: TA, span: 'SA 3320\u20133441', key: true, status: 'canon', src: 'appb', depicted: true, note: 'Arnor and Gondor are founded; Elves and Men besiege Barad-d\u00far (3434\u20133441) and Sauron is overthrown. Shown in The Silmarillion and the prologue of the first Jackson film.' },
		{ id: 'third', name: 'The Third Age', start: TA, end: ta(2941), span: 'TA 1\u20132941', status: 'canon', src: 'appb', depicted: false, note: 'Lore only: the fall of Arnor, the kings and stewards of Gondor and the coming of Rohan are told mostly as summaries in Appendix A and B. A few episodes are told in full (the Gladden Fields and Cirion and Eorl in Unfinished Tales, Helm Hammerhand in the 2024 film).' },
		{ id: 'erebor', name: 'The Quest of Erebor', start: ta(2941), end: ta(3018), span: 'TA 2941\u20133017', key: true, status: 'canon', src: 'appb', depicted: true, note: 'The Hobbit (TA 2941\u20132942), then Bilbo\u2019s party (TA 3001) at the start of The Lord of the Rings. The decades between, when Sauron returns to Mordor, are told only in the appendices.' },
		{ id: 'war-ring', name: 'The War of the Ring', start: ta(3018), end: ta(3020), span: 'TA 3018\u20133019', key: true, status: 'canon', src: 'appb', depicted: true, note: 'The Lord of the Rings, from the Black Riders in the Shire to the Ring\u2019s end at Mount Doom and the Scouring of the Shire.' },
		{ id: 'havens', name: 'The Grey Havens', start: ta(3020), end: ta(3021, 9, 29), span: 'TA 3020\u20133021', status: 'canon', src: 'appb', depicted: true, note: 'The last chapter of The Lord of the Rings: the Shire healed, and the Ring-bearers sail West.' },
		{ id: 'fourth', name: 'The Fourth Age', start: ta(3021, 9, 29), end: FO + 125, span: 'FoA 1\u2013120 and after', status: 'canon', src: 'appb', depicted: false, note: 'Lore only: known from the last entries of Appendix A and B. Tolkien began a sequel set here, The New Shadow, and dropped it.' }
	],
	sagas: [
		{ id: 'silm', name: 'The War of the Jewels', start: -1200, end: SA, status: 'canon', src: 'silm' },
		{ id: 'beren-saga', name: 'The tale of Beren and Lúthien', start: 455, end: 503, status: 'canon', src: 'gateway' },
		{ id: 'hurin-saga', name: 'The tale of the children of Húrin', start: 464, end: 499, status: 'canon', src: 'gateway' },
		{ id: 'gondolin-saga', name: 'The fall of Gondolin', start: 495, end: 510, status: 'canon', src: 'gateway' },
		{ id: 'numenor', name: 'The Downfall of Númenor', start: SA + 32, end: SA + 3319, status: 'canon', src: 'appb' },
		{ id: 'rings', name: 'The forging of the Rings', start: SA + 1500, end: SA + 1701, status: 'canon', src: 'appb' },
		{ id: 'alliance', name: 'The Last Alliance', start: SA + 3430, end: SA + 3441, status: 'canon', src: 'appb' },
		{ id: 'ring', name: 'The Hobbit and The Lord of the Rings', start: ta(2941), end: ta(3021, 9, 29), status: 'canon', src: 'appb' }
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
			id: 'gandalf', name: 'Gandalf',
			blurb: 'The mentor who dies and comes back.',
			points: [
				{ t: TA + 1000, f: 0.1, label: 'Comes to Middle-earth as an old man, one of the Wizards' },
				{ t: ta(2941, 4, 27), f: 0.5, label: 'Sends Bilbo and thirteen Dwarves to Erebor' },
				{ t: ta(3018, 4, 12), f: -0.2, label: 'Tells Frodo his ring is the One' },
				{ t: ta(3018, 7, 10), f: -0.5, label: 'Betrayed by Saruman, held on top of Orthanc' },
				{ t: ta(3019, 1, 15), f: -0.9, label: 'Falls with the Balrog in Moria', meet: 'moria', turn: true },
				{ t: ta(3019, 1, 25), f: -1, label: 'Throws down the Balrog on the mountain peak and dies' },
				{ t: ta(3019, 3, 1), f: 0.7, label: 'Sent back as Gandalf the White', turn: true },
				{ t: ta(3019, 3, 15), f: 0.6, label: 'Faces the Witch-king at the gate of Minas Tirith' },
				{ t: ta(3021, 9, 29), f: 0.6, label: 'Sails from the Grey Havens', meet: 'havens' }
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
	forces: {
		energy: null,
		noEnergy: 'There is no power anyone can tap. The world was sung into being in the Music of the Ainur, and its life comes from the Flame Imperishable (the Secret Fire), which belongs to Eru alone. What looks like magic is the native power of Elves and Maiar, or power poured into things such as the Rings.',
		divine: { name: 'Eru Il\u00favatar', gloss: 'The One, who made the Ainur and through their Music the world. He almost never acts directly; the Valar, powers he made, govern the world under him.', src: 'silm' },
		concepts: [
			{ name: 'The Silmarils', gloss: 'Three jewels F\u00eanor made to hold the light of the Two Trees. Morgoth\u2019s theft of them, and the oath F\u00eanor and his sons swore to win them back, drive the wars of the First Age.', src: 'silm' },
			{ name: 'The Rings of Power', gloss: 'Rings forged in Eregion with Sauron\u2019s help in the Second Age. Sauron made the One Ring alone to rule the rest, and put much of his own power into it, so he falls when it is destroyed.', src: 'silm' },
			{ name: 'The Doom of Men', gloss: 'Men die and leave the world, to a fate even the Elves do not know. Tolkien calls it Il\u00favatar\u2019s gift to Men, which Morgoth\u2019s shadow made them fear.', src: 'silm' },
			{ name: 'Eucatastrophe', gloss: 'Tolkien\u2019s word for the sudden joyous turn when all seems lost, as when Gollum falls into the fire with the Ring.', src: 'ofs' }
		]
	},
	misfit:
		'Middle-earth is close to the template because Tolkien wrote much of it: the "sudden turn" is his own word, eucatastrophe. It breaks the shape by repeating it, with a betrayal and a fall in every age, from Fëanor to Númenor to Isildur, so the beats come round as a cycle rather than once. At the end the return home is not a triumph, and the world does not end but fades.'
};
