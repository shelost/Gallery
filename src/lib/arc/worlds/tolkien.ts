import type { World, DrawnMap, Journey, Pt } from './index';

// The story's own timeline, as in universes/tolkien.ts: the First Age starts
// at 0, the Second Age at 590, the Third Age at 4031.
const SA = 590;
const TA = SA + 3441;
const ta = (y: number, m = 1, d = 1) => TA + y + (m - 1) / 12 + (d - 1) / 365;

type Places = DrawnMap['places'];
type Stop = NonNullable<Journey['stops']>[number];

/*
 * Sources. Positions marked GIS were checked in an earlier pass against the
 * ME-GIS layers (github.com/jvangeld/ME-GIS, no licence; kept in place while
 * permission is asked, nothing more taken from it). Everything else is placed
 * by hand, coarsely, relative to those, from Christopher Tolkien\u2019s maps in
 * the books and from what the text says (directions, days of travel). Each
 * place names the book map and chapter it follows.
 */
const GIS = 'Position kept from ME-GIS (licence pending); LotR general map';
const LOTR = 'LotR general map (C. Tolkien, 1954, redrawn 1980)';
const SHIRE = 'LotR, A Part of the Shire map';
const ROHAN = 'LotR, map of Rohan, Gondor and Mordor (1955)';
const HOB = 'The Hobbit, Wilderland map';
const SILM = 'The Silmarillion, map of Beleriand';
const UT = 'Unfinished Tales, map and \u201cA Description of the Island of N\u00famenor\u201d';
const APPB = 'LotR Appendix B, The Tale of Years';

/**
 * A journey built from its halts in story order. A string halt is a place on
 * the map (its position is looked up, so the line and the pins agree); a bare
 * point is a bend in the road with no number.
 */
function journey(
	places: Places,
	name: string,
	legs: (Pt | { name: string; t?: number; note?: string; at?: Pt; src?: string })[],
	extra: Partial<Journey> = {}
): Journey {
	const where = (n: string): Pt => {
		const p = places.find((q) => q.name === n);
		if (!p) throw new Error(`tolkien map: no place called ${n}`);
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
		stops.push({ name: leg.name, at, t: leg.t, note: leg.note, is: 'invented', src: leg.src ?? APPB });
	}
	return { name, points, stops, ...extra };
}

/* ------------------------------------------------------------------ */
/* The Third Age                                                       */
/* ------------------------------------------------------------------ */

const taPlaces: Places = [
	// Off the map to the west
	{ name: 'Valinor', kind: 'holy', x: 1.2, y: 20.4, rank: 2, src: 'The Silmarillion; LotR Appendix A', note: 'The Undying Lands, far over the sea to the west and off this map; reached only by the Straight Road.', t: ta(3021, 9, 29) },

	// Lindon and the Shire
	{ name: 'Grey Havens', kind: 'port', x: 7.8, y: 21.4, rank: 2, src: GIS, note: 'Mithlond, C\u00edrdan\u2019s harbour on the Gulf of Lune; Frodo, Bilbo and Gandalf sail into the West.', t: ta(3021, 9, 29) },
	{ name: 'Elostirion', kind: 'site', x: 12.3, y: 21.6, rank: 3, src: `${LOTR}; LotR Prologue`, note: 'White towers on the Tower Hills; the tallest holds a palant\u00edr that looks only west over the sea.' },
	{ name: 'Michel Delving', kind: 'town', x: 17, y: 22.6, rank: 3, src: GIS, note: 'Chief town of the Shire, on the White Downs; the Mayor\u2019s seat and the Mathom-house.' },
	{ name: 'Hobbiton', kind: 'village', x: 19.1, y: 21.5, rank: 1, src: GIS, note: 'Bag End under the Hill, Bilbo\u2019s and then Frodo\u2019s home; Frodo leaves with the Ring.', t: ta(3018, 9, 23) },
	{ name: 'Bywater', kind: 'village', x: 19.6, y: 21.95, rank: 3, src: `${SHIRE}; RotK VI.8`, note: 'Village by the pool below Hobbiton, with the Green Dragon inn; the Battle of Bywater ends the Scouring of the Shire.', t: ta(3019, 11, 3) },
	{ name: 'Tuckborough', kind: 'village', x: 19.0, y: 24.0, rank: 3, src: `${SHIRE}; LotR Prologue`, note: 'Village of the Tooks in the Green Hill Country, with the Great Smials; Pippin\u2019s home.' },
	{ name: 'Woody End', kind: 'nature', x: 20.6, y: 22.9, rank: 3, src: `${SHIRE}; FR I.3`, note: 'Wooded hills of the Eastfarthing; Gildor\u2019s Elves drive off a Black Rider from the hobbits.', t: ta(3018, 9, 24) },
	{ name: 'Frogmorton', kind: 'village', x: 20.9, y: 21.45, rank: 3, src: `${SHIRE}; RotK VI.8`, note: 'Village on the East Road; the returning hobbits are arrested by shirriffs and spend a night in the lock-up.' },
	{ name: 'Brandywine Bridge', kind: 'site', x: 22.22, y: 21.2, rank: 3, src: `${SHIRE}; FR I.5`, note: 'Where the East Road crosses the Baranduin out of the Shire; barred with a gate in the Scouring.' },
	{ name: 'Bucklebury Ferry', kind: 'port', x: 21.83, y: 22.7, rank: 3, src: `${SHIRE}; FR I.4`, note: 'The hobbits cross the Brandywine on the ferry just ahead of a Black Rider.', t: ta(3018, 9, 25) },
	{ name: 'Brandy Hall', kind: 'site', x: 22.1, y: 22.95, rank: 3, src: `${SHIRE}; FR I.1`, note: 'Burrow of the Brandybucks under Buck Hill, seat of the Master of Buckland; Merry\u2019s family home.' },
	{ name: 'Crickhollow', kind: 'village', x: 22.45, y: 22.35, rank: 3, src: `${SHIRE}; FR I.5`, note: 'Frodo\u2019s house in Buckland, where the conspiracy is unmasked; the Black Riders break in after he has gone.', t: ta(3018, 9, 30) },
	{ name: 'Old Forest', kind: 'nature', x: 22.8, y: 23.3, rank: 3, src: GIS, note: 'Old Man Willow traps the hobbits; Tom Bombadil frees them.', t: ta(3018, 9, 26) },
	{ name: 'Tom Bombadil\u2019s house', kind: 'site', x: 23.95, y: 23.75, rank: 3, src: `${SHIRE}; FR I.7`, note: 'Tom and Goldberry\u2019s house on the eastern edge of the Old Forest; the hobbits stay two nights.' },
	{ name: 'Barrow-wight\u2019s barrow', kind: 'ruin', x: 24.8, y: 23.5, rank: 3, src: `${LOTR}; FR I.8`, note: 'Lost in fog on the Barrow-downs, the hobbits are taken by a wight; Tom saves them, and they take the blades of Arnor.', t: ta(3018, 9, 28) },
	{ name: 'Sarn Ford', kind: 'site', x: 18.7, y: 29.4, rank: 3, src: `${LOTR}; Unfinished Tales, The Hunt for the Ring`, note: 'Ford of the Brandywine on the Shire\u2019s southern edge; the Black Riders scatter the Rangers guarding it.', t: ta(3018, 9, 22) },

	// Arnor
	{ name: 'Ann\u00faminas', kind: 'ruin', x: 20.3, y: 15.9, rank: 3, src: GIS, note: 'First capital of Arnor, on Lake Evendim; long deserted, and restored by King Elessar.' },
	{ name: 'Fornost', kind: 'ruin', x: 26.4, y: 15.4, rank: 3, src: GIS, note: 'Fornost Erain on the North Downs, last capital of the northern kingdom; taken by Angmar, then freed in TA 1975. Hobbits call it Deadmen\u2019s Dike.', t: ta(1975) },
	{ name: 'Bree', kind: 'village', x: 24.8, y: 21.4, rank: 2, src: GIS, note: 'Village of Men and hobbits under Bree-hill; at the Prancing Pony the hobbits meet Strider.', t: ta(3018, 9, 29) },
	{ name: 'Staddle', kind: 'village', x: 25.25, y: 21.75, rank: 3, src: `${LOTR}; FR I.9`, note: 'Hobbit village on the south-east slope of Bree-hill.' },
	{ name: 'Combe', kind: 'village', x: 25.45, y: 21.25, rank: 3, src: `${LOTR}; FR I.9`, note: 'Village in a deep valley east of Bree-hill.' },
	{ name: 'Archet', kind: 'village', x: 25.7, y: 20.85, rank: 3, src: `${LOTR}; FR I.9`, note: 'Village on the edge of the Chetwood, the last of the four villages of Bree-land.' },
	{ name: 'Midgewater Marshes', kind: 'nature', x: 28.4, y: 21.1, rank: 3, src: `${LOTR}; FR I.11`, note: 'Strider leads the hobbits through the bogs to stay off the Road; Frodo sees lightning over Weathertop.' },
	{ name: 'Weathertop', kind: 'battle', x: 30.9, y: 20.8, rank: 2, src: GIS, note: 'Amon S\u00fbl, its watchtower long ruined; the Ringwraiths attack and the Witch-king stabs Frodo.', t: ta(3018, 10, 6) },
	{ name: 'Carn D\u00fbm', kind: 'ruin', x: 34.6, y: 2.6, rank: 3, src: GIS, note: 'The Witch-king\u2019s fortress in Angmar, from which he destroyed the northern kingdom.', t: ta(1974) },

	// Eriador to the Misty Mountains
	{ name: 'Last Bridge', kind: 'site', x: 38.0, y: 20.6, rank: 3, src: `${LOTR}; FR I.12`, note: 'The East Road\u2019s bridge over the Hoarwell; Strider finds Glorfindel\u2019s beryl on it.' },
	{ name: 'Trollshaws', kind: 'site', x: 41.5, y: 19.8, rank: 3, src: `${HOB}; FR I.12`, note: 'Wooded hills where Bilbo\u2019s three trolls were turned to stone; the hobbits find them again.', t: ta(2941, 5) },
	{ name: 'Ford of Bruinen', kind: 'site', x: 44.5, y: 20.5, rank: 3, src: `${LOTR}; FR I.12`, note: 'Frodo reaches the ford ahead of the Nine; Elrond\u2019s flood sweeps them away.', t: ta(3018, 10, 20) },
	{ name: 'Rivendell', kind: 'town', x: 45.6, y: 20.4, rank: 1, src: GIS, note: 'Imladris, Elrond\u2019s house in a hidden valley; the Council of Elrond forms the Fellowship.', t: ta(3018, 10, 25) },
	{ name: 'Tharbad', kind: 'ruin', x: 28.8, y: 31.5, rank: 3, src: GIS, note: 'Ruined town where the North-South Road crossed the Greyflood; deserted after the floods of TA 2912.' },
	{ name: 'Ost-in-Edhil', kind: 'ruin', x: 36.6, y: 32.2, rank: 3, src: GIS, note: 'City of the elven-smiths of Eregion, where the Rings of Power were made; destroyed by Sauron.', t: SA + 1500 },
	{ name: 'Caradhras', kind: 'nature', x: 44.6, y: 28.6, rank: 3, src: `${LOTR}; FR II.3`, note: 'The Redhorn; snow drives the Fellowship back from its pass.', t: ta(3019, 1, 12) },
	{ name: 'Moria', kind: 'ruin', x: 43.4, y: 30.3, rank: 1, src: GIS, note: 'Khazad-d\u00fbm, the dwarves\u2019 great halls, entered by the Doors of Durin on the west; Gandalf falls with the Balrog.', t: ta(3019, 1, 15) },
	{ name: 'Dimrill Gate', kind: 'site', x: 45.1, y: 29.6, rank: 3, src: `${LOTR}; FR II.5`, note: 'The East-gate of Moria, out of which the Fellowship runs into daylight without Gandalf.', t: ta(3019, 1, 15) },
	{ name: 'Dimrill Dale', kind: 'battle', x: 46.1, y: 30.4, rank: 3, src: `${LOTR}; FR II.6; Appendix A`, note: 'Azanulbizar and the Mirrormere; the dwarves won their war with the orcs here in TA 2799, at terrible cost.', t: ta(2799) },
	{ name: 'Gundabad', kind: 'fortress', x: 49.6, y: 6.3, rank: 3, src: GIS, note: 'Mount Gundabad, where Durin woke; an orc-hold in the Third Age.' },
	{ name: 'High Pass', kind: 'nature', x: 48.6, y: 18.8, rank: 3, src: `${HOB}; The Hobbit ch. 4`, note: 'The road over the Misty Mountains; a storm drives Bilbo and the dwarves into the cave of the goblins.' },
	{ name: 'Goblin-town', kind: 'fortress', x: 54.5, y: 17.7, rank: 3, src: GIS, note: 'Under the Misty Mountains; Bilbo finds the Ring in Gollum\u2019s cave.', t: ta(2941, 7) },

	// The Anduin vale and Mirkwood
	{ name: 'The Carrock', kind: 'nature', x: 56.7, y: 18.3, rank: 3, src: GIS, note: 'Rock in the Anduin where the eagles set Bilbo and the dwarves down.' },
	{ name: 'Beorn\u2019s house', kind: 'site', x: 57.4, y: 18.0, rank: 3, src: `${HOB}; The Hobbit ch. 7`, note: 'The skin-changer\u2019s wooden hall among his oak-woods and bee-pastures, east of the river.' },
	{ name: 'Gladden Fields', kind: 'battle', x: 54.6, y: 25.2, rank: 3, src: `${LOTR}; Unfinished Tales, The Disaster of the Gladden Fields`, note: 'Orcs kill Isildur here and the Ring slips into the river, to be found by D\u00e9agol.', t: ta(2) },
	{ name: 'Lothl\u00f3rien', kind: 'realm', x: 51, y: 30, rank: 1, src: GIS, note: 'Galadriel\u2019s golden wood of mallorn trees; Frodo offers her the Ring.', t: ta(3019, 1, 20) },
	{ name: 'Caras Galadhon', kind: 'capital', x: 52.2, y: 30.0, rank: 3, src: `${LOTR}; FR II.7`, note: 'The city of the trees, Galadriel and Celeborn\u2019s home in the high flets of the mallorns.' },
	{ name: 'Rhosgobel', kind: 'site', x: 59, y: 25.2, rank: 3, src: GIS, note: 'Home of Radagast the Brown on the western eaves of Mirkwood.' },
	{ name: 'Dol Guldur', kind: 'fortress', x: 60.1, y: 29.6, rank: 2, src: GIS, note: 'Sauron\u2019s hill-fortress in southern Mirkwood, as the Necromancer; driven out by the White Council.', t: ta(2941) },
	{ name: 'Elvenking\u2019s Halls', kind: 'capital', x: 67, y: 13.5, rank: 3, uncertain: true, src: GIS, note: 'Thranduil\u2019s caves in northern Mirkwood; Bilbo frees the dwarves in barrels down the Forest River.' },
	{ name: 'Esgaroth', kind: 'town', x: 73.2, y: 15.5, rank: 2, src: GIS, note: 'Lake-town, built on piles in the Long Lake; Bard shoots Smaug and the dragon falls on the town.', t: ta(2941, 11) },
	{ name: 'Dale', kind: 'town', x: 71.3, y: 12.8, rank: 3, src: GIS, note: 'Town of Men below the Mountain, ruined by Smaug and rebuilt by Bard.' },
	{ name: 'Erebor', kind: 'capital', x: 72.6, y: 10.8, rank: 1, src: GIS, note: 'The Lonely Mountain, the dwarf-kingdom under the mountain; Smaug\u2019s hoard, and the Battle of Five Armies.', t: ta(2941, 11, 23) },
	{ name: 'Withered Heath', kind: 'nature', x: 72.5, y: 3.4, rank: 3, src: HOB, note: 'Waste in the eastern Grey Mountains where the great dragons bred.' },

	// Rohan
	{ name: 'Isengard', kind: 'fortress', x: 40, y: 37.8, rank: 1, src: GIS, note: 'Saruman\u2019s ring of stone round the tower of Orthanc; Gandalf is held on its top, and the Ents break it.', t: ta(3018, 7, 10) },
	{ name: 'Dol Baran', kind: 'nature', x: 40.8, y: 39.4, rank: 3, src: `${ROHAN}; TT III.11`, note: 'Hill where Pippin looks into the palant\u00edr of Orthanc and Sauron sees him.', t: ta(3019, 3, 5) },
	{ name: 'Fangorn', kind: 'nature', x: 46, y: 36.7, rank: 2, src: GIS, note: 'Treebeard\u2019s forest; Merry and Pippin rouse the Ents at the Entmoot.' },
	{ name: 'Fords of Isen', kind: 'battle', x: 39.2, y: 40.65, rank: 3, src: `${ROHAN}; Unfinished Tales, The Battles of the Fords of Isen`, note: 'Th\u00e9odred, Th\u00e9oden\u2019s son, is killed defending the crossing against Saruman.', t: ta(3019, 2, 25) },
	{ name: 'Helm\u2019s Deep', kind: 'battle', x: 39.7, y: 42.5, rank: 2, src: GIS, note: 'The Hornburg and the Deeping Wall; Saruman\u2019s army breaks on it in a night and the Huorns finish it.', t: ta(3019, 3, 3) },
	{ name: 'Edoras', kind: 'capital', x: 43.5, y: 44.5, rank: 1, src: GIS, note: 'Th\u00e9oden\u2019s golden hall Meduseld; Gandalf frees him from Wormtongue.', t: ta(3019, 3, 2) },
	{ name: 'Dunharrow', kind: 'fortress', x: 44.2, y: 46.1, rank: 3, src: `${ROHAN}; RotK V.3`, note: 'Mountain refuge above Harrowdale, reached by a road of ancient standing stones; the Muster of Rohan.', t: ta(3019, 3, 9) },
	{ name: 'Paths of the Dead', kind: 'site', x: 44.8, y: 46.8, rank: 3, src: `${ROHAN}; RotK V.2`, note: 'The Dark Door under the Dwimorberg; Aragorn takes the road through the mountain that no living man had passed.', t: ta(3019, 3, 8) },

	// Gondor
	{ name: 'Erech', kind: 'holy', x: 45.3, y: 47.7, rank: 3, src: GIS, note: 'The Stone of Erech, brought from N\u00famenor, where Aragorn calls the Dead to keep their oath.', t: ta(3019, 3, 8) },
	{ name: 'Calembel', kind: 'town', x: 46.3, y: 50.8, rank: 3, src: `${ROHAN}; RotK V.9`, note: 'Town on the Ciril in Lamedon; Aragorn and the Grey Company ride through it.', t: ta(3019, 3, 10) },
	{ name: 'Ethring', kind: 'town', x: 47.6, y: 52.8, rank: 3, src: `${ROHAN}; RotK V.9`, note: 'Town at the crossing of the Ringl\u00f3 in Lamedon, on the Grey Company\u2019s road south.' },
	{ name: 'Linhir', kind: 'town', x: 50.3, y: 59.9, rank: 3, src: `${ROHAN}; RotK V.9`, note: 'Town at the mouths of the Gilrain; the men of Lamedon are fighting the Corsairs here when the Dead fall on them.', t: ta(3019, 3, 12) },
	{ name: 'Dol Amroth', kind: 'port', x: 43.1, y: 58, rank: 3, src: GIS, note: 'Prince Imrahil\u2019s castle-town on a cape of the Bay of Belfalas.' },
	{ name: 'Pelargir', kind: 'port', x: 58.7, y: 58.4, rank: 2, src: GIS, note: 'Old port of Gondor on the Anduin; Aragorn takes the Corsairs\u2019 black ships with the Army of the Dead.', t: ta(3019, 3, 13) },
	{ name: 'Lossarnach', kind: 'realm', x: 60.2, y: 53.6, rank: 3, src: `${ROHAN}; RotK V.1`, note: 'Valleys of flowers and farms south of Minas Tirith; Forlong the Fat leads its men to the city.' },
	{ name: 'Minas Tirith', kind: 'capital', x: 62, y: 51.9, rank: 1, src: GIS, note: 'The White City on Mount Mindolluin; the siege is broken on the Pelennor, and Aragorn is crowned at its gate.', t: ta(3019, 5, 1) },
	{ name: 'Pelennor Fields', kind: 'battle', x: 62.9, y: 52.5, rank: 2, src: `${ROHAN}; RotK V.6`, note: 'The Rohirrim ride in at dawn; Th\u00e9oden dies, and \u00c9owyn and Merry kill the Witch-king.', t: ta(3019, 3, 15) },
	{ name: 'Osgiliath', kind: 'ruin', x: 64.3, y: 51, rank: 3, src: GIS, note: 'The old capital of Gondor astride the Anduin, now a ruined front line.', t: ta(3019, 3, 12) },
	{ name: 'Cair Andros', kind: 'fortress', x: 61.5, y: 46.9, rank: 3, src: `${ROHAN}; RotK V.4`, note: 'Ship-shaped isle in the Anduin, fortified to guard the crossing into An\u00f3rien; taken by Mordor in the siege.' },
	{ name: 'Field of Cormallen', kind: 'site', x: 63.2, y: 46.0, rank: 3, src: `${ROHAN}; RotK VI.4`, note: 'Meadow in Ithilien where the Ring-bearers are honoured before the host.', t: ta(3019, 4, 6) },
	{ name: 'Henneth Ann\u00fbn', kind: 'site', x: 64.1, y: 47.7, rank: 3, src: GIS, note: 'Faramir\u2019s hidden refuge behind a waterfall in Ithilien.', t: ta(3019, 3, 7) },
	{ name: 'Cross-roads', kind: 'site', x: 64.9, y: 49.9, rank: 3, src: `${ROHAN}; TT IV.7`, note: 'Where the road from the Morannon meets the road from Osgiliath to Minas Morgul; a king\u2019s statue has its head knocked off.', t: ta(3019, 3, 10) },
	{ name: 'Umbar', kind: 'port', x: 47.5, y: 61.5, rank: 3, src: `${LOTR}; Appendix A`, note: 'The Corsairs\u2019 great haven, far to the south and off this map.' },

	// The river and the north of Mordor
	{ name: 'Argonath', kind: 'site', x: 59.0, y: 40.1, rank: 3, src: `${LOTR}; FR II.9`, note: 'The Pillars of the Kings, two stone giants carved at the gate of Nen Hithoel.', t: ta(3019, 2, 25) },
	{ name: 'Amon Hen', kind: 'battle', x: 59.2, y: 42.2, rank: 2, src: GIS, note: 'Hill of Sight above Nen Hithoel: Boromir dies and the Fellowship breaks.', t: ta(3019, 2, 26) },
	{ name: 'Falls of Rauros', kind: 'nature', x: 59.5, y: 43.3, rank: 3, src: `${LOTR}; FR II.10`, note: 'The great falls below Nen Hithoel; Boromir\u2019s funeral boat goes over them.' },
	{ name: 'Emyn Muil', kind: 'nature', x: 62.2, y: 39.9, rank: 3, src: GIS, note: 'Maze of rock where Frodo and Sam catch Gollum.', t: ta(3019, 2, 29) },
	{ name: 'Dead Marshes', kind: 'nature', x: 63.9, y: 41.9, rank: 3, src: GIS, note: 'Gollum leads the hobbits past the faces of the drowned dead of the Last Alliance.', t: ta(3019, 3, 1) },
	{ name: 'Black Gate', kind: 'battle', x: 66.5, y: 44.9, rank: 2, src: GIS, note: 'The Morannon; the Captains of the West fight here to draw Sauron\u2019s eye.', t: ta(3019, 3, 25) },
	{ name: 'Minas Morgul', kind: 'fortress', x: 66.3, y: 50.8, rank: 3, src: GIS, note: 'The Witch-king\u2019s city, once Minas Ithil; its host marches out as Frodo watches.', t: ta(3019, 3, 10) },
	{ name: 'Cirith Ungol', kind: 'fortress', x: 67.4, y: 50.3, rank: 3, src: GIS, note: 'The pass, its orc-tower and Shelob\u2019s lair; Frodo is stung and taken, and Sam frees him.', t: ta(3019, 3, 13) },
	{ name: 'Mount Doom', kind: 'nature', x: 70.5, y: 48.5, rank: 1, src: GIS, note: 'Orodruin, where the One Ring was made, and where it is destroyed.', t: ta(3019, 3, 25) },
	{ name: 'Barad-d\u00fbr', kind: 'fortress', x: 72.6, y: 48.5, rank: 2, src: GIS, note: 'Sauron\u2019s Dark Tower; it falls when the Ring is unmade.', t: ta(3019, 3, 25) }
];

const thirdAge: DrawnMap = {
	shapes: [
		{
			name: 'Middle-earth',
			points: [
				[2, 0], [100, 0], [100, 62], [55, 62], [54, 61], [52, 59.5], [50, 60], [49, 62], [46, 62], [45, 60], [43, 58], [41, 58],
				[38, 57], [34, 58], [30, 59], [28, 61], [27, 62], [20, 62], [19, 60], [20, 56], [19, 52], [21, 49], [20, 46], [21.5, 43],
				[20, 39], [16, 41], [14, 36], [12, 38], [12, 33], [8, 34], [4, 32], [1, 30], [1, 25], [3, 23.5], [6, 22.5], [8.5, 21.8],
				[9.5, 19], [7, 18.4], [4, 18.6], [0, 19], [0, 7], [1, 2]
			]
		}
	],
	features: {
		biomes: [
			{ kind: 'ice', name: 'Forodwaith', rank: 2, points: [[13, 0], [34, 0], [32, 1.4], [26, 2.8], [18, 3], [13, 1.6]] },
			{ kind: 'farmland', points: [[14.8, 20.6], [21.9, 20.2], [21.6, 24], [20.8, 26.4], [17, 26.2], [14.8, 24]] },
			{ kind: 'forest', points: [[22.7, 22.0], [24.4, 21.9], [24.8, 23.6], [24.0, 25.0], [22.6, 24.8], [22.5, 23.2]] },
			{ kind: 'woodland', name: 'Chetwood', rank: 3, points: [[25.4, 20.0], [27.4, 19.8], [27.6, 20.9], [26.1, 21.3], [25.5, 20.9]] },
			{ kind: 'marsh', points: [[27.6, 20.6], [29.4, 20.3], [29.6, 21.4], [27.8, 21.6]] },
			{ kind: 'woodland', points: [[40.3, 19.0], [43.6, 18.8], [43.8, 20.4], [40.5, 20.8]] },
			{ kind: 'marsh', name: 'Swanfleet', rank: 3, points: [[31.2, 29.2], [34.5, 29.4], [34.6, 30.8], [31.6, 30.9]] },
			{ kind: 'forest', name: 'Mirkwood', rank: 1, points: [[57, 9], [64, 8], [70, 9], [70, 17], [68, 24], [66, 30], [62, 33], [58, 32], [57, 26], [57.5, 20]] },
			{ kind: 'marsh', points: [[53.8, 24.4], [55.2, 24.4], [55.3, 26], [53.9, 26]] },
			{ kind: 'forest', points: [[49.5, 28.5], [53, 28.5], [53.5, 31.5], [50, 31.8]] },
			{ kind: 'wasteland', name: 'Brown Lands', rank: 2, points: [[58.5, 33.2], [63.5, 33.4], [65.8, 36.8], [63.2, 38.8], [59.8, 38.0]] },
			{ kind: 'forest', points: [[42.5, 35.5], [47, 34.8], [48.5, 37.5], [44, 38.8]] },
			{ kind: 'grassland', points: [[41.2, 39.2], [48.5, 38.8], [56.8, 40.2], [57.6, 44.2], [52.5, 46.8], [45.5, 45.2], [40.6, 43.4]] },
			{ kind: 'grassland', name: 'The Wold', rank: 3, points: [[51.0, 36.4], [57.2, 36.6], [57.6, 39.6], [51.4, 39.8]] },
			{ kind: 'marsh', name: 'Mouths of Entwash', rank: 3, points: [[57.3, 44.0], [59.6, 44.2], [60.0, 45.8], [57.5, 46.0]] },
			{ kind: 'marsh', name: 'Nindalf', rank: 3, points: [[60.3, 43.3], [62.4, 43.5], [62.7, 46.0], [61.2, 46.1]] },
			{ kind: 'marsh', points: [[62.3, 41.0], [64.7, 40.6], [65.0, 43.0], [62.8, 43.4]] },
			{ kind: 'wasteland', name: 'Dagorlad', rank: 2, points: [[64.8, 40.4], [69.2, 40.0], [69.6, 43.8], [66.6, 44.4], [65.2, 43.2]] },
			{ kind: 'woodland', name: 'Firien Wood', rank: 3, points: [[52.6, 47.6], [54.2, 47.5], [54.3, 48.9], [52.7, 49.0]] },
			{ kind: 'forest', name: 'Dr\u00faadan Forest', rank: 3, points: [[55.5, 47.6], [59.2, 48.0], [59.6, 49.6], [56.0, 49.6]] },
			{ kind: 'woodland', points: [[63.6, 45.5], [65.8, 45.6], [66.4, 49.4], [66.8, 53.5], [64.4, 54.0], [63.8, 50.4]] },
			{ kind: 'farmland', points: [[61.2, 50.8], [63.3, 50.6], [63.6, 53.0], [61.6, 53.4]] },
			{ kind: 'farmland', name: 'Lebennin', rank: 2, points: [[50.5, 54.0], [57.5, 53.4], [61.0, 56.6], [58.0, 58.6], [52.0, 59.0]] },
			{ kind: 'volcanic', name: 'Gorgoroth', rank: 2, points: [[67.6, 46.6], [75.0, 46.9], [76.0, 50.0], [71.0, 51.6], [67.9, 50.2]] },
			{ kind: 'farmland', name: 'Nurn', rank: 3, points: [[75.5, 54.5], [84.0, 52.5], [89.5, 54.0], [88.5, 59.5], [78.0, 60.5]] }
		],
		lakes: [
			{ name: 'Lake Evendim', points: [[19, 16], [19, 15], [21, 14], [21.3, 15], [20, 16]] },
			{ name: 'Mirrormere', points: [[45.7, 30.0], [46.3, 30.0], [46.3, 30.4], [45.7, 30.4]] },
			{ name: 'Long Lake', points: [[72.8, 13.8], [73.8, 13.8], [73.8, 16.4], [72.8, 16.4]] },
			{ name: 'Nen Hithoel', points: [[59, 40.4], [60.2, 40.4], [60.3, 42.4], [59.1, 42.4]] },
			{ name: 'Sea of Rh\u00fbn', points: [[93, 28], [96, 29], [99, 28], [99.5, 31], [98, 38], [96, 35], [94, 38], [92, 35], [91, 31]] },
			{ name: 'Sea of N\u00farnen', points: [[78, 59], [79, 57], [84, 55], [86, 54], [88, 56], [85, 59], [81, 60]] }
		],
		water: [
			{ name: 'Belegaer, the Great Sea', kind: 'ocean', at: [9, 50], rank: 1 },
			{ name: 'Bay of Belfalas', kind: 'bay', at: [37, 60.6], rank: 2 },
			{ name: 'Gulf of Lune', kind: 'gulf', at: [4, 20.6], rank: 3 },
			{ name: 'Ice Bay of Forochel', kind: 'bay', at: [23, 1.2], rank: 2 },
			{ name: 'Mouths of Anduin', kind: 'bay', at: [53, 61.3], rank: 3 },
			{ name: 'Lake Evendim', kind: 'lake', at: [20.2, 14.6], rank: 3 },
			{ name: 'Long Lake', kind: 'lake', at: [74.6, 15], rank: 3 },
			{ name: 'Nen Hithoel', kind: 'lake', at: [58.2, 41.4], rank: 3 },
			{ name: 'Sea of Rh\u00fbn', kind: 'sea', at: [95.5, 32], rank: 2 },
			{ name: 'Sea of N\u00farnen', kind: 'lake', at: [83, 57], rank: 2 }
		],
		rivers: [
			{ name: 'Anduin', rank: 1, points: [[55.9, 10.4], [57, 16.7], [56, 22.5], [54.4, 27.5], [53.2, 30.5], [54.6, 34.8], [58, 35.5], [59.5, 40.5], [59.4, 43], [60.7, 46.2], [63.3, 48.2], [63.7, 50.5], [62.8, 54], [62.7, 56.9], [60.5, 58.4], [57, 60], [54.5, 61.5]] },
			{ name: 'Brandywine (Baranduin)', rank: 2, points: [[20.4, 15.7], [23, 16.5], [22.4, 20.5], [21.5, 24], [21.4, 26.5], [19.5, 29.2], [16.5, 30.5], [12.2, 32.9]] },
			{ name: 'The Water', rank: 3, points: [[18.2, 20.6], [19.4, 21.8], [20.8, 22.2], [21.9, 22.6]] },
			{ name: 'Withywindle', rank: 3, points: [[24.6, 24.6], [23.4, 24.3], [22.3, 24.1], [21.55, 23.9]] },
			{ name: 'Lhûn', rank: 3, points: [[8.8, 3.9], [11.6, 5.8], [11.3, 9.8], [13.5, 14.5], [12.8, 16.8], [9.4, 18.4]] },
			{ name: 'Hoarwell (Mitheithel) and Greyflood (Gwathl\u00f3)', rank: 2, points: [[48.5, 11.8], [42.5, 14], [39.6, 17.1], [37.7, 21], [35.7, 26.4], [29.5, 31.6], [25.5, 35], [20.5, 38.5]] },
			{ name: 'Loudwater (Bruinen)', rank: 3, points: [[49.5, 17.9], [45.3, 19.9], [41, 23.3], [37.5, 25.3], [35.6, 26.7]] },
			{ name: 'Glanduin', rank: 3, points: [[43.0, 31.4], [40.0, 33.0], [37.0, 33.2], [34.0, 31.5], [31.6, 30.0]] },
			{ name: 'Silverlode (Celebrant)', rank: 3, points: [[46.3, 30.2], [48.5, 30.2], [50.5, 30.5], [53.3, 30.6]] },
			{ name: 'Gladden', rank: 3, points: [[47.0, 24.0], [51.0, 24.6], [54.8, 25.1]] },
			{ name: 'Forest River', rank: 3, points: [[64, 6], [66.5, 12], [69, 14], [72.8, 14.6]] },
			{ name: 'Celduin, the River Running', rank: 3, points: [[73.5, 13.5], [73.8, 16.1], [74.4, 18.7], [78, 21], [82.3, 21.1], [84.5, 26], [88.4, 26.3], [92.7, 28.2]] },
			{ name: 'Carnen, the Redwater', rank: 3, points: [[81.0, 10.5], [82.5, 16.0], [84.0, 22.0], [84.4, 25.6]] },
			{ name: 'Isen', rank: 2, points: [[40.3, 37.9], [39.5, 40.5], [36.6, 42], [32, 42], [28, 43], [24.5, 42.8], [22, 45]] },
			{ name: 'Entwash', rank: 3, points: [[42, 37.9], [46.6, 39.3], [48.5, 42], [50.8, 44.6], [55.8, 45.1], [59.4, 44.9]] },
			{ name: 'Snowbourn', rank: 3, points: [[44.3, 45.9], [43.8, 44.6], [46.0, 43.0], [48.6, 42.2]] },
			{ name: 'Mering Stream', rank: 3, points: [[53.4, 49.0], [53.6, 46.5], [54.2, 45.0]] },
			{ name: 'Morthond', rank: 3, points: [[45.3, 48.3], [44.5, 52.0], [43.0, 55.5], [41.8, 57.6]] },
			{ name: 'Ringl\u00f3', rank: 3, points: [[48.0, 50.6], [47.4, 54.0], [45.2, 56.0], [43.2, 56.8]] },
			{ name: 'Gilrain', rank: 3, points: [[49.2, 50.6], [49.0, 55.0], [49.8, 58.0], [50.3, 59.9]] },
			{ name: 'Sirith', rank: 3, points: [[57.0, 51.6], [58.0, 55.0], [58.8, 58.6]] },
			{ name: 'Erui', rank: 3, points: [[61.0, 53.2], [61.8, 55.5], [62.7, 56.6]] },
			{ name: 'Poros', rank: 3, points: [[68.5, 54.5], [65.0, 57.0], [62.0, 59.0], [59.6, 59.2]] },
			{ name: 'Harnen', rank: 3, points: [[71.0, 59.0], [66.0, 61.2], [62.0, 62.0]] }
		],
		ranges: [
			{ name: 'Ered Luin, the Blue Mountains', rank: 2, points: [[11, 0], [13, 6], [14, 12], [11.5, 17]] },
			{ name: 'Ered Luin', rank: 3, points: [[9, 23.5], [10.5, 28], [10, 31]] },
			{ name: 'Tower Hills', rank: 3, hills: true, points: [[11.9, 20.6], [12.4, 22.6]] },
			{ name: 'Far Downs', rank: 3, hills: true, points: [[14.6, 21.0], [14.9, 23.6]] },
			{ name: 'White Downs', rank: 3, hills: true, points: [[16.4, 21.8], [16.8, 23.4]] },
			{ name: 'Hills of Evendim', rank: 3, hills: true, points: [[17.2, 11.8], [18.4, 13.6], [19.4, 14.2]] },
			{ name: 'Barrow-downs', rank: 3, hills: true, points: [[24.3, 22.4], [25.0, 23.2], [25.3, 24.5]] },
			{ name: 'North Downs', rank: 3, hills: true, points: [[24.5, 14.5], [26.5, 14.8], [28.0, 15.8]] },
			{ name: 'South Downs', rank: 3, hills: true, points: [[27.6, 22.8], [29.2, 24.0], [30.0, 25.4]] },
			{ name: 'Weather Hills', rank: 3, hills: true, points: [[30.9, 20.8], [30.6, 18.5], [30.3, 16.5]] },
			{ name: 'Mountains of Angmar', rank: 3, points: [[33.0, 1.0], [38.0, 3.2], [44.0, 4.0]] },
			{ name: 'Ettenmoors', rank: 3, hills: true, points: [[44.8, 11.0], [46.0, 13.2], [46.4, 15.4]] },
			{ name: 'Misty Mountains', rank: 1, points: [[49.5, 4], [49, 9], [48, 14], [47, 19], [46.5, 24], [45, 28.5], [43, 32], [41, 36.5]] },
			{ name: 'Grey Mountains (Ered Mithrin)', rank: 2, points: [[50, 4.5], [57, 5.5], [64, 5], [70, 3.5]] },
			{ name: 'Mountains of Mirkwood', rank: 3, points: [[61.5, 11.8], [63.5, 12.4], [65.5, 13.8]] },
			{ name: 'Iron Hills', rank: 2, points: [[78, 9], [83, 10]] },
			{ name: 'Emyn Muil', rank: 3, hills: true, points: [[58.3, 38.6], [60.0, 38.3], [61.8, 39.0], [62.8, 40.6]] },
			{ name: 'White Mountains (Ered Nimrais)', rank: 1, points: [[38.5, 45.5], [42, 47], [47, 48.5], [53, 49.5], [59, 50.5], [60.5, 51.2]] },
			{ name: 'White Mountains', rank: 3, points: [[38.5, 45.5], [34, 49], [30, 53], [26, 56]] },
			{ name: 'Ash Mountains (Ered Lithui)', rank: 2, points: [[66, 45.5], [70, 46.3], [75, 46.2], [81, 45], [86, 44.5]] },
			{ name: 'Mountains of Shadow (Ephel D\u00faath)', rank: 2, points: [[66, 45.5], [66.6, 49], [67.8, 52.5], [70, 55.5], [74, 58], [79, 61]] }
		],
		lines: [
			{ name: 'Great East Road', kind: 'road', rank: 2, points: [[7.8, 21.4], [12.3, 21.6], [14.7, 22.3], [17, 22.6], [19.6, 21.95], [20.9, 21.45], [22.22, 21.2], [24.8, 21.4], [27.5, 21.9], [30.4, 21.2], [34.5, 20.6], [38.0, 20.6], [41.5, 20.2], [44.5, 20.5], [45.6, 20.4]] },
			{ name: 'Road over the High Pass', kind: 'road', rank: 3, points: [[45.6, 20.4], [47.2, 19.4], [48.6, 18.8], [52.5, 18.8], [56.6, 19.0]] },
			{ name: 'Old Forest Road', kind: 'road', rank: 3, points: [[56.6, 19.0], [57.6, 19.2], [63.0, 19.4], [70.0, 19.6], [73.5, 20.0]] },
			{ name: 'North-South Road (Greenway)', kind: 'road', rank: 3, points: [[26.4, 15.4], [25.6, 18.0], [24.8, 21.4], [25.4, 24.8], [26.4, 28.2], [28.8, 31.5], [31.6, 35.0], [34.6, 38.8], [37.6, 40.4], [39.2, 40.65]] },
			{ name: 'Great West Road', kind: 'road', rank: 3, points: [[39.2, 40.65], [41.5, 43.4], [43.5, 44.5], [48.0, 46.0], [53.0, 47.2], [57.0, 46.9], [60.3, 47.9], [61.5, 50.3], [62, 51.9]] },
			{ name: 'High Hay', kind: 'wall', rank: 3, points: [[22.6, 21.4], [22.7, 22.4], [22.5, 23.6], [22.0, 24.2]] },
			{ name: 'Rammas Echor', kind: 'wall', rank: 3, points: [[61.0, 51.2], [62.2, 50.3], [63.5, 50.9], [63.7, 52.6], [62.8, 53.8], [61.4, 53.6]] }
		]
	},
	regions: [
		{ name: 'Lindon', x: 5, y: 12 },
		{ name: 'The Shire', x: 18.5, y: 25.5 },
		{ name: 'Arnor', x: 23, y: 12 },
		{ name: 'Eriador', x: 30, y: 25 },
		{ name: 'Angmar', x: 39, y: 6.5 },
		{ name: 'Eregion', x: 38.5, y: 29.5 },
		{ name: 'Dunland', x: 34, y: 36.5 },
		{ name: 'Enedwaith', x: 29, y: 38.5 },
		{ name: 'Rhovanion', x: 78, y: 28 },
		{ name: 'Rohan', x: 51, y: 41.5 },
		{ name: 'An\u00f3rien', x: 56.5, y: 45.9 },
		{ name: 'Ithilien', x: 64.9, y: 48.1 },
		{ name: 'Gondor', x: 55, y: 54.5 },
		{ name: 'Lamedon', x: 45.5, y: 50.2 },
		{ name: 'Anfalas', x: 30, y: 56 },
		{ name: 'Harondor', x: 65, y: 60.3 },
		{ name: 'Mordor', x: 79, y: 51.5 },
		{ name: 'Rh\u00fbn', x: 92, y: 22 }
	],
	places: taPlaces,
	routes: [
		journey(
			taPlaces,
			'Bilbo: there and back again',
			[
				{ name: 'Hobbiton', t: ta(2941, 4, 27), note: 'Bilbo runs out of Bag End without a pocket-handkerchief to join Thorin\u2019s company.', src: 'The Hobbit ch. 2; Appendix B' },
				{ name: 'Trollshaws', t: ta(2941, 5), note: 'Caught by three trolls, saved when Gandalf keeps them talking till dawn.', src: 'The Hobbit ch. 2' },
				{ name: 'Rivendell', t: ta(2941, 6, 21), note: 'Elrond reads the moon-letters on Thror\u2019s map; they leave on Midsummer morning.', src: 'The Hobbit ch. 3' },
				{ name: 'High Pass', note: 'A storm and stone-giants drive them into a cave.', src: 'The Hobbit ch. 4' },
				{ name: 'Goblin-town', t: ta(2941, 7), note: 'Lost in the dark, Bilbo finds the Ring and wins the riddle game with Gollum.', src: 'The Hobbit ch. 5' },
				{ name: 'The Carrock', note: 'The eagles carry them out of the wolves\u2019 ring of fire and set them down here.', src: 'The Hobbit ch. 6\u20137' },
				{ name: 'Beorn\u2019s house', note: 'Beorn feeds them and lends them ponies to the forest gate.', src: 'The Hobbit ch. 7' },
				[60, 19.3],
				[64.5, 18.0],
				{ name: 'Elvenking\u2019s Halls', note: 'Lost off the path, caught by spiders and then by the Wood-elves; Bilbo frees the dwarves in barrels.', src: 'The Hobbit ch. 8\u20139' },
				[69, 14],
				{ name: 'Esgaroth', note: 'The barrels float down to Lake-town, which welcomes the King under the Mountain.', src: 'The Hobbit ch. 10' },
				{ name: 'Erebor', t: ta(2941, 11, 23), note: 'Bilbo talks with Smaug; after the dragon dies the Battle of Five Armies is fought at the gate.', src: 'The Hobbit ch. 12\u201317; Appendix B' },
				[72.6, 12.0],
				[67, 19.6],
				{ name: 'Beorn\u2019s house', note: 'He spends Yule with Beorn on the way home.', src: 'The Hobbit ch. 18' },
				[48.6, 18.8],
				{ name: 'Rivendell', t: ta(2942, 5, 1), note: 'Back in Elrond\u2019s house on the first of May.', src: 'The Hobbit ch. 19' },
				{ name: 'Hobbiton', t: ta(2942, 6, 22), note: 'Home to find his goods being auctioned and himself presumed dead.', src: 'The Hobbit ch. 19; Appendix B' }
			],
			{ dashed: true, note: 'From Hobbiton to the Lonely Mountain and home again, TA 2941\u20132942.' }
		),
		journey(
			taPlaces,
			'The Fellowship: the Shire to Amon Hen',
			[
				{ name: 'Hobbiton', t: ta(3018, 9, 23), note: 'Frodo leaves Bag End with Sam and Pippin on the night of 23 September.' },
				{ name: 'Woody End', t: ta(3018, 9, 24), note: 'A Black Rider sniffs after them; Gildor\u2019s Elves take them in for the night.' },
				{ name: 'Bucklebury Ferry', t: ta(3018, 9, 25), note: 'They cross the Brandywine in the dark with a Rider on the bank behind.' },
				{ name: 'Crickhollow', t: ta(3018, 9, 25), note: 'Merry and Sam reveal the conspiracy; four hobbits set out together.' },
				{ name: 'Old Forest', t: ta(3018, 9, 26), note: 'Old Man Willow; Tom Bombadil frees them.' },
				{ name: 'Tom Bombadil\u2019s house', t: ta(3018, 9, 26), note: 'Two nights with Tom and Goldberry.' },
				{ name: 'Barrow-wight\u2019s barrow', t: ta(3018, 9, 28), note: 'Taken by a Barrow-wight; Tom saves them again.' },
				{ name: 'Bree', t: ta(3018, 9, 29), note: 'The Prancing Pony; they meet Strider, and the inn is raided in the night.' },
				{ name: 'Midgewater Marshes', note: 'Strider takes them off the Road through the bogs.' },
				{ name: 'Weathertop', t: ta(3018, 10, 6), note: 'The Nine attack at night; the Witch-king\u2019s blade wounds Frodo.' },
				{ name: 'Last Bridge', t: ta(3018, 10, 9), note: 'Strider finds an elf-stone left on the bridge.' },
				{ name: 'Trollshaws', t: ta(3018, 10, 13), note: 'They find Bilbo\u2019s stone trolls.' },
				{ name: 'Ford of Bruinen', t: ta(3018, 10, 20), note: 'Glorfindel\u2019s horse carries Frodo over; the river rises against the Nine.' },
				{ name: 'Rivendell', t: ta(3018, 10, 25), note: 'The Council of Elrond; the Company of the Ring leaves on 25 December.' },
				[44.2, 24.5],
				{ name: 'Caradhras', t: ta(3019, 1, 12), note: 'Defeated by snow on the Redhorn Pass.' },
				{ name: 'Moria', t: ta(3019, 1, 13), note: 'Wolves at the Doors of Durin; the Watcher in the Water shuts them in.' },
				{ name: 'Dimrill Gate', t: ta(3019, 1, 15), note: 'Gandalf falls from the Bridge of Khazad-d\u00fbm; the rest run out of the East-gate.' },
				{ name: 'Caras Galadhon', t: ta(3019, 1, 20), note: 'A month in L\u00f3rien; Frodo offers Galadriel the Ring and she refuses it.' },
				[53.3, 31.6],
				[54.6, 34.8],
				[58, 35.5],
				{ name: 'Argonath', t: ta(3019, 2, 25), note: 'Ten days by boat down the Anduin, past the Pillars of the Kings.' },
				{ name: 'Amon Hen', t: ta(3019, 2, 26), note: 'Boromir tries to take the Ring; orcs kill him and carry off Merry and Pippin. The Fellowship breaks.' }
			],
			{ note: 'Dates from Appendix B: 23 September TA 3018 to 26 February 3019.' }
		),
		journey(
			taPlaces,
			'Frodo and Sam: to Mount Doom',
			[
				{ name: 'Amon Hen', t: ta(3019, 2, 26), note: 'Frodo slips away by boat to the east bank; Sam follows him.' },
				{ name: 'Emyn Muil', t: ta(3019, 2, 29), note: 'Lost in the hills, they catch Gollum and make him their guide.' },
				{ name: 'Dead Marshes', t: ta(3019, 3, 1), note: 'Gollum leads them past the lights and faces in the pools.' },
				{ name: 'Black Gate', t: ta(3019, 3, 5), note: 'The Morannon is shut; Gollum offers another way in.' },
				{ name: 'Henneth Ann\u00fbn', t: ta(3019, 3, 7), note: 'Faramir takes them to his refuge behind the waterfall, and lets them go.' },
				{ name: 'Cross-roads', t: ta(3019, 3, 10), note: 'The sun lights the fallen king\u2019s head, crowned with flowers.' },
				{ name: 'Minas Morgul', t: ta(3019, 3, 10), note: 'They see the Witch-king lead his army out as they climb the stairs.' },
				{ name: 'Cirith Ungol', t: ta(3019, 3, 13), note: 'Gollum leads them to Shelob; Frodo is stung and taken, and Sam frees him from the tower on 14 March.' },
				[68.5, 50.8],
				[70.2, 50.6],
				{ name: 'Mount Doom', t: ta(3019, 3, 25), note: 'Frodo claims the Ring; Gollum bites it off and falls into the fire. The eagles carry them out.' },
				{ name: 'Field of Cormallen', t: ta(3019, 4, 6), note: 'They wake to praise before the host of the West.' }
			],
			{ note: 'Dates from Appendix B, 26 February to 6 April TA 3019.' }
		),
		journey(
			taPlaces,
			'Aragorn, Legolas and Gimli',
			[
				{ name: 'Amon Hen', t: ta(3019, 2, 26), note: 'Aragorn sends Boromir\u2019s boat over the Falls and chooses to follow the orcs.' },
				[56.2, 40.5],
				[50.5, 39.2],
				{ name: 'Fangorn', t: ta(3019, 3, 1), note: 'After three days and nights running over Rohan they find Gandalf returned, as the White Rider.' },
				{ name: 'Edoras', t: ta(3019, 3, 2), note: 'Gandalf heals Th\u00e9oden; the king rides west to war.' },
				{ name: 'Helm\u2019s Deep', t: ta(3019, 3, 3), note: 'The night battle at the Hornburg.' },
				{ name: 'Isengard', t: ta(3019, 3, 5), note: 'They parley with Saruman and find Merry and Pippin at the gate.' },
				{ name: 'Helm\u2019s Deep', t: ta(3019, 3, 6), note: 'Aragorn looks into the palant\u00edr and wrests it from Sauron; the Grey Company arrives.' },
				{ name: 'Dunharrow', t: ta(3019, 3, 7), note: 'He says goodbye to \u00c9owyn.' },
				{ name: 'Paths of the Dead', t: ta(3019, 3, 8), note: 'Through the mountain at daybreak; the Dead follow.' },
				{ name: 'Erech', t: ta(3019, 3, 8), note: 'At midnight he summons the Oathbreakers to the Stone.' },
				{ name: 'Calembel', t: ta(3019, 3, 10), note: 'The Dark Days begin; they ride on south through Lamedon.' },
				{ name: 'Ethring', note: 'They cross the Ringl\u00f3.' },
				{ name: 'Linhir', t: ta(3019, 3, 12), note: 'The Dead put the Corsairs at the Gilrain to flight.' },
				{ name: 'Pelargir', t: ta(3019, 3, 13), note: 'They take the black ships; the Dead are released.' },
				[63, 54.5],
				{ name: 'Pelennor Fields', t: ta(3019, 3, 15), note: 'The black ships come up the river with the standard of Elendil.' },
				{ name: 'Minas Tirith', t: ta(3019, 3, 18), note: 'The Host of the West marches out for the Morannon.' },
				{ name: 'Cross-roads', t: ta(3019, 3, 19), note: 'They set the king\u2019s head back on his statue.' },
				{ name: 'Black Gate', t: ta(3019, 3, 25), note: 'Battle before the Morannon; the Ring is unmade in the midst of it.' },
				{ name: 'Field of Cormallen', t: ta(3019, 4, 6), note: 'The host meets the Ring-bearers.' },
				{ name: 'Minas Tirith', t: ta(3019, 5, 1), note: 'Aragorn is crowned King Elessar.' }
			],
			{ note: 'Dates from Appendix B, 26 February to 1 May TA 3019.' }
		),
		journey(
			taPlaces,
			'Merry and Pippin',
			[
				{ name: 'Amon Hen', t: ta(3019, 2, 26), note: 'Uruk-hai carry them off west.' },
				[56.0, 40.0],
				[50.0, 39.0],
				{ name: 'Fangorn', t: ta(3019, 2, 29), note: 'The Riders of Rohan destroy the orcs at the forest\u2019s edge; the hobbits escape into Fangorn and meet Treebeard.' },
				{ name: 'Isengard', t: ta(3019, 3, 3), note: 'After the Entmoot the Ents break Isengard; the hobbits wait at the gate with the pipe-weed.' },
				{ name: 'Dol Baran', t: ta(3019, 3, 5), note: 'Pippin looks into the palant\u00edr; Gandalf rides off with him to Minas Tirith, and Merry stays with Th\u00e9oden.' },
				{ name: 'Helm\u2019s Deep', t: ta(3019, 3, 6), note: 'Merry rides with the king.' },
				{ name: 'Dunharrow', t: ta(3019, 3, 9), note: 'The Muster of Rohan; Merry is told to stay behind, and Dernhelm takes him up.' },
				[50.5, 46.5],
				{ name: 'Dr\u00faadan Forest', at: [57.6, 48.8], t: ta(3019, 3, 14), note: 'The Wild Men lead the Rohirrim round the enemy by the Stonewain Valley.', src: `${APPB}; RotK V.5` },
				{ name: 'Pelennor Fields', t: ta(3019, 3, 15), note: 'Merry stabs the Witch-king; Pippin, in the city, saves Faramir from the pyre.' }
			],
			{ note: 'Dates from Appendix B. From Dol Baran Pippin travels with Gandalf.' }
		),
		journey(
			taPlaces,
			'Gandalf, where the text follows him',
			[
				{ name: 'Moria', t: ta(3019, 1, 15), note: 'He falls with the Balrog from the Bridge of Khazad-d\u00fbm.' },
				{ name: 'Zirakzigil', at: [44.4, 31.2], t: ta(3019, 1, 25), note: 'He throws the Balrog down from the peak of the Silvertine and dies; he is sent back.', src: `${APPB}; TT III.5` },
				{ name: 'Caras Galadhon', t: ta(3019, 2, 17), note: 'Gwaihir carries him to L\u00f3rien, where he is clothed in white.' },
				{ name: 'Fangorn', t: ta(3019, 3, 1), note: 'He meets Aragorn, Legolas and Gimli as the White Rider.' },
				{ name: 'Edoras', t: ta(3019, 3, 2), note: 'He wakes Th\u00e9oden.' },
				{ name: 'Helm\u2019s Deep', t: ta(3019, 3, 4), note: 'He comes at dawn with Erkenbrand\u2019s men.' },
				{ name: 'Isengard', t: ta(3019, 3, 5), note: 'He breaks Saruman\u2019s staff.' },
				{ name: 'Dol Baran', t: ta(3019, 3, 5), note: 'He rides for Gondor on Shadowfax with Pippin.' },
				[53, 47.2],
				{ name: 'Minas Tirith', t: ta(3019, 3, 9), note: 'He brings Pippin to Denethor, and faces the Witch-king at the broken gate on 15 March.' },
				{ name: 'Black Gate', t: ta(3019, 3, 25), note: 'He rides with the Captains of the West, then flies on Gwaihir to Mount Doom.' },
				{ name: 'Mount Doom', t: ta(3019, 3, 25), note: 'He finds Frodo and Sam on the slopes.' }
			],
			{ dashed: true, note: 'Dates from Appendix B, 15 January to 25 March TA 3019.' }
		),
		journey(
			taPlaces,
			'The hobbits come home, and the Grey Havens',
			[
				{ name: 'Minas Tirith', t: ta(3019, 7, 19), note: 'The funeral escort of Th\u00e9oden sets out.' },
				{ name: 'Edoras', t: ta(3019, 8, 10), note: 'Th\u00e9oden is buried; \u00c9owyn and Faramir are betrothed.' },
				{ name: 'Helm\u2019s Deep', t: ta(3019, 8, 14), note: 'Legolas and Gimli go to see the Glittering Caves.' },
				{ name: 'Isengard', t: ta(3019, 8, 22), note: 'Treebeard has let Saruman go.' },
				{ name: 'Rivendell', t: ta(3019, 9, 21), note: 'They find Bilbo very old.' },
				{ name: 'Bree', t: ta(3019, 10, 28), note: 'Bad news of the Shire at the Prancing Pony.' },
				{ name: 'Brandywine Bridge', t: ta(3019, 10, 30), note: 'The gate is shut against them.' },
				{ name: 'Frogmorton', t: ta(3019, 11, 1), note: 'Arrested by shirriffs.' },
				{ name: 'Bywater', t: ta(3019, 11, 3), note: 'The Battle of Bywater; Saruman dies at Bag End.' },
				{ name: 'Hobbiton', t: ta(3021, 9, 22), note: 'Frodo leaves Bag End for the last time.' },
				{ name: 'Woody End', t: ta(3021, 9, 22), note: 'Frodo and Sam meet Elrond, Galadriel and Bilbo on the road.' },
				[14.7, 22.3],
				{ name: 'Grey Havens', t: ta(3021, 9, 29), note: 'Frodo, Bilbo, Gandalf and the Elves sail; Sam goes home.' }
			],
			{ dashed: true, note: 'Dates from Appendix B, July TA 3019 to 29 September 3021.' }
		)
	]
};

/* ------------------------------------------------------------------ */
/* The First Age: Beleriand                                            */
/* ------------------------------------------------------------------ */

const fa = (s: string) => `${SILM}; ${s}`;
const bPlaces: Places = [
	{ name: 'Thangorodrim', kind: 'nature', x: 53, y: 3.6, rank: 2, src: fa('Silmarillion ch. 13'), note: 'Three peaks Morgoth piled over his gates out of the slag of his mines; Maedhros hung from one by the wrist.' },
	{ name: 'Angband', kind: 'fortress', x: 52, y: 6, rank: 1, src: fa('Silmarillion ch. 19'), note: 'Morgoth\u2019s fortress under Thangorodrim; Beren and L\u00fathien take a Silmaril from his crown.', t: 466 },
	{ name: 'Dagor Bragollach', kind: 'battle', x: 48, y: 13, rank: 2, src: fa('Silmarillion ch. 18'), note: 'The Battle of Sudden Flame: rivers of fire turn the green plain of Ard-galen into the dust of Anfauglith.', t: 455 },
	{ name: 'Unnumbered Tears', kind: 'battle', x: 38, y: 14, rank: 2, src: fa('Silmarillion ch. 20'), note: 'Nirnaeth Arnoediad: the Elves and Men of the West are routed; H\u00farin is taken.', t: 472 },
	{ name: 'Eithel Sirion', kind: 'fortress', x: 33.2, y: 15.4, rank: 3, src: fa('Silmarillion ch. 13'), note: 'Fingolfin\u2019s fortress at the springs of the Sirion, on the eastern face of the Ered Wethrin.' },
	{ name: 'Dagor-nuin-Giliath', kind: 'battle', x: 20.5, y: 9.5, rank: 3, src: fa('Silmarillion ch. 13'), note: 'The Battle under the Stars in Mithrim: F\u00eanor drives the orcs back and is killed by Balrogs.', t: -30 },
	{ name: 'Losgar', kind: 'site', x: 3, y: 13.2, rank: 3, src: fa('Silmarillion ch. 13'), note: 'Where F\u00eanor burned the ships of the Teleri and left Fingolfin\u2019s host to cross the ice.', t: -35 },
	{ name: 'Dor-l\u00f3min', kind: 'realm', x: 14, y: 16, rank: 3, src: fa('Silmarillion ch. 17'), note: 'H\u00farin\u2019s land in the south of Hithlum, given to the Easterlings after the Nirnaeth.' },
	{ name: 'Mount Taras', kind: 'nature', x: 5.2, y: 20, rank: 3, src: fa('Silmarillion ch. 23'), note: 'The tall mountain on the cape of Nevrast, under which Vinyamar was built.' },
	{ name: 'Vinyamar', kind: 'town', x: 7.5, y: 20.5, rank: 3, src: fa('Silmarillion ch. 23'), note: 'Turgon\u2019s first home in Nevrast; Tuor finds the armour left for him.', t: 495 },
	{ name: 'Tol Sirion', kind: 'fortress', x: 37.5, y: 21.5, rank: 2, src: fa('Silmarillion ch. 19'), note: 'Finrod\u2019s tower in the Pass of Sirion, taken by Sauron; Finrod dies in its dungeon saving Beren.', t: 465.003 },
	{ name: 'Gondolin', kind: 'capital', x: 30.5, y: 26, rank: 1, src: fa('Silmarillion ch. 23'), note: 'Turgon\u2019s hidden city in the ring of the Echoriath; betrayed by Maeglin and sacked.', t: 510 },
	{ name: 'Cabed-en-Aras', kind: 'nature', x: 37, y: 31.2, rank: 3, src: fa('Silmarillion ch. 21'), note: 'Gorge of the Teiglin where T\u00farin kills Glaurung from beneath, and later falls on his sword.', t: 499 },
	{ name: 'Brethil', kind: 'nature', x: 36.5, y: 34.5, rank: 3, src: fa('Silmarillion ch. 17'), note: 'Forest of the Haladin between the Teiglin and the Sirion.' },
	{ name: 'Amon R\u00fbdh', kind: 'nature', x: 29, y: 34, rank: 3, src: fa('Silmarillion ch. 21'), note: 'Bare hill where T\u00farin lives as an outlaw with M\u00eem the petty-dwarf.', t: 487 },
	{ name: 'Nargothrond', kind: 'capital', x: 22.3, y: 38, rank: 1, src: fa('Silmarillion ch. 21'), note: 'Finrod\u2019s caves on the Narog; T\u00farin\u2019s pride brings Glaurung upon it.', t: 495 },
	{ name: 'Barad Nimras', kind: 'fortress', x: 3.8, y: 40.5, rank: 3, src: fa('Silmarillion ch. 13'), note: 'White tower Finrod built on the cape west of Eglarest to watch the sea.' },
	{ name: 'Brithombar', kind: 'port', x: 5.5, y: 37, rank: 3, src: fa('Silmarillion ch. 10'), note: 'Northern haven of C\u00edrdan on the Falas, at the mouth of the Brithon.' },
	{ name: 'Eglarest', kind: 'port', x: 7.5, y: 45.5, rank: 3, src: fa('Silmarillion ch. 10'), note: 'C\u00edrdan\u2019s southern haven on the Falas, at the mouth of the Nenning.' },
	{ name: 'Isle of Balar', kind: 'port', x: 34.5, y: 60.3, rank: 3, src: fa('Silmarillion ch. 20'), note: 'C\u00edrdan and Gil-galad take refuge here after the havens of the Falas fall.' },
	{ name: 'Havens of Sirion', kind: 'port', x: 40.5, y: 56.5, rank: 2, src: fa('Silmarillion ch. 24'), note: 'Refuge at the river\u2019s mouths; E\u00e4rendil sails from here to Valinor.', t: 542 },
	{ name: 'Tarn Aeluin', kind: 'nature', x: 50, y: 19.4, rank: 3, src: fa('Silmarillion ch. 19'), note: 'Lake in Dorthonion where Barahir\u2019s outlaws hid until they were betrayed; only Beren escaped.', t: 460 },
	{ name: 'Pass of Aglon', kind: 'site', x: 62.5, y: 17.5, rank: 3, src: fa('Silmarillion ch. 14'), note: 'Narrow pass between Dorthonion and Himring, held by Celegorm and Curufin.' },
	{ name: 'Himring', kind: 'fortress', x: 68, y: 14.5, rank: 3, src: fa('Silmarillion ch. 14'), note: 'Maedhros\u2019s hill-fortress guarding the east.' },
	{ name: 'Maglor\u2019s Gap', kind: 'site', x: 78.5, y: 14, rank: 3, src: fa('Silmarillion ch. 14'), note: 'The open land between the hills of Himring and the Blue Mountains, where the orcs broke through in the Bragollach.' },
	{ name: 'Menegroth', kind: 'capital', x: 55.5, y: 38, rank: 1, src: fa('Silmarillion ch. 10'), note: 'Thingol\u2019s Thousand Caves in Doriath; sacked by the dwarves and the sons of F\u00eanor.', t: 506 },
	{ name: 'Nan Elmoth', kind: 'nature', x: 66.5, y: 34, rank: 3, src: fa('Silmarillion ch. 4, 16'), note: 'Dark wood where Thingol met Melian, and where E\u00f6l lived.' },
	{ name: 'Amon Ereb', kind: 'nature', x: 70, y: 49, rank: 3, src: fa('Silmarillion ch. 10'), note: 'Lone hill in East Beleriand where Denethor of the Green-elves was killed in the first battle.' },
	{ name: 'Sarn Athrad', kind: 'battle', x: 80.6, y: 22.6, rank: 3, src: fa('Silmarillion ch. 22'), note: 'Ford of Stones over the Gelion, where Beren and the Green-elves ambush the dwarves carrying off the Nauglam\u00edr.' },
	{ name: 'Tol Galen', kind: 'site', x: 84, y: 45.5, rank: 3, src: fa('Silmarillion ch. 19, 22'), note: 'Green isle in the Adurant where Beren and L\u00fathien live after their return.', t: 467 },
	{ name: 'Belegost', kind: 'city', x: 95.5, y: 18, rank: 3, src: fa('Silmarillion ch. 10'), note: 'The great northern dwarf-city of the Blue Mountains.' },
	{ name: 'Nogrod', kind: 'city', x: 95.5, y: 30, rank: 3, src: fa('Silmarillion ch. 10'), note: 'Dwarf-city in the Blue Mountains; its smiths made the Nauglam\u00edr.' }
];

const beleriand: DrawnMap = {
	shapes: [
		{
			name: 'Beleriand and the north',
			points: [[0, 0], [100, 0], [100, 62], [60, 62], [55, 57], [48, 55], [42, 58], [36, 56], [30, 52], [20, 50], [11, 48], [5, 44], [4, 36], [6, 28], [3, 22], [7, 17], [2, 14], [0, 12]]
		},
		{ name: 'Isle of Balar', points: [[31, 59], [37, 58.5], [38, 61.5], [32, 62]] }
	],
	features: {
		biomes: [
			{ kind: 'wasteland', name: 'Anfauglith', rank: 2, points: [[36, 8], [66, 8], [66, 14], [60, 16], [42, 16], [36, 13]] },
			{ kind: 'steppe', name: 'Lothlann', rank: 3, points: [[70, 8], [88, 8], [88, 12.5], [72, 13.5]] },
			{ kind: 'forest', points: [[42, 17], [60, 16.5], [62, 25], [44, 25.5]] },
			{ kind: 'wasteland', name: 'Nan Dungortheb', rank: 3, points: [[46, 26.6], [62, 27.2], [61.5, 29.4], [47, 29.6]] },
			{ kind: 'forest', name: 'Doriath', rank: 2, points: [[48, 30], [62, 29.5], [65, 36], [62, 44], [50, 45], [46, 38]] },
			{ kind: 'forest', points: [[64.5, 31], [68.5, 31], [68.5, 36.5], [64.8, 36.5]] },
			{ kind: 'forest', points: [[33, 31], [39, 30.5], [40, 37], [34, 38]] },
			{ kind: 'marsh', name: 'Aelin-uial', rank: 3, points: [[40.5, 41], [44, 41], [44, 45], [41, 45.5]] },
			{ kind: 'woodland', name: 'Nan-tathren', rank: 3, points: [[39.5, 49.5], [43, 49.5], [43.3, 52.5], [40, 52.5]] },
			{ kind: 'woodland', name: 'Nimbrethil', rank: 3, points: [[33, 52.5], [37.5, 52.5], [38, 55.5], [35, 55]] },
			{ kind: 'forest', name: 'Taur-im-Duinath', rank: 3, points: [[45, 48], [66, 49], [72, 56], [61, 59], [55, 56], [48, 54]] },
			{ kind: 'woodland', points: [[80.5, 20], [92, 20], [90, 50], [79, 52]] }
		],
		lakes: [
			{ name: 'Lake Mithrim', points: [[17, 10], [22, 10], [22.5, 13], [17.5, 13.5]] },
			{ name: 'Eithel Ivrin', points: [[23.4, 25], [24.6, 25], [24.6, 25.9], [23.4, 25.9]] },
			{ name: 'Tarn Aeluin', points: [[49.5, 19], [50.5, 19], [50.5, 19.8], [49.5, 19.8]] },
			{ name: 'Lake Helevorn', points: [[86, 11], [88, 11], [88, 13], [86, 13]] }
		],
		water: [
			{ name: 'Belegaer, the Great Sea', kind: 'ocean', at: [3, 52], rank: 1 },
			{ name: 'Bay of Balar', kind: 'bay', at: [46, 60], rank: 2 },
			{ name: 'Firth of Drengist', kind: 'gulf', at: [2.5, 18], rank: 3 },
			{ name: 'Mouths of Sirion', kind: 'bay', at: [40, 58.6], rank: 3 },
			{ name: 'Lake Mithrim', kind: 'lake', at: [19.8, 14.4], rank: 3 },
			{ name: 'Eithel Ivrin', kind: 'lake', at: [24, 24.4], rank: 3 },
			{ name: 'Lake Helevorn', kind: 'lake', at: [87, 10.2], rank: 3 }
		],
		rivers: [
			{ name: 'Sirion', rank: 1, points: [[34, 15], [37.5, 20], [38.5, 26], [39, 33], [41, 40], [42.5, 47], [41, 52], [40.5, 56.5]] },
			{ name: 'Teiglin', rank: 3, points: [[28, 19], [31, 28], [35, 31.5], [38.8, 31.5]] },
			{ name: 'Narog', rank: 2, points: [[24, 26], [22, 33], [22.5, 40], [27, 46], [35, 50], [40.8, 52.5]] },
			{ name: 'Brithon', rank: 3, points: [[16, 30], [10, 34], [5.8, 36.8]] },
			{ name: 'Nenning', rank: 3, points: [[16, 34], [12, 40], [8, 45.2]] },
			{ name: 'Esgalduin', rank: 3, points: [[55, 24], [55.5, 32], [55.3, 38], [53.5, 45.5]] },
			{ name: 'Aros', rank: 3, points: [[61, 25], [64.5, 31], [65.5, 38], [62.5, 44.5], [53.5, 45.6], [46, 45], [42.3, 43.6]] },
			{ name: 'Celon', rank: 3, points: [[68, 15], [67, 25], [66.5, 32], [65.4, 36.5]] },
			{ name: 'Gelion', rank: 2, points: [[82, 12], [80, 24], [79, 34], [80, 44], [76, 54], [72, 60]] },
			{ name: 'Ascar', rank: 3, points: [[93.5, 21], [87, 21.8], [80.2, 22.8]] },
			{ name: 'Thalos', rank: 3, points: [[93.4, 27], [86, 27.6], [79.6, 28.5]] },
			{ name: 'Legolin', rank: 3, points: [[93.1, 32], [86, 32.5], [79.1, 33]] },
			{ name: 'Brilthor', rank: 3, points: [[92.6, 36], [86, 36.5], [79.3, 37]] },
			{ name: 'Duilwen', rank: 3, points: [[92, 40], [86, 40.5], [79.7, 41]] },
			{ name: 'Adurant', rank: 3, points: [[91, 45], [86, 45.6], [79.4, 46.5]] }
		],
		ranges: [
			{ name: 'Ered Engrin, the Iron Mountains', rank: 1, points: [[4, 3], [30, 4], [48, 5], [70, 4], [96, 3]] },
			{ name: 'Ered L\u00f3min', rank: 3, points: [[6, 5], [4.5, 9], [5.5, 12.5]] },
			{ name: 'Ered Wethrin', rank: 2, points: [[9, 27], [14, 22], [22, 17.5], [30, 16.5], [35, 17]] },
			{ name: 'Echoriath', rank: 2, points: [[27, 23], [33, 22], [35, 26], [31, 29.5], [26, 27], [27, 23]] },
			{ name: 'Ered Gorgoroth', rank: 3, points: [[44, 28], [52, 27], [62, 27.5]] },
			{ name: 'Andram, the Long Wall', rank: 3, hills: true, points: [[38, 47], [50, 46.6], [62, 47], [70, 48]] },
			{ name: 'Ered Luin, the Blue Mountains', rank: 1, points: [[93, 4], [94, 18], [93, 32], [91, 46], [88, 58]] }
		],
		lines: [{ name: 'Dwarf-road', kind: 'road', rank: 3, points: [[95.5, 18], [88, 21], [80.6, 22.6], [70, 28], [62, 34], [55.5, 38]] }]
	},
	regions: [
		{ name: 'Hithlum', x: 16, y: 7.5 },
		{ name: 'Lammoth', x: 3, y: 9 },
		{ name: 'Nevrast', x: 9, y: 22.5 },
		{ name: 'Dorthonion', x: 52, y: 21 },
		{ name: 'West Beleriand', x: 26, y: 42 },
		{ name: 'The Falas', x: 9, y: 40 },
		{ name: 'Arvernien', x: 30, y: 49 },
		{ name: 'East Beleriand', x: 72, y: 40 },
		{ name: 'Thargelion', x: 86, y: 16 },
		{ name: 'Ossiriand', x: 87, y: 50 }
	],
	places: bPlaces,
	routes: [
		journey(
			bPlaces,
			'Beren and L\u00fathien',
			[
				{ name: 'Tarn Aeluin', t: 460, note: 'Barahir\u2019s band is betrayed and killed; Beren, alone, avenges his father.', src: fa('ch. 19') },
				[53, 27.5],
				{ name: 'Menegroth', t: 465, note: 'Beren crosses the Mountains of Terror and sees L\u00fathien dancing; Thingol asks a Silmaril as her bride-price.', src: fa('ch. 19') },
				{ name: 'Nargothrond', t: 465, note: 'Finrod keeps his oath to Barahir and goes with Beren.', src: fa('ch. 19') },
				{ name: 'Tol Sirion', t: 465.003, note: 'Sauron takes them; Finrod dies for Beren, and L\u00fathien and Huan free him.', src: fa('ch. 19') },
				[44, 13],
				{ name: 'Angband', t: 466, note: 'L\u00fathien sings Morgoth asleep and Beren cuts a Silmaril from his crown; Carcharoth bites off his hand.', src: fa('ch. 19') },
				{ name: 'Menegroth', t: 466.003, note: 'The Hunting of the Wolf; Beren is killed and L\u00fathien follows him to Mandos.', src: fa('ch. 19') },
				{ name: 'Tol Galen', t: 467, note: 'Returned from the dead as mortals, they live in Ossiriand.', src: fa('ch. 19, 22') }
			],
			{ dashed: true, note: 'FA 460\u2013467, after the Silmarillion, chapter 19.' }
		),
		journey(
			bPlaces,
			'Tuor to Gondolin',
			[
				{ name: 'Dor-l\u00f3min', note: 'Tuor escapes slavery and finds the Gate of the Noldor under the mountains.', src: fa('ch. 23') },
				{ name: 'Vinyamar', t: 495, note: 'Ulmo comes to him from the sea and sends him to Gondolin.', src: fa('ch. 23') },
				[16, 24],
				[25, 22.5],
				{ name: 'Gondolin', t: 496, note: 'Led by Voronw\u00eb up the dry river and the Hidden Way, he delivers Ulmo\u2019s warning; Turgon does not heed it.', src: fa('ch. 23') },
				{ name: 'Havens of Sirion', t: 511, note: 'After the fall of the city he leads the survivors south to the mouths of Sirion.', src: fa('ch. 23\u201324') }
			],
			{ note: 'After the Silmarillion, chapters 23\u201324.' }
		),
		journey(
			bPlaces,
			'E\u00e4rendil sails West',
			[
				{ name: 'Havens of Sirion', t: 542, note: 'With the Silmaril on Elwing\u2019s breast, E\u00e4rendil finds the way to Valinor and pleads for Elves and Men.', src: fa('ch. 24') },
				[20, 57.5],
				[0.5, 55]
			],
			{ dashed: true }
		)
	]
};

/* ------------------------------------------------------------------ */
/* The Second Age: N\u00famenor                                           */
/* ------------------------------------------------------------------ */

const nPlaces: Places = [
	{ name: 'Meneltarma', kind: 'holy', x: 49, y: 31, rank: 1, src: UT, note: 'The Pillar of Heaven at the centre, where the kings gave thanks to Eru; it falls into the sea at the Downfall.', t: SA + 3319 },
	{ name: 'Noirinan', kind: 'holy', x: 49.5, y: 34.5, rank: 3, src: UT, note: 'Valley of the Tombs of the kings at the mountain\u2019s foot.' },
	{ name: 'Armenelos', kind: 'capital', x: 56, y: 30, rank: 1, src: UT, note: 'The King\u2019s city in the Arandor; Sauron raises his temple here and the White Tree is felled.', t: SA + 3262 },
	{ name: 'Emeri\u00eb', kind: 'site', x: 56.5, y: 36.5, rank: 3, uncertain: true, src: `${UT}; The Mariner\u2019s Wife`, note: 'Sheep-downs of the Mittalmar where Erendis lived alone in her white house.' },
	{ name: 'R\u00f3menna', kind: 'port', x: 70.8, y: 32.8, rank: 1, src: UT, note: 'Great eastern haven; Elendil\u2019s ships slip away from here before the Downfall.', t: SA + 3319 },
	{ name: 'Calmindon', kind: 'fortress', x: 80, y: 36, rank: 3, uncertain: true, src: UT, note: 'The Tower of Calmindon on Tol Uinen in the Bay of R\u00f3menna.' },
	{ name: 'Sorontil', kind: 'nature', x: 51, y: 6, rank: 3, src: UT, note: 'High cliffs of the Forostar where eagles nested.' },
	{ name: 'Tower of Tar-Meneldur', kind: 'fortress', x: 49, y: 9.5, rank: 3, uncertain: true, src: UT, note: 'Tower the star-gazing king built in the Forostar to watch the heavens.' },
	{ name: 'Ondosto', kind: 'town', x: 53, y: 17, rank: 3, uncertain: true, src: UT, note: 'Town of the stoneworkers in the Forostar.' },
	{ name: 'And\u00fani\u00eb', kind: 'port', x: 22, y: 21, rank: 1, src: UT, note: 'Seat of the Lords of And\u00fani\u00eb, leaders of the Faithful; Elendil\u2019s family home.' },
	{ name: 'Eldalond\u00eb', kind: 'port', x: 33.3, y: 37.4, rank: 2, uncertain: true, src: UT, note: 'The green haven on the Bay of Eldanna, where Elven ships came from Eress\u00eba.' },
	{ name: 'Nindamos', kind: 'village', x: 50.5, y: 45.2, rank: 3, uncertain: true, src: UT, note: 'Chief of the fishing villages, among the marshes at the mouths of the Siril.' }
];

const numenor: DrawnMap = {
	shapes: [
		{
			name: 'N\u00famenor',
			points: [
				[50, 3], [55, 13], [66, 14], [86, 16], [78, 25], [71, 32], [80, 45], [77, 58], [63, 50], [52, 46], [42, 50], [27, 59], [26, 46],
				[33, 37], [22, 35], [11, 23], [25, 20], [38, 17], [45, 10]
			]
		},
		{ name: 'Tol Uinen', points: [[79, 35], [81, 35], [81, 37], [79, 37]] }
	],
	features: {
		biomes: [
			{ kind: 'scrub', points: [[45, 10.5], [50, 4], [55, 13], [54, 19], [46, 19]] },
			{ kind: 'farmland', points: [[60, 16], [80, 17], [74, 25], [62, 24]] },
			{ kind: 'forest', name: 'N\u00edsimaldar', rank: 3, points: [[33.5, 36.5], [38, 32], [43, 34], [41, 39], [35, 40]] },
			{ kind: 'grassland', points: [[53, 33.5], [60, 33.5], [60, 39], [53, 39]] },
			{ kind: 'woodland', points: [[63, 45], [72, 40], [79, 47], [77, 56]] },
			{ kind: 'farmland', points: [[30, 47], [40, 47], [38, 55], [29, 56]] },
			{ kind: 'marsh', points: [[48.5, 43], [53.5, 43], [53.5, 46.5], [49, 46.6]] }
		],
		lakes: [{ name: 'N\u00edsinen', points: [[36, 35.8], [38.2, 35.8], [38.4, 37.2], [36.2, 37.2]] }],
		water: [
			{ name: 'Belegaer, the Great Sea', kind: 'ocean', at: [8, 55], rank: 1 },
			{ name: 'Bay of And\u00fani\u00eb', kind: 'bay', at: [33, 15], rank: 3 },
			{ name: 'Bay of Eldanna', kind: 'bay', at: [22, 41], rank: 2 },
			{ name: 'Bay of R\u00f3menna', kind: 'bay', at: [82, 31], rank: 2 }
		],
		rivers: [
			{ name: 'Siril', rank: 2, points: [[49.5, 34], [51, 40], [51.5, 45.5]] },
			{ name: 'Nunduin\u00eb', rank: 3, points: [[43, 33], [38.3, 36.3], [36, 36.6], [33.6, 37.3]] }
		]
	},
	regions: [
		{ name: 'Forostar', x: 51, y: 12 },
		{ name: 'Orrostar', x: 74, y: 19 },
		{ name: 'Hyarrostar', x: 70, y: 50 },
		{ name: 'Hyarnustar', x: 33, y: 50 },
		{ name: 'Andustar', x: 19, y: 25 },
		{ name: 'Mittalmar', x: 47, y: 39 },
		{ name: 'Arandor', x: 60, y: 27 }
	],
	places: nPlaces,
	routes: [
		journey(
			nPlaces,
			'The flight of the Faithful',
			[
				{ name: 'And\u00fani\u00eb', t: SA + 3310, note: 'The Faithful are driven from the west of the isle to R\u00f3menna, under the king\u2019s eye.', src: 'The Silmarillion, Akallab\u00eath' },
				{ name: 'R\u00f3menna', t: SA + 3319, note: 'Elendil and his sons sail with nine ships as the island sinks, east to Middle-earth.', src: 'The Silmarillion, Akallab\u00eath' },
				[92, 33],
				[100, 30]
			],
			{ dashed: true }
		)
	]
};

export const world: World = {
	title: 'Middle-earth and the lands of Arda',
	caption:
		'The west of Middle-earth at the end of the Third Age, with the journeys of The Hobbit and The Lord of the Rings. Switch ages to see Beleriand, drowned at the end of the First Age, and the island of N\u00famenor, drowned at the end of the Second.',
	drawn: thirdAge,
	ages: [
		{ name: 'First Age: Beleriand', from: 0, to: SA, caption: 'The lands west of the Blue Mountains, after the map in The Silmarillion; all of it sank at the end of the age except a strip of Lindon.', map: beleriand },
		{ name: 'Second Age: N\u00famenor', from: SA, to: TA, caption: 'The star-shaped island given to the Edain in the Great Sea, after the sketch map and description in Unfinished Tales.', map: numenor },
		{ name: 'Third Age: the West of Middle-earth', from: TA, to: ta(3021, 9, 29) + 1, map: thirdAge }
	]
};
