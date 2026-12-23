import type { Universe } from '../types';

const fmt = (t: number) => `NY ${Math.max(1, Math.round(t))}`;

export const narnia: Universe = {
	id: 'narnia',
	name: 'Narnia',
	kicker: 'C.S. Lewis\u2019s world, in Narnian years from the song of Aslan to the Last Battle',
	nature: 'Fiction, with Christian allegory its author both owned and qualified.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#a9c7e6', deep: '#1b2838', glow: '#ffcf70' },
	mark: 'frost',
	sources: {
		outline: { label: 'C.S. Lewis, "Outline of Narnian History", in Walter Hooper, Past Watchful Dragons (1979)' },
		books: { label: 'C.S. Lewis, The Chronicles of Narnia (1950–56)' },
		release: { label: 'Publication and release dates' }
	},
	ages: [
		{ id: 'making', name: 'The making', start: 0, end: 60, span: 'NY 1', status: 'canon', src: 'outline' },
		{ id: 'first', name: 'The first kings', start: 60, end: 898, span: 'NY 1–898', status: 'canon', src: 'outline', note: 'King Frank and Queen Helen; Archenland and Calormen are founded.' },
		{ id: 'winter', name: 'The Hundred Years of Winter', start: 898, end: 1000, span: 'NY 898–1000', status: 'canon', src: 'outline' },
		{ id: 'golden', name: 'The Golden Age', start: 1000, end: 1015, span: 'NY 1000–1015', status: 'canon', src: 'outline' },
		{ id: 'middle', name: 'The long middle', start: 1015, end: 1998, span: 'NY 1015–1998', status: 'canon', src: 'outline' },
		{ id: 'telmar', name: 'Telmarine rule', start: 1998, end: 2303, span: 'NY 1998–2303', status: 'canon', src: 'outline', note: 'The talking beasts are hunted and silenced.' },
		{ id: 'caspian', name: 'The Caspian line', start: 2303, end: 2534, span: 'NY 2303–2534', status: 'canon', src: 'outline' },
		{ id: 'end', name: 'The last days', start: 2534, end: 2556, span: 'NY 2534–2555', status: 'canon', src: 'outline' }
	],
	sagas: [
		{ id: 'pevensie', name: 'The Pevensies', start: 1000, end: 1015, status: 'canon', src: 'books' },
		{ id: 'caspian-saga', name: 'Caspian and the Scrubbs', start: 2303, end: 2356, status: 'canon', src: 'books' }
	],
	works: [
		{ id: 'mn', title: 'The Magician\u2019s Nephew', kind: 'book', start: 0, end: 1, released: 1955, status: 'canon', src: 'outline' },
		{ id: 'lww', title: 'The Lion, the Witch and the Wardrobe', kind: 'book', start: 1000, end: 1015, released: 1950, saga: 'pevensie', status: 'canon', src: 'outline' },
		{ id: 'lww-film', title: 'The Lion, the Witch and the Wardrobe (film)', kind: 'film', start: 1000, end: 1015, released: 2005, saga: 'pevensie', status: 'adaptation', src: 'release' },
		{ id: 'hhb', title: 'The Horse and His Boy', kind: 'book', start: 1014, end: 1014, released: 1954, saga: 'pevensie', status: 'canon', src: 'outline' },
		{ id: 'pc', title: 'Prince Caspian', kind: 'book', start: 2303, end: 2303, released: 1951, saga: 'caspian-saga', status: 'canon', src: 'outline' },
		{ id: 'pc-film', title: 'Prince Caspian (film)', kind: 'film', start: 2303, end: 2303, released: 2008, saga: 'caspian-saga', status: 'adaptation', src: 'release' },
		{ id: 'vdt', title: 'The Voyage of the Dawn Treader', kind: 'book', start: 2306, end: 2307, released: 1952, saga: 'caspian-saga', status: 'canon', src: 'outline' },
		{ id: 'vdt-film', title: 'The Voyage of the Dawn Treader (film)', kind: 'film', start: 2306, end: 2307, released: 2010, saga: 'caspian-saga', status: 'adaptation', src: 'release' },
		{ id: 'sc', title: 'The Silver Chair', kind: 'book', start: 2356, end: 2356, released: 1953, saga: 'caspian-saga', status: 'canon', src: 'outline' },
		{ id: 'lb', title: 'The Last Battle', kind: 'book', start: 2555, end: 2555, released: 1956, status: 'canon', src: 'outline' }
	],
	characters: [
		{
			id: 'jadis', name: 'Jadis', color: '#cfe6ff',
			blurb: 'An empress who unmade her own world, then wants this one.',
			points: [
				{ t: 0, f: -0.3, label: 'Wakes in dead Charn, carried into the new world', meet: 'song' },
				{ t: 1, f: 0.3, label: 'Eats the apple of youth by theft', turn: true },
				{ t: 898, f: 0.8, label: 'Returns; makes it always winter' },
				{ t: 1000, f: 0.9, label: 'Kills Aslan on the Stone Table', meet: 'table', turn: true },
				{ t: 1000.1, f: -1, label: 'Killed at Beruna', meet: 'beruna' }
			]
		},
		{
			id: 'edmund', name: 'Edmund Pevensie', color: '#e3b26b',
			blurb: 'The traitor redeemed: the clearest single arc in Narnia.',
			points: [
				{ t: 1000, f: -0.3, label: 'Lies about Narnia to his brother and sisters' },
				{ t: 1000.02, f: -0.8, label: 'Sells them to the Witch for Turkish Delight', turn: true },
				{ t: 1000.06, f: -0.6, label: 'Aslan dies in his place', meet: 'table' },
				{ t: 1000.1, f: 0.4, label: 'Breaks the Witch\u2019s wand at Beruna; healed by Lucy', meet: 'beruna', turn: true },
				{ t: 1000.2, f: 0.9, label: 'Crowned King Edmund the Just', meet: 'crown' },
				{ t: 1015, f: 0.2, label: 'Stumbles back through the wardrobe as a child' },
				{ t: 2303, f: 0.5, label: 'Returns to help Caspian', meet: 'return' },
				{ t: 2306, f: 0.6, label: 'Sails on the Dawn Treader', meet: 'voyage' },
				{ t: 2555, f: 0.9, label: 'Dies in a railway accident; walks into Aslan\u2019s country', meet: 'stable' }
			]
		},
		{
			id: 'lucy', name: 'Lucy Pevensie', color: '#f2a3a8',
			blurb: 'The first to see and the last to stop believing.',
			points: [
				{ t: 1000, f: -0.2, label: 'Finds Narnia; nobody believes her' },
				{ t: 1000.06, f: -0.5, label: 'Watches Aslan die', meet: 'table' },
				{ t: 1000.2, f: 0.9, label: 'Crowned Queen Lucy the Valiant', meet: 'crown' },
				{ t: 2303, f: 0.4, label: 'Sees Aslan when the others cannot', meet: 'return' },
				{ t: 2306.5, f: 0.3, label: 'Tempted by the spell to be beautiful', meet: 'voyage' },
				{ t: 2555, f: 0.95, label: '"Further up and further in"', meet: 'stable' }
			]
		},
		{
			id: 'caspian', name: 'Caspian X', color: '#9dc49a',
			blurb: 'The hidden heir of a usurped throne.',
			points: [
				{ t: 2300, f: 0.1, label: 'Raised by the uncle who killed his father' },
				{ t: 2303, f: -0.5, label: 'Flees into the forest; the Old Narnians hide him', turn: true },
				{ t: 2303.2, f: 0.8, label: 'Crowned after Aslan wakes the trees', meet: 'return' },
				{ t: 2306, f: 0.6, label: 'Sails east to find the seven lords', meet: 'voyage' },
				{ t: 2346, f: -0.6, label: 'His wife killed, his son lost' },
				{ t: 2356, f: 0.7, label: 'Dies, and is made young again in Aslan\u2019s country', turn: true }
			]
		},
		{
			id: 'eustace', name: 'Eustace Scrubb', color: '#c7b3e3',
			blurb: 'A prig who becomes a dragon and is peeled back to a boy.',
			points: [
				{ t: 2306, f: -0.4, label: 'Pulled into a painting, hating every minute', meet: 'voyage' },
				{ t: 2306.3, f: -0.8, label: 'Turns into a dragon in a dragon\u2019s hoard', turn: true },
				{ t: 2306.35, f: 0.4, label: 'Aslan tears the dragon skin off him', turn: true },
				{ t: 2356, f: 0.4, label: 'Brings Prince Rilian home' },
				{ t: 2555, f: 0.8, label: 'Fights for Tirian in the last battle', meet: 'stable' }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0, label: 'Aslan sings Narnia into being', status: 'reading' },
		{ beat: 'betrayal', t: 0.5, label: 'Digory strikes the bell and brings evil in', status: 'reading' },
		{ beat: 'golden-age', t: 60, label: 'King Frank and the first talking beasts', status: 'reading' },
		{ beat: 'fall', t: 898, label: 'The Witch returns: always winter, never Christmas', status: 'reading' },
		{ beat: 'long-defeat', t: 950, label: 'A hundred years of winter', status: 'reading' },
		{ beat: 'call', t: 1000, label: 'Through the wardrobe', who: 'lucy', status: 'reading' },
		{ beat: 'temptation', t: 1000.02, label: 'Edmund and the Turkish Delight', who: 'edmund', status: 'reading' },
		{ beat: 'sacrifice', t: 1000.06, label: 'Aslan dies on the Stone Table', status: 'reading' },
		{ beat: 'turn', t: 1000.08, label: 'The Deeper Magic: the Table cracks', status: 'reading' },
		{ beat: 'restoration', t: 1000.2, label: 'Four thrones at Cair Paravel', status: 'reading' },
		{ beat: 'exile', t: 1998, label: 'Telmarines drive the Old Narnians into hiding', status: 'reading' },
		{ beat: 'fading', t: 2100, label: 'Trees and beasts fall silent', status: 'reading' },
		{ beat: 'hidden-heir', t: 2303, label: 'Caspian, rightful king, in hiding', who: 'caspian', status: 'reading' },
		{ beat: 'return', t: 2303.1, label: 'The Pevensies are called back', status: 'reading' },
		{ beat: 'next-generation', t: 2356, label: 'Eustace and Jill', status: 'reading' },
		{ beat: 'ending', t: 2555, label: 'The stars fall; the door closes on Narnia', status: 'reading' }
	],
	misfit:
		'Narnia runs the cycle twice: a fall, a winter and a restoration in one book, then a second fall into silence that ends with a second rescue. Its ending is an unmaking followed by a better world, so "ending" is also a beginning. The betrayal comes on the first day, before any golden age.'
};
