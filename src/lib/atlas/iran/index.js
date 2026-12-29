import { compareAtlas, createAtlas } from '../atlas.js';
import { FRAME } from './frame.js';
import * as GEO from './geo.js';

/**
 * Iran from Cyrus (550 BC) to the death of the last Sasanian king (AD 651): the Achaemenid
 * empire, Alexander and his heirs, the Parthians in between, and the Sasanian revival.
 * Holdings are simplified to the year a region changed hands, and to the nearest decade where
 * the sources only give a reign; '?' marks a client, a vassal, or a hold that never settled.
 */

/** @typedef {import('../atlas.js').Hold} Hold */

/**
 * @param {string} id @param {string} name @param {number} lon @param {number} lat
 * @param {Hold[]} h @param {number} [r] reach in map units
 * @returns {import('../atlas.js').SiteDef}
 */
const site = (id, name, lon, lat, h, r) => ({ id, name, lon, lat, h, ...(r ? { r } : {}) });

// Western Anatolia: Lydia and the Greek cities of the coast.
/** @type {Hold[]} */
const LYDIA = [[-999, null], [-547, 'persia'], [-334, 'macedon'], [-301, 'seleucid'], [-188, 'rome', '?'], [-133, 'rome']];
/** Free under the Athenian league from 479 to the King's Peace of 387. @type {Hold[]} */
const IONIA = [[-999, null], [-546, 'persia'], [-478, null], [-387, 'persia'], [-334, 'macedon'], [-301, 'seleucid'], [-188, 'rome', '?'], [-133, 'rome']];
/** @type {Hold[]} */
const CARIA = [[-999, null], [-545, 'persia'], [-334, 'macedon'], [-301, 'seleucid'], [-188, 'rome', '?'], [-129, 'rome']];
/** @type {Hold[]} */
const PHRYGIA = [[-999, null], [-547, 'persia'], [-333, 'macedon'], [-301, 'seleucid'], [-188, 'rome', '?'], [-25, 'rome'], [616, 'persia', '?'], [627, 'rome']];
/** Cappadocia kept its own Iranian kings after Alexander. @type {Hold[]} */
const CAPPADOCIA = [[-999, null], [-547, 'persia'], [-322, 'macedon'], [-301, null], [-63, 'rome', '?'], [17, 'rome'], [611, 'persia', '?'], [628, 'rome']];
/** @type {Hold[]} */
const PONTUS = [[-999, null], [-547, 'persia', '?'], [-302, null], [-63, 'rome', '?'], [64, 'rome']];
/** @type {Hold[]} */
const CILICIA = [[-999, null], [-545, 'persia'], [-333, 'macedon'], [-301, 'seleucid'], [-64, 'rome'], [613, 'persia'], [629, 'rome']];
/** The Asian shore of the Bosporus, where a Persian army camped in 615. @type {Hold[]} */
const CHALCEDON = [[-999, null], [-545, 'persia'], [-478, null], [-334, 'macedon'], [-281, null], [-74, 'rome'], [615, 'persia', '?'], [626, 'rome']];

// Europe: Darius's Thrace and his Macedonian vassal, both gone after Plataea.
/** @type {Hold[]} */
const THRACE = [[-999, null], [-512, 'persia'], [-479, null], [-342, 'macedon'], [-281, null], [46, 'rome']];
/** @type {Hold[]} */
const MACEDON = [[-999, 'macedon'], [-510, 'persia', '?'], [-479, 'macedon'], [-168, 'rome', '?'], [-146, 'rome']];
/** @type {Hold[]} */
const BYZANTIUM = [[-999, null], [-512, 'persia'], [-478, null], [-74, 'rome', '?'], [46, 'rome']];

// Syria, Phoenicia and Palestine.
/** @type {Hold[]} */
const SYRIA = [[-999, null], [-539, 'persia'], [-333, 'macedon'], [-312, 'seleucid'], [-64, 'rome'], [613, 'persia'], [629, 'rome'], [636, 'arabs']];
/** Ptolemaic until Panium (200 BC), then Seleucid. @type {Hold[]} */
const COELE_SYRIA = [[-999, null], [-539, 'persia'], [-332, 'macedon'], [-301, 'egypt'], [-200, 'seleucid'], [-63, 'rome'], [614, 'persia'], [629, 'rome'], [636, 'arabs']];
/** @type {Hold[]} */
const DESERT = [[-999, null], [-539, 'persia', '?'], [-332, 'macedon', '?'], [-312, 'seleucid', '?'], [17, 'rome', '?'], [613, 'persia', '?'], [629, 'rome', '?'], [634, 'arabs']];

// Mesopotamia.
/** Babylonia, the heart of every empire on this map. @type {Hold[]} */
const BABYLONIA = [[-999, null], [-539, 'persia'], [-331, 'macedon'], [-312, 'seleucid'], [-141, 'parthia'], [116, 'rome'], [117, 'parthia'], [226, 'persia'], [636, 'arabs']];
/** @type {Hold[]} */
const ASSYRIA = [[-999, null], [-550, 'persia'], [-331, 'macedon'], [-312, 'seleucid'], [-141, 'parthia'], [116, 'rome'], [117, 'parthia'], [226, 'persia'], [637, 'arabs']];
/** The Middle Euphrates, Rome's road to Ctesiphon. @type {Hold[]} */
const EUPHRATES = [[-999, null], [-539, 'persia'], [-331, 'macedon'], [-312, 'seleucid'], [-113, 'parthia'], [165, 'rome'], [256, 'persia'], [634, 'arabs']];
/** Nisibis and the Upper Tigris: the frontier, traded back and forth. @type {Hold[]} */
const NISIBIS = [[-999, null], [-550, 'persia'], [-331, 'macedon'], [-312, 'seleucid'], [-129, 'parthia', '?'], [115, 'rome'], [117, 'parthia', '?'], [198, 'rome'], [252, 'persia'], [262, 'rome'], [363, 'persia'], [640, 'arabs']];
/** Osroene, the client kingdom of Edessa, a Roman province from 214. @type {Hold[]} */
const OSROENE = [[-999, null], [-539, 'persia'], [-331, 'macedon'], [-312, 'seleucid'], [-132, 'parthia', '?'], [165, 'rome', '?'], [214, 'rome'], [609, 'persia'], [628, 'rome'], [639, 'arabs']];
/** Mesene, at the head of the Gulf. @type {Hold[]} */
const MESENE = [[-999, null], [-539, 'persia'], [-331, 'macedon'], [-312, 'seleucid'], [-127, 'parthia', '?'], [116, 'rome', '?'], [117, 'parthia', '?'], [222, 'persia'], [633, 'arabs']];
/** Khuzestan, old Elam: Susa. @type {Hold[]} */
const ELAM = [[-999, null], [-539, 'persia'], [-331, 'macedon'], [-312, 'seleucid'], [-140, 'parthia'], [224, 'persia'], [641, 'arabs']];
/** Al-Hira, the Lakhmid kings who guarded the desert for Persia. @type {Hold[]} */
const HIRA = [[-999, null], [-539, 'persia', '?'], [-331, null], [270, 'persia', '?'], [602, 'persia'], [633, 'arabs']];

// Armenia and the Caucasus.
/** @type {Hold[]} */
const ARMENIA = [[-999, null], [-550, 'persia'], [-331, 'macedon', '?'], [-312, 'seleucid', '?'], [-190, 'armenia'], [114, 'rome'], [117, 'armenia'], [252, 'persia'], [298, 'armenia']];
/** @type {Hold[]} */
const ARMENIA_EAST = [...ARMENIA, [428, 'persia'], [653, 'arabs', '?']];
/** @type {Hold[]} */
const ARMENIA_WEST = [...ARMENIA, [387, 'rome'], [610, 'persia'], [628, 'rome'], [653, 'arabs', '?']];
/** Caucasian Albania, Sasanian from Shapur I. @type {Hold[]} */
const ALBANIA = [[-999, null], [252, 'persia', '?'], [460, 'persia'], [652, 'arabs', '?']];
/** @type {Hold[]} */
const IBERIA = [[-999, null], [252, 'persia', '?'], [298, 'rome', '?'], [363, 'persia', '?'], [580, 'persia'], [627, 'rome', '?']];
/** Colchis paid tribute to Darius; Lazica was fought over in the sixth century. @type {Hold[]} */
const COLCHIS = [[-999, null], [-520, 'persia', '?'], [-331, null], [-63, 'rome', '?'], [541, 'persia', '?'], [555, 'rome', '?']];

// The plateau.
/** Media: Ecbatana, the first province Cyrus took. @type {Hold[]} */
const MEDIA = [[-999, null], [-550, 'persia'], [-330, 'macedon'], [-312, 'seleucid'], [-148, 'parthia'], [224, 'persia'], [642, 'arabs']];
/** Atropatene kept its own Iranian kings after Alexander. @type {Hold[]} */
const ATROPATENE = [[-999, null], [-550, 'persia'], [-323, null], [-90, 'parthia', '?'], [226, 'persia'], [643, 'arabs']];
/** @type {Hold[]} */
const RHAGAE = [[-999, null], [-550, 'persia'], [-330, 'macedon'], [-312, 'seleucid'], [-150, 'parthia'], [224, 'persia'], [643, 'arabs']];
/** @type {Hold[]} */
const HYRCANIA = [[-999, null], [-545, 'persia'], [-330, 'macedon'], [-312, 'seleucid'], [-235, 'parthia'], [226, 'persia'], [651, 'arabs', '?']];
/** The mountains south of the Caspian held out under their own princes for a century after 651. @type {Hold[]} */
const TABARISTAN = [[-999, null], [-545, 'persia', '?'], [-330, null], [-200, 'parthia', '?'], [226, 'persia'], [651, 'tabaristan']];
/** Parthia proper, where the Arsacids began. @type {Hold[]} */
const PARTHIA = [[-999, null], [-545, 'persia'], [-330, 'macedon'], [-312, 'seleucid'], [-247, 'parthia'], [227, 'persia'], [651, 'arabs']];
/** Persis: the Achaemenid homeland, then local kings under Greek and Parthian overlords, then Ardashir. @type {Hold[]} */
const PERSIS = [[-999, 'persia'], [-330, 'macedon'], [-312, 'seleucid'], [-280, 'persia', '?'], [208, 'persia'], [650, 'arabs']];
/** @type {Hold[]} */
const CARMANIA = [[-999, null], [-550, 'persia'], [-330, 'macedon'], [-312, 'seleucid'], [-140, 'parthia', '?'], [224, 'persia'], [650, 'arabs']];

// The east.
/** Margiana: Merv. @type {Hold[]} */
const MARGIANA = [[-999, null], [-545, 'persia'], [-329, 'macedon'], [-312, 'seleucid'], [-250, 'bactria'], [-140, 'parthia'], [230, 'persia'], [651, 'arabs']];
/** Aria: Herat. @type {Hold[]} */
const ARIA = [[-999, null], [-545, 'persia'], [-330, 'macedon'], [-312, 'seleucid'], [-250, 'bactria'], [-160, 'parthia'], [230, 'persia'], [652, 'arabs']];
/** Bactria: Greek kings, then nomads and the Kushans, then Sasanian princes, then Huns. @type {Hold[]} */
const BACTRIA = [[-999, null], [-545, 'persia'], [-329, 'macedon'], [-312, 'seleucid'], [-250, 'bactria'], [-130, 'kushan', '?'], [30, 'kushan'], [250, 'persia', '?'], [370, 'huns'], [560, 'persia', '?'], [590, 'turks']];
/** Sogdia: Samarkand and Bukhara. @type {Hold[]} */
const SOGDIA = [[-999, null], [-540, 'persia'], [-329, 'macedon'], [-312, 'seleucid'], [-250, 'bactria'], [-145, 'kushan', '?'], [250, 'persia', '?'], [360, 'huns'], [560, 'turks']];
/** Chorasmia paid tribute to Darius and kept to itself after him. @type {Hold[]} */
const CHORASMIA = [[-999, null], [-530, 'persia'], [-400, null]];
/** Drangiana: Sistan. @type {Hold[]} */
const DRANGIANA = [[-999, null], [-545, 'persia'], [-330, 'macedon'], [-312, 'seleucid'], [-150, 'parthia', '?'], [230, 'persia'], [652, 'arabs']];
/** Arachosia: Kandahar. @type {Hold[]} */
const ARACHOSIA = [[-999, null], [-540, 'persia'], [-330, 'macedon'], [-312, 'seleucid'], [-305, 'maurya'], [-185, 'bactria'], [-100, 'parthia', '?'], [230, 'persia', '?'], [460, 'huns']];
/** Gedrosia: Makran. @type {Hold[]} */
const GEDROSIA = [[-999, null], [-540, 'persia'], [-325, 'macedon'], [-312, 'seleucid'], [-305, 'maurya', '?'], [-185, null], [-100, 'parthia', '?'], [230, 'persia', '?'], [644, 'arabs', '?']];
/** Gandhara: Taxila. @type {Hold[]} */
const GANDHARA = [[-999, null], [-518, 'persia'], [-326, 'macedon'], [-317, 'maurya'], [-185, 'bactria'], [20, 'parthia', '?'], [60, 'kushan'], [240, 'persia', '?'], [360, 'huns']];
/** The lower Indus: Sindh. @type {Hold[]} */
const SINDH = [[-999, null], [-518, 'persia'], [-325, 'macedon'], [-317, 'maurya'], [-185, null], [240, 'persia', '?'], [360, null]];

// Egypt and Libya.
/** @type {Hold[]} */
const EGYPT = [[-999, 'egypt'], [-525, 'persia'], [-404, 'egypt'], [-343, 'persia'], [-332, 'macedon'], [-305, 'egypt'], [-30, 'rome'], [619, 'persia'], [629, 'rome'], [641, 'arabs']];
/** @type {Hold[]} */
const CYRENE = [[-999, null], [-525, 'persia', '?'], [-331, 'macedon', '?'], [-322, 'egypt'], [-96, 'rome']];

// Arabia and the Gulf.
/** @type {Hold[]} */
const OMAN = [[-999, null], [-520, 'persia', '?'], [-330, null], [240, 'persia', '?'], [630, 'arabs']];
/** @type {Hold[]} */
const BAHRAIN = [[-999, null], [240, 'persia', '?'], [630, 'arabs']];

const SITES = [
	// Europe
	site('pella', 'Macedon', 22.52, 40.76, MACEDON),
	site('thessaly', 'Thessaly', 22.4, 39.4, [[-999, null], [-352, 'macedon'], [-196, null], [-146, 'rome']]),
	site('amphipolis', 'Amphipolis', 23.85, 40.82, MACEDON),
	site('doriscus', 'Doriscus', 26.0, 40.9, THRACE),
	site('philippopolis', 'Philippopolis', 24.75, 42.15, THRACE),
	site('byzantium', 'Byzantium', 28.98, 41.01, BYZANTIUM),
	site('salmydessus', 'Salmydessus', 27.9, 41.6, THRACE),
	// Anatolia
	site('dascylium', 'Dascylium', 28.0, 40.2, LYDIA),
	site('chalcedon', 'Chalcedon', 29.4, 40.8, CHALCEDON),
	site('sardis', 'Sardis', 28.04, 38.48, LYDIA),
	site('ephesus', 'Ephesus', 27.34, 37.94, IONIA),
	site('miletus', 'Miletus', 27.28, 37.53, IONIA),
	site('halicarnassus', 'Halicarnassus', 27.8, 37.0, CARIA),
	site('xanthos', 'Xanthos', 29.6, 36.6, CARIA),
	site('gordion', 'Gordion', 31.95, 39.65, PHRYGIA),
	site('celaenae', 'Celaenae', 30.2, 38.1, PHRYGIA),
	site('ancyra', 'Ancyra', 32.86, 39.93, PHRYGIA),
	site('iconium', 'Iconium', 32.5, 37.87, PHRYGIA),
	site('paphlagonia', 'Paphlagonia', 33.8, 41.3, PONTUS),
	site('sinope', 'Sinope', 35.15, 42.02, PONTUS),
	site('amaseia', 'Amaseia', 35.83, 40.65, PONTUS),
	site('trapezus', 'Trapezus', 39.72, 40.99, PONTUS),
	site('mazaca', 'Mazaca', 35.48, 38.73, CAPPADOCIA),
	site('melitene', 'Melitene', 38.36, 38.35, CAPPADOCIA),
	site('tarsus', 'Tarsus', 34.9, 36.92, CILICIA),
	site('cyprus', 'Cyprus', 33.3, 35.1, [[-999, null], [-525, 'persia', '?'], [-332, 'macedon'], [-294, 'egypt'], [-58, 'rome']]),
	// Armenia and the Caucasus
	site('artaxata', 'Artaxata', 44.55, 39.95, ARMENIA_EAST),
	site('tushpa', 'Van', 43.4, 38.5, ARMENIA_EAST),
	site('erzurum', 'Theodosiopolis', 41.27, 39.91, ARMENIA_WEST),
	site('sophene', 'Sophene', 39.6, 38.6, ARMENIA_WEST),
	site('partaw', 'Partaw', 47.15, 40.38, ALBANIA),
	site('derbent', 'Derbent', 48.3, 42.05, ALBANIA),
	site('mtskheta', 'Mtskheta', 44.72, 41.84, IBERIA),
	site('phasis', 'Phasis', 41.67, 42.15, COLCHIS),
	// Syria and the Levant
	site('antioch', 'Antioch', 36.16, 36.2, SYRIA),
	site('aleppo', 'Beroea', 37.16, 36.2, SYRIA),
	site('emesa', 'Emesa', 36.72, 34.73, SYRIA),
	site('damascus', 'Damascus', 36.29, 33.51, COELE_SYRIA),
	site('tyre', 'Tyre', 35.2, 33.27, COELE_SYRIA),
	site('jerusalem', 'Jerusalem', 35.23, 31.78, COELE_SYRIA),
	site('gaza', 'Gaza', 34.46, 31.5, COELE_SYRIA),
	site('petra', 'Petra', 35.44, 30.33, [[-999, null], [106, 'rome'], [614, 'persia', '?'], [629, 'rome'], [634, 'arabs']]),
	site('palmyra', 'Palmyra', 38.27, 34.55, DESERT, 60),
	site('dumat', 'Dumat al-Jandal', 39.87, 29.81, [[-999, null], [630, 'arabs']], 70),
	site('tayma', 'Tayma', 38.55, 27.63, [[-999, null], [630, 'arabs']], 70),
	site('hejaz', 'Hejaz', 37.0, 25.0, [[-999, null], [628, 'arabs']], 70),
	site('najd', 'Najd', 43.5, 25.5, [[-999, null], [631, 'arabs']], 80),
	site('yamama', 'Yamama', 46.7, 24.6, [[-999, null], [633, 'arabs']], 70),
	// Mesopotamia
	site('edessa', 'Edessa', 38.79, 37.15, OSROENE),
	site('carrhae', 'Carrhae', 39.03, 36.86, OSROENE),
	site('dura', 'Dura-Europos', 40.73, 34.75, EUPHRATES),
	site('circesium', 'Circesium', 40.45, 35.17, EUPHRATES),
	site('nisibis', 'Nisibis', 41.22, 37.07, NISIBIS),
	site('amida', 'Amida', 40.23, 37.91, [[-999, null], [-550, 'persia'], [-331, 'macedon'], [-312, 'seleucid'], [-90, 'armenia'], [-66, 'parthia', '?'], [115, 'rome'], [359, 'persia'], [363, 'rome'], [503, 'persia'], [505, 'rome'], [609, 'persia'], [628, 'rome'], [640, 'arabs']]),
	site('hatra', 'Hatra', 42.72, 35.59, [[-999, null], [-550, 'persia'], [-331, 'macedon'], [-312, 'seleucid'], [-141, 'parthia', '?'], [241, 'persia'], [637, 'arabs']]),
	site('nineveh', 'Nineveh', 43.15, 36.36, ASSYRIA),
	site('arbela', 'Arbela', 44.0, 36.19, ASSYRIA),
	site('ctesiphon', 'Ctesiphon', 44.58, 33.09, BABYLONIA),
	site('babylon', 'Babylon', 44.42, 32.54, BABYLONIA),
	site('uruk', 'Uruk', 45.64, 31.32, BABYLONIA),
	site('hira', 'al-Hira', 44.38, 31.98, HIRA, 50),
	site('charax', 'Charax', 47.7, 30.65, MESENE),
	site('susa', 'Susa', 48.25, 32.19, ELAM),
	site('elymais', 'Elymais', 49.5, 31.6, ELAM),
	// The plateau
	site('ecbatana', 'Ecbatana', 48.52, 34.8, MEDIA),
	site('behistun', 'Behistun', 47.44, 34.39, MEDIA),
	site('nahavand', 'Nahavand', 48.37, 33.6, MEDIA),
	site('ganzak', 'Ganzak', 47.0, 36.6, ATROPATENE),
	site('tabriz', 'Tabriz', 46.3, 38.07, ATROPATENE),
	site('ardabil', 'Ardabil', 48.3, 38.25, ATROPATENE),
	site('rhagae', 'Rayy', 51.44, 35.6, RHAGAE),
	site('isfahan', 'Gabae', 51.67, 32.65, RHAGAE),
	site('kashan', 'Kashan', 51.44, 33.98, RHAGAE),
	site('amol', 'Amol', 52.35, 36.47, TABARISTAN),
	site('gilan', 'Gilan', 49.6, 37.3, TABARISTAN),
	site('gorgan', 'Gorgan', 54.43, 36.84, HYRCANIA),
	site('hecatompylos', 'Hecatompylos', 54.3, 36.2, PARTHIA),
	site('nisa', 'Nisa', 58.2, 37.95, PARTHIA),
	site('nishapur', 'Nishapur', 58.8, 36.2, PARTHIA),
	site('yazd', 'Yazd', 54.37, 31.9, CARMANIA, 60),
	site('tabas', 'Tabas', 56.9, 33.6, PARTHIA, 60),
	site('persepolis', 'Persepolis', 52.89, 29.93, PERSIS),
	site('pasargadae', 'Pasargadae', 53.17, 30.2, PERSIS),
	site('bishapur', 'Bishapur', 51.57, 29.78, PERSIS),
	site('darabgird', 'Darabgird', 54.55, 28.75, PERSIS),
	site('siraf', 'Siraf', 52.34, 27.67, PERSIS),
	site('kerman', 'Kerman', 57.08, 30.28, CARMANIA),
	site('hormuz', 'Harmozeia', 57.1, 27.2, CARMANIA),
	site('bam', 'Bam', 58.35, 29.1, CARMANIA),
	// The east
	site('merv', 'Merv', 61.83, 37.6, MARGIANA),
	site('amul', 'Amul', 63.6, 39.1, MARGIANA),
	site('herat', 'Herat', 62.2, 34.35, ARIA),
	site('farah', 'Phra', 62.1, 32.4, DRANGIANA),
	site('zaranj', 'Zarang', 61.86, 30.96, DRANGIANA),
	site('kandahar', 'Kandahar', 65.7, 31.6, ARACHOSIA),
	site('ghazni', 'Ghazni', 68.42, 33.55, ARACHOSIA),
	site('bamiyan', 'Bamiyan', 67.83, 34.82, BACTRIA),
	site('balkh', 'Bactra', 66.9, 36.76, BACTRIA),
	site('kunduz', 'Drapsaka', 68.86, 36.73, BACTRIA),
	site('termez', 'Termez', 67.28, 37.22, BACTRIA),
	site('samarkand', 'Maracanda', 66.97, 39.65, SOGDIA),
	site('bukhara', 'Bukhara', 64.42, 39.77, SOGDIA),
	site('khujand', 'Cyropolis', 69.62, 40.28, SOGDIA),
	site('ferghana', 'Ferghana', 71.8, 40.6, [[-999, null], [-329, 'macedon', '?'], [-312, null]]),
	site('chorasmia', 'Chorasmia', 60.6, 41.4, CHORASMIA),
	site('kat', 'Kath', 61.0, 42.5, CHORASMIA),
	site('kabul', 'Kapisa', 69.17, 34.53, GANDHARA),
	site('taxila', 'Taxila', 72.8, 33.75, GANDHARA),
	site('peshawar', 'Purushapura', 71.57, 34.0, GANDHARA),
	site('swat', 'Swat', 72.4, 35.2, GANDHARA),
	site('multan', 'Multan', 71.47, 30.2, SINDH),
	site('patala', 'Patala', 68.5, 25.3, SINDH),
	site('sehwan', 'Sehwan', 67.86, 26.43, SINDH),
	site('pura', 'Pura', 60.3, 27.2, GEDROSIA),
	site('makran', 'Makran', 63.0, 25.6, GEDROSIA),
	site('kalat', 'Kalat', 66.6, 29.0, GEDROSIA, 60),
	// Egypt and Libya
	site('memphis', 'Memphis', 31.23, 29.85, EGYPT),
	site('sais', 'Sais', 30.77, 30.96, EGYPT),
	site('pelusium', 'Pelusium', 32.55, 31.04, EGYPT),
	site('oxyrhynchus', 'Oxyrhynchus', 30.66, 28.54, EGYPT),
	site('hermopolis', 'Hermopolis', 30.8, 27.78, EGYPT),
	site('thebes', 'Thebes', 32.65, 25.7, EGYPT),
	site('coptos', 'Coptos', 32.8, 26.0, EGYPT),
	site('syene', 'Syene', 32.9, 24.09, EGYPT),
	site('kharga', 'Kharga', 30.55, 25.45, EGYPT, 50),
	site('siwa', 'Siwa', 25.52, 29.2, [[-999, null], [-332, 'macedon', '?'], [-305, 'egypt', '?'], [-30, 'rome', '?']], 50),
	site('cyrene', 'Cyrene', 21.85, 32.82, CYRENE),
	site('barca', 'Barca', 20.9, 32.5, CYRENE),
	site('paraetonium', 'Paraetonium', 27.23, 31.35, EGYPT, 40),
	// Arabia and the Gulf
	site('hagar', 'Hagar', 49.6, 25.4, BAHRAIN, 60),
	site('tylos', 'Tylos', 50.55, 26.1, BAHRAIN, 30),
	site('sohar', 'Mazun', 56.7, 24.35, OMAN, 60),
	site('qatar', 'Qatar', 51.2, 25.3, BAHRAIN, 35)
];

/** @type {Record<string, import('../atlas.js').Polity>} */
const POLITIES = {
	persia: { label: 'Persia', color: '#d4890f', eras: [[-999, 'Persis'], [-550, 'Achaemenid Empire'], [-330, 'Persis'], [224, 'Sasanian Empire']] },
	tabaristan: { label: 'Tabaristan', color: '#d4890f' },
	parthia: { label: 'Parthian Empire', color: '#9c5d2e' },
	macedon: { label: 'Macedon', color: '#2f6db5', eras: [[-999, 'Macedon'], [-334, 'Alexander’s empire'], [-312, 'Macedon']] },
	seleucid: { label: 'Seleucid Empire', color: '#4f86c6' },
	bactria: { label: 'Greco-Bactria', color: '#7aa6d9', eras: [[-999, 'Greco-Bactria'], [-180, 'Indo-Greeks']] },
	egypt: { label: 'Egypt', color: '#178a8f', eras: [[-999, 'Egypt'], [-305, 'Ptolemaic Egypt']] },
	maurya: { label: 'Maurya Empire', color: '#7a5bb5' },
	kushan: { label: 'Kushan Empire', color: '#8a4f9e', eras: [[-999, 'Yuezhi'], [30, 'Kushan Empire']] },
	huns: { label: 'Huns', color: '#6c6f80', eras: [[-999, 'Kidarites'], [450, 'Hephthalites']] },
	turks: { label: 'Western Turks', color: '#556b8d' },
	armenia: { label: 'Armenia', color: '#5a4fc0' },
	rome: { label: 'Rome', color: '#b3263c', eras: [[-999, 'Roman Republic'], [-27, 'Roman Empire'], [395, 'Eastern Roman Empire']] },
	arabs: { label: 'Caliphate', color: '#2c7c4c', eras: [[-999, 'Medina'], [632, 'Rashidun Caliphate']] }
};

const EVENTS = [
	{ year: -550, text: 'Cyrus of Persis overthrows his Median overlord and takes Ecbatana.' },
	{ year: -547, text: 'Cyrus takes Sardis. Croesus of Lydia is finished.' },
	{ year: -539, text: 'Babylon opens its gates to Cyrus. Syria and Palestine come with it.' },
	{ year: -525, text: 'Cambyses conquers Egypt.' },
	{ year: -518, text: 'Darius reaches the Indus. His empire runs from Thrace to Gandhara.' },
	{ year: -513, text: 'Darius crosses into Europe against the Scythians and keeps Thrace.' },
	{ year: -490, text: 'Marathon: the Athenians beat a Persian landing.' },
	{ year: -480, text: 'Xerxes burns Athens. His fleet loses at Salamis.' },
	{ year: -479, text: 'Plataea and Mycale. Persia is out of Europe for good.' },
	{ year: -404, text: 'Egypt breaks away.' },
	{ year: -387, text: 'The King’s Peace: Sparta hands the Greek cities of Asia back to Persia.' },
	{ year: -343, text: 'Artaxerxes III takes Egypt back.' },
	{ year: -334, text: 'Alexander crosses into Asia and wins at the Granicus.' },
	{ year: -333, text: 'Issus. Darius III runs and leaves his family behind.' },
	{ year: -332, text: 'Tyre falls after seven months. Egypt submits.' },
	{ year: -331, text: 'Gaugamela. Babylon and Susa open their gates.' },
	{ year: -330, text: 'Persepolis burns. Darius III is murdered by his own satrap.' },
	{ year: -327, text: 'Alexander marries Roxana of Sogdia, after two years of war in the east.' },
	{ year: -326, text: 'Alexander wins at the Hydaspes, and his army refuses to go further.' },
	{ year: -323, text: 'Alexander dies at Babylon. His generals divide the empire.' },
	{ year: -312, text: 'Seleucus takes Babylon. The Seleucid era begins.' },
	{ year: -305, text: 'Seleucus gives the Indus and Arachosia to Chandragupta for 500 elephants.' },
	{ year: -280, text: 'Local kings rule Persis again, under Seleucid overlords.' },
	{ year: -250, text: 'Bactria’s Greek governor makes himself king.' },
	{ year: -247, text: 'Arsaces takes Parthia. The Arsacid era begins.' },
	{ year: -190, text: 'Rome beats Antiochus III at Magnesia. Armenia goes its own way.' },
	{ year: -148, text: 'Mithridates I of Parthia takes Media.' },
	{ year: -141, text: 'Mithridates I takes Babylonia and Seleucia.' },
	{ year: -129, text: 'Antiochus VII dies in Media. No Seleucid comes east again.' },
	{ year: -64, text: 'Pompey annexes Syria. Rome and Parthia now meet on the Euphrates.' },
	{ year: -53, text: 'Carrhae: Parthian horse archers destroy Crassus and seven legions.' },
	{ year: 116, text: 'Trajan takes Ctesiphon and reaches the Persian Gulf.' },
	{ year: 117, text: 'Hadrian gives back everything beyond the Euphrates.' },
	{ year: 165, text: 'Avidius Cassius burns Seleucia and Ctesiphon. Rome keeps Dura.' },
	{ year: 198, text: 'Septimius Severus sacks Ctesiphon and makes Mesopotamia a province.' },
	{ year: 216, text: 'Caracalla invades on a pretext and despoils the royal tombs at Arbela.' },
	{ year: 224, text: 'Ardashir of Persis kills the last Parthian king. The Sasanians begin.' },
	{ year: 230, text: 'Ardashir invades Roman Mesopotamia.' },
	{ year: 244, text: 'Gordian III dies on campaign. Philip buys peace for 500,000 denarii.' },
	{ year: 252, text: 'Shapur I conquers Armenia and sweeps through Roman Syria.' },
	{ year: 260, text: 'Edessa: Shapur captures the emperor Valerian.' },
	{ year: 298, text: 'Treaty of Nisibis: Galerius wins five provinces beyond the Tigris.' },
	{ year: 363, text: 'Julian dies in Persia. Jovian gives up Nisibis to get his army home.' },
	{ year: 387, text: 'Armenia is partitioned. Persia gets four-fifths.' },
	{ year: 428, text: 'Persia abolishes the Armenian monarchy.' },
	{ year: 484, text: 'The Hephthalites kill Peroz and make Persia pay tribute.' },
	{ year: 540, text: 'Khosrow I sacks Antioch and deports its people to Persia.' },
	{ year: 560, text: 'Khosrow I and the Turks destroy the Hephthalites.' },
	{ year: 570, text: 'A Persian expedition takes Yemen, far to the south.' },
	{ year: 602, text: 'Phocas murders Maurice. Khosrow II goes to war to avenge him.' },
	{ year: 614, text: 'Jerusalem falls. The True Cross is carried off to Ctesiphon.' },
	{ year: 615, text: 'A Persian army camps at Chalcedon, across from Constantinople.' },
	{ year: 619, text: 'Alexandria falls. Persia holds Egypt for the first time since Darius III.' },
	{ year: 627, text: 'Heraclius destroys the Persian army at Nineveh.' },
	{ year: 628, text: 'Khosrow II is deposed and killed. Persia sues for peace.' },
	{ year: 629, text: 'Persia withdraws from Egypt, Syria and Palestine.' },
	{ year: 636, text: 'Qadisiyyah: the Arabs destroy the Persian field army.' },
	{ year: 642, text: 'Nahavand, the “victory of victories”.' },
	{ year: 651, text: 'Yazdegerd III, the last Sasanian king, is murdered near Merv.' }
];

const PEAKS = [
	{ polity: 'persia', year: -500, label: 'Achaemenids', text: 'The Achaemenids at their height: Darius I rules from Thrace to the Indus.' },
	{ polity: 'macedon', year: -324, label: 'Alexander', text: 'Alexander holds the whole Achaemenid map, and a year to live.' },
	{ polity: 'seleucid', year: -301, label: 'Seleucids', text: 'The Seleucids: most of Persia, ruled from Antioch and Seleucia.' },
	{ polity: 'parthia', year: -50, label: 'Parthia', text: 'Parthia at its height: from the Euphrates to the Indus.' },
	{ polity: 'persia', year: 620, label: 'Sasanians', text: 'Khosrow II holds Egypt and Syria: the Achaemenid map, nearly redrawn.' },
	{ polity: 'arabs', year: 651, label: 'Caliphate', text: 'The Caliphate: the Sasanian empire is gone.' }
];

/** @type {[number, string][]} */
const CTESIPHON_NAMES = [[-999, 'Opis'], [-130, 'Ctesiphon']];

const PLACES = [
	{ id: 'pella', name: 'Pella', lon: 22.52, lat: 40.76, capital: /** @type {[number, number]} */ ([-999, -334]) },
	{ id: 'athens', name: 'Athens', lon: 23.73, lat: 37.98 },
	{ id: 'byzantium', name: 'Byzantium', lon: 28.98, lat: 41.01, names: /** @type {[number, string][]} */ ([[330, 'Constantinople']]), capital: /** @type {[number, number]} */ ([330, 9999]) },
	{ id: 'granicus', name: 'Granicus', lon: 27.3, lat: 40.2 },
	{ id: 'sardis', name: 'Sardis', lon: 28.04, lat: 38.48 },
	{ id: 'gordion', name: 'Gordion', lon: 31.95, lat: 39.65 },
	{ id: 'issus', name: 'Issus', lon: 36.2, lat: 36.85 },
	{ id: 'antioch', name: 'Antioch', lon: 36.16, lat: 36.2, from: -300 },
	{ id: 'tyre', name: 'Tyre', lon: 35.2, lat: 33.27 },
	{ id: 'jerusalem', name: 'Jerusalem', lon: 35.23, lat: 31.78 },
	{ id: 'gaza', name: 'Gaza', lon: 34.46, lat: 31.5 },
	{ id: 'memphis', name: 'Memphis', lon: 31.23, lat: 29.85 },
	{ id: 'alexandria', name: 'Alexandria', lon: 29.92, lat: 31.2, from: -331, capital: /** @type {[number, number]} */ ([-305, -30]) },
	{ id: 'siwa', name: 'Siwa', lon: 25.52, lat: 29.2 },
	{ id: 'zeugma', name: 'Zeugma', lon: 37.88, lat: 37.06 },
	{ id: 'edessa', name: 'Edessa', lon: 38.79, lat: 37.15 },
	{ id: 'carrhae', name: 'Carrhae', lon: 39.03, lat: 36.86 },
	{ id: 'dura', name: 'Dura-Europos', lon: 40.73, lat: 34.75, from: -300, to: 256 },
	{ id: 'nisibis', name: 'Nisibis', lon: 41.22, lat: 37.07 },
	{ id: 'gaugamela', name: 'Gaugamela', lon: 43.45, lat: 36.55 },
	{ id: 'arbela', name: 'Arbela', lon: 44.0, lat: 36.19 },
	{ id: 'babylon', name: 'Babylon', lon: 44.42, lat: 32.54, capital: /** @type {[number, number]} */ ([-539, -312]) },
	{ id: 'ctesiphon', name: 'Ctesiphon', lon: 44.58, lat: 33.09, names: CTESIPHON_NAMES, capital: /** @type {[number, number]} */ ([-129, 637]) },
	{ id: 'charax', name: 'Charax', lon: 47.7, lat: 30.65 },
	{ id: 'susa', name: 'Susa', lon: 48.25, lat: 32.19, capital: /** @type {[number, number]} */ ([-521, -331]) },
	{ id: 'ecbatana', name: 'Ecbatana', lon: 48.52, lat: 34.8, names: /** @type {[number, string][]} */ ([[200, 'Hamadan']]) },
	{ id: 'nahavand', name: 'Nahavand', lon: 48.37, lat: 34.19 },
	{ id: 'rayy', name: 'Rayy', lon: 51.44, lat: 35.6 },
	{ id: 'hecatompylos', name: 'Hecatompylos', lon: 54.3, lat: 36.2 },
	{ id: 'nisa', name: 'Nisa', lon: 58.2, lat: 37.95, capital: /** @type {[number, number]} */ ([-247, -129]) },
	{ id: 'pasargadae', name: 'Pasargadae', lon: 53.17, lat: 30.2, capital: /** @type {[number, number]} */ ([-550, -522]) },
	{ id: 'persepolis', name: 'Persepolis', lon: 52.89, lat: 29.93, to: -330, capital: /** @type {[number, number]} */ ([-518, -330]) },
	{ id: 'istakhr', name: 'Istakhr', lon: 53.0, lat: 29.98, from: -200, capital: /** @type {[number, number]} */ ([208, 226]) },
	{ id: 'gor', name: 'Gor', lon: 52.53, lat: 28.85, from: 212 },
	{ id: 'merv', name: 'Merv', lon: 61.83, lat: 37.6 },
	{ id: 'herat', name: 'Herat', lon: 62.2, lat: 34.35 },
	{ id: 'kandahar', name: 'Kandahar', lon: 65.7, lat: 31.6 },
	{ id: 'bactra', name: 'Bactra', lon: 66.9, lat: 36.76 },
	{ id: 'maracanda', name: 'Maracanda', lon: 66.97, lat: 39.65 },
	{ id: 'alexandria-eschate', name: 'Alexandria Eschate', lon: 69.62, lat: 40.28, from: -329 },
	{ id: 'taxila', name: 'Taxila', lon: 72.8, lat: 33.75 },
	{ id: 'hydaspes', name: 'Hydaspes', lon: 73.6, lat: 32.95 },
	{ id: 'patala', name: 'Patala', lon: 68.5, lat: 25.3 },
	{ id: 'pura', name: 'Pura', lon: 60.3, lat: 27.2 },
	{ id: 'pelusium', name: 'Pelusium', lon: 32.55, lat: 31.04 },
	{ id: 'damascus', name: 'Damascus', lon: 36.29, lat: 33.51 },
	{ id: 'chalcedon', name: 'Chalcedon', lon: 29.2, lat: 40.85 },
	{ id: 'mazaca', name: 'Caesarea', lon: 35.48, lat: 38.73 }
];

/** @type {import('../atlas.js').RouteDef[]} */
const ROUTES = [
	{ id: 'alexander-west', side: 'macedon', label: 'Alexander, 334–331 BC', points: ['pella', 'granicus', 'sardis', 'gordion', 'issus', 'tyre', 'gaza', 'memphis'], battle: 'issus', order: 0 },
	{ id: 'alexander-gaugamela', side: 'macedon', label: 'Gaugamela, 331', points: ['tyre', 'damascus', [38.0, 36.0], 'gaugamela'], battle: 'gaugamela', order: 1 },
	{ id: 'alexander-east', side: 'macedon', label: 'Alexander, 331–326', points: ['gaugamela', 'babylon', 'susa', 'persepolis', 'ecbatana', 'hecatompylos', 'herat', 'kandahar', 'bactra', 'maracanda', 'taxila', 'hydaspes'], battle: 'hydaspes', order: 2 },
	{ id: 'alexander-home', side: 'macedon', label: 'The way back, 325–324', kind: 'retreat', points: ['hydaspes', 'patala', 'pura', 'persepolis', 'susa', 'babylon'], order: 3 },
	{ id: 'trajan', side: 'rome', label: 'Trajan, 115–116', points: ['antioch', 'zeugma', 'edessa', 'nisibis', 'arbela', 'ctesiphon', 'charax'], order: 0 },
	{ id: 'cassius', side: 'rome', label: 'Avidius Cassius, 165', points: ['zeugma', 'dura', 'ctesiphon'], order: 1 },
	{ id: 'severus', side: 'rome', label: 'Severus, 197–198', points: ['nisibis', [41.5, 35.2], [43.2, 34.0], 'ctesiphon'], order: 2, bend: -1 },
	{ id: 'caracalla', side: 'rome', label: 'Caracalla, 216', points: ['edessa', 'nisibis', 'arbela'], order: 3 },
	{ id: 'shapur', side: 'persia', label: 'Shapur I, 253–260', points: ['ctesiphon', 'nisibis', 'carrhae', 'antioch'], order: 0 },
	{ id: 'valerian', side: 'persia', label: 'Valerian taken, 260', points: ['antioch', 'edessa'], battle: 'edessa', order: 1, bend: -1 },
	{ id: 'shahrbaraz', side: 'persia', label: 'Shahrbaraz, 613–619', points: ['nisibis', 'edessa', 'antioch', 'damascus', 'jerusalem', 'pelusium', 'alexandria'] },
	{ id: 'shahin', side: 'persia', label: 'Shahin, 615', points: ['nisibis', 'mazaca', 'gordion', 'chalcedon'], order: 0.5 }
];

/** @type {import('../atlas.js').GeoLabelDef[]} */
const LABELS = [
	{ text: 'Mediterranean Sea', lon: 26.5, lat: 34.0, kind: 'sea' },
	{ text: 'Black Sea', lon: 33.5, lat: 43.4, kind: 'sea' },
	{ text: 'Caspian Sea', lon: 50.8, lat: 41.6, angle: -78, kind: 'sea' },
	{ text: 'Persian Gulf', lon: 51.4, lat: 27.3, angle: 27, kind: 'sea' },
	{ text: 'Red Sea', lon: 36.4, lat: 23.6, angle: 58, kind: 'sea' },
	{ text: 'Aegean', lon: 25.1, lat: 38.7, kind: 'sea' },
	{ text: 'Aral Sea', lon: 59.9, lat: 45.0, kind: 'sea' },
	{ text: 'Arabian Sea', lon: 63.0, lat: 22.6, kind: 'sea' },
	{ text: 'Euphrates', lon: 40.05, lat: 35.55, angle: 36, kind: 'river' },
	{ text: 'Tigris', lon: 44.15, lat: 34.75, angle: 56, kind: 'river' },
	{ text: 'Nile', lon: 31.55, lat: 27.9, angle: -80, kind: 'river' },
	{ text: 'Oxus', lon: 62.4, lat: 39.8, angle: -40, kind: 'river' },
	{ text: 'Indus', lon: 70.4, lat: 28.4, angle: -60, kind: 'river' },
	{ text: 'Zagros', lon: 47.4, lat: 33.25, angle: 42, kind: 'range' },
	{ text: 'Hindu Kush', lon: 69.0, lat: 35.6, angle: -18, kind: 'range' },
	{ text: 'Caucasus', lon: 43.6, lat: 43.1, angle: 20, kind: 'range' },
	{ text: 'Arabia', lon: 42.0, lat: 23.6, kind: 'region' },
	{ text: 'Iranian Plateau', lon: 56.4, lat: 32.6, kind: 'region' }
];

const SPEC = {
	frame: FRAME,
	geo: GEO,
	range: { from: -550, to: 655 },
	polities: POLITIES,
	sites: SITES,
	events: EVENTS,
	peaks: PEAKS,
	places: PLACES,
	routes: ROUTES,
	labels: LABELS,
	highlights: ['pasargadae', 'persepolis', 'susa', 'babylon', 'ctesiphon', 'sardis', 'memphis', 'byzantium', 'athens', 'jerusalem', 'bactra', 'taxila', 'merv', 'istakhr']
};

export const iran = createAtlas(SPEC);

/**
 * The Achaemenid map under Darius I (500 BC) against the Sasanian one under Khosrow I (AD 560):
 * what the revival kept, what it never got back, and what Khosrow II retook for a few years.
 */
export const iranLost = compareAtlas(SPEC, {
	home: 'persia',
	then: -500,
	now: 560,
	between: [615, 620, 625],
	names: { kept: 'Both empires', lost: 'Achaemenid only', retaken: 'Retaken 613–628', gained: 'Sasanian only' }
});
