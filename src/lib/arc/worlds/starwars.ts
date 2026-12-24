import type { World, DrawnMap, Journey, Pt } from './index';

/*
 * The galaxy on the 100 by 62 board, laid out on the Standard Galactic Grid
 * of the official galaxy map (the poster in Star Wars: The Essential Atlas
 * and its successors): columns A to W from west to east, rows 1 to 21 from
 * north to south, each square about 2.85 by 2.9 units, with the Deep Core
 * in square L-10. Every world sits in the square Wookieepedia gives for it
 * (its infobox \u201ccoordinates\u201d, cited there to the official map), checked
 * December 2026; where several share a square they are spread a little
 * inside it, so their exact spots are this page\u2019s. The region bands are
 * redrawn coarsely so each world falls in its stated region; the hyperlanes
 * join the squares of the worlds Wookieepedia lists along them, in order.
 * Text from Wookieepedia is CC BY-SA.
 */
type Places = DrawnMap['places'];
type Stop = NonNullable<Journey['stops']>[number];

const COLS = 'ABCDEFGHIJKLMNOPQRSTUVW';
/** The centre of a grid square, nudged by a fraction of a square. */
const g = (sq: string, dx = 0, dy = 0): { x: number; y: number } => {
	const col = COLS.indexOf(sq[0]);
	const row = Number(sq.slice(2));
	return { x: +(16.05 + 2.85 * (col + dx)).toFixed(1), y: +(2.9 * (row + dy) - 0.5).toFixed(1) };
};
const pt = (sq: string, dx = 0, dy = 0): Pt => {
	const p = g(sq, dx, dy);
	return [p.x, p.y];
};
const W = (name: string, sq: string) => `Wookieepedia: ${name} (grid ${sq})`;

const places: Places = [
	// Deep Core and Core Worlds
	{ name: 'Coruscant', kind: 'planet', terrain: 'city', ...g('L-9'), rank: 1, t: -19, src: W('Coruscant', 'L-9'), note: 'The capital: one city over a whole planet, where the Republic becomes the Empire and the Jedi Temple burns.' },
	{ name: 'Chandrila', kind: 'planet', terrain: 'grassland', ...g('L-9', 0.35, -0.3), rank: 3, t: 5, src: W('Chandrila', 'L-9'), note: 'Mon Mothma\u2019s world of rolling hills, the New Republic\u2019s first capital.' },
	{ name: 'Tython', kind: 'planet', terrain: 'grassland', ...g('K-10'), rank: 3, t: 9, src: W('Tython', 'K-10'), note: 'Deep Core world of an old Jedi temple; Grogu sits on its seeing stone and is taken by dark troopers.' },
	{ name: 'Alderaan', kind: 'planet', terrain: 'mountain', ...g('M-10', 0.15, 0.1), rank: 2, t: 0, src: W('Alderaan', 'M-10'), note: 'Leia\u2019s home of mountains and forests, destroyed by the Death Star.' },
	{ name: 'Kuat', kind: 'planet', ...g('M-10', -0.3, -0.3), rank: 3, src: W('Kuat', 'M-10'), note: 'Its orbital shipyards build the Empire\u2019s Star Destroyers.' },
	{ name: 'Corellia', kind: 'planet', terrain: 'city', ...g('M-11'), rank: 2, t: -13, src: W('Corellia', 'M-11'), note: 'Industrial shipbuilding world; young Han escapes its streets at the start of Solo.' },
	{ name: 'Hosnian Prime', kind: 'planet', terrain: 'city', ...g('M-12'), rank: 2, t: 34.12, src: W('Hosnian Prime', 'M-12'), note: 'Capital of the New Republic, destroyed with its fleet by Starkiller Base.' },
	{ name: 'Cato Neimoidia', kind: 'planet', terrain: 'grassland', ...g('N-11'), rank: 3, t: -19, src: W('Cato Neimoidia', 'N-11'), note: 'Bridge cities of the Trade Federation, in the Colonies; Plo Koon is shot down here at Order 66.' },
	// Inner Rim and Expansion Region
	{ name: 'Jakku', kind: 'planet', terrain: 'desert', ...g('I-13'), rank: 1, t: 34.05, src: W('Jakku', 'I-13'), note: 'Desert strewn with the wrecks of the last battle of the civil war, where Rey scavenges and waits.' },
	{ name: 'Onderon', kind: 'planet', terrain: 'jungle', ...g('O-9'), rank: 3, t: -21, src: W('Onderon', 'O-9'), note: 'Jungle world where Saw Gerrera\u2019s rebels learn to fight in the Clone Wars.' },
	{ name: 'Mimban', kind: 'planet', terrain: 'marsh', ...g('O-12'), rank: 3, t: -10, src: W('Mimban', 'O-12'), note: 'Mud-soaked front of the Empire\u2019s war, where Han meets Chewbacca.' },
	{ name: 'Pasaana', kind: 'planet', terrain: 'desert', ...g('O-13'), rank: 3, t: 35.05, src: W('Pasaana', 'O-13'), note: 'Desert of the Festival of the Ancestors, where the hunt for the Sith wayfinder starts.' },
	{ name: 'Umbara', kind: 'planet', terrain: 'jungle', ...g('P-10'), rank: 3, t: -20, src: W('Umbara', 'P-10'), note: 'Dark jungle world where clones are turned against each other in the Clone Wars.' },
	// Mid Rim
	{ name: 'Kashyyyk', kind: 'planet', terrain: 'forest', ...g('P-9', -0.25, 0.1), rank: 2, t: -19, src: W('Kashyyyk', 'P-9'), note: 'The Wookiees\u2019 world of giant trees; Yoda fights here as Order 66 falls.' },
	{ name: 'Trandosha', kind: 'planet', terrain: 'forest', ...g('P-9', 0.3, -0.3), rank: 3, src: W('Trandosha', 'P-9'), note: 'The Trandoshan hunters\u2019 world, Kashyyyk\u2019s neighbour and old enemy.' },
	{ name: 'Bracca', kind: 'planet', terrain: 'wasteland', ...g('P-9', 0.15, 0.4), rank: 3, t: -14, src: W('Bracca', 'P-9'), note: 'Ship-breaking yards where Cal Kestis hides as a scrapper in Jedi: Fallen Order.' },
	{ name: 'Ord Mantell', kind: 'planet', terrain: 'mountain', ...g('L-7'), rank: 3, src: W('Ord Mantell', 'L-7'), note: 'A smugglers\u2019 world of mesas and islands; Han meets a bounty hunter here before Hoth.' },
	{ name: 'Jedha', kind: 'planet', terrain: 'desert', ...g('H-10'), rank: 2, t: 0, src: W('Jedha', 'H-10'), note: 'Holy city of the Force; its kyber feeds the Death Star, which wipes the city out.' },
	{ name: 'Takodana', kind: 'planet', terrain: 'forest', ...g('J-16'), rank: 2, t: 34.08, src: W('Takodana', 'J-16'), note: 'Lakes and forest round Maz Kanata\u2019s castle, where Luke\u2019s saber calls to Rey.' },
	{ name: 'Naboo', kind: 'planet', terrain: 'grassland', ...g('O-17', -0.25, 0), rank: 1, t: -32, src: W('Naboo', 'O-17'), note: 'Padm\u00e9\u2019s and Palpatine\u2019s home of plains and swamps; Anakin\u2019s story begins with its blockade.' },
	{ name: 'Kijimi', kind: 'planet', terrain: 'mountain', ...g('R-8', -0.2, -0.2), rank: 3, t: 35.07, src: W('Kijimi', 'R-8'), note: 'Snowbound mountain city of thieves, where C-3PO\u2019s memory is opened.' },
	{ name: 'Wobani', kind: 'planet', terrain: 'marsh', ...g('R-8', 0.25, 0.25), rank: 3, t: 0, src: W('Wobani', 'R-8'), note: 'Imperial labour camp in the mud, where the rebels free Jyn Erso.' },
	{ name: 'Kenari', kind: 'planet', terrain: 'forest', ...g('Q-7'), rank: 3, t: -5, src: W('Kenari', 'Q-7'), note: 'Cassian Andor\u2019s forest birthplace, poisoned by an Imperial mine.' },
	{ name: 'Vandor', kind: 'planet', terrain: 'mountain', ...g('P-14'), rank: 3, t: -10, src: W('Vandor', 'P-14'), note: 'Snowy peaks where Beckett\u2019s gang tries to rob the conveyex train.' },
	{ name: 'Bothawui', kind: 'planet', ...g('R-14'), rank: 3, src: W('Bothawui', 'R-14'), note: 'The Bothans\u2019 world of spies, in the Mid Rim.' },
	// Outer Rim, the Slice and Hutt Space
	{ name: 'Tatooine', kind: 'planet', terrain: 'desert', ...g('R-16', -0.25, -0.15), rank: 1, t: 0, src: W('Tatooine', 'R-16'), note: 'Twin-sun desert where Anakin and Luke grow up, and where Rey buries their sabers.' },
	{ name: 'Geonosis', kind: 'planet', terrain: 'desert', ...g('R-16', 0.3, -0.3), rank: 2, t: -22, src: W('Geonosis', 'R-16'), note: 'Droid foundries in the desert; the first battle of the Clone Wars.' },
	{ name: 'Rodia', kind: 'planet', terrain: 'jungle', ...g('R-16', 0.1, 0.35), rank: 3, src: W('Rodia', 'R-16'), note: 'Jungle home of the Rodians, Greedo\u2019s people.' },
	{ name: 'Ryloth', kind: 'planet', terrain: 'desert', ...g('R-17'), rank: 2, t: -21, src: W('Ryloth', 'R-17'), note: 'The Twi\u2019leks\u2019 world, fought over in the Clone Wars and Hera\u2019s home.' },
	{ name: 'Christophsis', kind: 'planet', ...g('Q-16', -0.25, 0), rank: 3, t: -22, src: W('Christophsis', 'Q-16'), note: 'Crystal world on the Corellian Run; Anakin and Ahsoka first fight together here.' },
	{ name: 'Savareen', kind: 'planet', terrain: 'desert', ...g('Q-16', 0.3, 0.3), rank: 3, t: -10, src: W('Savareen', 'Q-16'), note: 'Coastal desert where Han settles with Beckett and Dryden Vos.' },
	{ name: 'Scarif', kind: 'planet', terrain: 'ocean', ...g('S-15', -0.3, -0.2), rank: 2, t: 0, src: W('Scarif', 'S-15'), note: 'Tropical archive world behind a shield gate, where the Death Star plans are stolen.' },
	{ name: 'Arvala-7', kind: 'planet', terrain: 'desert', ...g('S-15', 0.3, -0.3), rank: 3, t: 9, src: W('Arvala-7', 'S-15'), note: 'Hardened mud flats where Din Djarin finds the Child.' },
	{ name: 'Kamino', kind: 'planet', terrain: 'ocean', x: 77.6, y: 46.2, rank: 2, t: -22, uncertain: true, src: 'Wookieepedia: Kamino (Wild Space, just past the Outer Rim; no grid square given)', note: 'Storm-swept ocean world where the clone army is grown. Wookieepedia puts it in Wild Space beyond the Rim with no square; it is drawn here just past the southern Rim as a guess.' },
	{ name: 'Nal Hutta', kind: 'planet', terrain: 'marsh', ...g('S-12', -0.2, 0), rank: 3, src: W('Nal Hutta', 'S-12'), note: 'The Hutts\u2019 swampy throne world in Hutt Space.' },
	{ name: 'Nar Shaddaa', kind: 'planet', terrain: 'city', ...g('S-12', 0.3, -0.25), rank: 3, src: W('Nar Shaddaa', 'S-12'), note: 'The Smugglers\u2019 Moon, a city moon over Nal Hutta.' },
	{ name: 'Kessel', kind: 'planet', terrain: 'wasteland', ...g('T-10'), rank: 2, t: -10, src: W('Kessel', 'T-10'), note: 'Spice mines run on forced labour; Han makes the Kessel Run from here.' },
	{ name: 'Eadu', kind: 'planet', terrain: 'wasteland', ...g('U-10'), rank: 3, t: 0, src: W('Eadu', 'U-10'), note: 'Storm-lashed rocks of the weapons lab where Galen Erso dies.' },
	{ name: 'Saleucami', kind: 'planet', terrain: 'desert', ...g('S-8'), rank: 3, t: -19, src: W('Saleucami', 'S-8'), note: 'Separatist world; Stass Allie is shot down here at Order 66.' },
	{ name: 'Lothal', kind: 'planet', terrain: 'grassland', ...g('U-7'), rank: 2, t: -5, src: W('Lothal', 'U-7'), note: 'Ezra Bridger\u2019s prairie world in Rebels, freed from the Empire at the end of the show.' },
	{ name: 'Mon Cala', kind: 'planet', terrain: 'ocean', ...g('U-6'), rank: 3, src: W('Mon Cala', 'U-6'), note: 'Ocean world of the Mon Calamari, who build the rebels\u2019 cruisers.' },
	{ name: 'Felucia', kind: 'planet', terrain: 'jungle', ...g('R-6', -0.3, 0.2), rank: 3, t: -19, src: W('Felucia', 'R-6'), note: 'Giant fungus jungle on the Perlemian route; Aayla Secura falls here at Order 66.' },
	{ name: 'Niamos', kind: 'planet', terrain: 'ocean', ...g('R-6', 0.3, -0.2), rank: 3, t: -5, src: W('Niamos', 'R-6'), note: 'Beach resort world where Cassian is arrested and sent to Narkina 5.' },
	{ name: 'Ossus', kind: 'planet', terrain: 'forest', ...g('R-6', 0.1, 0.4), rank: 3, src: W('Ossus', 'R-6'), note: 'Old Jedi library world of hills and bamboo forest.' },
	{ name: 'Moraband', kind: 'planet', terrain: 'wasteland', ...g('R-5'), rank: 3, src: W('Moraband', 'R-5'), note: 'The Sith homeworld of old, a desolate valley of tombs.' },
	{ name: 'Malachor', kind: 'planet', terrain: 'wasteland', ...g('S-4', -0.25, 0), rank: 3, t: -2, src: W('Malachor', 'S-4'), note: 'Ruined Sith temple where Ahsoka faces Vader in Rebels.' },
	{ name: 'Cantonica', kind: 'planet', terrain: 'desert', ...g('S-4', 0.3, 0.3), rank: 3, t: 34.3, src: W('Cantonica', 'S-4'), note: 'Desert world of Canto Bight\u2019s casino, where Finn and Rose look for a codebreaker.' },
	{ name: 'Mandalore', kind: 'planet', terrain: 'wasteland', ...g('O-7', -0.2, 0), rank: 2, t: 9, src: W('Mandalore', 'O-7'), note: 'The Mandalorians\u2019 homeworld, glassed in the Great Purge and retaken by Din and Bo-Katan.' },
	{ name: 'Kalevala', kind: 'planet', terrain: 'grassland', ...g('O-7', 0.3, 0.3), rank: 3, src: W('Kalevala', 'O-7'), note: 'Bo-Katan\u2019s home, in the Mandalore sector.' },
	{ name: 'Dathomir', kind: 'planet', terrain: 'marsh', ...g('O-6'), rank: 3, t: -20, src: W('Dathomir', 'O-6'), note: 'Red, swampy world of the Nightsisters and Maul.' },
	{ name: 'Yavin 4', kind: 'planet', terrain: 'jungle', ...g('P-6'), rank: 1, t: 0, src: W('Yavin 4', 'P-6'), note: 'Jungle moon of the rebel base, where Luke destroys the first Death Star.' },
	{ name: 'Aldhani', kind: 'planet', terrain: 'grassland', ...g('M-6'), rank: 3, t: -5, src: W('Aldhani', 'M-6'), note: 'Highland dam where Cassian\u2019s crew steals an Imperial payroll.' },
	{ name: 'Ajan Kloss', kind: 'planet', terrain: 'jungle', ...g('L-5'), rank: 3, t: 35, src: W('Ajan Kloss', 'L-5'), note: 'Jungle moon of the last Resistance base, where Leia trains Rey.' },
	{ name: 'Dantooine', kind: 'planet', terrain: 'grassland', ...g('L-4'), rank: 3, src: W('Dantooine', 'L-4'), note: 'Quiet farm world of an old rebel base.' },
	{ name: 'Mygeeto', kind: 'planet', terrain: 'ice', ...g('K-5'), rank: 3, t: -19, src: W('Mygeeto', 'K-5'), note: 'Frozen crystal world; Ki-Adi-Mundi falls here at Order 66.' },
	{ name: 'Lah\u2019mu', kind: 'planet', terrain: 'farmland', ...g('L-3'), rank: 3, t: -13, src: W('Lah\u2019mu', 'L-3'), note: 'Black-sand farm where Krennic takes Galen Erso and young Jyn hides.' },
	{ name: 'Bogano', kind: 'planet', terrain: 'grassland', ...g('N-3'), rank: 3, t: -14, src: W('Bogano', 'N-3'), note: 'Mesas and wetlands round the Zeffo vault in Jedi: Fallen Order.' },
	{ name: 'Ferrix', kind: 'planet', terrain: 'wasteland', ...g('Q-3'), rank: 3, t: -5, src: W('Ferrix', 'Q-3'), note: 'Cassian Andor\u2019s salvage town, which rises against the Empire at Maarva\u2019s funeral.' },
	// The Western Reaches and the south
	{ name: 'Hoth', kind: 'planet', terrain: 'ice', ...g('K-18', -0.3, -0.2), rank: 1, t: 3, src: W('Hoth', 'K-18'), note: 'Ice world of Echo Base, overrun by the Empire\u2019s walkers.' },
	{ name: 'Bespin', kind: 'planet', ...g('K-18', 0.3, 0.25), rank: 2, t: 3, src: W('Bespin', 'K-18'), note: 'Gas giant with Cloud City in its sky: Han frozen, Luke told the truth.' },
	{ name: 'Eriadu', kind: 'planet', terrain: 'city', ...g('M-18'), rank: 3, src: W('Eriadu', 'M-18'), note: 'Tarkin\u2019s industrial homeworld, where the Hydian Way and the Rimma meet.' },
	{ name: 'Sullust', kind: 'planet', terrain: 'volcanic', ...g('M-17'), rank: 3, src: W('Sullust', 'M-17'), note: 'Volcanic world on the Rimma; the rebel fleet gathers near it before Endor.' },
	{ name: 'Crait', kind: 'planet', terrain: 'desert', ...g('N-17'), rank: 2, t: 34.38, src: W('Crait', 'N-17'), note: 'White salt over red soil; Luke faces Kylo as an image while the Resistance escapes.' },
	{ name: 'D\u2019Qar', kind: 'planet', terrain: 'jungle', ...g('O-17', 0.3, 0.3), rank: 3, t: 34.12, src: W('D\u2019Qar', 'O-17'), note: 'Resistance base in The Force Awakens, abandoned at the start of The Last Jedi.' },
	{ name: 'Sorgan', kind: 'planet', terrain: 'forest', ...g('Q-17'), rank: 3, t: 9, src: W('Sorgan', 'Q-17'), note: 'Forest and marsh village Din Djarin defends with Cara Dune.' },
	{ name: 'Dagobah', kind: 'planet', terrain: 'marsh', ...g('M-19', -0.2, 0), rank: 2, t: 3, src: W('Dagobah', 'M-19'), note: 'Bog world where Yoda hides and trains Luke.' },
	{ name: 'Mustafar', kind: 'planet', terrain: 'volcanic', ...g('L-19'), rank: 2, t: -19, src: W('Mustafar', 'L-19'), note: 'Lava world where Anakin falls and becomes Vader, who later builds his castle here.' },
	{ name: 'Utapau', kind: 'planet', terrain: 'desert', ...g('N-19'), rank: 3, t: -19, src: W('Utapau', 'N-19'), note: 'Sinkhole cities where Obi-Wan kills General Grievous.' },
	{ name: 'Nevarro', kind: 'planet', terrain: 'volcanic', ...g('K-20', -0.2, -0.2), rank: 3, t: 9, src: W('Nevarro', 'K-20'), note: 'Ashen bounty hunters\u2019 town where Din Djarin takes, then saves, Grogu.' },
	{ name: 'Polis Massa', kind: 'station', ...g('K-20', 0.3, 0.3), rank: 3, t: -19, src: W('Polis Massa', 'K-20'), note: 'Asteroid outpost where Padm\u00e9 gives birth to the twins and dies.' },
	{ name: 'Endor', kind: 'planet', terrain: 'forest', ...g('H-16', 0, -0.2), rank: 1, t: 4, src: W('Endor', 'H-16'), note: 'Forest moon of the Ewoks, where the second Death Star falls with the Emperor and Vader.' },
	{ name: 'Kef Bir', kind: 'planet', terrain: 'ocean', ...g('H-16', 0.3, 0.3), rank: 3, t: 35.1, src: W('Kef Bir', 'H-16'), note: 'Ocean moon in the Endor system where the Death Star\u2019s wreck lies; Rey learns who she is.' },
	{ name: 'Batuu', kind: 'planet', terrain: 'forest', ...g('G-15'), rank: 3, src: W('Batuu', 'G-15'), note: 'Black Spire Outpost, the last stop before Wild Space.' },
	// Unknown Regions
	{ name: 'Ahch-To', kind: 'planet', terrain: 'ocean', ...g('F-13'), rank: 2, t: 34.25, src: W('Ahch-To', 'F-13'), note: 'Ocean world of islands, the first Jedi temple, where Luke hides.' },
	{ name: 'Ilum', kind: 'planet', terrain: 'ice', ...g('G-7'), rank: 2, t: 34.1, src: W('Ilum', 'G-7'), note: 'Kyber world hollowed into Starkiller Base, where Kylo kills Han.' },
	{ name: 'Csilla', kind: 'planet', terrain: 'ice', ...g('F-8'), rank: 3, src: W('Csilla', 'F-8'), note: 'Ice-locked home of Thrawn\u2019s people, the Chiss.' },
	{ name: 'Exegol', kind: 'planet', terrain: 'wasteland', ...g('F-7'), rank: 1, t: 35.2, src: W('Exegol', 'F-7'), note: 'Hidden Sith world under a storm, where Palpatine returns and falls for good.' }
];

/** A journey from named worlds in story order, with bare points as bends. */
function journey(name: string, legs: (Pt | { name: string; t?: number; note: string; src: string; at?: Pt })[], extra: Partial<Journey> = {}): Journey {
	const points: Pt[] = [];
	const stops: Stop[] = [];
	for (const leg of legs) {
		if (Array.isArray(leg)) {
			points.push(leg);
			continue;
		}
		const p = places.find((q) => q.name === leg.name);
		if (!leg.at && !p) throw new Error(`starwars map: no world called ${leg.name}`);
		const at: Pt = leg.at ?? [p!.x, p!.y];
		points.push(at);
		stops.push({ name: leg.name, at, t: leg.t, note: leg.note, is: 'invented', src: leg.src });
	}
	return { name, points, stops, ...extra };
}

const lane = (name: string, squares: string[], rank: 1 | 2 | 3 = 2) => ({ name, kind: 'lane' as const, rank, points: squares.map((s) => pt(s)) });

const galaxy: DrawnMap = {
	space: true,
	shapes: [
			{ name: 'Outer Rim', water: false, points: [[16.4, 28.5], [18.1, 23.4], [20.7, 18.9], [24.0, 15.0], [27.7, 12.1], [31.2, 9.3], [34.7, 6.6], [38.6, 4.5], [42.9, 3.2], [47.4, 2.5], [51.9, 2.7], [56.4, 3.6], [60.8, 5.3], [65.0, 7.5], [69.4, 10.1], [73.3, 13.5], [75.9, 18.2], [77.6, 23.2], [78.3, 28.5], [78.1, 34.0], [76.9, 39.3], [74.8, 44.4], [71.8, 49.0], [68.0, 53.1], [63.4, 56.4], [58.4, 58.9], [53.0, 60.4], [47.4, 61.0], [41.8, 60.2], [36.5, 58.5], [31.6, 55.8], [27.3, 52.4], [23.6, 48.5], [20.5, 44.0], [18.2, 39.2], [16.8, 33.9]] },
			{ name: 'Mid Rim', water: true, points: [[34.9, 28.5], [35.1, 26.4], [35.8, 24.4], [36.8, 22.5], [38.1, 20.8], [39.8, 19.5], [41.7, 18.7], [43.6, 18.3], [45.5, 18.3], [47.4, 18.5], [49.1, 18.5], [50.9, 18.7], [52.7, 19.3], [54.3, 20.2], [56.2, 21.1], [58.3, 22.2], [60.2, 23.9], [61.5, 26.1], [62.4, 28.5], [63.5, 31.4], [64.0, 34.6], [63.8, 38.1], [62.9, 41.6], [61.1, 44.9], [58.4, 47.6], [54.8, 49.1], [51.1, 49.9], [47.4, 50.0], [43.8, 49.0], [40.5, 47.3], [37.8, 45.1], [35.5, 42.6], [34.0, 39.7], [33.3, 36.6], [33.3, 33.7], [33.8, 30.9]] },
			{ name: 'Expansion Region', water: false, points: [[37.1, 28.5], [37.3, 26.8], [37.9, 25.1], [38.7, 23.6], [39.8, 22.2], [41.1, 21.2], [42.7, 20.5], [44.3, 20.2], [45.9, 20.1], [47.4, 20.3], [48.8, 20.3], [50.3, 20.5], [51.7, 21.0], [53.1, 21.7], [54.6, 22.5], [56.3, 23.4], [57.9, 24.7], [58.9, 26.5], [59.6, 28.5], [60.6, 30.9], [61.0, 33.5], [60.9, 36.4], [60.1, 39.3], [58.6, 42.0], [56.4, 44.2], [53.5, 45.4], [50.4, 46.0], [47.4, 46.2], [44.4, 45.3], [41.8, 43.9], [39.5, 42.2], [37.7, 40.1], [36.4, 37.7], [35.9, 35.2], [35.8, 32.7], [36.3, 30.5]] },
			{ name: 'Inner Rim', water: true, points: [[38.4, 28.5], [38.6, 27.0], [39.0, 25.5], [39.8, 24.2], [40.7, 23.0], [41.9, 22.1], [43.3, 21.5], [44.7, 21.2], [46.0, 21.1], [47.4, 21.3], [48.6, 21.3], [49.9, 21.5], [51.2, 21.9], [52.4, 22.5], [53.7, 23.2], [55.2, 24.0], [56.6, 25.2], [57.5, 26.8], [58.1, 28.5], [59.0, 30.6], [59.3, 32.9], [59.2, 35.4], [58.6, 38.0], [57.2, 40.3], [55.3, 42.3], [52.7, 43.3], [50.1, 43.9], [47.4, 44.0], [44.8, 43.2], [42.4, 42.0], [40.5, 40.5], [38.8, 38.7], [37.8, 36.6], [37.3, 34.4], [37.2, 32.2], [37.6, 30.3]] },
			{ name: 'Colonies', water: false, points: [[40.1, 28.5], [40.3, 27.3], [40.7, 26.1], [41.2, 25.0], [42.0, 24.1], [43.0, 23.3], [44.1, 22.9], [45.2, 22.6], [46.3, 22.6], [47.4, 22.7], [48.4, 22.7], [49.4, 22.9], [50.4, 23.2], [51.4, 23.7], [52.5, 24.2], [53.7, 24.9], [54.8, 25.8], [55.5, 27.1], [56.0, 28.5], [56.7, 30.2], [57.0, 32.1], [56.9, 34.1], [56.4, 36.1], [55.3, 38.0], [53.7, 39.6], [51.7, 40.4], [49.5, 40.9], [47.4, 41.0], [45.3, 40.4], [43.4, 39.4], [41.8, 38.2], [40.5, 36.7], [39.6, 35.0], [39.2, 33.2], [39.2, 31.5], [39.5, 29.9]] },
			{ name: 'Core Worlds', water: true, points: [[41.7, 28.5], [41.9, 27.6], [42.2, 26.7], [42.6, 25.8], [43.2, 25.1], [43.9, 24.5], [44.8, 24.1], [45.7, 23.9], [46.5, 23.9], [47.4, 24.0], [48.1, 24.0], [49.0, 24.1], [49.8, 24.4], [50.5, 24.8], [51.3, 25.2], [52.3, 25.7], [53.1, 26.5], [53.7, 27.4], [54.1, 28.5], [54.6, 29.8], [54.8, 31.3], [54.8, 32.8], [54.4, 34.4], [53.5, 35.9], [52.3, 37.1], [50.7, 37.8], [49.0, 38.2], [47.4, 38.2], [45.7, 37.7], [44.3, 37.0], [43.0, 36.0], [42.0, 34.9], [41.4, 33.6], [41.0, 32.2], [41.0, 30.9], [41.3, 29.6]] },
			{ name: 'Deep Core', water: false, points: [[45.1, 28.5], [45.2, 28.2], [45.3, 27.8], [45.4, 27.4], [45.7, 27.1], [45.9, 26.9], [46.2, 26.6], [46.6, 26.5], [47.0, 26.4], [47.4, 26.3], [47.7, 26.4], [48.1, 26.5], [48.5, 26.6], [48.8, 26.9], [49.0, 27.1], [49.3, 27.4], [49.4, 27.8], [49.5, 28.2], [49.6, 28.5], [49.5, 28.9], [49.4, 29.3], [49.3, 29.6], [49.0, 30.0], [48.8, 30.2], [48.5, 30.5], [48.1, 30.6], [47.7, 30.7], [47.4, 30.7], [47.0, 30.7], [46.6, 30.6], [46.2, 30.5], [45.9, 30.2], [45.7, 30.0], [45.4, 29.6], [45.3, 29.3], [45.2, 28.9]] },
			{ name: 'Unknown Regions', water: false, points: [[35.9, 36.6], [34.7, 34.5], [33.8, 32.2], [33.4, 29.8], [33.4, 27.3], [33.8, 24.9], [34.7, 22.6], [35.9, 20.5], [36.6, 19.6], [20.5, 0.5], [0.5, 0.5], [0.5, 61.5], [16.5, 61.5]] }
	],
	regions: [
		{ name: 'Deep Core', x: 45.6, y: 29.4 },
		{ name: 'Core Worlds', x: 44.8, y: 34.0 },
		{ name: 'Colonies', x: 45.5, y: 39.7 },
		{ name: 'Inner Rim', x: 45.0, y: 42.4 },
		{ name: 'Expansion Region', x: 44.6, y: 44.9 },
		{ name: 'Mid Rim', x: 44.1, y: 47.7 },
		{ name: 'Outer Rim', x: 35.4, y: 51.6 },
		{ name: 'Unknown Regions', x: 9, y: 31 },
		{ name: 'Wild Space', x: 92, y: 8 },
		{ name: 'Wild Space', x: 90, y: 56 },
		{ name: 'Hutt Space', x: 72.5, y: 33.5 },
		{ name: 'Western Reaches', x: 34.5, y: 55.5 },
		{ name: 'Corporate Sector', x: 72, y: 6.5 }
	],
	features: {
		lines: [
			lane('Perlemian Trade Route', ['L-9', 'P-8', 'R-7', 'R-6', 'S-6', 'S-5'], 1),
			lane('Hydian Way', ['S-3', 'R-3', 'Q-4', 'P-5', 'O-6', 'L-8', 'L-9', 'M-11', 'N-13', 'N-16', 'M-18', 'K-20', 'J-21'], 1),
			lane('Corellian Run', ['L-9', 'L-10', 'M-11', 'M-12', 'N-13', 'P-15', 'Q-16', 'R-17', 'S-18'], 1),
			lane('Corellian Trade Spine', ['M-11', 'M-12', 'M-14', 'L-14', 'L-15', 'K-18', 'K-20']),
			lane('Rimma Trade Route', ['K-13', 'L-13', 'L-14', 'M-17', 'M-18', 'M-19', 'M-21'])
		]
	},
	places,
	routes: [
		journey(
			'Luke in A New Hope',
			[
				{ name: 'Tatooine', t: 0, note: 'Luke buys the droids, finds Leia\u2019s message and leaves with Obi-Wan from Mos Eisley on the Falcon.', src: 'A New Hope (1977)' },
				{ name: 'Alderaan', t: 0, note: 'They come out of hyperspace into Alderaan\u2019s rubble; the Death Star pulls them in, they free Leia and Obi-Wan dies.', src: 'A New Hope (1977)' },
				{ name: 'Yavin 4', t: 0, note: 'At the rebel base Luke flies the trench run and destroys the Death Star.', src: 'A New Hope (1977)' }
			],
			{ note: 'From the twin suns to the rebel base, in 0 BBY.' }
		),
		journey(
			'The Empire Strikes Back: Luke',
			[
				{ name: 'Hoth', t: 3, note: 'Echo Base falls; Luke flies off alone, as Obi-Wan\u2019s ghost told him.', src: 'The Empire Strikes Back (1980)' },
				{ name: 'Dagobah', t: 3, note: 'He crash-lands in the swamp and trains with Yoda, then leaves early when he sees his friends in pain.', src: 'The Empire Strikes Back (1980)' },
				{ name: 'Bespin', t: 3, note: 'At Cloud City he duels Vader, loses his hand and learns who his father is.', src: 'The Empire Strikes Back (1980)' }
			],
			{ note: 'Luke\u2019s road in 3 ABY, apart from the others until Cloud City.' }
		),
		journey(
			'The Empire Strikes Back: the Falcon',
			[
				{ name: 'Hoth', t: 3, note: 'Han, Leia, Chewbacca and C-3PO escape the base with the hyperdrive broken.', src: 'The Empire Strikes Back (1980)' },
				{ name: 'Hoth asteroid field', at: pt('K-18', -0.05, 0.05), t: 3, note: 'They hide from the Imperial fleet in the asteroids of the Hoth system, inside a space slug.', src: 'The Empire Strikes Back (1980); Wookieepedia: Hoth asteroid field' },
				{ name: 'Bespin', t: 3, note: 'Limping on sublight engines to Lando\u2019s Cloud City nearby, where Vader is waiting; Han is frozen in carbonite.', src: 'The Empire Strikes Back (1980)' }
			],
			{ dashed: true, note: 'With no hyperdrive the Falcon can only go next door, from Hoth to Bespin in the same sector.' }
		),
		journey(
			'Rey in the sequel trilogy',
			[
				{ name: 'Jakku', t: 34.05, note: 'Rey meets BB-8 and Finn and flies the Falcon off the planet.', src: 'The Force Awakens (2015)' },
				{ name: 'Takodana', t: 34.08, note: 'At Maz Kanata\u2019s castle Luke\u2019s saber calls to her; Kylo Ren takes her.', src: 'The Force Awakens (2015)' },
				{ name: 'Ilum', t: 34.1, note: 'Starkiller Base: she escapes her cell, sees Han die and beats Kylo in the snow.', src: 'The Force Awakens (2015)' },
				{ name: 'D\u2019Qar', t: 34.12, note: 'Back at the Resistance base, R2-D2 wakes and completes the map to Luke.', src: 'The Force Awakens (2015)' },
				{ name: 'Ahch-To', t: 34.25, note: 'She finds Luke on his island; he will not teach her.', src: 'The Force Awakens; The Last Jedi (2017)' },
				{ name: 'Crait', t: 34.38, note: 'After Snoke\u2019s throne room on the Supremacy she lands the Falcon here and lifts the rocks so the last of the Resistance can escape.', src: 'The Last Jedi (2017)' },
				{ name: 'Ajan Kloss', t: 35, note: 'A year on she trains with Leia at the new base.', src: 'The Rise of Skywalker (2019)' },
				{ name: 'Pasaana', t: 35.05, note: 'The hunt for the Sith wayfinder begins at the Festival of the Ancestors.', src: 'The Rise of Skywalker (2019)' },
				{ name: 'Kijimi', t: 35.07, note: 'A droidsmith reads the dagger\u2019s words out of C-3PO\u2019s memory.', src: 'The Rise of Skywalker (2019)' },
				{ name: 'Kef Bir', t: 35.1, note: 'In the Death Star\u2019s wreck she finds the wayfinder and learns she is Palpatine\u2019s granddaughter.', src: 'The Rise of Skywalker (2019)' },
				{ name: 'Ahch-To', t: 35.15, note: 'She tries to hide on Luke\u2019s island; his ghost sends her on in his X-wing.', src: 'The Rise of Skywalker (2019)' },
				{ name: 'Exegol', t: 35.2, note: 'She and Ben face Palpatine; she destroys him and Ben gives his life for hers.', src: 'The Rise of Skywalker (2019)' },
				{ name: 'Ajan Kloss', t: 35.22, note: 'Victory at the base.', src: 'The Rise of Skywalker (2019)' },
				{ name: 'Tatooine', t: 35.3, note: 'She buries the Skywalker sabers at Luke\u2019s old home and takes the name Skywalker.', src: 'The Rise of Skywalker (2019)' }
			],
			{ note: 'From the wrecks of Jakku to the twin suns, 34\u201335 ABY.' }
		)
	]
};

export const world: World = {
	title: 'The galaxy, from the Deep Core to the Outer Rim',
	caption:
		'The galaxy as its people chart it, square by square on the official grid: old, rich worlds round the Core, frontier worlds out on the Rim where most of the stories begin, and the Unknown Regions to the west where the Sith hid. The great hyperlanes run out from Coruscant and Corellia.',
	drawn: galaxy
};
