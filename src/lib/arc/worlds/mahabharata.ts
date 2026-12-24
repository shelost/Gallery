import type { GeoMap, World } from './index';

/*
 * Two real-world maps, switched like ages: the Kuru lands between the
 * Sarasvati and the Ganges, where most of the epic happens (the main one),
 * and all of Bharatavarsha for the Pandavas\u2019 long journeys, which one
 * frame would otherwise squeeze the Kuru plain into a corner of.
 *
 * Positions: Wikipedia\u2019s coordinates (via its API, checked December
 * 2026); Barnawa, which has no article, from OpenStreetMap. Most of the
 * epic\u2019s towns are identified with modern places by tradition or by
 * archaeologists; each note says which, and who. Forests and the Sarasvati
 * are placed only roughly, as the text describes them.
 *
 * Story references: the Mahabharata in Kisari Mohan Ganguli\u2019s
 * translation (1883\u20131896, public domain, read on the Internet Archive):
 * the Vana Parva\u2019s Tirtha-yatra for the pilgrimage of the exile, and the
 * Mahaprasthanika Parva for the last journey. t values are the moments in
 * universes/mahabharata.ts.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const G = (what: string) => `Mahabharata, trans. K.M. Ganguli: ${what} (Internet Archive)`;

type GeoPlace = GeoMap['places'][number];

const KURU_PLACES: GeoPlace[] = [
	{ name: 'Hastinapura', lon: 78.02, lat: 29.17, kind: 'capital', rank: 1, t: 0.3, src: W('Hastinapur'), note: 'The Kuru capital on the Ganges, Dhritarashtra\u2019s throne. Identified with Hastinapur, which B.B. Lal excavated in the 1950s.' },
	{ name: 'Indraprastha', lon: 77.2442, lat: 28.6094, kind: 'capital', rank: 1, t: 1.03, uncertain: true, src: W('Indraprastha'), note: 'The Pandavas\u2019 city, built where the Khandava forest burned. Placed at the Purana Qila in Delhi, as texts have done since the 14th century; digs there have not found the epic\u2019s city.' },
	{ name: 'Kurukshetra', lon: 76.837, lat: 29.9657, kind: 'battle', rank: 1, t: 5.05, src: W('Kurukshetra'), note: 'The field of the eighteen-day war, where nearly every king of the land dies.' },
	{ name: 'Jyotisar', lon: 76.7711, lat: 29.9614, kind: 'holy', rank: 2, t: 5.2, uncertain: true, src: W('Jyotisar'), note: 'Where tradition says Krishna spoke the Gita to Arjuna between the armies.' },
	{ name: 'Brahma Sarovar', lon: 76.83, lat: 29.96, kind: 'holy', rank: 3, t: 9.1, uncertain: true, src: W('Brahma Sarovar'), note: 'A sacred tank at Kurukshetra; tradition makes the pools here the lake where wounded Duryodhana hid.' },
	{ name: 'Varanavata', lon: 77.4289, lat: 29.1152, kind: 'town', rank: 2, t: 0.7, uncertain: true, src: 'OpenStreetMap: Barnawa; ' + W('Lakshagriha'), note: 'The house of lac, built to burn the Pandavas, which they escape through a tunnel to the Ganges. Local tradition sets it at Barnawa.' },
	{ name: 'Kampilya', lon: 79.28, lat: 27.62, kind: 'capital', rank: 1, t: 0.8, src: W('Kampil'), note: 'Drupada\u2019s capital of south Panchala, where Arjuna strings the bow and wins Draupadi. Identified with Kampil.' },
	{ name: 'Ahichchhatra', lon: 79.136, lat: 28.371, kind: 'capital', rank: 3, t: 0.57, src: W('Ahichchhatra'), note: 'Capital of north Panchala, which Drona takes from Drupada as his pupils\u2019 fee.' },
	{ name: 'Mathura', lon: 77.6736, lat: 27.4925, kind: 'city', rank: 2, src: W('Mathura'), note: 'Krishna\u2019s birthplace, where he kills his uncle Kamsa; the Yadavas later leave it for Dvaraka.' },
	{ name: 'Gokul', lon: 77.72, lat: 27.45, kind: 'village', rank: 3, src: W('Gokul'), note: 'The cowherds\u2019 village where Krishna is hidden as a baby.' },
	{ name: 'Govardhan Hill', lon: 77.4761, lat: 27.5105, kind: 'nature', rank: 3, src: W('Govardhan Hill'), note: 'The hill Krishna lifts to shelter the cowherds from Indra\u2019s rain.' },
	{ name: 'Viratnagar', lon: 76.1816, lat: 27.4332, kind: 'capital', rank: 1, t: 3.5, src: W('Viratnagar'), note: 'King Virata\u2019s Matsya, where the Pandavas spend their thirteenth year in disguise. Bairat is the ancient Viratanagara.' },
	{ name: 'Upaplavya', lon: 76.3, lat: 27.3, kind: 'town', rank: 3, t: 4.1, uncertain: true, src: W('Upaplavya'), note: 'A Matsya town where the Pandavas\u2019 allies gather and from which Krishna sets out to plead for peace. No site is known; set near Viratnagar.' },
	{ name: 'Panipat', lon: 76.97, lat: 29.3875, kind: 'town', rank: 3, t: 4.5, uncertain: true, src: W('Panipat'), note: 'Pandavaprastha by tradition, one of the five villages the Pandavas would have taken instead of war.' },
	{ name: 'Baghpat', lon: 77.22, lat: 28.95, kind: 'town', rank: 3, t: 4.5, uncertain: true, src: W('Baghpat'), note: 'Vyaghraprastha, one of the five villages Krishna asks Hastinapura for, to avert the war.' },
	{ name: 'Kamyaka forest', lon: 76.6, lat: 30.1, kind: 'nature', rank: 2, t: 2.02, uncertain: true, src: W('Kamyaka Forest'), note: 'The exiles\u2019 first forest, on the Sarasvati, three days\u2019 journey from Hastinapura; Bhima kills the demon Kirmira here. Placed only roughly.' },
	{ name: 'Dvaitavana', lon: 76.1, lat: 29.7, kind: 'nature', rank: 2, t: 2.99, uncertain: true, src: W('Dvaita Forest'), note: 'A forest with a lake, south of Kamyaka on the Sarasvati; Yudhishthira answers the yaksha\u2019s questions at its water. Placed only roughly.' },
	{ name: 'Naimisharanya', lon: 80.4864, lat: 27.3486, kind: 'holy', rank: 2, t: 0.05, src: W('Shri Naimishnath Vishnu Temple'), note: 'The sages\u2019 forest where the bard Ugrashravas tells the whole Mahabharata; the Pandavas also come here on pilgrimage.' },
	{ name: 'Haridwar (Gangadwara)', lon: 78.163, lat: 29.945, kind: 'holy', rank: 2, t: 1.3, src: W('Haridwar'), note: 'Gangadwara, the Ganges\u2019 gate; Arjuna, wandering in exile, is carried into the river here by the naga princess Ulupi.' },
	{ name: 'Kankhal', lon: 78.15, lat: 29.93, kind: 'holy', rank: 3, t: 2.6, src: G('Vana Parva, Tirtha-yatra'), note: 'Lomasa shows the pilgrims the Kanakhala hills on their way up into the Himalaya.' },
	{ name: 'Gangotri', lon: 78.941, lat: 30.994, kind: 'holy', rank: 3, t: 0.41, src: W('Gangotri'), note: 'Where the Ganges falls from heaven; the river goddess is Bhishma\u2019s mother.' },
	{ name: 'Yamunotri', lon: 78.45, lat: 31.01, kind: 'holy', rank: 3, t: 2.85, uncertain: true, src: G('Vana Parva'), note: 'The exiles winter at Visakhayupa in the mountains by the Yamuna\u2019s source.' },
	{ name: 'Badrinath', lon: 79.493, lat: 30.744, kind: 'holy', rank: 1, t: 2.7, src: G('Vana Parva, Tirtha-yatra'), note: 'Badari, Nara and Narayana\u2019s hermitage, where the exiles wait for Arjuna; Bhima goes on to the Gandhamadana for Draupadi\u2019s flower.' },
	{ name: 'Mana', lon: 79.4953, lat: 30.7719, kind: 'village', rank: 2, t: 16.4, src: W('Mana, Chamoli'), note: 'Local legend says Bhima laid a rock bridge here, Bhim Pul, so Draupadi could cross the river on the road to heaven.' }
];

const WIDE_EXTRA: GeoPlace[] = [
	{ name: 'Dvaraka', lon: 68.9667, lat: 22.2464, kind: 'capital', rank: 1, t: 15.5, uncertain: true, src: W('Dwarka'), note: 'Krishna\u2019s city on the western sea, swallowed by it after his death. Identified with Dwarka, where divers have found submerged settlements and stone anchors offshore.' },
	{ name: 'Bet Dwarka', lon: 69.1172, lat: 22.4494, kind: 'holy', rank: 3, src: W('Bet Dwarka'), note: 'An island in the Gulf of Kutch that tradition counts as part of Krishna\u2019s Dvaraka.' },
	{ name: 'Prabhasa', lon: 70.4014, lat: 20.888, kind: 'holy', rank: 1, t: 15.4, src: W('Bhalka'), note: 'The Yadavas kill one another here, and a hunter\u2019s arrow kills Krishna; Bhalka is where tradition says he was shot.' },
	{ name: 'Raivataka (Girnar)', lon: 70.5056, lat: 21.4947, kind: 'nature', rank: 3, t: 1.35, uncertain: true, src: W('Girnar'), note: 'The hill near Dvaraka where Arjuna carries off Subhadra at a festival; usually identified with Girnar.' },
	{ name: 'Surparaka', lon: 72.8613, lat: 19.4154, kind: 'port', rank: 3, t: 2.5, src: G('Vana Parva, Tirtha-yatra'), note: 'The holy harbour the pilgrims reach on the western coast; the old port of Sopara.' },
	{ name: 'Takshashila', lon: 72.7875, lat: 33.7458, kind: 'city', rank: 2, t: 0.03, src: W('Taxila'), note: 'Where Vaishampayana first recites the epic at Janamejaya\u2019s snake sacrifice.' },
	{ name: 'Gandhara', lon: 71.6, lat: 34.0, kind: 'realm', rank: 3, t: 0.44, src: W('Gandhara'), note: 'Gandhari\u2019s and Shakuni\u2019s homeland.' },
	{ name: 'Sakala (Madra)', lon: 74.5311, lat: 32.4925, kind: 'capital', rank: 3, t: 8.25, src: W('Sialkot'), note: 'King Shalya\u2019s capital; he drives Karna\u2019s chariot and is killed on the last day.' },
	{ name: 'Kashi', lon: 83.0128, lat: 25.3189, kind: 'capital', rank: 2, t: 0.43, src: W('Varanasi'), note: 'Bhishma carries off the three princesses of Kashi; Amba swears revenge.' },
	{ name: 'Prayaga', lon: 81.8464, lat: 25.4358, kind: 'holy', rank: 2, t: 2.32, src: G('Vana Parva, Tirtha-yatra'), note: 'The pilgrims bathe where the Ganges and Yamuna meet.' },
	{ name: 'Gaya', lon: 85.0049, lat: 24.7964, kind: 'holy', rank: 3, t: 2.35, src: G('Vana Parva, Tirtha-yatra'), note: 'The hill and lake of the royal sage Gaya, on the exiles\u2019 pilgrimage.' },
	{ name: 'Rajagriha', lon: 85.42, lat: 25.03, kind: 'capital', rank: 2, t: 1.4, src: W('Rajgir'), note: 'Jarasandha\u2019s Magadha; Bhima kills him in a wrestling match that lasts thirteen days.' },
	{ name: 'Champa', lon: 86.9861, lat: 25.2518, kind: 'capital', rank: 3, t: 0.56, src: W('Bhagalpur'), note: 'Capital of Anga, the kingdom Duryodhana gives Karna; the ruins lie by Bhagalpur.' },
	{ name: 'Gangasagar', lon: 88.0753, lat: 21.6528, kind: 'holy', rank: 3, t: 2.4, src: G('Vana Parva, Tirtha-yatra'), note: 'Where the Ganges falls into the sea; Yudhishthira bathes in the midst of five hundred streams.' },
	{ name: 'Vaitarani', lon: 86.33, lat: 20.85, kind: 'holy', rank: 3, t: 2.42, uncertain: true, src: W('Jajpur'), note: 'The river of the Kalinga land where the Pandavas make offerings for their fathers; marked at Jajpur on the Baitarani.' },
	{ name: 'Mahendra', lon: 84.3681, lat: 18.9744, kind: 'nature', rank: 3, t: 2.44, uncertain: true, src: W('Mahendragiri (Odisha)'), note: 'The mountain where Parashurama lives; the Pandavas spend a night and see him. Usually identified with Mahendragiri.' },
	{ name: 'Kundina (Vidarbha)', lon: 78.14, lat: 20.98, kind: 'capital', rank: 3, t: 2.2, uncertain: true, src: W('Kaundinyapur'), note: 'Damayanti\u2019s city in the tale of Nala told to the exiles; identified with Kaundinyapur.' },
	{ name: 'Manipura', lon: 93.9384, lat: 24.8074, kind: 'realm', rank: 3, t: 1.35, uncertain: true, src: W('Imphal'), note: 'Arjuna marries Chitrangada on his wanderings. Often set in Manipur; the epic seems to put it near the eastern sea, so this is a guess.' }
];

const EXILE = {
	name: 'The exile and the pilgrimage',
	note: 'Twelve years in the forest. From Kamyaka the brothers go round the land\u2019s holy places with the sage Lomasa, east to the sea, south and west along the coasts, then up into the Himalaya to wait for Arjuna, and back to Dvaitavana, before the year in hiding at Virata\u2019s court.',
	reading: 'The stops follow Ganguli\u2019s Vana Parva; many places it names (Payoshni, the sapphire hill, Vinasana, the Himalayan peaks) have no sure modern site and are left out, and the line between stops is a sketch.',
	points: [
		[78.02, 29.17],
		[77.3, 29.7],
		[76.6, 30.1],
		[76.1, 29.7],
		[76.6, 30.1],
		[78.5, 28.6],
		[80.4864, 27.3486],
		[81.8464, 25.4358],
		[83.2, 25.3],
		[85.0049, 24.7964],
		[86.4, 25.2],
		[87.3, 25.4],
		[88.0, 23.6],
		[88.0753, 21.6528],
		[86.9, 21.2],
		[86.33, 20.85],
		[85.5, 19.9],
		[84.3681, 18.9744],
		[82.6, 17.2],
		[81.7784, 17.0091],
		[80.3, 13.2],
		[78.4, 10.6],
		[76.2, 10.6],
		[74.6, 14.8],
		[73.2, 17.6],
		[72.8613, 19.4154],
		[71.6, 20.6],
		[70.4014, 20.888],
		[72.6, 21.6],
		[75.2, 21.9],
		[76.8, 23.8],
		[76.2, 26.6],
		[75.4, 29.2],
		[76.9, 30.2],
		[78.15, 29.93],
		[78.6, 30.3],
		[79.2, 30.5],
		[79.493, 30.744],
		[78.9, 30.9],
		[78.45, 31.01],
		[77.4, 30.4],
		[76.1, 29.7],
		[76.1816, 27.4332]
	] as [number, number][],
	stops: [
		{ name: 'Hastinapura', at: [78.02, 29.17] as [number, number], t: 2.0, is: 'real' as const, src: W('Hastinapur'), note: 'Lost at dice, the brothers and Draupadi leave the city in bark clothes.' },
		{ name: 'Kamyaka forest', at: [76.6, 30.1] as [number, number], t: 2.02, is: 'guess' as const, src: W('Kamyaka Forest'), note: 'Three days and nights to the forest on the Sarasvati; Vidura and later Vyasa visit them.' },
		{ name: 'Dvaitavana', at: [76.1, 29.7] as [number, number], t: 2.06, is: 'guess' as const, src: W('Dvaita Forest'), note: 'They live by its lake among ascetics, then go back to Kamyaka, where Arjuna leaves to win weapons.' },
		{ name: 'Naimisha', at: [80.4864, 27.3486] as [number, number], t: 2.3, is: 'real' as const, src: G('Vana Parva 95'), note: 'With Lomasa they set out on pilgrimage and come first to the Naimisha forest.' },
		{ name: 'Prayaga', at: [81.8464, 25.4358] as [number, number], t: 2.32, is: 'real' as const, src: G('Vana Parva 95'), note: 'They bathe where the Ganges and Yamuna meet.' },
		{ name: 'Gaya', at: [85.0049, 24.7964] as [number, number], t: 2.35, is: 'real' as const, src: G('Vana Parva 95'), note: 'The hill of the royal sage Gaya; then on to the river Kausiki.' },
		{ name: 'The mouth of the Ganges', at: [88.0753, 21.6528] as [number, number], t: 2.4, is: 'guess' as const, src: G('Vana Parva 114') + '; ' + W('Sagar Island'), note: 'Yudhishthira bathes where the Ganges falls into the sea, among five hundred streams.' },
		{ name: 'Vaitarani, in Kalinga', at: [86.33, 20.85] as [number, number], t: 2.42, is: 'guess' as const, src: G('Vana Parva 114') + '; ' + W('Jajpur'), note: 'They go along the shore to the Kalinga land and make offerings in the Vaitarani.' },
		{ name: 'Mahendra', at: [84.3681, 18.9744] as [number, number], t: 2.44, is: 'guess' as const, src: G('Vana Parva 114\u2013117'), note: 'A night on the mountain, and a sight of Parashurama.' },
		{ name: 'The Godavari', at: [81.7784, 17.0091] as [number, number], t: 2.46, is: 'guess' as const, src: G('Vana Parva 118'), note: 'They bathe in the river that falls straight into the sea, then go on to the Dravida coast.' },
		{ name: 'Surparaka', at: [72.8613, 19.4154] as [number, number], t: 2.5, is: 'real' as const, src: G('Vana Parva 118') + '; ' + W('Nallasopara'), note: 'The holiest of the western shrines, the old port of Sopara.' },
		{ name: 'Prabhasa', at: [70.4014, 20.888] as [number, number], t: 2.52, is: 'real' as const, src: G('Vana Parva 118\u2013120'), note: 'Krishna and Balarama come with the Vrishnis and grieve to see them so thin.' },
		{ name: 'Kanakhala', at: [78.15, 29.93] as [number, number], t: 2.6, is: 'real' as const, src: G('Vana Parva 135'), note: 'By way of the Payoshni, the Narmada, the Yamuna and the Sarasvati, they come to the foot of the Himalaya.' },
		{ name: 'Badari', at: [79.493, 30.744] as [number, number], t: 2.7, is: 'guess' as const, src: G('Vana Parva 140\u2013177'), note: 'Through the Kirata land to the Gandhamadana and Narayana\u2019s hermitage; Arjuna rejoins them after five years.' },
		{ name: 'Visakhayupa', at: [78.45, 31.01] as [number, number], t: 2.85, is: 'guess' as const, src: G('Vana Parva 177'), note: 'They winter in the mountains near the Yamuna.' },
		{ name: 'Dvaitavana', at: [76.1, 29.7] as [number, number], t: 2.99, is: 'guess' as const, src: W('Dvaita Forest'), note: 'The last year of the twelve; at the lake a yaksha questions Yudhishthira and gives his brothers back their lives.' },
		{ name: 'Viratnagar', at: [76.1816, 27.4332] as [number, number], t: 3.0, is: 'real' as const, src: W('Viratnagar'), note: 'They hide their weapons in a tree and enter Virata\u2019s service in disguise for the thirteenth year.' }
	]
};

const LAST_JOURNEY = {
	name: 'The great departure',
	dashed: true,
	note: 'The Pandavas and Draupadi, with a dog, walk east to the sea of red waters, where Arjuna gives up his bow, then south and west round the coast past drowned Dvaraka, and north over the Himalaya to Meru. One by one they fall, Draupadi first; only Yudhishthira and the dog reach the top.',
	reading: 'The text names only the sea of red waters, Dvaraka, the Himalaya, a desert of sand and Meru. The red sea is often read as the mouth of the Lauhitya (Brahmaputra); the Himalayan stops follow the Badrinath tradition, and the coast between is drawn only to close the circle.',
	points: [
		[78.02, 29.17],
		[81.5, 27.0],
		[85.5, 25.6],
		[89.0, 24.4],
		[90.8158, 22.6431],
		[88.0, 21.6],
		[86.0, 19.9],
		[83.4, 17.7],
		[80.3, 13.1],
		[79.8, 10.3],
		[77.5385, 8.0883],
		[76.2, 10.0],
		[74.8, 12.9],
		[73.3, 17.0],
		[72.8, 19.4],
		[72.6, 21.2],
		[70.6, 22.6],
		[68.9667, 22.2464],
		[71.5, 25.0],
		[75.0, 28.0],
		[77.9, 29.9],
		[79.4953, 30.7719],
		[79.7, 31.2],
		[80.2, 31.7]
	] as [number, number][],
	stops: [
		{ name: 'Hastinapura', at: [78.02, 29.17] as [number, number], t: 16.2, is: 'real' as const, src: G('Mahaprasthanika Parva 1'), note: 'They crown Parikshit, fast, and set out facing east, the citizens following a little way.' },
		{ name: 'The sea of red waters', at: [90.8158, 22.6431] as [number, number], t: 16.25, is: 'guess' as const, src: G('Mahaprasthanika Parva 1') + '; ' + W('Meghna River'), note: 'Agni bars the way; Arjuna throws Gandiva and his quivers into the sea.' },
		{ name: 'Dvaraka under the sea', at: [68.9667, 22.2464] as [number, number], t: 16.3, is: 'real' as const, src: G('Mahaprasthanika Parva 1'), note: 'Going south, then south-west along the salt sea, they turn west and see the city covered by the ocean.' },
		{ name: 'Mana and Bhim Pul', at: [79.4953, 30.7719] as [number, number], t: 16.4, is: 'guess' as const, src: W('Mana, Chamoli'), note: 'They reach the Himalaya; local legend says Bhima set a rock across the river here for Draupadi.' },
		{ name: 'Beyond the Himalaya, Meru', at: [80.2, 31.7] as [number, number], t: 16.6, is: 'invented' as const, src: G('Mahaprasthanika Parva 2\u20133'), note: 'Past a desert of sand they see Meru. Draupadi, the twins, Arjuna and Bhima fall; Indra comes in his chariot for Yudhishthira, who will not leave the dog.' }
	]
};

const KURU: GeoMap = {
	box: [74.9, 25.4, 81.3, 31.4],
	credit: 'Barnawa from OpenStreetMap contributors, ODbL',
	period: 'Rivers are today\u2019s. The Sarasvati, where the exiles\u2019 forests lay, is drawn along the Sarsuti and Ghaggar, the usual identification; it now dries out in the desert.',
	places: KURU_PLACES,
	routes: [EXILE, LAST_JOURNEY],
	regions: [
		{ name: 'Kuru', lon: 77.5, lat: 29.7 },
		{ name: 'Kurujangala', lon: 76.2, lat: 29.2 },
		{ name: 'Panchala', lon: 79.4, lat: 28.1 },
		{ name: 'Matsya', lon: 75.9, lat: 26.8 },
		{ name: 'Surasena', lon: 77.9, lat: 27.1 },
		{ name: 'Himalaya', lon: 79.2, lat: 31.15 },
		{ name: 'Thar desert', lon: 75.3, lat: 27.9 }
	],
	features: {
		water: [
			{ name: 'Ganga', kind: 'river', at: [78.7, 28.1], angle: 50, rank: 1 },
			{ name: 'Yamuna', kind: 'river', at: [77.35, 28.25], angle: -75, rank: 1 },
			{ name: 'Sarasvati', kind: 'river', at: [75.9, 29.65], angle: 15, rank: 2 },
			{ name: 'Charmanvati (Chambal)', kind: 'river', at: [78.6, 26.3], angle: -20, rank: 3 },
			{ name: 'Ramganga', kind: 'river', at: [79.6, 28.6], angle: 50, rank: 3 }
		],
		rivers: [
			{ name: 'Sarasvati (Ghaggar)', rank: 2, points: [[77.25, 30.55], [76.9, 30.25], [76.58, 29.98], [76.2, 29.8], [75.6, 29.62], [75.0167, 29.5333], [74.5, 29.5], [74.0, 29.3]] }
		],
		ranges: [
			{ name: 'Himalaya', rank: 1, points: [[76.6, 32.4], [77.6, 31.7], [78.5, 31.2], [79.5, 30.85], [80.5, 30.3], [81.3, 29.9]] },
			{ name: 'Shivalik Hills', rank: 3, hills: true, points: [[76.4, 31.2], [77.2, 30.55], [77.9, 30.1], [78.6, 29.85], [79.4, 29.4]] },
			{ name: 'Aravalli', rank: 2, hills: true, points: [[75.0, 26.0], [75.6, 26.9], [76.2, 27.6], [76.7, 28.1], [77.2, 28.55]] }
		]
	}
};

const BHARATA: GeoMap = {
	box: [66.0, 7.5, 97.5, 35.3],
	period: 'Coasts and rivers are today\u2019s; the Sarasvati is drawn along the Ghaggar, the usual identification.',
	places: [...KURU_PLACES.map((p) => ({ ...p, rank: (p.rank === 1 ? 2 : 3) as 1 | 2 | 3 })).filter((p) => ['Hastinapura', 'Indraprastha', 'Kurukshetra', 'Kampilya', 'Mathura', 'Viratnagar', 'Naimisharanya', 'Badrinath', 'Haridwar (Gangadwara)', 'Kamyaka forest', 'Dvaitavana', 'Mana', 'Gangotri'].includes(p.name)).map((p) => (['Hastinapura', 'Kurukshetra'].includes(p.name) ? { ...p, rank: 1 as const } : p)), ...WIDE_EXTRA],
	routes: [EXILE, LAST_JOURNEY],
	regions: [
		{ name: 'Kuru', lon: 77.3, lat: 29.9 },
		{ name: 'Panchala', lon: 79.6, lat: 28.0 },
		{ name: 'Matsya', lon: 75.6, lat: 26.9 },
		{ name: 'Magadha', lon: 85.6, lat: 24.4 },
		{ name: 'Anga', lon: 87.3, lat: 24.6 },
		{ name: 'Kalinga', lon: 85.0, lat: 20.3 },
		{ name: 'Vidarbha', lon: 78.6, lat: 20.3 },
		{ name: 'Anarta', lon: 70.6, lat: 22.3 },
		{ name: 'Sindhu-Sauvira', lon: 68.6, lat: 26.0 },
		{ name: 'Gandhara', lon: 71.4, lat: 34.6 },
		{ name: 'Pragjyotisha', lon: 92.0, lat: 26.3 },
		{ name: 'Dravida', lon: 78.8, lat: 11.8 },
		{ name: 'Himalaya', lon: 82.5, lat: 30.3 },
		{ name: 'Thar desert', lon: 71.5, lat: 27.0 }
	],
	features: {
		water: [
			{ name: 'Western sea', kind: 'sea', at: [67.8, 17.5], rank: 1 },
			{ name: 'Eastern sea', kind: 'sea', at: [87.5, 16.0], rank: 1 },
			{ name: 'Gulf of Kutch', kind: 'gulf', at: [69.6, 22.7], rank: 3 },
			{ name: 'Gulf of Khambhat', kind: 'gulf', at: [72.4, 21.6], angle: -60, rank: 3 },
			{ name: 'Ganga', kind: 'river', at: [83.4, 25.75], angle: 5, rank: 1 },
			{ name: 'Yamuna', kind: 'river', at: [79.4, 26.1], angle: -30, rank: 2 },
			{ name: 'Sindhu', kind: 'river', at: [69.5, 27.6], angle: -60, rank: 2 },
			{ name: 'Narmada', kind: 'river', at: [76.0, 22.25], angle: 8, rank: 2 },
			{ name: 'Godavari', kind: 'river', at: [79.2, 18.9], angle: -25, rank: 3 },
			{ name: 'Kausiki (Kosi)', kind: 'river', at: [86.9, 26.2], angle: -80, rank: 3 },
			{ name: 'Lauhitya (Brahmaputra)', kind: 'river', at: [91.8, 26.25], angle: 10, rank: 3 },
			{ name: 'Sarasvati', kind: 'river', at: [75.4, 29.75], angle: 10, rank: 3 }
		],
		rivers: [
			{ name: 'Sarasvati (Ghaggar)', rank: 3, points: [[77.25, 30.55], [76.9, 30.25], [76.58, 29.98], [76.2, 29.8], [75.6, 29.62], [75.0167, 29.5333], [74.5, 29.5], [74.0, 29.3]] }
		],
		ranges: [
			{ name: 'Himalaya', rank: 1, points: [[72.5, 35.2], [74.5, 34.3], [76.5, 33.0], [78.5, 31.4], [80.5, 30.2], [83.5, 28.6], [86.9, 27.99], [89.5, 27.8], [92.0, 27.9], [95.0, 28.6]] },
			{ name: 'Aravalli', rank: 3, hills: true, points: [[72.7, 24.6], [73.7, 25.7], [74.6, 26.5], [75.8, 27.3], [76.6, 28.2], [77.2, 28.6]] },
			{ name: 'Vindhya', rank: 2, hills: true, points: [[74.5, 23.2], [76.5, 23.0], [78.5, 23.4], [80.5, 24.3], [82.5, 24.8]] },
			{ name: 'Satpura', rank: 3, hills: true, points: [[73.8, 21.7], [75.5, 21.6], [77.5, 21.9], [79.0, 22.3], [80.5, 22.6]] },
			{ name: 'Mahendra (Eastern Ghats)', rank: 3, hills: true, points: [[86.0, 21.0], [84.4, 19.0], [82.5, 17.6], [80.5, 15.5], [79.0, 13.0]] },
			{ name: 'Sahyadri (Western Ghats)', rank: 3, points: [[73.6, 21.0], [73.6, 18.5], [74.0, 15.5], [75.2, 12.5], [76.8, 9.5], [77.3, 8.4]] }
		]
	}
};

export const world: World = {
	title: 'Jambudvipa, the rose-apple island',
	caption:
		'The world of the Puranas and of the Mahabharata\u2019s own geography: Jambudvipa, a round island in a salt ocean, cut into lands by east-west mountain ranges, with Mount Meru at the centre and Bharata, India, the southernmost land. This engraving was made for an English history of India in 1900. The maps mark where the epic is set, from the Kuru plain to Dvaraka, and the Pandavas\u2019 two long journeys.',
	image: {
		src: '/arc/worlds/mahabharata.webp',
		alt: 'A black-and-white engraving of a round world ringed by the ocean, divided by bands of mountains into named lands, with a square around Mount Meru at the centre and Lanka at the bottom.',
		credit: 'Map of Jambudvipa, in Henry Beveridge, A comprehensive history of India, London, Blackie; University of Toronto copy via the Internet Archive',
		made: '1900'
	},
	geo: KURU,
	// The switch starts on the last entry: the Kuru lands first.
	ages: [
		{
			name: 'Bharatavarsha',
			from: 0,
			to: 18,
			caption: 'The kingdoms of the epic, the exiles\u2019 pilgrimage round the holy places, and the last walk to the Himalaya.',
			geo: BHARATA
		},
		{
			name: 'The Kuru lands',
			from: 0,
			to: 18,
			caption: 'Hastinapura and Indraprastha, the forests of the exile, Virata\u2019s Matsya and the field of Kurukshetra.',
			geo: KURU
		}
	]
};
