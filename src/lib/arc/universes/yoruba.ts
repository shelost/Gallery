import type { Universe } from '../types';

const pic = (file: string) => `/arc/yoruba/${file}.webp`;

/*
 * Yoruba myth, from Olodumare above the waters to the orisha carried across
 * the Atlantic. This is a living religion, practised today in Nigeria and
 * Benin and, as Santería, Candomblé and their kin, in the Americas; the page
 * treats it as it treats the Bible: the stories are told as its tellers tell
 * them, and nothing here judges them. There is no single telling. Who made
 * the land at Ife (Obatala or Oduduwa) differs by town and by teller, and
 * the page shows both. Reader-facing text tells the story only; `sources`
 * and `released` keep it checkable.
 *
 * The myths give order, not dates, and no years are invented. t is a
 * position in mythic order, one unit per age:
 *   0–1  before the land           5–6  the kingdoms go out
 *   1–2  the descent at Ife        6–7  Oyo and Shango
 *   2–3  the shaping of people     7–8  the orisha withdraw
 *   3–4  the orisha on earth       8–9  across the ocean
 *   4–5  Oduduwa's Ife
 * From Oduduwa's Ife on, myth runs into history: Ife's bronze and
 * terracotta heads date from about 1100 to 1450, Oyo-Ile was a real capital
 * abandoned about 1835, and the ages say so where they reach a recorded date.
 */
const AGE_NAMES = [
	'Before the land',
	'The descent at Ife',
	'The shaping of people',
	'The orisha on earth',
	'Oduduwa\u2019s Ife',
	'The kingdoms go out',
	'Oyo and Shango',
	'The orisha withdraw',
	'Across the ocean'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(8, Math.floor(t)))];

export const yoruba: Universe = {
	id: 'yoruba',
	name: 'Yoruba mythology',
	kicker: 'From the chain let down to the waters at Ife to the orisha who crossed the ocean',
	nature: 'The sacred stories of the Yoruba of Nigeria and Benin, a living religion: Olodumare, the orisha and the verses of Ifa, told by priests, diviners and town historians, with no single telling. They give order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#4fbf8a', deep: '#0f2a20', glow: '#ffb38a' },
	mark: 'cowrie',
	sources: {
		idowu: { label: 'E. Bolaji Idowu, Ol\u00f3d\u00f9mar\u00e8: God in Yoruba Belief (Longmans, 1962)' },
		bascom: { label: 'William Bascom, Ifa Divination: Communication between Gods and Men in West Africa (Indiana, 1969)' },
		cowries: { label: 'William Bascom, Sixteen Cowries: Yoruba Divination from Africa to the New World (Indiana, 1980)' },
		abimbola: { label: 'Wande Abimbola, If\u00e1: An Exposition of If\u00e1 Literary Corpus (Oxford University Press Nigeria, 1976)' },
		johnson: { label: 'Samuel Johnson, The History of the Yorubas (CMS, 1921)', url: 'https://archive.org/details/historyofyorubas00john' },
		law: { label: 'Robin Law, The Oyo Empire c. 1600\u2013c. 1836 (Oxford, 1977)' },
		blier: { label: 'Suzanne Preston Blier, Art and Risk in Ancient Yoruba: Ife History, Power, and Identity, c. 1300 (Cambridge, 2015)' },
		obatala: { label: 'Wikipedia, \u201cObatala\u201d (the creation at Ife and its variants)', url: 'https://en.wikipedia.org/wiki/Obatala' },
		religion: { label: 'Wikipedia, \u201cYoruba religion\u201d', url: 'https://en.wikipedia.org/wiki/Yoruba_religion' },
		ifa: { label: 'UNESCO, Ifa divination system (Intangible Cultural Heritage, proclaimed 2005)', url: 'https://ich.unesco.org/en/RL/ifa-divination-system-00146' },
		osun: { label: 'UNESCO, Osun-Osogbo Sacred Grove (World Heritage, 2005)', url: 'https://whc.unesco.org/en/list/1118' },
		ladipo: { label: 'Duro Ladipo, Oba K\u00f2 So (first staged 1963; Ibadan, 1972)' },
		soyinka: { label: 'Wole Soyinka, Idanre and Other Poems (Methuen, 1967)' },
		adeyemi: { label: 'Tomi Adeyemi, Children of Blood and Bone (Henry Holt, 2018)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'waters', name: 'Before the land', start: 0, end: 1, span: 'Olodumare above, water below', status: 'canon', src: 'idowu', note: 'Above is orun, the sky, where Olodumare lives with the orisha. Below there is only water and marsh, the domain of Olokun. Olodumare decides that there should be solid ground and people on it.' },
		{ id: 'descent', name: 'The descent at Ife', start: 1, end: 2, span: 'The chain, the sand and the hen', status: 'canon', src: 'obatala', key: true, note: 'Obatala is given a chain, a snail shell of earth, a hen and a palm nut. He climbs down; the earth is poured on the water and the hen scratches it out into land, and the first dry ground is Ife. In many tellings Obatala drinks palm wine on the way and sleeps, and Oduduwa takes the shell and makes the land. Each town tells it its own way.' },
		{ id: 'people', name: 'The shaping of people', start: 2, end: 3, span: 'Bodies of clay, the breath of Olodumare', status: 'canon', src: 'idowu', note: 'Obatala shapes human bodies from clay and Olodumare breathes life into them. Drinking again, Obatala shapes some bent or unfinished; sober, he swears off palm wine and takes them under his care. Before birth each person kneels in orun and chooses an ori, a head and destiny, with Orunmila as witness.' },
		{ id: 'orisha', name: 'The orisha on earth', start: 3, end: 4, span: 'Ogun\u2019s path, Ifa, Oshun', status: 'canon', src: 'abimbola', key: true, note: 'The orisha come down to live among people. Ogun cuts a road through the forest with his iron blade; Orunmila brings Ifa, the sixteen palm nuts and the 256 odu; Eshu carries offerings and messages between orun and earth. The male orisha leave Oshun out of their plans and nothing they do succeeds until they bring her in.' },
		{ id: 'ife', name: 'Oduduwa\u2019s Ife', start: 4, end: 5, span: 'The first kings; myth meets history', status: 'canon', src: 'blier', note: 'Oduduwa rules at Ife as its first king, and in some tellings contends with Obatala for it. Moremi saves the town from raiders by letting them take her, learning their secret and giving her only son to the river goddess. Ife was a real city: its bronze and terracotta heads date from about 1100 to 1450.' },
		{ id: 'kingdoms', name: 'The kingdoms go out', start: 5, end: 6, span: 'Oduduwa\u2019s sons and grandsons', status: 'canon', src: 'johnson', note: 'Oduduwa\u2019s children and grandchildren leave Ife to found the crowned kingdoms: Ketu, Owu, Sabe, Ila, Popo, Benin and Oyo. Oranmiyan, the warrior, founds Oyo and fathers the line of Benin. The kings of these towns still trace their crowns to Ife.' },
		{ id: 'oyo', name: 'Oyo and Shango', start: 6, end: 7, span: 'The Alaafin who breathed fire', status: 'canon', src: 'johnson', key: true, note: 'Shango, son of Oranmiyan, rules Oyo as Alaafin, with fire in his mouth and thunder at his call. His wives are Oya, Oshun and Oba. His reign ends in a burnt palace and his death at Koso; his followers say the king did not hang, and he rises as the orisha of thunder. Oyo-Ile was a real capital, and grew into an empire from the 1600s.' },
		{ id: 'withdraw', name: 'The orisha withdraw', start: 7, end: 8, span: 'Into the earth, the rivers and the sky', status: 'canon', src: 'idowu', note: 'The orisha leave the world, each at a place where they are worshipped still: Ogun sinks into the ground at Ire, Oya becomes the Niger, Oshun her river, Orunmila returns to orun and leaves the palm nuts behind so that he can still be asked.' },
		{ id: 'ocean', name: 'Across the ocean', start: 8, end: 9, span: 'The fall of Oyo to today', status: 'estimate', src: 'law', note: 'Oyo-Ile is abandoned about 1835 in the wars of the 19th century, and tens of thousands of Yoruba are carried into slavery across the Atlantic. The orisha go with them, into Santer\u00eda in Cuba and Candombl\u00e9 in Brazil. Ifa divination and the Osun grove at Osogbo are honoured by UNESCO, and the worship goes on in Africa and the Americas.' }
	],
	sagas: [
		{ id: 'creation', name: 'The making of the world', start: 0, end: 2.9, status: 'canon', src: 'idowu' },
		{ id: 'ifa', name: 'The verses of Ifa', start: 2.5, end: 9, status: 'canon', src: 'abimbola' },
		{ id: 'crowns', name: 'The crowned kings', start: 4, end: 8, status: 'canon', src: 'johnson' }
	],
	works: [
		// The tradition written down
		{ id: 'johnson', title: 'Samuel Johnson, The History of the Yorubas', kind: 'book', start: 1, end: 8.5, released: 1921, releasedLabel: 'written 1897, published 1921', status: 'canon', src: 'johnson', note: 'A Yoruba clergyman\u2019s history from Oduduwa to the 19th-century wars, built on the court historians of Oyo.' },
		{ id: 'idowu', title: 'Ol\u00f3d\u00f9mar\u00e8: God in Yoruba Belief', kind: 'book', start: 0, end: 7.9, released: 1962, status: 'canon', src: 'idowu', note: 'Olodumare, the orisha and the making of the world, from the creation at Ife to the withdrawal of the gods.' },
		{ id: 'bascom', title: 'Ifa Divination', kind: 'scripture', start: 2.5, end: 9, released: 1969, status: 'canon', src: 'bascom', saga: 'ifa', note: 'Verses of Ifa recorded from diviners at Ife, with the system of the sixteen palm nuts and the 256 odu.' },
		{ id: 'abimbola', title: 'If\u00e1: An Exposition of If\u00e1 Literary Corpus', kind: 'scripture', start: 2.5, end: 9, released: 1976, status: 'canon', src: 'abimbola', saga: 'ifa', note: 'A Yoruba scholar and babalawo on the verses of Ifa as literature and scripture.' },
		{ id: 'cowries', title: 'Sixteen Cowries', kind: 'scripture', start: 3, end: 9, released: 1980, status: 'canon', src: 'cowries', note: 'Divination with sixteen cowries, the oracle of Oshun and the other orisha, from Oyo to Cuba and Brazil.' },

		// Plays and poems
		{ id: 'obakoso', title: 'Oba K\u00f2 So (The King Did Not Hang)', kind: 'play', start: 6.3, end: 6.95, released: 1963, saga: 'crowns', status: 'adaptation', src: 'ladipo', note: 'Duro Ladipo\u2019s Yoruba opera of Shango\u2019s fall and rising, played across Nigeria and Europe.' },
		{ id: 'idanre', title: 'Idanre', kind: 'poem', start: 3, end: 7.3, released: 1967, status: 'adaptation', src: 'soyinka', note: 'Wole Soyinka\u2019s long poem of Ogun: the road through the forest and the slaughter at Ire.' },

		// Inspired by it
		{ id: 'cbb', title: 'Children of Blood and Bone', kind: 'book', start: 8, end: 9, released: 2018, status: 'adaptation', src: 'adeyemi', note: 'A fantasy novel of a land like the Yoruba country, where magic from the orisha has been stripped away and must be brought back.' }
	],
	characters: [
		{
			id: 'obatala', name: 'Obatala',
			blurb: 'The orisha of white cloth, the eldest, who was sent to make the land and who shapes every human body.',
			points: [
				{ t: 1.15, f: 0.8, label: 'Olodumare gives him the chain, the shell of earth, the hen and the palm nut', turn: true },
				{ t: 1.4, f: -0.6, label: 'Drinks palm wine on the way down and falls asleep', meet: 'sleep', turn: true },
				{ t: 1.75, f: -0.2, label: 'Wakes to find the land made without him' },
				{ t: 2.2, f: 0.7, label: 'Shapes people from clay; Olodumare gives them breath', meet: 'breath' },
				{ t: 2.4, f: -0.5, label: 'Drunk again, shapes some bent; swears off palm wine and protects them', turn: true },
				{ t: 4.3, f: -0.2, label: 'Contends with Oduduwa for Ife; tellings differ on who won', meet: 'feud' },
				{ t: 7.4, f: 0.6, label: 'Worshipped in white, the orisha of calm and right conduct' }
			]
		},
		{
			id: 'oduduwa', name: 'Oduduwa',
			blurb: 'Maker of the land in Ife\u2019s own telling and the first king of Ife, ancestor of the crowned kings.',
			points: [
				{ t: 1.4, f: 0.5, label: 'Takes the shell of earth while Obatala sleeps', meet: 'sleep' },
				{ t: 1.6, f: 0.9, label: 'Pours the earth on the water; the hen spreads it into land at Ife', turn: true },
				{ t: 4.1, f: 0.9, label: 'Rules Ife as its first king', turn: true },
				{ t: 4.3, f: 0.4, label: 'Contends with Obatala for the town', meet: 'feud' },
				{ t: 5.2, f: 0.8, label: 'His children and grandchildren go out to found the kingdoms', turn: true },
				{ t: 7.5, f: 0.6, label: 'Honoured as the ancestor of the Yoruba kings' }
			]
		},
		{
			id: 'ogun', name: 'Ogun',
			blurb: 'The orisha of iron, the hunter and warrior who clears the way, patron of smiths and of all who work with metal.',
			points: [
				{ t: 3.1, f: 0.8, label: 'Cuts a road through the forest with his iron blade so the orisha can pass', turn: true },
				{ t: 4.6, f: 0.6, label: 'A warrior; takes the town of Ire' },
				{ t: 7.1, f: -0.7, label: 'Comes back to Ire on a day of silence, is greeted by no one, and kills in rage', turn: true },
				{ t: 7.2, f: -0.1, label: 'Sees what he has done and sinks into the earth, promising to come when called', turn: true }
			]
		},
		{
			id: 'orunmila', name: 'Orunmila',
			blurb: 'The orisha of wisdom and Ifa divination, witness when each person chooses a destiny.',
			points: [
				{ t: 2.6, f: 0.6, label: 'Witness as each person chooses an ori, a head and destiny', turn: true },
				{ t: 3.4, f: 0.8, label: 'Brings Ifa to earth: the sixteen palm nuts and the 256 odu' },
				{ t: 3.6, f: 0.5, label: 'Teaches that offering and good character can change a destiny' },
				{ t: 7.6, f: -0.1, label: 'Offended, goes back to orun; leaves the palm nuts so he can still be asked', turn: true }
			]
		},
		{
			id: 'oshun', name: 'Oshun',
			blurb: 'The orisha of sweet water, love and children, the river at Osogbo, and the one the others could not do without.',
			points: [
				{ t: 3.5, f: -0.4, label: 'Left out by the male orisha; everything they make fails', turn: true },
				{ t: 3.7, f: 0.8, label: 'Olodumare sends them back to her; once she is heard, the world goes right', turn: true },
				{ t: 5.6, f: 0.7, label: 'Makes a covenant with the founders of Osogbo by her river' },
				{ t: 6.4, f: 0.6, label: 'A wife of Shango', meet: 'wives' },
				{ t: 7.7, f: 0.6, label: 'Becomes the river that bears her name' },
				{ t: 8.7, f: 0.8, label: 'Her festival at Osogbo draws worshippers from across the world' }
			]
		},
		{
			id: 'shango', name: 'Shango',
			blurb: 'King of Oyo who breathed fire, and after his death the orisha of thunder and justice.',
			points: [
				{ t: 6.1, f: 0.4, label: 'Born to Oranmiyan, founder of Oyo' },
				{ t: 6.3, f: 0.9, label: 'Alaafin of Oyo, with fire in his mouth', turn: true },
				{ t: 6.4, f: 0.7, label: 'Married to Oya, Oshun and Oba', meet: 'wives' },
				{ t: 6.6, f: -0.4, label: 'Sets his two great warriors against each other; the winner turns on him' },
				{ t: 6.7, f: -0.8, label: 'His thunder burns his own palace; he leaves Oyo' },
				{ t: 6.8, f: -1, label: 'Dies at Koso', turn: true },
				{ t: 6.9, f: 0.8, label: '\u201cOba ko so\u201d: the king did not hang; he rises as the orisha of thunder', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.5, label: 'Olodumare above, only water and marsh below', status: 'reading' },
		{ beat: 'temptation', t: 1.4, label: 'Obatala drinks palm wine on the way down', who: 'obatala', status: 'reading' },
		{ beat: 'betrayal', t: 1.45, label: 'Oduduwa takes the shell of earth from the sleeping Obatala', status: 'reading' },
		{ beat: 'creation', t: 1.6, label: 'Earth on the water; the hen scratches out the land at Ife', status: 'reading' },
		{ beat: 'creation', t: 2.2, label: 'Obatala shapes people, Olodumare breathes life', status: 'reading' },
		{ beat: 'golden-age', t: 3.0, label: 'The orisha come down to live among people', status: 'reading' },
		{ beat: 'call', t: 3.1, label: 'Ogun clears the road through the forest', who: 'ogun', status: 'reading' },
		{ beat: 'mentor', t: 3.4, label: 'Orunmila brings Ifa to teach people their way', who: 'orunmila', status: 'reading' },
		{ beat: 'hubris', t: 3.5, label: 'The male orisha shut Oshun out, and nothing works', status: 'reading' },
		{ beat: 'restoration', t: 3.7, label: 'Oshun is brought in and the world goes right', who: 'oshun', status: 'reading' },
		{ beat: 'sacrifice', t: 4.6, label: 'Moremi gives her only son to the river to save Ife', status: 'reading' },
		{ beat: 'next-generation', t: 5.2, label: 'Oduduwa\u2019s children found the crowned kingdoms', status: 'reading' },
		{ beat: 'hubris', t: 6.6, label: 'Shango sets his warriors against each other', who: 'shango', status: 'reading' },
		{ beat: 'fall', t: 6.7, label: 'Shango\u2019s thunder burns his palace', status: 'reading' },
		{ beat: 'descent', t: 6.8, label: 'Shango dies at Koso', who: 'shango', status: 'reading' },
		{ beat: 'turn', t: 6.9, label: '\u201cThe king did not hang\u201d: Shango rises as thunder', status: 'reading' },
		{ beat: 'fading', t: 7.2, label: 'Ogun sinks into the earth at Ire', status: 'reading' },
		{ beat: 'fading', t: 7.6, label: 'Orunmila returns to orun, leaving the palm nuts', status: 'reading' },
		{ beat: 'fall', t: 8.2, label: 'Oyo-Ile is abandoned, about 1835', status: 'reading' },
		{ beat: 'exile', t: 8.4, label: 'Carried across the Atlantic, the orisha go with their people', status: 'reading' },
		{ beat: 'next-generation', t: 8.8, label: 'Orisha worship lives on in Nigeria, Benin, Cuba and Brazil', status: 'reading' }
	],
	forces: {
		energy: { name: 'Ase (\u00e0\u1e63\u1eb9)', gloss: 'The power to make things happen. It comes from Olodumare and runs through the orisha, through kings, priests and elders, and through spoken words: what is said with ase comes to pass. Worshippers answer a prayer with \u201c\u00c0\u1e63\u1eb9\u201d, so be it.', src: 'religion' },
		divine: { name: 'Olodumare (Olorun)', gloss: 'The supreme being, owner of the sky and source of all life and ase. Olodumare is far off and has no shrines; people reach Olodumare through the orisha, who carry out the work of the world.', src: 'idowu' },
		concepts: [
			{ name: 'Ori', gloss: 'The head, and the destiny it holds, chosen in orun before birth. A person\u2019s ori is their first orisha, and good character keeps it on course.', src: 'abimbola' },
			{ name: 'Ifa and the odu', gloss: 'The way to learn what an ori needs: a babalawo casts palm nuts or a chain to find one of 256 odu, each with its verses, stories and the offering it asks for.', src: 'bascom' },
			{ name: 'Ebo, offering', gloss: 'What Ifa prescribes is made as an offering, and Eshu carries it to orun. Stories turn on who made the offering and who refused.', src: 'bascom' },
			{ name: 'Iwa, character', gloss: 'Iwa pele, gentle character, is the quality Ifa praises most: without it, a good destiny is wasted.', src: 'abimbola' }
		]
	},
	cover: {
		src: pic('osun-grove-shrine'),
		title: 'A shrine in the Osun-Osogbo Sacred Grove, the forest by Oshun\u2019s river at Osogbo',
		credit: 'Photograph by Aborisadeadetona, 2019, via Wikimedia Commons. The shrine sculptures are by Susanne Wenger and the New Sacred Art artists of Osogbo, from the 1950s on',
		licence: 'CC BY-SA 4.0',
		kind: 'place',
		alt: 'A huge orange-brown sculpture of folding, face-like forms under a steep roof, half hidden by green forest.',
		t: 5.6
	},
	picturesTitle: 'Ife heads, Yoruba carving, and the Osun grove',
	pictures: [
		{ src: pic('eshu-figure'), title: 'A figure of Eshu, the messenger', credit: 'Yoruba, wood, 1880\u20131920, Wellcome Collection, London', licence: 'CC BY 4.0', kind: 'art', alt: 'A dark wooden figure, kneeling, with a long curved crest rising from the back of the head and scarified cheeks.', t: 3.2 },
		{ src: pic('ife-brass-head'), title: 'Head of a king of Ife', credit: 'Ife, brass, about 13th century, found at Wunmonije Compound, Ife; photograph from Arte popular africano, 1977', licence: 'Public domain', kind: 'art', alt: 'A brass head with fine vertical lines over the face, under a beaded crown topped by a crest.', t: 4.1 },
		{ src: pic('ife-terracotta-crowned'), title: 'Head, possibly a king, Ife', credit: 'Ife, terracotta, 12th\u201314th century, Kimbell Art Museum, Fort Worth (AP 1994.04); photograph, 2009, via Wikimedia Commons', licence: 'Public domain', kind: 'art', alt: 'A red terracotta head in profile under a tall, banded conical crown.', t: 4.2 },
		{ src: pic('ife-terracotta-head'), title: 'Memorial head, Ife', credit: 'Ife, terracotta, 12th\u201315th century, shown at the Bode-Museum, Berlin; photograph by Sailko, 2018, via Wikimedia Commons', licence: 'CC BY 3.0', kind: 'art', alt: 'A terracotta face with calm closed eyes and a cap of rounded knobs, on a dark stand.', t: 4.4 },
		{ src: pic('ogun-shrine-osogbo'), title: 'Ogun\u2019s shrine in the Osun grove at Osogbo', credit: 'Photograph by Yeniajayiii, 2016, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'A stone figure with arms raised, draped in red cloth and palm fronds, at the foot of a tree.', t: 7.2 },
		{ src: pic('olowe-ikere-door'), title: 'Palace door from Ikere, by Olowe of Ise', credit: 'Olowe of Ise, carved door panels and lintel for the palace of the Ogoga of Ikere, wood and paint, about 1910\u20131914, British Museum; photograph by Andreas Praefcke, 2011', licence: 'Public domain', kind: 'art', alt: 'A tall carved and painted wooden door in panels of small figures: a king on a throne, a man carried in a hammock, warriors and attendants.', t: 8.3 }
	],
	lineage: {
		title: 'From Olodumare to the house of Oyo',
		people: [
			{ id: 'olodumare', name: 'Olodumare' },
			{ id: 'obatala', name: 'Obatala', parents: ['olodumare'], partners: ['yemoo'], character: 'obatala' },
			{ id: 'yemoo', name: 'Yemoo' },
			{ id: 'lamurudu', name: 'Lamurudu' },
			{ id: 'oduduwa', name: 'Oduduwa', parents: ['olodumare'], alt: { parents: ['lamurudu'], who: 'Samuel Johnson\u2019s history: a prince who came from the east' }, character: 'oduduwa' },
			{ id: 'okanbi', name: 'Okanbi', parents: ['oduduwa'] },
			{ id: 'oranmiyan', name: 'Oranmiyan', parents: ['okanbi'], alt: { parents: ['oduduwa'], who: 'Ife tradition: Oduduwa\u2019s own son' }, partners: ['torosi'] },
			{ id: 'torosi', name: 'Torosi' },
			{ id: 'eweka', name: 'Eweka I of Benin', parents: ['oranmiyan'] },
			{ id: 'ajaka', name: 'Ajaka', parents: ['oranmiyan'] },
			{ id: 'shango', name: 'Shango', parents: ['oranmiyan', 'torosi'], partners: ['oya', 'oshun', 'oba'], character: 'shango' },
			{ id: 'oya', name: 'Oya' },
			{ id: 'oshun', name: 'Oshun', character: 'oshun' },
			{ id: 'oba', name: 'Oba' }
		]
	},
	misfit:
		'Yoruba myth is not one story but many, kept by many towns and by the diviners\u2019 verses, and the tellings argue: Ife says Oduduwa made the land, others say Obatala, and both are honoured. Its gods are also its kings. Oduduwa, Oranmiyan and Shango sit at the head of real dynasties, so myth runs into history without a seam. There is no fall from grace at the start and no end of the world: the orisha withdraw into rivers and hills but stay within call, and the band closes not on an ending but on a religion that crossed an ocean and is practised today.'
};
