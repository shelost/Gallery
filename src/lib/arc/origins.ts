/**
 * Where each universe comes from: where the tradition was gathered or first
 * written down, or where a modern story was made. Not where the story is set.
 * `lon`/`lat` in degrees; `place` names the spot; `why` says why this spot.
 */
export const ORIGINS: Record<string, { lon: number; lat: number; place: string; why: string; made?: boolean }> = {
	egyptian: { lon: 31.31, lat: 30.13, place: 'Iunu (Heliopolis), Egypt', why: 'The temple city of Ra, where the creation story of the Ennead took shape.' },
	greek: { lon: 23.08, lat: 38.33, place: 'Ascra, Boeotia, Greece', why: 'Hesiod\u2019s home, where the Theogony set the gods in order; Homer sang across the Aegean in Ionia.' },
	norse: { lon: -21.29, lat: 64.66, place: 'Reykholt, Iceland', why: 'Snorri Sturluson wrote the Prose Edda here around 1220; the poems were gathered in Iceland too.' },
	germanic: { lon: 13.46, lat: 48.57, place: 'Passau, on the Danube', why: 'The Nibelungenlied was most likely written down near Passau around 1200.' },
	chinese: { lon: 112.45, lat: 34.62, place: 'Luoyang, on the Yellow River plain', why: 'The heartland of the early dynasties, where the old stories were gathered.' },
	japanese: { lon: 135.8, lat: 34.69, place: 'Nara, Japan', why: 'The Kojiki was compiled at the court in Nara in 712.' },
	bible: { lon: 35.23, lat: 31.78, place: 'Jerusalem', why: 'The scriptures of Israel were gathered here; Christian writings spread out from it.' },
	bone: { lon: -83.0, lat: 39.96, place: 'Columbus, Ohio', why: 'Jeff Smith drew and self-published Bone here, through his own Cartoon Books.' },
	shahnameh: { lon: 59.517, lat: 36.486, place: 'Tus, Khorasan', why: 'Ferdowsi\u2019s home, where he wrote the poem and where he is buried.' },
	mahabharata: { lon: 78.0, lat: 29.17, place: 'Hastinapura, on the upper Ganges', why: 'The Kuru lands where the epic\u2019s story belongs and its telling grew.' },
	samhan: { lon: 126.98, lat: 37.57, place: 'The Han River valley, Korea', why: 'The land the three Han and the Three Kingdoms fought over.' },
	arthurian: { lon: -3.8, lat: 52.4, place: 'Wales', why: 'The oldest Arthur stories were told in Welsh before Geoffrey and the French poets took them up.' },
	tolkien: { lon: -1.263, lat: 51.774, place: '20 Northmoor Road, Oxford', why: 'Tolkien wrote The Hobbit and most of The Lord of the Rings here.', made: true },
	narnia: { lon: -1.198, lat: 51.753, place: 'The Kilns, Headington, Oxford', why: 'C. S. Lewis wrote the Narnia books at his house here.', made: true },
	harrypotter: { lon: -3.19, lat: 55.95, place: 'Edinburgh, Scotland', why: 'J. K. Rowling finished the first book and wrote the rest here.', made: true },
	starwars: { lon: -122.56, lat: 37.97, place: 'San Anselmo, Marin County, California', why: 'George Lucas wrote Star Wars here; Lucasfilm grew up in Marin.', made: true },
	avatar: { lon: -118.31, lat: 34.18, place: 'Nickelodeon Animation Studio, Burbank', why: 'DiMartino and Konietzko made the show at the studio here.', made: true },
	mcu: { lon: -118.32, lat: 34.156, place: 'Marvel Studios, Burbank', why: 'Marvel Studios makes the films on the Disney lot here.', made: true },
	naruto: { lon: 139.75, lat: 35.7, place: 'Shueisha, Tokyo', why: 'It ran in Weekly Sh\u014dnen Jump, published by Shueisha in Tokyo.', made: true },
	onepiece: { lon: 139.75, lat: 35.7, place: 'Shueisha, Tokyo', why: 'It runs in Weekly Sh\u014dnen Jump, published by Shueisha in Tokyo.', made: true },
	dragonball: { lon: 136.85, lat: 35.2, place: 'Kiyosu, Aichi', why: 'Akira Toriyama drew it from his home studio near Nagoya.', made: true },
	aztec: { lon: -99.133, lat: 19.433, place: 'Tenochtitlan (Mexico City)', why: 'The Mexica capital, where these stories were told and carved.' },
	inca: { lon: -71.97, lat: -13.53, place: 'Cusco, Peru', why: 'The Inca capital, founded in their own telling by Manco C\u00e1pac.' },
	yoruba: { lon: 4.56, lat: 7.47, place: 'Ile-Ife, Nigeria', why: 'Where the earth was made and the first kings ruled, in Yoruba telling.' },
	sundiata: { lon: -8.42, lat: 11.93, place: 'Kangaba, Mali', why: 'The home of the Keita clan and the griots who keep the epic.' },
	kebranagast: { lon: 38.72, lat: 14.12, place: 'Aksum, Ethiopia', why: 'The old capital where the Ark is said to rest; the book was compiled in Ethiopia.' },
	mwindo: { lon: 28.05, lat: -1.42, place: 'Nyanga country, eastern Congo', why: 'The Nyanga people\u2019s bards tell the epic here.' }
};

/**
 * Documented influence of one universe on another, each with a plain reason.
 * Only links the later story's makers or its own text make plain.
 */
export const INFLUENCES: { from: string; to: string; why: string }[] = [
	{ from: 'norse', to: 'tolkien', why: 'Tolkien took his dwarves\u2019 names, and Gandalf\u2019s, from the Norse V\u00f6lusp\u00e1.' },
	{ from: 'germanic', to: 'tolkien', why: 'Tolkien was a Beowulf scholar; Rohan speaks Old English and its hall echoes Heorot.' },
	{ from: 'greek', to: 'narnia', why: 'Fauns, centaurs, dryads, Bacchus and Silenus walk in Narnia.' },
	{ from: 'bible', to: 'narnia', why: 'Lewis wrote Aslan\u2019s death and return after the Passion and Resurrection.' },
	{ from: 'norse', to: 'mcu', why: 'Thor, Loki, Odin and Asgard come from Norse myth, by way of the comics.' },
	{ from: 'chinese', to: 'dragonball', why: 'Goku is Sun Wukong, the Monkey King of Journey to the West, at the start.' },
	{ from: 'japanese', to: 'naruto', why: 'Its strongest techniques are named Amaterasu, Susanoo and Izanagi.' },
	{ from: 'chinese', to: 'avatar', why: 'Bending is modelled on Chinese martial arts, and the Earth Kingdom on imperial China.' },
	{ from: 'tolkien', to: 'bone', why: 'Jeff Smith has named The Lord of the Rings, with Moby-Dick and Pogo, among the books behind Bone.' },
	{ from: 'bible', to: 'kebranagast', why: 'It retells Solomon and the Queen of Sheba from 1 Kings and carries the Ark to Ethiopia.' }
];
