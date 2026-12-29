import { compareAtlas, createAtlas } from '../atlas.js';
import { FRAME } from './frame.js';
import * as GEO from './geo.js';

/**
 * China from the Qing capture of Beijing (1644) to today: the Qing empire at its height, the
 * lands lost to Russia, Britain and Japan, the Republic, and the People's Republic. Holdings are
 * simplified to the year a region changed hands. '?' marks a protectorate, a puppet state or an
 * occupation; '!' marks ground one state holds and another claims, drawn striped.
 */

/** @typedef {import('../atlas.js').Hold} Hold */

/**
 * @param {string} id @param {string} name @param {number} lon @param {number} lat
 * @param {Hold[]} h @param {number} [r] reach in map units
 * @returns {import('../atlas.js').SiteDef}
 */
const site = (id, name, lon, lat, h, r) => ({ id, name, lon, lat, h, ...(r ? { r } : {}) });

// China proper.
/** The north, Qing from 1644; occupied by Japan from 1937. @type {Hold[]} */
const NORTH = [[-999, 'china'], [1937, 'japan', '?'], [1945, 'china']];
/** Untouched by the Japanese army. @type {Hold[]} */
const INTERIOR = [[-999, 'china']];
/** The northwest, Qing from the 1640s and never occupied. @type {Hold[]} */
const NORTHWEST = [[-999, null], [1645, 'china']];
/** The Yangtze, taken by Japan in 1937–38. @type {Hold[]} */
const YANGTZE = [[-999, null], [1645, 'china'], [1938, 'japan', '?'], [1945, 'china']];
/** Nanjing and the lower Yangtze: the Taiping capital, then Japan’s. @type {Hold[]} */
const JIANGNAN = [[-999, null], [1645, 'china'], [1853, 'china', '?'], [1864, 'china'], [1937, 'japan', '?'], [1945, 'china']];
/** The south held out for the Ming until the 1650s. @type {Hold[]} */
const SOUTH = [[-999, 'ming'], [1650, 'china'], [1938, 'japan', '?'], [1945, 'china']];
/** @type {Hold[]} */
const SOUTH_INLAND = [[-999, 'ming'], [1659, 'china']];
/** Reached by Japan's last offensive, Ichi-go, in 1944. @type {Hold[]} */
const ICHIGO = [[-999, 'ming'], [1650, 'china'], [1944, 'japan', '?'], [1945, 'china']];
/** @type {Hold[]} */
const FUJIAN = [[-999, 'ming'], [1655, 'china']];

// Manchuria, the Qing homeland.
/** Manchukuo, Japan's puppet state, from 1932. @type {Hold[]} */
const MANCHURIA = [[-999, 'china'], [1932, 'japan', '?'], [1945, 'china']];
/** North of the Amur: Qing by the Treaty of Nerchinsk, Russian by the Treaty of Aigun. @type {Hold[]} */
const AMUR = [[-999, 'china'], [1858, 'russia']];
/** East of the Ussuri: Russian by the Convention of Peking. @type {Hold[]} */
const USSURI = [[-999, 'china'], [1860, 'russia']];
/** @type {Hold[]} */
const RUSSIA = [[-999, 'russia']];

// Mongolia.
/** Inner Mongolia, Qing since before 1644. @type {Hold[]} */
const INNER = [[-999, 'china'], [1937, 'japan', '?'], [1945, 'china']];
/** @type {Hold[]} */
const JEHOL = [[-999, 'china'], [1933, 'japan', '?'], [1945, 'china']];
/** Outer Mongolia: the Khalkha submit in 1691, break away in 1911, and go for good in 1921. @type {Hold[]} */
const KHALKHA = [[-999, 'mongolia'], [1691, 'china'], [1911, 'mongolia'], [1919, 'china'], [1921, 'mongolia']];
/** The west of Outer Mongolia, Dzungar ground until 1757. @type {Hold[]} */
const KOBDO = [[-999, 'dzungar'], [1757, 'china'], [1911, 'mongolia'], [1919, 'china'], [1921, 'mongolia']];
/** Tuva: a Russian protectorate from 1914, annexed in 1944. @type {Hold[]} */
const TUVA = [[-999, 'dzungar'], [1757, 'china'], [1914, 'russia', '?'], [1944, 'russia']];

// The west.
/** Dzungaria, conquered in 1757. @type {Hold[]} */
const DZUNGARIA = [[-999, 'dzungar'], [1757, 'china']];
/** Ili: occupied by Russia from 1871 to 1881. @type {Hold[]} */
const ILI = [[-999, 'dzungar'], [1757, 'china'], [1871, 'russia', '?'], [1881, 'china']];
/** Lake Balkhash and Zaysan: given up by the Protocol of Tarbagatai. @type {Hold[]} */
const BALKHASH = [[-999, 'dzungar'], [1757, 'china'], [1864, 'russia']];
/** Kashgaria: Qing from 1759, Yaqub Beg's from 1865, Qing again from 1877. @type {Hold[]} */
const KASHGARIA = [[-999, 'dzungar', '?'], [1759, 'china'], [1865, 'yettishar'], [1877, 'china']];
/** @type {Hold[]} */
const EAST_TURKESTAN = [[-999, null], [1697, 'china', '?'], [1757, 'china'], [1865, 'yettishar'], [1877, 'china']];

// Tibet and Qinghai.
/** Tibet: a Qing protectorate from 1720, on its own from 1912, taken in 1950–51. @type {Hold[]} */
const TIBET = [[-999, 'tibet'], [1720, 'china', '?'], [1912, 'tibet'], [1951, 'china']];
/** Kham, where the Republic held the east and Tibet the west. @type {Hold[]} */
const KHAM = [[-999, 'tibet'], [1720, 'china', '?'], [1912, 'tibet'], [1950, 'china']];
/** Qinghai, taken from the Khoshut Mongols in 1724. @type {Hold[]} */
const QINGHAI = [[-999, 'tibet', '?'], [1724, 'china']];

// The coast and the islands.
/** Taiwan: Koxinga's from 1662, Qing from 1683, Japanese from 1895, the Republic's from 1945. @type {Hold[]} */
const TAIWAN = [[-999, null], [1662, 'ming'], [1683, 'china'], [1895, 'japan'], [1945, 'china'], [1949, 'taiwan', '!']];
/** @type {Hold[]} */
const KOREA = [[-999, null], [1905, 'japan', '?'], [1910, 'japan'], [1945, null]];
/** @type {Hold[]} */
const JAPAN = [[-999, 'japan']];
/** @type {Hold[]} */
const INDOCHINA = [[-999, null], [1884, 'europe'], [1945, 'japan', '?'], [1946, 'europe'], [1954, null]];
/** @type {Hold[]} */
const BURMA = [[-999, null], [1885, 'europe'], [1942, 'japan', '?'], [1945, 'europe'], [1948, null]];
/** @type {Hold[]} */
const PHILIPPINES = [[-999, 'europe'], [1898, 'usa'], [1942, 'japan', '?'], [1945, 'usa'], [1946, null]];

const SITES = [
	// China proper
	site('beijing', 'Beijing', 116.4, 39.9, NORTH),
	site('tianjin', 'Tianjin', 117.2, 39.1, NORTH),
	site('baoding', 'Baoding', 115.5, 38.9, NORTH),
	site('shijiazhuang', 'Zhengding', 114.5, 38.05, NORTH),
	site('taiyuan', 'Taiyuan', 112.55, 37.87, NORTH),
	site('datong', 'Datong', 113.3, 40.08, NORTH),
	site('jinan', 'Jinan', 117.0, 36.67, NORTH),
	site('linyi', 'Yizhou', 118.35, 35.05, NORTH),
	site('qingdao', 'Qingdao', 120.38, 36.07, [[-999, 'china'], [1898, 'europe'], [1914, 'japan'], [1922, 'china'], [1938, 'japan', '?'], [1945, 'china']], 22),
	site('weihai', 'Weihaiwei', 122.1, 37.5, [[-999, 'china'], [1898, 'europe'], [1930, 'china'], [1938, 'japan', '?'], [1945, 'china']], 22),
	site('kaifeng', 'Kaifeng', 114.3, 34.8, NORTH),
	site('luoyang', 'Luoyang', 112.45, 34.62, INTERIOR),
	site('nanyang', 'Nanyang', 112.53, 33.0, INTERIOR),
	site('xian', 'Xi’an', 108.94, 34.34, NORTHWEST),
	site('yanan', 'Yan’an', 109.49, 36.6, NORTHWEST),
	site('yulin', 'Yulin', 109.73, 38.29, NORTHWEST),
	site('hanzhong', 'Hanzhong', 107.02, 33.07, NORTHWEST),
	site('lanzhou', 'Lanzhou', 103.83, 36.06, NORTHWEST),
	site('tianshui', 'Gongchang', 105.0, 34.6, NORTHWEST),
	site('yinchuan', 'Ningxia', 106.27, 38.47, NORTHWEST),
	site('wuwei', 'Liangzhou', 102.64, 37.93, NORTHWEST),
	site('zhangye', 'Ganzhou', 100.45, 38.93, NORTHWEST),
	site('jiuquan', 'Suzhou', 98.5, 39.73, NORTHWEST),
	site('dunhuang', 'Dunhuang', 94.66, 40.14, NORTHWEST, 60),
	site('nanjing', 'Nanjing', 118.78, 32.06, JIANGNAN),
	site('suzhou', 'Suzhou', 120.6, 31.3, JIANGNAN),
	site('shanghai', 'Shanghai', 121.47, 31.23, [[-999, null], [1645, 'china'], [1937, 'japan', '?'], [1945, 'china']], 28),
	site('hangzhou', 'Hangzhou', 120.15, 30.27, JIANGNAN),
	site('ningbo', 'Ningbo', 121.55, 29.87, YANGTZE),
	site('wenzhou', 'Wenzhou', 120.67, 28.0, FUJIAN),
	site('xuzhou', 'Xuzhou', 117.18, 34.26, YANGTZE),
	site('hefei', 'Luzhou', 117.27, 31.86, YANGTZE),
	site('anqing', 'Anqing', 117.05, 30.52, JIANGNAN),
	site('wuhan', 'Wuhan', 114.3, 30.6, YANGTZE),
	site('yichang', 'Yichang', 111.29, 30.69, YANGTZE),
	site('xiangyang', 'Xiangyang', 112.14, 32.04, INTERIOR),
	site('changsha', 'Changsha', 112.94, 28.23, ICHIGO),
	site('hengyang', 'Hengyang', 112.6, 26.9, ICHIGO),
	site('nanchang', 'Nanchang', 115.86, 28.68, YANGTZE),
	site('ganzhou', 'Ganzhou', 114.93, 25.83, SOUTH_INLAND),
	site('jingdezhen', 'Raozhou', 117.2, 29.3, INTERIOR),
	site('fuzhou', 'Fuzhou', 119.3, 26.08, FUJIAN),
	site('xiamen', 'Amoy', 118.09, 24.48, FUJIAN),
	site('nanping', 'Yanping', 118.17, 26.64, FUJIAN),
	site('guangzhou', 'Canton', 113.26, 23.13, SOUTH),
	site('shantou', 'Chaozhou', 116.62, 23.65, SOUTH),
	site('shaoguan', 'Shaozhou', 113.6, 24.8, SOUTH_INLAND),
	site('hongkong', 'Hong Kong', 114.17, 22.3, [[-999, 'china'], [1842, 'europe'], [1941, 'japan'], [1945, 'europe'], [1997, 'china']], 12),
	site('macau', 'Macau', 113.55, 22.19, [[-999, 'europe', '?'], [1887, 'europe'], [1999, 'china']], 10),
	site('zhanjiang', 'Guangzhouwan', 110.36, 21.27, [[-999, 'ming'], [1650, 'china'], [1898, 'europe'], [1943, 'japan', '?'], [1945, 'china']], 22),
	site('nanning', 'Nanning', 108.37, 22.82, ICHIGO),
	site('guilin', 'Guilin', 110.29, 25.27, ICHIGO),
	site('liuzhou', 'Liuzhou', 109.41, 24.33, ICHIGO),
	site('baise', 'Baise', 106.62, 23.9, SOUTH_INLAND),
	site('guiyang', 'Guiyang', 106.71, 26.58, SOUTH_INLAND),
	site('zunyi', 'Zunyi', 106.93, 27.73, SOUTH_INLAND),
	site('kunming', 'Kunming', 102.83, 24.88, SOUTH_INLAND),
	site('dali', 'Dali', 100.23, 25.6, SOUTH_INLAND),
	site('simao', 'Simao', 100.97, 22.78, SOUTH_INLAND),
	site('lijiang', 'Lijiang', 100.23, 26.87, SOUTH_INLAND),
	site('chengdu', 'Chengdu', 104.07, 30.67, [[-999, null], [1647, 'china']]),
	site('chongqing', 'Chongqing', 106.55, 29.56, [[-999, null], [1647, 'china']]),
	site('nanchong', 'Shunqing', 106.08, 30.8, [[-999, null], [1647, 'china']]),
	site('yibin', 'Xuzhou', 104.64, 28.76, [[-999, null], [1647, 'china']]),
	site('xichang', 'Ningyuan', 102.27, 27.9, [[-999, null], [1659, 'china']]),
	site('haikou', 'Qiongzhou', 110.35, 20.02, [[-999, 'ming'], [1650, 'china'], [1939, 'japan', '?'], [1945, 'china'], [1949, 'taiwan'], [1950, 'china']], 30),
	site('sanya', 'Yazhou', 109.5, 18.3, [[-999, 'ming'], [1650, 'china'], [1939, 'japan', '?'], [1945, 'china'], [1949, 'taiwan'], [1950, 'china']], 30),
	// Manchuria
	site('shenyang', 'Mukden', 123.43, 41.8, MANCHURIA),
	site('jinzhou', 'Jinzhou', 121.13, 41.1, MANCHURIA),
	site('dalian', 'Port Arthur', 121.6, 38.92, [[-999, 'china'], [1898, 'russia'], [1905, 'japan'], [1945, 'russia', '?'], [1955, 'china']], 20),
	site('dandong', 'Andong', 124.38, 40.13, MANCHURIA),
	site('jilin', 'Jilin', 126.55, 43.84, MANCHURIA),
	site('changchun', 'Changchun', 125.32, 43.82, MANCHURIA),
	site('yanji', 'Yanji', 129.5, 42.9, MANCHURIA),
	site('harbin', 'Harbin', 126.63, 45.75, MANCHURIA),
	site('mudanjiang', 'Ningguta', 129.6, 44.58, MANCHURIA),
	site('jiamusi', 'Sanxing', 130.35, 46.8, MANCHURIA),
	site('qiqihar', 'Qiqihar', 123.95, 47.35, MANCHURIA),
	site('heihe', 'Aigun', 127.4, 49.9, MANCHURIA),
	site('mohe', 'Mohe', 122.5, 52.9, MANCHURIA),
	site('hulin', 'Hulin', 133.0, 45.8, MANCHURIA),
	// Outer Manchuria
	site('zeya', 'Zeya', 127.27, 53.73, AMUR),
	site('blagoveshchensk', 'Blagoveshchensk', 128.2, 51.3, AMUR),
	site('svobodny', 'Bureya', 131.0, 50.5, AMUR),
	site('tynda', 'Tynda', 124.7, 55.15, AMUR),
	site('komsomolsk', 'Komsomolsk', 137.0, 50.55, AMUR),
	site('nikolayevsk', 'Nikolayevsk', 140.7, 53.1, AMUR),
	site('udskoy', 'Uda', 134.4, 54.6, AMUR),
	site('khabarovsk', 'Khabarovsk', 135.07, 48.48, USSURI),
	site('ussuriysk', 'Ussuriysk', 131.95, 43.8, USSURI),
	site('vladivostok', 'Vladivostok', 131.9, 43.12, USSURI),
	site('bikin', 'Bikin', 134.3, 46.8, USSURI),
	site('sikhote', 'Sikhote-Alin', 137.6, 46.3, USSURI),
	site('olga', 'Olga', 135.3, 43.75, USSURI),
	site('sovgavan', 'Sovetskaya Gavan', 140.25, 48.97, USSURI),
	// Siberia and the steppe
	site('irkutsk', 'Irkutsk', 104.3, 52.3, RUSSIA),
	site('ulanude', 'Verkhneudinsk', 107.6, 51.8, RUSSIA),
	site('chita', 'Chita', 113.5, 52.03, RUSSIA),
	site('nerchinsk', 'Nerchinsk', 116.6, 51.98, RUSSIA),
	site('bratsk', 'Bratsk', 101.6, 56.1, RUSSIA),
	site('krasnoyarsk', 'Krasnoyarsk', 92.9, 56.0, RUSSIA),
	site('abakan', 'Abakan', 91.4, 53.7, RUSSIA),
	site('barnaul', 'Barnaul', 83.8, 53.35, RUSSIA),
	site('semey', 'Semipalatinsk', 80.25, 50.4, RUSSIA),
	site('pavlodar', 'Pavlodar', 76.95, 52.3, RUSSIA),
	site('karaganda', 'Karkaraly', 75.5, 49.4, [[-999, null], [1824, 'russia']]),
	site('almaty', 'Verny', 76.9, 43.25, [[-999, null], [1854, 'russia']]),
	site('bishkek', 'Pishpek', 74.6, 42.87, [[-999, null], [1862, 'russia']]),
	site('balkhash', 'Balkhash', 74.98, 46.85, [[-999, null], [1847, 'russia']]),
	site('zaysan', 'Zaysan', 84.87, 47.47, BALKHASH),
	site('lepsinsk', 'Lepsinsk', 80.6, 45.55, BALKHASH),
	site('taldykorgan', 'Kopal', 78.4, 44.95, BALKHASH),
	site('karakol', 'Issyk-Kul', 78.4, 42.48, BALKHASH),
	site('naryn', 'Naryn', 75.98, 41.43, [[-999, null], [1876, 'russia']]),
	// Mongolia
	site('urga', 'Urga', 106.92, 47.92, KHALKHA),
	site('erdenet', 'Bulgan', 104.0, 49.0, KHALKHA),
	site('kiakhta', 'Kyakhta', 106.2, 50.2, KHALKHA),
	site('choibalsan', 'Kherlen', 114.5, 48.07, KHALKHA),
	site('baruun', 'Baruun-Urt', 113.3, 46.7, KHALKHA),
	site('dalanzadgad', 'Gobi', 104.4, 43.6, KHALKHA, 60),
	site('mandalgovi', 'Mandalgovi', 106.27, 45.76, KHALKHA),
	site('arvaikheer', 'Arvaikheer', 102.78, 46.27, KHALKHA),
	site('uliastai', 'Uliastai', 96.83, 47.73, KHALKHA),
	site('murun', 'Mörön', 100.15, 49.64, KHALKHA),
	site('kobdo', 'Kobdo', 91.64, 48.0, KOBDO),
	site('altai', 'Altai', 96.25, 46.37, KOBDO),
	site('ulaangom', 'Ulaangom', 92.07, 49.98, KOBDO),
	site('kyzyl', 'Tannu Uriankhai', 94.45, 51.72, TUVA),
	site('tuva-w', 'Tuva', 91.0, 50.8, TUVA),
	site('hohhot', 'Guihua', 111.67, 40.82, INNER),
	site('baotou', 'Baotou', 109.84, 40.66, INNER),
	site('ordos', 'Ordos', 108.0, 39.4, INNER),
	site('alxa', 'Alxa', 105.0, 39.9, INNER, 60),
	site('ejin', 'Ejin', 101.06, 41.96, INNER, 60),
	site('erenhot', 'Sonid', 112.0, 43.6, INNER),
	site('xilinhot', 'Xilingol', 116.1, 43.95, INNER),
	site('chifeng', 'Chifeng', 118.9, 42.27, JEHOL),
	site('chengde', 'Jehol', 117.93, 40.97, JEHOL),
	site('tongliao', 'Tongliao', 122.25, 43.65, MANCHURIA),
	site('ulanhot', 'Ulanhot', 122.05, 46.08, MANCHURIA),
	site('hailar', 'Hailar', 119.7, 49.2, MANCHURIA),
	site('manzhouli', 'Manzhouli', 117.4, 49.6, MANCHURIA),
	// Xinjiang
	site('urumqi', 'Ürümqi', 87.62, 43.82, DZUNGARIA),
	site('ili', 'Ili', 81.32, 43.92, ILI),
	site('khorgos-w', 'Upper Ili', 79.6, 43.4, [[-999, 'dzungar'], [1757, 'china'], [1871, 'russia', '?'], [1881, 'russia']]),
	site('tacheng', 'Tarbagatai', 82.98, 46.75, DZUNGARIA),
	site('altay', 'Altay', 88.13, 47.85, DZUNGARIA),
	site('karamay', 'Karamay', 84.9, 45.6, DZUNGARIA),
	site('bortala', 'Bortala', 82.07, 44.9, DZUNGARIA),
	site('hami', 'Hami', 93.51, 42.82, EAST_TURKESTAN),
	site('turpan', 'Turpan', 89.19, 42.95, EAST_TURKESTAN),
	site('korla', 'Karashahr', 86.15, 41.73, KASHGARIA),
	site('kucha', 'Kucha', 82.96, 41.72, KASHGARIA),
	site('aksu', 'Aksu', 80.26, 41.17, KASHGARIA),
	site('kashgar', 'Kashgar', 75.99, 39.47, KASHGARIA),
	site('yarkand', 'Yarkand', 77.24, 38.42, KASHGARIA),
	site('khotan', 'Khotan', 79.92, 37.11, KASHGARIA),
	site('keriya', 'Keriya', 81.67, 36.85, KASHGARIA),
	site('charklik', 'Charklik', 88.17, 39.03, KASHGARIA, 70),
	site('taklamakan', 'Taklamakan', 83.5, 39.0, KASHGARIA, 70),
	site('lopnur', 'Lop Nur', 90.5, 40.5, EAST_TURKESTAN, 60),
	// Tibet and Qinghai
	site('lhasa', 'Lhasa', 91.11, 29.65, TIBET),
	site('shigatse', 'Shigatse', 88.88, 29.27, TIBET),
	site('gyantse', 'Gyantse', 89.6, 28.9, TIBET),
	site('nyingchi', 'Nyingchi', 94.36, 29.65, TIBET),
	site('nagqu', 'Nagqu', 92.05, 31.48, TIBET),
	site('changtang', 'Changtang', 87.0, 33.0, TIBET, 70),
	site('gertse', 'Gertse', 84.0, 32.2, TIBET, 60),
	site('ngari', 'Ngari', 80.1, 32.5, TIBET),
	site('saga', 'Saga', 85.23, 29.33, TIBET),
	site('chamdo', 'Chamdo', 97.17, 31.14, KHAM),
	site('batang', 'Batang', 99.1, 30.0, [[-999, 'tibet'], [1720, 'china']]),
	site('kangding', 'Dartsedo', 101.96, 30.05, [[-999, null], [1700, 'china']]),
	site('yushu', 'Jyekundo', 97.0, 33.0, QINGHAI),
	site('xining', 'Xining', 101.78, 36.62, [[-999, null], [1645, 'china']]),
	site('golmud', 'Tsaidam', 94.9, 36.4, QINGHAI, 60),
	site('maqen', 'Golog', 100.24, 34.47, QINGHAI),
	site('kokonor', 'Kokonor', 98.5, 37.4, QINGHAI),
	site('kunlun', 'Kunlun', 89.5, 35.6, TIBET, 70),
	site('aksaichin', 'Aksai Chin', 79.4, 35.2, [[-999, null], [1956, 'china', '!']], 40),
	// South Asia
	site('leh', 'Ladakh', 77.58, 34.16, [[-999, null], [1846, 'europe', '?'], [1947, 'india']]),
	site('srinagar', 'Kashmir', 74.8, 34.08, [[-999, null], [1846, 'europe', '?'], [1947, 'india']]),
	site('shimla', 'Shimla', 77.17, 31.1, [[-999, null], [1815, 'europe'], [1947, 'india']]),
	site('delhi', 'Delhi', 77.2, 28.6, [[-999, null], [1803, 'europe'], [1947, 'india']]),
	site('lucknow', 'Lucknow', 80.95, 26.85, [[-999, null], [1856, 'europe'], [1947, 'india']]),
	site('patna', 'Patna', 85.14, 25.6, [[-999, null], [1765, 'europe'], [1947, 'india']]),
	site('kolkata', 'Calcutta', 88.36, 22.57, [[-999, null], [1757, 'europe'], [1947, 'india']]),
	site('guwahati', 'Assam', 91.74, 26.14, [[-999, null], [1826, 'europe'], [1947, 'india']]),
	site('tawang', 'Tawang', 91.87, 27.59, [[-999, 'tibet'], [1720, 'china', '?'], [1912, 'tibet'], [1951, 'india', '!']], 30),
	site('itanagar', 'Arunachal', 93.6, 27.6, [[-999, null], [1914, 'europe', '?'], [1947, 'india', '!']], 40),
	site('pasighat', 'Siang', 95.33, 28.07, [[-999, null], [1914, 'europe', '?'], [1947, 'india', '!']], 40),
	// Korea, Japan and the islands
	site('seoul', 'Seoul', 126.98, 37.57, KOREA),
	site('pyongyang', 'Pyongyang', 125.75, 39.02, KOREA),
	site('busan', 'Busan', 129.04, 35.1, KOREA),
	site('hamhung', 'Hamhung', 127.54, 39.92, KOREA),
	site('chongjin', 'Chongjin', 129.78, 41.8, KOREA),
	site('nagasaki', 'Nagasaki', 129.87, 32.75, JAPAN),
	site('kagoshima', 'Kagoshima', 130.56, 31.6, JAPAN),
	site('hiroshima', 'Hiroshima', 132.46, 34.4, JAPAN),
	site('osaka', 'Osaka', 135.5, 34.69, JAPAN),
	site('kanazawa', 'Kanazawa', 136.65, 36.56, JAPAN),
	site('edo', 'Edo', 139.7, 35.68, JAPAN),
	site('sendai', 'Sendai', 140.87, 38.27, JAPAN),
	site('aomori', 'Aomori', 140.74, 40.82, JAPAN),
	site('sapporo', 'Sapporo', 141.35, 43.06, [[-999, null], [1869, 'japan']]),
	site('naha', 'Okinawa', 127.68, 26.21, [[-999, null], [1879, 'japan'], [1945, 'usa'], [1972, 'japan']], 30),
	site('taipei', 'Taipei', 121.56, 25.04, TAIWAN, 34),
	site('taichung', 'Taichung', 120.68, 24.14, TAIWAN, 34),
	site('tainan', 'Tainan', 120.2, 23.0, TAIWAN, 34),
	site('hualien', 'Hualien', 121.6, 23.98, TAIWAN, 30),
	site('kaohsiung', 'Kaohsiung', 120.6, 22.4, TAIWAN, 30),
	// Southeast Asia
	site('hanoi', 'Hanoi', 105.85, 21.03, INDOCHINA),
	site('hue', 'Hue', 107.58, 16.46, INDOCHINA),
	site('vientiane', 'Laos', 103.0, 19.5, INDOCHINA),
	site('mandalay', 'Mandalay', 96.08, 21.97, BURMA),
	site('myitkyina', 'Myitkyina', 97.4, 25.38, BURMA),
	site('manila', 'Manila', 120.98, 14.6, PHILIPPINES),
	site('luzon', 'Luzon', 121.2, 17.0, PHILIPPINES)
];

/** @type {Record<string, import('../atlas.js').Polity>} */
const POLITIES = {
	china: { label: 'China', color: '#d4890f', eras: [[-999, 'Qing Empire'], [1912, 'Republic of China'], [1949, 'People’s Republic of China']] },
	ming: { label: 'Southern Ming', color: '#b5452f', eras: [[-999, 'Southern Ming'], [1662, 'Kingdom of Tungning']] },
	dzungar: { label: 'Dzungar Khanate', color: '#7d8a3c' },
	mongolia: { label: 'Mongolia', color: '#4f8a6a', eras: [[-999, 'Khalkha Mongols'], [1911, 'Mongolia']] },
	tibet: { label: 'Tibet', color: '#8a5aa0' },
	yettishar: { label: 'Yettishar', color: '#5e8f52' },
	russia: { label: 'Russia', color: '#5b6f8a', eras: [[-999, 'Russian Empire'], [1922, 'Soviet Union'], [1991, 'Russia']] },
	japan: { label: 'Japan', color: '#2f6db5', eras: [[-999, 'Japan'], [1868, 'Empire of Japan'], [1947, 'Japan']] },
	europe: { label: 'European colonies', color: '#d46a78' },
	usa: { label: 'United States', color: '#8e1b2e' },
	india: { label: 'India', color: '#3f8f8a' },
	taiwan: { label: 'Taiwan (Republic of China)', color: '#c2794f' }
};

const EVENTS = [
	{ year: 1644, text: 'The Manchus take Beijing. The Qing dynasty begins.' },
	{ year: 1659, text: 'Qing armies take Yunnan. The last Ming claimant flees to Burma.' },
	{ year: 1662, text: 'Koxinga drives the Dutch out of Taiwan.' },
	{ year: 1683, text: 'The Qing take Taiwan.' },
	{ year: 1689, text: 'The Treaty of Nerchinsk: Russia stays north of the Amur watershed.' },
	{ year: 1691, text: 'The Khalkha Mongols submit to the Kangxi Emperor.' },
	{ year: 1720, text: 'A Qing army enters Lhasa. Tibet becomes a protectorate.' },
	{ year: 1757, text: 'The Qianlong Emperor destroys the Dzungars.' },
	{ year: 1759, text: 'The Qing take Kashgar and Yarkand.' },
	{ year: 1793, text: 'Qianlong sends Lord Macartney home: China needs nothing from Britain.' },
	{ year: 1820, text: 'The Qing empire near its largest: about 14.7 million square kilometres in 1790, by Taagepera’s estimate.' },
	{ year: 1842, text: 'The Treaty of Nanjing ends the First Opium War. Britain takes Hong Kong.' },
	{ year: 1844, text: 'The Treaty of Wangxia gives the United States what Britain won by war.' },
	{ year: 1853, text: 'The Taiping rebels take Nanjing and make it their capital.' },
	{ year: 1858, text: 'The Treaty of Aigun: Russia takes the north bank of the Amur.' },
	{ year: 1860, text: 'British and French troops burn the Summer Palace. Russia takes the Ussuri coast.' },
	{ year: 1864, text: 'The Protocol of Tarbagatai: Russia takes the lands south and east of Lake Balkhash.' },
	{ year: 1865, text: 'Yaqub Beg takes Kashgaria.' },
	{ year: 1871, text: 'Russia occupies the Ili valley.' },
	{ year: 1877, text: 'Zuo Zongtang’s army retakes Kashgaria.' },
	{ year: 1881, text: 'The Treaty of St Petersburg returns most of Ili.' },
	{ year: 1895, text: 'The Treaty of Shimonoseki: Japan takes Taiwan.' },
	{ year: 1898, text: 'The scramble for leases: Port Arthur, Qingdao, Weihaiwei, the New Territories.' },
	{ year: 1900, text: 'The Boxers besiege the legations. Eight nations march on Beijing.' },
	{ year: 1905, text: 'Japan beats Russia and takes over Port Arthur and southern Manchuria.' },
	{ year: 1911, text: 'The Wuchang uprising. Outer Mongolia declares independence.' },
	{ year: 1912, text: 'The last emperor abdicates. The Republic of China begins.' },
	{ year: 1919, text: 'The May Fourth protests, after Versailles gives Shandong to Japan.' },
	{ year: 1921, text: 'Soviet-backed revolutionaries take Urga. Mongolia is gone for good.' },
	{ year: 1931, text: 'The Mukden incident. Japan takes Manchuria.' },
	{ year: 1937, text: 'The Marco Polo Bridge. Full war with Japan. Nanjing falls in December.' },
	{ year: 1941, text: 'Pearl Harbor. Hong Kong falls to Japan.' },
	{ year: 1945, text: 'Japan surrenders. Taiwan goes to the Republic of China.' },
	{ year: 1946, text: 'The Republic of China recognises Mongolia’s independence.' },
	{ year: 1949, text: 'The People’s Republic is proclaimed. The Republic retreats to Taiwan.' },
	{ year: 1950, text: 'The PLA takes Chamdo and Hainan, and crosses the Yalu into Korea.' },
	{ year: 1951, text: 'The PLA enters Lhasa.' },
	{ year: 1953, text: 'The nine-dash line appears on Chinese maps of the South China Sea.' },
	{ year: 1955, text: 'The Soviets hand back Port Arthur.' },
	{ year: 1962, text: 'War with India over Aksai Chin and the McMahon Line.' },
	{ year: 1969, text: 'Soviet and Chinese troops fight on the Ussuri.' },
	{ year: 1974, text: 'China takes the Paracel Islands from South Vietnam.' },
	{ year: 1997, text: 'Hong Kong returns to China.' },
	{ year: 1999, text: 'Macau returns. NATO bombs the Chinese embassy in Belgrade.' },
	{ year: 2016, text: 'An arbitral tribunal rules against the nine-dash line. China rejects the ruling.' },
	{ year: 2021, text: 'Xi Jinping’s centenary speech: national rejuvenation is “a historical inevitability”.' }
];

const PEAKS = [
	{ polity: 'china', year: 1820, label: 'Qing', text: 'The Qing at their largest, from Lake Balkhash to Sakhalin.' },
	{ polity: 'russia', year: 1881, label: 'Russia', text: 'Russia has taken about 1.5 million square kilometres of Qing ground.' },
	{ polity: 'japan', year: 1942, label: 'Japan', text: 'Japan holds Manchuria, the coast and the great river valleys.' },
	{ polity: 'china', year: 2026, label: 'PRC', text: 'The People’s Republic: the Qing map without Mongolia and Outer Manchuria, and without Taiwan.' }
];

const PLACES = [
	{ id: 'beijing', name: 'Beijing', lon: 116.4, lat: 39.9, names: /** @type {[number, string][]} */ ([[1928, 'Peiping'], [1949, 'Beijing']]), capital: /** @type {[number, number]} */ ([1644, 9999]) },
	{ id: 'nanjing', name: 'Nanjing', lon: 118.78, lat: 32.06, capital: /** @type {[number, number]} */ ([1928, 1937]) },
	{ id: 'chongqing', name: 'Chongqing', lon: 106.55, lat: 29.56, capital: /** @type {[number, number]} */ ([1938, 1945]) },
	{ id: 'shanghai', name: 'Shanghai', lon: 121.47, lat: 31.23 },
	{ id: 'tianjin', name: 'Tianjin', lon: 117.2, lat: 39.1 },
	{ id: 'dagu', name: 'Dagu Forts', lon: 117.7, lat: 38.97 },
	{ id: 'guangzhou', name: 'Canton', lon: 113.26, lat: 23.13 },
	{ id: 'hongkong', name: 'Hong Kong', lon: 114.17, lat: 22.3 },
	{ id: 'xiamen', name: 'Amoy', lon: 118.09, lat: 24.48 },
	{ id: 'zhoushan', name: 'Chusan', lon: 122.1, lat: 30.0 },
	{ id: 'zhenjiang', name: 'Zhenjiang', lon: 119.45, lat: 32.2 },
	{ id: 'wuhan', name: 'Wuhan', lon: 114.3, lat: 30.6 },
	{ id: 'mukden', name: 'Mukden', lon: 123.43, lat: 41.8, names: /** @type {[number, string][]} */ ([[1949, 'Shenyang']]) },
	{ id: 'harbin', name: 'Harbin', lon: 126.63, lat: 45.75, from: 1898 },
	{ id: 'aigun', name: 'Aigun', lon: 127.4, lat: 49.9 },
	{ id: 'vladivostok', name: 'Vladivostok', lon: 131.9, lat: 43.12, from: 1860 },
	{ id: 'nerchinsk', name: 'Nerchinsk', lon: 116.6, lat: 51.98 },
	{ id: 'urga', name: 'Urga', lon: 106.92, lat: 47.92, names: /** @type {[number, string][]} */ ([[1924, 'Ulaanbaatar']]) },
	{ id: 'kashgar', name: 'Kashgar', lon: 75.99, lat: 39.47 },
	{ id: 'ili', name: 'Ghulja', lon: 81.32, lat: 43.92 },
	{ id: 'urumqi', name: 'Ürümqi', lon: 87.62, lat: 43.82 },
	{ id: 'lhasa', name: 'Lhasa', lon: 91.11, lat: 29.65, capital: /** @type {[number, number]} */ ([1912, 1950]) },
	{ id: 'chamdo', name: 'Chamdo', lon: 97.17, lat: 31.14 },
	{ id: 'chengdu', name: 'Chengdu', lon: 104.07, lat: 30.67 },
	{ id: 'taipei', name: 'Taipei', lon: 121.56, lat: 25.04, capital: /** @type {[number, number]} */ ([1949, 9999]) },
	{ id: 'tokyo', name: 'Tokyo', lon: 139.7, lat: 35.68, names: /** @type {[number, string][]} */ ([[-999, 'Edo'], [1868, 'Tokyo']]) },
	{ id: 'seoul', name: 'Seoul', lon: 126.98, lat: 37.57 },
	{ id: 'pyongyang', name: 'Pyongyang', lon: 125.75, lat: 39.02 },
	{ id: 'dandong', name: 'Andong', lon: 124.38, lat: 40.13, names: /** @type {[number, string][]} */ ([[1965, 'Dandong']]) },
	{ id: 'manila', name: 'Manila', lon: 120.98, lat: 14.6 },
	{ id: 'delhi', name: 'Delhi', lon: 77.2, lat: 28.6 },
	{ id: 'tawang', name: 'Tawang', lon: 91.87, lat: 27.59 },
	{ id: 'macau', name: 'Macau', lon: 113.55, lat: 22.19 }
];

/** @type {import('../atlas.js').RouteDef[]} */
const ROUTES = [
	{ id: 'opium', side: 'europe', label: 'British fleet, 1840–42', points: ['hongkong', 'xiamen', 'zhoushan', 'shanghai', 'zhenjiang', 'nanjing'], order: 0 },
	{ id: 'peking-1860', side: 'europe', label: 'Anglo-French, 1860', points: ['dagu', 'tianjin', 'beijing'], order: 1 },
	{ id: 'boxers', side: 'europe', label: 'Eight nations, 1900', points: [[118.4, 38.7], 'tianjin', 'beijing'], order: 2, bend: -1 },
	{ id: 'japan-1937', side: 'japan', label: 'Japan, 1937–38', points: ['beijing', [115.0, 36.0], 'wuhan'], order: 0 },
	{ id: 'japan-shanghai', side: 'japan', label: 'Shanghai to Nanjing, 1937', points: ['shanghai', 'nanjing'], battle: 'nanjing', order: 0.6 },
	{ id: 'pla-tibet', side: 'china', label: 'PLA, 1950–51', points: ['chengdu', 'chamdo', 'lhasa'], battle: 'chamdo', order: 0 },
	{ id: 'pla-korea', side: 'china', label: 'Korea, 1950', points: ['dandong', 'pyongyang', 'seoul'], order: 0.5 }
];

/** @type {import('../atlas.js').GeoLabelDef[]} */
const LABELS = [
	{ text: 'South China Sea', lon: 113.5, lat: 15.0, kind: 'sea' },
	{ text: 'East China Sea', lon: 125.0, lat: 29.5, kind: 'sea' },
	{ text: 'Sea of Japan', lon: 134.5, lat: 40.5, angle: 35, kind: 'sea' },
	{ text: 'Yellow Sea', lon: 123.4, lat: 35.4, kind: 'sea' },
	{ text: 'Bay of Bengal', lon: 89.0, lat: 15.5, kind: 'sea' },
	{ text: 'Pacific Ocean', lon: 136.5, lat: 25.0, kind: 'sea' },
	{ text: 'Lake Balkhash', lon: 76.4, lat: 47.4, kind: 'sea' },
	{ text: 'Amur', lon: 132.5, lat: 48.7, angle: -20, kind: 'river' },
	{ text: 'Yangtze', lon: 112.5, lat: 29.6, angle: -10, kind: 'river' },
	{ text: 'Yellow River', lon: 111.0, lat: 35.2, angle: 0, kind: 'river' },
	{ text: 'Himalaya', lon: 86.5, lat: 28.2, angle: -12, kind: 'range' },
	{ text: 'Tian Shan', lon: 82.5, lat: 42.6, angle: 0, kind: 'range' },
	{ text: 'Gobi', lon: 106.0, lat: 42.6, kind: 'region' },
	{ text: 'Siberia', lon: 112.0, lat: 55.0, kind: 'region' }
];

/**
 * The nine-dash line, drawn from approximate positions of its dashes as printed on Chinese maps;
 * the Republic of China's 1947 map had eleven, including two in the Gulf of Tonkin.
 * @type {import('../atlas.js').ClaimDef[]}
 */
const CLAIMS = [
	{
		id: 'eleven-dash',
		polity: 'china',
		label: 'Eleven-dash line',
		from: 1947,
		to: 1952,
		at: [114.6, 10.2],
		dashes: [
			[[107.9, 21.4], [108.2, 20.6]],
			[[107.6, 18.9], [107.8, 18.1]],
			[[109.8, 16.4], [109.6, 15.2]],
			[[109.5, 12.6], [109.3, 11.4]],
			[[109.0, 8.4], [109.6, 7.2]],
			[[111.0, 5.0], [112.2, 4.0]],
			[[113.9, 5.2], [114.9, 6.2]],
			[[116.1, 7.9], [117.0, 8.9]],
			[[118.1, 10.8], [118.6, 12.1]],
			[[118.9, 14.8], [119.0, 16.2]],
			[[119.5, 18.6], [120.1, 19.8]]
		]
	},
	{
		id: 'nine-dash',
		polity: 'china',
		label: 'Nine-dash line',
		from: 1953,
		at: [114.6, 10.2],
		dashes: [
			[[109.8, 16.4], [109.6, 15.2]],
			[[109.5, 12.6], [109.3, 11.4]],
			[[109.0, 8.4], [109.6, 7.2]],
			[[111.0, 5.0], [112.2, 4.0]],
			[[113.9, 5.2], [114.9, 6.2]],
			[[116.1, 7.9], [117.0, 8.9]],
			[[118.1, 10.8], [118.6, 12.1]],
			[[118.9, 14.8], [119.0, 16.2]],
			[[119.5, 18.6], [120.1, 19.8]]
		]
	}
];

const SPEC = {
	frame: FRAME,
	geo: GEO,
	range: { from: 1644, to: 2026 },
	polities: POLITIES,
	sites: SITES,
	events: EVENTS,
	peaks: PEAKS,
	places: PLACES,
	routes: ROUTES,
	labels: LABELS,
	highlights: ['beijing', 'nanjing', 'shanghai', 'hongkong', 'mukden', 'vladivostok', 'urga', 'kashgar', 'lhasa', 'taipei', 'tokyo'],
	claims: CLAIMS
};

export const china = createAtlas(SPEC);

/**
 * The Qing map in 1820 against the People's Republic today: what it kept, what it lost for good,
 * and what it claims and does not hold.
 */
export const chinaLost = compareAtlas(SPEC, {
	home: 'china',
	then: 1820,
	now: 2026,
	names: { kept: 'Qing and PRC', lost: 'Qing only', claimed: 'Claimed, not held', gained: 'PRC only' }
});
