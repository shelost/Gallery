import type { Pt, World } from './index';

/*
 * Wizarding Britain on real coastlines. Every place is sourced to the book and
 * chapter that sets it (PS, CoS, PoA, GoF, OotP, HBP, DH), or to Rowling\u2019s
 * own writing: Quidditch Through the Ages (QTA) for the league teams, and her
 * interviews and Pottermore pieces as gathered by the Harry Potter Lexicon.
 * Real streets and towns are at their Wikipedia coordinates. Invented villages
 * the books put in a named county (Little Whinging in Surrey, Ottery St
 * Catchpole in Devon, Tinworth in Cornwall, Malfoy Manor in Wiltshire) are
 * drawn inside that county and marked uncertain; places with only a region
 * (Hogwarts in Scotland, Godric\u2019s Hollow in the West Country, Azkaban in
 * the North Sea) are marked uncertain with the doubt in the note. Film
 * locations are ignored. t values are the moments in universes/harrypotter.ts.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const L = (page: string, cite: string) => `${cite}; HP Lexicon: ${page}`;

const KINGS_CROSS: Pt = [-0.1233, 51.531];
const DIAGON: Pt = [-0.1283, 51.5117];
const GRIMMAULD: Pt = [-0.105, 51.535];
const MINISTRY: Pt = [-0.1264, 51.5042];
const TOTTENHAM: Pt = [-0.1345, 51.5207];
const BURROW: Pt = [-3.3, 50.765];
const LOVEGOOD: Pt = [-3.25, 50.745];
const GODRIC: Pt = [-3.55, 51.12];
const DEAN: Pt = [-2.54, 51.79];
const MALFOY: Pt = [-1.9, 51.3];
const SHELL: Pt = [-5.05, 50.35];
const HOGWARTS: Pt = [-4.7, 57.0];
const HOGSMEADE: Pt = [-4.6, 56.95];

export const world: World = {
	title: 'Wizarding Britain',
	caption:
		'The hidden places of the Harry Potter books, set over Britain where the books, or Rowling elsewhere, put them. Real streets and towns are exact; invented villages sit in the county the books name, and each note says how sure the placing is.',
	geo: {
		box: [-8.5, 49.8, 2.2, 59],
		period: 'Today\u2019s Britain: the books are set in the 1990s, and their wizarding places are hidden inside it.',
		regions: [
			{ name: 'Scotland', lon: -4.3, lat: 57.9 },
			{ name: 'England', lon: -1.4, lat: 52.6 },
			{ name: 'Wales', lon: -3.7, lat: 52.3 },
			{ name: 'West Country', lon: -3.9, lat: 50.9 },
			{ name: 'Ireland', lon: -7.4, lat: 54.2 }
		],
		routes: [
			{
				name: 'The Hogwarts Express',
				dashed: true,
				note: 'From platform nine and three-quarters to Hogsmeade station, a whole day\u2019s ride north (PS ch. 6). The books never give its line, so the track here is only a sketch up the east side of Britain.',
				points: [KINGS_CROSS, [-0.8, 52.6], [-1.08, 53.96], [-1.61, 54.97], [-3.19, 55.95], [-3.9, 56.45], HOGSMEADE],
				stops: [
					{ name: 'King\u2019s Cross, platform nine and three-quarters', at: KINGS_CROSS, t: 1991.67, is: 'real', src: L('King\u2019s Cross', 'PS ch. 6'), note: 'PS ch. 6: through the barrier between platforms nine and ten; Harry meets Ron on the train.' },
					{ name: 'Hogsmeade station', at: HOGSMEADE, is: 'guess', src: L('Hogsmeade Station', 'PS ch. 6; Rowling interview (Scotland)'), note: 'PS ch. 6: first-years cross the lake in boats with Hagrid. In Scotland, Rowling said; the exact spot is unknown.' }
				]
			},
			{
				name: 'The Horcrux hunt',
				note: 'Harry, Ron and Hermione\u2019s year on the run in Deathly Hallows, in chapter order. Between the named places they camp in woods, hills and moors the book leaves unnamed, so those are left out.',
				points: [BURROW, TOTTENHAM, GRIMMAULD, MINISTRY, GODRIC, DEAN, LOVEGOOD, MALFOY, SHELL, DIAGON, HOGSMEADE, HOGWARTS],
				stops: [
					{ name: 'The Burrow', at: BURROW, t: 1997.6, is: 'guess', src: L('Ottery St. Catchpole', 'DH ch. 8'), note: 'DH ch. 8: Bill and Fleur\u2019s wedding, broken up by Kingsley\u2019s Patronus: the Ministry has fallen. Near Ottery St Catchpole, Devon.' },
					{ name: 'Tottenham Court Road', at: TOTTENHAM, is: 'real', src: W('Tottenham Court Road'), note: 'DH ch. 9: Hermione Apparates them here; two Death Eaters find them in an all-night caf\u00e9.' },
					{ name: '12 Grimmauld Place', at: GRIMMAULD, is: 'guess', src: L('Grimmauld Place', 'DH ch. 9\u201312'), note: 'DH ch. 9\u201312: they hide in Sirius\u2019s house and learn from Kreacher that Umbridge has the locket. The books never name the borough.' },
					{ name: 'Ministry of Magic', at: MINISTRY, is: 'guess', src: L('Ministry of Magic', 'DH ch. 12\u201313'), note: 'DH ch. 13: disguised with Polyjuice, they take the locket from Umbridge and flee. Underground in central London; the spot is a guess.' },
					{ name: 'Godric\u2019s Hollow', at: GODRIC, is: 'guess', src: L('Godric\u2019s Hollow', 'DH ch. 16\u201317'), note: 'DH ch. 16\u201317: Christmas Eve at his parents\u2019 graves; Nagini waits in Bathilda\u2019s house and Harry\u2019s wand breaks. A West Country village.' },
					{ name: 'Forest of Dean', at: DEAN, t: 1997.97, is: 'real', src: W('Forest of Dean'), note: 'DH ch. 19: a silver doe leads Harry to Gryffindor\u2019s sword under a frozen pool; Ron comes back and destroys the locket.' },
					{ name: 'The Lovegoods\u2019 house', at: LOVEGOOD, is: 'guess', src: L('Ottery St. Catchpole', 'DH ch. 20\u201321'), note: 'DH ch. 20\u201321: Xenophilius tells them of the Deathly Hallows, then calls the Death Eaters. On a hill near Ottery St Catchpole.' },
					{ name: 'Malfoy Manor', at: MALFOY, t: 1998.25, is: 'guess', src: L('Malfoy Manor', 'DH ch. 1, 23'), note: 'DH ch. 23: taken by Snatchers; Bellatrix tortures Hermione, and Dobby gets them out but dies. In Wiltshire.' },
					{ name: 'Shell Cottage', at: SHELL, is: 'guess', src: L('Shell Cottage', 'DH ch. 16, 23\u201325'), note: 'DH ch. 24\u201325: Harry buries Dobby and plans the break-in with Griphook. Outside Tinworth, Cornwall.' },
					{ name: 'Gringotts', at: DIAGON, is: 'real', src: W('Charing Cross Road'), note: 'DH ch. 26: into the Lestrange vault for Hufflepuff\u2019s cup, and out on a dragon. In Diagon Alley, behind Charing Cross Road.' },
					{ name: 'Hogsmeade', at: HOGSMEADE, is: 'guess', src: L('Hogsmeade', 'DH ch. 28'), note: 'DH ch. 28: Aberforth takes them in at the Hog\u2019s Head and sends them through the passage into the school.' },
					{ name: 'Hogwarts', at: HOGWARTS, t: 1998.34, is: 'guess', src: L('Hogwarts', 'DH ch. 29\u201336'), note: 'DH ch. 29\u201336: the diadem, the battle, the forest and the Great Hall, where Voldemort falls.' }
				]
			}
		],
		places: [
			// Scotland and the north
			{ name: 'Hogwarts', kind: 'fortress', lon: HOGWARTS[0], lat: HOGWARTS[1], rank: 1, uncertain: true, t: 1998.34, src: L('Scotland', 'PS ch. 6; Rowling interview'), note: 'The school, a castle by a lake with the Forbidden Forest beside it. The books say only a day\u2019s train ride north; Rowling has said Scotland. No exact spot.' },
			{ name: 'Hogsmeade', kind: 'village', lon: HOGSMEADE[0], lat: HOGSMEADE[1], rank: 2, uncertain: true, src: L('Hogsmeade', 'PoA ch. 5, 14; DH ch. 28'), note: 'The only all-wizard village in Britain, beside the school and its station; the Three Broomsticks, Honeydukes and the Hog\u2019s Head. Placed with Hogwarts.' },
			{ name: 'Azkaban', kind: 'fortress', lon: 1.6, lat: 57.4, rank: 2, uncertain: true, src: L('Azkaban', 'PoA ch. 3; Rowling, first Scholastic chat'), note: 'The wizard prison on a tiny island far out in the North Sea; Sirius escapes from it. The island\u2019s spot is a guess.' },
			{ name: 'Little Hangleton', kind: 'village', lon: -1.9, lat: 53.95, rank: 2, uncertain: true, t: 1995.48, src: L('Little Hangleton', 'GoF ch. 1, 32; HBP ch. 10'), note: 'The Riddles\u2019 village, the Gaunts\u2019 shack and the graveyard where Voldemort returns. GoF ch. 1 puts it two hundred miles from Little Whinging; county unknown, placed in the north of England.' },
			{ name: 'Spinner\u2019s End', kind: 'town', lon: -1.9, lat: 52.6, rank: 3, uncertain: true, src: L('Cokeworth', 'HBP ch. 2; DH ch. 33; Pottermore'), note: 'Snape\u2019s house in Cokeworth, the mill town where he, Lily and Petunia grew up. Rowling put Cokeworth in the Midlands; the town is invented, so the spot is a guess.' },
			// Quidditch league towns, from Quidditch Through the Ages ch. 7
			{ name: 'Pride of Portree', kind: 'town', lon: -6.192, lat: 57.412, rank: 3, src: `QTA ch. 7; ${W('Portree')}`, note: 'The Isle of Skye\u2019s Quidditch team, in Rowling\u2019s Quidditch Through the Ages.' },
			{ name: 'Montrose Magpies', kind: 'town', lon: -2.467, lat: 56.708, rank: 3, src: `QTA ch. 7; ${W('Montrose, Angus')}`, note: 'The most successful team in the league\u2019s history, from Montrose on the Angus coast.' },
			{ name: 'Wigtown Wanderers', kind: 'town', lon: -4.439, lat: 54.87, rank: 3, src: `QTA ch. 7; ${W('Wigtown')}`, note: 'Founded by a butcher\u2019s seven children, from Wigtown in Galloway.' },
			{ name: 'Appleby Arrows', kind: 'town', lon: -2.485, lat: 54.577, rank: 3, src: `QTA ch. 7; ${W('Appleby-in-Westmorland')}`, note: 'A northern English team from Appleby, Cumbria.' },
			{ name: 'Ballycastle Bats', kind: 'town', lon: -6.258, lat: 55.205, rank: 3, src: `QTA ch. 7; ${W('Ballycastle, County Antrim')}`, note: 'Northern Ireland\u2019s team, from Ballycastle on the Antrim coast.' },
			{ name: 'Holyhead Harpies', kind: 'town', lon: -4.633, lat: 53.309, rank: 3, src: `QTA ch. 7; ${W('Holyhead')}`, note: 'The all-witch team from Holyhead on Anglesey; Ginny plays for them after the war.' },
			{ name: 'Caerphilly Catapults', kind: 'town', lon: -3.218, lat: 51.578, rank: 3, src: `QTA ch. 7; ${W('Caerphilly')}`, note: 'A Welsh team from Caerphilly.' },
			{ name: 'Tutshill Tornados', kind: 'village', lon: -2.6656, lat: 51.6483, rank: 3, src: `QTA ch. 7; ${W('Tutshill')}`, note: 'Cho Chang\u2019s team, from Tutshill on the Welsh border, near where Rowling grew up.' },
			{ name: 'Wimbourne Wasps', kind: 'town', lon: -1.978, lat: 50.804, rank: 3, src: `QTA ch. 7; ${W('Wimborne Minster')}`, note: 'From Wimborne in Dorset (spelled Wimbourne in the book).' },
			{ name: 'Falmouth Falcons', kind: 'port', lon: -5.07, lat: 50.15, rank: 3, src: `QTA ch. 7; ${W('Falmouth, Cornwall')}`, note: 'A rough Cornish team from the port of Falmouth.' },
			// The West Country
			{ name: 'The Burrow', kind: 'village', lon: BURROW[0], lat: BURROW[1], rank: 1, uncertain: true, t: 1997.6, src: L('Ottery St. Catchpole', 'CoS ch. 3; GoF ch. 5\u20136; DH ch. 16'), note: 'The Weasleys\u2019 crooked house outside Ottery St Catchpole, which DH ch. 16 puts on the south coast of England, in Devon. The village is invented; drawn by the real Ottery St Mary.' },
			{ name: 'The Lovegoods\u2019 house', kind: 'site', lon: LOVEGOOD[0], lat: LOVEGOOD[1], rank: 3, uncertain: true, src: L('Ottery St. Catchpole', 'DH ch. 20'), note: 'Xenophilius and Luna\u2019s tower-shaped house on a hill across the valley from the Burrow.' },
			{ name: 'Godric\u2019s Hollow', kind: 'village', lon: GODRIC[0], lat: GODRIC[1], rank: 1, uncertain: true, t: 1981.83, src: L('Godric\u2019s Hollow', 'DH ch. 16\u201317'), note: 'Where Voldemort kills Lily and James and the curse rebounds off Harry. DH ch. 16 calls it a West Country village; drawn near Exmoor, the Lexicon\u2019s inference, not Rowling\u2019s.' },
			{ name: 'Shell Cottage', kind: 'site', lon: SHELL[0], lat: SHELL[1], rank: 2, uncertain: true, src: L('Shell Cottage', 'DH ch. 16, 23\u201325'), note: 'Bill and Fleur\u2019s house on a cliff above the sea outside Tinworth, Cornwall; Dobby is buried here. The village is invented.' },
			{ name: 'Malfoy Manor', kind: 'fortress', lon: MALFOY[0], lat: MALFOY[1], rank: 2, uncertain: true, t: 1998.25, src: L('Malfoy Manor', 'DH ch. 1, 23'), note: 'The Malfoys\u2019 house, reached by a lane in Wiltshire (DH ch. 1); Voldemort\u2019s headquarters in the second war. Spot in the county guessed.' },
			{ name: 'Forest of Dean', kind: 'nature', lon: DEAN[0], lat: DEAN[1], rank: 2, t: 1997.97, src: W('Forest of Dean'), note: 'A real forest, named in DH ch. 19, where Hermione once camped with her parents; Harry follows the silver doe to the sword here.' },
			// London and the south-east
			{ name: 'Diagon Alley', kind: 'town', lon: DIAGON[0], lat: DIAGON[1], rank: 1, t: 1991.58, src: `PS ch. 5; ${W('Charing Cross Road')}`, note: 'Through the Leaky Cauldron on Charing Cross Road (PS ch. 5): Gringotts, Ollivanders and the wizards\u2019 shops, with Knockturn Alley off it.' },
			{ name: 'King\u2019s Cross', kind: 'site', lon: KINGS_CROSS[0], lat: KINGS_CROSS[1], rank: 1, t: 1991.67, src: `PS ch. 6; ${W('King\u2019s Cross railway station')}`, note: 'Platform nine and three-quarters, through the barrier. Rowling chose the station because her parents met on a train leaving it.' },
			{ name: 'Ministry of Magic', kind: 'capital', lon: MINISTRY[0], lat: MINISTRY[1], rank: 2, uncertain: true, t: 1996.45, src: L('Ministry of Magic', 'OotP ch. 7, 34\u201336; DH ch. 12\u201313'), note: 'Underground in central London, entered by a red phone box (OotP ch. 7); Sirius dies in its Department of Mysteries. Drawn at Whitehall, a guess.' },
			{ name: '12 Grimmauld Place', kind: 'site', lon: GRIMMAULD[0], lat: GRIMMAULD[1], rank: 3, uncertain: true, t: 1995.5, src: L('Grimmauld Place', 'OotP ch. 3\u20136'), note: 'The Black family house, headquarters of the Order of the Phoenix, hidden in a Muggle square in London. The books never name the borough; spot guessed.' },
			{ name: 'St Mungo\u2019s', kind: 'site', lon: -0.142, lat: 51.515, rank: 3, uncertain: true, src: L('St Mungo\u2019s Hospital', 'OotP ch. 22'), note: 'The wizarding hospital, behind the window of Purge and Dowse Ltd, a shut-down department store; Mr Weasley is treated here. Spot guessed.' },
			{ name: 'Tottenham Court Road', kind: 'site', lon: TOTTENHAM[0], lat: TOTTENHAM[1], rank: 3, src: `DH ch. 9; ${W('Tottenham Court Road')}`, note: 'The real street where the three land after the wedding and fight two Death Eaters in a caf\u00e9.' },
			{ name: 'Wool\u2019s Orphanage', kind: 'site', lon: -0.07, lat: 51.52, rank: 3, uncertain: true, t: 1926.99, src: L('Wool\u2019s Orphanage', 'HBP ch. 13'), note: 'Where Tom Riddle is born and where Dumbledore finds him. The books say only London; spot guessed.' },
			{ name: 'Privet Drive', kind: 'town', lon: -0.45, lat: 51.38, rank: 1, uncertain: true, t: 1981.84, src: L('Little Whinging', 'PS ch. 1, 3'), note: 'Number four, the Dursleys\u2019 house in Little Whinging, Surrey (the address on the letters, PS ch. 3). The town is invented; placed in Surrey.' }
		],
		features: {
			water: [
				{ name: 'North Sea', kind: 'sea', at: [1.6, 56.4], rank: 1 },
				{ name: 'Irish Sea', kind: 'sea', at: [-5.2, 53.9], rank: 1 },
				{ name: 'English Channel', kind: 'sea', at: [-2.4, 50.1], rank: 2 },
				{ name: 'Atlantic Ocean', kind: 'ocean', at: [-7.6, 50.6], rank: 2 },
				{ name: 'Bristol Channel', kind: 'bay', at: [-4.1, 51.33], rank: 3 },
				{ name: 'The Minch', kind: 'strait', at: [-6.0, 58.0], angle: -60, rank: 3 },
				{ name: 'Thames', kind: 'river', at: [-0.6, 51.48], rank: 3 },
				{ name: 'Firth of Forth', kind: 'gulf', at: [-2.9, 56.07], rank: 3 }
			],
			ranges: [
				{ name: 'Highlands', points: [[-5.6, 56.5], [-5.0, 56.9], [-4.4, 57.2], [-3.6, 57.0], [-3.0, 56.85]], rank: 2 },
				{ name: 'Southern Uplands', points: [[-4.9, 55.1], [-4.0, 55.35], [-3.2, 55.5], [-2.5, 55.6]], rank: 3 },
				{ name: 'Pennines', points: [[-1.9, 53.1], [-2.0, 53.7], [-2.15, 54.3], [-2.45, 54.8]], rank: 3 },
				{ name: 'Cambrian Mountains', points: [[-3.95, 53.05], [-3.8, 52.6], [-3.75, 52.2], [-3.65, 51.85]], rank: 3 },
				{ name: 'Exmoor', hills: true, points: [[-3.9, 51.15], [-3.6, 51.13], [-3.4, 51.1]], rank: 3 }
			]
		}
	}
};
