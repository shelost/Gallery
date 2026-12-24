/**
 * Data for part two of the cultural capture series: Korean names, layer by layer.
 * Each name says how sure we are of it, with the seals King for All uses on its wiki:
 * 記 in the record, 傳 legend (told in a record, not believed as fact), 解 a scholar's reading,
 * 創 ours (King for All fiction). A name with no `truth` is a type, not one person.
 * Romanized Silla names follow King for All's house spelling (Hyukgose, Chunchu, Jinpyung).
 */

/** @typedef {'record' | 'legend' | 'reading' | 'invention' | 'open'} Truth */

/** @type {Record<Truth, { seal: string, en: string }>} */
export const TRUTH = {
	record: { seal: '記', en: 'In the record' },
	legend: { seal: '傳', en: 'Legend, as a record tells it' },
	reading: { seal: '解', en: 'A scholar’s reading' },
	invention: { seal: '創', en: 'Ours: King for All fiction' },
	open: { seal: '?', en: 'Left open' }
};

/** Korea’s own layer has no wave in part one, so it gets a tile of its own. */
export const NATIVE = {
	id: 'native',
	name: 'Korean speech',
	color: '#7a7568',
	ink: 'light-dark(#5b564b, #b9b2a3)'
};

/**
 * A run of Korean names, oldest first, each tagged with the wave it came from.
 * `wave` is a wave id from waves.js, or 'native'.
 */
export const CHAIN = [
	{
		name: 'Bulgunae',
		ko: '불구내',
		hanja: '弗矩內',
		when: 'Founder of Silla, 57 BC by legend',
		wave: 'native',
		layer: 'Korean speech',
		means: 'Bright world. The Samguk Yusa glosses it “ruling the world with light”.',
		note: 'The Yusa calls this the local word behind his court name, Hyukgose 赫居世. Only the Chinese-character spelling survives; how it was said is reconstructed.',
		truth: 'legend'
	},
	{
		name: 'Jumong',
		ko: '주몽',
		hanja: '朱蒙',
		when: 'Founder of Goguryeo, 37 BC by legend',
		wave: 'native',
		layer: 'Korean speech',
		means: 'Good archer.',
		note: 'The Samguk Sagi says this was Buyeo speech for a good archer. Goguryeo’s own stele of 414 spells him 鄒牟, Chumo: the same word in other characters.',
		truth: 'legend'
	},
	{
		name: 'Yeon Gesomun',
		ko: '연개소문',
		hanja: '淵蓋蘇文',
		when: 'Took Goguryeo in 642',
		wave: 'native',
		layer: 'Korean, spelled in characters',
		means: 'Unknown. The characters stand for sounds.',
		note: 'Tang books write 泉 for 淵, because 淵 was in their founder’s name. The Nihon Shoki spells him by sound, Irikasumi 伊梨柯須彌.',
		truth: 'record'
	},
	{
		name: 'Kim Yongsu',
		ko: '김용수',
		hanja: '金龍樹',
		when: 'Silla, about 600',
		wave: 'dharmic',
		layer: 'Buddhist',
		means: 'Dragon Tree: Nāgārjuna, the Indian sage.',
		note: 'Father of Kim Chunchu. The Samguk Yusa names him Yongchun, “or Yongsu”. His own father, King Jinji, was born Saryun, the wheel of the Buddhist world-king.',
		truth: 'record'
	},
	{
		name: 'Kim Chunchu',
		ko: '김춘추',
		hanja: '金春秋',
		when: 'King of Silla, 654–661',
		wave: 'sinic',
		layer: 'Chinese-style',
		means: 'Spring and Autumn, which is also the name of the chronicle Confucius was said to have edited.',
		note: 'Buried as King Muyeol, “martial and blazing”, with the temple name Taejong: the same as the Tang emperor’s.',
		truth: 'record'
	},
	{
		name: 'Yi Sun-shin',
		ko: '이순신',
		hanja: '李舜臣',
		when: 'Admiral, 1545–1598',
		wave: 'sinic',
		layer: 'Chinese-style',
		means: 'Subject of Shun, the sage king.',
		note: 'His brothers were Hui-shin, Yo-shin and U-shin: subjects of Fuxi, Yao and Yu. Four boys named for China’s legendary sage kings.',
		truth: 'record'
	},
	{
		name: 'Kim Taegon Andrea',
		ko: '김대건 안드레아',
		hanja: '金大建',
		when: 'Priest, 1821–1846',
		wave: 'judaic',
		layer: 'Christian',
		means: 'Andrew, from the Greek for manly, after the apostle.',
		note: 'The first Korean Catholic priest, beheaded in 1846. The first Korean baptised, Yi Seung-hun, took the name Peter in Beijing in 1784.',
		truth: 'record'
	},
	{
		name: 'Takaki Masao',
		ko: '다카키 마사오',
		hanja: '高木正雄',
		when: 'Colonial Korea, 1940s',
		wave: 'japanese',
		layer: 'Japanese',
		means: 'Tall tree, upright man.',
		note: 'Park Chung-hee’s Japanese name, taken as a cadet. The tree 木 is from Park 朴, and 正 from Chung-hee 正熙.',
		truth: 'record'
	},
	{
		name: 'Seulgi',
		ko: '슬기',
		hanja: null,
		when: '1970s to now',
		wave: 'korean',
		layer: 'Native word, in Hangul',
		means: 'Wisdom.',
		note: 'A native word, with no characters behind it. In a 1992 count of about 209,000 children, it was the most common native name for both boys and girls.',
		truth: null
	},
	{
		name: 'Ahn Heewon',
		ko: '안희원',
		hanja: null,
		when: 'Mine',
		wave: 'sinic',
		layer: 'Chinese-style',
		means: 'Its characters are mine to give, and I’ve left them out here.',
		note: 'A one-syllable surname and a two-syllable given name: the Chinese pattern most Korean names have kept for a thousand years.',
		truth: 'open'
	},
	{
		name: 'Kim Yohan',
		ko: '김요한',
		hanja: null,
		when: 'Now',
		wave: 'judaic',
		layer: 'Christian',
		means: 'John: Hebrew Yohanan, “God is gracious”.',
		note: 'A Chinese-style surname, a Hebrew given name, written in Hangul. The most copied name on earth reached Korea late.',
		truth: null
	},
	{
		name: 'Rosé',
		ko: '로제',
		hanja: null,
		when: 'On stage since 2016',
		wave: 'anglo',
		layer: 'English, for export',
		means: 'From Roseanne, her name at school in Melbourne.',
		note: 'Park Chae-young of BLACKPINK, born in Auckland. Her bandmates go by Jennie, Jisoo and Lisa; BTS go by RM, Suga, J-Hope and V.',
		truth: 'record'
	}
];

/**
 * Native words written in Chinese characters two ways: picking characters for their sound,
 * or for their meaning. A dash means no spelling of that kind survives.
 */
export const SPELLINGS = [
	{
		native: '거칠',
		roman: 'Geochil',
		sound: '居柒',
		meaning: '荒',
		gloss: 'rough',
		who: 'Geochilbu, also Hwangjong, Silla general and historian, 6th century',
		source: 'Samguk Sagi',
		truth: 'record'
	},
	{
		native: '이사',
		roman: 'Isa',
		sound: '異斯',
		meaning: '苔',
		gloss: 'moss',
		who: 'Isabu, also Taejong, who took Usan island for Silla in 512',
		source: 'Samguk Sagi; the native word is a reading',
		truth: 'reading'
	},
	{
		native: '잇금',
		roman: 'Itgeum',
		sound: '尼師今',
		meaning: '齒理',
		gloss: 'tooth-marks',
		who: 'Isageum, the title of Silla’s early kings, chosen by counting bite marks in a rice cake',
		source: 'Samguk Sagi, quoting Kim Daemun',
		truth: 'legend'
	},
	{
		native: '불구내',
		roman: 'Bulgunae',
		sound: '弗矩內',
		meaning: '赫居世',
		gloss: 'bright world',
		who: 'Hyukgose, founder of Silla',
		source: 'Samguk Yusa; the native form is a reading',
		truth: 'reading'
	},
	{
		native: '코가시',
		roman: 'Kogasi',
		sound: null,
		meaning: '鼻荊',
		gloss: 'nose-thorn',
		who: 'Bihyung, the ghost king’s son, about 600',
		source: 'Samguk Yusa; the native form is a reading',
		truth: 'reading'
	},
	{
		native: '맛둥',
		roman: 'Matdung',
		sound: null,
		meaning: '薯童',
		gloss: 'yam boy',
		who: 'Seodong, the boyhood name of King Mu of Baekje',
		source: 'Samguk Yusa; the native form is a reading of the song Seodong-yo',
		truth: 'reading'
	},
	{
		native: '주몽',
		roman: 'Jumong',
		sound: '朱蒙 · 鄒牟',
		meaning: null,
		gloss: 'good archer',
		who: 'Founder of Goguryeo, spelled two ways for sound',
		source: 'Samguk Sagi; Gwanggaeto Stele',
		truth: 'legend'
	}
];

/**
 * Kim Yongsu’s names in King for All, each split into what the record says and what the story adds.
 * Kept apart so nobody mistakes the fiction for history.
 */
export const YONGSU = [
	{
		name: 'Kim Yongsu',
		ko: '김용수',
		hanja: '金龍樹',
		layer: 'Buddhist',
		record: 'The Samguk Yusa gives his name as Yongchun, “or Yongsu”: Nāgārjuna.',
		truth: 'record',
		story: 'His father King Jinji’s sutra name for him, carried to the hut by a palace maid.'
	},
	{
		name: 'Kogasi',
		ko: '코가시',
		hanja: null,
		layer: 'Korean speech',
		record: 'Scholars read the characters 鼻荊 as the native words 코 “nose” and 가시 “thorn”.',
		truth: 'reading',
		story: 'What the children of his lane called him, for his sharp nose.'
	},
	{
		name: 'Bihyung',
		ko: '비형',
		hanja: '鼻荊',
		layer: 'Korean, in characters by meaning',
		record: 'The Yusa calls him Bihyung-rang 鼻荊郞, born to the ghost of the deposed King Jinji.',
		truth: 'legend',
		story: 'King Jinpyung writes it down in 594, so the palace never has to hear “Yongsu”.'
	},
	{
		name: 'Kim Yongchun',
		ko: '김용춘',
		hanja: '金龍春',
		layer: 'Confucian',
		record: 'Both histories call Chunchu’s father Yongchun.',
		truth: 'record',
		story: 'He takes it himself in 602, from the Spring and Autumn Annals, a book with no bone rank in it.'
	},
	{
		name: 'Chunmyungbu',
		ko: '천명부',
		hanja: '千名夫 · 天明夫',
		layer: 'A pun in characters',
		record: 'Not in any source.',
		truth: 'invention',
		story: 'His wife’s joke: “the man of a thousand names”, and also “Chunmyung’s husband”.'
	}
];

/**
 * The same layering in other spheres: each a run of names, oldest first.
 * `wave` is a wave id from waves.js, or 'native' for the sphere's own speech.
 */
export const SPHERES = [
	{
		place: 'Gaul, then France',
		steps: [
			{ name: 'Vercingetorix', gloss: 'over-king of warriors', wave: 'native', layer: 'Gaulish', truth: 'reading' },
			{ name: 'Ausonius', gloss: 'a Gallo-Roman poet’s Latin name', wave: 'hellenic', layer: 'Roman', truth: 'record' },
			{ name: 'Clovis', gloss: 'Frankish Chlodovech, later Louis', wave: 'native', layer: 'Frankish', truth: 'record' },
			{ name: 'Jean, Marie', gloss: 'John and Mary', wave: 'judaic', layer: 'Christian', truth: 'record' },
			{ name: 'Kévin', gloss: 'a 1990s boom', wave: 'anglo', layer: 'English', truth: 'record' }
		]
	},
	{
		place: 'Britain, then England',
		steps: [
			{ name: 'Boudica', gloss: 'victorious', wave: 'native', layer: 'Brittonic', truth: 'reading' },
			{ name: 'Ælfred', gloss: 'elf counsel', wave: 'native', layer: 'Old English', truth: 'record' },
			{ name: 'William', gloss: 'will-helmet, by way of Normandy', wave: 'european', layer: 'Norman French', truth: 'record' },
			{ name: 'John, Thomas', gloss: 'the 14th-century favourites', wave: 'judaic', layer: 'Christian', truth: 'record' }
		]
	},
	{
		place: 'Germania, then Germany',
		steps: [
			{ name: 'Arminius', gloss: 'what Rome called him; his own name is lost', wave: 'hellenic', layer: 'Roman', truth: 'record' },
			{ name: 'Hermann', gloss: 'given to him in the 1520s, rare until the 1800s', wave: 'native', layer: 'German, rebuilt', truth: 'reading' }
		]
	},
	{
		place: 'Persia, then Iran',
		steps: [
			{ name: 'Kourosh', gloss: 'Cyrus', wave: 'native', layer: 'Old Persian', truth: 'record' },
			{ name: 'Mohammad, Ali, Hossein', gloss: 'the Prophet and his house', wave: 'islamic', layer: 'Islamic', truth: 'record' },
			{ name: 'Rostam, Sohrab', gloss: 'kept alive by the Shahnameh', wave: 'native', layer: 'Persian epic', truth: 'record' }
		]
	},
	{
		place: 'Korea',
		steps: [
			{ name: 'Bulgunae', gloss: 'bright world', wave: 'native', layer: 'Korean', truth: 'legend' },
			{ name: 'Chunchu', gloss: 'Spring and Autumn', wave: 'sinic', layer: 'Chinese-style', truth: 'record' },
			{ name: 'Yohan', gloss: 'John', wave: 'judaic', layer: 'Christian', truth: null },
			{ name: 'Seulgi', gloss: 'wisdom', wave: 'korean', layer: 'Hangul', truth: null }
		]
	}
];
