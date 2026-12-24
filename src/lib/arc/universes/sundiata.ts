import type { Universe } from '../types';

const pic = (file: string) => `/arc/sundiata/${file}.webp`;

/*
 * The epic of Sundiata (Sunjata, Son-Jara), the founder of the Mali Empire,
 * as the griots (jeliw) of the Mande peoples tell it. It is oral and has no
 * single text: every griot family has its own telling, and they disagree on
 * names, kin and whole episodes (some have no exile at all). The page
 * follows D.T. Niane's 1960 prose telling from the griot Mamadou Kouyat\u00e9,
 * the best known, and says where the others differ. Reader-facing text
 * tells the story only; `sources` and `released` keep it checkable.
 *
 * The epic gives order, not dates, and no years are invented. t is a
 * position in story order, one unit per age:
 *   0–1  the hunters' Manden      5–6  Soumaoro's yoke
 *   1–2  the buffalo of Do        6–7  the return
 *   2–3  the child who crawls     7–8  the battle of Kirina
 *   3–4  Sundiata stands          8–9  Kouroukan Fouga
 *   4–5  exile in Mema            9–10 Mali after Sundiata
 * The epic meets history at Kirina: Ibn Khaldun, writing about 1380, names
 * Mari Jata as the king of Mali who overcame the Sosso, and historians put
 * the battle about 1235 and his death about 1255. The ages say so where
 * they reach a recorded date.
 */
const AGE_NAMES = [
	'The hunters\u2019 Manden',
	'The buffalo of Do',
	'The child who crawls',
	'Sundiata stands',
	'Exile in Mema',
	'Soumaoro\u2019s yoke',
	'The return',
	'The battle of Kirina',
	'Kouroukan Fouga',
	'Mali after Sundiata'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(9, Math.floor(t)))];

export const sundiata: Universe = {
	id: 'sundiata',
	name: 'Epic of Sundiata',
	kicker: 'The lame child of the buffalo woman who broke a sorcerer king and founded Mali',
	nature: 'An oral epic of the Mande peoples of West Africa, sung by hereditary griots for some eight hundred years, about a real king, Sundiata Keita, who founded the Mali Empire in the 13th century. Every telling differs. It gives order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#c0663a', deep: '#24140c', glow: '#a8d8c8' },
	mark: 'bow',
	sources: {
		niane: { label: 'D.T. Niane, Soundjata ou l\u2019\u00e9pop\u00e9e mandingue (Pr\u00e9sence Africaine, 1960), from the griot Mamadou Kouyat\u00e9; trans. G.D. Pickett, Sundiata: An Epic of Old Mali (Longman, 1965)' },
		innes: { label: 'Gordon Innes, Sunjata: Three Mandinka Versions (SOAS, 1974), from Bamba Suso, Banna Kanute and Dembo Kanute' },
		johnson: { label: 'John William Johnson, The Epic of Son-Jara: A West African Tradition (Indiana, 1986), from Fa-Digi Sis\u00f2k\u00f2' },
		conrad: { label: 'David C. Conrad, Sunjata: A West African Epic of the Mande Peoples (Hackett, 2004), from Djanka Tassey Cond\u00e9' },
		laye: { label: 'Camara Laye, Le Ma\u00eetre de la parole: Kouma Lafol\u00f4 Kouma (Plon, 1978), from Babou Cond\u00e9' },
		diabate: { label: 'Massa Makan Diabat\u00e9, Kala Jata (\u00c9ditions populaires, 1970)' },
		khaldun: { label: 'Ibn Khaldun, Kit\u0101b al-\u02bfIbar, in N. Levtzion and J.F.P. Hopkins, Corpus of Early Arabic Sources for West African History (Cambridge, 1981)' },
		levtzion: { label: 'Nehemia Levtzion, Ancient Ghana and Mali (Methuen, 1973)' },
		bird: { label: 'Charles S. Bird and Martha B. Kendall, \u201cThe Mande Hero\u201d, in Explorations in African Systems of Thought (Indiana, 1980)' },
		mcnaughton: { label: 'Patrick R. McNaughton, The Mande Blacksmiths: Knowledge, Power, and Art in West Africa (Indiana, 1988)' },
		charter: { label: 'UNESCO, Manden Charter, proclaimed in Kurukan Fuga (Intangible Cultural Heritage, 2009)', url: 'https://ich.unesco.org/en/RL/manden-charter-proclaimed-in-kurukan-fuga-00290' },
		sossobala: { label: 'UNESCO, The Cultural Space of Sosso-Bala (Intangible Cultural Heritage, 2001)', url: 'https://ich.unesco.org/en/RL/cultural-space-of-sosso-bala-00009' },
		wiki: { label: 'Wikipedia, \u201cEpic of Sundiata\u201d and \u201cSundiata Keita\u201d', url: 'https://en.wikipedia.org/wiki/Epic_of_Sundiata' },
		keita: { label: 'Ke\u00efta! L\u2019h\u00e9ritage du griot, dir. Dani Kouyat\u00e9 (Sahelis, 1995)' },
		eisner: { label: 'Will Eisner, Sundiata: A Legend of Africa (NBM, 2002)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'hunters', name: 'The hunters\u2019 Manden', start: 0, end: 1, span: 'The kings before Sundiata', status: 'canon', src: 'niane', note: 'The griot begins with the line of the kings of Manden, a small land of hunters on the upper Niger. Many tellings trace the line back to Bilali, the servant of the Prophet. The king is Maghan Kon Fatta, the handsome, who already has a son by his first wife, Sassouma B\u00e9r\u00e9t\u00e9.' },
		{ id: 'buffalo', name: 'The buffalo of Do', start: 1, end: 2, span: 'Sogolon is won and wed', status: 'canon', src: 'niane', key: true, note: 'A hunter tells the king that an ugly woman will bear him a son who will make Manden great. In the land of Do a buffalo is killing hunters: it is the old woman Do Kamissa, wronged by her brother the king. Two hunters win her secret by kindness, kill the buffalo, and take as their reward Sogolon, hunchbacked and ugly, who carries the buffalo\u2019s spirit. They bring her to the king. Some tellings make Sogolon Do Kamissa\u2019s daughter, others her younger sister.' },
		{ id: 'crawls', name: 'The child who crawls', start: 2, end: 3, span: 'Sundiata\u2019s childhood', status: 'canon', src: 'niane', note: 'Sogolon\u2019s son Sundiata cannot walk; at seven he still crawls, and Sassouma mocks them both. The old king gives him a griot of his own, Balla Fass\u00e9k\u00e9, and dies, and Sassouma\u2019s son Dankaran Touman is made king against his wishes.' },
		{ id: 'stands', name: 'Sundiata stands', start: 3, end: 4, span: 'The iron rod and the baobab', status: 'canon', src: 'niane', key: true, note: 'Refused baobab leaves by Sassouma, Sogolon weeps, and Sundiata sends to the smiths for an iron rod. It bends as he pulls himself up; he stands, walks, and pulls a whole baobab out of the ground to plant at his mother\u2019s door. In other tellings he rises on a branch of the s\u00f9ns\u00f9n tree, or only after his father\u2019s death.' },
		{ id: 'exile', name: 'Exile in Mema', start: 4, end: 5, span: 'Seven years away', status: 'canon', src: 'niane', note: 'Dankaran Touman takes Balla Fass\u00e9k\u00e9 from him, and Sassouma tries to kill him by sorcery. Sogolon takes her children away: to Djedeba, to Tabon, to Wagadou, and at last to Mema, whose king makes Sundiata his heir. Some tellings have no exile at all.' },
		{ id: 'sosso', name: 'Soumaoro\u2019s yoke', start: 5, end: 6, span: 'The sorcerer king of Sosso', status: 'canon', src: 'niane', note: 'Soumaoro Kant\u00e9, sorcerer king of Sosso, has taken the old kingdoms of Ghana and now takes Manden. Dankaran Touman, who sent him Balla Fass\u00e9k\u00e9 and his sister Nana Triban, flees into the forest. Soumaoro takes his own nephew Fakoli\u2019s wife, and Fakoli turns against him. Sosso was a real kingdom of the early 13th century.' },
		{ id: 'return', name: 'The return', start: 6, end: 7, span: 'From Mema to the Niger', status: 'canon', src: 'niane', note: 'Messengers from Manden find Sundiata by the baobab leaves they sell in Mema\u2019s market. Sogolon dies, and he buries her before he leaves. He gathers the peoples Soumaoro has crushed (Fakoli, Tiramakan, Kamandjan and their armies) and fights him in battles that he cannot quite win.' },
		{ id: 'kirina', name: 'The battle of Kirina', start: 7, end: 8, span: 'c. 1235: myth meets history', status: 'canon', src: 'niane', key: true, note: 'Nana Triban and Balla Fass\u00e9k\u00e9 escape from Sosso with Soumaoro\u2019s secret: his taboo is the spur of a white cock. At Kirina Sundiata grazes him with an arrow tipped with one, his power leaves him, and he flees to the hills of Koulikoro and vanishes. Sosso is razed. Historians date the battle about 1235.' },
		{ id: 'fouga', name: 'Kouroukan Fouga', start: 8, end: 9, span: 'The founding of Mali', status: 'canon', src: 'charter', key: true, note: 'On the plain of Kouroukan Fouga the allies gather and proclaim Sundiata mansa, king of kings. He gives each clan its place and duties, the joking alliances between families, and the rules the griots keep as the Manden Charter. Niani becomes the capital of a real empire.' },
		{ id: 'mali', name: 'Mali after Sundiata', start: 9, end: 10, span: 'c. 1255 to today', status: 'estimate', src: 'levtzion', note: 'Sundiata dies about 1255; in most tellings he drowns in the Sankarani river, in others an arrow kills him at a festival. Mali grows rich on gold, and Mansa Musa\u2019s pilgrimage to Mecca in 1324 makes it famous as far as Europe. The empire fades by the 1600s; the griots still sing his story.' }
	],
	sagas: [
		{ id: 'birth', name: 'The prophecy fulfilled', start: 1, end: 3.9, status: 'canon', src: 'niane' },
		{ id: 'war', name: 'The war with Sosso', start: 5, end: 7.95, status: 'canon', src: 'niane' },
		{ id: 'empire', name: 'The Mali Empire', start: 8, end: 10, status: 'estimate', src: 'levtzion' }
	],
	works: [
		// The record
		{ id: 'khaldun', title: 'Ibn Khaldun, Kit\u0101b al-\u02bfIbar', kind: 'book', start: 7.5, end: 9.6, released: 1380, releasedLabel: 'c. 1377\u20131382', releasedStatus: 'estimate', saga: 'empire', status: 'estimate', src: 'khaldun', note: 'The North African historian\u2019s account of Mali: Mari Jata, who overcame the Sosso, and the mansas after him down to Mansa Musa.' },

		// Tellings written down
		{ id: 'niane', title: 'Sundiata: An Epic of Old Mali', kind: 'book', start: 0, end: 9.5, released: 1960, status: 'canon', src: 'niane', note: 'D.T. Niane\u2019s prose telling from the griot Mamadou Kouyat\u00e9, in French, and in English from 1965: the version most readers know.' },
		{ id: 'kalajata', title: 'Kala Jata', kind: 'book', start: 1, end: 9, released: 1970, status: 'canon', src: 'diabate', note: 'A retelling by a Malian writer from a family of griots, from his uncle Kele Monson Diabat\u00e9.' },
		{ id: 'innes', title: 'Sunjata: Three Mandinka Versions', kind: 'poem', start: 1, end: 9, released: 1974, status: 'canon', src: 'innes', note: 'Three Gambian griots\u2019 performances, with the kora, side by side; they differ on the exile and on who betrays whom.' },
		{ id: 'laye', title: 'Le Ma\u00eetre de la parole', kind: 'book', start: 0, end: 9, released: 1978, status: 'canon', src: 'laye', note: 'Camara Laye\u2019s telling from the Guinean griot Babou Cond\u00e9.' },
		{ id: 'sonjara', title: 'The Epic of Son-Jara', kind: 'poem', start: 0, end: 8.5, released: 1986, status: 'canon', src: 'johnson', note: 'Fa-Digi Sis\u00f2k\u00f2\u2019s performance line by line: here it is Son-Jara\u2019s full sister Sugulun Kulunkan who wins the sorcerer\u2019s secret.' },
		{ id: 'conrad', title: 'Sunjata: A West African Epic of the Mande Peoples', kind: 'poem', start: 0, end: 9, released: 2004, status: 'canon', src: 'conrad', note: 'Djanka Tassey Cond\u00e9\u2019s long telling from Fadama, Guinea, with the hunters, the buffalo woman and the clans in full.' },

		// Adaptations
		{ id: 'keita', title: 'Ke\u00efta! L\u2019h\u00e9ritage du griot', kind: 'film', start: 1, end: 3.9, released: 1995, status: 'adaptation', src: 'keita', note: 'A griot comes to a modern family in Ouagadougou and tells a schoolboy the story of Sundiata\u2019s birth; the old story is acted out beside the new.' },
		{ id: 'eisner', title: 'Sundiata: A Legend of Africa', kind: 'comic', start: 5, end: 8.2, released: 2002, status: 'adaptation', src: 'eisner', note: 'Will Eisner\u2019s graphic novel of the war with Soumaoro.' }
	],
	characters: [
		{
			id: 'sundiata', name: 'Sundiata',
			blurb: 'The son of the buffalo woman, who could not walk as a child and grew up to found the Mali Empire.',
			points: [
				{ t: 2.2, f: -0.6, label: 'Born to Sogolon; at seven he still crawls', meet: 'birth', turn: true },
				{ t: 2.6, f: -0.7, label: 'Mocked with his mother by Sassouma' },
				{ t: 2.8, f: -0.4, label: 'Given Balla Fass\u00e9k\u00e9 as his griot', meet: 'griot' },
				{ t: 3.3, f: 0.8, label: 'Bends an iron rod, stands, and uproots a baobab for his mother', meet: 'stands', turn: true },
				{ t: 3.6, f: 0.6, label: 'A great hunter and leader of the boys of his age' },
				{ t: 4.1, f: -0.5, label: 'Driven out with his mother and siblings', meet: 'exile', turn: true },
				{ t: 4.7, f: 0.5, label: 'Made heir by the king of Mema' },
				{ t: 6.1, f: 0.5, label: 'Found by messengers from Manden', turn: true },
				{ t: 6.2, f: -0.3, label: 'Buries his mother before he leaves', meet: 'mother' },
				{ t: 6.6, f: 0.3, label: 'Gathers allies, but cannot beat Soumaoro\u2019s sorcery' },
				{ t: 7.5, f: 1, label: 'Grazes Soumaoro with the cock\u2019s spur at Kirina', meet: 'kirina', turn: true },
				{ t: 8.3, f: 1, label: 'Proclaimed mansa at Kouroukan Fouga', meet: 'fouga', turn: true },
				{ t: 9.2, f: 0.1, label: 'Dies about 1255: drowned in the Sankarani, or by an arrow, as tellings differ' }
			]
		},
		{
			id: 'sogolon', name: 'Sogolon',
			blurb: 'The ugly, hunchbacked woman of Do who carries the buffalo\u2019s spirit, and Sundiata\u2019s mother.',
			points: [
				{ t: 1.5, f: -0.5, label: 'Chosen by the two hunters as their reward from the king of Do' },
				{ t: 1.8, f: 0.4, label: 'Married to the king of Manden, as the hunter foretold', turn: true },
				{ t: 2.2, f: -0.3, label: 'Her son cannot walk; her co-wife mocks her', meet: 'birth' },
				{ t: 3.2, f: -0.7, label: 'Refused baobab leaves, and weeps' },
				{ t: 3.3, f: 0.8, label: 'Her son stands', meet: 'stands', turn: true },
				{ t: 4.1, f: -0.5, label: 'Takes her children into exile', meet: 'exile' },
				{ t: 4.7, f: 0.3, label: 'Safe at last in Mema' },
				{ t: 6.2, f: -0.4, label: 'Dies in Mema as her son is called home', meet: 'mother', turn: true }
			]
		},
		{
			id: 'dankaran', name: 'Dankaran Touman',
			blurb: 'Sundiata\u2019s elder half-brother, made king by his mother\u2019s will, who flees the first real threat.',
			points: [
				{ t: 2.1, f: 0.6, label: 'The eldest son, his mother Sassouma\u2019s hope' },
				{ t: 2.9, f: 0.8, label: 'Made king against his father\u2019s wishes', turn: true },
				{ t: 3.9, f: 0.6, label: 'Takes Balla Fass\u00e9k\u00e9 from Sundiata', meet: 'taken' },
				{ t: 5.2, f: 0.2, label: 'Sends Balla Fass\u00e9k\u00e9 and Nana Triban to Soumaoro', meet: 'embassy' },
				{ t: 5.5, f: -0.9, label: 'Flees Soumaoro\u2019s army into the forest', turn: true }
			]
		},
		{
			id: 'balla', name: 'Balla Fass\u00e9k\u00e9',
			blurb: 'Sundiata\u2019s griot, the keeper of his words, ancestor of the Kouyat\u00e9 griots who still tell the story.',
			points: [
				{ t: 2.8, f: 0.5, label: 'Given to the boy Sundiata as his griot', meet: 'griot' },
				{ t: 3.9, f: -0.3, label: 'Taken from him by Dankaran Touman', meet: 'taken' },
				{ t: 5.2, f: -0.4, label: 'Sent to Soumaoro', meet: 'embassy' },
				{ t: 5.3, f: 0.3, label: 'Plays Soumaoro\u2019s magic balafon; the king keeps him as his own griot', turn: true },
				{ t: 7.3, f: 0.7, label: 'Escapes with Nana Triban and Soumaoro\u2019s secret', meet: 'escape', turn: true },
				{ t: 7.5, f: 0.9, label: 'Sings Sundiata into battle at Kirina', meet: 'kirina' },
				{ t: 8.3, f: 0.9, label: 'Speaks for the new mansa at Kouroukan Fouga', meet: 'fouga' }
			]
		},
		{
			id: 'soumaoro', name: 'Soumaoro Kant\u00e9',
			short: 'Soumaoro',
			blurb: 'The sorcerer king of Sosso, a smith, master of nine kingdoms, whose power hangs on one taboo.',
			points: [
				{ t: 5.1, f: 0.8, label: 'King of Sosso, conqueror of the old kingdoms of Ghana', turn: true },
				{ t: 5.3, f: 0.8, label: 'Keeps his fetishes and his balafon in a secret chamber' },
				{ t: 5.5, f: 0.9, label: 'Takes Manden' },
				{ t: 5.8, f: 0.4, label: 'Takes his nephew Fakoli\u2019s wife; Fakoli turns against him', turn: true },
				{ t: 6.6, f: 0.5, label: 'Holds off Sundiata in the first battles' },
				{ t: 7.3, f: -0.3, label: 'His secret is carried out of Sosso', meet: 'escape' },
				{ t: 7.5, f: -0.9, label: 'Grazed by the cock\u2019s spur; his power leaves him', meet: 'kirina', turn: true },
				{ t: 7.6, f: -1, label: 'Flees to the hills of Koulikoro and vanishes into the rock' }
			]
		},
		{
			id: 'nana', name: 'Nana Triban',
			blurb: 'Sundiata\u2019s half-sister, given to Soumaoro, who learns his secret and brings it home.',
			points: [
				{ t: 5.2, f: -0.5, label: 'Given to Soumaoro', meet: 'embassy', turn: true },
				{ t: 7.2, f: 0.3, label: 'Wins his trust and learns his taboo: the spur of a white cock', turn: true },
				{ t: 7.3, f: 0.7, label: 'Escapes with Balla Fass\u00e9k\u00e9', meet: 'escape' },
				{ t: 7.5, f: 0.8, label: 'Her secret wins the battle', meet: 'kirina' }
			]
		}
	],
	beats: [
		{ beat: 'golden-age', t: 0.5, label: 'The hunter kings of Manden', status: 'reading' },
		{ beat: 'call', t: 1.2, label: 'A hunter foretells the ugly woman and her son', status: 'reading' },
		{ beat: 'hidden-heir', t: 2.3, label: 'The king\u2019s son crawls, mocked', who: 'sundiata', status: 'reading' },
		{ beat: 'mentor', t: 2.8, label: 'Balla Fass\u00e9k\u00e9 given to him as griot', who: 'sundiata', status: 'reading' },
		{ beat: 'betrayal', t: 2.9, label: 'Dankaran Touman made king against his father\u2019s will', status: 'reading' },
		{ beat: 'call', t: 3.3, label: 'Sundiata stands and uproots a baobab', who: 'sundiata', status: 'reading' },
		{ beat: 'exile', t: 4.1, label: 'Sogolon and her children driven out', status: 'reading' },
		{ beat: 'long-defeat', t: 5.5, label: 'Soumaoro takes Manden; its king flees', status: 'reading' },
		{ beat: 'betrayal', t: 5.8, label: 'Fakoli turns on his uncle Soumaoro', status: 'reading' },
		{ beat: 'call', t: 6.1, label: 'Manden\u2019s messengers find him in Mema', who: 'sundiata', status: 'reading' },
		{ beat: 'mentor-death', t: 6.2, label: 'Sogolon dies', who: 'sundiata', status: 'reading' },
		{ beat: 'return', t: 6.4, label: 'Sundiata comes back to Manden', who: 'sundiata', status: 'reading' },
		{ beat: 'fellowship', t: 6.6, label: 'Fakoli, Tiramakan and Kamandjan join him', status: 'reading' },
		{ beat: 'temptation', t: 7.2, label: 'Nana Triban wins Soumaoro\u2019s trust and his secret', who: 'nana', status: 'reading' },
		{ beat: 'turn', t: 7.3, label: 'The secret reaches Sundiata: a white cock\u2019s spur', status: 'reading' },
		{ beat: 'fall', t: 7.6, label: 'Soumaoro vanishes; Sosso is razed', status: 'reading' },
		{ beat: 'restoration', t: 8.3, label: 'Sundiata proclaimed mansa at Kouroukan Fouga', status: 'reading' },
		{ beat: 'fading', t: 9.2, label: 'Sundiata dies, about 1255', status: 'reading' },
		{ beat: 'next-generation', t: 9.4, label: 'Mansa Musa\u2019s pilgrimage, 1324', status: 'reading' },
		{ beat: 'next-generation', t: 9.8, label: 'The griots still sing it', status: 'reading' }
	],
	forces: {
		energy: { name: 'Nyama', gloss: 'The force released by every act, dangerous to whoever handles it. Hunters, smiths, sorcerers and griots are the ones who can work it; Soumaoro the smith-king is full of it, and the griot\u2019s words carry it.', src: 'mcnaughton' },
		divine: null,
		noDivine: 'No god acts in the epic. Griots open in God\u2019s name and trace Sundiata\u2019s line to the Prophet\u2019s servant Bilali, but the story is won by destiny, sorcery and nyama, not by a god\u2019s hand.',
		concepts: [
			{ name: 'Fadenya and badenya', gloss: 'Father-childness and mother-childness: the rivalry of a father\u2019s sons by different wives, which drives Sundiata out, and the loyalty of a mother\u2019s children, which brings him home.', src: 'bird' },
			{ name: 'The taboo (tana)', gloss: 'Every great power has a hidden weakness. Soumaoro\u2019s is the spur of a white cock, and whoever learns it can undo him.', src: 'niane' },
			{ name: 'The griot\u2019s word (kuma)', gloss: 'The jeli keeps the king\u2019s history and speaks for him. Speech has power: a griot\u2019s praise can send a hero into battle, and his telling is the story.', src: 'conrad' },
			{ name: 'Destiny', gloss: 'The story is foretold before it starts: the hunter\u2019s prophecy says who Sundiata\u2019s mother must be, and everything after fulfils it.', src: 'niane' }
		]
	},
	cover: {
		src: pic('catalan-atlas-mansa-musa'),
		title: 'Mansa Musa of Mali, Sundiata\u2019s great-nephew, on a European map of 1375',
		credit: 'Catalan Atlas, attributed to Abraham Cresques, Majorca, 1375, sheet 6, Biblioth\u00e8que nationale de France. Made in Europe, not Mali',
		licence: 'Public domain',
		kind: 'influence',
		alt: 'A painted map: a crowned black king on a throne holds up a gold coin, among small towers marking cities, with Catalan writing around him.',
		t: 9.4
	},
	picturesTitle: 'Mali terracottas, the griots\u2019 instruments, and the places of the story',
	pictures: [
		{ src: pic('griots-baobab'), title: 'A baobab that holds the graves of griots', credit: 'Photograph by Ji-Elle, Bandia reserve, Senegal, 2006, via Wikimedia Commons', licence: 'Public domain', kind: 'place', alt: 'The huge grey trunk of a baobab with a small iron gate at its foot, under a blue sky.', t: 3.3 },
		{ src: pic('balafon'), title: 'A balafon, the instrument of Soumaoro\u2019s secret chamber', credit: 'Photograph by Redmedea, 2005, via Wikimedia Commons', licence: 'GFDL', kind: 'art', alt: 'A wooden xylophone with gourds hung under its keys, tied with string.', t: 5.3 },
		{ src: pic('koulikoro-hill'), title: 'The hills at Koulikoro, where Soumaoro vanished', credit: 'Photograph by Guaka, via Wikimedia Commons', licence: 'CC BY-SA 2.0', kind: 'place', alt: 'A flat-topped rock hill above a town and the wide Niger, in a dusty haze.', t: 7.6 },
		{ src: pic('kurukan-fuga'), title: 'The gate of Kouroukan Fouga, near Kangaba', credit: 'Photograph by Lancine Kounfantoh Fofana, 2019, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'A painted gateway with a sign naming Kurukan Fuga as the meeting place of the Mande peoples in 1236, with N\u2019Ko writing below.', t: 8.3 },
		{ src: pic('djenne-horseman'), title: 'A horseman of the Inland Niger Delta', credit: 'Mali, terracotta, 13th\u201315th century, National Museum of African Art, Smithsonian Institution; photograph by Franko Khoury', licence: 'Public domain', kind: 'art', alt: 'A clay rider with a long head and a crested helmet sits upright on a tall, thin horse.', t: 8.6 },
		{ src: pic('kora'), title: 'Toumani Diabat\u00e9, of a griot family, plays the kora', credit: 'Photograph by Michael Coghlan, Adelaide, 2015, via Wikimedia Commons', licence: 'CC BY-SA 2.0', kind: 'art', alt: 'A musician in a white robe plays a kora, a harp with a long neck and a round gourd body, on a dark stage.', t: 9.8 }
	],
	lineage: {
		title: 'The house of Maghan Kon Fatta, and Soumaoro\u2019s',
		people: [
			{ id: 'maghan', name: 'Maghan Kon Fatta', partners: ['sassouma', 'sogolon'] },
			{ id: 'sassouma', name: 'Sassouma B\u00e9r\u00e9t\u00e9' },
			{ id: 'kamissa', name: 'Do Kamissa, the buffalo woman' },
			{ id: 'sogolon', name: 'Sogolon', parents: ['kamissa'], character: 'sogolon' },
			{ id: 'dankaran', name: 'Dankaran Touman', parents: ['maghan', 'sassouma'], character: 'dankaran' },
			{ id: 'nana', name: 'Nana Triban', parents: ['maghan', 'sassouma'], alt: { parents: ['maghan', 'sogolon'], who: 'Fa-Digi Sis\u00f2k\u00f2: Sundiata\u2019s full sister, Sugulun Kulunkan' }, partners: ['soumaoro'], character: 'nana' },
			{ id: 'sundiata', name: 'Sundiata', parents: ['maghan', 'sogolon'], character: 'sundiata' },
			{ id: 'kolonkan', name: 'Sogolon Kolonkan', parents: ['maghan', 'sogolon'] },
			{ id: 'doua', name: 'Gnankouman Doua' },
			{ id: 'balla', name: 'Balla Fass\u00e9k\u00e9', parents: ['doua'], character: 'balla' },
			{ id: 'soumaoro', name: 'Soumaoro Kant\u00e9', character: 'soumaoro' },
			{ id: 'kassia', name: 'Soumaoro\u2019s sister' },
			{ id: 'fakoli', name: 'Fakoli Koroma', parents: ['kassia'], partners: ['keleya'] },
			{ id: 'keleya', name: 'Keleya' }
		]
	},
	misfit:
		'The Sundiata epic is history told as myth: its hero, his enemy and his battle are real, and the griots who sing it are the official keepers of that history, a hereditary caste whose families have sung it for centuries. There is no single text, and the tellings disagree on whole episodes. Its shape is close to the common one (the hidden heir, the exile, the return, the restoration), but the turning secret is won not by the hero but by his sister and his griot, and the band runs out not on an ending but on an empire, and on the griots still singing.'
};
