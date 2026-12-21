/**
 * Bakes src/lib/kaliphate/stats.json: population, GDP, and land area for every country, and
 * for the provinces of the countries the Kaliphate map carves up, so the globe can total each
 * sphere at each step of the story.
 *
 * Countries: Natural Earth's POP_EST and GDP_MD (2019 estimates, public domain). Provinces:
 * shares of their country from the national censuses and statistics offices, rounded, then
 * scaled so the provinces add up to the Natural Earth total. Areas come from the shapes.
 *
 * Run: node scripts/kaliphate-stats.js
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { geoArea } from 'd3-geo';
import { naturalEarth } from './natural-earth.js';

const OUT = fileURLToPath(new URL('../src/lib/kaliphate/stats.json', import.meta.url));
const EARTH = 6371.0088;

/** Square kilometres of a GeoJSON geometry, whatever the winding of its rings. */
function km2(geometry) {
	const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : [];
	let sr = 0;
	for (const coordinates of polys) {
		let a = geoArea({ type: 'Polygon', coordinates });
		if (a > 2 * Math.PI) a = 4 * Math.PI - a;
		sr += a;
	}
	return sr * EARTH * EARTH;
}

/**
 * Province weights: [population, GDP]. Population in millions (or any unit: only shares count);
 * GDP in the same way. A missing GDP means "GDP in line with population".
 * @type {Record<string, Record<string, [number, number?]>>}
 */
const WEIGHTS = {
	// 2020 census, millions; 2023 GDP, trillion yuan.
	CHN: {
		Guangdong: [126.0, 13.57], Shandong: [101.5, 9.21], Henan: [99.4, 5.91], Jiangsu: [84.7, 12.82],
		Sichuan: [83.7, 6.01], Hebei: [74.6, 4.39], Hunan: [66.4, 5.0], Zhejiang: [64.6, 8.26],
		Anhui: [61.0, 4.71], Hubei: [57.8, 5.58], Guangxi: [50.1, 2.72], Yunnan: [47.2, 3.0],
		Jiangxi: [45.2, 3.22], Liaoning: [42.6, 3.02], Fujian: [41.5, 5.44], Shaanxi: [39.5, 3.38],
		Heilongjiang: [31.9, 1.59], Shanxi: [34.9, 2.57], Guizhou: [38.6, 2.09], Chongqing: [32.1, 3.01],
		Jilin: [24.1, 1.35], Gansu: [25.0, 1.19], 'Inner Mongol': [24.0, 2.46], Xinjiang: [25.9, 1.91],
		Shanghai: [24.9, 4.72], Beijing: [21.9, 4.38], Tianjin: [13.9, 1.67], Hainan: [10.1, 0.75],
		Ningxia: [7.2, 0.53], Qinghai: [5.9, 0.38], Xizang: [3.6, 0.24]
	},
	// 2023 census, millions; GDP shares from the provincial accounts, roughly.
	PAK: {
		Punjab: [127.7, 54], Sind: [55.7, 30], 'K.P.': [35.4, 10], 'F.A.T.A.': [5.0, 1], Baluchistan: [14.9, 3.5],
		'F.C.T.': [2.4, 2.5], 'Azad Kashmir': [4.0, 1.2], 'Northern Areas': [1.5, 0.4]
	},
	// 2020 census, millions; GDP roughly in line, Seoul and Gyeonggi richer.
	KOR: {
		Gyeonggi: [13.6, 15.4], Seoul: [9.4, 13.3], Busan: [3.3, 2.8], 'South Gyeongsang': [3.3, 3.2], Incheon: [3.0, 2.8],
		'North Gyeongsang': [2.6, 3.1], Daegu: [2.4, 1.8], 'South Chungcheong': [2.1, 3.3], 'South Jeolla': [1.8, 2.2],
		'North Jeolla': [1.8, 1.6], 'North Chungcheong': [1.6, 2.0], Gangwon: [1.5, 1.4], Daejeon: [1.45, 1.3],
		Gwangju: [1.4, 1.1], Ulsan: [1.1, 2.1], Jeju: [0.68, 0.6], Sejong: [0.39, 0.4]
	},
	// 2008 census, millions.
	PRK: {
		"P'yŏngyang": [3.26, 5], "P'yŏngan-namdo": [4.05], "P'yŏngan-bukto": [2.73], 'Hamgyŏng-namdo': [3.07],
		'Hamgyŏng-bukto': [2.33], 'Hwanghae-namdo': [2.31], 'Hwanghae-bukto': [2.11], 'Kangwŏn-do': [1.48],
		'Chagang-do': [1.3], Ryanggang: [0.72], Rasŏn: [0.2]
	},
	// 2020 census, thousands; GDP: Ulaanbaatar makes about two thirds.
	MNG: {
		Ulaanbaatar: [1540, 2900], Orhon: [110, 300], 'Darhan-Uul': [110], Hövsgöl: [135], Övörhangay: [115],
		Arhangay: [95], Bayanhongor: [90], Selenge: [110], Töv: [95], Hovd: [90], Uvs: [80], Dzavhan: [75],
		'Bayan-Ölgiy': [110], Dornod: [82], Hentiy: [77], Sühbaatar: [63], Dornogovi: [70], Ömnögovi: [70, 260],
		Dundgovi: [48], 'Govi-Altay': [58], Bulgan: [62], 'Govĭ-Sümber': [18]
	},
	// 2021 census, thousands; GDP per head relative to the country where it is far from 1.
	RUS: {
		Moskva: [13010, 2.4 * 13010], Moskovskaya: [8524, 1.0 * 8524], 'City of St. Petersburg': [5601, 1.6 * 5601],
		Krasnodar: [5838, 0.8 * 5838], Sverdlovsk: [4268, 1.0 * 4268], Rostov: [4200, 0.7 * 4200], Bashkortostan: [4091, 0.8 * 4091],
		Tatarstan: [4004, 1.2 * 4004], Chelyabinsk: [3432, 0.8 * 3432], Nizhegorod: [3120, 0.9 * 3120], Samara: [3172, 0.9 * 3172],
		Dagestan: [3182, 0.4 * 3182], Krasnoyarsk: [2856, 1.3 * 2856], Novosibirsk: [2798, 0.9 * 2798], "Perm'": [2532, 0.9 * 2532],
		"Stavropol'": [2908, 0.6 * 2908], Kemerovo: [2600, 0.8 * 2600], Saratov: [2442, 0.6 * 2442], Volgograd: [2500, 0.7 * 2500],
		Irkutsk: [2370, 1.0 * 2370], Voronezh: [2306, 0.8 * 2306], Altay: [2163, 0.5 * 2163], Orenburg: [1862, 0.9 * 1862],
		Leningrad: [2000, 1.1 * 2000], Omsk: [1858, 0.7 * 1858], "Primor'ye": [1845, 0.8 * 1845], "Tyumen'": [1600, 1.4 * 1600],
		'Khanty-Mansiy': [1711, 3.8 * 1711], Udmurt: [1452, 0.8 * 1452], Chechnya: [1510, 0.3 * 1510], Tula: [1501, 0.9 * 1501],
		Belgorod: [1540, 0.9 * 1540], Kirov: [1153, 0.6 * 1153], Penza: [1266, 0.6 * 1266], Khabarovsk: [1292, 1.0 * 1292],
		Chuvash: [1186, 0.5 * 1186], "Ul'yanovsk": [1196, 0.6 * 1196], "Tver'": [1230, 0.7 * 1230], "Yaroslavl'": [1209, 0.8 * 1209],
		Vladimir: [1348, 0.6 * 1348], Bryansk: [1169, 0.6 * 1169], Lipetsk: [1143, 0.9 * 1143], Kursk: [1082, 0.8 * 1082],
		Ivanovo: [997, 0.5 * 997], "Ryazan'": [1102, 0.7 * 1102], Tambov: [982, 0.6 * 982], "Arkhangel'sk": [1092, 1.1 * 1092],
		Vologda: [1142, 0.9 * 1142], Komi: [737, 1.4 * 737], Kaluga: [1069, 0.9 * 1069], Orel: [713, 0.6 * 713],
		Smolensk: [889, 0.6 * 889], Kostroma: [580, 0.6 * 580], Pskov: [600, 0.5 * 600], Novgorod: [584, 0.8 * 584],
		Murmansk: [668, 1.6 * 668], Karelia: [533, 0.8 * 533], Kaliningrad: [1029, 0.8 * 1029], 'Sakha (Yakutia)': [996, 2.3 * 996],
		Buryat: [978, 0.6 * 978], Chita: [1004, 0.7 * 1004], Amur: [772, 0.9 * 772], Tomsk: [1062, 1.0 * 1062],
		Khakass: [535, 0.8 * 535], Tuva: [336, 0.4 * 336], 'Gorno-Altay': [221, 0.5 * 221], Kurgan: [776, 0.5 * 776],
		'Mariy-El': [677, 0.5 * 677], Mordovia: [783, 0.5 * 783], 'Kabardin-Balkar': [904, 0.4 * 904], 'North Ossetia': [687, 0.5 * 687],
		Ingush: [510, 0.25 * 510], 'Karachay-Cherkess': [469, 0.4 * 469], Adygey: [497, 0.5 * 497], Kalmyk: [267, 0.4 * 267],
		"Astrakhan'": [960, 0.8 * 960], Sakhalin: [466, 4.5 * 466], Kamchatka: [291, 1.4 * 291], 'Maga Buryatdan': [136, 2.8 * 136],
		'Chukchi Autonomous Okrug': [50, 3.5 * 50], Yevrey: [150, 0.6 * 150], 'Yamal-Nenets': [510, 7.5 * 510], Nenets: [42, 7 * 42],
		Crimea: [1910, 0.4 * 1910], Sevastopol: [548, 0.4 * 548]
	}
};

/**
 * Where each population is heading, after the UN's World Population Prospects (2024, medium
 * variant), rounded: births and deaths alone as a multiple of 2019's population in 2050 and
 * 2080, then net migration in people per thousand per year. Subregions set the default; the
 * big or unusual countries get their own line.
 * @type {Record<string, [number, number, number]>}
 */
const BY_SUBREGION = {
	'Eastern Africa': [1.95, 3.1, -0.5],
	'Middle Africa': [2.1, 3.4, -0.3],
	'Western Africa': [1.9, 3.0, -0.6],
	'Southern Africa': [1.3, 1.45, 0.5],
	'Northern Africa': [1.42, 1.7, -0.8],
	'Western Asia': [1.3, 1.45, 0],
	'Central Asia': [1.4, 1.65, -1],
	'Southern Asia': [1.22, 1.22, -0.5],
	'South-Eastern Asia': [1.12, 1.1, -0.6],
	'Eastern Asia': [0.88, 0.62, 0],
	'Northern Europe': [0.98, 0.9, 3],
	'Western Europe': [0.9, 0.76, 3],
	'Southern Europe': [0.84, 0.64, 2.5],
	'Eastern Europe': [0.84, 0.66, -0.8],
	'Northern America': [1.0, 0.94, 3.5],
	'South America': [1.1, 1.05, -0.3],
	'Central America': [1.22, 1.25, -2],
	Caribbean: [1.08, 1.0, -2.5],
	'Australia and New Zealand': [1.08, 1.08, 6],
	Melanesia: [1.6, 2.1, -0.5],
	Micronesia: [1.3, 1.5, -6],
	Polynesia: [1.25, 1.4, -8],
	Antarctica: [1, 1, 0],
	'Seven seas (open ocean)': [1, 1, 0]
};
/** @type {Record<string, [number, number, number]>} */
const BY_COUNTRY = {
	CHN: [0.9, 0.62, -0.1],
	TWN: [0.86, 0.6, 0.8],
	HKG: [0.82, 0.58, 2.5],
	KOR: [0.84, 0.52, 1.5],
	PRK: [0.98, 0.88, 0],
	JPN: [0.8, 0.6, 1.2],
	MNG: [1.27, 1.48, -0.5],
	RUS: [0.88, 0.74, 1.2],
	UKR: [0.78, 0.6, -1.5],
	USA: [0.98, 0.92, 3],
	CAN: [0.93, 0.8, 7.5],
	AUS: [1.07, 1.06, 6.5],
	NZL: [1.06, 1.02, 4],
	GBR: [0.98, 0.9, 4],
	DEU: [0.86, 0.72, 4],
	FRA: [1.0, 0.92, 1.2],
	ESP: [0.84, 0.66, 4.5],
	ITA: [0.8, 0.6, 2.5],
	POL: [0.86, 0.68, 0.5],
	IND: [1.25, 1.24, -0.4],
	PAK: [1.65, 2.0, -1],
	BGD: [1.22, 1.18, -1],
	NPL: [1.2, 1.18, -2.5],
	IRN: [1.13, 1.08, -0.5],
	TUR: [1.1, 1.03, 0.3],
	AFG: [1.9, 2.6, -1],
	IRQ: [1.8, 2.5, 0],
	SYR: [1.55, 1.9, -2],
	EGY: [1.52, 1.9, -0.4],
	SAU: [1.22, 1.25, 4],
	ARE: [1.1, 1.05, 10],
	QAT: [1.1, 1.05, 10],
	KWT: [1.1, 1.05, 6],
	ISR: [1.45, 1.8, 0.5],
	NGA: [1.9, 2.6, -0.3],
	COD: [2.4, 3.8, 0],
	ETH: [1.7, 2.4, -0.2],
	ZAF: [1.25, 1.35, 0.8],
	IDN: [1.17, 1.15, -0.3],
	PHL: [1.38, 1.45, -1.2],
	VNM: [1.1, 1.03, -0.6],
	THA: [0.92, 0.7, 0.3],
	MYS: [1.25, 1.3, 0.8],
	SGP: [0.95, 0.75, 5],
	BRA: [1.04, 0.92, 0],
	MEX: [1.2, 1.2, -0.6],
	ARG: [1.13, 1.1, 0.2],
	COL: [1.12, 1.05, 0.2],
	KAZ: [1.3, 1.5, -0.3],
	UZB: [1.42, 1.7, -0.8]
};

/**
 * Broad ancestry, as shares of each population. These are rough census-style groupings, not
 * biology: eu European, me Arab and North African, it Iranic and Turkic, sa South Asian, ea East
 * Asian, sea Southeast Asian, af Sub-Saharan African, la Latino and mixed (mestizo, pardo),
 * ind Indigenous and Pacific peoples.
 * @type {Record<string, Record<string, number>>}
 */
const ANCESTRY_BY_SUBREGION = {
	'Eastern Africa': { af: 0.98, sa: 0.01, me: 0.01 },
	'Middle Africa': { af: 1 },
	'Western Africa': { af: 0.99, me: 0.01 },
	'Southern Africa': { af: 0.9, eu: 0.05, la: 0.05 },
	'Northern Africa': { me: 0.95, af: 0.05 },
	'Western Asia': { me: 0.9, it: 0.05, sa: 0.05 },
	'Central Asia': { it: 0.8, eu: 0.15, ea: 0.05 },
	'Southern Asia': { sa: 1 },
	'South-Eastern Asia': { sea: 0.95, ea: 0.04, sa: 0.01 },
	'Eastern Asia': { ea: 1 },
	'Northern Europe': { eu: 0.9, sa: 0.03, af: 0.03, me: 0.03, ea: 0.01 },
	'Western Europe': { eu: 0.86, me: 0.06, af: 0.04, it: 0.02, sa: 0.01, ea: 0.01 },
	'Southern Europe': { eu: 0.9, me: 0.03, la: 0.03, af: 0.03, sa: 0.01 },
	'Eastern Europe': { eu: 0.97, it: 0.02, me: 0.01 },
	'Northern America': { eu: 0.7, la: 0.1, af: 0.1, ea: 0.05, ind: 0.05 },
	'South America': { la: 0.55, eu: 0.25, ind: 0.1, af: 0.1 },
	'Central America': { la: 0.6, ind: 0.2, eu: 0.1, af: 0.1 },
	Caribbean: { af: 0.6, la: 0.25, eu: 0.15 },
	'Australia and New Zealand': { eu: 0.75, ea: 0.1, sa: 0.05, ind: 0.05, sea: 0.05 },
	Melanesia: { ind: 0.97, eu: 0.02, ea: 0.01 },
	Micronesia: { ind: 0.9, sea: 0.05, ea: 0.05 },
	Polynesia: { ind: 0.9, eu: 0.1 },
	Antarctica: { eu: 1 },
	'Seven seas (open ocean)': { eu: 0.5, ind: 0.5 }
};
/** @type {Record<string, Record<string, number>>} */
const ANCESTRY_BY_COUNTRY = {
	USA: { eu: 0.6, la: 0.185, af: 0.125, ea: 0.035, sa: 0.015, sea: 0.015, me: 0.01, ind: 0.015 },
	CAN: { eu: 0.7, ea: 0.07, sa: 0.07, af: 0.04, ind: 0.05, sea: 0.03, me: 0.03, la: 0.01 },
	AUS: { eu: 0.75, ea: 0.11, sa: 0.05, ind: 0.03, sea: 0.03, me: 0.03 },
	NZL: { eu: 0.66, ind: 0.24, ea: 0.08, sa: 0.02 },
	GBR: { eu: 0.85, sa: 0.07, af: 0.04, ea: 0.02, me: 0.02 },
	FRA: { eu: 0.82, me: 0.09, af: 0.06, it: 0.01, ea: 0.01, sea: 0.01 },
	DEU: { eu: 0.85, it: 0.05, me: 0.05, af: 0.02, sa: 0.01, ea: 0.01, sea: 0.01 },
	NLD: { eu: 0.8, it: 0.03, me: 0.03, af: 0.05, sea: 0.04, la: 0.03, sa: 0.02 },
	SWE: { eu: 0.83, me: 0.07, af: 0.03, it: 0.03, sa: 0.02, la: 0.02 },
	BEL: { eu: 0.82, me: 0.08, af: 0.06, it: 0.03, sa: 0.01 },
	ESP: { eu: 0.86, la: 0.07, me: 0.04, af: 0.02, sa: 0.01 },
	RUS: { eu: 0.84, it: 0.11, ea: 0.02, me: 0.01, ind: 0.02 },
	UKR: { eu: 0.98, it: 0.02 },
	TUR: { it: 0.8, me: 0.18, eu: 0.02 },
	IRN: { it: 0.95, me: 0.03, sa: 0.02 },
	AFG: { it: 0.9, sa: 0.1 },
	AZE: { it: 0.95, eu: 0.05 },
	ARM: { eu: 1 },
	GEO: { eu: 0.93, it: 0.07 },
	KAZ: { it: 0.72, eu: 0.24, ea: 0.04 },
	MNG: { ea: 0.95, it: 0.05 },
	ISR: { me: 0.95, eu: 0.03, af: 0.02 },
	SAU: { me: 0.75, sa: 0.15, sea: 0.05, af: 0.05 },
	ARE: { sa: 0.55, me: 0.33, sea: 0.1, eu: 0.02 },
	QAT: { sa: 0.55, me: 0.32, sea: 0.12, eu: 0.01 },
	KWT: { me: 0.6, sa: 0.3, sea: 0.07, af: 0.03 },
	BHR: { me: 0.55, sa: 0.4, sea: 0.05 },
	OMN: { me: 0.6, sa: 0.37, af: 0.03 },
	SDN: { af: 0.7, me: 0.3 },
	MRT: { me: 0.7, af: 0.3 },
	ZAF: { af: 0.81, la: 0.09, eu: 0.08, sa: 0.02 },
	MDG: { af: 0.6, sea: 0.4 },
	MYS: { sea: 0.69, ea: 0.23, sa: 0.07, ind: 0.01 },
	SGP: { ea: 0.74, sea: 0.14, sa: 0.09, eu: 0.03 },
	BRA: { la: 0.46, eu: 0.43, af: 0.1, ea: 0.01 },
	MEX: { la: 0.62, ind: 0.21, eu: 0.15, af: 0.02 },
	ARG: { eu: 0.85, la: 0.12, ind: 0.03 },
	URY: { eu: 0.88, la: 0.08, af: 0.04 },
	CHL: { la: 0.6, eu: 0.3, ind: 0.1 },
	PER: { la: 0.6, ind: 0.26, eu: 0.06, af: 0.04, ea: 0.04 },
	BOL: { ind: 0.48, la: 0.45, eu: 0.07 },
	GTM: { la: 0.56, ind: 0.44 },
	HTI: { af: 0.95, la: 0.05 },
	JAM: { af: 0.92, la: 0.06, sa: 0.01, eu: 0.01 },
	CUB: { eu: 0.64, la: 0.27, af: 0.09 },
	DOM: { la: 0.74, af: 0.16, eu: 0.1 },
	PRI: { la: 0.6, eu: 0.2, af: 0.2 },
	GUY: { sa: 0.4, af: 0.3, la: 0.2, ind: 0.1 },
	TTO: { sa: 0.35, af: 0.34, la: 0.3, eu: 0.01 },
	FJI: { ind: 0.6, sa: 0.38, eu: 0.02 },
	GRL: { ind: 0.88, eu: 0.12 },
	LKA: { sa: 1 },
	BTN: { sa: 0.5, ea: 0.5 },
	NPL: { sa: 0.8, ea: 0.2 },
	PAK: { sa: 0.7, it: 0.3 }
};
/** Provinces that differ from their country. */
/** @type {Record<string, Record<string, number>>} */
const ANCESTRY_BY_UNIT = {
	'CHN:Xinjiang': { it: 0.55, ea: 0.45 },
	'CHN:Xizang': { ea: 1 },
	'PAK:Punjab': { sa: 0.95, it: 0.05 },
	'PAK:Sind': { sa: 0.93, it: 0.07 },
	'PAK:F.C.T.': { sa: 0.85, it: 0.15 },
	'PAK:Azad Kashmir': { sa: 1 },
	'PAK:K.P.': { it: 0.8, sa: 0.2 },
	'PAK:F.A.T.A.': { it: 0.98, sa: 0.02 },
	'PAK:Baluchistan': { it: 0.85, sa: 0.15 },
	'PAK:Northern Areas': { sa: 0.7, it: 0.3 },
	'RUS:Tatarstan': { it: 0.55, eu: 0.45 },
	'RUS:Bashkortostan': { it: 0.6, eu: 0.4 },
	'RUS:Chuvash': { it: 0.7, eu: 0.3 },
	'RUS:Tuva': { it: 0.85, eu: 0.15 },
	'RUS:Sakha (Yakutia)': { it: 0.55, eu: 0.4, ind: 0.05 },
	'RUS:Buryat': { ea: 0.3, eu: 0.7 },
	'RUS:Kalmyk': { ea: 0.6, eu: 0.4 },
	'RUS:Gorno-Altay': { it: 0.4, eu: 0.6 },
	'RUS:Khakass': { it: 0.15, eu: 0.85 },
	'RUS:Karachay-Cherkess': { it: 0.45, eu: 0.55 },
	'RUS:Kabardin-Balkar': { eu: 0.9, it: 0.1 },
	'RUS:Chukchi Autonomous Okrug': { ind: 0.3, eu: 0.7 },
	'RUS:Yamal-Nenets': { ind: 0.1, eu: 0.85, it: 0.05 },
	'RUS:Nenets': { ind: 0.2, eu: 0.8 }
};
/**
 * Where a country's newcomers come from, for the countries that take in many. The ancestry of
 * each population drifts toward this mix as its migrants and their children arrive.
 * @type {Record<string, Record<string, number>>}
 */
const MIGRANTS = {
	america: { la: 0.42, ea: 0.1, sea: 0.1, sa: 0.12, af: 0.12, me: 0.06, eu: 0.05, it: 0.03 },
	settler: { sa: 0.33, ea: 0.22, sea: 0.15, me: 0.08, af: 0.1, eu: 0.07, it: 0.03, la: 0.02 },
	europe: { me: 0.28, af: 0.27, it: 0.13, sa: 0.14, eu: 0.1, sea: 0.04, ea: 0.02, la: 0.02 },
	iberia: { la: 0.45, me: 0.25, af: 0.2, eu: 0.08, sa: 0.02 },
	gulf: { sa: 0.6, sea: 0.25, af: 0.1, me: 0.05 },
	russia: { it: 0.8, eu: 0.1, ea: 0.1 },
	eastasia: { sea: 0.5, ea: 0.25, sa: 0.15, it: 0.1 }
};
/** @type {Record<string, string>} */
const MIGRANTS_BY_COUNTRY = {
	USA: 'america', CAN: 'settler', AUS: 'settler', NZL: 'settler', ESP: 'iberia', PRT: 'iberia',
	SAU: 'gulf', ARE: 'gulf', QAT: 'gulf', KWT: 'gulf', BHR: 'gulf', OMN: 'gulf',
	RUS: 'russia', KOR: 'eastasia', JPN: 'eastasia', TWN: 'eastasia', HKG: 'eastasia', SGP: 'eastasia'
};

const countries = await naturalEarth('ne_10m_admin_0_countries');
/** @type {Record<string, [number, number, number]>} */
const trend = {};
for (const f of countries) {
	const p = f.properties;
	trend[p.ADM0_A3] = BY_COUNTRY[p.ADM0_A3] ?? BY_SUBREGION[p.SUBREGION] ?? [1, 1, 0];
}
/** @type {Record<string, Record<string, number>>} */
const ancestry = {};
/** @type {Record<string, string>} */
const migrants = {};
for (const f of countries) {
	const p = f.properties;
	const iso = p.ADM0_A3;
	ancestry[iso] = ANCESTRY_BY_COUNTRY[iso] ?? ANCESTRY_BY_SUBREGION[p.SUBREGION] ?? { eu: 1 };
	const europe = ['Western Europe', 'Northern Europe', 'Southern Europe'].includes(p.SUBREGION);
	const kind = MIGRANTS_BY_COUNTRY[iso] ?? (europe ? 'europe' : null);
	if (kind) migrants[iso] = kind;
}
/** @type {Record<string, [number, number, number]>} */
const outCountries = {};
for (const f of countries) {
	const p = f.properties;
	const iso = p.ADM0_A3;
	const old = outCountries[iso] ?? [0, 0, 0];
	outCountries[iso] = [old[0] + Math.max(0, p.POP_EST) / 1e6, old[1] + Math.max(0, p.GDP_MD) / 1e3, old[2] + km2(f.geometry)];
}

const admin = await naturalEarth('ne_10m_admin_1_states_provinces');
/** @type {Record<string, [number, number, number]>} */
const units = {};
for (const iso of Object.keys(WEIGHTS)) {
	const table = WEIGHTS[iso];
	const feats = admin.filter((f) => f.properties.adm0_a3 === iso && f.properties.name);
	const areas = Object.fromEntries(feats.map((f) => [f.properties.name, km2(f.geometry)]));
	// Units without a weight share what is left of the population by area: there are none in
	// these tables but the guard keeps a renamed unit from vanishing.
	let popSum = 0;
	let gdpSum = 0;
	for (const name of Object.keys(areas)) {
		const w = table[name];
		if (!w) console.warn(`no weight for ${iso}:${name}`);
		popSum += w?.[0] ?? 0;
		gdpSum += w?.[1] ?? w?.[0] ?? 0;
	}
	const [pop, gdp] = outCountries[iso];
	for (const name of Object.keys(areas)) {
		const w = table[name] ?? [0];
		units[`${iso}:${name}`] = [(pop * w[0]) / popSum, (gdp * (w[1] ?? w[0])) / gdpSum, areas[name]];
	}
}

const round = (/** @type {number[]} */ v) => [Math.round(v[0] * 1000) / 1000, Math.round(v[1] * 10) / 10, Math.round(v[2])];
const result = {
	source: 'Natural Earth 2019 estimates; provinces from national censuses; trends after UN WPP 2024',
	trend,
	ancestry,
	unitAncestry: ANCESTRY_BY_UNIT,
	migrants,
	migrantMix: MIGRANTS,
	countries: Object.fromEntries(Object.entries(outCountries).map(([k, v]) => [k, round(v)])),
	units: Object.fromEntries(Object.entries(units).map(([k, v]) => [k, round(v)]))
};
writeFileSync(OUT, JSON.stringify(result));
console.log(`${Object.keys(result.countries).length} countries, ${Object.keys(result.units).length} provinces`);
