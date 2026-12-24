import type { World } from './index';

/*
 * The Kebra Nagast's world runs from Jerusalem down the Red Sea to Aksum,
 * with Saba and Himyar across the water. Coordinates from Wikipedia and
 * Wikidata (checked December 2026). Sheba itself is uncertain: the book puts
 * the queen in Ethiopia; South Arabian Saba (Marib) is the other claim. The
 * route is the book's (Jerusalem, Gaza, Egypt, over the Red Sea, Aksum); it
 * gives no road, so the line between those halts is a plain sketch. Later
 * Solomonic places (Lalibela, Hayq, Debre Libanos, Gondar, Addis Ababa) are
 * where the line ruled after 1270, where the book meets history.
 */
const W = (title: string) => `Wikipedia: ${title}`;

export const world: World = {
	title: 'From Jerusalem to Aksum',
	caption: 'The book\u2019s world is the Red Sea: Solomon\u2019s Jerusalem at the top, the queen\u2019s Aksum at the bottom, and Zion\u2019s road between. Later kings of the line carried the story south with their capitals.',
	geo: {
		box: [29, 7.5, 47, 33.5],
		period: 'The Red Sea coast was much as it is now; Adulis, Aksum\u2019s port, has silted up and lies a few kilometres inland.',
		places: [
			// Israel and the road south
			{ name: 'Jerusalem', kind: 'capital', lon: 35.23, lat: 31.78, rank: 1, t: 1.4, src: W('Jerusalem'), note: 'Solomon\u2019s city and Temple, where Zion stood until Azariah took it.' },
			{ name: 'Bethlehem', kind: 'town', lon: 35.21, lat: 31.7, rank: 3, t: 7.6, src: W('Bethlehem'), note: 'David\u2019s town; the fathers trace his line down to Christ.' },
			{ name: 'Hebron', kind: 'town', lon: 35.1, lat: 31.53, rank: 3, src: W('Hebron'), note: 'City of the patriarchs and of David\u2019s first reign.' },
			{ name: 'Gaza', kind: 'city', lon: 34.46, lat: 31.51, rank: 2, t: 4.1, src: W('Gaza City'), note: 'Solomon\u2019s gift to the queen; there people take Menelik for Solomon.' },
			{ name: 'Ashkelon', kind: 'port', lon: 34.57, lat: 31.67, rank: 3, src: W('Ashkelon'), note: 'Philistine port on the coast road to Egypt.' },
			{ name: 'Ezion-Geber', kind: 'port', lon: 34.98, lat: 29.55, rank: 3, uncertain: true, src: W('Ezion-Geber'), note: 'Solomon\u2019s Red Sea port in the Bible; its exact site is disputed.' },
			{ name: 'Mount Sinai', kind: 'holy', lon: 33.98, lat: 28.54, rank: 2, uncertain: true, t: 0.7, src: W('Mount Sinai'), note: 'Where Moses received the Law that Zion carries; this peak is the traditional site.' },
			// Egypt
			{ name: 'Egypt (Misr)', kind: 'realm', lon: 31.25, lat: 29.85, rank: 2, t: 5.5, src: W('Memphis, Egypt'), note: 'Zion passes through; Solomon\u2019s riders reach it too late. Marked at old Memphis.' },
			{ name: 'Alexandria', kind: 'port', lon: 29.89, lat: 31.2, rank: 3, src: W('Alexandria'), note: 'Seat of the patriarch who sent Ethiopia its bishops; the book\u2019s colophon tells of its Coptic and Arabic past.' },
			{ name: 'Mero\u00eb', kind: 'ruin', lon: 33.73, lat: 16.93, rank: 3, src: W('Mero\u00eb'), note: 'Old capital of Kush on the Nile, a rival Aksum outlasted.' },
			// Ethiopia: Aksum and the north
			{ name: 'Aksum', kind: 'capital', lon: 38.73, lat: 14.12, rank: 1, t: 6.3, src: W('Axum'), note: 'The queen\u2019s city and Menelik\u2019s; Zion comes here with singing.' },
			{ name: 'St Mary of Zion', kind: 'holy', lon: 38.72, lat: 14.13, rank: 2, t: 6.5, src: W('Church of Our Lady Mary of Zion'), note: 'The church at Aksum beside which, the tradition holds, Zion is kept still.' },
			{ name: 'Dungur', kind: 'ruin', lon: 38.71, lat: 14.13, rank: 3, uncertain: true, t: 3.2, src: W('Dungur'), note: 'An Aksumite mansion called the Queen of Sheba\u2019s palace; it was built centuries after her.' },
			{ name: 'Yeha', kind: 'holy', lon: 39.02, lat: 14.29, rank: 2, t: 1.1, src: W('Yeha'), note: 'A temple of the first millennium BC, built in the style of Saba across the sea.' },
			{ name: 'Debre Damo', kind: 'holy', lon: 39.29, lat: 14.37, rank: 3, t: 8.4, src: W('Debre Damo'), note: 'A cliff-top monastery from the last centuries of Aksum.' },
			{ name: 'Matara', kind: 'ruin', lon: 39.42, lat: 14.67, rank: 3, src: W('Matara, Eritrea'), note: 'An Aksumite town on the road to the sea.' },
			{ name: 'Qohaito', kind: 'ruin', lon: 39.42, lat: 14.87, rank: 3, src: W('Qohaito'), note: 'An Aksumite town on the plateau above the coast.' },
			{ name: 'Adulis', kind: 'port', lon: 39.66, lat: 15.26, rank: 2, t: 8.5, src: W('Adulis'), note: 'Aksum\u2019s port on the Red Sea, where Kaleb\u2019s fleet sailed for Himyar.' },
			{ name: 'Massawa', kind: 'port', lon: 39.43, lat: 15.6, rank: 3, src: 'Wikidata: Massawa', note: 'The later port of the highlands, north of Adulis.' },
			{ name: 'Debre Bizen', kind: 'holy', lon: 39.08, lat: 15.33, rank: 3, t: 9.4, src: W('Debre Bizen'), note: 'A monastery of the 14th century, the century the book was written.' },
			// Ethiopia: the south and the restored line
			{ name: 'Lalibela', kind: 'holy', lon: 39.04, lat: 12.03, rank: 2, t: 9.05, src: W('Lalibela'), note: 'The rock churches of the Zagwe kings, who ruled outside the line before 1270.' },
			{ name: 'Hayq Estifanos', kind: 'holy', lon: 39.72, lat: 11.33, rank: 3, t: 9.2, src: W('Lake Hayq'), note: 'Monastery on Lake Hayq whose abbot backed Yekuno Amlak\u2019s claim in 1270.' },
			{ name: 'Tana Qirqos', kind: 'holy', lon: 37.49, lat: 11.86, rank: 3, uncertain: true, src: W('Tana Qirqos'), note: 'An island monastery; a local tradition, not the book, says Zion rested here before Aksum.' },
			{ name: 'Blue Nile Falls', kind: 'nature', lon: 37.59, lat: 11.49, rank: 3, src: W('Blue Nile Falls'), note: 'On the Abay below Lake Tana; Ethiopian tradition takes it for the Gihon, Eden\u2019s river that circles Cush.' },
			{ name: 'Gondar', kind: 'capital', lon: 37.46, lat: 12.61, rank: 3, t: 9.6, src: W('Gondar'), note: 'Capital of the Solomonic emperors from the 17th century.' },
			{ name: 'Ras Dashen', kind: 'nature', lon: 38.37, lat: 13.24, rank: 3, src: W('Ras Dashen'), note: 'The highest peak of the Ethiopian highlands.' },
			{ name: 'Debre Libanos', kind: 'holy', lon: 38.85, lat: 9.71, rank: 3, t: 9.3, src: W('Debre Libanos'), note: 'A great monastery of the restored kingdom, founded in the 13th century.' },
			{ name: 'Addis Ababa', kind: 'capital', lon: 38.75, lat: 9.04, rank: 2, t: 9.9, src: W('Addis Ababa'), note: 'Capital of Haile Selassie, the last emperor of the line, deposed in 1974.' },
			// Arabia
			{ name: 'Marib', kind: 'capital', lon: 45.33, lat: 15.46, rank: 1, uncertain: true, t: 1.1, src: 'Wikidata: Marib', note: 'Capital of Saba in Arabia, the other land claimed as the queen\u2019s Sheba.' },
			{ name: 'Sirwah', kind: 'ruin', lon: 45.02, lat: 15.45, rank: 3, src: W('Sirwah'), note: 'A Sabaean temple town near Marib.' },
			{ name: 'Najran', kind: 'battle', lon: 44.13, lat: 17.49, rank: 2, t: 8.6, src: W('Najran'), note: 'Where Christians were killed in 523; the book foretells that Kaleb will avenge them.' },
			{ name: 'Zafar', kind: 'capital', lon: 44.4, lat: 14.21, rank: 3, t: 8.6, src: W('Zafar, Yemen'), note: 'Capital of Himyar, the kingdom Kaleb invaded around 525.' },
			{ name: 'Sanaa', kind: 'city', lon: 44.21, lat: 15.35, rank: 3, src: W('Sanaa'), note: 'Where Abraha, Aksum\u2019s general who stayed on in Yemen, built his church.' },
			{ name: 'Aden', kind: 'port', lon: 45.03, lat: 12.8, rank: 3, src: W('Aden'), note: 'The old port at the mouth of the Red Sea trade.' }
		],
		routes: [
			{
				name: 'The journey of Zion',
				note: 'The book names the halts but not the road; the line between them is a sketch.',
				points: [[35.23, 31.78], [34.46, 31.51], [32.4, 30.6], [31.25, 29.85], [32.6, 28.6], [35.6, 23.5], [38.2, 17.6], [39.66, 15.26], [38.73, 14.12]],
				stops: [
					{ name: 'Jerusalem', at: [35.23, 31.78], t: 5.2, is: 'real', src: W('Jerusalem'), note: 'Azariah takes Zion from the Temple.' },
					{ name: 'Gaza', at: [34.46, 31.51], t: 5.3, is: 'real', src: W('Gaza City'), note: 'The queen\u2019s town; Zion\u2019s presence is revealed on the road.' },
					{ name: 'Egypt', at: [31.25, 29.85], t: 5.45, is: 'real', src: W('Memphis, Egypt'), note: 'The wagons pass; the Egyptians\u2019 idols fall.' },
					{ name: 'The Red Sea', at: [36.5, 21.5], t: 5.5, is: 'real', note: 'The wagons rise above the water and cross.' },
					{ name: 'Aksum', at: [38.73, 14.12], t: 6.3, is: 'real', src: W('Axum'), note: 'Zion comes home with Menelik.' }
				]
			}
		],
		regions: [
			{ name: 'Israel', lon: 35.9, lat: 32.2 },
			{ name: 'Egypt', lon: 30.6, lat: 26.5 },
			{ name: 'Kush', lon: 32.5, lat: 18.5 },
			{ name: 'Ethiopia (Aksum)', lon: 38.0, lat: 15.4 },
			{ name: 'Saba', lon: 45.9, lat: 15.9 },
			{ name: 'Himyar', lon: 44.6, lat: 13.8 },
			{ name: 'Shewa', lon: 39.0, lat: 9.0 },
			{ name: 'Arabia', lon: 41.5, lat: 24.5 }
		],
		features: {
			water: [
				{ name: 'Red Sea', kind: 'sea', at: [38.0, 20.5], angle: -55, rank: 1 },
				{ name: 'Mediterranean Sea', kind: 'sea', at: [31.5, 32.8], rank: 1 },
				{ name: 'Gulf of Suez', kind: 'gulf', at: [32.9, 28.9], angle: -55, rank: 3 },
				{ name: 'Gulf of Aqaba', kind: 'gulf', at: [34.75, 28.75], angle: -70, rank: 3 },
				{ name: 'Bab-el-Mandeb', kind: 'strait', at: [43.33, 12.58], rank: 2 },
				{ name: 'Gulf of Aden', kind: 'gulf', at: [46.0, 12.2], rank: 2 },
				{ name: 'Dahlak islands', kind: 'sea', at: [40.2, 15.83], rank: 3 },
				{ name: 'Dead Sea', kind: 'lake', at: [35.48, 31.52], rank: 3 },
				{ name: 'Sea of Galilee', kind: 'lake', at: [35.58, 32.83], rank: 3 },
				{ name: 'Lake Tana', kind: 'lake', at: [37.3, 12.0], rank: 2 },
				{ name: 'Lake Hayq', kind: 'lake', at: [39.72, 11.33], rank: 3 },
				{ name: 'Nile', kind: 'river', at: [32.6, 24.0], angle: -80, rank: 2 },
				{ name: 'Blue Nile (Abay)', kind: 'river', at: [35.6, 11.0], angle: -30, rank: 3 },
				{ name: 'Tekez\u00e9', kind: 'river', at: [36.56, 14.26], rank: 3 },
				{ name: 'Mareb', kind: 'river', at: [38.55, 14.43], rank: 3 }
			],
			ranges: [
				{ name: 'Simien Mountains', points: [[37.9, 13.1], [38.1, 13.25], [38.4, 13.3]], rank: 2 },
				{ name: 'Ethiopian Highlands', points: [[39.2, 15.0], [39.3, 13.5], [39.4, 12.0], [39.3, 10.5], [38.9, 9.5]], rank: 1 },
				{ name: 'Yemen highlands', points: [[43.6, 17.0], [44.0, 15.5], [44.2, 14.0]], rank: 3 },
				{ name: 'Judaean hills', points: [[35.15, 31.4], [35.2, 31.8], [35.25, 32.1]], rank: 3, hills: true },
				{ name: 'Sinai mountains', points: [[33.6, 28.3], [34.0, 28.6], [34.2, 29.0]], rank: 3 }
			]
		}
	}
};
