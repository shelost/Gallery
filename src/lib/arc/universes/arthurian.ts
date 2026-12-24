import type { Universe } from '../types';

/*
 * Arthurian legend: Arthur, Merlin and the Round Table, from Vortigern to
 * Avalon. There is no single telling; where the versions disagree the band
 * follows Malory's order, and the reader-facing text tells the story only.
 * `sources` and `released` keep it checkable.
 *
 * The legend gives order, not dates, and no years are invented. t is a
 * position in story order, one unit per age:
 *   0–1  before Arthur                 4–5  Lancelot and Guinevere
 *   1–2  the sword and the crowning    5–6  the Grail quest
 *   2–3  the Round Table               6–7  the fall
 *   3–4  the knights' adventures       7–8  Avalon
 * Ages 3 and 4 overlap in the romances, which interleave many knights'
 * stories; the order inside them is Malory's.
 */
const AGE_NAMES = [
	'Before Arthur',
	'The sword and the crowning',
	'The Round Table',
	'The knights\u2019 adventures',
	'Lancelot and Guinevere',
	'The Grail quest',
	'The fall',
	'Avalon'
];
const fmt = (t: number) => AGE_NAMES[Math.max(0, Math.min(7, Math.floor(t)))];

export const arthurian: Universe = {
	id: 'arthurian',
	name: 'Arthurian legend',
	kicker: 'From Vortigern\u2019s falling tower to the barge to Avalon',
	nature: 'Medieval legend of a British king, his queen and his knights, retold ever since. No single telling; it gives order, not dates.',
	timeKind: 'order',
	fmt,
	palette: { hue: '#7f9fd6', deep: '#111a2b', glow: '#ead9a2' },
	mark: 'blade',
	sources: {
		hb: { label: 'Historia Brittonum (c. 829\u2013830), attributed to Nennius, ed. and trans. John Morris (Phillimore, 1980)', url: 'https://en.wikipedia.org/wiki/Historia_Brittonum' },
		ac: { label: 'Annales Cambriae, A text, British Library MS Harley 3859 (c. 1100; compiled mid-10th c.), ed. Morris (1980)', url: 'https://en.wikipedia.org/wiki/Annales_Cambriae' },
		culhwch: { label: 'Culhwch and Olwen, in The Mabinogion, trans. Sioned Davies (Oxford, 2007); White Book of Rhydderch (c. 1325) and Red Book of Hergest (c. 1400)', url: 'https://en.wikipedia.org/wiki/Culhwch_and_Olwen' },
		geoffrey: { label: 'Geoffrey of Monmouth, The History of the Kings of Britain (c. 1136), ed. M.D. Reeve, trans. Neil Wright (Boydell, 2007); cited by Thorpe\u2019s book numbers' },
		wace: { label: 'Wace, Roman de Brut (1155), ed. and trans. Judith Weiss (Exeter, 1999; rev. 2002)' },
		chretien: { label: 'Chr\u00e9tien de Troyes, Arthurian Romances, trans. D.D.R. Owen (Everyman, 1987)' },
		boron: { label: 'Robert de Boron, Merlin and the Grail: Joseph of Arimathea, Merlin, Perceval, trans. Nigel Bryant (Brewer, 2001)' },
		vulgate: { label: 'Lancelot-Grail: The Old French Arthurian Vulgate and Post-Vulgate in Translation, gen. ed. Norris J. Lacy (Garland, 1992\u20131996)', url: 'https://en.wikipedia.org/wiki/Lancelot-Grail' },
		sggk: { label: 'Sir Gawain and the Green Knight, British Library MS Cotton Nero A.x, trans. Simon Armitage (Faber, 2007)' },
		malory: { label: 'Sir Thomas Malory, Le Morte d\u2019Arthur (Caxton, 1485), ed. Janet Cowen (Penguin, 1969); cited by Caxton\u2019s book numbers' },
		tennyson: { label: 'Alfred, Lord Tennyson, Idylls of the King (1859\u20131885)' },
		white: { label: 'T.H. White, The Once and Future King (Collins, 1958)' },
		boorman: { label: 'John Boorman, Excalibur (Orion/Warner Bros., 1981)' },
		lowery: { label: 'David Lowery, The Green Knight (A24, 2021)' },
		lacy: { label: 'Norris J. Lacy (ed.), The New Arthurian Encyclopedia (Garland, 1991)' },
		reading: { label: 'This page\u2019s reading' }
	},
	ages: [
		{ id: 'before', name: 'Before Arthur', start: 0, end: 1, span: 'Vortigern to Uther', status: 'canon', src: 'geoffrey', note: 'Vortigern lets in Hengist\u2019s Saxons and loses Britain to them. A fatherless boy, Merlin, explains why his tower falls: two dragons fight beneath it. Merlin brings Stonehenge from Ireland, and Uther becomes king.' },
		{ id: 'sword', name: 'The sword and the crowning', start: 1, end: 2, span: 'Tintagel to the crowning', status: 'canon', src: 'malory', key: true, note: 'Merlin disguises Uther as Gorlois to lie with Igraine at Tintagel; the child Arthur is given to Ector to raise. Only the true king can draw the sword from the stone, and the boy draws it. In the oldest telling he is simply crowned at fifteen.' },
		{ id: 'table', name: 'The Round Table', start: 2, end: 3, span: 'Badon to Rome', status: 'canon', src: 'malory', note: 'Arthur beats the Saxons in twelve battles, the last at Badon. He marries Guinevere, and the Round Table is made so no knight sits above another. He beats Rome and is crowned emperor.' },
		{ id: 'adventures', name: 'The knights\u2019 adventures', start: 3, end: 4, span: 'Quests from Camelot', status: 'canon', src: 'malory', note: 'Knights ride out from Camelot to find adventure: Gawain and the Green Knight, Gareth the kitchen boy, Tristan and Isolde.' },
		{ id: 'lancelot', name: 'Lancelot and Guinevere', start: 4, end: 5, span: 'The best knight and the queen', status: 'canon', src: 'chretien', note: 'Lancelot, raised beneath a lake by the Lady of the Lake, becomes the best knight and the queen\u2019s lover: the cart, the sword bridge. He is tricked into lying with Elaine, and Galahad is born.' },
		{ id: 'grail', name: 'The Grail quest', start: 5, end: 6, span: 'Pentecost to Sarras', status: 'canon', src: 'vulgate', key: true, note: 'The Grail, the cup of the Last Supper, appears at Pentecost and the knights swear to seek it. Most fail. Galahad, Lancelot\u2019s sinless son, achieves it with Perceval and Bors, and dies when he has seen it. In an older telling it is a mysterious dish and Perceval its seeker.' },
		{ id: 'fall', name: 'The fall', start: 6, end: 7, span: 'The lovers exposed to Camlann', status: 'canon', src: 'malory', key: true, note: 'Lancelot and the queen are exposed; the fellowship splits; Mordred seizes the throne while Arthur is abroad. At Camlann father and son kill each other.' },
		{ id: 'avalon', name: 'Avalon', start: 7, end: 8, span: 'The barge and after', status: 'canon', src: 'malory', note: 'Bedivere throws Excalibur back into the water and a hand takes it. Queens carry Arthur away in a barge to Avalon to be healed. Some say he is buried at Glastonbury; some that he will come again. Guinevere and Lancelot end in a nunnery and a hermitage.' }
	],
	sagas: [
		{ id: 'merlin', name: 'Merlin', start: 0.4, end: 2.95, status: 'canon', src: 'boron' },
		{ id: 'tristan', name: 'Tristan and Isolde', start: 3.4, end: 3.95, status: 'canon', src: 'vulgate' },
		{ id: 'lancelot', name: 'Lancelot and Guinevere', start: 2.6, end: 7.5, status: 'canon', src: 'vulgate' },
		{ id: 'grail', name: 'The Holy Grail', start: 5, end: 6, status: 'canon', src: 'vulgate' },
		{ id: 'mortarthur', name: 'The death of Arthur', start: 6, end: 7.6, status: 'canon', src: 'malory' }
	],
	works: [
		// Welsh and Latin beginnings
		{ id: 'hb', title: 'Historia Brittonum', kind: 'book', start: 0, end: 2.3, released: 830, releasedLabel: 'c. 829\u2013830', releasedStatus: 'estimate', status: 'canon', src: 'hb', note: 'Vortigern, the boy and the dragons, and Arthur\u2019s twelve battles, ending at Badon, where he alone kills 960 men. Arthur is a war leader, not a king.' },
		{ id: 'ac', title: 'Annales Cambriae', kind: 'book', start: 2.2, end: 6.9, released: 960, releasedLabel: 'mid-10th c.', releasedStatus: 'estimate', status: 'canon', src: 'ac', note: 'Two short entries: Arthur victorious at Badon, and the strife of Camlann, in which Arthur and Medraut fell.' },
		{ id: 'culhwch', title: 'Culhwch and Olwen', kind: 'book', start: 3, end: 3.3, released: 1100, releasedLabel: 'c. 11th\u201312th c.', releasedStatus: 'estimate', status: 'canon', src: 'culhwch', note: 'Arthur\u2019s court helps his cousin Culhwch win the giant\u2019s daughter Olwen, and hunts the boar Twrch Trwyth.' },
		{ id: 'geoffrey', title: 'Geoffrey of Monmouth, History of the Kings of Britain', kind: 'book', start: 0, end: 7.3, released: 1136, releasedLabel: 'c. 1136', releasedStatus: 'estimate', status: 'canon', src: 'geoffrey', note: 'Arthur as conqueror of Europe, with Merlin, Igraine, Tintagel, Mordred\u2019s treason and Avalon.' },
		{ id: 'wace', title: 'Wace, Roman de Brut', kind: 'poem', start: 0, end: 7.3, released: 1155, releasedLabel: '1155', status: 'canon', src: 'wace', note: 'Geoffrey\u2019s story in French verse, with the Round Table and the Bretons\u2019 hope that Arthur will return.' },

		// French romance
		{ id: 'lancelot-cart', title: 'Chr\u00e9tien de Troyes, Lancelot, the Knight of the Cart', kind: 'poem', start: 4, end: 4.4, released: 1179, releasedLabel: 'c. 1177\u20131181', releasedStatus: 'estimate', saga: 'lancelot', status: 'canon', src: 'chretien', note: 'Lancelot rides in a criminal\u2019s cart and crosses a sword bridge to rescue Guinevere.' },
		{ id: 'perceval', title: 'Chr\u00e9tien de Troyes, Perceval, the Story of the Grail', kind: 'poem', start: 5, end: 5.5, released: 1185, releasedLabel: 'c. 1181\u20131190, unfinished', releasedStatus: 'estimate', saga: 'grail', status: 'canon', src: 'chretien', note: 'A grail, a dish, is carried through the Fisher King\u2019s hall, and Perceval fails to ask whom it serves. It breaks off unfinished.' },
		{ id: 'boron', title: 'Robert de Boron, Joseph of Arimathea and Merlin', kind: 'poem', start: 0, end: 1.7, released: 1200, releasedLabel: 'c. 1200', releasedStatus: 'estimate', saga: 'merlin', status: 'canon', src: 'boron', note: 'The Grail as the cup of the Last Supper, brought west by Joseph\u2019s family; Merlin\u2019s birth; the sword in the stone.' },
		{ id: 'vulgate', title: 'The Vulgate (Lancelot-Grail) Cycle', kind: 'book', start: 0, end: 7.3, released: 1225, releasedLabel: 'c. 1215\u20131235', releasedStatus: 'estimate', status: 'canon', src: 'vulgate', note: 'The whole story in French prose, from the Grail\u2019s coming west to Arthur\u2019s death: Galahad, Mordred as Arthur\u2019s son by his half-sister, and the quest as a test of the soul.' },

		// English
		{ id: 'sggk', title: 'Sir Gawain and the Green Knight', kind: 'poem', start: 3.2, end: 3.6, released: 1390, releasedLabel: 'late 14th c.', releasedStatus: 'estimate', status: 'canon', src: 'sggk', note: 'A green giant offers a beheading game at Christmas; a year later Gawain must take the return blow.' },
		{ id: 'malory', title: 'Malory, Le Morte d\u2019Arthur', kind: 'book', start: 0.9, end: 7.6, released: 1485, releasedLabel: '1485', status: 'canon', src: 'malory', note: 'The whole legend in English prose, from Arthur\u2019s birth to his passing.' },
		{ id: 'idylls', title: 'Tennyson, Idylls of the King', kind: 'poem', start: 1, end: 7.5, released: 1859, releasedLabel: '1859\u20131885', status: 'adaptation', src: 'tennyson', note: 'Twelve poems: an ideal court undone by sin.' },
		{ id: 'white', title: 'T.H. White, The Once and Future King', kind: 'book', start: 1, end: 6.9, released: 1958, releasedLabel: '1958', status: 'adaptation', src: 'white', note: 'Four novels, from Arthur\u2019s boyhood with Merlin to the eve of Camlann.' },
		{ id: 'excalibur', title: 'Excalibur', kind: 'film', start: 1, end: 7.3, released: 1981, releasedLabel: '1981', status: 'adaptation', src: 'boorman', note: 'From Uther to the barge.' },
		{ id: 'green-knight', title: 'The Green Knight', kind: 'film', start: 3.2, end: 3.6, released: 2021, releasedLabel: '2021', status: 'adaptation', src: 'lowery', note: 'Sir Gawain\u2019s story, with a different ending.' }
	],
	characters: [
		{
			id: 'arthur', name: 'Arthur',
			blurb: 'The boy who draws the sword, the king whose court is greater than he is, and the one who may come again.',
			points: [
				{ t: 1.15, f: -0.2, label: 'Born of Uther and Igraine, given to Merlin and raised by Ector, not knowing', meet: 'tintagel' },
				{ t: 1.6, f: 0.7, label: 'Draws the sword from the stone and is made king', meet: 'sword', turn: true },
				{ t: 1.8, f: 0.6, label: 'The Lady of the Lake gives him Excalibur' },
				{ t: 1.9, f: 0.1, label: 'Lies with Morgause, not knowing she is his half-sister', meet: 'morgause' },
				{ t: 2.2, f: 0.8, label: 'Beats the Saxons at Badon' },
				{ t: 2.4, f: 0.9, label: 'Marries Guinevere; the Round Table comes as her dowry', meet: 'wedding', turn: true },
				{ t: 2.8, f: 1, label: 'Beats the emperor Lucius and is crowned in Rome' },
				{ t: 6.2, f: -0.4, label: 'Condemns the queen; besieges Lancelot in France', meet: 'chamber' },
				{ t: 6.8, f: -1, label: 'At Camlann runs Mordred through and takes his death-wound', meet: 'camlann', turn: true },
				{ t: 7.2, f: -0.1, label: 'Carried to Avalon by three queens in a barge', turn: true }
			]
		},
		{
			id: 'merlin', name: 'Merlin',
			blurb: 'Prophet, king-maker and enchanter, undone by the woman he taught.',
			points: [
				{ t: 0.4, f: 0.1, label: 'Born to a mortal mother and a demon father' },
				{ t: 0.6, f: 0.6, label: 'Tells Vortigern why his tower falls: two dragons, red and white', turn: true },
				{ t: 0.8, f: 0.7, label: 'Brings the Giants\u2019 Ring from Ireland to Salisbury Plain: Stonehenge' },
				{ t: 1.1, f: 0.5, label: 'Disguises Uther as Gorlois and takes the child as his price', meet: 'tintagel' },
				{ t: 1.6, f: 0.8, label: 'Sets the sword in the stone and proves the boy king', meet: 'sword' },
				{ t: 2.9, f: -0.9, label: 'Besotted with Nimue, who seals him under a rock with his own spells', turn: true }
			]
		},
		{
			id: 'guinevere', name: 'Guinevere',
			blurb: 'The queen whose love for Lancelot breaks the Round Table.',
			points: [
				{ t: 2.4, f: 0.7, label: 'Marries Arthur', meet: 'wedding' },
				{ t: 4.1, f: -0.6, label: 'Carried off by Meleagant to his land', meet: 'cart' },
				{ t: 4.3, f: 0.6, label: 'Lancelot rescues her and comes to her bed', meet: 'bridge', turn: true },
				{ t: 4.7, f: -0.5, label: 'Accused of poisoning a knight with an apple; Lancelot fights for her' },
				{ t: 6.1, f: -0.9, label: 'Taken with Lancelot in her chamber; sentenced to burn', meet: 'chamber', turn: true },
				{ t: 6.15, f: -0.4, label: 'Lancelot snatches her from the fire', meet: 'fire' },
				{ t: 6.5, f: -0.5, label: 'Holds the Tower of London against Mordred, who means to marry her' },
				{ t: 7.3, f: -0.3, label: 'Takes the veil at Amesbury and sends Lancelot away for good', meet: 'amesbury', turn: true }
			]
		},
		{
			id: 'lancelot', name: 'Lancelot',
			blurb: 'The best knight in the world, and the one who could not see the Grail.',
			points: [
				{ t: 2.6, f: 0.3, label: 'Raised beneath a lake by the Lady of the Lake' },
				{ t: 2.9, f: 0.6, label: 'Knighted at Arthur\u2019s court; loves the queen at first sight' },
				{ t: 4.1, f: -0.3, label: 'Climbs into a criminal\u2019s cart to find her, and hesitates two steps', meet: 'cart', turn: true },
				{ t: 4.3, f: 0.8, label: 'Crosses the sword bridge, frees the queen, lies with her', meet: 'bridge' },
				{ t: 4.6, f: -0.4, label: 'Tricked by enchantment into Elaine\u2019s bed; Galahad is conceived' },
				{ t: 5.6, f: -0.5, label: 'Comes to the Grail chamber and is struck down for his sin', turn: true },
				{ t: 6.1, f: -0.6, label: 'Fights his way out of the queen\u2019s chamber', meet: 'chamber' },
				{ t: 6.15, f: -0.7, label: 'Rescues her from the fire, killing the unarmed Gareth and Gaheris', meet: 'fire', turn: true },
				{ t: 7.3, f: -0.6, label: 'Finds the queen a nun at Amesbury', meet: 'amesbury' },
				{ t: 7.45, f: 0.2, label: 'Dies a priest; the bishop dreams angels carrying him to heaven' }
			]
		},
		{
			id: 'gawain', name: 'Gawain',
			blurb: 'Arthur\u2019s nephew, a model of courtesy who keeps a green girdle, and whose grief for his brothers drives the king to war.',
			points: [
				{ t: 3.25, f: 0.4, label: 'Takes up the Green Knight\u2019s beheading game at Christmas', turn: true },
				{ t: 3.45, f: 0.1, label: 'Refuses the lady three times, but keeps her green girdle' },
				{ t: 3.55, f: -0.2, label: 'Flinches at the Green Chapel; is let off with a nick and shame', turn: true },
				{ t: 5.05, f: 0.4, label: 'First to swear to seek the Grail' },
				{ t: 5.4, f: -0.4, label: 'Finds no adventure, and kills Yvain without knowing him' },
				{ t: 6.15, f: -0.9, label: 'His brothers Gareth and Gaheris die at Lancelot\u2019s hand', meet: 'fire', turn: true },
				{ t: 6.3, f: -0.6, label: 'Drives Arthur to war; Lancelot wounds him twice and spares him' },
				{ t: 6.6, f: -1, label: 'Dies of the old wound landing at Dover; writes to Lancelot forgiving him', turn: true }
			]
		},
		{
			id: 'mordred', name: 'Mordred',
			blurb: 'Arthur\u2019s son by his half-sister, who takes his throne and kills him. In older tellings, his nephew.',
			points: [
				{ t: 1.9, f: -0.2, label: 'Conceived when Arthur lies with Morgause', meet: 'morgause' },
				{ t: 2.1, f: -0.6, label: 'Arthur sets the May-born babies adrift; Mordred alone survives', turn: true },
				{ t: 6.1, f: 0.3, label: 'With Agravain, traps Lancelot in the queen\u2019s chamber', meet: 'chamber' },
				{ t: 6.45, f: 0.8, label: 'Left to rule; forges news of Arthur\u2019s death and takes the crown', turn: true },
				{ t: 6.8, f: -1, label: 'Speared by Arthur, drives himself up the spear to strike him', meet: 'camlann', turn: true }
			]
		}
	],
	beats: [
		{ beat: 'betrayal', t: 0.2, label: 'Vortigern lets in Hengist\u2019s Saxons; they turn on the Britons', status: 'reading' },
		{ beat: 'long-defeat', t: 0.3, label: 'The Saxons overrun the island', status: 'reading' },
		{ beat: 'hidden-heir', t: 1.15, label: 'Arthur grows up as Ector\u2019s son, not knowing his father', who: 'arthur', status: 'reading' },
		{ beat: 'mentor', t: 1.3, label: 'Merlin, who arranged his birth, guides the boy king', who: 'merlin', status: 'reading' },
		{ beat: 'call', t: 1.6, label: 'The sword in the stone: whoever draws it is rightful king', who: 'arthur', status: 'reading' },
		{ beat: 'restoration', t: 2.2, label: 'Badon ends the Saxon advance', status: 'reading' },
		{ beat: 'fellowship', t: 2.4, label: 'The Round Table, where no knight sits above another', status: 'reading' },
		{ beat: 'golden-age', t: 2.7, label: 'Camelot at its height: feasts, Pentecost oaths, adventures', status: 'reading' },
		{ beat: 'mentor-death', t: 2.9, label: 'Merlin is sealed away by Nimue, and the king goes on without him', who: 'merlin', status: 'reading' },
		{ beat: 'temptation', t: 3.45, label: 'Gawain keeps the green girdle to save his life', who: 'gawain', status: 'reading' },
		{ beat: 'betrayal', t: 4.3, label: 'Lancelot and the queen become lovers', who: 'lancelot', status: 'reading' },
		{ beat: 'call', t: 5.05, label: 'The Grail passes through the hall at Pentecost; the knights swear to seek it', status: 'reading' },
		{ beat: 'temptation', t: 5.4, label: 'A fiend as a fair lady nearly wins Perceval; he crosses himself', status: 'reading' },
		{ beat: 'turn', t: 5.85, label: 'Galahad looks into the Grail at Sarras and asks to die', status: 'reading' },
		{ beat: 'fading', t: 5.9, label: 'A hand takes the Grail up to heaven; half the knights never come home', status: 'reading' },
		{ beat: 'fall', t: 6.1, label: 'Lancelot and the queen are taken; the fellowship splits', status: 'reading' },
		{ beat: 'exile', t: 6.2, label: 'Lancelot is banished to his lands in France', who: 'lancelot', status: 'reading' },
		{ beat: 'betrayal', t: 6.45, label: 'Mordred seizes the throne', who: 'mordred', status: 'reading' },
		{ beat: 'ending', t: 6.85, label: 'Camlann: the Round Table dies in one day', status: 'reading' },
		{ beat: 'fading', t: 7.15, label: 'Bedivere throws Excalibur back; a hand takes it under', status: 'reading' },
		{ beat: 'next-generation', t: 7.4, label: 'Constantine of Cornwall takes the crown', status: 'reading' },
		{ beat: 'return', t: 7.9, label: 'Here lies Arthur, the once and future king: he may come again', who: 'arthur', status: 'reading' }
	],
	cover: {
		src: '/arc/arthurian/cover.webp',
		title: 'The Last Sleep of Arthur in Avalon',
		credit: 'Edward Burne-Jones, oil on canvas, 1881–98, Museo de Arte de Ponce',
		licence: 'Public domain',
		kind: 'art',
		alt: 'Arthur lies asleep on a bier under a gilded canopy in an open pavilion, mourned by queens in long robes; women with harps and spears stand among spring flowers and dark gardens on either side.',
		t: 7.5
	},
	picturesTitle: 'Manuscripts and Pre-Raphaelites',
	pictures: [
		{
			src: '/arc/arthurian/vortigern-dragons.webp',
			title: 'Vortigern watches the red and white dragons fight',
			credit: 'Illumination in Geoffrey of Monmouth\u2019s History of the Kings of Britain, 15th century, Lambeth Palace Library MS 6',
			licence: 'Public domain',
			kind: 'art',
			alt: 'A crowned king and his court stand at the edge of a pit below a castle wall, where a red dragon and a white dragon grapple.',
			t: 0.5
		},
		{
			src: '/arc/arthurian/beardsley-lady-of-the-lake.webp',
			title: 'The Lady of the Lake telleth Arthur of the sword Excalibur',
			credit: 'Aubrey Beardsley, illustration for Malory\u2019s Le Morte d\u2019Arthur, J. M. Dent, 1893',
			licence: 'Public domain',
			kind: 'art',
			alt: 'Black-and-white line drawing in a border of twisting flowers: a barefoot woman by a lily pond raises her hand to an armoured young Arthur, with the hooded Merlin beside him.',
			t: 2.1
		},
		{
			src: '/arc/arthurian/burne-jones-merlin.webp',
			title: 'The Beguiling of Merlin',
			credit: 'Edward Burne-Jones, oil on canvas, 1873–74, Lady Lever Art Gallery',
			licence: 'Public domain',
			kind: 'art',
			alt: 'In a flowering hawthorn, Nimue in a clinging blue-grey gown reads from a book while Merlin slumps powerless against the branches.',
			t: 2.9
		},
		{
			src: '/arc/arthurian/waterhouse-shalott.webp',
			title: 'The Lady of Shalott',
			credit: 'John William Waterhouse, oil on canvas, 1888, Tate',
			licence: 'Public domain',
			kind: 'art',
			alt: 'A pale woman in a white dress sits in a boat draped with a tapestry, drifting down a reedy river at dusk, with candles guttering at the bow.',
			t: 4.4
		},
		{
			src: '/arc/arthurian/grail-round-table.webp',
			title: 'The Grail appears to the Round Table',
			credit: '\u00c9vrard d\u2019Espinques, Lancelot-Grail, c. 1475, Biblioth\u00e8que nationale de France, MS fr. 116',
			licence: 'Public domain',
			kind: 'art',
			alt: 'Knights in ermine-trimmed robes sit at a round white table, hands joined in prayer, as a golden cup appears in a rainbow glow at its centre; Galahad sits in the high seat facing them.',
			t: 5.0
		}
	],
	forces: {
		energy: null,
		noEnergy: 'There is no power running through the world to draw on. Merlin\u2019s magic is his own, from his devil father or his learning, and taught to Nimue and Morgan; the Grail\u2019s grace is a gift God gives to the pure, not a force anyone can use.',
		divine: { name: 'The Christian God', gloss: 'Arthur fights at Badon under the cross; the Grail is the cup of the Last Supper, and the quest for it is a test of the soul that only the sinless can pass. Beside God stand older powers, never called gods: the Lady of the Lake, who gives Excalibur and raises Lancelot, and Morgan, a healer queen of Avalon who is also Arthur\u2019s enemy.', src: 'vulgate' },
		concepts: [
			{ name: 'Chivalry', gloss: 'The knight\u2019s code: courage, loyalty to his lord, mercy, courtesy to women, sworn each Pentecost. The stories turn on where loyalty to the king and love for the queen cannot both be kept.', src: 'malory' },
			{ name: 'The Holy Grail', gloss: 'The cup of the Last Supper, brought to Britain. Seen only by the worthy; the quest for it ends the fellowship.', src: 'boron' },
			{ name: 'The Round Table', gloss: 'A table with no head, so that no knight sits above another. It comes to mean the fellowship itself.', src: 'wace' },
			{ name: 'The once and future king', gloss: 'Arthur did not die but waits in Avalon to return; his tomb reads rex quondam rexque futurus, the once and future king.', src: 'malory' }
		]
	},
	lineage: {
		title: 'The house of Pendragon',
		people: [
			{ id: 'uther', name: 'Uther Pendragon', partners: ['igraine'] },
			{ id: 'gorlois', name: 'Gorlois of Cornwall', partners: ['igraine'] },
			{ id: 'igraine', name: 'Igraine' },
			{ id: 'ban', name: 'King Ban of Benwick' },
			{ id: 'arthur', name: 'Arthur', parents: ['uther', 'igraine'], partners: ['guinevere'], character: 'arthur' },
			{ id: 'guinevere', name: 'Guinevere', character: 'guinevere' },
			{ id: 'morgause', name: 'Morgause', parents: ['gorlois', 'igraine'], partners: ['lot'] },
			{ id: 'lot', name: 'King Lot of Orkney' },
			{ id: 'morgan', name: 'Morgan le Fay', parents: ['gorlois', 'igraine'] },
			{ id: 'lancelot', name: 'Lancelot', parents: ['ban'], partners: ['elaine'], character: 'lancelot' },
			{ id: 'elaine', name: 'Elaine of Corbenic' },
			{ id: 'gawain', name: 'Gawain', parents: ['lot', 'morgause'], character: 'gawain' },
			{ id: 'agravain', name: 'Agravain', parents: ['lot', 'morgause'] },
			{ id: 'gaheris', name: 'Gaheris', parents: ['lot', 'morgause'] },
			{ id: 'gareth', name: 'Gareth', parents: ['lot', 'morgause'] },
			{ id: 'mordred', name: 'Mordred', parents: ['arthur', 'morgause'], alt: { parents: ['lot'], who: 'Geoffrey: Lot and Arthur\u2019s sister Anna' }, character: 'mordred' },
			{ id: 'galahad', name: 'Galahad', parents: ['lancelot', 'elaine'] }
		]
	},
	misfit:
		'Arthurian legend has no creation and no single telling. Its golden age is short and the fall comes from inside the court, through the queen, the best knight and the king\u2019s own son, not from an enemy. The mentor is not killed but sealed away by love. The Grail quest is the one success, and it empties the Round Table. The ending is left open: the king is carried away, not buried, and may return.'
};
