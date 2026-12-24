import type { Universe } from '../types';

const pic = (file: string) => `/arc/mwindo/${file}.webp`;

/*
 * The epic of Mwindo, from the Nyanga (Banyanga) of the forests around
 * Walikale, in the eastern Democratic Republic of the Congo. It is an oral
 * epic, sung, told and acted by a bard over days. The best-known version is
 * the one Shé-Kárisi Candi Rureke performed for Daniel Biebuyck at the
 * village of Bese in 1956, published with Kahombo Mateene in 1969; Biebuyck
 * recorded other Nyanga bards' versions too. This file follows Rureke's.
 * Where retellings differ (Mwindo born from his mother's middle finger in
 * Rureke, from her navel in some retellings), the age says so in a line.
 *
 * The epic gives order, not dates, and no years are invented. t is a
 * position in story order, one unit per age:
 *   0–1  Shemwindo's decree          5–6  Father and son
 *   1–2  Mwindo is born              6–7  Mwindo enthroned
 *   2–3  Down the river in a drum    7–8  Kirimu the dragon
 *   3–4  War on Tubondo              8–9  A year in the sky
 *   4–5  Into the underworld         9–10 The wise chief
 * Rureke's performance (1956) is the one point where the epic meets
 * recorded history; it goes on the works band, not the axis.
 */
const AGE_NAMES = [
	'Shemwindo\u2019s decree',
	'Mwindo is born',
	'Down the river in a drum',
	'War on Tubondo',
	'Into the underworld',
	'Father and son',
	'Mwindo enthroned',
	'Kirimu the dragon',
	'A year in the sky',
	'The wise chief'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(9, Math.floor(t)))];

export const mwindo: Universe = {
	id: 'mwindo',
	name: 'Epic of Mwindo',
	kicker: 'The little one just born he walked: a chief\u2019s son who survives his father, the underworld and the sky',
	nature: 'An oral epic of the Nyanga people of eastern Congo, sung, told and acted by a bard with a rattle and a staff, with young men drumming the beat. Best known from Candi Rureke\u2019s performance of 1956. It gives order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#bf5a36', deep: '#1e0f0a', glow: '#a8d86a' },
	mark: 'drum',
	sources: {
		biebuyck: { label: 'The Mwindo Epic from the Banyanga, narrated by Candi Rureke, ed. and trans. Daniel Biebuyck and Kahombo C. Mateene (University of California Press, 1969)', url: 'https://www.ucpress.edu/books/the-mwindo-epic-from-the-banyanga/paper' },
		hero: { label: 'Daniel Biebuyck, Hero and Chief: Epic Literature from the Banyanga, Zaire Republic (University of California Press, 1978)' },
		columbia: { label: 'World Epics, Columbia University, \u201cMwindo epic\u201d', url: 'https://edblogs.columbia.edu/worldepics/project/mwindo-epic' },
		myths: { label: 'Myths and Legends of the World, \u201cMwindo\u201d (Gale, via Encyclopedia.com)', url: 'https://www.encyclopedia.com/humanities/news-wires-white-papers-and-books/mwindo' },
		wiki: { label: 'Wikipedia, \u201cMwindo epic\u201d', url: 'https://en.wikipedia.org/wiki/Mwindo_epic' },
		biebuyckLega: { label: 'Daniel Biebuyck, Lega Culture: Art, Initiation, and Moral Philosophy among a Central African People (University of California Press, 1973)' },
		shepard: { label: 'Aaron Shepard, The Magic Flyswatter: A Superhero Tale of Africa (Shepard Publications, 2008)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'decree', name: 'Shemwindo\u2019s decree', start: 0, end: 1, span: 'Tubondo, before the birth', status: 'canon', src: 'biebuyck', note: 'Shemwindo, chief of Tubondo, tells his seven wives that any son born to them will be killed; he wants only daughters. His sister Iyangura has married Mukiti, a water serpent who lives in a deep pool.' },
		{ id: 'birth', name: 'Mwindo is born', start: 1, end: 2, span: 'The seventh wife\u2019s son', status: 'canon', src: 'biebuyck', key: true, note: 'Six wives bear daughters. The favourite, Nyamwindo, carries her child long, and he does her chores from the womb. He comes out through her middle finger (in some retellings her navel), walking and talking, holding a conga-scepter, an adze and a bag with a rope.' },
		{ id: 'river', name: 'Down the river in a drum', start: 2, end: 3, span: 'To his aunt Iyangura', status: 'canon', src: 'wiki', note: 'His father\u2019s spears glance off him and he climbs out of his grave. Shemwindo seals him in a drum and throws it in the river. Mwindo travels upstream inside it to his aunt, past Mukiti\u2019s guards, and Iyangura cuts the drum open.' },
		{ id: 'war', name: 'War on Tubondo', start: 3, end: 4, span: 'Lightning on his father\u2019s village', status: 'canon', src: 'myths', note: 'Mwindo escapes Mukiti\u2019s traps with help from Katee the hedgehog and Spider, and the seven bolts of Nkuba, the lightning, miss him. Then he goes with his uncles against Tubondo and calls the lightning down on it. Shemwindo flees underground.' },
		{ id: 'underworld', name: 'Into the underworld', start: 4, end: 5, span: 'Muisa\u2019s land of the dead', status: 'canon', src: 'biebuyck', key: true, note: 'Mwindo follows his father down. Muisa\u2019s daughter Kahindo, covered in sores, helps him; he washes them clean. Muisa sets him tasks, a banana grove to grow and harvest in a day, and twice tries to kill him with his belt; the scepter beats him.' },
		{ id: 'father', name: 'Father and son', start: 5, end: 6, span: 'Sheburungu\u2019s game, and forgiveness', status: 'canon', src: 'columbia', note: 'Shemwindo has fled again. Mwindo wins a gambling game against Sheburungu, the creator, and finds him. He forgives his father, brings the dead of Tubondo back to life with his scepter, and the two agree to share the chiefdom.' },
		{ id: 'enthroned', name: 'Mwindo enthroned', start: 6, end: 7, span: 'Tubondo rebuilt', status: 'canon', src: 'biebuyck', note: 'Tubondo is rebuilt and Mwindo is made chief. He and his father divide the chiefdom between them.' },
		{ id: 'kirimu', name: 'Kirimu the dragon', start: 7, end: 8, span: 'A hunt in the forest', status: 'canon', src: 'columbia', note: 'Mwindo\u2019s hunters go into the forest and meet Kirimu, a many-headed beast that devours them. Mwindo goes after it and kills it. Kirimu was dear to Nkuba the lightning, who takes offence.' },
		{ id: 'sky', name: 'A year in the sky', start: 8, end: 9, span: 'Nkuba\u2019s penance', status: 'canon', src: 'myths', key: true, note: 'Nkuba carries Mwindo up into the sky for a year. He is left to the burning sun, the cold and the rain, among the Moon, the Sun and the stars, and forbidden to kill any living thing again. He promises, and is let down.' },
		{ id: 'chief', name: 'The wise chief', start: 9, end: 10, span: 'Laws for his people', status: 'canon', src: 'myths', key: true, note: 'Mwindo comes home humbled and rules in peace. He tells his people to grow food and live in good houses, to accept every child born, boy or girl, to care for the sick, and to put away hatred and envy.' }
	],
	sagas: [
		{ id: 'pursuit', name: 'The pursuit of Shemwindo', start: 2, end: 5.6, status: 'canon', src: 'biebuyck' },
		{ id: 'lesson', name: 'The lesson of the sky', start: 7, end: 9, status: 'canon', src: 'biebuyck' }
	],
	works: [
		{ id: 'rureke', title: 'Candi Rureke\u2019s performance at Bese', kind: 'poem', start: 0, end: 10, released: 1956, status: 'canon', src: 'biebuyck', note: 'Sung, told and acted over twelve days, with a rattle and a model conga-scepter, while young men drummed. Written down by Daniel Biebuyck.' },
		{ id: 'epic', title: 'The Mwindo Epic from the Banyanga', kind: 'book', start: 0, end: 10, released: 1969, status: 'canon', src: 'biebuyck', note: 'Rureke\u2019s version in Nyanga with a close English translation by Biebuyck and Kahombo Mateene.' },
		{ id: 'hero', title: 'Hero and Chief', kind: 'book', start: 0, end: 10, released: 1978, status: 'canon', src: 'hero', note: 'Biebuyck\u2019s study of Nyanga epic and its bards, with other versions of Mwindo.' },
		{ id: 'flyswatter', title: 'The Magic Flyswatter', kind: 'book', start: 0, end: 6.5, released: 2008, status: 'adaptation', src: 'shepard', note: 'Aaron Shepard\u2019s retelling for children, ending with Mwindo on the throne.' }
	],
	characters: [
		{
			id: 'mwindo', name: 'Mwindo',
			blurb: 'A newborn who walks and talks: boastful, unbeatable with his scepter, and taught humility only by the sky.',
			points: [
				{ t: 1.6, f: 0.6, label: 'Born walking and talking, scepter in hand', meet: 'birth', turn: true },
				{ t: 1.8, f: 0.3, label: 'His father\u2019s spears glance off him', meet: 'spears' },
				{ t: 2.2, f: -0.4, label: 'Sealed in a drum and thrown in the river', meet: 'drum', turn: true },
				{ t: 2.8, f: 0.4, label: 'Iyangura cuts the drum open', meet: 'aunt' },
				{ t: 3.6, f: 0.7, label: 'Calls the lightning down on Tubondo', meet: 'tubondo' },
				{ t: 4.3, f: 0.2, label: 'Washes Kahindo\u2019s sores', meet: 'kahindo' },
				{ t: 4.7, f: 0.6, label: 'Beats Muisa\u2019s tasks and his belt' },
				{ t: 5.4, f: 0.8, label: 'Wins Sheburungu\u2019s game and finds his father', meet: 'found', turn: true },
				{ t: 6.5, f: 1, label: 'Chief of Tubondo', meet: 'enthroned' },
				{ t: 7.6, f: 0.7, label: 'Kills Kirimu', meet: 'kirimu' },
				{ t: 8.3, f: -0.9, label: 'In the sky, scorched and frozen for a year', meet: 'sky', turn: true },
				{ t: 9.4, f: 0.8, label: 'Comes home and gives his people laws', meet: 'laws', turn: true }
			]
		},
		{
			id: 'shemwindo', name: 'Shemwindo',
			blurb: 'The chief of Tubondo, who would rather kill his son than share his place.',
			points: [
				{ t: 0.4, f: 0.8, label: 'Decrees death for any son', turn: true },
				{ t: 1.8, f: 0.5, label: 'Throws his spears at the newborn', meet: 'spears' },
				{ t: 2.2, f: 0.6, label: 'Seals his son in a drum', meet: 'drum' },
				{ t: 3.6, f: -0.7, label: 'Tubondo burnt; he flees underground', meet: 'tubondo', turn: true },
				{ t: 4.8, f: -0.6, label: 'Hides with Muisa, then runs again' },
				{ t: 5.4, f: -0.9, label: 'Found, and brought before his son', meet: 'found' },
				{ t: 5.7, f: 0.1, label: 'Forgiven; agrees to share the land', turn: true }
			]
		},
		{
			id: 'iyangura', name: 'Iyangura',
			blurb: 'Shemwindo\u2019s sister, married to the water serpent Mukiti, who shelters and counsels her nephew.',
			points: [
				{ t: 0.6, f: 0.5, label: 'Marries Mukiti of the deep pool' },
				{ t: 2.8, f: 0.6, label: 'Cuts the drum open and takes her nephew in', meet: 'aunt', turn: true },
				{ t: 3.2, f: 0.3, label: 'Begs him to bring Mukiti\u2019s guard Kasiyembe back to life' },
				{ t: 3.6, f: 0.6, label: 'Goes with him to war', meet: 'tubondo' },
				{ t: 6.5, f: 0.8, label: 'Sees him made chief', meet: 'enthroned' }
			]
		},
		{
			id: 'kahindo', name: 'Kahindo',
			blurb: 'Daughter of Muisa, lord of the dead, a spirit of good fortune, who helps Mwindo below.',
			points: [
				{ t: 4.2, f: -0.6, label: 'Covered in sores in the land of the dead' },
				{ t: 4.3, f: 0.2, label: 'Mwindo washes her; she tells him how to beat her father', meet: 'kahindo', turn: true },
				{ t: 4.9, f: 0.7, label: 'Healed' }
			]
		},
		{
			id: 'nkuba', name: 'Nkuba',
			blurb: 'The lightning, Mwindo\u2019s ally and in the end his teacher.',
			points: [
				{ t: 3.1, f: 0.2, label: 'Called against Mwindo, misses seven times' },
				{ t: 3.6, f: 0.6, label: 'Becomes his friend and burns Tubondo for him', meet: 'tubondo', turn: true },
				{ t: 7.6, f: -0.5, label: 'Kirimu, dear to him, is killed', meet: 'kirimu' },
				{ t: 8.3, f: 0.5, label: 'Takes Mwindo into the sky to teach him', meet: 'sky', turn: true },
				{ t: 8.9, f: 0.7, label: 'Lets him go home' }
			]
		}
	],
	beats: [
		{ beat: 'hubris', t: 0.4, label: 'Shemwindo decrees death for any son', status: 'reading' },
		{ beat: 'call', t: 1.6, label: 'A child born walking, scepter in hand', who: 'mwindo', status: 'reading' },
		{ beat: 'betrayal', t: 1.8, label: 'His father tries to kill him', who: 'mwindo', status: 'reading' },
		{ beat: 'exile', t: 2.2, label: 'Thrown in the river in a drum', who: 'mwindo', status: 'reading' },
		{ beat: 'mentor', t: 2.8, label: 'His aunt Iyangura takes him in', who: 'mwindo', status: 'reading' },
		{ beat: 'fellowship', t: 3.3, label: 'Hedgehog, Spider, his uncles and the lightning side with him', status: 'reading' },
		{ beat: 'fall', t: 3.6, label: 'Tubondo burnt by lightning', status: 'reading' },
		{ beat: 'descent', t: 4.1, label: 'Down into Muisa\u2019s land of the dead', who: 'mwindo', status: 'reading' },
		{ beat: 'temptation', t: 4.4, label: 'Muisa\u2019s hospitality would keep him below', who: 'mwindo', status: 'reading' },
		{ beat: 'turn', t: 5.4, label: 'He wins the creator\u2019s game', status: 'reading' },
		{ beat: 'restoration', t: 5.8, label: 'The dead of Tubondo raised; father and son reconciled', status: 'reading' },
		{ beat: 'restoration', t: 6.5, label: 'Mwindo made chief', status: 'reading' },
		{ beat: 'hubris', t: 7.6, label: 'He kills Kirimu, dear to the lightning', who: 'mwindo', status: 'reading' },
		{ beat: 'mentor', t: 8.3, label: 'Nkuba teaches him in the sky', who: 'mwindo', status: 'reading' },
		{ beat: 'return', t: 8.95, label: 'Let down from the sky, humbled', who: 'mwindo', status: 'reading' },
		{ beat: 'ending', t: 9.6, label: 'He rules in peace, by law', status: 'reading' }
	],
	forces: {
		energy: null,
		noEnergy: 'No single power runs through the world. Strength lives in things and in spirits: the conga-scepter, Muisa\u2019s belt, the lightning, the blessings of an aunt.',
		divine: { name: 'Sheburungu', gloss: 'The creator, who lives up in the sky and can be beaten at a game of chance. Around him are spirits of the forest, the water, the lightning and the dead, each with its own land and temper.', src: 'columbia' },
		concepts: [
			{ name: 'The conga-scepter', gloss: 'A flywhisk of buffalo tail on a wooden handle, the chief\u2019s emblem. In Mwindo\u2019s hand it turns spears, finds the way, and brings the dead back to life.', src: 'biebuyck' },
			{ name: 'The chief and the people', gloss: 'A chief rules by consent and within limits. Shemwindo breaks them by trying to keep power from his own son; Mwindo ends by giving laws.', src: 'columbia' },
			{ name: 'Every living thing', gloss: 'The lesson of the sky: the hero who could kill anything learns that the forest\u2019s creatures are not his to destroy.', src: 'myths' }
		]
	},
	lineage: {
		title: 'Shemwindo\u2019s house, and the spirits by marriage',
		people: [
			{ id: 'shemwindo', name: 'Shemwindo', partners: ['nyamwindo'], character: 'shemwindo' },
			{ id: 'nyamwindo', name: 'Nyamwindo' },
			{ id: 'iyangura', name: 'Iyangura', partners: ['mukiti'], character: 'iyangura' },
			{ id: 'mukiti', name: 'Mukiti' },
			{ id: 'mwindo', name: 'Mwindo', parents: ['shemwindo', 'nyamwindo'], character: 'mwindo' },
			{ id: 'muisa', name: 'Muisa' },
			{ id: 'kahindo', name: 'Kahindo', parents: ['muisa'], character: 'kahindo' }
		]
	},
	cover: {
		src: pic('cover-kahuzi-forest'),
		title: 'The forest from the top of Mount Kahuzi',
		credit: 'Kahuzi-Bi\u00e9ga National Park, at the edge of Nyanga country. US Forest Service photo by Olivia Freeman, via Wikimedia Commons',
		licence: 'Public domain',
		kind: 'place',
		alt: 'Ridges of dense green forest fading into mist under heavy white clouds, seen from a mountain top.',
		t: 7.5
	},
	picturesTitle: 'Nyanga country, and the arts of its chiefs and neighbours',
	pictures: [
		{ src: pic('flywhisk'), title: 'A chief\u2019s flywhisk', credit: 'Central Africa, probably Democratic Republic of the Congo, late 1800s to early 1900s; Cleveland Museum of Art 2010.435. Not Nyanga, but the same kind of emblem as Mwindo\u2019s conga-scepter', licence: 'CC0', kind: 'influence', alt: 'A carved wooden handle topped by a small kneeling figure, with a long whisk of animal hair.', t: 1.6 },
		{ src: pic('storm-over-goma'), title: 'A storm over Goma', credit: 'Goma, North Kivu, 2016. Photo MONUSCO/Pierre Galinier, via Wikimedia Commons', licence: 'CC BY-SA 2.0', kind: 'place', alt: 'Lightning forks down into Lake Kivu at night, over dark trees and the lights of the shore.', t: 8.3 },
		{ src: pic('lega-lukwakongo'), title: 'A lukwakongo mask of the Lega', credit: 'Lega, eastern Congo, 19th or 20th century; Brooklyn Museum 71.173. The Lega are the Nyanga\u2019s neighbours; such masks taught the moral lessons of the Bwami society, which Biebuyck also recorded', licence: 'CC BY 3.0', kind: 'influence', alt: 'A small oval wooden mask: a heart-shaped face whitened with clay, with narrow slit eyes and a long thin nose.', t: 9.4 },
		{ src: pic('lega-many-heads'), title: 'Sakimatwemtwe, the man with many heads', credit: 'Lega, 19th century; Brooklyn Museum 22.486. A figure of the highest grade of Bwami: its heads stand for the wisdom to see every side', licence: 'CC BY 3.0', kind: 'influence', alt: 'A slim carved wooden figure with one face on top and two more at its shoulders, the faces pale against the dark wood.', t: 9.7 }
	],
	misfit:
		'Mwindo wins almost everything halfway through: he beats his father, the underworld and the creator, and is made chief. The epic then turns on him. His overreach comes after the triumph, and the descent that teaches him anything is not into the earth but up into the sky. The villain is forgiven, not destroyed, and the story ends with laws, not a battle. And it is not a text but a performance, sung and acted over days, whose shape changes with each bard.'
};
