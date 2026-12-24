import type { World, DrawnMap, Journey, Pt } from './index';

type Places = DrawnMap['places'];
type Stop = NonNullable<Journey['stops']>[number];

/*
 * Laid out after Pauline Baynes\u2019s map of Narnia and its neighbours and her
 * map of the Dawn Treader\u2019s voyage, redrawn coarsely in our own lines (no
 * lettering or ornament taken), and checked against what the books say about
 * directions: Narnia between the western mountains and the Eastern Ocean, the
 * Shribble to the north and Archenland to the south, then the Winding Arrow,
 * the Great Desert and Calormen. Places the text names but no map fixes are
 * marked uncertain and placed only as near as the text allows.
 */
const BAYNES = 'Pauline Baynes, map of Narnia and the surrounding countries (1972)';
const VOYAGE = 'Pauline Baynes, map of the Dawn Treader\u2019s voyage (VDT endpapers)';
const WIKI = 'Wikipedia: Narnia (world)';
const LWW = (ch: string) => `The Lion, the Witch and the Wardrobe, ${ch}`;
const HHB = (ch: string) => `The Horse and His Boy, ${ch}`;
const PC = (ch: string) => `Prince Caspian, ${ch}`;
const VDT = (ch: string) => `The Voyage of the Dawn Treader, ${ch}`;
const SC = (ch: string) => `The Silver Chair, ${ch}`;
const LB = (ch: string) => `The Last Battle, ${ch}`;

/** A small rough island outline round a centre. */
function isle(cx: number, cy: number, rx: number, ry: number, k = 0): Pt[] {
	const wob = [1, 0.82, 1.08, 0.9, 1.04, 0.78, 1.1, 0.88];
	return wob.map((w, i) => {
		const a = (i / wob.length) * Math.PI * 2 + k;
		const r = wob[(i + k * 3) % wob.length] * w;
		return [+(cx + Math.cos(a) * rx * r).toFixed(2), +(cy + Math.sin(a) * ry * r).toFixed(2)] as Pt;
	});
}

/**
 * A journey from its halts in story order. A named halt is looked up on the
 * map, so the line and the pins agree; a bare point is a bend with no number.
 */
function journey(
	places: Places,
	name: string,
	legs: (Pt | { name: string; t?: number; note?: string; at?: Pt; src?: string })[],
	extra: Partial<Journey> = {}
): Journey {
	const where = (n: string): Pt => {
		const p = places.find((q) => q.name === n);
		if (!p) throw new Error(`narnia map: no place called ${n}`);
		return [p.x, p.y];
	};
	const points: Pt[] = [];
	const stops: Stop[] = [];
	for (const leg of legs) {
		if (Array.isArray(leg)) {
			points.push(leg);
			continue;
		}
		const at = leg.at ?? where(leg.name);
		points.push(at);
		stops.push({ name: leg.name, at, t: leg.t, note: leg.note, is: 'invented', src: leg.src });
	}
	return { name, points, stops, ...extra };
}

const places: Places = [
	// The north
	{ name: 'Harfang', kind: 'fortress', x: 19.5, y: 2.6, rank: 2, src: SC('ch. 7\u20139'), note: 'Castle of the \u201cgentle\u201d giants, who keep Jill, Eustace and Puddleglum warm for their Autumn Feast; the travellers read in a cookery book that they are on the menu.', t: 2356 },
	{ name: 'Ruined City of the Giants', kind: 'ruin', x: 24, y: 4.6, rank: 2, src: SC('ch. 6, 9'), note: 'Its broken pavement spells UNDER ME, which they find only from Harfang\u2019s windows; a crack in it leads down to Underland.', t: 2356 },
	{ name: 'Giant Bridge', kind: 'site', x: 28.6, y: 7.8, rank: 3, src: `${BAYNES}; ${SC('ch. 6')}`, note: 'A single arch of giants\u2019 stonework over the gorge on the far side of Ettinsmoor, where the travellers meet the Lady of the Green Kirtle.' },
	{ name: 'Puddleglum\u2019s wigwam', kind: 'village', x: 38.2, y: 14.4, rank: 3, src: `${BAYNES}; ${SC('ch. 5')}`, note: 'Puddleglum the Marsh-wiggle\u2019s home on the northern marshes, where the owls leave Jill and Eustace.', t: 2356 },
	{ name: 'Owls\u2019 tower', kind: 'ruin', x: 40, y: 18.4, rank: 3, uncertain: true, src: SC('ch. 4'), note: 'A ruined tower where the Parliament of Owls meets at midnight and sends the children north; the book gives no exact place, only that it is near Cair Paravel.' },

	// Narnia
	{ name: 'Caldron Pool', kind: 'nature', x: 8.8, y: 17.4, rank: 3, src: `${BAYNES}; ${LB('ch. 1')}`, note: 'The pool under the Great Waterfall at the western end of Narnia, where Shift finds the lion skin and makes Puzzle wear it.', t: 2555 },
	{ name: 'Lamp-post', kind: 'site', x: 13.2, y: 18.6, rank: 2, src: `${BAYNES}; ${LWW('ch. 1')}; The Magician\u2019s Nephew, ch. 9`, note: 'Grown from a bar of iron the Witch threw at Aslan as he sang the world; Lucy comes through the wardrobe beside it.', t: 1000 },
	{ name: 'Stable Hill', kind: 'battle', x: 14.6, y: 16.9, rank: 2, src: `${BAYNES}; ${LB('ch. 7, 13')}`, note: 'The stable on the hill by Lantern Waste where Shift shows his false Aslan; the last battle is fought at its door, and the door opens on Aslan\u2019s country.', t: 2555 },
	{ name: 'Mr Tumnus\u2019s cave', kind: 'site', x: 14.4, y: 20.2, rank: 3, uncertain: true, src: LWW('ch. 2'), note: 'The faun\u2019s cave a short walk from the lamp-post, where he means to hand Lucy to the Witch and cannot.', t: 1000 },
	{ name: 'Chippingford', kind: 'village', x: 16.8, y: 21.2, rank: 3, src: `${WIKI}; ${LB('ch. 2')}`, note: 'A small river town of Narnia; Calormene soldiers drive the talking horses from it to haul timber.' },
	{ name: 'Beaversdam', kind: 'village', x: 19.4, y: 21.9, rank: 2, src: `${BAYNES}; ${LWW('ch. 7')}`, note: 'Mr and Mrs Beaver\u2019s house on their dam; the children hear that Aslan is on the move, and Edmund slips away to the Witch.', t: 1000.02 },
	{ name: 'The Witch\u2019s House', kind: 'fortress', x: 17.6, y: 13.8, rank: 2, uncertain: true, src: LWW('ch. 9, 16'), note: 'The White Witch\u2019s castle in the hills, its courtyard full of creatures turned to stone; Aslan breathes them back to life. The text sets it in the hills up a valley north of the river.', t: 1000.08 },
	{ name: 'Miraz\u2019s castle', kind: 'fortress', x: 23.8, y: 19.2, rank: 3, uncertain: true, src: PC('ch. 4\u20135'), note: 'The Telmarine king\u2019s castle, where Caspian grows up and Doctor Cornelius teaches him the old stories; the book never fixes where it stands.', t: 2303 },
	{ name: 'Beruna', kind: 'battle', x: 28, y: 23, rank: 1, src: `${BAYNES}; ${LWW('ch. 17')}; ${PC('ch. 14')}`, note: 'The fords and bridge of Beruna: Aslan kills the Witch in the battle near by, and in Caspian\u2019s war the river-god breaks the Telmarines\u2019 bridge.', t: 1000.1 },
	{ name: 'Rush gorge', kind: 'nature', x: 29.4, y: 26.2, rank: 3, src: `${BAYNES}; ${PC('ch. 9')}`, note: 'The steep gorge of the River Rush; the children take the wrong way along it, and Lucy alone sees Aslan on the far side.', t: 2303.1 },
	{ name: 'Dancing Lawn', kind: 'holy', x: 29.6, y: 30.2, rank: 2, src: `${BAYNES}; ${PC('ch. 6')}; ${SC('ch. 15')}`, note: 'A lawn in the woods where the Old Narnians hold council round Caspian, and where Jill and Eustace dig up out of Underland in the snow-dance.', t: 2303 },
	{ name: 'Trufflehunter\u2019s cave', kind: 'site', x: 26.4, y: 30.8, rank: 3, uncertain: true, src: PC('ch. 5'), note: 'The badger\u2019s home near the southern border, where Caspian wakes after his horse throws him.', t: 2303 },
	{ name: 'Aslan\u2019s How', kind: 'holy', x: 34.4, y: 27.6, rank: 1, src: `${BAYNES}; ${LWW('ch. 14\u201315')}; ${PC('ch. 6')}`, note: 'The Stone Table, where Aslan dies in Edmund\u2019s place and the Deeper Magic cracks it; later a mound and tunnels raised over it, Caspian\u2019s stronghold.', t: 1000.06 },
	{ name: 'Glasswater', kind: 'port', x: 38.2, y: 25.6, rank: 3, src: `${BAYNES}; ${PC('ch. 8')}`, note: 'The head of Glasswater Creek, where Trumpkin and the children leave the boat to walk inland.', t: 2303.1 },
	{ name: 'Cair Paravel', kind: 'capital', x: 43, y: 20.8, rank: 1, src: `${BAYNES}; ${WIKI}; ${LWW('ch. 17')}`, note: 'The castle at the mouth of the Great River with four thrones for the Pevensies; ruined by Caspian\u2019s time, when the sea has made its hill an island.', t: 1000.2 },

	// Archenland
	{ name: 'Mount Pire', kind: 'nature', x: 23.4, y: 33, rank: 2, src: `${BAYNES}; ${HHB('ch. 1, 9')}`, note: 'The twin-peaked mountain of Archenland; the fugitives steer across the desert by its double head.' },
	{ name: 'Pass into Narnia', kind: 'site', x: 27.6, y: 31.9, rank: 3, uncertain: true, src: HHB('ch. 11'), note: 'Lost in fog, Shasta rides over the pass in the dark with an unseen Lion walking beside him, and comes down into Narnia.', t: 1014 },
	{ name: 'Anvard', kind: 'capital', x: 24.6, y: 36, rank: 1, src: `${BAYNES}; ${WIKI}; ${HHB('ch. 10, 13')}`, note: 'King Lune\u2019s castle in the heart of Archenland; Shasta\u2019s warning comes just in time, and Rabadash is hung on a hook by his armour.', t: 1014 },
	{ name: 'Stormness Head', kind: 'nature', x: 42.8, y: 32.6, rank: 3, src: `${BAYNES}; ${HHB('ch. 4')}`, note: 'A headland of the Archenland coast on the sea road between Narnia and Tashbaan.' },
	{ name: 'Hermit of the Southern March', kind: 'holy', x: 27, y: 39.2, rank: 2, src: `${BAYNES}; ${HHB('ch. 10')}`, note: 'The hermit\u2019s green enclosure just over the Winding Arrow; Aravis is clawed by the lion at its gate, and the hermit nurses her.', t: 1014 },

	// The desert and Calormen
	{ name: 'Desert valley', kind: 'nature', x: 27.6, y: 44.6, rank: 3, uncertain: true, src: HHB('ch. 9'), note: 'A narrow green valley with a stream at the desert\u2019s northern edge, where the horses drink at last after the night crossing.' },
	{ name: 'Tombs of the Ancient Kings', kind: 'ruin', x: 30.6, y: 52.4, rank: 2, src: `${BAYNES}; ${HHB('ch. 6')}`, note: 'Beehive tombs on the desert\u2019s edge across the river from Tashbaan; Shasta waits a night alone among the jackals.', t: 1014 },
	{ name: 'Tashbaan', kind: 'capital', x: 31.6, y: 55.8, rank: 1, src: `${BAYNES}; ${WIKI}; ${HHB('ch. 4\u20138')}`, note: 'The Tisroc\u2019s capital on an island near the mouth of the River of Calormen; Shasta is taken for Prince Corin, and Aravis overhears the plan to seize Anvard.', t: 1014 },
	{ name: 'Calavar', kind: 'realm', x: 15, y: 58.6, rank: 3, uncertain: true, src: HHB('ch. 3'), note: 'Aravis\u2019s home province, ruled by her father the Tarkaan Kidrash; the books give no position.' },
	{ name: 'Azim Balda', kind: 'town', x: 22.6, y: 60.4, rank: 3, uncertain: true, src: HHB('ch. 3'), note: 'Where the post-roads of the empire meet; Aravis sends her forged letter from its post office.' },
	{ name: 'Arsheesh\u2019s cottage', kind: 'village', x: 44.6, y: 59.4, rank: 2, uncertain: true, src: HHB('ch. 1'), note: 'The fisherman\u2019s hut on a creek in the far south of Calormen, where Shasta grows up and Bree the talking horse finds him.', t: 1014 },
	{ name: 'Lake Mezreel', kind: 'nature', x: 9, y: 60.6, rank: 3, uncertain: true, src: HHB('ch. 7'), note: 'Lasaraleen\u2019s country of lovely gardens, which she cannot see why Aravis would leave; no map places it.' },

	// The west
	{ name: 'Telmar', kind: 'realm', x: 2.6, y: 30, rank: 2, uncertain: true, src: `${WIKI}; ${PC('ch. 15')}`, note: 'Somewhere beyond the western mountains; its people, sprung from pirates of our world, conquer Narnia and silence the beasts.', t: 1998 },

	// The Eastern Ocean, in the Dawn Treader\u2019s order
	{ name: 'Galma', kind: 'realm', x: 51, y: 12.6, rank: 3, src: `${VOYAGE}; ${VDT('ch. 1')}`, note: 'An island dukedom a day\u2019s sail from Cair Paravel; the Dawn Treader\u2019s first call, with a tournament.', t: 2306 },
	{ name: 'Terebinthia', kind: 'realm', x: 52.4, y: 26.2, rank: 3, src: `${VOYAGE}; ${VDT('ch. 1')}`, note: 'An island kingdom the ship touches at, but only for water, because of sickness ashore.' },
	{ name: 'Muil', kind: 'nature', x: 57.2, y: 20.8, rank: 3, src: `${VOYAGE}; ${VDT('ch. 2')}`, note: 'Westernmost of the Seven Isles.' },
	{ name: 'Redhaven', kind: 'port', x: 59.8, y: 19.4, rank: 3, src: `${VOYAGE}; ${VDT('ch. 2')}`, note: 'Harbour of Brenn in the Seven Isles, where the ship takes on stores before the Lone Islands.' },
	{ name: 'Felimath', kind: 'nature', x: 61.2, y: 31.4, rank: 3, src: `${VOYAGE}; ${VDT('ch. 3')}`, note: 'The westernmost Lone Island, all sheep-downs; Caspian, the children and Reepicheep go ashore and are taken by slavers.', t: 2306 },
	{ name: 'Narrowhaven', kind: 'port', x: 64, y: 33.2, rank: 2, src: `${VOYAGE}; ${VDT('ch. 4')}`, note: 'Chief town of the Lone Islands on Doorn; Caspian deposes Governor Gumpas and ends the slave trade.', t: 2306 },
	{ name: 'Avra', kind: 'nature', x: 66.4, y: 31.4, rank: 3, src: `${VOYAGE}; ${VDT('ch. 3\u20134')}`, note: 'Third of the Lone Islands, where the lost Lord Bern has settled; he buys Caspian free.' },
	{ name: 'Dragon Island', kind: 'nature', x: 69.4, y: 25.6, rank: 2, src: `${VOYAGE}; ${VDT('ch. 5\u20137')}`, note: 'After the storm; Eustace sleeps on a dead dragon\u2019s hoard and wakes a dragon, and Aslan peels the skin off him.', t: 2306.3 },
	{ name: 'Burnt Island', kind: 'nature', x: 72.4, y: 28.4, rank: 3, src: `${VOYAGE}; ${VDT('ch. 7')}`, note: 'A small scorched island where Reepicheep finds the coracle he will paddle at the end.' },
	{ name: 'Deathwater Island', kind: 'nature', x: 74.4, y: 32.2, rank: 3, src: `${VOYAGE}; ${VDT('ch. 8')}`, note: 'A pool that turns whatever falls in to gold; a drowned lord lies in it.' },
	{ name: 'Island of the Voices', kind: 'site', x: 78, y: 28.8, rank: 2, src: `${VOYAGE}; ${VDT('ch. 9\u201311')}`, note: 'The Dufflepuds\u2019 island and the magician Coriakin\u2019s house; Lucy reads the spell to make herself beautiful and does not say it.', t: 2306.5 },
	{ name: 'Dark Island', kind: 'nature', x: 81.6, y: 31.8, rank: 3, src: `${VOYAGE}; ${VDT('ch. 12')}`, note: 'A darkness on the sea where dreams come true; they pull Lord Rhoop out of it.' },
	{ name: 'Ramandu\u2019s Island', kind: 'holy', x: 85.4, y: 25.4, rank: 2, src: `${VOYAGE}; ${VDT('ch. 13\u201314')}`, note: 'Aslan\u2019s Table at the beginning of the end of the world, where three lords sleep; Caspian meets Ramandu\u2019s daughter.' },
	{ name: 'World\u2019s End', kind: 'nature', x: 96.4, y: 21.6, rank: 2, src: `${VOYAGE}; ${VDT('ch. 16')}`, note: 'A standing wave at the edge of the world; Reepicheep\u2019s coracle runs up it and is gone, and the children meet the Lamb.', t: 2307 },
	{ name: 'Aslan\u2019s country', kind: 'holy', x: 99, y: 18.6, rank: 1, src: `${VDT('ch. 16')}; ${SC('ch. 1')}; ${LB('ch. 16')}`, note: 'Past the end of the world, beyond the sunrise; Jill and Eustace are blown from its mountain to Narnia, and everyone comes here at the last.', t: 2555 }
];

const map: DrawnMap = {
	shapes: [
		{
			name: 'The western lands',
			points: [
				[0, 0], [46.4, 0], [46, 4], [45.6, 8.6], [45.8, 12], [45, 15.6], [44.2, 18.4], [44.6, 19.8], [44, 21.6], [43.2, 21.5], [42.6, 22.8], [43, 24], [41.2, 24.8],
				[37.6, 25.3], [37.6, 26], [41.4, 25.9], [42.8, 26.6], [42.4, 29.2], [41.8, 31.6], [43.4, 32.4], [42.6, 33.8], [41, 35.6], [40, 38.2], [39.6, 40.6], [38.6, 43.6],
				[37.6, 47], [37.2, 51], [36.8, 54.8], [37.6, 56.4], [40.4, 57.6], [46, 58.8], [53, 59.8], [60, 61], [63, 62], [0, 62]
			]
		},
		{ name: 'Galma', points: isle(51, 12.6, 1.9, 1.3) },
		{ name: 'Terebinthia', points: isle(52.4, 26.2, 2, 1.5, 1) },
		{ name: 'Muil', points: isle(57.2, 20.8, 0.8, 0.6, 2) },
		{ name: 'Brenn', points: isle(59.8, 19.6, 1.3, 0.9, 3) },
		{ name: 'Seven Isles', points: isle(58.4, 18.4, 0.5, 0.4) },
		{ name: 'Seven Isles', points: isle(61.4, 20.8, 0.6, 0.45, 1) },
		{ name: 'Seven Isles', points: isle(60.4, 22, 0.45, 0.35, 2) },
		{ name: 'Seven Isles', points: isle(62.4, 18.8, 0.5, 0.4, 3) },
		{ name: 'Seven Isles', points: isle(58.6, 22.4, 0.4, 0.35) },
		{ name: 'Felimath', points: isle(61.2, 31.4, 1.2, 0.9, 1) },
		{ name: 'Doorn', points: isle(63.8, 32.8, 1.5, 1.1, 2) },
		{ name: 'Avra', points: isle(66.4, 31.4, 1.3, 1, 3) },
		{ name: 'Dragon Island', points: isle(69.4, 25.6, 2.2, 1.6, 1) },
		{ name: 'Burnt Island', points: isle(72.4, 28.4, 0.7, 0.55) },
		{ name: 'Deathwater Island', points: isle(74.4, 32.2, 1.3, 1, 2) },
		{ name: 'Island of the Voices', points: isle(78, 28.8, 1.7, 1.3, 3) },
		{ name: 'Ramandu\u2019s Island', points: isle(85.4, 25.4, 1.5, 1.1, 1) }
	],
	features: {
		biomes: [
			{ kind: 'tundra', points: [[0, 0], [46.4, 0], [46, 4], [45.7, 7], [36, 7.2], [26, 8.2], [14, 8.6], [0, 9]] },
			{ kind: 'scrub', points: [[8, 9], [26, 8.6], [36, 7.6], [45.6, 7.4], [45.8, 11.6], [36, 11.8], [24, 12.2], [10, 12.6]] },
			{ kind: 'marsh', name: 'The Marshes', rank: 3, points: [[33.4, 13.2], [41.6, 13], [43.4, 14.6], [42, 16.2], [35.6, 16], [33.2, 14.8]] },
			{ kind: 'mountain', points: [[0, 9], [8, 9.4], [7.4, 16], [7.8, 24], [9, 31], [0, 34]] },
			{ kind: 'woodland', name: 'Lantern Waste', rank: 2, points: [[10.4, 15.6], [16.4, 15.2], [17.4, 18.6], [15.6, 20.6], [11.6, 20.4], [10, 18.2]] },
			{ kind: 'forest', points: [[16.6, 13.4], [26, 13.2], [36, 13.4], [38.6, 17.6], [36, 20.8], [28, 21.4], [22, 20.8], [17.8, 19.4]] },
			{ kind: 'grassland', points: [[17, 21.4], [28, 22.2], [36, 21.6], [41.6, 22.2], [41, 24.6], [34, 24.6], [26, 24.4], [18, 23.4]] },
			{ kind: 'forest', name: 'Great Woods', rank: 3, points: [[18, 24], [30, 24.8], [37.4, 26.4], [40.8, 28.2], [40, 31.6], [32, 31.8], [22, 31.2], [12, 31], [9, 27], [10, 23.4]] },
			{ kind: 'woodland', points: [[9.6, 32.4], [24, 33.2], [38, 33.4], [41, 35.8], [39.6, 39.8], [28, 40], [16, 40.2], [8, 39.6]] },
			{ kind: 'desert', points: [[6, 41.6], [22, 42], [38.2, 41.6], [37.4, 47], [37, 51.6], [28, 52.8], [16, 53.4], [5, 53]] },
			{ kind: 'farmland', points: [[12, 54.4], [24, 54.8], [36.6, 54.6], [37.4, 57.4], [26, 58.4], [12, 58.6]] },
			{ kind: 'scrub', points: [[0, 53.4], [12, 54], [12, 58.8], [26, 59], [40, 58.4], [52, 60.4], [60, 62], [0, 62]] }
		],
		lakes: [{ name: 'Caldron Pool', points: [[8.2, 17], [9.4, 16.9], [9.6, 17.9], [8.4, 18]] }],
		water: [
			{ name: 'Eastern Ocean', kind: 'ocean', at: [66, 10], rank: 1 },
			{ name: 'Bight of Calormen', kind: 'bay', at: [47, 51], rank: 2 },
			{ name: 'Glasswater Creek', kind: 'bay', at: [40, 25.4], rank: 3 },
			{ name: 'Silver Sea', kind: 'sea', at: [91, 24], rank: 2 },
			{ name: 'Great River', kind: 'river', at: [33, 21.8], angle: -6, rank: 2 },
			{ name: 'River Shribble', kind: 'river', at: [30, 11.9], rank: 3 },
			{ name: 'Winding Arrow', kind: 'river', at: [18, 40.4], rank: 3 },
			{ name: 'River of Calormen', kind: 'river', at: [20, 56.4], rank: 3 }
		],
		rivers: [
			{ name: 'Great Waterfall', rank: 3, points: [[4, 15.8], [6.6, 16.6], [8.6, 17.3]] },
			{ name: 'Great River', rank: 1, points: [[9.4, 17.6], [12.4, 18.9], [16.8, 21.2], [19.4, 21.9], [23.4, 22.2], [28, 23], [33, 22.4], [38, 21.6], [43.2, 21.5]] },
			{ name: 'River Rush', rank: 3, points: [[31.4, 32.6], [30.2, 28.6], [29.4, 26.2], [28.4, 24.2], [28, 23]] },
			{ name: 'River Shribble', rank: 2, points: [[10, 12.9], [18, 12.6], [26, 12.4], [36, 12.2], [45.8, 12]] },
			{ name: 'The giants\u2019 gorge', rank: 3, points: [[16, 8.8], [22, 8.4], [28.6, 7.8], [36, 7.2], [45.7, 7]] },
			{ name: 'Winding Arrow', rank: 2, points: [[10, 40.2], [16, 41], [22, 40.8], [27, 40.2], [33, 40.8], [39.6, 40.6]] },
			{ name: 'River of Calormen', rank: 2, points: [[4, 57], [12, 57], [20, 56.8], [27, 56.2], [31.6, 55.8], [36.8, 55.6]] }
		],
		ranges: [
			{ name: 'Western mountains', rank: 2, points: [[7.6, 10], [6.4, 15], [7, 20], [7.8, 25], [9, 30]] },
			{ name: 'Mountains of Archenland', rank: 2, points: [[10, 32], [17, 32.2], [23.4, 32.8], [30, 32.4], [36, 32.6], [41, 33.2]] },
			{ name: 'Ettinsmoor', rank: 3, hills: true, points: [[12, 10.6], [22, 10.2], [32, 9.8], [42, 9.6]] }
		]
	},
	regions: [
		{ name: 'Wild Lands of the North', x: 14, y: 4.6 },
		{ name: 'Ettinsmoor', x: 34, y: 10.2 },
		{ name: 'Narnia', x: 25, y: 16.4 },
		{ name: 'Western Wild', x: 3.6, y: 22 },
		{ name: 'Archenland', x: 17, y: 37 },
		{ name: 'The Great Desert', x: 20, y: 47.4 },
		{ name: 'Calormen', x: 8, y: 55.4 },
		{ name: 'Lone Islands', x: 64, y: 35.6 },
		{ name: 'Seven Isles', x: 60, y: 16.8 }
	],
	places,
	routes: [
		journey(
			places,
			'The Pevensies\u2019 first winter',
			[
				{ name: 'Lamp-post', t: 1000, note: 'Lucy comes through the wardrobe into the snow and meets Mr Tumnus; later all four come through together.', src: LWW('ch. 1, 5') },
				{ name: 'Mr Tumnus\u2019s cave', t: 1000, note: 'They find the faun\u2019s cave wrecked and his arrest posted on the floor.', src: LWW('ch. 6') },
				{ name: 'Beaversdam', t: 1000.02, note: 'The Beavers tell them of Aslan and the prophecy; Edmund goes off alone to the Witch\u2019s House.', src: LWW('ch. 7\u20139') },
				[24, 24],
				{ name: 'Aslan\u2019s How', t: 1000.06, note: 'Father Christmas meets them on the way and the thaw follows; at the Stone Table Aslan dies for Edmund and rises again.', src: LWW('ch. 10\u201315') },
				{ name: 'The Witch\u2019s House', t: 1000.08, note: 'Aslan carries Susan and Lucy to the castle and breathes the stone creatures back to life.', src: LWW('ch. 16') },
				{ name: 'Beruna', t: 1000.1, note: 'They come on the battle where Peter and Edmund are holding the Witch\u2019s army; Aslan kills her.', src: `${LWW('ch. 16\u201317')}; ${PC('ch. 8')}` },
				{ name: 'Cair Paravel', t: 1000.2, note: 'Down the river to the sea; the four are crowned in the castle.', src: LWW('ch. 17') }
			],
			{ note: 'The Lion, the Witch and the Wardrobe, NY 1000. Edmund\u2019s own walk to the Witch\u2019s House is left off the line.' }
		),
		journey(
			places,
			'Shasta and Aravis ride north',
			[
				{ name: 'Arsheesh\u2019s cottage', t: 1014, note: 'Shasta overhears that he is to be sold, and Bree the talking horse offers to carry him to Narnia.', src: HHB('ch. 1') },
				[41, 57.6],
				[38, 56.6],
				{ name: 'Tashbaan', t: 1014, note: 'After a lion drives Aravis and Hwin to join them, they pass through the city; Shasta is taken for Prince Corin and Aravis hides at Lasaraleen\u2019s.', src: HHB('ch. 2\u20138') },
				{ name: 'Tombs of the Ancient Kings', t: 1014, note: 'They meet again at the tombs and set off across the desert at night.', src: HHB('ch. 6, 8\u20139') },
				[29, 48],
				{ name: 'Desert valley', note: 'Steering by Mount Pire, they reach water at last in a narrow valley.', src: HHB('ch. 9') },
				{ name: 'Hermit of the Southern March', t: 1014, note: 'Over the Winding Arrow with a lion at their heels; Aravis is wounded and stays with the hermit.', src: HHB('ch. 10') },
				{ name: 'Anvard', t: 1014, note: 'Shasta runs on alone to warn King Lune of Rabadash\u2019s raid.', src: HHB('ch. 10\u201311') },
				{ name: 'Pass into Narnia', t: 1014, note: 'Lost in fog, he crosses into Narnia beside the unseen Lion, who tells him his story.', src: HHB('ch. 11') },
				[30, 28],
				[28.4, 31.4],
				{ name: 'Anvard', t: 1014, note: 'He comes back with the Narnian army; Rabadash is beaten and Shasta is found to be Lune\u2019s lost son.', src: HHB('ch. 13') }
			],
			{ note: 'The Horse and His Boy, NY 1014, in the Golden Age.' }
		),
		journey(
			places,
			'Caspian\u2019s flight',
			[
				{ name: 'Miraz\u2019s castle', t: 2303, note: 'When Miraz has a son, Doctor Cornelius wakes Caspian at night and sends him south towards Archenland.', src: PC('ch. 5') },
				[25, 26],
				{ name: 'Trufflehunter\u2019s cave', t: 2303, note: 'Thrown by his horse in a storm, he wakes among a badger and two dwarfs who are Old Narnians.', src: PC('ch. 5') },
				{ name: 'Dancing Lawn', t: 2303, note: 'The Old Narnians gather and hold council under the moon.', src: PC('ch. 6') },
				{ name: 'Aslan\u2019s How', t: 2303.1, note: 'They make the How their stronghold and are besieged; Caspian blows Susan\u2019s horn.', src: PC('ch. 6\u20137') },
				{ name: 'Beruna', t: 2303.2, note: 'Peter fights Miraz in single combat; the trees wake, and the Telmarines\u2019 bridge is broken at Beruna.', src: PC('ch. 13\u201314') }
			],
			{ note: 'Prince Caspian, NY 2303.' }
		),
		journey(
			places,
			'The Pevensies come back',
			[
				{ name: 'Cair Paravel', t: 2303.1, note: 'Pulled from a railway station into the ruined castle on its island; they rescue Trumpkin.', src: PC('ch. 1\u20133') },
				[42.6, 24],
				{ name: 'Glasswater', t: 2303.1, note: 'They row round the coast and up Glasswater Creek.', src: PC('ch. 8') },
				[33, 25.6],
				{ name: 'Rush gorge', t: 2303.1, note: 'Lucy sees Aslan and the others will not follow; next night they do, and cross the Rush.', src: PC('ch. 9\u201311') },
				{ name: 'Aslan\u2019s How', t: 2303.1, note: 'Peter, Edmund and Trumpkin reach Caspian in the How.', src: PC('ch. 12') }
			],
			{ dashed: true, note: 'Prince Caspian, NY 2303.' }
		),
		journey(
			places,
			'The Dawn Treader\u2019s voyage',
			[
				{ name: 'Cair Paravel', t: 2306, note: 'Caspian sails east to find the seven lords his uncle sent away.', src: VDT('ch. 1') },
				{ name: 'Galma', note: 'The first call, with a tournament.', src: VDT('ch. 1') },
				{ name: 'Terebinthia', note: 'Water only, because of sickness ashore.', src: VDT('ch. 1') },
				{ name: 'Redhaven', note: 'Stores at the Seven Isles; on the run to the Lone Islands the three children fall out of a painting into the sea.', src: VDT('ch. 1\u20132') },
				{ name: 'Felimath', t: 2306, note: 'Ashore, Caspian and the children are seized by Pug the slaver; Lord Bern buys Caspian.', src: VDT('ch. 3') },
				{ name: 'Narrowhaven', t: 2306, note: 'Caspian takes back the Lone Islands, deposes Gumpas and frees the slaves.', src: VDT('ch. 4') },
				[67, 30],
				{ name: 'Dragon Island', t: 2306.3, note: 'After a long storm; Eustace becomes a dragon, and Aslan undragons him.', src: VDT('ch. 5\u20137') },
				{ name: 'Burnt Island', note: 'Reepicheep finds a coracle.', src: VDT('ch. 7') },
				[73.6, 30.4],
				{ name: 'Deathwater Island', note: 'A sea serpent nearly crushes the ship on the way; on the island, the pool of gold.', src: VDT('ch. 8') },
				{ name: 'Island of the Voices', t: 2306.5, note: 'Lucy breaks the Dufflepuds\u2019 spell and reads the magician\u2019s book.', src: VDT('ch. 9\u201311') },
				{ name: 'Dark Island', note: 'They row into the darkness and bring Lord Rhoop out.', src: VDT('ch. 12') },
				{ name: 'Ramandu\u2019s Island', note: 'Aslan\u2019s Table and the three sleepers.', src: VDT('ch. 13\u201314') },
				[91, 23],
				{ name: 'World\u2019s End', t: 2307, note: 'Through the Silver Sea of lilies; the ship turns back, and Reepicheep goes on over the wave.', src: VDT('ch. 15\u201316') }
			],
			{ note: 'The islands in the order the book reaches them, NY 2306\u20132307.' }
		),
		journey(
			places,
			'Jill and Eustace go north',
			[
				{ name: 'Aslan\u2019s country', t: 2356, note: 'Aslan gives Jill the four signs and blows her to Narnia.', src: SC('ch. 1\u20132') },
				[70, 18],
				{ name: 'Cair Paravel', t: 2356, note: 'They miss the first sign as old King Caspian sails away.', src: SC('ch. 3') },
				{ name: 'Owls\u2019 tower', note: 'The Parliament of Owls flies them north by night.', src: SC('ch. 4') },
				{ name: 'Puddleglum\u2019s wigwam', note: 'Puddleglum agrees to go with them.', src: SC('ch. 5') },
				{ name: 'Giant Bridge', note: 'Over the Shribble and across Ettinsmoor; at the bridge the Lady of the Green Kirtle sends them to Harfang.', src: SC('ch. 6') },
				{ name: 'Ruined City of the Giants', note: 'They cross it in the snow without knowing it is the city of the sign.', src: SC('ch. 6') },
				{ name: 'Harfang', t: 2356, note: 'From a window Jill sees UNDER ME in the ruins below; they run.', src: SC('ch. 7\u20139') },
				{ name: 'Ruined City of the Giants', t: 2356, note: 'Hunted, they slip into a crack and fall into Underland.', src: SC('ch. 9\u201310') },
				[27, 12],
				{ name: 'Dancing Lawn', t: 2356, note: 'Under the earth they free Prince Rilian from the Green Witch and dig up into Narnia.', src: SC('ch. 10\u201315') },
				{ name: 'Cair Paravel', t: 2356, note: 'Caspian comes home to die and sees his son again.', src: SC('ch. 16') }
			],
			{ dashed: true, note: 'The Silver Chair, NY 2356. The Underland leg runs under the ground and is drawn straight.' }
		)
	]
};

export const world: World = {
	title: 'Narnia, its neighbours and the Eastern Ocean',
	caption:
		'Narnia lies between the western mountains and the Eastern Ocean, with Archenland, the Great Desert and Calormen to the south and the giants\u2019 moors to the north. The Dawn Treader\u2019s islands run out east towards the end of the world and Aslan\u2019s country.',
	drawn: map
};
