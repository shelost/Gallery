import type { World } from './index';

const W = (title: string) => `Wikipedia: ${title}`;

export const world: World = {
	title: 'The four quarters and the centre, from the Codex Fej\u00e9rv\u00e1ry-Mayer',
	caption:
		'The first page of a ritual book painted before the conquest lays the world out as four quarters, each with its tree, bird and pair of gods, round the fire god at the centre; the days of the calendar run round the edge. The map follows the Mexica from Aztlan, wherever it was, to their island city in the lake.',
	image: {
		src: '/arc/worlds/aztec.webp',
		alt: 'A square painted page shaped like a Maltese cross: four coloured arms, each with a tree topped by a bird and flanked by two gods, round a central fire god armed with darts; streams of blood flow from a dismembered body to the centre, and day signs line the border.',
		credit: 'Codex Fej\u00e9rv\u00e1ry-Mayer, page 1, central Mexico, before 1521 (World Museum, National Museums Liverpool); photo Chaccard, from the FAMSI facsimile, via Wikimedia Commons',
		licence: 'CC BY-SA 4.0',
		made: 'before 1521'
	},
	geo: {
		box: [-106.2, 17.6, -94.0, 23.2],
		period:
			'The lakes of the Valley of Mexico are drawn roughly as they were in 1519, before they were drained: Zumpango and Xaltocan in the north, Texcoco in the middle, Xochimilco and Chalco in the south, with the causeways and the great dike. The outlines are approximate.',
		places: [
			// The island city and the lake
			{ name: 'Tenochtitlan', lon: -99.1333, lat: 19.4333, kind: 'capital', rank: 1, t: 8.5, src: W('Tenochtitlan'), note: 'The Mexica city founded where an eagle stood on a cactus; Mexico City is built on it.' },
			{ name: 'Great Temple', lon: -99.1328, lat: 19.4345, kind: 'holy', rank: 2, t: 9.3, src: W('Templo Mayor'), note: 'Twin shrines to Huitzilopochtli and Tlaloc, built as Coatepec in stone; Coyolxauhqui lies at its foot.' },
			{ name: 'Tlatelolco', lon: -99.1375, lat: 19.4511, kind: 'battle', rank: 2, t: 10.9, src: W('Tlatelolco (altepetl)'), note: 'Tenochtitlan\u2019s twin city and great market, where the last defenders held out until 13 August 1521.' },
			{ name: 'Chapultepec', lon: -99.1978, lat: 19.4131, kind: 'nature', rank: 2, t: 8.2, src: W('Chapultepec'), note: 'The grasshopper hill where the Mexica camped until their neighbours drove them out; later its springs fed the city by aqueduct.' },
			{ name: 'Tepetzinco', lon: -99.0886, lat: 19.4447, kind: 'nature', rank: 3, t: 8.2, src: 'Wikipedia: Pe\u00f1\u00f3n de los Ba\u00f1os (position approximate)', note: 'The rocky islet, now the Pe\u00f1\u00f3n de los Ba\u00f1os, where Copil was killed and his heart torn out.' },
			{ name: 'Tepeyac', lon: -99.114, lat: 19.4905, kind: 'holy', rank: 3, src: W('Tepeyac'), note: 'A hill at the end of the north causeway with a shrine to the mother goddess Tonantzin.' },
			{ name: 'Azcapotzalco', lon: -99.1833, lat: 19.4722, kind: 'capital', rank: 3, t: 9.05, src: W('Azcapotzalco'), note: 'The Tepanec capital the Mexica served, then overthrew in 1428.' },
			{ name: 'Tlacopan', lon: -99.189, lat: 19.459, kind: 'town', rank: 3, t: 9.1, src: 'Wikipedia: Tlacopan (position from modern Tacuba, approximate)', note: 'The third, smallest partner of the alliance, at the end of the west causeway.' },
			{ name: 'Texcoco', lon: -98.8967, lat: 19.5294, kind: 'capital', rank: 2, t: 9.1, src: W('Tetzcoco (altepetl)'), note: 'The city of poets on the east shore, partner in the Triple Alliance.' },
			{ name: 'Tenayuca', lon: -99.1685, lat: 19.5322, kind: 'holy', rank: 3, src: W('Tenayuca'), note: 'An old Chichimec town whose pyramid is ringed with stone serpents.' },
			{ name: 'Culhuacan', lon: -99.115, lat: 19.336, kind: 'town', rank: 3, t: 8.1, src: 'Wikipedia: Colhuacan (altepetl) (position approximate)', note: 'Toltec heirs whose lords gave the Mexica land and a princess, then drove them into the lake.' },
			{ name: 'Coyoac\u00e1n', lon: -99.1622, lat: 19.35, kind: 'town', rank: 3, t: 10.95, src: W('Coyoac\u00e1n'), note: 'Where Cort\u00e9s set up his headquarters after the city fell.' },
			{ name: 'Iztapalapa', lon: -99.0931, lat: 19.3583, kind: 'town', rank: 3, t: 10.3, src: W('Iztapalapa'), note: 'The town where the Spaniards spent the night before crossing the south causeway into the city.' },
			{ name: 'Hill of the Star', lon: -99.09, lat: 19.3436, kind: 'holy', rank: 2, t: 9.9, src: 'Wikipedia (es): Cerro de la Estrella', note: 'Huixachtlan, where the new fire was drilled every 52 years, last in 1507.' },
			{ name: 'Xochimilco', lon: -99.0982, lat: 19.2476, kind: 'town', rank: 3, src: 'Wikipedia (es): Xochimilco', note: 'A lake town of floating gardens, one of the peoples who came out of the seven caves.' },
			{ name: 'Mixquic', lon: -98.9643, lat: 19.2249, kind: 'village', rank: 3, src: W('San Andr\u00e9s Mixquic'), note: 'An island town in Lake Chalco.' },
			{ name: 'Chalco', lon: -98.8975, lat: 19.2647, kind: 'town', rank: 3, src: W('Chalco de D\u00edaz Covarrubias'), note: 'Capital of the Chalca, conquered by the Mexica after long wars.' },
			{ name: 'Xaltocan', lon: -99.042, lat: 19.72, kind: 'town', rank: 3, src: 'Wikipedia: Xaltocan (position approximate)', note: 'An Otomi island town in the northern lake.' },
			{ name: 'Cuauhtitlan', lon: -99.1833, lat: 19.6833, kind: 'town', rank: 3, t: 5.2, src: W('Cuautitl\u00e1n'), note: 'Home of the annals that tell Quetzalcoatl\u2019s story at Tollan most fully.' },
			{ name: 'Teotihuacan', lon: -98.8439, lat: 19.6925, kind: 'ruin', rank: 1, t: 4.4, src: W('Teotihuacan'), note: 'An older people\u2019s ruined city, where the Mexica said the gods leapt into the fire to make the Fifth Sun.' },
			{ name: 'Mount Tlaloc', lon: -98.7075, lat: 19.4073, kind: 'holy', rank: 2, t: 9.3, src: W('Cerro Tl\u00e1loc'), note: 'A mountaintop shrine where the rulers came each year to ask Tlaloc for rain.' },

			// Before the city
			{ name: 'Aztlan', lon: -105.475, lat: 21.9058, kind: 'realm', rank: 1, t: 6.1, uncertain: true, src: W('Mexcaltit\u00e1n de Uribe'), note: 'The island the Mexica left. No one knows where it was; the lagoon town of Mexcaltit\u00e1n is one claim among many.' },
			{ name: 'Chicomoztoc', lon: -102.8211, lat: 22.4564, kind: 'holy', rank: 2, t: 6.2, uncertain: true, src: 'Wikipedia (es): La Quemada', note: 'The seven caves the wandering peoples came out of; placed here, at the ruins of La Quemada, only by guesswork.' },
			{ name: 'Tollan (Tula)', lon: -99.3408, lat: 20.0642, kind: 'ruin', rank: 1, t: 5.2, src: W('Tula (Mesoamerican site)'), note: 'The Toltec city of Topiltzin Quetzalcoatl, until Tezcatlipoca drove him out.' },
			{ name: 'Coatepec', lon: -99.3, lat: 20.02, kind: 'holy', rank: 1, t: 7.5, uncertain: true, src: W('Coatepec'), note: 'Serpent Mountain, where Huitzilopochtli was born. The chronicles put it near Tula; no one hill is certain.' },
			{ name: 'Malinalco', lon: -99.4947, lat: 18.9483, kind: 'holy', rank: 3, t: 6.8, src: W('Malinalco'), note: 'Where Huitzilopochtli\u2019s sister Malinalxochitl, left behind by the Mexica, settled with her people.' },
			{ name: 'Xochicalco', lon: -99.2959, lat: 18.8039, kind: 'ruin', rank: 3, src: W('Xochicalco'), note: 'A hilltop city older than the Mexica, its temple carved with feathered serpents.' },
			{ name: 'Tepozteco', lon: -99.1012, lat: 19.0009, kind: 'holy', rank: 3, src: W('El Tepozteco'), note: 'A clifftop temple to Tepoztecatl, a god of pulque.' },
			{ name: 'Coatzacoalcos', lon: -94.4344, lat: 18.1414, kind: 'port', rank: 3, t: 5.85, src: W('Coatzacoalcos'), note: 'On the shore of the Gulf, where Quetzalcoatl left by a raft of serpents.' },

			// The way of the conquest
			{ name: 'San Juan de Ul\u00faa', lon: -96.1314, lat: 19.2092, kind: 'port', rank: 2, t: 10.2, src: W('San Juan de Ul\u00faa'), note: 'Where Cort\u00e9s landed in April 1519 and Moctezuma\u2019s envoys brought him gifts.' },
			{ name: 'Veracruz', lon: -96.1533, lat: 19.1903, kind: 'port', rank: 3, t: 10.2, src: W('Veracruz (city)'), note: 'The Spaniards\u2019 town on the coast, founded in 1519 and later moved here.' },
			{ name: 'Cempoala', lon: -96.4089, lat: 19.445, kind: 'town', rank: 3, t: 10.2, src: W('Cempoala'), note: 'The Totonac town whose lord, tired of Mexica tribute, joined the Spaniards.' },
			{ name: 'Pico de Orizaba', lon: -97.27, lat: 19.03, kind: 'nature', rank: 3, src: W('Pico de Orizaba'), note: 'Citlaltepetl, Star Mountain, the highest peak in the land, seen from the coast road.' },
			{ name: 'Tlaxcala', lon: -98.24, lat: 19.3125, kind: 'capital', rank: 2, t: 10.6, src: W('Tlaxcala (city)'), note: 'The Mexica\u2019s old enemy, which fought the Spaniards, then joined them and sheltered them in 1520.' },
			{ name: 'Cholula', lon: -98.3019, lat: 19.0575, kind: 'holy', rank: 2, t: 10.25, src: W('Great Pyramid of Cholula'), note: 'City of Quetzalcoatl\u2019s great pyramid, where the Spaniards massacred the nobles in 1519.' },
			{ name: 'Huexotzinco', lon: -98.4064, lat: 19.1619, kind: 'town', rank: 3, src: W('Huejotzingo'), note: 'An enemy of the Mexica beyond the volcanoes, a partner in the flower wars.' },
			{ name: 'Popocat\u00e9petl', lon: -98.6278, lat: 19.0222, kind: 'nature', rank: 2, t: 10.25, src: W('Popocat\u00e9petl'), note: 'The smoking volcano, the Warrior.' },
			{ name: 'Iztacc\u00edhuatl', lon: -98.6417, lat: 19.1789, kind: 'nature', rank: 3, src: W('Iztaccihuatl'), note: 'The White Woman, the volcano across the pass.' },
			{ name: 'Pass of Cort\u00e9s', lon: -98.6469, lat: 19.0867, kind: 'site', rank: 3, t: 10.25, src: W('Paso de Cort\u00e9s'), note: 'The saddle between the volcanoes the Spaniards crossed, and first saw the lakes and the city.' },
			{ name: 'Otumba', lon: -98.7572, lat: 19.6989, kind: 'battle', rank: 3, t: 10.65, src: W('Otumba de G\u00f3mez Far\u00edas'), note: 'The Spaniards, fleeing after the Night of Sorrows, break through a Mexica army in July 1520.' }
		],
		regions: [
			{ name: 'Valley of Mexico', lon: -99.0, lat: 19.9 },
			{ name: 'Chichimec lands', lon: -102.0, lat: 21.6 },
			{ name: 'Tlaxcallan', lon: -98.05, lat: 19.5 },
			{ name: 'Totonacapan', lon: -96.9, lat: 19.9 },
			{ name: 'Huaxtec lands', lon: -98.4, lat: 21.8 }
		],
		routes: [
			{ name: 'The migration (the way is traditional)', points: [[-105.475, 21.9058], [-102.8211, 22.4564], [-100.3, 20.9], [-99.3, 20.02], [-99.3408, 20.0642], [-99.1833, 19.6833], [-99.1978, 19.4131], [-99.1333, 19.4333]], note: 'From Aztlan by the seven caves to Coatepec and Tula, then down the valley to Chapultepec and the island.' },
			{ name: 'The Spanish march, 1519', points: [[-96.1314, 19.2092], [-96.4089, 19.445], [-97.2, 19.55], [-98.24, 19.3125], [-98.3019, 19.0575], [-98.6469, 19.0867], [-98.8975, 19.2647], [-99.0931, 19.3583], [-99.1333, 19.4333]], note: 'From the coast by Cempoala and Tlaxcala to Cholula, over the pass between the volcanoes, by Chalco and Iztapalapa along the causeway into the city.' },
			{ name: 'The retreat, 1520', points: [[-99.1333, 19.4333], [-99.189, 19.459], [-99.18, 19.6], [-98.95, 19.72], [-98.7572, 19.6989], [-98.24, 19.3125]], note: 'Out along the Tlacopan causeway on the Night of Sorrows, round the north of the lakes, through Otumba to Tlaxcala.' }
		],
		features: {
			lakes: [
				{ name: 'Lake Texcoco', points: [[-99.19, 19.47], [-99.16, 19.52], [-99.11, 19.5], [-99.07, 19.56], [-99.04, 19.61], [-98.97, 19.58], [-98.93, 19.55], [-98.91, 19.5], [-98.93, 19.43], [-98.96, 19.38], [-99.02, 19.35], [-99.07, 19.36], [-99.1, 19.37], [-99.13, 19.36], [-99.16, 19.38], [-99.19, 19.42]] },
				{ name: 'Lakes Xaltocan and Zumpango', points: [[-99.2, 19.8], [-99.1, 19.82], [-99.0, 19.76], [-98.98, 19.68], [-99.03, 19.62], [-99.08, 19.63], [-99.12, 19.7], [-99.18, 19.74]] },
				{ name: 'Lake Xochimilco', points: [[-99.14, 19.3], [-99.1, 19.31], [-99.05, 19.29], [-99.0, 19.27], [-99.03, 19.24], [-99.08, 19.25], [-99.12, 19.27]] },
				{ name: 'Lake Chalco', points: [[-99.0, 19.27], [-98.95, 19.29], [-98.9, 19.27], [-98.88, 19.23], [-98.94, 19.215], [-98.99, 19.24]] }
			],
			water: [
				{ name: 'Lake Texcoco', kind: 'lake', at: [-99.0, 19.47], rank: 1 },
				{ name: 'Lake Xaltocan', kind: 'lake', at: [-99.06, 19.72], rank: 3 },
				{ name: 'Lake Xochimilco', kind: 'lake', at: [-99.08, 19.28], rank: 3 },
				{ name: 'Lake Chalco', kind: 'lake', at: [-98.94, 19.25], rank: 3 },
				{ name: 'Gulf of Mexico', kind: 'gulf', at: [-95.6, 21.2], rank: 1 },
				{ name: 'Pacific Ocean', kind: 'ocean', at: [-104.6, 18.6], rank: 1 },
				{ name: 'Lagoon of Mexcaltit\u00e1n', kind: 'lake', at: [-105.6, 22.2], rank: 3 },
				{ name: 'Tula River', kind: 'river', at: [-99.35, 20.3], angle: -70, rank: 3 },
				{ name: 'Balsas River', kind: 'river', at: [-100.6, 18.1], rank: 3 }
			],
			ranges: [
				{ name: 'Sierra Nevada', points: [[-98.66, 19.3], [-98.64, 19.18], [-98.63, 19.02]], rank: 2 },
				{ name: 'Sierra de las Cruces', points: [[-99.35, 19.55], [-99.32, 19.35], [-99.28, 19.18]], rank: 3 },
				{ name: 'Sierra Madre Oriental', points: [[-99.6, 22.8], [-98.9, 21.3], [-97.9, 20.1]], rank: 2 },
				{ name: 'Sierra Madre Occidental', points: [[-104.9, 23.1], [-104.2, 22.0], [-103.7, 21.2]], rank: 2 },
				{ name: 'Sierra de Guadalupe', points: [[-99.17, 19.6], [-99.11, 19.55]], rank: 3, hills: true }
			],
			lines: [
				{ name: 'Tepeyac causeway', kind: 'road', points: [[-99.1333, 19.4333], [-99.135, 19.451], [-99.118, 19.486]], rank: 3 },
				{ name: 'Tlacopan causeway', kind: 'road', points: [[-99.1333, 19.435], [-99.16, 19.443], [-99.189, 19.459]], rank: 3 },
				{ name: 'Iztapalapa causeway', kind: 'road', points: [[-99.1333, 19.4333], [-99.135, 19.395], [-99.13, 19.37], [-99.0931, 19.3583]], rank: 3 },
				{ name: 'Coyoac\u00e1n causeway', kind: 'road', points: [[-99.13, 19.37], [-99.1622, 19.35]], rank: 3 },
				{ name: 'Dike of Nezahualcoyotl', kind: 'wall', points: [[-99.115, 19.49], [-99.085, 19.43], [-99.088, 19.36]], rank: 3 }
			]
		}
	}
};
