// Data checked to 23 December 2026, through Avengers: Doomsday (18 December 2026).
import type { Universe } from '../types';

const fmt = (t: number) => (t < 0 ? `${Math.abs(Math.round(t)).toLocaleString()} BC` : `${Math.round(t)}`);

export const mcu: Universe = {
	id: 'mcu',
	name: 'Marvel Cinematic Universe',
	kicker: 'Earth-616 as Marvel Studios films it, in calendar years',
	nature: 'Fiction: superhero films and series that share one world.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#e07b6a', deep: '#3a1c1f', glow: '#ffd27a' },
	mark: 'hex',
	sources: {
		book: { label: 'Marvel Studios: The Official Timeline (Bennett, Hill & Wiacek, DK, 2023)' },
		disney: { label: 'Disney+, "Marvel Cinematic Universe in timeline order"', url: 'https://www.marvel.com/articles/movies/how-to-watch-marvel-movies-in-chronological-order' },
		phases: { label: 'Marvel Studios, phase and saga groupings (Comic-Con 2019, 2022)' },
		release: { label: 'Release dates from Marvel Studios' },
		est: { label: 'This page\u2019s estimate where the official timeline stops (after 2023)' },
		stones: { label: 'Marvel Cinematic Universe Wiki, "Infinity Stones"', url: 'https://marvelcinematicuniverse.fandom.com/wiki/Infinity_Stones' },
		blip: { label: 'Marvel Cinematic Universe Wiki, "Blip"', url: 'https://marvelcinematicuniverse.fandom.com/wiki/Blip' },
		tva: { label: 'Marvel Cinematic Universe Wiki, "Sacred Timeline"', url: 'https://marvelcinematicuniverse.fandom.com/wiki/Sacred_Timeline' },
		gods: { label: 'Marvel Cinematic Universe Wiki, "Gods"', url: 'https://marvelcinematicuniverse.fandom.com/wiki/Gods' },
		p5: { label: 'Wikipedia, "Marvel Cinematic Universe: Phase Five" (settings stated by the filmmakers)', url: 'https://en.wikipedia.org/wiki/Marvel_Cinematic_Universe:_Phase_Five' },
		p6: { label: 'Wikipedia, "Marvel Cinematic Universe: Phase Six" (settings stated by the filmmakers)', url: 'https://en.wikipedia.org/wiki/Marvel_Cinematic_Universe:_Phase_Six' },
		doomsday: { label: 'Wikipedia, "Avengers: Doomsday" (plot and release)', url: 'https://en.wikipedia.org/wiki/Avengers:_Doomsday' }
	},
	ages: [
		{ id: 'ancient', name: 'Gods and Eternals', start: -5000, end: 1000, span: '5000 BC–AD 1000', status: 'canon', src: 'book', depicted: true, note: 'The Eternals land in 5000 BC, Bor beats the Dark Elves and Odin drives the Frost Giants out of Norway in 965.' },
		{ id: 'before', name: 'Before the heroes', start: 1000, end: 1942, span: '1000–1942', status: 'canon', src: 'book', depicted: true, note: 'Wenwu\u2019s thousand years with the Ten Rings; Agatha\u2019s trial in Salem in 1693.' },
		{ id: 'wwii', name: 'World War II', start: 1942, end: 1945, span: '1942–1945', status: 'canon', src: 'book', key: true, depicted: true, note: 'Steve Rogers becomes Captain America and fights Hydra.' },
		{ id: 'shield', name: 'The S.H.I.E.L.D. years', start: 1945, end: 2010, span: '1945–2010', status: 'canon', src: 'book', depicted: true, note: 'Peggy Carter and Howard Stark found S.H.I.E.L.D.; Captain Marvel leaves Earth in 1995.' },
		{ id: 'assemble', name: 'Heroes assemble', start: 2010, end: 2012, span: '2010–2012', status: 'canon', src: 'book', depicted: true },
		{ id: 'avengers', name: 'The Avengers era', start: 2012, end: 2018, span: '2012–2018', status: 'canon', src: 'book', depicted: true, note: 'From the Battle of New York to the Avengers\u2019 split.' },
		{ id: 'thanos', name: 'The Infinity War', start: 2018, end: 2018.4, span: '2018', status: 'canon', src: 'book', key: true, depicted: true, note: 'Thanos takes the six Infinity Stones and wipes out half of all life.' },
		{ id: 'blip', name: 'The Blip', start: 2018.4, end: 2023, span: '2018–2023', status: 'canon', src: 'book', key: true, depicted: true, note: 'Half of all life is gone for five years, until the Avengers bring it back.' },
		{ id: 'multiverse', name: 'The multiverse', start: 2023, end: 2028.5, span: '2023–2028', status: 'canon', src: 'book', depicted: true, note: 'Loki breaks the Sacred Timeline and other universes start to cross into this one.' },
		{ id: 'incursions', name: 'The incursions', start: 2028.5, end: 2029, span: 'c. 2028–', status: 'estimate', src: 'p6', key: true, depicted: true, note: 'Universes collide and die, until Doctor Doom rules a world made from the last of them.' }
	],
	sagas: [
		{ id: 'infinity', name: 'The Infinity Saga', start: 1942, end: 2023, status: 'canon', src: 'phases' },
		{ id: 'multi', name: 'The Multiverse Saga', start: 2023, end: 2029, status: 'canon', src: 'phases' }
	],
	works: [
		{ id: 'cafa', title: 'Captain America: The First Avenger', kind: 'film', start: 1942, end: 1945, released: 2011, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'ff', title: 'The Fantastic Four: First Steps', kind: 'film', start: 1964, end: 1965, released: 2025, saga: 'multi', status: 'canon', src: 'p6', note: 'Set in 1964 on Earth-828, a separate universe with its own history. Its Fantastic Four cross into this world in Avengers: Doomsday.' },
		{ id: 'cm', title: 'Captain Marvel', kind: 'film', start: 1995, end: 1995, released: 2019, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'im1', title: 'Iron Man', kind: 'film', start: 2010, end: 2010, released: 2008, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'im2', title: 'Iron Man 2', kind: 'film', start: 2011, end: 2011, released: 2010, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'hulk', title: 'The Incredible Hulk', kind: 'film', start: 2011, end: 2011, released: 2008, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'thor', title: 'Thor', kind: 'film', start: 2011, end: 2011, released: 2011, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'avengers', title: 'The Avengers', kind: 'film', start: 2012, end: 2012, released: 2012, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'loki', title: 'Loki', kind: 'series', start: 2012, end: 2012, released: 2021, saga: 'multi', status: 'canon', src: 'book', note: 'Leaves 2012 for a place outside time.' },
		{ id: 'im3', title: 'Iron Man 3', kind: 'film', start: 2012, end: 2012, released: 2013, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'thor2', title: 'Thor: The Dark World', kind: 'film', start: 2013, end: 2013, released: 2013, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'ws', title: 'Captain America: The Winter Soldier', kind: 'film', start: 2014, end: 2014, released: 2014, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'gotg', title: 'Guardians of the Galaxy', kind: 'film', start: 2014, end: 2014, released: 2014, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'gotg2', title: 'Guardians of the Galaxy Vol. 2', kind: 'film', start: 2014, end: 2014, released: 2017, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'aou', title: 'Avengers: Age of Ultron', kind: 'film', start: 2015, end: 2015, released: 2015, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'antman', title: 'Ant-Man', kind: 'film', start: 2015, end: 2015, released: 2015, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'cw', title: 'Captain America: Civil War', kind: 'film', start: 2016, end: 2016, released: 2016, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'bw', title: 'Black Widow', kind: 'film', start: 2016, end: 2016, released: 2021, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'bp', title: 'Black Panther', kind: 'film', start: 2016, end: 2016, released: 2018, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'home', title: 'Spider-Man: Homecoming', kind: 'film', start: 2016, end: 2016, released: 2017, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'strange', title: 'Doctor Strange', kind: 'film', start: 2016, end: 2017, released: 2016, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'rag', title: 'Thor: Ragnarok', kind: 'film', start: 2017, end: 2017, released: 2017, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'aw', title: 'Ant-Man and the Wasp', kind: 'film', start: 2018, end: 2018, released: 2018, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'iw', title: 'Avengers: Infinity War', kind: 'film', start: 2018, end: 2018, released: 2018, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'eg', title: 'Avengers: Endgame', kind: 'film', start: 2018, end: 2023, released: 2019, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'wv', title: 'WandaVision', kind: 'series', start: 2023, end: 2023, released: 2021, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'fws', title: 'The Falcon and the Winter Soldier', kind: 'series', start: 2024, end: 2024, released: 2021, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'ffh', title: 'Spider-Man: Far From Home', kind: 'film', start: 2024, end: 2024, released: 2019, saga: 'infinity', status: 'canon', src: 'book' },
		{ id: 'shang', title: 'Shang-Chi', kind: 'film', start: 2024, end: 2024, released: 2021, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'eternals', title: 'Eternals', kind: 'film', start: 2024, end: 2024, released: 2021, saga: 'multi', status: 'canon', src: 'book', note: 'Opens in 5000 BC; the story is set in 2024.' },
		{ id: 'nwh', title: 'Spider-Man: No Way Home', kind: 'film', start: 2024, end: 2024, released: 2021, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'dw', title: 'Deadpool & Wolverine', kind: 'film', start: 2024, end: 2024, released: 2024, saga: 'multi', status: 'canon', src: 'p5' },
		{ id: 'mom', title: 'Doctor Strange in the Multiverse of Madness', kind: 'film', start: 2025, end: 2025, released: 2022, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'lt', title: 'Thor: Love and Thunder', kind: 'film', start: 2025, end: 2025, released: 2022, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'wf', title: 'Black Panther: Wakanda Forever', kind: 'film', start: 2025, end: 2025, released: 2022, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'gotg3', title: 'Guardians of the Galaxy Vol. 3', kind: 'film', start: 2026, end: 2026, released: 2023, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'quantum', title: 'Ant-Man and the Wasp: Quantumania', kind: 'film', start: 2026, end: 2026, released: 2023, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'marvels', title: 'The Marvels', kind: 'film', start: 2026, end: 2026, released: 2023, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'dd', title: 'Daredevil: Born Again', kind: 'series', start: 2026, end: 2027, released: 2025, releasedLabel: '2025–2026', saga: 'multi', status: 'estimate', src: 'p6', note: 'Wilson Fisk becomes mayor of New York and turns the city against its vigilantes.' },
		{ id: 'bnw', title: 'Captain America: Brave New World', kind: 'film', start: 2026.85, end: 2027.4, released: 2025, saga: 'multi', status: 'canon', src: 'p5', note: 'Opens in November 2026; mostly early 2027.' },
		{ id: 'tbolts', title: 'Thunderbolts*', kind: 'film', start: 2027.5, end: 2027.7, released: 2025, saga: 'multi', status: 'canon', src: 'p5', note: 'Set in 2027, after Brave New World. Ends with the team renamed the New Avengers.' },
		{ id: 'bnd', title: 'Spider-Man: Brand New Day', kind: 'film', start: 2028, end: 2028.3, released: 2026, saga: 'multi', status: 'canon', src: 'p6', note: 'Set in 2028, four years after No Way Home.' },
		{ id: 'vq', title: 'VisionQuest', kind: 'series', start: 2028, end: 2028.4, released: 2026, saga: 'multi', status: 'estimate', src: 'p6', note: 'About 18 months after Agatha All Along, around the time of Brand New Day.' },
		{ id: 'doomsday', title: 'Avengers: Doomsday', kind: 'film', start: 2028.5, end: 2028.9, released: 2026, saga: 'multi', status: 'estimate', src: 'doomsday', note: 'Set 14 months after Thunderbolts*. The Avengers, the Fantastic Four (Earth-828) and the X-Men (Earth-10005) face Doctor Doom.' }
	],
	characters: [
		{
			id: 'tony', name: 'Tony Stark', color: '#f0a35e',
			blurb: 'An arms dealer who builds a suit, then spends a decade paying for what he builds.',
			points: [
				{ t: 2010, f: -0.8, label: 'Captured in a cave by his own weapons', turn: true },
				{ t: 2010.5, f: 0.6, label: '"I am Iron Man"' },
				{ t: 2011, f: -0.3, label: 'Poisoned by the reactor keeping him alive' },
				{ t: 2012, f: 0.5, label: 'Flies the nuke through the wormhole', meet: 'nyc', turn: true },
				{ t: 2012.7, f: -0.4, label: 'Panic attacks; his home is destroyed' },
				{ t: 2015, f: -0.5, label: 'Builds Ultron' },
				{ t: 2016, f: -0.7, label: 'The Avengers split', meet: 'civilwar', turn: true },
				{ t: 2018, f: -1, label: 'Loses on Titan; stranded in space', meet: 'snap' },
				{ t: 2022, f: 0.6, label: 'A daughter, a lake house' },
				{ t: 2023, f: 0.3, label: 'Snaps his fingers and dies', meet: 'endgame', turn: true }
			]
		},
		{
			id: 'steve', name: 'Steve Rogers', color: '#7fa6e8',
			blurb: 'A man out of time who finally gets his dance.',
			points: [
				{ t: 1942, f: -0.4, label: 'Rejected by every recruiting office' },
				{ t: 1943, f: 0.5, label: 'The serum; rescues the 107th', turn: true },
				{ t: 1944.6, f: -0.4, label: 'Bucky falls from the train' },
				{ t: 1945, f: -0.9, label: 'Puts the plane down in the ice' },
				{ t: 2011, f: -0.5, label: 'Wakes up seventy years later' },
				{ t: 2012, f: 0.5, label: 'Leads the Avengers in New York', meet: 'nyc' },
				{ t: 2014, f: -0.2, label: 'S.H.I.E.L.D. is Hydra; Bucky is alive' },
				{ t: 2016, f: -0.6, label: 'Fights Tony, gives up the shield', meet: 'civilwar', turn: true },
				{ t: 2018, f: -0.9, label: 'Half of everyone vanishes', meet: 'snap' },
				{ t: 2023, f: 0.8, label: 'Lifts Mjolnir; "Avengers, assemble"', meet: 'endgame', turn: true },
				{ t: 2023.4, f: 0.9, label: 'Goes back to live his life with Peggy' },
				{ t: 2028.5, f: -0.2, label: 'Turns up with Peggy on Earth-828', meet: 'cross' },
				{ t: 2028.9, f: -0.9, label: 'Cannot lift Mjolnir; Doom makes him fight as a gladiator', meet: 'battleworld', turn: true }
			]
		},
		{
			id: 'thor', name: 'Thor', color: '#cfd8e8',
			blurb: 'A prince who loses his hammer, his home, his family and his people, and keeps going.',
			points: [
				{ t: 2011, f: -0.6, label: 'Banished to Earth without his hammer' },
				{ t: 2011.5, f: 0.3, label: 'Worthy again' },
				{ t: 2012, f: 0.4, label: 'Fights beside the Avengers', meet: 'nyc' },
				{ t: 2013, f: -0.4, label: 'His mother is killed' },
				{ t: 2017, f: -0.4, label: 'Loses his hammer, his eye and Asgard itself', turn: true },
				{ t: 2018, f: -0.8, label: 'Thanos kills Loki and half his people', meet: 'snap' },
				{ t: 2018.3, f: -1, label: '"You should have gone for the head"', turn: true },
				{ t: 2023, f: 0.3, label: 'Fights again', meet: 'endgame' },
				{ t: 2025, f: -0.2, label: 'Loses Jane' },
				{ t: 2028.55, f: -0.7, label: 'Finds Loki dead at the End of Time' },
				{ t: 2028.75, f: 0.5, label: 'Given the Odinforce; nearly beats Doom' },
				{ t: 2028.8, f: -1, label: 'Unmasks Doom, sees Tony\u2019s face, hesitates and is killed', meet: 'thor-dies', turn: true }
			]
		},
		{
			id: 'natasha', name: 'Natasha Romanoff', color: '#d86a7c',
			blurb: 'A spy with red in her ledger, who chooses where it ends.',
			points: [
				{ t: 2012, f: 0.3, label: 'Fights in New York', meet: 'nyc' },
				{ t: 2014, f: 0.1, label: 'Dumps S.H.I.E.L.D.\u2019s secrets to the world' },
				{ t: 2016, f: 0.2, label: 'On the run; frees the other Widows', meet: 'civilwar' },
				{ t: 2018, f: -0.7, label: 'The snap', meet: 'snap' },
				{ t: 2023, f: 0.2, label: 'Lets go of the cliff on Vormir', turn: true }
			]
		},
		{
			id: 'doom', name: 'Victor von Doom', short: 'Doom', color: '#7fae7a',
			blurb: 'The ruler of Latveria on Earth-828, who wears Tony Stark\u2019s face and turns the end of the multiverse into a throne.',
			points: [
				{ t: 2028.5, f: -0.9, label: 'His wife and son die when Steve and Peggy cross into his world', meet: 'cross', turn: true },
				{ t: 2028.55, f: -0.3, label: 'Tears the World Heart out of Loki at the End of Time' },
				{ t: 2028.7, f: 0.3, label: 'Seizes the cannons built to keep the worlds apart' },
				{ t: 2028.8, f: 0.5, label: 'Kills Thor', meet: 'thor-dies' },
				{ t: 2028.9, f: 0.9, label: 'Builds one world from the last two universes and rules it as God Emperor', meet: 'battleworld', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: -5000, label: 'The Celestials seed Earth; the Eternals arrive', status: 'reading' },
		{ beat: 'golden-age', t: 1945, label: 'S.H.I.E.L.D.\u2019s secret peace', status: 'reading' },
		{ beat: 'hubris', t: 2015, label: 'Tony builds Ultron to end all wars', who: 'tony', status: 'reading' },
		{ beat: 'betrayal', t: 2016, label: 'The Avengers turn on each other', status: 'reading' },
		{ beat: 'fall', t: 2018, label: 'The snap', status: 'reading' },
		{ beat: 'long-defeat', t: 2020, label: 'Five years of the Blip', status: 'reading' },
		{ beat: 'mentor', t: 2016.5, label: 'Tony takes on Peter Parker', status: 'reading' },
		{ beat: 'call', t: 2010, label: 'Tony in the cave', who: 'tony', status: 'reading' },
		{ beat: 'fellowship', t: 2012, label: 'The Avengers assemble', status: 'reading' },
		{ beat: 'descent', t: 2018.2, label: 'Titan and Wakanda lost', status: 'reading' },
		{ beat: 'sacrifice', t: 2023, label: 'Natasha on Vormir; Tony\u2019s snap', status: 'reading' },
		{ beat: 'turn', t: 2023.1, label: 'The portals open behind Steve', status: 'reading' },
		{ beat: 'restoration', t: 2023.2, label: 'The vanished come back', status: 'reading' },
		{ beat: 'mentor-death', t: 2023.3, label: 'Tony\u2019s funeral; Peter alone', status: 'reading' },
		{ beat: 'fading', t: 2023.4, label: 'Steve passes the shield and grows old', status: 'reading' },
		{ beat: 'next-generation', t: 2024, label: 'Sam, Kate, Shuri, Kamala and the young heroes', status: 'reading' },
		{ beat: 'hubris', t: 2028.55, label: 'Doom takes Loki\u2019s World Heart', who: 'doom', status: 'reading' },
		{ beat: 'sacrifice', t: 2028.7, label: 'Scott Lang and Scott Summers die destroying the cannons', status: 'reading' },
		{ beat: 'fall', t: 2028.9, label: 'The last universes collapse into Doom\u2019s world', status: 'reading' },
		{ beat: 'long-defeat', t: 2028.95, label: 'Doom rules as God Emperor; the heroes live false lives', status: 'reading' }
	],
	misfit:
		'The universe has a creation story but tells it only in passing, and it keeps restarting: the multiverse means no fall is final and the band has no ending. The mentor dies after the restoration, which is out of order for the shared shape. The band now stops on a second fall, with Doom ruling.',
	forces: {
		energy: null,
		noEnergy: 'No single energy runs through everything. Power comes from many separate sources: the six Infinity Stones, magic that sorcerers draw from other dimensions, Asgardian and cosmic power, the super-soldier serum, Wakanda\u2019s vibranium and the Quantum Realm.',
		divine: null,
		noDivine: 'No single god. There are many: Asgardians like Odin and Thor, long-lived beings once worshipped as gods; the Celestials, who made the Eternals and seed new worlds; and the gods of Omnipotence City in Thor: Love and Thunder. None rules over everything, and several die. At the end of Avengers: Doomsday, Doctor Doom makes himself God Emperor of a world he built from dying universes.',
		concepts: [
			{ name: 'The Infinity Stones', gloss: 'Six stones (Space, Mind, Reality, Power, Time and Soul), the remnants of singularities from before the universe began. Together in a gauntlet they can do almost anything.', src: 'stones' },
			{ name: 'The Snap and the Blip', gloss: 'Thanos snaps his fingers in 2018 and half of all living things turn to dust. Five years later Bruce Banner brings them back; people call the gap the Blip.', src: 'blip' },
			{ name: 'The Sacred Timeline', gloss: 'In Loki, the Time Variance Authority prunes every branch of time to keep one timeline, on orders from He Who Remains. When he dies the timeline branches into a multiverse.', src: 'tva' },
			{ name: 'Incursions', gloss: 'When two universes collide, both die. In Avengers: Doomsday only three Earths are left (the Avengers\u2019, the Fantastic Four\u2019s and the X-Men\u2019s), and Doom makes one world out of what remains.', src: 'doomsday' }
		]
	},
	picturesTitle: 'Places it was filmed or modelled on',
	cover: { src: '/arc/mcu/midtown-skyline.webp', title: 'Midtown Manhattan at sunset, the city where the Avengers fight the Battle of New York and most of the heroes live', credit: 'King of Hearts, panorama from Weehawken, 2021, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'The Midtown Manhattan skyline across the Hudson River at sunset, under pink and grey clouds', t: 2012.35 },
	pictures: [
		{ src: '/arc/mcu/winge-thor-giants.webp', title: 'Thor\u2019s Fight with the Giants: the Norse myth behind Asgard\u2019s war with the Frost Giants', credit: 'M\u00e5rten Eskil Winge, 1872, Nationalmuseum, Stockholm, via Wikimedia Commons', licence: 'Public domain', kind: 'influence', alt: 'Thor in red raises his hammer from a goat-drawn chariot while giants fall back under lightning', t: 965 },
		{ src: '/arc/mcu/trylon-perisphere.webp', title: 'The Trylon and Perisphere, 1939 New York World\u2019s Fair, the kind of fair Howard Stark\u2019s Expo is modelled on', credit: 'Samuel H. Gottscho, Metropolitan Museum of Art, via Wikimedia Commons', licence: 'CC0', kind: 'influence', alt: 'A tall white spire beside a huge white sphere, in black and white, under a dark sky', t: 1943 },
		{ src: '/arc/mcu/park-avenue-viaduct.webp', title: 'The Park Avenue Viaduct at Grand Central, Manhattan, where the Battle of New York is fought', credit: 'Beyond My Ken, via Wikimedia Commons', licence: 'CC BY-SA 4.0', kind: 'place', alt: 'A raised road on stone arches crossing 42nd Street in front of Grand Central Terminal, with crowds below', t: 2012.35 },
		{ src: '/arc/mcu/leipzig-halle-airport.webp', title: 'Leipzig/Halle Airport, Germany, filmed as the airport where the Avengers fight each other', credit: 'Timuema, 2005, via Wikimedia Commons', licence: 'CC BY-SA 3.0', kind: 'place', alt: 'A passenger jet crossing a bridge over a motorway at the edge of an airport', t: 2016 },
		{ src: '/arc/mcu/edinburgh-cockburn-street.webp', title: 'Cockburn Street in Edinburgh\u2019s Old Town. Wanda and Vision are ambushed in Edinburgh, and it was filmed there', credit: 'David Monniaux, 2005, via Wikimedia Commons', licence: 'CC BY-SA 3.0', kind: 'place', alt: 'A curving street of tall Victorian stone buildings with turrets and shopfronts', t: 2018.1 }
	]
};
