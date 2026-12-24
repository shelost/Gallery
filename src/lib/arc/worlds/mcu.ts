import type { World, GeoMap, DrawnMap, Journey, Pt } from './index';

/*
 * Two maps, switched like ages. Earth: real places at their Wikipedia
 * coordinates (read from its API, December 2026); the films\u2019 invented
 * countries, towns and hidden places are marked uncertain and set where the
 * films say they are, with the doubt in the note. The cosmos: the Nine Realms
 * and the far worlds of the films, drawn as a diagram on a board. The films
 * give no distances between worlds (they are crossed by the Bifrost, jump
 * points and portals), so positions show only how the worlds are grouped:
 * the Nine Realms on the branches of Yggdrasil as the Marvel Cinematic
 * Universe Wiki describes them (Muspelheim above Asgard, Svartalfheim and
 * Niflheim at the bottom), the rest round the edge. Wiki text is CC BY-SA.
 */
type Stop = NonNullable<Journey['stops']>[number];
const WP = (s: string) => `Wikipedia: ${s}`;
const MW = (s: string) => `Marvel Cinematic Universe Wiki: ${s}`;

const earthPlaces: GeoMap['places'] = [
	// New York and the north-east
	{ name: 'Stark Tower', kind: 'battle', lon: -73.977, lat: 40.753, rank: 1, t: 2012, src: WP('Grand Central Terminal'), note: 'The Battle of New York: the Chitauri pour through a portal over Stark Tower, set above Grand Central, and the Avengers assemble.' },
	{ name: 'Sanctum Sanctorum', kind: 'holy', lon: -74.003, lat: 40.734, rank: 2, t: 2018, src: WP('Greenwich Village') + '; the Sanctum is at 177A Bleecker Street', note: 'Doctor Strange\u2019s house of sorcery in Greenwich Village; Ebony Maw comes for the Time Stone here.' },
	{ name: 'Forest Hills', kind: 'town', lon: -73.845, lat: 40.715, rank: 3, t: 2016.5, src: WP('Forest Hills, Queens'), note: 'Peter Parker\u2019s neighbourhood in Queens.' },
	{ name: 'Stark Expo', kind: 'site', lon: -73.845, lat: 40.746, rank: 3, t: 2011, src: WP('Flushing Meadows\u2013Corona Park'), note: 'Tony\u2019s fair at Flushing Meadows, where Vanko\u2019s drones attack.' },
	{ name: 'Harlem', kind: 'battle', lon: -73.948, lat: 40.809, rank: 3, t: 2011, src: WP('Harlem'), note: 'The Hulk fights the Abomination in the streets.' },
	{ name: 'Hell\u2019s Kitchen', kind: 'town', lon: -73.992, lat: 40.764, rank: 3, t: 2026, src: WP('Hell\u2019s Kitchen, Manhattan'), note: 'Matt Murdock\u2019s neighbourhood, and Fisk\u2019s New York in Daredevil: Born Again.' },
	{ name: 'Brooklyn', kind: 'town', lon: -73.95, lat: 40.65, rank: 3, t: 1942, src: WP('Brooklyn'), note: 'Where Steve Rogers grows up and is turned away by recruiters.' },
	{ name: 'Avengers Compound', kind: 'fortress', lon: -74.2, lat: 41.75, rank: 2, uncertain: true, t: 2023, src: MW('Avengers Compound') + ' (upstate New York, no town given)', note: 'The team\u2019s upstate base; Thanos destroys it and the last battle is fought on its ruins. No town is given.' },
	{ name: 'Westview', kind: 'town', lon: -74.7, lat: 40.3, rank: 2, uncertain: true, t: 2023, src: MW('Westview') + ' (invented town in New Jersey)', note: 'Invented New Jersey town that Wanda turns into a sitcom.' },
	{ name: 'Camp Lehigh', kind: 'fortress', lon: -74.9, lat: 40.6, rank: 3, uncertain: true, t: 1943, src: MW('Camp Lehigh') + ' (invented base in New Jersey)', note: 'Invented army camp where Steve is chosen for the serum, and where Tony and Steve go back to 1970 for the Tesseract.' },
	{ name: 'Salem', kind: 'town', lon: -70.897, lat: 42.519, rank: 3, t: 1693, src: WP('Salem, Massachusetts'), note: 'Agatha Harkness is tried by her coven in 1693.' },
	{ name: 'Boston', kind: 'city', lon: -71.058, lat: 42.36, rank: 3, t: 2025, src: WP('Boston'), note: 'Riri Williams builds her vibranium detector at MIT, drawing Namor\u2019s wrath.' },
	{ name: 'Washington, D.C.', kind: 'battle', lon: -77.064, lat: 38.897, rank: 2, t: 2014, src: WP('Theodore Roosevelt Island') + '; the Triskelion is set here', note: 'S.H.I.E.L.D.\u2019s Triskelion on the Potomac falls to HYDRA from within; the helicarriers come down on it.' },
	{ name: 'Miami', kind: 'city', lon: -80.194, lat: 25.774, rank: 3, t: 2012.9, src: WP('Miami'), note: 'The Mandarin\u2019s mansion, home of an actor playing a terrorist.' },
	// The west
	{ name: 'Malibu', kind: 'town', lon: -118.695, lat: 34.035, rank: 2, t: 2010.5, src: WP('Malibu, California'), note: 'Tony Stark\u2019s cliff house, where he builds the suits; destroyed by the Mandarin\u2019s men.' },
	{ name: 'Los Angeles', kind: 'city', lon: -118.25, lat: 34.05, rank: 3, t: 1995, src: WP('Los Angeles'), note: 'Carol Danvers falls through a video shop roof in 1995.' },
	{ name: 'San Francisco', kind: 'city', lon: -122.416, lat: 37.778, rank: 2, t: 2015, src: WP('San Francisco'), note: 'Scott Lang\u2019s and Hank Pym\u2019s city; Shang-Chi fights on a bus here too.' },
	{ name: 'Puente Antiguo', kind: 'town', lon: -105.957, lat: 35.398, rank: 2, uncertain: true, t: 2011, src: WP('Galisteo, New Mexico') + ' (where the invented town was filmed)', note: 'Invented New Mexico desert town where Thor falls to Earth; shown at Galisteo, where it was filmed.' },
	// Europe
	{ name: 'Greenwich', kind: 'battle', lon: -0.006, lat: 51.484, rank: 2, t: 2013, src: WP('Old Royal Naval College'), note: 'Thor fights Malekith through the Convergence at the Old Royal Naval College.' },
	{ name: 'Tower Bridge', kind: 'battle', lon: -0.075, lat: 51.506, rank: 3, t: 2024, src: WP('Tower Bridge'), note: 'Spider-Man beats Mysterio\u2019s drones over the Thames.' },
	{ name: 'Edinburgh', kind: 'city', lon: -3.189, lat: 55.952, rank: 2, t: 2018, src: WP('Edinburgh Waverley railway station'), note: 'Proxima Midnight and Corvus Glaive ambush Wanda and Vision; Steve rescues them at Waverley station.' },
	{ name: 'T\u00f8nsberg', kind: 'town', lon: 10.408, lat: 59.268, rank: 2, t: 2019, src: WP('T\u00f8nsberg'), note: 'Odin beats the Frost Giants here in 965; the Red Skull takes the Tesseract from its church in 1942; New Asgard is built here after the Blip.' },
	{ name: 'Odin\u2019s cliff', kind: 'nature', lon: 6.187, lat: 58.987, rank: 3, uncertain: true, t: 2017, src: WP('Preikestolen') + ' (the film shows a Norwegian cliff; no name given)', note: 'Odin dies on a cliff over a Norwegian fjord. The film names no place; shown at Preikestolen, the best-known such cliff.' },
	{ name: 'Leipzig/Halle Airport', kind: 'battle', lon: 12.236, lat: 51.424, rank: 1, t: 2016, src: WP('Leipzig/Halle Airport'), note: 'The Avengers fight each other over the Sokovia Accords.' },
	{ name: 'Berlin', kind: 'city', lon: 13.405, lat: 52.52, rank: 3, t: 2016, src: WP('Berlin'), note: 'Bucky is held and set loose; Mysterio later traps Peter in illusions here.' },
	{ name: 'Stuttgart', kind: 'city', lon: 9.18, lat: 48.778, rank: 3, t: 2012, src: WP('Stuttgart'), note: 'Loki makes a crowd kneel before him.' },
	{ name: 'Vienna', kind: 'site', lon: 16.417, lat: 48.235, rank: 3, t: 2016, src: WP('Vienna International Centre'), note: 'A bomb at the signing of the Accords kills King T\u2019Chaka.' },
	{ name: 'Bucharest', kind: 'city', lon: 26.104, lat: 44.432, rank: 3, t: 2016, src: WP('Bucharest'), note: 'Bucky is found hiding in a flat and chased across the rooftops.' },
	{ name: 'Budapest', kind: 'city', lon: 19.051, lat: 47.493, rank: 3, t: 2016, src: WP('Budapest'), note: 'Natasha and Clint\u2019s old mission, and her reunion with Yelena.' },
	{ name: 'Venice', kind: 'city', lon: 12.336, lat: 45.438, rank: 3, t: 2024, src: WP('Venice'), note: 'A water \u201celemental\u201d attacks the canals and Mysterio steps in.' },
	{ name: 'Prague', kind: 'city', lon: 14.421, lat: 50.088, rank: 3, t: 2024, src: WP('Prague'), note: 'Mysterio\u2019s staged fire elemental at a carnival.' },
	{ name: 'Monaco', kind: 'city', lon: 7.42, lat: 43.731, rank: 3, t: 2011, src: WP('Monaco'), note: 'Ivan Vanko attacks Tony on the Grand Prix track.' },
	{ name: 'Riga', kind: 'city', lon: 24.106, lat: 56.949, rank: 3, t: 2024, src: WP('Riga'), note: 'Sam and Bucky hunt the Flag Smashers.' },
	{ name: 'Sokovia', kind: 'battle', lon: 21.5, lat: 47.5, rank: 1, uncertain: true, t: 2015, src: MW('Sokovia') + ' (invented country in eastern Europe)', note: 'Invented eastern European country; Ultron lifts its capital, Novi Grad, into the sky.' },
	{ name: 'HYDRA base, Siberia', kind: 'fortress', lon: 90, lat: 62, rank: 3, uncertain: true, t: 2016, src: MW('Siberian Hydra Facility') + ' (no place given)', note: 'Where Tony learns Bucky killed his parents and the Avengers break. Siberia is all the film says.' },
	// Africa and Asia
	{ name: 'Lagos', kind: 'battle', lon: 3.394, lat: 6.456, rank: 3, t: 2016, src: WP('Lagos'), note: 'A mission against Crossbones goes wrong and civilians die, leading to the Accords.' },
	{ name: 'Wakanda', kind: 'realm', lon: 33, lat: 1.5, rank: 1, uncertain: true, t: 2018.2, src: MW('Wakanda') + ' (invented, in East Africa)', note: 'Hidden African kingdom of vibranium, invented, shown on the films\u2019 maps in East Africa; the battle against Thanos\u2019s army is fought on its plains.' },
	{ name: 'Johannesburg', kind: 'battle', lon: 28.046, lat: -26.204, rank: 3, t: 2015, src: WP('Johannesburg'), note: 'Wanda turns the Hulk loose, and Tony fights him in the Hulkbuster.' },
	{ name: 'Gulmira', kind: 'village', lon: 71.2, lat: 35.0, rank: 2, uncertain: true, t: 2010, src: WP('Kunar Province') + ' (the village is invented)', note: 'Tony is held by the Ten Rings in a cave in Afghanistan and builds the first suit; Gulmira is invented.' },
	{ name: 'Kamar-Taj', kind: 'holy', lon: 85.32, lat: 27.71, rank: 2, t: 2016, src: WP('Kathmandu'), note: 'The sorcerers\u2019 school in Kathmandu where Stephen Strange learns magic.' },
	{ name: 'Babylon', kind: 'ruin', lon: 44.421, lat: 32.543, rank: 3, t: -575, src: WP('Babylon'), note: 'The Eternals live among its people in 575 BC; their story starts in Mesopotamia in 5000 BC.' },
	{ name: 'Seoul', kind: 'city', lon: 126.99, lat: 37.56, rank: 3, t: 2015, src: WP('Seoul'), note: 'The Avengers chase Ultron\u2019s new body through the streets.' },
	{ name: 'Busan', kind: 'city', lon: 129.075, lat: 35.18, rank: 3, t: 2016, src: WP('Busan'), note: 'T\u2019Challa chases Klaue from an underground casino.' },
	{ name: 'Hiroshima', kind: 'city', lon: 132.452, lat: 34.391, rank: 3, t: 1945, src: WP('Hiroshima'), note: 'Phastos weeps in the ruins after the bomb, in Eternals.' },
	{ name: 'Tokyo', kind: 'city', lon: 139.69, lat: 35.69, rank: 3, t: 2023, src: WP('Tokyo'), note: 'Clint, as Ronin, kills the yakuza in the rain during the Blip.' },
	{ name: 'Hong Kong', kind: 'holy', lon: 114.2, lat: 22.3, rank: 3, t: 2017, src: WP('Hong Kong') + '; the Sanctum is set in the city', note: 'Its Sanctum falls to Kaecilius and Strange turns back time.' },
	{ name: 'Macau', kind: 'city', lon: 113.54, lat: 22.19, rank: 3, t: 2024, src: WP('Macau'), note: 'Shang-Chi fights on the scaffolding of the Golden Daggers Club.' },
	{ name: 'Madripoor', kind: 'city', lon: 104, lat: 1.3, rank: 3, uncertain: true, t: 2024, src: MW('Madripoor') + ' (invented island in the Strait of Malacca)', note: 'Invented island city of crime in the Strait of Malacca.' },
	{ name: 'Ta Lo', kind: 'village', lon: 110, lat: 25, rank: 3, uncertain: true, t: 2024, src: MW('Ta Lo') + ' (hidden, in China)', note: 'Hidden village behind a moving forest in China, where Shang-Chi faces his father.' },
	// The Americas south
	{ name: 'Tenochtitlan', kind: 'ruin', lon: -99.133, lat: 19.433, rank: 3, t: 1521, src: WP('Tenochtitlan'), note: 'The Eternals watch the city fall to the Spanish in 1521.' },
	{ name: 'Talokan', kind: 'realm', lon: -87.5, lat: 21.5, rank: 3, uncertain: true, t: 2025, src: WP('Yuc\u00e1tan Peninsula') + '; MCU Wiki: Talokan (undersea, off Yucat\u00e1n)', note: 'Namor\u2019s undersea kingdom, founded by Maya who fled the Yucat\u00e1n; its exact place is hidden.' },
	{ name: 'Port-au-Prince', kind: 'city', lon: -72.346, lat: 18.536, rank: 3, t: 2025, src: WP('Port-au-Prince'), note: 'Nakia\u2019s school in Haiti, where Shuri meets T\u2019Challa\u2019s son.' },
	{ name: 'Rocinha', kind: 'town', lon: -43.248, lat: -22.989, rank: 3, t: 2011, src: WP('Rocinha'), note: 'Bruce Banner hides in the favela in Rio, working in a bottling plant.' },
	{ name: 'Arctic crash site', kind: 'site', lon: -50, lat: 72, rank: 3, uncertain: true, t: 1945, src: MW('Valkyrie') + ' (in the Arctic, no place given)', note: 'Steve puts the Valkyrie down in the ice and is found seventy years later. The film says only the Arctic.' }
];

const at = (name: string): Pt => {
	const p = earthPlaces.find((q) => q.name === name);
	if (!p) throw new Error(`mcu map: no place called ${name}`);
	return [p.lon, p.lat];
};

const EARTH: GeoMap = {
	box: [-125, -32, 145, 74],
	features: {
		water: [
			{ name: 'Atlantic Ocean', kind: 'ocean', at: [-40, 30], rank: 1 },
			{ name: 'Indian Ocean', kind: 'ocean', at: [75, -10], rank: 1 },
			{ name: 'Strait of Malacca', kind: 'strait', at: [100, 3.5], angle: -40, rank: 3 },
			{ name: 'Potomac River', kind: 'river', at: [-77.2, 38.7], rank: 3 },
			{ name: 'East River', kind: 'river', at: [-73.96, 40.73], rank: 3 },
			{ name: 'Gulf of Mexico', kind: 'gulf', at: [-90, 25], rank: 2 }
		]
	},
	places: earthPlaces,
	routes: [
		{
			name: 'Infinity War on Earth: the Black Order',
			points: [at('Sanctum Sanctorum'), at('Edinburgh'), at('Wakanda')],
			note: 'Thanos\u2019s children come for the two Stones on Earth.',
			stops: [
				{ name: 'Sanctum Sanctorum', at: at('Sanctum Sanctorum'), t: 2018, is: 'real', src: 'Avengers: Infinity War (2018)', note: 'Ebony Maw and Cull Obsidian come for the Time Stone; Strange is taken up into Maw\u2019s ship.' },
				{ name: 'Edinburgh', at: at('Edinburgh'), t: 2018.1, is: 'real', src: 'Avengers: Infinity War (2018)', note: 'Proxima Midnight and Corvus Glaive wound Vision for the Mind Stone; Steve, Natasha and Sam drive them off.' },
				{ name: 'Wakanda', at: at('Wakanda'), t: 2018.2, is: 'invented', src: 'Avengers: Infinity War (2018)', note: 'Shuri tries to lift the Stone out of Vision while the armies fight; Thanos arrives, takes it and snaps.' }
			]
		}
	],
	period: 'Today\u2019s coasts and cities: the films are set in the present, apart from a few flashbacks.'
};

const cosmosPlaces: DrawnMap['places'] = [
	// The Nine Realms on Yggdrasil
	{ name: 'Muspelheim', kind: 'realm', terrain: 'volcanic', x: 50, y: 5, rank: 2, t: 2017, src: MW('Nine Realms; Muspelheim'), note: 'Surtur\u2019s realm of fire, above Asgard; Thor takes his crown here.' },
	{ name: 'Asgard', kind: 'capital', terrain: 'city', x: 50, y: 14, rank: 1, t: 2017, src: MW('Nine Realms; Asgard'), note: 'Home of Odin and Thor, head of the Nine Realms; destroyed at Ragnarok.' },
	{ name: 'Alfheim', kind: 'realm', x: 37, y: 12, rank: 3, src: MW('Nine Realms; Alfheim'), note: 'Realm of the Light Elves, close to Asgard; only named in the films.' },
	{ name: 'Nidavellir', kind: 'realm', x: 63, y: 12, rank: 2, t: 2018.1, src: MW('Nine Realms; Nidavellir'), note: 'The dwarves\u2019 forge round a dying star, Asgard\u2019s neighbour; Eitri makes Stormbreaker here and Thanos made the gauntlet.' },
	{ name: 'Vanaheim', kind: 'realm', terrain: 'forest', x: 68, y: 25, rank: 3, t: 2013, src: MW('Nine Realms; Vanaheim'), note: 'Home of the Vanir, where Thor ends the war of the realms.' },
	{ name: 'Jotunheim', kind: 'realm', terrain: 'ice', x: 32, y: 23, rank: 2, t: 2011, src: MW('Nine Realms; Jotunheim'), note: 'The Frost Giants\u2019 frozen realm, slightly below Asgard; Loki learns he was born here.' },
	{ name: 'Midgard', kind: 'planet', x: 50, y: 33, rank: 1, t: 2012, src: MW('Nine Realms; Earth'), note: 'Earth, the realm in the middle, home of the Avengers.' },
	{ name: 'Svartalfheim', kind: 'realm', terrain: 'wasteland', x: 38, y: 47, rank: 2, t: 2013, src: MW('Nine Realms; Svartalfheim'), note: 'The Dark Elves\u2019 ravaged realm at the bottom of the tree, where Loki seems to die.' },
	{ name: 'Niflheim', kind: 'realm', x: 62, y: 47, rank: 3, src: MW('Nine Realms; Niflheim'), note: 'Lowest realm, where the Asgardians place Hel, land of the dead.' },
	// The cosmos beyond
	{ name: 'Xandar', kind: 'capital', terrain: 'city', x: 89, y: 10, rank: 2, t: 2014, src: MW('Xandar'), note: 'Capital of the Nova Empire; the Guardians save it, and Thanos later takes the Power Stone from it.' },
	{ name: 'Morag', kind: 'planet', terrain: 'ocean', x: 81, y: 4, rank: 3, t: 2014, src: MW('Morag'), note: 'Drowned world of ruins where Peter Quill steals the orb with the Power Stone; Rhodey and Nebula fetch it again in 2014.' },
	{ name: 'Knowhere', kind: 'station', x: 91, y: 27, rank: 2, t: 2018.1, src: MW('Knowhere'), note: 'Mining town in a dead Celestial\u2019s head; Thanos takes the Reality Stone from the Collector.' },
	{ name: 'Kyln', kind: 'fortress', x: 82, y: 19, rank: 3, t: 2014, src: MW('Kyln'), note: 'Nova prison where the Guardians meet and break out.' },
	{ name: 'Ego\u2019s planet', kind: 'planet', terrain: 'forest', x: 92, y: 44, rank: 3, t: 2014, src: MW('Ego\u2019s Planet'), note: 'A living planet: Peter\u2019s father, who must be killed.' },
	{ name: 'Berhert', kind: 'planet', terrain: 'forest', x: 82, y: 37, rank: 3, t: 2014, src: MW('Berhert'), note: 'Forest world where the Milano crash-lands after the Sovereign chase.' },
	{ name: 'Counter-Earth', kind: 'planet', x: 84, y: 55, rank: 3, t: 2026, src: MW('Counter-Earth'), note: 'The High Evolutionary\u2019s copy of Earth, saved by the Guardians.' },
	{ name: 'Titan', kind: 'planet', terrain: 'wasteland', x: 70, y: 56, rank: 1, t: 2018.2, src: MW('Titan'), note: 'Thanos\u2019s ruined homeworld; he wins the Time Stone from Strange here.' },
	{ name: 'The Garden', kind: 'planet', terrain: 'grassland', x: 54, y: 58, rank: 3, t: 2018.4, src: MW('Titan II'), note: 'The farm world where Thanos rests after the snap and is beheaded.' },
	{ name: 'Vormir', kind: 'planet', terrain: 'wasteland', x: 30, y: 57, rank: 1, t: 2018.1, src: MW('Vormir'), note: 'Where the Soul Stone is kept; Thanos gives Gamora for it, Natasha gives herself.' },
	{ name: 'Hala', kind: 'capital', terrain: 'city', x: 12, y: 52, rank: 3, t: 1995, src: MW('Hala'), note: 'Capital of the Kree Empire, where Carol Danvers serves the Supreme Intelligence.' },
	{ name: 'Torfa', kind: 'planet', x: 16, y: 41, rank: 3, t: 1995, src: MW('Torfa'), note: 'Where Carol is captured by the Skrulls.' },
	{ name: 'Sakaar', kind: 'planet', terrain: 'wasteland', x: 10, y: 9, rank: 2, t: 2017, src: MW('Sakaar'), note: 'A junk planet ringed by wormholes, where the Grandmaster makes Thor fight the Hulk.' },
	{ name: 'Contraxia', kind: 'planet', terrain: 'ice', x: 21, y: 4, rank: 3, t: 2014, src: MW('Contraxia'), note: 'Ice-world pleasure port of the Ravagers.' },
	{ name: 'Omnipotence City', kind: 'holy', x: 14, y: 26, rank: 3, t: 2025, src: MW('Omnipotence City'), note: 'The gods\u2019 golden city, where Zeus refuses to help Thor.' }
];

const C = (n: string): Pt => {
	const p = cosmosPlaces.find((q) => q.name === n);
	if (!p) throw new Error(`mcu cosmos: no place called ${n}`);
	return [p.x, p.y];
};
const stop = (name: string, t: number, note: string, extra: Partial<Stop> = {}): Stop => ({ name, at: C(name), t, note, is: 'invented', src: 'Avengers: Infinity War (2018)', ...extra });

const COSMOS: DrawnMap = {
	space: true,
	regions: [
		{ name: 'The Nine Realms', x: 50, y: 41 },
		{ name: 'Nova Empire', x: 88, y: 15 },
		{ name: 'Kree Empire', x: 14, y: 58 }
	],
	shapes: [{ name: 'Yggdrasil', points: [[50, 3], [64, 8], [72, 24], [66, 44], [50, 52], [34, 44], [28, 24], [36, 8]] }],
	features: {
		lines: [
			{ name: 'the Bifrost', kind: 'lane', rank: 1, points: [C('Asgard'), C('Midgard')] },
			{ name: 'the Bifrost', kind: 'lane', rank: 3, points: [C('Asgard'), C('Jotunheim')] },
			{ name: 'the Bifrost', kind: 'lane', rank: 3, points: [C('Asgard'), C('Vanaheim')] },
			{ name: 'the Devil\u2019s Anus', kind: 'lane', rank: 3, points: [C('Sakaar'), [30, 14]] }
		]
	},
	places: cosmosPlaces,
	routes: [
		{
			name: 'Thanos\u2019s hunt for the Stones',
			points: [C('Xandar'), [62, 22], C('Knowhere'), C('Vormir'), C('Titan'), C('Midgard'), C('The Garden')],
			note: 'Infinity War follows the Stones in order; the board shows only the order, not how far apart the worlds are.',
			stops: [
				stop('Xandar', 2018, 'Before the film opens Thanos takes the Power Stone, decimating Xandar.'),
				{ name: 'The Statesman', at: [62, 22], t: 2018, note: 'He boards the Asgardian refugee ship, kills Loki and Heimdall and takes the Space Stone from the Tesseract.', is: 'invented', src: 'Avengers: Infinity War (2018)' },
				stop('Knowhere', 2018.1, 'He takes the Reality Stone from the Collector and turns Gamora\u2019s ambush into an illusion.'),
				stop('Vormir', 2018.1, 'Red Skull tells him the price; he throws Gamora from the cliff for the Soul Stone.'),
				stop('Titan', 2018.2, 'He fights Strange, Tony, Peter and the Guardians and wins the Time Stone.'),
				stop('Midgard', 2018.2, 'In Wakanda he tears the Mind Stone from Vision and snaps his fingers.'),
				stop('The Garden', 2018.4, 'He uses the Stones to destroy them and rests at his farm.')
			]
		}
	]
};

export const world: World = {
	title: 'Earth, the Nine Realms and the wider cosmos',
	caption:
		'Earth marks where the films\u2019 battles and turning points happen; invented countries and hidden places are marked as uncertain. Switch to the cosmos for Earth as Midgard among the Nine Realms and the far worlds of Infinity War, set out by how they are grouped, not by distance.',
	geo: EARTH,
	ages: [
		{ name: 'The Nine Realms and the cosmos', from: -5000, to: 2029, caption: 'The Nine Realms on the branches of Yggdrasil, with Asgard at the top, and the far worlds round them. The films give no distances, so none are drawn.', map: COSMOS },
		{ name: 'Earth', from: -5000, to: 2029, caption: 'Real places at their real positions; invented ones marked uncertain.', geo: EARTH }
	]
};
