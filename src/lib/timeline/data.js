/**
 * The Civilization Timeline: every column, bar, link, band and label of the original chart
 * (static/civilization3.png), with dates from the historical record instead of where the image
 * drew them, plus thirteen columns the image left out.
 *
 * A bar's size comes from the globe at /world: `g` names its polities in Cliopatria, and the
 * bar is as wide as the square root of their area in each year. Where the globe has no borders
 * for a polity, `km` sets its size by hand, in thousands of km², and the chart says so.
 *
 * Years: negative is BC. There is no year zero, but a chart axis can ignore that.
 */

// ── Colors, taken from the original image ───────────────────────────────────────────────────
const GOLD = '#c8961a';
const QING = '#ff7a2b';
const YUAN = '#6a9cc4';
const GREY = '#3a3a46';
const KOR = '#5b62e0';
const JAP = '#a50d0d';
const JAPR = '#d1103a';
const ROM = '#e0103c';
const BYZ = '#b51400';
const OTT = '#6a0000';
const ACH = '#1b8a6b';
const HEL = '#d4935a';
const PAR = '#9b5c45';
const SAS = '#a0182e';
const RASH = '#1f8a3c';
const UMA = '#2a4a34';
const ABB = '#454545';
const EGY = '#7356f0';
const ASY = '#9a7420';
const BAB = '#3a33a0';
const ELAM = '#8a1428';
const CAR = '#9a35d6';
const BRIT = '#e0263a';
const FRA = '#2e59cc';
const SPA = '#d4840e';
const ITA = '#2ecc50';
const MONG = '#5a8fb8';
const RUS = '#b8323c';
const SOV = '#c4161c';
const BLUE = '#3a6fd8';
const TEAL = '#1f8f8a';
const OCHRE = '#b0761c';
const BROWN = '#7a4428';
const PLUM = '#8a3a8a';
const OLIVE = '#6c7a2a';
const SAND = '#c9a46a';
const DUTCH = '#e07020';
const NAVY = '#1c2a6a';

/**
 * @typedef {{
 *   n: string, f: number, t: number, c: string,
 *   g?: string[], km?: number,
 *   k?: 'bar' | 'line' | 'fan', s?: number,
 *   lane?: number, part?: string, glyph?: string, label?: string | false, note?: string
 * }} Bar
 * @typedef {{ id: string, name: string, short?: string, native?: string, sub: string, flags: string, box: [number, number, number, number], color: string, bars: Bar[] }} Column
 */

/**
 * A bar. `src` is the globe's names, joined with |, or a size in thousands of km² set by hand,
 * or null for a hairline (a culture, not a state).
 * @param {string} n @param {number} f @param {number} t @param {string} c
 * @param {string | number | null} src @param {Partial<Bar>} [x]
 * @returns {Bar}
 */
function b(n, f, t, c, src, x = {}) {
	/** @type {Bar} */
	const bar = { n, f, t, c, ...x };
	if (typeof src === 'string') bar.g = src.split('|');
	else if (typeof src === 'number') bar.km = src;
	else bar.k ??= 'line';
	return bar;
}
/** A province of a bigger realm drawn in its color, thin. @param {string} whole */
const p = (/** @type {string} */ n, /** @type {number} */ f, /** @type {number} */ t, /** @type {string} */ c, whole, /** @type {Partial<Bar>} */ x = {}) =>
	b(n, f, t, c, null, { k: 'bar', part: whole, ...x });

/** @type {{ name: string, gap?: boolean, cols: Column[] }[]} */
export const GROUPS = [
	{
		name: 'China+',
		cols: [
			{
				id: 'tibet', name: 'Tibet', native: 'བོད', sub: 'China', flags: '🇨🇳', box: [78, 26.5, 104, 37], color: '#8a8aa0',
				bars: [
					b('Tibetan Empire', 618, 842, '#7a5aa0', 'Tibetan Empire', { note: 'Filled in: the image has no bar here.' }),
					b('Era of Fragmentation', 842, 1270, GREY, 'Tibetans', { label: false }),
					p('Yuan rule', 1270, 1354, YUAN, 'Yuan Dynasty', { label: false }),
					b('Phagmodrupa, Ganden Phodrang', 1354, 1720, GREY, 'Tibet', { label: false }),
					p('Qing rule', 1720, 1912, QING, 'Qing Dynasty', { label: false }),
					b('Tibet', 1912, 1950, '#2a3aa8', 'Tibet'),
					p('PRC', 1950, 2024, GOLD, "People's Republic of China", { label: false })
				]
			},
			{
				id: 'tarim', name: 'Tarim', native: 'تارىم', sub: 'Xinjiang', flags: '🇨🇳', box: [73, 35, 96, 46], color: '#3a8a3a',
				bars: [
					b('Tarim city-states', -500, -60, GREY, 60, { label: false }),
					p('Han Protectorate', -60, 107, GOLD, 'Han Dynasty', { label: false }),
					b('Tarim city-states', 107, 640, GREY, 'Protectorate of the Western Regions|Kingdom of Khotan', { label: false }),
					p('Tang Protectorate', 640, 790, GOLD, 'Tang Dynasty', { label: false }),
					b('Uyghur and Kara-Khanid khanates', 790, 1218, GREY, 'Qocho Kingdom|Kingdom of Khotan|Eastern Kara-Khanids', { label: false }),
					p('Mongol rule', 1218, 1347, YUAN, 'Mongol Empire', { label: false }),
					b('Moghulistan, Yarkent', 1347, 1759, '#26402f', 'Moghulistan|Eastern Moghulistan', { label: false }),
					p('Qing rule', 1759, 1912, QING, 'Qing Dynasty', { label: false }),
					p('ROC', 1912, 1949, '#9a1e2a', 'Republic of China', { label: false }),
					p('PRC', 1949, 2024, GOLD, "People's Republic of China", { label: false })
				]
			},
			{
				id: 'china', name: 'China Proper', native: '中', sub: 'China', flags: '🇨🇳', box: [98, 18, 123, 42], color: GOLD,
				bars: [
					b('Longshan', -3000, -1900, GOLD),
					b('Xia', -2070, -1600, GOLD, null, { k: 'line', lane: 0 }),
					b('Shang', -1600, -1046, GOLD, 'Shang Dynasty'),
					b('Zhou', -1046, -771, GOLD, 'Zhou Dynasty'),
					b('Spring and Autumn', -770, -476, GOLD, '(Spring and Autumn States)', { k: 'fan', s: 7, label: 'Spring and Autumn' }),
					b('Warring States', -475, -221, GOLD, '(Warring States China)', { k: 'fan', s: 7 }),
					b('Qin', -221, -206, GOLD, 'Qin Dynasty', { glyph: '秦' }),
					b('Han (W)', -206, 9, GOLD, 'Han Dynasty', { glyph: '漢' }),
					b('Xin', 9, 23, GOLD, 'Xin Dynasty', { glyph: '新' }),
					b('Han (E)', 25, 220, GOLD, 'Han Dynasty', { glyph: '漢' }),
					b('Wu', 222, 280, GOLD, 'Eastern Wu', { lane: -9 }),
					b('Shu', 221, 263, GOLD, 'Shu Han', { lane: 0 }),
					b('Wei', 220, 266, GOLD, 'Cao Wei', { lane: 9 }),
					b('Jin (W)', 266, 316, GOLD, 'Western Jin'),
					b('Jin (E)', 317, 420, GOLD, 600, { lane: -7 }),
					b('5 Barbarians, 16 Kingdoms', 304, 439, GOLD, 'Former Zhao|Later Zhao|Former Yan|Former Qin|Later Qin|Later Yan|Cheng Han|Former Liang|Western Qin|Southern Yan', { k: 'fan', s: 6, lane: 12, label: '5 Barbarians 16 Kingdoms' }),
					b('Song', 420, 479, GOLD, 'Liu Song Dynasty', { lane: -9 }),
					b('S. Qi', 479, 502, GOLD, 'Southern Qi', { lane: -9 }),
					b('Liang', 502, 557, GOLD, 'Liang Dynasty', { lane: -9 }),
					b('Chen', 557, 589, GOLD, 'Chen Dynasty', { lane: -9 }),
					b('N. Wei', 439, 534, GOLD, 'Northern Wei', { lane: 10 }),
					b('W. Wei', 535, 557, GOLD, 'Western Wei', { lane: 6 }),
					b('E. Wei', 534, 550, GOLD, 'Eastern Wei', { lane: 14 }),
					b('N. Zhou', 557, 581, GOLD, 'Northern Zhou', { lane: 6 }),
					b('N. Qi', 550, 577, GOLD, 'Northern Qi', { lane: 14 }),
					b('Sui', 581, 618, GOLD, 'Sui Dynasty', { glyph: '隋' }),
					b('Tang', 618, 907, GOLD, 'Tang Dynasty', { glyph: '唐' }),
					b('5 Dynasties, 10 Kingdoms', 907, 979, GOLD, '(Five Dynasties and Ten Kingdoms)', { k: 'fan', s: 10, lane: -6, label: '5 Dynasties 10 Kingdoms' }),
					b('Liang', 907, 923, GOLD, 'Later Liang Dynasty', { lane: 12 }),
					b('Tang', 923, 937, GOLD, 'Later Tang', { lane: 12 }),
					b('Jin', 936, 947, GOLD, 'Later Jin', { lane: 12 }),
					b('Han', 947, 951, GOLD, 'Later Han', { lane: 12 }),
					b('Zhou', 951, 960, GOLD, 'Later Zhou', { lane: 12 }),
					b('Song (N)', 960, 1127, GOLD, 'Northern Song', { glyph: '宋' }),
					b('Song (S)', 1127, 1279, GOLD, 'Southern Song', { glyph: '宋', lane: -6 }),
					b('Xia', 1038, 1227, '#4a5ac8', 'Western Xia', { glyph: '夏', lane: 10 }),
					b('Jin', 1115, 1234, QING, 'Great Jin', { glyph: '金', lane: 18 }),
					b('Yuan', 1271, 1368, YUAN, 'Yuan Dynasty', { glyph: '元' }),
					b('Ming', 1368, 1644, GOLD, 'Ming Dynasty', { glyph: '明' }),
					b('Qing', 1644, 1912, QING, 'Qing Dynasty', { glyph: '清' }),
					b('ROC', 1912, 1949, GOLD, 'Republic of China'),
					b('PRC', 1949, 2024, GOLD, "People's Republic of China")
				]
			},
			{
				id: 'mongolia', name: 'Mongolia', native: 'ᠮᠣᠩᠭᠣᠯ', sub: 'Mongolia', flags: '🇲🇳', box: [87, 41.5, 120, 52.5], color: MONG,
				bars: [
					b('Xiongnu', -209, 93, MONG, 'Xiongnu'),
					b('Xianbei', 93, 234, '#4a6a88', 'Xianbei', { label: false }),
					b('Rouran', 402, 555, '#4a6a88', 'Rouran Khaganate', { note: 'Filled in' }),
					b('Göktürks', 552, 744, TEAL, 'Göktürk Khaganate|Eastern Göktürks', { note: 'Filled in: the image has no bar here.' }),
					b('Uyghurs', 744, 840, '#2a8a6a', 'Uyghur Khaganate', { note: 'Filled in: the image has no bar here.' }),
					b('Mongol', 1206, 1368, MONG, 'Mongol Empire'),
					b('Northern Yuan', 1368, 1635, MONG, 'Northern Yuan', { label: false }),
					p('Qing rule', 1691, 1911, QING, 'Qing Dynasty', { label: false }),
					b('Bogd Khanate', 1911, 1924, '#8a0f0f', 'Great Mongol State', { label: false }),
					b("Mongolian People's Republic", 1924, 1992, '#b0182a', "Mongolian People's Republic", { label: false }),
					b('Mongolia', 1992, 2024, '#b0182a', 'Mongolia', { label: false })
				]
			},
			{
				id: 'manchuria', name: 'Manchuria', native: '満', sub: 'China', flags: '🇨🇳', box: [118, 38.5, 135, 54], color: QING,
				bars: [
					b('Fuyu, Mohe peoples', -300, 698, GREY, null, { label: false }),
					b('Balhae', 698, 926, '#5a6ac8', 'Balhae', { note: 'Filled in: the image has no bar here.' }),
					b('Liao', 916, 1125, BROWN, 'Liao Dynasty'),
					b('Jurchen', 1115, 1234, QING, 'Great Jin'),
					p('Yuan rule', 1234, 1368, YUAN, 'Yuan Dynasty', { label: false }),
					b('Jurchen tribes under the Ming', 1368, 1616, GREY, null, { label: false }),
					b('Manchu', 1616, 1644, QING, 'Later Jin Dynasty'),
					p('Qing', 1644, 1912, QING, 'Qing Dynasty', { label: false }),
					p('ROC', 1912, 1932, '#9a1e2a', 'Republic of China', { label: false }),
					b('Manchukuo', 1932, 1945, JAPR, 1300, { label: false }),
					p('PRC', 1949, 2024, GOLD, "People's Republic of China", { label: false })
				]
			},
			{
				id: 'taiwan', name: 'Taiwan', native: '台', sub: 'Taiwan', flags: '🇹🇼', box: [119.5, 21.5, 122.5, 25.5], color: '#d08a20',
				bars: [
					b('Formosan peoples', 1400, 1624, GREY, null, { label: false }),
					b('Dutch Formosa', 1624, 1662, DUTCH, 15, { note: 'Filled in: the image has no bar here.' }),
					b('Kingdom of Tungning', 1661, 1683, GOLD, 30, { label: false }),
					p('Qing rule', 1683, 1895, QING, 'Qing Dynasty', { label: false }),
					p('Japanese rule', 1895, 1945, JAPR, 'Empire of Japan', { label: false }),
					b('ROC on Taiwan', 1945, 2024, '#2a4ab8', 36, { label: false })
				]
			}
		]
	},
	{
		name: 'Korea & Japan',
		cols: [
			{
				id: 'korea', name: 'Korea', native: '한', sub: 'N. & S. Korea', flags: '🇰🇵🇰🇷', box: [124, 33, 131, 43], color: KOR,
				bars: [
					b('Gojoseon', -1000, -108, KOR),
					b('Goguryeo', -37, 668, KOR, 'Goguryeo', { lane: -6 }),
					b('Silla', -57, 668, KOR, 'Silla', { lane: 1 }),
					b('Baekje', -18, 660, KOR, 'Baekje', { lane: 8 }),
					b('Unified Silla', 668, 892, KOR, 'Unified Silla'),
					b('Later Three Kingdoms', 892, 936, KOR, 'Unified Silla|Hubaekje', { k: 'fan', s: 3, label: false }),
					b('Goryeo', 918, 1392, KOR, 'Goryeo'),
					b('Joseon', 1392, 1897, KOR, 'Joseon'),
					b('Korean Empire', 1897, 1910, KOR, 'Korean Empire', { label: false }),
					p('Japanese rule', 1910, 1945, JAPR, 'Empire of Japan', { label: false }),
					b('North Korea', 1948, 2024, '#c4161c', 121, { lane: -5, label: false }),
					b('South Korea', 1948, 2024, '#1c4ab8', 100, { lane: 5, label: false })
				]
			},
			{
				id: 'japan', name: 'Japan', native: '日', sub: 'Japan', flags: '🇯🇵', box: [129, 30.5, 146, 46], color: JAP,
				bars: [
					b('Jōmon', -1000, -300, JAP, null, { label: false }),
					b('Yayoi', -300, 250, JAP, null, { label: false }),
					b('Yamato', 250, 538, JAP, 120),
					b('Asuka', 538, 710, JAP, 'Asuka Japan'),
					b('Nara', 710, 794, JAP, 'Nara Japan', { note: 'Filled in: the image has no bar here.' }),
					b('Heian', 794, 1185, JAP, 'Heian Japan'),
					b('Kamakura', 1185, 1333, JAP, 'Kamakura Shogunate'),
					b('Ashikaga', 1336, 1467, JAP, 'Ashikaga Shogunate'),
					b('Warring States', 1467, 1603, JAP, 'Warring States Japan', { k: 'fan', s: 8, label: false }),
					b('Tokugawa', 1603, 1868, JAP, 'Tokugawa Shogunate'),
					b('Empire of Japan', 1868, 1947, JAPR, 'Empire of Japan'),
					b('Japan', 1947, 2024, JAPR, 'Japan', { label: false })
				]
			}
		]
	},
	{ name: 'Pacific', gap: true, cols: [] },
	{
		name: 'New World',
		cols: [
			{
				id: 'australasia', name: 'Australasia', sub: 'Australia, NZ', flags: '🇦🇺🇳🇿', box: [112, -47, 179, -10], color: BRIT,
				bars: [
					p('Australia', 1788, 1901, BRIT, 'British Empire'),
					b('Commonwealth of Australia', 1901, 2024, '#c8102e', 'Commonwealth of Australia', { label: false })
				]
			},
			{
				id: 'southam', name: 'South America', sub: 'Brazil, Argentina', flags: '🇧🇷🇦🇷', box: [-82, -56, -34, 13], color: '#e0663a',
				bars: [
					b('Andean states', 1000, 1438, GREY, 'Inca Empire', { km: 400, g: undefined, label: false }),
					b('Inca Empire', 1438, 1533, '#5a2a10', 'Inca Empire'),
					p('Spanish and Portuguese America', 1533, 1825, '#d4902a', 'Spanish Empire', { label: false }),
					b('Independent republics', 1810, 1900, '#b0500e', 'Empire of Brazil|Argentine Confederation|Argentine Republic|Republic of Peru|Republic of Chile|Bolivia|Venezuela|Republic of New Granada|Republic of Colombia|Gran Colombia|Paraguay', { k: 'fan', s: 5, label: false }),
					b('Brazil, Argentina and their neighbors', 1900, 2024, '#c4102e', 'Brazilian Republic|Unitary State of Brazil|Federated Republic of Brazil|Republic of Brazil|Argentine Republic', { label: false })
				]
			},
			{
				id: 'centralam', name: 'Central America', sub: 'Mexico', flags: '🇲🇽', box: [-118, 7, -77, 33], color: '#d08a30',
				bars: [
					b('Olmec', -1200, -400, GREY, null, { label: false }),
					b('Maya city-states', -250, 900, GREY, 'Mayan City-States', { k: 'fan', s: 4, label: false }),
					b('Toltec, Mixtec, Maya', 900, 1428, GREY, 'Later Mayan City-States', { label: false }),
					b('Aztec Empire', 1428, 1521, '#5a2a10', 'Aztec Triple Alliance'),
					p('New Spain', 1521, 1821, '#d4902a', 'Spanish Empire', { label: false }),
					b('Mexico', 1821, 2024, '#b0500e', 'First Mexican Empire|Federated Republic of Mexico|Centralist Republic of Mexico|Second Federal Republic of Mexico|Second Mexican Empire|Mexico', { label: false })
				]
			},
			{
				id: 'america', name: 'America', sub: 'USA', flags: '🇺🇸', box: [-125, 24, -66, 50], color: '#e04a6a',
				bars: [
					b('Mississippian culture', 800, 1600, GREY, null, { label: false }),
					b('America', 1607, 1776, '#c4283a', 'English Colonial Empire'),
					b('United States', 1776, 2024, '#c8102e', 'United States of America', { glyph: '🇺🇸' })
				]
			},
			{
				id: 'canada', name: 'Canada', sub: 'Canada', flags: '🇨🇦', box: [-141, 42, -52, 70], color: '#e03a3a',
				bars: [
					b('New France', 1608, 1763, FRA, 'New France', { label: false }),
					p('British North America', 1763, 1867, BRIT, 'British Empire', { label: false }),
					b('Canada', 1867, 2024, '#d8283a', 'Canada')
				]
			}
		]
	},
	{ name: 'Atlantic', gap: true, cols: [] },
	{
		name: 'Europe',
		cols: [
			{
				id: 'britain', name: 'Britain', sub: 'UK', flags: '🇬🇧', box: [-11, 49.5, 2, 59], color: BRIT,
				bars: [
					b('Britons', -800, 43, GREY, null, { label: false }),
					p('Britannia', 43, 410, ROM, 'Roman Empire'),
					b('Anglo-Saxon Heptarchy', 500, 927, BRIT, null, { k: 'fan', s: 7 }),
					b('England', 927, 1066, BRIT, 'Kingdom of England'),
					b('Norman England', 1066, 1154, BRIT, 'Norman England'),
					b('Kingdom of England', 1154, 1707, BRIT, '(Kingdom of England)', { label: false }),
					b('British Empire', 1707, 1997, BRIT, '(British Empire)', { glyph: '🇬🇧' }),
					b('United Kingdom', 1997, 2024, BRIT, 'United Kingdom', { label: false })
				]
			},
			{
				id: 'france', name: 'France', sub: 'France', flags: '🇫🇷', box: [-5, 42, 8.5, 51.5], color: FRA,
				bars: [
					b('Gallia', -800, -58, GREY),
					p('Roman Gaul', -58, 486, ROM, 'Roman Empire', { label: false }),
					b('Frankish Kingdom', 481, 843, NAVY, 'Kingdom of the Franks'),
					b('France', 843, 1534, FRA, 'West Franks|(Kingdom of France)'),
					b('French Empire', 1534, 1962, FRA, '(Kingdom of France)|New France|(French First Republic)|(French Directory)|(French Consulate)|(First French Empire)|(Bourbon Kingdom of France)|(French Second Republic)|(Second French Empire)|(French Third Republic)|(Vichy France)|(French Fourth Republic)', { glyph: '🇫🇷' }),
					b('France', 1962, 2024, FRA, 640, { label: false })
				]
			},
			{
				id: 'iberia', name: 'Iberia', sub: 'Spain, Portugal', flags: '🇪🇸🇵🇹', box: [-10, 35.5, 4, 44], color: SPA,
				bars: [
					b('Iberians, Celtiberians', -1000, -237, GREY, null, { label: false }),
					p('Carthaginian Hispania', -237, -206, CAR, 'Carthage', { label: false }),
					p('Hispania', -206, 418, ROM, 'Roman Empire'),
					b('Visigothic Kingdom', 418, 711, '#7a5a12', 'Visigothic Kingdom'),
					b('Al-Andalus', 711, 1031, UMA, 'Emirate of Córdoba|Caliphate of Córdoba'),
					b('Taifas, Castile, Aragon, Portugal', 1031, 1492, '#233a2c', '(Taifas of Iberia)|Kingdom of Castile|Crown of Castile|Crown of Aragon|Kingdom of León|Kingdom of Portugal', { label: false }),
					b('Spanish Empire', 1492, 1898, SPA, 'Crown of Castile|Crown of Aragon|(Spanish Empire)'),
					b('Spain', 1898, 2024, SPA, 'Kingdom of Spain|Second Spanish Republic|Francoist Spain', { label: false })
				]
			},
			{
				id: 'maghreb', name: 'Maghreb', sub: 'Tunisia, Libya, Algeria', flags: '🇹🇳🇱🇾🇩🇿', box: [-9, 27, 25, 37.5], color: CAR,
				bars: [
					b('Carthage', -814, -146, CAR, 'Carthage'),
					p('Roman Africa', -146, 439, ROM, 'Roman Empire', { label: false }),
					b('Vandal Kingdom', 439, 534, TEAL, 'Vandal Kingdom'),
					p('Byzantine Africa', 534, 698, BYZ, 'Byzantine Empire', { label: false }),
					p('Umayyad', 698, 750, UMA, 'Umayyad Caliphate', { label: false }),
					b('Aghlabids, Fatimids', 800, 973, '#23382a', 'Aghlabid Dynasty|Rustamid Dynasty|Idrisids', { label: false }),
					b('Cordoba', 973, 1031, '#2a4a34', 'Caliphate of Córdoba'),
					b('Almoravids, Almohads', 1040, 1269, '#23382a', 'Almoravid Dynasty|Almohad Caliphate', { label: false }),
					b('Hafsids, Marinids', 1229, 1520, '#23382a', 'Hafsid Dynasty|Marinid Sultanate', { label: false }),
					p('Ottoman Maghreb', 1520, 1830, OTT, 'Ottoman Empire', { note: 'Filled in: the image has a gap here.', label: false }),
					p('French North Africa', 1830, 1956, '#4a6ae8', 'French Third Republic', { label: false }),
					b('Tunisia, Libya, Algeria', 1951, 2024, '#6a3a9a', 'Republic of Tunisia|Kingdom of Libya|Libyan Arab Republic|People\'s Democratic Republic of Algeria', { label: false })
				]
			},
			{
				id: 'italy', name: 'Italy', sub: 'Italy', flags: '🇮🇹', box: [6.5, 36.5, 19, 47.2], color: ITA,
				bars: [
					b('Rome', -753, -509, ROM, null),
					b('Roman Republic', -509, -27, ROM, 'Roman Republic'),
					b('Roman Empire', -27, 395, ROM, 'Roman Empire', { glyph: 'SPQR' }),
					b('Western Rome', 395, 476, ROM, 'Western Roman Empire'),
					b('Odoacer', 476, 493, '#2a8a5a', 400),
					b('Ostrogoths', 493, 553, '#2a8a5a', 'Ostrogothic Kingdom'),
					p('Byzantine Italy', 553, 568, BYZ, 'Byzantine Empire', { label: false }),
					b('Lombards', 568, 774, '#4a9ae0', 'Kingdom of the Lombards'),
					b('Lombard and Frankish Italy', 774, 1000, '#4a8ad0', 'Kingdoms of the Lombards', { k: 'fan', s: 7, label: false }),
					b('Italian City-states', 1000, 1861, ITA, 160, { k: 'fan', s: 7 }),
					b('Italy', 1861, 2024, ITA, 'Kingdom of Italy|Republic of Italy', { label: false })
				]
			},
			{
				id: 'greece', name: 'Greece', sub: 'Greece', flags: '🇬🇷', box: [19.5, 34.5, 28.5, 42], color: HEL,
				bars: [
					b('Early Minoan', -3100, -2000, HEL),
					b('Minoan Greece', -2000, -1600, HEL, null),
					b('Mycenaean Greece', -1600, -1100, HEL, 'Mycenaean Greece', { k: 'fan', s: 6 }),
					b('Greek Dark Ages', -1100, -800, GREY, null, { label: false }),
					b('Greek City-states', -800, -338, HEL, 'Greek City-States', { k: 'fan', s: 7 }),
					b('Macedonian Empire', -338, -146, HEL, 'Macedonian Empire'),
					p('Roman Achaea', -146, 395, ROM, 'Roman Empire', { label: false }),
					b('Eastern Rome', 395, 1453, BYZ, 'Eastern Roman Empire|Byzantine Empire', { glyph: '☦' }),
					p('Ottoman rule', 1453, 1830, OTT, 'Ottoman Empire', { label: false }),
					b('Greece', 1830, 2024, '#0a4ab8', 'Kingdom of Greece', { label: false })
				]
			}
		]
	},
	{
		name: 'Eastern Europe',
		cols: [
			{
				id: 'balkans', name: 'Balkans', sub: 'Bulgaria, Romania, Serbia', flags: '🇧🇬🇷🇴🇷🇸', box: [13, 40, 30, 48.5], color: '#4a9a6a', new: true,
				bars: [
					b('Cucuteni–Trypillia, Varna cultures', -5000, -3000, '#4a9a6a'),
					b('Thracian tribes, Odrysian Kingdom', -480, -46, '#4a9a6a', 'Odrysian Kingdom', { km: 100 }),
					b('Dacian Kingdom', -82, 106, '#2a7a5a', 300, { lane: 8 }),
					p('Roman Moesia and Dacia', 106, 681, ROM, 'Roman Empire'),
					b('First Bulgarian Empire', 681, 1018, '#2a8a5a', 'First Bulgarian Empire'),
					p('Byzantine rule', 1018, 1185, BYZ, 'Byzantine Empire'),
					b('Second Bulgarian Empire', 1185, 1396, '#2a8a5a', 'Second Bulgarian Empire', { lane: -6 }),
					b('Serbian Kingdom, then Serbian Empire', 1217, 1371, '#b0303a', 'Kingdom of Serbia|Serbian Empire', { lane: 8 }),
					b('Wallachia, Moldavia', 1310, 1859, '#d0b030', 'Principality of Wallachia|Principality of Moldavia', { k: 'fan', s: 2, lane: 14 }),
					p('Ottoman Rumelia', 1396, 1878, OTT, 'Ottoman Empire'),
					b('Romania, Serbia, Bulgaria', 1878, 1918, '#2a8a5a', 'United Principalities of Moldavia and Wallachia|Kingdom of Romania|Principality of Bulgaria|Kingdom of Bulgaria|Kingdom of Serbia', { k: 'fan', s: 3 }),
					b('Yugoslavia, then today’s states', 1918, 2024, '#2a6ab8', 'Kingdom of Romania|Kingdom of Bulgaria|Kingdom of Yugoslavia|Socialist Federal Republic of Yugoslavia|Socialist Republic of Romania|People\'s Republic of Bulgaria|Republic of Bulgaria|Romania|Serbia-Montenegro|Republic of Serbia')
				]
			},
			{
				id: 'poland', name: 'Poland-Lithuania', sub: 'Poland, Lithuania, Belarus', flags: '🇵🇱🇱🇹🇧🇾', box: [14, 48, 33, 57], color: '#d84a5a', new: true,
				bars: [
					b('Lusatian culture', -1300, -500, '#d84a5a'),
					b('Piast Poland', 966, 1370, '#d84a5a', '(Kingdom of Poland)|(Duchies of Poland)', { lane: -6 }),
					b('Grand Duchy of Lithuania', 1236, 1386, '#c8a030', 'Grand Duchy of Lithuania', { lane: 8 }),
					b('Jagiellonian union', 1386, 1569, '#c8384a', '(Polish-Lithuania Kingdom)|House of Jagiellon'),
					b('Polish–Lithuanian Commonwealth', 1569, 1795, '#c8384a', 'Polish-Lithuanian Commonwealth'),
					p('Partitions', 1795, 1918, '#6a6a7a', 'Russian Empire'),
					b('Second Polish Republic', 1918, 1939, '#d84a5a', 'Second Polish Republic'),
					p('German and Soviet occupation', 1939, 1945, '#4a4a4a', 'Nazi Germany'),
					b("People's Republic, then Poland", 1947, 2024, '#d84a5a', 'Republic of Poland', { km: 313 })
				]
			},
			{
				id: 'russia', name: 'Russia', sub: 'Russia, Ukraine, Belarus', flags: '🇷🇺🇺🇦', box: [26, 42, 60, 66], color: RUS, new: true,
				bars: [
					b("Kievan Rus'", 882, 1240, RUS, "Kievan Rus'"),
					b('Novgorod Republic', 1136, 1478, '#c87a3a', 'Novgorod Republic', { lane: 12 }),
					p('Golden Horde overlordship', 1240, 1480, MONG, 'Golden Horde'),
					b('Grand Principality of Moscow', 1263, 1547, RUS, 'Grand Principality of Moscow', { lane: -6 }),
					b('Tsardom of Russia', 1547, 1721, RUS, 'Tsardom of Russia'),
					b('Russian Empire', 1721, 1917, RUS, 'Russian Empire', { glyph: '🦅' }),
					b('Soviet Union', 1922, 1991, SOV, 'Union of Soviet Socialist Republics', { glyph: '☭' }),
					b('Russia, Ukraine, Belarus', 1991, 2024, RUS, 'Russian Federation|Ukraine|Republic of Belarus')
				]
			}
		]
	},
	{ name: 'Mediterranean', gap: true, cols: [] },
	{
		name: 'Sub-Saharan Africa',
		cols: [
			{
				id: 'sahel', name: 'Sahel', sub: 'Mali, Niger, Nigeria, Ghana', flags: '🇲🇱🇳🇪🇳🇬🇬🇭', box: [-12, 4, 16, 20], color: '#d8a020', new: true,
				bars: [
					b('Nok culture', -1000, 300, '#d8a020'),
					b('Djenné-Djenno', -250, 1400, '#b08020', null, { lane: 8 }),
					b('Ghana Empire', 300, 1200, '#d8a020', 'Ghana Empire', { lane: -6 }),
					b('Kanem, then Bornu', 700, 1893, '#a0602a', 'Empire of Kanem|Bornu Empire', { lane: 14 }),
					b('Mali Empire', 1235, 1670, '#d8a020', 'Mali Empire', { lane: -6 }),
					b('Songhai Empire', 1464, 1591, '#e0b030', 'Songhai Empire', { lane: -6 }),
					b('Hausa states, Oyo, Ashanti', 1591, 1901, '#c08030', 'Oyo Empire|Ashanti Empire', { k: 'fan', s: 4, lane: -6 }),
					b('Sokoto Caliphate', 1804, 1903, '#2a7a3a', 'Sokoto Caliphate', { lane: 8 }),
					p('French West Africa, British Nigeria and Gold Coast', 1903, 1960, '#4a6ae8', 'French Third Republic'),
					b('Today’s states', 1960, 2024, '#2a8a4a', 'Republic of Mali|Republic of the Niger|Federal Republic of Nigeria|Ghana')
				]
			},
			{
				id: 'southafrica', name: 'Southern & Central Africa', short: 'S. & C. Africa', sub: 'DR Congo, Zimbabwe, South Africa', flags: '🇨🇩🇿🇼🇿🇦', box: [11, -35, 41, 5.5], color: '#c86a2a', new: true,
				bars: [
					b('Bantu expansion', -1000, 500, '#c86a2a'),
					b('Swahili city-states, Kilwa', 960, 1513, '#2a8aa0', null, { lane: 12 }),
					b('Mapungubwe', 1075, 1220, '#c86a2a', 30, { lane: -4 }),
					b('Great Zimbabwe', 1220, 1450, '#c86a2a', 50, { lane: -4 }),
					b('Kingdom of Kongo', 1390, 1914, '#a04a2a', 'Kingdom of Kongo', { lane: -12 }),
					b('Mutapa', 1430, 1760, '#c86a2a', 400, { lane: 2 }),
					b('Luba, Lunda', 1585, 1889, '#a07a3a', 'Kingdom of Lunda', { k: 'fan', s: 2, lane: -6 }),
					b('Dutch, then British Cape Colony', 1652, 1910, DUTCH, 'Dutch Cape Colony|British Cape Colony', { lane: 12 }),
					b('Zulu Kingdom', 1816, 1897, '#7a3a1a', 'Zululand', { lane: 4 }),
					p('Belgian Congo, Rhodesia, Union of South Africa', 1910, 1960, '#4a5a8a', 'Belgian Congo'),
					b('Today’s states', 1960, 2024, '#2a8a4a', 'Democratic Republic of the Congo|South Africa|Zambia|Republic of Botswana', { km: undefined })
				]
			},
			{
				id: 'nubia', name: 'Nubia & Ethiopia', sub: 'Sudan, Ethiopia, Eritrea', flags: '🇸🇩🇪🇹🇪🇷', box: [21.5, 3, 48, 23], color: '#a06a3a', new: true,
				bars: [
					b('Kerma', -2500, -1500, '#a06a3a', 60),
					p('Egyptian rule over Nubia', -1500, -1070, EGY, 'New Kingdom of Egypt'),
					b('Kush', -1070, 350, '#a06a3a', 'Kingdom of Kush'),
					b("D'mt", -980, -400, '#3a8a5a', 50, { lane: 12 }),
					b('Aksum', 100, 940, '#2a7a5a', 'Kingdom of Axum', { lane: 10 }),
					b('Makuria, Alodia', 350, 1504, '#a06a3a', 'Makuria|Alodia|Makuria Kingdom', { k: 'fan', s: 2, lane: -6 }),
					b('Zagwe dynasty', 940, 1270, '#2a7a5a', 'Zagwe Dynasty', { lane: 10 }),
					b('Ethiopian Empire', 1270, 1974, '#2a8a3a', 'Ethiopian Empire|Ethiopia', { lane: 10 }),
					b('Funj Sultanate', 1504, 1821, '#a06a3a', 'Funj Sultanate', { lane: -8 }),
					b('Egyptian, then Anglo-Egyptian Sudan', 1821, 1956, '#8a6a2a', 'Mahdist State', { km: 2500, lane: -8 }),
					b('Ethiopia, Sudan, Eritrea', 1974, 2024, '#2a8a3a', 'Ethiopia|Republic of Sudan|State of Eritrea')
				]
			}
		]
	},
	{
		name: 'Near East',
		cols: [
			{
				id: 'anatolia', name: 'Anatolia', sub: 'Turkey', flags: '🇹🇷', box: [26, 35.5, 45, 42.5], color: BLUE,
				bars: [
					b('Anatolian city-states', -2000, -1650, '#a0383a', null, { k: 'fan', s: 7, label: false }),
					b('Old Kingdom', -1650, -1430, '#7a2a2a', 'Hittites'),
					b('Hittite Empire', -1430, -1180, '#7a2a2a', 'Hittites'),
					b('Neo-Hittite States', -1180, -700, '#a0383a', 'Neo-Hittite states', { k: 'fan', s: 7 }),
					b('Lydia', -700, -546, '#a01a1a', 'Lydia'),
					p('Achaemenid', -546, -334, ACH, 'Achaemenid Empire', { label: false }),
					p('Hellenistic', -334, -133, HEL, 'Seleucid Empire', { label: false }),
					p('Roman Asia', -133, 395, ROM, 'Roman Empire', { label: false }),
					p('Byzantine', 395, 1077, BYZ, 'Byzantine Empire', { label: false }),
					b('Sultanate of Rum', 1077, 1308, '#8a2a1a', 'Sultanate of Rum', { label: false }),
					b('Ottoman Empire', 1299, 1922, OTT, 'Ottoman Empire', { glyph: '☪' }),
					b('Turkey', 1923, 2024, '#0a4ab8', 'Republic of Turkey', { label: false })
				]
			},
			{
				id: 'levant', name: 'Levant', sub: 'Israel, Lebanon', flags: '🇮🇱🇱🇧', box: [34, 29, 37.5, 37], color: '#3a8ae0',
				bars: [
					p('Egyptian rule', -1457, -1178, EGY, 'New Kingdom of Egypt', { label: false }),
					b('Twelve Tribes of Israel', -1200, -1047, '#4a8ae0', null, { k: 'fan', s: 6, label: 'Twelve Tribes of Israel' }),
					b('Israel', -1047, -930, '#2a8ae0', 'Kingdom of Israel', { km: 25 }),
					b('Israel', -930, -720, '#2a8ae0', 'Kingdom of Israel', { lane: -5 }),
					b('Judah', -930, -587, '#2a8ae0', 9, { lane: 5 }),
					p('Assyrian rule', -720, -609, ASY, 'Neo-Assyrian Empire', { label: false, lane: -5 }),
					p('Babylonian rule', -587, -539, BAB, 'Neo-Babylonian Empire', { label: false }),
					p('Achaemenid', -539, -332, ACH, 'Achaemenid Empire', { label: false }),
					p('Hellenistic', -332, -63, HEL, 'Seleucid Empire', { label: false }),
					p('Roman Judaea, Syria', -63, 395, ROM, 'Roman Empire', { label: false }),
					p('Byzantine', 395, 634, BYZ, 'Eastern Roman Empire', { label: false }),
					p('Rashidun', 634, 661, RASH, 'Rashidun Caliphate', { label: false }),
					p('Umayyad', 661, 750, UMA, 'Umayyad Caliphate', { label: false }),
					p('Abbasid, then Fatimid', 750, 1099, ABB, 'Abbasid Caliphate', { label: false }),
					b('Crusader States', 1099, 1291, '#8a8a9a', 'Kingdom of Jerusalem', { label: false }),
					p('Mamluk', 1260, 1516, '#8a6a12', 'Mamluk Sultanate', { label: false, lane: 4 }),
					p('Ottoman', 1516, 1917, OTT, 'Ottoman Empire', { label: false }),
					p('British and French Mandates', 1917, 1948, BRIT, 'British Empire', { label: false }),
					b('Israel, Lebanon', 1948, 2024, '#5ab0f0', 'State of Israel|Lebanon', { label: false })
				]
			},
			{
				id: 'egypt', name: 'Egypt', sub: 'Egypt', flags: '🇪🇬', box: [24.5, 21.5, 35, 32], color: EGY,
				bars: [
					b('Early Dynastic Egypt', -3150, -2686, EGY, 'Early Dynastic Period of Egypt', { k: 'line' }),
					b('Old Kingdom', -2686, -2181, EGY, 'Old Kingdom of Egypt'),
					b('First Intermediate', -2181, -2055, EGY, 'Lower Egypt|Upper Egypt', { k: 'fan', s: 2 }),
					b('Middle Kingdom', -2055, -1650, EGY, 'Middle Kingdom of Egypt'),
					b('Second Intermediate', -1650, -1550, EGY, 'Fifteenth Dynasty of Egypt|Sixteenth Dynasty of Egypt|Seventeenth Dynasty of Egypt', { k: 'fan', s: 3 }),
					b('Egyptian Empire', -1550, -1069, EGY, 'New Kingdom of Egypt', { glyph: '☥' }),
					b('Third Intermediate', -1069, -747, EGY, 'Twenty-first Dynasty of Egypt|Twenty-second Dynasty of Egypt|Twenty-third Dynasty of Egypt', { k: 'fan', s: 5 }),
					b('25', -747, -671, '#d04a3a', 'Kingdom of Kush', { note: 'The 25th, Kushite dynasty' }),
					p('Assyrian rule', -671, -664, ASY, 'Neo-Assyrian Empire', { label: false }),
					b('26', -664, -525, EGY, 'Twenty-sixth Dynasty of Egypt', { note: 'The 26th, Saite dynasty' }),
					p('Achaemenid', -525, -332, ACH, 'Achaemenid Empire', { label: false }),
					b('Ptolemaic', -305, -30, '#c87a3a', 'Ptolemaic Kingdom'),
					p('Roman Egypt', -30, 395, ROM, 'Roman Empire', { label: false }),
					p('Byzantine', 395, 641, BYZ, 'Eastern Roman Empire', { label: false }),
					p('Rashidun', 641, 661, RASH, 'Rashidun Caliphate', { label: false }),
					p('Umayyad', 661, 750, UMA, 'Umayyad Caliphate', { label: false }),
					p('Abbasid', 750, 969, ABB, 'Abbasid Caliphate', { label: false }),
					b('Fatimid Caliphate', 969, 1171, '#3a5a3a', 'Fatimid Caliphate', { label: false }),
					b('Ayyubid Sultanate', 1171, 1250, '#6a5a2a', 'Ayyubid Sultanate', { label: false }),
					b('Mamluk Sultanate', 1250, 1517, '#9a6a00', 'Mamluk Sultanate', { glyph: '☾' }),
					p('Ottoman', 1517, 1805, OTT, 'Ottoman Empire', { label: false }),
					b('Muhammad Ali dynasty', 1805, 1882, '#26402f', 'Muhammad Ali Dynasty|Khedivate of Egypt', { label: false }),
					p('British occupation', 1882, 1922, BRIT, 'British Empire', { label: false }),
					b('Egypt', 1922, 2024, '#0a7a2a', 'Kingdom of Egypt|Republic of Egypt|United Arab Republic|Arab Republic of Egypt')
				]
			},
			{
				id: 'mesopotamia', name: 'Mesopotamia', sub: 'Iraq', flags: '🇮🇶', box: [38.5, 29, 48.5, 37.5], color: '#a06a5a',
				bars: [
					b('Sumer', -3200, -2900, '#8a4a3a', null, { lane: 7 }),
					b('Early Dynastic Sumer', -2900, -2600, '#8a4a3a', null, { lane: 7 }),
					b('Ur I', -2600, -2334, '#8a4a3a', null, { lane: 7 }),
					b('Akkadian Empire', -2334, -2154, '#a86050', 'Akkadian Empire', { lane: 7 }),
					b('Gutian', -2154, -2112, '#8a1a4a', 50, { lane: 7 }),
					b('Ur III', -2112, -2004, '#8a4a3a', 'Akkadian Empire', { km: 100, lane: 7 }),
					b('Isin Larsa', -2004, -1894, '#8a5a4a', 'Babylonia', { km: 60, lane: 7 }),
					b('Old Babylon', -1894, -1595, BAB, 'Babylonia', { lane: 7 }),
					b('Kassite conquest', -1595, -1531, '#7a2a2a', 'Babylonia', { lane: 7, label: false }),
					b('Middle Babylon', -1531, -1155, '#4a4ac0', 'Babylonia', { lane: 7 }),
					b('Isin', -1155, -1026, '#7a2a3a', 'Babylonia', { lane: 7 }),
					b('Neo-Babylon', -626, -539, BAB, 'Neo-Babylonian Empire', { lane: 7 }),
					b('Early Assyria', -2600, -2025, ASY, null, { lane: -8 }),
					b('Old Assyria', -2025, -1378, ASY, 'Assyria', { lane: -8 }),
					b('Middle Assyria', -1392, -911, '#a88a30', 'Assyria', { lane: -8 }),
					b('Neo-Assyria', -911, -609, '#d0a040', 'Neo-Assyrian Empire', { lane: -8 }),
					p('Achaemenid', -539, -331, ACH, 'Achaemenid Empire', { label: false }),
					b('Seleucid', -312, -141, HEL, 'Seleucid Empire'),
					p('Parthian', -141, 224, PAR, 'Parthian Empire', { label: false }),
					p('Sassanian', 224, 637, SAS, 'Sasanian Empire', { label: false }),
					p('Rashidun', 637, 661, RASH, 'Rashidun Caliphate', { label: false }),
					p('Umayyad', 661, 750, UMA, 'Umayyad Caliphate', { label: false }),
					b('Abbasid Caliphate', 750, 1258, ABB, 'Abbasid Caliphate'),
					p('Ilkhanate', 1258, 1335, YUAN, 'Ilkhanate', { label: false }),
					b('Jalayirids, Black and White Sheep', 1335, 1508, '#26402f', 'Jalayirid Sultanate|Qara Qoyunlu|Aq Qoyunlu', { label: false }),
					p('Safavid', 1508, 1534, '#1a7a5a', 'Safavid Dynasty', { label: false }),
					p('Ottoman', 1534, 1918, OTT, 'Ottoman Empire', { label: false }),
					p('British Mandate', 1918, 1932, BRIT, 'British Empire', { label: false }),
					b('Iraq', 1932, 2024, '#4a4a4a', 'Kingdom of Iraq|Iraqi Republic|Republic of Iraq', { label: false })
				]
			},
			{
				id: 'persia', name: 'Persia', sub: 'Iran', flags: '🇮🇷', box: [44, 25, 63.5, 40], color: '#d03a4a',
				bars: [
					b('Proto-Elam', -3200, -2700, ELAM),
					b('Old Elam', -2700, -1500, ELAM, 'Elam'),
					b('Middle Elam', -1500, -1100, '#a01a30', 'Elam'),
					b('Neo-Elamite', -1100, -539, '#c0303a', 'Elam'),
					b('Achaemenid Empire', -550, -330, ACH, 'Achaemenid Empire', { glyph: '𓆃', lane: 0 }),
					p('Macedonian, then Seleucid', -330, -247, HEL, 'Seleucid Empire', { label: false }),
					b('Parthian Empire', -247, 224, PAR, 'Parthian Empire', { glyph: '☀' }),
					b('Sassanian Empire', 224, 651, SAS, 'Sasanian Empire'),
					p('Rashidun', 651, 661, RASH, 'Rashidun Caliphate', { label: false }),
					p('Umayyad', 661, 750, UMA, 'Umayyad Caliphate', { label: false }),
					p('Abbasid', 750, 945, ABB, 'Abbasid Caliphate', { label: false }),
					b('Samanids, Buyids, Seljuks, Khwarazmians', 945, 1256, '#26402f', 'Buyid Dynasty|Great Seljuk Empire|Khwarezmid Empire', { label: false }),
					p('Ilkhanate', 1256, 1335, YUAN, 'Ilkhanate', { label: false }),
					b('Timurids, Turkmen', 1335, 1501, '#26402f', 'Timurid Empire|Aq Qoyunlu', { label: false }),
					b('Safavid', 1501, 1736, '#1a7a5a', 'Safavid Dynasty', { note: 'Filled in: the image stops at 1914.' }),
					b('Afsharid, Zand', 1736, 1789, '#2a6a4a', 'Afsharid Iran|Zand Dynasty', { label: false }),
					b('Qajar', 1789, 1925, '#2a5a4a', 'Qajar Dynasty'),
					b('Pahlavi', 1925, 1979, '#2a8a5a', 'Pahlavi Dynasty'),
					b('Islamic Republic', 1979, 2024, '#1a7a3a', 'Islamic Republic of Iran', { label: false })
				]
			},
			{
				id: 'arabia', name: 'Arabia', sub: 'Saudi Arabia', flags: '🇸🇦', box: [34.5, 12, 60, 32.5], color: RASH,
				bars: [
					b('Arabian tribes', -2700, 610, '#3a3a3a', null, { label: false }),
					b('Muhammad', 610, 632, RASH, 30),
					b('Rashidun', 632, 661, RASH, 'Rashidun Caliphate'),
					b('Umayyad', 661, 750, UMA, 'Umayyad Caliphate'),
					p('Abbasid', 750, 900, ABB, 'Abbasid Caliphate', { label: false }),
					b('Sharifate of Mecca, sheikhdoms', 900, 1744, '#23382a', null, { k: 'bar', km: 400, label: false }),
					b('Emirate of Diriyah', 1744, 1818, '#1f6a3a', 'Emirate of Diriyah', { note: 'Filled in: the image stops at 1914.' }),
					b('Emirate of Nejd', 1824, 1891, '#1f6a3a', 'Emirate of Nejd', { label: false }),
					b('Saudi Arabia', 1902, 2024, '#0a7a3a', 'Third Saudi State|Kingdom of Hejaz and Nejd|Kingdom of Saudi Arabia')
				]
			}
		]
	},
	{
		name: 'Central Asia',
		cols: [
			{
				id: 'steppe', name: 'Steppe', sub: 'Kazakhstan', flags: '🇰🇿', box: [46, 40, 87, 56], color: '#30a0c0', new: true,
				bars: [
					b('Yamnaya, Andronovo cultures', -3300, -1150, '#30a0c0'),
					b('Scythians', -700, -200, '#c0903a', 'Scythia'),
					b('Sarmatians', -300, 375, '#a07a3a', 800),
					b('Huns', 370, 469, '#6a5a4a', 'Hunnic Empire'),
					b('Göktürk Khaganate', 552, 744, TEAL, 'Göktürk Khaganate|Western Göktürks', { lane: 8 }),
					b('Khazar Khaganate', 650, 969, '#4a8a5a', 'Khazaria', { lane: -8 }),
					b('Cumans and Kipchaks', 1000, 1237, '#5a8aa0', 'Kimek-Kipchak confederation', { k: 'fan', s: 4 }),
					b('Golden Horde', 1242, 1502, '#d0a020', 'Golden Horde'),
					b('Kazakh Khanate', 1465, 1847, '#30a0c0', 'Kazakh Khanate', { lane: 6 }),
					p('Russian, then Soviet rule', 1847, 1991, SOV, 'Russian Empire'),
					b('Kazakhstan', 1991, 2024, '#30a0c0', 'Kazakhstan')
				]
			},
			{
				id: 'transoxiana', name: 'Transoxiana & Bactria', short: 'Transoxiana', sub: 'Uzbekistan, Turkmenistan, Afghanistan', flags: '🇺🇿🇹🇲🇦🇫', box: [52, 29.5, 80, 46], color: '#2a9a8a', new: true,
				bars: [
					b('Oxus civilization', -2400, -1700, '#2a9a8a', 50),
					p('Achaemenid satrapies', -545, -330, ACH, 'Achaemenid Empire'),
					b('Seleucid, then Greco-Bactrian Kingdom', -305, -125, HEL, 'Seleucid Empire|Greco-Bactrian Kingdom'),
					b('Kushan Empire', 30, 375, '#c06a3a', 'Kushan Empire|Eastern Kushans'),
					b('Hephthalites', 450, 560, '#6a5a8a', 'Hephthalites'),
					b('Sogdian city-states', 560, 712, '#2a9a8a', 'Western Göktürks|Türgesh', { k: 'fan', s: 5 }),
					p('Umayyad, then Abbasid conquest', 705, 819, UMA, 'Umayyad Caliphate'),
					b('Samanid Empire', 819, 999, '#2a8a5a', 'Samanid Empire'),
					b('Kara-Khanids, Ghaznavids', 999, 1211, '#5a7a3a', 'Kara-Khanids|Ghaznavid Empire|Western Karakhanid Khanate'),
					b('Khwarazmian Empire', 1077, 1231, '#7a5a3a', 'Khwarezmid Dynasty|Khwarezmid Empire', { lane: 10 }),
					b('Mongol Empire, then Chagatai Khanate', 1220, 1370, MONG, 'Chagatai Khanate'),
					b('Timurid Empire', 1370, 1507, '#2a7a9a', 'Timurid Empire'),
					b('Bukhara, Khiva, Kokand; Durrani Afghanistan', 1500, 1920, '#2a9a8a', 'Khanate of Bukhara|Khanate of Khiva|Khanate of Kokand|Durrani Empire|Emirate of Bukhara|Emirate of Afghanistan', { k: 'fan', s: 4 }),
					p('Russian Turkestan, then Soviet republics', 1867, 1991, SOV, 'Russian Empire', { lane: 8 }),
					b('Uzbekistan, Turkmenistan, Afghanistan', 1991, 2024, '#2a9a8a', 'Republic of Uzbekistan|Turkmenistan|Afghanistan')
				]
			}
		]
	},
	{
		name: 'South Asia',
		cols: [
			{
				id: 'hindustan', name: 'Hindustan', sub: 'India, Pakistan, Bangladesh', flags: '🇮🇳🇵🇰🇧🇩', box: [60, 20, 97, 37], color: '#e08a2a', new: true,
				bars: [
					b('Indus Valley Civilization', -3300, -1300, '#b07a3a', 'Indus Valley Civilization'),
					b('Vedic period', -1500, -600, '#e08a2a'),
					b('Mahajanapadas, Magadha', -600, -345, '#e08a2a', '(Mahajanapadas)', { k: 'fan', s: 7 }),
					b('Nanda Empire', -345, -322, '#d0702a', 'Nanda Empire'),
					b('Maurya Empire', -322, -185, '#e08a2a', 'Maurya Empire', { glyph: '☸' }),
					b('Shunga, Indo-Greeks, Indo-Scythians', -185, 30, '#c0702a', 'Shunga Empire|Indo-Greeks|Indo-Scythians', { k: 'fan', s: 3 }),
					b('Kushan Empire (northwest)', 30, 375, '#c06a3a', 'Kushan Empire', { lane: -8 }),
					b('Gupta Empire', 320, 550, '#e0a030', 'Gupta Empire', { lane: 4 }),
					b("Harsha's Empire", 606, 647, '#e08a2a', "Harsha's Empire"),
					b('Pala Empire, Rajput kingdoms', 750, 1161, '#c0702a', 'Pala Empire|Gurjara-Pratihara Dynasty', { k: 'fan', s: 4 }),
					b('Ghaznavid, then Ghurid raids', 1000, 1206, '#5a7a3a', 'Ghaznavid Empire|Ghurid Dynasty', { lane: -10 }),
					b('Delhi Sultanate', 1206, 1526, '#2a7a4a', '(Delhi Sultanate)|Mamluk Dynasty'),
					b('Mughal Empire', 1526, 1857, '#1a8a5a', 'Mughal Empire'),
					b('Maratha Empire', 1674, 1818, '#e07a1a', 'Maratha Empire', { lane: 14 }),
					p('East India Company rule', 1757, 1858, BRIT, 'British East India Company', { lane: -10 }),
					b('British Raj', 1858, 1947, BRIT, 'British Raj', { glyph: '🇬🇧' }),
					b('India, Pakistan, Bangladesh', 1947, 2024, '#e08a2a', 'Republic of India|Islamic Republic of Pakistan|People\'s Republic of Bangladesh')
				]
			},
			{
				id: 'deccan', name: 'Deccan & the South', short: 'Deccan & South', sub: 'South India, Sri Lanka', flags: '🇮🇳🇱🇰', box: [72, 5.5, 88, 21], color: '#c05a3a', new: true,
				bars: [
					b('Megalithic cultures', -1200, -300, '#c05a3a'),
					b('Satavahana dynasty', -230, 220, '#c05a3a', 'Satavahana Dynasty', { lane: -6 }),
					b('Cholas, Cheras, Pandyas', -300, 300, '#a04a2a', 'Early Cholas', { k: 'fan', s: 3, lane: 10, km: 100 }),
					b('Pallava, Chalukya', 275, 897, '#c05a3a', 'Late Pallava Empire|Chalukya Dynasty', { k: 'fan', s: 2 }),
					b('Rashtrakuta dynasty', 753, 982, '#d07a3a', 'Rashtrakuta Dynasty', { lane: -8 }),
					b('Chola Empire', 848, 1279, '#a0302a', 'Chola Empire', { lane: 8 }),
					b('Vijayanagara Empire', 1336, 1646, '#c05a3a', 'Vijayanagara Empire', { lane: 6 }),
					b('Bahmani, then Deccan sultanates', 1347, 1687, '#2a7a4a', 'Bahmani Sultanate|Bijapur Sultanate|Golconda Sultanate|Ahmadnagar Sultanate', { lane: -8 }),
					b('Mughal Deccan, Mysore, Marathas', 1687, 1799, '#1a8a5a', 'Kingdom of Mysore|Hyderabad State', { k: 'fan', s: 3 }),
					p('British India', 1799, 1947, BRIT, 'British Raj'),
					b('India, Sri Lanka', 1947, 2024, '#e08a2a', 'Sri Lanka', { km: 700 })
				]
			}
		]
	},
	{
		name: 'Southeast Asia',
		cols: [
			{
				id: 'indochina', name: 'Indochina', sub: 'Vietnam, Cambodia, Laos', flags: '🇻🇳🇰🇭🇱🇦', box: [100, 8.5, 110, 23.5], color: '#d0303a', new: true,
				bars: [
					b('Đông Sơn culture', -1000, 100, '#d0303a', null, { lane: 6 }),
					p('Chinese rule over the north', -111, 938, GOLD, 'Han Dynasty', { lane: 8 }),
					b('Funan', 50, 627, '#3a8a6a', 'Funan', { lane: -6 }),
					b('Chenla', 550, 802, '#3a8a6a', '(Chenla)|Land Chenla|Water Chenla', { lane: -6 }),
					b('Champa', 192, 1832, '#c07a3a', 120, { lane: 0 }),
					b('Khmer Empire', 802, 1431, '#2a7a5a', 'Khmer Empire', { lane: -8, glyph: '🛕' }),
					b('Đại Việt', 968, 1804, '#d0303a', 'Đại Việt', { lane: 10 }),
					b('Vietnam (Nguyễn)', 1802, 1887, '#d0303a', 'Nguyễn Dynasty'),
					p('French Indochina', 1887, 1954, '#4a6ae8', 'French Indochina'),
					b('North and South Vietnam, Cambodia, Laos', 1954, 1975, '#d0303a', 'Democratic Republic of Vietnam|Republic of Vietnam|Kingdom of Cambodia|Kingdom of Laos', { k: 'fan', s: 4 }),
					b('Vietnam, Cambodia, Laos', 1975, 2024, '#d0303a', 'Socialist Republic of Vietnam|Kingdom of Cambodia')
				]
			},
			{
				id: 'burma', name: 'Burma & Siam', sub: 'Myanmar, Thailand', flags: '🇲🇲🇹🇭', box: [92, 5.5, 106, 28.5], color: '#d0a030', new: true,
				bars: [
					b('Pyu city-states', -200, 1050, '#d0a030', null, { lane: -6 }),
					b('Dvaravati', 600, 1000, '#d0a030', null, { lane: 8 }),
					b('Pagan Kingdom', 849, 1297, '#c08a2a', 'Pagan Kingdom', { lane: -6 }),
					b('Sukhothai', 1238, 1438, '#3a6ac0', 'Sukhothai Kingdom', { lane: 10 }),
					b('Ayutthaya Kingdom', 1351, 1767, '#3a5ab0', 'Ayutthaya Kingdom', { lane: 10 }),
					b('Toungoo dynasty', 1510, 1752, '#c08a2a', 'Toungoo Dynasty', { lane: -8 }),
					b('Konbaung dynasty', 1752, 1885, '#c08a2a', 'Konbaung Dynasty', { lane: -8 }),
					b('Rattanakosin Siam, then Thailand', 1782, 2024, '#2a4ab0', 'Rattanakosin Kingdom|Kingdom of Thailand', { lane: 10 }),
					p('British Burma', 1885, 1948, BRIT, 'British Raj', { lane: -8 }),
					b('Myanmar', 1948, 2024, '#c08a2a', 'Burma|Union of Myanmar', { lane: -8 })
				]
			},
			{
				id: 'nusantara', name: 'Nusantara', sub: 'Indonesia, Malaysia, the Philippines', flags: '🇮🇩🇲🇾🇵🇭', box: [95, -11, 141, 21], color: '#c0303a', new: true,
				bars: [
					b('Austronesian settlement', -2000, 400, '#c0303a'),
					b('Srivijaya', 650, 1288, '#c07a2a', 'Srivijaya'),
					b('Mataram, Sailendra', 732, 1016, '#a05a2a', 'Mataram Kingdom', { lane: 10 }),
					b('Singhasari', 1222, 1292, '#c0303a', 100, { lane: 10 }),
					b('Majapahit', 1293, 1527, '#c0303a', 'Majapahit'),
					b('Malacca Sultanate', 1400, 1511, '#2a7a4a', 'Sultanate of Malacca', { lane: 12 }),
					b('Aceh, Mataram, Brunei sultanates', 1500, 1900, '#2a7a4a', 'Sultanate of Aceh|Mataram Sultanate|Sultanate of Brunei|Sultanate of Johor', { k: 'fan', s: 4, lane: -6 }),
					b('Spanish Philippines', 1565, 1898, SPA, 300, { lane: 14 }),
					p('Dutch East India Company', 1602, 1799, DUTCH, 'Dutch East India Company', { lane: 6 }),
					b('Dutch East Indies', 1800, 1949, DUTCH, 'Dutch East Indies'),
					b('Indonesia, Malaysia, the Philippines', 1945, 2024, '#c0303a', 'Republic of Indonesia|Malaysia|Republic of the Philippines')
				]
			}
		]
	}
];

export const COLUMNS = GROUPS.flatMap((g) => g.cols);

/** Arrows from one column to another: a conquest, a colony, a raid. [from, to, year, name, color, dashed?] */
/** @type {[string, string, number, string, string, boolean?][]} */
export const LINKS = [
	// China and the Pacific
	['china', 'korea', -108, 'Han commanderies', GOLD],
	['china', 'korea', 244, 'Wei', GOLD],
	['china', 'korea', 660, 'Tang', GOLD],
	['japan', 'korea', 661, 'Saimei', JAPR],
	['manchuria', 'china', 1127, 'Jurchen', QING],
	['mongolia', 'china', 1234, 'Mongol', MONG],
	['mongolia', 'tibet', 1240, 'Mongol', MONG],
	['mongolia', 'korea', 1259, 'Mongol', MONG],
	['china', 'japan', 1274, 'Kub', YUAN],
	['japan', 'korea', 1592, 'Hideyoshi', JAPR],
	['manchuria', 'korea', 1627, 'Nurhaci', QING],
	['manchuria', 'mongolia', 1635, 'Manchu', QING],
	['manchuria', 'china', 1644, 'Manchu', QING],
	['china', 'tibet', 1720, 'Qing', QING],
	['china', 'taiwan', 1683, 'Qing', QING],
	['japan', 'korea', 1910, 'Empire of Japan', JAPR],
	['japan', 'china', 1937, 'Showa', JAPR],
	['china', 'tibet', 1950, 'PRC', GOLD],
	['china', 'taiwan', 1949, 'ROC', '#2a4ab8'],
	['america', 'japan', 1945, 'Macarthur', '#e04a8a'],
	// The New World
	['iberia', 'centralam', 1519, 'Cortés', SPA],
	['iberia', 'southam', 1532, 'Pizarro', SPA],
	['britain', 'america', 1607, 'Smith', BRIT, true],
	['france', 'canada', 1608, 'Champlain', FRA],
	['britain', 'canada', 1763, 'Paris', BRIT],
	['britain', 'australasia', 1770, 'Cook', BRIT, true],
	// Europe and the Mediterranean
	['levant', 'iberia', -1100, 'Phoenicians', CAR, true],
	['levant', 'maghreb', -814, 'Phoenicians', CAR, true],
	['greece', 'italy', -734, 'Syracuse', HEL, true],
	['greece', 'maghreb', -631, 'Cyrene', HEL, true],
	['greece', 'france', -600, 'Massalia', HEL, true],
	['greece', 'italy', -600, 'Neapolis', HEL, true],
	['persia', 'greece', -480, 'Xerxes', ACH],
	['greece', 'persia', -334, 'Alexander', HEL],
	['maghreb', 'iberia', -237, 'Africanus', CAR],
	['maghreb', 'italy', -218, 'Hannibal', CAR],
	['italy', 'iberia', -206, 'Africanus', ROM],
	['italy', 'maghreb', -146, 'Aemilianus', ROM],
	['italy', 'greece', -146, 'Mummius', ROM],
	['italy', 'france', -58, 'Caesar', ROM],
	['italy', 'britain', 43, 'Agricola', ROM],
	['anatolia', 'levant', -63, 'Pompey', ROM],
	['levant', 'egypt', -30, 'Octavian', ROM],
	['greece', 'maghreb', 533, 'Belisarius', BYZ],
	['greece', 'italy', 535, 'Belisarius', BYZ],
	['arabia', 'levant', 634, 'Islam', RASH],
	['arabia', 'egypt', 641, 'Islam', RASH],
	['arabia', 'persia', 651, 'Islam', RASH],
	['arabia', 'maghreb', 698, 'Islam', UMA],
	['maghreb', 'iberia', 711, 'Islam', UMA],
	['iberia', 'france', 732, 'Al-Andalus', UMA],
	['france', 'britain', 1066, 'William', FRA],
	['mongolia', 'mesopotamia', 1258, 'Hulegu', MONG],
	['anatolia', 'greece', 1453, 'Mehmed', '#c0185a'],
	['anatolia', 'egypt', 1517, 'Selim', '#c0185a'],
	['france', 'britain', 1805, 'Napoleon', FRA],
	['france', 'maghreb', 1830, 'Algiers', FRA],
	['britain', 'egypt', 1882, 'Britain', BRIT],
	['britain', 'mesopotamia', 1917, 'Britain', BRIT],
	['britain', 'levant', 1917, 'Allenby', BRIT],
	// The ancient Near East
	['egypt', 'levant', -1457, 'Thutmose III', EGY],
	['egypt', 'anatolia', -1274, 'Rameses II', EGY],
	['egypt', 'levant', -1180, 'Rameses III', EGY],
	['anatolia', 'mesopotamia', -1595, 'Mursili I', '#7a2a2a'],
	['mesopotamia', 'levant', -722, 'Sargon II', ASY],
	['mesopotamia', 'egypt', -671, 'Esarhaddon', ASY],
	['mesopotamia', 'levant', -587, 'Nebuchadnezzar', BAB],
	['persia', 'mesopotamia', -539, 'Cyrus', ACH],
	['persia', 'anatolia', -546, 'Cyrus', ACH],
	['persia', 'egypt', -525, 'Darius', ACH],
	// The new columns
	['steppe', 'balkans', 447, 'Attila', '#6a5a4a'],
	['mongolia', 'russia', 1237, 'Batu', MONG],
	['mongolia', 'transoxiana', 1220, 'Genghis', MONG],
	['transoxiana', 'hindustan', 1398, 'Timur', '#2a7a9a'],
	['transoxiana', 'hindustan', 1526, 'Babur', '#1a8a5a'],
	['greece', 'hindustan', -326, 'Alexander', HEL],
	['anatolia', 'balkans', 1396, 'Bayezid', OTT],
	['russia', 'steppe', 1847, 'Russia', RUS],
	['russia', 'transoxiana', 1867, 'Russia', RUS],
	['britain', 'hindustan', 1757, 'Clive', BRIT],
	['britain', 'burma', 1885, 'Britain', BRIT],
	['france', 'indochina', 1887, 'France', FRA],
	['britain', 'southafrica', 1806, 'Britain', BRIT],
	['egypt', 'nubia', -1500, 'Thutmose I', EGY],
	['nubia', 'egypt', -747, 'Piye', '#d04a3a'],
	['hindustan', 'nusantara', 1025, 'Rajendra', '#a0302a'],
	['china', 'indochina', -111, 'Han', GOLD],
	['iberia', 'nusantara', 1565, 'Legazpi', SPA],
	['france', 'sahel', 1890, 'France', FRA],
	['maghreb', 'sahel', 1591, 'Morocco', '#2a4a34']
];

/** Shaded bands: one realm's reach across columns in an era. [from col, to col, from year, to year, color, name] */
/** @type {[string, string, number, number, string, string][]} */
export const BANDS = [
	['tarim', 'china', -121, 220, GOLD, 'Han'],
	['tarim', 'china', 640, 790, GOLD, 'Tang'],
	['tibet', 'korea', 1271, 1368, YUAN, 'Yuan'],
	['tarim', 'japan', 1368, 1500, GOLD, 'Ming'],
	['tibet', 'mongolia', 1691, 1800, QING, 'Qing'],
	['anatolia', 'persia', -1550, -1300, '#3a2a8a', 'Egyptian Empire'],
	['greece', 'transoxiana', -550, -330, '#2a3a5a', 'Achaemenid'],
	['greece', 'hindustan', -330, -150, '#3a3a4a', 'Hellenistic'],
	['britain', 'mesopotamia', 30, 400, '#5a1a4a', 'Roman Empire'],
	['maghreb', 'greece', 533, 568, '#5a2a5a', 'Justinian'],
	['iberia', 'persia', 711, 750, '#1a4a2a', 'Umayyad'],
	['tarim', 'russia', 1240, 1340, MONG, 'Mongol Empire'],
	['southam', 'iberia', 1550, 1650, '#7a5a1a', 'Spanish Empire'],
	['australasia', 'hindustan', 1815, 1914, '#6a1a2a', 'British Empire'],
	['balkans', 'arabia', 1520, 1700, '#4a1a1a', 'Ottoman Empire']
];

/** The dynasty rail down the left side: China's eras, with how long each lasted. [from, to, name] */
/** @type {[number, number, string, string?][]} */
export const RAIL = [
	[-1046, -771, 'Western Zhou'],
	[-770, -221, 'Spring Autumn Warring States', 'pink'],
	[-221, 220, 'Qin Han'],
	[220, 589, 'Wei Jin Northern Southern Dynasties', 'pink'],
	[581, 1127, 'Sui Tang Song'],
	[1127, 1279, 'Jin Song', 'pink'],
	[1271, 1912, 'Yuan Ming Qing'],
	[1912, 1949, 'Warlords', 'pink']
];
/** Big words on the left rail, where the image put them. */
export const RAIL_WORDS = [
	[0, 'Imperial'],
	[-1500, 'Ancient']
];

/** The periods down the right side, with the big ones in capitals. [from, to, name, big?] */
/** @type {[number, number, string, boolean?][]} */
export const PERIODS = [
	[-2900, -2334, 'Early Dynastic Societies'],
	[-2334, -2004, 'Early Dynastic Societies'],
	[-2055, -1650, 'Middle Kingdom'],
	[-1550, -1069, 'Egyptian Empire', true],
	[-1100, -750, 'Greek Dark Ages'],
	[-480, -323, 'Classical Greece'],
	[-323, -31, 'Hellenistic Period'],
	[-27, 476, 'Roman Empire', true],
	[476, 800, 'Dark Ages'],
	[786, 1258, 'Islamic Golden Age'],
	[1400, 1600, 'Italian Renaissance'],
	[1607, 1997, 'British Empire', true]
];

/** The phases of Rome and of Britain, beside their rulers. [from, to, name] */
/** @type {[number, number, string][]} */
export const PHASES = [
	[-133, -27, 'Revolution'],
	[96, 180, 'Pinnacle'],
	[235, 284, 'Crisis'],
	[284, 337, 'Reform'],
	[395, 476, 'Decline'],
	[1642, 1688, 'Revolution'],
	[1815, 1914, 'Pinnacle'],
	[1914, 1945, 'Crisis'],
	[1945, 1979, 'Reform'],
	[1979, 2024, 'Decline']
];

/** The ages, in big type at the far right, and what made each. [year, name, peoples] */
/** @type {[number, string, string[]][]} */
export const AGES = [
	[-3000, 'Ancient', ['Egypt', 'Hittite', 'Assyria', 'Babylon', 'Sumer', 'Kush']],
	[-800, 'Classical', ['Rome', 'Greece', 'Carthage', 'Babylon', 'Persia']],
	[500, 'Modern', ['Britain', 'France', 'Spain', 'Italy', 'Islam', 'America']]
];

/**
 * Rulers and figures, with the dates of their reigns from the record. The image had five
 * wrong: Narmer had Djoser's dates, Gilgamesh had Sargon's, Hannibal had Alexander's,
 * Justinian I read "527–565 BC", and Descartes was put at 1613. [from, to, name, fixed?]
 * @type {[number, number, string, string?][]}
 */
export const PEOPLE = [
	[-3100, -3050, 'Narmer', 'The image gave Djoser’s dates.'],
	[-2700, -2650, 'Gilgamesh*', 'Half legend; the image gave Sargon’s dates.'],
	[-2670, -2650, 'Djoser'],
	[-2334, -2279, 'Sargon'],
	[-2112, -2094, 'Ur-Nammu'],
	[-1934, -1924, 'Lipit-Ishtar'],
	[-1792, -1750, 'Hammurabi'],
	[-1550, -1525, 'Ahmose I'],
	[-1479, -1425, 'Thutmose III'],
	[-1388, -1351, 'Amenhotep III'],
	[-1279, -1213, 'Rameses II'],
	[-1186, -1155, 'Rameses III'],
	[-1010, -970, 'David'],
	[-970, -931, 'Solomon'],
	[-814, -760, 'Dido'],
	[-753, -716, 'Romulus'],
	[-534, -509, 'Tarquin'],
	[-460, -458, 'Cincinnatus'],
	[-359, -336, 'Philip II'],
	[-336, -323, 'Alexander III'],
	[-247, -183, 'Hannibal', 'The image gave Alexander’s dates.'],
	[-49, -44, 'Caesar'],
	[-27, 14, 'Augustus'],
	[98, 117, 'Trajan'],
	[161, 180, 'Marcus Aurelius'],
	[284, 305, 'Diocletian'],
	[306, 337, 'Constantine I'],
	[379, 395, 'Theodosius I'],
	[527, 565, 'Justinian I', 'The image read “527–565 BC”.'],
	[610, 632, 'Muhammad'],
	[768, 814, 'Charlemagne'],
	[871, 899, 'Alfred'],
	[962, 973, 'Otto I'],
	[1189, 1199, 'Richard I'],
	[1199, 1216, 'John'],
	[1509, 1547, 'Henry VIII'],
	[1558, 1603, 'Elizabeth I'],
	[1760, 1820, 'George III'],
	[1799, 1815, 'Napoleon I'],
	[1837, 1901, 'Victoria'],
	[1910, 1936, 'George V'],
	[1940, 1945, 'Churchill'],
	[1997, 2007, 'Blair'],
	[2017, 2021, 'Trump']
];

/** Turning points, on the left of the rulers. [year, name, shown year?, color] */
/** @type {[number, string, string | null, string][]} */
export const EVENTS = [
	[-2900, 'Fall of Uruk', null, '#fff'],
	[-2334, 'Ancient', null, '#f0c020'],
	[-2004, 'Fall of Ur', null, '#fff'],
	[-1600, 'Abraham', '1600 BC', '#fff'],
	[-1177, 'Bronze Age Collapse', '1177 BC', '#fff'],
	[-1010, 'David', '1010 BC', '#fff'],
	[-539, 'Fall of Babylon', null, '#fff'],
	[-480, 'Classical Greece', null, '#5ad0e0'],
	[33, 'Jesus Christ', '33', '#fff'],
	[330, 'East/West', '330–395', '#fff'],
	[476, 'Fall of Western Rome', '476', '#fff'],
	[632, 'Muhammad', '632', '#fff'],
	[786, 'Islamic Golden Age', null, '#5ad0e0'],
	[1400, 'Renaissance', null, '#5ad0e0'],
	[1453, 'Fall of Constantinople', '1453', '#fff'],
	[1637, 'Descartes', '1637', '#fff'],
	[1945, 'US / EU', '1945–1991', '#fff'],
	[2024, 'Fall of Europe', null, '#fff']
];

/** Dashed lines across the whole chart, at the turns the image marked. [year, color] */
/** @type {[number, string][]} */
export const LINES = [
	[-2900, '#e03030'],
	[-2070, '#e03030'],
	[-1177, '#e03030'],
	[-539, '#e07a20'],
	[476, '#e03030'],
	[1453, '#e07a20'],
	[2024, '#a02030']
];

/** Labels with no bar of their own. [column, year, text] */
/** @type {[string, number, string][]} */
export const NOTES = [
	['china', 1880, 'Century of Humiliation'],
	['greece', -1177, 'Sea Peoples'],
	['greece', -560, 'Athens Sparta Thebes Macedon'],
	['france', 410, 'Angles Saxons Jutes Franks Goths'],
	['levant', -1100, 'Judges'],
	['china', 245, '3 Kingdoms'],
	['china', 500, 'Northern Southern Dynasties']
];

export const RANGE = { from: -3300, to: 2100 };
