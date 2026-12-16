// The paper's sections, in running order. The editor files every story under one of these.

export const SECTIONS = [
	{ key: 'orbis', latin: 'Orbis Terrārum', english: 'The world', brief: 'Major news that belongs to no single region below, and everywhere not listed (India, Africa, the Americas beyond Rome, Southeast Asia).' },
	{ key: 'roma', latin: 'Rōma', english: 'The Empire', brief: 'Rome itself: American politics, courts, the army at home, the themes and cities of the empire.' },
	{ key: 'serica', latin: 'Sērica', english: 'Sērica and Liuqiu', brief: 'China, Taiwan and Hong Kong.' },
	{ key: 'corea', latin: 'Corēa', english: 'Silla and Goguryeo', brief: 'South and North Korea.' },
	{ key: 'yamato', latin: 'Yamato', english: 'Yamato', brief: 'Japan.' },
	{ key: 'persis', latin: 'Persis', english: 'Persia and the East', brief: 'Iran, Iraq, Israel and Gaza, the Gulf, Syria, Lebanon, Turkey, and wars there.' },
	{ key: 'scythia', latin: 'Scythia', english: 'The Huns and the Antes', brief: 'Russia, Ukraine and the war between them, and the steppe.' },
	{ key: 'occidens', latin: 'Occidēns', english: 'The West', brief: 'Europe: Britain, the Franks, the Lombards, the Visigoths, the Concord and the Foederati.' },
	{ key: 'ignis', latin: 'Ignis Graecus', english: 'Greek fire and the automata', brief: 'Chips, AI, technology companies, science and the heavens.' },
	{ key: 'argentarii', latin: 'Argentāriī', english: 'Money and trade', brief: 'Markets, the economy, trade, tariffs and companies outside technology.' },
	{ key: 'hippodromus', latin: 'Hippodromus', english: 'The games', brief: 'Sport, film, music and the theatre.' }
];

export const SECTION_KEYS = SECTIONS.map((s) => s.key);
export const sectionOf = (key) => SECTIONS.find((s) => s.key === key) ?? SECTIONS[0];
