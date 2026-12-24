import type { Universe } from '../types';

/*
 * One Piece, by Eiichiro Oda (Weekly Shōnen Jump, 1997–, still running).
 * Data reflects the manga through chapter 1202 (December 2026), in the
 * Elbaph arc.
 *
 * t counts years from the day Luffy sets sail from Foosha Village, aged 17.
 * The canon dates the past as "N years ago", counted from the story after the
 * two-year timeskip; this page converts that as t = 3 − N (so Roger\u2019s
 * execution, "24 years ago", sits at about t = −21). The conversion is only
 * good to a year or so, and every age before the voyage is marked with that
 * in mind. The voyage itself takes about two years of story time with the
 * timeskip in the middle; the arcs on either side last weeks or months and
 * are drawn wider to be seen. The Ancient Kingdom has no date in the canon
 * beyond "before the Void Century" and is spaced as an estimate.
 *
 * Late-story reveals that are public canon and appear here: Luffy\u2019s fruit
 * is the Hito Hito no Mi, Model: Nika (chapter 1044); Imu sits above the
 * Five Elders (chapter 908 on).
 */
const fmt = (t: number) => {
	if (t < 0) return `${Math.round(-t)} year${Math.round(-t) === 1 ? '' : 's'} before Luffy sets sail`;
	if (t < 0.6) return 'Luffy\u2019s first year at sea';
	if (t < 2.6) return 'the two-year timeskip';
	return 'after the timeskip';
};

export const onepiece: Universe = {
	id: 'onepiece',
	name: 'One Piece',
	kicker: 'A sea of pirates, islands and a hidden history, counted from the day Luffy sets sail',
	nature: 'Fiction: a manga by Eiichiro Oda, still running.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#e0a85a', deep: '#13283a', glow: '#ffdc8f' },
	mark: 'swell',
	sources: {
		manga: { label: 'Eiichiro Oda, One Piece, chapters 1–1202 (Shueisha, 1997–2026)' },
		vc: { label: 'One Piece Vivre Card databook and Oda\u2019s SBS answers (Shueisha)' },
		wiki: { label: 'One Piece Wiki: Timeline, Void Century and arc pages', url: 'https://onepiece.fandom.com/wiki/Timeline' },
		release: { label: 'Release dates from Shueisha, Toei Animation and Netflix' },
		est: { label: 'This page\u2019s spacing of eras and arcs the canon gives no exact length for, worked from the "N years ago" statements and characters\u2019 ages' }
	},
	forces: {
		energy: {
			name: 'Haki',
			gloss:
				'The spirit and willpower latent in every living thing, trained into three kinds: sensing others, hardening the body, and the rare Conqueror\u2019s Haki that overpowers other wills. It belongs to each person; it is not a field that runs through the world.',
			src: 'manga'
		},
		divine: {
			name: 'Nika, the Sun God',
			gloss:
				'A legendary warrior who freed slaves and made people laugh, worshipped by the oppressed. Luffy\u2019s fruit turns out to be Nika\u2019s, so his awakening reads as the god\u2019s return. On the other side the Celestial Dragons, and Imu above them, call themselves gods as heirs of the World Government\u2019s founders: a claim of rank, not real divinity.',
			src: 'manga'
		},
		concepts: [
			{
				name: 'Devil Fruits',
				gloss: 'Fruits that give one power each (rubber, fire, quakes, animals) at the cost of being able to swim. The sea itself rejects whoever eats one.',
				src: 'manga'
			},
			{
				name: 'The Will of D.',
				gloss: 'A hidden inheritance carried by people with D. in their names, Roger, Luffy, Ace and Blackbeard among them. The World Government fears it; what it means is still not fully told.',
				src: 'manga'
			},
			{
				name: 'The Void Century and the Poneglyphs',
				gloss:
					'A hundred years of history the World Government erased. The truth survives on indestructible stone blocks only a few can read; studying them is a crime, and four of them point the way to Laugh Tale.',
				src: 'manga'
			},
			{
				name: 'The One Piece',
				gloss: 'Roger\u2019s treasure at the end of the Grand Line. His last words started the Great Age of Pirates; whoever finds it is King of the Pirates.',
				src: 'manga'
			}
		]
	},
	cover: {
		src: '/arc/onepiece/cover-dixon-royal-fortune.webp',
		title: 'A pirate ship under the black flag trades broadsides with a navy ship: the golden age of piracy the story draws its pirates from',
		credit: 'Charles Dixon, HMS Swallow and the Royal Fortune, Bartholomew Roberts\u2019s ship, at Cape Lopez, 1722; painted 1908',
		licence: 'Public domain',
		kind: 'influence',
		alt: 'Watercolour of two sailing ships firing on each other through white cannon smoke over a green sea; the near ship flies a skull-and-crossbones flag.',
		t: 0.3
	},
	picturesTitle: 'Real pirates and Edo prints it drew on',
	pictures: [
		{ src: '/arc/onepiece/kidd-hanging.webp', title: 'Captain Kidd hanging in chains, 1701: a pirate\u2019s public end, as the story opens with Roger\u2019s', credit: 'Anonymous 19th-century engraving, via Wikimedia Commons', licence: 'Public domain', kind: 'influence', alt: 'Engraving of a body bound in chains hanging from a gibbet by the sea, with a sailing boat passing.', t: -22 },
		{ src: '/arc/onepiece/capture-of-blackbeard.webp', title: 'The Capture of the Pirate, Blackbeard, 1718: the real Edward Teach, whose name Marshall D. Teach takes', credit: 'Jean Leon Gerome Ferris, 1920, via Wikimedia Commons', licence: 'Public domain', kind: 'influence', alt: 'Painting of a sword fight on a smoky ship\u2019s deck: Blackbeard, bearded and in a dark coat, against a naval officer, with crews brawling around them.', t: 0.55 },
		{ src: '/arc/onepiece/great-wave.webp', title: 'The Great Wave off Kanagawa: Edo Japan, the model for Wano', credit: 'Katsushika Hokusai, c. 1831, via Wikimedia Commons', licence: 'Public domain', kind: 'influence', alt: 'Woodblock print of a towering blue wave with clawed white foam about to break over three boats, Mount Fuji small in the distance.', t: 2.88 },
		{ src: '/arc/onepiece/anne-bonny.webp', title: 'Anne Bonny, the real pirate Jewelry Bonney is named after', credit: 'Benjamin Cole, engraving for A General History of the Pyrates, 1724', licence: 'Public domain', kind: 'influence', alt: 'Engraving of a long-haired woman in a jacket and wide breeches holding a cutlass and an axe, ships on the sea behind her.', t: 2.98 }
	],
	ages: [
		{ id: 'ancient', name: 'The Ancient Kingdom', start: -1100, end: -900, span: 'before the Void Century', status: 'estimate', src: 'est', depicted: false, note: 'A great kingdom whose name is lost, remembered only on the Poneglyphs.' },
		{ id: 'void', name: 'The Void Century', start: -900, end: -800, span: 'about 900 to 800 years ago', status: 'canon', src: 'manga', key: true, depicted: false, note: 'Joy Boy\u2019s era. The Ancient Kingdom fights an alliance of twenty kings and loses; the sea rises.' },
		{ id: 'wg', name: 'World Government rule', start: -800, end: -44, span: 'about 800 years', status: 'canon', src: 'manga', depicted: false, note: 'Twenty kings found the World Government; nineteen move to Mary Geoise and become the Celestial Dragons.' },
		{ id: 'rocks', name: 'Rocks and God Valley', start: -44, end: -36, span: 'c. 44 to 38 years ago', status: 'estimate', src: 'est', depicted: true, note: 'The Rocks Pirates, with Whitebeard, Big Mom and Kaido, are broken at God Valley by Roger and Garp together.' },
		{ id: 'roger', name: 'Roger\u2019s age', start: -36, end: -22, span: '38 to 24 years ago', status: 'canon', src: 'manga', key: true, depicted: true, note: 'Roger\u2019s crew sails the Grand Line with Oden aboard, reaches Laugh Tale, then disbands. Roger gives himself up and is executed at Loguetown.' },
		{ id: 'great-age', name: 'The Great Age begins', start: -22, end: 0, span: '24 years ago to the voyage', status: 'canon', src: 'manga', depicted: true, note: 'Roger\u2019s last words send thousands to sea. Ohara burns, Oden is executed, Shanks gives Luffy his hat.' },
		{ id: 'east-blue', name: 'East Blue', start: 0, end: 0.12, span: 'Romance Dawn to Loguetown', status: 'canon', src: 'manga', depicted: true, note: 'Luffy gathers Zoro, Nami, Usopp and Sanji. The arcs from here on last weeks or months and are drawn wider to be seen.' },
		{ id: 'alabasta', name: 'Alabasta', start: 0.12, end: 0.27, span: 'Reverse Mountain to Alabasta', status: 'canon', src: 'manga', depicted: true, note: 'Into the Grand Line; the crew stops Crocodile\u2019s coup and Robin joins.' },
		{ id: 'sky-sabaody', name: 'Skypiea to Sabaody', start: 0.27, end: 0.5, span: 'Skypiea to Sabaody', status: 'canon', src: 'manga', depicted: true, note: 'Skypiea, Water 7 and Enies Lobby, Thriller Bark, then the crew scattered by Kuma at Sabaody.' },
		{ id: 'summit', name: 'The Summit War', start: 0.5, end: 0.6, span: 'Impel Down and Marineford', status: 'canon', src: 'manga', key: true, depicted: true, note: 'Luffy breaks into Impel Down and reaches the war at Marineford. Whitebeard and Ace die; the old era ends.' },
		{ id: 'timeskip', name: 'The two-year timeskip', start: 0.6, end: 2.6, span: 'two years', status: 'canon', src: 'manga', depicted: true, note: 'Each Straw Hat trains apart, on the island where Kuma sent them.' },
		{ id: 'new-world', name: 'Into the New World', start: 2.6, end: 2.82, span: 'Fish-Man Island to Whole Cake', status: 'canon', src: 'manga', depicted: true, note: 'Fish-Man Island, Punk Hazard, Dressrosa, Zou and Whole Cake Island: Luffy topples Doflamingo and defies Big Mom.' },
		{ id: 'wano', name: 'Wano', start: 2.82, end: 2.95, span: 'Wano Country', status: 'canon', src: 'manga', key: true, depicted: true, note: 'Kaido and Big Mom are beaten; Luffy\u2019s fruit awakens as Nika and he is named one of the Four Emperors.' },
		{ id: 'egghead', name: 'Egghead', start: 2.95, end: 3.05, span: 'Egghead Island', status: 'canon', src: 'manga', depicted: true, note: 'The start of the Final Saga. Vegapunk\u2019s broadcast tells the world the sea will rise; the Five Elders come in person.' },
		{ id: 'elbaph', name: 'Elbaph', start: 3.05, end: 3.15, span: 'the land of giants, now', status: 'canon', src: 'manga', depicted: true, note: 'The crew reaches the land of giants. The story is still going.' }
	],
	sagas: [
		{ id: 'pre-skip', name: 'Before the timeskip', start: 0, end: 0.6, status: 'canon', src: 'manga' },
		{ id: 'post-skip', name: 'After the timeskip', start: 2.6, end: 2.95, status: 'canon', src: 'manga' },
		{ id: 'final', name: 'Final Saga', start: 2.95, end: 3.15, status: 'canon', src: 'manga' }
	],
	works: [
		{ id: 'manga', title: 'One Piece (manga)', kind: 'comic', start: 0, end: 3.15, released: 1997, releasedLabel: '1997–', status: 'canon', src: 'manga' },
		{ id: 'anime', title: 'One Piece (anime)', kind: 'series', start: 0, end: 3.1, released: 1999, releasedLabel: '1999–', status: 'adaptation', src: 'release' },
		{ id: 'strong-world', title: 'One Piece Film: Strong World', kind: 'film', start: 0.48, end: 0.48, released: 2009, status: 'adaptation', src: 'release', note: 'Set before the timeskip, outside the main plot.' },
		{ id: 'film-z', title: 'One Piece Film: Z', kind: 'film', start: 2.65, end: 2.65, released: 2012, status: 'adaptation', src: 'release' },
		{ id: 'film-gold', title: 'One Piece Film: Gold', kind: 'film', start: 2.72, end: 2.72, released: 2016, status: 'adaptation', src: 'release' },
		{ id: 'stampede', title: 'One Piece: Stampede', kind: 'film', start: 2.8, end: 2.8, released: 2019, status: 'adaptation', src: 'release' },
		{ id: 'film-red', title: 'One Piece Film: Red', kind: 'film', start: 2.96, end: 2.96, released: 2022, status: 'adaptation', src: 'release', note: 'Shanks\u2019s daughter Uta; set loosely after Wano.' },
		{ id: 'netflix', title: 'One Piece (Netflix)', kind: 'series', start: 0, end: 0.12, released: 2023, status: 'adaptation', src: 'release' },
		{ id: 'netflix-2', title: 'One Piece: Into the Grand Line', kind: 'series', start: 0.1, end: 0.2, released: 2026, status: 'adaptation', src: 'release' }
	],
	characters: [
		{
			id: 'luffy', name: 'Monkey D. Luffy', short: 'Luffy', color: '#e05a4a',
			blurb: 'A rubber boy who wants to be the freest man on the sea, and turns out to carry a god\u2019s fruit.',
			points: [
				{ t: -10, f: 0.3, label: 'Eats the Gum-Gum Fruit; Shanks gives up an arm and his hat for him', meet: 'shanks', turn: true },
				{ t: -9.7, f: -0.5, label: 'Sabo is lost; Ace and Luffy swear to live free', meet: 'sabo' },
				{ t: 0, f: 0.4, label: 'Sets sail alone in a rowboat', turn: true },
				{ t: 0.08, f: 0.5, label: 'Frees Nami\u2019s village from Arlong', meet: 'arlong' },
				{ t: 0.25, f: 0.6, label: 'Beats Crocodile; Alabasta saved' },
				{ t: 0.45, f: 0.7, label: 'Declares war on the World Government to save Robin', meet: 'enies' },
				{ t: 0.5, f: -0.6, label: 'Crew scattered by Kuma at Sabaody', meet: 'sabaody', turn: true },
				{ t: 0.58, f: -1, label: 'Ace dies in his arms at Marineford', meet: 'marineford', turn: true },
				{ t: 0.6, f: -0.2, label: 'Trains with Rayleigh; tells the crew to wait two years' },
				{ t: 2.6, f: 0.5, label: 'The Straw Hats reunite at Sabaody', meet: 'reunion' },
				{ t: 2.75, f: 0.6, label: 'Topples Doflamingo with Law', meet: 'dressrosa' },
				{ t: 2.92, f: 1, label: 'Awakens as Nika and beats Kaido', meet: 'wano', turn: true },
				{ t: 2.95, f: 0.8, label: 'Named one of the Four Emperors' },
				{ t: 3.03, f: 0.5, label: 'Escapes Egghead as the Elders arrive' }
			]
		},
		{
			id: 'zoro', name: 'Roronoa Zoro', short: 'Zoro', color: '#5aa86a',
			blurb: 'A swordsman sworn to be the world\u2019s best, who learns to bow.',
			points: [
				{ t: -9, f: -0.6, label: 'Kuina dies; he takes her sword and her dream', turn: true },
				{ t: 0.02, f: 0.2, label: 'Joins Luffy at Shells Town' },
				{ t: 0.07, f: -0.5, label: 'Cut down by Mihawk; swears never to lose again', turn: true },
				{ t: 0.48, f: -0.4, label: 'Takes Luffy\u2019s pain on himself at Thriller Bark' },
				{ t: 0.5, f: -0.3, label: 'Scattered at Sabaody', meet: 'sabaody' },
				{ t: 0.62, f: 0.1, label: 'Bows to Mihawk and asks him to teach him', turn: true },
				{ t: 2.6, f: 0.4, label: 'Reunion', meet: 'reunion' },
				{ t: 2.92, f: 0.8, label: 'Beats King with Oden\u2019s sword Enma', meet: 'wano' }
			]
		},
		{
			id: 'nami', name: 'Nami', color: '#f0a040',
			blurb: 'A thief who worked for her mother\u2019s killer to buy back her village.',
			points: [
				{ t: -8, f: -1, label: 'Arlong kills Bell-m\u00e8re; Nami is made to draw his maps', turn: true },
				{ t: 0.04, f: -0.4, label: 'Sails with Luffy, meaning to rob him' },
				{ t: 0.08, f: 0.6, label: '\u201cHelp me\u201d: Luffy brings down Arlong Park', meet: 'arlong', turn: true },
				{ t: 0.5, f: -0.3, label: 'Scattered to Weatheria', meet: 'sabaody' },
				{ t: 2.6, f: 0.5, label: 'Reunion, a weather scientist now', meet: 'reunion' },
				{ t: 2.92, f: 0.6, label: 'Holds off Ulti and Big Mom\u2019s forces in Wano', meet: 'wano' }
			]
		},
		{
			id: 'robin', name: 'Nico Robin', short: 'Robin', color: '#9a7ad0',
			blurb: 'The last scholar of Ohara, hunted for being able to read history.',
			points: [
				{ t: -20, f: -1, label: 'Ohara is burned by a Buster Call; she escapes alone, aged 8', meet: 'ohara', turn: true },
				{ t: -5, f: -0.7, label: 'Twenty years in hiding, used by crime syndicates' },
				{ t: 0.25, f: -0.2, label: 'Crocodile falls; she asks to join the crew' },
				{ t: 0.45, f: 0.6, label: '\u201cI want to live!\u201d at Enies Lobby', meet: 'enies', turn: true },
				{ t: 0.5, f: -0.3, label: 'Scattered at Sabaody', meet: 'sabaody' },
				{ t: 1.6, f: 0.2, label: 'With the Revolutionary Army during the timeskip' },
				{ t: 2.6, f: 0.5, label: 'Reunion', meet: 'reunion' },
				{ t: 2.92, f: 0.6, label: 'Beats Black Maria in Wano', meet: 'wano' },
				{ t: 3.08, f: 0.8, label: 'Finds Saul, the giant from Ohara, alive in Elbaph', turn: true }
			]
		},
		{
			id: 'ace', name: 'Portgas D. Ace', short: 'Ace', color: '#e07a30',
			blurb: 'Roger\u2019s hidden son, who wondered if he deserved to be born.',
			points: [
				{ t: -20, f: -0.6, label: 'Born after Roger\u2019s execution; his mother dies', turn: true },
				{ t: -10.2, f: 0.3, label: 'Brothers with Luffy and Sabo' },
				{ t: -9.7, f: -0.5, label: 'Sabo is lost', meet: 'sabo' },
				{ t: -2, f: 0.6, label: 'Joins Whitebeard and calls him father' },
				{ t: 0.2, f: 0.5, label: 'Meets Luffy at Alabasta' },
				{ t: 0.48, f: -0.7, label: 'Captured by Blackbeard; sentenced to death', turn: true },
				{ t: 0.58, f: -1, label: 'Dies saving Luffy; thanks them for loving him', meet: 'marineford', turn: true }
			]
		},
		{
			id: 'law', name: 'Trafalgar Law', short: 'Law', color: '#d0c060',
			blurb: 'A plague survivor who lived thirteen years for one revenge.',
			points: [
				{ t: -14, f: -1, label: 'Flevance burns; amber lead poisoning, his family dead', turn: true },
				{ t: -11, f: 0.1, label: 'Corazon cures him with the Op-Op Fruit and is killed by Doflamingo', turn: true },
				{ t: 0.59, f: 0.2, label: 'Saves Luffy after Marineford' },
				{ t: 2.62, f: 0.3, label: 'Alliance with Luffy at Punk Hazard' },
				{ t: 2.75, f: 0.7, label: 'Doflamingo falls; Corazon avenged', meet: 'dressrosa', turn: true },
				{ t: 2.92, f: 0.7, label: 'Beats Big Mom with Kid', meet: 'wano' },
				{ t: 3.0, f: -0.6, label: 'His crew sunk by Blackbeard at sea' }
			]
		}
	],
	beats: [
		{ beat: 'golden-age', t: -1000, label: 'The Ancient Kingdom', status: 'reading' },
		{ beat: 'fall', t: -820, label: 'The Ancient Kingdom destroyed; the sea rises', status: 'reading' },
		{ beat: 'betrayal', t: -800, label: 'The victors erase the century and crown themselves', status: 'reading' },
		{ beat: 'long-defeat', t: -400, label: 'Eight hundred years of Celestial Dragons', status: 'reading' },
		{ beat: 'call', t: -22, label: 'Roger\u2019s last words start the Great Age', status: 'reading' },
		{ beat: 'hidden-heir', t: -20, label: 'Roger\u2019s son born in secret', who: 'ace', status: 'reading' },
		{ beat: 'exile', t: -20, label: 'Ohara burned; Robin hunted for 20 years', who: 'robin', status: 'reading' },
		{ beat: 'mentor-death', t: -11, label: 'Corazon dies for Law', who: 'law', status: 'reading' },
		{ beat: 'mentor', t: -10, label: 'Shanks gives Luffy his hat', who: 'luffy', status: 'reading' },
		{ beat: 'fellowship', t: 0.05, label: 'The Straw Hat crew forms', status: 'reading' },
		{ beat: 'restoration', t: 0.26, label: 'Alabasta\u2019s rain returns', status: 'reading' },
		{ beat: 'sacrifice', t: 0.46, label: 'The Going Merry\u2019s funeral', status: 'reading' },
		{ beat: 'descent', t: 0.55, label: 'Luffy breaks into Impel Down', who: 'luffy', status: 'reading' },
		{ beat: 'sacrifice', t: 0.58, label: 'Ace dies shielding Luffy', who: 'ace', status: 'reading' },
		{ beat: 'fading', t: 0.59, label: 'Whitebeard dies; the old era ends', status: 'reading' },
		{ beat: 'mentor', t: 0.65, label: 'Rayleigh teaches Luffy Haki', who: 'luffy', status: 'reading' },
		{ beat: 'return', t: 2.6, label: 'The crew reunites at Sabaody', status: 'reading' },
		{ beat: 'turn', t: 2.92, label: 'Luffy, seemingly dead, wakes as Nika', who: 'luffy', status: 'reading' },
		{ beat: 'restoration', t: 2.94, label: 'Wano freed; Momonosuke shogun', status: 'reading' },
		{ beat: 'next-generation', t: 2.95, label: 'A new set of Four Emperors', status: 'reading' }
	],
	lineage: {
		title: 'The families behind the Great Age',
		people: [
			{ id: 'garp', name: 'Monkey D. Garp' },
			{ id: 'roger', name: 'Gol D. Roger', partners: ['rouge'] },
			{ id: 'rouge', name: 'Portgas D. Rouge' },
			{ id: 'sukiyaki', name: 'Kozuki Sukiyaki' },
			{ id: 'homing', name: 'Donquixote Homing' },
			{ id: 'dragon', name: 'Monkey D. Dragon', parents: ['garp'] },
			{ id: 'oden', name: 'Kozuki Oden', parents: ['sukiyaki'], partners: ['toki'] },
			{ id: 'toki', name: 'Kozuki Toki' },
			{ id: 'doflamingo', name: 'Donquixote Doflamingo', parents: ['homing'] },
			{ id: 'rosinante', name: 'Donquixote Rosinante (Corazon)', parents: ['homing'] },
			{ id: 'luffy', name: 'Monkey D. Luffy', parents: ['dragon'], character: 'luffy' },
			{ id: 'ace', name: 'Portgas D. Ace', parents: ['roger', 'rouge'], character: 'ace' },
			{ id: 'momonosuke', name: 'Kozuki Momonosuke', parents: ['oden', 'toki'] },
			{ id: 'hiyori', name: 'Kozuki Hiyori', parents: ['oden', 'toki'] }
		]
	},
	misfit:
		'One Piece hides its world-myth instead of opening with it: the golden age and the fall happened in the erased Void Century, and the whole voyage is a hunt for what was lost. Its hero is almost never tempted, and his mentor, Shanks, lives; the death that breaks him is his brother\u2019s. Then the Nika reveal folds the world\u2019s returning god into the hero himself, so the sudden turn and the restoration are his. It has no ending yet: the Final Saga is still going.'
};
