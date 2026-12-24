import type { Universe } from '../types';

/*
 * Inca myth, from Viracocha rising out of Lake Titicaca to the conquest and
 * the hope of Inkarr\u00ed. Reader-facing text tells the story only; `sources`
 * and `released` keep it checkable.
 *
 * The Incas kept their past in knotted cords (khipu), songs and the
 * mummies of their kings, and none of it was written down by them. Every
 * telling we have was set down after 1532: by Spanish chroniclers who heard
 * Inca nobles in Cusco (Betanzos, Sarmiento, Molina), and by Andean writers
 * (Garcilaso, Guaman Poma, Santa Cruz Pachacuti Yamqui). They differ a good
 * deal. The first Incas come out of a cave at Pacaritambo in one telling
 * and out of Lake Titicaca in another; it is Viracocha in one, the Sun in
 * another, who appears to Pachacuti before his war. Where they part, the
 * note says so.
 *
 * The myths give order, not dates, and no years are invented for them. t is
 * a position in story order, one unit per age:
 *   0\u20131  Viracocha in the dark         7\u20138   the first Incas
 *   1\u20132  the flood                     8\u20139   the Chanka war
 *   2\u20133  sun and moon rise             9\u201310  the four quarters
 *   3\u20134  peoples from the earth        10\u201311 brothers at war
 *   4\u20135  Viracocha walks away          11\u201312 the conquest
 *   5\u20136  out of Pacaritambo            12\u201313 the return of Inkarr\u00ed
 *   6\u20137  Cusco founded
 * The Chanka war is where the myth meets recorded history: a later
 * reckoning of the reigns puts it about 1438, and from there the era notes
 * give years; t stays an order position throughout.
 */
const AGE_NAMES = [
	'Viracocha in the dark',
	'The flood',
	'Sun and moon rise',
	'Peoples from the earth',
	'Viracocha walks away',
	'Out of Pacaritambo',
	'Cusco founded',
	'The first Incas',
	'The Chanka war',
	'The four quarters',
	'Brothers at war',
	'The conquest',
	'The return of Inkarr\u00ed'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(12, Math.floor(t)))];
const pic = (file: string) => `/arc/inca/${file}.webp`;

export const inca: Universe = {
	id: 'inca',
	name: 'Inca mythology',
	kicker: 'A creator rising from a high lake, children of the Sun sent to Cusco, and a world that turns over',
	nature: 'The myths of the Incas and the Andean peoples they ruled: a creator who makes the world twice, ancestors who come out of caves and lakes, and a dynasty whose story runs into recorded history. All of it was written down after the Spanish conquest, and the tellings differ. They give order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#cf4a5f', deep: '#2a0f16', glow: '#f3c04f' },
	mark: 'knots',
	sources: {
		betanzos: { label: 'Juan de Betanzos, Narrative of the Incas (1551), trans. Roland Hamilton and Dana Buchanan (Texas, 1996)' },
		cieza: { label: 'Pedro de Cieza de Le\u00f3n, The Discovery and Conquest of Peru (part 2, c. 1553), trans. Alexandra Parma Cook and Noble David Cook (Duke, 1998)' },
		sarmiento: { label: 'Pedro Sarmiento de Gamboa, The History of the Incas (1572), trans. Brian S. Bauer and Vania Smith (Texas, 2007)', url: 'https://www.sacred-texts.com/nam/inca/inca02.htm' },
		molina: { label: 'Crist\u00f3bal de Molina, Account of the Fables and Rites of the Incas (c. 1575), trans. Brian S. Bauer, Vania Smith-Oblitas and Gabriel E. Cant\u00e9 (Texas, 2011)' },
		huarochiri: { label: 'The Huarochir\u00ed Manuscript (c. 1608), trans. Frank Salomon and George L. Urioste (Texas, 1991)' },
		garcilaso: { label: 'Inca Garcilaso de la Vega, Royal Commentaries of the Incas (1609), trans. Harold V. Livermore (Texas, 1966)' },
		yamqui: { label: 'Juan de Santa Cruz Pachacuti Yamqui Salcamaygua, Relaci\u00f3n de antig\u00fcedades deste reyno del Pir\u00fa (c. 1613), ed. Pierre Duviols and C\u00e9sar Itier (Cusco, 1993)' },
		guaman: { label: 'Felipe Guaman Poma de Ayala, El primer nueva cor\u00f3nica y buen gobierno (1615), Royal Danish Library GKS 2232 4\u00b0', url: 'https://poma.kb.dk/' },
		urton: { label: 'Gary Urton, Inca Myths (British Museum, 1999)' },
		bauer: { label: 'Brian S. Bauer, The Sacred Landscape of the Inca: The Cusco Ceque System (Texas, 1998)' },
		daltroy: { label: 'Terence N. D\u2019Altroy, The Incas (Blackwell, 2002; 2nd ed. 2015)' },
		hemming: { label: 'John Hemming, The Conquest of the Incas (Macmillan, 1970)' },
		arguedas: { label: 'Jos\u00e9 Mar\u00eda Arguedas, \u201cPuquio, una cultura en proceso de cambio\u201d (1956), in Formaci\u00f3n de una cultura nacional indoamericana (Siglo XXI, 1975)' },
		shaffer: { label: 'Peter Shaffer, The Royal Hunt of the Sun (National Theatre, 1964)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'dark', name: 'Viracocha in the dark', start: 0, end: 1, span: 'The first world', status: 'canon', src: 'betanzos', note: 'Before there was light, Viracocha, the maker, rises from Lake Titicaca and makes a world in darkness, and a people to live in it. In some tellings they are giants.' },
		{ id: 'flood', name: 'The flood', start: 1, end: 2, span: 'Unu pachakuti, the world overturned by water', status: 'canon', src: 'molina', note: 'The first people disobey him. Viracocha turns some to stone and drowns the rest in a flood that covers the mountains. In one telling a man and a woman survive shut in a box and drift to Tiwanaku.' },
		{ id: 'sun', name: 'Sun and moon rise', start: 2, end: 3, span: 'Lake Titicaca', status: 'canon', src: 'betanzos', key: true, note: 'At Lake Titicaca Viracocha calls the sun, the moon and the stars up out of an island into the sky, and the world has light. The rock they rose from on the Island of the Sun stayed one of the holiest places in the Andes.' },
		{ id: 'peoples', name: 'Peoples from the earth', start: 3, end: 4, span: 'Tiwanaku and the pacarinas', status: 'canon', src: 'molina', note: 'At Tiwanaku Viracocha shapes the peoples of the Andes from clay and paints each its own dress, language and songs. He sends them under the earth, and each comes up at its own place of origin, a cave, a spring, a lake or a hill, which it honours ever after.' },
		{ id: 'walk', name: 'Viracocha walks away', start: 4, end: 5, span: 'From Titicaca to the sea', status: 'canon', src: 'betanzos', note: 'Viracocha walks north-west as a tall old man with a staff, calling the peoples out and teaching them. At Cacha they attack him and he rains down fire, then quenches it when they beg. On the coast of Ecuador he walks out over the sea and is gone.' },
		{ id: 'pacaritambo', name: 'Out of Pacaritambo', start: 5, end: 6, span: 'The Ayar siblings', status: 'canon', src: 'sarmiento', key: true, note: 'Four brothers and four sisters come out of the cave of Tambo Toco at Pacaritambo, south of Cusco, with a golden staff. Ayar Cachi, too strong, is tricked back into the cave and walled in; Ayar Uchu turns to stone on the hill of Huanacauri. In another telling the Sun sends his son Manco C\u00e1pac and daughter Mama Ocllo up out of Lake Titicaca.' },
		{ id: 'cusco', name: 'Cusco founded', start: 6, end: 7, span: 'Where the staff sank', status: 'canon', src: 'sarmiento', note: 'The golden staff sinks into the ground in the valley of Cusco, and there the siblings stop. Ayar Auca becomes the stone that marks the place. Mama Huaco kills one of the Hualla people living there, and the rest flee. Manco C\u00e1pac builds a house for the Sun and becomes the first Inca.' },
		{ id: 'first', name: 'The first Incas', start: 7, end: 8, span: 'Sinchi Roca to Viracocha Inca', status: 'canon', src: 'sarmiento', note: 'Seven rulers after Manco hold Cusco as one small lordship among many, fighting and marrying with their neighbours. Their lives are told as a mix of legend and remembered history, and the lists do not quite agree.' },
		{ id: 'chanka', name: 'The Chanka war', start: 8, end: 9, span: 'About 1438, by a later reckoning', status: 'canon', src: 'betanzos', key: true, note: 'The Chanka march on Cusco and the old ruler, Viracocha Inca, flees. His younger son Cusi Yupanqui stays. A god appears to him in a vision, and in the battle the stones of the field rise up as warriors. He wins, takes the name Pachacuti, \u201cturner of the world\u201d, and becomes Inca. Here the myth meets recorded history.' },
		{ id: 'quarters', name: 'The four quarters', start: 9, end: 10, span: 'Tawantinsuyu, about 1438\u20131527', status: 'canon', src: 'daltroy', key: true, note: 'Pachacuti rebuilds Cusco and the Temple of the Sun and sets the dynasty\u2019s story in order. He, his son Topa Inca and grandson Huayna C\u00e1pac build an empire of four quarters, Tawantinsuyu, from Ecuador to Chile, joined by roads and recorded on knotted cords.' },
		{ id: 'brothers', name: 'Brothers at war', start: 10, end: 11, span: 'About 1528\u20131532', status: 'canon', src: 'hemming', note: 'A new sickness from the Spanish colonies kills Huayna C\u00e1pac and his heir before any Spaniard arrives. Two of his sons, Hu\u00e1scar in Cusco and Atahualpa in Quito, fight for the empire. Atahualpa\u2019s generals win in 1532 and capture Hu\u00e1scar.' },
		{ id: 'conquest', name: 'The conquest', start: 11, end: 12, span: '1532\u20131572', status: 'canon', src: 'hemming', note: 'At Cajamarca on 16 November 1532 Francisco Pizarro\u2019s men seize Atahualpa. He pays a room of gold for his freedom and is killed anyway, in July 1533. Cusco is taken; Manco Inca rises against the Spaniards in 1536 and the Incas hold out at Vilcabamba until 1572.' },
		{ id: 'inkarri', name: 'The return of Inkarr\u00ed', start: 12, end: 13, span: 'Told in the Andes in modern times', status: 'canon', src: 'arguedas', note: 'In tellings recorded in Andean villages in the 20th century, the Spaniards cut off the head of Inkarr\u00ed, the Inca king, and buried it apart. The head is growing a new body under the earth; when it is whole, the Inca will return and the world will turn over again.' }
	],
	sagas: [
		{ id: 'viracocha', name: 'The deeds of Viracocha', start: 0, end: 5, status: 'canon', src: 'betanzos' },
		{ id: 'ayar', name: 'The journey of the Ayar', start: 5, end: 6.9, status: 'canon', src: 'sarmiento' },
		{ id: 'empire', name: 'The reigns of the Incas', start: 6.6, end: 11, status: 'canon', src: 'sarmiento' },
		{ id: 'conquest', name: 'The Spanish conquest', start: 11, end: 12, status: 'canon', src: 'hemming' }
	],
	works: [
		{ id: 'betanzos', title: 'Betanzos, Narrative of the Incas', kind: 'book', start: 0, end: 11.5, released: 1551, status: 'canon', src: 'betanzos', note: 'Written by a Spaniard married to Atahualpa\u2019s widow, from her family\u2019s memory: Viracocha at Titicaca, and a long life of Pachacuti as the hero of the Chanka war.' },
		{ id: 'cieza', title: 'Cieza de Le\u00f3n, Chronicle of Peru, part 2', kind: 'book', start: 0, end: 10.9, released: 1553, releasedLabel: 'c. 1553', releasedStatus: 'estimate', status: 'canon', src: 'cieza', note: 'A soldier\u2019s account of the Inca past, with Ticiviracocha at Titicaca and the Ayar brothers at Pacaritambo.' },
		{ id: 'sarmiento', title: 'Sarmiento de Gamboa, History of the Incas', kind: 'book', start: 0, end: 11.95, released: 1572, saga: 'empire', status: 'canon', src: 'sarmiento', note: 'Commissioned by the viceroy and read aloud to Inca nobles to check it: the fullest telling of the Ayar journey and the reign of each Inca.' },
		{ id: 'molina', title: 'Molina, Account of the Fables and Rites of the Incas', kind: 'book', start: 0, end: 8.9, released: 1575, releasedLabel: 'c. 1575', releasedStatus: 'estimate', status: 'canon', src: 'molina', note: 'A Cusco priest\u2019s record of the creation, the flood, the ancestors\u2019 places of origin and the Inca ceremonies of each month.' },
		{ id: 'huarochiri', title: 'The Huarochir\u00ed Manuscript', kind: 'book', start: 0, end: 4.9, released: 1608, releasedLabel: 'c. 1608', releasedStatus: 'estimate', status: 'canon', src: 'huarochiri', note: 'The only long text in Quechua: the mountain gods of a highland province, Pariacaca and Cuniraya Viracocha, before and under the Incas.' },
		{ id: 'garcilaso', title: 'Garcilaso, Royal Commentaries of the Incas', kind: 'book', start: 5, end: 11.95, released: 1609, status: 'canon', src: 'garcilaso', note: 'By the son of an Inca princess and a conquistador: the Sun sends Manco C\u00e1pac and Mama Ocllo from Titicaca to teach the people.' },
		{ id: 'yamqui', title: 'Santa Cruz Pachacuti Yamqui, Account of the Antiquities of Peru', kind: 'book', start: 0, end: 11.95, released: 1613, releasedLabel: 'c. 1613', releasedStatus: 'estimate', status: 'canon', src: 'yamqui', note: 'By an Andean noble: Tunupa the wandering teacher, the Inca kings, and a drawing of the cosmos from the Temple of the Sun.' },
		{ id: 'guaman', title: 'Guaman Poma, The First New Chronicle and Good Government', kind: 'book', start: 0, end: 11.95, released: 1615, status: 'canon', src: 'guaman', note: 'Nearly 400 drawings by an Andean writer to the king of Spain: the ages of the world, the Inca kings and queens, and the abuses of colonial rule.' },
		{ id: 'arguedas', title: 'Arguedas, the Inkarr\u00ed tellings of Puquio', kind: 'book', start: 12, end: 12.9, released: 1956, status: 'canon', src: 'arguedas', note: 'Village tellings of the buried head of the Inca that is growing back its body.' },
		{ id: 'royalhunt', title: 'The Royal Hunt of the Sun', kind: 'play', start: 11, end: 11.5, released: 1964, saga: 'conquest', status: 'adaptation', src: 'shaffer', note: 'A stage drama of Pizarro and Atahualpa, from the march to Cajamarca to the death of the Inca.' }
	],
	characters: [
		{
			id: 'viracocha', name: 'Viracocha',
			blurb: 'The maker, who rises from the lake, makes the world twice, and walks away over the sea.',
			points: [
				{ t: 0.3, f: 0.6, label: 'Rises out of Lake Titicaca and makes a world in the dark', turn: true },
				{ t: 0.8, f: 0.4, label: 'Makes a first people, giants in some tellings' },
				{ t: 1.4, f: -0.6, label: 'They disobey; he turns some to stone and drowns the rest', meet: 'flood', turn: true },
				{ t: 2.4, f: 0.9, label: 'Calls the sun, moon and stars up from an island in the lake', meet: 'sun', turn: true },
				{ t: 3.3, f: 0.8, label: 'At Tiwanaku shapes and paints the peoples, and sends them under the earth' },
				{ t: 4.3, f: -0.4, label: 'Attacked at Cacha; rains fire, then puts it out', meet: 'cacha' },
				{ t: 4.6, f: 0.3, label: 'Walks on as an old man with a staff, teaching' },
				{ t: 4.95, f: 0.1, label: 'Walks out over the sea and is gone', turn: true },
				{ t: 8.4, f: 0.7, label: 'In one telling, appears to the young Pachacuti and promises him victory', meet: 'vision' },
				{ t: 11.1, f: -0.3, label: 'The Spaniards are called viracochas when they come', meet: 'cajamarca' }
			]
		},
		{
			id: 'inti', name: 'Inti',
			blurb: 'The Sun, father of the Inca kings, whose temple in Cusco was walled with gold.',
			points: [
				{ t: 2.4, f: 0.9, label: 'Rises from the Island of the Sun', meet: 'sun', turn: true },
				{ t: 5.1, f: 0.7, label: 'In one telling, sends his children up out of Lake Titicaca with a golden staff', meet: 'cave' },
				{ t: 6.6, f: 0.8, label: 'His first house built in Cusco', meet: 'house' },
				{ t: 8.4, f: 0.7, label: 'In another telling, it is he who appears to Pachacuti in a crystal', meet: 'vision' },
				{ t: 9.3, f: 1, label: 'His temple rebuilt and sheathed in gold', meet: 'temple', turn: true },
				{ t: 11.4, f: -0.8, label: 'His temple stripped of gold for Atahualpa\u2019s ransom', meet: 'ransom', turn: true },
				{ t: 11.8, f: -0.9, label: 'A church built on the temple\u2019s walls' }
			]
		},
		{
			id: 'manco', name: 'Manco C\u00e1pac',
			blurb: 'The first Inca, who came out of the earth with a golden staff and founded Cusco.',
			points: [
				{ t: 5.1, f: 0.4, label: 'Comes out of the cave at Pacaritambo with his brothers and sisters', meet: 'cave', turn: true },
				{ t: 5.4, f: 0.3, label: 'Ayar Cachi, too strong, is tricked back into the cave and sealed in', meet: 'cachi' },
				{ t: 5.7, f: 0.5, label: 'Ayar Uchu turns to stone on Huanacauri', meet: 'huanacauri' },
				{ t: 6.1, f: 0.6, label: 'Ayar Auca becomes the stone that marks Cusco', meet: 'auca' },
				{ t: 6.3, f: 0.8, label: 'The staff sinks into the ground; the Huallas are driven out', meet: 'cusco', turn: true },
				{ t: 6.6, f: 0.9, label: 'Founds Cusco and builds a house for the Sun', meet: 'house' },
				{ t: 7.05, f: 0.4, label: 'Dies; his son Sinchi Roca rules' }
			]
		},
		{
			id: 'huaco', name: 'Mama Huaco',
			blurb: 'The fiercest of the Ayar sisters, a warrior who took Cusco and planted its first maize.',
			points: [
				{ t: 5.1, f: 0.4, label: 'Comes out of the cave with her brothers and sisters', meet: 'cave' },
				{ t: 5.4, f: 0.2, label: 'Sees Ayar Cachi sealed in the cave', meet: 'cachi' },
				{ t: 5.7, f: 0.3, label: 'Sees Ayar Uchu turn to stone', meet: 'huanacauri' },
				{ t: 6.3, f: 0.9, label: 'Kills a Hualla man with a stone weapon; his people flee', meet: 'cusco', turn: true },
				{ t: 6.5, f: 0.8, label: 'Plants the first maize in Cusco\u2019s field of Sausero' },
				{ t: 7.1, f: 0.5, label: 'In another telling, mother and wife of Manco, and queen of Cusco' }
			]
		},
		{
			id: 'pachacuti', name: 'Pachacuti',
			blurb: 'The prince who saved Cusco, \u201cturner of the world\u201d, and the founder of the empire.',
			points: [
				{ t: 8.1, f: -0.3, label: 'Cusi Yupanqui, a younger son; his father favours his brother Urco' },
				{ t: 8.25, f: -0.8, label: 'The Chanka march on Cusco; his father and brother flee', turn: true },
				{ t: 8.4, f: 0.3, label: 'A god appears to him in a vision at a spring', meet: 'vision' },
				{ t: 8.6, f: 0.9, label: 'The stones of the field rise as warriors; the Chanka are routed', turn: true },
				{ t: 8.9, f: 0.9, label: 'Takes the fringe and the name Pachacuti' },
				{ t: 9.3, f: 1, label: 'Rebuilds Cusco and the Temple of the Sun; begins the empire', meet: 'temple', turn: true },
				{ t: 9.6, f: 0.6, label: 'Hands rule to his son Topa Inca and dies, about 1471' }
			]
		},
		{
			id: 'atahualpa', name: 'Atahualpa',
			blurb: 'The last ruling Inca, who won the empire from his brother and lost it to Pizarro.',
			points: [
				{ t: 10.1, f: 0.5, label: 'Son of Huayna C\u00e1pac, with the army in the north at Quito' },
				{ t: 10.2, f: -0.2, label: 'His father dies of a new sickness; the empire splits' },
				{ t: 10.8, f: 0.9, label: 'His generals defeat and capture Hu\u00e1scar, 1532', turn: true },
				{ t: 11.1, f: -0.9, label: 'Seized at Cajamarca, 16 November 1532', meet: 'cajamarca', turn: true },
				{ t: 11.4, f: -0.5, label: 'Fills a room with gold and two with silver for his ransom', meet: 'ransom' },
				{ t: 11.45, f: -0.6, label: 'Has the captive Hu\u00e1scar killed' },
				{ t: 11.5, f: -1, label: 'Executed by garrote, July 1533', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.3, label: 'Viracocha rises from the lake and makes a dark world', status: 'reading' },
		{ beat: 'hubris', t: 1.2, label: 'The first people disobey their maker', status: 'reading' },
		{ beat: 'fall', t: 1.5, label: 'The flood overturns the world', status: 'reading' },
		{ beat: 'creation', t: 2.4, label: 'Sun, moon and stars rise from the lake', status: 'reading' },
		{ beat: 'creation', t: 3.3, label: 'The peoples come up out of the earth', status: 'reading' },
		{ beat: 'mentor', t: 4.6, label: 'Viracocha walks the land teaching', who: 'viracocha', status: 'reading' },
		{ beat: 'fading', t: 4.95, label: 'Viracocha walks away over the sea', status: 'reading' },
		{ beat: 'call', t: 5.1, label: 'The Ayar come out of the cave with a golden staff', who: 'manco', status: 'reading' },
		{ beat: 'fellowship', t: 5.2, label: 'Four brothers, four sisters and their followers', status: 'reading' },
		{ beat: 'betrayal', t: 5.4, label: 'Ayar Cachi tricked back into the cave and sealed in', status: 'reading' },
		{ beat: 'sacrifice', t: 5.7, label: 'Ayar Uchu turns to stone on Huanacauri', status: 'reading' },
		{ beat: 'restoration', t: 6.3, label: 'The staff sinks: the promised place found', status: 'reading' },
		{ beat: 'long-defeat', t: 8.25, label: 'The Chanka at the gates; the old Inca flees', status: 'reading' },
		{ beat: 'hidden-heir', t: 8.3, label: 'The passed-over son stays to defend Cusco', who: 'pachacuti', status: 'reading' },
		{ beat: 'turn', t: 8.6, label: 'The stones rise up as warriors', status: 'reading' },
		{ beat: 'golden-age', t: 9.4, label: 'Tawantinsuyu, the four quarters', status: 'reading' },
		{ beat: 'betrayal', t: 10.6, label: 'Brother against brother for the empire', status: 'reading' },
		{ beat: 'fall', t: 11.5, label: 'Atahualpa killed; Cusco taken', status: 'reading' },
		{ beat: 'long-defeat', t: 11.9, label: 'The last Incas hold out at Vilcabamba', status: 'reading' },
		{ beat: 'return', t: 12.5, label: 'The buried head of Inkarr\u00ed grows back its body', status: 'reading' },
		{ beat: 'ending', t: 12.9, label: 'When it is whole, the world will turn over', status: 'reading' }
	],
	forces: {
		energy: { name: 'Camaquen', gloss: 'The animating force that gives each being its shape and life, flowing from the ancestors and the places of origin. Anything full of it, a mountain, a stone, a mummy, could be a huaca, a holy thing to be fed and spoken to.', src: 'huarochiri' },
		divine: { name: 'Viracocha', gloss: 'The maker, called Con Tici Viracocha and other names, who shaped the world and the peoples and then left. Below him the Sun, Inti, was the god of the Inca house, with the Moon, Mama Quilla, the thunder Illapa, and Pachamama, the earth.', src: 'molina' },
		concepts: [
			{ name: 'Pacha', gloss: 'World, time and place at once. The world is three: Hanan Pacha above, of the sun and stars; Kay Pacha, this world; and Uku Pacha below, of the dead, seeds and springs.', src: 'urton' },
			{ name: 'Pachakuti', gloss: 'The world turning over: a great change that ends one age and starts another, by flood, by conquest, or by the return of the Inca.', src: 'urton' },
			{ name: 'Ayni', gloss: 'Give and take in turn: work and gifts owed and repaid between people, and between people and the earth, the mountains and the dead.', src: 'daltroy' },
			{ name: 'Huacas and ceques', gloss: 'Holy places and things, from springs to stones that were once ancestors, set along lines running out from the Temple of the Sun in Cusco, each tended by its own family.', src: 'bauer' }
		]
	},
	lineage: {
		title: 'The maker, the Sun, and the house of the Incas',
		people: [
			{ id: 'viracocha', name: 'Viracocha', character: 'viracocha' },
			{ id: 'inti', name: 'Inti, the Sun', parents: ['viracocha'], partners: ['quilla'], character: 'inti' },
			{ id: 'quilla', name: 'Mama Quilla, the Moon', parents: ['viracocha'] },
			{ id: 'cave', name: 'The cave of Tambo Toco' },
			{ id: 'manco', name: 'Manco C\u00e1pac', parents: ['inti', 'quilla'], alt: { parents: ['cave'], who: 'Another telling: out of the cave at Pacaritambo' }, partners: ['ocllo'], character: 'manco' },
			{ id: 'ocllo', name: 'Mama Ocllo', parents: ['inti', 'quilla'], alt: { parents: ['cave'], who: 'Another telling: out of the cave at Pacaritambo' } },
			{ id: 'huaco', name: 'Mama Huaco', parents: ['cave'], character: 'huaco' },
			{ id: 'cachi', name: 'Ayar Cachi', parents: ['cave'] },
			{ id: 'uchu', name: 'Ayar Uchu', parents: ['cave'] },
			{ id: 'auca', name: 'Ayar Auca', parents: ['cave'] },
			{ id: 'sinchi', name: 'Sinchi Roca', parents: ['manco', 'ocllo'] },
			{ id: 'viracochainca', name: 'Viracocha Inca' },
			{ id: 'pachacuti', name: 'Pachacuti', parents: ['viracochainca'], character: 'pachacuti' },
			{ id: 'topa', name: 'Topa Inca', parents: ['pachacuti'] },
			{ id: 'huayna', name: 'Huayna C\u00e1pac', parents: ['topa'] },
			{ id: 'huascar', name: 'Hu\u00e1scar', parents: ['huayna'] },
			{ id: 'atahualpa', name: 'Atahualpa', parents: ['huayna'], character: 'atahualpa' }
		]
	},
	cyclic: true,
	misfit:
		'The maker does not stay: Viracocha makes the world, unmakes it with a flood, makes it again and walks out of the story before the heroes come. The ancestors are not born but come up out of the earth, and some of them turn back into stone and are worshipped as the land itself. The story runs straight into a dynasty and an empire, so the hero\u2019s victory, the Chanka war, is also history. And the Andes count time as a turning over, pachakuti, so even the conquest is not the end: Inkarr\u00ed, the buried head of the Inca, is still growing back.',
	cover: { src: pic('sacsayhuaman'), title: 'The walls of Sacsayhuam\u00e1n above Cusco', credit: 'Inca stonework, 15th century, Sacsayhuam\u00e1n, Cusco; panorama by Diego Delso, 2015, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'Tiers of huge, tightly fitted grey stone walls along a dry hillside under a deep blue sky, with two people small at their foot.', t: 9.3 },
	picturesTitle: 'Inca weaving, cords and stone, and an Andean chronicler\u2019s drawings',
	pictures: [
		{ src: pic('isla-del-sol'), title: 'Lake Titicaca from the Island of the Sun, above the Inca ruins of Pilko Kaina', credit: 'Island of the Sun, Bolivia; photo Steve Bennett, 2008, via Wikimedia Commons', licence: 'CC BY-SA 3.0', kind: 'place', alt: 'A steep, scrubby slope runs down to deep blue water, with a small round island offshore and the low stone walls of an Inca building near the shore.', t: 2.4 },
		{ src: pic('guaman-pachacuti'), title: 'Pachacuti, as an Andean chronicler drew him in 1615', credit: 'Felipe Guaman Poma de Ayala, El primer nueva cor\u00f3nica y buen gobierno, 1615, a colonial-era drawing (Royal Danish Library, Copenhagen), via Wikimedia Commons', licence: 'Public domain', kind: 'art', alt: 'A pen drawing of an Inca ruler striding forward with a sling raised and a shield held up, in a patterned tunic, under a heading naming him the ninth Inca.', t: 8.9 },
		{ src: pic('star-tunic'), title: 'A tunic of eight-pointed stars', credit: 'Inca tunic, camelid fibre and cotton, 1460\u20131540 (Metropolitan Museum of Art, New York)', licence: 'CC0', kind: 'art', alt: 'A woven tunic hung on a pole, in red, gold and green, covered in a grid of small squares with eight-pointed stars.', t: 9.4 },
		{ src: pic('khipu'), title: 'A khipu, the knotted cords the empire kept its records on', credit: 'Inca khipu, cotton, c. 1400\u20131532 (Cleveland Museum of Art, 1940.469)', licence: 'CC0', kind: 'art', alt: 'Dozens of dark cords fan out from a main cord, knotted at different heights, with a few longer cords looping above.', t: 9.6 }
	]
};
