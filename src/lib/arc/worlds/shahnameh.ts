import type { World } from './index';

/*
 * The map frames Iran and Turan: from Mesopotamia, where the Sasanian
 * capital stood, to Kabul, the Oxus and Chach. Rum (Salm\u2019s west),
 * Hamavaran, Khotan and the Sea of China lie outside it and are left out.
 * Mythic places (Alborz, Mazandaran, Zabulistan, Gang) are marked uncertain
 * or guesses; historical ones use Wikipedia\u2019s coordinates (via its API,
 * checked December 2026). Samangan uses the town of Aybak, the usual
 * identification.
 *
 * Story references: Ferdowsi in the Warners\u2019 verse translation (The
 * Shahnama of Firdausi, 1905\u20131925, public domain, read on the Internet
 * Archive), whose notes also give the old identifications (Kalat, Gang-dizh,
 * Mazandaran). t values are the moments in universes/shahnameh.ts.
 *
 * The diagram is the old Iranian picture of the world in seven regions
 * (keshvars), from the Bundahishn: Khwaniras in the middle, where Iran
 * lies, and six around it, two north, two south, one east and one west.
 * The poem speaks of the "seven keshvars" as the whole world a king rules.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const WR = (vol: number, what: string) => `Warner, The Shahnama of Firdausi, vol. ${vol}: ${what} (Internet Archive)`;

export const world: World = {
	title: 'Iran and Turan, in the seven regions of the world',
	caption:
		'Iran and Turan face each other across the Oxus, from Rostam\u2019s Zabulistan in the south-east to the Sasanian capital at Ctesiphon in the west. The old Iranian picture of the world beside it has seven regions, with Iran in the middle one.',
	geo: {
		box: [43.0, 27.4, 71.2, 42.8],
		places: [
			// The first kings and the mountains
			{ name: 'Mount Damavand', lon: 52.109, lat: 35.951, kind: 'nature', rank: 1, t: 3.05, src: W('Mount Damavand'), note: 'Fereydun chains Zahhak in a cave inside the mountain, where he hangs still.' },
			{ name: 'Mount Alborz', lon: 50.8, lat: 36.35, kind: 'nature', rank: 1, t: 4.1, uncertain: true, src: W('Alborz'), note: 'The Simurgh\u2019s nest, where she raises Zal; Fereydun and Kay Qobad are hidden here too. The poem\u2019s Alborz is a mountain at the world\u2019s edge, set here on the range that bears its name.' },
			{ name: 'Persepolis (Takht-e Jamshid)', lon: 52.89, lat: 29.935, kind: 'ruin', rank: 2, t: 1.45, src: W('Persepolis'), note: 'Later Persians called it Jamshid\u2019s Throne; the Achaemenid kings who built it are missing from the poem.' },
			// Zal, Rostam and the east
			{ name: 'Zabulistan', lon: 67.1, lat: 32.1, kind: 'realm', rank: 1, t: 4.6, uncertain: true, src: W('Zabul Province'), note: 'The land of Sam, Zal and Rostam, held for the kings; Rostam is born and raised here. Set at the province that keeps the name.' },
			{ name: 'Sistan (Nimruz)', lon: 61.86, lat: 30.96, kind: 'realm', rank: 2, t: 4.6, src: W('Zaranj'), note: 'Nimruz, the land of Rostam\u2019s house beside Zabul; marked at Zaranj, its old capital.' },
			{ name: 'Mount Khajeh', lon: 61.2455, lat: 30.9391, kind: 'holy', rank: 3, src: W('Mount Khajeh'), note: 'A basalt island-hill in the Hamun lake, the only height in Sistan, with a Sasanian citadel and fire temple on its slope.' },
			{ name: 'Kabul', lon: 69.1783, lat: 34.5253, kind: 'city', rank: 2, t: 8.95, src: W('Kabul'), note: 'Rudabeh\u2019s home, where Zal woos her; years later Rostam falls into Shaghad\u2019s pit of spears here.' },
			{ name: 'Ghazni', lon: 68.4233, lat: 33.5492, kind: 'capital', rank: 2, src: W('Ghazni'), note: 'Sultan Mahmud\u2019s capital, where Ferdowsi brought the finished poem in 1010.' },
			{ name: 'Samangan (Aybak)', lon: 68.0167, lat: 36.2653, kind: 'town', rank: 2, t: 5.6, src: W('Aybak, Samangan'), note: 'Rostam, hunting his lost horse, spends a night with the king\u2019s daughter Tahmineh, and Sohrab is born here.' },
			// Kay Kavus and Mazandaran
			{ name: 'Mazandaran', lon: 52.6, lat: 36.45, kind: 'realm', rank: 1, t: 5.42, uncertain: true, src: W('Mazandaran (Shahnameh)'), note: 'Land of the divs, where Kay Kavus is blinded and Rostam kills the White Div. Set at the Caspian province of that name, as the Warners read it; India, the Levant and Egypt have all been proposed.' },
			{ name: 'Istakhr', lon: 52.9094, lat: 29.9808, kind: 'capital', rank: 2, t: 5.45, src: W('Istakhr'), note: 'The kings\u2019 seat in Pars, where Rostam brings Kay Kavus home from Mazandaran; later the city where Ardashir rises.' },
			{ name: 'Naqsh-e Rostam', lon: 52.8747, lat: 29.9889, kind: 'holy', rank: 3, t: 10.1, src: W('Naqsh-e Rostam'), note: 'A cliff of royal tombs and Sasanian reliefs that later Persians named after Rostam.' },
			// Siyavash, Kay Khosrow and Turan
			{ name: 'Herat', lon: 62.2031, lat: 34.3419, kind: 'city', rank: 2, t: 6.37, src: WR(2, 'Siyawush'), note: 'Siyavash gathers foot soldiers in the desert of Herat on his march against Turan.' },
			{ name: 'Marvrud', lon: 63.3333, lat: 35.5833, kind: 'town', rank: 3, t: 6.38, src: W('Marw al-Rudh'), note: 'Siyavash marches by Talikan and the Marvrud toward Balkh.' },
			{ name: 'Balkh', lon: 66.8981, lat: 36.7581, kind: 'capital', rank: 1, t: 8.2, src: W('Balkh'), note: 'Siyavash wins it from Garsivaz; later Lohrasp and Goshtasp rule here, and Arjasp of Turan sacks it and kills old Lohrasp.' },
			{ name: 'Termez', lon: 67.2833, lat: 37.2167, kind: 'town', rank: 2, t: 6.5, src: WR(2, 'Siyawush'), note: 'Siyavash crosses the Oxus into Turan and finds Tirmid decked out to greet him.' },
			{ name: 'Oxus crossing', lon: 66.4, lat: 37.6, kind: 'nature', rank: 3, t: 7.15, uncertain: true, src: W('Amu Darya'), note: 'Kay Khosrow, Farangis and Giv ride across the river with no boat and reach Iran; the poem names no ford.' },
			{ name: 'Afrasiyab (old Samarkand)', lon: 66.9878, lat: 39.6714, kind: 'ruin', rank: 2, uncertain: true, src: W('Afrasiyab (Samarkand)'), note: 'The ruined old city of Samarkand bears the Turanian king\u2019s name; the poem\u2019s Gang, his seat, has no known place.' },
			{ name: 'Bukhara', lon: 64.4231, lat: 39.7667, kind: 'city', rank: 3, t: 6.7, uncertain: true, src: W('Ark of Bukhara'), note: 'One of the towns Afrasiyab gives up for peace; local legend says Siyavash built its citadel, the Ark, inside the bounds of a bull\u2019s hide cut into strips.' },
			{ name: 'Chach (Tashkent)', lon: 69.2797, lat: 41.3111, kind: 'city', rank: 3, t: 6.52, src: WR(2, 'index, Chach'), note: 'A Turanian city famous for its bows; the road from Tirmid to its gates is decked for Siyavash.' },
			{ name: 'Khwarazm', lon: 59.15, lat: 42.3, kind: 'realm', rank: 3, t: 6.68, uncertain: true, src: WR(2, 'note on Gang-dizh'), note: 'Tradition put Siyavash\u2019s castle Gang-dizh here, the Warners note, at the old capital of Khwarazm.' },
			{ name: 'Kalat', lon: 59.7575, lat: 37.0014, kind: 'fortress', rank: 2, t: 7.3, uncertain: true, src: WR(3, 'note on Kalat'), note: 'Forud, Siyavash\u2019s son, is killed defending his fortress against Tus\u2019s army; the Warners take it for Kalat-e Naderi.' },
			{ name: 'Tus', lon: 59.5097, lat: 36.4792, kind: 'town', rank: 1, src: W('Tus, Iran'), note: 'Ferdowsi\u2019s home, where he wrote the poem and where his daughter buried him in his garden.' },
			{ name: 'Ardabil', lon: 48.2975, lat: 38.2517, kind: 'town', rank: 3, t: 7.25, src: WR(2, 'Kai Khusrau and the castle of Bahman'), note: 'Kay Khosrow takes the demon-held castle of Bahman at the entry to Ardabil, which Tus and Fariborz had failed to take, and wins the throne.' },
			{ name: 'Takht-e Soleyman', lon: 47.2359, lat: 36.6032, kind: 'holy', rank: 2, t: 7.2, src: W('Takht-e Soleym\u0101n'), note: 'The Sasanian temple of Azar Gushnasp, the warriors\u2019 fire, where the poem\u2019s kings ride to pray.' },
			{ name: 'Lake Urmia', lon: 45.3667, lat: 37.7, kind: 'nature', rank: 2, t: 7.8, uncertain: true, src: W('Lake Urmia'), note: 'Lake Chichast, where the hermit Hom catches Afrasiyab hiding in the water; Zoroastrian books put it here.' },
			// Alexander and the Sasanians
			{ name: 'Darab', lon: 54.5533, lat: 28.7553, kind: 'town', rank: 3, t: 9.4, src: W('Darab'), note: 'Darabgerd, Darab\u2019s town; legend credits its founding to the king the poem calls Darab.' },
			{ name: 'Babylon', lon: 44.4211, lat: 32.5425, kind: 'ruin', rank: 3, t: 9.95, src: W('Babylon'), note: 'Eskandar dies here, far from home, as Alexander did in 323 BC.' },
			{ name: 'Firuzabad (Gor)', lon: 52.5714, lat: 28.8444, kind: 'town', rank: 3, t: 10.12, src: W('Firuzabad, Fars'), note: 'Ardashir\u2019s round city, Ardashir-Khwarrah, whose ruins lie just outside the town.' },
			{ name: 'Bishapur', lon: 51.5708, lat: 29.7778, kind: 'town', rank: 3, t: 10.3, src: W('Bishapur'), note: 'Shapur I\u2019s city, founded in 266 to mark his victory over Rome.' },
			{ name: 'Al-Hira', lon: 44.39, lat: 31.98, kind: 'town', rank: 3, t: 10.6, src: W('Bahram V'), note: 'The Lakhmid Arab court where the prince Bahram Gur is raised.' },
			{ name: 'Ctesiphon', lon: 44.5806, lat: 33.0936, kind: 'capital', rank: 1, t: 10.8, src: W('Ctesiphon'), note: 'The Sasanian capital, with Anushirvan\u2019s great vaulted hall.' },
			{ name: 'Rey', lon: 51.4344, lat: 35.5975, kind: 'city', rank: 3, t: 11.15, src: W('Ray, Iran'), note: 'Bahram Chobin\u2019s city; the rebel general goes on to take the throne for a time.' },
			{ name: 'Taq-e Bostan', lon: 47.1321, lat: 34.3875, kind: 'holy', rank: 3, t: 11.3, src: W('Taq-e Bostan'), note: 'Rock reliefs of the late Sasanian kings, among them Khosrow Parviz on horseback.' },
			{ name: 'Qasr-e Shirin', lon: 45.5792, lat: 34.5117, kind: 'town', rank: 3, t: 11.4, src: W('Qasr-e Shirin'), note: 'Named for Shirin, Khosrow Parviz\u2019s beloved queen.' },
			{ name: 'Qadisiyyah', lon: 44.5, lat: 31.5833, kind: 'battle', rank: 1, t: 11.75, src: W('Battle of al-Qadisiyyah'), note: 'The Arabs defeat the Iranian army in 636; its commander Rostam Farrokhzad foresees the end in a letter.' },
			{ name: 'Merv', lon: 62.1925, lat: 37.6628, kind: 'city', rank: 1, t: 11.95, src: W('Merv'), note: 'Yazdegerd III, the last king, is killed by a miller nearby in 651, and the poem ends.' }
		],
		routes: [
			{
				name: 'Rostam\u2019s seven labours',
				note: 'Zal sends Rostam by the short road, fourteen days that he rides in seven, with an ordeal at each halt, to free Kay Kavus from the White Div.',
				reading: 'The poem names no real place on the way. The line follows the Warners (1906), who took Mazandaran for the Caspian province and the short road for a straight ride across the central desert; scholars have also placed the poem\u2019s Mazandaran in India, the Levant or Egypt.',
				dashed: true,
				points: [
					[67.1, 32.1],
					[64.8, 32.6],
					[62.4, 33.2],
					[59.6, 33.9],
					[57.0, 34.6],
					[54.8, 35.2],
					[53.2, 35.65],
					[52.77, 35.76],
					[52.7, 36.2],
					[52.6, 36.45],
					[52.3, 36.15]
				],
				stops: [
					{ name: 'Zabulistan', at: [67.1, 32.1], t: 5.35, is: 'guess', src: W('Zabul Province'), note: 'Rostam sets out on Rakhsh, alone.' },
					{ name: '1. The lion', at: [64.8, 32.6], t: 5.36, is: 'invented', src: W('Rostam\u2019s Seven Labours'), note: 'Rostam sleeps in a reed-bed; Rakhsh kills a lion with teeth and hooves.' },
					{ name: '2. The thirst', at: [62.4, 33.2], t: 5.37, is: 'invented', src: W('Rostam\u2019s Seven Labours'), note: 'In a waterless desert a ram leads him to a spring.' },
					{ name: '3. The dragon', at: [59.6, 33.9], t: 5.38, is: 'invented', src: W('Rostam\u2019s Seven Labours'), note: 'Rakhsh twice wakes him in the night; the third time he sees the dragon and kills it.' },
					{ name: '4. The witch', at: [57.0, 34.6], t: 5.39, is: 'invented', src: W('Rostam\u2019s Seven Labours'), note: 'A feast laid out in a glade; the woman who joins him turns black at God\u2019s name, and he cuts her in two.' },
					{ name: '5. Olad', at: [52.7, 36.2], t: 5.4, is: 'invented', src: W('Rostam\u2019s Seven Labours'), note: 'He takes the marcher lord Olad prisoner, who shows him the way to the divs.' },
					{ name: '6. Arzhang Div', at: [52.6, 36.45], t: 5.41, is: 'invented', src: W('Rostam\u2019s Seven Labours'), note: 'He tears the head off the div Arzhang and finds the blinded king.' },
					{ name: '7. The White Div', at: [52.3, 36.15], t: 5.42, is: 'invented', src: W('Rostam\u2019s Seven Labours'), note: 'He kills the White Div in his cave; its heart\u2019s blood gives Kay Kavus back his sight.' }
				]
			},
			{
				name: 'Siyavash\u2019s road to Turan',
				note: 'Siyavash leads the army east to Balkh and makes peace with Afrasiyab. Ordered to break his word, he crosses the Oxus into the enemy\u2019s land instead and never comes back.',
				reading: 'The road to Balkh and Tirmid is real; beyond the river the poem\u2019s Gang, Gang-dizh and Siyavashgird have no agreed place, and the last three stops are guesses.',
				points: [
					[67.1, 32.1],
					[64.5, 33.3],
					[62.2031, 34.3419],
					[63.3333, 35.5833],
					[65.2, 36.3],
					[66.8981, 36.7581],
					[67.2833, 37.2167],
					[67.0, 38.5],
					[66.9878, 39.6714],
					[63.0, 41.2],
					[59.15, 42.3],
					[62.0, 40.8],
					[64.4231, 39.7667]
				],
				stops: [
					{ name: 'Zabulistan', at: [67.1, 32.1], t: 6.36, is: 'guess', src: WR(2, 'Siyawush'), note: 'He spends a month with Zal and Rostam and gathers troops from Zabul, Kabul and Hind.' },
					{ name: 'Herat', at: [62.2031, 34.3419], t: 6.37, is: 'real', src: WR(2, 'Siyawush'), note: 'Foot soldiers join him in the desert of Herat.' },
					{ name: 'Marvrud', at: [63.3333, 35.5833], t: 6.38, is: 'real', src: WR(2, 'Siyawush'), note: 'He marches by Talikan and the Marvrud.' },
					{ name: 'Balkh', at: [66.8981, 36.7581], t: 6.4, is: 'real', src: WR(2, 'Siyawush'), note: 'He takes the city from Garsivaz; Afrasiyab sends a hundred kinsmen as hostages for peace.' },
					{ name: 'Tirmid (Termez)', at: [67.2833, 37.2167], t: 6.5, is: 'real', src: WR(2, 'Siyawush'), note: 'Across the Oxus the streets are decked to greet him, as far as the gates of Chach; Piran meets him at Kachar Bashi.' },
					{ name: 'Gang, Afrasiyab\u2019s seat', at: [66.9878, 39.6714], t: 6.55, is: 'guess', src: W('Afrasiyab (Samarkand)'), note: 'Afrasiyab welcomes him and gives him his daughter Farangis. Set at the old city that bears Afrasiyab\u2019s name; the poem gives no place.' },
					{ name: 'Gang-dizh', at: [59.15, 42.3], t: 6.68, is: 'guess', src: WR(2, 'note on Gang-dizh'), note: 'He builds a paradise of a castle far off, beyond a sea. Tradition, the Warners say, put it in Khwarazm.' },
					{ name: 'Siyavashgird', at: [64.4231, 39.7667], t: 6.7, is: 'guess', src: W('Ark of Bukhara'), note: 'He builds his own city, where he is killed on Afrasiyab\u2019s order. Set at Bukhara, whose legend says he built its citadel.' }
				]
			}
		],
		regions: [
			{ name: 'Iran', lon: 55.0, lat: 32.6 },
			{ name: 'Turan', lon: 63.0, lat: 40.2 },
			{ name: 'Khorasan', lon: 59.2, lat: 35.3 },
			{ name: 'Sistan', lon: 62.4, lat: 30.0 },
			{ name: 'Zabul', lon: 66.4, lat: 31.6 },
			{ name: 'Pars', lon: 53.6, lat: 29.0 },
			{ name: 'Mesopotamia', lon: 45.2, lat: 33.9 },
			{ name: 'Azarbaijan', lon: 47.3, lat: 38.0 },
			{ name: 'Sughd', lon: 66.4, lat: 39.2 },
			{ name: 'Hind', lon: 70.6, lat: 32.2 }
		],
		features: {
			water: [
				{ name: 'Caspian Sea', kind: 'sea', at: [51.0, 39.7], rank: 1 },
				{ name: 'Persian Gulf', kind: 'gulf', at: [51.3, 27.9], angle: -30, rank: 1 },
				{ name: 'Oxus (Jayhun)', kind: 'river', at: [63.4, 38.9], angle: -40, rank: 1 },
				{ name: 'Jaxartes (Sayhun)', kind: 'river', at: [67.2, 41.2], angle: -35, rank: 3 },
				{ name: 'Tigris', kind: 'river', at: [44.15, 34.4], angle: -60, rank: 2 },
				{ name: 'Euphrates', kind: 'river', at: [43.7, 33.2], angle: -40, rank: 3 },
				{ name: 'Helmand', kind: 'river', at: [64.0, 31.3], angle: 10, rank: 2 },
				{ name: 'Hamun lake', kind: 'lake', at: [61.6667, 30.8333], rank: 2 },
				{ name: 'Lake Urmia (Chichast)', kind: 'lake', at: [45.4, 37.95], rank: 3 },
				{ name: 'Murghab', kind: 'river', at: [62.4, 36.9], angle: -70, rank: 3 },
				{ name: 'Hari Rud', kind: 'river', at: [61.4, 35.6], angle: -80, rank: 3 }
			],
			ranges: [
				{ name: 'Alborz', rank: 1, points: [[48.8, 37.6], [49.6, 36.75], [50.8, 36.35], [52.109, 35.951], [53.5, 36.2], [55.0, 36.75], [56.4, 37.3]] },
				{ name: 'Zagros', rank: 2, points: [[45.4, 37.2], [46.4, 35.6], [47.6, 34.0], [49.2, 32.4], [51.0, 30.7], [52.6, 29.3], [54.2, 28.2]] },
				{ name: 'Kopet Dag', rank: 3, points: [[55.6, 38.3], [57.2, 38.0], [58.5, 37.7], [59.8, 37.1], [60.8, 36.6]] },
				{ name: 'Hindu Kush', rank: 2, points: [[67.3, 34.8], [68.4, 35.3], [69.6, 35.7], [70.8, 36.3]] },
				{ name: 'Paropamisus', rank: 3, points: [[62.6, 34.75], [64.0, 34.7], [65.6, 34.65], [67.0, 34.7]] }
			]
		},
		period: 'Coasts, rivers and lakes are today\u2019s; the Hamun lake and the Aral\u2019s rivers have shrunk since the poem was written, and the Caspian province stands in for the poem\u2019s Mazandaran only as a guess.'
	},
	diagram: {
		areas: [
			{ name: 'Khwaniras', x: 50, y: 31, rx: 10, ry: 10 },
			{ name: 'Arezah (west)', x: 29, y: 31, rx: 9.5, ry: 9 },
			{ name: 'Savah (east)', x: 71, y: 31, rx: 9.5, ry: 9 },
			{ name: 'Wourubarsht', x: 39.5, y: 13, rx: 9.5, ry: 9 },
			{ name: 'Wourujarsht', x: 60.5, y: 13, rx: 9.5, ry: 9 },
			{ name: 'Fradadafsh', x: 39.5, y: 49, rx: 9.5, ry: 9 },
			{ name: 'Widadafsh', x: 60.5, y: 49, rx: 9.5, ry: 9 }
		],
		places: [
			{ id: 'iran', name: 'Iran', x: 50, y: 33, weight: 1, gloss: 'Iran lies in Khwaniras, the middle region, as large as the other six together' },
			{ id: 'north', name: 'north', x: 50, y: 6, weight: 3, gloss: 'The two northern regions' },
			{ id: 'south', name: 'south', x: 50, y: 56, weight: 3, gloss: 'The two southern regions' }
		]
	}
};
