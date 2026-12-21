/**
 * The fiction behind the globe: who holds what at each step, the gazetteer entries, the
 * cities, and the roads across the Arctic. Colors match Koryo essay: the same color
 * means the same role.
 */

export const INK = {
	blue: '#2b5fc2',
	emirate: '#1c3270',
	red: '#b0122f',
	pink: '#f0b4b8',
	gold: '#d6a43a',
	steppe: '#6e6256',
	star: '#e6c36a',
	land: '#f6dca6',
	sea: '#cfe7f5',
	turan: '#1b9e94',
	india: '#ec8a2c',
	arab: '#4f9a3c',
	asean: '#a77bd6',
	africa: '#b9a07a',
	latam: '#c9cf6a',
	tibet: '#a9cdf2',
	europe: '#e79ab0',
	russia: '#bf86a8'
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
 *   kaliphate?: boolean,
 *   power?: boolean,
 *   ring?: [number, number][],
 *   inside?: string,
 *   fragments?: boolean,
 *   over?: boolean,
 *   share?: [string, number, number][]
 * }} Region
 */

/**
 * A band's outline from its southern edge: the edge smoothed with a Catmull-Rom curve, then
 * closed along a northern latitude past the coast.
 * @param {[number, number][]} edge points from east to west
 * @param {number} north
 * @returns {[number, number][]}
 */
function smoothBand(edge, north) {
	/** @type {[number, number][]} */
	const out = [];
	for (let i = 0; i < edge.length - 1; i++) {
		const p0 = edge[Math.max(0, i - 1)];
		const p1 = edge[i];
		const p2 = edge[i + 1];
		const p3 = edge[Math.min(edge.length - 1, i + 2)];
		for (let k = 0; k < 8; k++) {
			const t = k / 8;
			const t2 = t * t;
			const t3 = t2 * t;
			const at = (/** @type {number} */ j) =>
				0.5 *
				(2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
			out.push([at(0), at(1)]);
		}
	}
	const last = edge[edge.length - 1];
	out.push(last);
	return [[edge[0][0], north], ...out, [last[0], north]];
}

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
		text: 'The money and the screens came from here. When the capital moved north, Seoul kept the shrines, the universities, and the pilgrims, and lost the power. Its people are the richest in Koryo and complain about it more than anyone.',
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
		text: 'The shipyards and chip plants that built Koryo’s navy and its robots. Every pilgrim lands at Busan, and the Northern Sea Road starts at its docks.',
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
		text: 'The zeal came from here. Pyongyang was the first capital of the united state, and the founders are buried there. It is still the strictest place in Koryo.',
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
		text: 'The road to Paektu. Half the crater lake was Korean before unification, and the other half came with Manchuria in 2044. Every border fight in Koryo’s history began with someone saying they were protecting the mountain.',
		units: ['PRK:Ryanggang', 'PRK:Hamgyŏng-bukto', 'PRK:Rasŏn']
	},
	{
		id: 'mukden',
		kaliphate: true,
		name: 'Mukden',
		real: 'Liaoning, Jilin, and Heilongjiang',
		twin: 'Syria',
		seat: 'Asadal',
		joined: '2044',
		text: 'The first conquest and the first real capital. The founding house ran Koryo from Asadal for thirty-five years, the way the Umayyads ran theirs from Damascus. Korean firms rebuilt the rust-belt factories, and the Chinese engineers who were already there ran them.',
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
		text: 'The old imperial capital fell in one season. Its civil servants kept their jobs and slowly took over. In 2079 they took over the court at Asadal completely, the way the Persian secretaries took over the Abbasid court.',
		units: ['CHN:Beijing', 'CHN:Tianjin', 'CHN:Hebei']
	},
	{
		id: 'grass',
		kaliphate: true,
		name: 'The Grass Marches',
		real: 'Eastern Inner Mongolia: Hulunbuir, Hinggan, and the Khorchin',
		twin: 'The Jazira',
		seat: 'Hailar',
		joined: '2047',
		share: [['CHN:Inner Mongol', 0.45, 0.4]],
		text: 'The grass that runs down into Manchuria, and the rail lines across it. Koryo took only what guards its flank and its coal. The open steppe west of it went to the Mongols.',
		inside: 'CHN',
		ring: [
			[114.5, 54],
			[136, 54],
			[136, 41],
			[117.6, 41.2],
			[117.3, 42.6],
			[118.4, 44.2],
			[117.4, 45.6],
			[115.6, 46.6],
			[114.5, 47.6],
			[114.5, 54]
		]
	},
	{
		id: 'emongol',
		kaliphate: true,
		name: 'The Eastern Banners',
		real: 'Eastern Mongolia: Dornod, Sükhbaatar, and Khentii',
		twin: 'Armenia, taken at last',
		seat: 'Choibalsan',
		joined: '2070',
		text: 'The open grass east of Ulaanbaatar, where the rail runs to Manchuria. Taken in the same year as China, to straighten the frontier with Turan.',
		units: ['MNG:Dornod', 'MNG:Sühbaatar', 'MNG:Hentiy']
	},
	{
		id: 'hexi',
		over: true,
		name: 'East Turkestan',
		real: 'The Gansu corridor, from Dunhuang to Wuwei',
		twin: 'The Silk Road oases',
		seat: 'Ürümqi',
		joined: '2047',
		share: [
			['CHN:Gansu', 0.18, 0.55],
			['CHN:Inner Mongol', 0.01, 0.22]
		],
		text: 'The old road west, a thin line of oases between the plateau and the desert. It went with Ürümqi when Beijing fell, and China lost its long arm toward Central Asia.',
		inside: 'CHN',
		ring: [
			[92, 44],
			[104.6, 44],
			[104.6, 37.6],
			[103.5, 37.3],
			[102.5, 37.6],
			[101, 38.4],
			[99.5, 38.9],
			[98, 39.3],
			[96.5, 39.4],
			[94, 39.7],
			[92, 40.2],
			[92, 44]
		]
	},
	{
		id: 'smongol',
		over: true,
		name: 'Inner Mongolia',
		real: 'Inner Mongolia, west of the Greater Khingan',
		twin: 'The Kurdish and Bedouin marches',
		seat: 'Hohhot',
		joined: '2070',
		text: 'When Beijing fell, the banners of the western grass went north to Ulaanbaatar instead of east. Coal, rare earths, and wind farms, taxed by Mongols for twenty years, until Koryo took all of it in 2070.',
		units: ['CHN:Inner Mongol']
	},
	{
		id: 'khan',
		name: 'Mongolia',
		real: 'Mongolia, with the grass of Inner Mongolia',
		twin: 'The Turco-Mongol khanates',
		seat: 'Ulaanbaatar',
		joined: '2056',
		text: 'Courted by Asadal and never conquered. In 2056 the khans chose the steppe instead: one market and one army council with the Turks and the Iranians, from Anatolia to the Khingan. For fourteen years the grass was Turan’s. In 2070, with China gone, Ulaanbaatar bent the knee to Asadal, and the whole steppe east of the Altai became Koryo’s.',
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
		text: 'Nearly empty by the 2050s, and bought more than taken. Vladivostok became the navy’s home port, Koryo’s Kairouan: a garrison city at the edge of the known world.',
		units: ['RUS:Primor\'ye', 'RUS:Khabarovsk', 'RUS:Yevrey', 'RUS:Amur', 'RUS:Sakhalin']
	},
	{
		id: 'emirate',
		kaliphate: true,
		name: 'The Northern Emirate',
		real: 'Siberia, from the Urals to the Bering Strait',
		twin: 'Al-Andalus',
		seat: 'Irkutsk',
		joined: '2063',
		text: 'Too cold and too empty for settlers, so Koryo sent machines. Robot towns mine, farm under glass, and run the Arctic ports. When Beijing’s officials took the court at Asadal in 2079, the last of the founding house fled to Irkutsk and set up a rival court, the way the Umayyads did in Córdoba. Its coast is the front line with America.',
		units: ['RUS:Irkutsk', 'RUS:Buryat', 'RUS:Chita', 'RUS:Sakha (Yakutia)', 'RUS:Maga Buryatdan', 'RUS:Kamchatka', 'RUS:Chukchi Autonomous Okrug', 'RUS:Krasnoyarsk', 'RUS:Tuva', 'RUS:Khakass', 'RUS:Omsk', 'RUS:Novosibirsk', 'RUS:Tomsk', 'RUS:Kemerovo', 'RUS:Altay', 'RUS:Gorno-Altay', "RUS:Tyumen'", 'RUS:Khanty-Mansiy', 'RUS:Yamal-Nenets']
	},
	{
		id: 'shore',
		kaliphate: true,
		name: 'The Arctic Shore',
		real: 'Russia’s Arctic coast, from the Urals to the Finnish border',
		twin: 'The Volga trade road, where Arab silver reached the Baltic',
		seat: 'Murmansk',
		joined: '2066',
		text: 'Still Russian on paper. Koryo companies lease the ports, run the icebreakers, and keep the Northern Sea Road open all the way to Murmansk. It is a strip a few hundred kilometres wide, but it puts Korean influence on the border of Finland, and so on the border of Europe.',
		// Wide where it leaves the Emirate, then tapering smoothly west to the Finnish border.
		ring: smoothBand(
			[
				[70, 60.5],
				[64, 64.2],
				[58, 66.4],
				[52, 67.0],
				[45, 66.6],
				[38, 66.2],
				[32.5, 66.4],
				[28.2, 67.1]
			],
			84
		),
		inside: 'RUS',
		share: [
			['RUS:Murmansk', 0.95, 0.9],
			['RUS:Nenets', 1, 1],
			["RUS:Arkhangel'sk", 0.15, 0.5],
			['RUS:Komi', 0.1, 0.35],
			['RUS:Karelia', 0.05, 0.2]
		]
	},
	{
		id: 'usa',
		power: true,
		name: 'The American Republic',
		real: 'The United States, Alaska included',
		twin: 'Eastern Rome',
		seat: 'San Francisco',
		text: 'Still the richest state on Earth, and past its peak. It fought China to a draw, watched Koryo rise behind China’s back, and turned north to hold the Arctic.',
		countries: ['USA', 'PRI', 'GUM', 'MNP', 'ASM', 'VIR', 'UMI']
	},
	{
		id: 'greenland',
		power: true,
		name: 'Greenland',
		real: 'Greenland, an American territory',
		twin: 'Cherson, Rome’s outpost in the cold north',
		seat: 'Nuuk',
		text: 'American since the 2030s. Its ice-free harbors and the base at Pituffik are where America watches the pole.',
		countries: ['GRL']
	},
	{
		id: 'canada',
		power: true,
		name: 'Canada',
		real: 'Canada, American in all but name',
		twin: 'Rome’s client kingdoms',
		seat: 'Ottawa',
		text: 'It has its own flag, parliament, and hockey. Its Arctic islands, its pipelines, and its army answer to San Francisco. The Northwest Passage runs through its islands, and American ships patrol it.',
		countries: ['CAN', 'SPM']
	},
	{
		id: 'cuba',
		power: true,
		name: 'Cuba',
		real: 'Cuba',
		twin: 'Rhodes, the island fortress',
		seat: 'Havana',
		text: 'Brought back into the American fold in the 2030s, after the old government fell. Guantánamo grew into the Caribbean’s largest naval base, and Havana is America’s again, for money and for sun.',
		countries: ['CUB']
	},
	{
		id: 'japan',
		kaliphate: true,
		name: 'Japan',
		real: 'Japan',
		twin: 'Persia, conquered and then running the empire’s offices',
		seat: 'Tokyo',
		joined: '2056',
		text: 'An American client from 1945 until the 2050s. Once Koryo held the coast across the sea and Korean firms owned its shipyards, Tokyo came over. The American bases closed one by one. Japanese engineers now run half Koryo’s shipyards and robot towns, the way Persian clerks ran the Caliph’s treasury.',
		countries: ['JPN']
	},
	{
		id: 'china',
		name: 'China',
		real: 'China north of the hills, without Tibet, Xinjiang, the Gansu corridor, or the Yue south',
		twin: 'Persia',
		seat: 'Chongqing',
		joined: '2070',
		text: 'It lost its north in 2047 and held the Yellow River for twenty years, keeping its language, its cooking, and its claim to be the real China. Taiwan went its own way, south, into ASEAN. In 2070 the line broke and Chongqing surrendered, the way Persia fell to the Caliphs at last. Koryo officials still learn to write its characters, the way Arab officials learned Persian.',
		countries: ['CHN', 'HKG', 'MAC']
	},
	{
		id: 'russia',
		name: 'Russia’s successor states',
		real: 'European Russia and western Siberia',
		twin: 'The Khazars, and the steppe khanates after them',
		seat: 'Moscow, among others',
		fragments: true,
		text: 'Russia came apart in the 2050s, after it sold its Pacific coast. Muscovy, Ingria, Idel-Ural, the Don, the Urals, and the rest each have a flag, and each sells something to someone. Together they still stopped Koryo at the Urals.',
		countries: ['RUS']
	},
	{
		id: 'europe',
		name: 'Europe',
		real: 'The European Union and its neighbors',
		fragments: true,
		twin: 'Western Rome',
		seat: 'Brussels',
		text: 'Older, richer, crowded, and no longer the center of anything. The Union loosened into a few dozen states that agree on trade and little else. Each sells to both sides.',
		countries: ['BLR', 'GBR', 'IRL', 'FRA', 'ESP', 'PRT', 'DEU', 'ITA', 'NLD', 'BEL', 'LUX', 'CHE', 'AUT', 'DNK', 'NOR', 'SWE', 'FIN', 'ISL', 'POL', 'CZE', 'SVK', 'HUN', 'SVN', 'HRV', 'ROU', 'BGR', 'GRC', 'CYP', 'MLT', 'EST', 'LVA', 'LTU', 'BIH', 'SRB', 'MNE', 'MKD', 'ALB', 'KOS', 'FRO', 'AND', 'MCO', 'SMR', 'VAT', 'LIE', 'IMN', 'JEY', 'GGY', 'ALD', 'UKR', 'MDA']
	},
	{
		id: 'tibet',
		over: true,
		name: 'Tibet',
		real: 'Greater Tibet: Ü-Tsang, Amdo, and Kham',
		twin: 'Armenia between the empires',
		seat: 'Lhasa',
		joined: '2047',
		text: 'Independent from the year Beijing fell, and whole again: Lhasa’s Ü-Tsang, Amdo around Lake Qinghai, and Kham down to the Yunnan border. China could no longer hold the plateau. For twenty years it was a buffer that both sides courted and neither trusted, like Armenia between Rome and the Caliphs. In 2070 Asadal and New Delhi divided it, the way Rome and Persia divided Armenia: Lhasa and the high plateau went to Bharat, and Amdo and Kham to Koryo.',
		units: ['CHN:Xizang']
	},
	{
		id: 'amdo',
		over: true,
		name: 'Tibet: Amdo',
		real: 'Qinghai, the Amdo of the Tibetans',
		twin: 'Persian Armenia, after the partition of 387',
		seat: 'Xining',
		joined: '2070',
		text: 'The grasslands around Lake Qinghai, Tibetan in its monasteries and Hui and Han in its towns. Free from 2047, and Koryo’s after the partition of 2070, with Kham to the south.',
		units: ['CHN:Qinghai']
	},
	{
		id: 'yunnan',
		over: true,
		name: 'Yunnan',
		real: 'Yunnan',
		twin: 'The Indian Ocean ports, which traded with everyone',
		seat: 'Kunming',
		text: 'When Beijing fell, Kunming looked south, down the rivers it shares with Laos, Myanmar, and Vietnam. It joined ASEAN as its eleventh member and the only one without a coast.',
		units: ['CHN:Yunnan']
	},
	{
		id: 'nanyue',
		over: true,
		name: 'Bách Việt',
		real: 'Guangdong, Guangxi, Hainan, Fujian, Zhejiang, Jiangxi, Hunan, and Guizhou',
		twin: 'Baiyue, the hundred Yue peoples of the southern coast',
		seat: 'Guangzhou',
		text: 'The old lands of the hundred Yue, from the Min River to the Red River, which the northern dynasties took one by one. When the north fell, Canton, Nanning, and Fuzhou looked south instead, joined ASEAN together, and wrote their names in the old Vietnamese way. Hong Kong and Macau stayed with Koryo, as its ports.',
		units: ['CHN:Guangdong', 'CHN:Guangxi', 'CHN:Hainan', 'CHN:Fujian', 'CHN:Zhejiang', 'CHN:Jiangxi', 'CHN:Hunan', 'CHN:Guizhou']
	},
	{
		id: 'taiwan',
		name: 'Taiwan',
		real: 'Taiwan',
		twin: 'Cyprus, which traded with every side',
		seat: 'Taipei',
		text: 'Neither Beijing’s nor Asadal’s. When the north fell, Taipei looked south to the islands it shares a sea and a family of languages with, and joined ASEAN. Its chip foundries sell to both great powers.',
		countries: ['TWN']
	},
	{
		id: 'kham',
		over: true,
		name: 'Tibet: Kham',
		real: 'Kham and Amdo: Sichuan west of the basin, southern Gansu up to Lanzhou’s hills, and northwest Yunnan',
		twin: 'Armenia between the empires',
		seat: 'Lhasa',
		joined: '2047',
		share: [
			['CHN:Sichuan', 0.04, 0.5],
			['CHN:Gansu', 0.08, 0.12],
			['CHN:Yunnan', 0.02, 0.08]
		],
		text: 'The eastern half of Greater Tibet, Kham and Amdo, which China had split into the provinces around the plateau. It went back to Lhasa in 2047 with the rest, and to Koryo in the partition of 2070.',
		inside: 'CHN',
		ring: [
			[96.5, 36.6],
			[99, 37.4],
			[101.5, 37.6],
			[103.2, 36.6],
			[104.6, 35.6],
			[105, 34.2],
			[104.3, 32.6],
			[103.8, 31.0],
			[103.2, 29.6],
			[102.6, 28.0],
			[101.8, 26.8],
			[100.4, 26.2],
			[99.2, 25.8],
			[98.4, 27.4],
			[97.5, 28.4],
			[96.2, 30.5],
			[96.5, 36.6]
		]
	},
	{
		id: 'eturk',
		over: true,
		name: 'East Turkestan',
		real: 'Xinjiang',
		twin: 'Khorasan and Transoxiana',
		seat: 'Ürümqi',
		joined: '2047',
		text: 'It broke away when Beijing fell and turned west, not east. It is the easternmost of the Turkic states, and it looks to Ankara the way the others do.',
		units: ['CHN:Xinjiang']
	},
	{
		id: 'turkey',
		name: 'Turkey',
		real: 'Turkey',
		twin: 'The Seljuks, before their time',
		seat: 'Ankara',
		text: 'The soft leader of the Turkic world, from the Bosporus to East Turkestan. It sits between Europe, the Arab League, Russia, and the Turkic states, and sells drones to all of them.',
		countries: ['TUR']
	},
	{
		id: 'turkic',
		name: 'Turan: the Turkic states',
		real: 'Azerbaijan, Kazakhstan, Uzbekistan, Kyrgyzstan, and Turkmenistan',
		twin: 'The Turkic khaganates',
		seat: 'Ankara, informally',
		text: 'A loose league that follows Turkey’s lead. Not an empire: a common language family, a common market, and a common worry about the two great powers on either side.',
		countries: ['AZE', 'KAZ', 'UZB', 'KGZ', 'TKM', 'CYN']
	},
	{
		id: 'india',
		name: 'Bharat',
		real: 'India',
		twin: 'India, which the Caliphate barely touched',
		seat: 'New Delhi',
		text: 'The most populous country on Earth, and neither side’s client. It buys American chips and Koryo robots and lets both think they are winning it over.',
		countries: ['IND', 'KAS']
	},
	{
		id: 'punjab',
		name: 'Bharat',
		real: 'Punjab and Sindh, once eastern Pakistan',
		twin: 'Sind, which the Caliphate took and India took back',
		seat: 'New Delhi',
		text: 'Pakistan split along the Indus hills in the 2050s. The plains of the Punjab and Sindh joined a federal Bharat, with their own languages and courts; the mountains and the desert went west.',
		units: ['PAK:Punjab', 'PAK:Sind', 'PAK:F.C.T.', 'PAK:Azad Kashmir']
	},
	{
		id: 'pakwest',
		name: 'Turan: the frontier',
		real: 'Balochistan, Khyber Pakhtunkhwa, and Gilgit-Baltistan, once western Pakistan',
		twin: 'Khorasan’s mountain marches',
		seat: 'Peshawar',
		text: 'Pashtun and Baloch country, with the Karakoram above it. It went to its cousins across the Durand Line and the Iranian border, and into Turan with them.',
		units: ['PAK:Baluchistan', 'PAK:K.P.', 'PAK:F.A.T.A.', 'PAK:Northern Areas']
	},
	{
		id: 'nepal',
		name: 'Nepal',
		real: 'Nepal and Bhutan',
		twin: 'The Caucasus princes, between Rome and Persia',
		seat: 'Kathmandu',
		text: 'Between Bharat and Tibet, and courted by both: Hindi on the radio, Tibetan in the monasteries, and roads from both sides that meet in Kathmandu.',
		countries: ['NPL', 'BTN']
	},
	{
		id: 'iran',
		name: 'Iran',
		real: 'Iran',
		twin: 'Persia, which outlived the Caliphate',
		seat: 'Tehran',
		text: 'The center of the Iranic world. It watched one Caliphate conquer it long ago and is in no hurry to meet another. It leads a loose sphere of Persian-speaking states and plays the Turks, the Arabs, and both great powers against each other.',
		countries: ['IRN']
	},
	{
		id: 'iranic',
		name: 'Turan: the Iranic states',
		real: 'Afghanistan and Tajikistan',
		twin: 'Khorasan and the Persianate east',
		seat: 'Tehran, informally',
		text: 'States that speak Persian or its cousins and look to Tehran for culture if not for orders. Where the Iranic and Turkic spheres meet, in Central Asia, the border is a matter of language more than of maps.',
		countries: ['AFG', 'TJK']
	},
	{
		id: 'arab',
		name: 'The Arab League',
		real: 'The Arab states, from Morocco to Oman',
		twin: 'The Caliphate itself, long after',
		seat: 'Cairo',
		text: 'The heirs of the original Caliphate, watching a joke version of it rise in Asia. Rich in oil, then in sunlight, and courted by both great powers for both.',
		countries: ['DZA', 'BHR', 'COM', 'DJI', 'EGY', 'IRQ', 'JOR', 'KWT', 'LBN', 'LBY', 'MRT', 'MAR', 'OMN', 'PSX', 'QAT', 'SAU', 'SOM', 'SOL', 'SDN', 'SYR', 'TUN', 'ARE', 'YEM']
	},
	{
		id: 'asean',
		name: 'ASEAN',
		real: 'The ten states of Southeast Asia, and Timor-Leste',
		twin: 'The Indian Ocean trading cities',
		seat: 'Singapore',
		text: 'The South China Sea is its front yard. It trades with everyone and refuses to pick a side, which has worked so far.',
		countries: ['BRN', 'KHM', 'IDN', 'LAO', 'MYS', 'MMR', 'PHL', 'SGP', 'THA', 'VNM', 'TLS']
	},
	{
		id: 'africa',
		name: 'The African Union',
		real: 'Africa south of the Sahara',
		twin: 'The kingdoms beyond the desert',
		seat: 'Addis Ababa',
		text: 'The youngest and fastest-growing part of the world. Both great powers build its ports and railways and hope to be remembered for it.',
		countries: ['AGO', 'BDI', 'BEN', 'BFA', 'BWA', 'CAF', 'CIV', 'CMR', 'COD', 'COG', 'CPV', 'ERI', 'ETH', 'GAB', 'GHA', 'GIN', 'GMB', 'GNB', 'GNQ', 'KEN', 'LBR', 'LSO', 'MDG', 'MLI', 'MOZ', 'MUS', 'MWI', 'NAM', 'NER', 'NGA', 'RWA', 'SDS', 'SEN', 'SLE', 'STP', 'SWZ', 'SYC', 'TCD', 'TGO', 'TZA', 'UGA', 'ZAF', 'ZMB', 'ZWE', 'SAH']
	},
	{
		id: 'latam',
		name: 'Latin America',
		real: 'Mexico, Central and South America, and the Caribbean',
		twin: 'The lands beyond the Pillars of Hercules',
		seat: 'Brasília',
		text: 'America’s backyard, as it has been for two centuries. Koryo container ships call at its ports anyway.',
		countries: ['MEX', 'GTM', 'BLZ', 'HND', 'SLV', 'NIC', 'CRI', 'PAN', 'HTI', 'DOM', 'JAM', 'BHS', 'TTO', 'BRB', 'GRD', 'VCT', 'LCA', 'ATG', 'DMA', 'KNA', 'COL', 'VEN', 'GUY', 'SUR', 'ECU', 'PER', 'BOL', 'BRA', 'PRY', 'URY', 'ARG', 'CHL']
	},
	{
		id: 'pacific',
		name: 'The Pacific Islands',
		real: 'Papua New Guinea, Fiji, the Solomons, Vanuatu, Samoa, Tonga, Micronesia, Kiribati, Polynesia',
		twin: 'The Aegean islands, which the fleets fought over',
		seat: 'Suva',
		text: 'Small states on a very big ocean, and every one of them has a harbor somebody wants. America pays for the ports and the cables; Koryo trawlers fish just outside their waters.',
		countries: ['PNG', 'FJI', 'SLB', 'VUT', 'NCL', 'WSM', 'TON', 'KIR', 'TUV', 'NRU', 'MHL', 'FSM', 'PLW', 'PYF', 'COK', 'NIU', 'WLF', 'PCN', 'NFK', 'TKL']
	},
	{
		id: 'anzac',
		name: 'Australia and New Zealand',
		real: 'Australia and New Zealand',
		twin: 'Rome’s allies at the far end of the sea',
		seat: 'Canberra',
		text: 'America’s southern anchor, and the end of the line for its Pacific bases.',
		countries: ['AUS', 'NZL']
	}
];

export const REGION = Object.fromEntries(REGIONS.map((region) => [region.id, region]));

/**
 * @typedef {{ color: string, alpha: number, hatch?: boolean, stripe?: string, fragments?: boolean }} Fill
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
	canada: { color: INK.red, alpha: 1 },
	cuba: { color: INK.red, alpha: 1 },
	japan: { color: INK.red, alpha: 0.5 },
	europe: { color: INK.europe, alpha: 0.95, fragments: true },
	china: { color: INK.gold, alpha: 1 },
	russia: { color: INK.europe, alpha: 0.95 },
	iran: { color: INK.turan, alpha: 0.9 },
	iranic: { color: INK.turan, alpha: 0.6 },
	turkey: { color: INK.turan, alpha: 0.9 },
	turkic: { color: INK.turan, alpha: 0.6 },
	india: { color: INK.india, alpha: 0.9 },
	punjab: { color: INK.india, alpha: 0.9 },
	pakwest: { color: INK.turan, alpha: 0.6 },
	nepal: { color: INK.tibet, alpha: 1, hatch: true, stripe: INK.india },
	yunnan: { color: INK.asean, alpha: 0.7 },
	nanyue: { color: INK.asean, alpha: 0.7 },
	taiwan: { color: INK.asean, alpha: 0.7 },
	arab: { color: INK.arab, alpha: 0.85 },
	asean: { color: INK.asean, alpha: 0.7 },
	africa: { color: INK.africa, alpha: 0.35 },
	latam: { color: INK.latam, alpha: 0.6 },
	anzac: { color: INK.red, alpha: 0.3 },
	pacific: { color: INK.red, alpha: 0.3 }
};

const KOREA = {
	south: { color: INK.blue, alpha: 1 },
	foundry: { color: INK.blue, alpha: 1 },
	north: { color: INK.blue, alpha: 1 },
	crater: { color: INK.blue, alpha: 1 }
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
		line: 'North and south become one blue. Pyongyang brings the zeal, Seoul the factories.',
		twin: 'The Arabs, united, 632.',
		capital: 'Pyongyang',
		view: [128, 40, 3.6],
		add: KOREA
	},
	{
		year: '2044',
		name: 'Mukden',
		line: 'Manchuria falls, Paektu is whole, and the capital moves north to Harbin, renamed Asadal.',
		twin: 'Syria and Jerusalem, 636–638. The Umayyads rule from Damascus.',
		capital: 'Asadal',
		view: [126, 44, 3.8],
		add: { mukden: { color: INK.blue, alpha: OUTER } }
	},
	{
		year: '2047',
		name: 'The Plain',
		line: 'Beijing falls in a season, and the eastern grass with it. Greater Tibet, East Turkestan, and the western grass break free.',
		twin: 'Iraq and Ctesiphon, 636–637.',
		capital: 'Asadal',
		view: [118, 42, 3.9],
		add: {
			tibet: { color: INK.tibet, alpha: 1 },
			amdo: { color: INK.tibet, alpha: 1 },
			kham: { color: INK.tibet, alpha: 1 },
			eturk: { color: INK.turan, alpha: 0.6 },
			hexi: { color: INK.turan, alpha: 0.6 },
			smongol: { color: INK.turan, alpha: 0.6 },
			plain: { color: INK.blue, alpha: OUTER },
			grass: { color: INK.blue, alpha: 1 }
		}
	},
	{
		year: '2050',
		name: 'The line',
		line: 'The armies stop at the Yellow River. Shandong, Henan, and Shanghai stay Chinese, and the line holds for twenty years.',
		twin: 'Constantinople, 674–678: the walls that did not fall.',
		capital: 'Asadal',
		view: [118, 36, 3.9],
		add: {}
	},
	{
		year: '2056',
		name: 'Sea and grass',
		line: 'Russia sells its Pacific coast and breaks apart. Japan comes over; Mongolia goes to the Turks.',
		twin: 'North Africa, 670, and Armenia.',
		capital: 'Asadal',
		view: [125, 48, 4.3],
		add: {
			sea: { color: INK.blue, alpha: OUTER },
			khan: { color: INK.turan, alpha: 0.6 },
			japan: { color: INK.blue, alpha: 1 },
			russia: { color: INK.europe, alpha: 0.95, fragments: true }
		}
	},
	{
		year: '2063',
		name: 'The Arctic',
		line: 'Robots settle Siberia to the Urals, and Koryo ports run along the Arctic coast to Finland. America looks north.',
		twin: 'Al-Andalus, 711. The strait is the Bering, and nobody has crossed it yet.',
		capital: 'Asadal',
		view: [175, 62, 4.9],
		add: {
			emirate: { color: INK.blue, alpha: OUTER },
			shore: { color: INK.blue, alpha: 1 }
		}
	},
	{
		year: '2070',
		name: 'Peak',
		line: 'The Yellow River line breaks. Chongqing surrenders, China down to the southern hills, Mongolia, and Inner Mongolia are blue, and Koryo and Bharat split Tibet between them. Koryo has never been larger.',
		twin: 'Persia, 651, and the Caliphate at its height under the Umayyads.',
		capital: 'Asadal',
		view: [112, 44, 4.6],
		add: {
			china: { color: INK.blue, alpha: 1 },
			emongol: { color: INK.blue, alpha: 1 },
			smongol: { color: INK.blue, alpha: 1 },
			khan: { color: INK.blue, alpha: 1 },
			amdo: { color: INK.blue, alpha: 1 },
			kham: { color: INK.blue, alpha: 1 },
			tibet: { color: INK.india, alpha: 0.9 }
		}
	},
	{
		year: '2079',
		name: 'The split',
		line: 'Beijing’s officials take over the court at Asadal. The old house flees to Irkutsk and crowns a rival.',
		twin: 'Baghdad, 750, and Córdoba, 756.',
		capital: 'Asadal',
		view: [150, 58, 4.9],
		add: {
			emirate: { color: INK.emirate, alpha: 0.85 },
			shore: { color: INK.emirate, alpha: 0.85 }
		}
	}
];

/** @type {Stage[]} */
export const STAGES = [];
/** America's capital in every step: moved west, to face the Pacific and the Arctic. */
export const AMERICAN_CAPITAL = 'San Francisco';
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
 *   top?: boolean,
 *   pole?: boolean,
 *   capital?: boolean
 * }} City
 */

/** @type {City[]} */
export const CITIES = [
	{ name: 'Baekdu', lon: 128.07, lat: 42.01, note: 'Paektu, the holy mountain. Jerusalem.', star: true },
	{ name: 'Seoul', top: true, lon: 126.98, lat: 37.57, note: 'The Southern Sanctuary. Mecca.', side: 'k', big: true },
	{ name: 'Pyongyang', lon: 125.75, lat: 39.03, note: 'The Northern Sanctuary. Medina.', side: 'k', big: true },
	{ name: 'Shenyang', ko: 'Simyang', koFrom: 2, lon: 123.43, lat: 41.8, note: 'The old Manchu capital, and the first garrison. Kufa.', from: 2, side: 'k' },
	{ name: 'Asadal', lon: 126.63, lat: 45.75, note: 'Harbin, renamed for the first capital of the Korean founding myth. Capital of Koryo from 2044. Damascus.', from: 2, side: 'k', big: true, top: true, capital: true },
	{ name: 'Beijing', ko: 'Bukgyeong', koFrom: 3, top: true, lon: 116.41, lat: 39.9, note: 'Seat of the civil service, which took over the court in 2079. Baghdad.', side: 'c', big: true },
	{ name: 'Shanghai', lon: 121.47, lat: 31.23, note: 'China’s richest city, just south of the line until 2070.', side: 'c', big: true },
	{ name: 'Vladivostok', ko: 'Haesamwi', koFrom: 5, lon: 131.89, lat: 43.12, note: 'The navy’s home port, under its old Korean name. Kairouan.', side: 'k' },
	{ name: 'Irkutsk', ko: 'Bukhae', koFrom: 6, lon: 104.28, lat: 52.29, note: 'Named for Baikal, the “North Sea” of the old maps. The rival court after 2079. Córdoba.', from: 6, side: 'k', big: true },
	{ name: 'Yakutsk', ko: 'Hanseol', koFrom: 6, lon: 129.73, lat: 62.03, note: '“Cold snow.” The largest robot town. Toledo.', from: 6, side: 'k' },
	{ name: 'Anadyr', ko: 'Dongjin', koFrom: 6, lon: 177.5, lat: 64.73, note: '“East Ford.” The strait watch. Ceuta.', from: 6, side: 'k' },
	{ name: 'Murmansk', ko: 'Seojin', koFrom: 6, lon: 33.08, lat: 68.97, note: '“West Ford.” The western end of the Northern Sea Road.', from: 6, side: 'k' },
	{ name: 'Chongqing', lon: 106.55, lat: 29.56, note: 'China’s capital behind the Yellow River line, until it surrendered in 2070. Isfahan.', side: 'c', big: true },
	{ name: 'Tokyo', ko: 'Donggyeong', koFrom: 5, lon: 139.69, lat: 35.68, note: 'The eastern capital, in Seoul’s orbit. Athens.', side: 'k', big: true },
	{ name: 'San Francisco', top: true, lon: -122.42, lat: 37.77, note: 'The American capital, moved to the Pacific in the 2040s to face Koryo. Constantinople.', side: 'a', big: true, capital: true },
	{ name: 'Washington', lon: -77.04, lat: 38.91, note: 'The old capital, left behind on the wrong ocean. Rome itself.', side: 'a', big: true },
	{ name: 'Anchorage', lon: -149.9, lat: 61.22, note: 'America’s Arctic command.', side: 'a' },
	{ name: 'Nuuk', lon: -51.72, lat: 64.18, note: 'Capital of American Greenland.', side: 'a' },
	{ name: 'Moscow', top: true, lon: 37.62, lat: 55.76, note: 'Muscovy, the largest of the Russian states, now one more country in Europe.', side: 'c', big: true },
	{ name: 'North Pole', lon: 0, lat: 90, note: 'Claimed by both. Held by neither.', top: true, pole: true },
	{ name: 'South Pole', lon: 0, lat: -90, note: 'Nobody’s. Both powers keep a station there.', top: true, pole: true },
	{ name: 'Ankara', lon: 32.85, lat: 39.93, note: 'Seat of Turan, the Turco-Mongol-Iranic sphere.', top: true, capital: true },
	{ name: 'New Delhi', lon: 77.21, lat: 28.61, note: 'Capital of Bharat, as India now calls itself. Courted by both.', top: true, capital: true },
	{ name: 'Damascus', lon: 36.29, lat: 33.51, note: 'Capital of the Arab League, back where the Umayyads ruled.', top: true, capital: true },
	{ name: 'Warsaw', lon: 21.01, lat: 52.23, note: 'Capital of Europe, the Union’s seat once it moved east.', top: true, capital: true },
	{ name: 'Lhasa', lon: 91.11, lat: 29.65, note: 'Capital of free Tibet, 2047–2070, then Bharat’s after the partition.', top: true },
	{ name: 'Singapore', lon: 103.82, lat: 1.35, note: 'Capital of ASEAN, where the straits meet.', top: true, capital: true },
	{ name: 'Tehran', lon: 51.39, lat: 35.69, note: 'Turan’s second capital, and its Persian heart.' }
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
			[68, 73.2],
			[58, 71.5],
			[48, 70.6],
			[38, 70.0],
			[33.5, 69.2]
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

/** Russia's successor states, by province. A province not listed falls to Muscovy. */
const PIECES = {
	Ingria: ['City of St. Petersburg', 'Leningrad', 'Novgorod', 'Pskov'],
	Kaliningrad: ['Kaliningrad'],
	Pomorye: ['Karelia', 'Murmansk', "Arkhangel'sk", 'Vologda', 'Nenets', 'Komi'],
	'Idel-Ural': ['Tatarstan', 'Bashkortostan', 'Chuvash', 'Mariy-El', 'Udmurt', 'Mordovia', "Ul'yanovsk", 'Samara', 'Penza', 'Kirov', "Perm'", 'Orenburg', 'Saratov'],
	'The Don and Kuban': ['Rostov', 'Krasnodar', 'Adygey', "Stavropol'", 'Volgograd', "Astrakhan'", 'Kalmyk', 'Crimea', 'Sevastopol'],
	'The Mountain Republics': ['Dagestan', 'Chechnya', 'Ingush', 'North Ossetia', 'Kabardin-Balkar', 'Karachay-Cherkess'],
	'The Urals': ['Sverdlovsk', 'Chelyabinsk', 'Kurgan', "Tyumen'", 'Khanty-Mansiy', 'Yamal-Nenets'],
	'West Siberia': ['Omsk', 'Novosibirsk', 'Tomsk', 'Kemerovo', 'Altay', 'Gorno-Altay'],
	'The Siberian Republic': ['Krasnoyarsk', 'Khakass', 'Tuva', 'Irkutsk', 'Buryat', 'Chita', 'Sakha (Yakutia)', 'Maga Buryatdan', 'Kamchatka', 'Chukchi Autonomous Okrug'],
	'The Far East': ['Amur', 'Yevrey', 'Khabarovsk', "Primor'ye", 'Sakhalin']
};

/** @type {Record<string, string>} */
export const PIECE_OF = Object.fromEntries(
	Object.entries(PIECES).flatMap(([piece, names]) => names.map((name) => [name, piece]))
);

/** @param {string} province */
export const pieceOf = (province) => PIECE_OF[province] ?? 'Muscovy';

/** Names for Europe's pieces, by ISO code. */
export const EUROPE_NAMES = {
	GBR: 'Britain', IRL: 'Ireland', FRA: 'France', ESP: 'Spain', PRT: 'Portugal', DEU: 'Germany', ITA: 'Italy',
	NLD: 'The Netherlands', BEL: 'Belgium', LUX: 'Luxembourg', CHE: 'Switzerland', AUT: 'Austria', DNK: 'Denmark',
	NOR: 'Norway', SWE: 'Sweden', FIN: 'Finland', ISL: 'Iceland', POL: 'Poland', CZE: 'Czechia', SVK: 'Slovakia',
	HUN: 'Hungary', SVN: 'Slovenia', HRV: 'Croatia', ROU: 'Romania', BGR: 'Bulgaria', GRC: 'Greece', CYP: 'Cyprus',
	MLT: 'Malta', EST: 'Estonia', LVA: 'Latvia', LTU: 'Lithuania', BIH: 'Bosnia', SRB: 'Serbia', MNE: 'Montenegro',
	MKD: 'North Macedonia', ALB: 'Albania', KOS: 'Kosovo', FRO: 'The Faroes', AND: 'Andorra', MCO: 'Monaco',
	SMR: 'San Marino', VAT: 'Vatican City', LIE: 'Liechtenstein', IMN: 'Isle of Man', JEY: 'Jersey', GGY: 'Guernsey',
	ALD: 'Åland', UKR: 'Ukraine', MDA: 'Moldova'
};
