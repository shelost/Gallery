import type { Pt, World } from './index';

/*
 * Arthur\u2019s Britain and Brittany on real geography: where Geoffrey of
 * Monmouth, Chr\u00e9tien, the Gawain poet, the Tristan poets and Malory put
 * things, and where later tradition has looked for them. Many places are
 * candidates, not sites: Camelot and Camlann each have several, all marked
 * uncertain with who proposed them.
 *
 * Positions: Wikipedia\u2019s coordinates (via its API, December 2026), and
 * Wikidata or French Wikipedia where English had none (the Tristan Stone,
 * Castlesteads, the Val sans Retour, the Barenton spring). t values are the
 * moments in universes/arthurian.ts.
 */

const W = (title: string) => `Wikipedia: ${title}`;
const WD = (title: string) => `Wikidata: ${title}`;

const TINTAGEL: Pt = [-4.7599, 50.668];
const DUBLIN: Pt = [-6.2603, 53.35];
const WEXFORD: Pt = [-6.4617, 52.3383];
const CASTLE_DORE: Pt = [-4.6685, 50.3625];
const CARHAIX: Pt = [-3.5672, 48.2783];
const HOLYWELL: Pt = [-3.223, 53.274];
const WIRRAL: Pt = [-3.0833, 53.3667];
const LUDS_CHURCH: Pt = [-2.0206, 53.1878];
const WINCHESTER: Pt = [-1.3205, 51.0624];
const DINAS_BRAN: Pt = [-3.1596, 52.9792];
const DOVER: Pt = [1.3214, 51.1297];
const BARHAM: Pt = [1.157, 51.207];
const SALISBURY: Pt = [-1.809, 51.155];
const GLASTONBURY: Pt = [-2.7153, 51.1461];
const SOUTHAMPTON: Pt = [-1.4042, 50.9025];
const BARFLEUR: Pt = [-1.2633, 49.6711];
const MSM: Pt = [-1.511, 48.636];

export const world: World = {
	title: 'Britain, as Matthew Paris drew it',
	caption:
		'A monk of St Albans drew Britain about 1250, while the Arthur romances were new: a long island of rivers and towns, with Scotland across the Wall and the sea all round. The map marks where the tellers put Arthur\u2019s court, his battles and his grave, in Britain and Brittany.',
	image: {
		src: '/arc/worlds/arthurian.webp',
		alt: 'A medieval map of Britain in red, blue and green: a tall island with blue rivers, tiny labelled towns and castles, Hadrian\u2019s and the Antonine walls drawn across it, and Scotland at the top.',
		credit: 'Matthew Paris, map of Britain, from the Abbreviatio chronicorum, British Library, Cotton MS Claudius D VI, f. 12v',
		made: 'about 1250'
	},
	geo: {
		box: [-8.2, 47.0, 3.0, 59.2],
		period: 'Coasts are today\u2019s, except the Somerset Levels round Glastonbury, a fen of meres and reed beds until drained from the 1600s, so the Tor stood as an island: the Isle of Avalon. It is drawn as it was.',
		places: [
			// Cornwall
			{ name: 'Tintagel', lon: TINTAGEL[0], lat: TINTAGEL[1], kind: 'fortress', rank: 1, t: 1.1, src: W('Tintagel Castle'), note: 'Merlin brings Uther to Igraine in her husband\u2019s shape, and Arthur is conceived (Geoffrey); King Mark\u2019s court in the Tristan poems.' },
			{ name: 'Slaughterbridge', lon: -4.678, lat: 50.638, kind: 'battle', rank: 2, t: 6.8, uncertain: true, src: W('Slaughterbridge'), note: 'Camlann by the river Camel, Geoffrey\u2019s Camblam in Cornwall; an old inscribed stone here is called Arthur\u2019s grave. One candidate of several.' },
			{ name: 'Castle Killibury', lon: -4.797, lat: 50.529, kind: 'fortress', rank: 3, uncertain: true, src: W('Kelly Rounds'), note: 'One guess for Celliwig, Arthur\u2019s Cornish court in the oldest Welsh tales.' },
			{ name: 'Castle Dore', lon: CASTLE_DORE[0], lat: CASTLE_DORE[1], kind: 'fortress', rank: 2, uncertain: true, src: W('Castle Dore'), note: 'Held to be Lancien, King Mark\u2019s hall in B\u00e9roul\u2019s Tristan; the farm of Lantyan nearby keeps the name.' },
			{ name: 'Tristan Stone', lon: -4.6541, lat: 50.3387, kind: 'site', rank: 3, src: WD('Tristan Stone'), note: 'A sixth-century stone for Drustanus son of Cunomorus, perhaps the real Tristan and Mark.' },
			{ name: 'Dozmary Pool', lon: -4.5502, lat: 50.5423, kind: 'nature', rank: 3, t: 7.15, uncertain: true, src: W('Dozmary Pool'), note: 'One of the lakes said to have taken back Excalibur.' },
			{ name: 'Loe Pool', lon: -5.2894, lat: 50.0764, kind: 'nature', rank: 3, t: 7.15, uncertain: true, src: W('The Loe'), note: 'The other Cornish lake that claims Excalibur.' },
			{ name: 'Lyonesse', lon: -6.3, lat: 49.92, kind: 'realm', rank: 3, uncertain: true, src: W('Isles of Scilly'), note: 'Tristan\u2019s homeland in Malory; later legend sank it under the sea toward Scilly.' },
			// Somerset and Wessex
			{ name: 'Cadbury Castle', lon: -2.5317, lat: 51.0242, kind: 'fortress', rank: 1, t: 2.7, uncertain: true, src: W('Cadbury Castle, Somerset'), note: 'Camelot, John Leland said in 1542; digs found a great hall of Arthur\u2019s time inside the old ramparts. The oldest guess, not a proof.' },
			{ name: 'Glastonbury', lon: GLASTONBURY[0], lat: GLASTONBURY[1], kind: 'holy', rank: 1, t: 7.9, src: W('Glastonbury Abbey'), note: 'Taken for Avalon; the monks said they found Arthur and Guinevere\u2019s grave here in 1191. Malory\u2019s Lancelot ends a hermit nearby.' },
			{ name: 'Glastonbury Tor', lon: -2.6986, lat: 51.1444, kind: 'nature', rank: 3, t: 4.1, src: W('Glastonbury Tor'), note: 'In the Life of Gildas, King Melwas carries Guinevere off to Glastonbury, the oldest telling of her abduction.' },
			{ name: 'Winchester', lon: WINCHESTER[0], lat: WINCHESTER[1], kind: 'capital', rank: 1, t: 2.4, uncertain: true, src: W('Winchester Castle'), note: 'Malory says Camelot is Winchester; a great Round Table of about 1290 hangs in the castle hall.' },
			{ name: 'Stonehenge', lon: -1.8261, lat: 51.1789, kind: 'holy', rank: 2, t: 0.8, src: W('Stonehenge'), note: 'Merlin brings the Giants\u2019 Ring from Ireland to mark the British dead (Geoffrey).' },
			{ name: 'Amesbury', lon: -1.78, lat: 51.173, kind: 'holy', rank: 3, t: 7.3, src: W('Amesbury'), note: 'Guinevere takes the veil here and sends Lancelot away for good.' },
			{ name: 'Salisbury Plain', lon: SALISBURY[0], lat: SALISBURY[1], kind: 'battle', rank: 3, t: 6.8, uncertain: true, src: W('Salisbury Plain'), note: 'Where Malory sets the last battle, \u201cnot far from the seaside\u201d: another Camlann.' },
			{ name: 'Solsbury Hill', lon: -2.3342, lat: 51.41, kind: 'battle', rank: 2, t: 2.2, uncertain: true, src: W('Solsbury Hill'), note: 'Mount Badon, Arthur\u2019s great victory over the Saxons, is often looked for above Bath.' },
			{ name: 'Liddington Castle', lon: -1.7, lat: 51.516, kind: 'battle', rank: 3, t: 2.2, uncertain: true, src: W('Liddington Castle'), note: 'Another hill fort proposed for Badon.' },
			// Wales and the Marches
			{ name: 'Caerleon', lon: -2.9558, lat: 51.6103, kind: 'capital', rank: 1, t: 2.7, src: W('Caerleon'), note: 'City of Legions, where Geoffrey has Arthur hold his great Whitsun crown-wearing, and where Chr\u00e9tien and the Welsh tales hold court.' },
			{ name: 'Carmarthen', lon: -4.3133, lat: 51.8586, kind: 'town', rank: 2, t: 0.4, src: W('Carmarthen'), note: 'Caerfyrddin, Merlin\u2019s town: Geoffrey has the boy without a father found here.' },
			{ name: 'Dinas Emrys', lon: -4.079, lat: 53.022, kind: 'fortress', rank: 2, t: 0.6, src: W('Dinas Emrys'), note: 'Vortigern\u2019s tower keeps falling; the boy Merlin shows the red and white dragons in the pool beneath.' },
			{ name: 'Snowdon', lon: -4.0762, lat: 53.0685, kind: 'nature', rank: 3, uncertain: true, src: W('Snowdon'), note: 'Welsh tradition has Arthur kill the giant Rhitta, who wore a cloak of kings\u2019 beards, and heap his cairn on the top.' },
			{ name: 'Bardsey Island', lon: -4.79, lat: 52.76, kind: 'holy', rank: 3, uncertain: true, src: W('Bardsey Island'), note: 'The isle of saints, said to hold Merlin\u2019s glass house; some made it Avalon.' },
			{ name: 'Castell Dinas Br\u00e2n', lon: DINAS_BRAN[0], lat: DINAS_BRAN[1], kind: 'ruin', rank: 3, t: 5.6, uncertain: true, src: W('Castell Dinas Br\u00e2n'), note: 'Roger Sherman Loomis read it as Corbenic, the Grail castle of the Fisher King Bran.' },
			{ name: 'Holywell', lon: HOLYWELL[0], lat: HOLYWELL[1], kind: 'holy', rank: 3, uncertain: true, src: W('Holywell, Flintshire'), note: 'Usually read as the \u201cHoly Hed\u201d where Gawain crosses into the Wirral.' },
			{ name: 'Lud\u2019s Church', lon: LUDS_CHURCH[0], lat: LUDS_CHURCH[1], kind: 'nature', rank: 2, t: 3.55, uncertain: true, src: W('Lud\u2019s Church'), note: 'A mossy chasm in the Staffordshire moors that many take for the Green Chapel.' },
			// The north
			{ name: 'Carlisle', lon: -2.9364, lat: 54.8947, kind: 'capital', rank: 2, src: W('Carlisle'), note: 'Carduel, a court of Arthur in Chr\u00e9tien\u2019s Yvain and in Malory, where the queen is to burn.' },
			{ name: 'Castlesteads', lon: -2.7646, lat: 54.9618, kind: 'battle', rank: 3, t: 6.8, uncertain: true, src: WD('Castlesteads'), note: 'The Roman fort Camboglanna on Hadrian\u2019s Wall, whose name some read as Camlann.' },
			{ name: 'Bamburgh', lon: -1.709, lat: 55.608, kind: 'fortress', rank: 2, t: 7.45, uncertain: true, src: W('Bamburgh Castle'), note: 'Joyous Gard, Lancelot\u2019s castle and grave; Malory says some think it Alnwick and some Bamburgh.' },
			{ name: 'Arthur\u2019s Seat', lon: -3.1619, lat: 55.9442, kind: 'nature', rank: 3, src: W('Arthur\u2019s Seat'), note: 'The hill over Edinburgh, Din Eidyn of the old Welsh poem that first names Arthur.' },
			{ name: 'Traprain Law', lon: -2.6725, lat: 55.9631, kind: 'fortress', rank: 3, uncertain: true, src: W('Traprain Law'), note: 'Tradition makes this hill fort King Lot\u2019s seat in Lothian.' },
			{ name: 'Stirling', lon: -3.9478, lat: 56.1239, kind: 'fortress', rank: 3, uncertain: true, src: W('Stirling Castle'), note: 'The King\u2019s Knot below the castle was called Arthur\u2019s Round Table by 1375.' },
			{ name: 'Orkney', lon: -2.96, lat: 58.981, kind: 'realm', rank: 3, t: 1.9, src: W('Kirkwall'), note: 'King Lot and Morgause\u2019s kingdom, home of Gawain, Gaheris, Gareth, Agravain and Mordred.' },
			// London and Kent
			{ name: 'London', lon: -0.0983, lat: 51.5136, kind: 'city', rank: 2, t: 1.6, uncertain: true, src: W('Old St Paul\u2019s Cathedral'), note: 'The sword in the stone stands in the churchyard of \u201cthe greatest church of London\u201d (Malory), most likely St Paul\u2019s.' },
			{ name: 'Tower of London', lon: -0.0761, lat: 51.5081, kind: 'fortress', rank: 3, t: 6.5, src: W('Tower of London'), note: 'Guinevere holds the Tower against Mordred, who means to marry her.' },
			{ name: 'Dover', lon: DOVER[0], lat: DOVER[1], kind: 'port', rank: 2, t: 6.6, src: W('Dover Castle'), note: 'Arthur lands against Mordred; Gawain dies of his old wound and is buried in the castle chapel.' },
			{ name: 'Barham Down', lon: BARHAM[0], lat: BARHAM[1], kind: 'battle', rank: 3, src: W('Barham, Kent'), note: 'Arthur beats Mordred a second time on the downs above Dover.' },
			{ name: 'Colchester', lon: 0.903, lat: 51.8917, kind: 'town', rank: 3, uncertain: true, src: W('Colchester'), note: 'Roman Camulodunum, put forward as Camelot for its name.' },
			// Ireland
			{ name: 'Dublin', lon: DUBLIN[0], lat: DUBLIN[1], kind: 'city', rank: 3, uncertain: true, src: W('Dublin'), note: 'Develin, where Gottfried has the wounded Tristan healed by Isolde\u2019s mother.' },
			{ name: 'Wexford', lon: WEXFORD[0], lat: WEXFORD[1], kind: 'port', rank: 3, uncertain: true, src: W('Wexford'), note: 'Usually read as Gottfried\u2019s Weisefort, where Tristan kills the dragon and wins Isolde for Mark.' },
			// Brittany and Normandy
			{ name: 'Mont-Saint-Michel', lon: MSM[0], lat: MSM[1], kind: 'holy', rank: 2, t: 2.8, src: W('Mont-Saint-Michel'), note: 'Arthur kills the giant of the mount on his way to fight Rome (Geoffrey).' },
			{ name: 'Barfleur', lon: BARFLEUR[0], lat: BARFLEUR[1], kind: 'port', rank: 3, t: 2.8, src: W('Barfleur'), note: 'Arthur\u2019s fleet lands here from Southampton for the war with Rome (Geoffrey).' },
			{ name: 'Broc\u00e9liande', lon: -2.1667, lat: 48.0167, kind: 'nature', rank: 1, t: 2.9, src: W('Paimpont forest'), note: 'The Breton forest, now Paimpont, where Merlin is shut away by the Lady of the Lake.' },
			{ name: 'Barenton spring', lon: -2.2469, lat: 48.0389, kind: 'nature', rank: 3, src: 'French Wikipedia: Fontaine de Barenton', note: 'Pour its water on the stone and a storm breaks: the spring of Chr\u00e9tien\u2019s Yvain.' },
			{ name: 'Val sans Retour', lon: -2.2858, lat: 48.0008, kind: 'nature', rank: 3, uncertain: true, src: WD('Val sans Retour'), note: 'Morgan\u2019s valley, where unfaithful lovers are trapped until Lancelot breaks the spell.' },
			{ name: 'Carhaix', lon: CARHAIX[0], lat: CARHAIX[1], kind: 'capital', rank: 2, src: W('Carhaix-Plouguer'), note: 'Karahes, Duke Hoel\u2019s city in Thomas\u2019s Tristan: Tristan marries Isolde of the White Hands and dies waiting for the white sail.' },
			{ name: 'Nantes', lon: -1.5528, lat: 47.2181, kind: 'capital', rank: 3, src: W('Nantes'), note: 'Arthur crowns Erec and Enide here at Christmas (Chr\u00e9tien).' }
		],
		routes: [
			{
				name: 'Gawain\u2019s ride to the Green Chapel',
				note: 'Sir Gawain and the Green Knight, lines 691\u2013702: through north Wales with Anglesey on his left, over the fords at the Holy Head into the wilderness of Wirral, and on through wild country to a castle and the chapel.',
				reading: 'Holy Head as Holywell and the Green Chapel as Lud\u2019s Church are scholars\u2019 readings; the poem names no castle or chapel site.',
				points: [[-3.9, 53.05], [-3.6, 53.22], HOLYWELL, WIRRAL, [-2.4, 53.25], LUDS_CHURCH],
				stops: [
					{ name: 'North Wales', at: [-3.9, 53.05], is: 'real', src: W('Snowdonia'), note: 'He rides with all the isles of Anglesey on his left.' },
					{ name: 'The Holy Head', at: HOLYWELL, is: 'guess', src: W('Holywell, Flintshire'), note: 'He fords the Dee estuary at the Holy Head, usually read as Holywell.' },
					{ name: 'The wilderness of Wirral', at: WIRRAL, is: 'real', src: W('Wirral Peninsula'), note: 'Where few lived who loved God or man.' },
					{ name: 'The Green Chapel', at: LUDS_CHURCH, t: 3.55, is: 'guess', src: W('Lud\u2019s Church'), note: 'At New Year he bares his neck, flinches, and is let off with a nick.' }
				]
			},
			{
				name: 'Tristan\u2019s voyages',
				note: 'Cornwall to Ireland and back twice, then exile over the sea to Brittany, as Thomas and Gottfried tell it.',
				reading: 'Mark\u2019s court as Tintagel follows the French poems; Develin as Dublin and Weisefort as Wexford are the usual readings of Gottfried.',
				points: [TINTAGEL, [-5.8, 51.6], DUBLIN, [-5.6, 51.9], TINTAGEL, [-5.5, 51.4], WEXFORD, [-5.7, 51.2], CASTLE_DORE, [-4.5, 49.3], [-4.3, 48.8], CARHAIX],
				stops: [
					{ name: 'Tintagel', at: TINTAGEL, is: 'real', src: W('Tintagel Castle'), note: 'Tristan kills the Morholt for Mark and takes a poisoned wound.' },
					{ name: 'Dublin', at: DUBLIN, is: 'guess', src: W('Dublin'), note: 'Drifting in a boat with his harp, he is healed by the Irish queen.' },
					{ name: 'Wexford', at: WEXFORD, is: 'guess', src: W('Wexford'), note: 'He comes back for Isolde as Mark\u2019s bride, killing a dragon; on the voyage home they drink the love potion.' },
					{ name: 'Mark\u2019s court', at: CASTLE_DORE, is: 'guess', src: W('Castle Dore'), note: 'Mark marries Isolde; the lovers meet in secret until they are banished.' },
					{ name: 'Carhaix', at: CARHAIX, is: 'real', src: W('Carhaix-Plouguer'), note: 'In Brittany he marries Isolde of the White Hands and dies waiting for a white sail.' }
				]
			},
			{
				name: 'Arthur\u2019s war with Rome',
				note: 'Geoffrey\u2019s History, book 10: from Southampton over to Barfleur, and the giant of the mount, before the battles in Burgundy beyond this map.',
				points: [SOUTHAMPTON, [-1.3, 50.3], BARFLEUR, [-1.6, 49.2], MSM],
				stops: [
					{ name: 'Southampton', at: SOUTHAMPTON, is: 'real', src: W('Southampton'), note: 'Arthur leaves Mordred and Guinevere to rule and sails.' },
					{ name: 'Barfleur', at: BARFLEUR, is: 'real', src: W('Barfleur'), note: 'The fleet lands in Normandy.' },
					{ name: 'Mont-Saint-Michel', at: MSM, t: 2.8, is: 'real', src: W('Mont-Saint-Michel'), note: 'He climbs the mount alone and kills the giant who took Helena.' }
				]
			},
			{
				name: 'The Grail quest',
				dashed: true,
				note: 'Galahad\u2019s quest in the Vulgate and Malory: from Camelot at Pentecost to the Grail castle Corbenic, then by ship to Sarras, beyond this map.',
				reading: 'One reading only: Malory\u2019s Camelot as Winchester and Loomis\u2019s Corbenic at Castell Dinas Br\u00e2n; most of the quest\u2019s castles and forests have no place.',
				points: [WINCHESTER, [-2.2, 51.8], DINAS_BRAN, [-4.4, 52.6], [-5.4, 51.2], [-4.0, 50.0], [-1.0, 50.25], [2.8, 50.6]],
				stops: [
					{ name: 'Camelot', at: WINCHESTER, t: 5.05, is: 'guess', src: W('Winchester Castle'), note: 'The Grail passes through the hall at Pentecost and the knights swear to seek it.' },
					{ name: 'Corbenic', at: DINAS_BRAN, t: 5.6, is: 'guess', src: W('Castell Dinas Br\u00e2n'), note: 'Galahad heals the maimed king; Lancelot, who came before him, is struck down at the door.' },
					{ name: 'The ship to Sarras', at: [2.8, 50.6], t: 5.85, is: 'invented', src: 'Malory, book 17', note: 'Solomon\u2019s ship carries Galahad, Perceval and Bors east to Sarras, off this map, where Galahad looks into the Grail and dies.' }
				]
			},
			{
				name: 'Arthur\u2019s last campaign',
				note: 'Malory, books 20\u201321: home from the siege of Lancelot in France to fight Mordred, and the barge to Avalon.',
				reading: 'Malory\u2019s own geography; Avalon as Glastonbury is the abbey\u2019s claim, which Malory half accepts.',
				points: [[2.5, 50.9], DOVER, BARHAM, [0.0, 51.2], SALISBURY, GLASTONBURY],
				stops: [
					{ name: 'Dover', at: DOVER, t: 6.6, is: 'real', src: W('Dover Castle'), note: 'Mordred meets the landing; Gawain dies of the wound Lancelot gave him.' },
					{ name: 'Barham Down', at: BARHAM, is: 'real', src: W('Barham, Kent'), note: 'Mordred is beaten again and flees west.' },
					{ name: 'Salisbury Plain', at: SALISBURY, t: 6.8, is: 'real', src: W('Salisbury Plain'), note: 'The last battle: Arthur kills Mordred and takes his death-wound.' },
					{ name: 'Avalon', at: GLASTONBURY, t: 7.2, is: 'guess', src: W('Glastonbury Abbey'), note: 'Three queens take him in a barge; a hermit later shows Bedivere a new grave near Glastonbury.' }
				]
			}
		],
		regions: [
			{ name: 'Logres', lon: -0.8, lat: 52.6 },
			{ name: 'Wales', lon: -3.8, lat: 52.3 },
			{ name: 'Cornwall', lon: -4.9, lat: 50.45 },
			{ name: 'Lothian', lon: -2.9, lat: 55.75 },
			{ name: 'Scotland', lon: -4.4, lat: 57.0 },
			{ name: 'Ireland', lon: -7.8, lat: 53.3 },
			{ name: 'Brittany', lon: -3.0, lat: 48.3 },
			{ name: 'Normandy', lon: -0.6, lat: 49.1 }
		],
		features: {
			water: [
				{ name: 'The narrow sea', kind: 'sea', at: [-2.0, 50.0], rank: 1 },
				{ name: 'Irish Sea', kind: 'sea', at: [-5.2, 53.9], rank: 1 },
				{ name: 'North Sea', kind: 'sea', at: [1.6, 55.8], rank: 1 },
				{ name: 'Celtic Sea', kind: 'sea', at: [-6.8, 50.8], rank: 2 },
				{ name: 'Bay of Biscay', kind: 'bay', at: [-5.0, 47.3], rank: 2 },
				{ name: 'Severn Sea', kind: 'bay', at: [-4.1, 51.33], rank: 2 },
				{ name: 'St George\u2019s Channel', kind: 'strait', at: [-5.9, 52.2], angle: -35, rank: 3 },
				{ name: 'Solway Firth', kind: 'gulf', at: [-3.6, 54.85], rank: 3 },
				{ name: 'Firth of Forth', kind: 'gulf', at: [-2.9, 56.07], rank: 3 },
				{ name: 'Pentland Firth', kind: 'strait', at: [-3.1, 58.7], rank: 3 },
				{ name: 'Gulf of Saint-Malo', kind: 'gulf', at: [-2.4, 48.85], rank: 3 },
				{ name: 'Dee estuary', kind: 'gulf', at: [-3.2, 53.33], angle: -40, rank: 3 },
				{ name: 'Thames', kind: 'river', at: [-0.6, 51.48], rank: 3 },
				{ name: 'Severn', kind: 'river', at: [-2.3, 52.1], angle: -60, rank: 3 }
			],
			ranges: [
				{ name: 'Highlands', points: [[-5.6, 56.5], [-5.0, 56.9], [-4.4, 57.2], [-3.6, 57.0], [-3.0, 56.85]], rank: 2 },
				{ name: 'Southern Uplands', points: [[-4.9, 55.1], [-4.0, 55.35], [-3.2, 55.5], [-2.5, 55.6]], rank: 3 },
				{ name: 'Pennines', points: [[-1.9, 53.1], [-2.0, 53.7], [-2.15, 54.3], [-2.45, 54.8]], rank: 2 },
				{ name: 'Cambrian Mountains', points: [[-3.95, 53.05], [-3.8, 52.6], [-3.75, 52.2], [-3.65, 51.85]], rank: 2 },
				{ name: 'Mendips', hills: true, points: [[-2.95, 51.32], [-2.6, 51.27], [-2.35, 51.22]], rank: 3 },
				{ name: 'Bodmin Moor', hills: true, points: [[-4.68, 50.6], [-4.55, 50.55], [-4.45, 50.5]], rank: 3 },
				{ name: 'Dartmoor', hills: true, points: [[-4.05, 50.68], [-3.9, 50.58], [-3.8, 50.5]], rank: 3 },
				{ name: 'Monts d\u2019Arr\u00e9e', hills: true, points: [[-4.2, 48.4], [-3.9, 48.43], [-3.6, 48.45]], rank: 3 }
			],
			biomes: [
				{ kind: 'marsh', name: 'Somerset Levels', rank: 2, points: [[-3.05, 51.25], [-2.78, 51.28], [-2.62, 51.2], [-2.62, 51.08], [-2.85, 51.0], [-3.05, 51.08]] },
				{ kind: 'forest', name: 'Broc\u00e9liande', rank: 3, points: [[-2.35, 48.06], [-2.12, 48.1], [-2.0, 48.0], [-2.12, 47.93], [-2.33, 47.96]] }
			],
			lines: [
				{ name: 'Hadrian\u2019s Wall', kind: 'wall', rank: 2, points: [[-3.21, 54.95], [-2.93, 54.9], [-2.6, 55.0], [-2.3, 55.02], [-2.0, 55.02], [-1.7, 55.0], [-1.53, 54.99]] },
				{ name: 'Antonine Wall', kind: 'wall', rank: 3, points: [[-4.46, 55.93], [-4.2, 55.95], [-4.0, 55.98], [-3.75, 55.99], [-3.6, 56.0]] }
			]
		}
	}
};
