import type { Universe } from '../types';

/*
 * Aztec (Mexica) myth, from the two lords above the heavens to the fall of
 * Tenochtitlan and the end of the Fifth Sun foretold. Reader-facing text
 * tells the story only; `sources` and `released` keep it checkable.
 *
 * Almost everything written down comes after the conquest of 1521: pictorial
 * books painted by Nahua artists under Spanish rule, and Nahuatl and Spanish
 * texts gathered by friars and their Nahua pupils. Only a few ritual books
 * from before it survive (the Codex Borgia group, the Fej\u00e9rv\u00e1ry-Mayer).
 * The tellings differ on the order of the suns, on who the creators were
 * and on Huitzilopochtli\u2019s birth; where they part, the note says so.
 *
 * The myths give order, not dates, and no years are invented for them. t is
 * a position in story order, one unit per age:
 *   0\u20131  the two lords                  6\u20137   out of Aztlan
 *   1\u20132  the earth torn apart           7\u20138   Coatepec
 *   2\u20133  the four suns                  8\u20139   Tenochtitlan founded
 *   3\u20134  bones from Mictlan             9\u201310  the Mexica empire
 *   4\u20135  the Fifth Sun                  10\u201311 the Spanish conquest
 *   5\u20136  Quetzalcoatl at Tollan          11\u201312 the end foretold
 * From the founding of Tenochtitlan (1325 by the chronicles) the story runs
 * into recorded history; the era notes give those years, and t stays an
 * order position throughout.
 */
const AGE_NAMES = [
	'The two lords',
	'The earth torn apart',
	'The four suns',
	'Bones from Mictlan',
	'The Fifth Sun',
	'Quetzalcoatl at Tollan',
	'Out of Aztlan',
	'Coatepec',
	'Tenochtitlan founded',
	'The Mexica empire',
	'The Spanish conquest',
	'The end foretold'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(11, Math.floor(t)))];
const pic = (file: string) => `/arc/aztec/${file}.webp`;

export const aztec: Universe = {
	id: 'aztec',
	name: 'Aztec mythology',
	kicker: 'Four suns destroyed, a fifth set moving by sacrifice, and a people led by their god to an eagle on a cactus',
	nature: 'The myths of the Mexica and their Nahua neighbours in central Mexico: creation in a series of suns, gods who die to keep the world moving, and a migration legend that runs into recorded history. Most of it was written down after the Spanish conquest, and the tellings differ. They give order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#4fb38a', deep: '#0f2419', glow: '#ef6a4f' },
	mark: 'steps',
	sources: {
		legend: { label: 'Legend of the Suns (Leyenda de los Soles, 1558), in Codex Chimalpopoca, trans. John Bierhorst, History and Mythology of the Aztecs (Arizona, 1992)' },
		cuauhtitlan: { label: 'Annals of Cuauhtitlan (c. 1570), in Codex Chimalpopoca, trans. John Bierhorst (Arizona, 1992)' },
		hmp: { label: 'Historia de los mexicanos por sus pinturas (c. 1535), in \u00c1ngel Mar\u00eda Garibay, ed., Teogon\u00eda e historia de los mexicanos (Porr\u00faa, 1965)' },
		histoyre: { label: 'Histoyre du Mechique (c. 1543, French translation by Andr\u00e9 Thevet of a lost Spanish text), in Garibay, Teogon\u00eda e historia de los mexicanos (1965)' },
		florentine: { label: 'Bernardino de Sahag\u00fan and Nahua scholars, General History of the Things of New Spain (Florentine Codex, 1577), trans. Arthur J.O. Anderson and Charles E. Dibble (Utah, 1950\u20131982)', url: 'https://florentinecodex.getty.edu/' },
		duran: { label: 'Diego Dur\u00e1n, The History of the Indies of New Spain (c. 1581), trans. Doris Heyden (Oklahoma, 1994)' },
		mexicayotl: { label: 'Hernando Alvarado Tezoz\u00f3moc (attrib.), Cr\u00f3nica Mexicayotl (c. 1609), trans. Adri\u00e1n Le\u00f3n (UNAM, 1949)' },
		boturini: { label: 'Codex Boturini (Tira de la Peregrinaci\u00f3n, c. 1530\u20131541), Museo Nacional de Antropolog\u00eda, Mexico City', url: 'https://en.wikipedia.org/wiki/Codex_Boturini' },
		mendoza: { label: 'Codex Mendoza (c. 1541), Bodleian Library MS. Arch. Selden. A. 1; ed. Frances F. Berdan and Patricia Rieff Anawalt (California, 1992)', url: 'https://digital.bodleian.ox.ac.uk/objects/2fea788e-2aa2-4f08-b6d9-648c00486220/' },
		borgia: { label: 'Codex Borgia (before 1521), Vatican Library, Borg. mess. 1', url: 'https://en.wikipedia.org/wiki/Codex_Borgia' },
		fejervary: { label: 'Codex Fej\u00e9rv\u00e1ry-Mayer (before 1521), World Museum, National Museums Liverpool, M12014', url: 'https://en.wikipedia.org/wiki/Codex_Fej%C3%A9rv%C3%A1ry-Mayer' },
		miller: { label: 'Mary Miller and Karl Taube, An Illustrated Dictionary of the Gods and Symbols of Ancient Mexico and the Maya (Thames & Hudson, 1993)' },
		maffie: { label: 'James Maffie, Aztec Philosophy: Understanding a World in Motion (Colorado, 2014)' },
		lopezaustin: { label: 'Alfredo L\u00f3pez Austin, The Human Body and Ideology: Concepts of the Ancient Nahuas (Utah, 1988)' },
		townsend: { label: 'Camilla Townsend, Fifth Sun: A New History of the Aztecs (Oxford, 2019)' },
		matos: { label: 'Eduardo Matos Moctezuma, The Great Temple of the Aztecs (Thames & Hudson, 1988)' },
		hernan: { label: 'Hern\u00e1n (Dopamine / Onza for Amazon Prime Video and TV Azteca, 2019)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'lords', name: 'The two lords', start: 0, end: 1, span: 'Above the thirteen heavens', status: 'canon', src: 'hmp', note: 'In the highest heaven live a lord and lady of sustenance, a pair who are also one, later called Ometeotl, the two-god. They have four sons, the red and black Tezcatlipocas, Quetzalcoatl and Huitzilopochtli, who make fire, the first man and woman, the calendar, the dead\u2019s land and the waters.' },
		{ id: 'earth', name: 'The earth torn apart', start: 1, end: 2, span: 'Tlaltecuhtli', status: 'canon', src: 'histoyre', note: 'A great monster, Tlaltecuhtli, swims in the first waters with mouths at every joint. Quetzalcoatl and Tezcatlipoca turn into serpents and tear her in two: one half becomes the earth, the other the sky. The gods make plants grow from her body, and she cries at night for hearts to eat.' },
		{ id: 'suns', name: 'The four suns', start: 2, end: 3, span: '4 Jaguar, 4 Wind, 4 Rain, 4 Water', status: 'canon', src: 'legend', key: true, note: 'Four worlds, each a sun, each destroyed. In 4 Jaguar giants are eaten by jaguars; in 4 Wind a wind sweeps people away and they become monkeys; in 4 Rain fire rains down and they become birds; in 4 Water a flood turns them to fish. The gods rule in turn and overthrow each other. One telling puts the water age first.' },
		{ id: 'mictlan', name: 'Bones from Mictlan', start: 3, end: 4, span: 'New people, and maize', status: 'canon', src: 'legend', note: 'Quetzalcoatl goes down to Mictlan, the land of the dead, to fetch the bones of the drowned people. Its lord sets him tricks; he escapes but drops the bones, which break. Cihuacoatl grinds them, the gods bleed on them, and people are born. An ant shows him the maize hidden in Food Mountain.' },
		{ id: 'fifth', name: 'The Fifth Sun', start: 4, end: 5, span: '4 Movement, at Teotihuacan', status: 'canon', src: 'florentine', key: true, note: 'In the dark the gods gather at Teotihuacan to choose a new sun. Proud Tecuciztecatl balks at the fire; humble, scab-covered Nanahuatzin leaps in and rises as the sun, and Tecuciztecatl follows as the moon. The sun will not move until the gods give their own lives, and the wind blows it on its way.' },
		{ id: 'tollan', name: 'Quetzalcoatl at Tollan', start: 5, end: 6, span: 'The Toltecs', status: 'canon', src: 'cuauhtitlan', note: 'At Tollan the priest-king Topiltzin Quetzalcoatl rules a rich, skilled people and offers no human hearts. Tezcatlipoca shows him his aged face in a mirror and makes him drunk on pulque. Shamed, he leaves for the east; in one telling he burns himself by the sea and rises as the morning star.' },
		{ id: 'aztlan', name: 'Out of Aztlan', start: 6, end: 7, span: 'The migration', status: 'canon', src: 'boturini', note: 'The Mexica live on an island called Aztlan, a place of herons, and come out of Chicomoztoc, the seven caves. Their god Huitzilopochtli, carried as a bundle by four priests, tells them to leave and promises them a land of their own. They wander for generations. The chronicles give the departure dates in the 11th and 12th centuries, and do not agree.' },
		{ id: 'coatepec', name: 'Coatepec', start: 7, end: 8, span: 'Serpent Mountain', status: 'canon', src: 'florentine', key: true, note: 'On Coatepec, Coatlicue, sweeping, tucks a ball of feathers into her waist and finds herself pregnant. Her daughter Coyolxauhqui and her four hundred sons climb the mountain to kill her. Huitzilopochtli is born fully armed, beheads his sister and throws her body down the slope, and scatters his brothers. In another telling the quarrel is over whether to stay or move on.' },
		{ id: 'tenochtitlan', name: 'Tenochtitlan founded', start: 8, end: 9, span: '1325, by the chronicles', status: 'canon', src: 'mendoza', key: true, note: 'Driven out of Chapultepec, the Mexica come to the reeds of Lake Texcoco. Where the heart of Huitzilopochtli\u2019s enemy Copil was thrown, a cactus has grown, and on it an eagle perches. There they build Tenochtitlan. The chronicles give the year 2 House, 1325: here the myth meets recorded history.' },
		{ id: 'empire', name: 'The Mexica empire', start: 9, end: 10, span: '1428\u20131519', status: 'canon', src: 'duran', note: 'In 1428 Tenochtitlan, Texcoco and Tlacopan break Azcapotzalco and rule the valley together. The Great Temple rises with shrines to Huitzilopochtli and Tlaloc, built over Coatepec remade in stone. Captives from war feed the sun. Every 52 years all fires are put out and a new one drilled, last in 1507.' },
		{ id: 'conquest', name: 'The Spanish conquest', start: 10, end: 11, span: '1519\u20131521', status: 'canon', src: 'florentine', note: 'Spaniards land on the coast in 1519 and march inland with Tlaxcalan allies. Moctezuma receives them, is made their prisoner and dies in 1520. Smallpox follows, then a siege, and Tenochtitlan falls on 13 August 1521. That Moctezuma took Cort\u00e9s for the returning Quetzalcoatl is a story told only after the conquest.' },
		{ id: 'end', name: 'The end foretold', start: 11, end: 12, span: 'The fall of the Fifth Sun', status: 'canon', src: 'legend', note: 'The Fifth Sun, 4 Movement, will end as the others did, in earthquakes; the star-demons, the tzitzimime, will come down and eat the people. Every 52 years the people watched in fear that the new fire would not catch. It is foretold, never told as an event.' }
	],
	sagas: [
		{ id: 'suns', name: 'The five suns', start: 2, end: 5, status: 'canon', src: 'legend' },
		{ id: 'quetzalcoatl', name: 'The Quetzalcoatl cycle', start: 3.2, end: 5.95, status: 'canon', src: 'cuauhtitlan' },
		{ id: 'migration', name: 'The migration', start: 6, end: 8.6, status: 'canon', src: 'boturini' },
		{ id: 'conquest', name: 'The fall of Tenochtitlan', start: 10, end: 10.95, status: 'canon', src: 'florentine' }
	],
	works: [
		// Ritual books painted before the conquest
		{ id: 'borgia', title: 'Codex Borgia', kind: 'scripture', start: 0.4, end: 4.9, released: 1500, releasedLabel: 'before 1521', releasedStatus: 'estimate', status: 'canon', src: 'borgia', note: 'A painted book of the 260-day count and its gods, folded like a screen, from the Puebla\u2013Tlaxcala region; in its centre a journey of Venus through the underworld.' },
		{ id: 'fejervary', title: 'Codex Fej\u00e9rv\u00e1ry-Mayer', kind: 'scripture', start: 0.4, end: 2.9, released: 1500, releasedLabel: 'before 1521', releasedStatus: 'estimate', status: 'canon', src: 'fejervary', note: 'A ritual calendar whose first page lays out the world as four quarters, each with its tree, bird and gods, round the fire god at the centre.' },

		// Painted and written after it
		{ id: 'boturini', title: 'Codex Boturini (Tira de la Peregrinaci\u00f3n)', kind: 'book', start: 6, end: 8.3, released: 1535, releasedLabel: 'c. 1530\u20131541', releasedStatus: 'estimate', saga: 'migration', status: 'canon', src: 'boturini', note: 'A long strip of bark paper: the Mexica leave Aztlan by canoe and walk on, year by year, footprint by footprint, their god on a priest\u2019s back.' },
		{ id: 'hmp', title: 'Historia de los mexicanos por sus pinturas', kind: 'book', start: 0, end: 6.9, released: 1535, releasedLabel: 'c. 1535', releasedStatus: 'estimate', status: 'canon', src: 'hmp', note: 'The two lords and their four sons, the making of the world and the suns, read from painted books into Spanish.' },
		{ id: 'mendoza', title: 'Codex Mendoza', kind: 'book', start: 8, end: 10.2, released: 1541, releasedLabel: 'c. 1541', releasedStatus: 'estimate', status: 'canon', src: 'mendoza', note: 'Made for the viceroy: the founding of Tenochtitlan, the conquests of each ruler, the tribute, and the life of a Mexica from birth.' },
		{ id: 'histoyre', title: 'Histoyre du Mechique', kind: 'book', start: 1, end: 5.9, released: 1543, releasedLabel: 'c. 1543', releasedStatus: 'estimate', status: 'canon', src: 'histoyre', note: 'Tells how Quetzalcoatl and Tezcatlipoca tore the earth monster in two.' },
		{ id: 'legend', title: 'Legend of the Suns', kind: 'book', start: 2, end: 5.9, released: 1558, saga: 'suns', status: 'canon', src: 'legend', note: 'A Nahuatl text: the four suns and their ends, the bones from Mictlan, the finding of maize and the birth of the Fifth Sun.' },
		{ id: 'cuauhtitlan', title: 'Annals of Cuauhtitlan', kind: 'book', start: 5, end: 9.9, released: 1570, releasedLabel: 'c. 1570', releasedStatus: 'estimate', saga: 'quetzalcoatl', status: 'canon', src: 'cuauhtitlan', note: 'Year-by-year Nahuatl annals; the fullest telling of Topiltzin Quetzalcoatl at Tollan and his end as the morning star.' },
		{ id: 'florentine', title: 'Florentine Codex', kind: 'book', start: 4, end: 10.95, released: 1577, releasedLabel: '1575\u20131577', status: 'canon', src: 'florentine', note: 'Twelve books in Nahuatl and Spanish, written by Nahua scholars with Sahag\u00fan: the gods, the birth of the sun, Coatepec, and the conquest told from the Mexica side.' },
		{ id: 'duran', title: 'Dur\u00e1n, History of the Indies of New Spain', kind: 'book', start: 6, end: 10.95, released: 1581, releasedLabel: 'c. 1581', releasedStatus: 'estimate', status: 'canon', src: 'duran', note: 'The migration, the founding and the reigns, from Nahua histories now lost; Moctezuma I sends envoys back to Aztlan to find Coatlicue.' },
		{ id: 'mexicayotl', title: 'Cr\u00f3nica Mexicayotl', kind: 'book', start: 6, end: 9.9, released: 1609, releasedLabel: 'c. 1609', releasedStatus: 'estimate', saga: 'migration', status: 'canon', src: 'mexicayotl', note: 'A Nahuatl chronicle of the Mexica rulers, from Aztlan through Copil\u2019s heart and the eagle on the cactus.' },

		// Adaptation
		{ id: 'hernan', title: 'Hern\u00e1n', kind: 'series', start: 10, end: 10.95, released: 2019, saga: 'conquest', status: 'adaptation', src: 'hernan', note: 'A television drama of the conquest, from the landing to the fall, told from several sides.' }
	],
	characters: [
		{
			id: 'quetzalcoatl', name: 'Quetzalcoatl',
			blurb: 'The feathered serpent: wind, priest, maker of people, and the king who left.',
			points: [
				{ t: 0.5, f: 0.4, label: 'Born one of the four sons of the two lords' },
				{ t: 1.5, f: 0.6, label: 'As a serpent, tears the earth monster in two with Tezcatlipoca', meet: 'earth', turn: true },
				{ t: 2.3, f: 0.2, label: 'Strikes Tezcatlipoca out of the first sun', meet: 'first' },
				{ t: 2.45, f: 0.6, label: 'Rules the second sun, 4 Wind' },
				{ t: 2.55, f: -0.6, label: 'Kicked down by Tezcatlipoca; a wind sweeps his people away', meet: 'second' },
				{ t: 2.85, f: 0.2, label: 'Rains fire on Tlaloc\u2019s sun', meet: 'third' },
				{ t: 3.3, f: -0.7, label: 'Tricked in Mictlan, falls, and the bones of the dead shatter', meet: 'bones', turn: true },
				{ t: 3.6, f: 0.8, label: 'Bleeds on the ground bones; new people are born', turn: true },
				{ t: 3.8, f: 0.6, label: 'As an ant, carries maize out of Food Mountain' },
				{ t: 4.8, f: 0.5, label: 'As the wind, blows the Fifth Sun into motion', meet: 'move' },
				{ t: 5.2, f: 0.9, label: 'Priest-king of Tollan' },
				{ t: 5.5, f: -0.8, label: 'Sees his old face in Tezcatlipoca\u2019s mirror, drinks pulque, and is shamed', meet: 'tollan', turn: true },
				{ t: 5.85, f: -0.2, label: 'Leaves for the east; in one telling rises as the morning star' },
				{ t: 10.2, f: -0.3, label: 'After the conquest, said to have been mistaken for Cort\u00e9s', meet: 'coast' }
			]
		},
		{
			id: 'tezcatlipoca', name: 'Tezcatlipoca',
			blurb: 'Smoking Mirror: night, fate and strife, who gives and takes away.',
			points: [
				{ t: 0.5, f: 0.4, label: 'Born the black Tezcatlipoca, second son of the two lords' },
				{ t: 1.5, f: 0.4, label: 'Tears the earth monster in two; she bites off his foot', meet: 'earth', turn: true },
				{ t: 2.1, f: 0.8, label: 'Rules the first sun, 4 Jaguar' },
				{ t: 2.3, f: -0.5, label: 'Struck down by Quetzalcoatl; as a jaguar, eats the giants', meet: 'first', turn: true },
				{ t: 2.55, f: 0.6, label: 'Kicks Quetzalcoatl out of the second sun', meet: 'second' },
				{ t: 2.65, f: 0.5, label: 'In one telling, carries off Tlaloc\u2019s wife Xochiquetzal', meet: 'xochi' },
				{ t: 2.95, f: 0.5, label: 'After the flood, raises the sky with Quetzalcoatl as two great trees' },
				{ t: 5.5, f: 0.8, label: 'Brings down Quetzalcoatl at Tollan with a mirror and pulque', meet: 'tollan', turn: true },
				{ t: 9.4, f: 0.7, label: 'Honoured at Toxcatl: a young man lives a year as him, then dies' },
				{ t: 10.4, f: -0.7, label: 'Spaniards massacre the dancers at his feast of Toxcatl', meet: 'toxcatl', turn: true }
			]
		},
		{
			id: 'tlaloc', name: 'Tlaloc',
			blurb: 'The rain god of the mountains, who gives maize and sends hail, flood and lightning.',
			points: [
				{ t: 0.7, f: 0.3, label: 'Made by the four sons as lord of the waters' },
				{ t: 2.7, f: 0.7, label: 'Rules the third sun, 4 Rain', turn: true },
				{ t: 2.75, f: -0.3, label: 'Loses his wife Xochiquetzal to Tezcatlipoca', meet: 'xochi' },
				{ t: 2.85, f: -0.7, label: 'Quetzalcoatl rains fire and ends his sun; people become birds', meet: 'third', turn: true },
				{ t: 3.85, f: 0.5, label: 'His rain gods seize the maize broken out of Food Mountain' },
				{ t: 4.2, f: 0.4, label: 'His son Tecuciztecatl offers to become the sun', meet: 'fire' },
				{ t: 9.3, f: 0.9, label: 'Shares the Great Temple with Huitzilopochtli: his shrine blue, the other red', meet: 'temple', turn: true },
				{ t: 10.9, f: -0.7, label: 'The Great Temple is pulled down after the fall', meet: 'fall' }
			]
		},
		{
			id: 'coatlicue', name: 'Coatlicue',
			blurb: 'Serpent Skirt, the earth mother of Coatepec, who conceives from a ball of feathers.',
			points: [
				{ t: 7.1, f: 0.3, label: 'Sweeping on Coatepec, tucks a ball of feathers into her waist and conceives', meet: 'conceive', turn: true },
				{ t: 7.3, f: -0.9, label: 'Her daughter and four hundred sons climb the mountain to kill her', meet: 'plot' },
				{ t: 7.5, f: 0.7, label: 'Her son is born fully armed as they reach the top', meet: 'birth', turn: true },
				{ t: 9.2, f: -0.3, label: 'Found by Moctezuma I\u2019s envoys, old and still mourning her son, who has never come back' },
				{ t: 9.5, f: 0.5, label: 'Her great stone image stands in the sacred precinct' },
				{ t: 10.9, f: -0.6, label: 'Her image is buried after the fall', meet: 'fall' }
			]
		},
		{
			id: 'huitzilopochtli', name: 'Huitzilopochtli',
			short: 'Huitzilopochtli',
			blurb: 'Hummingbird of the South: the sun at war, the Mexica\u2019s own god, who led them to their island.',
			points: [
				{ t: 0.5, f: 0.2, label: 'In one telling, the youngest son of the two lords, born bones without flesh' },
				{ t: 6.1, f: 0.6, label: 'Speaks from his bundle and leads the Mexica out of Aztlan', meet: 'aztlan', turn: true },
				{ t: 6.8, f: 0.4, label: 'Leaves his sister Malinalxochitl behind as they sleep' },
				{ t: 7.5, f: 1, label: 'Born armed with the fire serpent; beheads Coyolxauhqui', meet: 'birth', turn: true },
				{ t: 7.6, f: 0.8, label: 'Chases the four hundred Southerners from the mountain' },
				{ t: 8.2, f: 0.4, label: 'His nephew Copil attacks; Copil\u2019s heart is thrown into the lake', meet: 'copil' },
				{ t: 8.5, f: 0.9, label: 'An eagle on a cactus where the heart fell: the city founded', meet: 'found', turn: true },
				{ t: 9.3, f: 1, label: 'His red shrine tops the Great Temple; war captives feed him', meet: 'temple' },
				{ t: 10.9, f: -1, label: 'His temple falls with the city', meet: 'fall', turn: true }
			]
		},
		{
			id: 'moctezuma', name: 'Moctezuma II',
			short: 'Moctezuma',
			blurb: 'The ninth ruler of Tenochtitlan, at the height of its power, and its captive.',
			points: [
				{ t: 9.8, f: 0.8, label: 'Becomes ruler of Tenochtitlan, 1502' },
				{ t: 9.9, f: 0.9, label: 'The new fire is drilled in his reign, 1507' },
				{ t: 10.05, f: -0.3, label: 'Omens: a comet, a temple burning, a weeping woman at night' },
				{ t: 10.2, f: 0.1, label: 'Sends gifts to the strangers on the coast, 1519', meet: 'coast' },
				{ t: 10.3, f: -0.5, label: 'Meets Cort\u00e9s on the causeway; soon held prisoner', turn: true },
				{ t: 10.4, f: -0.7, label: 'His nobles are cut down at Toxcatl', meet: 'toxcatl' },
				{ t: 10.5, f: -1, label: 'Dies in June 1520; each side blames the other', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.4, label: 'The two lords of the highest heaven have four sons', status: 'reading' },
		{ beat: 'creation', t: 1.5, label: 'Earth and sky made from the torn earth monster', status: 'reading' },
		{ beat: 'golden-age', t: 2.1, label: 'The first sun, of giants', status: 'reading' },
		{ beat: 'betrayal', t: 2.55, label: 'Brother gods overthrow each other\u2019s suns', status: 'reading' },
		{ beat: 'fall', t: 2.9, label: 'The fourth sun drowns; people become fish', status: 'reading' },
		{ beat: 'descent', t: 3.3, label: 'Quetzalcoatl goes down to Mictlan for the bones', who: 'quetzalcoatl', status: 'reading' },
		{ beat: 'hubris', t: 4.3, label: 'Proud Tecuciztecatl balks at the fire', status: 'reading' },
		{ beat: 'sacrifice', t: 4.4, label: 'Nanahuatzin leaps into the fire and becomes the sun', status: 'reading' },
		{ beat: 'sacrifice', t: 4.8, label: 'The gods die so the sun will move', status: 'reading' },
		{ beat: 'temptation', t: 5.5, label: 'Tezcatlipoca\u2019s mirror and pulque', who: 'quetzalcoatl', status: 'reading' },
		{ beat: 'fading', t: 5.85, label: 'Quetzalcoatl leaves Tollan for the east', status: 'reading' },
		{ beat: 'call', t: 6.1, label: 'Huitzilopochtli tells the Mexica to leave Aztlan', status: 'reading' },
		{ beat: 'exile', t: 6.5, label: 'Generations of wandering, despised by settled peoples', status: 'reading' },
		{ beat: 'hidden-heir', t: 7.2, label: 'The unborn god in Coatlicue\u2019s womb', who: 'huitzilopochtli', status: 'reading' },
		{ beat: 'betrayal', t: 7.3, label: 'Coyolxauhqui leads her brothers against their mother', status: 'reading' },
		{ beat: 'turn', t: 7.5, label: 'Huitzilopochtli born fully armed at the last moment', status: 'reading' },
		{ beat: 'restoration', t: 8.5, label: 'The eagle on the cactus: the promised place found', status: 'reading' },
		{ beat: 'golden-age', t: 9.3, label: 'Tenochtitlan rules the valley', status: 'reading' },
		{ beat: 'fall', t: 10.9, label: 'Tenochtitlan falls, 13 August 1521', status: 'reading' },
		{ beat: 'ending', t: 11.5, label: 'The Fifth Sun will end in earthquakes', status: 'reading' }
	],
	forces: {
		energy: { name: 'Teotl', gloss: 'The sacred power that runs through everything, always moving and changing. A god, a temple, a mountain or a person full of it is teotl; the gods are its faces more than its owners.', src: 'maffie' },
		divine: { name: 'Ometeotl, the two-god', gloss: 'Many gods, none all-powerful, who die and are reborn. Above them is a creator pair, lord and lady of sustenance, who are also one, the two-god Ometeotl. How far this pair was one god is argued over; the gods who act in the stories are their sons.', src: 'hmp' },
		concepts: [
			{ name: 'Tonalli', gloss: 'A heat and fate a person gets from the sun at birth, carried in the head and the hair, and named by the day of birth. It can be lost in fright and must be guarded.', src: 'lopezaustin' },
			{ name: 'Sacrifice as debt', gloss: 'The gods died to make the sun move and bled to make people. People repay the debt with their own blood and with captives\u2019 hearts, so that the sun keeps moving and the rain keeps falling.', src: 'florentine' },
			{ name: 'The suns', gloss: 'The world has been made and destroyed four times. This is the fifth, and it too will end; each age is named by a day of the calendar.', src: 'legend' },
			{ name: 'The binding of the years', gloss: 'Every 52 years the two calendars come back into step. All fires are put out, and a new fire drilled on a captive\u2019s chest decides whether the world goes on.', src: 'florentine' }
		]
	},
	lineage: {
		title: 'The two lords, their sons, and the house of Coatepec',
		people: [
			{ id: 'lord', name: 'Tonacatecuhtli', partners: ['lady'] },
			{ id: 'lady', name: 'Tonacacihuatl' },
			{ id: 'xipe', name: 'Red Tezcatlipoca (Xipe Totec)', parents: ['lord', 'lady'] },
			{ id: 'tezcatlipoca', name: 'Tezcatlipoca', parents: ['lord', 'lady'], character: 'tezcatlipoca' },
			{ id: 'mixcoatl', name: 'Mixcoatl', partners: ['chimalman'] },
			{ id: 'chimalman', name: 'Chimalman' },
			{ id: 'quetzalcoatl', name: 'Quetzalcoatl', parents: ['lord', 'lady'], alt: { parents: ['mixcoatl', 'chimalman'], who: 'As Topiltzin of Tollan' }, character: 'quetzalcoatl' },
			{ id: 'coatlicue', name: 'Coatlicue', character: 'coatlicue' },
			{ id: 'huitzilopochtli', name: 'Huitzilopochtli', parents: ['coatlicue'], alt: { parents: ['lord', 'lady'], who: 'Another telling: the youngest of the four sons' }, character: 'huitzilopochtli' },
			{ id: 'coyolxauhqui', name: 'Coyolxauhqui', parents: ['coatlicue'] },
			{ id: 'centzon', name: 'The four hundred Southerners', parents: ['coatlicue'] },
			{ id: 'tlaloc', name: 'Tlaloc', partners: ['chalchiuhtlicue'], character: 'tlaloc' },
			{ id: 'chalchiuhtlicue', name: 'Chalchiuhtlicue' },
			{ id: 'tecuciztecatl', name: 'Tecuciztecatl, the moon', parents: ['tlaloc', 'chalchiuhtlicue'] }
		]
	},
	cyclic: true,
	misfit:
		'The world here is not made once but four times over, and each time destroyed; the fall comes before the hero, again and again. The great sacrifice is not one hero\u2019s but the gods\u2019 own, and it puts the people in a debt they must keep paying. The migration legend runs straight into recorded history, so restoration is a founding, the eagle on the cactus, not a return; and the real fall, in 1521, comes from outside the myth. Almost all of it was written down after that fall, by Nahua artists and scholars working for friars, and the end, of the Fifth Sun, is only foretold.',
	cover: { src: pic('borbonicus-first-couple'), title: 'Oxomoco and Cipactonal, the first man and woman, casting lots, beside Quetzalcoatl and Tezcatlipoca', credit: 'Codex Borbonicus, pp. 21\u201322, Nahua painters, central Mexico, early 16th century (Biblioth\u00e8que de l\u2019Assembl\u00e9e nationale, Paris), via Wikimedia Commons', licence: 'Public domain', kind: 'art', alt: 'Two painted pages of a ritual book: on the left an old man and an old woman sit in a framed red box casting maize kernels; on the right two feathered gods face each other; rows of day signs and small gods border both pages.', t: 0.7 },
	picturesTitle: 'Mexica stone and painted books',
	pictures: [
		{ src: pic('borgia-quetzalcoatl-mictlan'), title: 'Quetzalcoatl as wind, back to back with the lord of the dead', credit: 'Codex Borgia, p. 56, central Mexico, before 1521 (Vatican Library), via Wikimedia Commons', licence: 'Public domain', kind: 'art', alt: 'A painted page: a beaked wind god in black and red and a skeletal god of death sit back to back, joined at the spine, above a crouching earth monster, with day signs down both sides.', t: 3.3 },
		{ src: pic('boturini-aztlan'), title: 'The god-bearers set out, with Huitzilopochtli on their backs', credit: 'Codex Boturini (Tira de la Peregrinaci\u00f3n), folio 2, Nahua painter, c. 1530\u20131541, painted after the conquest (Museo Nacional de Antropolog\u00eda, Mexico City), via Wikimedia Commons', licence: 'Public domain', kind: 'art', alt: 'Black ink on bark paper: four men with bundles on their backs walk in file along a line of footprints; on the left, eight seated men, each beside a house and a name sign, the peoples who travel with them.', t: 6.2 },
		{ src: pic('coyolxauhqui-stone'), title: 'Coyolxauhqui, beheaded and broken at the foot of Coatepec', credit: 'Coyolxauhqui Stone, Mexica, c. 1473, found at the foot of the Great Temple in 1978 (Museo del Templo Mayor, Mexico City); photo Dennis G. Jarvis, 2007', licence: 'CC BY-SA 2.0', kind: 'art', alt: 'A huge round stone carved in low relief with the dismembered body of a goddess, her limbs cut off, wearing bells on her cheeks and a serpent belt.', t: 7.55 },
		{ src: pic('mendoza-founding'), title: 'The founding of Tenochtitlan: an eagle on a cactus on a rock in the lake', credit: 'Codex Mendoza, folio 2r, Nahua painters, c. 1541, made under Spanish rule (Bodleian Library, Oxford), via Wikimedia Commons', licence: 'Public domain', kind: 'art', alt: 'A painted page: an eagle stands on a fruiting cactus growing from a rock, in a square of blue water crossed by two canals, with ten seated leaders, reeds and a skull rack round it; below, two warriors conquer two towns, and a border of year signs runs round the edge.', t: 8.5 },
		{ src: pic('tlaloc-vessel'), title: 'Tlaloc, from the Great Temple', credit: 'Painted ceramic vessel with the face of Tlaloc, Mexica, 15th century, found in the Great Temple (Museo del Templo Mayor, Mexico City); photo Ivanpares, 2012', licence: 'CC BY-SA 4.0', kind: 'art', alt: 'A painted ceramic jar in a museum case, shaped as the rain god\u2019s face: ringed goggle eyes, long fangs and a crown of points.', t: 9.3 }
	]
};
