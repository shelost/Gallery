import type { Universe } from '../types';

/*
 * Samhan: The Mythic History of the Three Kingdoms, Heewon's own chronicle
 * (the kingdom repo; the app also goes by its Korean title, 삼한왕검, King for
 * All). Two things are kept apart here, as the chronicle keeps them apart:
 *
 *   - the historical record: the Samguk Sagi (1145), the Samguk Yusa
 *     (c. 1281) and the Chinese histories, which give the years;
 *   - Heewon's fiction: the seven-era shape, the four realms, the gods'
 *     doings and everything the episodes tell, cited to the repo.
 *
 * t is a year, AD positive and BC negative, because the story follows
 * history. The first two eras, creation and the age of the gods, have no
 * years in the canon or the record; they sit before Dangun's traditional
 * 2333 BC by order only and print as "the beginning" and "the age of the
 * gods". 2333 BC itself is a late reckoning (the Dongguk Tonggam, 1485), and
 * the founding years of Silla, Goguryeo and Baekje are the Samguk Sagi's
 * traditional ones, which historians doubt; both are marked so.
 *
 * Era 3 of the canon, the folk gods, is "a shelf, not a period" in its own
 * words, so it is not drawn as an age. The canon's seven eras end with the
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
	kicker: 'Heewon\u2019s mythic history of Korea, from the first gods to the unification of the Three Kingdoms',
	nature: 'Fiction on a historical frame, written from 2026 and still in progress. The chronicle is the canon; the years come from the Samguk Sagi and Samguk Yusa, and the story marks what is record, legend and invention.',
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
			gloss: 'The Creator above every realm, and the father of Hwanung. He appears very little and only toward the end; before that he is an absence, a longing and the prophecy of a King for All that no god can fulfil. The record\u2019s father of Hwanung is Hwanin (Samguk Yusa); the name Hannim and his part in the story are Heewon\u2019s.',
			src: 'hannim'
		},
		concepts: [
			{ name: 'The King for All (Wanggeom)', gloss: 'Dangun ruled as the Wanggeom, the king for all peoples. After Joseon falls the people sing and wait for the next one; every king in the wars wants the title, and it is not clear any of them is it.', src: 'song' },
			{ name: 'One Samhan (삼한일통)', gloss: 'The lost united Joseon, scattered into many kingdoms and then three, which each of the three fights to put back together. The canon names it as its candidate for a Silmaril.', src: 'eras' },
			{ name: 'The four realms', gloss: 'Hanul, the sky court, above the Land of the Living, the Land of the Dead and the Western Flower Field. The gods\u2019 doings there run beside the wars and answer them. The layout is the story\u2019s own, built on musok.', src: 'realms' },
			{ name: 'The seven of a person', gloss: 'Seed, soul, breath, body, flow, dream and friend: seven native words, ringed round the heart, that the hwarang yard is built to train. The scheme is Heewon\u2019s invention; the words are old Korean.', src: 'person' }
		]
	},
	ages: [
		{ id: 'creation', name: 'Creation', start: -2700, end: -2600, span: 'before all years', status: 'canon', src: 'eras', depicted: false, note: 'Heewon\u2019s invention: Hannim opens a gap between Heaven and Earth, and life fills it. Whether Hannim is on stage here is still undecided in the canon, and no episode shows it.' },
		{ id: 'chaos', name: 'The age of the gods', start: -2600, end: -2333, span: 'primordial chaos', status: 'canon', src: 'eras', key: true, depicted: true, note: 'The Heaven\u2013Earth King splits the world into the Living, the Dead and the Flower Field; Hwanung comes down to Mount Taebaek. Legend (the Jeju bonpuri) and record (Samguk Yusa) retold, in Heewon\u2019s order. Shown in the Tamla flashbacks of Part III and the Dangun episode.' },
		{ id: 'joseon', name: 'Old Joseon', start: -2333, end: -108, span: '2333\u2013108 BC', status: 'legends', src: 'tonggam', depicted: true, note: 'Dangun\u2019s kingdom, at peace with every people. 2333 BC is a 15th-century reckoning from the Samguk Yusa\u2019s legend; Wiman\u2019s coup (194 BC) and the Han conquest (108 BC) are record (Shiji). Shown in the prologue, the Dangun episode and one tale.' },
		{ id: 'proto', name: 'The many kingdoms', start: -108, end: 313, span: '108 BC\u2013AD 313', status: 'estimate', src: 'sagi', depicted: true, note: 'Buyeo, Okjeo, Nakrang, Gaya, the Mahan, and the first Goguryeo, Silla and Baekje. Shown in the founder flashbacks: Haemosu, Jumong, Hyukgose, Onjo, Talhae, Suro. The canon gives no end year; this page ends it when Goguryeo takes Nakrang in 313 (Samguk Sagi).' },
		{ id: 'three', name: 'The Three Kingdoms', start: 313, end: 632, span: 'AD 313\u2013632', status: 'estimate', src: 'sagi', depicted: true, note: 'Goguryeo, Baekje and Silla contend for three centuries. Seen only in flashback: Ulbul, Geunchogo, Gwanggaeto, Jinheung, Sadaham, King Seong, Eulji Mundeok and others.' },
		{ id: 'unification', name: 'The unification wars', start: 632, end: 676, span: 'AD 632\u2013676', status: 'canon', src: 'story', key: true, depicted: true, note: 'The main story, Parts I to III: from Queen Sunduk\u2019s crowning to the Silla\u2013Tang war. The frame and the dates are record (Samguk Sagi); what is told inside them is Heewon\u2019s.' },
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
		{ id: 'shiji', title: 'Sima Qian, Records of the Grand Historian', kind: 'book', start: -194, end: -108, released: -94, releasedLabel: 'c. 94 BC', releasedStatus: 'estimate', status: 'estimate', src: 'shiji', note: 'History, not part of the fiction. The earliest account of Joseon: Wiman\u2019s coup and the Han conquest of 108 BC.' },
		{ id: 'sagi', title: 'Samguk Sagi', kind: 'book', start: -57, end: 698, released: 1145, status: 'estimate', src: 'sagi', note: 'History, not part of the fiction. The official history of the three kingdoms, compiled under Kim Busik; it runs on to 935. Its founding dates (57, 37 and 18 BC) are traditional and doubted; it is generally trusted from the 4th century on.' },
		{ id: 'yusa', title: 'Samguk Yusa', kind: 'book', start: -2333, end: 698, released: 1281, releasedLabel: 'c. 1281', releasedStatus: 'estimate', status: 'estimate', src: 'yusa', note: 'History and legend, not part of the fiction. The monk Iryeon\u2019s collection of what the Sagi left out: Dangun, the founder legends, Munmu\u2019s wish to become a dragon. The source of most of the story\u2019s myths.' }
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
		{ beat: 'creation', t: -2550, label: 'The Heaven\u2013Earth King splits the world into the Living, the Dead and the Flower Field', status: 'reading' },
		{ beat: 'call', t: -2400, label: 'Hannim sends his son Hwanung down to Mount Taebaek', status: 'reading' },
		{ beat: 'golden-age', t: -2333, label: 'Dangun rules as the Wanggeom, at peace with every people', status: 'reading' },
		{ beat: 'betrayal', t: -194, label: 'Wiman comes from the West and takes the throne', status: 'reading' },
		{ beat: 'fall', t: -108, label: 'The Han emperor\u2019s army takes the Wanggeom\u2019s city', status: 'reading' },
		{ beat: 'exile', t: -107, label: 'The people scatter and found many small kingdoms', status: 'reading' },
		{ beat: 'hidden-heir', t: -37, label: 'Jumong, Haemosu\u2019s son, flees Buyeo and founds Goguryeo', status: 'reading' },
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
	misfit:
		'Samhan is history first: its main story is forty-four recorded years, and its myths, from creation to the founders, arrive as flashbacks inside it rather than in order. It has no single hero; three kings and a marshal share the centre, and the man who wins does it by bringing in the empire the story distrusts. The restoration is partial, its cost (in the canon\u2019s plan, Euija warns of a thousand years in the Emperor\u2019s circle) is the point, and Goguryeo\u2019s heirs set up a second king in the north. The sudden turn is missing on purpose: the canon holds Hannim back for an answer the written chapters have not reached.'
};
