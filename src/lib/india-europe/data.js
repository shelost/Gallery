/**
 * What the maps in "India and Europe are the same thing" colour and label. Each region id is
 * a Natural Earth country code, or `ISO:region` for the countries split into first-level
 * regions (see `scripts/india-europe-maps.js`). Each region gets the language most of its
 * people speak at home; minority and lingua franca languages are left to the text.
 */

/** @typedef {'romance'|'germanic'|'slavic'|'baltic'|'hellenic'|'albanian'|'armenian'|'celtic'|'indoaryan'|'iranian'|'uralic'|'turkic'|'kartvelian'|'semitic'|'dravidian'|'sinotibetan'|'austroasiatic'|'mongolic'|'nakhdaghestanian'|'abkhazadyghe'|'isolate'} Branch */

/** @type {Record<Branch, { label: string, ie: boolean, color: string }>} */
export const BRANCHES = {
	germanic: { label: 'Germanic', ie: true, color: '#d3b552' },
	romance: { label: 'Romance', ie: true, color: '#c4613f' },
	slavic: { label: 'Slavic', ie: true, color: '#c98b66' },
	baltic: { label: 'Baltic', ie: true, color: '#a8794a' },
	hellenic: { label: 'Greek', ie: true, color: '#c77d86' },
	albanian: { label: 'Albanian', ie: true, color: '#b06a58' },
	armenian: { label: 'Armenian', ie: true, color: '#a5654d' },
	celtic: { label: 'Celtic', ie: true, color: '#8f8a3c' },
	indoaryan: { label: 'Indo-Aryan', ie: true, color: '#e08a35' },
	iranian: { label: 'Iranian', ie: true, color: '#b8734a' },
	uralic: { label: 'Uralic', ie: false, color: '#5f7fa6' },
	turkic: { label: 'Turkic', ie: false, color: '#6f9a8c' },
	kartvelian: { label: 'Kartvelian', ie: false, color: '#7f86b5' },
	semitic: { label: 'Semitic', ie: false, color: '#8aa0b8' },
	dravidian: { label: 'Dravidian', ie: false, color: '#4f8f7b' },
	sinotibetan: { label: 'Sino-Tibetan', ie: false, color: '#6a76a8' },
	austroasiatic: { label: 'Austroasiatic', ie: false, color: '#7aa4a6' },
	mongolic: { label: 'Mongolic', ie: false, color: '#9a8fb8' },
	nakhdaghestanian: { label: 'Nakh-Daghestanian', ie: false, color: '#4d6e8c' },
	abkhazadyghe: { label: 'Abkhaz-Adyghe', ie: false, color: '#8ab0c8' },
	isolate: { label: 'Isolate', ie: false, color: '#3f5a7a' }
};

/**
 * Every language a region is coloured by: its own name in its own script, where to write it,
 * and its branch.
 * @type {Record<string, { en: string, own: string, branch: Branch, at: [number, number][] }>}
 */
export const LANGUAGES = {
	// Europe
	portuguese: { en: 'Portuguese', own: 'Português', branch: 'romance', at: [[-8.1, 39.8]] },
	spanish: { en: 'Spanish', own: 'Español', branch: 'romance', at: [[-3.9, 40]] },
	catalan: { en: 'Catalan', own: 'Català', branch: 'romance', at: [[1.8, 42.6]] },
	french: { en: 'French', own: 'Français', branch: 'romance', at: [[2.4, 46.9]] },
	italian: { en: 'Italian', own: 'Italiano', branch: 'romance', at: [[12.3, 43.1]] },
	romanian: { en: 'Romanian', own: 'Română', branch: 'romance', at: [[25, 45.9]] },
	english: { en: 'English', own: 'English', branch: 'germanic', at: [[-1.6, 52.7]] },
	dutch: { en: 'Dutch', own: 'Nederlands', branch: 'germanic', at: [[5.4, 52.5]] },
	german: { en: 'German', own: 'Deutsch', branch: 'germanic', at: [[10.2, 51]] },
	danish: { en: 'Danish', own: 'Dansk', branch: 'germanic', at: [[9.2, 56.1]] },
	norwegian: { en: 'Norwegian', own: 'Norsk', branch: 'germanic', at: [[9.3, 61.6]] },
	swedish: { en: 'Swedish', own: 'Svenska', branch: 'germanic', at: [[15.3, 62.8]] },
	icelandic: { en: 'Icelandic', own: 'Íslenska', branch: 'germanic', at: [[-18.8, 64.9]] },
	irish: { en: 'English', own: 'English', branch: 'germanic', at: [] },
	polish: { en: 'Polish', own: 'Polski', branch: 'slavic', at: [[19.3, 52.1]] },
	czech: { en: 'Czech', own: 'Čeština', branch: 'slavic', at: [[15.4, 49.85]] },
	slovak: { en: 'Slovak', own: 'Slovenčina', branch: 'slavic', at: [[19.6, 48.75]] },
	slovene: { en: 'Slovene', own: 'Slovenščina', branch: 'slavic', at: [[14.6, 45.9]] },
	serbocroatian: { en: 'Serbo-Croatian', own: 'Hrvatski / Српски', branch: 'slavic', at: [[18.6, 44.3]] },
	macedonian: { en: 'Macedonian', own: 'Македонски', branch: 'slavic', at: [[21.7, 41.6]] },
	bulgarian: { en: 'Bulgarian', own: 'Български', branch: 'slavic', at: [[25.3, 42.7]] },
	ukrainian: { en: 'Ukrainian', own: 'Українська', branch: 'slavic', at: [[31.5, 49]] },
	belarusian: { en: 'Belarusian', own: 'Беларуская', branch: 'slavic', at: [[28.4, 53.2]] },
	russian: { en: 'Russian', own: 'Русский', branch: 'slavic', at: [[40, 55.5]] },
	lithuanian: { en: 'Lithuanian', own: 'Lietuvių', branch: 'baltic', at: [[23.6, 55.5]] },
	latvian: { en: 'Latvian', own: 'Latviešu', branch: 'baltic', at: [[25.9, 57]] },
	greek: { en: 'Greek', own: 'Ελληνικά', branch: 'hellenic', at: [[22, 39.4]] },
	albanian: { en: 'Albanian', own: 'Shqip', branch: 'albanian', at: [[20.1, 41]] },
	armenian: { en: 'Armenian', own: 'Հայերեն', branch: 'armenian', at: [[44.4, 39.7]] },
	finnish: { en: 'Finnish', own: 'Suomi', branch: 'uralic', at: [[26.2, 63]] },
	estonian: { en: 'Estonian', own: 'Eesti', branch: 'uralic', at: [[25.8, 58.7]] },
	hungarian: { en: 'Hungarian', own: 'Magyar', branch: 'uralic', at: [[19.6, 47.2]] },
	turkish: { en: 'Turkish', own: 'Türkçe', branch: 'turkic', at: [[34, 39.2]] },
	azerbaijani: { en: 'Azerbaijani', own: 'Azərbaycan', branch: 'turkic', at: [[48.9, 40.2]] },
	georgian: { en: 'Georgian', own: 'ქართული', branch: 'kartvelian', at: [[42.1, 42.3]] },
	maltese: { en: 'Maltese', own: 'Malti', branch: 'semitic', at: [] },
	luxembourgish: { en: 'Luxembourgish', own: 'Lëtzebuergesch', branch: 'germanic', at: [] },
	faroese: { en: 'Faroese', own: 'Føroyskt', branch: 'germanic', at: [] },

	// South Asia
	hindi: { en: 'Hindi', own: 'हिन्दी', branch: 'indoaryan', at: [[80.2, 26.1], [74.4, 26.6], [78.3, 23.4]] },
	punjabi: { en: 'Punjabi', own: 'ਪੰਜਾਬੀ · پنجابی', branch: 'indoaryan', at: [[73.1, 31]] },
	sindhi: { en: 'Sindhi', own: 'سنڌي', branch: 'indoaryan', at: [[68.7, 26]] },
	kashmiri: { en: 'Kashmiri', own: 'کٲشُر', branch: 'indoaryan', at: [[75, 33.6]] },
	shina: { en: 'Shina', own: 'ݜݨیاٗ', branch: 'indoaryan', at: [] },
	gujarati: { en: 'Gujarati', own: 'ગુજરાતી', branch: 'indoaryan', at: [[71.6, 22.6]] },
	marathi: { en: 'Marathi', own: 'मराठी', branch: 'indoaryan', at: [[75.8, 19.3]] },
	konkani: { en: 'Konkani', own: 'कोंकणी', branch: 'indoaryan', at: [] },
	bengali: { en: 'Bengali', own: 'বাংলা', branch: 'indoaryan', at: [[89.7, 23.9], [87.9, 23.2]] },
	odia: { en: 'Odia', own: 'ଓଡ଼ିଆ', branch: 'indoaryan', at: [[84.4, 20.4]] },
	assamese: { en: 'Assamese', own: 'অসমীয়া', branch: 'indoaryan', at: [[92.9, 26.3]] },
	nepali: { en: 'Nepali', own: 'नेपाली', branch: 'indoaryan', at: [[84.1, 28.3]] },
	sinhala: { en: 'Sinhala', own: 'සිංහල', branch: 'indoaryan', at: [[80.6, 7.4]] },
	pashto: { en: 'Pashto', own: 'پښتو', branch: 'iranian', at: [[71.6, 34.3]] },
	balochi: { en: 'Balochi', own: 'بلۏچی', branch: 'iranian', at: [[65.6, 28.3]] },
	tamil: { en: 'Tamil', own: 'தமிழ்', branch: 'dravidian', at: [[78.4, 11.1]] },
	malayalam: { en: 'Malayalam', own: 'മലയാളം', branch: 'dravidian', at: [[76.2, 10.1]] },
	kannada: { en: 'Kannada', own: 'ಕನ್ನಡ', branch: 'dravidian', at: [[75.8, 14.6]] },
	telugu: { en: 'Telugu', own: 'తెలుగు', branch: 'dravidian', at: [[79.3, 16.6]] },
	ladakhi: { en: 'Ladakhi', own: 'ལ་དྭགས་', branch: 'sinotibetan', at: [] },
	dzongkha: { en: 'Dzongkha', own: 'རྫོང་ཁ', branch: 'sinotibetan', at: [] },
	tani: { en: 'Tani languages', own: 'Tani', branch: 'sinotibetan', at: [] },
	naga: { en: 'Naga languages', own: 'Naga', branch: 'sinotibetan', at: [] },
	meitei: { en: 'Meitei', own: 'ꯃꯩꯇꯩꯂꯣꯟ', branch: 'sinotibetan', at: [] },
	mizo: { en: 'Mizo', own: 'Mizo ṭawng', branch: 'sinotibetan', at: [] },
	khasi: { en: 'Khasi', own: 'Khasi', branch: 'austroasiatic', at: [] },

	// Russia's Caucasus and Volga republics; unlabelled, they are too small to name.
	chechen: { en: 'Chechen', own: 'Нохчийн', branch: 'nakhdaghestanian', at: [] },
	ingush: { en: 'Ingush', own: 'ГӀалгӀай', branch: 'nakhdaghestanian', at: [] },
	avar: { en: 'Avar', own: 'Магӏарул', branch: 'nakhdaghestanian', at: [] },
	kabardian: { en: 'Kabardian', own: 'Адыгэбзэ', branch: 'abkhazadyghe', at: [] },
	karachay: { en: 'Karachay-Balkar', own: 'Къарачай-малкъар', branch: 'turkic', at: [] },
	kalmyk: { en: 'Kalmyk', own: 'Хальмг', branch: 'mongolic', at: [] },
	tatar: { en: 'Tatar', own: 'Татарча', branch: 'turkic', at: [] },
	chuvash: { en: 'Chuvash', own: 'Чӑвашла', branch: 'turkic', at: [] },

	// China
	chinese: { en: 'Chinese', own: '中文', branch: 'sinotibetan', at: [[106, 33.6]] }
};

/** @type {Record<string, string>} region id → language */
export const SPOKEN = {
	PRT: 'portuguese', ESP: 'spanish', AND: 'catalan', FRA: 'french', ITA: 'italian', SMR: 'italian',
	ROU: 'romanian', MDA: 'romanian', 'GBR:England': 'english', 'GBR:Scotland': 'english',
	'GBR:Wales': 'english', 'GBR:Northern Ireland': 'english', IRL: 'irish', IMN: 'english',
	JEY: 'english', GGY: 'english', NLD: 'dutch', BEL: 'dutch', LUX: 'luxembourgish', DEU: 'german',
	AUT: 'german', CHE: 'german', LIE: 'german', DNK: 'danish', NOR: 'norwegian', SWE: 'swedish',
	ALD: 'swedish', ISL: 'icelandic', FRO: 'faroese', POL: 'polish', CZE: 'czech', SVK: 'slovak',
	SVN: 'slovene', HRV: 'serbocroatian', BIH: 'serbocroatian', SRB: 'serbocroatian',
	MNE: 'serbocroatian', MKD: 'macedonian', BGR: 'bulgarian', UKR: 'ukrainian', BLR: 'belarusian',
	'RUS:Europe': 'russian', LTU: 'lithuanian', LVA: 'latvian', GRC: 'greek', CYP: 'greek', ALB: 'albanian',
	KOS: 'albanian', ARM: 'armenian', FIN: 'finnish', EST: 'estonian', HUN: 'hungarian',
	TUR: 'turkish', CYN: 'turkish', AZE: 'azerbaijani', GEO: 'georgian', MLT: 'maltese',

	'IND:Uttar Pradesh': 'hindi', 'IND:Bihar': 'hindi', 'IND:Madhya Pradesh': 'hindi',
	'IND:Rajasthan': 'hindi', 'IND:Haryana': 'hindi', 'IND:Delhi': 'hindi', 'IND:Chandigarh': 'hindi',
	'IND:Uttarakhand': 'hindi', 'IND:Himachal Pradesh': 'hindi', 'IND:Jharkhand': 'hindi',
	'IND:Chhattisgarh': 'hindi', 'IND:Andaman and Nicobar': 'bengali', 'IND:Punjab': 'punjabi',
	'PAK:Punjab': 'punjabi', 'PAK:Azad Kashmir': 'punjabi', 'PAK:F.C.T.': 'punjabi',
	'PAK:Sind': 'sindhi', 'PAK:K.P.': 'pashto', 'PAK:F.A.T.A.': 'pashto', 'PAK:Baluchistan': 'balochi',
	'PAK:Northern Areas': 'shina', 'IND:Jammu and Kashmir': 'kashmiri', 'IND:Ladakh': 'ladakhi',
	'IND:Gujarat': 'gujarati', 'IND:Dadra and Nagar Haveli and Daman and Diu': 'gujarati',
	'IND:Maharashtra': 'marathi', 'IND:Goa': 'konkani', 'IND:Karnataka': 'kannada',
	'IND:Kerala': 'malayalam', 'IND:Tamil Nadu': 'tamil', 'IND:Puducherry': 'tamil',
	'IND:Andhra Pradesh': 'telugu', 'IND:Telangana': 'telugu', 'IND:Odisha': 'odia',
	'IND:West Bengal': 'bengali', 'IND:Tripura': 'bengali', 'BGD': 'bengali', 'IND:Assam': 'assamese',
	'IND:Sikkim': 'nepali', NPL: 'nepali', BTN: 'dzongkha', 'IND:Arunachal Pradesh': 'tani',
	'IND:Nagaland': 'naga', 'IND:Manipur': 'meitei', 'IND:Mizoram': 'mizo', 'IND:Meghalaya': 'khasi',

	'LKA:Yāpanaya': 'tamil', 'LKA:Kilinŏchchi': 'tamil', 'LKA:Mulativ': 'tamil',
	'LKA:Mannārama': 'tamil', 'LKA:Vavuniyāva': 'tamil', 'LKA:Maḍakalapuva': 'tamil',
	'LKA:Trikuṇāmalaya': 'tamil', 'LKA:Ampāra': 'tamil', 'LKA:Nuvara Ĕliya': 'tamil',
	'LKA:Puttalama': 'sinhala', 'LKA:Gampaha': 'sinhala', 'LKA:Kŏḷamba': 'sinhala',
	'LKA:Kaḷutara': 'sinhala', 'LKA:Gālla': 'sinhala', 'LKA:Mātara': 'sinhala',
	'LKA:Hambantŏṭa': 'sinhala', 'LKA:Ratnapura': 'sinhala', 'LKA:Mŏṇarāgala': 'sinhala',
	'LKA:Kægalla': 'sinhala', 'LKA:Badulla': 'sinhala', 'LKA:Mātale': 'sinhala',
	'LKA:Pŏḷŏnnaruva': 'sinhala', 'LKA:Kuruṇægala': 'sinhala', 'LKA:Anurādhapura': 'sinhala',
	'LKA:Mahanuvara': 'sinhala',

	'RUS:Chechnya': 'chechen', 'RUS:Ingush': 'ingush', 'RUS:Dagestan': 'avar',
	'RUS:Kabardin-Balkar': 'kabardian', 'RUS:Karachay-Cherkess': 'karachay', 'RUS:Kalmyk': 'kalmyk',
	'RUS:Tatarstan': 'tatar', 'RUS:Chuvash': 'chuvash',

	'CHN:Proper': 'chinese'
};

/**
 * The world map colours whole families, so Indo-European is one block. Language families as
 * the map shows them; `pocket` families have no region of their own and appear only as dots.
 * @type {Record<string, { label: string, color: string }>}
 */
export const FAMILIES = {
	indoeuropean: { label: 'Indo-European', color: '#df8636' },
	uralic: { label: 'Uralic', color: '#5f7fa6' },
	turkic: { label: 'Turkic', color: '#6f9a8c' },
	mongolic: { label: 'Mongolic', color: '#9a8fb8' },
	kartvelian: { label: 'Kartvelian', color: '#7f86b5' },
	nakhdaghestanian: { label: 'Nakh-Daghestanian', color: '#4d6e8c' },
	abkhazadyghe: { label: 'Abkhaz-Adyghe', color: '#8ab0c8' },
	afroasiatic: { label: 'Afro-Asiatic', color: '#a9a47e' },
	nilosaharan: { label: 'Nilo-Saharan', color: '#8c7a9e' },
	nigercongo: { label: 'Niger-Congo', color: '#6d9068' },
	khoisan: { label: 'Khoisan', color: '#3e6b55' },
	dravidian: { label: 'Dravidian', color: '#4f8f7b' },
	sinotibetan: { label: 'Sino-Tibetan', color: '#6a76a8' },
	taikadai: { label: 'Tai-Kadai', color: '#a07fa8' },
	austroasiatic: { label: 'Austroasiatic', color: '#7aa4a6' },
	austronesian: { label: 'Austronesian', color: '#5a96ab' },
	japonic: { label: 'Japonic', color: '#9c6d88' },
	koreanic: { label: 'Koreanic', color: '#7b68a0' },
	papuan: { label: 'Papuan', color: '#8d8d80' },
	isolate: { label: 'Isolate', color: '#3f5a7a' }
};

/** Branches of the language maps folded into the world map's families. */
export const BRANCH_FAMILY = {
	semitic: 'afroasiatic'
};

/**
 * Countries the language maps don't colour, by the family of the language most people speak
 * at home. Creoles go with the language they grew from. Russia east of the Urals and China
 * outside China proper are left out on purpose, as on every other map.
 * @type {Record<string, keyof typeof FAMILIES>}
 */
export const WORLD = {
	// North Africa, the Horn and the Middle East
	EGY: 'afroasiatic', LBY: 'afroasiatic', TUN: 'afroasiatic', DZA: 'afroasiatic', MAR: 'afroasiatic',
	SAH: 'afroasiatic', MRT: 'afroasiatic', SDN: 'afroasiatic', ETH: 'afroasiatic', ERI: 'afroasiatic',
	DJI: 'afroasiatic', SOM: 'afroasiatic', SOL: 'afroasiatic', NER: 'afroasiatic', SAU: 'afroasiatic',
	YEM: 'afroasiatic', OMN: 'afroasiatic', ARE: 'afroasiatic', QAT: 'afroasiatic', BHR: 'afroasiatic',
	KWT: 'afroasiatic', IRQ: 'afroasiatic', SYR: 'afroasiatic', JOR: 'afroasiatic', LBN: 'afroasiatic',
	ISR: 'afroasiatic', PSX: 'afroasiatic',
	// The rest of Africa
	TCD: 'nilosaharan', SDS: 'nilosaharan',
	SEN: 'nigercongo', GMB: 'nigercongo', GNB: 'nigercongo', GIN: 'nigercongo', SLE: 'nigercongo',
	LBR: 'nigercongo', CIV: 'nigercongo', MLI: 'nigercongo', BFA: 'nigercongo', GHA: 'nigercongo',
	TGO: 'nigercongo', BEN: 'nigercongo', NGA: 'nigercongo', CMR: 'nigercongo', CAF: 'nigercongo',
	GNQ: 'nigercongo', GAB: 'nigercongo', COG: 'nigercongo', COD: 'nigercongo', AGO: 'nigercongo',
	ZMB: 'nigercongo', ZWE: 'nigercongo', MWI: 'nigercongo', MOZ: 'nigercongo', TZA: 'nigercongo',
	KEN: 'nigercongo', UGA: 'nigercongo', RWA: 'nigercongo', BDI: 'nigercongo', NAM: 'nigercongo',
	BWA: 'nigercongo', ZAF: 'nigercongo', LSO: 'nigercongo', SWZ: 'nigercongo', COM: 'nigercongo',
	MDG: 'austronesian', CPV: 'indoeuropean', STP: 'indoeuropean', SYC: 'indoeuropean', MUS: 'indoeuropean',
	SHN: 'indoeuropean',
	// Central, East and South-East Asia
	IRN: 'indoeuropean', AFG: 'indoeuropean', TJK: 'indoeuropean', MDV: 'indoeuropean',
	TKM: 'turkic', UZB: 'turkic', KAZ: 'turkic', KGZ: 'turkic', MNG: 'mongolic',
	KOR: 'koreanic', PRK: 'koreanic', JPN: 'japonic',
	TWN: 'sinotibetan', HKG: 'sinotibetan', MAC: 'sinotibetan', SGP: 'sinotibetan', MMR: 'sinotibetan',
	BTN: 'sinotibetan', THA: 'taikadai', LAO: 'taikadai', VNM: 'austroasiatic', KHM: 'austroasiatic',
	MYS: 'austronesian', IDN: 'austronesian', PHL: 'austronesian', BRN: 'austronesian', TLS: 'austronesian',
	PLW: 'austronesian', GUM: 'austronesian', MNP: 'austronesian', FSM: 'austronesian',
	PNG: 'papuan'
};

/** Languages kept alive in a corner, marked with a dot instead of a region. */
export const POCKETS = [
	{ panel: 'europe', name: 'Basque', own: 'Euskara', branch: 'isolate', at: [-2.4, 43.1] },
	{ panel: 'europe', name: 'Welsh', own: 'Cymraeg', branch: 'celtic', at: [-3.8, 52.4] },
	{ panel: 'europe', name: 'Breton', own: 'Brezhoneg', branch: 'celtic', at: [-3.4, 48.2] },
	{ panel: 'europe', name: 'Irish', own: 'Gaeilge', branch: 'celtic', at: [-9.3, 53.6] },
	{ panel: 'europe', name: 'Gaelic', own: 'Gàidhlig', branch: 'celtic', at: [-6.4, 57.4] },
	{ panel: 'india', name: 'Burushaski', own: 'Burushaski', branch: 'isolate', at: [74.6, 36.3] },
	{ panel: 'india', name: 'Brahui', own: 'Brahui', branch: 'dravidian', at: [66.6, 29.4] },
	{ panel: 'world', name: 'Basque', own: 'Euskara', branch: 'isolate', at: [-2.4, 43.1] },
	{ panel: 'world', name: 'Burushaski', own: 'Burushaski', branch: 'isolate', at: [74.6, 36.3] },
	{ panel: 'world', name: 'Khoisan', own: 'Khoisan', branch: 'khoisan', at: [21.5, -22.5] }
];

/** Pilgrimage: the places people from every corner of each world travel to. */
export const SACRED = {
	europe: {
		sites: [
			{ name: 'Rome', at: [12.45, 41.9], big: true },
			{ name: 'Santiago de Compostela', at: [-8.54, 42.88], big: true, side: 'right' },
			{ name: 'Canterbury', at: [1.08, 51.28], side: 'left' },
			{ name: 'Constantinople', at: [28.98, 41.01], big: true },
			{ name: 'Mount Athos', at: [24.33, 40.16] },
			{ name: 'Cologne', at: [6.96, 50.94], side: 'right' },
			{ name: 'Częstochowa', at: [19.1, 50.81], side: 'left' },
			{ name: 'Kyiv', at: [30.52, 50.45], side: 'right' },
			{ name: 'Lourdes', at: [-0.05, 43.1] },
			{ name: 'Delphi', at: [22.5, 38.48] }
		],
		/** The Camino francés and the Via Francigena. */
		routes: [
			[[-1.24, 43.16], [-1.64, 42.81], [-3.7, 42.34], [-5.57, 42.6], [-6.6, 42.55], [-8.54, 42.88]],
			[[1.08, 51.28], [1.86, 50.95], [4.03, 49.26], [6.63, 46.52], [7.17, 45.87], [9.16, 45.18], [10.5, 43.84], [11.33, 43.32], [12.45, 41.9]],
			[[2.35, 48.86], [1.9, 47.9], [0.69, 47.39], [-0.58, 44.84], [-1.24, 43.16]]
		]
	},
	india: {
		sites: [
			{ name: 'Badrinath', at: [79.49, 30.74], big: true },
			{ name: 'Puri', at: [85.83, 19.81], big: true },
			{ name: 'Rameswaram', at: [79.31, 9.29], big: true, side: 'left' },
			{ name: 'Dwarka', at: [68.97, 22.24], big: true, side: 'left' },
			{ name: 'Varanasi', at: [83.0, 25.32] },
			{ name: 'Prayagraj', at: [81.85, 25.44], side: 'left' },
			{ name: 'Haridwar', at: [78.16, 29.95], side: 'left' },
			{ name: 'Ujjain', at: [75.78, 23.18], side: 'right' },
			{ name: 'Nashik', at: [73.79, 20.0] },
			{ name: 'Amritsar', at: [74.87, 31.63] }
		],
		/** The Char Dham, the four abodes, walked as one circuit round the subcontinent. */
		routes: [[[79.49, 30.74], [85.83, 19.81], [79.31, 9.29], [68.97, 22.24], [79.49, 30.74]]]
	}
};

/** Faith on the island and the shore across from it. */
export const FAITH = {
	protestant: { label: 'Protestant by tradition', color: '#c98b66' },
	catholic: { label: 'Catholic by tradition', color: '#6f86a8' },
	mixed: { label: 'Mixed', color: '#a7899b' },
	buddhist: { label: 'Buddhist majority', color: '#d9a441' },
	hindu: { label: 'Hindu or Muslim majority', color: '#6f9a8c' }
};

/** @type {Record<string, keyof typeof FAITH>} */
export const BELIEF = {
	'GBR:England': 'protestant', 'GBR:Scotland': 'protestant', 'GBR:Wales': 'protestant',
	'GBR:Northern Ireland': 'mixed', IMN: 'protestant', JEY: 'protestant', GGY: 'protestant',
	NOR: 'protestant', IRL: 'catholic', FRA: 'catholic', BEL: 'catholic', LUX: 'catholic',
	NLD: 'mixed', DEU: 'mixed',
	'IND:Tamil Nadu': 'hindu', 'IND:Kerala': 'hindu', 'IND:Karnataka': 'hindu',
	'IND:Andhra Pradesh': 'hindu', 'IND:Puducherry': 'hindu'
};
for (const [id, language] of Object.entries(SPOKEN)) {
	if (id.startsWith('LKA:')) BELIEF[id] = language === 'sinhala' ? 'buddhist' : 'hindu';
}

/** The European Union's 27 members, for laying over South Asia at true scale. */
export const EU = new Set([
	'AUT', 'BEL', 'BGR', 'HRV', 'CYP', 'CZE', 'DNK', 'EST', 'FIN', 'ALD', 'FRA', 'DEU', 'GRC', 'HUN',
	'IRL', 'ITA', 'LVA', 'LTU', 'LUX', 'MLT', 'NLD', 'POL', 'PRT', 'ROU', 'SVK', 'SVN', 'ESP', 'SWE'
]);
