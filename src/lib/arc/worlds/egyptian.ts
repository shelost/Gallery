import type { GeoMap, World } from './index';

/*
 * Two real-world maps, switched like ages: the whole Nile valley from the
 * sea to the first cataract (the main one), and the Delta, where Osiris was
 * born and buried and where Isis hid Horus, drawn larger because a dozen of
 * its towns crowd into a thumbnail on the long map. Byblos, where the chest
 * washed ashore, is an inset.
 *
 * Positions: Wikipedia\u2019s coordinates (via its API, checked December
 * 2026). The Chemmis marsh and the old Nile branches are sketched from the
 * towns on them and marked so. Story references: Plutarch, On Isis and
 * Osiris, by chapter (Babbitt\u2019s Loeb translation on LacusCurtius), the
 * Contendings of Horus and Seth and the Book of the Heavenly Cow (Lichtheim),
 * and Wikipedia\u2019s Osiris myth. t values are the moments in
 * universes/egyptian.ts.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const PL = (ch: string) => `Plutarch, On Isis and Osiris ${ch} (LacusCurtius)`;

type GeoPlace = GeoMap['places'][number];

const PLACES: GeoPlace[] = [
	// The creation and the gods\u2019 cities
	{ name: 'Heliopolis', lon: 31.3075, lat: 30.1293, kind: 'holy', rank: 1, t: 0.5, src: W('Heliopolis (ancient Egypt)'), note: 'Iunu, where Atum rose on the first mound and made Shu and Tefnut; the red beer that stops the Eye of Ra is brewed here.' },
	{ name: 'Memphis', lon: 31.255, lat: 29.8494, kind: 'capital', rank: 1, t: 0.7, src: W('Memphis, Egypt'), note: 'Ptah\u2019s city, where the god made the world by heart and tongue (the Shabaka Stone); Plutarch says Osiris\u2019 body lies here too.' },
	{ name: 'Saqqara', lon: 31.2164, lat: 29.8711, kind: 'holy', rank: 3, src: W('Saqqara'), note: 'Unas\u2019s pyramid, whose burial chamber carries the oldest Pyramid Texts, the first written Osiris myth.' },
	{ name: 'Giza', lon: 31.1328, lat: 29.9761, kind: 'holy', rank: 2, src: W('Giza pyramid complex'), note: 'The pyramids of kings who became Osiris when they died.' },
	{ name: 'Letopolis', lon: 31.1333, lat: 30.1167, kind: 'holy', rank: 3, src: W('Letopolis'), note: 'Khem, a town of Horus at the head of the Delta.' },
	{ name: 'Hermopolis', lon: 30.8039, lat: 27.7814, kind: 'holy', rank: 1, t: 0.3, src: W('Hermopolis'), note: 'Home of the eight first gods of the dark water, and of Thoth, scribe of the gods.' },
	{ name: 'Herakleopolis', lon: 30.9344, lat: 29.0856, kind: 'holy', rank: 3, src: W('Heracleopolis Magna'), note: 'Henen-nesut, city of the ram god Heryshef.' },
	{ name: 'Cynopolis', lon: 30.7833, lat: 28.4833, kind: 'holy', rank: 3, src: W('Cynopolis'), note: 'The dog city of Anubis, who embalms Osiris.' },
	{ name: 'Oxyrhynchus', lon: 30.647, lat: 28.531, kind: 'holy', rank: 3, t: 5.35, src: PL('7, 18'), note: 'Named for the fish that, with two others, ate the part of Osiris Isis never found, so its people would not eat it.' },
	{ name: 'Lycopolis (Asyut)', lon: 31.1667, lat: 27.1833, kind: 'holy', rank: 3, src: W('Asyut'), note: 'The wolf city of Wepwawet, the opener of the ways, who leads Osiris\u2019 procession.' },
	{ name: 'Akhmim (Chemmis)', lon: 31.75, lat: 26.5667, kind: 'holy', rank: 3, t: 4.55, uncertain: true, src: W('Akhmim'), note: 'Panopolis, the town of Min, whom Greeks called Pan; Plutarch\u2019s Pans of Chemmis, first to hear of the murder, are probably this town\u2019s.' },
	{ name: 'Abydos', lon: 31.9189, lat: 26.185, kind: 'holy', rank: 1, t: 5.35, src: W('Abydos, Egypt'), note: 'The tomb of Osiris, an old king\u2019s tomb taken for his; his mysteries were played here each year and the great wished to be buried near him.' },
	{ name: 'Dendera', lon: 32.6703, lat: 26.1417, kind: 'holy', rank: 2, t: 2.8, src: W('Dendera temple complex'), note: 'Hathor\u2019s temple; she is the Eye of Ra sent out to punish mankind.' },
	{ name: 'Koptos', lon: 32.8158, lat: 25.9956, kind: 'holy', rank: 2, t: 4.6, src: PL('14'), note: 'Isis, hearing of the murder, cuts off a lock of her hair here; Plutarch says the name means mourning.' },
	{ name: 'Ombos (Nubt)', lon: 32.7167, lat: 25.9, kind: 'holy', rank: 2, t: 4.5, src: W('Naqada'), note: 'Nubt, Seth\u2019s own city by the desert edge at Naqada.' },
	{ name: 'Thebes (Karnak)', lon: 32.6583, lat: 25.7183, kind: 'capital', rank: 1, src: W('Karnak'), note: 'Amun\u2019s city; the Greenfield Papyrus beside this map was buried here.' },
	{ name: 'Valley of the Kings', lon: 32.6022, lat: 25.7408, kind: 'holy', rank: 2, t: 3.7, src: W('Valley of the Kings'), note: 'The royal tombs whose walls carry the Amduat, the sun\u2019s journey through the night.' },
	{ name: 'Deir el-Medina', lon: 32.6014, lat: 25.7283, kind: 'village', rank: 3, t: 7.6, src: W('Deir el-Medina'), note: 'The tomb-builders\u2019 village; Sennedjem\u2019s tomb shows him in the Field of Reeds.' },
	{ name: 'Esna', lon: 32.55, lat: 25.3, kind: 'holy', rank: 3, src: W('Esna'), note: 'Temple of Khnum, the ram-headed potter who shapes each child on his wheel.' },
	{ name: 'Nekhen', lon: 32.7794, lat: 25.0972, kind: 'holy', rank: 3, src: W('Hierakonpolis'), note: 'Hierakonpolis, the falcon city, one of Horus\u2019s oldest homes.' },
	{ name: 'Edfu', lon: 32.8733, lat: 24.9778, kind: 'holy', rank: 1, t: 6.5, src: W('Temple of Edfu'), note: 'Horus of Behdet\u2019s temple, whose walls show him harpooning Seth as a hippopotamus.' },
	{ name: 'Gebel el-Silsila', lon: 32.9333, lat: 24.6333, kind: 'nature', rank: 3, src: W('Gebel el-Silsila'), note: 'Sandstone cliffs that pinch the river, with shrines to the Nile flood.' },
	{ name: 'Kom Ombo', lon: 32.9281, lat: 24.4519, kind: 'holy', rank: 3, src: W('Temple of Kom Ombo'), note: 'A double temple, one half for the crocodile Sobek, one for Horus the Elder.' },
	{ name: 'Elephantine', lon: 32.89, lat: 24.09, kind: 'holy', rank: 2, t: 2.9, src: W('Elephantine'), note: 'Khnum\u2019s island at the first cataract, where the flood was thought to rise; Ra sends here for the red ochre that colours the beer.' },
	{ name: 'Bigeh (the Abaton)', lon: 32.885, lat: 24.021, kind: 'holy', rank: 2, t: 5.35, src: W('Bigeh'), note: 'The untrodden island by Philae where Osiris was believed buried; only priests set foot on it.' },
	{ name: 'Philae', lon: 32.8894, lat: 24.0208, kind: 'holy', rank: 1, t: 7.5, src: W('Philae'), note: 'Isis\u2019s island temple, the last great temple of the old gods to close.' },
	// The Faiyum
	{ name: 'Shedet (Crocodilopolis)', lon: 30.8441, lat: 29.3084, kind: 'holy', rank: 3, src: W('Lake Moeris'), note: 'Sobek\u2019s city on the south-east shore of Lake Moeris, where sacred crocodiles were kept.' },
	{ name: 'Hawara', lon: 30.8989, lat: 29.2742, kind: 'ruin', rank: 3, src: W('Hawara'), note: 'Amenemhat III\u2019s pyramid and the temple Greeks called the Labyrinth.' },
	// The Delta
	{ name: 'Busiris', lon: 31.2428, lat: 30.9128, kind: 'holy', rank: 2, t: 1.6, src: W('Abusir Bana'), note: 'Djedu, \u2018house of Osiris\u2019; Eudoxus told Plutarch Osiris was born here and his body lies here.' },
	{ name: 'Sais', lon: 30.7683, lat: 30.9647, kind: 'holy', rank: 2, t: 6.05, src: W('Sais, Egypt'), note: 'City of Neith, the old goddess the Ennead write to for a judgement between Horus and Seth.' },
	{ name: 'Buto', lon: 30.7447, lat: 31.1964, kind: 'holy', rank: 1, t: 5.3, src: PL('18'), note: 'Pe and Dep, city of the cobra goddess Wadjet; Plutarch says Horus was being reared here when Seth found the chest.' },
	{ name: 'Chemmis marshes', lon: 30.85, lat: 31.32, kind: 'nature', rank: 1, t: 5.8, uncertain: true, src: 'Herodotus 2.156; Wikipedia: Osiris myth', note: 'The papyrus thicket near Buto where Isis hid Horus from Seth; a scorpion stings him here. Herodotus saw a floating island of Chemmis in a lake by Buto.' },
	{ name: 'Sebennytos', lon: 31.25, lat: 30.9667, kind: 'holy', rank: 3, src: W('Samannud'), note: 'Town of the priest Manetho, who wrote Egypt\u2019s history in Greek.' },
	{ name: 'Behbeit el-Hagar', lon: 31.2875, lat: 31.0278, kind: 'holy', rank: 3, src: W('Behbeit El Hagar'), note: 'The great Delta temple of Isis, built of granite.' },
	{ name: 'Mendes', lon: 31.5158, lat: 30.9583, kind: 'holy', rank: 3, t: 6.1, src: W('Mendes'), note: 'City of the ram Banebdjedet, whom the Ennead consult in the Contendings.' },
	{ name: 'Bubastis', lon: 31.51, lat: 30.5728, kind: 'holy', rank: 2, src: W('Bubastis'), note: 'City of the cat goddess Bastet, the Eye of Ra in a gentle form.' },
	{ name: 'Tanis', lon: 31.88, lat: 30.9769, kind: 'city', rank: 2, t: 4.5, src: PL('13'), note: 'Seth\u2019s men float the sealed chest out to sea by the Tanitic mouth, which Egyptians called hateful ever after.' },
	{ name: 'Taposiris Magna', lon: 29.5187, lat: 30.9462, kind: 'holy', rank: 3, t: 5.35, src: PL('21'), note: 'Its name means the tomb of Osiris, Plutarch says.' },
	// Beyond the valley
	{ name: 'Serabit el-Khadim', lon: 33.4592, lat: 29.0367, kind: 'holy', rank: 3, src: W('Serabit el-Khadim'), note: 'Hathor\u2019s temple at the turquoise mines of Sinai, the Lady of Turquoise.' },
	{ name: 'Byblos', lon: 35.6519, lat: 34.1236, kind: 'port', rank: 2, t: 5.2, src: PL('15\u201316'), note: 'The chest washes ashore and a tree grows round it; the king makes it a pillar of his hall, and Isis comes to take it back.' }
];

const ISIS_SEARCH = {
	name: 'The chest and Isis\u2019s search',
	note: 'Plutarch\u2019s telling, the only one that gives the places in order: the chest goes out to sea, Isis follows it to Byblos, brings it home, and Seth finds it and scatters the body.',
	reading: 'Plutarch wrote about AD 100 and mixes Greek ideas into the story; Egyptian texts never send Isis to Byblos. Chemmis here is a guess.',
	points: [
		[31.88, 30.9769],
		[32.1, 31.3],
		[31.8, 30.0],
		[31.6, 27.6],
		[31.75, 26.5667],
		[32.4, 26.0],
		[32.8158, 25.9956],
		[32.2, 27.2],
		[31.2, 29.6],
		[31.3, 30.5],
		[32.3, 31.3],
		[33.6, 31.7],
		[34.6, 32.4],
		[35.2, 33.3],
		[35.6519, 34.1236],
		[35.0, 33.2],
		[33.0, 31.6],
		[31.4, 31.6],
		[30.7447, 31.1964],
		[30.85, 31.32]
	] as [number, number][],
	stops: [
		{ name: 'Tanis and the Tanitic mouth', at: [31.88, 30.9769] as [number, number], t: 4.5, is: 'real' as const, src: PL('13'), note: 'Seth tricks Osiris into a chest, nails it shut and sends it down the river to the sea.' },
		{ name: 'Chemmis', at: [31.75, 26.5667] as [number, number], t: 4.55, is: 'guess' as const, src: PL('14'), note: 'The Pans and Satyrs of Chemmis are the first to hear of it, hence the word panic. Probably Panopolis (Akhmim).' },
		{ name: 'Koptos', at: [32.8158, 25.9956] as [number, number], t: 4.6, is: 'real' as const, src: PL('14'), note: 'Isis cuts a lock of her hair and puts on mourning.' },
		{ name: 'Byblos', at: [35.6519, 34.1236] as [number, number], t: 5.2, is: 'real' as const, src: PL('15\u201316'), note: 'She finds the chest inside the king\u2019s pillar, nurses his son, and sails home with it.' },
		{ name: 'Buto', at: [30.7447, 31.1964] as [number, number], t: 5.3, is: 'real' as const, src: PL('18'), note: 'She goes to Horus, who is being reared here, and hides the chest; Seth, hunting by moonlight, finds it and cuts the body into fourteen pieces.' },
		{ name: 'The marshes', at: [30.85, 31.32] as [number, number], t: 5.35, is: 'guess' as const, src: PL('18'), note: 'Isis searches the swamps in a papyrus boat for the pieces.' }
	]
};

const TOMBS = {
	name: 'Where the pieces lie',
	dashed: true,
	note: 'Isis held a funeral for each piece where she found it, so many towns had a tomb of Osiris. These are the ones Plutarch names, in the order he names them; the Egyptian lists, which give up to 42 pieces, one for each province, are not followed here.',
	reading: 'This is Plutarch\u2019s list, not a route Isis took; he also reports that she made images instead and gave one to each city.',
	points: [
		[31.9189, 26.185],
		[31.255, 29.8494],
		[32.885, 24.021],
		[31.2428, 30.9128],
		[29.5187, 30.9462]
	] as [number, number][],
	stops: [
		{ name: 'Abydos', at: [31.9189, 26.185] as [number, number], t: 5.35, is: 'real' as const, src: PL('20'), note: 'The great wish to be buried here, in the same ground as Osiris\u2019 body.' },
		{ name: 'Memphis', at: [31.255, 29.8494] as [number, number], t: 5.35, is: 'real' as const, src: PL('20'), note: 'The Apis bull, image of his soul, is kept here, and his body is said to lie here too.' },
		{ name: 'The island by Philae', at: [32.885, 24.021] as [number, number], t: 5.35, is: 'real' as const, src: PL('20') + '; ' + W('Bigeh'), note: 'Untrodden by men, birds and fish, but for the priests who lay wreaths on the tomb under a persea tree.' },
		{ name: 'Busiris', at: [31.2428, 30.9128] as [number, number], t: 5.35, is: 'real' as const, src: PL('21'), note: 'Eudoxus says the body lies here, where Osiris was born.' },
		{ name: 'Taposiris', at: [29.5187, 30.9462] as [number, number], t: 5.35, is: 'real' as const, src: PL('21'), note: 'The town\u2019s very name means the tomb of Osiris.' }
	]
};

const FEATURES: GeoMap['features'] = {
	water: [
		{ name: 'The Great Green (Mediterranean)', kind: 'sea', at: [30.6, 31.95], rank: 1 },
		{ name: 'Red Sea', kind: 'sea', at: [34.6, 26.4], angle: -55, rank: 1 },
		{ name: 'Gulf of Suez', kind: 'gulf', at: [32.85, 29.0], angle: -52, rank: 2 },
		{ name: 'Gulf of Aqaba', kind: 'gulf', at: [34.72, 28.75], angle: -68, rank: 3 },
		{ name: 'Nile', kind: 'river', at: [31.05, 28.2], angle: -75, rank: 1 },
		{ name: 'Lake Moeris', kind: 'lake', at: [30.62, 29.47], rank: 2 },
		{ name: 'Lake Manzala', kind: 'lake', at: [32.05, 31.27], rank: 3 },
		{ name: 'Lake Burullus', kind: 'lake', at: [30.87, 31.48], rank: 3 },
		{ name: 'Lake Idku', kind: 'lake', at: [30.21, 31.25], rank: 3 },
		{ name: 'Lake Mareotis', kind: 'lake', at: [29.9, 31.13], rank: 3 },
		{ name: 'Canopic branch', kind: 'river', at: [30.45, 30.95], angle: -50, rank: 3 },
		{ name: 'Pelusiac branch', kind: 'river', at: [32.05, 30.82], angle: 30, rank: 3 },
		{ name: 'Tanitic branch', kind: 'river', at: [31.75, 30.85], angle: 45, rank: 3 },
		{ name: 'First Cataract', kind: 'river', at: [32.96, 24.05], rank: 3 },
		{ name: 'Bahr Yussef', kind: 'river', at: [30.92, 29.15], angle: -70, rank: 3 }
	],
	lakes: [
		{
			name: 'Lake Moeris',
			points: [
				[30.33, 29.47],
				[30.42, 29.53],
				[30.6, 29.57],
				[30.78, 29.55],
				[30.9, 29.47],
				[30.92, 29.38],
				[30.85, 29.32],
				[30.72, 29.34],
				[30.55, 29.38],
				[30.42, 29.41]
			]
		}
	],
	rivers: [
		{ name: 'Canopic branch', rank: 3, points: [[31.13, 30.15], [30.92, 30.45], [30.78, 30.7], [30.6, 30.9], [30.4, 31.1], [30.2, 31.25], [30.08, 31.32]] },
		{ name: 'Pelusiac branch', rank: 3, points: [[31.15, 30.15], [31.35, 30.4], [31.51, 30.5728], [31.8, 30.72], [32.1, 30.85], [32.35, 30.97], [32.545, 31.05]] },
		{ name: 'Tanitic branch', rank: 3, points: [[31.42, 30.62], [31.6, 30.8], [31.88, 30.9769], [32.0, 31.12], [32.08, 31.28]] },
		{ name: 'Bahr Yussef', rank: 3, points: [[30.86, 27.65], [30.78, 28.2], [30.75, 28.7], [30.86, 29.05], [30.92, 29.2415], [30.9, 29.3]] }
	],
	biomes: [
		{
			kind: 'marsh',
			name: 'Papyrus marshes of the northern Delta',
			rank: 2,
			points: [
				[30.45, 31.22],
				[30.7, 31.4],
				[31.1, 31.45],
				[31.6, 31.35],
				[32.1, 31.2],
				[32.3, 31.05],
				[31.9, 31.05],
				[31.4, 31.12],
				[31.0, 31.15],
				[30.7, 31.12]
			]
		}
	],
	ranges: [
		{ name: 'Red Sea Hills', rank: 2, points: [[32.55, 29.2], [32.75, 28.2], [33.1, 27.3], [33.5, 26.4], [33.95, 25.66], [34.5, 24.8], [35.1, 23.9]] },
		{ name: 'Mountains of Sinai', rank: 3, points: [[33.5, 29.1], [33.75, 28.85], [33.975, 28.54], [34.2, 28.2]] }
	]
};

const PERIOD =
	'Coasts and the two main branches are today\u2019s. Drawn as they were: Lake Moeris in the Faiyum, far larger before the Ptolemies drained it (sketched with Shedet on its south-east shore), the old Canopic, Tanitic and Pelusiac branches, sketched through the towns that stood on them, and the papyrus marshes of the northern Delta, now farmland.';

const VALLEY: GeoMap = {
	box: [28.6, 23.7, 35.2, 31.95],
	period: PERIOD,
	places: PLACES,
	routes: [ISIS_SEARCH, TOMBS],
	insets: [{ name: 'Byblos', box: [35.35, 33.85, 35.95, 34.4] }],
	regions: [
		{ name: 'Lower Egypt (Ta-Mehu)', lon: 31.0, lat: 30.55 },
		{ name: 'Upper Egypt (Ta-Shemau)', lon: 31.35, lat: 27.1 },
		{ name: 'The red land (western desert)', lon: 29.4, lat: 26.6 },
		{ name: 'Eastern desert', lon: 33.0, lat: 27.7 },
		{ name: 'The Faiyum', lon: 30.55, lat: 29.2 },
		{ name: 'Sinai', lon: 33.8, lat: 29.6 },
		{ name: 'Nubia (Ta-Seti)', lon: 33.4, lat: 23.95 }
	],
	features: FEATURES
};

// The Delta map: the same places, those inside its frame, a rank higher.
const DBOX: [number, number, number, number] = [29.3, 29.7, 32.75, 31.7];
const inBox = (p: GeoPlace) => p.lon >= DBOX[0] && p.lon <= DBOX[2] && p.lat >= DBOX[1] && p.lat <= DBOX[3];

const DELTA: GeoMap = {
	box: DBOX,
	period: PERIOD,
	places: PLACES.filter(inBox).map((p) => ({ ...p, rank: (p.rank === 3 ? 2 : p.rank) as 1 | 2 | 3 })),
	routes: [ISIS_SEARCH, TOMBS],
	regions: [
		{ name: 'Lower Egypt (Ta-Mehu)', lon: 31.0, lat: 30.45 },
		{ name: 'The red land', lon: 29.9, lat: 30.1 },
		{ name: 'Wadi Tumilat', lon: 31.96, lat: 30.55 }
	],
	features: FEATURES
};

export const world: World = {
	title: 'Nut arched over Geb, and the Nile below',
	caption:
		'The sky goddess Nut bends over the earth god Geb, held up by the air god Shu: the whole world as a Book of the Dead drew it about 950 BC. The map is the Nile valley the myths are set in, from the Delta marshes where Horus was hidden to the island tomb of Osiris at the first cataract.',
	image: {
		src: '/arc/worlds/egyptian.webp',
		alt: 'A papyrus drawing in black ink: a woman\u2019s long body arches across the top as the sky, a standing god in the middle holds her up with raised arms, two ram-headed gods help him, and a man lies stretched out on the ground beneath.',
		credit: 'Greenfield Papyrus, Book of the Dead of Nesitanebtashru, Thebes, British Museum',
		made: 'about 950 BC'
	},
	geo: VALLEY,
	// The switch starts on the last entry: the whole valley first.
	ages: [
		{
			name: 'The Delta',
			from: 0,
			to: 9,
			caption: 'Where Osiris was born and buried, where Isis hid Horus in the marshes, and where the gods sat in judgement.',
			geo: DELTA
		},
		{
			name: 'The Nile valley',
			from: 0,
			to: 9,
			caption: 'The cult cities of the gods from the sea to the first cataract, and the places Plutarch gives for Isis\u2019s search.',
			geo: VALLEY
		}
	]
};
