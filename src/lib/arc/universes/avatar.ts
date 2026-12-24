import type { Universe } from '../types';

/*
 * Data checked to 23 December 2026, through Avatar: Seven Havens Book 1
 * (Paramount+, 9–30 October 2026), Avatar Aang: The Last Airbender
 * (Paramount+, 25 July 2026) and season 2 of Netflix\u2019s live-action series
 * (25 June 2026). This is the world of Nickelodeon\u2019s Avatar, made by Michael
 * Dante DiMartino and Bryan Konietzko, not James Cameron\u2019s films.
 *
 * t is a year counted from 0 AG, the year Sozin used his comet to wipe out
 * the Air Nomads and start the Hundred Year War. BG and AG ("before" and
 * "after the genocide") are the Avatar Wiki\u2019s dating, not the shows\u2019: the
 * shows count in relative years ("a hundred years", "seventy years after
 * Aang"). The wiki works its years back from those, so most ages here are
 * marked as estimates; the war and Korra\u2019s years are stated on screen.
 */
const fmt = (t: number) => (t < 0 ? `${Math.abs(Math.round(t)).toLocaleString()} BG` : `${Math.round(t)} AG`);

export const avatar: Universe = {
	id: 'avatar',
	name: 'Avatar: The Last Airbender',
	kicker: 'The four nations and the Avatar, counted from the year the Air Nomads were wiped out',
	nature: 'Fiction. The Nickelodeon series, Avatar Studios\u2019 films and series, and the official novels and comics are the canon; the 2010 film and the Netflix series are adaptations.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#6fb5c9', deep: '#13242c', glow: '#f2b45a' },
	mark: 'quarters',
	sources: {
		atla: { label: 'Avatar: The Last Airbender, created by Michael Dante DiMartino and Bryan Konietzko (Nickelodeon, 2005–2008)' },
		korra: { label: 'The Legend of Korra, by DiMartino and Konietzko (Nickelodeon, 2012–2014), including "Beginnings" (Book 2, 2013)' },
		wiki: { label: 'Avatar Wiki, "Avatar" and its BG/AG dating', url: 'https://avatar.fandom.com/wiki/Avatar' },
		timeline: { label: 'History of the World of Avatar, a fan timeline in Avatar Wiki dating', url: 'https://avatar-timeline.netlify.app' },
		novels: { label: 'Chronicles of the Avatar novels (Amulet/Abrams): F. C. Yee on Kyoshi and Yangchen, Randy Ribay on Roku (2019–2025)' },
		comics: { label: 'Dark Horse comics: Gene Luen Yang\u2019s Avatar trilogies (2012–2017) and Michael Dante DiMartino\u2019s Korra comics (2017–2020)' },
		release: { label: 'Release dates from Nickelodeon, Paramount, Netflix, Dark Horse and Abrams' },
		netflix: { label: 'Netflix Tudum, "Avatar: The Last Airbender season 2 release date"', url: 'https://www.netflix.com/tudum/articles/avatar-the-last-airbender-season-2-release-date' },
		aangfilm: { label: 'TheWrap, "Paramount+ sets July premiere for Avatar Aang: The Last Airbender" (2026)', url: 'https://www.thewrap.com/creative-content/movies/avatar-aang-the-last-airbender-release-date-streaming-paramount-plus/' },
		aangwhen: { label: 'Inverse, "Avatar Aang: The Last Airbender" review (2026): set 13 years after the series', url: 'https://www.inverse.com/entertainment/avatar-aang-the-last-airbender-review' },
		havens: { label: 'Nerdist, "How long does Avatar: Seven Havens take place after Legend of Korra?" (2026)', url: 'https://nerdist.com/article/avatar-seven-havens-lore-timeline-legend-of-korra/' },
		havens1: { label: 'Paramount+, "Avatar: Seven Havens Book 2: everything you need to know" (2026)', url: 'https://www.paramountplus.com/sneak-peak/avatar-seven-havens-book-2-everything-you-need-to-know/' },
		arc: { label: 'This page\u2019s reading of the series, films and novels' },
		influences: { label: 'Wikipedia, "Avatar: The Last Airbender", Influences: Chinese art and history; the Forbidden City and the Great Wall for Ba Sing Se; Inuit and Sireniki cultures for the Water Tribes', url: 'https://en.wikipedia.org/wiki/Avatar:_The_Last_Airbender#Influences' }
	},
	cover: {
		src: '/arc/avatar/cover.webp',
		title: 'A Thousand Li of Rivers and Mountains (section)',
		credit: 'Wang Ximeng, ink and colour on silk, 1113, Palace Museum, Beijing',
		licence: 'Public domain',
		kind: 'influence',
		alt: 'A Song dynasty handscroll in blue and green: steep turquoise peaks rise from a wide golden-green lake, with a long covered bridge and pavilions at the water\u2019s edge.',
		t: 99.5
	},
	picturesTitle: 'The art and places it drew on',
	pictures: [
		{
			src: '/arc/avatar/igloo-building.webp',
			title: 'Building an igloo',
			credit: 'Frank E. Kleinschmidt, photograph, 1924',
			licence: 'Public domain',
			kind: 'influence',
			alt: 'Black-and-white photograph: people in fur parkas cut and stack snow blocks into a half-built snow house while children and sled dogs wait on the ice.',
			t: 99.05
		},
		{
			src: '/arc/avatar/lyon-igloo-village.webp',
			title: 'An Inuit snow village',
			credit: 'George Francis Lyon, engraving, 1824',
			licence: 'Public domain',
			kind: 'influence',
			alt: 'Engraving of a cluster of domed snow houses with dogs on the roofs, and a family in fur clothing walking across the snow in front of them.',
			t: 99.3
		},
		{
			src: '/arc/avatar/great-wall-mutianyu.webp',
			title: 'The Great Wall at Mutianyu',
			credit: 'Photograph by Velatrix, 2006',
			licence: 'CC0',
			kind: 'place',
			alt: 'A crenellated stone wall with a square watchtower winds along a ridge of green wooded mountains under a blue sky with white clouds.',
			t: 99.6
		},
		{
			src: '/arc/avatar/forbidden-city.webp',
			title: 'The Forbidden City, Beijing',
			credit: 'Photograph by G\u00fcldem \u00dcst\u00fcn, 2018',
			licence: 'CC BY 2.0',
			kind: 'place',
			alt: 'Rows of golden-roofed palace halls behind a long red wall and a moat, seen from a hill, with the modern city on the skyline beyond.',
			t: 99.7
		}
	],
	forces: {
		energy: {
			name: 'Chi',
			gloss:
				'The life energy that flows through the body. Benders move their own chi with the forms of their art to move an element; chi blockers like Ty Lee shut it off with strikes, and Guru Pathik opens its seven chakras for Aang. Energybending, the art of the lion turtles, bends a person\u2019s life energy itself, and can take bending away.',
			src: 'atla'
		},
		divine: null,
		noDivine:
			'No creator or ruling god. Raava, the spirit of light and peace, and Vaatu, the spirit of darkness and chaos, are the oldest spirits, and Raava fused with Wan to make the Avatar; but they are spirits among many, not gods, and nobody worships them. The lion turtles, who once gave people bending, are guardians, not gods.',
		concepts: [
			{
				name: 'The Avatar cycle',
				gloss:
					'Raava\u2019s spirit, joined to a human, is reborn in each nation in turn: Water, Earth, Fire, Air. Each Avatar masters all four elements and can call on every past life in the Avatar State; if the Avatar dies in that state, the cycle ends.',
				src: 'korra'
			},
			{
				name: 'The four nations',
				gloss:
					'Water Tribes, Earth Kingdom, Fire Nation and Air Nomads, each built around one element and its bending. The Avatar exists to keep them in balance; the Hundred Year War begins when the Fire Nation breaks it.',
				src: 'atla'
			},
			{
				name: 'The Spirit World',
				gloss:
					'A world beside the human one, of spirits and the dead. The Avatar is the bridge between the two. Korra leaves the spirit portals open in 171 AG, and spirits live among people again.',
				src: 'korra'
			}
		]
	},
	ages: [
		{ id: 'spirits', name: 'Raava and Vaatu', start: -19829, end: -9850, span: 'c. 19,829–9,850 BG', status: 'estimate', src: 'wiki', depicted: false, note: 'The spirits of light and dark fight for ten thousand years, between one Harmonic Convergence and the next. Told only by Raava in "Beginnings".' },
		{ id: 'wan', name: 'Wan, the first Avatar', start: -9850, end: -9770, span: 'c. 9,850–9,770 BG', status: 'estimate', src: 'wiki', depicted: true, note: 'People live on the backs of lion turtles and borrow bending from them. Wan frees Vaatu by mistake, then fuses with Raava at Harmonic Convergence. Shown in "Beginnings", which Korra remembers as her first life.' },
		{ id: 'cycle', name: 'The early Avatars', start: -9770, end: -420, span: 'c. 9,770–420 BG', status: 'estimate', src: 'wiki', depicted: false, note: 'Nine thousand years of Avatars, nearly all unnamed. The four nations form as people leave the lion turtles.' },
		{ id: 'yangchen', name: 'Avatar Yangchen', start: -420, end: -345, span: 'c. 420–345 BG', status: 'estimate', src: 'timeline', depicted: true, note: 'The Air Nomad Avatar who gave the Air Temples their place in the world. Shown in the Yangchen novels.' },
		{ id: 'kyoshi', name: 'Kuruk and Kyoshi', start: -345, end: -82, span: 'c. 345–82 BG', status: 'estimate', src: 'timeline', depicted: true, note: 'Kuruk dies young; Kyoshi, born in 312 BG, lives 230 years and is feared as much as loved. Shown in the Kyoshi novels.' },
		{ id: 'roku', name: 'Roku and Sozin', start: -82, end: 0, span: 'c. 82 BG–0 AG', status: 'estimate', src: 'timeline', depicted: true, note: 'Two friends, an Avatar and a prince, born the same year. Sozin becomes Fire Lord and plans a war; Roku stops him once, and dies in a volcano in 12 BG while Sozin looks on. Shown in flashback in the series and in the Roku novels.' },
		{ id: 'war', name: 'The Hundred Year War', start: 0, end: 99, span: '0–99 AG', status: 'canon', src: 'atla', key: true, depicted: true, note: 'Sozin\u2019s Comet powers the Fire Nation\u2019s attack on the Air Temples; every Air Nomad but Aang is killed, and Aang is frozen in an iceberg for a century. Shown in flashback.' },
		{ id: 'journey', name: 'Aang\u2019s journey', start: 99, end: 100, span: '99–100 AG', status: 'canon', src: 'atla', key: true, depicted: true, note: 'The year the original series covers, from the iceberg to the comet\u2019s return.' },
		{ id: 'postwar', name: 'Aang\u2019s generation', start: 100, end: 170, span: 'c. 100–170 AG', status: 'estimate', src: 'wiki', depicted: true, note: 'The colonies are untangled and Republic City is founded. Shown in the comics and the Aang film; Aang dies in 153 AG.' },
		{ id: 'korra', name: 'Republic City and Korra', start: 170, end: 175, span: '170–175 AG', status: 'canon', src: 'korra', key: true, depicted: true, note: 'Seventy years after Aang\u2019s war, an age of radio, cars and airships.' },
		{ id: 'after', name: 'After Korra', start: 175, end: 390, span: 'c. 175–390 AG', status: 'estimate', src: 'havens', depicted: false, note: 'Two centuries told only in passing in Seven Havens: a cataclysm blamed on an Avatar breaks the world, and people come to fear the Avatar.' },
		{ id: 'havens', name: 'The Seven Havens', start: 390, end: 405, span: 'c. 399 AG', status: 'estimate', src: 'havens', depicted: true, note: 'About 225 years after Korra. The Earth Avatar Pavi and her twin Nisha in the last strongholds of civilisation.' }
	],
	sagas: [
		{ id: 'chronicles', name: 'Chronicles of the Avatar (novels)', start: -420, end: -60, status: 'canon', src: 'novels' },
		{ id: 'tla', name: 'Avatar: The Last Airbender', start: 99, end: 113, status: 'canon', src: 'atla' },
		{ id: 'lok', name: 'The Legend of Korra', start: 170, end: 175, status: 'canon', src: 'korra' }
	],
	works: [
		{ id: 'beginnings', title: 'Beginnings (The Legend of Korra)', kind: 'series', start: -9850, end: -9770, released: 2013, saga: 'lok', status: 'canon', src: 'korra', note: 'Korra remembers her first life: Wan, Raava and the first Avatar.' },
		{ id: 'yangchen-novels', title: 'Dawn of Yangchen and Legacy of Yangchen', kind: 'book', start: -400, end: -398, released: 2022, releasedLabel: '2022–2023', saga: 'chronicles', status: 'estimate', src: 'novels', note: 'Yangchen as a young Avatar, keeping the peace between the nations.' },
		{ id: 'kyoshi-novels', title: 'The Rise of Kyoshi and The Shadow of Kyoshi', kind: 'book', start: -296, end: -294, released: 2019, releasedLabel: '2019–2020', saga: 'chronicles', status: 'estimate', src: 'novels', note: 'Kyoshi at sixteen and seventeen.' },
		{ id: 'roku-novels', title: 'The Reckoning of Roku and The Awakening of Roku', kind: 'book', start: -66, end: -62, released: 2024, releasedLabel: '2024–2025', saga: 'chronicles', status: 'estimate', src: 'novels', note: 'Roku as a young man, learning to be the Avatar.' },
		{ id: 'atla', title: 'Avatar: The Last Airbender', kind: 'series', start: 99, end: 100, released: 2005, releasedLabel: '2005–2008', saga: 'tla', status: 'canon', src: 'atla' },
		{ id: 'film2010', title: 'The Last Airbender (2010 film)', kind: 'film', start: 99, end: 99.4, released: 2010, status: 'adaptation', src: 'release', note: 'A live-action retelling of the first season.' },
		{ id: 'netflix', title: 'Avatar: The Last Airbender (Netflix)', kind: 'series', start: 99, end: 99.8, released: 2024, releasedLabel: '2024–2026', status: 'adaptation', src: 'netflix', note: 'A live-action retelling of the first two seasons.' },
		{ id: 'promise', title: 'The Promise, The Search and The Rift', kind: 'comic', start: 100, end: 102, released: 2012, releasedLabel: '2012–2014', saga: 'tla', status: 'canon', src: 'comics', note: 'The year after the war: the colonies, Zuko\u2019s mother and the first steps toward Republic City.' },
		{ id: 'aangfilm', title: 'Avatar Aang: The Last Airbender', kind: 'film', start: 113, end: 113, released: 2026, saga: 'tla', status: 'estimate', src: 'aangwhen', note: 'A grown Aang, about thirteen years after the war, looks for the last traces of his people.' },
		{ id: 'lok', title: 'The Legend of Korra', kind: 'series', start: 170, end: 174, released: 2012, releasedLabel: '2012–2014', saga: 'lok', status: 'canon', src: 'korra' },
		{ id: 'turf', title: 'Turf Wars', kind: 'comic', start: 174, end: 174.5, released: 2017, releasedLabel: '2017–2018', saga: 'lok', status: 'canon', src: 'comics' },
		{ id: 'ruins', title: 'Ruins of the Empire', kind: 'comic', start: 174.5, end: 175, released: 2019, releasedLabel: '2019–2020', saga: 'lok', status: 'canon', src: 'comics' },
		{ id: 'havens', title: 'Avatar: Seven Havens', kind: 'series', start: 399, end: 399, released: 2026, status: 'estimate', src: 'havens1', note: 'Pavi and Nisha, about 225 years after Korra.' }
	],
	characters: [
		{
			id: 'aang', name: 'Aang', color: '#f2b45a',
			blurb: 'The last airbender, who wakes a hundred years late to a world at war.',
			points: [
				{ t: -12, f: 0.3, label: 'Born an Air Nomad, raised by Monk Gyatso at the Southern Air Temple' },
				{ t: 0, f: -0.6, label: 'Told he is the Avatar and to be sent away, he runs; the storm freezes him in ice as the war begins', turn: true },
				{ t: 99, f: 0.2, label: 'Katara and Sokka break him out of the iceberg', meet: 'iceberg' },
				{ t: 99.05, f: -0.7, label: 'Finds Gyatso\u2019s bones at the Southern Air Temple and learns his people are gone' },
				{ t: 99.75, f: -1, label: 'Struck down by Azula in the crystal catacombs under Ba Sing Se', turn: true, meet: 'catacombs' },
				{ t: 100, f: 0.9, label: 'Takes Ozai\u2019s bending without killing him; the war ends', turn: true, meet: 'comet' },
				{ t: 113, f: 0.6, label: 'A grown Avatar, reunited with his friends to look for the last traces of his people' },
				{ t: 153, f: 0.2, label: 'Dies at sixty-six; the Avatar is reborn in the Water Tribe' }
			]
		},
		{
			id: 'katara', name: 'Katara', color: '#7fb8e0',
			blurb: 'The last waterbender of the South Pole, who keeps the group whole.',
			points: [
				{ t: 94, f: -0.8, label: 'Her mother is killed in a Fire Nation raid', turn: true },
				{ t: 99, f: 0.3, label: 'Finds Aang in the iceberg and leaves home to teach him', meet: 'iceberg' },
				{ t: 99.75, f: -0.5, label: 'Brings Aang back with spirit water after Azula\u2019s lightning', meet: 'catacombs' },
				{ t: 100, f: 0.7, label: 'Beats Azula beside Zuko as the comet passes', meet: 'comet' },
				{ t: 153, f: -0.3, label: 'Aang dies' },
				{ t: 170, f: 0.3, label: 'An old healer at the South Pole, Korra\u2019s teacher' }
			]
		},
		{
			id: 'zuko', name: 'Zuko', color: '#e07a7a',
			blurb: 'The banished prince who has to choose his own honour.',
			points: [
				{ t: 96, f: -0.9, label: 'Burned and banished by his father, sent to hunt the Avatar', turn: true },
				{ t: 99, f: -0.4, label: 'Hunting Aang across the world with his uncle Iroh' },
				{ t: 99.75, f: -0.6, label: 'Turns on Iroh and sides with Azula in Ba Sing Se', meet: 'catacombs', turn: true },
				{ t: 99.85, f: 0.2, label: 'Leaves his father and joins Aang to teach him firebending', turn: true },
				{ t: 100, f: 0.7, label: 'Crowned Fire Lord as the war ends', meet: 'comet' },
				{ t: 171.9, f: 0.4, label: 'Old, and no longer Fire Lord, he helps Korra against the Red Lotus' }
			]
		},
		{
			id: 'toph', name: 'Toph Beifong', short: 'Toph',
			blurb: 'The blind earthbender who sees through the ground and invents metalbending.',
			points: [
				{ t: 99.3, f: -0.2, label: 'A rich family\u2019s hidden daughter, fighting in secret' },
				{ t: 99.4, f: 0.4, label: 'Runs away to teach Aang earthbending' },
				{ t: 99.75, f: 0.6, label: 'Bends metal, which no one had done before', turn: true },
				{ t: 100, f: 0.7, label: 'Brings down the Fire Nation\u2019s airships with Sokka', meet: 'comet' },
				{ t: 174, f: 0.3, label: 'An old woman in the swamp; helps Korra clear the poison from her body', meet: 'swamp' }
			]
		},
		{
			id: 'korra', name: 'Korra', color: '#9fd0a8',
			blurb: 'The Avatar after Aang, who loses nearly everything and comes back gentler.',
			points: [
				{ t: 157, f: 0.4, label: 'At four, shows the White Lotus she can bend three elements' },
				{ t: 170, f: 0.4, label: 'Comes to Republic City to learn airbending from Tenzin' },
				{ t: 170.9, f: -0.7, label: 'Amon takes her bending; Aang\u2019s spirit gives it back', turn: true },
				{ t: 171.5, f: -0.6, label: 'Unalaq tears Raava out of her and her past lives are lost' },
				{ t: 171.55, f: 0.6, label: 'Beats Vaatu and leaves the spirit portals open', turn: true },
				{ t: 171.9, f: -1, label: 'Poisoned by the Red Lotus, nearly killed in the Avatar State', turn: true },
				{ t: 174, f: -0.5, label: 'Three years of recovery; finds Toph in the swamp', meet: 'swamp' },
				{ t: 174.8, f: 0.6, label: 'Ends Kuvira\u2019s war by understanding her, and leaves for the Spirit World with Asami', turn: true }
			]
		},
		{
			id: 'kyoshi', name: 'Kyoshi',
			blurb: 'The Avatar nobody knew about, who lives 230 years and is feared for her justice.',
			points: [
				{ t: -312, f: -0.6, label: 'Born the Avatar after Kuruk; left behind by her parents in a village that fears her' },
				{ t: -296, f: -0.4, label: 'Found to be the Avatar, when everyone thought it was her friend Yun', turn: true },
				{ t: -295, f: -0.8, label: 'Her mentor Kelsang is killed; she flees and lives among outlaws', turn: true },
				{ t: -294, f: -0.2, label: 'Brings down Jianzhu and Yun, at a cost' },
				{ t: -270, f: 0.6, label: 'Splits her peninsula from the mainland to stop Chin the Conqueror', turn: true },
				{ t: -82, f: 0.4, label: 'Dies; Roku is born in the Fire Nation' }
			]
		}
	],
	beats: [
		{ beat: 'hubris', t: -9840, label: 'Wan pulls Raava and Vaatu apart and frees the spirit of darkness', status: 'reading' },
		{ beat: 'creation', t: -9829, label: 'Wan fuses with Raava at Harmonic Convergence: the first Avatar', status: 'reading' },
		{ beat: 'golden-age', t: -400, label: 'Four nations kept in balance by the Avatar', status: 'reading' },
		{ beat: 'hubris', t: -40, label: 'Sozin dreams of spreading the Fire Nation\u2019s prosperity by force', status: 'reading' },
		{ beat: 'betrayal', t: -12, label: 'Sozin leaves Roku to die in the volcano', status: 'reading' },
		{ beat: 'fall', t: 0, label: 'Sozin\u2019s Comet: the Air Nomads are wiped out', status: 'reading' },
		{ beat: 'hidden-heir', t: 0.1, label: 'Aang lies frozen in an iceberg for a century', who: 'aang', status: 'reading' },
		{ beat: 'long-defeat', t: 50, label: 'The Hundred Year War, with no Avatar', status: 'reading' },
		{ beat: 'call', t: 99, label: 'Katara and Sokka break Aang out of the ice', who: 'aang', status: 'reading' },
		{ beat: 'mentor-death', t: 99.05, label: 'Gyatso\u2019s bones at the Southern Air Temple', who: 'aang', status: 'reading' },
		{ beat: 'mentor', t: 99.1, label: 'Roku speaks to Aang at the Fire Temple', who: 'aang', status: 'reading' },
		{ beat: 'fellowship', t: 99.2, label: 'Aang, Katara, Sokka and Appa; later Toph and Zuko', status: 'reading' },
		{ beat: 'temptation', t: 99.74, label: 'Azula offers Zuko his father and his honour back', who: 'zuko', status: 'reading' },
		{ beat: 'descent', t: 99.75, label: 'Aang dies in the catacombs and is brought back', who: 'aang', status: 'reading' },
		{ beat: 'turn', t: 99.99, label: 'A lion turtle teaches Aang energybending on the eve of the comet', status: 'reading' },
		{ beat: 'restoration', t: 100.05, label: 'Zuko is crowned and the war ends', status: 'reading' },
		{ beat: 'next-generation', t: 170, label: 'Korra and the children of Aang\u2019s friends in Republic City', status: 'reading' },
		{ beat: 'descent', t: 171.9, label: 'Poisoned by the Red Lotus', who: 'korra', status: 'reading' },
		{ beat: 'exile', t: 172, label: 'Three years away from the world, healing', who: 'korra', status: 'reading' },
		{ beat: 'return', t: 174.8, label: 'Korra stops Kuvira with compassion, not force', who: 'korra', status: 'reading' },
		{ beat: 'fall', t: 380, label: 'A cataclysm blamed on an Avatar shatters the world', status: 'reading' },
		{ beat: 'call', t: 399, label: 'Pavi learns she is the Avatar in a world that fears one', status: 'reading' }
	],
	cyclic: true,
	lineage: {
		title: 'The Fire Lords, Roku\u2019s line and Aang\u2019s family',
		people: [
			{ id: 'sozin', name: 'Fire Lord Sozin' },
			{ id: 'roku', name: 'Avatar Roku', partners: ['ta-min'] },
			{ id: 'ta-min', name: 'Ta Min' },
			{ id: 'azulon', name: 'Fire Lord Azulon', parents: ['sozin'] },
			{ id: 'rina', name: 'Rina', parents: ['roku', 'ta-min'] },
			{ id: 'iroh', name: 'Iroh', parents: ['azulon'] },
			{ id: 'ozai', name: 'Fire Lord Ozai', parents: ['azulon'], partners: ['ursa'] },
			{ id: 'ursa', name: 'Ursa', parents: ['rina'] },
			{ id: 'lu-ten', name: 'Lu Ten', parents: ['iroh'] },
			{ id: 'zuko', name: 'Zuko', parents: ['ozai', 'ursa'], character: 'zuko' },
			{ id: 'azula', name: 'Azula', parents: ['ozai', 'ursa'] },
			{ id: 'izumi', name: 'Fire Lord Izumi', parents: ['zuko'] },
			{ id: 'aang', name: 'Aang', partners: ['katara'], character: 'aang' },
			{ id: 'katara', name: 'Katara', character: 'katara' },
			{ id: 'bumi', name: 'Bumi', parents: ['aang', 'katara'] },
			{ id: 'kya', name: 'Kya', parents: ['aang', 'katara'] },
			{ id: 'tenzin', name: 'Tenzin', parents: ['aang', 'katara'] }
		]
	},
	misfit:
		'The magic never fades: at the end of Korra\u2019s second book the spirits come back into the human world for good, the opposite of the usual ending. The Avatar is a world-myth reborn as a hero every generation, so the hero beats run again and again on one cycle, and Seven Havens turns the restorer into the thing people fear. The mentor does not die either: Iroh lives, and the guides are past lives of the hero himself.',
};
