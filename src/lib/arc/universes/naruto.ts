import type { Universe } from '../types';

/*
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
	kicker: 'Masashi Kishimoto\u2019s ninja world, counted from the night Naruto was born',
	nature: 'Fiction. The manga by Kishimoto (and Boruto by Kishimoto and Ikemoto) is the canon; the anime adds filler.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#f0a050', deep: '#2c1d14', glow: '#ffe08a' },
	mark: 'whirl',
	sources: {
		manga: { label: 'Masashi Kishimoto, Naruto, vols. 1–72 (Shueisha, 1999–2014)' },
		db: { label: 'Naruto official databooks: Hiden Rin no Sho, Tō no Sho, Sha no Sho (2002–2014)' },
		boruto: { label: 'Kishimoto and Ikemoto, Boruto: Naruto Next Generations and Two Blue Vortex (2016–)' },
		release: { label: 'Release dates from Shueisha and Studio Pierrot' },
		est: { label: 'This page\u2019s spacing of the ancient eras, which the canon gives no years for' }
	},
	ages: [
		{ id: 'kaguya', name: 'Kaguya and the Sage', start: -1600, end: -900, span: 'about a thousand years before', status: 'estimate', src: 'est' },
		{ id: 'warring', name: 'The Warring States', start: -900, end: -62, span: 'until the villages', status: 'estimate', src: 'est' },
		{ id: 'villages', name: 'The villages and the great wars', start: -62, end: 0, span: 'founding of Konoha to the Nine-Tails attack', status: 'estimate', src: 'db' },
		{ id: 'childhood', name: 'The Third Hokage\u2019s peace', start: 0, end: 12, span: 'Naruto 0–12', status: 'canon', src: 'db' },
		{ id: 'part1', name: 'Part I', start: 12, end: 13.2, span: 'Naruto 12–13', status: 'canon', src: 'db' },
		{ id: 'gap', name: 'The training years', start: 13.2, end: 15.5, span: 'Naruto 13–15', status: 'canon', src: 'db' },
		{ id: 'part2', name: 'Part II', start: 15.5, end: 17.3, span: 'Naruto 15–17', status: 'canon', src: 'db' },
		{ id: 'peace', name: 'The long peace', start: 17.3, end: 32, span: 'Naruto 17–32', status: 'canon', src: 'boruto' },
		{ id: 'boruto', name: 'The next generation', start: 32, end: 37, span: 'Naruto 32 and after', status: 'canon', src: 'boruto' }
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
		{ id: 'tbv', title: 'Boruto: Two Blue Vortex', kind: 'comic', start: 35.5, end: 36, released: 2023, releasedLabel: '2023–', saga: 'boruto-saga', status: 'canon', src: 'boruto' }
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
				{ t: 34, f: -0.4, label: 'Kurama gives his life in Baryon Mode' }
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
				{ t: -1, f: -0.2, label: 'A child who sees the Third War' },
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
				{ t: -1, f: -1, label: 'Sees Kakashi kill Rin', turn: true },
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
		{ beat: 'long-defeat', t: -30, label: 'Three great ninja wars', status: 'reading' },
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
		{ beat: 'fading', t: 34, label: 'Kurama dies; ninja give way to machines', status: 'reading' }
	],
	misfit:
		'Naruto puts a second "first betrayal" in the hero\u2019s own childhood (the Uchiha massacre), so the world-myth and the hero story overlap. It has a long frame myth but no ending yet: Boruto is still running, and its fading comes after the next generation has already arrived.'
};
