import type { Universe } from '../types';

/*
 * Data checked to 23 December 2026. Greta Gerwig's Narnia: The Magician's
 * Nephew (Netflix) moved from Thanksgiving 2026 to 12 February 2027 in
 * theatres and 2 April 2027 on Netflix, so it is not listed yet. When it is
 * out, add it as an adaptation on the creation, start 0, end 1.
 */

const fmt = (t: number) => `NY ${Math.max(1, Math.round(t))}`;

export const narnia: Universe = {
	id: 'narnia',
	name: 'The Chronicles of Narnia',
	kicker: 'C.S. Lewis\u2019s world, in Narnian years from the song of Aslan to the Last Battle',
	nature: 'Fiction, by C.S. Lewis, with a Christian story at its heart.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#a9c7e6', deep: '#1b2838', glow: '#ffcf70' },
	mark: 'frost',
	sources: {
		outline: { label: 'C.S. Lewis, "Outline of Narnian History", in Walter Hooper, Past Watchful Dragons (1979)' },
		books: { label: 'C.S. Lewis, The Chronicles of Narnia (1950–56)' },
		release: { label: 'Publication and release dates' },
		supposal: { label: 'C.S. Lewis, letter to Mrs. Hook, 29 December 1958, on Aslan as a "supposal"' }
	},
	forces: {
		energy: null,
		noEnergy:
			'No energy runs through Narnia. Magic is real but works as a craft (the Witch\u2019s wand, Uncle Andrew\u2019s rings, spells in books), and what governs the world is law: the Deep Magic the Emperor wrote at the beginning.',
		divine: {
			name: 'Aslan',
			gloss:
				'The great Lion, son of the Emperor-beyond-the-Sea. He sings Narnia into being, dies on the Stone Table in Edmund\u2019s place and comes back, and ends the world. Lewis called him a "supposal": what Christ might be like in such a world.',
			src: 'supposal'
		},
		concepts: [
			{
				name: 'The Deep Magic and the Deeper Magic',
				gloss:
					'The Deep Magic is the law from the dawn of time that every traitor\u2019s life belongs to the Witch. The Deeper Magic, from before time, says that when a willing, innocent victim dies in a traitor\u2019s place, death itself turns backwards.',
				src: 'books'
			},
			{
				name: 'The Emperor-beyond-the-Sea',
				gloss: 'Aslan\u2019s father, never seen. His law is carved on the Stone Table and written on the sceptre in his house.',
				src: 'books'
			},
			{
				name: 'The Telmarines',
				gloss:
					'Descendants of pirates from our world who stumbled into Telmar through a cave. They conquer Narnia in 1998 and drive the talking beasts and tree spirits into silence until Caspian X.',
				src: 'books'
			},
			{
				name: 'Aslan\u2019s country',
				gloss:
					'The land beyond the end of the world, reached at the edge of the eastern sea. At the Last Battle the real Narnia is found inside it, "further up and further in."',
				src: 'books'
			}
		]
	},
	cover: { src: '/arc/narnia/mournes-winter.webp', title: 'The Mourne Mountains in winter haze, Boxing Day: the country Lewis said was his idea of Narnia', credit: 'Conall, photograph, 26 December 2013, via Wikimedia Commons', licence: 'CC BY 2.0', kind: 'place', alt: 'Bare winter trees in silhouette against a pale, hazy sky, with a faint mountain on the horizon and two birds in flight.', t: 950 },
	picturesTitle: 'Places and pictures behind Narnia',
	pictures: [
		{ src: '/arc/narnia/mourne-mountains.webp', title: 'The Mourne Mountains, County Down: Lewis said the country above Rostrevor here was his idea of Narnia', credit: 'Dieglop, photograph, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'A dry-stone wall running up a mountain path towards green and brown peaks under white cloud.', t: 40 },
		{ src: '/arc/narnia/the-kilns.webp', title: 'The Kilns, Headington, Oxford: Lewis\u2019s home, where he wrote the Narnia books and took in children evacuated from London in 1939', credit: 'Philip Halling, photograph, via Wikimedia Commons', licence: 'CC BY-SA 2.0', kind: 'place', alt: 'A brick house with dormer windows behind tall hedges and a garden path.', t: 900 },
		{ src: '/arc/narnia/rackham-ravens.webp', title: 'The Ravens of Wotan: Rackham\u2019s pictures for Wagner\u2019s Ring first gave the young Lewis the longing for the North he put into Narnia\u2019s winter', credit: 'Arthur Rackham, Siegfried and the Twilight of the Gods, 1911', licence: 'Public domain', kind: 'influence', alt: 'Two black ravens fly under a heavy brown storm sky above a white, snow-covered plain with bare trees and a winding stream.', t: 960 },
		{ src: '/arc/narnia/dunluce-castle.webp', title: 'Dunluce Castle, County Antrim, on the coast Lewis knew as a boy, often named as a model for Cair Paravel', credit: 'Iain Irwin, photograph, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'Ruined castle towers on a dark green crag above a pale sea.', t: 1008 },
		{ src: '/arc/narnia/cathedral-cove.webp', title: 'Cathedral Cove, Coromandel, New Zealand: the sea arch filmed as the way the Pevensies come back into Narnia in Prince Caspian (2008)', credit: 'Mike Bordignon, photograph, 2008, via Wikimedia Commons', licence: 'CC BY 3.0', kind: 'place', alt: 'A view out through a huge rock arch onto a white beach, turquoise sea and a tall rock stack.', t: 2303 }
	],
	ages: [
		{ id: 'making', name: 'The creation', start: 0, end: 60, span: 'NY 1', status: 'canon', src: 'outline', depicted: true, note: 'Aslan sings Narnia into being, shown in The Magician\u2019s Nephew. Drawn wider than one year so it can be seen.' },
		{ id: 'first', name: 'The first kings', start: 60, end: 898, span: 'NY 1–898', status: 'canon', src: 'outline', depicted: false, note: 'King Frank\u2019s line rules; Archenland (180) and Calormen (204) are founded, and pirates from our world take Telmar (460).' },
		{ id: 'winter', name: 'Hundred Years of Winter', start: 898, end: 1000, span: 'NY 898–1000', status: 'canon', src: 'outline', key: true, depicted: true, note: 'The Witch returns in 898 and the winter begins in 900: always winter and never Christmas. Only its last weeks are shown.' },
		{ id: 'golden', name: 'The Golden Age', start: 1000, end: 1015, span: 'NY 1000–1015', status: 'canon', src: 'outline', key: true, depicted: true, note: 'The reign of the four Pevensies at Cair Paravel, until they hunt the White Stag and vanish (1015).' },
		{ id: 'middle', name: 'After the Pevensies', start: 1015, end: 1998, span: 'NY 1015–1998', status: 'canon', src: 'outline', depicted: false, note: 'Ram the Great of Archenland (1050), Queen Swanwhite (about 1502).' },
		{ id: 'telmar', name: 'The Telmarine conquest', start: 1998, end: 2290, span: 'NY 1998–2290', status: 'canon', src: 'outline', depicted: false, note: 'Caspian I conquers Narnia in 1998; talking beasts and trees are hunted and silenced.' },
		{ id: 'miraz', name: 'Miraz\u2019s rule', start: 2290, end: 2303, span: 'NY 2290–2303', status: 'canon', src: 'outline', depicted: true, note: 'Miraz murders his brother Caspian IX and takes the throne, and raises the boy Caspian as his heir.' },
		{ id: 'caspian', name: 'Caspian\u2019s reign', start: 2303, end: 2356, span: 'NY 2303–2356', status: 'canon', src: 'outline', key: true, depicted: true, note: 'Caspian X, from the war with Miraz through his voyage to the World\u2019s End to his death, when his lost son Rilian comes home.' },
		{ id: 'later', name: 'After Caspian', start: 2356, end: 2555, span: 'NY 2356–2555', status: 'canon', src: 'outline', depicted: false, note: 'The line of kings down to Tirian; outlaws in the Lantern Waste from 2534.' },
		{ id: 'end', name: 'The Last Battle', start: 2555, end: 2556, span: 'NY 2555', status: 'canon', src: 'outline', key: true, depicted: true, note: 'Shift the Ape dresses a donkey as Aslan, Calormen takes Narnia, and Aslan ends the world.' }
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
				{ t: 2345, f: -0.6, label: 'His wife killed, his son lost' },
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
	lineage: {
		title: 'The house of Caspian',
		people: [
			{ id: 'caspian-ix', name: 'Caspian IX' },
			{ id: 'miraz', name: 'Miraz, his brother', partners: ['prunaprismia'] },
			{ id: 'prunaprismia', name: 'Prunaprismia' },
			{ id: 'ramandu', name: 'Ramandu, a retired star' },
			{ id: 'caspian', name: 'Caspian X', parents: ['caspian-ix'], partners: ['ramandu-daughter'], character: 'caspian' },
			{ id: 'ramandu-daughter', name: 'Ramandu\u2019s daughter', parents: ['ramandu'] },
			{ id: 'rilian', name: 'Rilian', parents: ['caspian', 'ramandu-daughter'] },
			{ id: 'tirian', name: 'Tirian, of Rilian\u2019s line' }
		]
	},
	misfit:
		'Narnia runs the cycle twice: a fall, a winter and a restoration in one book, then a second fall into silence that ends with a second rescue. Its ending is an unmaking followed by a better world, so "ending" is also a beginning. The betrayal comes on the first day, before any golden age.'
};
