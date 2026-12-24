import type { GeoMap, Journey, Pt, World } from './index';

/*
 * Western Japan and the road east, where the Kojiki and the Nihon Shoki set
 * the gods and the first kings: Izumo, Himuka (Hyuga), Yamato, Kumano and Ise,
 * and Yamato Takeru's wars as far as the Uraga channel.
 *
 * Positions: English Wikipedia's coordinates (via its API, checked December
 * 2026), Japanese Wikipedia's where the English page has none (JA below),
 * and Wikidata for the slope of Yomi and Mount Hiba. Many sacred sites are
 * claims, not facts: two mountains claim Ninigi's descent, several islands
 * claim Onogoro, and the shrines along Jimmu's road mark local traditions;
 * each is marked uncertain with the doubt in its note. Story references are
 * to the Kojiki (712) unless a note names the Nihon Shoki (720) or the Izumo
 * fudoki (733). t values are the moments in universes/japanese.ts.
 * River lines and range spines are drawn by hand from the general map and are
 * approximate.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const JA = (title: string) => `Japanese Wikipedia: ${title}`;
const WD = (id: string, name: string) => `Wikidata ${id} (${name})`;

type Places = GeoMap['places'];

const places: Places = [
	// Making the islands
	{ name: 'Awaji', lon: 134.8333, lat: 34.3833, kind: 'realm', rank: 1, t: 1.6, src: W('Awaji Island'), note: 'The first of the eight great islands Izanagi and Izanami bear, in both chronicles.' },
	{ name: 'Onokoro Shrine', lon: 134.7711, lat: 34.3125, kind: 'holy', rank: 2, t: 1.1, uncertain: true, src: JA('自凝島神社'), note: 'One claimant to Onogoro, the island that forms from the brine dripping off the jewelled spear: a hill on Awaji with a shrine to the pair.' },
	{ name: 'Nushima', lon: 134.8258, lat: 34.1681, kind: 'holy', rank: 3, t: 1.1, uncertain: true, src: JA('沼島'), note: 'The small island off Awaji most often named as Onogoro; its sea pillar is said to be the one the pair walked round.' },
	{ name: 'Izanagi Shrine', lon: 134.8522, lat: 34.46, kind: 'holy', rank: 2, t: 3.4, src: W('Izanagi Shrine'), note: 'The Nihon Shoki has Izanagi retire to a hidden palace on Awaji; the shrine claims to stand on it.' },
	{ name: 'Taga Taisha', lon: 136.2906, lat: 35.2242, kind: 'holy', rank: 3, t: 3.4, src: W('Taga-taisha'), note: 'The Kojiki says Izanagi dwells at Taga in \u014cmi; this shrine claims the line.' },
	// Death and Yomi
	{ name: 'Hana-no-Iwaya', lon: 136.0933, lat: 33.8799, kind: 'holy', rank: 2, t: 2.1, uncertain: true, src: JA('花窟神社'), note: 'A great rock on the Kumano shore, honoured as Izanami\u2019s grave: the Nihon Shoki buries her at Arima in Kumano.' },
	{ name: 'Mount Hiba', lon: 133.0596, lat: 35.0612, kind: 'holy', rank: 3, t: 2.1, uncertain: true, src: WD('Q6921191', 'Mount Hiba'), note: 'The Kojiki buries Izanami on Mount Hiba on the border of Izumo and H\u014dki; this is the mountain that carries the name.' },
	{ name: 'Yomotsu Hirasaka', lon: 133.1621, lat: 35.4278, kind: 'holy', rank: 1, t: 2.8, uncertain: true, src: WD('Q22084535', 'Yomotsuhirasaka'), note: 'The slope to Yomi that Izanagi blocks with a boulder; the Kojiki says it is the Ifuya slope in Izumo, and stones mark it here.' },
	{ name: 'Iya Shrine', lon: 133.1541, lat: 35.4305, kind: 'holy', rank: 3, t: 2.9, src: JA('揖夜神社'), note: 'The shrine of Ifuya, beside the slope, where Izanami is worshipped as the great god of Yomi.' },
	{ name: 'Ahakihara (Eda Shrine)', lon: 131.465, lat: 31.9606, kind: 'holy', rank: 2, t: 3.05, uncertain: true, src: W('Eda Shrine'), note: 'Izanagi washes off Yomi at Ahakihara by Tachibana in Himuka, and the sun, moon and storm are born; Eda Shrine and its pond claim the place.' },
	// The quarrel in heaven, set on earth by later claims
	{ name: 'Amano Iwato Shrine', lon: 131.3506, lat: 32.7344, kind: 'holy', rank: 2, t: 4.3, uncertain: true, src: WD('Q2841102', 'Amanoiwato Shrine'), note: 'The rock cave of heaven is in the sky in the chronicles; Takachiho\u2019s shrine faces a cave across its river that it calls the very one.' },
	{ name: 'Mount Kagu', lon: 135.8183, lat: 34.4958, kind: 'holy', rank: 3, t: 4.8, src: JA('天香久山'), note: 'The gods take the sakaki and the deer bone from heavenly Mount Kagu for the rite at the cave; Yamato\u2019s Kagu hill carries the name.' },
	{ name: 'Munakata Taisha', lon: 130.5139, lat: 33.8314, kind: 'holy', rank: 2, t: 3.7, src: W('Munakata Taisha'), note: 'Shrine of the three goddesses born from Susanoo\u2019s sword in the pledge, worshipped on the coast and two islands.' },
	{ name: 'Okinoshima', lon: 130.105, lat: 34.2392, kind: 'holy', rank: 3, t: 3.7, src: JA('沖ノ島'), note: 'The island of the eldest of the three goddesses, in the strait to Korea, where offerings were left from the 4th century.' },
	// Izumo
	{ name: 'Torikami (Mount Sents\u016b)', lon: 133.1786, lat: 35.1558, kind: 'nature', rank: 2, t: 5.2, src: W('Mount Sents\u016b'), note: 'Driven from heaven, Susanoo comes down at Torikami at the head of the Hi river and finds chopsticks floating downstream.' },
	{ name: 'Yaegaki Shrine', lon: 133.0737, lat: 35.429, kind: 'holy', rank: 3, t: 5.5, src: W('Yaegaki Shrine'), note: 'Shrine of Susanoo and Kushinadahime; tradition says he hid her in the wood here while he fought the serpent.' },
	{ name: 'Suga Shrine', lon: 133.0314, lat: 35.3539, kind: 'holy', rank: 2, t: 5.8, src: JA('須我神社'), note: 'Suga, where Susanoo builds his palace, feels refreshed and sings \u201ceight clouds rise\u201d, the first Japanese poem.' },
	{ name: 'Susa Shrine', lon: 132.7369, lat: 35.2347, kind: 'holy', rank: 3, t: 5.8, src: JA('須佐神社 (出雲市)'), note: 'The Izumo fudoki has Susanoo settle his spirit at Susa, the village that gives him his name.' },
	{ name: 'Kumano Taisha (Izumo)', lon: 133.0705, lat: 35.3732, kind: 'holy', rank: 3, src: JA('熊野大社'), note: 'One of Izumo\u2019s two great shrines, where Susanoo is honoured as Kushimikenu, lord of fire-making.' },
	{ name: 'Mount Daisen', lon: 133.5464, lat: 35.3711, kind: 'nature', rank: 2, src: W('Mount Daisen'), note: 'In the Izumo fudoki a god pulls spare land across the sea with ropes; one rope is tied to this peak.' },
	{ name: 'Mount Sanbe', lon: 132.6215, lat: 35.1405, kind: 'nature', rank: 3, src: W('Mount Sanbe'), note: 'The other peg of the land-pulling, Sahime mountain in the fudoki.' },
	{ name: 'Hakuto Shrine', lon: 134.1156, lat: 35.5242, kind: 'holy', rank: 2, t: 6.15, src: W('Hakuto Shrine'), note: 'On the Inaba shore: \u014cnamuji heals the skinned white hare, who foretells that he will win the princess.' },
	{ name: 'Miho Shrine', lon: 133.3061, lat: 35.5622, kind: 'holy', rank: 2, t: 7.8, src: W('Miho Shrine'), note: 'At Cape Miho the tiny god Sukunabikona comes over the waves, and later Kotoshironushi, fishing here, agrees to give up the land.' },
	{ name: 'Inasa beach', lon: 132.6721, lat: 35.4008, kind: 'nature', rank: 2, t: 7.6, src: JA('稲佐の浜'), note: 'Takemikazuchi plants a sword point up in the waves, sits on it, and demands the land for Amaterasu\u2019s line.' },
	{ name: 'Izumo Taisha', lon: 132.6856, lat: 35.4019, kind: 'holy', rank: 1, t: 7.8, src: W('Izumo-taisha'), note: '\u014ckuninushi gives up the land in return for a shrine as tall as heaven; it is still his.' },
	{ name: 'Hinomisaki Shrine', lon: 132.6293, lat: 35.4296, kind: 'holy', rank: 3, src: JA('日御碕神社'), note: 'On the cape beyond Izumo Taisha: shrines to Amaterasu and to Susanoo, set to guard the night as Ise guards the day.' },
	{ name: 'Kojindani', lon: 132.8524, lat: 35.3765, kind: 'ruin', rank: 3, src: JA('荒神谷遺跡'), note: '358 bronze swords buried on one hillside, found in 1984: proof that Izumo was a real power, as its myths say.' },
	{ name: 'Kamo Iwakura', lon: 132.8835, lat: 35.3601, kind: 'ruin', rank: 3, src: JA('加茂岩倉遺跡'), note: 'Thirty-nine bronze bells buried together, found in 1996, the largest hoard in Japan.' },
	{ name: 'Suwa Taisha', lon: 138.0911, lat: 36.0753, kind: 'holy', rank: 2, t: 7.8, src: W('Suwa-taisha'), note: 'Takeminakata loses the trial of strength, flees to the lake of Suwa and promises to stay there.' },
	{ name: 'Kashima Shrine', lon: 140.6314, lat: 35.9689, kind: 'holy', rank: 3, t: 7.6, src: W('Kashima Shrine'), note: 'The shrine of Takemikazuchi, the thunder sword god who took the land for heaven.' },
	// Himuka
	{ name: 'Takachiho-no-mine', lon: 130.9192, lat: 31.8861, kind: 'holy', rank: 1, t: 8.3, uncertain: true, src: W('Mount Takachiho'), note: 'Ninigi comes down with the mirror, jewels and sword to \u201cthe peak of Takachiho in Himuka\u201d; this Kirishima peak has a spear on its top.' },
	{ name: 'Kushifuru Shrine', lon: 131.3156, lat: 32.71, kind: 'holy', rank: 3, t: 8.3, uncertain: true, src: JA('槵觸神社'), note: 'Takachiho town\u2019s rival claim: Kushifuru peak, named in the Kojiki\u2019s words for the descent.' },
	{ name: 'Kirishima Shrine', lon: 130.8719, lat: 31.8589, kind: 'holy', rank: 2, t: 8.3, src: W('Kirishima Shrine'), note: 'Ninigi\u2019s shrine below the peak of the descent.' },
	{ name: 'Cape Kasasa (Noma)', lon: 130.1082, lat: 31.4093, kind: 'nature', rank: 3, t: 8.7, uncertain: true, src: JA('野間岬'), note: 'At the cape of Kasasa Ninigi meets the flower princess and sends her rocky sister home; the Noma peninsula is the usual identification.' },
	{ name: 'Kagoshima Shrine', lon: 130.7379, lat: 31.7537, kind: 'holy', rank: 3, t: 9.8, src: JA('鹿児島神宮'), note: 'Shrine of Hoori, the mountain prince, said to stand on his palace.' },
	{ name: 'Aoshima', lon: 131.4747, lat: 31.8047, kind: 'holy', rank: 2, t: 9.3, src: W('Aoshima Shrine'), note: 'The island shrine where Hoori is said to have come ashore from the sea god\u2019s palace with the tide jewels.' },
	{ name: 'Udo Shrine', lon: 131.4667, lat: 31.6503, kind: 'holy', rank: 2, t: 9.8, src: JA('鵜戸神宮'), note: 'In a sea cave: Toyotamahime gives birth before the roof of cormorant feathers is done, and is seen in her true shape.' },
	{ name: 'Sano Shrine', lon: 130.9699, lat: 31.9086, kind: 'holy', rank: 3, t: 9.9, uncertain: true, src: JA('狭野神社'), note: 'Local tradition puts Jimmu\u2019s birth at Sano below the Kirishima peaks.' },
	{ name: 'Miyazaki Shrine', lon: 131.4235, lat: 31.9385, kind: 'holy', rank: 3, t: 10.05, uncertain: true, src: JA('宮崎神宮'), note: 'Jimmu\u2019s shrine, said to stand where his Himuka palace was before he went east.' },
	{ name: 'Mimitsu', lon: 131.6111, lat: 32.3374, kind: 'port', rank: 2, uncertain: true, src: JA('美々津'), note: 'The harbour Hy\u016bga tradition says Jimmu\u2019s fleet sailed from; the chronicles do not name it.' },
	// Jimmu's road
	{ name: 'Usa', lon: 131.3772, lat: 33.5235, kind: 'holy', rank: 2, src: W('Usa Jing\u016b'), note: 'In Toyokuni Usatsuhiko builds a one-pillared palace and feasts the brothers; Usa\u2019s great shrine came later.' },
	{ name: 'Okada palace', lon: 130.7675, lat: 33.8619, kind: 'holy', rank: 3, uncertain: true, src: JA('岡田宮'), note: 'A year at Okada in Tsukushi; the shrine at Ashiya claims the palace.' },
	{ name: 'Takeri palace', lon: 132.5103, lat: 34.3959, kind: 'holy', rank: 3, t: 10.2, uncertain: true, src: JA('多家神社'), note: 'Seven years at Takeri in Aki, then eight at Takashima in Kibi, whose site is not known; Take Shrine claims Takeri.' },
	{ name: 'Kusaka', lon: 135.6446, lat: 34.691, kind: 'battle', rank: 1, t: 10.35, src: JA('孔舎衙村'), note: 'Landing from the Kawachi lagoon, the brothers are beaten by Nagasunehiko and Itsuse is shot: they fought facing the sun.' },
	{ name: 'Kamayama', lon: 135.2044, lat: 34.201, kind: 'holy', rank: 2, t: 10.45, src: W('Kamayama Shrine'), note: 'Itsuse dies of his wound at the harbour of Wo in Kii and is buried on Mount Kama.' },
	{ name: 'Kamikura Shrine', lon: 135.9828, lat: 33.7223, kind: 'holy', rank: 2, t: 10.6, uncertain: true, src: JA('神倉神社'), note: 'At Kumano a god as a bear makes the army faint, and Takakuraji brings a sword from heaven; tradition sets it on this rock above Shing\u016b.' },
	{ name: 'Kumano Hayatama', lon: 135.9837, lat: 33.732, kind: 'holy', rank: 3, src: W('Kumano Hayatama Taisha'), note: 'One of the three great shrines of Kumano, at the mouth of the Kumano river.' },
	{ name: 'Kumano Hong\u016b', lon: 135.7736, lat: 33.8404, kind: 'holy', rank: 2, t: 10.7, src: W('Kumano Hong\u016b Taisha'), note: 'The heart of Kumano, whose messenger is Yatagarasu, the three-legged crow that leads Jimmu over the mountains.' },
	{ name: 'Kumano Nachi', lon: 135.8905, lat: 33.6686, kind: 'holy', rank: 3, src: JA('熊野那智大社'), note: 'The third Kumano shrine, at the great waterfall.' },
	{ name: 'Uda', lon: 135.9522, lat: 34.528, kind: 'battle', rank: 3, src: W('Uda, Nara'), note: 'Ekashi of Uda builds a trap house for Jimmu and is driven into it himself.' },
	{ name: 'Kashihara', lon: 135.7861, lat: 34.4883, kind: 'capital', rank: 1, t: 10.95, src: JA('橿原神宮'), note: 'Jimmu is enthroned in his palace at Kashihara below Mount Unebi, the first of the line; the shrine was built in 1890.' },
	{ name: 'Mount Unebi', lon: 135.7847, lat: 34.4925, kind: 'nature', rank: 3, t: 10.95, src: W('Mount Unebi'), note: 'One of Yamato\u2019s three hills; Jimmu\u2019s tomb is named for its north-east foot.' },
	// Yamato
	{ name: 'Miwa (\u014cmiwa Shrine)', lon: 135.853, lat: 34.5288, kind: 'holy', rank: 1, t: 6.95, src: W('\u014cmiwa Shrine'), note: 'The god who helps \u014ckuninushi build the land asks to be worshipped on Mount Mimoro; the mountain itself is the shrine.' },
	{ name: 'Makimuku', lon: 135.8402, lat: 34.5461, kind: 'ruin', rank: 3, src: JA('纒向遺跡'), note: 'A great 3rd-century settlement below Miwa; the chronicles put the palaces of Suinin and Keik\u014d, Yamato Takeru\u2019s father, at Makimuku.' },
	{ name: 'Hashihaka', lon: 135.8412, lat: 34.5393, kind: 'ruin', rank: 3, t: 11.2, src: W('Hashihaka Kofun'), note: 'The Nihon Shoki\u2019s tomb of Yamatototohimomoso, wife of the Miwa god, built by gods at night and men by day.' },
	{ name: 'Nara (Heij\u014d-ky\u014d)', lon: 135.7947, lat: 34.6911, kind: 'capital', rank: 2, src: W('Heij\u014d-ky\u014d'), note: 'The capital where the Kojiki (712) and the Nihon Shoki (720) were written down.' },
	// Ise
	{ name: 'Ise', lon: 136.7252, lat: 34.455, kind: 'holy', rank: 1, t: 8.2, src: W('Ise Shrine'), note: 'Amaterasu tells Ninigi to worship the mirror as herself; the Kojiki says it is worshipped at Isuzu in Ise.' },
	{ name: 'Sarutahiko Shrine', lon: 136.7205, lat: 34.4669, kind: 'holy', rank: 3, t: 8.3, src: JA('猿田彦神社'), note: 'Sarutahiko, who met the descending gods at the crossroads of heaven, goes home to Ise.' },
	{ name: 'Yamatohime-no-miya', lon: 136.7228, lat: 34.4859, kind: 'holy', rank: 3, src: JA('倭姫宮'), note: 'Shrine of Yamatohime, Yamato Takeru\u2019s aunt and Ise\u2019s priestess, who gives him the sword and a bag to open in danger.' },
	// Yamato Takeru
	{ name: 'Hikami Aneko Shrine', lon: 136.9303, lat: 35.0615, kind: 'holy', rank: 3, t: 11.5, src: JA('氷上姉子神社'), note: 'Home of Miyazuhime of Owari, whom Yamato Takeru promises to marry on his way east.' },
	{ name: 'Yaizu', lon: 138.3247, lat: 34.8669, kind: 'town', rank: 3, uncertain: true, src: W('Yaizu'), note: 'Trapped in a burning field, he mows the grass with the sword and fires back; the Kojiki says Sagami, the Nihon Shoki Suruga, and Yaizu takes its name from it.' },
	{ name: 'Kusanagi Shrine', lon: 138.4528, lat: 34.9945, kind: 'holy', rank: 3, src: JA('草薙神社'), note: 'Shrine of the grass-cutting that gives the sword its name, Kusanagi.' },
	{ name: 'Hashirimizu', lon: 139.7309, lat: 35.2614, kind: 'holy', rank: 2, t: 11.6, src: JA('走水神社 (横須賀市)'), note: 'Crossing the Running Water, the sea god raises a storm and his wife Ototachibana steps down onto the waves to calm it.' },
	{ name: 'Ashigara Pass', lon: 139.0121, lat: 35.3197, kind: 'nature', rank: 3, src: W('Ashigara Pass'), note: 'Coming back over the pass he looks east and sighs three times \u201cmy wife\u201d: azuma haya, which names the east.' },
	{ name: 'Sakaori', lon: 138.5966, lat: 35.661, kind: 'holy', rank: 3, src: JA('酒折宮'), note: 'At Sakaori in Kai an old fire keeper caps his verse, and is made lord of the eastern lands.' },
	{ name: 'Misaka Pass', lon: 137.6319, lat: 35.4719, kind: 'nature', rank: 3, src: W('Misaka Pass'), note: 'Over the Shinano pass, where in the Nihon Shoki the mountain god comes at him as a white deer.' },
	{ name: 'Atsuta', lon: 136.9087, lat: 35.1274, kind: 'holy', rank: 1, src: JA('熱田神宮'), note: 'He leaves the sword with Miyazuhime and goes on unarmed; it is kept here still.' },
	{ name: 'Mount Ibuki', lon: 136.4064, lat: 35.4178, kind: 'nature', rank: 2, src: W('Mount Ibuki'), note: 'He climbs to fight the mountain god bare-handed, insults him, and is struck down by hail.' },
	{ name: 'Tagi (Y\u014dr\u014d)', lon: 136.534, lat: 35.28, kind: 'nature', rank: 3, uncertain: true, src: WD('Q3695472', 'Y\u014dr\u014d Falls'), note: 'At Tagi his legs fail and go \u201cwobbly as a rudder\u201d; the Y\u014dr\u014d hills are the usual identification.' },
	{ name: 'Nobono', lon: 136.482, lat: 34.8845, kind: 'holy', rank: 2, src: JA('能褒野王塚古墳'), note: 'He dies singing of Yamato, and flies off as a great white bird; this mound is held to be his tomb.' },
	{ name: 'Shiratori tomb', lon: 135.6038, lat: 34.5512, kind: 'holy', rank: 3, src: JA('白鳥陵古墳'), note: 'The Kojiki has the white bird come down at Shiki in Kawachi, where a tomb was raised to it.' },
	{ name: 'Kibitsu Shrine', lon: 133.8506, lat: 34.6707, kind: 'holy', rank: 3, src: JA('吉備津神社'), note: 'Kibi\u2019s great shrine, to the prince the Nihon Shoki sends west, beyond the land where Jimmu waited eight years.' }
];

const at = (name: string): Pt => {
	const p = places.find((q) => q.name === name);
	if (!p) throw new Error(`japanese map: no place called ${name}`);
	return [p.lon, p.lat];
};

/** A journey from its halts in story order; a bare point is a bend in the road. */
function journey(
	name: string,
	legs: (Pt | { name: string; t?: number; note?: string; at?: Pt; src?: string; is?: 'real' | 'invented' | 'guess' })[],
	extra: Partial<Journey> = {}
): Journey {
	const points: Pt[] = [];
	const stops: NonNullable<Journey['stops']> = [];
	for (const leg of legs) {
		if (Array.isArray(leg)) {
			points.push(leg);
			continue;
		}
		const p = places.find((q) => q.name === leg.name);
		const where = leg.at ?? at(leg.name);
		points.push(where);
		stops.push({ name: leg.name, at: where, t: leg.t ?? p?.t, note: leg.note, is: leg.is ?? (p?.uncertain ? 'guess' : 'real'), src: leg.src ?? p?.src });
	}
	return { name, points, stops, ...extra };
}

const jimmu = journey(
	'Jimmu\u2019s eastern march',
	[
		{ name: 'Miyazaki Shrine', note: 'Kojiki: in the Takachiho palace the brothers resolve to go east to find a better seat for ruling the land.' },
		{ name: 'Mimitsu', note: 'Hy\u016bga tradition: the fleet sails from here.' },
		[131.75, 32.9],
		[131.85, 33.45],
		[131.75, 33.72],
		{ name: 'Usa', note: 'Kojiki: Usatsuhiko and Usatsuhime feast them in a one-pillared palace.' },
		[131.1, 33.85],
		[130.95, 33.96],
		{ name: 'Okada palace', note: 'Kojiki: one year at Okada in Tsukushi.' },
		[130.95, 33.96],
		[131.6, 33.95],
		[132.25, 34.05],
		{ name: 'Takeri palace', note: 'Kojiki: seven years at Takeri in Aki, then eight at Takashima in Kibi (not marked: its site is not known).' },
		[132.9, 34.2],
		[133.6, 34.4],
		[134.3, 34.55],
		{ name: 'Hayasui strait', at: [134.9833, 34.6167], is: 'guess', src: W('Akashi Strait'), note: 'Kojiki: at the strait of Hayasui a god on a turtle\u2019s back becomes their pilot. The Kojiki\u2019s order puts it at Akashi; the Nihon Shoki puts it before Usa, at the H\u014dyo strait.' },
		[135.3, 34.62],
		[135.45, 34.7],
		[135.56, 34.74],
		{ name: 'Kusaka', note: 'Kojiki: beaten by Nagasunehiko; Itsuse is shot in the hand.' },
		[135.45, 34.66],
		[135.25, 34.45],
		[135.12, 34.25],
		{ name: 'Kamayama', note: 'Kojiki: Itsuse dies at the harbour of Wo in Kii and is buried on Mount Kama.' },
		[135.05, 34.0],
		[135.12, 33.7],
		[135.45, 33.48],
		[135.77, 33.43],
		[135.98, 33.6],
		{ name: 'Kamikura Shrine', note: 'Kojiki: at Kumano the bear god fells the army; Takakuraji\u2019s sword wakes it.' },
		{ name: 'Kumano Hong\u016b', note: 'Kojiki: Yatagarasu is sent from heaven to lead them through the mountains.', is: 'guess' },
		[135.85, 34.2],
		{ name: 'Uda', note: 'Kojiki: Ekashi\u2019s trap house; his brother Otokashi goes over to Jimmu.' },
		{ name: 'Kashihara', note: 'Kojiki: he rules the land from the palace at Kashihara.' }
	],
	{
		note: 'In the Kojiki\u2019s order: from Himuka up the coast to Usa and Tsukushi, through the Inland Sea, a defeat at Kusaka, round the Kii peninsula by sea to Kumano, and over the mountains into Yamato.',
		reading: 'The halts are the Kojiki\u2019s names; where each one stood is a local tradition or a scholar\u2019s identification, one reading among several.'
	}
);

const takeruWest = journey(
	'Yamato Takeru goes west',
	[
		{ name: 'Makimuku', note: 'Kojiki: his father, fearing his rough strength, sends him against the Kumaso.' },
		[135.2, 34.5],
		[133.5, 34.3],
		[131.8, 33.95],
		[131.0, 33.5],
		{ name: 'Land of the Kumaso', at: [130.75, 32.2], is: 'guess', src: W('Kumaso'), note: 'Kojiki: dressed as a girl, he stabs the two Kumaso Takeru brothers at their feast; the dying one gives him his name. The chronicles give no town, only southern Kyushu.' },
		[131.0, 33.5],
		[131.9, 34.3],
		[132.5, 35.1],
		{ name: 'Izumo Taisha', is: 'guess', note: 'Kojiki: he makes friends with Izumo Takeru, swaps his real sword for a wooden one, and kills him at the Hi river. The river, not the shrine, is the place.' },
		[133.3, 35.25],
		[134.8, 35.0],
		{ name: 'Makimuku', note: 'Kojiki: home, to be sent east at once.' }
	],
	{
		note: 'His first war, to the Kumaso of southern Kyushu and back by Izumo.',
		reading: 'The chronicles name lands, not roads: the line between them is a sketch.',
		dashed: true
	}
);

const takeruEast = journey(
	'Yamato Takeru goes east',
	[
		{ name: 'Makimuku', note: 'Kojiki: sent east with no army, he weeps that his father wants him dead.' },
		{ name: 'Yamatohime-no-miya', note: 'Kojiki: at Ise his aunt gives him the sword Kusanagi and a bag.' },
		[136.75, 34.8],
		{ name: 'Hikami Aneko Shrine', note: 'Kojiki: in Owari he promises to marry Miyazuhime on his way back.' },
		[137.5, 34.75],
		{ name: 'Yaizu', note: 'Kojiki: the burning field, set in Sagami; the Nihon Shoki sets it in Suruga, at Yaizu.' },
		[139.0, 35.1],
		[139.5, 35.2],
		{ name: 'Hashirimizu', note: 'Kojiki: Ototachibana goes down into the sea of Hashirimizu to calm it. He goes on to subdue the Emishi and the rough gods of the east, in lands the Kojiki does not name.' },
		[139.9, 35.45],
		[139.6, 35.5],
		{ name: 'Ashigara Pass', note: 'Kojiki: azuma haya, \u201coh, my wife\u201d.' },
		{ name: 'Sakaori', note: 'Kojiki: the linked verse with the old fire keeper.' },
		{ name: 'Misaka Pass', note: 'Kojiki: he crosses into Shinano.' },
		{ name: 'Hikami Aneko Shrine', note: 'Kojiki: he marries Miyazuhime and leaves the sword with her.' },
		{ name: 'Mount Ibuki', note: 'Kojiki: the mountain god\u2019s hail strikes him down.' },
		{ name: 'Tagi (Y\u014dr\u014d)', note: 'Kojiki: his legs fail.' },
		{ name: 'Nobono', note: 'Kojiki: he dies and becomes a white bird.' },
		{ name: 'Shiratori tomb', note: 'Kojiki: the bird flies to Shiki in Kawachi, and then on into the sky.' }
	],
	{
		note: 'His second war: by Ise and Owari to the eastern sea and back over the mountains, to die on the way home.',
		reading: 'The halts follow the Kojiki; the Nihon Shoki adds others and moves the burning field to Suruga. Places are the traditional identifications.'
	}
);

export const world: World = {
	title: 'The provinces of Japan, in the Gy\u014dki style',
	caption:
		'The oldest kind of map of Japan, said to go back to the monk Gy\u014dki in the 700s: the provinces as rounded cells strung along the roads from the capital. This print of it was made in 1656. The map marks where the Kojiki and Nihon Shoki set the gods and the first kings, from Izumo and Himuka to Yamato and the east.',
	image: {
		src: '/arc/worlds/japanese.webp',
		alt: 'A woodblock print across two pages: Japan drawn as a chain of rounded cells, each a province with its name, joined by road lines, with Kyushu at the left, a long column of text at top left, and small islands offshore.',
		credit: 'Gy\u014dki-type map of Japan, printed by Murakami Kanbei, Kyoto, from the University of Tsukuba\u2019s exhibition of old maps of Japan',
		made: '1656'
	},
	geo: {
		box: [129.5, 31.0, 140.8, 36.9],
		period:
			'Coasts are today\u2019s, except the Kawachi lagoon east of Osaka, where the sea reached the foot of the Ikoma hills in Jimmu\u2019s story; it silted and was drained over the centuries, and is drawn here roughly, after the geologists\u2019 reconstructions.',
		places,
		routes: [jimmu, takeruWest, takeruEast],
		regions: [
			{ name: 'Izumo', lon: 132.85, lat: 35.2 },
			{ name: 'Yamato', lon: 135.85, lat: 34.62 },
			{ name: 'Himuka', lon: 131.25, lat: 32.25 },
			{ name: 'Tsukushi', lon: 130.6, lat: 33.25 },
			{ name: 'Kumaso', lon: 130.65, lat: 32.0 },
			{ name: 'Toyokuni', lon: 131.3, lat: 33.25 },
			{ name: 'Kibi', lon: 133.75, lat: 34.85 },
			{ name: 'Aki', lon: 132.55, lat: 34.6 },
			{ name: 'Kii', lon: 135.55, lat: 34.0 },
			{ name: 'Ise', lon: 136.45, lat: 34.6 },
			{ name: 'Owari', lon: 136.95, lat: 35.3 },
			{ name: 'Inaba', lon: 134.2, lat: 35.35 },
			{ name: 'Shinano', lon: 137.95, lat: 36.3 },
			{ name: 'Azuma', lon: 139.6, lat: 35.85 }
		],
		features: {
			water: [
				{ name: 'Sea of Japan', kind: 'sea', at: [134.3, 36.4], rank: 1 },
				{ name: 'Pacific Ocean', kind: 'ocean', at: [137.2, 32.3], rank: 1 },
				{ name: 'Seto Inland Sea', kind: 'sea', at: [133.3333, 34.1667], rank: 1 },
				{ name: 'Hy\u016bga-nada', kind: 'sea', at: [131.8333, 32.0], rank: 2 },
				{ name: 'Tsushima Strait', kind: 'strait', at: [129.8, 34.0], rank: 2 },
				{ name: 'Kanmon Straits', kind: 'strait', at: [130.9467, 33.9469], rank: 3 },
				{ name: 'H\u014dyo Strait', kind: 'strait', at: [131.967, 33.3], rank: 3 },
				{ name: 'Bungo Channel', kind: 'strait', at: [132.25, 32.909], rank: 3 },
				{ name: 'Akashi Strait', kind: 'strait', at: [134.9833, 34.6167], rank: 3 },
				{ name: 'Osaka Bay (Chinu sea)', kind: 'bay', at: [135.3, 34.5], rank: 2 },
				{ name: 'Kii Channel', kind: 'strait', at: [134.872, 33.9692], rank: 2 },
				{ name: 'Ise Bay', kind: 'bay', at: [136.75, 34.75], rank: 2 },
				{ name: 'Suruga Bay', kind: 'bay', at: [138.55, 34.85], rank: 3 },
				{ name: 'Uraga Channel (Hashirimizu)', kind: 'strait', at: [139.7928, 35.2019], rank: 2 },
				{ name: 'Ariake Sea', kind: 'bay', at: [130.3722, 32.9069], rank: 3 },
				{ name: 'Kagoshima Bay', kind: 'bay', at: [130.6356, 31.4697], rank: 3 },
				{ name: 'Lake Shinji', kind: 'lake', at: [132.97, 35.45], rank: 2 },
				{ name: 'Nakaumi', kind: 'lake', at: [133.2, 35.4667], rank: 3 },
				{ name: 'Lake Biwa', kind: 'lake', at: [136.08, 35.255], rank: 2 },
				{ name: 'Lake Suwa', kind: 'lake', at: [138.085, 36.05], rank: 3 },
				{ name: 'Kawachi lagoon', kind: 'lake', at: [135.59, 34.71], rank: 3 },
				{ name: 'Hi river', kind: 'river', at: [133.0, 35.27], angle: -50, rank: 2 },
				{ name: 'Kumano river', kind: 'river', at: [135.85, 33.8], angle: 60, rank: 3 }
			],
			rivers: [
				{
					name: 'Hi river',
					rank: 2,
					points: [
						[133.1786, 35.1558],
						[133.1, 35.19],
						[133.0, 35.25],
						[132.92, 35.3],
						[132.86, 35.35],
						[132.83, 35.4]
					]
				}
			],
			biomes: [
				{
					kind: 'ocean',
					name: 'Kawachi lagoon',
					rank: 3,
					points: [
						[135.52, 34.72],
						[135.53, 34.77],
						[135.6, 34.79],
						[135.65, 34.75],
						[135.645, 34.69],
						[135.62, 34.64],
						[135.56, 34.63],
						[135.535, 34.67]
					]
				}
			],
			ranges: [
				{ name: 'Ch\u016bgoku Mountains', rank: 2, points: [[131.7, 34.45], [132.4, 34.75], [133.0, 35.05], [133.6, 35.2], [134.4, 35.25]] },
				{ name: 'Kii Mountains', rank: 2, points: [[135.85, 34.35], [135.9, 34.1], [135.85, 33.85], [135.75, 33.6]] },
				{ name: 'Shikoku Mountains', rank: 3, points: [[132.7, 33.5], [133.3, 33.75], [133.9, 33.85], [134.3, 33.9]] },
				{ name: 'Ky\u016bsh\u016b Mountains', rank: 3, points: [[131.0, 32.95], [131.15, 32.6], [131.2, 32.3], [131.1, 32.05]] },
				{ name: 'Kirishima', rank: 3, hills: true, points: [[130.8, 31.95], [130.92, 31.88]] },
				{ name: 'Suzuka Mountains', rank: 3, points: [[136.45, 35.25], [136.42, 35.05], [136.35, 34.85]] },
				{ name: 'Ikoma hills', rank: 3, hills: true, points: [[135.68, 34.82], [135.67, 34.7], [135.66, 34.58]] },
				{ name: 'Hida Mountains', rank: 3, points: [[137.75, 36.8], [137.6, 36.4], [137.55, 36.2]] },
				{ name: 'Kiso Mountains', rank: 3, points: [[137.85, 35.95], [137.75, 35.7], [137.65, 35.45]] },
				{ name: 'Akaishi Mountains', rank: 3, points: [[138.25, 35.75], [138.15, 35.5], [138.0, 35.25]] }
			]
		}
	}
};
