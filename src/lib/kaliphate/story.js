/**
 * The fiction behind the globe: who holds what at each step, the gazetteer entries, the
 * cities, and the roads across the Arctic. Colors match the Kaliphate essay: the same color
 * means the same role.
 */

export const INK = {
	green: '#1e7a46',
	emirate: '#2b8c86',
	red: '#8e1028',
	pink: '#f0b4b8',
	gold: '#d4890f',
	steppe: '#6e6256',
	star: '#e6c36a',
	land: '#e2d3bc',
	sea: '#9cb7d1'
};

/**
 * @typedef {{
 *   id: string,
 *   name: string,
 *   real: string,
 *   twin: string,
 *   seat?: string,
 *   joined?: string,
 *   text: string,
 *   units?: string[],
 *   countries?: string[],
 *   kaliphate?: boolean
 * }} Region
 */

/** @type {Region[]} */
export const REGIONS = [
	{
		id: 'south',
		kaliphate: true,
		name: 'The Southern Sanctuary',
		real: 'Seoul and the middle of South Korea',
		twin: 'Mecca',
		seat: 'Seoul',
		joined: '2041',
		text: 'The money and the screens came from here. When the capital moved north, Seoul kept the shrines, the universities, and the pilgrims, and lost the power. Its people are the richest in the Kaliphate and complain about it more than anyone.',
		units: ['KOR:Seoul', 'KOR:Gyeonggi', 'KOR:Incheon', 'KOR:Gangwon', 'KOR:North Chungcheong', 'KOR:South Chungcheong', 'KOR:Daejeon', 'KOR:Sejong']
	},
	{
		id: 'foundry',
		kaliphate: true,
		name: 'The Foundry Coast',
		real: 'Southern South Korea',
		twin: 'Jeddah and the Red Sea ports',
		seat: 'Busan',
		joined: '2041',
		text: 'The shipyards and chip plants that built the Kaliphate’s navy and its robots. Every pilgrim lands at Busan, and the Northern Sea Road starts at its docks.',
		units: ['KOR:Busan', 'KOR:Ulsan', 'KOR:Daegu', 'KOR:North Gyeongsang', 'KOR:South Gyeongsang', 'KOR:North Jeolla', 'KOR:South Jeolla', 'KOR:Gwangju', 'KOR:Jeju']
	},
	{
		id: 'north',
		kaliphate: true,
		name: 'The Northern Sanctuary',
		real: 'North Korea',
		twin: 'Medina',
		seat: 'Pyongyang',
		joined: '2041',
		text: 'The zeal came from here. Pyongyang was the first capital of the united state, and the founders are buried there. It is still the strictest place in the Kaliphate.',
		units: ['PRK:P\'yŏngyang', 'PRK:P\'yŏngan-bukto', 'PRK:P\'yŏngan-namdo', 'PRK:Hwanghae-bukto', 'PRK:Hwanghae-namdo', 'PRK:Kangwŏn-do', 'PRK:Chagang-do', 'PRK:Hamgyŏng-namdo']
	},
	{
		id: 'crater',
		kaliphate: true,
		name: 'The Crater March',
		real: 'Ryanggang and the far northeast of North Korea',
		twin: 'The hills around Jerusalem',
		seat: 'Hyesan',
		joined: '2041',
		text: 'The road to Paektu. Half the crater lake was Korean before unification, and the other half came with Manchuria in 2044. Every border fight in the Kaliphate’s history began with someone saying they were protecting the mountain.',
		units: ['PRK:Ryanggang', 'PRK:Hamgyŏng-bukto', 'PRK:Rasŏn']
	},
	{
		id: 'mukden',
		kaliphate: true,
		name: 'Mukden',
		real: 'Liaoning, Jilin, and Heilongjiang',
		twin: 'Syria',
		seat: 'Shenyang',
		joined: '2044',
		text: 'The first conquest and the first real capital. The founding house ran the Kaliphate from Shenyang for thirty-five years, the way the Umayyads ran theirs from Damascus. Korean firms rebuilt the rust-belt factories, and the Chinese engineers who were already there ran them.',
		units: ['CHN:Liaoning', 'CHN:Jilin', 'CHN:Heilongjiang']
	},
	{
		id: 'plain',
		kaliphate: true,
		name: 'The Plain of Yan',
		real: 'Beijing, Tianjin, and Hebei',
		twin: 'Iraq',
		seat: 'Beijing',
		joined: '2047',
		text: 'The old imperial capital fell in one season. Its civil servants kept their jobs and slowly took over. In 2079 they took over completely and moved the capital here, the way the Abbasids moved theirs to Baghdad.',
		units: ['CHN:Beijing', 'CHN:Tianjin', 'CHN:Hebei']
	},
	{
		id: 'grass',
		kaliphate: true,
		name: 'The Grass Marches',
		real: 'Inner Mongolia',
		twin: 'The Jazira',
		seat: 'Hohhot',
		joined: '2047',
		text: 'Grassland, coal, rare earths, and wind farms. A frontier province that changed hands three times and was taxed by every one of them.',
		units: ['CHN:Inner Mongol']
	},
	{
		id: 'delta',
		kaliphate: true,
		name: 'The Yellow Delta',
		real: 'Shandong, Henan, Jiangsu, and Shanghai',
		twin: 'Egypt',
		seat: 'Shanghai',
		joined: '2050',
		text: 'The granary and the counting house. It has more people than the rest of the Kaliphate put together, and it never stopped thinking of itself as Chinese. Shanghai is the Kaliphate’s Alexandria: its richest city, and its least loyal.',
		units: ['CHN:Shandong', 'CHN:Henan', 'CHN:Jiangsu', 'CHN:Shanghai']
	},
	{
		id: 'khan',
		kaliphate: true,
		name: 'The Khan’s Protectorate',
		real: 'Mongolia',
		twin: 'Armenia',
		seat: 'Ulaanbaatar',
		joined: '2056',
		text: 'Never conquered. The khans signed a treaty, kept their own monasteries and their own army, and paid in copper.',
		countries: ['MNG']
	},
	{
		id: 'sea',
		kaliphate: true,
		name: 'The Sea Province',
		real: 'Russia’s Pacific coast and Sakhalin',
		twin: 'Ifriqiya',
		seat: 'Vladivostok',
		joined: '2056',
		text: 'Nearly empty by the 2050s, and bought more than taken. Vladivostok became the navy’s home port, the Kaliphate’s Kairouan: a garrison city at the edge of the known world.',
		units: ['RUS:Primor\'ye', 'RUS:Khabarovsk', 'RUS:Yevrey', 'RUS:Amur', 'RUS:Sakhalin']
	},
	{
		id: 'emirate',
		kaliphate: true,
		name: 'The Northern Emirate',
		real: 'Siberia, from the Yenisei to the Bering Strait',
		twin: 'Al-Andalus',
		seat: 'Irkutsk',
		joined: '2063',
		text: 'Too cold and too empty for settlers, so the Kaliphate sent machines. Robot towns mine, farm under glass, and run the Arctic ports. When Beijing took the capital in 2079, the last of the Shenyang house fled to Irkutsk and set up a rival court, the way the Umayyads did in Córdoba. Its coast is the front line with America.',
		units: ['RUS:Irkutsk', 'RUS:Buryat', 'RUS:Chita', 'RUS:Sakha (Yakutia)', 'RUS:Maga Buryatdan', 'RUS:Kamchatka', 'RUS:Chukchi Autonomous Okrug', 'RUS:Krasnoyarsk', 'RUS:Tuva', 'RUS:Khakass']
	},
	{
		id: 'usa',
		name: 'The American Republic',
		real: 'The United States, Alaska included',
		twin: 'Eastern Rome',
		seat: 'Washington',
		text: 'Still the richest state on Earth, and past its peak. It fought China to a draw, watched the Kaliphate rise behind China’s back, and turned north to hold the Arctic.',
		countries: ['USA', 'PRI', 'GUM', 'MNP', 'ASM', 'VIR']
	},
	{
		id: 'greenland',
		name: 'Greenland',
		real: 'Greenland, an American territory',
		twin: 'Cherson, Rome’s outpost in the cold north',
		seat: 'Nuuk',
		text: 'American since the 2030s. Its ice-free harbors and the base at Pituffik are where America watches the pole.',
		countries: ['GRL']
	},
	{
		id: 'canada',
		name: 'Canada',
		real: 'Canada, independent on paper',
		twin: 'Rome’s client kingdoms',
		seat: 'Ottawa',
		text: 'It has its own flag, parliament, and hockey. Its Arctic islands, its pipelines, and its army answer to Washington. The Northwest Passage runs through its islands, and American ships patrol it.',
		countries: ['CAN', 'SPM']
	},
	{
		id: 'japan',
		name: 'Japan',
		real: 'Japan',
		twin: 'Greece under Rome',
		seat: 'Tokyo',
		text: 'An American client since 1945, and the Kaliphate’s oldest grudge.',
		countries: ['JPN']
	},
	{
		id: 'taiwan',
		name: 'Taiwan',
		real: 'Taiwan',
		twin: 'Sicily',
		seat: 'Taipei',
		text: 'The island the sea power kept.',
		countries: ['TWN']
	},
	{
		id: 'china',
		name: 'The Middle Kingdom',
		real: 'Southern and western China',
		twin: 'Persia',
		seat: 'Chongqing',
		text: 'Never taken. It lost its north and kept its language, its cooking, and its claim to be the real China. Kaliphate officials still learn to write its characters, the way Arab officials learned Persian.',
		countries: ['CHN', 'HKG', 'MAC']
	},
	{
		id: 'russia',
		name: 'Russia',
		real: 'European Russia and western Siberia',
		twin: 'The Khazars',
		seat: 'Moscow',
		text: 'It lost the East and turned west. A hard northern power that stopped the Kaliphate at the Yenisei.',
		countries: ['RUS']
	},
	{
		id: 'europe',
		name: 'Europe',
		real: 'The European Union and its neighbors',
		twin: 'Western Rome',
		seat: 'Brussels',
		text: 'Older, richer, crowded, and no longer the center of anything. It sells to both sides.',
		countries: ['GBR', 'IRL', 'FRA', 'ESP', 'PRT', 'DEU', 'ITA', 'NLD', 'BEL', 'LUX', 'CHE', 'AUT', 'DNK', 'NOR', 'SWE', 'FIN', 'ISL', 'POL', 'CZE', 'SVK', 'HUN', 'SVN', 'HRV', 'ROU', 'BGR', 'GRC', 'CYP', 'MLT', 'EST', 'LVA', 'LTU', 'BIH', 'SRB', 'MNE', 'MKD', 'ALB', 'KOS', 'FRO', 'AND', 'MCO', 'SMR', 'VAT', 'LIE', 'IMN', 'JEY', 'GGY', 'ALD', 'UKR', 'MDA']
	}
];

export const REGION = Object.fromEntries(REGIONS.map((region) => [region.id, region]));

/**
 * @typedef {{ color: string, alpha: number }} Fill
 * @typedef {{
 *   year: string,
 *   name: string,
 *   line: string,
 *   twin: string,
 *   fills: Record<string, Fill>,
 *   capital: string,
 *   view: [number, number, number]
 * }} Stage
 */

const OUTER = 0.62;

/** What every step shares: America and its clients, Europe, the rest of China. */
const WORLD = {
	usa: { color: INK.red, alpha: 1 },
	greenland: { color: INK.red, alpha: 1 },
	canada: { color: INK.red, alpha: 0.42 },
	japan: { color: INK.red, alpha: 0.5 },
	taiwan: { color: INK.red, alpha: 1 },
	europe: { color: INK.pink, alpha: 0.85 },
	china: { color: INK.gold, alpha: 1 },
	russia: { color: INK.steppe, alpha: 0.85 }
};

const KOREA = {
	south: { color: INK.green, alpha: 1 },
	foundry: { color: INK.green, alpha: 1 },
	north: { color: INK.green, alpha: 1 },
	crater: { color: INK.green, alpha: 1 }
};

/** Each step adds to the last. */
const steps = [
	{
		year: '2030',
		name: 'Two Koreas',
		line: 'One people, two states, each paid by a different superpower.',
		twin: 'Rome paid the Ghassanids and Persia paid the Lakhmids.',
		capital: '',
		view: [128, 40, 3.8],
		add: {
			south: { color: INK.red, alpha: 0.45 },
			foundry: { color: INK.red, alpha: 0.45 },
			north: { color: INK.gold, alpha: 0.45 },
			crater: { color: INK.gold, alpha: 0.45 },
			khan: { color: INK.gold, alpha: 0.4 }
		}
	},
	{
		year: '2041',
		name: 'Unification',
		line: 'North and south become one green. Pyongyang brings the zeal, Seoul the factories.',
		twin: 'The Arabs, united, 632.',
		capital: 'Pyongyang',
		view: [128, 40, 3.6],
		add: KOREA
	},
	{
		year: '2044',
		name: 'Mukden',
		line: 'Manchuria falls, Paektu is whole, and the capital moves to Shenyang.',
		twin: 'Syria and Jerusalem, 636–638. The Umayyads rule from Damascus.',
		capital: 'Shenyang',
		view: [126, 44, 3.8],
		add: { mukden: { color: INK.green, alpha: OUTER } }
	},
	{
		year: '2047',
		name: 'The Plain',
		line: 'Beijing falls in a season, and the grasslands with it.',
		twin: 'Iraq and Ctesiphon, 636–637.',
		capital: 'Shenyang',
		view: [118, 42, 3.9],
		add: {
			plain: { color: INK.green, alpha: OUTER },
			grass: { color: INK.green, alpha: OUTER }
		}
	},
	{
		year: '2050',
		name: 'The Delta',
		line: 'Shanghai and the granary of the north. South of the Yangtze stays gold.',
		twin: 'Egypt and Alexandria, 641.',
		capital: 'Shenyang',
		view: [120, 38, 3.9],
		add: { delta: { color: INK.green, alpha: OUTER } }
	},
	{
		year: '2056',
		name: 'Sea and grass',
		line: 'Russia’s Pacific coast is bought, and the khans sign a treaty.',
		twin: 'North Africa, 670, and Armenia.',
		capital: 'Shenyang',
		view: [125, 48, 4.3],
		add: {
			sea: { color: INK.green, alpha: OUTER },
			khan: { color: INK.green, alpha: 0.4 }
		}
	},
	{
		year: '2063',
		name: 'The Arctic',
		line: 'Robots settle Siberia and the Kaliphate reaches the Arctic. America looks north.',
		twin: 'Al-Andalus, 711. The strait is the Bering, and nobody has crossed it yet.',
		capital: 'Shenyang',
		view: [175, 62, 4.9],
		add: { emirate: { color: INK.green, alpha: OUTER } }
	},
	{
		year: '2079',
		name: 'The split',
		line: 'Beijing’s officials take the capital. The old house flees to Irkutsk and crowns a rival.',
		twin: 'Baghdad, 750, and Córdoba, 756.',
		capital: 'Beijing',
		view: [150, 58, 4.9],
		add: { emirate: { color: INK.emirate, alpha: 0.85 } }
	}
];

/** @type {Stage[]} */
export const STAGES = [];
{
	/** @type {Record<string, Fill>} */
	let fills = { ...WORLD };
	for (const step of steps) {
		fills = { ...fills, ...step.add };
		const { add, ...rest } = step;
		STAGES.push({ ...rest, fills });
	}
}

/**
 * @typedef {{
 *   name: string,
 *   lon: number,
 *   lat: number,
 *   note: string,
 *   from?: number,
 *   side?: 'k' | 'a' | 'c',
 *   big?: boolean,
 *   star?: boolean,
 *   top?: boolean
 * }} City
 */

/** @type {City[]} */
export const CITIES = [
	{ name: 'Paektu', lon: 128.07, lat: 42.01, note: 'The holy mountain. Jerusalem.', star: true },
	{ name: 'Seoul', top: true, lon: 126.98, lat: 37.57, note: 'The Southern Sanctuary. Mecca.', side: 'k', big: true },
	{ name: 'Pyongyang', lon: 125.75, lat: 39.03, note: 'The Northern Sanctuary. Medina.', side: 'k', big: true },
	{ name: 'Busan', lon: 129.08, lat: 35.18, note: 'The pilgrims’ port. Jeddah.', side: 'k' },
	{ name: 'Shenyang', lon: 123.43, lat: 41.8, note: 'Capital, 2044–2079. Damascus.', from: 2, side: 'k', big: true },
	{ name: 'Harbin', lon: 126.63, lat: 45.75, note: 'The garrison city. Kufa.', from: 2, side: 'k' },
	{ name: 'Beijing', top: true, lon: 116.41, lat: 39.9, note: 'Capital after 2079. Baghdad.', side: 'c', big: true },
	{ name: 'Hohhot', lon: 111.75, lat: 40.84, note: 'Seat of the Grass Marches. Mosul.', from: 3, side: 'k' },
	{ name: 'Shanghai', lon: 121.47, lat: 31.23, note: 'The richest and least loyal city. Alexandria.', side: 'c', big: true },
	{ name: 'Vladivostok', lon: 131.89, lat: 43.12, note: 'The navy’s home port. Kairouan.', side: 'k' },
	{ name: 'Ulaanbaatar', lon: 106.92, lat: 47.92, note: 'The khans’ city. Dvin.', side: 'k' },
	{ name: 'Irkutsk', lon: 104.28, lat: 52.29, note: 'The rival court after 2079. Córdoba.', from: 6, side: 'k', big: true },
	{ name: 'Yakutsk', lon: 129.73, lat: 62.03, note: 'The largest robot town. Toledo.', from: 6, side: 'k' },
	{ name: 'Anadyr', lon: 177.5, lat: 64.73, note: 'The strait watch. Ceuta.', from: 6, side: 'k' },
	{ name: 'Chongqing', lon: 106.55, lat: 29.56, note: 'Capital of the Middle Kingdom. Isfahan.', side: 'c', big: true },
	{ name: 'Taipei', lon: 121.56, lat: 25.03, note: 'The island the sea power kept. Palermo.', side: 'a' },
	{ name: 'Tokyo', lon: 139.69, lat: 35.68, note: 'An American client. Athens.', side: 'a', big: true },
	{ name: 'Washington', top: true, lon: -77.04, lat: 38.91, note: 'The American capital. Constantinople.', side: 'a', big: true },
	{ name: 'San Francisco', lon: -122.42, lat: 37.77, note: 'Where America builds its machines.', side: 'a' },
	{ name: 'Anchorage', lon: -149.9, lat: 61.22, note: 'America’s Arctic command.', side: 'a' },
	{ name: 'Nome', lon: -165.41, lat: 64.5, note: 'The American side of the strait.', from: 6, side: 'a' },
	{ name: 'Nuuk', lon: -51.72, lat: 64.18, note: 'Capital of American Greenland.', side: 'a' },
	{ name: 'Pituffik', lon: -68.7, lat: 76.53, note: 'America’s watch on the pole.', side: 'a' },
	{ name: 'Ottawa', lon: -75.7, lat: 45.42, note: 'A client capital.', side: 'a' },
	{ name: 'Moscow', top: true, lon: 37.62, lat: 55.76, note: 'Stopped the Kaliphate at the Yenisei.', side: 'c', big: true },
	{ name: 'Brussels', lon: 4.35, lat: 50.85, note: 'Western Rome, still talking.', side: 'c' },
	{ name: 'North Pole', lon: 0, lat: 90, note: 'Claimed by both. Held by neither.', from: 6 }
];

/**
 * @typedef {{ id: string, name: string, side: 'k' | 'a', from: number, until?: number, points: [number, number][] }} Route
 */

/** @type {Route[]} */
export const ROUTES = [
	{
		id: 'iron',
		name: 'The Iron Road',
		side: 'k',
		from: 1,
		points: [
			[129.08, 35.18],
			[126.98, 37.57],
			[125.75, 39.03],
			[124.4, 40.1]
		]
	},
	{
		id: 'iron-mukden',
		name: 'The Iron Road',
		side: 'k',
		from: 2,
		points: [
			[124.4, 40.1],
			[123.43, 41.8],
			[125.32, 43.88],
			[126.63, 45.75]
		]
	},
	{
		id: 'iron-plain',
		name: 'The Iron Road',
		side: 'k',
		from: 3,
		points: [
			[123.43, 41.8],
			[121.6, 41.1],
			[119.6, 39.94],
			[117.2, 39.13],
			[116.41, 39.9],
			[111.75, 40.84]
		]
	},
	{
		id: 'iron-delta',
		name: 'The Iron Road',
		side: 'k',
		from: 4,
		points: [
			[117.2, 39.13],
			[117.0, 36.65],
			[117.2, 34.26],
			[118.8, 32.06],
			[121.47, 31.23]
		]
	},
	{
		id: 'iron-north',
		name: 'The Iron Road',
		side: 'k',
		from: 6,
		points: [
			[126.63, 45.75],
			[122.0, 47.3],
			[117.4, 49.6],
			[113.5, 52.03],
			[107.6, 51.83],
			[104.28, 52.29]
		]
	},
	{
		id: 'nsr',
		name: 'The Northern Sea Road',
		side: 'k',
		from: 6,
		points: [
			[129.1, 35.0],
			[133.5, 40.5],
			[141.8, 45.7],
			[150, 49.5],
			[161, 55.5],
			[171, 61.5],
			[-171, 65.6],
			[-172, 67.6],
			[178, 69.8],
			[165, 71.2],
			[150, 73.2],
			[140, 74.6],
			[127, 74.8],
			[113, 77.5],
			[104, 78.0],
			[92, 76.5],
			[80, 75.2],
			[68, 73.2]
		]
	},
	{
		id: 'nwp',
		name: 'The Northwest Passage',
		side: 'a',
		from: 0,
		points: [
			[-151, 59.0],
			[-160, 55.0],
			[-168, 60.0],
			[-168.5, 65.7],
			[-166, 69.5],
			[-156.5, 71.6],
			[-140, 70.4],
			[-128, 71.0],
			[-117, 73.6],
			[-104, 74.3],
			[-92, 74.5],
			[-81, 74.1],
			[-72, 74.6],
			[-64, 72.0],
			[-57, 67.5],
			[-52.5, 64.0]
		]
	}
];
