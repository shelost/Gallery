import type { Universe } from '../types';

/*
 * t is a year AD in our own calendar: the story runs alongside the real one,
 * with Harry born on 31 July 1980. Fractions place events inside a school
 * year (1991.58 is late July 1991, 1998.34 is 2 May 1998, the Battle of
 * Hogwarts). The founding of Hogwarts and the Peverell brothers have no
 * exact years in the books, so their eras are estimates.
 */
const fmt = (t: number) => `${Math.floor(t)}`;

export const harrypotter: Universe = {
	id: 'harrypotter',
	name: 'Wizarding World',
	kicker: 'Harry Potter and Fantastic Beasts: a hidden world of witches and wizards, alongside our own world',
	nature: 'Fiction, by J.K. Rowling.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#a47ad8', deep: '#1f1830', glow: '#f2c46b' },
	mark: 'candles',
	sources: {
		books: { label: 'J.K. Rowling, Harry Potter, 7 vols. (Bloomsbury, 1997–2007)' },
		beedle: { label: 'J.K. Rowling, The Tales of Beedle the Bard (2008)' },
		beasts: { label: 'J.K. Rowling, Fantastic Beasts screenplays (2016, 2018; The Secrets of Dumbledore with Steve Kloves, 2022)' },
		cursed: { label: 'Jack Thorne, from a story by J.K. Rowling, John Tiffany and Jack Thorne, Harry Potter and the Cursed Child (2016)' },
		wiki: { label: 'Harry Potter Wiki, "Timeline"', url: 'https://harrypotter.fandom.com/wiki/Timeline' },
		ww: { label: 'Wizarding World, "Hogwarts School of Witchcraft and Wizardry"', url: 'https://www.wizardingworld.com/writing-by-jk-rowling/hogwarts' },
		secrecy: { label: 'Harry Potter Wiki, "International Statute of Wizarding Secrecy"', url: 'https://harrypotter.fandom.com/wiki/International_Statute_of_Wizarding_Secrecy' },
		legacy: { label: 'Warner Bros. Games, Hogwarts Legacy FAQ (Rowling not involved in the story; set in the 1800s)', url: 'https://www.hogwartslegacy.com/en-us/faq' },
		release: { label: 'Release dates from Bloomsbury, Warner Bros. and the publishers' },
		hbo: { label: 'HBO: Harry Potter and the Philosopher\u2019s Stone (series) premieres 25 December 2026', url: 'https://www.thewrap.com/creative-content/tv-shows/harry-potter-trailer-hbo-tv-series-adaptation/' },
		arc: { label: 'This page\u2019s reading of the books and films' }
	},
	forces: {
		energy: {
			name: 'Magic',
			gloss:
				'A power some people are born with and others are not. Witches and wizards channel it through wands, words and will; Muggles have none, and Squibs are born to magic families without it.',
			src: 'books'
		},
		divine: null,
		noDivine:
			'No gods. Death appears as a character only in a fable, the Tale of the Three Brothers, and an afterlife is glimpsed (the veil, a white King\u2019s Cross) but nobody rules it.',
		concepts: [
			{
				name: 'The Deathly Hallows',
				gloss:
					'Three objects said to have been given by Death: the Elder Wand, the Resurrection Stone and the Invisibility Cloak. Whoever holds all three is called the master of Death; the one who accepts dying is the true master.',
				src: 'beedle'
			},
			{
				name: 'Horcruxes',
				gloss: 'An object holding a piece of a soul torn off by murder, so its maker cannot die. Voldemort makes seven pieces; the last, by accident, is in Harry.',
				src: 'books'
			},
			{
				name: 'Love\u2019s protection',
				gloss:
					'Lily dies for Harry, and her sacrifice puts a protection in his blood that Voldemort cannot touch. Harry gives the same protection to everyone at Hogwarts when he walks to his death.',
				src: 'books'
			},
			{
				name: 'Blood purity',
				gloss:
					'The belief that wizards from all-magic families are better than Muggle-borns. It starts with Salazar Slytherin and drives both wizarding wars.',
				src: 'books'
			}
		]
	},
	cover: { src: '/arc/harrypotter/glen-coe.webp', title: 'Glen Coe from the West Highland Way: the glen where the grounds around Hagrid\u2019s hut were built for the third film', credit: 'Jonas El Gammal, Glen Coe Panorama, 2017, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'A wide moor of rust-coloured grass under low grey cloud, with a dark pyramid-shaped mountain at the centre and wet tracks running off either side.', t: 1993.8 },
	picturesTitle: 'Places it was filmed',
	pictures: [
		{ src: '/arc/harrypotter/christ-church-staircase.webp', title: 'The hall staircase, Christ Church, Oxford, filmed as the stairs where the first-years are met', credit: 'Jonas Magnus Lystad, photograph, via Wikimedia Commons', licence: 'CC0', kind: 'place', alt: 'A stone staircase with lamps on its balustrade, rising under a fan-vaulted ceiling.', t: 1991.67 },
		{ src: '/arc/harrypotter/alnwick-castle.webp', title: 'Alnwick Castle, Northumberland, filmed for the first flying lesson', credit: 'Dr.Haus, photograph, via Wikimedia Commons', licence: 'CC BY-SA 3.0', kind: 'place', alt: 'A sandstone castle with battlements beyond a wide green lawn.', t: 1991.75 },
		{ src: '/arc/harrypotter/glenfinnan-viaduct.webp', title: 'The Jacobite steam train on the Glenfinnan Viaduct, filmed for the Hogwarts Express and the flying car', credit: 'Daniel Kraft, photograph, via Wikimedia Commons', licence: 'CC BY-SA 3.0', kind: 'place', alt: 'A steam train with red carriages crossing a long curved viaduct of concrete arches in a Highland valley.', t: 1992.67 },
		{ src: '/arc/harrypotter/gloucester-cloister.webp', title: 'The cloisters of Gloucester Cathedral, filmed as Hogwarts corridors', credit: 'David James, photograph, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'A long stone cloister corridor under an intricate fan-vaulted ceiling, lit by tall windows.', t: 1992.8 }
	],
	ages: [
		{ id: 'founders', name: 'The four founders', start: 990, end: 1200, span: 'c. 990–1200', status: 'estimate', src: 'ww', depicted: false, note: 'Gryffindor, Hufflepuff, Ravenclaw and Slytherin found Hogwarts "over a thousand years ago". Slytherin quarrels over Muggle-borns, leaves and, the legend says, builds the Chamber of Secrets.' },
		{ id: 'hallows', name: 'Hallows and witch hunts', start: 1200, end: 1689, span: 'c. 1200–1689', status: 'estimate', src: 'wiki', depicted: false, note: 'The Peverell brothers, whose story becomes the Tale of the Three Brothers. Dumbledore believes they were real wizards who made the Hallows.' },
		{ id: 'secrecy', name: 'Behind the Statute', start: 1689, end: 1880, span: '1689–1880', status: 'canon', src: 'secrecy', depicted: false, note: 'The International Statute of Wizarding Secrecy is signed in 1689 and in force from 1692. The wizarding world goes into hiding.' },
		{ id: 'victorian', name: 'Victorian Hogwarts', start: 1880, end: 1926, span: '1880–1926', status: 'canon', src: 'wiki', depicted: true, note: 'Dumbledore is born (1881) and meets Grindelwald (1899); his sister Ariana dies in their quarrel.' },
		{ id: 'grindelwald', name: 'Grindelwald rises', start: 1926, end: 1938, span: '1926–1938', status: 'canon', src: 'beasts', depicted: true, note: 'Grindelwald gathers followers for "the greater good", and Newt Scamander and Dumbledore move against him.' },
		{ id: 'riddle', name: 'Riddle at Hogwarts', start: 1938, end: 1945, span: '1938–1945', status: 'canon', src: 'books', depicted: true, note: 'Tom Riddle\u2019s school years: he opens the Chamber of Secrets and frames Hagrid. Grindelwald\u2019s war goes on abroad until Dumbledore defeats him in 1945.' },
		{ id: 'shadows', name: 'Voldemort in shadow', start: 1945, end: 1970, span: '1945–1970', status: 'canon', src: 'books', depicted: true, note: 'Riddle leaves school, makes his Horcruxes and becomes Lord Voldemort.' },
		{ id: 'war1', name: 'First Wizarding War', start: 1970, end: 1981.84, span: '1970–1981', status: 'canon', src: 'wiki', key: true, depicted: true, note: 'Voldemort and the Death Eaters against the Order of the Phoenix. Ends on 31 October 1981 in Godric\u2019s Hollow.' },
		{ id: 'quiet', name: 'The quiet years', start: 1981.84, end: 1991.58, span: '1981–1991', status: 'canon', src: 'books', depicted: false, note: 'Voldemort is gone and Harry grows up unloved with the Dursleys.' },
		{ id: 'school', name: 'Harry\u2019s school years', start: 1991.58, end: 1995.48, span: '1991–1995', status: 'canon', src: 'books', key: true, depicted: true, note: 'Harry\u2019s first four years at Hogwarts.' },
		{ id: 'war2', name: 'Second Wizarding War', start: 1995.48, end: 1998.34, span: '1995–1998', status: 'canon', src: 'books', key: true, depicted: true, note: 'From Voldemort\u2019s return in the graveyard to the Battle of Hogwarts on 2 May 1998.' },
		{ id: 'peace', name: 'The nineteen years', start: 1998.34, end: 2017.67, span: '1998–2017', status: 'canon', src: 'books', depicted: false, note: 'The peace after the war. Harry becomes an Auror and later head of Magical Law Enforcement.' },
		{ id: 'later', name: 'Nineteen years later', start: 2017.67, end: 2021, span: '2017–2020', status: 'canon', src: 'cursed', depicted: true, note: 'Harry\u2019s son Albus goes to Hogwarts on 1 September 2017, is sorted into Slytherin and, with Scorpius Malfoy, tries to change the past.' }
	],
	sagas: [
		{ id: 'beasts', name: 'Fantastic Beasts', start: 1926, end: 1933, status: 'canon', src: 'beasts' },
		{ id: 'potter', name: 'Harry Potter', start: 1991.58, end: 1998.4, status: 'canon', src: 'books' },
		{ id: 'next', name: 'Cursed Child', start: 2017.67, end: 2021, status: 'canon', src: 'cursed' }
	],
	works: [
		{ id: 'beedle', title: 'The Tales of Beedle the Bard', kind: 'book', start: 1250, end: 1250, released: 2008, status: 'canon', src: 'beedle', note: 'Includes the Tale of the Three Brothers.' },
		{ id: 'legacy', title: 'Hogwarts Legacy', kind: 'game', start: 1890, end: 1891, released: 2023, status: 'legends', src: 'legacy' },
		{ id: 'fb1', title: 'Fantastic Beasts and Where to Find Them', kind: 'film', start: 1926, end: 1926, released: 2016, saga: 'beasts', status: 'canon', src: 'beasts' },
		{ id: 'fb2', title: 'The Crimes of Grindelwald', kind: 'film', start: 1927, end: 1927, released: 2018, saga: 'beasts', status: 'canon', src: 'beasts' },
		{ id: 'fb3', title: 'The Secrets of Dumbledore', kind: 'film', start: 1932, end: 1933, released: 2022, saga: 'beasts', status: 'canon', src: 'beasts' },
		{ id: 'ps', title: 'Philosopher\u2019s Stone', kind: 'book', start: 1991.58, end: 1992.5, released: 1997, saga: 'potter', status: 'canon', src: 'books' },
		{ id: 'cos', title: 'Chamber of Secrets', kind: 'book', start: 1992.58, end: 1993.5, released: 1998, saga: 'potter', status: 'canon', src: 'books' },
		{ id: 'poa', title: 'Prisoner of Azkaban', kind: 'book', start: 1993.58, end: 1994.5, released: 1999, saga: 'potter', status: 'canon', src: 'books' },
		{ id: 'gof', title: 'Goblet of Fire', kind: 'book', start: 1994.58, end: 1995.5, released: 2000, saga: 'potter', status: 'canon', src: 'books' },
		{ id: 'ootp', title: 'Order of the Phoenix', kind: 'book', start: 1995.58, end: 1996.5, released: 2003, saga: 'potter', status: 'canon', src: 'books' },
		{ id: 'hbp', title: 'Half-Blood Prince', kind: 'book', start: 1996.58, end: 1997.5, released: 2005, saga: 'potter', status: 'canon', src: 'books' },
		{ id: 'dh', title: 'Deathly Hallows', kind: 'book', start: 1997.58, end: 1998.4, released: 2007, saga: 'potter', status: 'canon', src: 'books' },
		{ id: 'films', title: 'Harry Potter (eight films)', kind: 'film', start: 1991.58, end: 1998.4, released: 2001, releasedLabel: '2001–11', saga: 'potter', status: 'adaptation', src: 'release' },
		{ id: 'cursed', title: 'Harry Potter and the Cursed Child', kind: 'play', start: 2017.67, end: 2020.5, released: 2016, saga: 'next', status: 'canon', src: 'cursed' }
	],
	characters: [
		{
			id: 'harry', name: 'Harry Potter', short: 'Harry', color: '#c9a2f0',
			blurb: 'The boy who lived, who has to choose to die.',
			points: [
				{ t: 1980.58, f: 0.3, label: 'Born to James and Lily Potter' },
				{ t: 1981.83, f: -0.7, label: 'His parents are murdered; the curse rebounds and leaves him a scar', meet: 'godrics', turn: true },
				{ t: 1985, f: -0.8, label: 'Raised in the cupboard under the stairs' },
				{ t: 1991.58, f: 0.6, label: '"You\u2019re a wizard, Harry"', turn: true },
				{ t: 1992.45, f: 0.6, label: 'Stops Quirrell taking the Stone' },
				{ t: 1994.45, f: 0.4, label: 'Finds a godfather in Sirius, then has to let him flee' },
				{ t: 1995.48, f: -0.8, label: 'Cedric is killed and Voldemort returns', meet: 'graveyard', turn: true },
				{ t: 1996.45, f: -0.8, label: 'Sirius dies at the Ministry' },
				{ t: 1997.48, f: -0.9, label: 'Sees Snape kill Dumbledore', meet: 'tower' },
				{ t: 1998.33, f: -0.6, label: 'Learns he is a Horcrux and walks into the forest to die', meet: 'forest', turn: true },
				{ t: 1998.34, f: 0.8, label: 'Defeats Voldemort in the Great Hall', meet: 'battle' },
				{ t: 2017.67, f: 0.6, label: 'Sees his children off at King\u2019s Cross' },
				{ t: 2020, f: 0.4, label: 'Makes peace with his son Albus' }
			]
		},
		{
			id: 'hermione', name: 'Hermione Granger', short: 'Hermione', color: '#e6c06b',
			blurb: 'The Muggle-born who proves blood means nothing.',
			points: [
				{ t: 1991.83, f: 0.4, label: 'Saved from the troll; becomes Harry and Ron\u2019s friend' },
				{ t: 1993.35, f: -0.5, label: 'Petrified by the basilisk' },
				{ t: 1997.6, f: -0.4, label: 'Wipes her parents\u2019 memories to keep them safe' },
				{ t: 1998.25, f: -0.8, label: 'Tortured by Bellatrix at Malfoy Manor' },
				{ t: 1998.34, f: 0.6, label: 'Destroys the cup Horcrux and survives the battle', meet: 'battle' },
				{ t: 2018, f: 0.8, label: 'Minister for Magic' }
			]
		},
		{
			id: 'ron', name: 'Ron Weasley', short: 'Ron', color: '#e08a6a',
			blurb: 'The loyal friend who leaves once and comes back.',
			points: [
				{ t: 1991.67, f: 0.4, label: 'Meets Harry on the Hogwarts Express' },
				{ t: 1992.45, f: 0.5, label: 'Sacrifices himself at the giant chessboard' },
				{ t: 1994.83, f: -0.3, label: 'Falls out with Harry over the Goblet' },
				{ t: 1997.9, f: -0.7, label: 'Walks out on the hunt', turn: true },
				{ t: 1997.97, f: 0.4, label: 'Comes back and destroys the locket', turn: true },
				{ t: 1998.34, f: -0.2, label: 'Wins the battle but loses his brother Fred', meet: 'battle' },
				{ t: 2017.67, f: 0.6, label: 'Married to Hermione, at King\u2019s Cross with their children' }
			]
		},
		{
			id: 'dumbledore', name: 'Albus Dumbledore', short: 'Dumbledore', color: '#8fb0e8',
			blurb: 'The great wizard whose plan includes his own death.',
			points: [
				{ t: 1881, f: 0.3, label: 'Born' },
				{ t: 1899, f: -0.8, label: 'His sister Ariana dies in a fight with Grindelwald', turn: true },
				{ t: 1932, f: 0.2, label: 'Breaks the blood pact and turns against Grindelwald' },
				{ t: 1945, f: 0.7, label: 'Defeats Grindelwald in a duel', turn: true },
				{ t: 1981.84, f: 0.1, label: 'Leaves the orphaned Harry with the Dursleys', meet: 'godrics' },
				{ t: 1995.5, f: 0.2, label: 'Founds the Order again as Voldemort returns', meet: 'graveyard' },
				{ t: 1996.6, f: -0.5, label: 'Cursed by the ring Horcrux; given a year to live' },
				{ t: 1997.48, f: -0.9, label: 'Killed by Snape on the Astronomy Tower, as he planned', meet: 'tower', turn: true }
			]
		},
		{
			id: 'snape', name: 'Severus Snape', short: 'Snape', color: '#9bc79b',
			blurb: 'A double agent loyal to one dead woman.',
			points: [
				{ t: 1960, f: -0.3, label: 'Born; a lonely boy who befriends Lily Evans' },
				{ t: 1976, f: -0.5, label: 'Calls Lily a Mudblood and loses her' },
				{ t: 1980.5, f: -0.6, label: 'Passes the prophecy to Voldemort' },
				{ t: 1981.83, f: -1, label: 'Lily dies; he turns to Dumbledore', meet: 'godrics', turn: true },
				{ t: 1991.67, f: -0.3, label: 'Potions master, bitter towards Harry' },
				{ t: 1997.48, f: -0.8, label: 'Kills Dumbledore on his orders', meet: 'tower', turn: true },
				{ t: 1998.33, f: 0.2, label: 'Killed by Nagini; gives Harry his memories', meet: 'battle' }
			]
		},
		{
			id: 'voldemort', name: 'Lord Voldemort', short: 'Voldemort', color: '#c96a6a',
			blurb: 'The orphan who splits his soul to escape death.',
			points: [
				{ t: 1926.99, f: -0.5, label: 'Born Tom Riddle in a Muggle orphanage' },
				{ t: 1943, f: 0.2, label: 'Opens the Chamber, kills Myrtle and makes his first Horcrux', turn: true },
				{ t: 1975, f: 0.8, label: 'At the height of the first war' },
				{ t: 1981.84, f: -1, label: 'His curse rebounds off a baby', meet: 'godrics', turn: true },
				{ t: 1995.48, f: 0.4, label: 'Reborn in the graveyard', meet: 'graveyard', turn: true },
				{ t: 1997.6, f: 0.8, label: 'Takes the Ministry' },
				{ t: 1998.34, f: -1, label: 'Killed by his own rebounding curse', meet: 'battle' }
			]
		}
	],
	beats: [
		{ beat: 'golden-age', t: 1000, label: 'Four founders build Hogwarts together', status: 'reading' },
		{ beat: 'betrayal', t: 1050, label: 'Slytherin leaves and hides the Chamber', status: 'reading' },
		{ beat: 'exile', t: 1692, label: 'The Statute of Secrecy: wizards go into hiding', status: 'reading' },
		{ beat: 'hubris', t: 1899, label: 'Dumbledore and Grindelwald dream of ruling "for the greater good"', who: 'dumbledore', status: 'reading' },
		{ beat: 'temptation', t: 1943, label: 'Riddle splits his soul', who: 'voldemort', status: 'reading' },
		{ beat: 'long-defeat', t: 1975, label: 'The first war, which the Order is losing', status: 'reading' },
		{ beat: 'betrayal', t: 1981.8, label: 'Pettigrew betrays the Potters', status: 'reading' },
		{ beat: 'sacrifice', t: 1981.83, label: 'Lily dies for Harry', who: 'harry', status: 'reading' },
		{ beat: 'hidden-heir', t: 1981.9, label: 'Harry left with the Dursleys, unaware he is famous', who: 'harry', status: 'reading' },
		{ beat: 'call', t: 1991.58, label: 'Hagrid brings the letter', who: 'harry', status: 'reading' },
		{ beat: 'mentor', t: 1991.7, label: 'Dumbledore watches over Harry', who: 'harry', status: 'reading' },
		{ beat: 'fellowship', t: 1991.83, label: 'Harry, Ron and Hermione after the troll', status: 'reading' },
		{ beat: 'mentor-death', t: 1997.48, label: 'Dumbledore dies on the tower', who: 'harry', status: 'reading' },
		{ beat: 'fall', t: 1997.6, label: 'The Ministry falls to the Death Eaters', status: 'reading' },
		{ beat: 'temptation', t: 1998.1, label: 'Harry chooses Horcruxes over Hallows', who: 'harry', status: 'reading' },
		{ beat: 'descent', t: 1998.33, label: 'Harry walks into the Forbidden Forest to die', who: 'harry', status: 'reading' },
		{ beat: 'turn', t: 1998.335, label: 'Harry comes back from King\u2019s Cross', status: 'reading' },
		{ beat: 'restoration', t: 1998.4, label: 'Peace after the Battle of Hogwarts', status: 'reading' },
		{ beat: 'next-generation', t: 2017.67, label: 'Albus Severus Potter goes to Hogwarts', status: 'reading' }
	],
	lineage: {
		title: 'Peverells, Gaunts, Potters and Weasleys',
		people: [
			{ id: 'salazar', name: 'Salazar Slytherin' },
			{ id: 'antioch', name: 'Antioch Peverell' },
			{ id: 'cadmus', name: 'Cadmus Peverell' },
			{ id: 'ignotus', name: 'Ignotus Peverell' },
			{ id: 'marvolo', name: 'Marvolo Gaunt, of Slytherin\u2019s and Cadmus\u2019s line' },
			{ id: 'merope', name: 'Merope Gaunt', parents: ['marvolo'], partners: ['tom-sr'] },
			{ id: 'tom-sr', name: 'Tom Riddle Sr' },
			{ id: 'voldemort', name: 'Tom Riddle (Voldemort)', parents: ['merope', 'tom-sr'], character: 'voldemort' },
			{ id: 'james', name: 'James Potter, of Ignotus\u2019s line', partners: ['lily'] },
			{ id: 'lily', name: 'Lily Evans' },
			{ id: 'arthur', name: 'Arthur Weasley', partners: ['molly'] },
			{ id: 'molly', name: 'Molly Weasley' },
			{ id: 'harry', name: 'Harry Potter', parents: ['james', 'lily'], partners: ['ginny'], character: 'harry' },
			{ id: 'ginny', name: 'Ginny Weasley', parents: ['arthur', 'molly'] },
			{ id: 'ron', name: 'Ron Weasley', parents: ['arthur', 'molly'], partners: ['hermione'], character: 'ron' },
			{ id: 'hermione', name: 'Hermione Granger', character: 'hermione' },
			{ id: 'albus', name: 'Albus Severus Potter', parents: ['harry', 'ginny'] }
		]
	},
	misfit:
		'No creation story and no gods: magic is simply born into some people. The world-myth\u2019s fall and exile (the Statute of Secrecy) is a quiet, legal one, and the hero\u2019s sacrifice and sudden turn are the same event, since Harry has to die to come back.'
};
