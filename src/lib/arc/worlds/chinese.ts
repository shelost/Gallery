import type { World } from './index';

/*
 * Chinese myth on real ground, framed to hold both roads west: China, the
 * Tarim, Bactria and the Ganges plain. Coordinates of real places are from
 * Wikipedia (checked December 2026), named on each place.
 *
 * Journey to the West: chapter numbers and the order of episodes are from the
 * Chinese text on Wikisource (Xiyou ji, chapter titles and chs. 13\u201314).
 * The novel names few real places: Chang\u2019an, the Famen Temple, Gongzhou
 * and the Hezhou garrison (ch. 13, \u201cthe border\u201d), the Flaming
 * Mountains (ch. 59), Anathapindika\u2019s garden of Shravasti (ch. 93) and
 * Vulture Peak (ch. 98). Everything else is invented and gives no position,
 * so those stops are spaced in chapter order along a plausible road between
 * the real ones. The novel\u2019s geography does not scale: the Flaming
 * Mountains come at chapter 59, only a fifth of the real way to India, so
 * the stops before them crowd together. The Flowing Sand River is placed on
 * the desert east of Hami that the Life of Xuanzang calls the old \u201csand
 * river\u201d (a traditional identification, marked as a guess).
 *
 * Xuanzang\u2019s real route (629\u2013645) follows the Wikipedia article on
 * him; the line between halts is a sketch, and the Tang Jade Gate north of
 * Guazhou has no checked position, so it is named in a note, not marked.
 *
 * t values follow src/lib/arc/universes/chinese.ts: the journey runs 9 to 10,
 * with the monk freeing Monkey at 9.05 (ch. 14), the White Bone Demon at 9.3
 * (ch. 27), the Womanland at 9.5 (ch. 54), the Flaming Mountains at 9.6
 * (ch. 59\u201361), the jade rabbit at 9.9 (ch. 95) and the return at 9.95;
 * chapters between are interpolated.
 */
const W = (title: string) => `Wikipedia: ${title}`;
const XY = (ch: string) => `Xiyou ji ${ch}, Chinese text on Wikisource`;

export const world: World = {
	title: 'The Map of the Tracks of Yu',
	caption:
		'The world Yu the Great made when he tamed the flood, cut on a stone in 1136 on a grid of squares a hundred li wide; this is a rubbing. The map adds the myths\u2019 places and two roads west: the novel\u2019s, whose invented stops are spaced along a plausible road between the few real places it names, and Xuanzang\u2019s real one of 629 to 645.',
	image: {
		src: '/arc/worlds/chinese.webp',
		alt: 'A dark stone rubbing covered in a fine grid of squares, with white river lines winding across it: the Yellow River looping north and the Yangtze running east to the coast, and small characters for places.',
		credit: 'Yu ji tu (Map of the Tracks of Yu), stone of 1136 in the Forest of Stone Steles, Xi\u2019an; rubbing in the Library of Congress',
		made: 'carved 1136; the rubbing is modern'
	},
	geo: {
		box: [62, 21, 125, 46],
		period: 'Lop Nur, still a lake when Xuanzang passed, is dry today; its outline here is approximate.',
		places: [
			// The sage kings and the flood
			{ name: 'Mount Tai', lon: 117.108, lat: 36.256, kind: 'holy', rank: 2, t: 3.5, src: W('Mount Tai'), note: 'The eastern peak, Pangu\u2019s head in one telling; kings climb it to report to Heaven.' },
			{ name: 'Mount Song', lon: 112.935, lat: 34.472, kind: 'holy', rank: 3, t: 5.6, src: W('Mount Song'), note: 'The central peak; Yu\u2019s wife turns to stone at its foot.' },
			{ name: 'Mount Hua', lon: 110.083, lat: 34.483, kind: 'holy', rank: 3, t: 3.5, src: W('Mount Hua'), note: 'The western peak, home of immortals.' },
			{ name: 'Huaiyang', lon: 114.85, lat: 33.733, kind: 'holy', rank: 3, t: 1.5, src: W('Huaiyang, Zhoukou'), note: 'The old Chen, where Fuxi is said to be buried.' },
			{ name: 'Lishan', lon: 109.21, lat: 34.359, kind: 'holy', rank: 3, t: 1.7, uncertain: true, src: W('Mount Li'), note: 'Nüwa is said to have patched the sky with stones she melted here; one local tradition of several.' },
			{ name: 'Zhuolu', lon: 115.217, lat: 40.367, kind: 'battle', rank: 2, t: 3.6, src: W('Zhuolu County'), note: 'The Yellow Emperor defeats Chiyou in fog and storm.' },
			{ name: 'Banquan', lon: 115.5, lat: 40.4, kind: 'battle', rank: 3, t: 3.4, uncertain: true, src: W('Battle of Banquan'), note: 'The Yellow Emperor\u2019s battle with the Flame Emperor; placed near Zhuolu, but where it was is disputed.' },
			{ name: 'Pingyang', lon: 111.519, lat: 36.088, kind: 'capital', rank: 3, t: 4.5, src: W('Linfen'), note: 'Yao\u2019s capital (Linfen), under the ten suns that Yi shot down.' },
			{ name: 'Dragon Gate', lon: 110.6, lat: 35.66, kind: 'nature', rank: 2, t: 5.4, src: `${W('Hejin')}; ${W('Hancheng')}`, note: 'Longmen gorge on the Yellow River, between Hejin and Hancheng, cut by Yu to let the flood through; carp that leap it become dragons.' },
			{ name: 'Kuaiji', lon: 120.608, lat: 29.947, kind: 'holy', rank: 2, t: 5.9, src: W('Mount Xianglu'), note: 'Yu gathers the lords on this mountain by Shaoxing and is buried at its foot.' },
			{ name: 'Yangcheng', lon: 113.025, lat: 34.455, kind: 'capital', rank: 3, t: 6.1, uncertain: true, src: W('Dengfeng'), note: 'Yu\u2019s capital in the old books, near Dengfeng; the exact site is argued over.' },
			{ name: 'Erlitou', lon: 112.69, lat: 34.693, kind: 'ruin', rank: 3, t: 6.3, src: W('Erlitou'), note: 'A great bronze-age city that many take for the Xia.' },
			// The fall of Shang
			{ name: 'Yin (Anyang)', lon: 114.319, lat: 36.123, kind: 'capital', rank: 2, t: 6.8, src: W('Yinxu'), note: 'The Shang capital, where the oracle bones were found.' },
			{ name: 'Zhaoge', lon: 114.2, lat: 35.61, kind: 'capital', rank: 3, t: 7.6, src: W('Qi County, Hebi'), note: 'King Zhou of Shang\u2019s city of wine pools and meat forests (Qi County); he burns himself here.' },
			{ name: 'Muye', lon: 113.909, lat: 35.315, kind: 'battle', rank: 2, t: 7.8, src: W('Muye, Xinxiang'), note: 'King Wu of Zhou breaks the Shang army (1046 BC), the battle of the Investiture of the Gods.' },
			{ name: 'Qishan', lon: 107.7, lat: 34.411, kind: 'town', rank: 3, t: 7.3, src: W('Qishan County'), note: 'The Zhou homeland at the foot of Mount Qi.' },
			// Monkey, and the edges of the world
			{ name: 'Chang\u2019an', lon: 108.942, lat: 34.261, kind: 'capital', rank: 1, t: 9.0, src: W('Xi\u2019an'), note: 'The Tang capital, from which Tripitaka sets out west and to which he brings the scriptures.' },
			{ name: 'Flower Fruit Mountain', lon: 119.288, lat: 34.654, kind: 'nature', rank: 2, t: 8.05, uncertain: true, src: W('Mount Huaguo'), note: 'Monkey is born from a stone here; tradition places it at Yuntai by Lianyungang.' },
			{ name: 'Penglai', lon: 120.733, lat: 37.817, kind: 'holy', rank: 2, t: 8.5, uncertain: true, src: W('Penglai, Yantai'), note: 'The isle of immortals in the eastern sea; the town on the shore took its name.' },
			{ name: 'Kunlun', lon: 84, lat: 36, kind: 'holy', rank: 2, t: 4.55, uncertain: true, src: W('Kunlun Mountains'), note: 'The mountain of the gods and a ladder to heaven, home of the Queen Mother of the West; myth gives it no fixed place, and the real range took its name.' },
			{ name: 'Jade Pool (Tianchi)', lon: 88.132, lat: 43.886, kind: 'nature', rank: 3, t: 8.5, uncertain: true, src: W('Heavenly Lake of Tian Shan'), note: 'The lake in the Tianshan was called Yaochi, the Queen Mother\u2019s Jade Pool, until 1783; one place the legend was set.' },
			{ name: 'Duguang and the Jianmu tree', lon: 104.2, lat: 30.993, kind: 'holy', rank: 3, t: 0.9, uncertain: true, src: W('Sanxingdui'), note: 'The Shanhaijing puts the Jianmu, a tree gods climb between heaven and earth, on the Duguang plain, often taken for the Chengdu plain; Sanxingdui\u2019s bronze trees are read as it.' }
		],
		routes: [
			{
				name: 'Journey to the West (the novel)',
				note: 'In chapter order. Only the real places are where the novel puts them; the invented stops are spaced along a plausible road between them, not placed by the text.',
				points: [
					[108.942, 34.261], [107.905, 34.44], [104.65, 35.083], [103.242, 35.605], [102.9, 36.6], [102.3, 37.5], [101.4, 38.2], [100.4, 38.8], [99.3, 39.3], [98.2, 39.8],
					[95.0, 41.2], [94.4, 41.8], [93.9, 42.3], [93.3, 42.6], [92.8, 42.85], [92.3, 43.05], [91.8, 43.15], [91.3, 43.15], [90.85, 43.05], [90.45, 42.95], [90.05, 42.8], [89.633, 42.883],
					[86.6, 42.0], [84.6, 41.8], [82.9, 41.6], [81.4, 41.4], [78.5, 40.4], [76.0, 39.4], [75.0, 37.6], [71.8, 36.4], [71.0, 34.3], [74.5, 31.0], [77.0, 28.6], [82.04, 27.509], [83.2, 26.7], [85.446, 25.002]
				],
				stops: [
					{ name: 'Chang\u2019an', at: [108.942, 34.261], t: 9.0, is: 'real', src: `${XY('ch. 13')}; ${W('Xi\u2019an')}`, note: 'Ch. 12\u201313: the emperor sends the monk west for the scriptures.' },
					{ name: 'Famen Temple', at: [107.905, 34.44], t: 9.01, is: 'real', src: `${XY('ch. 13')}; ${W('Famen Temple')}`, note: 'Ch. 13: an early halt, where the monks talk of the dangers ahead.' },
					{ name: 'Gongzhou', at: [104.65, 35.083], t: 9.02, is: 'real', src: `${XY('ch. 13')}; ${W('Longxi County')}`, note: 'Ch. 13: the town officials lodge him (today\u2019s Longxi).' },
					{ name: 'Hezhou garrison', at: [103.242, 35.605], t: 9.03, is: 'real', src: `${XY('ch. 13')}; ${W('Linxia City')}`, note: 'Ch. 13: the Tang frontier (today\u2019s Linxia); he leaves the border before dawn.' },
					{ name: 'Double Fork Ridge', at: [102.9, 36.6], t: 9.04, is: 'invented', src: XY('ch. 13'), note: 'Ch. 13: tiger and bear demons eat his two servants; the hunter Liu Boqin takes him in.' },
					{ name: 'Two Frontier Mountain', at: [102.3, 37.5], t: 9.05, is: 'invented', src: XY('chs. 13\u201314'), note: 'Ch. 14: the old Mountain of Five Phases, east half Tang, west half Tatar; he frees Monkey from under it.' },
					{ name: 'Eagle Grief Stream', at: [101.4, 38.2], t: 9.07, is: 'invented', src: XY('ch. 15'), note: 'Ch. 15: at Serpent Coil Mountain a dragon eats the horse and is made the horse.' },
					{ name: 'Black Wind Mountain', at: [100.4, 38.8], t: 9.1, is: 'invented', src: XY('chs. 16\u201317'), note: 'Ch. 16\u201317: the abbot of Guanyin Monastery burns it for the monk\u2019s robe, and the Black Bear spirit steals it.' },
					{ name: 'Gao Village', at: [99.3, 39.3], t: 9.14, is: 'invented', src: XY('chs. 18\u201319'), note: 'Ch. 18\u201319: Pigsy, the pig-faced son-in-law, joins. The novel says it is in Wusi Zang, the old name of central Tibet, but sets it on this road.' },
					{ name: 'Yellow Wind Ridge', at: [98.2, 39.8], t: 9.17, is: 'invented', src: XY('chs. 20\u201321'), note: 'Ch. 20\u201321: a yellow-furred marten blinds Monkey with a sand wind until the bodhisattva Lingji binds him.' },
					{ name: 'Flowing Sand River', at: [95.0, 41.2], t: 9.2, is: 'guess', src: `${XY('ch. 22')}; Life of Xuanzang (Da Ci\u2019en si sanzang fashi zhuan); ${W('Moving Sands')}`, note: 'Ch. 22: Sha Wujing joins at a river eight hundred li wide. Tradition links it to the Moheyan desert east of Hami, which the Life of Xuanzang says was anciently called the sand river.' },
					{ name: 'Wuzhuang Temple', at: [94.4, 41.8], t: 9.26, is: 'invented', src: XY('chs. 24\u201326'), note: 'Ch. 24\u201326: on Longevity Mountain Monkey steals the ginseng fruit and knocks down the tree.' },
					{ name: 'White Tiger Ridge', at: [93.9, 42.3], t: 9.3, is: 'invented', src: XY('ch. 27'), note: 'Ch. 27: the White Bone Demon comes three times in disguise; the monk drives Monkey away for killing her.' },
					{ name: 'Precious Image Kingdom', at: [93.3, 42.6], t: 9.32, is: 'invented', src: XY('chs. 28\u201331'), note: 'Ch. 28\u201331: the Yellow Robe demon of Bowl Mountain turns the monk into a tiger; Pigsy fetches Monkey back.' },
					{ name: 'Lotus Flower Cave', at: [92.8, 42.85], t: 9.35, is: 'invented', src: XY('chs. 32\u201335'), note: 'Ch. 32\u201335: on Level Top Mountain the Golden and Silver Horned Kings try to seal Monkey in a gourd.' },
					{ name: 'Black Rooster Kingdom', at: [92.3, 43.05], t: 9.38, is: 'invented', src: XY('chs. 36\u201339'), note: 'Ch. 36\u201339: a drowned king\u2019s ghost asks for help; a lion spirit has taken his throne.' },
					{ name: 'Fire Cloud Cave', at: [91.8, 43.15], t: 9.4, is: 'invented', src: XY('chs. 40\u201342'), note: 'Ch. 40\u201342: Red Boy, the Bull Demon King\u2019s son, burns Monkey with samadhi fire until Guanyin takes him.' },
					{ name: 'Cart Slow Kingdom', at: [91.3, 43.15], t: 9.43, is: 'invented', src: XY('chs. 44\u201346'), note: 'Ch. 44\u201346: Tiger, Deer and Antelope Immortals enslave the monks; Monkey beats them at rain-making and worse.' },
					{ name: 'Heaven-reaching River', at: [90.85, 43.05], t: 9.46, is: 'invented', src: XY('chs. 47\u201349'), note: 'Ch. 47\u201349: a goldfish spirit eats village children, freezes the river and drags the monk under; a white turtle ferries them over. The real Tongtian in Qinghai is named after it.' },
					{ name: 'Golden Helmet Mountain', at: [90.45, 42.95], t: 9.48, is: 'invented', src: XY('chs. 50\u201352'), note: 'Ch. 50\u201352: a rhinoceros, Laozi\u2019s runaway ox, snatches every weapon with a steel ring.' },
					{ name: 'Womanland of Western Liang', at: [90.05, 42.8], t: 9.5, is: 'invented', src: XY('chs. 53\u201354'), note: 'Ch. 53\u201354: the pilgrims drink from a river that makes men pregnant; the queen offers the monk her throne and her hand.' },
					{ name: 'Flaming Mountains', at: [89.633, 42.883], t: 9.6, is: 'real', src: `${XY('chs. 59\u201361')}; ${W('Flaming Mountains')}`, note: 'Ch. 59\u201361: eight hundred li of fire; Monkey must win Princess Iron Fan\u2019s palm fan three times. The novel names them and tradition sets them by Turpan.' },
					{ name: 'Sacrifice Kingdom', at: [86.6, 42.0], t: 9.62, is: 'invented', src: XY('chs. 62\u201363'), note: 'Ch. 62\u201363: a dragon and the Nine-Headed beast steal a pagoda\u2019s relic, and its monks are blamed.' },
					{ name: 'Little Thunderclap Monastery', at: [84.6, 41.8], t: 9.65, is: 'invented', src: XY('chs. 65\u201366'), note: 'Ch. 65\u201366: Yellow Brows, Maitreya\u2019s servant boy, fakes Vulture Peak and traps Monkey under cymbals.' },
					{ name: 'Scarlet Purple Kingdom', at: [82.9, 41.6], t: 9.68, is: 'invented', src: XY('chs. 68\u201371'), note: 'Ch. 68\u201371: Monkey cures the sick king and wins back his queen from Guanyin\u2019s golden-haired mount.' },
					{ name: 'Spider Silk Cave', at: [81.4, 41.4], t: 9.71, is: 'invented', src: XY('chs. 72\u201373'), note: 'Ch. 72\u201373: seven spider women bathe and bind the monk; their brother of the Yellow Flower Temple poisons the rest.' },
					{ name: 'Lion Camel Ridge', at: [78.5, 40.4], t: 9.73, is: 'invented', src: XY('chs. 74\u201377'), note: 'Ch. 74\u201377: a lion, an elephant and the great Peng bird, who have eaten a whole kingdom; the Buddha himself comes.' },
					{ name: 'Bhiksu Kingdom', at: [76.0, 39.4], t: 9.76, is: 'invented', src: XY('chs. 78\u201379'), note: 'Ch. 78\u201379: a white deer spirit tells the king to take the hearts of 1,111 boys; Monkey hides them.' },
					{ name: 'Bottomless Pit', at: [75.0, 37.6], t: 9.78, is: 'invented', src: XY('chs. 80\u201383'), note: 'Ch. 80\u201383: a white mouse spirit carries the monk down a hole to marry him.' },
					{ name: 'Dharma-Destroying Kingdom', at: [71.8, 36.4], t: 9.81, is: 'invented', src: XY('chs. 84\u201385'), note: 'Ch. 84\u201385: a king who has vowed to kill ten thousand monks wakes with his whole court shaved, and renames it Dharma-Respecting.' },
					{ name: 'Phoenix-Immortal Prefecture', at: [71.0, 34.3], t: 9.83, is: 'invented', src: XY('ch. 87'), note: 'Ch. 87: a prefecture of India in years of drought, because its governor kicked over Heaven\u2019s offering.' },
					{ name: 'Jade Flower Prefecture', at: [74.5, 31.0], t: 9.85, is: 'invented', src: XY('chs. 88\u201390'), note: 'Ch. 88\u201390: Monkey, Pigsy and Sha take the prince\u2019s sons as pupils; a lion spirit steals their weapons.' },
					{ name: 'Gold Level Prefecture', at: [77.0, 28.6], t: 9.87, is: 'invented', src: XY('chs. 91\u201392'), note: 'Ch. 91\u201392: at the lantern festival three rhinoceros spirits posing as Buddhas carry off the monk.' },
					{ name: 'Jetavana', at: [82.04, 27.509], t: 9.88, is: 'real', src: `${XY('ch. 93')}; ${W('Jetavana')}`, note: 'Ch. 93: the Bujin monastery stands, the novel says, on Anathapindika\u2019s garden of Shravasti, where a captive princess weeps.' },
					{ name: 'Kingdom of India', at: [83.2, 26.7], t: 9.89, is: 'invented', src: XY('chs. 93\u201395'), note: 'Ch. 93\u201395: the jade rabbit from the moon, posing as the princess, picks the monk as her husband by a thrown ball.' },
					{ name: 'Vulture Peak', at: [85.446, 25.002], t: 9.93, is: 'real', src: `${XY('ch. 98')}; ${W('Vulture Peak')}`, note: 'Ch. 98: the Buddha\u2019s mountain, Lingshan, the Chinese name of Gridhrakuta at Rajgir; the monk sheds his mortal body and receives the scriptures.' }
				]
			},
			{
				name: 'The way home (the novel)',
				dashed: true,
				note: 'The pilgrims fly home on a cloud; one ordeal is missing from the eighty-one, so they are dropped at the river.',
				points: [[85.446, 25.002], [90.85, 43.05], [108.942, 34.261]],
				stops: [
					{ name: 'Heaven-reaching River', at: [90.85, 43.05], t: 9.94, is: 'invented', src: XY('ch. 99'), note: 'Ch. 99: the white turtle, angry the monk forgot his question for the Buddha, tips them in: the 81st ordeal.' },
					{ name: 'Chang\u2019an', at: [108.942, 34.261], t: 9.95, is: 'real', src: `${XY('ch. 100')}; ${W('Xi\u2019an')}`, note: 'Ch. 100: the scriptures reach the emperor, and the pilgrims are carried back to be made Buddhas.' }
				]
			},
			{
				name: 'Xuanzang\u2019s road (629\u2013645)',
				history: true,
				note: 'The real monk\u2019s journey, out by the Tianshan and home by Khotan; the line between halts is a sketch.',
				points: [
					[108.942, 34.261], [103.827, 36.061], [102.638, 37.929], [97.567, 39.833], [93.515, 42.819], [89.529, 42.853], [86.57, 42.06], [82.932, 41.716], [80.29, 41.185], [78.408, 41.408], [77.25, 42.15], [75.2, 42.805],
					[69.28, 41.311], [66.976, 39.655], [66.973, 38.211], [67.283, 37.217], [66.898, 36.758], [67.833, 34.825], [69.255, 34.94], [71.567, 34.014], [72.787, 33.746], [74.79, 34.09],
					[77.674, 27.492], [79.919, 27.056], [81.846, 25.436], [83.025, 25.378], [85.109, 26.014], [84.993, 24.695], [85.443, 25.137],
					[79.919, 27.056], [72.787, 33.746], [71.567, 34.014], [69.255, 34.94], [70.6, 36.9], [72.5, 37.0], [75.224, 37.773], [75.994, 39.468], [77.25, 38.42], [79.917, 37.117], [82.7, 37.1], [88.2, 39.0], [94.664, 40.141], [97.567, 39.833], [102.638, 37.929], [108.942, 34.261]
				],
				stops: [
					{ name: 'Chang\u2019an', at: [108.942, 34.261], is: 'real', src: W('Xuanzang'), note: '629: leaves the capital against the emperor\u2019s ban on travel west.' },
					{ name: 'Lanzhou', at: [103.827, 36.061], is: 'real', src: W('Lanzhou'), note: 'Crosses the Yellow River.' },
					{ name: 'Liangzhou', at: [102.638, 37.929], is: 'real', src: W('Wuwei, Gansu'), note: 'The governor orders him home; he goes on secretly.' },
					{ name: 'Guazhou', at: [97.567, 39.833], is: 'real', src: W('Guazhou County'), note: 'Slips past the Tang Jade Gate north of the town by night, alone.' },
					{ name: 'Hami', at: [93.515, 42.819], is: 'real', src: W('Hami'), note: 'Reached after the Moheyan desert, where he spills his water and nearly dies.' },
					{ name: 'Gaochang', at: [89.529, 42.853], is: 'real', src: W('Gaochang'), note: 'The king Qu Wentai keeps him for a month, then equips him for India.' },
					{ name: 'Kucha', at: [82.932, 41.716], is: 'real', src: W('Kucha'), note: 'Waits two months for the snow to clear from the passes.' },
					{ name: 'Aksu', at: [80.29, 41.185], is: 'real', src: W('Aksu City'), note: 'Baluka, the last town before the mountains.' },
					{ name: 'Bedel Pass', at: [78.408, 41.408], is: 'real', src: W('Bedel Pass'), note: 'Over the Tianshan on ice; many of his company die of cold.' },
					{ name: 'Issyk-Kul', at: [77.25, 42.417], is: 'real', src: W('Issyk-Kul'), note: 'Skirts the warm lake that never freezes.' },
					{ name: 'Suyab', at: [75.2, 42.805], is: 'real', src: W('Suyab'), note: 'Meets the Great Khan of the Western Turks, near Tokmok.' },
					{ name: 'Tashkent', at: [69.28, 41.311], is: 'real', src: W('Tashkent'), note: 'Chach, on the Syr Darya.' },
					{ name: 'Samarkand', at: [66.976, 39.655], is: 'real', src: W('Samarkand'), note: 'A city of fire-worshippers, where he is first turned away.' },
					{ name: 'Iron Gate', at: [66.973, 38.211], is: 'real', src: W('Iron Gate (Central Asia)'), note: 'The narrow pass between Sogdia and Bactria.' },
					{ name: 'Termez', at: [67.283, 37.217], is: 'real', src: W('Termez'), note: 'Crosses the Oxus into Tokharistan.' },
					{ name: 'Balkh', at: [66.898, 36.758], is: 'real', src: W('Balkh'), note: 'The old capital of Bactria, full of monasteries.' },
					{ name: 'Bamiyan', at: [67.833, 34.825], is: 'real', src: W('Bamyan'), note: 'Sees the great standing Buddhas in the cliff.' },
					{ name: 'Kapisa', at: [69.255, 34.94], is: 'real', src: W('Bagram'), note: 'Spends the summer retreat here (Bagram).' },
					{ name: 'Peshawar', at: [71.567, 34.014], is: 'real', src: W('Peshawar'), note: 'Purushapura, Kanishka\u2019s capital in Gandhara.' },
					{ name: 'Taxila', at: [72.787, 33.746], is: 'real', src: W('Taxila'), note: 'The old university town, then in decline.' },
					{ name: 'Kashmir', at: [74.79, 34.09], is: 'real', src: W('Srinagar'), note: 'Stays about two years, studying.' },
					{ name: 'Mathura', at: [77.674, 27.492], is: 'real', src: W('Mathura'), note: 'Down onto the Ganges plain.' },
					{ name: 'Kannauj', at: [79.919, 27.056], is: 'real', src: W('Kannauj'), note: 'Harsha\u2019s capital; on the way home he debates here before the king.' },
					{ name: 'Prayag', at: [81.846, 25.436], is: 'real', src: W('Prayagraj'), note: 'Where the Ganges and Yamuna meet.' },
					{ name: 'Sarnath', at: [83.025, 25.378], is: 'real', src: W('Sarnath'), note: 'The deer park of the Buddha\u2019s first sermon.' },
					{ name: 'Vaishali', at: [85.109, 26.014], is: 'real', src: W('Vaishali (ancient city)'), note: 'The city of the second council, already in ruins.' },
					{ name: 'Bodh Gaya', at: [84.993, 24.695], is: 'real', src: W('Bodh Gaya'), note: 'The tree of the Buddha\u2019s awakening.' },
					{ name: 'Nalanda', at: [85.443, 25.137], is: 'real', src: W('Nalanda mahavihara'), note: 'Studies under Shilabhadra, first from 637; Vulture Peak at Rajgir is a day\u2019s walk.' },
					{ name: 'Kashgar', at: [75.994, 39.468], is: 'real', src: W('Kashgar'), note: 'Home over the Pamirs, 644.' },
					{ name: 'Khotan', at: [79.917, 37.117], is: 'real', src: W('Hotan'), note: 'Waits for the emperor\u2019s pardon for leaving.' },
					{ name: 'Dunhuang', at: [94.664, 40.141], is: 'real', src: W('Dunhuang'), note: 'Back inside the Tang.' },
					{ name: 'Chang\u2019an', at: [108.942, 34.261], is: 'real', src: W('Xuanzang'), note: '645: returns with 657 texts and spends his last years translating them.' }
				]
			}
		],
		regions: [
			{ name: 'Tang China', lon: 106.5, lat: 30.5 },
			{ name: 'Ji province', lon: 114.0, lat: 38.8 },
			{ name: 'Yu province', lon: 112.8, lat: 33.4 },
			{ name: 'Yong province', lon: 106.8, lat: 36.0 },
			{ name: 'Yang province', lon: 119.2, lat: 31.4 },
			{ name: 'Jing province', lon: 112.0, lat: 30.4 },
			{ name: 'Qing province', lon: 118.6, lat: 36.9 },
			{ name: 'Western Regions', lon: 84.5, lat: 40.2 },
			{ name: 'Taklamakan', lon: 82.5, lat: 38.8 },
			{ name: 'Gobi', lon: 103.0, lat: 42.6 },
			{ name: 'Wusi Zang (Tibet)', lon: 89.0, lat: 31.5 },
			{ name: 'Sogdia', lon: 66.0, lat: 40.6 },
			{ name: 'Bactria', lon: 68.0, lat: 36.4 },
			{ name: 'Gandhara', lon: 71.8, lat: 34.6 },
			{ name: 'Tianzhu (India)', lon: 80.0, lat: 23.6 }
		],
		features: {
			water: [
				{ name: 'Eastern Sea', kind: 'sea', at: [123.3, 29.0], rank: 1 },
				{ name: 'Yellow Sea', kind: 'sea', at: [123.0, 35.5], rank: 2 },
				{ name: 'Bohai', kind: 'gulf', at: [120.0, 38.8], rank: 3 },
				{ name: 'Bay of Bengal', kind: 'bay', at: [88.5, 21.7], rank: 2 },
				{ name: 'Arabian Sea', kind: 'sea', at: [66.0, 22.0], rank: 2 },
				{ name: 'Yellow River', kind: 'river', at: [117.4, 37.6], angle: -20, rank: 1 },
				{ name: 'Yangtze', kind: 'river', at: [116.8, 30.1], angle: 20, rank: 1 },
				{ name: 'Wei', kind: 'river', at: [107.6, 34.55], rank: 3 },
				{ name: 'Ganges', kind: 'river', at: [83.9, 25.7], angle: -10, rank: 2 },
				{ name: 'Indus', kind: 'river', at: [70.8, 30.6], angle: 60, rank: 2 },
				{ name: 'Oxus', kind: 'river', at: [64.8, 39.2], angle: -40, rank: 3 },
				{ name: 'Tarim', kind: 'river', at: [84.0, 41.0], angle: -10, rank: 3 },
				{ name: 'Issyk-Kul', kind: 'lake', at: [77.25, 42.417], rank: 3 },
				{ name: 'Qinghai Lake', kind: 'lake', at: [100.133, 37.0], rank: 3 },
				{ name: 'Lop Nur', kind: 'lake', at: [90.583, 40.167], rank: 3 }
			],
			lakes: [
				{ name: 'Lop Nur', points: [[90.2, 40.55], [90.75, 40.6], [91.0, 40.2], [90.75, 39.8], [90.3, 39.85], [90.1, 40.2]] }
			],
			ranges: [
				{ name: 'Kunlun', rank: 1, points: [[75.5, 36.6], [78.5, 36.0], [81.5, 36.0], [84.0, 36.0], [87.0, 36.3], [90.0, 36.2], [93.0, 35.8], [96.0, 35.4], [99.0, 35.0]] },
				{ name: 'Tianshan', rank: 1, points: [[70.5, 41.8], [74.0, 41.3], [77.0, 41.8], [80.0, 42.3], [83.0, 43.0], [86.0, 43.4], [88.5, 43.6], [91.0, 43.3], [94.0, 43.1]] },
				{ name: 'Pamirs', rank: 2, points: [[73.5, 39.8], [74.5, 38.6], [73.8, 37.6], [72.5, 37.1]] },
				{ name: 'Hindu Kush', rank: 2, points: [[73.5, 36.4], [71.5, 36.0], [69.8, 35.5], [68.0, 35.0], [66.5, 34.7]] },
				{ name: 'Himalaya', rank: 1, points: [[73.5, 35.3], [76.0, 33.4], [79.0, 31.0], [81.5, 29.6], [84.0, 28.4], [87.0, 27.9], [89.5, 27.8], [92.0, 27.9], [95.0, 29.0]] },
				{ name: 'Qilian', rank: 3, points: [[95.0, 39.4], [97.5, 38.9], [100.0, 38.3], [102.5, 37.3]] },
				{ name: 'Qinling', rank: 2, points: [[104.5, 34.0], [106.5, 33.8], [108.5, 33.9], [110.5, 33.8], [112.0, 33.5]] },
				{ name: 'Taihang', rank: 3, points: [[114.0, 40.0], [113.8, 38.6], [113.6, 37.2], [113.3, 35.6]] }
			],
			biomes: [
				{ kind: 'desert', name: 'Flowing Sands (Moheyan desert)', rank: 2, points: [[93.6, 41.9], [95.5, 42.0], [96.8, 41.2], [96.5, 40.6], [95.0, 40.5], [93.8, 41.0]] }
			]
		}
	}
};
