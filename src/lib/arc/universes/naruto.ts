import type { Universe } from '../types';

/*
 * Data checked to 23 December 2026, through Boruto: Two Blue Vortex
 * chapter 40 (V Jump, 21 December 2026). No Two Blue Vortex anime has a
 * date yet, and the Naruto 20th anniversary episodes have not aired.
 *
 * t counts years from Naruto's birth, the night of the Nine-Tails attack.
 * Ages come from the official databooks; the ancient eras have no year count
 * in the canon (only "about a thousand years"), so they are spaced by order
 * and marked as estimates.
 */
const fmt = (t: number) => {
	if (t < -200) return 'the ancient past';
	if (t < 0) return `${Math.round(-t)} years before Naruto`;
	return `Naruto aged ${Math.floor(t)}`;
};

export const naruto: Universe = {
	id: 'naruto',
	name: 'Naruto',
	kicker: 'A ninja world of hidden villages and sealed beasts, counted from the night Naruto was born',
	nature: 'Fiction: a manga by Masashi Kishimoto, continued in Boruto.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#f0a050', deep: '#2c1d14', glow: '#ffe08a' },
	mark: 'whirl',
	sources: {
		manga: { label: 'Masashi Kishimoto, Naruto, vols. 1–72 (Shueisha, 1999–2014)' },
		db: { label: 'Naruto official databooks: Hiden Rin no Sho, Tō no Sho, Sha no Sho (2002–2014)' },
		boruto: { label: 'Kishimoto and Ikemoto, Boruto: Naruto Next Generations and Two Blue Vortex (2016–)' },
		release: { label: 'Release dates from Shueisha and Studio Pierrot' },
		est: { label: 'This page\u2019s spacing of eras the canon gives no exact years for, worked back from characters\u2019 ages in the databooks' }
	},
	forces: {
		energy: {
			name: 'Chakra',
			gloss:
				'The mix of physical and spiritual energy that every ninja moulds into jutsu. In the story it came from the fruit of the God Tree, which Kaguya ate; her son Hagoromo shared it with everyone.',
			src: 'manga'
		},
		divine: {
			name: 'Kaguya and the Ōtsutsuki',
			gloss:
				'Kaguya was worshipped as the Rabbit Goddess, and her son Hagoromo, the Sage of Six Paths, is revered as a saint. They are Ōtsutsuki, beings from beyond the world who plant God Trees to harvest chakra: god-like in power, but mortal, and they can be sealed or killed.',
			src: 'manga'
		},
		concepts: [
			{
				name: 'The tailed beasts',
				gloss:
					'Nine giant creatures of chakra, split by Hagoromo from the Ten-Tails. Villages seal them inside people, jinchūriki like Naruto, who are feared and used as weapons.',
				src: 'manga'
			},
			{
				name: 'The Will of Fire',
				gloss: 'Konoha\u2019s creed, from Hashirama on: the whole village is one family, and each generation protects the next.',
				src: 'manga'
			},
			{
				name: 'The cycle of hatred',
				gloss:
					'Every war breeds the grief that starts the next one. Pain and Obito try to end it by force; Naruto ends it by understanding his enemies.',
				src: 'manga'
			},
			{
				name: 'Indra and Asura',
				gloss:
					'Hagoromo\u2019s two sons, one who trusted power and one who trusted bonds. Their chakra is reborn again and again, in Madara and Hashirama, then in Sasuke and Naruto.',
				src: 'manga'
			}
		]
	},
	cover: {
		src: '/arc/naruto/cover-hiroshige-awa-naruto.webp',
		title: 'The whirlpools of the Naruto Strait, the sea that gives the hero his name',
		credit: 'Utagawa Hiroshige, The Whirlpools of Awa, from Snow, Moon and Flowers, triptych, 1857; Metropolitan Museum of Art',
		licence: 'CC0',
		kind: 'influence',
		alt: 'Woodblock triptych of a pale green sea churning with spiral whirlpools around small pine-topped rocks, with blue-green hills and sailing boats behind.',
		t: 12
	},
	picturesTitle: 'Ukiyo-e and the town Konoha was drawn from',
	pictures: [
		{ src: '/arc/naruto/hokusai-ninja.webp', title: 'A ninja climbing a rope, from Hokusai\u2019s sketchbooks: the Edo picture of the ninja the series grows from', credit: 'Katsushika Hokusai, Hokusai Manga vol. 6, 1817', licence: 'Public domain', kind: 'influence', alt: 'Ink sketch of a ninja in dark robes with a sword at his back, hauling himself up a rope.', t: -50 },
		{ src: '/arc/naruto/kuniyoshi-jiraiya.webp', title: 'Jiraiya, hero of the Edo tale of Jiraiya the toad-magician, fighting a serpent; the series takes Jiraiya, Tsunade and Orochimaru from this story', credit: 'Utagawa Kuniyoshi, c. 1830, via Wikimedia Commons', licence: 'Public domain', kind: 'influence', alt: 'Woodblock print of a warrior in black and gold robes bearing down on a huge coiled serpent with open jaws.', t: -25 },
		{ src: '/arc/naruto/hiroshige-naruto-whirlpool.webp', title: 'Naruto Whirlpool, Awa Province: the whirlpools that give the name', credit: 'Utagawa Hiroshige, 1853, Metropolitan Museum of Art, via Wikimedia Commons', licence: 'CC0', kind: 'influence', alt: 'Woodblock print of a deep blue whirlpool and breaking waves between dark rocks, with birds over distant hills.', t: 0 },
		{ src: '/arc/naruto/okayama.webp', title: 'Okayama from the hills: Kishimoto drew Konoha from the scenery of his home prefecture', credit: 'Reggaeman, Okayama city view from Sankunjinja remains, 2012, via Wikimedia Commons', licence: 'CC BY-SA 3.0', kind: 'place', alt: 'A city of low buildings in a valley ringed by hazy wooded hills, seen through green trees.', t: 12.5 }
	],
	ages: [
		{ id: 'kaguya', name: 'Kaguya and the Sage', start: -1600, end: -900, span: 'about a thousand years before', status: 'estimate', src: 'est', depicted: true, note: 'Kaguya eats the God Tree\u2019s fruit and rules as a goddess; her son Hagoromo seals her and shares chakra with the world.' },
		{ id: 'warring', name: 'The Warring States', start: -900, end: -62, span: 'until Konoha', status: 'estimate', src: 'est', depicted: true, note: 'Clans at war for centuries, the Senju and the Uchiha above all. At the end, Hashirama and Madara meet as boys and rivals.' },
		{ id: 'villages', name: 'Founding of Konoha', start: -62, end: -40, span: 'c. 62–40 years before', status: 'estimate', src: 'est', depicted: true, note: 'Hashirama and Madara found the Leaf; Madara leaves and fights Hashirama at the Valley of the End.' },
		{ id: 'war1', name: 'First Great Ninja War', start: -40, end: -36, span: 'c. 40 years before', status: 'estimate', src: 'est', depicted: true, note: 'The Second Hokage stays behind to hold off Kumo\u2019s Kinkaku Force and names Hiruzen Hokage.' },
		{ id: 'hiruzen', name: 'The Third Hokage', start: -36, end: -16, span: 'between the first two wars', status: 'estimate', src: 'est', depicted: true, note: 'Hiruzen\u2019s early rule; Jiraiya, Tsunade and Orochimaru are his genin team.' },
		{ id: 'war2', name: 'Second Great Ninja War', start: -16, end: -10, span: 'c. 16–10 years before', status: 'estimate', src: 'est', depicted: true, note: 'Hanzō spares the three and names them the Sannin; Jiraiya finds the orphans Nagato, Yahiko and Konan.' },
		{ id: 'interwar', name: 'Between the wars', start: -10, end: -8, span: 'c. 10 years before', status: 'estimate', src: 'est', depicted: true, note: 'Jiraiya trains the Amegakure orphans; Kakashi\u2019s father dies in disgrace.' },
		{ id: 'war3', name: 'Third Great Ninja War', start: -8, end: -1, span: 'until about a year before Naruto', status: 'estimate', src: 'db', key: true, depicted: true, note: 'Obito is crushed at Kannabi Bridge and gives Kakashi his eye; then Rin dies at Kakashi\u2019s hand.' },
		{ id: 'minato', name: 'The Fourth Hokage', start: -1, end: 0, span: 'the year before Naruto', status: 'canon', src: 'db', depicted: true, note: 'Minato\u2019s short rule, ended by the Nine-Tails attack on the night Naruto is born.' },
		{ id: 'childhood', name: 'Naruto\u2019s childhood', start: 0, end: 12, span: 'Naruto 0–12', status: 'canon', src: 'db', depicted: true, note: 'The Third Hokage rules again. Itachi kills the Uchiha clan.' },
		{ id: 'part1', name: 'Part I', start: 12, end: 13.2, span: 'Naruto 12–13', status: 'canon', src: 'db', key: true, depicted: true },
		{ id: 'gap', name: 'The training years', start: 13.2, end: 15.5, span: 'Naruto 13–15', status: 'canon', src: 'db', depicted: true, note: 'Naruto travels and trains with Jiraiya; Sasuke trains under Orochimaru.' },
		{ id: 'part2', name: 'Part II', start: 15.5, end: 16.9, span: 'Naruto 15–16', status: 'canon', src: 'db', key: true, depicted: true },
		{ id: 'war4', name: 'Fourth Great Ninja War', start: 16.9, end: 17.2, span: 'Naruto 16–17', status: 'canon', src: 'manga', key: true, depicted: true, note: 'The five villages against Obito, Madara and at last Kaguya. It lasts only days; drawn wider to be seen.' },
		{ id: 'peace', name: 'The long peace', start: 17.2, end: 32, span: 'Naruto 17–32', status: 'canon', src: 'boruto', depicted: true, note: 'Naruto marries Hinata and becomes the Seventh Hokage; Sasuke wanders to atone.' },
		{ id: 'boruto', name: 'Boruto', start: 32, end: 37, span: 'Naruto 32 and after', status: 'canon', src: 'boruto', depicted: true, note: 'The Ōtsutsuki come for the God Tree\u2019s fruit; Kurama dies, and Boruto is driven out of Konoha.' }
	],
	sagas: [
		{ id: 'naruto', name: 'Naruto', start: 12, end: 17.3, status: 'canon', src: 'manga' },
		{ id: 'boruto-saga', name: 'Boruto', start: 32, end: 37, status: 'canon', src: 'boruto' }
	],
	works: [
		{ id: 'manga', title: 'Naruto (manga)', kind: 'comic', start: 12, end: 17.3, released: 1999, releasedLabel: '1999–2014', saga: 'naruto', status: 'canon', src: 'manga' },
		{ id: 'anime', title: 'Naruto (anime)', kind: 'series', start: 12, end: 13.2, released: 2002, releasedLabel: '2002–07', saga: 'naruto', status: 'adaptation', src: 'release' },
		{ id: 'shippuden', title: 'Naruto Shippuden', kind: 'series', start: 15.5, end: 17.3, released: 2007, releasedLabel: '2007–17', saga: 'naruto', status: 'adaptation', src: 'release' },
		{ id: 'itachi', title: 'Itachi Shinden (novels)', kind: 'book', start: -5, end: 7.5, released: 2015, status: 'canon', src: 'release' },
		{ id: 'last', title: 'The Last: Naruto the Movie', kind: 'film', start: 19, end: 19, released: 2014, status: 'canon', src: 'release' },
		{ id: 'boruto-film', title: 'Boruto: Naruto the Movie', kind: 'film', start: 32, end: 32, released: 2015, saga: 'boruto-saga', status: 'canon', src: 'release' },
		{ id: 'bnng', title: 'Boruto: Naruto Next Generations', kind: 'comic', start: 32, end: 34.5, released: 2016, releasedLabel: '2016–23', saga: 'boruto-saga', status: 'canon', src: 'boruto' },
		{ id: 'bnng-anime', title: 'Boruto (anime)', kind: 'series', start: 32, end: 34, released: 2017, releasedLabel: '2017–23', saga: 'boruto-saga', status: 'adaptation', src: 'release' },
		{ id: 'tbv', title: 'Boruto: Two Blue Vortex', kind: 'comic', start: 35.5, end: 36, released: 2023, releasedLabel: '2023–', saga: 'boruto-saga', status: 'canon', src: 'boruto', note: 'Opens about three years after Boruto leaves Konoha.' }
	],
	characters: [
		{
			id: 'naruto', name: 'Naruto Uzumaki', color: '#f5a742',
			blurb: 'The orphan everyone hated, who makes them all acknowledge him.',
			points: [
				{ t: 0, f: -0.5, label: 'Born the night the Nine-Tails attacks; his parents die sealing it in him', meet: 'kyuubi', turn: true },
				{ t: 6, f: -0.8, label: 'Shunned by the village' },
				{ t: 12, f: 0.3, label: 'Graduates; Team 7 with Sasuke and Sakura', meet: 'team7' },
				{ t: 13, f: -0.5, label: 'Fails to bring Sasuke back at the Valley of the End', meet: 'valley1', turn: true },
				{ t: 16, f: -0.8, label: 'Jiraiya is killed by Pain', turn: true },
				{ t: 16.3, f: 0.8, label: 'Defeats Pain and talks him down; hailed as a hero', turn: true },
				{ t: 16.8, f: 0.7, label: 'Meets his mother inside the seal; befriends Kurama' },
				{ t: 17, f: -0.3, label: 'Neji dies shielding him in the war' },
				{ t: 17.1, f: 0.6, label: 'Seals Kaguya with Sasuke; they fight once more and lose an arm each', meet: 'valley2' },
				{ t: 19, f: 0.8, label: 'Marries Hinata' },
				{ t: 29, f: 0.9, label: 'Becomes the Seventh Hokage' },
				{ t: 32, f: 0.4, label: 'Too busy for his son' },
				{ t: 33.5, f: -0.4, label: 'Kurama gives his life in Baryon Mode' }
			]
		},
		{
			id: 'sasuke', name: 'Sasuke Uchiha', color: '#8f9fe8',
			blurb: 'The avenger who learns he was avenging the wrong thing.',
			points: [
				{ t: 7.5, f: -0.9, label: 'His brother kills their whole clan', meet: 'massacre', turn: true },
				{ t: 12, f: 0.2, label: 'Team 7', meet: 'team7' },
				{ t: 12.8, f: -0.3, label: 'Bitten by Orochimaru; the curse mark' },
				{ t: 13, f: -0.5, label: 'Leaves the village; beats Naruto at the Valley', meet: 'valley1' },
				{ t: 16, f: -0.8, label: 'Kills Itachi, then learns why Itachi did it', meet: 'itachi', turn: true },
				{ t: 16.5, f: -0.9, label: 'Swears to destroy Konoha' },
				{ t: 17, f: 0.2, label: 'Hears the truth from the revived Hokage; joins the war', turn: true },
				{ t: 17.1, f: 0.4, label: 'Loses the last fight and accepts Naruto', meet: 'valley2' },
				{ t: 19, f: 0.3, label: 'Leaves on a journey of atonement' },
				{ t: 32, f: 0.5, label: 'Teaches Boruto' }
			]
		},
		{
			id: 'itachi', name: 'Itachi Uchiha', color: '#c96a6a',
			blurb: 'Takes the role of villain to protect his brother.',
			points: [
				{ t: -1.5, f: -0.2, label: 'A child who sees the Third War' },
				{ t: 7.5, f: -0.9, label: 'Kills his clan on the village\u2019s orders, sparing Sasuke', meet: 'massacre', turn: true },
				{ t: 12, f: -0.7, label: 'A spy inside Akatsuki, slowly dying' },
				{ t: 16, f: 0.1, label: 'Lets Sasuke kill him and smiles', meet: 'itachi', turn: true },
				{ t: 17, f: 0.6, label: 'Brought back in the war; stops Kabuto and says goodbye' }
			]
		},
		{
			id: 'obito', name: 'Obito Uchiha', color: '#9bc79b',
			blurb: 'A kind boy broken by one death, who starts a war, and turns back.',
			points: [
				{ t: -1.2, f: -0.6, label: 'Crushed by a rock; gives Kakashi his eye', turn: true },
				{ t: -1.1, f: -1, label: 'Sees Kakashi kill Rin', turn: true },
				{ t: 0, f: -0.8, label: 'Sets the Nine-Tails on Konoha', meet: 'kyuubi' },
				{ t: 16.5, f: 0.2, label: 'Declares the Fourth Ninja War' },
				{ t: 17, f: 0.5, label: 'Becomes host of the Ten-Tails' },
				{ t: 17.05, f: -0.2, label: 'Naruto reaches him; he turns back', turn: true },
				{ t: 17.1, f: 0.5, label: 'Dies shielding Naruto and Kakashi' }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: -1550, label: 'Kaguya eats the chakra fruit; chakra enters the world', status: 'reading' },
		{ beat: 'hubris', t: -1500, label: 'Kaguya rules as a goddess and becomes the Ten-Tails', status: 'reading' },
		{ beat: 'golden-age', t: -1000, label: 'The Sage of Six Paths teaches ninshu', status: 'reading' },
		{ beat: 'betrayal', t: -950, label: 'Indra and Asura: brother against brother', status: 'reading' },
		{ beat: 'fall', t: -600, label: 'Centuries of clan war', status: 'reading' },
		{ beat: 'long-defeat', t: -20, label: 'Three great ninja wars in about forty years', status: 'reading' },
		{ beat: 'hidden-heir', t: 0, label: 'The Fourth Hokage\u2019s son, raised as a nobody', who: 'naruto', status: 'reading' },
		{ beat: 'betrayal', t: 7.5, label: 'The Uchiha massacre', status: 'reading' },
		{ beat: 'call', t: 12, label: 'Graduation', who: 'naruto', status: 'reading' },
		{ beat: 'fellowship', t: 12.05, label: 'Team 7', status: 'reading' },
		{ beat: 'mentor', t: 12.7, label: 'Jiraiya trains Naruto', who: 'naruto', status: 'reading' },
		{ beat: 'temptation', t: 12.8, label: 'Orochimaru\u2019s offer of power to Sasuke', who: 'sasuke', status: 'reading' },
		{ beat: 'mentor-death', t: 16, label: 'Jiraiya dies', who: 'naruto', status: 'reading' },
		{ beat: 'descent', t: 16.3, label: 'Konoha flattened; Naruto nearly lets the Nine-Tails out', who: 'naruto', status: 'reading' },
		{ beat: 'sacrifice', t: 17, label: 'Neji, Obito and the dead of the Fourth War', status: 'reading' },
		{ beat: 'turn', t: 17.05, label: 'Obito turns back', status: 'reading' },
		{ beat: 'restoration', t: 17.2, label: 'The five villages at peace', status: 'reading' },
		{ beat: 'return', t: 17.25, label: 'Sasuke comes home', who: 'sasuke', status: 'reading' },
		{ beat: 'next-generation', t: 32, label: 'Boruto and his classmates', status: 'reading' },
		{ beat: 'fading', t: 33.5, label: 'Kurama dies; ninja give way to machines', status: 'reading' }
	],
	cyclic: true,
	lineage: {
		title: 'The Ōtsutsuki, and the families of Naruto and Sasuke',
		people: [
			{ id: 'kaguya', name: 'Kaguya Ōtsutsuki' },
			{ id: 'hagoromo', name: 'Hagoromo, Sage of Six Paths', parents: ['kaguya'] },
			{ id: 'hamura', name: 'Hamura', parents: ['kaguya'] },
			{ id: 'indra', name: 'Indra', parents: ['hagoromo'] },
			{ id: 'asura', name: 'Asura', parents: ['hagoromo'] },
			{ id: 'fugaku', name: 'Fugaku Uchiha', partners: ['mikoto'] },
			{ id: 'mikoto', name: 'Mikoto Uchiha' },
			{ id: 'minato', name: 'Minato Namikaze', partners: ['kushina'] },
			{ id: 'kushina', name: 'Kushina Uzumaki' },
			{ id: 'hiashi', name: 'Hiashi Hyūga' },
			{ id: 'itachi', name: 'Itachi Uchiha', parents: ['fugaku', 'mikoto'], character: 'itachi' },
			{ id: 'sasuke', name: 'Sasuke Uchiha', parents: ['fugaku', 'mikoto'], partners: ['sakura'], character: 'sasuke' },
			{ id: 'sakura', name: 'Sakura Haruno' },
			{ id: 'naruto', name: 'Naruto Uzumaki', parents: ['minato', 'kushina'], partners: ['hinata'], character: 'naruto' },
			{ id: 'hinata', name: 'Hinata Hyūga', parents: ['hiashi'] },
			{ id: 'sarada', name: 'Sarada Uchiha', parents: ['sasuke', 'sakura'] },
			{ id: 'boruto', name: 'Boruto Uzumaki', parents: ['naruto', 'hinata'] },
			{ id: 'himawari', name: 'Himawari Uzumaki', parents: ['naruto', 'hinata'] }
		]
	},
	misfit:
		'Naruto puts a second "first betrayal" in the hero\u2019s own childhood (the Uchiha massacre), so the world-myth and the hero story overlap. It has a long frame myth but no ending yet: Boruto\u2019s story is still going, and its fading comes after the next generation has already arrived.'
};
