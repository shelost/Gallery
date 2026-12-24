import type { Universe } from '../types';

/*
 * Chinese myth, from Pangu in the egg to the monkey made a Buddha, as the
 * written sources tell it. There is no single canon and no sacred book of
 * myth. The stories survive in pieces, scattered through works of history,
 * philosophy, geography and poetry written over two thousand years:
 *   Shanhaijing (Classic of Mountains and Seas), c. 4th c. BC to 1st c. AD
 *   Shujing (Book of Documents), the Yao, Shun and Yu chapters
 *   Chuci, Tianwen (Heavenly Questions), 4th to 3rd c. BC
 *   Huainanzi, presented to the Han court in 139 BC
 *   Sima Qian, Shiji (Records of the Grand Historian), c. 94 BC
 *   Ying Shao, Fengsu tongyi, c. 195 AD
 *   Xu Zheng, Sanwu liji, 3rd c. AD, the first to name Pangu
 *   Fengshen yanyi (Investiture of the Gods), a Ming novel, 1567 to 1619
 *   Journey to the West, a Ming novel, first printed 1592
 * The order in which the stories were written down is nearly the reverse of
 * the order they tell: the sage kings are in the oldest texts, Nüwa's mending
 * of the sky comes later, and Pangu, the very beginning, later still. Each age
 * note says which text it comes from and how late it is.
 *
 * Han and later historians turned many gods into early rulers, so the
 * Yellow Emperor, Yao, Shun and Yu sit at the head of Chinese history as
 * well as in myth. Traditional dates for them (the Xia from 2070 BC, the
 * Zhou conquest in 1046 BC) are modern reconstructions from later
 * chronologies, and no years are used here. t is a position in story order,
 * one unit per age:
 *   0–1  Pangu and the egg          5–6   Yu and the great flood
 *   1–2  Nüwa and Fuxi              6–7   Xia and Shang
 *   2–3  the Three Sovereigns       7–8   the fall of Shang
 *   3–4  the Yellow Emperor         8–9   Monkey and Heaven
 *   4–5  Yao and the ten suns       9–10  the journey west
 * The order of the first five follows the later histories (Sima Zhen\u2019s
 * Tang supplement to the Shiji puts the Three Sovereigns before the Five
 * Emperors). Monkey\u2019s havoc in Heaven has no date of its own; the novel
 * says he lay under the mountain five hundred years before the Tang monk
 * freed him, so it is placed after the Zhou, whose heroes (Nezha, Li Jing)
 * already serve in Heaven when he arrives. That last link is this page\u2019s.
 *
 * Journey to the West chapters follow Anthony C. Yu\u2019s translation;
 * Huainanzi chapters follow Major et al.
 */
const AGE_NAMES = [
	'Pangu and the egg',
	'Nüwa and Fuxi',
	'The Three Sovereigns',
	'The Yellow Emperor',
	'Yao and the ten suns',
	'Yu and the great flood',
	'Xia and Shang',
	'The fall of Shang',
	'Monkey and Heaven',
	'The journey west'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(9, Math.floor(t)))];

const JW = 'Journey to the West';

export const chinese: Universe = {
	id: 'chinese',
	name: 'Chinese mythology',
	kicker: 'From Pangu in the egg to the sage kings, the fall of Shang and the monkey\u2019s journey west',
	nature: 'Myth with no single canon: scattered tales of gods, culture heroes and sage kings, and two great novels of the fall of Shang and the journey west. They give order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#d9645a', deep: '#2a1210', glow: '#f2d58a' },
	mark: 'cloud',
	sources: {
		shanhaijing: { label: 'Shanhaijing (Classic of Mountains and Seas), trans. Anne Birrell (Penguin, 1999)', url: 'https://ctext.org/shan-hai-jing' },
		shujing: { label: 'Shujing (Book of Documents): Canon of Yao, Canon of Shun, Tribute of Yu', url: 'https://ctext.org/shang-shu' },
		tianwen: { label: 'Chuci: Tianwen (Heavenly Questions), trans. David Hawkes, The Songs of the South (Penguin, 1985)', url: 'https://ctext.org/chu-ci/tian-wen' },
		huainanzi: { label: 'The Huainanzi, trans. John S. Major et al. (Columbia, 2010)', url: 'https://ctext.org/huainanzi' },
		shiji: { label: 'Sima Qian, Shiji (Records of the Grand Historian), chs. 1\u20134', url: 'https://ctext.org/shiji' },
		mencius: { label: 'Mencius 3A4, 4B24, trans. D. C. Lau (Penguin, 1970)', url: 'https://ctext.org/mengzi' },
		fengsu: { label: 'Ying Shao, Fengsu tongyi (c. 195 AD), as quoted in Taiping yulan 78' },
		pangu: { label: 'Xu Zheng, Sanwu liji and Wuyun linian ji (3rd c. AD), as quoted in Yiwen leiju (624) and later encyclopedias', url: 'https://en.wikipedia.org/wiki/Pangu' },
		fengshen: { label: 'Fengshen yanyi (Investiture of the Gods), attrib. Xu Zhonglin or Lu Xixing (Ming, 1567\u20131619)', url: 'https://en.wikipedia.org/wiki/Investiture_of_the_Gods' },
		jttw: { label: 'Journey to the West (Xiyou ji, 1592), trans. Anthony C. Yu (Chicago, rev. ed. 2012)' },
		birrell: { label: 'Anne Birrell, Chinese Mythology: An Introduction (Johns Hopkins, 1993)' },
		yuhuang: { label: 'Encyclopedia of Religion, \u201cYuhuang\u201d', url: 'https://www.encyclopedia.com/environment/encyclopedias-almanacs-transcripts-and-maps/yuhuang' },
		screen: { label: 'Film, television and game credits' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'pangu', name: 'Pangu and the egg', start: 0, end: 1, span: 'Before heaven and earth', status: 'canon', src: 'pangu', note: 'Heaven and earth lie mixed like an egg. Pangu grows inside it for 18,000 years, pushing the clear sky up and the heavy earth down; when he dies his breath becomes wind, his eyes the sun and moon, his body the mountains.' },
		{ id: 'nuwa', name: 'Nüwa and Fuxi', start: 1, end: 2, span: 'The first people; the sky mended', status: 'canon', src: 'huainanzi', key: true, note: 'Nüwa shapes the first people from yellow earth. When the pillars of heaven break, she mends the sky with five-coloured stones and props it on a turtle’s legs. She and Fuxi are shown with their snake tails twined; in one telling they are brother and sister who marry to repeople the world.' },
		{ id: 'sovereigns', name: 'The Three Sovereigns', start: 2, end: 3, span: 'The culture bringers', status: 'canon', src: 'shiji', note: 'Fuxi gives nets and the eight trigrams; Shennong gives the plough, and tastes a hundred herbs, some of them poison. Who makes up the three differs: Nüwa, Suiren the fire maker or the Yellow Emperor can be one.' },
		{ id: 'yellow', name: 'The Yellow Emperor', start: 3, end: 4, span: 'The war with Chiyou', status: 'canon', src: 'shanhaijing', note: 'The Yellow Emperor defeats the Flame Emperor and then the rebel Chiyou. Chiyou calls up the Wind Earl and the Rain Master, and the Yellow Emperor sends down his daughter Ba, the drought, to stop the storm and win the battle of Zhuolu.' },
		{ id: 'yao', name: 'Yao and the ten suns', start: 4, end: 5, span: 'Yi and the ten suns', status: 'canon', src: 'huainanzi', note: 'Under the sage king Yao, ten suns rise together and scorch the crops; the archer Yi shoots down nine and kills the monsters plaguing the land. Yi gets the elixir of immortality from the Queen Mother of the West, and Chang’e takes it and flies to the moon. Yao passes the throne not to his son but to the worthy Shun.' },
		{ id: 'flood', name: 'Yu and the great flood', start: 5, end: 6, span: 'Gun, Yu and the nine provinces', status: 'canon', src: 'shujing', key: true, note: 'A flood reaches the sky. Gun steals the god’s swelling soil to dam it and is executed, and his son Yu is born from his body. Yu labours thirteen years, cutting channels instead of dams, and divides the land into nine provinces. Shun yields the throne to him.' },
		{ id: 'xia', name: 'Xia and Shang', start: 6, end: 7, span: 'The first dynasties', status: 'canon', src: 'shiji', note: 'Yu’s son Qi inherits, and rule passes in one family for the first time: the Xia. Its last king, Jie, is cruel, and Tang of Shang overthrows him with Heaven’s mandate.' },
		{ id: 'shang', name: 'The fall of Shang', start: 7, end: 8, span: 'King Zhou, Daji and the Zhou conquest', status: 'canon', src: 'fengshen', key: true, note: 'King Zhou of Shang, ruled by his consort Daji, loses the mandate, and King Wu of Zhou defeats him at Muye. It is also a war of immortals: Daji is a fox spirit sent by Nüwa, Jiang Ziya leads the Zhou, and the dead of both sides are made gods.' },
		{ id: 'monkey', name: 'Monkey and Heaven', start: 8, end: 9, span: 'The stone monkey\u2019s havoc', status: 'canon', src: 'jttw', note: 'A stone monkey is born on the Mountain of Flowers and Fruit, learns immortality and seventy-two transformations, and wrecks the Jade Emperor’s Heaven. The Buddha traps him under a mountain for five hundred years.' },
		{ id: 'journey', name: 'The journey west', start: 9, end: 10, span: 'Eighty-one ordeals', status: 'canon', src: 'jttw', key: true, note: 'Under the Tang emperor Taizong, the monk Xuanzang walks to India for the Buddhist scriptures with Monkey, Pigsy, Sha Wujing and a dragon turned horse, through eighty-one ordeals.' }
	],
	sagas: [
		{ id: 'emperors', name: 'The Five Emperors', start: 3, end: 6, status: 'canon', src: 'shiji' },
		{ id: 'fengshen', name: 'Investiture of the Gods', start: 7, end: 8, status: 'canon', src: 'fengshen' },
		{ id: 'xiyou', name: JW, start: 8, end: 10, status: 'canon', src: 'jttw' }
	],
	works: [
		// The early texts
		{ id: 'shujing', title: 'Shujing (Book of Documents): Yao, Shun and Yu', kind: 'book', start: 4, end: 7.95, released: -400, releasedLabel: 'c. 5th\u20133rd c. BC', releasedStatus: 'estimate', status: 'canon', src: 'shujing', note: 'The sage kings Yao, Shun and Yu and the first dynasties, in their speeches and records.' },
		{ id: 'shanhaijing', title: 'Shanhaijing (Classic of Mountains and Seas)', kind: 'book', start: 3, end: 6, released: -300, releasedLabel: 'c. 4th c. BC\u20131st c. AD', releasedStatus: 'estimate', status: 'canon', src: 'shanhaijing', note: 'A guide to mountains, seas and the strange gods and beasts in them.' },
		{ id: 'tianwen', title: 'Chuci, Tianwen (Heavenly Questions)', kind: 'poem', start: 0.5, end: 7.9, released: -300, releasedLabel: 'c. 4th\u20133rd c. BC', releasedStatus: 'estimate', status: 'canon', src: 'tianwen', note: 'More than 170 questions about the making of the world, Nüwa, Yi, Gun and Yu and the fall of dynasties, with no answers.' },
		{ id: 'huainanzi', title: 'Huainanzi', kind: 'book', start: 1.4, end: 5, released: -139, releasedLabel: '139 BC', status: 'canon', src: 'huainanzi', note: 'Nüwa mending the sky, Gonggong breaking the pillar, Yi and the ten suns, and Chang’e’s flight.' },
		{ id: 'shiji', title: 'Sima Qian, Shiji (Records of the Grand Historian)', kind: 'book', start: 3, end: 8, released: -91, releasedLabel: 'c. 91 BC', releasedStatus: 'estimate', status: 'canon', src: 'shiji', note: 'The Yellow Emperor, the sage kings and the first dynasties, told as history.' },
		{ id: 'fengsu', title: 'Ying Shao, Fengsu tongyi', kind: 'book', start: 1.1, end: 1.3, released: 195, releasedLabel: 'c. 195 AD', releasedStatus: 'estimate', status: 'canon', src: 'fengsu', note: 'Nüwa making people from yellow earth.' },
		{ id: 'sanwu', title: 'Xu Zheng, Sanwu liji', kind: 'book', start: 0, end: 1, released: 250, releasedLabel: '3rd c. AD', releasedStatus: 'estimate', status: 'canon', src: 'pangu', note: 'Pangu and the making of the world.' },

		// The Ming novels
		{ id: 'fengshen', title: 'Fengshen yanyi (Investiture of the Gods)', kind: 'book', start: 7, end: 8, released: 1600, releasedLabel: '1567\u20131619', releasedStatus: 'estimate', saga: 'fengshen', status: 'canon', src: 'fengshen', note: 'The Zhou conquest as a war between immortal sects, ending as Jiang Ziya names 365 of the dead as gods.' },
		{ id: 'xiyou', title: 'Journey to the West (Xiyou ji)', kind: 'book', start: 8, end: 10, released: 1592, status: 'canon', src: 'jttw', saga: 'xiyou', note: 'The stone monkey, his havoc in Heaven, and the pilgrimage to India and back.' },

		// Adaptations
		{ id: 'havoc', title: 'Havoc in Heaven', kind: 'film', start: 8.2, end: 8.75, released: 1961, releasedLabel: '1961, 1964 (two parts)', status: 'adaptation', src: 'screen', saga: 'xiyou', note: 'Monkey’s rebellion, ending with him triumphant instead of trapped.' },
		{ id: 'xiyou86', title: 'Journey to the West (CCTV)', kind: 'series', start: 8, end: 10, released: 1986, status: 'adaptation', src: 'screen', saga: 'xiyou' },
		{ id: 'nezha', title: 'Ne Zha', kind: 'film', start: 7.1, end: 7.3, released: 2019, status: 'adaptation', src: 'screen', saga: 'fengshen', note: 'A free retelling of Nezha’s birth and his fight with the Dragon King’s son.' },
		{ id: 'wukong', title: 'Black Myth: Wukong', kind: 'game', start: 9.95, end: 10, released: 2024, status: 'adaptation', src: 'screen', saga: 'xiyou', note: 'Game Science. Set after the journey, in the world of the novel.' }
	],
	characters: [
		{
			id: 'nuwa', name: 'Nüwa',
			blurb: 'The goddess who makes people out of earth and mends the broken sky. Later she is the power behind the fall of Shang.',
			points: [
				{ t: 1.15, f: 0.6, label: 'Shapes the first people from yellow earth', turn: true },
				{ t: 1.25, f: 0.3, label: 'Tired, drags a cord through mud; the drops become the poor and humble' },
				{ t: 1.5, f: -0.8, label: 'The pillars of heaven break; fire and flood sweep the earth' },
				{ t: 1.65, f: 0.8, label: 'Melts five-coloured stones to patch the sky, sets it on a turtle\u2019s legs', turn: true },
				{ t: 1.75, f: 0.6, label: 'Kills the black dragon and dams the flood with reed ash' },
				{ t: 7.02, f: -0.2, label: 'Insulted by a poem King Zhou writes in her temple, sends a fox spirit to ruin him', meet: 'temple', turn: true }
			]
		},
		{
			id: 'yi', name: 'Yi the archer', short: 'Yi',
			blurb: 'The archer who shoots down nine suns, loses the elixir of immortality to his wife, and dies by his pupil\u2019s hand.',
			points: [
				{ t: 4.2, f: 0.1, label: 'Sent down as ten suns rise together and burn the crops' },
				{ t: 4.3, f: 0.9, label: 'Shoots down nine of the ten suns', meet: 'suns', turn: true },
				{ t: 4.4, f: 0.7, label: 'Kills Chisel-Tooth, the Nine-Headed and the great boar for Yao' },
				{ t: 4.55, f: 0.6, label: 'Begs the elixir of immortality from the Queen Mother of the West', meet: 'elixir' },
				{ t: 4.65, f: -0.6, label: 'His wife takes the elixir and he stays mortal', meet: 'moon', turn: true },
				{ t: 4.85, f: -1, label: 'Killed by his pupil Feng Meng, with a club of peach wood', turn: true }
			]
		},
		{
			id: 'change', name: 'Chang\u2019e',
			blurb: 'Yi\u2019s wife, who takes the elixir and flies to the moon.',
			points: [
				{ t: 4.3, f: 0.3, label: 'Wife of the archer who saved the world', meet: 'suns' },
				{ t: 4.55, f: 0.3, label: 'Yi brings home the elixir', meet: 'elixir' },
				{ t: 4.65, f: 0.6, label: 'Takes the elixir and flies to the moon', meet: 'moon', turn: true },
				{ t: 4.7, f: -0.6, label: 'In one telling, turned into a toad there' },
				{ t: 8.45, f: -0.2, label: 'Heaven\u2019s Marshal Tianpeng flirts with her; he is banished and reborn as Pigsy' },
				{ t: 9.9, f: 0.5, label: 'The moon\u2019s lady and her maidens take back the jade rabbit who posed as a princess', meet: 'rabbit' }
			]
		},
		{
			id: 'yu', name: 'Yu the Great', short: 'Yu',
			blurb: 'The engineer king who drains the flood his father could not dam, and whose son founds the first dynasty.',
			points: [
				{ t: 5.15, f: -0.8, label: 'His father Gun is executed for stealing the swelling soil' },
				{ t: 5.2, f: -0.3, label: 'Born from Gun\u2019s body three years after his death', turn: true },
				{ t: 5.35, f: 0, label: 'Shun gives him the flood to master' },
				{ t: 5.5, f: -0.4, label: 'Passes his own door three times in thirteen years and never goes in' },
				{ t: 5.7, f: 0.6, label: 'Drains the waters to the sea and divides the nine provinces', turn: true },
				{ t: 5.9, f: 0.9, label: 'Shun yields the throne to him' },
				{ t: 6.1, f: 0.5, label: 'Dies at Kuaiji; his son Qi inherits, and the Xia begins' }
			]
		},
		{
			id: 'nezha', name: 'Nezha',
			blurb: 'The boy god born as a ball of flesh, who gives his body back to his father and is remade from lotus. He fights for the Zhou, then serves Heaven against Monkey.',
			points: [
				{ t: 7.1, f: 0.2, label: 'Born after three years and six months, as a ball of flesh, to the general Li Jing' },
				{ t: 7.13, f: 0.4, label: 'Kills Ao Bing, the Dragon King\u2019s third son, while bathing' },
				{ t: 7.16, f: -1, label: 'To save his parents, cuts away his flesh and bones and dies', turn: true },
				{ t: 7.22, f: 0.6, label: 'His master Taiyi Zhenren rebuilds him from lotus', turn: true },
				{ t: 7.28, f: 0.1, label: 'Hunts his father, until given a golden pagoda to keep him in check' },
				{ t: 7.6, f: 0.7, label: 'Fights for Jiang Ziya and the Zhou' },
				{ t: 8.35, f: -0.3, label: 'Leads Heaven\u2019s attack on Monkey and is beaten', meet: 'havoc' }
			]
		},
		{
			id: 'wukong', name: 'Sun Wukong',
			blurb: 'The stone monkey who learns immortality, makes himself Heaven\u2019s equal, spends five hundred years under a mountain and walks to India as the monk\u2019s guard.',
			points: [
				{ t: 8.05, f: 0.5, label: 'Born from a stone egg on the Mountain of Flowers and Fruit' },
				{ t: 8.15, f: 0.7, label: 'Learns the seventy-two transformations from Patriarch Subodhi' },
				{ t: 8.25, f: 0.8, label: 'Takes the as-you-will staff from the Dragon King of the Eastern Sea' },
				{ t: 8.35, f: 0.6, label: 'Made Heaven\u2019s stable keeper, quits in fury, beats Nezha', meet: 'havoc' },
				{ t: 8.5, f: 1, label: 'Great Sage Equal to Heaven; eats the peaches and Laozi\u2019s elixir', turn: true },
				{ t: 8.6, f: 0.2, label: 'Caught by Erlang; forty-nine days in Laozi\u2019s furnace' },
				{ t: 8.7, f: -1, label: 'Cannot leap out of the Buddha\u2019s palm; pinned under a mountain', turn: true },
				{ t: 9.05, f: 0, label: 'Freed by the Tang monk after five hundred years; given the binding headband', turn: true },
				{ t: 9.3, f: -0.5, label: 'Sent away for killing the White Bone Demon the monk cannot see' },
				{ t: 9.9, f: 0.6, label: 'About to kill the jade rabbit when the moon\u2019s lady stops him', meet: 'rabbit' },
				{ t: 9.98, f: 1, label: 'Made the Victorious Fighting Buddha; the headband vanishes', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.1, label: 'Pangu splits the egg: the clear rises to be sky, the heavy sinks to be earth', status: 'reading' },
		{ beat: 'creation', t: 0.9, label: 'Pangu dies and his body becomes the world', status: 'reading' },
		{ beat: 'creation', t: 1.15, label: 'Nüwa makes people from yellow earth', who: 'nuwa', status: 'reading' },
		{ beat: 'hubris', t: 1.45, label: 'Gonggong, losing a war for the throne, butts Mount Buzhou', status: 'reading' },
		{ beat: 'fall', t: 1.5, label: 'The pillar of heaven breaks; the sky tilts northwest and floods spread', status: 'reading' },
		{ beat: 'restoration', t: 1.65, label: 'Nüwa mends the sky', who: 'nuwa', status: 'reading' },
		{ beat: 'golden-age', t: 2.4, label: 'Shennong teaches farming; people know their mothers but not their fathers', status: 'reading' },
		{ beat: 'betrayal', t: 3.4, label: 'Chiyou rebels against the Yellow Emperor', status: 'reading' },
		{ beat: 'golden-age', t: 4.1, label: 'Yao and Shun, the perfect rulers', status: 'reading' },
		{ beat: 'fall', t: 4.25, label: 'Ten suns rise together and the land burns', status: 'reading' },
		{ beat: 'turn', t: 4.3, label: 'Yi shoots nine suns down', who: 'yi', status: 'reading' },
		{ beat: 'temptation', t: 4.6, label: 'The elixir of immortality, enough for one', who: 'change', status: 'reading' },
		{ beat: 'betrayal', t: 4.85, label: 'Yi\u2019s own pupil kills him', who: 'yi', status: 'reading' },
		{ beat: 'fall', t: 5.05, label: 'The flood reaches the sky', status: 'reading' },
		{ beat: 'call', t: 5.35, label: 'Shun sets Yu to finish his father\u2019s work', who: 'yu', status: 'reading' },
		{ beat: 'restoration', t: 5.7, label: 'The waters go down; the land is measured into nine provinces', who: 'yu', status: 'reading' },
		{ beat: 'next-generation', t: 6.1, label: 'Qi inherits from Yu, and kingship becomes hereditary', status: 'reading' },
		{ beat: 'long-defeat', t: 7.05, label: 'King Zhou and Daji\u2019s cruelties: the burning pillar, the wine pool', status: 'reading' },
		{ beat: 'sacrifice', t: 7.16, label: 'Nezha gives back his flesh and bones', who: 'nezha', status: 'reading' },
		{ beat: 'mentor', t: 7.35, label: 'King Wen finds the old Jiang Ziya fishing with a straight hook', status: 'reading' },
		{ beat: 'restoration', t: 7.95, label: 'Zhou takes the mandate; Jiang Ziya names the dead as gods', status: 'reading' },
		{ beat: 'hubris', t: 8.5, label: 'Monkey eats Heaven\u2019s peaches and elixir and calls himself its equal', who: 'wukong', status: 'reading' },
		{ beat: 'exile', t: 8.7, label: 'Five hundred years under the Mountain of Five Phases', who: 'wukong', status: 'reading' },
		{ beat: 'fellowship', t: 9.15, label: 'Pigsy, Sha Wujing and the dragon horse join the monk', status: 'reading' },
		{ beat: 'temptation', t: 9.5, label: 'The Queen of the Women\u2019s Kingdom offers the monk her throne and her hand', status: 'reading' },
		{ beat: 'return', t: 9.95, label: 'The scriptures are carried back to Chang\u2019an', status: 'reading' },
		{ beat: 'ending', t: 9.98, label: 'The pilgrims are made Buddhas and saints', who: 'wukong', status: 'reading' }
	],
	forces: {
		energy: { name: 'Qi', gloss: 'Breath, the vital stuff that all things are made of. At the beginning the light, clear qi rises as heaven and the heavy, murky qi sinks as earth; refining it is how the monkey becomes immortal.', src: 'huainanzi' },
		divine: { name: 'The Jade Emperor (and Heaven, Tian)', gloss: 'Ruler of a heavenly court run like an imperial bureaucracy, which Monkey turns upside down. Above the dynasties stands Tian, Heaven, an impersonal power that gives and takes the right to rule.', src: 'yuhuang' },
		concepts: [
			{ name: 'The Dao, yin and yang', gloss: 'The way things go, prior to heaven and earth. It gives rise to the pair of yin (dark, heavy, receptive) and yang (bright, light, active), whose parting makes the world.', src: 'huainanzi' },
			{ name: 'The Mandate of Heaven', gloss: 'Heaven gives a family the right to rule while it rules well and takes it away when it does not. So the Xia falls to the Shang, and the Shang to the Zhou.', src: 'shujing' },
			{ name: 'Immortality', gloss: 'The great prize: the Queen Mother of the West\u2019s elixir that Chang\u2019e steals, Heaven\u2019s peaches that ripen every few thousand years, Laozi\u2019s pills of gold. Both of the main tricksters get it by theft.', src: 'birrell' }
		]
	},
	cover: {
		src: '/arc/chinese/cover-nine-dragons.webp',
		title: 'Nine Dragons: dragons in cloud and a whirling flood',
		credit: 'Chen Rong, Nine Dragons, handscroll, ink and colour on paper, 1244, Museum of Fine Arts, Boston',
		licence: 'Public domain',
		kind: 'art',
		alt: 'Ink on pale paper: two scaly dragons twist through smoky cloud, one on each side of a great spiralling whirlpool, with sweeping lines of water and a column of calligraphy at the right.',
		t: 5.1
	},
	picturesTitle: 'Silk, scrolls, rubbings and woodcuts',
	pictures: [
		{ src: '/arc/chinese/sancai-tuhui-pangu.webp', title: 'Pangu', credit: 'Wang Qi, Sancai tuhui (Illustrated Compendium of the Three Powers), woodblock print, c. 1607', licence: 'Public domain', kind: 'art', alt: 'A woodcut of Pangu as a smiling old man with small horns, wrapped in a long cloak of leaves and hair, holding something round in both hands.', t: 0.5 },
		{ src: '/arc/chinese/mawangdui-banner.webp', title: 'The funeral banner of Lady Dai, with a snake-tailed figure at the top of heaven', credit: 'Painted silk banner from Mawangdui tomb 1, Western Han, c. 168 BC, Hunan Museum', licence: 'Public domain', kind: 'art', alt: 'A tall T-shaped silk banner in deep red, painted with heaven at the top (a sun with a crow, a moon, a snake-bodied figure), the world of the living in the middle and the underworld at the bottom.', t: 1.3 },
		{ src: '/arc/chinese/astana-fuxi-nuwa.webp', title: 'Fuxi and Nüwa, their snake tails twined', credit: 'Anonymous, hanging scroll, colour on silk, Tang, mid-8th century, from the Astana tombs, Turpan; Xinjiang Uygur Autonomous Region Museum', licence: 'Public domain', kind: 'art', alt: 'Two figures joined at the waist, one holding a carpenter’s square and the other compasses, their lower bodies twisting together as snake tails, with a sun above and a moon below among stars.', t: 1.7 },
		{ src: '/arc/chinese/wu-liang-yi-fusang.webp', title: 'Yi shoots the sun-crows in the Fusang tree', credit: 'Rubbing of a relief from the Wu Liang shrines, Shandong, mid-2nd century AD, as published by Édouard Chavannes, 1909', licence: 'Public domain', kind: 'art', alt: 'A grey stone rubbing of a great tree with tangled branches full of birds, and an archer below taking aim at them.', t: 4.3 },
		{ src: '/arc/chinese/ma-lin-yu.webp', title: 'Yu the Great', credit: 'Ma Lin, hanging scroll, ink and colour on silk, Song, 13th century, National Palace Museum, Taipei', licence: 'Public domain', kind: 'art', alt: 'A standing king in long pale robes and a flat-topped crown, hands joined in his sleeves, with lines of calligraphy above him.', t: 5.7 },
		{ src: '/arc/chinese/long-corridor-journey-west.webp', title: 'Monkey and the White Bone Demon, on the Long Corridor', credit: 'Anonymous, painted beam, late 19th century, Long Corridor, Summer Palace, Beijing; photograph by Shizhao, 2008', licence: 'Public domain', kind: 'art', alt: 'A painted panel framed by scrolling clouds in black, white and red: Monkey tumbles through the air with his staff while the monk and Pigsy stand by a green bush.', t: 9.3 },
		{ src: '/arc/chinese/shidetang-journey-west.webp', title: 'Monkey tricks Princess Iron Fan', credit: 'Woodblock illustration, Journey to the West, Shidetang edition, Nanjing, 1592, National Palace Museum, Taipei', licence: 'Public domain', kind: 'art', alt: 'A double page of a woodcut book: on one side Monkey with his staff before a seated figure, on the other a lady among her attendants under swirling clouds, with titles across the top.', t: 9.6 }
	],
	lineage: {
		title: 'The Yellow Emperor\u2019s line and the sage kings',
		people: [
			{ id: 'huangdi', name: 'The Yellow Emperor', partners: ['leizu'] },
			{ id: 'leizu', name: 'Leizu' },
			{ id: 'changyi', name: 'Changyi', parents: ['huangdi', 'leizu'] },
			{ id: 'xuanxiao', name: 'Xuanxiao', parents: ['huangdi', 'leizu'] },
			{ id: 'zhuanxu', name: 'Zhuanxu', parents: ['changyi'] },
			{ id: 'jiaoji', name: 'Jiaoji', parents: ['xuanxiao'] },
			{ id: 'ku', name: 'Ku', parents: ['jiaoji'] },
			{ id: 'gun', name: 'Gun', parents: ['zhuanxu'] },
			{ id: 'yao', name: 'Yao', parents: ['ku'] },
			{ id: 'gusou', name: 'Gusou' },
			{ id: 'danzhu', name: 'Danzhu', parents: ['yao'] },
			{ id: 'ehuang', name: 'Ehuang', parents: ['yao'] },
			{ id: 'nuying', name: 'Nüying', parents: ['yao'] },
			{ id: 'shun', name: 'Shun', parents: ['gusou'], partners: ['ehuang', 'nuying'] },
			{ id: 'yu', name: 'Yu the Great', parents: ['gun'], partners: ['tushan'], character: 'yu' },
			{ id: 'tushan', name: 'Nüjiao of Tushan' },
			{ id: 'qi', name: 'Qi of Xia', parents: ['yu', 'tushan'] }
		]
	},
	misfit:
		'Chinese myth has no single story: it comes in pieces, and the band runs straight from gods and culture heroes into the first kings and dynasties. The world falls and is mended three times (the sky, the suns, the flood) rather than once, and there is no end of the world: the band closes with a monkey made a Buddha.'
};
