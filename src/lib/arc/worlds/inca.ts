import type { World } from './index';

const W = (title: string) => `Wikipedia: ${title}`;

export const world: World = {
	title: 'The altar of the Temple of the Sun, drawn by Santa Cruz Pachacuti Yamqui',
	caption:
		'An Andean noble drew this about 1613, under Spanish rule, as the plan of the wall above the altar in Cusco\u2019s Temple of the Sun: the maker at the top as an oval, sun and moon, morning and evening stars, and below them the earth, the sea, a rainbow and a first man and woman. The map follows Viracocha from Lake Titicaca to the sea, the Ayar into Cusco, and the empire to its fall.',
	image: {
		src: '/arc/worlds/inca.webp',
		alt: 'A pen drawing in a gabled frame filled with labelled symbols: an oval at the top, a sun and a moon either side, stars, a lightning bolt, a rainbow, a tree, a lake, and a man and a woman at the bottom, with notes in Quechua and Spanish.',
		credit: 'Juan de Santa Cruz Pachacuti Yamqui Salcamaygua, Relaci\u00f3n de antig\u00fcedades deste reyno del Pir\u00fa, a colonial-era drawing (Biblioteca Nacional de Espa\u00f1a); from the 1879 edition by Marcos Jim\u00e9nez de la Espada, via Wikimedia Commons',
		made: 'about 1613'
	},
	geo: {
		box: [-82.0, -19.0, -63.0, 1.0],
		period: 'The main Inca roads are drawn roughly, along the mountains and down the coast; Lima did not exist until the Spaniards founded it in 1535.',
		places: [
			// The lake of the beginning
			{ name: 'Lake Titicaca', lon: -69.325, lat: -15.825, kind: 'nature', rank: 1, t: 0.3, src: W('Lake Titicaca'), note: 'The high lake Viracocha rises from; in another telling Manco C\u00e1pac and Mama Ocllo come out of it.' },
			{ name: 'Island of the Sun', lon: -69.1764, lat: -16.0206, kind: 'holy', rank: 1, t: 2.4, src: W('Isla del Sol'), note: 'The rock the sun rose from, a great shrine of the Incas.' },
			{ name: 'Island of the Moon', lon: -69.0708, lat: -16.0403, kind: 'holy', rank: 3, t: 2.4, src: W('Isla de la Luna'), note: 'Where the moon rose, with a house of chosen women.' },
			{ name: 'Copacabana', lon: -69.0833, lat: -16.1667, kind: 'town', rank: 3, src: W('Copacabana, Bolivia'), note: 'The town on the lakeshore where pilgrims gathered before crossing to the islands.' },
			{ name: 'Tiwanaku', lon: -68.6733, lat: -16.5547, kind: 'ruin', rank: 1, t: 3.3, src: W('Tiwanaku'), note: 'The ruined city of an older people, where Viracocha shaped and painted the nations.' },
			{ name: 'Cacha (Raqchi)', lon: -71.3667, lat: -14.175, kind: 'holy', rank: 2, t: 4.3, src: W('Raqch\u2019i'), note: 'Where the people attacked Viracocha and he rained fire; the Incas built him a great temple there.' },
			{ name: 'Puerto Viejo', lon: -80.4553, lat: -1.0561, kind: 'port', rank: 2, t: 4.95, uncertain: true, src: W('Portoviejo'), note: 'On the coast near Manta, where Viracocha walked out over the sea; the old Spanish town of Puerto Viejo is now Portoviejo.' },
			{ name: 'Manta', lon: -80.7162, lat: -0.95, kind: 'port', rank: 3, t: 4.95, src: W('Manta, Ecuador'), note: 'The shore the tellers name for Viracocha\u2019s going.' },

			// Cusco and its valley
			{ name: 'Pacaritambo', lon: -71.958, lat: -13.778, kind: 'holy', rank: 1, t: 5.1, uncertain: true, src: 'Wikipedia: Paqariq Tampu (position from the village, approximate)', note: 'The cave of Tambo Toco, the Incas\u2019 place of origin; the hill of Puma Orco near the village is the usual claim.' },
			{ name: 'Huanacauri', lon: -71.9056, lat: -13.5944, kind: 'holy', rank: 2, t: 5.7, src: W('Wanakawri (Cusco)'), note: 'The hill where Ayar Uchu turned to stone; one of the holiest shrines of Cusco.' },
			{ name: 'Cusco', lon: -71.9786, lat: -13.5169, kind: 'capital', rank: 1, t: 6.6, src: W('Cusco'), note: 'Where the golden staff sank: the Inca capital, the navel of the world.' },
			{ name: 'Temple of the Sun', lon: -71.9756, lat: -13.52, kind: 'holy', rank: 2, t: 9.3, src: W('Coricancha'), note: 'The Coricancha, walled with gold; its stone walls now carry the church of Santo Domingo.' },
			{ name: 'Sacsayhuam\u00e1n', lon: -71.9822, lat: -13.5078, kind: 'fortress', rank: 2, t: 11.7, src: W('Sacsayhuam\u00e1n'), note: 'The great walled hill over Cusco, fought for in Manco Inca\u2019s siege of 1536.' },
			{ name: 'P\u00edsac', lon: -71.8578, lat: -13.4242, kind: 'site', rank: 3, t: 9.4, src: W('P\u00edsac'), note: 'A royal estate of terraces and temples over the Sacred Valley, linked to Pachacuti.' },
			{ name: 'Chinchero', lon: -72.0478, lat: -13.3911, kind: 'site', rank: 3, t: 9.6, src: W('Chinchero District'), note: 'The country estate of Topa Inca.' },
			{ name: 'Ollantaytambo', lon: -72.2633, lat: -13.2581, kind: 'fortress', rank: 3, t: 11.7, src: W('Ollantaytambo'), note: 'Manco Inca floods the plain and drives back a Spanish attack, 1537.' },
			{ name: 'Machu Picchu', lon: -72.5456, lat: -13.1633, kind: 'site', rank: 2, t: 9.4, src: W('Machu Picchu'), note: 'A royal estate built for Pachacuti on a ridge above the Urubamba.' },
			{ name: 'Ausangate', lon: -71.2311, lat: -13.7886, kind: 'nature', rank: 3, src: W('Ausangate'), note: 'The great snow peak and mountain lord south-east of Cusco.' },

			// The Chanka war and the last Incas
			{ name: 'Andahuaylas', lon: -73.3833, lat: -13.6575, kind: 'realm', rank: 2, t: 8.25, src: W('Andahuaylas'), note: 'Home of the Chanka, who marched on Cusco.' },
			{ name: 'Vilcashuam\u00e1n', lon: -73.954, lat: -13.6531, kind: 'town', rank: 3, t: 9.5, src: W('Vilcashuam\u00e1n'), note: 'An Inca provincial centre built in the conquered Chanka lands, with a temple of the Sun.' },
			{ name: 'Vitcos', lon: -72.9319, lat: -13.0983, kind: 'fortress', rank: 3, t: 11.85, src: W('Vitcos'), note: 'Manco Inca\u2019s palace in exile, where he was murdered in 1544.' },
			{ name: 'Vilcabamba', lon: -73.203, lat: -12.904, kind: 'capital', rank: 2, t: 11.9, src: W('Vilcabamba, Peru'), note: 'The jungle refuge where the last Incas held out until 1572.' },
			{ name: 'Choquequirao', lon: -72.8739, lat: -13.3928, kind: 'site', rank: 3, src: W('Choquequirao'), note: 'A royal estate above the Apur\u00edmac gorge, on the way into the Vilcabamba hills.' },
			{ name: 'Puquio', lon: -74.1241, lat: -14.6939, kind: 'village', rank: 2, t: 12.5, src: W('Puquio'), note: 'The Andean town where the tale of Inkarr\u00ed, the Inca\u2019s head growing back its body, was written down in 1956.' },

			// The empire
			{ name: 'Pachacamac', lon: -76.9003, lat: -12.2567, kind: 'holy', rank: 2, t: 11.3, src: W('Pachacamac'), note: 'The great oracle of the coast, older than the Incas; looted by Hernando Pizarro in 1533.' },
			{ name: 'Pariacaca', lon: -75.9917, lat: -11.9917, kind: 'nature', rank: 3, src: W('Pariacaca'), note: 'The snow mountain who is the hero god of the Huarochir\u00ed tellings.' },
			{ name: 'Huarochir\u00ed', lon: -76.235, lat: -12.1364, kind: 'village', rank: 3, src: 'Wikipedia (es): Huarochir\u00ed', note: 'The highland province whose myths fill the only long Quechua book of them.' },
			{ name: 'Tambo Colorado', lon: -75.8292, lat: -13.7053, kind: 'site', rank: 3, src: W('Tambo Colorado'), note: 'A painted adobe way station where the coast road met the road to the mountains.' },
			{ name: 'Huaytar\u00e1', lon: -75.3531, lat: -13.6044, kind: 'holy', rank: 3, src: W('Huaytar\u00e1'), note: 'An Inca temple whose stone walls now hold up a church.' },
			{ name: 'Hatun Xauxa', lon: -75.4839, lat: -11.7958, kind: 'town', rank: 3, t: 11.3, src: 'Wikipedia (es): Hatun Xauxa', note: 'A great valley centre on the royal road, where the Spaniards set up their first capital.' },
			{ name: 'Hu\u00e1nuco Pampa', lon: -76.8158, lat: -9.8742, kind: 'town', rank: 3, t: 9.6, src: W('Hu\u00e1nuco Pampa'), note: 'An Inca city built from nothing on a high plain, with hundreds of storehouses.' },
			{ name: 'Chan Chan', lon: -79.0744, lat: -8.1058, kind: 'ruin', rank: 3, t: 9.6, src: W('Chan Chan'), note: 'The vast adobe capital of the Chim\u00fa, conquered by Topa Inca.' },
			{ name: 'Cajamarca', lon: -78.5175, lat: -7.1575, kind: 'battle', rank: 1, t: 11.1, src: W('Cajamarca'), note: 'Where Pizarro seized Atahualpa on 16 November 1532 and held him for a room of gold.' },
			{ name: 'Tumbes', lon: -80.4597, lat: -3.5708, kind: 'port', rank: 2, t: 11.0, src: W('Tumbes, Peru'), note: 'The coast town where the Spaniards came ashore.' },
			{ name: 'Tumipampa', lon: -79.0045, lat: -2.8974, kind: 'city', rank: 3, t: 10.2, src: W('Cuenca, Ecuador'), note: 'Huayna C\u00e1pac\u2019s northern capital, now Cuenca.' },
			{ name: 'Ingapirca', lon: -78.8719, lat: -2.5486, kind: 'holy', rank: 3, src: W('Ingapirca'), note: 'The largest Inca temple in Ecuador, with a curved wall of fitted stone.' },
			{ name: 'Quito', lon: -78.5125, lat: -0.22, kind: 'city', rank: 2, t: 10.1, src: W('Quito'), note: 'The northern city where Atahualpa held the army.' },
			{ name: 'Lima', lon: -77.0375, lat: -12.06, kind: 'port', rank: 3, t: 11.8, src: W('Lima'), note: 'The City of the Kings, founded by Pizarro on the coast in 1535 as the new capital.' },
			{ name: 'Samaipata', lon: -63.819, lat: -18.1784, kind: 'holy', rank: 3, src: W('El Fuerte de Samaipata'), note: 'A carved rock shrine and fort on the far south-eastern edge of the empire.' },
			{ name: 'Inkallajta', lon: -65.4158, lat: -17.605, kind: 'fortress', rank: 3, src: W('Inkallaqta'), note: 'A walled Inca stronghold guarding the eastern frontier.' }
		],
		regions: [
			{ name: 'Chinchaysuyu', lon: -78.0, lat: -6.0 },
			{ name: 'Antisuyu', lon: -70.5, lat: -11.5 },
			{ name: 'Collasuyu', lon: -66.8, lat: -17.4 },
			{ name: 'Cuntisuyu', lon: -73.8, lat: -15.6 },
			{ name: 'Amazon forest', lon: -73.0, lat: -5.0 },
			{ name: 'Altiplano', lon: -68.0, lat: -18.2 }
		],
		routes: [
			{ name: 'Viracocha\u2019s walk', points: [[-69.1764, -16.0206], [-68.6733, -16.5547], [-70.0, -15.5], [-71.3667, -14.175], [-71.9786, -13.5169], [-74.2, -13.2], [-77.5, -9.5], [-79.5, -4.0], [-80.4553, -1.0561]], note: 'From the lake by Tiwanaku and Cacha to Cusco, then north along the mountains to the sea.' },
			{ name: 'The Ayar journey', points: [[-71.958, -13.778], [-71.9056, -13.5944], [-71.9786, -13.5169]], note: 'From the cave at Pacaritambo by Huanacauri into the valley of Cusco.' },
			{ name: 'Pizarro\u2019s march, 1532\u20131533', points: [[-80.4597, -3.5708], [-80.1, -5.2], [-79.4, -6.5], [-78.5175, -7.1575], [-76.8158, -9.8742], [-75.4839, -11.7958], [-73.954, -13.6531], [-71.9786, -13.5169]], note: 'From Tumbes up to Cajamarca, then south along the royal road to Cusco.' }
		],
		features: {
			water: [
				{ name: 'Pacific Ocean', kind: 'ocean', at: [-79.8, -13.0], rank: 1 },
				{ name: 'Lake Titicaca', kind: 'lake', at: [-69.6, -15.6], rank: 1 },
				{ name: 'Lake Poop\u00f3', kind: 'lake', at: [-67.08, -18.55], rank: 3 },
				{ name: 'Gulf of Guayaquil', kind: 'gulf', at: [-80.6, -2.9], rank: 2 },
				{ name: 'Urubamba', kind: 'river', at: [-72.35, -12.6], angle: -60, rank: 3 },
				{ name: 'Apur\u00edmac', kind: 'river', at: [-73.2, -13.9], angle: -50, rank: 3 },
				{ name: 'Mara\u00f1\u00f3n', kind: 'river', at: [-77.9, -6.5], angle: -60, rank: 3 }
			],
			ranges: [
				{ name: 'Andes', points: [[-78.6, 0.5], [-78.9, -2.5], [-79.2, -5.0], [-77.8, -8.5], [-76.0, -11.5], [-73.5, -14.0], [-70.5, -16.5], [-68.5, -18.8]], rank: 1 },
				{ name: 'Cordillera Blanca', points: [[-77.75, -8.7], [-77.5, -9.2], [-77.25, -9.7]], rank: 3 },
				{ name: 'Cordillera Vilcabamba', points: [[-73.3, -12.95], [-72.95, -13.25], [-72.6, -13.4]], rank: 3 },
				{ name: 'Cordillera Vilcanota', points: [[-71.6, -13.65], [-71.25, -13.8], [-70.9, -14.1]], rank: 3 },
				{ name: 'Cordillera Real', points: [[-68.75, -15.6], [-68.3, -16.1], [-67.9, -16.6]], rank: 3 }
			],
			lines: [
				{ name: 'The royal road of the mountains', kind: 'road', points: [[-78.5125, -0.22], [-78.8719, -2.5486], [-79.0045, -2.8974], [-79.4, -5.0], [-78.5175, -7.1575], [-76.8158, -9.8742], [-75.4839, -11.7958], [-73.954, -13.6531], [-73.3833, -13.6575], [-71.9786, -13.5169], [-71.3667, -14.175], [-70.0, -15.5], [-69.0833, -16.1667], [-68.6733, -16.5547], [-67.5, -18.0]], rank: 2 },
				{ name: 'The coast road', kind: 'road', points: [[-80.4597, -3.5708], [-80.6, -5.2], [-79.8, -6.9], [-79.0744, -8.1058], [-78.2, -9.9], [-77.0375, -12.06], [-76.9003, -12.2567], [-76.2, -13.3], [-75.8292, -13.7053]], rank: 3 },
				{ name: 'Road to the coast', kind: 'road', points: [[-75.8292, -13.7053], [-75.3531, -13.6044], [-73.954, -13.6531]], rank: 3 }
			]
		}
	}
};
