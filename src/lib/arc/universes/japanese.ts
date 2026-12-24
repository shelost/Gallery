import type { Universe } from '../types';

/*
 * Japanese myth, from the first gods to the first emperor, as the two court
 * chronicles tell it: the Kojiki (712) and the Nihon Shoki (720), with the
 * provincial Fudoki and the Kogo Sh\u016bi where they add or differ.
 *
 * Both chronicles were made for the court. Emperor Tenmu ordered the work in
 * the 680s, and both books run without a break from the gods into the
 * reigns of real emperors, so that the ruling house descends from the sun
 * goddess Amaterasu. That is their purpose, and the shape here is theirs.
 *
 * The Kojiki tells one story. The Nihon Shoki gives a main text and then,
 * section by section, other versions headed \u201cone writing says\u201d
 * (aru fumi ni iwaku), sometimes ten or more. They differ a great deal: in
 * the Shoki\u2019s main text Izanami does not die, and the fire god, her
 * death and the land of Yomi appear only in the variants. Where the
 * versions part, the age or point note says so.
 *
 * The myths give order, not dates, and no years are invented. t is a
 * position in mythic order, one unit per age:
 *   0\u20131  the first gods                  6\u20137   \u014ckuninushi\u2019s land
 *   1\u20132  making the islands              7\u20138   ceding the land
 *   2\u20133  Izanami\u2019s death and Yomi        8\u20139   Ninigi\u2019s descent
 *   3\u20134  the three noble children        9\u201310  the sea and mountain princes
 *   4\u20135  the cave of heaven              10\u201311 Jimmu\u2019s eastern march
 *   5\u20136  Susanoo in Izumo                11\u201312 the human reigns
 * The Shoki gives Jimmu\u2019s enthronement a date, the first day of spring
 * in a year later reckoned as 660 BC. It was worked back from a cycle of the
 * Chinese calendar and is not used as a year here.
 *
 * Kojiki references are to its three books (Philippi\u2019s translation);
 * Nihon Shoki references are to book and, in the Age of the Gods (books 1
 * and 2), to section (dan), as in Aston\u2019s Nihongi.
 */
const AGE_NAMES = [
	'The first gods',
	'Making the islands',
	'Izanami\u2019s death and Yomi',
	'The three noble children',
	'The cave of heaven',
	'Susanoo in Izumo',
	'\u014ckuninushi\u2019s land',
	'Ceding the land',
	'Ninigi\u2019s descent',
	'Sea and mountain princes',
	'Jimmu\u2019s eastern march',
	'The human reigns'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(11, Math.floor(t)))];

export const japanese: Universe = {
	id: 'japanese',
	name: 'Japanese mythology',
	kicker: 'From the hidden gods of high heaven to the sun goddess\u2019s descendant on the throne',
	nature: 'Myth told as the story of the imperial house: the gods make the land, and the sun goddess\u2019s line comes down to rule it. It gives order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#e0789a', deep: '#1c1226', glow: '#f4d08a' },
	mark: 'gate',
	sources: {
		kojiki: { label: 'Kojiki (712), trans. Donald L. Philippi (Tokyo, 1968); also trans. Basil Hall Chamberlain (1882)', url: 'https://sacred-texts.com/shi/kj/index.htm' },
		shoki: { label: 'Nihon Shoki (720), trans. W.G. Aston as Nihongi (1896)', url: 'https://sacred-texts.com/shi/n01/index.htm' },
		fudoki: { label: 'Izumo fudoki (733), trans. Michiko Y. Aoki, Records of Wind and Earth (Association for Asian Studies, 1997)' },
		kogoshui: { label: 'Inbe no Hironari, Kogo Sh\u016bi (807), trans. Kat\u014d Genchi and Hoshino Hikoshir\u014d (1926)' },
		eos: { label: 'Encyclopedia of Shinto, Kokugakuin University', url: 'https://d-museum.kokugakuin.ac.jp/eos/' },
		kokugakuin: { label: 'Studies on the Kojiki, Kokugakuin University', url: 'https://kojiki.kokugakuin.ac.jp/' },
		norinaga: { label: 'Motoori Norinaga, Kojiki-den (finished 1798; printed 1790\u20131822)' },
		okami: { label: '\u014ckami (Clover Studio / Capcom, 2006)' },
		tanjo: { label: 'Nippon tanj\u014d (The Birth of Japan), dir. Inagaki Hiroshi (Toho, 1959)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'first', name: 'The first gods', start: 0, end: 1, span: 'Heaven and earth part', status: 'canon', src: 'kojiki', note: 'When heaven and earth first part, three gods appear in the High Plain of Heaven (Takamagahara): Ame-no-minakanushi and the two musubi gods. They and two more are \u201csingle\u201d gods who hide their bodies. Seven generations follow, ending with Izanagi and Izanami.' },
		{ id: 'islands', name: 'Making the islands', start: 1, end: 2, span: 'The floating bridge and the eight islands', status: 'canon', src: 'kojiki', key: true, note: 'From the floating bridge of heaven Izanagi and Izanami stir the brine with a jewelled spear, and the drops form the island On\u014dgoro. They circle a pillar to marry, but Izanami speaks first and their first child, the leech child, is set adrift in a reed boat. The heavenly gods divine the fault; they circle again with Izanagi speaking first, and bear the eight great islands of Japan.' },
		{ id: 'yomi', name: 'Izanami\u2019s death and Yomi', start: 2, end: 3, span: 'The fire god and the land of the dead', status: 'canon', src: 'kojiki', key: true, note: 'Izanami bears the gods of the land, and last the fire god Kagutsuchi, who burns her to death. Izanagi follows her to Yomi, the land of the dead, but she has eaten its food. He breaks her one rule and lights a comb to look at her: she is rotting. She sends Yomi\u2019s hags after him, and at the slope between the worlds he blocks the way with a boulder. In one telling she does not die at all.' },
		{ id: 'children', name: 'The three noble children', start: 3, end: 4, span: 'Sun, moon and storm', status: 'canon', src: 'kojiki', note: 'Izanagi washes off the pollution of Yomi in a river in Tsukushi. Amaterasu is born from his left eye, Tsukuyomi from his right, Susanoo from his nose. Susanoo will not rule his share and weeps for his mother, and is banished. He goes up to take leave of his sister, and they make a pledge by bearing children from each other\u2019s things.' },
		{ id: 'cave', name: 'The cave of heaven', start: 4, end: 5, span: 'The hidden sun', status: 'canon', src: 'kojiki', key: true, note: 'Claiming victory in the pledge, Susanoo breaks the rice fields, fouls the hall of first fruits and throws a flayed horse into the weaving hall. Amaterasu shuts herself in the rock cave and the world goes dark. The gods hang a mirror and jewels on a sakaki tree, set cocks crowing, and Ame-no-Uzume dances until they roar with laughter. Amaterasu looks out and is pulled into the light. Susanoo is fined, shorn and driven out.' },
		{ id: 'izumo', name: 'Susanoo in Izumo', start: 5, end: 6, span: 'The eight-forked serpent', status: 'canon', src: 'kojiki', note: 'Driven out, Susanoo comes down by the Hi river in Izumo and finds an old couple weeping: the eight-forked serpent Yamata no Orochi has eaten seven of their eight daughters. He makes the serpent drunk on strong sake and cuts it to pieces, and in its tail finds the sword later called Kusanagi, which he gives to Amaterasu. He marries the last daughter, Kushinadahime, and builds a palace at Suga.' },
		{ id: 'land', name: '\u014ckuninushi\u2019s land', start: 6, end: 7, span: 'The hare of Inaba and the building of the land', status: 'canon', src: 'kojiki', note: '\u014cnamuji, the youngest of eighty brothers, heals the skinned hare of Inaba; his brothers kill him twice and he is twice revived. He flees to Susanoo in the underworld, passes his tests and runs off with his daughter and his weapons. As \u014ckuninushi, master of the land, he builds the country with the tiny god Sukunabikona. In Izumo a god also pulls extra land across the sea with ropes.' },
		{ id: 'ceding', name: 'Ceding the land', start: 7, end: 8, span: 'Heaven\u2019s envoys', status: 'canon', src: 'kojiki', note: 'Heaven claims the land below for Amaterasu\u2019s line. The first two envoys go over to \u014ckuninushi; the second marries his daughter and is killed by his own arrow sent back from heaven. Then Takemikazuchi sits on a sword point on the beach at Inasa. One son agrees, the other wrestles, loses and flees to Suwa, and \u014ckuninushi gives up the land in return for a great shrine at Izumo.' },
		{ id: 'descent', name: 'Ninigi\u2019s descent', start: 8, end: 9, span: 'The sun\u2019s grandson comes down', status: 'canon', src: 'kojiki', note: 'Amaterasu\u2019s grandson Ninigi comes down to the peak of Takachiho in Himuka with the mirror, the jewels and the sword, and five gods who found the court\u2019s priestly clans. He marries Konohanasakuya-hime but sends back her rock-like sister, so the lives of emperors are short as blossom.' },
		{ id: 'princes', name: 'Sea and mountain princes', start: 9, end: 10, span: 'The lost fishhook', status: 'canon', src: 'kojiki', note: 'Hoori, the mountain prince, loses his brother\u2019s fishhook and goes down to the palace of the sea god. He marries the sea god\u2019s daughter Toyotamahime, finds the hook in a sea bream\u2019s throat and comes home with jewels that raise and lower the tide to master his brother. She gives birth on the shore and he looks when told not to: she is a great sea creature, and she goes home and shuts the way. Their son marries her sister and fathers Jimmu.' },
		{ id: 'jimmu', name: 'Jimmu\u2019s eastern march', start: 10, end: 11, span: 'From Himuka to Yamato', status: 'canon', src: 'kojiki', key: true, note: 'Kamuyamato Iwarebiko and his elder brother Itsuse set out east from Himuka to find a better place to rule. Beaten at Kusaka by Nagasunehiko, with Itsuse mortally wounded, they decide it was wrong to fight facing the sun and go round by sea to Kumano. A sword from heaven and a great crow bring them into Yamato, and he is enthroned at Kashihara.' },
		{ id: 'reigns', name: 'The human reigns', start: 11, end: 12, span: 'The sun\u2019s line rules', status: 'canon', src: 'shoki', note: 'Jimmu\u2019s line rules on, with the gods still speaking through oracles. The best-known story is Yamato Takeru\u2019s, who wins wars in the west and east and dies on the way home, his soul flying off as a white bird.' }
	],
	sagas: [
		{ id: 'takamagahara', name: 'The quarrel in heaven', start: 3.3, end: 5, status: 'canon', src: 'kojiki' },
		{ id: 'izumo', name: 'The Izumo cycle', start: 5, end: 8, status: 'canon', src: 'kojiki' },
		{ id: 'himuka', name: 'The Himuka cycle', start: 8, end: 10.1, status: 'canon', src: 'kojiki' },
		{ id: 'takeru', name: 'Yamato Takeru', start: 11.3, end: 11.8, status: 'canon', src: 'kojiki' }
	],
	works: [
		{ id: 'kojiki', title: 'Kojiki (Record of Ancient Matters)', kind: 'book', start: 0, end: 12, released: 712, releasedLabel: '712', status: 'canon', src: 'kojiki', note: 'The whole story in one telling, from the first gods to the reigns of Jimmu\u2019s line, with the songs the gods and heroes sing.' },
		{ id: 'shoki', title: 'Nihon Shoki (Chronicles of Japan)', kind: 'book', start: 0, end: 12, released: 720, releasedLabel: '720', status: 'canon', src: 'shoki', note: 'The same story, with other tellings set beside the main one, running on into the reigns of the emperors.' },
		{ id: 'fudoki', title: 'Izumo no kuni fudoki', kind: 'book', start: 6, end: 7.9, released: 733, releasedLabel: '733', status: 'canon', src: 'fudoki', note: 'Izumo\u2019s own tales: \u014cnamuji is the great builder of the land, and a god pulls extra land across the sea with ropes.' },
		{ id: 'kogoshui', title: 'Inbe no Hironari, Kogo Sh\u016bi (Gleanings from Ancient Stories)', kind: 'book', start: 0, end: 11.5, released: 807, releasedLabel: '807', status: 'canon', src: 'kogoshui', note: 'The cave of heaven and the descent, with Futodama, ancestor of the Inbe priests, at the centre.' },
		{ id: 'kojikiden', title: 'Motoori Norinaga, Kojiki-den', kind: 'book', start: 0, end: 12, released: 1798, releasedLabel: 'finished 1798', status: 'estimate', src: 'norinaga' },
		{ id: 'tanjo', title: 'Nippon tanj\u014d (The Birth of Japan)', kind: 'film', start: 4, end: 11.8, released: 1959, status: 'adaptation', src: 'tanjo', note: 'Mifune Toshir\u014d plays Yamato Takeru and Susanoo; the cave of heaven and the serpent are told inside Takeru\u2019s story.' },
		{ id: 'okami', title: '\u014ckami', kind: 'game', start: 4, end: 5.7, released: 2006, status: 'adaptation', src: 'okami', note: 'Amaterasu as a white wolf with a brush that paints the world back to life, against the eight-headed Orochi.' }
	],
	characters: [
		{
			id: 'izanagi', name: 'Izanagi',
			blurb: 'The male of the last pair of first gods, who makes the land, loses his wife to death and gives birth alone to the sun.',
			points: [
				{ t: 0.9, f: 0.3, label: 'Appears in the seventh generation of gods, with Izanami' },
				{ t: 1.1, f: 0.6, label: 'Stirs the brine with the jewelled spear; On\u014dgoro forms', meet: 'spear', turn: true },
				{ t: 1.3, f: -0.3, label: 'Their first child, the leech child, is set adrift', meet: 'leech' },
				{ t: 1.6, f: 0.9, label: 'With Izanami bears the eight great islands', meet: 'islands' },
				{ t: 2.1, f: -0.9, label: 'Izanami dies of the fire god; he cuts off its head with his sword', meet: 'fire', turn: true },
				{ t: 2.4, f: -0.5, label: 'Goes down to Yomi and lights his comb to look at her', meet: 'look' },
				{ t: 2.6, f: -0.7, label: 'Flees, throwing his headdress and comb, and drives off the pursuers with peaches' },
				{ t: 2.8, f: 0.1, label: 'Blocks the slope with a boulder and answers her curse: 1,500 births a day', meet: 'boulder', turn: true },
				{ t: 3.05, f: 0.6, label: 'Washes off Yomi\u2019s pollution in the river' },
				{ t: 3.1, f: 0.9, label: 'Rejoices at the three noble children and gives Amaterasu heaven', meet: 'born', turn: true },
				{ t: 3.3, f: 0.2, label: 'Banishes Susanoo for weeping instead of ruling', meet: 'banish' },
				{ t: 3.4, f: 0.4, label: 'Retires to Taga in \u014cmi, or in another telling to Awaji' }
			]
		},
		{
			id: 'izanami', name: 'Izanami',
			blurb: 'Mother of the islands and the gods, who dies giving birth to fire and becomes the great god of Yomi.',
			points: [
				{ t: 0.9, f: 0.3, label: 'Appears with Izanagi, the last of the seven generations' },
				{ t: 1.1, f: 0.6, label: 'Stands with him on the floating bridge of heaven', meet: 'spear' },
				{ t: 1.25, f: 0.1, label: 'Speaks first at the pillar, which the heavenly gods call the fault' },
				{ t: 1.3, f: -0.3, label: 'Their first child is the leech child', meet: 'leech' },
				{ t: 1.6, f: 0.9, label: 'Bears the eight great islands', meet: 'islands' },
				{ t: 1.8, f: 0.7, label: 'Bears gods of sea, wind, trees, mountains and plains' },
				{ t: 2.1, f: -1, label: 'Burned giving birth to the fire god Kagutsuchi, and dies', meet: 'fire', turn: true },
				{ t: 2.4, f: -0.6, label: 'Has eaten Yomi\u2019s food; asks him to wait and not look', meet: 'look' },
				{ t: 2.5, f: -0.9, label: 'Seen rotting, cries that he has shamed her and sends the hags of Yomi' },
				{ t: 2.8, f: 0.2, label: 'At the boulder swears to kill 1,000 of his people a day', meet: 'boulder', turn: true },
				{ t: 2.9, f: 0.1, label: 'Becomes Yomotsu-\u014dkami, the great god of Yomi' }
			]
		},
		{
			id: 'amaterasu', name: 'Amaterasu',
			blurb: 'The sun goddess who rules the High Plain of Heaven and from whom the emperors claim descent.',
			points: [
				{ t: 3.1, f: 0.8, label: 'Born from Izanagi\u2019s left eye; given his necklace and heaven to rule', meet: 'born', turn: true },
				{ t: 3.6, f: -0.2, label: 'Arms herself as a man when Susanoo comes up roaring', meet: 'pledge-come' },
				{ t: 3.7, f: 0.3, label: 'The pledge: five sons from her beads, including Ninigi\u2019s father', meet: 'pledge' },
				{ t: 4.1, f: -0.4, label: 'Excuses her brother\u2019s first outrages', meet: 'rampage' },
				{ t: 4.3, f: -1, label: 'After the horse in the weaving hall, hides in the rock cave', meet: 'cave', turn: true },
				{ t: 4.8, f: 0.8, label: 'Peers out at the laughter, sees herself in the mirror and is drawn out', meet: 'dance', turn: true },
				{ t: 5.6, f: 0.6, label: 'Receives the sword from the serpent\u2019s tail', meet: 'sword' },
				{ t: 7.1, f: 0.4, label: 'Declares the reed plains below are her son\u2019s to rule' },
				{ t: 8.2, f: 0.9, label: 'Sends Ninigi down with the mirror, to be honoured as her own spirit', meet: 'regalia', turn: true },
				{ t: 10.7, f: 0.7, label: 'In a dream, sends the great crow to guide Jimmu', meet: 'crow' }
			]
		},
		{
			id: 'susanoo', name: 'Susanoo',
			blurb: 'The storm-wild brother who is thrown out of heaven and becomes the hero of Izumo and the lord of the underworld.',
			points: [
				{ t: 3.1, f: 0.4, label: 'Born from Izanagi\u2019s nose; given the sea to rule', meet: 'born' },
				{ t: 3.3, f: -0.5, label: 'Weeps for his dead mother until the mountains wither; banished', meet: 'banish', turn: true },
				{ t: 3.6, f: -0.1, label: 'Goes up to heaven to take leave of his sister', meet: 'pledge-come' },
				{ t: 3.7, f: 0.5, label: 'The pledge: three goddesses from his sword; he claims the win', meet: 'pledge' },
				{ t: 4.1, f: 0.3, label: 'Breaks the rice fields and fouls the hall of first fruits', meet: 'rampage', turn: true },
				{ t: 4.9, f: -0.9, label: 'Fined, beard and nails cut, driven out of heaven' },
				{ t: 5.05, f: -0.6, label: 'Kills \u014cgetsuhime for serving food from her body; grain grows from her corpse' },
				{ t: 5.2, f: -0.2, label: 'Finds the old couple weeping by the Hi river' },
				{ t: 5.5, f: 0.8, label: 'Makes the eight-forked serpent drunk and cuts it to pieces', turn: true },
				{ t: 5.6, f: 0.8, label: 'Finds the sword in its tail and sends it to Amaterasu', meet: 'sword' },
				{ t: 5.8, f: 0.9, label: 'Builds his palace at Suga and sings the first Japanese poem' },
				{ t: 6.6, f: 0.4, label: 'Lord of the underworld, sets \u014cnamuji a room of snakes and a burning field', meet: 'trials' },
				{ t: 6.7, f: 0.6, label: 'Calls after the runaway pair: be master of the land', meet: 'blessing' }
			]
		},
		{
			id: 'okuninushi', name: '\u014ckuninushi',
			blurb: 'Susanoo\u2019s descendant, the kind youngest brother who becomes master of the land of Izumo and then hands it over.',
			points: [
				{ t: 6.1, f: -0.3, label: 'As \u014cnamuji, carries his eighty brothers\u2019 bags to Inaba' },
				{ t: 6.15, f: 0.4, label: 'Heals the skinned hare, which foretells he will win the princess', turn: true },
				{ t: 6.3, f: -1, label: 'His brothers kill him with a red-hot boulder, then crush him in a tree; twice revived' },
				{ t: 6.6, f: -0.5, label: 'Flees to Susanoo; survives the snake room and the burning field', meet: 'trials' },
				{ t: 6.7, f: 0.7, label: 'Ties Susanoo\u2019s hair to the rafters and runs off with Suseri-bime, sword, bow and koto', meet: 'blessing', turn: true },
				{ t: 6.85, f: 0.9, label: 'Builds the land with the tiny god Sukunabikona' },
				{ t: 6.95, f: 0.5, label: 'Sukunabikona leaves for the world over the sea' },
				{ t: 7.6, f: -0.3, label: 'Takemikazuchi sits on a sword point at Inasa and demands the land' },
				{ t: 7.8, f: -0.5, label: 'Gives up the land for a shrine as tall as heaven, and withdraws', turn: true }
			]
		},
		{
			id: 'jimmu', name: 'Jimmu (Kamuyamato Iwarebiko)', short: 'Jimmu',
			blurb: 'Ninigi\u2019s great-grandson, who marches east from Himuka and becomes the first emperor.',
			points: [
				{ t: 9.9, f: 0.2, label: 'Born to Ugayafukiaezu and Tamayori-bime, Toyotamahime\u2019s sister' },
				{ t: 10.05, f: 0.4, label: 'At Takachiho with his brother Itsuse, resolves to go east', turn: true },
				{ t: 10.2, f: 0.3, label: 'Years in Aki and Kibi, building ships and stores' },
				{ t: 10.35, f: -0.6, label: 'Beaten at Kusaka by Nagasunehiko; Itsuse is shot' },
				{ t: 10.45, f: -0.8, label: 'Itsuse dies of his wound on the way round to Kii' },
				{ t: 10.55, f: -1, label: 'At Kumano a god in the form of a bear makes the whole army faint', turn: true },
				{ t: 10.6, f: 0.3, label: 'Takakuraji brings a sword from heaven and they wake' },
				{ t: 10.7, f: 0.5, label: 'The great crow Yatagarasu guides them over the mountains', meet: 'crow' },
				{ t: 10.85, f: 0.7, label: 'A golden kite lights on his bow and blinds the enemy; Nigihayahi submits' },
				{ t: 10.95, f: 1, label: 'Enthroned at Kashihara below Mount Unebi', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.05, label: 'Heaven and earth part, and the hidden gods appear in high heaven', status: 'reading' },
		{ beat: 'creation', t: 1.1, label: 'Izanagi and Izanami stir the brine and the first island forms', status: 'reading' },
		{ beat: 'hubris', t: 1.25, label: 'The marriage rite is done in the wrong order and the first child is the leech child', status: 'reading' },
		{ beat: 'golden-age', t: 1.7, label: 'The islands and the gods of nature are born', status: 'reading' },
		{ beat: 'fall', t: 2.1, label: 'Fire is born and Izanami dies: the first death', status: 'reading' },
		{ beat: 'descent', t: 2.4, label: 'Izanagi goes down to Yomi to bring her back', who: 'izanagi', status: 'reading' },
		{ beat: 'betrayal', t: 2.45, label: 'He breaks his word and looks', who: 'izanagi', status: 'reading' },
		{ beat: 'return', t: 3.05, label: 'Izanagi comes back and washes off the dead', who: 'izanagi', status: 'reading' },
		{ beat: 'exile', t: 3.3, label: 'Susanoo is banished for weeping for his mother', who: 'susanoo', status: 'reading' },
		{ beat: 'betrayal', t: 4.1, label: 'Susanoo wrecks his sister\u2019s fields and halls', who: 'susanoo', status: 'reading' },
		{ beat: 'long-defeat', t: 4.4, label: 'The sun hides and all the gods\u2019 voices swarm like summer flies', status: 'reading' },
		{ beat: 'turn', t: 4.8, label: 'Uzume dances, the gods laugh, and the sun comes out', status: 'reading' },
		{ beat: 'exile', t: 4.9, label: 'Susanoo is driven down out of heaven', who: 'susanoo', status: 'reading' },
		{ beat: 'call', t: 5.2, label: 'An old couple weeping for the last of eight daughters', who: 'susanoo', status: 'reading' },
		{ beat: 'hidden-heir', t: 6.1, label: '\u014cnamuji, the youngest, carries his brothers\u2019 bags', who: 'okuninushi', status: 'reading' },
		{ beat: 'descent', t: 6.6, label: '\u014cnamuji in the underworld, the room of snakes', who: 'okuninushi', status: 'reading' },
		{ beat: 'mentor', t: 6.7, label: 'Susanoo tests him and then names him master of the land', who: 'okuninushi', status: 'reading' },
		{ beat: 'fellowship', t: 6.85, label: 'He and Sukunabikona build the country together', who: 'okuninushi', status: 'reading' },
		{ beat: 'temptation', t: 7.3, label: 'Heaven\u2019s envoys go over to \u014ckuninushi and want the land for themselves', status: 'reading' },
		{ beat: 'restoration', t: 8.3, label: 'The sun\u2019s grandson comes down with the mirror, jewels and sword', status: 'reading' },
		{ beat: 'hubris', t: 8.7, label: 'Ninigi sends back the rock princess, and his line\u2019s lives are short', status: 'reading' },
		{ beat: 'descent', t: 9.3, label: 'Hoori goes down to the sea god\u2019s palace', status: 'reading' },
		{ beat: 'fading', t: 9.8, label: 'Toyotamahime shuts the road between land and sea', status: 'reading' },
		{ beat: 'mentor-death', t: 10.45, label: 'Itsuse, the elder brother who led, dies of his wound', who: 'jimmu', status: 'reading' },
		{ beat: 'turn', t: 10.6, label: 'A sword from heaven wakes the fainting army at Kumano', who: 'jimmu', status: 'reading' },
		{ beat: 'restoration', t: 10.95, label: 'Jimmu enthroned at Kashihara', who: 'jimmu', status: 'reading' },
		{ beat: 'next-generation', t: 11.2, label: 'The sun\u2019s line rules, and the chronicles turn into history', status: 'reading' },
		{ beat: 'sacrifice', t: 11.6, label: 'Ototachibana-hime goes into the sea to calm it for Yamato Takeru', status: 'reading' }
	],
	forces: {
		energy: null,
		noEnergy: 'No single power runs through the world. The nearest is musubi, the power of growth and becoming in the names of the first gods, but the story never treats it as a force of its own.',
		divine: { name: 'Amaterasu', gloss: 'The sun goddess and the imperial ancestor, at the centre of the court\u2019s story. But she is not the creator and not supreme: she is born late, hides from her brother, and the other gods plan around her. Takamimusuhi often gives the orders with her. Myriad kami share the world.', src: 'eos' },
		concepts: [
			{ name: 'Kami', gloss: 'Gods, spirits and powers, from the sun to a mountain or a fox. Anything out of the ordinary that fills people with awe. There are said to be eight hundred myriads of them.', src: 'eos' },
			{ name: 'Musubi', gloss: 'Generative power, the root of the names Takamimusuhi and Kamimusuhi, two of the first three gods. Kamimusuhi revives \u014cnamuji and sends Sukunabikona.', src: 'eos' },
			{ name: 'Kegare and harae', gloss: 'Pollution and its washing away. Death, blood and Susanoo\u2019s offences pollute; Izanagi\u2019s washing after Yomi is the first purification, and the sun is born from it.', src: 'kojiki' },
			{ name: 'The three regalia', gloss: 'The mirror from the cave, the curved jewels and the sword from the serpent, given to Ninigi. Still passed on at every enthronement, and never shown.', src: 'kojiki' }
		]
	},
	cover: {
		src: '/arc/japanese/cover-iwato.webp',
		title: 'The sun comes out of the rock cave',
		credit: 'Shunsai Toshimasa, Iwato kagura no kigen (The Origin of the Iwato Kagura), woodblock triptych, 1887',
		licence: 'Public domain',
		kind: 'art',
		alt: 'Amaterasu, haloed by orange sunrays, steps out of a dark rock while Ame-no-Uzume dances below in red trousers and the gods around them cry out, with a drum and a mirror and jewels hung on a tree.',
		t: 4.8
	},
	picturesTitle: 'Ukiyo-e and the paintings of Aoki Shigeru',
	pictures: [
		{ src: '/arc/japanese/eitaku-izanagi-izanami.webp', title: 'Izanagi and Izanami stir the sea with the jewelled spear', credit: 'Kobayashi Eitaku, ink and colour on paper, 1880s', licence: 'Public domain', kind: 'art', alt: 'Two figures in flowing white robes and long black hair stand on clouds, one holding a long spear hung with jewels down towards the sea.', t: 1.1 },
		{ src: '/arc/japanese/aoki-yomotsuhirasaka.webp', title: 'Yomotsuhirasaka, the slope between the living and the dead', credit: 'Aoki Shigeru, watercolour, 1903, University Art Museum, Tokyo University of the Arts', licence: 'Public domain', kind: 'art', alt: 'Dim green-blue darkness with pale, half-seen figures drifting upward through it.', t: 2.8 },
		{ src: '/arc/japanese/yoshitoshi-susanoo-orochi.webp', title: 'Susanoo slays the eight-forked serpent', credit: 'Tsukioka Yoshitoshi, Nippon ryakushi (A Brief History of Japan), woodblock triptych, 1887', licence: 'Public domain', kind: 'art', alt: 'A night scene in deep blue: Susanoo leaps with his sword over white-crested waves at a red-eyed serpent rising on the right.', t: 5.5 },
		{ src: '/arc/japanese/gakutei-hare-of-inaba.webp', title: 'Prince Okuni (?) and a Hare', credit: 'Yashima Gakutei, surimono woodblock print, probably 1819, Metropolitan Museum of Art', licence: 'CC0', kind: 'art', alt: 'A smiling prince in a richly patterned white robe and crown, with a bag over his shoulder and a small white hare at his feet, beside a poem.', t: 6.15 },
		{ src: '/arc/japanese/aoki-palace-sea-god.webp', title: 'The palace of the sea god', credit: 'Aoki Shigeru, Wadatsumi no iroko no miya, oil on canvas, 1907, Ishibashi Museum of Art', licence: 'Public domain', kind: 'art', alt: 'A tall painting: a young man sits in a tree at the top, while below two women in red and white stand by a well among blue-green sea light.', t: 9.3 },
		{ src: '/arc/japanese/yoshitoshi-jimmu.webp', title: 'Jimmu and the golden kite', credit: 'Tsukioka Yoshitoshi, Dai Nihon meishō kagami (Mirror of Famous Generals of Great Japan), woodblock print, 1880', licence: 'Public domain', kind: 'art', alt: 'A bearded leader in white robes raises his hand beside a tall bow on which a bird perches against a blazing yellow sun, while enemy soldiers fall back below.', t: 10.85 },
		{ src: '/arc/japanese/aoki-yamato-takeru.webp', title: 'Yamato Takeru', credit: 'Aoki Shigeru, oil on canvas, 1906, Tokyo National Museum', licence: 'Public domain', kind: 'art', alt: 'A young warrior in an ancient helmet and beaded necklace stands in dark, muted browns, holding a long sword.', t: 11.5 }
	],
	lineage: {
		title: 'From Izanagi to the first emperor',
		people: [
			{ id: 'izanagi', name: 'Izanagi', partners: ['izanami'], character: 'izanagi' },
			{ id: 'izanami', name: 'Izanami', character: 'izanami' },
			{ id: 'amaterasu', name: 'Amaterasu', parents: ['izanagi'], alt: { parents: ['izanagi', 'izanami'], who: 'Nihon Shoki main text' }, character: 'amaterasu' },
			{ id: 'tsukuyomi', name: 'Tsukuyomi', parents: ['izanagi'], alt: { parents: ['izanagi', 'izanami'], who: 'Nihon Shoki main text' } },
			{ id: 'susanoo', name: 'Susanoo', parents: ['izanagi'], alt: { parents: ['izanagi', 'izanami'], who: 'Nihon Shoki main text' }, partners: ['kushinada'], character: 'susanoo' },
			{ id: 'kushinada', name: 'Kushinadahime' },
			{ id: 'oshihomimi', name: 'Ame-no-oshihomimi', parents: ['amaterasu'] },
			{ id: 'okuninushi', name: '\u014ckuninushi', parents: ['susanoo', 'kushinada'], alt: { parents: ['susanoo'], who: 'Kojiki: six generations after Susanoo' }, partners: ['suseri'], character: 'okuninushi' },
			{ id: 'suseri', name: 'Suseri-bime', parents: ['susanoo'] },
			{ id: 'ninigi', name: 'Ninigi', parents: ['oshihomimi'], partners: ['konohana'] },
			{ id: 'konohana', name: 'Konohanasakuya-hime' },
			{ id: 'hoderi', name: 'Hoderi, the sea prince', parents: ['ninigi', 'konohana'] },
			{ id: 'hoori', name: 'Hoori, the mountain prince', parents: ['ninigi', 'konohana'], partners: ['toyotama'] },
			{ id: 'toyotama', name: 'Toyotamahime' },
			{ id: 'ugaya', name: 'Ugayafukiaezu', parents: ['hoori', 'toyotama'], partners: ['tamayori'] },
			{ id: 'tamayori', name: 'Tamayori-bime' },
			{ id: 'itsuse', name: 'Itsuse', parents: ['ugaya', 'tamayori'] },
			{ id: 'jimmu', name: 'Jimmu', parents: ['ugaya', 'tamayori'], character: 'jimmu' }
		]
	},
	misfit:
		'Japanese myth does not end: there is no last battle and no fading of the gods. It runs straight from the gods into the line of emperors, and the band ends where the reigns of men take over. Death comes early, with Izanami, and the great fall is the sun hiding for a while, healed by laughter. The heroes are many and serial, and the central power is handed over, not won: \u014ckuninushi gives up the land he built.'
};
