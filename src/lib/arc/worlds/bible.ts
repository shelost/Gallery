import type { GeoMap, Journey, Pt, World } from './index';

/*
 * Three real-world maps, switched like ages: the Near East from the Nile to
 * Mesopotamia (the main one, shown first), the land itself from Tsidon to the
 * Negev, and the Mediterranean of Paul\u2019s journeys. One frame wide enough for
 * Babylon and Rome would shrink the land of the story to a few pixels.
 *
 * Positions: OpenBible.info\u2019s Bible Geocoding Data (CC BY 4.0,
 * github.com/openbibleinfo/Bible-Geocoding-Data, read December 2026), taking
 * its highest-scored identification of each place, and Wikipedia\u2019s
 * coordinates (via its API) for the rest. Where OpenBible gives several
 * candidates with no clear winner the place is marked uncertain and the note
 * says so. Story references are by book, chapter and verse, with the book
 * names in their Hebrew or Greek forms as in universes/bible.ts; t values are
 * positions on that file\u2019s timeline.
 */

type Places = GeoMap['places'];
type Stop = NonNullable<Journey['stops']>[number];

const W = (title: string) => `Wikipedia: ${title}`;
const OB = (name: string, site: string) => `OpenBible.info: ${name} (${site}), CC BY 4.0`;

/** A stop at a named place on this map, in story order. */
const at = (ps: Places, name: string, t: number, note: string, is: Stop['is'] = 'real', alias?: string): Stop => {
	const p = ps.find((q) => q.name === name);
	if (!p) throw new Error(`bible map: no place called ${name}`);
	return { name: alias ?? name, at: [p.lon, p.lat], t, note, is, src: p.src };
};

// ---------------------------------------------------------------------------
// The Near East, from the Nile to Mesopotamia
// ---------------------------------------------------------------------------

const NE_PLACES: Places = [
	// Creation to Bavel
	{ name: 'Gan Eden (Eden)', lon: 47.4306, lat: 31.0158, kind: 'holy', rank: 2, t: 0.1, uncertain: true, src: W('Al-Qurnah'), note: 'Bereshit 2:10\u201314: a river leaves the garden and parts in four, two of them the Hiddeqel (Tigris) and the Perat (Euphrates). The place is unknown; this is the local tradition at al-Qurnah, where the two meet.' },
	{ name: 'Harei Ararat (mountains of Ararat)', lon: 44.2983, lat: 39.7019, kind: 'nature', rank: 1, t: 0.55, uncertain: true, src: W('Mount Ararat'), note: 'Bereshit 8:4: the ark comes to rest on the mountains of Ararat, the land of Urartu. The single peak now called Ararat took the name later.' },
	{ name: 'Qardu (Mount Judi)', lon: 42.3442, lat: 37.3694, kind: 'nature', rank: 3, t: 0.55, uncertain: true, src: W('Mount Judi'), note: 'The other old landing place of the ark: the Aramaic and Syriac versions read Qardu here, and the Quran names al-Judi.' },
	{ name: 'Erekh (Uruk)', lon: 45.6372, lat: 31.3242, kind: 'city', rank: 3, t: 0.8, src: W('Uruk'), note: 'Bereshit 10:10: one of the first cities of Nimrod\u2019s kingdom in the land of Shinar.' },
	{ name: 'Kalah (Nimrud)', lon: 43.3289, lat: 36.0981, kind: 'city', rank: 3, t: 0.8, src: W('Nimrud'), note: 'Bereshit 10:11: one of the cities built in Ashshur (Assyria).' },
	{ name: 'Bavel (Babylon)', lon: 44.4211, lat: 32.5425, kind: 'capital', rank: 1, t: 0.85, src: W('Babylon'), note: 'Bavel (\u05d1\u05d1\u05dc). Bereshit 11: the tower and the scattering of tongues. Later the capital of Nevukhadnetsar (Nebuchadnezzar), where Yehudah (Judah) is taken in exile and Daniyyel (Daniel) serves.' },
	// The patriarchs
	{ name: 'Ur Kasdim (Ur of the Chaldeans)', lon: 46.1051, lat: 30.9617, kind: 'city', rank: 1, t: 0.98, src: W('Ur'), note: 'Ur Kasdim (\u05d0\u05d5\u05e8 \u05db\u05e9\u05d3\u05d9\u05dd). Bereshit 11:31: Terah takes Avram (Abram), Sarai and Lot from Ur to go to Kenaan (Canaan). A tradition at Urfa in Turkey claims the name too.' },
	{ name: 'Haran', lon: 39.025, lat: 36.8708, kind: 'city', rank: 1, t: 1.0, src: W('Harran'), note: 'Haran (\u05d7\u05e8\u05df). Avram hears the call to go on to a land God will show him; Yaaqov (Jacob) later works twenty years here for Lavan (Laban).' },
	{ name: 'Shekhem (Shechem)', lon: 35.282, lat: 32.2136, kind: 'town', rank: 3, t: 1.03, src: W('Shechem'), note: 'Bereshit 12:6\u20137: at the oak of Moreh God promises Avram the land, and he builds his first altar.' },
	{ name: 'Bet El (Bethel)', lon: 35.2414, lat: 31.9228, kind: 'holy', rank: 3, t: 1.45, src: OB('Bethel', 'Beitin'), note: 'Bereshit 28: Yaaqov dreams of a ladder to heaven and names the place house of God.' },
	{ name: 'Hevron (Hebron)', lon: 35.1022, lat: 31.5251, kind: 'town', rank: 2, t: 1.35, src: OB('Hebron', 'Tel Rumeida'), note: 'Avraham buries Sarah in the cave of Makhpelah, where he, Yitshaq (Isaac) and Yaaqov are buried too; David is first crowned here.' },
	{ name: 'Beer Sheva (Beersheba)', lon: 34.8408, lat: 31.2447, kind: 'town', rank: 3, t: 1.25, src: OB('Beersheba', 'Tel Beer Sheva'), note: 'Bereshit 21: the well of the oath, dug by Avraham; Yitshaq and Yaaqov live here.' },
	// Egypt
	{ name: 'On (Heliopolis)', lon: 31.3075, lat: 30.1293, kind: 'holy', rank: 3, t: 1.78, src: W('Heliopolis (ancient Egypt)'), note: 'Bereshit 41:45: Yosef (Joseph), raised over Mitsrayim (Egypt), marries Asenat, daughter of the priest of On, city of the sun.' },
	{ name: 'Raamses (Rameses)', lon: 31.8342, lat: 30.7994, kind: 'city', rank: 1, t: 2.25, src: OB('Rameses', 'Qantir'), note: 'Shemot 1:11, 12:37: the Hebrews build the store city of Raamses, and the Exodus sets out from it. Identified with Pi-Ramesses at Qantir, in the land of Goshen.' },
	{ name: 'Pitom (Pithom)', lon: 31.9636, lat: 30.5475, kind: 'city', rank: 3, t: 2.0, uncertain: true, src: OB('Pithom', 'Tell er-Retaba'), note: 'Shemot 1:11: the other store city built by the Hebrew slaves. Tell er-Retaba and Tell el-Maskhuta are both proposed.' },
	{ name: 'Tsoan (Tanis)', lon: 31.88, lat: 30.9769, kind: 'city', rank: 3, t: 2.15, uncertain: true, src: W('Tanis'), note: 'Tehillim 78:12, 43: God works wonders \u201cin the field of Tsoan\u201d, the psalm\u2019s setting for the plagues.' },
	{ name: 'Nof (Memphis)', lon: 31.255, lat: 29.8494, kind: 'capital', rank: 2, t: 6.05, src: W('Memphis, Egypt'), note: 'The old capital of Mitsrayim. Yirmeyahu 44:1 names it among the cities where Judeans fled after Yerushalayim fell.' },
	{ name: 'Tahpanhes', lon: 32.1714, lat: 30.8606, kind: 'fortress', rank: 3, t: 6.04, src: W('Tahpanhes'), note: 'Yirmeyahu 43:7: after Yerushalayim falls, Yirmeyahu (Jeremiah) is taken here against his will.' },
	// The Exodus and the wilderness
	{ name: 'Midyan (Midian)', lon: 35.0122, lat: 28.4947, kind: 'realm', rank: 3, t: 2.06, uncertain: true, src: OB('Midian', 'al-Bad\u2019'), note: 'Moshe (Moses) flees here, marries Tsipporah (Zipporah) and keeps the flocks of Yitro (Jethro). Al-Bad\u2019, with its wells, is the local tradition.' },
	{ name: 'Har Sinai (Mount Sinai)', lon: 33.9754, lat: 28.5394, kind: 'holy', rank: 1, t: 2.38, uncertain: true, src: W('Mount Sinai'), note: 'Har Sinai (\u05d4\u05e8 \u05e1\u05d9\u05e0\u05d9), also called Horev (Horeb). Moshe receives the law. Jebel Musa has been the traditional mountain since the fourth century; others look in north Sinai, at Har Karkom, or in Arabia.' },
	{ name: 'Qadesh Barnea (Kadesh Barnea)', lon: 34.4222, lat: 30.6483, kind: 'site', rank: 2, t: 2.55, uncertain: true, src: OB('Kadesh-barnea', 'Ain el-Qudeirat'), note: 'The camp of most of the forty years: the spies go out from here, and Miryam (Miriam) dies here. Usually placed at Ain el-Qudeirat.' },
	{ name: 'Har Hor (Mount Hor)', lon: 35.4069, lat: 30.3169, kind: 'nature', rank: 3, t: 2.85, uncertain: true, src: W('Mount Hor'), note: 'Bemidbar 20:22\u201329: Aharon (Aaron) dies on the mountain. Jabal Harun by Petra is the old tradition; others look west of the Aravah.' },
	{ name: 'Etsyon Gever (Ezion-geber)', lon: 34.9803, lat: 29.5472, kind: 'port', rank: 3, t: 4.92, uncertain: true, src: W('Ezion-Geber'), note: 'Melakhim I 9:26: Shelomoh (Solomon) builds a fleet here, by Elat on the shore of the Yam Suf, to sail to Ofir. Tell el-Kheleifeh and the island of Jezirat Faraun are both proposed.' },
	{ name: 'Botsrah (Bozrah)', lon: 35.6072, lat: 30.7389, kind: 'capital', rank: 3, t: 5.6, src: W('Bozrah'), note: 'Capital of Edom. Yeshayahu 63:1 sees one coming from Botsrah in crimson garments.' },
	{ name: 'Har Nevo (Mount Nebo)', lon: 35.725, lat: 31.7667, kind: 'holy', rank: 2, t: 2.99, src: W('Mount Nebo'), note: 'Devarim 34: Moshe sees the whole promised land from the top of Pisgah, and dies.' },
	{ name: 'Rabbat Ammon (Rabbah)', lon: 35.9343, lat: 31.9547, kind: 'capital', rank: 3, t: 4.55, src: OB('Rabbah', 'Amman'), note: 'Shemuel II 11: Uriyyah (Uriah) is sent to the front of David\u2019s siege here to die.' },
	// The land, in brief (the second map shows it close)
	{ name: 'Yerushalayim (Jerusalem)', lon: 35.2342, lat: 31.7767, kind: 'capital', rank: 1, t: 4.45, src: OB('Jerusalem', 'the old city'), note: 'Yerushalayim (\u05d9\u05e8\u05d5\u05e9\u05dc\u05d9\u05dd). David takes it and brings the ark; Shelomoh builds the temple; Bavel burns it and the exiles rebuild it; Yeshua (Jesus) is crucified and rises here.' },
	{ name: 'Yeriho (Jericho)', lon: 35.4446, lat: 31.8717, kind: 'battle', rank: 3, t: 3.1, src: OB('Jericho', 'Tell es-Sultan'), note: 'Yehoshua 6: the walls fall to the trumpets.' },
	{ name: 'Yafo (Joppa)', lon: 34.7531, lat: 32.0522, kind: 'port', rank: 3, t: 5.45, src: W('Jaffa'), note: 'Yonah 1:3: Yonah (Jonah) takes ship here for Tarshish, running from God.' },
	{ name: 'Shomron (Samaria)', lon: 35.195, lat: 32.2764, kind: 'capital', rank: 3, t: 5.15, src: W('Samaria (ancient city)'), note: 'Capital of the northern kingdom, Yisrael (Israel), until Ashshur takes it.' },
	{ name: 'Megiddo', lon: 35.1844, lat: 32.5853, kind: 'battle', rank: 3, t: 5.92, src: W('Tel Megiddo'), note: 'King Yoshiyyahu (Josiah) falls here to Pharaoh Nekho. Harmagedon (Armageddon), the hill of Megiddo, is the last battle of the Apokalypsis.' },
	{ name: 'Tsor (Tyre)', lon: 35.1961, lat: 33.2708, kind: 'port', rank: 3, t: 4.88, src: W('Tyre, Lebanon'), note: 'Hiram king of Tsor sends cedar and craftsmen for the temple; Yehezqel (Ezekiel) laments its fall.' },
	{ name: 'Tsidon (Sidon)', lon: 35.3758, lat: 33.5606, kind: 'port', rank: 3, t: 5.15, src: W('Sidon'), note: 'Izevel (Jezebel) is a daughter of the king of the Tsidonians.' },
	{ name: 'Geval (Byblos)', lon: 35.6519, lat: 34.1236, kind: 'port', rank: 3, t: 4.88, src: W('Byblos'), note: 'Melakhim I 5:32: men of Geval dress the stone for the temple; Yehezqel 27:9 names its caulkers.' },
	{ name: 'Dammeseq (Damascus)', lon: 36.3094, lat: 33.5131, kind: 'capital', rank: 2, t: 9.1, src: W('Damascus'), note: 'Capital of Aram, Yisrael\u2019s enemy for generations. On the road to it Shaul (Paul) is blinded.' },
	{ name: 'Hamat (Hamath)', lon: 36.75, lat: 35.135, kind: 'city', rank: 3, t: 4.9, src: W('Hama'), note: 'The northern edge of Shelomoh\u2019s realm, \u201cfrom Lebo-hamat to the wadi of Mitsrayim\u201d (Melakhim I 8:65).' },
	{ name: 'Tadmor (Palmyra)', lon: 38.2681, lat: 34.5514, kind: 'city', rank: 3, t: 4.95, uncertain: true, src: W('Palmyra'), note: 'Divre Hayyamim II 8:4: Shelomoh builds Tadmor in the wilderness. The parallel in Melakhim reads Tamar, a town in Yehudah, so the link to Palmyra is not certain.' },
	{ name: 'Antiocheia (Antioch)', lon: 36.1817, lat: 36.2047, kind: 'city', rank: 3, t: 9.15, src: W('Antioch'), note: 'Praxeis 11:26: the followers are first called Christians here; Paul\u2019s journeys start from it.' },
	// The kingdoms fall: Ashshur and Bavel
	{ name: 'Ninveh (Nineveh)', lon: 43.1528, lat: 36.3594, kind: 'capital', rank: 1, t: 5.46, src: W('Nineveh'), note: 'Ninveh (\u05e0\u05d9\u05e0\u05d5\u05d4), the Assyrian capital. Yonah is sent to call it to repent, and it does; Nahum foretells its fall.' },
	{ name: 'Gozan', lon: 40.0397, lat: 36.8268, kind: 'city', rank: 3, t: 5.75, src: OB('Gozan', 'Tell Halaf'), note: 'Melakhim II 17:6: Ashshur takes Yisrael captive and settles them in Halah, on the Habor, the river of Gozan, and in the cities of the Medes.' },
	{ name: 'Karkemish (Carchemish)', lon: 38.0164, lat: 36.8294, kind: 'battle', rank: 3, t: 5.93, src: W('Carchemish'), note: 'Yirmeyahu 46:2: Nevukhadnetsar defeats Pharaoh Nekho here, and Bavel becomes master of the west.' },
	{ name: 'Rivlah (Riblah)', lon: 36.55, lat: 34.4333, kind: 'site', rank: 3, t: 6.02, src: W('Riblah'), note: 'Melakhim II 25:6\u20137: King Tsidqiyyahu (Zedekiah) is brought before Nevukhadnetsar, sees his sons killed, and is blinded.' },
	{ name: 'Nehar Kevar (the river Chebar)', lon: 45.2334, lat: 32.1264, kind: 'site', rank: 3, t: 6.1, uncertain: true, src: OB('Chebar', 'Shatt en-Nil, by Nippur'), note: 'Yehezqel 1:1, 3:15: among the exiles by the Kevar, at Tel Aviv, Yehezqel sees the heavens open. Taken to be the great canal by Nippur.' },
	{ name: 'Shushan (Susa)', lon: 48.2578, lat: 32.1906, kind: 'capital', rank: 2, t: 6.93, src: W('Susa'), note: 'The Persian court where Ester (Esther) becomes queen, Nehemyah (Nehemiah) serves the king\u2019s wine, and Daniyyel sees a vision by the Ulai.' },
	{ name: 'Ahmeta (Ecbatana)', lon: 48.5161, lat: 34.8064, kind: 'capital', rank: 3, t: 6.72, src: W('Ecbatana'), note: 'Ezra 6:2: the scroll of Koresh\u2019s (Cyrus\u2019s) decree is found in the citadel, and the rebuilding of the temple goes on.' }
];

const NEAR_EAST: GeoMap = {
	box: [26.6, 27.4, 51.0, 40.3],
	credit: 'OpenBible.info Bible Geocoding Data, CC BY 4.0',
	period:
		'Coasts and rivers are today\u2019s except in three places, drawn as they were: the head of the Persian Gulf and its marshes reached further north in Avraham\u2019s time (after modern reconstructions, which disagree on the line); the Perat (Euphrates) still ran past Ur; and the Pelusiac branch of the Nile, long silted up, flowed past Raamses.',
	places: NE_PLACES,
	routes: [
		{
			name: 'Avraham (Abraham)',
			note: 'Bereshit 11:31\u201323: from Ur up the Perat (Euphrates) to Haran, into Kenaan, down to Egypt in a famine and back. The road between stops is a sketch.',
			points: [
				[46.1051, 30.9617], [45.4, 31.75], [44.95, 32.25], [44.42, 32.54], [44.25, 33.06], [43.4, 33.45], [42.83, 33.65], [41.99, 34.37], [40.89, 34.55], [40.14, 35.33], [39.6, 35.7], [39.01, 35.95], [39.03, 36.4], [39.025, 36.8708],
				[38.0, 36.6], [37.16, 36.2], [36.75, 35.14], [36.31, 33.51], [35.75, 33.0], [35.282, 32.2136], [35.2414, 31.9228],
				[34.9, 31.05], [33.8, 31.1], [32.6, 31.0], [31.75, 30.7], [32.6, 31.0], [33.8, 31.1], [34.9, 31.05],
				[35.2414, 31.9228], [35.1053, 31.5565], [34.6065, 31.3821], [34.8408, 31.2447], [35.2356, 31.7778], [35.1022, 31.5251]
			],
			stops: [
				at(NE_PLACES, 'Ur Kasdim (Ur of the Chaldeans)', 0.98, 'Bereshit 11:31: Terah sets out with Avram, Sarai and Lot.'),
				at(NE_PLACES, 'Haran', 1.0, 'Bereshit 11:32\u201312:4: Terah dies; Avram is called to go on.'),
				at(NE_PLACES, 'Shekhem (Shechem)', 1.03, 'Bereshit 12:6\u20137: the oak of Moreh, the promise and the first altar.'),
				at(NE_PLACES, 'Bet El (Bethel)', 1.05, 'Bereshit 12:8: an altar between Bet El and Ai.'),
				{ name: 'Mitsrayim (Egypt)', at: [31.75, 30.7], t: 1.07, is: 'guess', src: 'Bereshit 12:10\u201320', note: 'Bereshit 12:10\u201320: famine drives them down to Egypt. The text names no city; the stop is set in the eastern Delta.' },
				at(NE_PLACES, 'Bet El (Bethel)', 1.1, 'Bereshit 13:3\u201312: back to Bet El; Lot chooses the plain of the Yarden (Jordan).'),
				{ name: 'Elonei Mamre (the oaks of Mamre)', at: [35.1053, 31.5565], t: 1.15, is: 'guess', src: OB('Mamre', 'Ramat el-Khalil'), note: 'Bereshit 13:18, 18: Avraham settles by the oaks of Mamre at Hevron and is visited by three strangers.' },
				{ name: 'Gerar', at: [34.6065, 31.3821], t: 1.2, is: 'guess', src: OB('Gerar', 'Tel Haror'), note: 'Bereshit 20: Avraham passes Sarah off as his sister to Avimelekh, king of Gerar.' },
				at(NE_PLACES, 'Beer Sheva (Beersheba)', 1.25, 'Bereshit 21:22\u201333: the well of the oath; Avraham plants a tamarisk.'),
				{ name: 'Moriyyah (Moriah)', at: [35.2356, 31.7778], t: 1.3, is: 'guess', src: OB('Moriah', 'Mount Moriah'), note: 'Bereshit 22: the binding of Yitshaq on a mountain in the land of Moriyyah. Divre Hayyamim II 3:1 puts Moriyyah at the temple mount.' },
				at(NE_PLACES, 'Hevron (Hebron)', 1.35, 'Bereshit 23: Sarah dies, and Avraham buys the cave of Makhpelah to bury her.')
			]
		},
		{
			name: 'Yaaqov (Jacob)',
			note: 'Bereshit 28\u201335 and 46: fleeing Esav (Esau) to Haran, twenty years with Lavan, the return through Gilad (Gilead), and at last down to Egypt. The places east of the Yarden are identifications.',
			points: [
				[34.8408, 31.2447], [35.2414, 31.9228], [35.55, 32.6], [35.9, 33.1], [36.31, 33.51], [36.75, 35.14], [37.16, 36.2], [39.025, 36.8708],
				[38.3, 36.4], [37.6, 35.6], [37.0, 34.5], [36.31, 33.51], [36.0, 32.7], [35.777, 32.1185], [35.6867, 32.1858], [35.6921, 32.187], [35.6212, 32.1966],
				[35.282, 32.2136], [35.2414, 31.9228], [35.2076, 31.7043], [35.1022, 31.5251], [34.8408, 31.2447], [34.3, 31.15], [33.4, 31.1], [32.6, 31.0], [31.8342, 30.7994]
			],
			stops: [
				at(NE_PLACES, 'Beer Sheva (Beersheba)', 1.44, 'Bereshit 28:10: Yaaqov leaves home, fleeing his brother.'),
				at(NE_PLACES, 'Bet El (Bethel)', 1.45, 'Bereshit 28:11\u201322: the ladder; he names the place Bet El, house of God.'),
				at(NE_PLACES, 'Haran', 1.47, 'Bereshit 29\u201331: Rahel (Rachel) and Leah, and twenty years of work for Lavan.'),
				{ name: 'Mitspah of Gilad (Mizpah)', at: [35.777, 32.1185], t: 1.52, is: 'guess', src: OB('Mizpah', 'Jel\u2019ad'), note: 'Bereshit 31:21\u201355: Lavan overtakes him in the hill country of Gilad; they raise a heap of stones as witness.' },
				{ name: 'Mahanayim (Mahanaim)', at: [35.6867, 32.1858], t: 1.53, is: 'guess', src: OB('Mahanaim', 'Tell edh-Dhahab el-Gharbi'), note: 'Bereshit 32:2\u20133: angels of God meet him.' },
				{ name: 'Penuel', at: [35.6921, 32.187], t: 1.54, is: 'guess', src: OB('Penuel', 'Tell edh-Dhahab esh-Sherqiyeh'), note: 'Bereshit 32:23\u201333: at the ford of the Yabboq (Jabbok) he wrestles until dawn and is named Yisrael.' },
				{ name: 'Sukkot (Succoth)', at: [35.6212, 32.1966], t: 1.55, is: 'guess', src: OB('Succoth', 'Tell Deir Alla'), note: 'Bereshit 33:17: he builds booths for his cattle.' },
				at(NE_PLACES, 'Shekhem (Shechem)', 1.56, 'Bereshit 33:18\u201334: he buys land outside the town; the violence over Dinah.'),
				at(NE_PLACES, 'Bet El (Bethel)', 1.57, 'Bereshit 35:1\u201315: God renews the promise.'),
				{ name: 'Bet Lehem (Bethlehem)', at: [35.2076, 31.7043], t: 1.58, is: 'real', src: OB('Bethlehem', 'Bethlehem'), note: 'Bereshit 35:16\u201320: Rahel dies giving birth to Binyamin (Benjamin) on the road to Efrat, that is Bet Lehem.' },
				at(NE_PLACES, 'Hevron (Hebron)', 1.59, 'Bereshit 35:27: home to Yitshaq at Mamre. Yosef\u2019s (Joseph\u2019s) story begins.'),
				at(NE_PLACES, 'Beer Sheva (Beersheba)', 1.89, 'Bereshit 46:1\u20134: old now, on the way down to Egypt, he is told not to be afraid.'),
				{ name: 'Goshen', at: [31.8342, 30.7994], t: 1.9, is: 'guess', src: OB('Goshen', 'around Qantir'), note: 'Bereshit 46:28\u201347:12: Yosef meets his father in Goshen, and the family settles there.' }
			]
		},
		{
			name: 'The Exodus',
			note: 'Shemot 12 to Devarim 34: from Raamses through the sea to Sinai, forty years round Qadesh, then round Edom to the plains of Moav (Moab).',
			reading:
				'One reading: the traditional southern route, with the sea crossed at the head of the Gulf of Suez and Sinai at Jebel Musa. Yam Suf means sea of reeds; scholars also put the crossing at the Bitter Lakes, Lake Timsah or the Sirbonian lagoon, and Sinai in the north of the peninsula, at Har Karkom or in Arabia, and many doubt the route can be known.',
			points: [
				[31.8342, 30.7994], [32.099, 30.5527], [32.3, 30.3], [32.55, 29.97], [32.75, 29.65], [32.9428, 29.346], [32.9158, 29.2547], [33.1, 29.0], [33.5367, 29.1478], [33.6119, 28.7125], [33.9733, 28.5397],
				[34.2, 28.75], [34.4217, 28.8969], [34.55, 29.6], [34.4222, 30.6483], [35.0, 30.45], [35.4069, 30.3169], [35.2, 29.9], [34.9803, 29.5472],
				[35.3, 29.8], [35.75, 30.3], [35.95, 30.95], [35.7766, 31.5022], [35.6737, 31.8402], [35.725, 31.7667]
			],
			stops: [
				at(NE_PLACES, 'Raamses (Rameses)', 2.25, 'Shemot 12:37: after the last plague the people set out on foot, about six hundred thousand men.'),
				{ name: 'Sukkot (Succoth)', at: [32.099, 30.5527], t: 2.26, is: 'guess', src: OB('Succoth', 'Tell el-Maskhuta'), note: 'Shemot 12:37, 13:20: the first camp; a pillar of cloud by day and fire by night goes ahead.' },
				{ name: 'Yam Suf (the sea)', at: [32.55, 29.97], t: 2.3, is: 'guess', src: OB('Red Sea', 'Gulf of Suez, one of its identifications'), note: 'Shemot 14\u201315: the waters part and Yisrael crosses on dry ground; Miryam sings. This reading puts it at the head of the Gulf of Suez.' },
				{ name: 'Marah', at: [32.9428, 29.346], t: 2.31, is: 'guess', src: OB('Marah', 'Ain Hawarah'), note: 'Shemot 15:22\u201326: bitter water made sweet.' },
				{ name: 'Elim', at: [32.9158, 29.2547], t: 2.32, is: 'guess', src: OB('Elim', 'Wadi Gharandal'), note: 'Shemot 15:27: twelve springs and seventy palms.' },
				{ name: 'Midbar Sin (the wilderness of Sin)', at: [33.5367, 29.1478], t: 2.33, is: 'guess', src: OB('Sin', 'Debbet er-Ramleh'), note: 'Shemot 16: quail in the evening, manna in the morning.' },
				{ name: 'Refidim (Rephidim)', at: [33.6119, 28.7125], t: 2.35, is: 'guess', src: OB('Rephidim', 'Wadi Feiran'), note: 'Shemot 17: water from the rock; Amaleq is beaten while Moshe\u2019s hands are held up.' },
				at(NE_PLACES, 'Har Sinai (Mount Sinai)', 2.38, 'Shemot 19\u201340: the covenant and the law; the golden calf; the tabernacle is made.', 'guess'),
				{ name: 'Hatserot (Hazeroth)', at: [34.4217, 28.8969], t: 2.5, is: 'guess', src: OB('Hazeroth', 'Ain el-Khadra'), note: 'Bemidbar 11:35\u201312:16: Miryam is struck with a skin disease and shut outside the camp seven days.' },
				at(NE_PLACES, 'Qadesh Barnea (Kadesh Barnea)', 2.55, 'Bemidbar 13\u201314, 20: the spies come back afraid, and the people are turned back for forty years.', 'guess'),
				at(NE_PLACES, 'Har Hor (Mount Hor)', 2.85, 'Bemidbar 20:22\u201329: Aharon dies, and Elazar (Eleazar) takes his robes.', 'guess'),
				at(NE_PLACES, 'Etsyon Gever (Ezion-geber)', 2.88, 'Devarim 2:8: they pass by Elat and Etsyon Gever, going round Edom.', 'guess'),
				{ name: 'Divon (Dibon)', at: [35.7766, 31.5022], t: 2.9, is: 'real', src: OB('Dibon', 'Tall Dhiban'), note: 'Bemidbar 33:45: Divon-gad, one of the last camps, north of the Arnon.' },
				{ name: 'Arvot Moav (the plains of Moab)', at: [35.6737, 31.8402], t: 2.95, is: 'guess', src: OB('Shittim', 'Tall el-Hammam'), note: 'Bemidbar 22\u201336: the camp at Shittim opposite Yeriho; Bilam (Balaam) is sent to curse and blesses instead.' },
				at(NE_PLACES, 'Har Nevo (Mount Nebo)', 2.99, 'Devarim 34: Moshe sees the land and dies; no one knows his grave.')
			]
		},
		{
			name: 'The exile to Bavel (Babylon)',
			note: 'Melakhim II 25: Yerushalayim falls, its king is judged at Rivlah, and the people are taken to Bavel. The road is not described; the line follows the usual way round the Fertile Crescent.',
			points: [
				[35.2342, 31.7767], [35.6, 32.9], [36.3094, 33.5131], [36.55, 34.4333], [36.75, 35.135], [37.16, 36.2], [38.0, 36.0], [39.01, 35.95], [40.14, 35.33], [40.89, 34.55], [41.99, 34.37], [42.83, 33.65], [44.25, 33.06], [44.4211, 32.5425], [45.2334, 32.1264]
			],
			stops: [
				at(NE_PLACES, 'Yerushalayim (Jerusalem)', 6.0, 'Melakhim II 25:1\u201310: after an eighteen-month siege the walls are broken and the temple burned. The first exiles, with King Yehoyakhin (Jehoiachin), were taken eleven years before.'),
				at(NE_PLACES, 'Rivlah (Riblah)', 6.02, 'Melakhim II 25:6\u20137: Tsidqiyyahu is judged and blinded.'),
				at(NE_PLACES, 'Bavel (Babylon)', 6.03, 'Tehillim 137: by the rivers of Bavel we sat down and wept.'),
				at(NE_PLACES, 'Nehar Kevar (the river Chebar)', 6.1, 'Yehezqel 37: among the exiles, the prophet sees a valley of dry bones live.', 'guess')
			]
		},
		{
			name: 'The return from exile',
			note: 'Ezra 1\u20133: Koresh of Paras (Cyrus of Persia) lets the exiles go home, and they rebuild the altar and the temple. Ezra later comes the same way (Ezra 7\u20138) and Nehemyah from Shushan; the road is not described.',
			points: [
				[44.4211, 32.5425], [44.25, 33.06], [42.83, 33.65], [41.99, 34.37], [40.89, 34.55], [40.14, 35.33], [39.01, 35.95], [38.0, 36.0], [37.16, 36.2], [36.75, 35.135], [36.3094, 33.5131], [35.6, 32.9], [35.2342, 31.7767]
			],
			stops: [
				at(NE_PLACES, 'Bavel (Babylon)', 6.6, 'Ezra 1: Koresh\u2019s decree; the temple vessels are given back.'),
				at(NE_PLACES, 'Yerushalayim (Jerusalem)', 6.62, 'Ezra 3: the altar is rebuilt and the foundations of the temple laid, with shouting and weeping.')
			]
		}
	],
	regions: [
		{ name: 'Mitsrayim (Egypt)', lon: 30.2, lat: 28.4 },
		{ name: 'Goshen', lon: 31.55, lat: 30.55 },
		{ name: 'Kenaan (Canaan)', lon: 35.3, lat: 32.85 },
		{ name: 'Aram', lon: 37.3, lat: 33.5 },
		{ name: 'Aram Naharayim', lon: 40.2, lat: 36.3 },
		{ name: 'Ashshur (Assyria)', lon: 43.7, lat: 36.9 },
		{ name: 'Shinar (Babylonia)', lon: 44.9, lat: 32.0 },
		{ name: 'Elam', lon: 47.8, lat: 32.8 },
		{ name: 'Madai (Media)', lon: 47.7, lat: 35.6 },
		{ name: 'Paras (Persia)', lon: 50.2, lat: 30.0 },
		{ name: 'Urartu (Ararat)', lon: 42.6, lat: 39.4 },
		{ name: 'Edom', lon: 35.85, lat: 30.3 },
		{ name: 'Moav (Moab)', lon: 36.05, lat: 31.3 },
		{ name: 'Midbar Paran (wilderness of Paran)', lon: 34.3, lat: 29.95 },
		{ name: 'Arabian desert', lon: 40.5, lat: 30.0 },
		{ name: 'Kittim (Cyprus)', lon: 33.2, lat: 35.1 }
	],
	features: {
		water: [
			{ name: 'Ha-Yam ha-Gadol (the Great Sea)', kind: 'sea', at: [31.0, 33.3], rank: 1 },
			{ name: 'Yam Suf (the Red Sea)', kind: 'sea', at: [34.6, 27.6], rank: 2 },
			{ name: 'Gulf of Suez', kind: 'gulf', at: [32.95, 29.05], angle: 62, rank: 2 },
			{ name: 'Gulf of Aqaba', kind: 'gulf', at: [34.72, 28.85], angle: -72, rank: 2 },
			{ name: 'Persian Gulf', kind: 'gulf', at: [50.0, 28.7], rank: 2 },
			{ name: 'Yeor (the Nile)', kind: 'river', at: [31.1, 28.9], angle: -80, rank: 1 },
			{ name: 'Perat (Euphrates)', kind: 'river', at: [41.4, 34.5], angle: 25, rank: 1 },
			{ name: 'Hiddeqel (Tigris)', kind: 'river', at: [44.1, 34.3], angle: 60, rank: 1 },
			{ name: 'Habor (Khabur)', kind: 'river', at: [40.75, 35.9], angle: 80, rank: 3 },
			{ name: 'Yarden (Jordan)', kind: 'river', at: [35.57, 32.3], angle: -85, rank: 3 },
			{ name: 'Yam Kinneret (Sea of Galilee)', kind: 'lake', at: [35.59, 32.82], rank: 3 },
			{ name: 'Yam ha-Melah (the Salt Sea)', kind: 'lake', at: [35.5, 31.5], rank: 2 },
			{ name: 'Bitter Lakes', kind: 'lake', at: [32.38, 30.32], rank: 3 },
			{ name: 'Lake Timsah', kind: 'lake', at: [32.28, 30.57], rank: 3 },
			{ name: 'Sirbonian lagoon', kind: 'lake', at: [33.16, 31.19], rank: 3 }
		],
		rivers: [
			{
				name: 'Pelusiac branch of the Nile',
				rank: 3,
				points: [[31.51, 30.5728], [31.7, 30.7], [31.8342, 30.7994], [32.05, 30.92], [32.3, 31.0], [32.545, 31.0417]]
			},
			{
				name: 'Old course of the Perat by Ur',
				rank: 3,
				points: [[45.6372, 31.3242], [45.85, 31.12], [46.1051, 30.9617], [46.4, 30.85], [46.9, 30.75]]
			}
		],
		biomes: [
			{
				kind: 'ocean',
				name: 'The old head of the Gulf',
				rank: 3,
				points: [[47.75, 29.4], [47.55, 29.75], [47.6, 30.15], [47.85, 30.55], [48.2, 30.75], [48.6, 30.6], [48.95, 30.35], [49.2, 30.05], [48.9, 29.9], [48.5, 29.95], [48.1, 29.7]]
			},
			{
				kind: 'marsh',
				name: 'The southern marshes',
				rank: 3,
				points: [[45.9, 31.2], [46.5, 31.6], [47.2, 31.9], [47.6, 31.6], [47.7, 31.0], [47.6, 30.6], [47.0, 30.6], [46.3, 30.8], [46.0, 30.9]]
			},
			{
				kind: 'forest',
				name: 'Cedars of Levanon (Lebanon)',
				rank: 2,
				points: [[35.85, 34.45], [36.15, 34.55], [36.25, 34.35], [36.0, 33.95], [35.75, 33.6], [35.6, 33.65], [35.75, 34.0]]
			}
		],
		ranges: [
			{ name: 'Harei Ararat (mountains of Ararat)', rank: 2, points: [[42.8, 39.4], [43.6, 39.55], [44.2983, 39.7019], [44.8, 39.75]] },
			{ name: 'Levanon (Lebanon)', rank: 2, points: [[36.45, 34.6], [36.1, 34.2], [35.85, 33.85], [35.6, 33.4]] },
			{ name: 'Hermon (Anti-Lebanon)', rank: 3, points: [[36.6, 34.3], [36.2, 33.8], [35.8575, 33.4161]] },
			{ name: 'Gilad (Gilead)', rank: 3, hills: true, points: [[35.8, 32.55], [35.78, 32.25], [35.75, 31.95]] },
			{ name: 'Har Yehudah (the Judaean hills)', rank: 3, hills: true, points: [[35.22, 32.0], [35.18, 31.7], [35.08, 31.4]] },
			{ name: 'Seir (the mountains of Edom)', rank: 3, points: [[35.55, 30.95], [35.55, 30.6], [35.5, 30.2], [35.35, 29.8]] },
			{ name: 'Sinai mountains', rank: 2, points: [[33.55, 28.95], [33.75, 28.75], [33.9754, 28.5394], [34.2, 28.25]] }
		],
		lines: [
			{
				name: 'Derekh ha-Melekh (the King\u2019s Highway)',
				kind: 'road',
				rank: 3,
				points: [[34.9803, 29.5472], [35.45, 30.15], [35.6072, 30.7389], [35.7014, 31.1806], [35.7766, 31.5022], [35.7955, 31.7161], [35.8091, 31.8008], [35.9343, 31.9547], [36.015, 32.4999], [36.2, 33.0], [36.3094, 33.5131]]
			},
			{
				name: 'Derekh Erets Pelishtim (the way of the Philistines)',
				kind: 'road',
				rank: 3,
				points: [[31.8342, 30.7994], [32.3, 30.9], [32.545, 31.0417], [33.3, 31.1], [33.8, 31.13], [34.25, 31.3], [34.4644, 31.504]]
			}
		]
	}
};

// ---------------------------------------------------------------------------
// The land, from Tsidon to the Negev
// ---------------------------------------------------------------------------

const LAND_PLACES: Places = [
	// The patriarchs
	{ name: 'Shekhem (Shechem)', lon: 35.2819, lat: 32.2136, kind: 'town', rank: 2, t: 1.03, src: OB('Shechem', 'Tell Balatah'), note: 'Avram\u2019s first altar in the land; Yaaqov buys a field here; Yosef\u2019s bones are buried here; the kingdom splits here at Rehavam\u2019s (Rehoboam\u2019s) crowning.' },
	{ name: 'Har Eval (Mount Ebal)', lon: 35.2733, lat: 32.234, kind: 'holy', rank: 3, t: 3.2, src: W('Mount Ebal'), note: 'Yehoshua 8:30\u201335: an altar, and the curses of the law read aloud facing Gerizim.' },
	{ name: 'Har Gerizim (Mount Gerizim)', lon: 35.2733, lat: 32.2009, kind: 'holy', rank: 3, t: 8.25, src: W('Mount Gerizim'), note: 'The mountain of blessing (Devarim 27). The Samaritan woman tells Yeshua her fathers worshipped on this mountain (Kata Ioannen 4:20).' },
	{ name: 'Bet El (Bethel)', lon: 35.2414, lat: 31.9228, kind: 'holy', rank: 2, t: 1.45, src: OB('Bethel', 'Beitin'), note: 'Yaaqov\u2019s ladder; later Yarovam (Jeroboam) sets up a golden calf here.' },
	{ name: 'Ai', lon: 35.2611, lat: 31.9169, kind: 'town', rank: 3, t: 3.15, uncertain: true, src: OB('Ai', 'et-Tell'), note: 'Yehoshua 7\u20138: the first attack fails because of Akhan\u2019s theft; the second takes the town. Et-Tell is the usual site, Khirbet el-Maqatir another.' },
	{ name: 'Elonei Mamre (the oaks of Mamre)', lon: 35.1053, lat: 31.5565, kind: 'holy', rank: 3, t: 1.15, uncertain: true, src: OB('Mamre', 'Ramat el-Khalil'), note: 'Bereshit 18: Avraham welcomes three strangers under the oaks and is promised a son.' },
	{ name: 'Hevron (Hebron)', lon: 35.1022, lat: 31.5251, kind: 'capital', rank: 1, t: 4.42, src: OB('Hebron', 'Tel Rumeida'), note: 'Hevron (\u05d7\u05d1\u05e8\u05d5\u05df). The cave of Makhpelah, tomb of the patriarchs; David reigns here seven years before Yerushalayim.' },
	{ name: 'Beer Sheva (Beersheba)', lon: 34.8408, lat: 31.2447, kind: 'town', rank: 2, t: 1.25, src: OB('Beersheba', 'Tel Beer Sheva'), note: 'The wells of Avraham and Yitshaq, and the land\u2019s southern edge: \u201cfrom Dan to Beer Sheva\u201d.' },
	{ name: 'Gerar', lon: 34.6065, lat: 31.3821, kind: 'town', rank: 3, t: 1.2, uncertain: true, src: OB('Gerar', 'Tel Haror'), note: 'Avraham, and later Yitshaq, pass their wives off as sisters to Avimelekh of Gerar.' },
	{ name: 'Sedom (Sodom)', lon: 35.523, lat: 31.2487, kind: 'ruin', rank: 3, t: 1.18, uncertain: true, src: OB('Sodom', 'Bab edh-Dhra, one candidate'), note: 'Bereshit 19: fire and sulphur fall; Lot\u2019s wife looks back. The site is unknown: some look south of the Salt Sea, others north of it at Tall el-Hammam.' },
	{ name: 'Tsoar (Zoar)', lon: 35.4877, lat: 31.0369, kind: 'town', rank: 3, t: 1.19, uncertain: true, src: OB('Zoar', 'al-Safi'), note: 'Bereshit 19:22\u201330: the small town Lot is allowed to flee to.' },
	{ name: 'Dotan (Dothan)', lon: 35.2399, lat: 32.4135, kind: 'town', rank: 3, t: 1.62, src: W('Tel Dothan'), note: 'Bereshit 37: Yosef\u2019s brothers throw him in a pit and sell him to traders bound for Egypt.' },
	{ name: 'Penuel', lon: 35.6921, lat: 32.187, kind: 'holy', rank: 3, t: 1.54, uncertain: true, src: OB('Penuel', 'Tell edh-Dhahab esh-Sherqiyeh'), note: 'Bereshit 32:23\u201333: Yaaqov wrestles until dawn by the Yabboq and is named Yisrael.' },
	{ name: 'Mahanayim (Mahanaim)', lon: 35.6867, lat: 32.1858, kind: 'town', rank: 3, t: 4.72, uncertain: true, src: OB('Mahanaim', 'Tell edh-Dhahab el-Gharbi'), note: 'Angels meet Yaaqov here; David waits here while his men fight Avshalom (Absalom), and hears of his death.' },
	{ name: 'Sukkot (Succoth)', lon: 35.6212, lat: 32.1966, kind: 'town', rank: 3, t: 1.55, uncertain: true, src: OB('Succoth', 'Tell Deir Alla'), note: 'Yaaqov builds booths for his cattle; Gideon later punishes its elders.' },
	{ name: 'Bet Lehem (Bethlehem)', lon: 35.2076, lat: 31.7043, kind: 'town', rank: 1, t: 7.85, src: OB('Bethlehem', 'Bethlehem'), note: 'Bet Lehem (\u05d1\u05d9\u05ea \u05dc\u05d7\u05dd). Rahel\u2019s grave on the road; Rut (Ruth) gleans in its fields; David\u2019s home; where Yeshua is born, as Matthew and Luke tell it.' },
	// Into the land
	{ name: 'Har Nevo (Mount Nebo)', lon: 35.725, lat: 31.7667, kind: 'holy', rank: 2, t: 2.99, src: W('Mount Nebo'), note: 'Devarim 34: Moshe sees the land from the top of Pisgah, and dies.' },
	{ name: 'Shittim', lon: 35.6737, lat: 31.8402, kind: 'site', rank: 3, t: 2.96, uncertain: true, src: OB('Shittim', 'Tall el-Hammam'), note: 'The last camp on the plains of Moav; Yehoshua sends the two spies from here to Rahav (Rahab) in Yeriho.' },
	{ name: 'Gilgal', lon: 35.46, lat: 31.8819, kind: 'holy', rank: 3, t: 3.05, uncertain: true, src: OB('Gilgal', 'Khirbet el-Mefjir'), note: 'Yehoshua 4: twelve stones from the riverbed of the Yarden are set up; later Shaul (Saul) is made king here.' },
	{ name: 'Yeriho (Jericho)', lon: 35.4446, lat: 31.8717, kind: 'battle', rank: 1, t: 3.1, src: OB('Jericho', 'Tell es-Sultan'), note: 'Yeriho (\u05d9\u05e8\u05d9\u05d7\u05d5). The walls fall to the trumpets of Yehoshua. In the Gospels, the Herodian town by it is where Zakkai (Zacchaeus) climbs a tree and Bartimai (Bartimaeus) is healed.' },
	{ name: 'Givon (Gibeon)', lon: 35.1834, lat: 31.8475, kind: 'town', rank: 3, t: 3.2, src: OB('Gibeon', 'el-Jib'), note: 'Yehoshua 10: the sun stands still over Givon; Shelomoh asks for wisdom here in a dream.' },
	{ name: 'Hatsor (Hazor)', lon: 35.5692, lat: 33.0183, kind: 'city', rank: 2, t: 3.25, src: OB('Hazor', 'Tel Hazor'), note: 'The head of the northern kingdoms, burned by Yehoshua; Yavin of Hatsor oppresses Yisrael in Devorah\u2019s day.' },
	{ name: 'Shiloh', lon: 35.2895, lat: 32.0557, kind: 'holy', rank: 2, t: 3.7, src: OB('Shiloh', 'Khirbet Seilun'), note: 'The tent of the ark in the days of the judges; Hannah prays for a son, and the boy Shemuel (Samuel) hears his name called in the night.' },
	{ name: 'Dan', lon: 35.652, lat: 33.249, kind: 'holy', rank: 2, t: 5.02, src: OB('Dan', 'Tel Dan'), note: 'The northern edge of the land; Yarovam sets up the second golden calf here.' },
	// The judges
	{ name: 'Har Tavor (Mount Tabor)', lon: 35.3929, lat: 32.6863, kind: 'nature', rank: 2, t: 3.45, src: OB('Mount Tabor', 'Jebel et-Tur'), note: 'Shofetim 4: Devorah (Deborah) sends Baraq down from Tavor against Sisera. Since the fourth century, also the traditional mountain of the transfiguration.' },
	{ name: 'Ein Harod (spring of Harod)', lon: 35.3908, lat: 32.5603, kind: 'nature', rank: 3, t: 3.5, src: W('Ein Harod'), note: 'Shofetim 7: Gideon\u2019s army is cut to the three hundred who lap water like dogs.' },
	{ name: 'Tsorah (Zorah)', lon: 34.9853, lat: 31.774, kind: 'village', rank: 3, t: 3.8, src: OB('Zorah', 'Tel Tzora'), note: 'Shofetim 13: Shimshon (Samson) is born here, promised by an angel.' },
	{ name: 'Timnah', lon: 34.9103, lat: 31.7848, kind: 'town', rank: 3, t: 3.81, src: OB('Timnah', 'Tel Batash'), note: 'Shofetim 14: Shimshon kills a lion on the way to marry a Philistine woman of Timnah.' },
	{ name: 'Azzah (Gaza)', lon: 34.4644, lat: 31.504, kind: 'city', rank: 2, t: 3.88, src: OB('Gaza', 'Tell Harube'), note: 'Shofetim 16: blind and in chains, Shimshon pulls down the temple of Dagon.' },
	{ name: 'Ashdod', lon: 34.6578, lat: 31.7572, kind: 'city', rank: 3, t: 3.92, src: OB('Ashdod', 'Tel Ashdod'), note: 'Shemuel I 5: the captured ark is set in Dagon\u2019s temple, and Dagon falls on his face.' },
	{ name: 'Eqron (Ekron)', lon: 34.8519, lat: 31.7775, kind: 'city', rank: 3, t: 3.93, src: OB('Ekron', 'Tel Miqne'), note: 'Shemuel I 5\u20136: the ark is passed on to Eqron, which sends it home on a cart.' },
	{ name: 'Ashqelon (Ashkelon)', lon: 34.5458, lat: 31.6639, kind: 'port', rank: 3, t: 4.42, src: OB('Ashkelon', 'Tel Ashkelon'), note: 'Shemuel II 1:20: \u201ctell it not in Gat, publish it not in the streets of Ashqelon\u201d, David\u2019s lament for Shaul.' },
	{ name: 'Gat (Gath)', lon: 34.8469, lat: 31.6997, kind: 'city', rank: 3, t: 4.2, src: OB('Gath', 'Tell es-Safi'), note: 'Home of Golyat (Goliath); David later hides here from Shaul, feigning madness.' },
	{ name: 'Qiryat Yearim (Kiriath-jearim)', lon: 35.1038, lat: 31.809, kind: 'holy', rank: 3, t: 3.95, src: OB('Kiriath-jearim', 'Deir el-Azar'), note: 'Shemuel I 7: the ark stays here twenty years before David brings it up to Yerushalayim.' },
	// The kingdom
	{ name: 'Ramah', lon: 35.2316, lat: 31.8543, kind: 'town', rank: 3, t: 4.0, src: OB('Ramah', 'al-Ram'), note: 'Shemuel\u2019s home. Yirmeyahu 31:15: a voice in Ramah, Rahel weeping for her children.' },
	{ name: 'Mitspah (Mizpah)', lon: 35.2164, lat: 31.8851, kind: 'holy', rank: 3, t: 4.02, src: OB('Mizpah', 'Tell en-Nasbeh'), note: 'Shemuel I 10: Shaul is chosen king by lot. After the fall of Yerushalayim, Gedalyahu (Gedaliah) governs from here.' },
	{ name: 'Givat Shaul (Gibeah)', lon: 35.2307, lat: 31.8231, kind: 'capital', rank: 3, t: 4.05, uncertain: true, src: OB('Gibeah', 'Tell el-Ful'), note: 'Shaul\u2019s home and seat as king, where David plays the lyre to calm him.' },
	{ name: 'Emeq ha-Elah (Valley of Elah)', lon: 34.998, lat: 31.6754, kind: 'battle', rank: 2, t: 4.2, src: OB('Valley of Elah', 'the valley'), note: 'Shemuel I 17: David kills Golyat with a sling and a stone.' },
	{ name: 'Adullam', lon: 35.0017, lat: 31.6517, kind: 'nature', rank: 3, t: 4.28, src: OB('Adullam', 'Khirbet esh-Sheikh Madhkur'), note: 'Shemuel I 22: David hides in the cave of Adullam, and four hundred outcasts gather to him.' },
	{ name: 'Ein Gedi (En-gedi)', lon: 35.3833, lat: 31.45, kind: 'nature', rank: 3, t: 4.3, src: OB('Engedi', 'Ein Gedi'), note: 'Shemuel I 24: David cuts the corner of Shaul\u2019s robe in a cave and spares his life.' },
	{ name: 'Ein Dor (Endor)', lon: 35.3902, lat: 32.6436, kind: 'village', rank: 3, t: 4.38, uncertain: true, src: OB('En-dor', 'Khirbet es-Safsafa'), note: 'Shemuel I 28: the night before his last battle Shaul asks a medium to call up Shemuel.' },
	{ name: 'Har ha-Gilboa (Mount Gilboa)', lon: 35.4144, lat: 32.4339, kind: 'battle', rank: 2, t: 4.4, src: OB('Mount Gilboa', 'the ridge'), note: 'Shemuel I 31: Shaul and Yehonatan (Jonathan) fall in battle with the Philistines.' },
	{ name: 'Bet Shean (Beth-shan)', lon: 35.5031, lat: 32.5036, kind: 'fortress', rank: 3, t: 4.41, src: OB('Beth-shan', 'Tel Bet Shean'), note: 'The Philistines hang Shaul\u2019s body on its wall, and the men of Yavesh Gilad take it down by night.' },
	{ name: 'Yavesh Gilad (Jabesh-gilead)', lon: 35.6823, lat: 32.4024, kind: 'town', rank: 3, t: 4.41, uncertain: true, src: OB('Jabesh-gilead', 'Tell el-Maqlub'), note: 'Shaul\u2019s first victory saves it; its men repay him by burying his bones.' },
	{ name: 'Yerushalayim (Jerusalem)', lon: 35.2342, lat: 31.7767, kind: 'capital', rank: 1, t: 4.45, src: OB('Jerusalem', 'the old city'), note: 'Yerushalayim (\u05d9\u05e8\u05d5\u05e9\u05dc\u05d9\u05dd). David takes the Yevusite (Jebusite) city and dances before the ark; Shelomoh builds the temple; Bavel burns it; the exiles rebuild it; Yeshua is crucified and rises here, and the church begins at Pentecost.' },
	{ name: 'Har ha-Zetim (Mount of Olives)', lon: 35.2457, lat: 31.7779, kind: 'holy', rank: 3, t: 8.82, src: OB('Mount of Olives', 'the ridge'), note: 'David climbs it weeping as he flees Avshalom; Yeshua rides down it into the city, prays at Gat Shemanim (Gethsemane) at its foot, and is taken up from it.' },
	{ name: 'Rabbat Ammon (Rabbah)', lon: 35.9343, lat: 31.9547, kind: 'capital', rank: 3, t: 4.55, src: OB('Rabbah', 'Amman'), note: 'Shemuel II 11: Uriyyah is sent to the front of the siege to die.' },
	{ name: 'Gezer', lon: 34.9192, lat: 31.8592, kind: 'fortress', rank: 3, t: 4.9, src: OB('Gezer', 'Tel Gezer'), note: 'Melakhim I 9:15\u201317: Pharaoh burns it and gives it to his daughter, Shelomoh\u2019s wife; Shelomoh rebuilds it with Hatsor and Megiddo.' },
	{ name: 'Megiddo', lon: 35.1844, lat: 32.5853, kind: 'battle', rank: 2, t: 5.92, src: OB('Megiddo', 'Tel Megiddo'), note: 'One of Shelomoh\u2019s chariot cities; King Yoshiyyahu falls here to Pharaoh Nekho. Harmagedon (Armageddon), the hill of Megiddo, is the last battle of the Apokalypsis.' },
	// Israel and Judah
	{ name: 'Tirtsah (Tirzah)', lon: 35.3378, lat: 32.2874, kind: 'capital', rank: 3, t: 5.08, src: OB('Tirzah', 'Tell el-Farah'), note: 'The first capital of the northern kingdom; Zimri burns the palace over himself after seven days as king.' },
	{ name: 'Shomron (Samaria)', lon: 35.195, lat: 32.2761, kind: 'capital', rank: 1, t: 5.15, src: OB('Samaria', 'Sebastia'), note: 'Shomron (\u05e9\u05de\u05e8\u05d5\u05df). Omri\u2019s capital, the city of Ahav (Ahab) and Izevel (Jezebel), taken by Ashshur; Philip preaches here in Praxeis 8.' },
	{ name: 'Yizreel (Jezreel)', lon: 35.328, lat: 32.5579, kind: 'capital', rank: 3, t: 5.2, src: OB('Jezreel', 'Tel Yizre\u2019el'), note: 'Ahav takes Navot\u2019s (Naboth\u2019s) vineyard here; Izevel is thrown from a window.' },
	{ name: 'Har ha-Karmel (Mount Carmel)', lon: 35.0233, lat: 32.6725, kind: 'holy', rank: 2, t: 5.18, src: OB('Mount Carmel', 'the ridge'), note: 'Melakhim I 18: Eliyyahu (Elijah) calls down fire on his altar against the prophets of Baal. The Muhraqa on the ridge is the traditional place.' },
	{ name: 'Tsarfat (Zarephath)', lon: 35.2951, lat: 33.4642, kind: 'village', rank: 3, t: 5.16, src: OB('Zarephath', 'Sarepta'), note: 'Melakhim I 17: a widow\u2019s flour and oil do not run out, and Eliyyahu raises her son.' },
	{ name: 'Shunem', lon: 35.3343, lat: 32.6056, kind: 'village', rank: 3, t: 5.27, src: OB('Shunem', 'Sulam'), note: 'Melakhim II 4: Elisha raises the son of the woman who gave him a room.' },
	{ name: 'Ramot Gilad (Ramoth-gilead)', lon: 36.015, lat: 32.4999, kind: 'battle', rank: 3, t: 5.22, uncertain: true, src: OB('Ramoth-gilead', 'Tall er-Rumeith'), note: 'Melakhim I 22: Ahav goes to war in disguise and is killed by an arrow drawn at random.' },
	{ name: 'Divon (Dibon)', lon: 35.7766, lat: 31.5022, kind: 'town', rank: 3, t: 5.25, src: OB('Dibon', 'Tall Dhiban'), note: 'A town of Moav; the stone of King Mesha, found here, tells his side of Melakhim II 3.' },
	{ name: 'Qir Heres (Kir-hareseth)', lon: 35.7014, lat: 31.1806, kind: 'fortress', rank: 3, t: 5.28, src: OB('Kir-hareseth', 'Kerak'), note: 'Melakhim II 3:25\u201327: besieged, the king of Moav sacrifices his son on the wall, and the armies go home.' },
	{ name: 'Heshbon', lon: 35.8091, lat: 31.8008, kind: 'capital', rank: 3, t: 2.92, uncertain: true, src: OB('Heshbon', 'Tell Hesban'), note: 'Bemidbar 21: the city of Sihon, king of the Amorites, taken on the way in.' },
	{ name: 'Teqoa (Tekoa)', lon: 35.2105, lat: 31.6325, kind: 'village', rank: 3, t: 5.49, src: OB('Tekoa', 'Khirbet Teku\u2019a'), note: 'Home of Amos, a herdsman and dresser of sycamore figs, sent to prophesy against Yisrael.' },
	{ name: 'Anatot (Anathoth)', lon: 35.2619, lat: 31.8132, kind: 'village', rank: 3, t: 5.88, src: OB('Anathoth', 'Anata'), note: 'Yirmeyahu\u2019s home; he buys a field here while Bavel besieges the city, as a sign that the land will be bought again.' },
	{ name: 'Lakhish (Lachish)', lon: 34.8492, lat: 31.5653, kind: 'fortress', rank: 3, t: 5.65, src: OB('Lachish', 'Tell ed-Duweir'), note: 'Melakhim II 18:14: Sanheriv (Sennacherib) besieges it and King Hizqiyyahu (Hezekiah) sends tribute.' },
	{ name: 'Yafo (Joppa)', lon: 34.753, lat: 32.0545, kind: 'port', rank: 2, t: 5.45, src: OB('Joppa', 'Jaffa'), note: 'Yonah takes ship here for Tarshish; Kefa (Peter) raises Tavita (Tabitha) and sees a sheet let down from heaven.' },
	{ name: 'Emmaus', lon: 34.9895, lat: 31.8393, kind: 'village', rank: 3, t: 8.97, uncertain: true, src: OB('Emmaus', 'Emmaus Nicopolis, one candidate'), note: 'Judah the Maccabee beats Gorgias here (1 Makkabaion 4). In Luke 24 two disciples meet the risen Yeshua on the road to an Emmaus; this is one of several candidates.' },
	// The life of Jesus
	{ name: 'Natsrat (Nazareth)', lon: 35.2977, lat: 32.7021, kind: 'village', rank: 1, t: 8.1, src: OB('Nazareth', 'Nazareth'), note: 'Natsrat (\u05e0\u05e6\u05e8\u05ea, a Hebrew spelling known only from later sources; Greek \u039d\u03b1\u03b6\u03b1\u03c1\u03ad\u03c4). Yeshua grows up here, and is rejected in its synagogue.' },
	{ name: 'Kana (Cana)', lon: 35.3027, lat: 32.8222, kind: 'village', rank: 3, t: 8.18, uncertain: true, src: OB('Cana', 'Khirbet Qana'), note: 'Kata Ioannen 2: water turned into wine at a wedding. Khirbet Qana is the likeliest site; Kafr Kanna is the old pilgrim one.' },
	{ name: 'Kefar Nahum (Capernaum)', lon: 35.575, lat: 32.8811, kind: 'town', rank: 1, t: 8.2, src: OB('Capernaum', 'Tell Hum'), note: 'His base by the lake: Shimon Kefa\u2019s (Simon Peter\u2019s) house, the synagogue, the paralysed man let down through the roof.' },
	{ name: 'Korazin (Chorazin)', lon: 35.5639, lat: 32.9114, kind: 'village', rank: 3, t: 8.4, src: OB('Chorazin', 'Khirbet Karraza'), note: 'Kata Matthaion 11:21: \u201cwoe to you, Korazin\u201d, a town that saw his deeds and did not repent.' },
	{ name: 'Bet Tsaida (Bethsaida)', lon: 35.631, lat: 32.9104, kind: 'village', rank: 3, t: 8.56, uncertain: true, src: OB('Bethsaida', 'et-Tell'), note: 'Home of Philip, Andreas and Kefa; a blind man is healed in two stages here. Et-Tell and el-Araj are both proposed.' },
	{ name: 'Magdala', lon: 35.5136, lat: 32.8271, kind: 'town', rank: 3, t: 8.3, src: OB('Magdala', 'Majdal'), note: 'Home of Miryam of Magdala (Mary Magdalene), first to find the empty tomb.' },
	{ name: 'Ginnosar (Gennesaret)', lon: 35.5072, lat: 32.8606, kind: 'site', rank: 3, t: 8.45, src: OB('Gennesaret', 'el-Ghuweir'), note: 'Kata Markon 6:53\u201356: the sick are laid in the marketplaces to touch the fringe of his cloak.' },
	{ name: 'Tverya (Tiberias)', lon: 35.5442, lat: 32.7736, kind: 'city', rank: 3, t: 8.45, src: OB('Tiberias', 'Tiberias'), note: 'Herod Antipas\u2019s new capital on the lake; boats come from it after the feeding of the five thousand (Kata Ioannen 6:23).' },
	{ name: 'Kursi (Gergesa)', lon: 35.6504, lat: 32.8261, kind: 'holy', rank: 3, t: 8.35, uncertain: true, src: OB('Gergesa', 'Kursi'), note: 'Kata Markon 5: a man possessed by Legion is healed and the pigs rush into the lake. Kursi is the traditional place; the Gospels name Gerasa or Gadara.' },
	{ name: 'Gadara', lon: 35.6794, lat: 32.656, kind: 'city', rank: 3, t: 8.35, src: OB('Gadara', 'Umm Qais'), note: 'A city of the Decapolis; Kata Matthaion 8 sets the healing of the possessed in the country of the Gadarenes.' },
	{ name: 'Gerasa', lon: 35.8914, lat: 32.2723, kind: 'city', rank: 3, t: 8.35, src: OB('Gerasa', 'Jerash'), note: 'A city of the Decapolis; Mark and Luke say the country of the Gerasenes, though Gerasa is far from the lake.' },
	{ name: 'Nain', lon: 35.3501, lat: 32.6307, kind: 'village', rank: 3, t: 8.3, src: OB('Nain', 'Nein'), note: 'Kata Loukan 7: Yeshua stops a funeral and raises a widow\u2019s only son.' },
	{ name: 'Kaisareia Philippou (Caesarea Philippi)', lon: 35.6933, lat: 33.2461, kind: 'holy', rank: 2, t: 8.6, src: OB('Caesarea Philippi', 'Banias'), note: 'Kata Markon 8:27\u201329: \u201cwho do you say that I am?\u201d Kefa answers, \u201cyou are the Messiah\u201d.' },
	{ name: 'Har Hermon (Mount Hermon)', lon: 35.8575, lat: 33.4161, kind: 'nature', rank: 2, src: W('Mount Hermon'), note: 'The snow peak of the north, the dew of Hermon in Tehillim 133. Some put the transfiguration here rather than on Tavor.' },
	{ name: 'Sukhar (Sychar)', lon: 35.289, lat: 32.2178, kind: 'village', rank: 3, t: 8.25, uncertain: true, src: OB('Sychar', 'Askar'), note: 'Kata Ioannen 4: at Yaaqov\u2019s well Yeshua asks a Samaritan woman for a drink.' },
	{ name: 'Bet Anyah beyond the Yarden', lon: 35.5503, lat: 31.8371, kind: 'holy', rank: 2, t: 8.16, uncertain: true, src: OB('Bethany', 'al-Maghtas'), note: 'Kata Ioannen 1:28: Yohanan (John) baptises here, and Yeshua is baptised. Al-Maghtas is the traditional site, where Eliyyahu was also said to be taken up.' },
	{ name: 'Bet Anyah (Bethany)', lon: 35.2559, lat: 31.7717, kind: 'village', rank: 3, t: 8.78, src: OB('Bethany', 'al-Eizariya'), note: 'Home of Marta (Martha), Miryam and Elazar (Lazarus), whom Yeshua calls out of the tomb.' },
	{ name: 'Kaisareia (Caesarea)', lon: 34.8917, lat: 32.5, kind: 'port', rank: 2, t: 9.12, src: OB('Caesarea', 'Caesarea Maritima'), note: 'Herod\u2019s harbour city: Kefa baptises the centurion Kornelios (Cornelius); Paul is held here two years before he appeals to Caesar.' },
	{ name: 'Lod (Lydda)', lon: 34.8881, lat: 31.9519, kind: 'town', rank: 3, t: 9.11, src: W('Lod'), note: 'Praxeis 9:32\u201335: Kefa heals Aineas (Aeneas), bedridden eight years.' },
	{ name: 'Akko (Ptolemais)', lon: 35.0692, lat: 32.9214, kind: 'port', rank: 3, t: 9.46, src: OB('Ptolemais', 'Acre'), note: 'Paul stays a day with the believers on his last voyage to Yerushalayim (Praxeis 21:7).' },
	{ name: 'Tsor (Tyre)', lon: 35.1961, lat: 33.2708, kind: 'port', rank: 2, t: 8.5, src: OB('Tyre', 'Tyre'), note: 'Hiram\u2019s city; a Syrophoenician woman here wins healing for her daughter (Kata Markon 7:24\u201330).' },
	{ name: 'Tsidon (Sidon)', lon: 35.3719, lat: 33.561, kind: 'port', rank: 3, t: 8.51, src: OB('Sidon', 'Sidon'), note: 'City of the Phoenicians; Yeshua passes through it, and Paul\u2019s ship calls here on the way to Rome.' },
	{ name: 'Dammeseq (Damascus)', lon: 36.3064, lat: 33.5111, kind: 'capital', rank: 1, t: 9.1, src: OB('Damascus', 'Damascus'), note: 'Naaman\u2019s city; Shaul is led blind into it and healed in the street called Straight.' }
];

const LAND: GeoMap = {
	box: [32.9, 30.95, 37.95, 33.7],
	credit: 'OpenBible.info Bible Geocoding Data, CC BY 4.0',
	period:
		'Coasts and rivers are today\u2019s except Lake Hula and its marshes, drained in the 1950s, and the southern basin of the Salt Sea, now dry and cut into evaporation ponds; both are drawn as they were.',
	places: LAND_PLACES,
	routes: [
		{
			name: 'Yeshua (Jesus), as Mark tells it',
			note: 'Kata Markon 1\u201315: from his baptism through Galilee and its borders, then up to Yerushalayim for the last week.',
			reading:
				'Mark\u2019s order, one reading: the Gospels arrange the ministry differently, and in John Yeshua goes up to Yerushalayim several times. Several stops are traditional identifications.',
			points: [
				[35.2977, 32.7021], [35.5, 32.4], [35.55, 32.0], [35.5503, 31.8371], [35.4306, 31.8747], [35.5, 32.3], [35.575, 32.8811], [35.6504, 32.8261], [35.575, 32.8811], [35.2977, 32.7021],
				[35.5072, 32.8606], [35.35, 33.0], [35.1961, 33.2708], [35.3719, 33.561], [35.7, 33.3], [35.8, 32.7167], [35.5136, 32.8271], [35.631, 32.9104], [35.6933, 33.2461],
				[35.3929, 32.6863], [35.575, 32.8811], [35.62, 32.45], [35.6, 32.0], [35.4362, 31.8519], [35.2559, 31.7717], [35.2356, 31.7778], [35.2394, 31.7794], [35.2298, 31.7784]
			],
			stops: [
				at(LAND_PLACES, 'Natsrat (Nazareth)', 8.15, 'Kata Markon 1:9: he comes from Natsrat of Galilee.'),
				at(LAND_PLACES, 'Bet Anyah beyond the Yarden', 8.16, 'Kata Markon 1:9\u201311: baptised by Yohanan in the Yarden; the Spirit comes down like a dove.', 'guess'),
				{ name: 'The wilderness', at: [35.4306, 31.8747], t: 8.17, is: 'guess', src: W('Mount of Temptation'), note: 'Kata Markon 1:12\u201313: forty days, tempted by Satan. Set at the traditional Mount of Temptation above Yeriho.' },
				at(LAND_PLACES, 'Kefar Nahum (Capernaum)', 8.2, 'Kata Markon 1:16\u201334: he calls the fishermen and heals in the town.'),
				at(LAND_PLACES, 'Kursi (Gergesa)', 8.35, 'Kata Markon 4:35\u20135:20: a storm stilled on the crossing, and Legion cast out.', 'guess', 'Country of the Gerasenes'),
				at(LAND_PLACES, 'Natsrat (Nazareth)', 8.4, 'Kata Markon 6:1\u20136: a prophet without honour in his home town.'),
				at(LAND_PLACES, 'Ginnosar (Gennesaret)', 8.45, 'Kata Markon 6:53\u201356: after walking on the water, he lands and the sick are brought to him.'),
				at(LAND_PLACES, 'Tsor (Tyre)', 8.5, 'Kata Markon 7:24\u201330: the Syrophoenician woman.'),
				at(LAND_PLACES, 'Tsidon (Sidon)', 8.51, 'Kata Markon 7:31: back by way of Tsidon.'),
				{ name: 'The Decapolis', at: [35.8, 32.7167], t: 8.52, is: 'guess', src: OB('Decapolis', 'the region'), note: 'Kata Markon 7:31\u20138:9: a deaf man healed; four thousand fed.' },
				at(LAND_PLACES, 'Magdala', 8.54, 'Kata Markon 8:10: the district of Dalmanutha, perhaps Magdala.', 'guess', 'Dalmanutha'),
				at(LAND_PLACES, 'Bet Tsaida (Bethsaida)', 8.56, 'Kata Markon 8:22\u201326: a blind man sees people like trees walking, then clearly.', 'guess'),
				at(LAND_PLACES, 'Kaisareia Philippou (Caesarea Philippi)', 8.6, 'Kata Markon 8:27\u201338: Kefa\u2019s confession; the first warning of the cross.'),
				at(LAND_PLACES, 'Har Tavor (Mount Tabor)', 8.62, 'Kata Markon 9:2\u20138: transfigured on a high mountain with Moshe and Eliyyahu. Tavor is the tradition; Hermon is nearer.', 'guess', 'A high mountain'),
				at(LAND_PLACES, 'Kefar Nahum (Capernaum)', 8.65, 'Kata Markon 9:33\u201337: who is the greatest; a child set among them.'),
				{ name: 'Yeriho (Jericho)', at: [35.4362, 31.8519], t: 8.8, is: 'real', src: OB('Jericho', 'Tell el-Alayiq, the Herodian town'), note: 'Kata Markon 10:46\u201352: blind Bartimai calls out and is healed.' },
				at(LAND_PLACES, 'Bet Anyah (Bethany)', 8.82, 'Kata Markon 11:1\u201311: he rides a colt down the Mount of Olives into the city.'),
				{ name: 'The temple', at: [35.2356, 31.7778], t: 8.83, is: 'real', src: OB('Moriah', 'Mount Moriah, the temple mount'), note: 'Kata Markon 11:15\u201313:37: he drives out the traders and teaches in the courts.' },
				{ name: 'Gat Shemanim (Gethsemane)', at: [35.2394, 31.7794], t: 8.9, is: 'guess', src: OB('Gethsemane', 'Gethsemane'), note: 'Kata Markon 14:32\u201352: he prays, and is arrested; Kefa denies him in the high priest\u2019s courtyard.' },
				{ name: 'Golgota (Golgotha)', at: [35.2298, 31.7784], t: 8.93, is: 'guess', src: W('Church of the Holy Sepulchre'), note: 'Kata Markon 15:22\u201316:8: crucified at the place of the skull; on the third day the tomb is empty. The Church of the Holy Sepulchre is the traditional site.' }
			]
		},
		{
			name: 'The birth, as Luke tells it',
			note: 'Kata Loukan 2: Yosef and Miryam go up from Natsrat to Bet Lehem for the census, present the child at the temple, and go home. Matthew tells instead of a flight to Egypt.',
			points: [[35.2977, 32.7021], [35.32, 32.45], [35.2819, 32.2136], [35.24, 31.92], [35.2342, 31.7767], [35.2076, 31.7043], [35.2342, 31.7767], [35.24, 31.92], [35.2819, 32.2136], [35.32, 32.45], [35.2977, 32.7021]],
			stops: [
				at(LAND_PLACES, 'Natsrat (Nazareth)', 7.84, 'Kata Loukan 2:4\u20135: they go up to be registered.'),
				at(LAND_PLACES, 'Bet Lehem (Bethlehem)', 7.85, 'Kata Loukan 2:6\u201320: born and laid in a manger; shepherds come from the fields.'),
				at(LAND_PLACES, 'Yerushalayim (Jerusalem)', 7.86, 'Kata Loukan 2:22\u201338: presented at the temple; Shimon (Simeon) and Hannah greet him.'),
				at(LAND_PLACES, 'Natsrat (Nazareth)', 7.87, 'Kata Loukan 2:39\u201340: home to Galilee, where the child grows.')
			]
		},
		{
			name: 'Shaul on the road to Dammeseq',
			note: 'Praxeis 9:1\u201319: Shaul sets out with letters against the followers of the Way and arrives blind.',
			points: [[35.2342, 31.7767], [35.3, 32.2], [35.55, 32.7], [35.62, 33.0], [35.85, 33.2], [36.1, 33.42], [36.3114, 33.5092]],
			stops: [
				at(LAND_PLACES, 'Yerushalayim (Jerusalem)', 9.08, 'Praxeis 9:1\u20132: he asks the high priest for letters to the synagogues of Dammeseq.'),
				{ name: 'The street called Straight', at: [36.3114, 33.5092], t: 9.1, is: 'real', src: OB('Straight Street', 'Damascus'), note: 'Praxeis 9:3\u201319: struck blind by a light on the road, he is led here and healed by Hananyah (Ananias).' }
			]
		}
	],
	regions: [
		{ name: 'Galil (Galilee)', lon: 35.3, lat: 32.95 },
		{ name: 'Shomron (Samaria)', lon: 35.05, lat: 32.3 },
		{ name: 'Yehudah (Judah)', lon: 34.95, lat: 31.6 },
		{ name: 'Pelishtim (Philistia)', lon: 34.45, lat: 31.25 },
		{ name: 'Negev', lon: 34.75, lat: 31.08 },
		{ name: 'Gilad (Gilead)', lon: 36.1, lat: 32.1 },
		{ name: 'Ammon', lon: 36.15, lat: 31.85 },
		{ name: 'Moav (Moab)', lon: 35.95, lat: 31.35 },
		{ name: 'Bashan', lon: 36.15, lat: 32.85 },
		{ name: 'Decapolis', lon: 36.05, lat: 32.55 },
		{ name: 'Aram', lon: 36.9, lat: 33.25 }
	],
	features: {
		water: [
			{ name: 'Ha-Yam ha-Gadol (the Great Sea)', kind: 'sea', at: [33.9, 32.4], rank: 1 },
			{ name: 'Yam Kinneret (Sea of Galilee)', kind: 'lake', at: [35.59, 32.82], rank: 1 },
			{ name: 'Yam ha-Melah (the Salt Sea)', kind: 'lake', at: [35.5, 31.55], rank: 1 },
			{ name: 'Yarden (Jordan)', kind: 'river', at: [35.56, 32.25], angle: -85, rank: 1 },
			{ name: 'Yabboq (Jabbok)', kind: 'river', at: [35.75, 32.15], rank: 3 },
			{ name: 'Arnon', kind: 'river', at: [35.72, 31.46], rank: 3 },
			{ name: 'Zered', kind: 'river', at: [35.62, 31.04], rank: 3 },
			{ name: 'Qishon (Kishon)', kind: 'river', at: [35.12, 32.68], rank: 3 },
			{ name: 'Nahal Soreq (valley of Sorek)', kind: 'river', at: [34.86, 31.79], rank: 3 },
			{ name: 'Mei Merom (Lake Hula)', kind: 'lake', at: [35.615, 33.09], rank: 3 }
		],
		lakes: [
			{
				name: 'Lake Hula',
				points: [[35.595, 33.115], [35.615, 33.12], [35.632, 33.105], [35.628, 33.075], [35.61, 33.065], [35.595, 33.08]]
			},
			{
				name: 'Southern basin of the Salt Sea',
				points: [[35.42, 31.22], [35.5, 31.2], [35.53, 31.12], [35.5, 31.04], [35.44, 31.03], [35.39, 31.08], [35.4, 31.17]]
			}
		],
		biomes: [
			{
				kind: 'marsh',
				name: 'Hula marshes',
				rank: 3,
				points: [[35.57, 33.12], [35.6, 33.2], [35.64, 33.2], [35.645, 33.12], [35.63, 33.1], [35.59, 33.1]]
			},
			{
				kind: 'woodland',
				name: 'Oaks of Bashan',
				rank: 3,
				points: [[35.7, 33.2], [35.95, 33.15], [36.0, 32.95], [35.95, 32.75], [35.72, 32.75], [35.68, 33.0]]
			}
		],
		ranges: [
			{ name: 'Levanon (Lebanon)', rank: 2, points: [[35.95, 33.95], [35.75, 33.65], [35.55, 33.35]] },
			{ name: 'Har Hermon (Hermon)', rank: 2, points: [[36.25, 33.85], [36.05, 33.62], [35.8575, 33.4161], [35.75, 33.3]] },
			{ name: 'Hills of Galil', rank: 3, hills: true, points: [[35.25, 33.05], [35.4, 33.0], [35.5, 32.98]] },
			{ name: 'Karmel (Carmel)', rank: 3, hills: true, points: [[34.97, 32.83], [35.05, 32.7], [35.12, 32.6]] },
			{ name: 'Gilboa', rank: 3, hills: true, points: [[35.33, 32.5], [35.4144, 32.4339], [35.47, 32.4]] },
			{ name: 'Har Efrayim (hill country of Ephraim)', rank: 3, hills: true, points: [[35.22, 32.38], [35.25, 32.15], [35.25, 31.95]] },
			{ name: 'Har Yehudah (the Judaean hills)', rank: 2, hills: true, points: [[35.2, 31.95], [35.17, 31.7], [35.1, 31.5], [35.03, 31.32]] },
			{ name: 'Gilad (Gilead)', rank: 2, hills: true, points: [[35.8, 32.55], [35.78, 32.25], [35.75, 31.95]] },
			{ name: 'Moav (the plateau of Moab)', rank: 3, hills: true, points: [[35.78, 31.7], [35.72, 31.3], [35.68, 31.0]] }
		],
		lines: [
			{
				name: 'Derekh ha-Melekh (the King\u2019s Highway)',
				kind: 'road',
				rank: 3,
				points: [[35.7014, 31.1806], [35.7766, 31.5022], [35.7955, 31.7161], [35.8091, 31.8008], [35.9343, 31.9547], [36.015, 32.4999], [36.2, 33.0], [36.3064, 33.5111]]
			},
			{
				name: 'Derekh ha-Yam (the way of the sea)',
				kind: 'road',
				rank: 3,
				points: [[34.4644, 31.504], [34.6578, 31.7572], [34.753, 32.0545], [34.95, 32.4], [35.1844, 32.5853], [35.4, 32.75], [35.5, 32.85], [35.5692, 33.0183], [35.65, 33.1], [35.95, 33.3], [36.3064, 33.5111]]
			}
		]
	}
};

// ---------------------------------------------------------------------------
// Paul's Mediterranean
// ---------------------------------------------------------------------------

const MED_PLACES: Places = [
	{ name: 'Yerushalayim (Jerusalem)', lon: 35.2342, lat: 31.7767, kind: 'capital', rank: 1, t: 9.05, src: OB('Jerusalem', 'the old city'), note: 'Pentecost and the first church; the council that welcomes gentiles (Praxeis 15); Paul\u2019s arrest in the temple (Praxeis 21).' },
	{ name: 'Kaisareia (Caesarea)', lon: 34.8917, lat: 32.5, kind: 'port', rank: 2, t: 9.48, src: OB('Caesarea', 'Caesarea Maritima'), note: 'Paul is held here two years, speaks before Felix, Festus and King Agrippa, and appeals to Caesar.' },
	{ name: 'Akko (Ptolemais)', lon: 35.0692, lat: 32.9214, kind: 'port', rank: 3, t: 9.46, src: OB('Ptolemais', 'Acre'), note: 'Praxeis 21:7: a day with the believers.' },
	{ name: 'Tsor (Tyre)', lon: 35.1961, lat: 33.2708, kind: 'port', rank: 3, t: 9.46, src: OB('Tyre', 'Tyre'), note: 'Praxeis 21:3\u20136: a week while the ship unloads; they kneel on the beach to pray.' },
	{ name: 'Tsidon (Sidon)', lon: 35.3719, lat: 33.561, kind: 'port', rank: 3, t: 9.5, src: OB('Sidon', 'Sidon'), note: 'Praxeis 27:3: the centurion Ioulios (Julius) lets Paul visit his friends.' },
	{ name: 'Dammeseq (Damascus)', lon: 36.3064, lat: 33.5111, kind: 'capital', rank: 2, t: 9.1, src: OB('Damascus', 'Damascus'), note: 'Shaul is blinded on the road and baptised here, and later escapes over the wall in a basket.' },
	{ name: 'Antiocheia (Antioch)', lon: 36.1717, lat: 36.2267, kind: 'city', rank: 1, t: 9.15, src: OB('Antioch', 'Antioch on the Orontes'), note: 'Praxeis 11:26: the followers are first called Christians here. All three journeys start from it.' },
	{ name: 'Seleukeia (Seleucia)', lon: 35.922, lat: 36.124, kind: 'port', rank: 3, t: 9.22, src: OB('Seleucia', 'Seleucia Pieria'), note: 'Praxeis 13:4: Antioch\u2019s port, where Barnabas and Shaul take ship.' },
	{ name: 'Tarsos (Tarsus)', lon: 34.8921, lat: 36.913, kind: 'city', rank: 1, t: 9.12, src: OB('Tarsus', 'Tarsus'), note: 'Paul\u2019s home town, \u201cno mean city\u201d (Praxeis 21:39); he is sent back here after his conversion.' },
	{ name: 'Salamis', lon: 33.9019, lat: 35.1849, kind: 'port', rank: 3, t: 9.22, src: OB('Salamis', 'Salamis'), note: 'Praxeis 13:5: they preach in the synagogues of Kypros (Cyprus).' },
	{ name: 'Paphos', lon: 32.4042, lat: 34.7557, kind: 'capital', rank: 3, t: 9.23, src: OB('Paphos', 'New Paphos'), note: 'Praxeis 13:6\u201312: the sorcerer Elymas is blinded and the proconsul believes; from here Shaul is called Paul.' },
	{ name: 'Perge (Perga)', lon: 30.8537, lat: 36.9604, kind: 'city', rank: 3, t: 9.23, src: OB('Perga', 'Perga'), note: 'Praxeis 13:13: Yohanan Markos (John Mark) leaves them and goes home.' },
	{ name: 'Attaleia (Attalia)', lon: 30.7036, lat: 36.8813, kind: 'port', rank: 3, t: 9.265, src: OB('Attalia', 'Antalya'), note: 'Praxeis 14:25\u201326: they sail home from here.' },
	{ name: 'Antiocheia of Pisidia (Pisidian Antioch)', lon: 31.1892, lat: 38.3061, kind: 'city', rank: 2, t: 9.24, src: OB('Antioch', 'Antioch in Pisidia'), note: 'Praxeis 13:14\u201352: Paul\u2019s first recorded sermon, and the turn to the gentiles.' },
	{ name: 'Ikonion (Iconium)', lon: 32.4923, lat: 37.8722, kind: 'city', rank: 3, t: 9.245, src: OB('Iconium', 'Konya'), note: 'Praxeis 14:1\u20136: a plot to stone them; they flee.' },
	{ name: 'Lystra', lon: 32.3384, lat: 37.6017, kind: 'town', rank: 3, t: 9.25, src: OB('Lystra', 'Tel Lystra'), note: 'Praxeis 14:8\u201320: taken for Hermes and Zeus after a healing, then stoned and left for dead; later Timotheos (Timothy) joins Paul here.' },
	{ name: 'Derbe', lon: 33.3615, lat: 37.3486, kind: 'town', rank: 3, t: 9.255, uncertain: true, src: OB('Derbe', 'Kerti H\u00fcy\u00fck'), note: 'Praxeis 14:20\u201321: many become disciples. Kerti H\u00fcy\u00fck is the likeliest site.' },
	{ name: 'Troas', lon: 26.1586, lat: 39.7519, kind: 'port', rank: 2, t: 9.31, src: OB('Troas', 'Alexandria Troas'), note: 'Praxeis 16:9: a vision of a man of Makedonia calling for help. On the third journey Eutychos falls asleep in a window and is raised.' },
	{ name: 'Samothrake (Samothrace)', lon: 25.5833, lat: 40.45, kind: 'realm', rank: 3, t: 9.311, src: OB('Samothrace', 'Samothraki'), note: 'Praxeis 16:11: a night\u2019s halt on the run to Makedonia.' },
	{ name: 'Neapolis', lon: 24.415, lat: 40.935, kind: 'port', rank: 3, t: 9.312, src: OB('Neapolis', 'Kavala'), note: 'Praxeis 16:11: Paul\u2019s first landing in Europe.' },
	{ name: 'Philippoi (Philippi)', lon: 24.2846, lat: 41.0121, kind: 'city', rank: 2, t: 9.32, src: OB('Philippi', 'Philippi'), note: 'Praxeis 16: Lydia, the seller of purple, is baptised; Paul and Silas sing in prison and an earthquake opens the doors.' },
	{ name: 'Amphipolis', lon: 23.8472, lat: 40.8202, kind: 'city', rank: 3, t: 9.33, src: OB('Amphipolis', 'Amphipolis'), note: 'Praxeis 17:1: passed through on the road west.' },
	{ name: 'Apollonia', lon: 23.4697, lat: 40.6237, kind: 'town', rank: 3, t: 9.33, src: OB('Apollonia', 'Apollonia'), note: 'Praxeis 17:1: passed through on the road west.' },
	{ name: 'Thessalonike (Thessalonica)', lon: 22.9458, lat: 40.6378, kind: 'city', rank: 2, t: 9.33, src: OB('Thessalonica', 'Thessaloniki'), note: 'Praxeis 17:1\u20139: three sabbaths in the synagogue, then a riot; Paul\u2019s earliest surviving letters are to this church.' },
	{ name: 'Beroia (Beroea)', lon: 22.2, lat: 40.5183, kind: 'town', rank: 3, t: 9.335, src: OB('Berea', 'Veria'), note: 'Praxeis 17:10\u201314: they search the scriptures daily to see if these things are so.' },
	{ name: 'Athenai (Athens)', lon: 23.7267, lat: 37.9719, kind: 'city', rank: 1, t: 9.35, src: OB('Athens', 'Athens'), note: 'Praxeis 17:16\u201334: Paul speaks on the Areopagos about an altar to an unknown god.' },
	{ name: 'Korinthos (Corinth)', lon: 22.8787, lat: 37.9058, kind: 'city', rank: 1, t: 9.36, src: OB('Corinth', 'Corinth'), note: 'Praxeis 18: eighteen months with Aquila and Priskilla, tentmakers; Gallio refuses to judge. Two of Paul\u2019s letters go here.' },
	{ name: 'Kenchreai (Cenchreae)', lon: 22.9968, lat: 37.8843, kind: 'port', rank: 3, t: 9.37, src: OB('Cenchreae', 'Kechries'), note: 'Praxeis 18:18: Paul cuts his hair for a vow. Phoibe (Phoebe), who carries the letter to Rome, serves the church here.' },
	{ name: 'Ephesos (Ephesus)', lon: 27.3407, lat: 37.9391, kind: 'city', rank: 1, t: 9.41, src: OB('Ephesus', 'Ephesus'), note: 'Praxeis 19: two years of teaching, books of magic burned, and a riot in the theatre for Artemis. The first of the seven churches of the Apokalypsis.' },
	{ name: 'Miletos (Miletus)', lon: 27.2756, lat: 37.5311, kind: 'port', rank: 2, t: 9.445, src: OB('Miletus', 'Miletus'), note: 'Praxeis 20:17\u201338: Paul says farewell to the elders of Ephesos; they weep, knowing they will not see him again.' },
	{ name: 'Assos', lon: 26.3367, lat: 39.4906, kind: 'port', rank: 3, t: 9.441, src: OB('Assos', 'Assos'), note: 'Praxeis 20:13\u201314: Paul walks here overland and joins the ship.' },
	{ name: 'Mitylene', lon: 26.5547, lat: 39.1036, kind: 'port', rank: 3, t: 9.442, src: W('Mytilene'), note: 'Praxeis 20:14: a night\u2019s halt on Lesbos.' },
	{ name: 'Chios', lon: 26.1375, lat: 38.3725, kind: 'port', rank: 3, t: 9.443, src: W('Chios (town)'), note: 'Praxeis 20:15: they pass off Chios.' },
	{ name: 'Samos', lon: 26.95, lat: 37.7, kind: 'port', rank: 3, t: 9.444, src: W('Pythagoreio'), note: 'Praxeis 20:15: they touch at Samos; the old town of the island is at Pythagoreio.' },
	{ name: 'Kos (Cos)', lon: 27.1103, lat: 36.8153, kind: 'port', rank: 3, t: 9.446, src: OB('Cos', 'Kos'), note: 'Praxeis 21:1: a straight run to Kos.' },
	{ name: 'Rhodos (Rhodes)', lon: 28.2109, lat: 36.4402, kind: 'port', rank: 3, t: 9.447, src: OB('Rhodes', 'Rhodes'), note: 'Praxeis 21:1: the next day to Rhodos.' },
	{ name: 'Patara', lon: 29.3142, lat: 36.2603, kind: 'port', rank: 3, t: 9.448, src: OB('Patara', 'Patara'), note: 'Praxeis 21:1\u20132: they change to a ship crossing to Phoenicia.' },
	{ name: 'Myra', lon: 29.9853, lat: 36.2592, kind: 'port', rank: 3, t: 9.51, src: OB('Myra', 'Myra'), note: 'Praxeis 27:5\u20136: the centurion finds a grain ship of Alexandreia bound for Italy.' },
	{ name: 'Knidos (Cnidus)', lon: 27.375, lat: 36.6858, kind: 'port', rank: 3, t: 9.512, src: OB('Cnidus', 'Cnidus'), note: 'Praxeis 27:7: slow going against the wind.' },
	{ name: 'Salmone', lon: 26.3116, lat: 35.316, kind: 'nature', rank: 3, t: 9.514, src: OB('Salmone', 'Cape Sideros'), note: 'Praxeis 27:7: they round the eastern cape of Krete (Crete).' },
	{ name: 'Kaloi Limenes (Fair Havens)', lon: 24.8003, lat: 34.9297, kind: 'port', rank: 3, t: 9.516, src: OB('Fair Havens', 'Kaloi Limenes'), note: 'Praxeis 27:8\u201312: near the town of Lasaia; Paul warns against sailing on, and is overruled.' },
	{ name: 'Phoinix (Phoenix)', lon: 24.0722, lat: 35.2, kind: 'port', rank: 3, uncertain: true, src: OB('Phoenix', 'Finikas'), note: 'Praxeis 27:12: the harbour they hoped to winter in; the storm drove them past it. Finikas and Loutro are both proposed.' },
	{ name: 'Kauda (Cauda)', lon: 24.0833, lat: 34.8333, kind: 'nature', rank: 3, t: 9.52, src: OB('Cauda', 'Gavdos'), note: 'Praxeis 27:14\u201317: in the lee of the island they haul in the boat and undergird the ship, fearing the Syrtis.' },
	{ name: 'Melite (Malta)', lon: 14.4017, lat: 35.9483, kind: 'nature', rank: 1, t: 9.53, uncertain: true, src: W('St. Paul\u2019s Bay'), note: 'Praxeis 27:39\u201328:10: after fourteen days adrift the ship runs aground and all swim ashore; a viper fastens on Paul\u2019s hand and does him no harm. St Paul\u2019s Bay is the long tradition.' },
	{ name: 'Syrakousai (Syracuse)', lon: 15.2931, lat: 37.0639, kind: 'port', rank: 3, t: 9.54, src: OB('Syracuse', 'Syracuse'), note: 'Praxeis 28:12: three days in port.' },
	{ name: 'Rhegion (Rhegium)', lon: 15.6441, lat: 38.1088, kind: 'port', rank: 3, t: 9.542, src: OB('Rhegium', 'Reggio Calabria'), note: 'Praxeis 28:13: waiting for a south wind at the strait.' },
	{ name: 'Puteoli', lon: 14.1206, lat: 40.8261, kind: 'port', rank: 3, t: 9.544, src: OB('Puteoli', 'Pozzuoli'), note: 'Praxeis 28:13\u201314: they land in Italy and find believers, who keep them a week.' },
	{ name: 'Forum Appii (Forum of Appius)', lon: 12.9975, lat: 41.4664, kind: 'village', rank: 3, t: 9.548, src: OB('Forum of Appius', 'Forum Appii'), note: 'Praxeis 28:15: believers from Rome walk out on the Appian Way to meet him.' },
	{ name: 'Treis Tabernai (Three Taverns)', lon: 12.8739, lat: 41.5619, kind: 'village', rank: 3, t: 9.549, src: OB('Three Taverns', 'Three Taverns'), note: 'Praxeis 28:15: more come to meet him here, and Paul takes courage.' },
	{ name: 'Rhome (Rome)', lon: 12.4852, lat: 41.8922, kind: 'capital', rank: 1, t: 9.55, src: OB('Rome', 'Rome'), note: 'Praxeis 28:16\u201331: Paul lives two years under guard in his own rented house, welcoming all who come. Kefa and Paul die here, by early church tradition.' },
	{ name: 'Alexandreia (Alexandria)', lon: 29.8965, lat: 31.1825, kind: 'port', rank: 3, t: 9.38, src: OB('Alexandria', 'Alexandria'), note: 'Home of Apollos, \u201can eloquent man\u201d (Praxeis 18:24); the ships that carry Paul to Italy are Alexandrian.' },
	{ name: 'Nikopolis (Nicopolis)', lon: 20.7374, lat: 39.0235, kind: 'city', rank: 3, src: OB('Nicopolis', 'Nicopolis'), note: 'Pros Titon 3:12: Paul plans to spend a winter here.' },
	{ name: 'Kolossai (Colossae)', lon: 29.2599, lat: 37.7866, kind: 'town', rank: 3, t: 9.42, src: OB('Colossae', 'Colossae'), note: 'The church of the letter to the Kolossaeis, and of Philemon, whose runaway slave Onesimos Paul sends home.' },
	// The seven churches and Patmos
	{ name: 'Patmos', lon: 26.5417, lat: 37.325, kind: 'holy', rank: 2, t: 9.8, src: OB('Patmos', 'Patmos'), note: 'Apokalypsis 1:9: Yohanan (John), exiled here, sees the visions and writes to seven churches.' },
	{ name: 'Smyrna', lon: 27.1378, lat: 38.4189, kind: 'city', rank: 3, t: 9.82, src: OB('Smyrna', 'Izmir'), note: 'Apokalypsis 2:8\u201311: \u201cbe faithful unto death\u201d.' },
	{ name: 'Pergamon (Pergamum)', lon: 27.1842, lat: 39.1322, kind: 'city', rank: 3, t: 9.82, src: OB('Pergamum', 'Pergamon'), note: 'Apokalypsis 2:12\u201317: the church \u201cwhere Satan\u2019s throne is\u201d.' },
	{ name: 'Thyateira (Thyatira)', lon: 27.8366, lat: 38.9202, kind: 'town', rank: 3, t: 9.82, src: OB('Thyatira', 'Akhisar'), note: 'Apokalypsis 2:18\u201329; Lydia of Philippi came from here.' },
	{ name: 'Sardeis (Sardis)', lon: 28.0403, lat: 38.4883, kind: 'city', rank: 3, t: 9.82, src: OB('Sardis', 'Sardis'), note: 'Apokalypsis 3:1\u20136: \u201cyou have a name of being alive, but you are dead\u201d.' },
	{ name: 'Philadelpheia (Philadelphia)', lon: 28.5167, lat: 38.35, kind: 'town', rank: 3, t: 9.82, src: OB('Philadelphia', 'Ala\u015fehir'), note: 'Apokalypsis 3:7\u201313: an open door no one can shut.' },
	{ name: 'Laodikeia (Laodicea)', lon: 29.1075, lat: 37.8358, kind: 'city', rank: 3, t: 9.82, src: OB('Laodicea', 'Laodicea on the Lycus'), note: 'Apokalypsis 3:14\u201322: neither cold nor hot, but lukewarm.' }
];

const MED: GeoMap = {
	box: [11.8, 30.6, 37.0, 43.0],
	credit: 'OpenBible.info Bible Geocoding Data, CC BY 4.0',
	period:
		'Coasts are today\u2019s, except the harbours of Ephesos and Miletos, on gulfs since silted up by the Kaystros and the Maeander, which are drawn as they were in Paul\u2019s day.',
	places: MED_PLACES,
	routes: [
		{
			name: 'Paul\u2019s first journey',
			note: 'Praxeis 13\u201314: with Barnabas, through Kypros (Cyprus) and into the hill country of Galatia, and back the same way. The line between stops is a sketch.',
			points: [
				[36.1717, 36.2267], [35.922, 36.124], [35.2, 35.6], [33.9019, 35.1849], [33.0, 34.9], [32.4042, 34.7557], [31.8, 35.6], [30.88, 36.82], [30.8537, 36.9604], [31.1892, 38.3061], [32.4923, 37.8722], [32.3384, 37.6017], [33.3615, 37.3486],
				[32.3384, 37.6017], [32.4923, 37.8722], [31.1892, 38.3061], [30.8537, 36.9604], [30.7036, 36.8813], [31.5, 36.3], [32.8, 35.85], [34.6, 35.95], [35.922, 36.124], [36.1717, 36.2267]
			],
			stops: [
				at(MED_PLACES, 'Antiocheia (Antioch)', 9.22, 'Praxeis 13:1\u20133: the church lays hands on Barnabas and Shaul and sends them off.'),
				at(MED_PLACES, 'Seleukeia (Seleucia)', 9.221, 'Praxeis 13:4: down to the port and over to Kypros.'),
				at(MED_PLACES, 'Salamis', 9.222, 'Praxeis 13:5: preaching in the synagogues.'),
				at(MED_PLACES, 'Paphos', 9.23, 'Praxeis 13:6\u201312: Elymas blinded; the proconsul Sergius Paulus believes.'),
				at(MED_PLACES, 'Perge (Perga)', 9.232, 'Praxeis 13:13: Yohanan Markos turns back.'),
				at(MED_PLACES, 'Antiocheia of Pisidia (Pisidian Antioch)', 9.24, 'Praxeis 13:14\u201352: the sermon in the synagogue, and the turn to the gentiles.'),
				at(MED_PLACES, 'Ikonion (Iconium)', 9.245, 'Praxeis 14:1\u20136: a long stay, then a plot to stone them.'),
				at(MED_PLACES, 'Lystra', 9.25, 'Praxeis 14:8\u201320: hailed as gods, then stoned.'),
				at(MED_PLACES, 'Derbe', 9.255, 'Praxeis 14:20\u201321: the turning point, then back through each town.', 'guess'),
				at(MED_PLACES, 'Attaleia (Attalia)', 9.265, 'Praxeis 14:25: down to the coast to sail.'),
				at(MED_PLACES, 'Antiocheia (Antioch)', 9.27, 'Praxeis 14:26\u201328: home, to tell how a door of faith opened to the gentiles.')
			]
		},
		{
			name: 'Paul\u2019s second journey',
			note: 'Praxeis 15:36\u201318:22: with Silas, back through Galatia, then over into Europe for the first time: Makedonia, Athenai and Korinthos.',
			points: [
				[36.1717, 36.2267], [36.2, 36.6], [35.9, 36.95], [34.8921, 36.913], [34.7861, 37.2853], [33.3615, 37.3486], [32.3384, 37.6017], [32.4923, 37.8722], [31.1892, 38.3061], [30.0, 39.0], [28.5, 39.6], [26.1586, 39.7519],
				[25.5833, 40.45], [24.415, 40.935], [24.2846, 41.0121], [23.8472, 40.8202], [23.4697, 40.6237], [22.9458, 40.6378], [22.2, 40.5183], [22.6, 40.2], [23.2, 39.6], [24.0, 38.9], [24.3, 38.2], [24.026, 37.652], [23.6469, 37.943], [23.7267, 37.9719],
				[23.3444, 37.9964], [22.8787, 37.9058], [22.9968, 37.8843], [23.5, 37.6], [24.5, 37.55], [25.5, 37.55], [26.5, 37.75], [27.2, 37.95], [27.3407, 37.9391],
				[27.0, 37.6], [27.3, 36.75], [28.2, 36.3], [29.5, 35.8], [32.0, 34.2], [34.5, 32.7], [34.8917, 32.5], [35.2342, 31.7767], [35.6, 33.3], [36.3, 34.6], [36.1717, 36.2267]
			],
			stops: [
				at(MED_PLACES, 'Antiocheia (Antioch)', 9.3, 'Praxeis 15:36\u201340: Paul and Barnabas part over Markos; Paul chooses Silas.'),
				at(MED_PLACES, 'Derbe', 9.302, 'Praxeis 16:1: back to Derbe.', 'guess'),
				at(MED_PLACES, 'Lystra', 9.303, 'Praxeis 16:1\u20133: Timotheos joins them.'),
				at(MED_PLACES, 'Troas', 9.31, 'Praxeis 16:6\u201310: kept from Asia and Bithynia; the vision of the man of Makedonia.'),
				at(MED_PLACES, 'Samothrake (Samothrace)', 9.311, 'Praxeis 16:11.'),
				at(MED_PLACES, 'Neapolis', 9.312, 'Praxeis 16:11: landfall in Europe.'),
				at(MED_PLACES, 'Philippoi (Philippi)', 9.32, 'Praxeis 16:12\u201340: Lydia; the slave girl; prison, earthquake and the jailer\u2019s baptism.'),
				at(MED_PLACES, 'Thessalonike (Thessalonica)', 9.33, 'Praxeis 17:1\u20139: a riot; they leave by night.'),
				at(MED_PLACES, 'Beroia (Beroea)', 9.335, 'Praxeis 17:10\u201314: an eager welcome until the troublemakers follow.'),
				at(MED_PLACES, 'Athenai (Athens)', 9.35, 'Praxeis 17:16\u201334: the unknown god, on the Areopagos.'),
				at(MED_PLACES, 'Korinthos (Corinth)', 9.36, 'Praxeis 18:1\u201317: eighteen months; Aquila and Priskilla; Gallio.'),
				at(MED_PLACES, 'Kenchreai (Cenchreae)', 9.37, 'Praxeis 18:18: the vow, and the sailing east.'),
				at(MED_PLACES, 'Ephesos (Ephesus)', 9.372, 'Praxeis 18:19\u201321: a short first visit; he promises to come back.'),
				at(MED_PLACES, 'Kaisareia (Caesarea)', 9.375, 'Praxeis 18:22: landing in Judea.'),
				at(MED_PLACES, 'Yerushalayim (Jerusalem)', 9.376, 'Praxeis 18:22: he goes up and greets the church.'),
				at(MED_PLACES, 'Antiocheia (Antioch)', 9.38, 'Praxeis 18:22: home to Antiocheia.')
			]
		},
		{
			name: 'Paul\u2019s third journey',
			note: 'Praxeis 18:23\u201321:17: overland to Ephesos for two years, round Makedonia and Greece, then by sea to Yerushalayim, carrying a collection for the poor there.',
			points: [
				[36.1717, 36.2267], [36.2, 36.6], [35.9, 36.95], [34.8921, 36.913], [34.7861, 37.2853], [33.3615, 37.3486], [32.4923, 37.8722], [31.1892, 38.3061], [29.1075, 37.8358], [28.0, 37.9], [27.3407, 37.9391],
				[26.9, 38.7], [26.5, 39.4], [26.1586, 39.7519], [25.5833, 40.45], [24.415, 40.935], [24.2846, 41.0121], [22.9458, 40.6378], [22.6, 40.2], [22.4, 39.3], [22.7, 38.5], [22.8787, 37.9058],
				[22.7, 38.5], [22.4, 39.3], [22.6, 40.2], [22.9458, 40.6378], [24.2846, 41.0121], [24.415, 40.935], [25.3, 40.3], [26.1586, 39.7519], [26.3367, 39.4906], [26.5547, 39.1036], [26.25, 38.6], [26.1375, 38.3725],
				[26.6, 37.9], [26.95, 37.7], [27.2756, 37.5311], [27.1103, 36.8153], [28.2109, 36.4402], [29.3142, 36.2603], [31.0, 34.6], [34.0, 33.6], [35.1961, 33.2708], [35.0692, 32.9214], [34.8917, 32.5], [35.2342, 31.7767]
			],
			stops: [
				at(MED_PLACES, 'Antiocheia (Antioch)', 9.4, 'Praxeis 18:23: setting out through Galatia and Phrygia.'),
				at(MED_PLACES, 'Ephesos (Ephesus)', 9.41, 'Praxeis 19: two years; the riot of the silversmiths in the theatre.'),
				at(MED_PLACES, 'Philippoi (Philippi)', 9.432, 'Praxeis 20:1\u20132: through Makedonia, encouraging the churches.'),
				at(MED_PLACES, 'Korinthos (Corinth)', 9.435, 'Praxeis 20:2\u20133: three months in Greece, where he writes to the Romans; a plot sends him back by land.'),
				at(MED_PLACES, 'Philippoi (Philippi)', 9.437, 'Praxeis 20:6: they sail after the days of unleavened bread.'),
				at(MED_PLACES, 'Troas', 9.44, 'Praxeis 20:7\u201312: Eutychos falls from the window and is raised.'),
				at(MED_PLACES, 'Assos', 9.441, 'Praxeis 20:13\u201314: Paul goes on foot; the others sail round.'),
				at(MED_PLACES, 'Mitylene', 9.442, 'Praxeis 20:14.'),
				at(MED_PLACES, 'Chios', 9.443, 'Praxeis 20:15.'),
				at(MED_PLACES, 'Samos', 9.444, 'Praxeis 20:15.'),
				at(MED_PLACES, 'Miletos (Miletus)', 9.445, 'Praxeis 20:17\u201338: farewell to the elders of Ephesos.'),
				at(MED_PLACES, 'Kos (Cos)', 9.446, 'Praxeis 21:1.'),
				at(MED_PLACES, 'Rhodos (Rhodes)', 9.447, 'Praxeis 21:1.'),
				at(MED_PLACES, 'Patara', 9.448, 'Praxeis 21:1\u20132: a ship for Phoenicia, passing Kypros on the left.'),
				at(MED_PLACES, 'Tsor (Tyre)', 9.455, 'Praxeis 21:3\u20136: they beg him not to go up to Yerushalayim.'),
				at(MED_PLACES, 'Akko (Ptolemais)', 9.456, 'Praxeis 21:7.'),
				at(MED_PLACES, 'Kaisareia (Caesarea)', 9.457, 'Praxeis 21:8\u201314: the prophet Agabos binds his own hands with Paul\u2019s belt.'),
				at(MED_PLACES, 'Yerushalayim (Jerusalem)', 9.47, 'Praxeis 21:17\u201336: seized in the temple, saved from the mob by Roman soldiers.')
			]
		},
		{
			name: 'The voyage to Rome',
			note: 'Praxeis 27\u201328: a prisoner under the centurion Ioulios, Paul sails late in the year, is caught by the north-easter off Krete, and is wrecked on Melite.',
			reading:
				'Melite is read as Malta, with the wreck in St Paul\u2019s Bay by long tradition; a few scholars argue for Kefallonia or Mljet. The drift across the sea of Adria is a sketch.',
			points: [
				[34.8917, 32.5], [35.1, 33.2], [35.3719, 33.561], [35.2, 34.4], [34.6, 35.75], [33.0, 36.1], [31.0, 36.25], [29.9853, 36.2592], [28.8, 36.45], [27.375, 36.6858], [26.9, 36.2], [26.3116, 35.316],
				[25.6, 34.95], [24.8003, 34.9297], [24.3, 34.95], [24.0833, 34.8333], [22.0, 35.0], [19.5, 35.4], [17.0, 35.7], [15.2, 35.9], [14.4017, 35.9483],
				[14.8, 36.6], [15.2931, 37.0639], [15.4, 37.7], [15.6441, 38.1088], [15.6, 38.6], [15.0, 39.6], [14.3, 40.5], [14.1206, 40.8261], [14.25, 41.08], [13.6, 41.26], [13.25, 41.29], [12.9975, 41.4664], [12.8739, 41.5619], [12.4852, 41.8922]
			],
			stops: [
				at(MED_PLACES, 'Kaisareia (Caesarea)', 9.5, 'Praxeis 27:1\u20132: handed over with other prisoners and put on a ship of Adramyttion.'),
				at(MED_PLACES, 'Tsidon (Sidon)', 9.505, 'Praxeis 27:3: leave to visit friends.'),
				at(MED_PLACES, 'Myra', 9.51, 'Praxeis 27:4\u20136: under the lee of Kypros; a grain ship of Alexandreia.'),
				at(MED_PLACES, 'Knidos (Cnidus)', 9.512, 'Praxeis 27:7: slowly, against the wind.'),
				at(MED_PLACES, 'Salmone', 9.514, 'Praxeis 27:7: under the lee of Krete.'),
				at(MED_PLACES, 'Kaloi Limenes (Fair Havens)', 9.516, 'Praxeis 27:8\u201312: Paul\u2019s warning is overruled.'),
				at(MED_PLACES, 'Kauda (Cauda)', 9.52, 'Praxeis 27:13\u201320: the north-easter; for many days neither sun nor stars.'),
				at(MED_PLACES, 'Melite (Malta)', 9.53, 'Praxeis 27:27\u201328:10: wrecked on the fourteenth night; all 276 come safe to land.', 'guess'),
				at(MED_PLACES, 'Syrakousai (Syracuse)', 9.54, 'Praxeis 28:11\u201312: on in a ship with the sign of the Twin Brothers.'),
				at(MED_PLACES, 'Rhegion (Rhegium)', 9.542, 'Praxeis 28:13.'),
				at(MED_PLACES, 'Puteoli', 9.544, 'Praxeis 28:13\u201314: landfall in Italy.'),
				at(MED_PLACES, 'Forum Appii (Forum of Appius)', 9.548, 'Praxeis 28:15.'),
				at(MED_PLACES, 'Treis Tabernai (Three Taverns)', 9.549, 'Praxeis 28:15.'),
				at(MED_PLACES, 'Rhome (Rome)', 9.55, 'Praxeis 28:16\u201331: two years under guard, preaching unhindered.')
			]
		}
	],
	regions: [
		{ name: 'Italia', lon: 15.6, lat: 41.1 },
		{ name: 'Sikelia (Sicily)', lon: 14.2, lat: 37.55 },
		{ name: 'Makedonia', lon: 22.3, lat: 41.15 },
		{ name: 'Achaia', lon: 22.1, lat: 37.55 },
		{ name: 'Asia', lon: 28.6, lat: 38.7 },
		{ name: 'Mysia', lon: 27.7, lat: 39.6 },
		{ name: 'Bithynia', lon: 30.6, lat: 40.5 },
		{ name: 'Galatia', lon: 32.8, lat: 39.4 },
		{ name: 'Phrygia', lon: 30.2, lat: 38.8 },
		{ name: 'Lykaonia', lon: 33.0, lat: 37.75 },
		{ name: 'Pamphylia', lon: 31.3, lat: 37.15 },
		{ name: 'Lykia', lon: 29.6, lat: 36.6 },
		{ name: 'Kilikia (Cilicia)', lon: 34.7, lat: 37.1 },
		{ name: 'Syria', lon: 36.9, lat: 35.2 },
		{ name: 'Kypros (Cyprus)', lon: 33.2, lat: 35.05 },
		{ name: 'Krete (Crete)', lon: 24.9, lat: 35.25 },
		{ name: 'Ioudaia (Judea)', lon: 35.0, lat: 31.3 },
		{ name: 'Aigyptos (Egypt)', lon: 30.3, lat: 30.9 },
		{ name: 'Libye (Libya)', lon: 22.5, lat: 31.6 }
	],
	features: {
		water: [
			{ name: 'The Great Sea (Mediterranean)', kind: 'sea', at: [21.0, 34.0], rank: 1 },
			{ name: 'Adrias (the sea of Adria)', kind: 'sea', at: [17.8, 37.4], rank: 2 },
			{ name: 'Aigaion (Aegean Sea)', kind: 'sea', at: [25.0, 38.9], rank: 2 },
			{ name: 'Sea of Kilikia and Pamphylia', kind: 'sea', at: [32.6, 36.3], rank: 3 },
			{ name: 'Syrtis', kind: 'gulf', at: [18.6, 31.4], rank: 2 },
			{ name: 'Tyrrhenian Sea', kind: 'sea', at: [12.6, 39.6], rank: 3 },
			{ name: 'Strait of Messina', kind: 'strait', at: [15.62, 38.22], rank: 3 },
			{ name: 'Bay of Neapolis (Naples)', kind: 'bay', at: [14.2, 40.7], rank: 3 },
			{ name: 'Gulf of Korinthos', kind: 'gulf', at: [22.4, 38.2], angle: 12, rank: 3 },
			{ name: 'Saronic Gulf', kind: 'gulf', at: [23.55, 37.75], rank: 3 }
		],
		biomes: [
			{
				kind: 'ocean',
				name: 'The old harbour gulf of Ephesos',
				rank: 3,
				points: [[27.25, 37.99], [27.3, 37.97], [27.335, 37.95], [27.345, 37.94], [27.33, 37.93], [27.28, 37.925], [27.24, 37.93]]
			},
			{
				kind: 'ocean',
				name: 'The Latmian Gulf, by Miletos',
				rank: 3,
				points: [[27.18, 37.6], [27.3, 37.66], [27.4, 37.62], [27.5, 37.55], [27.6, 37.5], [27.52, 37.465], [27.4, 37.495], [27.3, 37.515], [27.2, 37.53]]
			}
		],
		ranges: [
			{ name: 'Tauros (Taurus)', rank: 2, points: [[29.5, 36.9], [30.6, 37.3], [31.8, 37.2], [33.2, 36.9], [34.5, 37.15], [35.5, 37.6], [36.5, 37.9]] },
			{ name: 'Apennines', rank: 3, points: [[13.0, 42.4], [13.9, 41.8], [14.8, 41.2], [15.6, 40.6], [16.0, 39.9], [16.2, 39.0], [15.95, 38.4]] },
			{ name: 'Levanon (Lebanon)', rank: 3, points: [[36.45, 34.6], [36.1, 34.2], [35.85, 33.85], [35.6, 33.4]] }
		],
		lines: [
			{
				name: 'Via Appia (the Appian Way)',
				kind: 'road',
				rank: 2,
				points: [[14.1206, 40.8261], [14.25, 41.08], [13.6, 41.26], [13.25, 41.29], [12.9975, 41.4664], [12.8739, 41.5619], [12.4852, 41.8922]]
			},
			{
				name: 'Via Egnatia',
				kind: 'road',
				rank: 3,
				points: [[19.4458, 41.3133], [20.8017, 41.1169], [22.05, 40.8], [22.9458, 40.6378], [23.4697, 40.6237], [23.8472, 40.8202], [24.2846, 41.0121], [24.415, 40.935]]
			}
		]
	}
};

export const world: World = {
	title: 'The Hereford world map, and the lands of the Bible',
	caption:
		'A medieval Christian picture of the world, about 1300: east at the top with Eden, Yerushalayim (Jerusalem) at the centre, and the earth a disc ringed by ocean. The maps show the real Near East from the Nile to Mesopotamia, the land itself, and the Mediterranean of Paul\u2019s journeys.',
	image: {
		src: '/arc/worlds/bible.webp',
		alt: 'A huge round medieval map on vellum, dark with age, crowded with tiny towers, rivers, animals and writing; a circle for Jerusalem at the centre, a red Red Sea at upper right, and the round island of Eden near the top.',
		credit: 'The Hereford Mappa Mundi, Hereford Cathedral',
		made: 'about 1300'
	},
	geo: NEAR_EAST,
	// The switch starts on the last entry, so the Near East, where the story
	// begins and the great journeys run, comes last.
	ages: [
		{
			name: 'Paul\u2019s Mediterranean',
			from: 9,
			to: 10.4,
			caption: 'Paul\u2019s three journeys and the voyage to Rome, as Praxeis (Acts) tells them, with Patmos and the seven churches of the Apokalypsis.',
			geo: MED
		},
		{
			name: 'The land',
			from: 1,
			to: 9.6,
			caption: 'From Tsidon to the Negev: the patriarchs, the judges and kings, the prophets, and the life of Yeshua (Jesus).',
			geo: LAND
		},
		{
			name: 'The Near East',
			from: 0,
			to: 7.2,
			caption: 'From the Nile to Mesopotamia: Avraham, Yaaqov, the Exodus, and the exile to Bavel and the return.',
			geo: NEAR_EAST
		}
	]
};
