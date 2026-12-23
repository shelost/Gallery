import type { Universe, Work } from '../types';

/*
 * Ovid gives order, not dates. t is the position in the poem: book k runs
 * from t = k-1 to t = k, and a story's t is its line number scaled into its
 * book. Line numbers follow the Loeb text (Miller, rev. Goold).
 */
const fmt = (t: number) => `Book ${Math.min(15, Math.floor(t) + 1)}`;

const BOOK_TITLES = [
	'Chaos to the flood; Apollo and Daphne; Io',
	'Phaethon; Callisto; Europa',
	'Cadmus; Actaeon; Narcissus and Echo; Pentheus',
	'Pyramus and Thisbe; Perseus',
	'Perseus at the wedding; the Muses',
	'Arachne; Niobe; Procne and Philomela',
	'Medea and Jason; Theseus arrives',
	'Minos and Scylla; Daedalus and Icarus; Baucis and Philemon',
	'Hercules dies and becomes a god; Byblis',
	'Orpheus sings: Pygmalion, Myrrha, Venus and Adonis',
	'Orpheus dies; Midas; Ceyx and Alcyone',
	'The Trojan War begins; Achilles and Cygnus',
	'The contest for Achilles\u2019 arms; Hecuba; Aeneas sails',
	'Aeneas in the west; Circe; Romulus made a god',
	'Pythagoras; Numa; Caesar becomes a star; the poet\u2019s epilogue'
];

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];

const books: Work[] = BOOK_TITLES.map((note, i) => ({
	id: `book-${i + 1}`,
	title: `Book ${ROMAN[i]}`,
	kind: 'poem',
	start: i,
	end: i + 1,
	released: 8,
	releasedLabel: 'c. AD 8',
	saga: 'poem',
	status: 'canon',
	src: 'text',
	note
}));

export const ovid: Universe = {
	id: 'ovid',
	name: 'Ovid\u2019s Metamorphoses',
	kicker: 'Fifteen books of changed shapes, from chaos to Julius Caesar\u2019s star',
	nature: 'A Latin poem of AD 8 retelling Greek and Roman myth. It gives order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#d9a066', deep: '#2e2118', glow: '#ffe0a0' },
	mark: 'spiral',
	sources: {
		text: { label: 'Ovid, Metamorphoses, ed. and trans. F.J. Miller, rev. G.P. Goold (Loeb, 1916/1977)' },
		date: { label: 'Date: finished c. AD 8, when Ovid was exiled (Tristia 1.7)' },
		trans: { label: 'Translation dates from the publishers' }
	},
	ages: [
		{ id: 'chaos', name: 'Chaos and creation', start: 0, end: 0.11, span: '1.1\u201388', status: 'canon', src: 'text', note: 'A god, or kinder nature, sorts chaos into earth, sea and sky, and man is made.' },
		{ id: 'four', name: 'Four ages and the flood', start: 0.11, end: 0.53, span: '1.89\u2013415', key: true, status: 'canon', src: 'text', note: 'Gold, silver, bronze, iron; the giants; Lycaon; Jupiter drowns the world, and Deucalion and Pyrrha repeople it from stones.' },
		{ id: 'gods', name: 'Loves of the gods', start: 0.53, end: 2, span: '1.416\u20132.875', status: 'canon', src: 'text', note: 'Apollo and Daphne, Io, Phaethon, Callisto, Europa.' },
		{ id: 'thebes', name: 'Cadmus and Thebes', start: 2, end: 3.75, span: '3.1\u20134.603', status: 'canon', src: 'text', note: 'Cadmus founds Thebes; Actaeon, Semele, Narcissus and Echo, Pentheus; Pyramus and Thisbe; Cadmus and Harmonia become snakes.' },
		{ id: 'perseus', name: 'Perseus', start: 3.75, end: 4.37, span: '4.604\u20135.249', status: 'canon', src: 'text', note: 'Medusa\u2019s head, Andromeda, and the fight at the wedding feast.' },
		{ id: 'rivals', name: 'Rivals of the gods', start: 4.37, end: 6, span: '5.250\u20136.721', status: 'canon', src: 'text', note: 'Mortals who challenge gods and pay: the Pierides, Arachne, Niobe, Marsyas. Also Proserpina, and Procne and Philomela.' },
		{ id: 'argonauts', name: 'Argonauts and Medea', start: 6, end: 6.47, span: '7.1\u2013403', status: 'canon', src: 'text', note: 'Jason wins the Golden Fleece with Medea\u2019s magic; she renews Aeson and kills Pelias. Ovid skips the voyage itself.' },
		{ id: 'crete', name: 'Minos and Daedalus', start: 6.47, end: 8, span: '7.404\u20138.884', status: 'canon', src: 'text', note: 'Theseus, Minos and Scylla, the Minotaur, Daedalus and Icarus, the Calydonian boar, Baucis and Philemon.' },
		{ id: 'hercules', name: 'Hercules', start: 8, end: 9, span: '9.1\u2013797', status: 'canon', src: 'text', note: 'His death on Oeta and rise to godhood (9.134\u2013272), then Byblis and Iphis.' },
		{ id: 'orpheus', name: 'Orpheus\u2019s songs', start: 9, end: 10.11, span: '10.1\u201311.84', status: 'canon', src: 'text', note: 'Eurydice lost twice; his songs of Ganymede, Hyacinthus, Pygmalion, Myrrha, Venus and Adonis; his death.' },
		{ id: 'ceyx', name: 'Midas, Ceyx and Alcyone', start: 10.11, end: 11, span: '11.85\u2013795', status: 'canon', src: 'text', note: 'Midas\u2019s golden touch, Peleus and Thetis, Ceyx and Alcyone turned to birds.' },
		{ id: 'troy', name: 'The Trojan War', start: 11, end: 12.64, span: '12.1\u201313.622', key: true, status: 'canon', src: 'text', note: 'Told sideways: Achilles and Cygnus, the Lapiths and Centaurs, the contest for Achilles\u2019 arms, Hecuba\u2019s grief.' },
		{ id: 'rome', name: 'Aeneas to Rome', start: 12.64, end: 14, span: '13.623\u201314.851', key: true, status: 'canon', src: 'text', note: 'Aeneas sails west and becomes a god; Circe, Pomona and Vertumnus; Romulus is taken up to heaven.' },
		{ id: 'caesar', name: 'Pythagoras to Caesar', start: 14, end: 15, span: '15.1\u2013879', status: 'canon', src: 'text', note: 'Numa hears Pythagoras; Aesculapius comes to Rome; Julius Caesar becomes a star; the poet\u2019s epilogue.' }
	],
	sagas: [
		{ id: 'poem', name: 'The Metamorphoses', start: 0, end: 15, status: 'canon', src: 'text' },
		{ id: 'orpheus-song', name: 'The song of Orpheus', start: 9.19, end: 10, status: 'canon', src: 'text' },
		{ id: 'pythagoras', name: 'The speech of Pythagoras', start: 14.05, end: 14.5, status: 'canon', src: 'text' }
	],
	works: [
		...books,
		{ id: 'golding', title: 'Golding\u2019s English translation', kind: 'poem', start: 0, end: 15, released: 1567, status: 'adaptation', src: 'trans', note: 'The version Shakespeare read.' },
		{ id: 'garth', title: 'Dryden, Garth and others', kind: 'poem', start: 0, end: 15, released: 1717, status: 'adaptation', src: 'trans' },
		{ id: 'hughes', title: 'Ted Hughes, Tales from Ovid', kind: 'poem', start: 0, end: 15, released: 1997, status: 'adaptation', src: 'trans', note: 'Twenty-four of the tales.' }
	],
	characters: [
		{
			id: 'hercules', name: 'Hercules', color: '#e8b070',
			blurb: 'A hero killed by a gift and made a god by fire.',
			points: [
				{ t: 8.05, f: 0.6, label: 'Wins Deianira by wrestling the river god' },
				{ t: 8.14, f: 0.4, label: 'Kills the centaur Nessus, who gives Deianira his blood' },
				{ t: 8.2, f: -0.9, label: 'The poisoned shirt eats into his body', turn: true },
				{ t: 8.32, f: 0.9, label: 'Burned on the pyre on Oeta, he rises a god', turn: true }
			]
		},
		{
			id: 'daedalus', name: 'Daedalus', color: '#c9c0a8',
			blurb: 'The maker who builds a way out and loses his son in it.',
			points: [
				{ t: 7.18, f: -0.3, label: 'Builds the Labyrinth for Minos, then is held on Crete' },
				{ t: 7.21, f: 0.6, label: 'Makes wings of feathers and wax' },
				{ t: 7.25, f: -0.9, label: 'Icarus flies too near the sun', turn: true },
				{ t: 7.28, f: -0.6, label: 'A partridge mocks him: the nephew he once murdered' }
			]
		},
		{
			id: 'orpheus', name: 'Orpheus', color: '#a6c8e8',
			blurb: 'The singer who goes down to the dead.',
			points: [
				{ t: 9.005, f: 0.3, label: 'His wedding with Eurydice, under bad omens' },
				{ t: 9.013, f: -0.6, label: 'Eurydice dies of a snakebite' },
				{ t: 9.05, f: 0.4, label: 'Sings his way into the underworld and wins her back', turn: true },
				{ t: 9.076, f: -0.9, label: 'Looks back; she dies a second time', turn: true },
				{ t: 9.5, f: -0.4, label: 'Sings to the trees and beasts of other people\u2019s loves' },
				{ t: 10.03, f: -1, label: 'Torn apart by the Maenads' },
				{ t: 10.075, f: 0.7, label: 'His shade finds Eurydice among the dead' }
			]
		},
		{
			id: 'aeneas', name: 'Aeneas', color: '#d98f7a',
			blurb: 'The exile from burning Troy who becomes a god of Rome.',
			points: [
				{ t: 12.65, f: -0.6, label: 'Carries his father out of burning Troy', turn: true },
				{ t: 12.7, f: -0.3, label: 'Wanders the sea past Delos and Sicily' },
				{ t: 13.09, f: -0.4, label: 'Dido dies by her own hand when he leaves Carthage' },
				{ t: 13.15, f: 0.2, label: 'Goes down to the dead with the Sibyl' },
				{ t: 13.6, f: 0.5, label: 'Wins Lavinia and Latium in war' },
				{ t: 13.7, f: 0.9, label: 'Venus washes his mortality away: he becomes Indiges', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.04, label: 'A god sorts chaos into elements', status: 'reading' },
		{ beat: 'golden-age', t: 0.13, label: 'The age of gold, without law or ships', status: 'reading' },
		{ beat: 'hubris', t: 0.19, label: 'The iron age: greed, war, the giants pile mountains', status: 'reading' },
		{ beat: 'betrayal', t: 0.27, label: 'Lycaon serves Jupiter human flesh', status: 'reading' },
		{ beat: 'fall', t: 0.38, label: 'The flood drowns the world', status: 'reading' },
		{ beat: 'turn', t: 0.52, label: 'Deucalion and Pyrrha throw stones that become people', status: 'reading' },
		{ beat: 'call', t: 1.05, label: 'Phaethon asks for his father\u2019s chariot', status: 'reading' },
		{ beat: 'exile', t: 2.01, label: 'Cadmus sent out to find Europa, never to come home', status: 'reading' },
		{ beat: 'descent', t: 9.05, label: 'Orpheus goes down to the dead', who: 'orpheus', status: 'reading' },
		{ beat: 'temptation', t: 10.13, label: 'Midas asks that all he touches turn to gold', status: 'reading' },
		{ beat: 'fall', t: 12.5, label: 'Troy falls', status: 'reading' },
		{ beat: 'exile', t: 12.65, label: 'Aeneas leaves Troy', who: 'aeneas', status: 'reading' },
		{ beat: 'sacrifice', t: 8.32, label: 'Hercules on the pyre', who: 'hercules', status: 'reading' },
		{ beat: 'restoration', t: 14.93, label: 'Augustus\u2019s peace', status: 'reading' },
		{ beat: 'ending', t: 14.97, label: 'Caesar becomes a star; "I shall live"', status: 'reading' }
	],
	forces: {
		energy: null,
		noEnergy: 'No power runs through the world. Change itself is the moving force: bodies turn into trees, birds, stones and stars, most often at a god\u2019s will or in answer to a prayer.',
		divine: null,
		noDivine: 'No single god-like figure. Jupiter rules a quarrelsome family of Olympians who act on desire and anger, and the maker of the world at the start is only \u201csome god, or kinder nature.\u201d',
		concepts: [
			{ name: 'Metamorphosis', gloss: 'A change of shape, the poem\u2019s subject from its first line. It comes as punishment, rescue or reward, and often fixes what a person already was.', src: 'text' },
			{ name: 'The four ages', gloss: 'Gold, silver, bronze and iron: mankind gets worse in each, until Jupiter floods the world.', src: 'text' },
			{ name: 'Apotheosis', gloss: 'A mortal made a god: Hercules, Aeneas, Romulus and at last Julius Caesar, which leads the poem to Augustus.', src: 'text' },
			{ name: 'Everything changes', gloss: 'Pythagoras teaches in Book 15 that everything changes and nothing dies; souls pass into new bodies.', src: 'text' }
		]
	},
	misfit:
		'The Metamorphoses is not one story but a chain of hundreds, so it has no single hero line. Its world-beats come early and all at once (creation, golden age, fall and flood in one book), and the "sudden turn" happens right after the flood, not at the end. It ends with an apotheosis and the poet\u2019s own boast to outlast Rome, which is an ending of a kind no other universe here has.'
};
