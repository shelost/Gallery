import type { Universe } from '../types';

const fmt = (t: number) => (t < 0 ? `${Math.abs(Math.round(t)).toLocaleString()} BBY` : `${Math.round(t)} ABY`);

export const starwars: Universe = {
	id: 'starwars',
	name: 'Star Wars',
	kicker: 'A galaxy far, far away, counted in years before and after the Battle of Yavin',
	nature: 'Fiction. Lucasfilm keeps an official canon; most Old Republic stories are Legends.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#7fa8d9', deep: '#1d2a44', glow: '#f2c46b' },
	mark: 'orbits',
	sources: {
		eras: { label: 'Lucasfilm, "The eras of Star Wars", StarWars.com (2023)', url: 'https://www.starwars.com/news/star-wars-eras-timeline' },
		timeline: { label: 'Star Wars: Timelines (Lucasfilm / DK, 2023)' },
		wook: { label: 'Wookieepedia, "Timeline of canon media"', url: 'https://starwars.fandom.com/wiki/Timeline_of_canon_media' },
		legends: { label: 'Wookieepedia, "Timeline of Legends media"', url: 'https://starwars.fandom.com/wiki/Timeline_of_Legends_media' },
		release: { label: 'Release dates from Lucasfilm and the publishers' },
		arc: { label: 'This page\u2019s reading of the films and series' },
		force: { label: 'Wookieepedia, "The Force"', url: 'https://starwars.fandom.com/wiki/The_Force' },
		ones: { label: 'Wookieepedia, "Ones"', url: 'https://starwars.fandom.com/wiki/Ones' },
		jedi: { label: 'Wookieepedia, "Jedi Order"', url: 'https://starwars.fandom.com/wiki/Jedi_Order' },
		two: { label: 'Wookieepedia, "Rule of Two"', url: 'https://starwars.fandom.com/wiki/Rule_of_Two' },
		chosen: { label: 'Wookieepedia, "Prophecy of the Chosen One"', url: 'https://starwars.fandom.com/wiki/Prophecy_of_the_Chosen_One' }
	},
	ages: [
		{ id: 'dawn', name: 'Dawn of the Jedi', start: -36500, end: -25000, span: 'c. 36,500–25,000 BBY', status: 'legends', src: 'legends', depicted: true, note: 'Shown in the Legends comic Dawn of the Jedi (2012–2014), from 36,453 BBY. Lucasfilm named the era in 2023.' },
		{ id: 'founding', name: 'The early Republic', start: -25000, end: -5000, span: 'c. 25,000–5,000 BBY', status: 'canon', src: 'eras', depicted: false, note: 'The Republic is founded about 25,000 BBY. These twenty thousand years are told only in histories and guidebooks, not shown in any story.' },
		{ id: 'old', name: 'The Old Republic', start: -5000, end: -500, span: 'c. 5,000–500 BBY', status: 'canon', src: 'eras', depicted: true, note: 'An official era, shown almost only in Legends: Tales of the Jedi, Knights of the Old Republic, The Old Republic and the Darth Bane novels.' },
		{ id: 'high', name: 'The High Republic', start: -500, end: -100, span: 'c. 500–100 BBY', status: 'canon', src: 'eras', depicted: true, note: 'The Jedi at their height. Shown in canon books and comics, and in The Acolyte.' },
		{ id: 'fall', name: 'Fall of the Jedi', start: -100, end: -22, span: 'c. 100–22 BBY', status: 'canon', src: 'eras', depicted: true, note: 'The Sith return in secret. The Phantom Menace and Attack of the Clones.' },
		{ id: 'clonewars', name: 'The Clone Wars', start: -22, end: -19, span: '22–19 BBY', status: 'canon', src: 'eras', key: true, depicted: true, note: 'The Republic\u2019s clone army against the Separatists, ending in Order 66.' },
		{ id: 'empire', name: 'Reign of the Empire', start: -19, end: -5, span: '19–5 BBY', status: 'canon', src: 'eras', depicted: true },
		{ id: 'rebellion', name: 'The Rebellion', start: -5, end: 5, span: '5 BBY–5 ABY', status: 'canon', src: 'eras', key: true, depicted: true, note: 'The Galactic Civil War, from the first rebel cells to the Battle of Jakku. The original trilogy.' },
		{ id: 'newrep', name: 'The New Republic', start: 5, end: 28, span: '5–28 ABY', status: 'canon', src: 'eras', depicted: true },
		{ id: 'firstorder', name: 'The First Order', start: 28, end: 36, span: '28–35 ABY', status: 'canon', src: 'eras', key: true, depicted: true, note: 'The Empire\u2019s heirs rise and fall. The sequel trilogy.' }
	],
	sagas: [
		{ id: 'legends-or', name: 'Old Republic (Legends)', start: -5000, end: -3600, status: 'legends', src: 'legends' },
		{ id: 'thr', name: 'The High Republic publishing project', start: -382, end: -132, status: 'canon', src: 'wook' },
		{ id: 'prequels', name: 'Prequel trilogy', start: -32, end: -19, status: 'canon', src: 'timeline' },
		{ id: 'original', name: 'Original trilogy', start: 0, end: 4, status: 'canon', src: 'timeline' },
		{ id: 'mandoverse', name: 'Mandoverse', start: 9, end: 12, status: 'canon', src: 'wook' },
		{ id: 'sequels', name: 'Sequel trilogy', start: 34, end: 35, status: 'canon', src: 'timeline' }
	],
	works: [
		{ id: 'tales-jedi', title: 'Tales of the Jedi (comics)', kind: 'comic', start: -5000, end: -3986, released: 1993, saga: 'legends-or', status: 'legends', src: 'legends' },
		{ id: 'kotor', title: 'Knights of the Old Republic', kind: 'game', start: -3956, end: -3956, released: 2003, saga: 'legends-or', status: 'legends', src: 'legends' },
		{ id: 'swtor', title: 'The Old Republic (game)', kind: 'game', start: -3643, end: -3600, released: 2011, saga: 'legends-or', status: 'legends', src: 'legends' },
		{ id: 'light-jedi', title: 'Light of the Jedi', kind: 'book', start: -232, end: -232, released: 2021, saga: 'thr', status: 'canon', src: 'wook' },
		{ id: 'path', title: 'The High Republic, Phase II', kind: 'book', start: -382, end: -380, released: 2022, saga: 'thr', status: 'canon', src: 'wook' },
		{ id: 'acolyte', title: 'The Acolyte', kind: 'series', start: -132, end: -132, released: 2024, saga: 'thr', status: 'canon', src: 'wook' },
		{ id: 'ep1', title: 'The Phantom Menace', kind: 'film', start: -32, end: -32, released: 1999, saga: 'prequels', status: 'canon', src: 'timeline' },
		{ id: 'ep2', title: 'Attack of the Clones', kind: 'film', start: -22, end: -22, released: 2002, saga: 'prequels', status: 'canon', src: 'timeline' },
		{ id: 'tcw', title: 'The Clone Wars', kind: 'series', start: -22, end: -19, released: 2008, saga: 'prequels', status: 'canon', src: 'timeline' },
		{ id: 'ep3', title: 'Revenge of the Sith', kind: 'film', start: -19, end: -19, released: 2005, saga: 'prequels', status: 'canon', src: 'timeline' },
		{ id: 'badbatch', title: 'The Bad Batch', kind: 'series', start: -19, end: -18, released: 2021, status: 'canon', src: 'timeline' },
		{ id: 'fallen-order', title: 'Jedi: Fallen Order', kind: 'game', start: -14, end: -14, released: 2019, status: 'canon', src: 'wook' },
		{ id: 'solo', title: 'Solo', kind: 'film', start: -13, end: -10, released: 2018, status: 'canon', src: 'timeline' },
		{ id: 'kenobi', title: 'Obi-Wan Kenobi', kind: 'series', start: -9, end: -9, released: 2022, status: 'canon', src: 'timeline' },
		{ id: 'andor', title: 'Andor', kind: 'series', start: -5, end: 0, released: 2022, status: 'canon', src: 'timeline' },
		{ id: 'rebels', title: 'Rebels', kind: 'series', start: -5, end: -1, released: 2014, status: 'canon', src: 'timeline' },
		{ id: 'rogue', title: 'Rogue One', kind: 'film', start: 0, end: 0, released: 2016, status: 'canon', src: 'timeline' },
		{ id: 'ep4', title: 'A New Hope', kind: 'film', start: 0, end: 0, released: 1977, saga: 'original', status: 'canon', src: 'timeline' },
		{ id: 'ep5', title: 'The Empire Strikes Back', kind: 'film', start: 3, end: 3, released: 1980, saga: 'original', status: 'canon', src: 'timeline' },
		{ id: 'ep6', title: 'Return of the Jedi', kind: 'film', start: 4, end: 4, released: 1983, saga: 'original', status: 'canon', src: 'timeline' },
		{ id: 'mando', title: 'The Mandalorian', kind: 'series', start: 9, end: 10, released: 2019, saga: 'mandoverse', status: 'canon', src: 'timeline' },
		{ id: 'boba', title: 'The Book of Boba Fett', kind: 'series', start: 9, end: 9, released: 2021, saga: 'mandoverse', status: 'canon', src: 'timeline' },
		{ id: 'skeleton', title: 'Skeleton Crew', kind: 'series', start: 9, end: 9, released: 2024, saga: 'mandoverse', status: 'canon', src: 'wook' },
		{ id: 'ahsoka', title: 'Ahsoka', kind: 'series', start: 11, end: 11, released: 2023, saga: 'mandoverse', status: 'canon', src: 'timeline' },
		{ id: 'resistance', title: 'Resistance', kind: 'series', start: 34, end: 34, released: 2018, saga: 'sequels', status: 'canon', src: 'timeline' },
		{ id: 'ep7', title: 'The Force Awakens', kind: 'film', start: 34, end: 34, released: 2015, saga: 'sequels', status: 'canon', src: 'timeline' },
		{ id: 'ep8', title: 'The Last Jedi', kind: 'film', start: 34, end: 34, released: 2017, saga: 'sequels', status: 'canon', src: 'timeline' },
		{ id: 'ep9', title: 'The Rise of Skywalker', kind: 'film', start: 35, end: 35, released: 2019, saga: 'sequels', status: 'canon', src: 'timeline' }
	],
	characters: [
		{
			id: 'anakin', name: 'Anakin Skywalker', color: '#7fb8ff',
			blurb: 'The chosen one who falls, and is pulled back by his son.',
			points: [
				{ t: -32, f: -0.4, label: 'A slave boy on Tatooine, freed by Qui-Gon and parted from his mother' },
				{ t: -32, f: 0.3, label: 'Accepted for training after Qui-Gon dies', meet: 'naboo' },
				{ t: -22, f: -0.6, label: 'His mother dies in his arms; he kills the Tusken camp', turn: true },
				{ t: -22, f: 0.3, label: 'Marries Padmé in secret' },
				{ t: -20, f: 0.6, label: 'A hero of the Clone Wars, with Ahsoka as his apprentice' },
				{ t: -19, f: -0.9, label: 'Turns to Palpatine to save Padmé; leads the march on the Temple', turn: true, meet: 'order66' },
				{ t: -19, f: -1, label: 'Burned on Mustafar; Darth Vader', meet: 'mustafar' },
				{ t: 0, f: -0.8, label: 'Kills Obi-Wan on the Death Star', meet: 'deathstar' },
				{ t: 3, f: -0.7, label: '"I am your father"', meet: 'bespin' },
				{ t: 4, f: 0.5, label: 'Throws the Emperor down to save Luke, and dies as Anakin', turn: true, meet: 'throne' }
			]
		},
		{
			id: 'obiwan', name: 'Obi-Wan Kenobi', color: '#e0c38a',
			blurb: 'The mentor who fails one student and guards another.',
			points: [
				{ t: -32, f: 0.2, label: 'Loses his master Qui-Gon on Naboo and takes Anakin on', meet: 'naboo' },
				{ t: -20, f: 0.6, label: 'General of the Republic in the Clone Wars' },
				{ t: -19, f: -0.6, label: 'Order 66: the Order is destroyed', meet: 'order66' },
				{ t: -19, f: -0.9, label: 'Leaves his apprentice burning on Mustafar', meet: 'mustafar', turn: true },
				{ t: -9, f: -0.5, label: 'In exile on Tatooine, watching over Luke' },
				{ t: 0, f: 0.2, label: 'Lets Vader strike him down so Luke can escape', meet: 'deathstar', turn: true }
			]
		},
		{
			id: 'luke', name: 'Luke Skywalker', color: '#9fe0a8',
			blurb: 'The hidden heir, raised far from the war.',
			points: [
				{ t: -19, f: -0.2, label: 'Born, hidden on Tatooine' },
				{ t: 0, f: -0.5, label: 'His aunt and uncle are killed' },
				{ t: 0, f: 0.2, label: 'Loses Obi-Wan on the Death Star', meet: 'deathstar' },
				{ t: 0, f: 0.7, label: 'Destroys the Death Star', turn: true },
				{ t: 3, f: -0.7, label: 'Loses his hand and learns his father\u2019s name', meet: 'bespin', turn: true },
				{ t: 4, f: 0.8, label: 'Refuses the Emperor; his father turns', meet: 'throne' },
				{ t: 28, f: -0.7, label: 'Ben Solo burns his temple; Luke goes into exile', turn: true },
				{ t: 34, f: 0.3, label: 'Projects himself across the galaxy and becomes one with the Force' }
			]
		},
		{
			id: 'kylo', name: 'Ben Solo', color: '#e07a7a',
			blurb: 'The grandson who repeats the fall, then the return.',
			points: [
				{ t: 5, f: 0.2, label: 'Born to Han and Leia' },
				{ t: 28, f: -0.6, label: 'Wakes to Luke standing over him with a lit saber; turns to Snoke', turn: true },
				{ t: 34, f: -0.9, label: 'Kills his father, Han Solo', turn: true },
				{ t: 34, f: -0.5, label: 'Kills Snoke and takes the First Order' },
				{ t: 35, f: 0.5, label: 'Turns back, saves Rey and dies', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'golden-age', t: -300, label: 'The High Republic: the Jedi at their height', status: 'reading' },
		{ beat: 'hubris', t: -32, label: 'A Jedi Order too sure of itself to see the Sith in the Senate', status: 'reading' },
		{ beat: 'call', t: -32, label: 'Anakin is found on Tatooine', who: 'anakin', status: 'reading' },
		{ beat: 'temptation', t: -22, label: 'Palpatine courts Anakin', who: 'anakin', status: 'reading' },
		{ beat: 'betrayal', t: -19, label: 'Order 66', status: 'reading' },
		{ beat: 'descent', t: -19, label: 'Anakin becomes Vader', who: 'anakin', status: 'reading' },
		{ beat: 'fall', t: -19, label: 'The Republic becomes the Empire', status: 'reading' },
		{ beat: 'exile', t: -18, label: 'Yoda and Obi-Wan go into hiding', status: 'reading' },
		{ beat: 'hidden-heir', t: -19, label: 'The twins are hidden apart', who: 'luke', status: 'reading' },
		{ beat: 'long-defeat', t: -10, label: 'The Empire at its height', status: 'reading' },
		{ beat: 'mentor', t: 0, label: 'Obi-Wan gives Luke his father\u2019s saber', who: 'luke', status: 'reading' },
		{ beat: 'mentor-death', t: 0.1, label: 'Obi-Wan dies on the Death Star', who: 'luke', status: 'reading' },
		{ beat: 'fellowship', t: 0.2, label: 'Luke, Leia, Han, Chewbacca and the droids', status: 'reading' },
		{ beat: 'sacrifice', t: 4, label: 'Vader dies saving Luke', who: 'anakin', status: 'reading' },
		{ beat: 'turn', t: 4.01, label: 'The Emperor falls at the last moment', status: 'reading' },
		{ beat: 'restoration', t: 5, label: 'The New Republic', status: 'reading' },
		{ beat: 'fading', t: 28, label: 'Luke\u2019s new Jedi are destroyed; he hides', status: 'reading' },
		{ beat: 'next-generation', t: 34, label: 'Rey, Finn and Ben Solo', status: 'reading' }
	],
	misfit:
		'No creation story: the Force is simply there. The saga also runs the fall twice, once with Anakin and once with his grandson, so "restoration" is followed by a second fall instead of an ending.',
	forces: {
		energy: { name: 'The Force', gloss: 'An energy field made by all living things that binds the galaxy together. The Jedi follow its light side; the Sith draw on the dark side through fear, anger and hate.', src: 'force' },
		divine: null,
		noDivine: 'No god. The Force has a will of its own, and the Ones of Mortis (the Father, the Daughter and the Son) in The Clone Wars embody its light and dark, but the saga has no creator or ruling god.',
		concepts: [
			{ name: 'The Jedi Order', gloss: 'Force users who keep the peace for the Republic and give up attachment. Anakin\u2019s love for Padmé is the attachment that turns him.', src: 'jedi' },
			{ name: 'The Sith Rule of Two', gloss: 'Darth Bane\u2019s rule: only two Sith at a time, a master and an apprentice. The Sith hide for a thousand years until Palpatine takes the Republic.', src: 'two' },
			{ name: 'The Chosen One', gloss: 'A Jedi prophecy of one who will bring balance to the Force. The Jedi think it is Anakin; he destroys them, and at the end destroys the Emperor.', src: 'chosen' }
		]
	}
};
