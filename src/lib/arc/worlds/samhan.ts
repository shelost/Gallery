import type { GeoMap, Journey, Pt, World } from './index';

/*
 * Samhan is Heewon's own story. This map follows the kingdom repo's map page
 * (src/lib/places.ts for names and notes, src/lib/mapFeatures.ts for its
 * surveyed points, passes, sea roads and the Western Wall), read December
 * 2026 and copied, not changed. Its names are the chronicle's: Taebek, not
 * Baekdu; Surabol; Final Ford; "the West" is Tang and "the East" Yamato.
 *
 * Every note says which kind of thing it is:
 *   Record: the historical record (Samguk Sagi, Samguk Yusa, the Chinese and
 *     Japanese histories, archaeology).
 *   Tradition: the old founding myths.
 *   Canon: Heewon's invention, the chronicle's own.
 * `src` says where the position came from: "record point" is a position the
 * kingdom repo surveyed to a known site; "approximate point" is its best
 * reading of a disputed site; "sheet point" is read back off the repo's drawn
 * map (to about 0.1 degree) and is marked uncertain. Points for the royal
 * tombs and a few sacred sites are the kingdom repo's own surveyed ones.
 * t values are the years in universes/samhan.ts (BC negative).
 */

const K = (id: string, how: 'record' | 'approximate' | 'sheet' | 'story') =>
	`Kingdom repo map: ${id} (${how === 'story' ? 'story placement' : how + ' point'})`;
/** The map page's holy sites (MapScene HOLY list). */
const H = (id: string) => `Kingdom repo map, holy sites: ${id}`;
/** The kingdom repo's surveyed tombs (src/lib/tombs.ts). */
const T = (id: string) => `Kingdom repo tombs: ${id}`;

type Places = GeoMap['places'];

const places: Places = [
	// The north: Taebek, Buyeo and the first Goguryeo
	{ name: 'Mt. Taebek', lon: 128.0775, lat: 42.0063, kind: 'holy', rank: 1, t: -2400, src: H('paektu'), note: 'Tradition: Hwanung comes down under the sandalwood tree. Canon: the snow-crowned roof of the northern world, its sacred boundary.' },
	{ name: 'Asadal', lon: 125.338, lat: 38.604, kind: 'holy', rank: 2, t: -2333, uncertain: true, src: K('asadal', 'sheet'), note: 'Tradition: Dangun\u2019s city, later Wanggum, capital of Old Joseon until the Han take it in 108 BC.' },
	{ name: 'Northern Buyeo', lon: 126.436, lat: 43.902, kind: 'realm', rank: 2, uncertain: true, src: K('buyeo_north', 'sheet'), note: 'Tradition: the kingdom Jumong flees; Lady Ye raises his heir there alone.' },
	{ name: 'Five Maidens Mountain', lon: 125.4142, lat: 41.3268, kind: 'fortress', rank: 1, t: -37, src: H('jolbon'), note: 'Tradition: Jumong founds Goguryeo here in 37 BC; the mountain fort at Huanren is the usual reading. Canon: the chronicle calls the first kingdom Buyeo.' },
	{ name: 'Pine Kingdom', lon: 125.483, lat: 41.606, kind: 'realm', rank: 3, uncertain: true, src: K('pine_kingdom', 'sheet'), note: 'Tradition: Song Yang\u2019s kingdom beside Jolbon, which Jumong takes in a contest of archery and drums.' },
	{ name: 'Gungnae Fortress', lon: 126.183, lat: 41.13, kind: 'capital', rank: 1, src: K('gungnae', 'record'), note: 'Record: Goguryeo\u2019s capital from AD 3 to 427, then its northern second capital.' },
	{ name: 'Tomb of the General', lon: 126.2096, lat: 41.1566, kind: 'ruin', rank: 3, src: T('janggunchong'), note: 'Record: the stepped stone pyramid at Ji\u2019an, a Goguryeo king\u2019s tomb, often given to Jangsu.' },
	{ name: 'Tomb of the Great King', lon: 126.1945, lat: 41.1385, kind: 'ruin', rank: 2, src: T('taewangneung'), note: 'Record: the great stepped tomb at Ji\u2019an, beside the six-metre stele Jangsu raised in 414 for his father Gwanggaeto, with Jumong\u2019s founding carved on it.' },
	{ name: 'Gukdong Great Cave', lon: 126.62, lat: 41.1, kind: 'holy', rank: 2, uncertain: true, src: H('gukdong_cave'), note: 'Record: the great cave east of Gungnae where Goguryeo fetches the god Su each tenth month. Canon: every northern vow begins here.' },
	{ name: 'Chek Fortress', lon: 130.36, lat: 42.87, kind: 'fortress', rank: 2, t: 634, uncertain: true, src: K('chek_fort', 'approximate'), note: 'Record: Chaekseong, Goguryeo\u2019s fort by the mouth of the Duman. Canon: the Yeon family\u2019s home and seat of the Eastern Commandery.' },
	{ name: 'Okjeo (Wet Fields)', lon: 127.533, lat: 39.91, kind: 'realm', rank: 3, uncertain: true, src: K('okjeo', 'sheet'), note: 'Record: the east-coast villages of fish, salt and cloth under Goguryeo.' },
	// Pyongyang and its ground
	{ name: 'Pyongyang', lon: 125.745, lat: 39.025, kind: 'capital', rank: 1, t: 642.7, src: K('pyongyang', 'record'), note: 'Record: Goguryeo\u2019s capital from 427. Canon: Yeon Gesomun butchers the court here in 642. Record: the walls hold every siege until they are opened from inside in 668.' },
	{ name: 'Nakrang', lon: 125.759, lat: 38.895, kind: 'ruin', rank: 3, t: -108, uncertain: true, src: K('nakrang', 'sheet'), note: 'Record: the Han commandery on the Daedong, set up in 108 BC and taken by Goguryeo in 313.' },
	{ name: 'Tomb of King Dongmyeong', lon: 125.9108, lat: 38.9506, kind: 'holy', rank: 3, src: T('dongmyeongneung'), note: 'Record: the tomb held to be Jumong\u2019s, moved south with the court, beside Jeongneung temple.' },
	{ name: 'Salsu', lon: 125.66, lat: 39.6, kind: 'battle', rank: 2, src: K('salsu_ford', 'approximate'), note: 'Record: the Cheongcheon at Anju, where Eulji Mundeok drowns a Sui army in 612.' },
	{ name: 'Snake River', lon: 125.998, lat: 38.894, kind: 'battle', rank: 2, t: 662.1, uncertain: true, src: K('sasu', 'sheet'), note: 'Record: Yeon Gesomun destroys a Tang army here in the second month of 662.' },
	// The Western Wall and the Liao
	{ name: 'Buyeo Fortress', lon: 124.82, lat: 43.48, kind: 'fortress', rank: 3, src: K('buyeo_fort', 'approximate'), note: 'Record: the northern end of the thousand-li wall; Xue Rengui takes it in the second month of 668.' },
	{ name: 'New Fortress', lon: 123.92, lat: 41.88, kind: 'fortress', rank: 2, src: K('sinseong', 'approximate'), note: 'Record: the wall\u2019s anchor on the northern road; it holds in 645, and its fall in 667 opens the way to Pyongyang.' },
	{ name: 'White Rock', lon: 123.39, lat: 41.4, kind: 'fortress', rank: 3, src: K('baegam', 'record'), note: 'Record: the cliff fort east of Yodong, whose lord opens the gate to Taizong in 645.' },
	{ name: 'Yodong', lon: 123.17, lat: 41.27, kind: 'fortress', rank: 2, t: 645.5, src: K('yodong', 'approximate'), note: 'Record: Liaodong Fortress under modern Liaoyang, the heart of the west. It holds against Sui in 612 and falls to Taizong in 645.' },
	{ name: 'Ansi', lon: 122.86, lat: 40.75, kind: 'fortress', rank: 1, t: 645.7, uncertain: true, src: K('ansi', 'approximate'), note: 'Record: the wall that stopped an emperor; it holds through the summer of 645 and Taizong turns home. Where it stood is argued.' },
	{ name: 'Stallion Mountain', lon: 122.93, lat: 40.82, kind: 'battle', rank: 3, t: 645.5, src: K('jupil_field', 'approximate'), note: 'Record: Taizong breaks a Goguryeo relief army of 150,000 on the plain outside Ansi, 645.' },
	{ name: 'Bisa', lon: 121.98, lat: 39.1, kind: 'fortress', rank: 3, src: K('bisa', 'approximate'), note: 'Record: the last fort of the wall, on the Liaodong cape; the Tang fleet takes it in 645.' },
	{ name: 'Tongding ford', lon: 122.83, lat: 41.98, kind: 'site', rank: 3, src: K('tongding_ford', 'approximate'), note: 'Record: Li Shiji feints at Huaiyuan and crosses the Liao here by night, 645.' },
	{ name: 'Yingzhou', lon: 120.458, lat: 41.566, kind: 'city', rank: 3, uncertain: true, src: K('yingzhou', 'sheet'), note: 'Record: the empire\u2019s last walled town before the Liao, old Liucheng.' },
	// Silla: Surabol and its ring
	{ name: 'Surabol', lon: 129.2247, lat: 35.8338, kind: 'capital', rank: 1, t: 632, src: K('surabol', 'record'), note: 'Record: Silla\u2019s capital. Queen Sunduk is crowned in 632; Bidam rebels at its gates in 647.' },
	{ name: 'Moon Palace', lon: 129.2236, lat: 35.8297, kind: 'site', rank: 3, src: K('moon_palace', 'record'), note: 'Record: Wolseong, the palace on its crescent hill. Canon: King Nulji names Bak Jesang a traitor here so Wa will believe it.' },
	{ name: 'Chumsungdae', lon: 129.219, lat: 35.8347, kind: 'site', rank: 3, src: K('cheomseongdae', 'record'), note: 'Record: Queen Sunduk\u2019s star tower, the oldest observatory in East Asia.' },
	{ name: 'Wolji', lon: 129.2266, lat: 35.8346, kind: 'site', rank: 3, src: K('wolji', 'record'), note: 'Record: the palace pond by Wolseong. Canon: the one walk Yushin and Sunduk are allowed.' },
	{ name: 'Rooster Forest', lon: 129.2192, lat: 35.834, kind: 'holy', rank: 3, src: H('gyerim'), note: 'Tradition: a golden box in the woods, a white cock crowing below it, and in it Kim Alji, first of the Kims.' },
	{ name: 'Vine Well', lon: 129.2125, lat: 35.8158, kind: 'holy', rank: 3, t: -57, src: H('najeong'), note: 'Tradition: the well where a white horse leaves the egg that hatches Hyeokgeose, Silla\u2019s first king.' },
	{ name: 'Alyoung Well', lon: 129.213, lat: 35.824, kind: 'holy', rank: 3, t: -57, src: H('alyoung_well'), note: 'Tradition: a dragon leaves a girl here, Hyeokgeose\u2019s queen. Canon: the chicken dragon Dakmir.' },
	{ name: 'Radiance Fortress', lon: 129.2618, lat: 35.8396, kind: 'fortress', rank: 3, t: 647, src: K('radiance', 'record'), note: 'Record: Myeonghwal, the mountain fort just east of the city, where Bidam\u2019s rebels camp in 647.' },
	{ name: 'Mt. Toham', lon: 129.3452, lat: 35.8018, kind: 'holy', rank: 3, src: H('tohamsan'), note: 'Record: Silla\u2019s eastern holy mountain, one of its five sacred peaks.' },
	{ name: 'Jade Gate Valley', lon: 129.087, lat: 35.8705, kind: 'battle', rank: 3, src: K('jade_gate_gorge', 'approximate'), note: 'Record: in 636 Baekje troops hide in the Woman\u2019s Root valley and Queen Sunduk, warned by frogs, has them caught.' },
	{ name: 'Steam Cavern', lon: 128.998, lat: 35.831, kind: 'holy', rank: 2, t: 673.7, uncertain: true, src: K('steam_cavern', 'sheet'), note: 'Canon: where three mountain valleys meet in one gorge; Munmu walks into its black water.' },
	{ name: 'Mt. Narim', lon: 129.2386, lat: 35.8325, kind: 'holy', rank: 3, src: H('mt_narim'), note: 'Record: one of the three mountains whose goddesses guard Silla (Samguk Yusa). Canon: the Steam Cavern\u2019s valleys run down from here.' },
	{ name: 'Mt. Golhwa', lon: 128.943, lat: 35.958, kind: 'holy', rank: 3, src: H('mt_golhwa'), note: 'Record: the second of the three guardian goddesses\u2019 mountains.' },
	{ name: 'Mt. Hyull\u00e9', lon: 128.78, lat: 35.68, kind: 'holy', rank: 3, src: H('mt_hyulle'), note: 'Record: the third of the three guardian goddesses\u2019 mountains.' },
	{ name: 'Mt. Gaya', lon: 128.1208, lat: 35.8231, kind: 'holy', rank: 2, src: H('gayasan'), note: 'Tradition: the mountain goddess Jeonggyeon, mother of the first kings of Great Gaya and Golden Gaya.' },
	{ name: 'Mt. Jiri', lon: 127.7306, lat: 35.3369, kind: 'holy', rank: 2, src: H('jirisan'), note: 'Tradition: the mountain of the Holy Mother, on the old border of Baekje, Silla and Gaya.' },
	{ name: 'Sacred Flame of Momal', lon: 129.33, lat: 34.4, kind: 'holy', rank: 2, uncertain: true, src: H('momal_fire'), note: 'Canon: the chronicle\u2019s sacred flame, out in the strait by Mountain Island; the map page puts it here.' },
	{ name: 'Yearning Stone', lon: 129.326, lat: 35.659, kind: 'holy', rank: 3, src: H('yearning_stone'), note: 'Record: Bak Jesang\u2019s wife climbs Chisul ridge to watch for him and turns to stone.' },
	{ name: 'Ajinpo', lon: 129.47, lat: 35.665, kind: 'port', rank: 3, src: K('ajinpo', 'approximate'), note: 'Tradition: Grandma Ajin hauls in a floating chest with a boy in it, the first Seok king.' },
	{ name: 'Daewangam (Munmu\u2019s underwater tomb)', lon: 129.4877, lat: 35.7375, kind: 'holy', rank: 2, t: 681, src: T('daewangam'), note: 'Record: King Munmu\u2019s tomb in the sea, so he can guard Silla as a dragon. Canon: he becomes the guardian mir.' },
	{ name: 'Tomb of King Muyeol', lon: 129.1919, lat: 35.8369, kind: 'holy', rank: 3, t: 661.5, src: T('muyeolneung'), note: 'Record: King Muyeol, Kim Chunchu, buried in 661.' },
	{ name: 'Tomb of Kim Yushin', lon: 129.1997, lat: 35.8467, kind: 'holy', rank: 3, t: 673.5, src: T('kimyushinmyo'), note: 'Record: the general\u2019s tomb, ringed with the twelve zodiac guardians.' },
	{ name: 'Tomb of Queen Sunduk', lon: 129.2391, lat: 35.8241, kind: 'holy', rank: 3, t: 647, src: T('seondeokneung'), note: 'Record: the queen\u2019s tomb on Wolf Hill, where she asked to be buried.' },
	{ name: 'East Ye', lon: 128.88, lat: 37.741, kind: 'realm', rank: 3, uncertain: true, src: K('dongye', 'sheet'), note: 'Record: Dongye, who worship heaven in the tenth month and honour the tiger.' },
	{ name: 'Usan', lon: 130.877, lat: 37.503, kind: 'realm', rank: 2, uncertain: true, src: K('usan', 'sheet'), note: 'Record: Ulleung island, taken in 512 when Isabu frightens it with wooden lions.' },
	// The middle: the Han, the passes and the borders
	{ name: 'Wirye', lon: 127.125, lat: 37.522, kind: 'capital', rank: 2, uncertain: true, src: K('wirye', 'sheet'), note: 'Tradition: Onjo\u2019s first Baekje capital on the Hangaram. Record: Baekje\u2019s seat until 475; by the 640s the contested Han valley.' },
	{ name: 'Michuhol', lon: 126.695, lat: 37.45, kind: 'town', rank: 3, uncertain: true, src: K('michuhol', 'sheet'), note: 'Tradition: the salt marshes Biryu chooses over his brother\u2019s ground, and regrets.' },
	{ name: 'Danghang Fortress', lon: 126.733, lat: 37.189, kind: 'port', rank: 2, t: 648.5, src: K('danghang', 'record'), note: 'Record: Silla\u2019s one harbour to the West once it holds the Han; Chunchu sails from here in 648.' },
	{ name: 'Dukmul Island', lon: 126.14, lat: 37.23, kind: 'port', rank: 3, t: 660, src: K('deokmul', 'record'), note: 'Record: Deokjeok island off the Han estuary, where the Tang fleet anchors in 660 and meets Silla\u2019s crown prince.' },
	{ name: 'Maeso', lon: 127.05, lat: 38.03, kind: 'battle', rank: 2, uncertain: true, src: K('maeso', 'approximate'), note: 'Record: Silla breaks the Tang army here in 675 and turns the war.' },
	{ name: 'Nangbi Fortress', lon: 127.48, lat: 36.65, kind: 'battle', rank: 3, t: 629, uncertain: true, src: K('nangbi', 'approximate'), note: 'Record: the young Kim Yushin rides into the Goguryeo line alone, three times, in 629.' },
	{ name: 'Gyerip Pass', lon: 128.095, lat: 36.785, kind: 'site', rank: 3, src: K('gyerip', 'record'), note: 'Record: the first road Silla cuts over the Sobaek range, in 156.' },
	{ name: 'Bamboo Pass', lon: 128.43, lat: 36.865, kind: 'site', rank: 3, src: K('jungnyeong', 'record'), note: 'Record: Jungnyeong, opened in 158, Silla\u2019s road north to the Han.' },
	{ name: 'Autumn Wind Pass', lon: 127.997, lat: 36.217, kind: 'site', rank: 3, src: K('chupungnyeong', 'approximate'), note: 'Record: the low gap between Baekje and Silla, the armies\u2019 road to Gwansan.' },
	{ name: 'Gwansan Fortress', lon: 127.572, lat: 36.307, kind: 'battle', rank: 3, uncertain: true, src: K('gwansan', 'approximate'), note: 'Record: King Seong of Baekje is caught riding at night and beheaded here, 554.' },
	{ name: 'Gumdol Fortress', lon: 128.041, lat: 36.427, kind: 'fortress', rank: 3, t: 660, uncertain: true, src: K('geumdol', 'sheet'), note: 'Record: King Muyeol stops here in 660 and hands the field to his son and Yushin.' },
	{ name: 'Daeya', lon: 128.166, lat: 35.568, kind: 'fortress', rank: 2, t: 642, src: K('daeya', 'record'), note: 'Record: Silla\u2019s border fortress, lost to Baekje in 642; Chunchu\u2019s daughter dies in it.' },
	// Baekje
	{ name: 'Bear Fortress', lon: 127.1255, lat: 36.4645, kind: 'fortress', rank: 2, t: 660.6, src: K('ungjin', 'record'), note: 'Record: Ungjin, Baekje\u2019s capital 475 to 538; King Euija flees here when Sabi falls and is handed over.' },
	{ name: 'Tomb of King Muryeong', lon: 127.1123, lat: 36.4614, kind: 'holy', rank: 3, src: T('muryeongneung'), note: 'Record: King Muryeong\u2019s brick tomb at Ungjin, found unopened in 1971.' },
	{ name: 'Sabi', lon: 126.9131, lat: 36.2797, kind: 'capital', rank: 1, t: 660.6, src: K('sabi', 'record'), note: 'Record: Baekje\u2019s capital from 538, taken by Silla and Tang in 660. Canon: Euija seats forty-one of his sons in the Assembly here.' },
	{ name: 'Virtuous Flowers Cliff', lon: 126.9129, lat: 36.2913, kind: 'nature', rank: 3, t: 660.6, src: K('virtuous_flowers', 'record'), note: 'Record: Nakhwaam, the river cliff on Busosan. Tradition: the palace women leap from it when Sabi falls.' },
	{ name: 'Gudeurae', lon: 126.9058, lat: 36.2842, kind: 'port', rank: 3, src: K('gudeurae', 'record'), note: 'Record: the landing under Sabi\u2019s walls, where the ships of Yamato and the West tie up.' },
	{ name: 'Deer Rock', lon: 126.99, lat: 35.904, kind: 'site', rank: 3, t: 655, uncertain: true, src: K('deer_rock', 'sheet'), note: 'Canon: where Baekje\u2019s Great Clans sit and unseat kings, emptied in Euija\u2019s purge of 655.' },
	{ name: 'Iksan', lon: 127.0541, lat: 36.0126, kind: 'city', rank: 2, t: 641, src: K('iksan', 'record'), note: 'Record: King Mu\u2019s walled palace and the three courts of Mireuksa. Canon: Euija\u2019s own ground, away from the clans.' },
	{ name: 'Charcoal Pass', lon: 127.43, lat: 36.3, kind: 'site', rank: 2, t: 660.5, uncertain: true, src: K('tanhyeon', 'approximate'), note: 'Record: Baekje\u2019s eastern door, which the prisoner Seongchung begs them to hold; in 660 Silla walks through it unopposed. Its site is argued.' },
	{ name: 'Yellow Mountain', lon: 127.214, lat: 36.205, kind: 'battle', rank: 1, t: 660.5, uncertain: true, src: K('hwangsan_field', 'approximate'), note: 'Record: Hwangsanbeol, where Gyebek\u2019s five thousand win four fights and fall in the fifth to Kim Yushin, 660.' },
	{ name: 'White River shore', lon: 126.66, lat: 36.02, kind: 'battle', rank: 2, t: 660.5, uncertain: true, src: K('baekgang_shore', 'approximate'), note: 'Record: Su Dingfang lands his army on the Geum mudflats in 660; in 663 the Yamato fleet burns at the river\u2019s mouth.' },
	{ name: 'Final Ford', lon: 126.705, lat: 36.035, kind: 'battle', rank: 1, t: 676.9, uncertain: true, src: K('gibeolpo', 'approximate'), note: 'Record: Gibeolpo at the Geum\u2019s mouth, where Silla\u2019s fleet ends the war with Tang in 676.' },
	{ name: 'Imjon Fortress', lon: 126.84, lat: 36.66, kind: 'fortress', rank: 3, src: K('imjon', 'record'), note: 'Record: Heukchi Sangji rallies thirty thousand here within ten days of Sabi\u2019s fall.' },
	{ name: 'Juryu Fortress', lon: 126.67, lat: 35.75, kind: 'fortress', rank: 3, uncertain: true, src: K('juryu', 'approximate'), note: 'Record: seat of the Baekje restoration, 661 to 663, under Prince Pung.' },
	// Gaya
	{ name: 'Golden Gaya', lon: 128.875, lat: 35.232, kind: 'capital', rank: 2, t: 42, src: K('geumgwan', 'record'), note: 'Tradition: Suro hatches from a golden egg in AD 42. Record: the iron kingdom at Gimhae, yielded to Silla in 532.' },
	{ name: 'Turtle Peak', lon: 128.8771, lat: 35.2386, kind: 'holy', rank: 3, t: 42, src: H('gujibong'), note: 'Tradition: the hill where six golden eggs come down in a red cloth while the people sing.' },
	{ name: 'Great Gaya', lon: 128.2612, lat: 35.7286, kind: 'capital', rank: 2, src: T('jisandong'), note: 'Record: Goryeong, the last Gaya kingdom, taken by Silla and the young Hwarang Sadaham in 562; its hill of great tombs.' },
	{ name: 'Water Gaya', lon: 128.393, lat: 35.288, kind: 'realm', rank: 3, uncertain: true, src: K('ara', 'sheet'), note: 'Record: Ara Gaya at Haman, on the bend of the Nam river.' },
	{ name: 'Little Gaya', lon: 128.293, lat: 35.004, kind: 'realm', rank: 3, uncertain: true, src: K('sogaya', 'sheet'), note: 'Record: a Gaya state on a bay of the southern sea, trading with the islands.' },
	{ name: 'Star Gaya', lon: 128.279, lat: 35.923, kind: 'realm', rank: 3, uncertain: true, src: K('seongsan', 'sheet'), note: 'Record: Seongsan Gaya, nearest Silla of the Gaya states.' },
	{ name: 'Old Peace Gaya', lon: 128.161, lat: 36.541, kind: 'realm', rank: 3, uncertain: true, src: K('goryeonggaya', 'sheet'), note: 'Record: Goryeong Gaya far up the Nakdong (\u53e4\u5be7), not the town of Goryeong.' },
	// Tamla
	{ name: 'Mugun', lon: 126.52, lat: 33.513, kind: 'capital', rank: 2, uncertain: true, src: K('mugun', 'sheet'), note: 'Record: the seat of Tamla, which submits to Silla in 662. Canon: Gyebek\u2019s five years of exile here.' },
	{ name: 'Three Princes\u2019 Well', lon: 126.5293, lat: 33.5047, kind: 'holy', rank: 3, src: H('samseonghyeol'), note: 'Tradition: Go, Yang and Bu rise from the ground here to found Tamla.' },
	{ name: 'Mt. Halla', lon: 126.5331, lat: 33.3617, kind: 'holy', rank: 2, src: H('halla'), note: 'Tradition: the giantess Seolmundae piles it up from the sea. Canon: she is Sulmun, and the craters are where earth spilled from her apron.' },
	{ name: 'Sunrise Peak', lon: 126.9425, lat: 33.4581, kind: 'nature', rank: 3, src: H('ilchulbong'), note: 'Record: the crater at the east end of the island; the sun comes up out of the sea behind it.' },
	// Across the water
	{ name: 'Mountain Island', lon: 129.36, lat: 34.446, kind: 'realm', rank: 3, uncertain: true, src: K('tsushima', 'sheet'), note: 'Record: Tsushima, where Bak Jesang puts a Silla prince on a ship home and stays behind to die, 418.' },
	{ name: 'Tsukushi', lon: 130.4, lat: 33.6, kind: 'port', rank: 2, src: K('tsukushi', 'record'), note: 'Record: the East\u2019s harbour on the strait, where Yamato\u2019s fleets for Baekje load, 661 to 663.' },
	{ name: 'Dengzhou', lon: 120.75, lat: 37.81, kind: 'port', rank: 2, t: 648.5, src: K('dengzhou', 'record'), note: 'Record: the harbour at the tip of Shandong where Silla\u2019s envoys land for the road to Chang\u2019an.' },
	{ name: 'Chengshan', lon: 122.69, lat: 37.39, kind: 'port', rank: 3, t: 660, src: K('chengshan', 'record'), note: 'Record: the easternmost cape of Shandong, where Su Dingfang\u2019s fleet puts out in 660.' }
];

const at = (name: string): Pt => {
	const p = places.find((q) => q.name === name);
	if (!p) throw new Error(`samhan map: no place called ${name}`);
	return [p.lon, p.lat];
};

function journey(
	name: string,
	legs: (Pt | { name: string; t?: number; note?: string; is?: 'real' | 'invented' | 'guess' })[],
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
		const where = at(leg.name);
		points.push(where);
		stops.push({ name: leg.name, at: where, t: leg.t ?? p?.t, note: leg.note, is: leg.is ?? (p?.uncertain ? 'guess' : 'real'), src: p?.src });
	}
	return { name, points, stops, ...extra };
}

const jumong = journey(
	'Jumong\u2019s flight, and Onjo\u2019s road south',
	[
		{ name: 'Northern Buyeo', t: -37, note: 'Tradition: hunted by the king\u2019s sons, Jumong flees south with three friends; fish and turtles bridge the river for him.' },
		[126.0, 42.9],
		[125.6, 42.0],
		{ name: 'Five Maidens Mountain', note: 'Tradition: he founds his kingdom by the river and takes the Pine Kingdom.' },
		[125.3, 40.6],
		[125.5, 39.7],
		[126.2, 38.6],
		[126.8, 37.9],
		{ name: 'Wirye', note: 'Tradition: when Jumong\u2019s first son comes from the north, Onjo goes south with ten ministers and founds Baekje on the Han.' },
		{ name: 'Michuhol', note: 'Tradition: his brother Biryu settles the salt marsh by the sea instead, and fails.' }
	],
	{
		note: 'The founding roads of Goguryeo and Baekje, as the old chronicles tell them.',
		reading: 'Tradition, not record: the line between the founding places is a sketch, after the kingdom repo\u2019s map.',
		dashed: true
	}
);

const chunchu = journey(
	'Chunchu\u2019s sea road to the West',
	[
		{ name: 'Surabol', t: 648.5, note: 'Record: after Daeya, and refused at Pyongyang, Kim Chunchu goes to Tang to ask for an army.' },
		[128.6, 36.1],
		[127.6, 36.9],
		{ name: 'Danghang Fortress', note: 'Record: Silla\u2019s one harbour on the western sea.' },
		[126.45, 37.22],
		{ name: 'Dukmul Island', t: 648.5 },
		[125.2, 37.45],
		[123.6, 37.7],
		[122.2, 37.75],
		{ name: 'Dengzhou', note: 'Record: he lands in Shandong and goes on to Chang\u2019an, where Taizong agrees to the alliance that ends Baekje and Goguryeo.' }
	],
	{ note: 'Record, 648: the embassy that makes the Silla and Tang alliance. The sea line follows the kingdom repo\u2019s Silla to Tang road.' }
);

const fall660 = journey(
	'The fall of Baekje, 660',
	[
		{ name: 'Chengshan', note: 'Record: Su Dingfang\u2019s fleet puts out from Shandong.' },
		[124.0, 37.3],
		{ name: 'Dukmul Island', note: 'Record: the Tang fleet meets Silla\u2019s crown prince.' },
		[126.0, 36.7],
		[126.4, 36.2],
		{ name: 'White River shore', note: 'Record: the Tang army lands on the mudflats at the Geum\u2019s mouth.' },
		[126.8, 36.15],
		{ name: 'Sabi', note: 'Record: Sabi falls on the thirteenth day of the seventh month.' },
		{ name: 'Bear Fortress', note: 'Record: Euija flees to Ungjin and is handed over within days.' }
	],
	{ note: 'Record: the Tang sea road to Sabi in 660, after the kingdom repo\u2019s sea roads.' }
);

const silla660 = journey(
	'Silla\u2019s march west, 660',
	[
		{ name: 'Surabol', t: 660, note: 'Record: Muyeol and Yushin march out with fifty thousand.' },
		[128.6, 36.1],
		{ name: 'Gumdol Fortress', note: 'Record: the king stays here and gives the field to his son and Yushin.' },
		[127.75, 36.3],
		{ name: 'Charcoal Pass', note: 'Record: through Baekje\u2019s eastern door, unguarded.' },
		{ name: 'Yellow Mountain', note: 'Record: Gyebek\u2019s last stand; Gwanchang rides in alone and is sent back headless.' },
		[127.05, 36.25],
		{ name: 'Sabi', note: 'Record: Silla meets the Tang army under the walls.' }
	],
	{ note: 'Record: the land road from Surabol to Sabi, by the kingdom repo\u2019s passes.' }
);

export const world: World = {
	title: 'The world under heaven, and the land of Samhan',
	caption:
		'A Korean world map of the 1600s: a round earth with the Middle Kingdom at its heart, ringed by sea, an outer ring of lands from old myth, and sacred trees where the sun and moon rise and set. The map below is the chronicle\u2019s own Samhan, with its names, from Taebek to the island of Tamla.',
	image: {
		src: '/arc/worlds/samhan.webp',
		alt: 'A round hand-coloured map inside an octagon: a central continent with mountains and rivers, an inner blue sea dotted with island countries on red and black name tags, an outer ring of land, and two tall trees at east and west.',
		credit: 'Cheonhado (Map of all under heaven), Korean, Yeungnam University',
		made: 'the 1600s, Joseon; long after the Three Kingdoms'
	},
	geo: {
		box: [119.6, 32.9, 131.4, 44.3],
		credit: 'Places, names and points from the kingdom repo\u2019s own map',
		places,
		routes: [jumong, chunchu, fall660, silla660],
		regions: [
			{ name: 'Goguryeo', lon: 126.4, lat: 40.6 },
			{ name: 'Baekje', lon: 127.0, lat: 35.95 },
			{ name: 'Silla', lon: 128.75, lat: 36.3 },
			{ name: 'Gaya', lon: 128.45, lat: 35.45 },
			{ name: 'Tamla', lon: 126.55, lat: 33.25 },
			{ name: 'Buyeo', lon: 125.6, lat: 43.4 },
			{ name: 'Malgal', lon: 129.0, lat: 43.6 },
			{ name: 'The West (Tang)', lon: 120.4, lat: 40.6 },
			{ name: 'The East (Yamato)', lon: 130.9, lat: 33.3 },
			{ name: 'Liaodong', lon: 122.9, lat: 41.75 }
		],
		features: {
			water: [
				{ name: 'Yellow Sea', kind: 'sea', at: [124.0, 36.0], rank: 1 },
				{ name: 'East Sea', kind: 'sea', at: [130.4, 39.0], rank: 1 },
				{ name: 'Bohai', kind: 'sea', at: [120.6, 39.2], rank: 2 },
				{ name: 'Korea Strait', kind: 'strait', at: [129.6, 34.2], rank: 2 },
				{ name: 'Liao', kind: 'river', at: [122.55, 41.45], angle: -70, rank: 2 },
				{ name: 'Amnok', kind: 'river', at: [124.9, 40.35], angle: -40, rank: 1 },
				{ name: 'Duman', kind: 'river', at: [129.6, 42.6], angle: -35, rank: 2 },
				{ name: 'Paesu', kind: 'river', at: [126.1, 39.3], angle: -40, rank: 2 },
				{ name: 'Imjin', kind: 'river', at: [127.0, 38.1], angle: -45, rank: 3 },
				{ name: 'Hangaram', kind: 'river', at: [127.45, 37.45], angle: 15, rank: 2 },
				{ name: 'White River', kind: 'river', at: [127.05, 36.42], angle: -30, rank: 2 },
				{ name: 'Nakdong', kind: 'river', at: [128.35, 35.85], angle: 80, rank: 2 },
				{ name: 'Heaven Lake', kind: 'lake', at: [128.0567, 41.9917], rank: 3 }
			],
			ranges: [
				{ name: 'Great Spine', rank: 1, points: [[128.15, 38.9], [128.45, 38.2], [128.62, 37.62], [128.85, 37.1], [129.05, 36.5]] },
				{ name: 'Sobaek Range', rank: 2, points: [[128.5, 36.9], [128.05, 36.55], [127.85, 36.1], [127.7, 35.55], [127.73, 35.34]] },
				{ name: 'Nangnim Range', rank: 2, points: [[126.6, 40.85], [126.85, 40.25], [127.0, 39.6]] },
				{ name: 'Gaema Plateau', rank: 3, hills: true, points: [[127.5, 41.2], [127.95, 40.95], [128.3, 40.6]] },
				{ name: 'Taebek Range', rank: 3, points: [[127.4, 42.4], [128.08, 42.0], [128.7, 41.6]] }
			],
			biomes: [
				{
					kind: 'forest',
					name: 'Sea of Trees',
					rank: 3,
					points: [
						[127.65, 41.85],
						[127.75, 42.1],
						[128.0, 42.2],
						[128.3, 42.1],
						[128.35, 41.85],
						[128.25, 41.6],
						[128.0, 41.5],
						[127.75, 41.6]
					]
				},
				{
					kind: 'marsh',
					name: 'Liao marsh',
					rank: 3,
					points: [
						[122.3, 41.7],
						[122.75, 41.75],
						[122.85, 41.35],
						[122.7, 41.05],
						[122.35, 41.1],
						[122.2, 41.4]
					]
				}
			],
			lines: [
				{
					name: 'The Western Wall',
					kind: 'wall',
					rank: 2,
					points: [
						[124.82, 43.48],
						[124.35, 42.95],
						[124.02, 42.45],
						[123.92, 41.88],
						[123.62, 41.72],
						[123.39, 41.4],
						[123.17, 41.27],
						[122.86, 40.75],
						[122.43, 40.38],
						[122.18, 39.82],
						[121.98, 39.1]
					]
				}
			]
		}
	}
};
