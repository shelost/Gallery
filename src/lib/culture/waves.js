/**
 * The waves of cultural capture, oldest first, each with the heroes it carried abroad.
 * `start`/`end` are the years the wave was spreading fastest; `tail` is true if it is still alive today.
 * Each hero has a `kind` from KINDS. A hero with `img` uses an image from images.js;
 * one without gets a typographic card with `glyph`.
 */

/** The kinds of influence a hero can be, in the order the cards are grouped. */
export const KINDS = [
	{ id: 'sacred', name: 'Sacred', note: 'Gods, prophets, patriarchs, saints', color: '#95701f' },
	{ id: 'hero', name: 'Culture hero', note: 'Legendary and fictional heroes', color: '#3f7f8c' },
	{ id: 'historical', name: 'Historical', note: 'Real rulers, generals and travellers', color: '#7b6450' },
	{ id: 'thinker', name: 'Thinker', note: 'Philosophers, scientists, writers', color: '#5866a3' },
	{ id: 'music', name: 'Music', note: 'Composers and performers', color: '#bb5174' },
	{ id: 'screen', name: 'Film & TV', note: 'Films, shows and their makers', color: '#55555f' },
	{ id: 'games', name: 'Games', note: 'Video games and players', color: '#4f9150' },
	{ id: 'brand', name: 'Brand', note: 'Mascots and products', color: '#d0812b' }
];

export const WAVES = [
	{
		id: 'judaic',
		n: 1,
		name: 'Judaic',
		era: 'Ancient',
		start: -1000,
		end: 400,
		tail: true,
		color: '#3d63a8',
		ink: 'light-dark(#355a9e, #709ae3)',
		reach: 'The whole Abrahamic world: Europe, the Middle East, Africa and the Americas',
		heroes: [
			{ name: 'Abraham', native: 'אַבְרָהָם · Ibrāhīm', kind: 'sacred', img: 'abraham', line: 'Father of nations. Jews, Christians and Muslims all count him as their own; the Quran calls him the friend of God.' },
			{ name: 'Isaac', native: 'יִצְחָק · Isḥāq', kind: 'sacred', img: 'isaac', line: 'The son bound on the altar and spared at the last moment.' },
			{ name: 'Jacob', native: 'יַעֲקֹב · Yaʿqūb', kind: 'sacred', img: 'jacob', line: 'Wrestled with God and was renamed Israel. His twelve sons are the twelve tribes.' },
			{ name: 'Joseph', native: 'יוֹסֵף · Yūsuf', kind: 'sacred', img: 'joseph', line: 'Sold by his brothers, rose to run Egypt. The Quran calls his story the best of stories.' },
			{ name: 'Moses', native: 'מֹשֶׁה · Mūsā', kind: 'sacred', img: 'moses', line: 'Led the slaves out of Egypt and brought the law down the mountain. Named in the Quran more than any other person.' },
			{ name: 'Mary', native: 'מִרְיָם · Maryam', kind: 'sacred', img: 'mary', line: 'Mother of Jesus. The only woman the Quran names, with a whole chapter after her.' },
			{ name: 'John', native: 'יוֹחָנָן · Yaḥyā', kind: 'sacred', img: 'john', line: 'Yohanan, “God is gracious”. The most copied name in the world: Juan, Jean, Johann, Ivan, Giovanni, Seán.' },
			{ name: 'David', native: 'דָּוִד · Dāwūd', kind: 'historical', img: 'david', line: 'The shepherd boy who killed a giant and became king. Every underdog is a David.' },
			{ name: 'Solomon', native: 'שְׁלֹמֹה · Sulaymān', kind: 'historical', img: 'solomon', line: 'The wise king. Ethiopia’s emperors claimed to descend from him and the Queen of Sheba.' }
		]
	},
	{
		id: 'hellenic',
		n: 2,
		name: 'Hellenic',
		era: 'Ancient',
		start: -800,
		end: 400,
		tail: true,
		color: '#b8782a',
		ink: 'light-dark(#8b4f00, #d69449)',
		reach: 'The West, by way of Rome, the Church and the Renaissance; the Islamic world through its philosophers',
		heroes: [
			{ name: 'Zeus', native: 'Ζεύς · Jupiter', kind: 'sacred', img: 'zeus', line: 'King of the gods. Rome called him Jupiter, and so do we, for the biggest planet.' },
			{ name: 'Hera', native: 'Ἥρα · Juno', kind: 'sacred', img: 'hera', line: 'Queen of heaven, goddess of marriage. Her Roman name is probably why June is the month for weddings.' },
			{ name: 'Poseidon', native: 'Ποσειδῶν · Neptune', kind: 'sacred', img: 'poseidon', line: 'The sea and the earthquake. A planet since 1846.' },
			{ name: 'Hades', native: 'ᾅδης · Pluto', kind: 'sacred', img: 'hades', line: 'God of the dead, whose name became the name of the place.' },
			{ name: 'Apollo', native: 'Ἀπόλλων', kind: 'sacred', img: 'apollo', line: 'Sun, music, reason. The name America gave the programme that put men on the Moon.' },
			{ name: 'Athena', native: 'Ἀθηνᾶ · Minerva', kind: 'sacred', img: 'athena', line: 'Wisdom and war. Athens is hers, and so is the owl on so many university crests.' },
			{ name: 'Heracles', native: 'Ἡρακλῆς · Hercules', kind: 'hero', img: 'heracles', line: 'Twelve labours. The template for every strongman since.' },
			{ name: 'Achilles', native: 'Ἀχιλλεύς', kind: 'hero', img: 'achilles', line: 'The best of the Greeks at Troy, and still the name of a tendon.' },
			{ name: 'Odysseus', native: 'Ὀδυσσεύς · Ulysses', kind: 'hero', img: 'odysseus', line: 'Ten years getting home. Every long journey is an odyssey.' },
			{ name: 'Socrates', native: 'Σωκράτης', kind: 'thinker', img: 'socrates', line: 'Wrote nothing, asked questions until Athens killed him. Law schools still teach his way.' },
			{ name: 'Plato', native: 'Πλάτων', kind: 'thinker', img: 'plato', line: 'Founded the Academy, which is why every school wants to be one.' },
			{ name: 'Aristotle', native: 'Ἀριστοτέλης', kind: 'thinker', img: 'aristotle', line: 'Tutor of Alexander. Arabic philosophers called him simply the First Teacher.' },
			{ name: 'Archimedes', native: 'Ἀρχιμήδης', kind: 'thinker', img: 'archimedes', line: 'Eureka. The lever, the bath and the first good value for pi.' }
		]
	},
	{
		id: 'dharmic',
		n: 3,
		name: 'Dharmic',
		era: 'Ancient to medieval',
		start: -500,
		end: 1200,
		tail: true,
		color: '#e0752d',
		ink: 'light-dark(#a33d00, #f1853f)',
		reach: 'All of Asia east of Persia: Buddhism to China, Korea and Japan; Hindu epics and Buddhism to Southeast Asia',
		heroes: [
			{ name: 'The Buddha', native: 'Siddhārtha Gautama', kind: 'sacred', img: 'buddha', line: 'A prince who left his palace to end suffering. His birthday is a public holiday from Seoul to Colombo.' },
			{ name: 'Guanyin', native: 'Avalokiteśvara · 觀音 · Gwaneum · Kannon', kind: 'sacred', img: 'guanyin', line: 'The bodhisattva of compassion, who became a goddess in China. Canon, the camera company, is named after Kannon.' },
			{ name: 'Maitreya', native: '彌勒 · Mireuk', kind: 'sacred', img: 'maitreya', line: 'The Buddha still to come. Korea’s gilt-bronze Pensive Bodhisattva is one of its best-loved national treasures.' },
			{ name: 'Ganesha', native: 'गणेश', kind: 'sacred', img: 'ganesha', line: 'The elephant-headed remover of obstacles, worshipped from Mumbai to Bangkok.' },
			{ name: 'Krishna', native: 'कृष्ण', kind: 'sacred', img: 'krishna', line: 'The cowherd god who speaks the Bhagavad Gita. Hare Krishna chanters took him to every Western city.' },
			{ name: 'Garuda', native: 'गरुड', kind: 'sacred', img: 'garuda', line: 'Vishnu’s eagle. Indonesia’s national emblem and airline, and the seal of the Thai king.' },
			{ name: 'Rama', native: 'राम · Ramakien', kind: 'hero', img: 'rama', line: 'The exiled prince of the Ramayana. Thailand’s kings take his name, and its version of his epic is painted round the Grand Palace.' },
			{ name: 'Hanuman', native: 'हनुमान्', kind: 'hero', img: 'hanuman', line: 'The monkey general who leaps the sea to Lanka, here on the walls of Bangkok’s Wat Phra Kaew. Some scholars think he helped inspire Sun Wukong.' },
			{ name: 'Arjuna', native: 'अर्जुन', kind: 'hero', img: 'arjuna', line: 'The archer of the Mahabharata. Java’s shadow puppets still play him, and his chariot stands in central Jakarta.' },
			{ name: 'Ashoka', native: 'अशोक', kind: 'historical', img: 'ashoka', line: 'The emperor who turned to Buddhism after a bloody war and sent monks abroad. His lion capital is India’s emblem.' },
			{ name: 'Xuanzang', native: '玄奘', kind: 'historical', img: 'xuanzang', line: 'Walked to India for the scriptures in the 7th century. Journey to the West is his story, with a monkey added.' },
			{ name: 'Bodhidharma', native: '達磨 · Daruma', kind: 'historical', img: 'bodhidharma', line: 'Brought Zen to China, legend says. Japan’s red Daruma dolls are him.' }
		]
	},
	{
		id: 'sinic',
		n: 4,
		name: 'Sinic',
		era: 'Ancient to the 19th century',
		start: -221,
		end: 1890,
		tail: true,
		color: '#b8372b',
		ink: 'light-dark(#aa291f, #f77261)',
		reach: 'East Asia: China, Korea, Japan and Vietnam, and the Chinese diaspora of Southeast Asia',
		heroes: [
			{ name: 'Yao', native: '堯', kind: 'hero', img: 'yao', line: 'The sage king who gave the throne to the worthiest man, not to his son.' },
			{ name: 'Shun', native: '舜', kind: 'hero', img: 'shun', line: 'Yao’s chosen heir, the model son. “The days of Yao and Shun” still means a golden age.' },
			{ name: 'The 108 of Water Margin', native: '水滸傳', kind: 'hero', img: 'shuihu', line: 'Outlaws of the marsh. Kuniyoshi’s woodblock prints of them started a tattoo craze in 1820s Edo.' },
			{ name: 'Sun Wukong', native: '孫悟空', kind: 'hero', img: 'wukong', line: 'The Monkey King. In Japanese his name is Son Gokū, which is where Dragon Ball’s hero got his.' },
			{ name: 'Qin Shi Huang', native: '秦始皇', kind: 'historical', img: 'qin', line: 'The first emperor. One script, one set of weights, one width of axle, one wall.' },
			{ name: 'Liu Bang', native: '劉邦', kind: 'historical', img: 'liubang', line: 'A village official who founded the Han. His dynasty named the people and their writing: hanzi, kanji, hanja.' },
			{ name: 'Cao Cao', native: '曹操', kind: 'historical', img: 'caocao', line: 'The great villain of the Three Kingdoms. In Chinese, “speak of Cao Cao and Cao Cao arrives.”' },
			{ name: 'Liu Bei', native: '劉備', kind: 'historical', img: 'liubei', line: 'The humane pretender, who swore brotherhood with Guan Yu and Zhang Fei in a peach garden.' },
			{ name: 'Guan Yu', native: '關羽', kind: 'historical', img: 'guanyu', line: 'The loyal general, now a god. His red face watches over shops, restaurants and police stations.' },
			{ name: 'Zhuge Liang', native: '諸葛亮', kind: 'historical', img: 'zhuge', line: 'The strategist in the feather fan. His name still means a mastermind.' },
			{ name: 'Confucius', native: '孔子', kind: 'thinker', img: 'confucius', line: 'The teacher. For about a thousand years, the state exams of China, Korea and Vietnam tested his books.' }
		]
	},
	{
		id: 'islamic',
		n: 5,
		name: 'Islamic',
		era: '7th to 17th century',
		start: 632,
		end: 1650,
		tail: true,
		color: '#1f8a7a',
		ink: 'light-dark(#00695b, #4daf9e)',
		reach: 'The Middle East and North Africa, and Southeast Asia by way of traders and Sufi preachers',
		heroes: [
			{ name: 'Muhammad', native: 'مُحَمَّد', kind: 'sacred', img: 'muhammad', pos: '4% 92%', line: 'The Prophet. Never pictured, so his name in calligraphy stands for him, as in the roundels of Hagia Sophia.' },
			{ name: 'Ali', native: 'عَلِيّ', kind: 'sacred', img: 'ali', line: 'The Prophet’s cousin and son-in-law, the fourth caliph, and for Shia Muslims the first imam.' },
			{ name: 'Sunan Kalijaga', native: 'Wali Songo', kind: 'sacred', img: 'kalijaga', line: 'One of the nine saints who brought Islam to Java, partly by telling it through the shadow puppets the Javanese already loved.' },
			{ name: 'Scheherazade', native: 'شهرزاد', kind: 'hero', img: 'scheherazade', line: 'Saves her own life by telling a king a story a night, for a thousand and one nights.' },
			{ name: 'Sinbad', native: 'السندباد', kind: 'hero', img: 'sinbad', line: 'The sailor of Basra: seven voyages through the trade routes of the Indian Ocean.' },
			{ name: 'Aladdin', native: 'علاء الدين', kind: 'hero', img: 'aladdin', line: 'The poor boy with the lamp. Added to the Nights by a Frenchman, made a global hero by Disney.' },
			{ name: 'Ali Baba', native: 'علي بابا', kind: 'hero', img: 'alibaba', line: 'Open sesame. China’s largest e-commerce company is named after him.' },
			{ name: 'Hang Tuah', native: 'Melaka', kind: 'hero', img: 'hangtuah', line: 'The legendary warrior of the Malacca sultanate, Malaysia’s model of loyalty.' },
			{ name: 'Harun al-Rashid', native: 'هارون الرشيد', kind: 'historical', img: 'harun', line: 'Caliph of Baghdad at its height, and the caliph who wanders through the Thousand and One Nights.' },
			{ name: 'Saladin', native: 'صلاح الدين', kind: 'historical', img: 'saladin', line: 'Took Jerusalem back from the Crusaders in 1187, and was admired even by his enemies for his mercy.' },
			{ name: 'Mansa Musa', native: 'Mali', kind: 'historical', img: 'mansamusa', line: 'King of Mali, whose pilgrimage to Mecca spent so much gold that it lowered gold’s price in Cairo.' },
			{ name: 'Ibn Battuta', native: 'ابن بطوطة', kind: 'historical', img: 'battuta', line: 'Travelled from Morocco to China and back, through a world where Islam made him at home almost everywhere.' },
			{ name: 'Mehmed II', native: 'Fatih', kind: 'historical', img: 'mehmed', line: 'The Conqueror. Took Constantinople in 1453 and made it Istanbul.' },
			{ name: 'Suleiman', native: 'Kanuni', kind: 'historical', img: 'suleiman', line: 'The Magnificent to Europe, the Lawgiver to the Turks. The Ottoman Empire at its height.' },
			{ name: 'Avicenna', native: 'ابن سينا', kind: 'thinker', img: 'avicenna', line: 'Ibn Sina. His Canon of Medicine was a standard textbook in European universities for centuries.' },
			{ name: 'Al-Khwarizmi', native: 'الخوارزمي', kind: 'thinker', img: 'khwarizmi', line: 'His book gave us the word algebra, and his name gave us the word algorithm.' },
			{ name: 'Rumi', native: 'مولانا', kind: 'thinker', img: 'rumi', line: 'The Sufi poet of love, master of the whirling dervishes, and a bestseller in English eight centuries later.' }
		]
	},
	{
		id: 'european',
		n: 6,
		name: 'European',
		era: '17th to 19th century',
		start: 1600,
		end: 1945,
		tail: true,
		color: '#7d4c94',
		ink: 'light-dark(#77468e, #bb87d4)',
		reach: 'The colonial world and East Asia: Latin America, Africa, South and Southeast Asia, Meiji Japan',
		heroes: [
			{ name: 'Don Quixote', native: 'Don Quijote', kind: 'hero', img: 'quixote', line: 'The first modern novel’s mad knight. Japan’s biggest discount chain is named after him.' },
			{ name: 'Cinderella', native: 'Cendrillon', kind: 'hero', img: 'cinderella', line: 'Perrault’s 1697 version, glass slipper and all. Half of all television romance is her story.' },
			{ name: 'The Little Mermaid', native: 'Andersen, 1837', kind: 'hero', img: 'littlemermaid', line: 'Andersen’s mermaid and ugly duckling: the fairy tales in every school reader.' },
			{ name: 'Joan of Arc', native: 'Jeanne d’Arc', kind: 'historical', img: 'joan', line: 'The girl in armour who saved France. Now a stock heroine of Japanese games and anime.' },
			{ name: 'Marie Antoinette', native: 'Versailles', kind: 'historical', img: 'antoinette', line: 'The doomed queen. A 1972 manga about her court, The Rose of Versailles, made Versailles a Japanese dream.' },
			{ name: 'Napoleon', native: 'Bonaparte', kind: 'historical', img: 'napoleon', line: 'The self-made emperor. His civil code became the model for law from Latin America to Egypt to Japan.' },
			{ name: 'Mozart', native: 'Wolfgang Amadeus', kind: 'music', img: 'mozart', line: 'The child genius. His music became the sound of a good education from Tokyo to Seoul.' },
			{ name: 'Beethoven', native: 'Ludwig van', kind: 'music', img: 'beethoven', line: 'Japan sings his Ninth every December, sometimes in choirs of ten thousand.' }
		]
	},
	{
		id: 'anglo',
		n: 7,
		name: 'Anglo',
		era: '19th and 20th century',
		start: 1815,
		end: 2008,
		tail: true,
		color: '#2c7a5c',
		ink: 'light-dark(#15684b, #5fab8b)',
		reach: 'Everywhere, through the British Empire, then Hollywood, then the internet',
		heroes: [
			{ name: 'King Arthur', native: 'Camelot', kind: 'hero', img: 'arthur', line: 'The once and future king, revived by the Victorians as the model gentleman.' },
			{ name: 'Robin Hood', native: 'Sherwood', kind: 'hero', img: 'robinhood', line: 'Robs the rich, gives to the poor. The outlaw every country has copied.' },
			{ name: 'Sherlock Holmes', native: '1887', kind: 'hero', img: 'sherlock', line: 'The detective as scientist. Japan’s Detective Conan is named after his author.' },
			{ name: 'Superman', native: '1938 · DC', kind: 'hero', img: 'superman', line: 'The first superhero: a god from a dead planet, raised on a Kansas farm.' },
			{ name: 'James Bond', native: '1953', kind: 'hero', img: 'bond', line: 'Britain as the best-dressed man in the room, twenty-five films and counting.' },
			{ name: 'The Lord of the Rings', native: 'Tolkien, 1954', kind: 'hero', img: 'lotr', line: 'Tolkien set out to give England a mythology, and gave one to everyone.' },
			{ name: 'Harry Potter', native: '1997', kind: 'hero', img: 'potter', line: 'More than 500 million copies. The best-selling book series ever written.' },
			{ name: 'Shakespeare', native: '1564–1616', kind: 'thinker', img: 'shakespeare', line: 'Taught in schools on every continent the Empire touched. Romeo and Juliet is everyone’s love story.' },
			{ name: 'Elvis Presley', native: '1956', kind: 'music', img: 'elvis', line: 'Rock and roll, and the template for every pop idol since.' },
			{ name: 'The Beatles', native: '1963', kind: 'music', img: 'beatles', line: 'Four boys from Liverpool, the first band the whole world screamed at.' },
			{ name: 'Mickey Mouse', native: '1928 · Disney', kind: 'screen', img: 'mickey', line: 'Disney’s mouse, the first global brand that was a face.' },
			{ name: 'Star Wars', native: '1977', kind: 'screen', img: 'starwars', line: 'A myth built on purpose, from Joseph Campbell’s hero’s journey.' },
			{ name: 'The Avengers', native: 'Stan Lee · Marvel', kind: 'screen', img: 'avengers', line: 'A pantheon for the 21st century. Endgame was briefly the highest-grossing film ever made.' }
		]
	},
	{
		id: 'japanese',
		n: 8,
		name: 'Japonic',
		era: 'Late 20th century',
		start: 1952,
		end: 2010,
		tail: true,
		color: '#c8423f',
		ink: 'light-dark(#ac2528, #fa7068)',
		reach: 'East and Southeast Asia first, then Latin America, the Middle East and everywhere with a television',
		heroes: [
			{ name: 'Astro Boy', native: 'Tezuka, 1952', kind: 'hero', img: 'astroboy', line: 'Osamu Tezuka’s robot boy. Tezuka borrowed Disney’s big eyes and invented the look of anime.' },
			{ name: 'Doraemon', native: '1969', kind: 'hero', img: 'doraemon', pos: '8% 70%', line: 'The robot cat from the future, loved from Vietnam to Indonesia. Japan made him its first anime ambassador.' },
			{ name: 'Son Goku', native: '1984 · Dragon Ball', kind: 'hero', img: 'goku', line: 'Sun Wukong, reborn. In 2018 cities across Latin America screened his final fight in their public squares.' },
			{ name: 'Sailor Moon', native: 'Takeuchi, 1991', kind: 'hero', img: 'sailormoon', line: 'Naoko Takeuchi’s magical girls, the first anime heroines a generation of girls abroad grew up on.' },
			{ name: 'One Piece', native: '1997', kind: 'hero', img: 'onepiece', line: 'More than 500 million copies. In 2025 its straw-hat flag flew over protests from Jakarta and Kathmandu to Dili.' },
			{ name: 'Naruto', native: '1999', kind: 'hero', img: 'naruto', line: 'The orphan ninja who wants to be seen. A generation everywhere learned what a ninja is from him.' },
			{ name: 'Godzilla', native: '1954', kind: 'screen', img: 'godzilla', line: 'The monster born of the bomb, and still Japan’s best-known export to Hollywood.' },
			{ name: 'Seven Samurai', native: 'Kurosawa, 1954', kind: 'screen', img: 'sevensamurai', line: 'Remade as The Magnificent Seven. Star Wars borrowed from Kurosawa too.' },
			{ name: 'Spirited Away', native: 'Miyazaki, 2001', kind: 'screen', img: 'spiritedaway', line: 'A bathhouse for Shinto gods. The rare anime built from Japan’s own myths, and it won the Oscar.' },
			{ name: 'Super Mario', native: 'Miyamoto, 1985', kind: 'games', img: 'mario', line: 'Shigeru Miyamoto’s plumber, the face of video games for forty years.' },
			{ name: 'Pokémon', native: '1996', kind: 'games', img: 'pokemon', line: 'The highest-grossing media franchise in the world.' },
			{ name: 'Hello Kitty', native: '1974 · Sanrio', kind: 'brand', img: 'kitty', line: 'A cat with no mouth, on everything. Cuteness as an export industry.' }
		]
	},
	{
		id: 'korean',
		n: 9,
		name: 'Koreanic',
		era: '21st century',
		start: 1999,
		end: 2026,
		tail: false,
		color: '#d44a86',
		ink: 'light-dark(#aa1e63, #fb6ea8)',
		reach: 'The Global South: Southeast Asia, Latin America, the Middle East, and more every year',
		heroes: [
			{ name: 'Gangnam Style', native: 'PSY, 2012', kind: 'music', img: 'psy', line: 'The first video on YouTube to reach a billion views.' },
			{ name: 'BTS', native: '2013', kind: 'music', img: 'bts', line: 'The first Korean act to top the Billboard Hot 100. Spoke at the UN and the White House.' },
			{ name: 'Blackpink', native: '2016', kind: 'music', img: 'blackpink', line: 'For years the most-subscribed music act on YouTube.' },
			{ name: 'Winter Sonata', native: '2002', kind: 'screen', img: 'wintersonata', line: 'The drama that started the wave in Japan. Fans still come to Nami Island to stand where the couple stood.' },
			{ name: 'Jewel in the Palace', native: 'Dae Jang Geum, 2003', kind: 'screen', img: 'janggeum', line: 'A palace cook who becomes the king’s physician. It drew enormous audiences in Iran and across the Middle East.' },
			{ name: 'Parasite', native: 'Bong Joon Ho, 2019', kind: 'screen', img: 'parasite', line: 'The first film not in English to win the Oscar for Best Picture.' },
			{ name: 'Squid Game', native: '2021', kind: 'screen', img: 'squidgame', line: 'Netflix’s most-watched series ever. A Korean drama about debt, understood everywhere there is debt.' },
			{ name: 'KPop Demon Hunters', native: '2025', kind: 'screen', img: 'kpdh', line: 'Korean shamans, grim reapers and a folk-art tiger, made by an American studio. Netflix’s most-watched film ever.' }
		]
	}
];

/** Regions for the reach matrix, roughly west to east. */
export const REGIONS = [
	{ id: 'west', name: 'Europe & North America' },
	{ id: 'latam', name: 'Latin America' },
	{ id: 'mena', name: 'Middle East & North Africa' },
	{ id: 'africa', name: 'Sub-Saharan Africa' },
	{ id: 'south', name: 'South Asia' },
	{ id: 'sea', name: 'Southeast Asia' },
	{ id: 'east', name: 'East Asia' }
];

/** How deep each wave sank into each region, 0 (barely) to 3 (it is the culture). My judgment, not a measurement. */
export const REACH = {
	judaic: { west: 3, latam: 3, mena: 3, africa: 3, south: 2, sea: 2, east: 1 },
	hellenic: { west: 3, latam: 2, mena: 2, africa: 1, south: 1, sea: 1, east: 1 },
	dharmic: { west: 1, latam: 0, mena: 0, africa: 0, south: 3, sea: 3, east: 3 },
	sinic: { west: 0, latam: 0, mena: 0, africa: 0, south: 0, sea: 2, east: 3 },
	islamic: { west: 1, latam: 0, mena: 3, africa: 2, south: 2, sea: 3, east: 0 },
	european: { west: 3, latam: 3, mena: 1, africa: 2, south: 2, sea: 2, east: 2 },
	anglo: { west: 3, latam: 2, mena: 2, africa: 2, south: 3, sea: 2, east: 2 },
	japanese: { west: 2, latam: 2, mena: 1, africa: 1, south: 1, sea: 3, east: 3 },
	korean: { west: 1, latam: 2, mena: 1, africa: 1, south: 1, sea: 3, east: 3 }
};

/**
 * Each wave's script, as one glyph in its own writing system, for the small tiles beside its name.
 * `lang` and `dir` let the browser shape and order the glyph; `font` is a stack that has it.
 */
export const SCRIPTS = {
	judaic: { glyph: 'א', name: 'Hebrew aleph', lang: 'he', dir: 'rtl', font: "'SBL Hebrew', 'Times New Roman', serif" },
	hellenic: { glyph: 'Ω', name: 'Greek omega', lang: 'el', dir: 'ltr', font: "'Iowan Old Style', 'Palatino Linotype', Georgia, serif" },
	dharmic: { glyph: 'ॐ', name: 'Devanagari om', lang: 'sa', dir: 'ltr', font: "'Kohinoor Devanagari', 'Devanagari Sangam MN', 'Noto Sans Devanagari', 'Nirmala UI', serif" },
	sinic: { glyph: '文', name: 'Chinese wén, writing', lang: 'zh-Hant', dir: 'ltr', font: "'Songti TC', 'Songti SC', 'Noto Serif CJK TC', 'MingLiU', serif" },
	islamic: { glyph: 'ض', name: 'Arabic ḍād', lang: 'ar', dir: 'rtl', font: "'Geeza Pro', 'Noto Naskh Arabic', 'Traditional Arabic', serif" },
	european: { glyph: 'R', name: 'Roman capital R', lang: 'la', dir: 'ltr', font: "'Trajan Pro', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif" },
	anglo: { glyph: 'a', name: 'Latin a, in a modern sans', lang: 'en', dir: 'ltr', font: "'Helvetica Neue', Helvetica, Arial, sans-serif" },
	japanese: { glyph: 'あ', name: 'Hiragana a', lang: 'ja', dir: 'ltr', font: "'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif CJK JP', serif" },
	korean: { glyph: '한', name: 'Hangul han', lang: 'ko', dir: 'ltr', font: "'AppleMyungjo', 'Nanum Myeongjo', 'Noto Serif CJK KR', 'Batang', serif" }
};

/** @typedef {{ name: string, at: [number, number] }} Place */

/**
 * Where each wave began, and its first moves abroad: the routes that carried it out of its home.
 * Places are [longitude, latitude].
 * @type {Record<string, { home: Place, routes: { from: Place, to: Place, note: string }[] }>}
 */
export const SPREAD = {
	judaic: {
		home: { name: 'Jerusalem', at: [35.2, 31.8] },
		routes: [
			{ from: { name: 'Jerusalem', at: [35.2, 31.8] }, to: { name: 'Rome', at: [12.5, 41.9] }, note: 'Christianity reaches Rome, 1st century' },
			{ from: { name: 'Jerusalem', at: [35.2, 31.8] }, to: { name: 'Aksum', at: [38.7, 14.1] }, note: 'Ethiopia’s kings turn Christian, 4th century' }
		]
	},
	hellenic: {
		home: { name: 'Athens', at: [23.7, 38.0] },
		routes: [
			{ from: { name: 'Athens', at: [23.7, 38.0] }, to: { name: 'Alexandria', at: [29.9, 31.2] }, note: 'Alexander’s Egypt, 4th century BC' },
			{ from: { name: 'Athens', at: [23.7, 38.0] }, to: { name: 'Ai-Khanoum', at: [69.4, 37.2] }, note: 'Greek cities in Bactria, 3rd century BC' }
		]
	},
	dharmic: {
		home: { name: 'Varanasi', at: [83.0, 25.3] },
		routes: [
			{ from: { name: 'Varanasi', at: [83.0, 25.3] }, to: { name: 'Luoyang', at: [112.4, 34.6] }, note: 'Buddhism reaches China, 1st century' },
			{ from: { name: 'Varanasi', at: [83.0, 25.3] }, to: { name: 'Angkor', at: [103.9, 13.4] }, note: 'Hindu kings of Cambodia, 9th century' },
			{ from: { name: 'Varanasi', at: [83.0, 25.3] }, to: { name: 'Java', at: [110.2, -7.6] }, note: 'Borobudur and the Ramayana in Java, 9th century' }
		]
	},
	sinic: {
		home: { name: 'Chang’an', at: [108.9, 34.3] },
		routes: [
			{ from: { name: 'Chang’an', at: [108.9, 34.3] }, to: { name: 'Nara', at: [135.8, 34.7] }, note: 'Japan copies the Tang court, 8th century' },
			{ from: { name: 'Chang’an', at: [108.9, 34.3] }, to: { name: 'Gyeongju', at: [129.2, 35.8] }, note: 'Silla Korea takes Tang law and learning, 7th century' },
			{ from: { name: 'Chang’an', at: [108.9, 34.3] }, to: { name: 'Hanoi', at: [105.8, 21.0] }, note: 'A thousand years of Chinese rule in Vietnam' }
		]
	},
	islamic: {
		home: { name: 'Mecca', at: [39.8, 21.4] },
		routes: [
			{ from: { name: 'Mecca', at: [39.8, 21.4] }, to: { name: 'Córdoba', at: [-4.8, 37.9] }, note: 'Al-Andalus, 8th century' },
			{ from: { name: 'Mecca', at: [39.8, 21.4] }, to: { name: 'Delhi', at: [77.2, 28.6] }, note: 'The Delhi Sultanate, 13th century' },
			{ from: { name: 'Mecca', at: [39.8, 21.4] }, to: { name: 'Malacca', at: [102.3, 2.2] }, note: 'Malacca’s sultans, 15th century' }
		]
	},
	european: {
		home: { name: 'Western Europe', at: [2.4, 48.9] },
		routes: [
			{ from: { name: 'Seville', at: [-6.0, 37.4] }, to: { name: 'Mexico City', at: [-99.1, 19.4] }, note: 'New Spain, 16th century' },
			{ from: { name: 'Lisbon', at: [-9.1, 38.7] }, to: { name: 'Salvador', at: [-38.5, -13.0] }, note: 'Portuguese Brazil, 16th century' },
			{ from: { name: 'Amsterdam', at: [4.9, 52.4] }, to: { name: 'Batavia', at: [106.8, -6.2] }, note: 'The Dutch East Indies, 17th century' }
		]
	},
	anglo: {
		home: { name: 'London', at: [-0.1, 51.5] },
		routes: [
			{ from: { name: 'London', at: [-0.1, 51.5] }, to: { name: 'New York', at: [-74.0, 40.7] }, note: 'The American colonies, 17th century' },
			{ from: { name: 'London', at: [-0.1, 51.5] }, to: { name: 'Calcutta', at: [88.4, 22.6] }, note: 'British India, 18th century' },
			{ from: { name: 'London', at: [-0.1, 51.5] }, to: { name: 'Lagos', at: [3.4, 6.5] }, note: 'British West Africa, 19th century' }
		]
	},
	japanese: {
		home: { name: 'Tokyo', at: [139.7, 35.7] },
		routes: [
			{ from: { name: 'Tokyo', at: [139.7, 35.7] }, to: { name: 'Manila', at: [121.0, 14.6] }, note: 'Anime on Philippine television, 1970s' },
			{ from: { name: 'Tokyo', at: [139.7, 35.7] }, to: { name: 'Bangkok', at: [100.5, 13.8] }, note: 'Manga and anime across Southeast Asia, 1980s' }
		]
	},
	korean: {
		home: { name: 'Seoul', at: [127.0, 37.6] },
		routes: [
			{ from: { name: 'Seoul', at: [127.0, 37.6] }, to: { name: 'Jakarta', at: [106.8, -6.2] }, note: 'K-pop’s second-biggest audience' },
			{ from: { name: 'Seoul', at: [127.0, 37.6] }, to: { name: 'Tehran', at: [51.4, 35.7] }, note: 'Jewel in the Palace on Iranian television, 2000s' }
		]
	}
};

/**
 * How the waves descend from and borrow from one another. `descent` is a line of inheritance
 * (the later wave grew out of the earlier); `influence` is a borrowing between living traditions.
 * `disputed` marks a link historians still argue over.
 * @type {{ from: string, to: string, kind: 'descent' | 'influence', note: string, disputed?: boolean }[]}
 */
export const LINEAGE = [
	{ from: 'judaic', to: 'islamic', kind: 'descent', note: 'Islam keeps the same God and the same prophets, from Abraham and Moses to Mary and Jesus.' },
	{ from: 'judaic', to: 'european', kind: 'descent', note: 'Christendom carried the Bible, and Europe carried Christendom.' },
	{ from: 'hellenic', to: 'european', kind: 'descent', note: 'Rome took Greek gods, art and philosophy; the Renaissance took them again.' },
	{ from: 'european', to: 'anglo', kind: 'descent', note: 'Britain was one of Europe’s colonial powers before it outgrew the rest.' },
	{ from: 'sinic', to: 'japanese', kind: 'descent', note: 'Japan’s writing, law and classics came from China; hiragana grew out of cursive Chinese characters.' },
	{ from: 'sinic', to: 'korean', kind: 'descent', note: 'Korea wrote in Chinese characters and ran Confucian exams until 1894.' },
	{ from: 'dharmic', to: 'sinic', kind: 'influence', note: 'Buddhism reached China in the 1st century and became one of its three teachings.' },
	{ from: 'hellenic', to: 'islamic', kind: 'influence', note: 'Baghdad’s translators turned Aristotle, Euclid and Galen into Arabic.' },
	{ from: 'islamic', to: 'european', kind: 'influence', note: 'Toledo’s translators turned that Arabic learning, Aristotle included, into Latin.' },
	{ from: 'hellenic', to: 'dharmic', kind: 'influence', note: 'Greek-style sculpture in Gandhara, and perhaps the first statues of the Buddha.', disputed: true },
	{ from: 'european', to: 'japanese', kind: 'influence', note: 'Meiji Japan modelled its army, schools and dress on Europe’s; anime adapted European novels.' },
	{ from: 'anglo', to: 'japanese', kind: 'influence', note: 'Tezuka drew his big eyes after Disney and Betty Boop.' },
	{ from: 'anglo', to: 'korean', kind: 'influence', note: 'K-pop was built on American pop, R&B and hip-hop.' },
	{ from: 'japanese', to: 'korean', kind: 'influence', note: 'SM Entertainment modelled its trainee system on Japan’s Johnny & Associates.' }
];
