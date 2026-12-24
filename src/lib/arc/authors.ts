import type { Author } from './types';

/**
 * The primary author of each universe, keyed by universe id.
 * Pictures are public domain or openly licensed (Wikimedia Commons), cropped
 * to 480px squares under static/arc/authors/.
 */
export const AUTHORS: Record<string, Author> = {
	egyptian: {
		name: 'Unknown',
		role: 'No single author: told by priests and scribes over three thousand years',
		unknown: true,
		src: '/arc/authors/egyptian.webp',
		alt: 'The burial chamber of the pyramid of Unas at Saqqara, its gable wall covered in columns of hieroglyphs',
		credit: 'Photo: Vincent Brown, CC BY 2.0, via Wikimedia Commons'
	},
	greek: {
		name: 'Homer',
		role: 'Traditional author of the Iliad and the Odyssey. Hesiod and, later, Ovid tell much of the rest',
		imagined: true,
		src: '/arc/authors/greek.webp',
		alt: 'Marble bust of Homer: an old, blind, bearded man with curling hair',
		credit: 'Bust of Homer, Roman copy of a Hellenistic original, British Museum. Photo: public domain, via Wikimedia Commons'
	},
	norse: {
		name: 'Snorri Sturluson',
		role: 'Compiler of the Prose Edda and Heimskringla',
		imagined: true,
		src: '/arc/authors/norse.webp',
		alt: 'Ink drawing of Snorri Sturluson, bald and bearded, seated with a book in a hall hung with shields',
		credit: 'Christian Krohg, illustration for Heimskringla (1899), public domain, via Wikimedia Commons'
	},
	germanic: {
		name: 'Unknown',
		role: 'The Beowulf poet, and the singers of the Nibelung and Dietrich tales',
		unknown: true,
		src: '/arc/authors/germanic.webp',
		alt: 'The first page of Beowulf in the Nowell Codex, opening with the large word HWÆT',
		credit: 'Cotton MS Vitellius A XV, British Library, public domain, via Wikimedia Commons'
	},
	chinese: {
		name: 'Unknown',
		role: 'No single author: the myths come down in many books',
		unknown: true,
		src: '/arc/authors/chinese.webp',
		alt: 'Woodblock print of Nüwa as a woman’s head on a long coiled snake body, beside rocks',
		credit: 'Nüwa, from Jiang Yinghao’s illustrated Shanhaijing (Ming dynasty), public domain, via Wikimedia Commons'
	},
	japanese: {
		name: 'Ō no Yasumaro',
		role: 'Compiler of the Kojiki',
		imagined: true,
		src: '/arc/authors/japanese.webp',
		alt: 'Ink drawing of Ō no Yasumaro, bearded, in court cap and robes with round crests',
		credit: 'Kikuchi Yōsai, Zenken Kojitsu (19th century), public domain, via Wikimedia Commons'
	},
	bible: {
		name: 'Many authors',
		role: 'Written over a thousand years by many hands, most unnamed',
		unknown: true,
		src: '/arc/authors/bible.webp',
		alt: 'A page of the Codex Sinaiticus: four narrow columns of Greek capitals on parchment',
		credit: 'Codex Sinaiticus, Matthew 6, British Library, public domain, via Wikimedia Commons'
	},
	mahabharata: {
		name: 'Vyasa',
		role: 'Traditional author, who also appears in the story',
		imagined: true,
		src: '/arc/authors/mahabharata.webp',
		alt: 'Painting of the sage Vyasa in profile, with long dark hair, a beard and garlands',
		credit: 'The sage Vyasa and King Janamejaya, Paithan painting (late 19th century), British Museum, public domain, via Wikimedia Commons'
	},
	yoruba: {
		name: 'Unknown',
		role: 'No single author: kept by babalawo, priests and town historians',
		unknown: true,
		src: '/arc/authors/yoruba.webp',
		alt: 'A carved wooden head with a curved crest and scarified cheeks',
		credit: 'Yoruba Eshu figure, 1880\u20131920, Wellcome Collection, CC BY 4.0'
	},
	sundiata: {
		name: 'The griots (jeliw)',
		role: 'Hereditary griots of the Mande peoples, who tell the epic',
		unknown: true,
		src: '/arc/authors/sundiata.webp',
		alt: 'A great baobab tree in dry country',
		credit: 'A baobab holding griots\u2019 graves, Senegal. Photo: Ji-Elle, public domain, via Wikimedia Commons'
	},
	aztec: {
		name: 'Nahua tellers and painters',
		role: 'No single author: kept by priests, painters of the ritual books and the Mexica nobles',
		unknown: true,
		src: '/arc/authors/aztec.webp',
		alt: 'Two painted gods sit back to back, wind and death, in a ritual book',
		credit: 'Codex Borgia, page 56, Vatican Library, public domain'
	},
	inca: {
		name: 'Andean tellers and khipu keepers',
		role: 'No single author: kept in song, ritual and the knotted cords of the khipu',
		unknown: true,
		src: '/arc/authors/inca.webp',
		alt: 'Knotted cords of an Inca khipu',
		credit: 'Inca khipu, Cleveland Museum of Art 1940.469, CC0'
	},
	bone: {
		name: 'Jeff Smith',
		role: 'Wrote and drew Bone, 1991\u20132004',
		src: '/arc/authors/bone.webp',
		alt: 'Jeff Smith, with long grey hair, smiling at a panel microphone',
		credit: 'Photo: Kevin Paul, San Diego Comic-Con 2026, CC BY 4.0, via Wikimedia Commons'
	},
	kebranagast: {
		name: 'Yeshaq of Aksum',
		role: 'Named in the colophon among those who set it down in Ge\u2019ez, c. 1314\u20131322',
		imagined: true,
		src: '/arc/authors/kebranagast.webp',
		alt: 'Ethiopian painted panel: the crowned queen of Sheba and King Solomon exchanging a golden vessel',
		credit: 'Detail of an anonymous Ethiopian painting of the Queen of Sheba story, public domain, via Wikimedia Commons'
	},
	mwindo: {
		name: 'Candi Rureke',
		role: 'Nyanga bard whose 1956 performance is the best-known telling',
		src: '/arc/authors/mwindo.webp',
		alt: 'A carved wooden flywhisk handle with a kneeling figure and a plume of black hair',
		credit: 'Flywhisk, Central Africa, Cleveland Museum of Art 2010.435, CC0'
	},
	shahnameh: {
		name: 'Ferdowsi',
		role: 'Poet of the Shahnameh, finished in 1010. No likeness was made in his lifetime; pictured, a page of the poem',
		src: '/arc/authors/shahnameh.webp',
		alt: 'A page of Persian verse in ruled columns, with a blue heading in the middle',
		credit: 'Page from a Shahnameh, probably Isfahan, c. 1330\u201340, Metropolitan Museum of Art, public domain (CC0)'
	},
	samhan: {
		name: 'Heewon Ahn',
		role: 'Author'
	},
	arthurian: {
		name: 'Thomas Malory',
		role: 'Author of Le Morte d’Arthur, which gathered the tales into one story. No likeness survives'
	},
	tolkien: {
		name: 'J. R. R. Tolkien',
		role: 'Author',
		src: '/arc/authors/tolkien.webp',
		alt: 'Black-and-white studio portrait of J. R. R. Tolkien in his thirties',
		credit: 'Photo: unknown studio, c. 1925, public domain, via Wikimedia Commons'
	},
	narnia: {
		name: 'C. S. Lewis',
		role: 'Author',
		src: '/arc/authors/narnia.webp',
		alt: 'Black-and-white photo of C. S. Lewis lighting a pipe',
		credit: 'Photo: John S. Murray, c. 1957, from the dust jacket of Till We Have Faces, public domain, via Wikimedia Commons'
	},
	harrypotter: {
		name: 'J. K. Rowling',
		role: 'Author',
		src: '/arc/authors/harrypotter.webp',
		alt: 'J. K. Rowling smiling outdoors in 2010',
		credit: 'Photo: Daniel Ogren, CC BY 2.0, via Wikimedia Commons'
	},
	starwars: {
		name: 'George Lucas',
		role: 'Creator',
		src: '/arc/authors/starwars.webp',
		alt: 'George Lucas with white hair, beard and round glasses, 2009',
		credit: 'Photo: Nicolas Genin, CC BY-SA 2.0, via Wikimedia Commons'
	},
	avatar: {
		name: 'Michael Dante DiMartino and Bryan Konietzko',
		role: 'Creators. Pictured: Michael Dante DiMartino',
		src: '/arc/authors/avatar.webp',
		alt: 'Michael Dante DiMartino, bald and bespectacled, at San Diego Comic-Con, 2011',
		credit: 'Photo: Gage Skidmore, CC BY-SA 3.0, via Wikimedia Commons'
	},
	naruto: {
		name: 'Masashi Kishimoto',
		role: 'Creator'
	},
	onepiece: {
		name: 'Eiichiro Oda',
		role: 'Creator'
	},
	dragonball: {
		name: 'Akira Toriyama',
		role: 'Creator'
	},
	mcu: {
		name: 'Kevin Feige',
		role: 'Producer of every film. Stan Lee and Jack Kirby created most of the characters',
		src: '/arc/authors/mcu.webp',
		alt: 'Kevin Feige in an Avengers cap, speaking into a microphone',
		credit: 'Photo: Gage Skidmore, CC BY-SA 2.0, via Wikimedia Commons'
	}
};
