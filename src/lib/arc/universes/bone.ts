import type { Universe } from '../types';

/*
 * Data checked to 23 December 2026, through Bone: More Tall Tales (Scholastic,
 * 2023). The newest Bone books since then are reprints (the Deluxe Edition
 * hardcovers from Cartoon Books, Part Two on Kickstarter in December 2026) and
 * a short web comic, The Bone Christmas Special (boneville.com, December
 * 2026), so no new era is added for them.
 *
 * The books give no calendar and no years are invented. t is a position in
 * story order, one unit per age:
 *   0–1  Mim and the dragons            5–6  spring in the Valley
 *   1–2  Rose and Briar                  6–7  summer: Phoney strikes back
 *   2–3  Queen Rose\u2019s years           7–8  harvest: the war and Atheia
 *   3–4  the fall of the royal house     8–9  the way home
 *   4–5  the quiet years on the farm     9–10 after the cousins
 * Ages 5 to 8 are the one year of the main series, split as Smith split it:
 * his three arcs are called Vernal Equinox, Solstice and Harvest. Inside the
 * year, each of the nine volumes takes about a third of an age, in order.
 * Spacing inside an age only keeps events in sequence.
 */
const AGE_NAMES = [
	'Mim and the dragons',
	'Rose and Briar',
	'Queen Rose\u2019s years',
	'The fall of the royal house',
	'The quiet years',
	'Spring in the Valley',
	'Phoney strikes back',
	'The war and Atheia',
	'The way home',
	'After the cousins'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(9, Math.floor(t)))];

export const bone: Universe = {
	id: 'bone',
	name: 'Bone',
	kicker: 'Three cousins from Boneville lost in a valley of dragons, rat creatures and a hidden queen',
	nature: 'Fiction. Jeff Smith\u2019s comic, self-published by Cartoon Books (1991\u20132004), is the canon; the prequels and spin-offs he oversaw add to it.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#9fcf5f', deep: '#13220f', glow: '#ffd24a' },
	mark: 'leafmark',
	sources: {
		bone: { label: 'Jeff Smith, Bone, 55 issues (Cartoon Books, 1991\u20132004; issues 21\u201327 from Image Comics), collected in nine volumes (1995\u20132004)' },
		wiki: { label: 'Wikipedia, "Bone (comics)": publication history, arcs, characters and related works', url: 'https://en.wikipedia.org/wiki/Bone_(comics)' },
		rose: { label: 'Wikipedia, "Rose (comics)": Jeff Smith and Charles Vess, Rose, 3 issues (Cartoon Books, 2000\u20132002)', url: 'https://en.wikipedia.org/wiki/Rose_(comics)' },
		crown: { label: 'Wikipedia, "Crown of Horns (comic)": the last volume', url: 'https://en.wikipedia.org/wiki/Crown_of_Horns_(comic)' },
		coda: { label: 'Publishers Weekly, review of Bone: Coda (Cartoon Books, 2016)', url: 'https://www.publishersweekly.com/9781888963540' },
		moretales: { label: 'Scholastic, More Tall Tales: A Graphic Novel (Bone Companion), 2023', url: 'https://shop.scholastic.com/teachers-ecommerce/teacher/books/more-tall-tales-a-graphic-novel-bone-companion-9781338726381.html' },
		site: { label: 'Boneville.com, the official site of Bone and Cartoon Books', url: 'https://www.boneville.com/blog-2/' },
		map: { label: 'Mark Crilley, Map of the Valley, printed in many editions of Bone (boneville.com)', url: 'https://www.boneville.com/2024/12/02/kickstarter-add-ons-map-of-the-valley/' },
		lunaria: { label: 'Bone, issue 50 and Crown of Horns: Thorn\u2019s mother, Queen Lunaria, called Moonwort', url: 'https://www.keycollectorcomics.com/issue/bone-1-50,651555/' },
		release: { label: 'Release dates from Cartoon Books, Image and Scholastic' },
		cave: { label: 'Wikipedia, "Old Man\u2019s Cave": Smith knew the park as a child and set much of Bone there', url: 'https://en.wikipedia.org/wiki/Old_Man%27s_Cave' },
		bookpage: { label: 'BookPage, interview with Jeff Smith (2008): Moby-Dick his favourite book; Huckleberry Finn as a model', url: 'https://bookpage.com/interviews/8445-jeff-smith-childrens/' },
		tcj: { label: 'The Comics Journal, "The Jeff Smith Interview": Pogo, Barks, The Lord of the Rings', url: 'https://www.tcj.com/the-jeff-smith-interview/4/' },
		arc: { label: 'This page\u2019s reading of the comics' }
	},
	cover: {
		src: '/arc/bone/cover.webp',
		title: 'Old Man\u2019s Cave, Hocking Hills, Ohio',
		credit: 'Photograph by Rhododendrites, 2018, via Wikimedia Commons',
		licence: 'CC BY-SA 4.0',
		kind: 'place',
		alt: 'A stone arch bridge crosses a shallow creek in a deep wooded gorge, autumn leaves on the water and the banks.',
		t: 6.8
	},
	picturesTitle: 'The real cave, and the books Smith loved',
	pictures: [
		{
			src: '/arc/bone/old-mans-cave-falls.webp',
			title: 'The lower falls at Old Man\u2019s Cave',
			credit: 'Photograph by Rhododendrites, 2018, Hocking Hills State Park, via Wikimedia Commons',
			licence: 'CC BY-SA 4.0',
			kind: 'place',
			alt: 'A thin waterfall drops from a sandstone overhang into a still green pool, with hemlocks above.',
			t: 6.8
		},
		{
			src: '/arc/bone/upper-falls-winter.webp',
			title: 'The upper falls at Old Man\u2019s Cave in winter',
			credit: 'Photograph by See1,Do1,Teach1, 2014, via Flickr and Wikimedia Commons',
			licence: 'CC BY 2.0',
			kind: 'place',
			alt: 'A frozen waterfall pours into an iced-over pool below orange sandstone cliffs, a stone bridge in the trees above.',
			t: 5.05
		},
		{
			src: '/arc/bone/moby-dick-title.webp',
			title: 'Moby-Dick, first American edition',
			credit: 'Herman Melville, title page, Harper & Brothers, 1851, Beinecke Library, Yale University',
			licence: 'Public domain',
			kind: 'influence',
			alt: 'The printed title page of Moby-Dick; or, The Whale, by Herman Melville, New York, 1851.',
			t: 5.1
		},
		{
			src: '/arc/bone/huckleberry-finn.webp',
			title: 'Huckleberry Finn',
			credit: 'E. W. Kemble, frontispiece for Mark Twain, Adventures of Huckleberry Finn, 1884',
			licence: 'Public domain',
			kind: 'influence',
			alt: 'Pen drawing of a barefoot boy in a torn hat and rolled trousers, carrying a gun and a dead rabbit.',
			t: 5
		}
	],
	forces: {
		energy: {
			name: 'The Dreaming',
			gloss:
				'A world under the waking one, reached in dreams. Mim kept the peace through her dreams; those born to it, the Veni-Yan-Cari or "awakened ones", can enter it, see what is coming and move in ways the body cannot. Rose has the gift and Briar does not; Thorn grows into it through the series.',
			src: 'rose'
		},
		divine: {
			name: 'Mim, queen of the dragons',
			gloss:
				'The great dragon who made the Valley and held it together by dreaming. When the Lord of the Locusts possessed her, the other dragons turned her to stone with him inside. The Great Red Dragon is her son.',
			src: 'wiki'
		},
		concepts: [
			{
				name: 'The Lord of the Locusts',
				gloss: 'A formless nightmare shut inside the stone with Mim. It works through others, appears to its servants as a swarm, can raise the dead, and feeds on resentment.',
				src: 'wiki'
			},
			{
				name: 'The ghost circles',
				gloss: 'Rings of dead ground the Locust\u2019s power spreads across the land; whatever steps into one is lost. Ted the bug can sense them, and Thorn, waking her powers, ends them.',
				src: 'wiki'
			},
			{
				name: 'The dragons',
				gloss: 'They once ruled the land and keep their council and their dead apart from people. The Veni Yan, hooded warrior monks, honour them; the Vedu, a breakaway led by Tarsil, reject them, and the dragon shrines of Atheia are fought over.',
				src: 'wiki'
			}
		]
	},
	ages: [
		{ id: 'mim', name: 'Mim and the dragons', start: 0, end: 1, span: 'Before Rose', status: 'canon', src: 'rose', depicted: false, note: 'Mim makes the Valley and keeps it with her dreams; the Lord of the Locusts takes hold of her and the dragons turn her to stone. Told as a legend in Rose\u2019s prologue and in the main series, not lived on the page.' },
		{ id: 'rose', name: 'Rose and Briar', start: 1, end: 2, span: 'Rose (2000\u20132002)', status: 'canon', src: 'rose', key: true, depicted: true, note: 'Princess Rose trains as a Veni-Yan-Cari and loves Lucius, the captain of the guard. Her older sister Briar, jealous of her gifts, frees the river dragon Balsaad for the Locust. Shown in the prequel Rose, painted by Charles Vess.' },
		{ id: 'reign', name: 'Queen Rose\u2019s years', start: 2, end: 3, span: 'Between Rose and Bone', status: 'canon', src: 'wiki', depicted: false, note: 'Rose rules from Atheia. Her son becomes king and marries Lunaria. Told only in passing.' },
		{ id: 'fall', name: 'The fall of the royal house', start: 3, end: 4, span: 'Shown in a dream in Crown of Horns', status: 'canon', src: 'crown', depicted: true, note: 'The Rat Creatures rise; the king and queen are killed, and their baby Thorn is handed to Rose at Dragon\u2019s Stair. Seen only in Thorn\u2019s dream near the end of the series.' },
		{ id: 'quiet', name: 'The quiet years', start: 4, end: 5, span: 'Thorn\u2019s childhood', status: 'canon', src: 'wiki', depicted: false, note: 'Rose hides as Gran\u2019ma Ben on a farm in the Valley and raises Thorn as a farm girl; Lucius keeps the Barrelhaven tavern. The Vedu hold Atheia.' },
		{ id: 'spring', name: 'Spring in the Valley', start: 5, end: 6, span: 'Volumes 1\u20133 (issues 1\u201319)', status: 'canon', src: 'bone', key: true, depicted: true, note: 'Smith\u2019s first arc, Vernal Equinox. The cousins are run out of Boneville, lost in the desert and come into the Valley; the Great Cow Race; Thorn learns who she is.' },
		{ id: 'summer', name: 'Phoney strikes back', start: 6, end: 7, span: 'Volumes 4\u20136 (issues 20\u201337)', status: 'canon', src: 'bone', depicted: true, note: 'The Solstice arc. Phoney sells himself as a dragonslayer; Fone and Smiley meet Rock Jaw; the Rat Creatures burn Barrelhaven and the Valley falls back on Old Man\u2019s Cave.' },
		{ id: 'harvest', name: 'The war and Atheia', start: 7, end: 8, span: 'Volumes 7\u20139 (issues 38\u201355)', status: 'canon', src: 'bone', key: true, depicted: true, note: 'The Harvest arc. Across the ghost circles to Atheia, the siege of the city and the Crown of Horns, where the Locust is ended and Thorn is crowned.' },
		{ id: 'home', name: 'The way home', start: 8, end: 9, span: 'Crown of Horns; Bone: Coda', status: 'canon', src: 'coda', depicted: true, note: 'After the winter the cousins leave the Valley by Dragon\u2019s Stair, with Bartleby, and Phoney talks them into one last scrape in the desert.' },
		{ id: 'after', name: 'After the cousins', start: 9, end: 10, span: 'Tall Tales; Quest for the Spark', status: 'canon', src: 'wiki', depicted: true, note: 'Smiley and Bartleby tell stories to young Bone scouts on a camping trip, and in Tom Sniegoski\u2019s novels a new set of heroes saves the Valley from the Nacht, with the cousins gone.' }
	],
	sagas: [
		{ id: 'valley', name: 'Bone: The Valley', start: 5, end: 6, status: 'canon', src: 'wiki' },
		{ id: 'phoney', name: 'Phoney Strikes Back', start: 6, end: 7, status: 'canon', src: 'wiki' },
		{ id: 'friends', name: 'Friends and Enemies', start: 7, end: 8, status: 'canon', src: 'wiki' }
	],
	works: [
		{ id: 'talltales', title: 'Bone: Tall Tales', kind: 'comic', start: 0.85, end: 0.9, released: 2010, status: 'estimate', src: 'wiki', note: 'Smiley tells the scouts about the cousins\u2019 ancestor Big Johnson Bone, long ago in the Valley; it reprints the earlier Stupid, Stupid Rat-Tails with Tom Sniegoski and Stan Sakai. Its place in the order is a guess.' },
		{ id: 'rose', title: 'Rose', kind: 'comic', start: 1, end: 2, released: 2000, releasedLabel: '2000\u20132002', status: 'canon', src: 'rose', note: 'With Charles Vess, in painted colour.' },
		{ id: 'v1', title: 'Out from Boneville', kind: 'comic', start: 5, end: 5.3, released: 1995, saga: 'valley', status: 'canon', src: 'wiki', note: 'Issues 1\u20136 (1991\u20131993).' },
		{ id: 'v2', title: 'The Great Cow Race', kind: 'comic', start: 5.3, end: 5.6, released: 1995, saga: 'valley', status: 'canon', src: 'wiki', note: 'Issues 7\u201311.' },
		{ id: 'v3', title: 'Eyes of the Storm', kind: 'comic', start: 5.6, end: 6, released: 1996, saga: 'valley', status: 'canon', src: 'wiki', note: 'Issues 12\u201319.' },
		{ id: 'v4', title: 'The Dragonslayer', kind: 'comic', start: 6, end: 6.35, released: 1997, saga: 'phoney', status: 'canon', src: 'wiki', note: 'Issues 20\u201327, the Image Comics run.' },
		{ id: 'v5', title: 'Rock Jaw: Master of the Eastern Border', kind: 'comic', start: 6.35, end: 6.7, released: 1998, saga: 'phoney', status: 'canon', src: 'wiki', note: 'Issues 28\u201332.' },
		{ id: 'v6', title: 'Old Man\u2019s Cave', kind: 'comic', start: 6.7, end: 7, released: 1999, saga: 'phoney', status: 'canon', src: 'wiki', note: 'Issues 33\u201337.' },
		{ id: 'v7', title: 'Ghost Circles', kind: 'comic', start: 7, end: 7.35, released: 2001, saga: 'friends', status: 'canon', src: 'wiki', note: 'Issues 38\u201343.' },
		{ id: 'v8', title: 'Treasure Hunters', kind: 'comic', start: 7.35, end: 7.65, released: 2002, saga: 'friends', status: 'canon', src: 'wiki', note: 'Issues 44\u201349.' },
		{ id: 'v9', title: 'Crown of Horns', kind: 'comic', start: 7.65, end: 8.1, released: 2004, saga: 'friends', status: 'canon', src: 'crown', note: 'Issues 50\u201355, the last in June 2004. Scholastic\u2019s colour editions by Steve Hamaker followed, 2005\u20132009.' },
		{ id: 'coda', title: 'Bone: Coda', kind: 'comic', start: 8.4, end: 8.6, released: 2016, status: 'canon', src: 'coda', note: 'A 36-page epilogue for the 25th anniversary: the cousins on the way home.' },
		{ id: 'spark', title: 'Bone: Quest for the Spark', kind: 'book', start: 9.3, end: 9.6, released: 2011, releasedLabel: '2011\u20132013', status: 'canon', src: 'wiki', note: 'Three illustrated novels by Tom Sniegoski, with new Bone heroes.' },
		{ id: 'moretales', title: 'More Tall Tales', kind: 'comic', start: 9.6, end: 9.8, released: 2023, status: 'canon', src: 'moretales', note: 'Bartleby\u2019s Riblet story and the Coda story in colour, with new frame pages.' }
	],
	characters: [
		{
			id: 'fone', name: 'Fone Bone', short: 'Fone',
			blurb: 'The youngest and bravest cousin, who reads Moby-Dick and falls for Thorn.',
			points: [
				{ t: 5, f: -0.3, label: 'Leaves Boneville with his cousins after Phoney\u2019s run for mayor goes wrong', meet: 'boneville' },
				{ t: 5.03, f: -0.6, label: 'Lost and alone in the desert, then chased by Rat Creatures into the Valley' },
				{ t: 5.1, f: 0.5, label: 'Meets Thorn and falls for her at once', turn: true, meet: 'thorn' },
				{ t: 5.45, f: 0.3, label: 'The Great Cow Race', meet: 'cowrace' },
				{ t: 6.45, f: -0.4, label: 'Taking the orphan cub home, he and Smiley fall into Rock Jaw\u2019s hands', meet: 'rockjaw' },
				{ t: 7.1, f: -0.6, label: 'Crosses the ghost circles with Thorn toward Atheia', meet: 'circles' },
				{ t: 7.9, f: 0.9, label: 'Touches the Crown of Horns with Thorn, and the Locust is ended', turn: true, meet: 'crown' },
				{ t: 8.1, f: 0.2, label: 'Chooses Boneville over the Valley and leaves Thorn behind', meet: 'home' },
				{ t: 8.5, f: 0.1, label: 'One last scrape in the desert on the way home', meet: 'coda' }
			]
		},
		{
			id: 'phoney', name: 'Phoney Bone', short: 'Phoney',
			blurb: 'The eldest cousin, a greedy schemer who cannot stop chasing gold.',
			points: [
				{ t: 4.95, f: -0.6, label: 'Loses his run for mayor and is chased out of Boneville', turn: true, meet: 'boneville' },
				{ t: 5.45, f: -0.5, label: 'His bets on the Great Cow Race fail and leave him working off a debt at Barrelhaven', meet: 'cowrace' },
				{ t: 6.1, f: 0.3, label: 'Sells himself to the Valley as a dragonslayer' },
				{ t: 6.3, f: -0.7, label: 'The Hooded One hunts \u201cthe one with the star\u201d, and the swindle turns on him', turn: true },
				{ t: 7.5, f: 0.1, label: 'Hunts treasure in Atheia while the city waits for war' },
				{ t: 8.1, f: 0.3, label: 'Leaves with his cousins, still talking about gold', meet: 'home' },
				{ t: 8.5, f: -0.3, label: 'Brags them into trouble one last time', meet: 'coda' }
			]
		},
		{
			id: 'smiley', name: 'Smiley Bone', short: 'Smiley',
			blurb: 'The tall, cheerful middle cousin, kinder than he is clever.',
			points: [
				{ t: 5, f: 0, label: 'Follows Phoney out of Boneville, happy enough', meet: 'boneville' },
				{ t: 5.45, f: -0.1, label: 'Runs in the Great Cow Race inside a cow costume', meet: 'cowrace' },
				{ t: 6.45, f: 0.4, label: 'Adopts the Rat Creature cub Bartleby', turn: true, meet: 'rockjaw' },
				{ t: 8.1, f: 0.5, label: 'Goes home with Bartleby', meet: 'home' },
				{ t: 8.5, f: 0.1, label: 'Back in the desert with his cousins', meet: 'coda' },
				{ t: 9.6, f: 0.6, label: 'Tells tall tales to the Bone scouts' }
			]
		},
		{
			id: 'thorn', name: 'Thorn',
			blurb: 'A farm girl with strange dreams, who turns out to be the heir of Atheia.',
			points: [
				{ t: 3.6, f: -0.8, label: 'A baby handed to her grandmother at Dragon\u2019s Stair as her parents are killed', turn: true, meet: 'stair' },
				{ t: 5.1, f: 0.3, label: 'Finds Fone and takes him home', meet: 'thorn' },
				{ t: 5.9, f: -0.3, label: 'Learns she is a princess and that her grandmother was queen', turn: true, meet: 'reveal' },
				{ t: 6.8, f: -0.6, label: 'Her home and the tavern burned; the Valley takes refuge in Old Man\u2019s Cave', meet: 'cave' },
				{ t: 7.1, f: 0.2, label: 'Wakes to the Dreaming and leads the way through the ghost circles', meet: 'circles' },
				{ t: 7.85, f: -0.4, label: 'Kills Kingdok when he begs to be freed from the Locust', meet: 'kingdok' },
				{ t: 7.9, f: 0.8, label: 'Touches the Crown of Horns with Fone', turn: true, meet: 'crown' },
				{ t: 7.95, f: 0.9, label: 'Crowned queen in Atheia, under the dragons again' }
			]
		},
		{
			id: 'granma', name: 'Gran\u2019ma Ben (Rose)', short: 'Gran\u2019ma Ben',
			blurb: 'A tough old farmer who outruns cows, and once a queen.',
			points: [
				{ t: 1.2, f: 0.6, label: 'Princess Rose, gifted in the Dreaming and in love with Lucius' },
				{ t: 1.8, f: -0.4, label: 'Her sister Briar turns on her and frees the river dragon' },
				{ t: 1.9, f: -0.6, label: 'Kills Balsaad and, to pay the price, Briar\u2019s dog', turn: true },
				{ t: 2.5, f: 0.7, label: 'Queen of Atheia' },
				{ t: 3.6, f: -0.9, label: 'Takes baby Thorn and flees as her son\u2019s family is killed', turn: true, meet: 'stair' },
				{ t: 4.5, f: 0.2, label: 'Lives as Gran\u2019ma Ben on a farm in the Valley' },
				{ t: 5.45, f: 0.6, label: 'Wins the Great Cow Race on foot', meet: 'cowrace' },
				{ t: 5.9, f: -0.2, label: 'Tells Thorn who they are', meet: 'reveal' },
				{ t: 6.8, f: -0.5, label: 'Leads the Valley\u2019s war from Old Man\u2019s Cave', meet: 'cave' },
				{ t: 7.9, f: -0.3, label: 'Lucius dies holding Briar back from her', meet: 'crown' },
				{ t: 7.95, f: 0.6, label: 'Sees Thorn crowned' }
			]
		},
		{
			id: 'kingdok', name: 'Kingdok',
			blurb: 'The giant lord of the Rat Creatures, and a servant of the Locust.',
			points: [
				{ t: 3.5, f: 0.6, label: 'Leads the Rat Creatures who kill Thorn\u2019s parents', turn: true },
				{ t: 5.2, f: 0.4, label: 'Hunts the cousins through the Valley' },
				{ t: 6.5, f: -0.3, label: 'Rock Jaw, master of the eastern border, will not take his side', meet: 'rockjaw' },
				{ t: 6.8, f: 0.6, label: 'His armies drive the Valley folk into Old Man\u2019s Cave', meet: 'cave' },
				{ t: 7.85, f: -1, label: 'Begs Thorn to free him from the Locust, and she kills him', turn: true, meet: 'kingdok' }
			]
		}
	],
	beats: [
		{ beat: 'creation', t: 0.1, label: 'Mim dreams the Valley into being', status: 'reading' },
		{ beat: 'golden-age', t: 0.3, label: 'The dragons rule, and Mim\u2019s dreams keep the peace', status: 'reading' },
		{ beat: 'fall', t: 0.6, label: 'The Locust possesses Mim and the dragons turn her to stone', status: 'reading' },
		{ beat: 'golden-age', t: 1.1, label: 'Atheia under the Harvestars, guarded by the Veni Yan', status: 'reading' },
		{ beat: 'temptation', t: 1.6, label: 'The Locust plays on Briar\u2019s jealousy of Rose', status: 'reading' },
		{ beat: 'betrayal', t: 1.75, label: 'Briar frees the river dragon Balsaad for the Locust', status: 'reading' },
		{ beat: 'sacrifice', t: 1.9, label: 'Rose pays the Red Dragon\u2019s price', who: 'granma', status: 'reading' },
		{ beat: 'fall', t: 3.5, label: 'The Rat Creatures kill the king and queen', status: 'reading' },
		{ beat: 'hidden-heir', t: 3.6, label: 'Thorn is raised as a farm girl, not knowing who she is', who: 'thorn', status: 'reading' },
		{ beat: 'exile', t: 3.7, label: 'The queen hides in the Valley as Gran\u2019ma Ben', who: 'granma', status: 'reading' },
		{ beat: 'long-defeat', t: 4.5, label: 'The Vedu hold Atheia; the Locust waits in its stone', status: 'reading' },
		{ beat: 'exile', t: 5, label: 'The cousins are run out of Boneville', who: 'phoney', status: 'reading' },
		{ beat: 'call', t: 5.03, label: 'Lost in the desert, Fone follows a map into the Valley', who: 'fone', status: 'reading' },
		{ beat: 'fellowship', t: 5.3, label: 'The cousins, Thorn and Gran\u2019ma Ben at Barrelhaven', status: 'reading' },
		{ beat: 'call', t: 5.9, label: 'Thorn learns she is the heir of Atheia', who: 'thorn', status: 'reading' },
		{ beat: 'mentor', t: 5.95, label: 'Gran\u2019ma Ben and the Red Dragon guide Thorn', who: 'thorn', status: 'reading' },
		{ beat: 'temptation', t: 6.1, label: 'Phoney\u2019s dragonslayer swindle', who: 'phoney', status: 'reading' },
		{ beat: 'descent', t: 7.1, label: 'Through the ghost circles', who: 'thorn', status: 'reading' },
		{ beat: 'sacrifice', t: 7.9, label: 'Lucius holds Briar as the Crown of Horns wakes', status: 'reading' },
		{ beat: 'turn', t: 7.9, label: 'Fone and Thorn touch the Crown of Horns and the Locust is gone', status: 'reading' },
		{ beat: 'restoration', t: 7.95, label: 'Thorn is crowned; the dragons take Mim home to Tanen Gard', status: 'reading' },
		{ beat: 'return', t: 8.1, label: 'The cousins go home to Boneville', who: 'fone', status: 'reading' },
		{ beat: 'next-generation', t: 9.4, label: 'New Bones in the Valley in Quest for the Spark', status: 'reading' }
	],
	lineage: {
		title: 'The royal house of Atheia and the Bone cousins',
		people: [
			{ id: 'old-king', name: 'The old king', partners: ['old-queen'] },
			{ id: 'old-queen', name: 'The old queen' },
			{ id: 'briar', name: 'Briar', parents: ['old-king', 'old-queen'] },
			{ id: 'rose', name: 'Rose (Gran\u2019ma Ben)', parents: ['old-king', 'old-queen'], character: 'granma' },
			{ id: 'king', name: 'The king, Rose\u2019s son', parents: ['rose'], partners: ['lunaria'] },
			{ id: 'lunaria', name: 'Queen Lunaria (Moonwort)' },
			{ id: 'thorn', name: 'Thorn', parents: ['king', 'lunaria'], character: 'thorn' },
			{ id: 'bones', name: 'The Bone family, Big Johnson Bone\u2019s line' },
			{ id: 'fone', name: 'Fone Bone', parents: ['bones'], character: 'fone' },
			{ id: 'phoney', name: 'Phoney Bone', parents: ['bones'], character: 'phoney' },
			{ id: 'smiley', name: 'Smiley Bone', parents: ['bones'], character: 'smiley' }
		]
	},
	misfit:
		'It begins as a funny-animal comic in the line of Pogo and Carl Barks and turns, page by page, into an epic, so the shape only shows itself halfway in. The heroes are outsiders from a modern town who stumble into someone else\u2019s myth: the hidden heir is Thorn, not Fone, and the hero\u2019s return is a walk out of the story altogether, back to Boneville. The dark lord has no body, and the ending is not a fading but the dragons coming back.'
};
