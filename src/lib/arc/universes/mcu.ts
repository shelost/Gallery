import type { Universe } from '../types';

const fmt = (t: number) => (t < 0 ? `${Math.abs(Math.round(t)).toLocaleString()} BC` : `${Math.round(t)}`);

export const mcu: Universe = {
	id: 'mcu',
	name: 'Marvel Cinematic Universe',
	kicker: 'Earth-616 as Marvel Studios films it, in calendar years',
	nature: 'Fiction. Marvel Studios sets the canon order in its official timeline.',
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
		gods: { label: 'Marvel Cinematic Universe Wiki, "Gods"', url: 'https://marvelcinematicuniverse.fandom.com/wiki/Gods' }
	},
	ages: [
		{ id: 'ancient', name: 'Gods and Eternals', start: -5000, end: 1000, span: '5000 BC–AD 1000', status: 'canon', src: 'book', depicted: true, note: 'Seen only in prologues: the Eternals land in 5000 BC (Eternals), Bor beats the Dark Elves (Thor: The Dark World) and Odin drives the Frost Giants out of Norway in 965 (Thor).' },
		{ id: 'before', name: 'Before the heroes', start: 1000, end: 1942, span: '1000–1942', status: 'canon', src: 'book', depicted: true, note: 'In flashbacks: Wenwu\u2019s thousand years with the Ten Rings (Shang-Chi), Agatha in Salem in 1693 (WandaVision).' },
		{ id: 'wwii', name: 'World War II', start: 1942, end: 1945, span: '1942–1945', status: 'canon', src: 'book', key: true, depicted: true, note: 'Steve Rogers becomes Captain America and fights Hydra. Captain America: The First Avenger; Agent Carter picks up just after, in 1946.' },
		{ id: 'shield', name: 'The S.H.I.E.L.D. years', start: 1945, end: 2010, span: '1945–2010', status: 'canon', src: 'book', depicted: true, note: 'Peggy Carter and Howard Stark found S.H.I.E.L.D.; Captain Marvel leaves Earth in 1995.' },
		{ id: 'assemble', name: 'Heroes assemble', start: 2010, end: 2012, span: '2010–2012', status: 'canon', src: 'book', depicted: true },
		{ id: 'avengers', name: 'The Avengers era', start: 2012, end: 2018, span: '2012–2018', status: 'canon', src: 'book', depicted: true, note: 'From the Battle of New York to the Avengers\u2019 split.' },
		{ id: 'thanos', name: 'The Infinity War', start: 2018, end: 2018.4, span: '2018', status: 'canon', src: 'book', key: true, depicted: true, note: 'Thanos takes the six Infinity Stones and wipes out half of all life.' },
		{ id: 'blip', name: 'The Blip', start: 2018.4, end: 2023, span: '2018–2023', status: 'canon', src: 'book', key: true, depicted: true, note: 'Half of all life is gone for five years, until the Avengers bring it back.' },
		{ id: 'multiverse', name: 'The multiverse', start: 2023, end: 2028, span: '2023–', status: 'canon', src: 'book', depicted: true, note: 'Loki breaks the Sacred Timeline and other universes start to cross into this one.' }
	],
	sagas: [
		{ id: 'infinity', name: 'The Infinity Saga', start: 1942, end: 2023, status: 'canon', src: 'phases' },
		{ id: 'multi', name: 'The Multiverse Saga', start: 2023, end: 2028, status: 'canon', src: 'phases' }
	],
	works: [
		{ id: 'cafa', title: 'Captain America: The First Avenger', kind: 'film', start: 1942, end: 1945, released: 2011, saga: 'infinity', status: 'canon', src: 'book' },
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
		{ id: 'hawkeye', title: 'Hawkeye', kind: 'series', start: 2024, end: 2024, released: 2021, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'nwh', title: 'Spider-Man: No Way Home', kind: 'film', start: 2024, end: 2024, released: 2021, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'dw', title: 'Deadpool & Wolverine', kind: 'film', start: 2024, end: 2024, released: 2024, saga: 'multi', status: 'canon', src: 'est' },
		{ id: 'mom', title: 'Doctor Strange in the Multiverse of Madness', kind: 'film', start: 2025, end: 2025, released: 2022, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'mk', title: 'Moon Knight', kind: 'series', start: 2025, end: 2025, released: 2022, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'msm', title: 'Ms. Marvel', kind: 'series', start: 2025, end: 2025, released: 2022, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'lt', title: 'Thor: Love and Thunder', kind: 'film', start: 2025, end: 2025, released: 2022, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'wf', title: 'Black Panther: Wakanda Forever', kind: 'film', start: 2025, end: 2025, released: 2022, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'shehulk', title: 'She-Hulk: Attorney at Law', kind: 'series', start: 2025, end: 2025, released: 2022, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'gotg3', title: 'Guardians of the Galaxy Vol. 3', kind: 'film', start: 2026, end: 2026, released: 2023, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'quantum', title: 'Ant-Man and the Wasp: Quantumania', kind: 'film', start: 2026, end: 2026, released: 2023, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'marvels', title: 'The Marvels', kind: 'film', start: 2026, end: 2026, released: 2023, saga: 'multi', status: 'canon', src: 'book' },
		{ id: 'bnw', title: 'Captain America: Brave New World', kind: 'film', start: 2027, end: 2027, released: 2025, saga: 'multi', status: 'estimate', src: 'est' },
		{ id: 'tbolts', title: 'Thunderbolts*', kind: 'film', start: 2027, end: 2027, released: 2025, saga: 'multi', status: 'estimate', src: 'est' }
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
				{ t: 2023.4, f: 0.9, label: 'Goes back to live his life with Peggy' }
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
				{ t: 2025, f: -0.2, label: 'Loses Jane' }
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
		{ beat: 'next-generation', t: 2024, label: 'Sam, Kate, Shuri, Kamala and the young heroes', status: 'reading' }
	],
	misfit:
		'The universe has a creation story but tells it only in passing, and it keeps restarting: the multiverse means no fall is final and the band has no ending. The mentor dies after the restoration, which is out of order for the shared shape.',
	forces: {
		energy: null,
		noEnergy: 'No single energy runs through everything. Power comes from many separate sources: the six Infinity Stones, magic that sorcerers draw from other dimensions, Asgardian and cosmic power, the super-soldier serum, Wakanda\u2019s vibranium and the Quantum Realm.',
		divine: null,
		noDivine: 'No single god. There are many: Asgardians like Odin and Thor, long-lived beings once worshipped as gods; the Celestials, who made the Eternals and seed new worlds; and the gods of Omnipotence City in Thor: Love and Thunder. None rules over everything, and several die.',
		concepts: [
			{ name: 'The Infinity Stones', gloss: 'Six stones (Space, Mind, Reality, Power, Time and Soul), the remnants of singularities from before the universe began. Together in a gauntlet they can do almost anything.', src: 'stones' },
			{ name: 'The Snap and the Blip', gloss: 'Thanos snaps his fingers in 2018 and half of all living things turn to dust. Five years later Bruce Banner brings them back; people call the gap the Blip.', src: 'blip' },
			{ name: 'The Sacred Timeline', gloss: 'In Loki, the Time Variance Authority prunes every branch of time to keep one timeline, on orders from He Who Remains. When he dies the timeline branches into a multiverse.', src: 'tva' }
		]
	}
};
