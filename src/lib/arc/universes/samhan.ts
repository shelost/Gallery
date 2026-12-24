import type { Universe } from '../types';

const pic = (file: string) => `/arc/samhan/${file}.webp`;

/*
 * Samhan: The Mythic History of the Three Kingdoms, Heewon's own chronicle
 * (the kingdom repo; the app also goes by its Korean title, 삼한왕검, King for
 * All). Korean myth and Samhan are drawn as one universe: the chronicle is
 * built out of the old myths, so they sit here as its older ages. Three
 * things are kept apart, as the chronicle keeps them apart:
 *
 *   - traditional myth and legend as recorded: Hwanung and Dangun in the
 *     Samguk Yusa, the founders' eggs in the Sagi, the Yusa and the
 *     Gwanggaeto Stele, and the shaman songs (muga) written down only in
 *     the 20th century: the Changsega, the Cheonjiwang Bonpuri, Princess
 *     Bari. Status 'legends' marks a traditional text or myth the canon
 *     does not retell (the type's gloss, "set aside by the current canon",
 *     is exactly that), and every note says "tradition";
 *   - the historical record: the Samguk Sagi (1145), the Samguk Yusa
 *     (c. 1281) and the Chinese histories, which give the years. Status
 *     'estimate';
 *   - Heewon's fiction: the seven-era shape, the four realms, the gods'
 *     doings and everything the episodes tell, cited to the repo. Status
 *     'canon'. Where the canon retells a myth, the age is 'canon' and its
 *     note says which parts are tradition and which are Heewon's.
 *
 * t is a year, AD positive and BC negative, because the story follows
 * history. The first two eras, creation and the age of the gods, have no
 * years in the canon or the record; they sit before Dangun's traditional
 * 2333 BC by order only and print as "the beginning" and "the age of the
 * gods". 2333 BC itself is a late reckoning (the Dongguk Tonggam, 1485), and
 * the founding years of Silla, Goguryeo and Baekje are the Samguk Sagi's
 * traditional ones, which historians doubt; both are marked so.
 *
 * The canon's era 2 (primordial chaos) is drawn as two ages, in the canon's
 * own order: the Heaven–Earth King's descent, then Hwanung's (the Hwanin
 * wiki note: Hwanung goes down only after the Heaven–Earth King has
 * retired). Era 3 of the canon, the folk gods, is "a shelf, not a period" in
 * its own words, so it is not drawn as an age; Bari and Seolmundae appear
 * as works and beats instead. The canon's era 5 is drawn as two: the
 * founders (108 BC to Suro's eggs, AD 42) and the many kingdoms after. The canon's seven eras end with the
 * unification wars in 676; the chronicle's last epilogue, Balhae in 698, is
 * drawn as a short eighth age of the page's own.
 *
 * `depicted` counts the episodes in story.json, flashbacks included: an era
 * is depicted when at least one episode is set in it.
 */
const fmt = (t: number) => {
	if (t < -2600) return 'the beginning';
	if (t < -2333) return 'the age of the gods';
	if (t < 0) return `${Math.round(-t)} BC`;
	return `AD ${Math.round(t)}`;
};

export const samhan: Universe = {
	id: 'samhan',
	name: 'Samhan',
	kicker: 'Korean myth and Heewon\u2019s chronicle as one: from the first gods and Dangun to the unification of the Three Kingdoms',
	nature: 'Fiction on a frame of myth and history, still being written. Three layers, kept apart: Korean myth and legend (Dangun, the egg-born founders, the shaman songs of the gods); the historical record, which gives the years; and Heewon\u2019s chronicle, the canon, which retells the myths in its own order and invents the rest.',
	timeKind: 'years',
	fmt,
	palette: { hue: '#c97b7b', deep: '#2a1517', glow: '#f2d49a' },
	mark: 'trine',
	sources: {
		// Heewon's fiction: the kingdom repo
		eras: { label: 'Samhan canon: The Bonpuri Cycle, the seven eras (docs/brain/world/the-seven-eras.md, Heewon, 2026-12-09)' },
		realms: { label: 'Samhan canon: The four realms (docs/brain/world/four-realms.md)' },
		hannim: { label: 'Samhan canon: Hannim is rare (docs/brain/world/hannim-is-rare.md)' },
		person: { label: 'Samhan canon: The seven of a person (docs/brain/world/seven-parts-of-a-person.md, Heewon, 2026-12-19)' },
		song: { label: 'Samhan: The Song of the Wanggeom (docs/brain/story/wanggeom-song.md; a draft, not yet canon)' },
		story: { label: 'Samhan, the chronicle: parts, episodes and their years (src/lib/data/story.json)' },
		cast: { label: 'Samhan cast: names, births and deaths (src/lib/people.ts) and inner journeys (src/lib/lifeArcs.ts)' },
		git: { label: 'Samhan repository history (git log, first commit 2026-08-01)' },
		wiki: { label: 'Samhan canon: the god pages (docs/wiki/gods: hwanin, heavenearthking, bari, sulmun, haemosu, yuhwa, ibiga, suro, hyukgose)' },
		thesis: { label: 'Samhan: the project thesis, ch. 5, the pantheon (docs/document.md)' },
		// Korean myth as recorded (tradition)
		changsega: { label: 'Changsega (창세가), sung by the shaman Kim Ssang-dori in Hamheung, recorded by Son Jin-tae in 1923, printed in Joseon singa yupyeon (1930)', url: 'https://encykorea.aks.ac.kr/Article/E0055450' },
		cheonjiwang: { label: 'Cheonjiwang Bonpuri (천지왕본풀이), Jeju shaman song, oral, recorded in the 20th century', url: 'https://en.wikipedia.org/wiki/Cheonjiwang_Bonpuri' },
		bari: { label: 'Bari Gongju (바리공주), the shaman song of Princess Bari, oral, recorded in many versions from the 20th century', url: 'https://en.wikipedia.org/wiki/Princess_Bari' },
		seolmundae: { label: 'Seolmundae Halmang, Jeju oral legend; first written trace in Jang Han-cheol, Pyohaerok (1771)', url: 'https://encykorea.aks.ac.kr/Article/E0060290' },
		samseong: { label: 'The Samseong myth of Tamla\u2019s three founders, Goryeosa (1451), Treatise on Geography', url: 'https://en.wikipedia.org/wiki/Samseong_mythology' },
		stele: { label: 'The Gwanggaeto Stele (414): Chumo, son of the Heavenly Emperor and a daughter of Habaek, born from an egg', url: 'https://en.wikipedia.org/wiki/Gwanggaeto_Stele' },
		dongmyeong: { label: 'Yi Gyubo, Lay of King Dongmyeong (Dongmyeongwang-pyeon), 1193', url: 'https://en.wikipedia.org/wiki/Jumong' },
		garak: { label: 'Garak-guk gi (Record of Garak), c. 1076, lost; excerpted in the Samguk Yusa', url: 'https://en.wikipedia.org/wiki/Suro_of_Geumgwan_Gaya' },
		gazetteer: { label: 'Sinjeung Dongguk Yeoji Seungnam (1530): the mountain goddess Jeonggyeon Moju and the sky god Ibigaji, parents of the Gaya founders, citing Choe Chiwon; the other Gaya founding legend' },
		// The historical record
		sagi: { label: 'Kim Busik et al., Samguk Sagi (History of the Three Kingdoms), 1145', url: 'https://en.wikipedia.org/wiki/Samguk_sagi' },
		yusa: { label: 'Iryeon, Samguk Yusa (Memorabilia of the Three Kingdoms), c. 1281', url: 'https://en.wikipedia.org/wiki/Samguk_yusa' },
		shiji: { label: 'Sima Qian, Records of the Grand Historian (Shiji), ch. 115, the account of Joseon, c. 94 BC' },
		tonggam: { label: 'Dongguk Tonggam (1485): the source of the reckoning 2333 BC for Dangun', url: 'https://en.wikipedia.org/wiki/Dangun_calendar' },
		dates: { label: 'The traditional founding dates and why historians doubt them: Samguk sagi (Wikipedia) and World History Encyclopedia', url: 'https://www.worldhistory.org/Samguk_Sagi/' },
		reading: { label: 'This page\u2019s reading' }
	},
	forces: {
		energy: null,
		noEnergy: 'There is no power that runs through the world to be drawn on. The gods act by will and office. The nearest thing is 숨 (sūm), breath, one of the seven parts of a person, which the hwarang yard trains as life\u2019s own energy; it is a part of a person, not a magic.',
		divine: {
			name: 'Hannim (한님)',
			gloss: 'The Creator above every realm, and the father of Hwanung. He appears very little and only toward the end; before that he is an absence, a longing and the prophecy of a King for All that no god can fulfil. Tradition calls the sky\u2019s lord Hwanin (桓因), father of Hwanung, and the shaman songs call him 하늘님 (Haneullim). The canon folds them into one Creator above the realms, who at first refuses to send his son down; the name Hannim and his part in the story are Heewon\u2019s.',
			src: 'wiki'
		},
		concepts: [
			{ name: 'The King for All (Wanggeom)', gloss: 'Dangun ruled as the Wanggeom, the king for all peoples. After Joseon falls the people sing and wait for the next one; every king in the wars wants the title, and it is not clear any of them is it.', src: 'song' },
			{ name: 'One Samhan (삼한일통)', gloss: 'The lost united Joseon, scattered into many kingdoms and then three, which each of the three fights to put back together. The canon names it as its candidate for a Silmaril.', src: 'eras' },
			{ name: 'The four realms and the musok gods', gloss: 'Hanul, the sky court, above the Land of the Living, the Land of the Dead and the Western Flower Field. Its gods are musok\u2019s, the old shamanism\u2019s, whose origin songs (bonpuri) a mudang sings at a gut: Samsin at a birth, Kangrim fetching the dead, Bari guiding them. Their doings run beside the wars and answer them. The gods are tradition; the layout of the realms, the gods\u2019 ranks and their temperaments are the story\u2019s own.', src: 'realms' },
			{ name: 'The seven of a person', gloss: 'Seed, soul, breath, body, flow, dream and friend: seven native words, ringed round the heart, that the hwarang yard is built to train. The scheme is Heewon\u2019s invention; the words are old Korean.', src: 'person' }
		]
	},
	ages: [
		{ id: 'creation', name: 'Creation', start: -2700, end: -2600, span: 'before all years', status: 'canon', src: 'eras', depicted: false, note: 'Canon: Hannim opens a gap between Heaven and Earth, and life fills it; the Gap is Heewon\u2019s invention. No episode shows it. Tradition has its own creation, the Changsega: the giant Mireuk props the sky off the earth on copper pillars, makes stars from a second sun and moon and people from insects, then loses the world to Seokga, who steals his flower in a sleeping contest. The canon does not use it.' },
		{ id: 'chaos', name: 'The Heaven\u2013Earth King', start: -2600, end: -2450, span: 'primordial chaos', status: 'canon', src: 'eras', key: true, depicted: true, note: 'Tradition (the Jeju song of the Heaven\u2013Earth King): two suns and two moons, no border between the living and the dead; the Heaven\u2013Earth King punishes the rich Sumyeong Jangja, and his twin sons shoot down the extra sun and moon and take the living and the dead, the younger by cheating at a flower contest. Seolmundae, the Jeju giantess, piles the seabed into Mount Halla. Canon: all of this under Hannim, with Elemental Warriors at the King\u2019s side, the shot-down sun made a reaper, and Seolmundae (the canon\u2019s Sulmun) mother of Tamla\u2019s three princes; these links are Heewon\u2019s. Shown in the Tamla flashbacks of Part III.' },
		{ id: 'sinsi', name: 'Hwanung\u2019s descent', start: -2450, end: -2333, span: 'the age of the gods', status: 'canon', src: 'eras', key: true, depicted: true, note: 'Tradition: Hwanin\u2019s son Hwanung comes down to Mount Taebaek with three thousand followers and the Earl of the Wind, the Master of Rain and the Master of Clouds, and founds Sinsi under the sandalwood tree. A tiger and a bear ask to become human; the bear keeps to the cave on mugwort and garlic and becomes a woman, and her son by Hwanung is Dangun Wanggeom. Canon: Hwanin is Hannim, who at first refuses to send his son; Hwanung made the three sages himself, and they made the sky god Ibiga (Heewon\u2019s inventions). Shown in the Dangun episode.' },
		{ id: 'joseon', name: 'Old Joseon', start: -2333, end: -108, span: '2333\u2013108 BC', status: 'legends', src: 'tonggam', key: true, depicted: true, note: 'Tradition: Dangun founds Joseon at Asadal in 2333 BC, rules fifteen hundred years and becomes a mountain spirit. Record: Wiman takes the throne (194 BC) and Han conquers Joseon (108 BC). Canon: Dangun as the Wanggeom, a king for all peoples, whom the people wait for ever after. Shown in the prologue, the Dangun episode and one tale.' },
		{ id: 'founders', name: 'The founders', start: -108, end: 42, span: '108 BC\u2013AD 42', status: 'estimate', src: 'sagi', key: true, depicted: true, note: 'The people scatter and the egg-born founders come. Tradition: Jumong, son of the sky and Habaek\u2019s daughter Yuhwa, hatched from an egg; Hyeokgeose from an egg by a well where a white horse knelt; Onjo, Jumong\u2019s son, crossing south; Suro and five brothers from six golden eggs let down on Gujibong in AD 42. The founding years (57, 37, 18 BC) are traditional. Canon: Haemosu as the sun god who stops his chariot for Yuhwa, Yuhwa made the moon when she dies, and the Gaya eggs born of the sky god Ibiga\u2019s night with the mountain goddess. Shown in the flashbacks of Haemosu, Jumong, Hodong, Hyukgose, Onjo, Talhae and Suro.' },
		{ id: 'proto', name: 'The many kingdoms', start: 42, end: 313, span: 'AD 42\u2013313', status: 'estimate', src: 'sagi', depicted: true, note: 'Buyeo, Okjeo, Nakrang, Gaya, the Mahan, and the young Goguryeo, Silla and Baekje. Record, with legends in it (Alji from a golden chest, AD 65). Shown in flashbacks: Alji, the Sound Kingdom, King Dongcheon and Ulbul. The canon gives no end year; the page ends it when Goguryeo takes Nakrang in 313 (record).' },
		{ id: 'three', name: 'The Three Kingdoms', start: 313, end: 632, span: 'AD 313\u2013632', status: 'estimate', src: 'sagi', depicted: true, note: 'Goguryeo, Baekje and Silla contend for three centuries. Seen only in flashback: Ulbul, Geunchogo, Gwanggaeto, Jinheung, Sadaham, King Seong, Eulji Mundeok and others.' },
		{ id: 'unification', name: 'The unification wars', start: 632, end: 676, span: 'AD 632\u2013676', status: 'canon', src: 'story', key: true, depicted: true, note: 'The main story, Parts I to III: from Queen Sunduk\u2019s crowning to the Silla\u2013Tang war. The frame and the dates are record; what is told inside them is Heewon\u2019s.' },
		{ id: 'balhae', name: 'Balhae', start: 676, end: 698, span: 'AD 676\u2013698', status: 'canon', src: 'story', depicted: true, note: 'The last epilogue: a Goguryeo survivor carries a piece of the crown north, and his son founds Balhae in 698 (record). Not one of the canon\u2019s seven eras; drawn here so the chronicle\u2019s ending has a place.' }
	],
	sagas: [
		{ id: 'part1', name: 'Part I: Land of Samhan', start: 632, end: 643, status: 'canon', src: 'story' },
		{ id: 'part2', name: 'Part II: People of Samhan', start: 643, end: 660, status: 'canon', src: 'story' },
		{ id: 'part3', name: 'Part III: Unification of Samhan', start: 660, end: 698, status: 'canon', src: 'story' }
	],
	works: [
		// Heewon's chronicle. Released dates are from the repo history; the chronicle is still being written.
		{ id: 'prologue', title: 'Prologue: Back When Tigers Smoked', kind: 'book', start: -2333, end: -108, released: 2026, releasedLabel: '2026', status: 'canon', src: 'story', note: 'The myth, the fall and the three kingdoms, sung through in one breath before the story starts.' },
		{ id: 'part1', title: 'Part I: Land of Samhan', kind: 'book', start: 632, end: 643, released: 2026, releasedLabel: '2026, in progress', saga: 'part1', status: 'canon', src: 'git', note: 'The Three Kingdoms, The Five Precepts and Iron Will, with the Four Dragons epilogue. Flashbacks reach back to Ulbul (c. 300) and Momal (408).' },
		{ id: 'part2', title: 'Part II: People of Samhan', kind: 'book', start: 643, end: 660, released: 2026, releasedLabel: '2026, in progress', saga: 'part2', status: 'canon', src: 'git', note: 'The Goguryeo\u2013Tang War, the Chunchu Era and Haedong Jeungja, with the Three Realms epilogue. Flashbacks to Haemosu, Jumong, Suro and Onjo.' },
		{ id: 'tamla', title: 'The Tamla tales (in Part III)', kind: 'book', start: -2600, end: -2400, released: 2026, releasedLabel: '2026, in progress', saga: 'part3', status: 'canon', src: 'story', note: 'Heaven\u2013Earth King, Goddess Supreme, Gardener, Grim Reaper, Three Princes and Bonpuri: the Jeju god-songs retold as flashbacks.' },
		{ id: 'part3', title: 'Part III: Unification of Samhan', kind: 'book', start: 660, end: 698, released: 2026, releasedLabel: '2026, in progress', saga: 'part3', status: 'canon', src: 'git', note: 'The Fall of Baekje, the Fall of Goguryeo and the Silla\u2013Tang War, ending with the Balhae epilogue.' },
		{ id: 'tales', title: 'Tales from the Margins', kind: 'book', start: -218, end: -218, released: 2026, releasedLabel: '2026', status: 'canon', src: 'git', note: 'Small stories from the edges of the map. So far one: Changhae Yeoksa, the Ye strongman who swung at the First Emperor (218 BC).' },
		// The historical record. There is no 'history' kind; these are books.
		{ id: 'shiji', title: 'Sima Qian, Records of the Grand Historian', kind: 'book', start: -194, end: -108, released: -94, releasedLabel: 'c. 94 BC', releasedStatus: 'estimate', status: 'estimate', src: 'shiji', note: 'History, not part of the fiction: Wiman\u2019s coup and the Han conquest of Joseon in 108 BC.' },
		{ id: 'sagi', title: 'Samguk Sagi', kind: 'book', start: -57, end: 698, released: 1145, status: 'estimate', src: 'sagi', note: 'History, not part of the fiction. The record of the three kingdoms, from their founders to the fall of Silla.' },
		{ id: 'yusa', title: 'Samguk Yusa', kind: 'book', start: -2450, end: 698, released: 1281, releasedLabel: 'c. 1281', releasedStatus: 'estimate', status: 'estimate', src: 'yusa', note: 'History and legend, not part of the fiction: Dangun, the founder legends, Munmu\u2019s wish to become a dragon. The source of most of the story\u2019s myths.' },
		{ id: 'stele', title: 'The Gwanggaeto Stele', kind: 'book', start: -37, end: 412, released: 414, status: 'estimate', src: 'stele', note: 'History, not part of the fiction. Raised by King Jangsu for his father Gwanggaeto; it opens with Goguryeo\u2019s founding: Chumo (Jumong), son of the Heavenly Emperor and a daughter of Habaek, born from an egg.' },
		{ id: 'dongmyeong', title: 'Yi Gyubo, Lay of King Dongmyeong', kind: 'poem', start: -59, end: -19, released: 1193, status: 'legends', src: 'dongmyeong', note: 'Tradition, not part of the fiction: the Jumong legend at full length, Haemosu riding down in a five-dragon chariot, Yuhwa and the river god, the egg and the bow.' },
		{ id: 'garak', title: 'Garak-guk gi', kind: 'book', start: 42, end: 199, released: 1076, releasedLabel: 'c. 1076, lost', releasedStatus: 'estimate', status: 'legends', src: 'garak', note: 'Tradition, not part of the fiction: the Gaya chiefs sing on Gujibong, a golden box with six golden eggs comes down on a purple cord, and Suro hatches first; Queen Heo comes by sea from Ayuta.' },
		// Korean myth recorded from the shamans. In-world spans are this page's placing: the songs give no years.
		{ id: 'changsega', title: 'Changsega (the Creation Song)', kind: 'poem', start: -2700, end: -2600, released: 1923, releasedLabel: 'recorded 1923', status: 'legends', src: 'changsega', note: 'Tradition only; the canon does not use it. Mireuk separates sky and earth, Seokga steals the world from him with a stolen flower, and so the world has evil in it.' },
		{ id: 'cheonjiwang', title: 'Cheonjiwang Bonpuri', kind: 'poem', start: -2600, end: -2450, released: 1930, releasedLabel: 'recorded in the 20th century', releasedStatus: 'estimate', status: 'legends', src: 'cheonjiwang', note: 'Tradition: the Jeju song of the Heaven\u2013Earth King, the two suns and the twin brothers. The canon retells it in the Tamla tales of Part III and builds its realms of the living and the dead on it.' },
		{ id: 'bari', title: 'Bari Gongju (Princess Bari)', kind: 'poem', start: -2450, end: -2333, released: 1937, releasedLabel: 'recorded in the 20th century', releasedStatus: 'estimate', status: 'legends', src: 'bari', note: 'Tradition: the seventh daughter thrown away by her royal father walks west to the end of the world for the water of life, saves him, and becomes the guide of the dead and the first shaman. The canon keeps her as the guide on Daebyul\u2019s road, among the folk gods who belong to no period; no episode shows her yet.' }
	],
	characters: [
		{
			id: 'chunchu', name: 'Kim Chunchu', short: 'Chunchu',
			blurb: 'The Silla prince who talks his way out of every room, and brings the West in to end the war. A real king (Muyeol); his inner life is Heewon\u2019s.',
			points: [
				{ t: 625, f: 0.6, label: 'Marries Munhee after the torn coat and the fire in the yard', meet: 'wedding', turn: true },
				{ t: 632, f: 0.3, label: 'A clever climber at Queen Sunduk\u2019s crowning' },
				{ t: 642, f: -0.9, label: 'His daughter Gotaso dies when Baekje takes Daeya', meet: 'daeya', turn: true },
				{ t: 642.8, f: -0.4, label: 'Looks up at the morning star with two rivals', meet: 'star' },
				{ t: 648.5, f: 0.5, label: 'Goes to Chang\u2019an and wins the Tang alliance', turn: true },
				{ t: 654, f: 0.85, label: 'Crowned King Muyeol' },
				{ t: 660.6, f: 1, label: 'Baekje falls', meet: 'sabi' },
				{ t: 661.5, f: -0.3, label: 'Dies in bed; this room has no other door', meet: 'muyeol', turn: true }
			]
		},
		{
			id: 'yushin', name: 'Kim Yushin', short: 'Yushin',
			blurb: 'The Gaya grandson who has to ask to be let in, and becomes the Sword of Silla.',
			points: [
				{ t: 629, f: 0.5, label: 'Charges three times at Nangbi' },
				{ t: 642.5, f: 0.4, label: 'His hwarang, the Dragon Flower Order, march for Silla' },
				{ t: 647, f: -0.8, label: 'His father, mentor, queen and oldest friend die in one winter', turn: true },
				{ t: 660.6, f: 0.9, label: 'Wins Hwangsan Field; first Gaya name at the head of the council', meet: 'sabi', turn: true },
				{ t: 661.5, f: -0.4, label: 'Says goodbye to Chunchu in his riding boots', meet: 'muyeol' },
				{ t: 673.5, f: -0.2, label: 'Dies at seventy-eight; his son Wonsul is turned away from the gate', turn: true }
			]
		},
		{
			id: 'euija', name: 'King Euija', short: 'Euija',
			blurb: 'Baekje\u2019s last king, the loudest voice against Chunchu\u2019s road, who loses to his own story.',
			points: [
				{ t: 632, f: 0.1, label: 'A palace cynic of a crown prince' },
				{ t: 641, f: 0.5, label: 'Crowned king of Baekje' },
				{ t: 642, f: 0.9, label: 'Takes Daeya and forty Silla forts', meet: 'daeya', turn: true },
				{ t: 642.8, f: 0.7, label: 'Looks up at the morning star with two rivals', meet: 'star' },
				{ t: 655, f: 0.4, label: 'Purges the great clans at Deer Rock' },
				{ t: 660, f: -0.5, label: 'Ignores Sunchung\u2019s warning; Gyebek falls at Hwangsan' },
				{ t: 660.6, f: -0.9, label: 'Sabi falls; he surrenders', meet: 'sabi', turn: true },
				{ t: 660.9, f: -1, label: 'Signs a confession in Chang\u2019an and dies there, alone', turn: true }
			]
		},
		{
			id: 'gesomun', name: 'Yeon Gesomun', short: 'Yeon',
			blurb: 'Goguryeo\u2019s commander, who kills a king to save the kingdom and is proved right against the West.',
			points: [
				{ t: 634, f: 0.2, label: 'A frontier commander who hates Pyongyang talk' },
				{ t: 642.7, f: 0.8, label: 'Massacres the king and the court and takes the country', turn: true },
				{ t: 642.8, f: 0.7, label: 'Looks up at the morning star with two rivals', meet: 'star' },
				{ t: 645.7, f: 0.9, label: 'Ansi holds; the Second Emperor turns back', turn: true },
				{ t: 662.1, f: 0.8, label: 'Breaks the Tang general Pang Xiaotai at the Snake River' },
				{ t: 665, f: -0.3, label: 'Dies sitting up; tells his three sons not to fight', turn: true }
			]
		},
		{
			id: 'munhee', name: 'Munhee', short: 'Munhee',
			blurb: 'Yushin\u2019s sister and Chunchu\u2019s wife, who packs the bags for every plan and is last alive to remember it all.',
			points: [
				{ t: 625, f: 0.6, label: 'Buys her sister\u2019s dream for a silk skirt; marries Chunchu', meet: 'wedding', turn: true },
				{ t: 642, f: -0.9, label: 'Gotaso does not come home from Daeya', meet: 'daeya', turn: true },
				{ t: 654, f: 0.7, label: 'Queen of Silla' },
				{ t: 661.5, f: -0.6, label: 'Widowed', meet: 'muyeol' },
				{ t: 673.7, f: 0.2, label: 'Holds her son, the king, and cries' },
				{ t: 676.5, f: 0.5, label: 'Seventy, straightening the king\u2019s collar' }
			]
		},
		{
			id: 'munmu', name: 'Bupmin (King Munmu)', short: 'Bupmin',
			blurb: 'The boy who blurts that when he is king everyone will listen, and finishes the sentence.',
			points: [
				{ t: 632, f: 0.3, label: 'At six, steals the sentence: a king for all' },
				{ t: 641, f: 0.4, label: 'A hwarang in the yard under his uncle Yushin' },
				{ t: 644, f: 0.6, label: 'Falls for Jahee at the harbour' },
				{ t: 661.5, f: 0.4, label: 'Takes the throne as Munmu', meet: 'muyeol', turn: true },
				{ t: 668.7, f: 0.7, label: 'Goguryeo falls to Silla and Tang' },
				{ t: 673.7, f: -0.4, label: 'Yushin dead and a traitor\u2019s letter; walks into the black water', turn: true },
				{ t: 676.9, f: 0.9, label: 'Gibulpo: the West is pushed out; king of Samhan south of the Taedong', turn: true },
				{ t: 681, f: 0.6, label: 'Dies; his ashes go into the sea and he becomes Purumir, the guardian mir' }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: -2690, label: 'Hannim opens a gap between Heaven and Earth (canon, not yet shown)', status: 'reading' },
		{ beat: 'creation', t: -2650, label: 'Mireuk props the sky off the earth; Seokga steals the world with a flower (tradition, not in the canon)', status: 'legends' },
		{ beat: 'creation', t: -2580, label: 'Seolmundae scoops the seabed into Mount Halla (Jeju tradition; the canon\u2019s Sulmun)', status: 'legends' },
		{ beat: 'creation', t: -2550, label: 'The Heaven\u2013Earth King splits the world into the Living, the Dead and the Flower Field', status: 'reading' },
		{ beat: 'call', t: -2400, label: 'Hannim sends his son Hwanung down to Mount Taebaek', status: 'reading' },
		{ beat: 'descent', t: -2380, label: 'Princess Bari walks the road west to the end of the world for the water of life (tradition; not yet shown)', status: 'legends' },
		{ beat: 'golden-age', t: -2333, label: 'Dangun rules as the Wanggeom, at peace with every people', status: 'reading' },
		{ beat: 'betrayal', t: -194, label: 'Wiman comes from the West and takes the throne', status: 'reading' },
		{ beat: 'fall', t: -108, label: 'The Han emperor\u2019s army takes the Wanggeom\u2019s city', status: 'reading' },
		{ beat: 'exile', t: -107, label: 'The people scatter and found many small kingdoms', status: 'reading' },
		{ beat: 'hidden-heir', t: -57, label: 'Hyeokgeose hatches from an egg by the well where a white horse knelt (tradition)', status: 'legends' },
		{ beat: 'hidden-heir', t: -37, label: 'Jumong, Haemosu\u2019s son, flees Buyeo and founds Goguryeo', status: 'reading' },
		{ beat: 'hidden-heir', t: 42, label: 'Six golden eggs come down on Gujibong; Suro hatches first (tradition)', status: 'legends' },
		{ beat: 'long-defeat', t: 475, label: 'Three kingdoms, brother against brother: Goguryeo sacks Baekje\u2019s capital', status: 'reading' },
		{ beat: 'mentor', t: 641, label: 'Yushin teaches Bupmin and the boys in the hwarang yard', who: 'munmu', status: 'reading' },
		{ beat: 'fellowship', t: 642.5, label: 'The Dragon Flower Order rides with Yushin', who: 'yushin', status: 'reading' },
		{ beat: 'hubris', t: 645.5, label: 'The Second Emperor invades Goguryeo in person and is stopped at Ansi', status: 'reading' },
		{ beat: 'temptation', t: 648.5, label: 'Chunchu takes the Tang alliance on the emperor\u2019s terms', who: 'chunchu', status: 'reading' },
		{ beat: 'sacrifice', t: 660.5, label: 'Gyebek kills his own family and leads five thousand to die at Hwangsan', status: 'reading' },
		{ beat: 'fall', t: 660.6, label: 'Sabi falls; Baekje ends', status: 'reading' },
		{ beat: 'long-defeat', t: 664, label: 'The ally becomes the occupier: Tang holds Baekje\u2019s lands', status: 'reading' },
		{ beat: 'betrayal', t: 666, label: 'Namseng, Yeon\u2019s eldest, goes over to Tang against his brothers', status: 'reading' },
		{ beat: 'fall', t: 668.7, label: 'Pyongyang falls; Goguryeo ends', status: 'reading' },
		{ beat: 'mentor-death', t: 673.5, label: 'Yushin dies and Munmu stands alone against the West', who: 'munmu', status: 'reading' },
		{ beat: 'descent', t: 673.7, label: 'Munmu walks into the black water of the cavern', who: 'munmu', status: 'reading' },
		{ beat: 'restoration', t: 676.9, label: 'The Tang fleet beaten at Gibulpo; Samhan under one king, as far as the Taedong', status: 'reading' },
		{ beat: 'fading', t: 681, label: 'Munmu goes into the sea to become a guardian mir', who: 'munmu', status: 'reading' },
		{ beat: 'next-generation', t: 698, label: 'Dae Joyoung, carrying a piece of Goguryeo\u2019s crown, founds Balhae', status: 'reading' },
		{ beat: 'ending', t: 698, label: 'Two kings under one sky, each sure the sky meant him', status: 'reading' }
	],
	// Heewon's stills come from the kingdom repo (static/), made with an image
	// generator to Heewon's prompts and house style; the kingdom app credits its
	// generated art the same way. The murals and the burner are record.
	cover: {
		src: pic('cover-yellow-mountain-banner'),
		title: 'The war banner over Yellow Mountain',
		credit: 'Heewon Ahn, a still for the chronicle\u2019s Gyebek episode (Hwangsanbeol, 660), made with an image generator, 2026',
		licence: 'All rights reserved',
		kind: 'art',
		alt: 'A soldier in dark lamellar armour and a red scarf stands by a torn yellow dragon banner in a field of yellow flowers, looking across at lines of troops below a mountain at sunset.',
		t: 660.6
	},
	picturesTitle: 'Heewon\u2019s stills, and the tomb murals and bronzes of the kingdoms',
	pictures: [
		{ src: pic('sulmun-mount-halla'), title: 'Sulmun piles the seabed into Mount Halla', credit: 'Heewon Ahn, a still for the chronicle\u2019s Three Princes flashback, made with an image generator, 2026. The giantess who builds Halla is Jeju tradition (Seolmundae); her name and her sons are the chronicle\u2019s', licence: 'All rights reserved', kind: 'art', alt: 'A giant young woman in white, knee-deep in the sea, pours earth from her skirt onto a crater island while small sailing boats pass.', t: -2500 },
		{ src: pic('mount-taebek'), title: 'Mount Taebek', credit: 'Heewon Ahn, a place painting for the chronicle, made with an image generator, 2026. Hwanung\u2019s descent to the mountain is tradition', licence: 'All rights reserved', kind: 'art', alt: 'A snow-covered mountain under pink-lit clouds and a teal sky.', t: -2400 },
		{ src: pic('jumong-arrow-split'), title: 'Jumong splits Yeon Tabal\u2019s arrow', credit: 'Heewon Ahn, a still for the chronicle\u2019s Jumong flashback, made with an image generator, 2026. Jumong the archer is tradition; this contest is the chronicle\u2019s', licence: 'All rights reserved', kind: 'art', alt: 'A young archer in red draws a bow beside a man in a tiger-skin cloak; an arrow has split another in a pine trunk while a woman watches from a balcony.', t: -37 },
		{ src: pic('muyongchong-hunting'), title: 'The hunt, Muyongchong', credit: 'Goguryeo tomb mural, Tomb of the Dancers (Muyongchong), Ji\u2019an, 5th century; reproduction via Wikimedia Commons', licence: 'Public domain', kind: 'art', alt: 'Mounted archers in feathered caps turn in the saddle to shoot at deer and a tiger, among bands of stylised hills.', t: 420 },
		{ src: pic('baekje-incense-burner'), title: 'The Gilt-bronze Incense Burner of Baekje', credit: 'Baekje, 6th\u20137th century, found at Neungsan-ri, Buyeo (original in the Buyeo National Museum); photographed at the Seoul Baekje Museum by Gary Todd, 2016', licence: 'CC0', kind: 'art', alt: 'A tall bronze incense burner: a phoenix on a lid of crowded mountains, a lotus bowl, and a coiling dragon for a stand.', t: 567 },
		{ src: pic('gangseo-black-tortoise'), title: 'The Black Tortoise, Gangseo Great Tomb', credit: 'Goguryeo tomb mural, guardian of the north wall, Gangseo Great Tomb, late 6th or early 7th century; photograph from the Joseon Gojeok Dobo, Government-General of Korea, 1915', licence: 'Public domain', kind: 'art', alt: 'A tortoise wound about by a snake, the two heads facing each other, painted on a pale plaster wall.', t: 600 }
	],
	lineage: {
		title: 'From Hannim to Dangun, the house of Jumong, and the Silla Kims',
		people: [
			{ id: 'hannim', name: 'Hannim (Hwanin)' },
			{ id: 'hwanung', name: 'Hwanung', parents: ['hannim'], partners: ['ungnyeo'] },
			{ id: 'ungnyeo', name: 'Ungnyeo, the bear woman' },
			{ id: 'haemosu', name: 'Haemosu', partners: ['yuhwa'] },
			{ id: 'yuhwa', name: 'Lady Yuhwa' },
			{ id: 'dangun', name: 'Dangun Wanggeom', parents: ['hwanung', 'ungnyeo'] },
			{ id: 'jumong', name: 'Jumong', parents: ['haemosu', 'yuhwa'], partners: ['sosuno'] },
			{ id: 'sosuno', name: 'Sosuno' },
			{ id: 'muryuk', name: 'Kim Muryuk' },
			{ id: 'yuri', name: 'King Yuri', parents: ['jumong'] },
			{ id: 'biryu', name: 'Biryu', parents: ['sosuno'], alt: { parents: ['jumong'], who: 'the Samguk Sagi\u2019s main telling' } },
			{ id: 'onjo', name: 'Onjo', parents: ['jumong', 'sosuno'] },
			{ id: 'seohyeon', name: 'Kim Seohyeon', parents: ['muryuk'], partners: ['manmyung'] },
			{ id: 'manmyung', name: 'Manmyung' },
			{ id: 'yushin', name: 'Kim Yushin', parents: ['seohyeon', 'manmyung'], character: 'yushin' },
			{ id: 'munhee', name: 'Munhee', parents: ['seohyeon', 'manmyung'], partners: ['chunchu'], character: 'munhee' },
			{ id: 'chunchu', name: 'Kim Chunchu', character: 'chunchu' },
			{ id: 'munmu', name: 'Bupmin (King Munmu)', parents: ['chunchu', 'munhee'], character: 'munmu' }
		]
	},
	misfit:
		'Samhan is two things drawn as one: Korean myth, whose stories give no years, and Heewon\u2019s chronicle, which sets those myths in an order of its own and is history first: its main story is forty-four recorded years, and its myths, from creation to the founders, arrive as flashbacks inside it rather than in order. It has no single hero; three kings and a marshal share the centre, and the man who wins does it by bringing in the empire the story distrusts. The restoration is partial, its cost (in the canon\u2019s plan, Euija warns of a thousand years in the Emperor\u2019s circle) is the point, and Goguryeo\u2019s heirs set up a second king in the north. The sudden turn is missing on purpose: the canon holds Hannim back for an answer the written chapters have not reached.'
};
