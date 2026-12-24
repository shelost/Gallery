import type { Universe } from '../types';

/*
 * t is the year in the Age calendar the guidebooks use. Years come from the
 * chronology in Dragon Ball Chōzenshū 4 (2013) and Daizenshū 7 (1995), as
 * collected on Kanzenshuu\u2019s Dragon World Timeline: Goku meets Bulma in
 * Age 749, Raditz lands in 761, Namek is 762, the Cell Games 767, Buu 774,
 * the 28th tournament 784. Short arcs inside one or two years are spaced by
 * month where the guidebooks give one, and drawn wider than they really are.
 *
 * Continuity, said plainly:
 * - Toriyama\u2019s manga (1984–1995) is the canon spine. The Dragon Ball and
 *   Z anime adapt it.
 * - Dragon Ball Super (2015–) is the canon sequel, from Toriyama\u2019s story
 *   outlines: the anime and Toyotarou\u2019s manga tell the same arcs with
 *   different details. It sits inside the ten years between Buu and the
 *   manga\u2019s last chapter.
 * - Daima (2024–25), Toriyama\u2019s last original story, is placed by Toei in
 *   Age 775, between Buu and Super.
 * - GT (1996–97) is anime-only and set after the manga\u2019s end (Age 789–790).
 *   Super contradicts it (Super Saiyan God, Beerus, Pan\u2019s age), so it is
 *   marked as an alternative continuity, like Star Wars Legends.
 * - Planet Vegeta\u2019s fall is Age 737 in the guidebooks; Dragon Ball Minus
 *   (2014) and the Broly film nudge Goku\u2019s birth and launch a few years
 *   either way. This page keeps the guidebook year.
 * The ancient past has no years in canon and is spaced by order.
 */
const fmt = (t: number) => {
	if (t < 720) return 'the ancient past';
	return `Age ${Math.floor(t)}`;
};

export const dragonball: Universe = {
	id: 'dragonball',
	name: 'Dragon Ball',
	kicker: 'A martial-arts epic, from a boy with a tail to the gods of the multiverse',
	nature:
		'Fiction: a manga by Akira Toriyama, continued in Dragon Ball Super and Daima. GT tells a different ending.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#f08a3c', deep: '#2a170d', glow: '#ffd36e' },
	mark: 'stars',
	sources: {
		manga: { label: 'Akira Toriyama, Dragon Ball, vols. 1–42 (Shueisha, 1984–1995)' },
		chozen: {
			label: 'Chronological Table of DB World, Dragon Ball Chōzenshū 4 (Shueisha, 2013), via Kanzenshuu\u2019s Dragon World Timeline',
			url: 'https://www.kanzenshuu.com/wiki/Dragon_World_Timeline'
		},
		daizen: { label: 'Dragon Ball Daizenshū 7: Dragon Ball Large Encyclopedia (Shueisha, 1995)' },
		minus: { label: 'Akira Toriyama, Dragon Ball Minus, in Jaco the Galactic Patrolman (Shueisha, 2014)' },
		super: { label: 'Dragon Ball Super, story by Akira Toriyama: anime (Toei, 2015–18) and manga by Toyotarou (V Jump, 2015–)' },
		daima: { label: 'Dragon Ball Daima (Toei, 2024–25), original story by Akira Toriyama; set in Age 775 (Trunks\u2019s ninth birthday, episode 1)' },
		gt: { label: 'Dragon Ball GT: Perfect File vol. 1 (Shueisha, 1997), placing GT in Age 789–790' },
		release: { label: 'Release dates from Shueisha and Toei Animation' },
		est: {
			label: 'This page\u2019s spacing of eras the canon gives no exact years for, including the Super Hero film, placed by Pan\u2019s age (about three) at roughly Age 781'
		}
	},
	forces: {
		energy: {
			name: 'Ki',
			gloss:
				'The life energy in every living thing. Fighters train to raise it, sense it, fly on it and fire it as blasts like the Kamehameha. Gods have a divine ki that mortals cannot sense until they reach it themselves.',
			src: 'manga'
		},
		divine: {
			name: 'Zeno and the gods',
			gloss:
				'A ladder of gods. At the top is Zeno, the Omni-King, a childlike being who can erase whole universes. Under him the Grand Priest and the angels; then, for each universe, a God of Destruction such as Beerus and a Supreme Kai who creates; then the Kais of each quarter, like King Kai; and for Earth a guardian, Kami and later Dende, who made the Dragon Balls. Most of these gods can die.',
			src: 'super'
		},
		concepts: [
			{
				name: 'The Dragon Balls',
				gloss:
					'Seven orbs that, gathered, call the dragon Shenron to grant a wish. They are tied to the life of the guardian who made them. Wishes bring the dead back, so death in this story is rarely final.',
				src: 'manga'
			},
			{
				name: 'Super Saiyan',
				gloss:
					'The Saiyan legend of a golden warrior, first reached by Goku in rage on Namek. It becomes a ladder of forms: Super Saiyan 2 and 3, then God, Blue and Ultra Instinct in Super.',
				src: 'manga'
			},
			{
				name: 'The tournaments',
				gloss:
					'The World Martial Arts Tournament gives the story its rhythm, every few years; Super scales it up to the Tournament of Power, where losing universes are erased.',
				src: 'super'
			},
			{
				name: 'Other World',
				gloss:
					'The afterlife, where the dead keep their bodies, wear halos and can still train. Goku dies twice and keeps fighting from there.',
				src: 'manga'
			}
		]
	},
	cover: {
		src: '/arc/dragonball/cover-wang-ximeng.webp',
		title: 'Blue-green peaks over lakes and villages: the Chinese landscape of Goku\u2019s boyhood journey',
		credit: 'Wang Ximeng, A Thousand Li of Rivers and Mountains (section), handscroll, 1113; Palace Museum, Beijing',
		licence: 'Public domain',
		kind: 'influence',
		alt: 'Section of a silk handscroll: steep blue and green mountains with pines and small houses beside a wide still lake, under a golden-brown sky.',
		t: 750
	},
	picturesTitle: 'Journey to the West, and the places Toriyama drew on',
	pictures: [
		{ src: '/arc/dragonball/xiyou.webp', title: 'Sun Wukong on his cloud with his staff, from Journey to the West, the novel Dragon Ball began as a retelling of', credit: 'Unknown artist, 19th century, via Wikimedia Commons', licence: 'Public domain', kind: 'influence', alt: 'Line drawing of a monkey-faced warrior in robes striding on a cloud, a long staff in hand, under a peach tree.', t: 749 },
		{ src: '/arc/dragonball/long-corridor-painting.webp', title: 'Sun Wukong defends Tang Sanzang from the White Bone Demon: a Journey to the West scene in the Long Corridor, Summer Palace, Beijing', credit: 'Unknown painter, late 19th century; photo shizhao, via Wikimedia Commons', licence: 'Public domain', kind: 'influence', alt: 'Painted beam panel framed in blue and white scrolls: the Monkey King with a raised staff stands before the monk and his companions on a white horse.', t: 749.5 },
		{ src: '/arc/dragonball/bali-split-gate.webp', title: 'A Balinese split gate: the island of the World Martial Arts Tournament is modelled on Bali', credit: 'Anandajoti Bhikkhu, split gate into a side temple, Pura Puseh Desa Batuan, Bali, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'A carved grey stone gate split down the middle, with guardian statues on either side and frangipani trees above, opening onto a temple courtyard.', t: 753 }
	],
	ages: [
		{ id: 'ancient', name: 'The ancient past', start: 650, end: 720, span: 'before Age 720', status: 'estimate', src: 'est', depicted: false, note: 'The Saiyans live under the Tuffles on Planet Plant. Long before, Majin Buu ravages the universe and the gods fight him.' },
		{ id: 'saiyan-empire', name: 'The Saiyan empire', start: 720, end: 737, span: 'c. Age 720–737', status: 'canon', src: 'chozen', depicted: true, note: 'The Saiyans rise up and wipe out the Tuffles, rename the planet Vegeta, and serve Frieza as planet-sellers until he destroys it in Age 737.' },
		{ id: 'gohan-years', name: 'Grandpa Gohan\u2019s years', start: 737, end: 749, span: 'Age 737–749', status: 'canon', src: 'chozen', depicted: true, note: 'Goku lands on Earth and is raised by Son Gohan in the mountains.' },
		{ id: 'dragon-ball', name: 'Dragon Ball', start: 749, end: 761, span: 'Age 749–761', status: 'canon', src: 'chozen', key: true, depicted: true, note: 'Goku\u2019s boyhood: Bulma and the hunt for the Dragon Balls, Pilaf, the Red Ribbon Army, three tournaments and King Piccolo, ending with Goku beating Piccolo and marrying Chi-Chi in Age 756.' },
		{ id: 'saiyans', name: 'The Saiyans', start: 761, end: 762.8, span: 'Age 761–762', status: 'canon', src: 'chozen', depicted: true, note: 'Raditz lands on 12 October 761 and tells Goku what he is; Vegeta and Nappa land on 3 November 762.' },
		{ id: 'namek', name: 'Namek and Frieza', start: 762.8, end: 763.5, span: 'Age 762', status: 'canon', src: 'daizen', key: true, depicted: true, note: 'The race for Namek\u2019s Dragon Balls. Goku becomes a Super Saiyan and beats Frieza on 24 December 762. Drawn wider to be seen.' },
		{ id: 'cell', name: 'Androids and Cell', start: 763.5, end: 767.5, span: 'Age 764–767', status: 'canon', src: 'chozen', key: true, depicted: true, note: 'Future Trunks arrives in 764 to warn of the androids, who appear in May 767; the Cell Games end with Gohan winning and Goku dead.' },
		{ id: 'peace', name: 'The seven-year peace', start: 767.5, end: 774, span: 'Age 767–774', status: 'canon', src: 'chozen', depicted: true, note: 'Goten is born; Gohan grows up and goes to school in the city.' },
		{ id: 'buu', name: 'Majin Buu', start: 774, end: 775, span: 'Age 774', status: 'canon', src: 'chozen', key: true, depicted: true, note: 'Babidi revives Buu at the 25th tournament; Earth is destroyed and wished back, and Goku ends Kid Buu with a Spirit Bomb.' },
		{ id: 'daima', name: 'Daima', start: 775, end: 776, span: 'Age 775', status: 'canon', src: 'daima', depicted: true, note: 'A wish turns Goku and his friends into children, and they travel to the Demon Realm.' },
		{ id: 'quiet', name: 'The quiet years', start: 776, end: 778, span: 'Age 776–778', status: 'canon', src: 'chozen', depicted: false, note: 'Goku farms; Earth is at peace.' },
		{ id: 'super', name: 'Gods and universes', start: 778, end: 783, span: 'Age 778–c. 782', status: 'canon', src: 'super', depicted: true, note: 'Dragon Ball Super: Beerus in 778, Frieza\u2019s return in 779, the Tournament of Power in 780, then Broly, Moro, Granolah and the Red Ribbon Army\u2019s return.' },
		{ id: 'end', name: 'The last tournament', start: 783, end: 785, span: 'Age 784', status: 'canon', src: 'chozen', depicted: true, note: 'The 28th World Martial Arts Tournament. Goku meets Uub, Buu\u2019s reincarnation, and flies off to train him: the manga\u2019s last chapter.' },
		{ id: 'gt', name: 'After the end (GT)', start: 785, end: 791, span: 'Age 785–790', status: 'legends', src: 'gt', depicted: true, note: 'GT\u2019s ending: Goku hunts the Black Star Dragon Balls and fights Baby, Super 17 and the Shadow Dragons, then leaves with Shenron. It does not fit with Super.' }
	],
	sagas: [
		{ id: 'db', name: 'Dragon Ball', start: 749, end: 761, status: 'canon', src: 'manga' },
		{ id: 'z', name: 'Dragon Ball Z', start: 761, end: 785, status: 'canon', src: 'manga' },
		{ id: 'super-saga', name: 'Dragon Ball Super', start: 778, end: 783, status: 'canon', src: 'super' },
		{ id: 'gt-saga', name: 'Dragon Ball GT', start: 789, end: 791, status: 'legends', src: 'gt' }
	],
	works: [
		{ id: 'manga', title: 'Dragon Ball (manga)', kind: 'comic', start: 749, end: 784, released: 1984, releasedLabel: '1984–95', status: 'canon', src: 'manga' },
		{ id: 'db-anime', title: 'Dragon Ball (anime)', kind: 'series', start: 749, end: 761, released: 1986, releasedLabel: '1986–89', saga: 'db', status: 'adaptation', src: 'release' },
		{ id: 'z-anime', title: 'Dragon Ball Z', kind: 'series', start: 761, end: 784, released: 1989, releasedLabel: '1989–96', saga: 'z', status: 'adaptation', src: 'release' },
		{ id: 'gt-anime', title: 'Dragon Ball GT', kind: 'series', start: 789, end: 790, released: 1996, releasedLabel: '1996–97', saga: 'gt-saga', status: 'legends', src: 'gt' },
		{ id: 'kai', title: 'Dragon Ball Z Kai', kind: 'series', start: 761, end: 774, released: 2009, releasedLabel: '2009–15', saga: 'z', status: 'adaptation', src: 'release' },
		{ id: 'bog', title: 'Battle of Gods', kind: 'film', start: 778, end: 778, released: 2013, saga: 'super-saga', status: 'canon', src: 'release' },
		{ id: 'minus', title: 'Dragon Ball Minus', kind: 'comic', start: 737, end: 737, released: 2014, status: 'canon', src: 'minus', note: 'Bardock and Gine send their baby to Earth.' },
		{ id: 'res-f', title: 'Resurrection \u2018F\u2019', kind: 'film', start: 779, end: 779, released: 2015, saga: 'super-saga', status: 'canon', src: 'release' },
		{ id: 'super-anime', title: 'Dragon Ball Super (anime)', kind: 'series', start: 778, end: 780.5, released: 2015, releasedLabel: '2015–18', saga: 'super-saga', status: 'canon', src: 'super' },
		{ id: 'super-manga', title: 'Dragon Ball Super (manga)', kind: 'comic', start: 778, end: 781, released: 2015, releasedLabel: '2015–', saga: 'super-saga', status: 'canon', src: 'super' },
		{ id: 'broly', title: 'Dragon Ball Super: Broly', kind: 'film', start: 780.5, end: 780.5, released: 2018, saga: 'super-saga', status: 'canon', src: 'chozen', note: 'Its prologue retells Planet Vegeta\u2019s last years.' },
		{ id: 'super-hero', title: 'Super Hero', kind: 'film', start: 781.5, end: 781.5, released: 2022, saga: 'super-saga', status: 'canon', src: 'est' },
		{ id: 'daima-anime', title: 'Dragon Ball Daima', kind: 'series', start: 775, end: 775, released: 2024, releasedLabel: '2024–25', status: 'canon', src: 'daima' }
	],
	characters: [
		{
			id: 'goku', name: 'Son Goku', short: 'Goku', color: '#f08a3c',
			blurb: 'A Saiyan sent to conquer Earth who hit his head and grew up kind, and only ever wants a stronger fight.',
			points: [
				{ t: 737, f: -0.3, label: 'Sent to Earth as a baby, just before Planet Vegeta is destroyed', meet: 'vegeta-falls', turn: true },
				{ t: 749, f: 0.3, label: 'Meets Bulma and joins the hunt for the Dragon Balls', meet: 'meet', turn: true },
				{ t: 750, f: 0.4, label: 'Trains with Master Roshi; beats the Red Ribbon Army' },
				{ t: 753, f: 0.5, label: 'Avenges Krillin and kills King Piccolo' },
				{ t: 756, f: 0.8, label: 'Wins the 23rd tournament against Piccolo; marries Chi-Chi', meet: 'piccolo-final' },
				{ t: 761, f: -0.7, label: 'Learns he is a Saiyan; dies holding Raditz', meet: 'raditz', turn: true },
				{ t: 762.98, f: 0.8, label: 'Becomes a Super Saiyan when Frieza kills Krillin', meet: 'namek', turn: true },
				{ t: 767.4, f: -0.4, label: 'Dies again, taking Cell away from Earth', meet: 'cell', turn: true },
				{ t: 774.4, f: 0.7, label: 'Ends Kid Buu with the whole Earth\u2019s Spirit Bomb', meet: 'buu' },
				{ t: 778, f: 0.4, label: 'Becomes a Super Saiyan God to face Beerus' },
				{ t: 780.5, f: 0.9, label: 'Reaches Ultra Instinct in the Tournament of Power', meet: 'top' },
				{ t: 784, f: 0.6, label: 'Leaves with Uub to train him' }
			]
		},
		{
			id: 'vegeta', name: 'Vegeta', color: '#5b7fd6',
			blurb: 'The prince of a dead race, who hates being second and becomes a father anyway.',
			points: [
				{ t: 737, f: -0.3, label: 'A boy in Frieza\u2019s service when his planet is destroyed', meet: 'vegeta-falls' },
				{ t: 762.8, f: -0.3, label: 'Invades Earth; beaten by Goku and spared' },
				{ t: 762.98, f: -0.8, label: 'Killed by Frieza on Namek, in tears', meet: 'namek', turn: true },
				{ t: 766, f: 0.4, label: 'Becomes a Super Saiyan; Trunks is born' },
				{ t: 767.4, f: -0.3, label: 'His pride lets Cell become perfect', meet: 'cell' },
				{ t: 774.3, f: -0.6, label: 'Lets Babidi take him, then dies trying to stop Buu', turn: true },
				{ t: 774.4, f: 0.5, label: 'Admits Goku is the best', meet: 'buu' },
				{ t: 780.5, f: 0.7, label: 'Fights beside Goku for Universe 7', meet: 'top' }
			]
		},
		{
			id: 'piccolo', name: 'Piccolo', color: '#6ab06a',
			blurb: 'Born to kill Goku, ends up raising his son.',
			points: [
				{ t: 753, f: -0.5, label: 'Born from King Piccolo\u2019s last egg, sworn to revenge' },
				{ t: 756, f: -0.4, label: 'Loses to Goku at the 23rd tournament', meet: 'piccolo-final' },
				{ t: 761, f: 0.1, label: 'Kills Raditz with Goku; takes Gohan to train', meet: 'raditz', turn: true },
				{ t: 762.8, f: -0.5, label: 'Dies shielding Gohan from Nappa', turn: true },
				{ t: 767, f: 0.5, label: 'Fuses with Kami to face the androids' },
				{ t: 781.5, f: 0.6, label: 'Babysits Pan; a new form in Super Hero', meet: 'hero' }
			]
		},
		{
			id: 'gohan', name: 'Son Gohan', short: 'Gohan', color: '#b48ad6',
			blurb: 'The gentlest fighter, strongest when someone he loves is hurt.',
			points: [
				{ t: 761, f: -0.5, label: 'Kidnapped by Raditz; his hidden power breaks out', meet: 'raditz' },
				{ t: 762.5, f: 0.2, label: 'Trained in the wild by Piccolo' },
				{ t: 767.4, f: 0.6, label: 'Beats Cell, but his father dies saving him', meet: 'cell', turn: true },
				{ t: 774.3, f: 0.7, label: 'The Elder Kai unlocks his full power' },
				{ t: 780.5, f: 0.6, label: 'Fights in the Tournament of Power', meet: 'top' },
				{ t: 781.5, f: 0.8, label: 'Saves Pan in his Beast form', meet: 'hero' }
			]
		},
		{
			id: 'bulma', name: 'Bulma', color: '#5fc4c4',
			blurb: 'The genius who started the quest, and builds whatever the story needs.',
			points: [
				{ t: 749, f: 0.4, label: 'Hunts the Dragon Balls for a boyfriend; finds Goku', meet: 'meet', turn: true },
				{ t: 762.8, f: 0.1, label: 'Flies to Namek' },
				{ t: 766, f: 0.6, label: 'Has Trunks with Vegeta' },
				{ t: 774.3, f: -0.6, label: 'Killed when Buu destroys Earth' },
				{ t: 778, f: 0.5, label: 'Her birthday party brings Beerus to Earth' }
			]
		},
		{
			id: 'frieza', name: 'Frieza', color: '#d66a8a',
			blurb: 'The emperor of the universe, and the villain who keeps coming back.',
			points: [
				{ t: 737, f: 0.7, label: 'Destroys Planet Vegeta out of fear of a Super Saiyan', meet: 'vegeta-falls', turn: true },
				{ t: 762.98, f: -0.4, label: 'Beaten by the Super Saiyan he feared', meet: 'namek', turn: true },
				{ t: 764, f: -1, label: 'Cut down on Earth by Future Trunks' },
				{ t: 779, f: 0.2, label: 'Revived; Golden Frieza, killed again' },
				{ t: 780.5, f: 0.5, label: 'Fights for Universe 7 and is revived for good', meet: 'top' }
			]
		}
	],
	beats: [
		{ beat: 'hubris', t: 725, label: 'The Saiyans wipe out the Tuffles and take their planet', status: 'reading' },
		{ beat: 'betrayal', t: 736.5, label: 'Frieza turns on the Saiyans who serve him', status: 'reading' },
		{ beat: 'fall', t: 737, label: 'Planet Vegeta destroyed', status: 'reading' },
		{ beat: 'exile', t: 738, label: 'The last Saiyans scattered across space', status: 'reading' },
		{ beat: 'hidden-heir', t: 740, label: 'A Saiyan baby raised as a country boy', who: 'goku', status: 'reading' },
		{ beat: 'call', t: 749, label: 'Bulma turns up looking for his Dragon Ball', who: 'goku', status: 'reading' },
		{ beat: 'fellowship', t: 749.5, label: 'Bulma, Oolong, Yamcha, then Krillin', status: 'reading' },
		{ beat: 'mentor', t: 750, label: 'Master Roshi', who: 'goku', status: 'reading' },
		{ beat: 'descent', t: 761, label: 'Goku dies and runs Snake Way to King Kai', who: 'goku', status: 'reading' },
		{ beat: 'return', t: 762.8, label: 'Goku back from the dead', who: 'goku', status: 'reading' },
		{ beat: 'sacrifice', t: 762.85, label: 'Piccolo shields Gohan from Nappa', who: 'piccolo', status: 'reading' },
		{ beat: 'long-defeat', t: 764, label: 'Trunks\u2019s future, a world ruled by the androids', status: 'reading' },
		{ beat: 'mentor-death', t: 767.4, label: 'Goku dies at the Cell Games', who: 'gohan', status: 'reading' },
		{ beat: 'temptation', t: 774.2, label: 'Vegeta lets Babidi control him for power', who: 'vegeta', status: 'reading' },
		{ beat: 'sacrifice', t: 774.3, label: 'Vegeta blows himself up against Buu', who: 'vegeta', status: 'reading' },
		{ beat: 'turn', t: 774.4, label: 'The people of Earth lend their energy to the Spirit Bomb', status: 'reading' },
		{ beat: 'restoration', t: 774.5, label: 'Earth wished back', status: 'reading' },
		{ beat: 'hubris', t: 780.5, label: 'Zeno sets universes to fight for their existence', status: 'reading' },
		{ beat: 'next-generation', t: 784, label: 'Pan, Uub and the children at the 28th tournament', status: 'reading' },
		{ beat: 'ending', t: 784.2, label: 'Goku flies off with Uub: the manga\u2019s last page', status: 'reading' },
		{ beat: 'fading', t: 790, label: 'GT only: Goku leaves with Shenron and the Dragon Balls', who: 'goku', status: 'reading' }
	],
	lineage: {
		title: 'The Saiyan families and their Earth kin',
		people: [
			{ id: 'king-vegeta', name: 'King Vegeta' },
			{ id: 'bardock', name: 'Bardock', partners: ['gine'] },
			{ id: 'gine', name: 'Gine' },
			{ id: 'ox-king', name: 'Ox-King' },
			{ id: 'mr-satan', name: 'Mr. Satan' },
			{ id: 'dr-brief', name: 'Dr. Brief' },
			{ id: 'raditz', name: 'Raditz', parents: ['bardock', 'gine'] },
			{ id: 'goku', name: 'Goku', parents: ['bardock', 'gine'], partners: ['chi-chi'], character: 'goku' },
			{ id: 'chi-chi', name: 'Chi-Chi', parents: ['ox-king'] },
			{ id: 'vegeta', name: 'Vegeta', parents: ['king-vegeta'], partners: ['bulma'], character: 'vegeta' },
			{ id: 'bulma', name: 'Bulma', parents: ['dr-brief'], character: 'bulma' },
			{ id: 'gohan', name: 'Gohan', parents: ['goku', 'chi-chi'], partners: ['videl'], character: 'gohan' },
			{ id: 'videl', name: 'Videl', parents: ['mr-satan'] },
			{ id: 'goten', name: 'Goten', parents: ['goku', 'chi-chi'] },
			{ id: 'trunks', name: 'Trunks', parents: ['vegeta', 'bulma'] },
			{ id: 'bulla', name: 'Bulla', parents: ['vegeta', 'bulma'] },
			{ id: 'pan', name: 'Pan', parents: ['gohan', 'videl'] }
		]
	},
	misfit:
		'Dragon Ball keeps undoing its own falls: the Dragon Balls wish the dead back, so sacrifice and restoration happen again and again and cost little. It has no creation story and no fixed ending: the manga closes in Age 784, GT closes again in 790, and Super reopens the years in between. And its hero never fights for a cause, only for a stronger opponent.'
};
