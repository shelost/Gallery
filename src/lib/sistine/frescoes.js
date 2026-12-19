// The Sistine Chapel catalogue: one record per fresco (or per group of
// figures), in the order painted. The article, the Blender build and the
// three.js viewer all read from this file, so it is plain ES module
// JavaScript with no $lib or Svelte imports.
//
// Surface conventions
// - kind 'wall' | 'lunette': u and v are metres. On walls 'n' and 's', u is
//   the distance from the altar wall (0..40.9). On walls 'altar' and
//   'entrance', u is the distance from the south wall (0..13.4). v is the
//   height above the floor.
// - kind 'vault' | 'spandrel' | 'pendentive': u, v are 0..1 on the unrolled
//   vault. u runs from the south springing line (0) over the crown (0.5) to
//   the north springing (1); v runs from the altar wall (0) to the entrance
//   wall (1). wall is null. The same numbers crop a whole-ceiling photograph.
// - An ignudi record carries `frames`: the id of the small Genesis scene it
//   surrounds. Its rectangle contains that scene's rectangle; draw the scene
//   on top (or cut the hole). No other surfaces overlap within an era.
//
// Frame for `view` (glTF, Y up, metres): origin at floor centre; x across
// (-6.7 south .. 6.7 north); z along (altar -20.45 .. entrance 20.45).
//
// Heights of the wall tiers are a reading, not a survey: see the notes at
// LAYOUT below.

export const ERAS = [1483, 1512, 1541];

export const CYCLES = {
	moses: {
		label: 'Life of Moses',
		blurb:
			'Six panels on the south wall, painted in 1481-82 by the team Sixtus IV brought from Florence and Umbria. Each answers a Christ panel across the room.'
	},
	christ: {
		label: 'Life of Christ',
		blurb:
			'Six panels on the north wall, the New Testament half of the 1481-82 programme. Read across the chapel, each fulfils the Moses scene it faces.'
	},
	popes: {
		label: 'Gallery of popes',
		blurb:
			'Early popes standing in painted niches between the windows, painted with the wall cycles in 1481-82 to show the unbroken succession from Peter.'
	},
	genesis: {
		label: 'Genesis',
		blurb:
			"The nine scenes down the spine of Michelangelo's ceiling, from the separation of light and dark to the drunkenness of Noah, painted 1508-12."
	},
	seers: {
		label: 'Prophets and sibyls',
		blurb:
			'Seven Hebrew prophets and five pagan sibyls on painted thrones around the ceiling: the voices said to have foretold the coming of Christ.'
	},
	pendentives: {
		label: 'Corner pendentives',
		blurb:
			'Four deliverances of Israel in the curved corners of the vault: David, Judith, the brazen serpent and the fall of Haman.'
	},
	ancestors: {
		label: 'Ancestors of Christ',
		blurb:
			"The generations from Abraham to Joseph in Matthew's gospel, as quiet family groups in the lunettes over the windows and the triangular spandrels above them."
	},
	ignudi: {
		label: 'Ignudi',
		blurb:
			'Twenty seated nude youths at the corners of the five smaller Genesis scenes, holding oak garlands and the ribbons of ten painted bronze medallions.'
	},
	judgment: {
		label: 'Last Judgment',
		blurb:
			'Michelangelo returned in 1536 and covered the whole altar wall with the end of time. Unveiled in 1541.'
	},
	lost: {
		label: 'Lost and repainted',
		blurb:
			"What the chapel no longer shows: Piermatteo d'Amelia's starry vault, Perugino's altar wall, and the two entrance-wall panels destroyed when the door's architrave fell in 1522 and painted again."
	}
};

export const ARTISTS = {
	perugino: { name: 'Pietro Perugino', lived: 'c. 1450-1523' },
	botticelli: { name: 'Sandro Botticelli', lived: 'c. 1445-1510' },
	ghirlandaio: { name: 'Domenico Ghirlandaio', lived: '1448-1494' },
	rosselli: { name: 'Cosimo Rosselli', lived: '1439-1507' },
	signorelli: { name: 'Luca Signorelli', lived: 'c. 1450-1523' },
	'wall-team': {
		name: 'Perugino, Botticelli, Ghirlandaio, Rosselli and workshops',
		lived: 'active in the chapel 1481-82'
	},
	michelangelo: { name: 'Michelangelo Buonarroti', lived: '1475-1564' },
	piermatteo: { name: "Piermatteo d'Amelia", lived: 'c. 1445-c. 1508' },
	'van-den-broeck': { name: 'Hendrick van den Broeck', lived: 'c. 1530-1597' },
	'matteo-da-lecce': { name: 'Matteo da Lecce', lived: '1547-c. 1616' }
};

// ---------------------------------------------------------------------------
// LAYOUT. Values are tagged RECORD (published), READING (interpreted from
// plans and photographs) or INVENTION (chosen to make the model work).
//
// RECORD  chapel 40.9 x 13.4 m, 20.7 m to the crown; six windows down each
//         long wall, two at each end.
// RECORD  panel sizes (Vatican Museums / Wikipedia catalogue entries), e.g.
//         Journey of Moses 350 x 572 cm; Last Judgment 13.7 x 12.2 m.
// READING six equal bays per long wall, panels centred in each bay.
// READING tiers: painted curtains 0-5.5 m; narrative panels hang from a
//         frieze at 9.1 m; popes and windows 9.6-13.4 m; lunettes 13.6-16.4 m.
// READING lunettes 5.8 m wide on the long walls, 5.2 m on the entrance wall.
// READING Last Judgment from 3.3 to 17.0 m above the floor.
// READING vault: seers over the five piers of each long wall, spandrels over
//         windows 2-5, pendentives over the corner bays, large Genesis
//         fields over windows 2-5 and small ones over the piers.
// INVENTION exact u/v fractions on the unrolled vault.

const L = 40.9; // chapel length, m
const BAY = L / 6; // one window bay on a long wall
const FRIEZE = 9.1; // top of the narrative panels
const round = (x) => Math.round(x * 1000) / 1000;
const bayCentre = (j) => (j - 0.5) * BAY; // j = 1..6 from the altar
const clampZ = (z) => Math.max(-20.0, Math.min(20.0, z));
const zAt = (u) => clampZ(round(-20.45 + u)); // metres from the altar wall to z

/** A narrative panel in bay j (1..6 from the altar), w x h metres. */
function panel(wall, j, w, h) {
	const c = bayCentre(j);
	return {
		surface: {
			kind: 'wall',
			wall,
			u0: round(c - w / 2),
			u1: round(c + w / 2),
			v0: round(FRIEZE - h),
			v1: FRIEZE
		},
		view: { x: wall === 's' ? 2.0 : -2.0, y: 1.6, z: zAt(c) }
	};
}

/** The popes' band on a wall. */
function popesBand(wall) {
	const len = wall === 'entrance' ? 13.4 : L;
	return {
		surface: {
			kind: 'wall',
			wall,
			u0: 0.3,
			u1: round(len - 0.3),
			v0: 9.6,
			v1: 13.4
		},
		view:
			wall === 'entrance'
				? { x: 0, y: 1.6, z: 4.0 }
				: { x: wall === 's' ? 3.0 : -3.0, y: 1.6, z: 0 }
	};
}

/** A lunette over window j (1..6 from the altar) on a long wall. */
function lunette(wall, j) {
	const c = bayCentre(j);
	return {
		surface: {
			kind: 'lunette',
			wall,
			u0: round(c - 2.9),
			u1: round(c + 2.9),
			v0: 13.6,
			v1: 16.4
		},
		view: { x: wall === 's' ? 3.0 : -3.0, y: 1.6, z: zAt(c) }
	};
}

/** A lunette on the entrance wall: side 's' or 'n' of the door. */
function entranceLunette(side) {
	const c = side === 's' ? 3.35 : 10.05;
	return {
		surface: {
			kind: 'lunette',
			wall: 'entrance',
			u0: round(c - 2.6),
			u1: round(c + 2.6),
			v0: 13.6,
			v1: 16.4
		},
		view: { x: side === 's' ? -2.5 : 2.5, y: 1.6, z: 12.0 }
	};
}


/** A point on the floor under vault position (u, v), pulled to the far side. */
function under(u, v, across = 0) {
	return { x: round(across), y: 1.6, z: clampZ(round(-20.45 + v * L)) };
}

function vaultRect(kind, u0, u1, v0, v1, across = 0) {
	return {
		surface: {
			kind,
			wall: null,
			u0: round(u0),
			u1: round(u1),
			v0: round(v0),
			v1: round(v1)
		},
		view: under((u0 + u1) / 2, (v0 + v1) / 2, across)
	};
}

// Where each field falls in the whole-ceiling photograph (ceiling.webp), measured
// on the image: v runs from the altar wall. The painted bays are not evenly
// spaced, so these are tables, not a formula. READING, to about 0.005.
const SMALL_V = { 1: [0.165, 0.215], 2: [0.335, 0.375], 3: [0.51, 0.548], 4: [0.665, 0.7], 5: [0.822, 0.858] };
const LARGE_V = { 2: [0.245, 0.31], 3: [0.405, 0.49], 4: [0.565, 0.625], 5: [0.735, 0.8] };
const IGNUDI_V = { 1: [0.125, 0.235], 2: [0.31, 0.4], 3: [0.49, 0.56], 4: [0.64, 0.71], 5: [0.8, 0.89] };
const smallScene = (k) => vaultRect('vault', 0.4, 0.59, ...SMALL_V[k]);
const largeScene = (j) => vaultRect('vault', 0.31, 0.68, ...LARGE_V[j]);
const ignudiAround = (k) => vaultRect('vault', 0.3, 0.7, ...IGNUDI_V[k]);
// South seers are seen best from the north side of the floor, and vice versa.
const seer = (side, k) =>
	side === 's'
		? vaultRect('vault', 0.04, 0.26, ...IGNUDI_V[k], 2.5)
		: vaultRect('vault', 0.74, 0.96, ...IGNUDI_V[k], -2.5);
// The spandrels fill the gaps between the seers' thrones, over the windows.
const SPANDREL_V = { 2: [0.237, 0.308], 3: [0.402, 0.488], 4: [0.562, 0.638], 5: [0.712, 0.798] };
const spandrel = (side, j) =>
	side === 's'
		? vaultRect('spandrel', 0.0, 0.2, ...SPANDREL_V[j], 3.0)
		: vaultRect('spandrel', 0.8, 1.0, ...SPANDREL_V[j], -3.0);
const pendentive = (end, side) => {
	const [v0, v1] = end === 'altar' ? [0, 0.115] : [0.89, 1];
	const [u0, u1] = side === 's' ? [0, 0.3] : [0.7, 1];
	const r = vaultRect('pendentive', u0, u1, v0, v1, side === 's' ? 2.5 : -2.5);
	r.view.z = end === 'altar' ? -14.0 : 14.0;
	return r;
};

// ---------------------------------------------------------------------------
// Image credits, as Wikimedia Commons states them for each file.
// CREDITS_START
const CREDITS = {
	'File:Michelangelo - Sistine chapel ceiling - bay 9.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Sistine Chapel - Ignudo above Cumaean Sibyl - restored.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Pietro Perugino cat13d.jpg': {
		author: 'Pietro Perugino',
		licence: 'Public domain'
	},
	'File:Pietro Perugino - Baptism of Christ - Sistine Chapel - cat13a.jpg': {
		author: 'Pietro Perugino',
		licence: 'Public domain'
	},
	'File:Eventos de la vida de Moisés (Sandro Botticelli).jpg': {
		author: 'Sandro Botticelli',
		licence: 'Public domain'
	},
	'File:05 Tentaciones de Cristo (Botticelli).jpg': {
		author: 'Sandro Botticelli',
		licence: 'Public domain'
	},
	'File:Cosimo Rosselli Attraversamento del Mar Rosso.jpg': {
		author: "Cosimo Rosselli's workshop, attributed to Biagio d'Antonio",
		licence: 'Public domain'
	},
	'File:Domenico Ghirlandaio - Llamada a los primeros apóstoles (Capilla Sixtina, Roma, 1481-82).jpg':
		{ author: 'Domenico Ghirlandaio', licence: 'Public domain' },
	'File:Cosimo Rosselli le Tavole della Legge.jpg': {
		author: 'Cosimo Rosselli',
		licence: 'Public domain'
	},
	'File:Cosimo Rosselli Sermone della Montagna.jpg': {
		author: 'Piero di Cosimo / Cosimo Rosselli',
		licence: 'Public domain'
	},
	'File:Botticcelli, Sandro - The Punishment of Korah and the Stoning of Moses and Aaron - 1481-82.jpg':
		{ author: 'Sandro Botticelli', licence: 'Public domain' },
	'File:Entrega de las llaves a San Pedro (Perugino).jpg': {
		author: 'Pietro Perugino',
		licence: 'Public domain'
	},
	"File:Signorelli, Luca - Moses's Testament and Death - 1481-82.jpg": {
		author: 'Luca Signorelli',
		licence: 'Public domain'
	},
	'File:Cosimo Rosselli Ultima cena.jpg': {
		author: 'Cosimo Rosselli',
		licence: 'Public domain'
	},
	'File:Pietro Perugino cat13c.jpg': {
		author: 'Pietro Perugino',
		licence: 'Public domain'
	},
	'File:Pietro Perugino cat13b.jpg': {
		author: 'Pietro Perugino',
		licence: 'Public domain'
	},
	'File:Sandro Botticelli - Sixte II.jpg': {
		author: 'Sandro Botticelli',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 031.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 021.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 029.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo - Delphic Sibyl.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 020.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Vaticano 2011 (127).JPG': {
		author: 'Michelangelo; photograph by Jorge Valenzuela A',
		licence: 'CC BY-SA 3.0'
	},
	'File:Michelangelo Buonarroti 033.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 028.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Sistine Chapel fresco of an Ignudo right of Isaiah - Michelangelo.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 038.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 025.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:SistineChapelCeiling Michelangelo FallAndExpulsion.jpg': {
		author: 'Michelangelo; photograph by JelbertWalker',
		licence: 'CC BY-SA 4.0'
	},
	'File:Michelangelo, Creation of Eve 00.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Ezekiel by Michelangelo, restored - large.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	"File:'Cumaean Sibyl Sistine Chapel ceiling' by Michelangelo JBU35.jpg": {
		author: 'Michelangelo; photograph by Jörg Bittner Unna',
		licence: 'CC BY 3.0'
	},
	'File:Michelangelo - Creation of Adam (cropped).jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo, Separation of the Earth from the Waters 00.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 036.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 026.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Ignudo 01.jpg': { author: 'Michelangelo', licence: 'Public domain' },
	'File:Michelangelo - Creation of Sun Moon and Planets.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo, Separation of Light from Darkness 00.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Пророк Иеремия, Микеланжело Буонаротти.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 035.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Ignudo 04.jpg': { author: 'Michelangelo', licence: 'Public domain' },
	'File:Michelangelo Buonarroti 030.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 034.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo Buonarroti 024.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo, antenati di cristo, 01.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo, antenati di cristo, 02.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo, antenati di cristo, 03.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo, antenati di cristo, 04.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo, antenati di cristo, 05.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo, antenati di cristo, 06.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo, antenati di cristo, 07.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Jesse Spandrel.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo - Sistine Chapel - Lunette Eleazar and Mathan - WGA.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Jacob - Joseph.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Achim ed Eliud.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Asor und Zadoch (Michelangelo).jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Zorobabel a.jpg': { author: 'Michelangelo', licence: 'Public domain' },
	'File:Josiah-Jechoniah-Sheatiel.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Uzziah - Jotham - Ahaz.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo - Sistine Chapel ceiling - Lunette "Hezekiah - Manasseh - Amon".jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Rehoboam - Abijah.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Michelangelo - Sistine Chapel ceiling - Lunette "Asa - Jehoshaphat - Joram".jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Salmon - Boaz - Obed.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Jesse - David - Solomon.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Aminadab a.jpg': { author: 'Michelangelo', licence: 'Public domain' },
	'File:Michelangelo Sistine Chapel ceiling - Naason restored.jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	'File:Last Judgement (Michelangelo).jpg': {
		author: 'Michelangelo',
		licence: 'Public domain'
	},
	"File:Cappella sistina, ricostruzione dell'interno prima degli interventi di Michelangelo, stampa del XIX secolo.jpg":
		{
			author: 'G. Tognetti, nineteenth-century engraving',
			licence: 'Public domain'
		},
	'File:Assumption of Mary perugino drawing.jpg': {
		author: "Unknown artist of Pinturicchio's circle (Albertina, Vienna)",
		licence: 'Public domain'
	},
	'File:Hendrick van den Broeck - The resurrection of Christ.jpg': {
		author: 'Hendrick van den Broeck',
		licence: 'Public domain'
	},
	'File:Matteo da Lecce - Disputa junto al cuerpo de Moisés (Capilla Sixtina, Roma, 1572-85).jpg': {
		author: "Matteo Perez d'Aleccio",
		licence: 'Public domain'
	}
};
// CREDITS_END

function rec(r) {
	return {
		reconstruction: false,
		until: null,
		...r,
		image: `/sistine/frescoes/${r.id}.webp`,
		credit: r.commons ? (CREDITS[r.commons] ?? null) : (r.credit ?? null)
	};
}

// RECORDS_START
const WALLS_1481 = [
	// South wall, Life of Moses, and north wall, Life of Christ, bay by bay
	// from the altar. The panels were painted between the summer of 1481 and
	// the spring of 1482; the exact sequence is not documented, so they are
	// listed by bay, each Moses scene followed by the Christ scene it faces.
	{
		id: 'perugino-journey-of-moses',
		title: "Moses's Journey into Egypt and the Circumcision of his Son",
		artist: 'perugino',
		date: '1481-82',
		cycle: 'moses',
		from: 1483,
		label: 'Moses Journey',
		where: 'South wall, first bay from the altar',
		...panel('s', 1, 5.72, 3.5),
		shows:
			'Moses, in a yellow robe and green cloak, takes leave of his father-in-law Jethro on the left and sets out for Egypt with his wife Zipporah, their sons and the household. In the centre an angel with drawn sword blocks his path, and on the right Zipporah circumcises their younger son while the family looks on. Behind them a wide Umbrian valley opens with feathery trees and a lake.',
		reading:
			'This is the first surviving scene of the Moses cycle; the one before it, the Finding of Moses, was on the altar wall and was destroyed in 1536. Its partner across the room is the Baptism of Christ. The frieze inscriptions make the pairing explicit: circumcision is the sign of the old covenant given through Moses, baptism the sign of the new given by Christ, so the two panels open the two laws side by side.',
		making:
			'Perugino led this panel with his workshop; Pinturicchio, who worked with him on the altar wall and the Baptism, is usually credited with a share of the figures and landscape, though how much is argued. Perugino was the senior painter in the chapel and probably set the common horizon line, figure scale and framing that the other teams followed. The walls were cleaned between the late 1990s and 1999, after the ceiling and Last Judgment.',
		commons: 'File:Pietro Perugino cat13d.jpg'
	},
	{
		id: 'perugino-baptism-of-christ',
		title: 'The Baptism of Christ',
		artist: 'perugino',
		date: '1481-82',
		cycle: 'christ',
		from: 1483,
		label: 'Baptism',
		where: 'North wall, first bay from the altar',
		...panel('n', 1, 5.4, 3.35),
		shows:
			'Christ stands in the Jordan while John the Baptist pours water over his head; above them God the Father appears in a ring of angels, with the dove of the Spirit below. Groups of onlookers in fifteenth-century dress fill the banks, and in the middle distance two smaller scenes show John preaching and Christ preaching, set against a hilly landscape with a city on the right.',
		reading:
			"It faces the Journey of Moses: the new rite of baptism answers the old rite of circumcision. Because the Nativity before it was lost to the Last Judgment, the Baptism is now the first scene of Christ's public life on the wall. The strict symmetry around the vertical of Father, dove and Son gives the cycle a calm, ceremonial opening that the more crowded panels further down the wall depart from.",
		making:
			"The frame carries Perugino's signature, a rarity in the chapel and a sign of his standing with Sixtus IV. Pinturicchio is again credited with assistance. The panel is somewhat smaller than its neighbours, about 3.35 by 5.4 metres, and its colours, especially the blues and greens, were recovered in the cleaning of the walls completed in 1999.",
		commons: 'File:Pietro Perugino - Baptism of Christ - Sistine Chapel - cat13a.jpg'
	},
	{
		id: 'botticelli-temptations-of-moses',
		title: 'The Trials of Moses',
		artist: 'botticelli',
		date: '1481-82',
		cycle: 'moses',
		from: 1483,
		label: 'Moses Trials',
		where: 'South wall, second bay from the altar',
		...panel('s', 2, 5.58, 3.48),
		shows:
			"Several episodes from Moses's youth run around the panel. On the right he kills the Egyptian who struck a Hebrew and flees; in the centre he drives off the shepherds at the well and draws water for Jethro's daughters, including Zipporah, her long hair over her shoulder; at top left he removes his sandals before the burning bush; at lower left he leads the Israelites out of Egypt.",
		reading:
			'The frieze calls it the temptation of Moses, the giver of the written law, and it faces the Temptations of Christ, the giver of the gospel law, also by Botticelli. Killing the Egyptian was read as a figure of Christ overcoming the devil. Botticelli lets the stories circle the central well rather than run left to right, so the eye has to travel around the field as Moses travels through his trials.',
		making:
			'Botticelli had his workshop with him in Rome and divided the figures among assistants; the daughters of Jethro and the head of Zipporah are generally given to his own hand. He painted three narrative panels on the long walls, as Perugino did, and also a number of the popes above. The panel was cleaned with the other wall paintings in the 1990s.',
		commons: 'File:Eventos de la vida de Moisés (Sandro Botticelli).jpg'
	},
	{
		id: 'botticelli-temptations-of-christ',
		title: 'The Temptations of Christ',
		artist: 'botticelli',
		date: '1481-82',
		cycle: 'christ',
		from: 1483,
		label: 'Temptations',
		where: 'North wall, second bay from the altar',
		...panel('n', 2, 5.55, 3.45),
		shows:
			'The three temptations of Christ by the devil, disguised as a hermit, play out in the background: in the wilderness at left, on the pinnacle of the Temple at centre, and on a mountain at right, where the unmasked devil falls away. The foreground is given to a different subject: a Jewish high priest receiving the offering of a cleansed leper before a large church-like temple, with crowds on both sides.',
		reading:
			'It answers the Trials of Moses opposite. The foreground sacrifice, the rite Moses prescribed for a healed leper, has been read as Christ honouring the old law even as he founds the new, and the temple front is modelled on the hospital of Santo Spirito that Sixtus IV was rebuilding, a compliment to the patron. Oak trees, the emblem of the della Rovere family, recur through the landscape.',
		making:
			'Botticelli painted it with his workshop. The large foreground is unusual for the cycle, and some scholars think it was meant as a statement about the papacy and its charities as much as a gospel scene. Its many portrait heads have tempted identifications, few of them secure. It was cleaned in the restoration of the walls finished in 1999.',
		commons: 'File:05 Tentaciones de Cristo (Botticelli).jpg'
	},
	{
		id: 'rosselli-crossing-of-the-red-sea',
		title: 'The Crossing of the Red Sea',
		artist: 'rosselli',
		date: '1481-82',
		cycle: 'moses',
		from: 1483,
		label: 'Red Sea',
		where: 'South wall, third bay from the altar',
		...panel('s', 3, 5.72, 3.5),
		shows:
			"Pharaoh's army, horses and chariots, is swallowed by the waters on the right as the sea closes over them, while on the left the Israelites stand safe on the far shore. Miriam, Moses's sister, leads the women in a song of thanks, and Moses holds his staff over the water. A storm breaks over the Egyptian city in the background.",
		reading:
			"It faces Ghirlandaio's Calling of the First Apostles. The frieze titles speak of the gathering of the people who are to receive the law: Israel is gathered by its passage through the sea, the church by Christ's call to the fishermen by the sea of Galilee. Water and gathering tie the two panels together across the chapel.",
		making:
			"The attribution is disputed. The panel is given to Cosimo Rosselli's workshop, and many scholars name Biagio d'Antonio, a Florentine painter who worked with Rosselli, as its main author; others keep it with Rosselli, and Ghirlandaio and Piero di Cosimo have also been proposed for parts. It was cleaned with the rest of the walls in the 1990s.",
		commons: 'File:Cosimo Rosselli Attraversamento del Mar Rosso.jpg'
	},
	{
		id: 'ghirlandaio-calling-of-the-apostles',
		title: 'The Calling of the First Apostles',
		artist: 'ghirlandaio',
		date: '1481-82',
		cycle: 'christ',
		from: 1483,
		label: 'Calling Apostles',
		where: 'North wall, third bay from the altar',
		...panel('n', 3, 5.7, 3.49),
		shows:
			'In the foreground Peter and Andrew kneel before Christ, who blesses them; in the middle ground by the lake of Galilee Christ calls them from their boat, and further off he calls James and John from their father Zebedee. Two dense groups of spectators in contemporary Florentine dress stand at either side, watching the calling as if they were present.',
		reading:
			'It faces the Crossing of the Red Sea, and like it speaks of a people gathered: here the first members of the church. The prominence of Peter looks ahead to the Delivery of the Keys two bays down. The bystanders turn a gospel scene into a civic gathering, so that the Florentine colony in Rome appears as witnesses to the founding of the church.',
		making:
			"This is Domenico Ghirlandaio's only surviving panel in the chapel; his Resurrection on the entrance wall was destroyed and repainted in the 1570s. Several heads are believed to be portraits, and one has been identified with the Greek scholar John Argyropoulos, though the identifications are not documented. It was cleaned with the other wall paintings in the 1990s.",
		commons:
			'File:Domenico Ghirlandaio - Llamada a los primeros apóstoles (Capilla Sixtina, Roma, 1481-82).jpg'
	},
	{
		id: 'rosselli-descent-from-sinai',
		title: 'The Descent from Mount Sinai',
		artist: 'rosselli',
		date: '1481-82',
		cycle: 'moses',
		from: 1483,
		label: 'Mount Sinai',
		where: 'South wall, fourth bay from the altar',
		...panel('s', 4, 5.72, 3.5),
		shows:
			'Moses appears several times. On the summit he kneels to receive the tablets of the law; he comes down with Joshua and, at left, finds the Israelites dancing around the golden calf; he breaks the tablets in anger; idolaters are punished; and he returns with the second set of tablets. A crowd fills the lower half of the field.',
		reading:
			"The frieze calls it the promulgation of the written law, and it faces Rosselli's own Sermon on the Mount, the promulgation of the gospel law. The mountain in each panel is where the law is given. The golden calf adds the warning that the people turn away from the law even as it is given.",
		making:
			"Rosselli's workshop painted it; Piero di Cosimo, his pupil, is often credited with parts of the landscape. Rosselli's teams painted four narrative panels on the long walls, though the Crossing of the Red Sea is often given to Biagio d'Antonio, and his figures are stiffer than those of Botticelli or Perugino. The panel was cleaned with the rest of the walls in the 1990s.",
		commons: 'File:Cosimo Rosselli le Tavole della Legge.jpg'
	},
	{
		id: 'rosselli-sermon-on-the-mount',
		title: 'The Sermon on the Mount and the Healing of the Leper',
		artist: 'rosselli',
		date: '1481-82',
		cycle: 'christ',
		from: 1483,
		label: 'Sermon',
		where: 'North wall, fourth bay from the altar',
		...panel('n', 4, 5.7, 3.49),
		shows:
			'Christ stands on a low hill at the left preaching to a crowd seated and standing around him; on the right, having come down from the mountain, he heals a leper who kneels before him. A wide river landscape with hills and trees closes the background, and a group of apostles stands behind Christ.',
		reading:
			'It faces the Descent from Mount Sinai: the gospel law preached on a mountain answers the written law given on a mountain. The healing of the leper repeats the leper theme of the Temptations panel two bays back, where the old rite for a cleansed leper is performed; here Christ heals by his word.',
		making:
			"Cosimo Rosselli led the work; the delicate landscape is usually given to Piero di Cosimo, then in his early twenties. It is one of four panels on the long walls given to Rosselli's workshop, and it was cleaned with the rest of the walls in the restoration completed in 1999.",
		commons: 'File:Cosimo Rosselli Sermone della Montagna.jpg'
	},
	{
		id: 'botticelli-punishment-of-korah',
		title: 'The Punishment of Korah, Dathan and Abiram',
		artist: 'botticelli',
		date: '1481-82',
		cycle: 'moses',
		from: 1483,
		label: 'Korah',
		where: 'South wall, fifth bay from the altar',
		...panel('s', 5, 5.7, 3.49),
		shows:
			"The Levites who challenged the priesthood of Aaron are struck down in three episodes. On the right a crowd tries to stone Moses; at the centre, before the Arch of Constantine, the rebels swing their censers at an altar where Aaron stands in his tiara and Moses calls down punishment; on the left the earth opens and swallows them while Aaron's sons are spared.",
		reading:
			'It faces the Delivery of the Keys, and the two make the clearest political statement on the walls: those who rebel against the priesthood God appointed are destroyed, while Christ gives the keys to Peter. The arch carries a line from the Letter to the Hebrews, that no one takes this honour unless called by God as Aaron was. Under Sixtus IV, who faced a church council movement, the meaning was plain.',
		making:
			'Botticelli designed and largely painted it with his workshop. The Arch of Constantine is copied from the monument, one of several Roman buildings painted into the walls. Botticelli returned to Florence in 1482, soon after his panels were done. The panel was cleaned with the rest of the walls in the 1990s.',
		commons:
			'File:Botticcelli, Sandro - The Punishment of Korah and the Stoning of Moses and Aaron - 1481-82.jpg'
	},
	{
		id: 'perugino-delivery-of-the-keys',
		title: 'The Delivery of the Keys',
		artist: 'perugino',
		date: '1481-82',
		cycle: 'christ',
		from: 1483,
		label: 'Keys',
		where: 'North wall, fifth bay from the altar',
		...panel('n', 5, 5.5, 3.35),
		shows:
			'Christ hands a gold and a silver key to the kneeling Peter, flanked by the apostles and by men in contemporary dress, on a vast paved piazza laid out in perspective. In the middle ground two small scenes show the tribute money and the attempted stoning of Christ, and behind them stands a domed octagonal temple between two triumphal arches modelled on the Arch of Constantine.',
		reading:
			"It faces the Punishment of Korah: authority given by Christ to Peter answers the destruction of those who usurped Aaron's priesthood. The keys are the papacy's own emblem, so this is the chapel's statement of papal authority. The inscriptions on the arches compare Sixtus IV to Solomon, saying he consecrated this temple, poorer in wealth but greater in religion.",
		making:
			'It is the most admired of the wall panels and the most influential: its open piazza and central temple were taken up by Raphael in the Marriage of the Virgin. Perugino painted it with assistants; Luca Signorelli and Bartolomeo della Gatta have both been proposed for some of the bystanders. Some heads are thought to be portraits, perhaps including Perugino himself. Cleaned in the 1990s.',
		commons: 'File:Entrega de las llaves a San Pedro (Perugino).jpg'
	},
	{
		id: 'signorelli-testament-of-moses',
		title: 'The Testament and Death of Moses',
		artist: 'signorelli',
		date: '1481-82',
		cycle: 'moses',
		from: 1483,
		label: 'Moses Testament',
		where: 'South wall, sixth bay from the altar',
		...panel('s', 6, 5.72, 3.5),
		shows:
			'On the right Moses, seated, reads the law to the tribes beside the Ark of the Covenant, and a nude youth sits in the foreground. At the centre an angel shows him the promised land from a mountain, at top left he hands his staff to Joshua, and at far left the Israelites mourn over his body.',
		reading:
			"The frieze calls it the repetition of the written law by Moses, and it faces Rosselli's Last Supper, the repetition of the gospel law by Christ: each lawgiver's last testament to his followers before his death. It closes the Moses cycle on the long wall; the story finished on the entrance wall with the Dispute over the Body of Moses.",
		making:
			'It is given to Luca Signorelli with Bartolomeo della Gatta, though how the work was divided is debated and some scholars see more of della Gatta than of Signorelli. Signorelli was a younger hand brought in to complete the cycle, and he may also have painted the lost Dispute next to it. The panel was cleaned with the walls in the 1990s.',
		commons: "File:Signorelli, Luca - Moses's Testament and Death - 1481-82.jpg"
	},
	{
		id: 'rosselli-last-supper',
		title: 'The Last Supper',
		artist: 'rosselli',
		date: '1481-82',
		cycle: 'christ',
		from: 1483,
		label: 'Last Supper',
		where: 'North wall, sixth bay from the altar',
		...panel('n', 6, 5.7, 3.49),
		shows:
			'Christ and the apostles sit at a horseshoe-shaped table in a panelled room, with Judas alone on the near side. Through three openings in the back wall the Passion continues: the Agony in the Garden, the Arrest, and the Crucifixion. A dog and a cat sit on the floor, and the room is picked out in gold.',
		reading:
			"It faces the Testament of Moses: Christ's last words to his disciples answer Moses's last reading of the law. It is the last Christ panel on the long wall, followed on the entrance wall by the Resurrection, so the window views of the Passion bridge the gap between supper and rising.",
		making:
			"Vasari tells that Rosselli, knowing his drawing was weaker than his rivals', loaded his panels with ultramarine and gold, and that Sixtus IV, who liked display, judged them the best. Whether or not the story is true, the gilding is lavish. Rosselli worked with his workshop, and the panel was cleaned with the rest of the walls in the 1990s.",
		commons: 'File:Cosimo Rosselli Ultima cena.jpg'
	}
];

const POPES = [
	{
		id: 'popes-south-wall',
		title: 'Popes on the south wall',
		artist: 'wall-team',
		date: '1481-82',
		cycle: 'popes',
		from: 1483,
		label: 'Popes',
		where: 'South wall, between the windows above the Moses panels',
		...popesBand('s'),
		shows:
			'Early popes stand in painted shell-headed niches in pairs beside the windows, in robes and tiaras, holding books or raising a hand in blessing. They are shown in three-quarter view, turning towards one another, so that each pair frames its window. The niches are painted in grey and gold to look like carved stone.',
		reading:
			'The series begins on the altar wall with Christ and Saint Peter and continues with the early martyr popes, alternating from one long wall to the other so that the succession zigzags down the chapel. Set above the two cycles, they carry the story of the law forward into the church: from Moses and Christ to the popes, and implicitly to Sixtus IV.',
		making:
			'The popes were painted with the wall cycles in 1481-82 by the same masters and their workshops. Several on both long walls are given to Botticelli, others to Ghirlandaio, Perugino and Rosselli, and the attribution of single figures is often debated. They were cleaned with the walls in the 1990s. The image here shows one figure as a sample of the series.',
		commons: 'File:Pietro Perugino cat13c.jpg'
	},
	{
		id: 'popes-north-wall',
		title: 'Popes on the north wall',
		artist: 'wall-team',
		date: '1481-82',
		cycle: 'popes',
		from: 1483,
		label: 'Popes',
		where: 'North wall, between the windows above the Christ panels',
		...popesBand('n'),
		shows:
			'More early popes in painted niches beside the windows of the north wall, alternating with those opposite. They stand or turn, holding books, keys or scrolls, under shell vaults, each identified by name. The painted niches imitate carved stone, a fictive architecture that continues the real pilasters of the walls up to the cornice.',
		reading:
			"Because the succession alternates between the walls, a reader following the popes in order has to cross the chapel again and again, binding the Moses side and the Christ side together. Their place above the narratives makes the popes the heirs of both laws. Julius II's first scheme for the vault, with twelve apostles, would have put the apostles directly above them.",
		making:
			"Botticelli's popes are usually counted the finest of the series. Most were cleaned in the 1990s. The four figures on the altar wall, Christ, Peter, Linus and Cletus, were lost in 1536, so the series as it now stands begins mid-sequence. The image here shows one figure as a sample of the series.",
		commons: 'File:Pietro Perugino cat13b.jpg'
	},
	{
		id: 'popes-entrance-wall',
		title: 'Popes on the entrance wall',
		artist: 'wall-team',
		date: '1481-82',
		cycle: 'popes',
		from: 1483,
		label: 'Popes',
		where: 'Entrance wall, beside the windows above the door',
		...popesBand('entrance'),
		shows:
			'The pope series continues on the entrance wall beside its two windows, with the same painted niches as the long walls. These figures stand over the two panels that were repainted in the 1570s; they belong to the series begun in 1481-82, though this wall was repaired after the damage of 1522.',
		reading:
			'The entrance wall is where the series ends, opposite the altar wall where it began with Christ and Peter. A visitor coming in under them sees the line of popes running away on both sides towards the altar, the visual argument of an unbroken succession from Christ to the present pope.',
		making:
			'The entrance wall was damaged when the architrave over the door collapsed in 1522, and its decoration was repaired and partly repainted later in the century; how far the popes here were retouched is not well documented. The image here shows a sample figure from the series, Sixtus II, attributed to Botticelli; it is not necessarily on this wall.',
		commons: 'File:Sandro Botticelli - Sixte II.jpg'
	}
];

// Michelangelo's ceiling, 1508-12, in his working order: from the entrance
// toward the altar. First half (to the autumn of 1510, shown in August
// 1511): the Noah bays through the Creation of Eve with their seers, ignudi
// and the entrance pendentives. Second half (1511-12): the Creation of Adam
// to Jonah. Spandrels and lunettes last, from a smaller movable scaffold;
// whether the lunettes were painted bay by bay or all at the end is debated.
const M = { artist: 'michelangelo', from: 1512 };

const CEILING_FIRST_HALF = [
	{
		...M,
		id: 'michelangelo-zechariah',
		title: 'The Prophet Zechariah',
		date: '1508-09',
		cycle: 'seers',
		label: 'Zechariah',
		where: 'Vault, over the entrance door',
		...vaultRect('vault', 0.38, 0.62, 0.89, 1.0),
		shows:
			'An old, bald, white-bearded prophet in a heavy robe sits sideways on a marble throne, leafing through a heavy book held on his knee, while two small attendants peer over his shoulder. Below him a painted tablet carries his name, and a putto holds up the plaque. He is seen in profile, absorbed and still.',
		reading:
			'Zechariah prophesied the king entering Jerusalem humble and riding on an ass, the text of Palm Sunday, which is why he sits over the door through which the pope entered the chapel in procession. Some have seen in his features a likeness of Julius II, the patron. Opposite him, over the altar, sits Jonah: the first and last of the twelve seers.',
		making:
			'He is generally held to be the first seer Michelangelo painted, in 1508-09, and he is the most conventional: smaller, calmer and more carefully drawn than the later figures, which grow in size and movement toward the altar. Like the rest of the vault he was cleaned in the restoration of 1980-89 that removed centuries of candle soot and animal glue.',
		commons: 'File:Michelangelo Buonarroti 031.jpg'
	},
	{
		...M,
		id: 'michelangelo-drunkenness-of-noah',
		title: 'The Drunkenness of Noah',
		date: '1508-09',
		cycle: 'genesis',
		label: 'Drunken Noah',
		where: 'Vault, ninth bay, the small field nearest the entrance',
		...smallScene(5),
		shows:
			'On the left, in the background, Noah digs the soil of the vineyard he has planted. In the foreground he lies naked and asleep, drunk on his own wine, beside a great vat, while his three sons come to him: one points and mocks, the others turn away as they cover their father with a cloak.',
		reading:
			'The story from Genesis 9 closes the ceiling at the entrance end, though it is the last in biblical time: the ceiling reads from the altar back toward the door, from the creation to humanity at its lowest. Read from the entrance, as the visitor enters, it is the first scene, the starting point of an ascent toward God. The shaming of Noah was read as a figure of the mocking of Christ.',
		making:
			'This bay was among the first painted, at the start of the campaign in 1508-09, when Michelangelo was still working at the scale of figures he would soon abandon as too small to read from the floor. The restoration of 1980-89 removed the darkened layers and showed the colour as it is now seen.',
		commons: 'File:Michelangelo Buonarroti 021.jpg'
	},
	{
		...M,
		id: 'michelangelo-joel',
		title: 'The Prophet Joel',
		date: '1508-09',
		cycle: 'seers',
		label: 'Joel',
		where: 'Vault, south side, nearest the entrance',
		...seer('s', 5),
		shows:
			'A grey-haired, clean-shaven prophet sits on his throne reading a scroll he unrolls in both hands, his brow tightened in concentration. Two putti behind him hold a book, and the painted marble throne is framed by small nude figures in feigned stone, as are all the seers.',
		reading:
			'Joel prophesied the outpouring of the spirit on all flesh, quoted by Peter at Pentecost, which made him a natural witness to the coming of Christ. He sits beside the Drunkenness of Noah, across from the Delphic Sibyl. Prophets and sibyls alternate around the vault, so Jew and pagan face each other in every bay.',
		making:
			"Joel was painted early, close in style to Zechariah: a compact figure, carefully drawn, with little of the twisting movement of the later seers. The seers were painted on the vault's curve, so Michelangelo had to foreshorten them to read correctly from the floor. Cleaned in 1980-89.",
		commons: 'File:Michelangelo Buonarroti 029.jpg'
	},
	{
		...M,
		id: 'michelangelo-delphic-sibyl',
		title: 'The Delphic Sibyl',
		date: '1508-09',
		cycle: 'seers',
		label: 'Delphic Sibyl',
		where: 'Vault, north side, nearest the entrance',
		...seer('n', 5),
		shows:
			'A young woman in a mantle and headdress sits with an unrolled scroll in her left hand, her head turned sharply and her wide eyes staring as if startled by a sound. Strands of hair escape from her headdress, and two putti behind her read from a book.',
		reading:
			'The sibyls were pagan prophetesses whom Christian writers believed had foretold Christ, so they share the vault with the prophets of Israel as witnesses from the gentile world. The Delphic Sibyl, priestess of Apollo at Delphi, faces Joel across the Drunkenness of Noah. She is the most reproduced of the seers.',
		making:
			"Painted in the first campaign, she shows Michelangelo's early manner at its most graceful: a figure seated in a compact block, with drapery modelled in changing colours that the restoration of 1980-89 brought back, to the surprise of many who knew the ceiling only in its darkened state.",
		commons: 'File:Michelangelo - Delphic Sibyl.jpg'
	},
	{
		...M,
		id: 'michelangelo-ignudi-drunkenness-of-noah',
		title: 'Ignudi around the Drunkenness of Noah',
		date: '1508-09',
		cycle: 'ignudi',
		label: 'Ignudi',
		frames: 'michelangelo-drunkenness-of-noah',
		where: 'Vault, ninth bay, the four corners of the Drunkenness of Noah',
		...ignudiAround(5),
		shows:
			'Four nude young men sit on painted plinths at the corners of the Drunkenness of Noah, holding garlands of oak leaves and acorns and the ribbons of two painted bronze medallions between them. In this bay, the first painted, the youths sit more calmly and symmetrically than the restless figures Michelangelo painted later near the altar.',
		reading:
			"The oak is the della Rovere emblem, the family of Julius II, so the garlands carry the patron's name into the vault. The twenty ignudi have no single agreed meaning: they have been read as angels, as ideal humanity, or as a display of the male body as the noblest thing God made. The ten medallions show scenes mostly from the Books of Kings and Maccabees.",
		making:
			'Michelangelo painted the ignudi himself; they show his development more clearly than anything else on the vault, from the restrained pairs at the entrance to the twisting figures at the altar end. The medallions are painted to imitate bronze and were heightened with gold. All were cleaned in 1980-89.',
		commons: 'File:Michelangelo - Sistine chapel ceiling - bay 9.jpg',
		// The photograph shows the whole bay; keep the middle block (the scene and its four ignudi).
		crop: { x0: 0.335, y0: 0, x1: 0.74, y1: 1 }
	},
	{
		...M,
		id: 'michelangelo-the-flood',
		title: 'The Flood',
		date: '1508-09',
		cycle: 'genesis',
		label: 'Flood',
		where: 'Vault, eighth bay, large field',
		...largeScene(5),
		shows:
			'The waters rise over the world. People struggle onto a bare hilltop at left with their belongings, a family shelters under a makeshift tent on a rock at right, an overloaded boat is about to capsize, and in the distance the ark, built like a house, floats with Noah leaning from a window as people try to climb aboard. Rain and wind sweep through.',
		reading:
			'The Flood is the largest of the three Noah scenes, and it was given the larger field even though the Sacrifice of Noah, after it in Genesis, occupies the smaller field before it. Its crowd of desperate figures is humanity without God. Christian readers saw in the ark a figure of the church and in the water of the flood a figure of baptism.',
		making:
			'It was one of the very first scenes painted, and it shows: many small figures, in a crowded composition Michelangelo did not repeat. Condivi tells that mould soon appeared on the fresh plaster, which was too wet, and Giuliano da Sangallo showed him how to remove it. A piece of the sky, with the lightning bolt Condivi described, fell when the chapel was damaged in 1797. Cleaned in 1980-89.',
		commons: 'File:Michelangelo Buonarroti 020.jpg'
	},
	{
		...M,
		id: 'michelangelo-sacrifice-of-noah',
		title: 'The Sacrifice of Noah',
		date: '1509',
		cycle: 'genesis',
		label: 'Noah Sacrifice',
		where: 'Vault, seventh bay, small field',
		...smallScene(4),
		shows:
			"After the flood, Noah and his family prepare a sacrifice of thanks at an altar. Noah, in red, points upward behind the altar with his wife beside him; in the foreground young men bring the animals, one dragging a ram, another carrying wood, while one bends to tend the fire. The ark's animals stand behind.",
		reading:
			'Placed out of order, before the Flood rather than after it, so that the great Flood could take the larger field. Vasari and Condivi both mistook it for the sacrifice of Cain and Abel. Sacrifice at the altar points forward to the Mass celebrated in the chapel below.',
		making:
			'Painted in the first campaign, in 1509. Part of the plaster fell in the sixteenth century and was repaired by Domenico Carnevali around 1568, so some heads and limbs here are not by Michelangelo. The whole field was cleaned in the restoration of 1980-89.',
		commons: 'File:Vaticano 2011 (127).JPG'
	},
	{
		...M,
		id: 'michelangelo-erythraean-sibyl',
		title: 'The Erythraean Sibyl',
		date: '1509',
		cycle: 'seers',
		label: 'Erythraean Sibyl',
		where: 'Vault, south side, second from the entrance',
		...seer('s', 4),
		shows:
			'A powerful woman in profile, legs crossed, turns the pages of a large book open on a lectern beside her. Behind her a putto lights a lamp with a torch, and another rubs his eyes. Her robes fall in broad folds, and her hair is bound with a cloth.',
		reading:
			'The Erythraean Sibyl was credited in the middle ages with an acrostic poem on the Last Judgment that spelled out the name of Christ, which made her one of the most quoted sibyls. The lamp being lit beside her can be read as illumination: revelation about to come. She faces Isaiah across the Sacrifice of Noah.',
		making:
			'Painted in the first campaign, she is calmer and more classical than the seers of the second half. Her heavy profile and turning body anticipate the larger figures to come. The cleaning of 1980-89 restored the bright colours of her drapery.',
		commons: 'File:Michelangelo Buonarroti 033.jpg'
	},
	{
		...M,
		id: 'michelangelo-isaiah',
		title: 'The Prophet Isaiah',
		date: '1509',
		cycle: 'seers',
		label: 'Isaiah',
		where: 'Vault, north side, second from the entrance',
		...seer('n', 4),
		shows:
			'A young, curly-haired prophet sits with his finger keeping his place in a closed book, turning his head away as if called by the putto behind him, who points over his shoulder. His expression is withdrawn, between thought and listening.',
		reading:
			"Isaiah prophesied the virgin who would conceive and bear a son, the prophecy most quoted for the birth of Christ, so he is among the most important of the seers. He faces the Erythraean Sibyl across the Sacrifice of Noah. Vasari tells that Raphael, having seen the prophets, repainted his own Isaiah in Sant'Agostino in imitation of them.",
		making:
			"Painted in the first campaign, in 1509, when the seers were still calmer and more contained than those near the altar. His interrupted reading, caught in the instant of turning, became one of the ceiling's most imitated poses. Cleaned in the restoration of 1980-89.",
		commons: 'File:Michelangelo Buonarroti 028.jpg'
	},
	{
		...M,
		id: 'michelangelo-ignudi-sacrifice-of-noah',
		title: 'Ignudi around the Sacrifice of Noah',
		date: '1509',
		cycle: 'ignudi',
		label: 'Ignudi',
		frames: 'michelangelo-sacrifice-of-noah',
		where: 'Vault, seventh bay, the four corners of the Sacrifice of Noah',
		...ignudiAround(4),
		shows:
			'Four nude youths sit above the Erythraean Sibyl and Isaiah, turning toward or away from the Sacrifice between them, holding oak garlands and the ribbons that carry two bronze-coloured medallions. Their poses are more varied than in the first bay, with turning shoulders and crossed legs.',
		reading:
			'As elsewhere on the vault, the garlands of oak leaves and acorns name the della Rovere pope. The medallions in this bay, like the others, show scenes of violence and judgment from the Old Testament, set as bronze reliefs between the youths.',
		making:
			"The fall of plaster that damaged the Sacrifice of Noah also touched its surroundings, and the repairs of the 1560s are visible on close study. Otherwise these are Michelangelo's own figures. They were cleaned in the restoration of 1980-89.",
		commons: 'File:Sistine Chapel fresco of an Ignudo right of Isaiah - Michelangelo.jpg'
	},
	{
		...M,
		id: 'michelangelo-judith-and-holofernes',
		title: 'Judith and Holofernes',
		date: '1509',
		cycle: 'pendentives',
		label: 'Judith',
		where: 'Vault, north-east corner pendentive, at the entrance end',
		...pendentive('entrance', 'n'),
		shows:
			'Judith and her maid carry the head of the Assyrian general Holofernes out of his tent on a platter, the maid stooping under its weight while Judith covers it with a cloth and looks back. Inside the tent, at right, the headless body sprawls on the bed. The scene fits the curved triangle of the corner.',
		reading:
			'The four corners show four deliverances of Israel, each brought about by an unlikely saviour. Judith, a widow who killed the enemy general, was a type of the Virgin and of the church triumphing over evil. She faces David and Goliath at the other entrance corner, the two heroic beheadings at the door.',
		making:
			'According to Ulrich Pfisterer, the corner spandrels of the vault had been converted into these doubled triangular pendentives by 27 July 1508, before painting began, which gave Michelangelo the large curved triangles. He painted the two entrance corners in the first campaign. Cleaned in 1980-89.',
		commons: 'File:Michelangelo Buonarroti 038.jpg'
	},
	{
		...M,
		id: 'michelangelo-david-and-goliath',
		title: 'David and Goliath',
		date: '1509',
		cycle: 'pendentives',
		label: 'David',
		where: 'Vault, south-east corner pendentive, at the entrance end',
		...pendentive('entrance', 's'),
		shows:
			'The boy David kneels astride the felled giant Goliath, holding him down by the hair and raising a sword to cut off his head, while soldiers watch from a tent in the background. The two figures fill the base of the corner triangle.',
		reading:
			"David's victory was a figure of Christ's victory over the devil, and David, the king, is also among the ancestors of Christ named in the lunettes. With Judith at the other entrance corner, the two heroes face the visitor coming in, both shown in the act of beheading a tyrant.",
		making:
			'Painted in the first campaign of 1509, with the compact figures typical of the entrance half: the two bodies are locked into a single wedge that fits the base of the triangle. Like the rest of the vault it was cleaned of soot and old glue in the restoration of 1980-89.',
		commons: 'File:Michelangelo Buonarroti 025.jpg'
	},
	{
		...M,
		id: 'michelangelo-the-fall-and-expulsion',
		title: 'The Fall and Expulsion from Paradise',
		date: '1509-10',
		cycle: 'genesis',
		label: 'Fall',
		where: 'Vault, sixth bay, large field',
		...largeScene(4),
		shows:
			'Two scenes share one field, divided by the tree of knowledge. At left Adam reaches into the tree while Eve, reclining, takes the fruit from the serpent, which has the body of a woman coiled around the trunk. At right an angel with a sword drives the aged, sorrowing pair out of paradise into a barren land.',
		reading:
			"Fall and punishment are joined in a single field so that the tree is both the cause and the dividing line. The serpent with a woman's torso follows a medieval tradition. The expelled Adam shielding himself from the sword recalls Masaccio's Expulsion in the Brancacci Chapel in Florence, which Michelangelo had studied as a youth.",
		making:
			'Painted toward the end of the first campaign, with larger figures and fewer of them than in the Noah scenes, as Michelangelo learned how small figures failed to read from the floor eighteen metres below. Cleaned in the restoration of 1980-89.',
		commons: 'File:SistineChapelCeiling Michelangelo FallAndExpulsion.jpg'
	},
	{
		...M,
		id: 'michelangelo-creation-of-eve',
		title: 'The Creation of Eve',
		date: '1510',
		cycle: 'genesis',
		label: 'Eve',
		where: 'Vault, fifth bay, small field at the centre of the ceiling',
		...smallScene(3),
		shows:
			'Adam lies asleep, slumped against a dead tree stump; God, a heavy standing figure wrapped in a broad mantle, raises his hand over him, and Eve rises from behind Adam with her hands joined in prayer, stepping toward her creator. The landscape is bare, a strip of shore and sky.',
		reading:
			"It sits at the centre of the vault, close to where the marble screen first divided the clergy's half of the chapel from the laity's; the screen was later moved toward the entrance to enlarge the clergy's area. Eve, born from Adam's side, was read as a figure of the church born from the side of Christ on the cross, and of the Virgin as the new Eve.",
		making:
			"Michelangelo finished it in 1510, before the long pause in the work; the scaffold was then taken down and the first half shown in August 1511. The composition has been traced to Jacopo della Quercia's reliefs on the portal of San Petronio in Bologna. Cleaned in 1980-89.",
		commons: 'File:Michelangelo, Creation of Eve 00.jpg'
	},
	{
		...M,
		id: 'michelangelo-ezekiel',
		title: 'The Prophet Ezekiel',
		date: '1510',
		cycle: 'seers',
		label: 'Ezekiel',
		where: 'Vault, south side, middle seat',
		...seer('s', 3),
		shows:
			'An old, bearded prophet in a white turban twists on his throne, a scroll in his left hand and his right arm thrust out with open palm, as if arguing with the putto who points upward behind him. His heavy robe swings with the turn of his body.',
		reading:
			'Ezekiel saw the vision of the closed gate through which only the Lord would pass, read as a prophecy of the virgin birth, and the valley of dry bones that rise again, read as the resurrection. He sits beside the Creation of Eve, facing the Cumaean Sibyl.',
		making:
			'Painted at the end of the first campaign, he shows the new energy of the later seers: the whole figure turns in space. The putto pointing upward has been read as directing the prophet to the vision above. He was cleaned in the restoration of 1980-89.',
		commons: 'File:Ezekiel by Michelangelo, restored - large.jpg'
	},
	{
		...M,
		id: 'michelangelo-cumaean-sibyl',
		title: 'The Cumaean Sibyl',
		date: '1510',
		cycle: 'seers',
		label: 'Cumaean Sibyl',
		where: 'Vault, north side, middle seat',
		...seer('n', 3),
		shows:
			"A massive old woman with huge muscular arms and a small head twists to read a book she holds open at arm's length, while two putti behind her look on. Her wrinkled face and powerful body make her the most physically formidable of the sibyls.",
		reading:
			"The Cumaean Sibyl was linked to Virgil's fourth eclogue, which foretold a child who would bring a golden age, read in the middle ages as a prophecy of Christ. Rome claimed her as its own sibyl. She faces Ezekiel across the Creation of Eve.",
		making:
			'Painted at the end of the first campaign. The disproportion of her body, the arms of a labourer, is deliberate: age and strength together. The restoration of 1980-89 revealed the sharp changing colours of her robe, which some critics found too bright and others recognised as typical of Florentine painting of the time.',
		commons: "File:'Cumaean Sibyl Sistine Chapel ceiling' by Michelangelo JBU35.jpg"
	},
	{
		...M,
		id: 'michelangelo-ignudi-creation-of-eve',
		title: 'Ignudi around the Creation of Eve',
		date: '1510',
		cycle: 'ignudi',
		label: 'Ignudi',
		frames: 'michelangelo-creation-of-eve',
		where: 'Vault, fifth bay, the four corners of the Creation of Eve',
		...ignudiAround(3),
		shows:
			'Four youths sit above Ezekiel and the Cumaean Sibyl at the corners of the Creation of Eve, with their oak garlands and the ribbons of two painted bronze medallions. They are larger and more animated than the ignudi at the entrance, leaning out of their seats.',
		reading:
			'At the centre of the vault, these ignudi frame the scene of the creation of woman. The medallions here, painted bronze, continue the cycle of Old Testament episodes that runs beside the main scenes, a secondary narrative that is easy to miss from the floor.',
		making:
			'Painted in 1510, the last ignudi before the break in the work over payment, when Julius II was away at war. Their growth in size and movement compared with the first bay shows Michelangelo adjusting to the height of the vault. Cleaned in 1980-89.',
		commons: 'File:Michelangelo Sistine Chapel - Ignudo above Cumaean Sibyl - restored.jpg'
	}
];

const CEILING_SECOND_HALF = [
	{
		...M,
		id: 'michelangelo-creation-of-adam',
		title: 'The Creation of Adam',
		date: '1511',
		cycle: 'genesis',
		label: 'Adam',
		where: 'Vault, fourth bay, large field',
		...largeScene(3),
		shows:
			"Adam reclines on a bare green slope, his left arm resting on his knee and his hand hanging limp toward God. God, borne by a crowd of wingless angels inside a billowing red cloak, stretches his right arm toward Adam; the two index fingers almost touch. Under God's left arm a young woman, often taken as Eve, looks out.",
		reading:
			"Instead of shaping Adam from clay, the usual way of showing the scene, Michelangelo shows the moment life passes across the gap between two hands, so the empty space between the fingers becomes the centre of the picture. The figure under God's arm has also been read as Wisdom or as the Virgin. The outline of the cloak has been compared to a human brain, an idea that has no support in the sources.",
		making:
			'The first scene of the second campaign, painted in 1511 after the scaffold was moved. Its figures are on a scale the first half does not match, and the figure of Adam was painted in only a handful of giornate. The restoration of 1980-89 cleared the soot and showed the colours now familiar.',
		commons: 'File:Michelangelo - Creation of Adam (cropped).jpg'
	},
	{
		...M,
		id: 'michelangelo-separation-of-land-and-water',
		title: 'The Separation of Land and Water',
		date: '1511',
		cycle: 'genesis',
		label: 'Waters',
		where: 'Vault, third bay, small field',
		...smallScene(2),
		shows:
			'God, wrapped in a billowing mantle and borne by small angels, flies straight at the viewer, his arms spread to gather the waters below him, his body foreshortened so that he seems to come out of the ceiling toward the floor.',
		reading:
			'The scene is usually identified as God dividing the waters and the dry land on the third day, though some read it as the Spirit moving on the waters, or the creation of the fishes. Its rushing frontal figure is the counterpart of the God seen from behind in the Creation of the Sun, Moon and Plants next to it.',
		making:
			'Painted in 1511 in the second campaign, after the first half had been shown. The bold foreshortening, worked out on a curved surface, shows how far Michelangelo had come from the small figures of the Noah scenes. Cleaned in the restoration of 1980-89.',
		commons: 'File:Michelangelo, Separation of the Earth from the Waters 00.jpg'
	},
	{
		...M,
		id: 'michelangelo-persian-sibyl',
		title: 'The Persian Sibyl',
		date: '1511',
		cycle: 'seers',
		label: 'Persian Sibyl',
		where: 'Vault, south side, second from the altar',
		...seer('s', 2),
		shows:
			'An old woman, wrapped in a white veil and a heavy cloak, hunches in profile over a small book she holds close to her face, as if short-sighted. Two putti stand behind her in shadow. She is the most secretive of the seers, her face half hidden.',
		reading:
			'The Persian Sibyl was said to have foretold the birth of Christ from a virgin. Her closed, inward posture contrasts with Daniel opposite, who writes eagerly. Above her stands the Creation of the Sun, Moon and Plants, the first light of the world, and her bent reading has been read as the half-light of pagan prophecy.',
		making:
			'Painted in 1511 in the second campaign, on the larger scale Michelangelo adopted after seeing the first half from the floor. The restoration of 1980-89 revealed her sharply coloured costume, in a figure many had known as dark and almost monochrome.',
		commons: 'File:Michelangelo Buonarroti 036.jpg'
	},
	{
		...M,
		id: 'michelangelo-daniel',
		title: 'The Prophet Daniel',
		date: '1511',
		cycle: 'seers',
		label: 'Daniel',
		where: 'Vault, north side, second from the altar',
		...seer('n', 2),
		shows:
			'A young, vigorous prophet with thick hair holds an enormous book open on his lap, supported by a small boy who stands between his knees, and turns aside to copy from it onto a smaller book on a stand. His knees are wide apart and his whole body is engaged in the act of writing.',
		reading:
			"Daniel's visions of the son of man coming on the clouds and of the stone cut without hands were read as prophecies of Christ and the virgin birth. He faces the Persian Sibyl across the Separation of Land and Water, youth and energy against age and secrecy.",
		making:
			'Painted in 1511. Daniel was one of the figures whose before and after photographs became famous during the restoration of 1980-89, showing a figure many had known as brown and grey emerging in clear reds, greens and yellows. Critics of the cleaning argued that some shading had been lost.',
		commons: 'File:Michelangelo Buonarroti 026.jpg'
	},
	{
		...M,
		id: 'michelangelo-ignudi-separation-of-land-and-water',
		title: 'Ignudi around the Separation of Land and Water',
		date: '1511',
		cycle: 'ignudi',
		label: 'Ignudi',
		frames: 'michelangelo-separation-of-land-and-water',
		where: 'Vault, third bay, the four corners of the Separation of Land and Water',
		...ignudiAround(2),
		shows:
			'Four youths above the Persian Sibyl and Daniel, at the corners of the Separation of Land and Water. One of them, with a heavily muscled back, has been thought to be modelled on a stonemason. They twist and lean more freely than the ignudi of the first half.',
		reading:
			'Like all the ignudi they carry oak garlands, the della Rovere emblem, and frame bronze medallions with Old Testament subjects. Toward the altar end they move as restlessly as the seers below them, and the medallions between them hang a little askew from their ribbons.',
		making:
			'Painted in 1511 in the second campaign, after the first half had been unveiled and Michelangelo had seen it from the floor. Their larger scale and freer poses follow from that lesson. They were cleaned with the rest of the vault in the restoration of 1980-89.',
		commons: 'File:Ignudo 01.jpg'
	},
	{
		...M,
		id: 'michelangelo-creation-of-sun-moon-and-plants',
		title: 'The Creation of the Sun, Moon and Plants',
		date: '1511',
		cycle: 'genesis',
		label: 'Sun Moon',
		where: 'Vault, second bay, large field',
		...largeScene(2),
		shows:
			'God appears twice. At centre, face on, with angels under his cloak, he flings out both arms: one hand creates the gold sun, the other the pale moon. At left he is seen from behind, flying away into the picture and pointing down to make the plants spring from the earth.',
		reading:
			'Two days of creation are shown in one field by doubling God. The view of God from behind, turning his back on the viewer, troubled later commentators, but the turning figure gives the scene a sense of speed. It is the largest of the three creation-of-the-world scenes.',
		making:
			'Painted in 1511. Here, as in the Separation of Light and Darkness, Michelangelo worked very quickly and on a broad scale, with fewer days of painting per figure than in the first half. The broad handling was meant to be seen from twenty metres below. Cleaned in 1980-89.',
		commons: 'File:Michelangelo - Creation of Sun Moon and Planets.jpg'
	},
	{
		...M,
		id: 'michelangelo-separation-of-light-and-darkness',
		title: 'The Separation of Light from Darkness',
		date: '1511-12',
		cycle: 'genesis',
		label: 'Light',
		where: 'Vault, first bay, small field nearest the altar',
		...smallScene(1),
		shows:
			'God alone, seen from below in a violent twist, his arms raised over his head, pushes apart the light and the dark. His figure fills the field; there is no landscape and no other figure, only swirling cloud, light on one side and gloom on the other.',
		reading:
			'The first act of creation, and the first scene in biblical order, is over the altar end, where the priest stood. From the entrance it is the last scene the eye reaches, God at the end of the ascent from the drunken Noah. The figure seen from below makes the vault seem to open into the sky.',
		making:
			"This was the last narrative scene Michelangelo painted, and the figure of God was done in a single giornata, without a full cartoon, much of it painted directly. It has been suggested that the pose reflects the painter's own twisting stance on the scaffold. Cleaned in 1980-89.",
		commons: 'File:Michelangelo, Separation of Light from Darkness 00.jpg'
	},
	{
		...M,
		id: 'michelangelo-jeremiah',
		title: 'The Prophet Jeremiah',
		date: '1512',
		cycle: 'seers',
		label: 'Jeremiah',
		where: 'Vault, south side, nearest the altar',
		...seer('s', 1),
		shows:
			'A huge, bearded old man sits slumped forward on his throne, legs crossed, his chin on his right hand and his left hand hanging, lost in grief. Two figures in shadow, mourning, stand behind him. He holds no book; there is nothing to read.',
		reading:
			"Jeremiah lamented the fall of Jerusalem, and here he broods over it. His pose of melancholy has often been taken as Michelangelo's self-portrait, an identification that cannot be proved. He faces the Libyan Sibyl across the Separation of Light and Darkness, and the Punishment of Haman is at his side.",
		making:
			'Painted in 1512, near the end of the work. The figure is among the largest on the vault, and the contrast with the small, careful Zechariah at the other end measures the four years of painting. He was cleaned in the restoration of 1980-89.',
		commons: 'File:Пророк Иеремия, Микеланжело Буонаротти.jpg'
	},
	{
		...M,
		id: 'michelangelo-libyan-sibyl',
		title: 'The Libyan Sibyl',
		date: '1512',
		cycle: 'seers',
		label: 'Libyan Sibyl',
		where: 'Vault, north side, nearest the altar',
		...seer('n', 1),
		shows:
			'A young woman in an orange dress twists round on her throne, lifting or closing a huge book held behind her, and looks down over her shoulder as she steps down, balanced on the toes of her bare left foot. Two putti behind her carry another book.',
		reading:
			'Her act is ambiguous: she may be closing her book as prophecy is fulfilled, or setting it down to step from her throne toward the altar. She faces Jeremiah. Of the seers near the altar, she is the most graceful, a contrast to the brooding prophet across from her.',
		making:
			"Michelangelo's red chalk studies for her survive in the Metropolitan Museum of Art in New York; they show that he drew the figure from a male model, then turned it into a woman. Painted in 1512, she was cleaned in the restoration of 1980-89.",
		commons: 'File:Michelangelo Buonarroti 035.jpg'
	},
	{
		...M,
		id: 'michelangelo-ignudi-separation-of-light',
		title: 'Ignudi around the Separation of Light',
		date: '1512',
		cycle: 'ignudi',
		label: 'Ignudi',
		frames: 'michelangelo-separation-of-light-and-darkness',
		where: 'Vault, first bay, the four corners of the Separation of Light from Darkness',
		...ignudiAround(1),
		shows:
			'Four youths at the altar end of the vault, above Jeremiah and the Libyan Sibyl. They are the most freely posed of all: one, above Jeremiah, leans back in a turning pose that has become one of the most reproduced figures of the ceiling.',
		reading:
			'They frame the first act of creation. Seen from the altar end, the ignudi grow from the paired, almost heraldic youths at the entrance to these restless figures, matching the growth of the seers and the Genesis scenes toward the altar.',
		making:
			'The last ignudi painted, in 1512, and cleaned in the restoration of 1980-89. Like all twenty, they were painted by Michelangelo himself rather than by assistants, whose role on the vault seems to have been limited to preparation and minor parts.',
		commons: 'File:Ignudo 04.jpg'
	},
	{
		...M,
		id: 'michelangelo-jonah',
		title: 'The Prophet Jonah',
		date: '1512',
		cycle: 'seers',
		label: 'Jonah',
		where: 'Vault, over the altar wall',
		...vaultRect('vault', 0.38, 0.62, 0.0, 0.11),
		shows:
			'A young prophet leans back on his throne over the altar, looking up and gesturing, his torso tilted away from the wall. The great fish that swallowed him lies at his side, a putto beside it, and a vine or gourd plant spreads behind him.',
		reading:
			"Jonah spent three days in the fish and came out alive, which Christ himself named as the sign of his resurrection. Placed over the altar, where Christ's sacrifice was celebrated, he is the climax of the seers. The Last Judgment, painted later beneath him, puts him directly above the risen Christ.",
		making:
			'The figure is painted on a surface that curves forward, yet Michelangelo foreshortened it so that Jonah appears to lean back into space. Condivi singled out this foreshortening for praise. Painted in 1512, the last of the seers. Cleaned in 1980-89.',
		commons: 'File:Michelangelo Buonarroti 030.jpg'
	},
	{
		...M,
		id: 'michelangelo-punishment-of-haman',
		title: 'The Punishment of Haman',
		date: '1512',
		cycle: 'pendentives',
		label: 'Haman',
		where: 'Vault, south-west corner pendentive, at the altar end',
		...pendentive('altar', 's'),
		shows:
			"Three episodes from the Book of Esther: at left, Esther denounces Haman to King Ahasuerus; at right, the king, sleepless, has the chronicles read to him; at centre, Haman, the king's minister who had plotted the massacre of the Jews, is nailed to a tree, his body twisting toward the viewer.",
		reading:
			'Esther, the queen who saved her people, was a figure of the Virgin interceding for humanity. Haman is shown crucified rather than hanged, following Dante, who saw him so in Purgatory; at the altar end the image points to the Crucifixion. It sits between Jonah and Jeremiah.',
		making:
			"Painted in 1512. Haman's twisted body, seen in steep foreshortening on a curved surface, was among the hardest figures on the vault, and Michelangelo's studies for the crucified figure survive. Cleaned in the restoration of 1980-89.",
		commons: 'File:Michelangelo Buonarroti 034.jpg'
	},
	{
		...M,
		id: 'michelangelo-brazen-serpent',
		title: 'The Brazen Serpent',
		date: '1512',
		cycle: 'pendentives',
		label: 'Brazen Serpent',
		where: 'Vault, north-west corner pendentive, at the altar end',
		...pendentive('altar', 'n'),
		shows:
			'The Israelites in the desert are attacked by fiery serpents. On one side a mass of bodies writhes in the coils; on the other, those who look up at the bronze serpent Moses has raised on a pole are healed. The two groups are separated by the pole at the centre.',
		reading:
			"Christ himself compared his crucifixion to the raising of the serpent in the desert, so this corner, at the altar end, points directly to the cross, as does Haman's opposite. Between the two altar corners sits Jonah, the sign of the resurrection.",
		making:
			'Painted in 1512, at the very end of the work, its tangled bodies anticipate the Last Judgment Michelangelo would paint below it twenty-four years later. It was cleaned of soot and later varnish in the restoration of 1980-89.',
		commons: 'File:Michelangelo Buonarroti 024.jpg'
	}
];

// The spandrels and lunettes: Matthew's genealogy, from the altar wall to the
// entrance, zigzagging between the long walls. The two altar-wall lunettes
// (Abraham, Isaac, Jacob, Judah; Perez, Hezron, Ram) were destroyed in 1536.
const ANCESTOR_MAKING_SPANDREL =
	'Painted in the last phase of the work, probably from a lighter scaffold, quickly and with great freedom. The spandrels sit high in the curve of the vault and are hard to see from the floor; the restoration of 1980-89 cleaned them of thick soot and revealed their colour.';

function spandrelRec(name, side, j, commons, date, shows, reading) {
	const slug = name.toLowerCase().replace(/[^a-z]+/g, '-');
	return {
		...M,
		id: `michelangelo-spandrel-${slug}`,
		title: `The ${name} spandrel`,
		date,
		cycle: 'ancestors',
		label: `${name} spandrel`,
		where: `Vault, ${side === 's' ? 'south' : 'north'} side, spandrel over the ${ordinal(j)} window from the altar`,
		...spandrel(side, j),
		shows:
			shows +
			' On each side rises the throne of a seer, and above the point of the triangle the painted cornice frames the next Genesis field.',
		reading:
			reading +
			' Read together, the eight spandrels are often taken as the generations of the exile: families resting in temporary shelter, waiting for the promised deliverer.',
		making: ANCESTOR_MAKING_SPANDREL,
		commons
	};
}

function ordinal(j) {
	return ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][j - 1];
}

const SPANDRELS = [
	spandrelRec(
		'Zerubbabel',
		's',
		5,
		'File:Michelangelo, antenati di cristo, 01.jpg',
		'1511-12',
		"A family group sits in the triangle between Joel and the Erythraean Sibyl: a mother and father with two boys. It is generally taken as the young Zerubbabel with his parents and a brother. Above the triangle, painted bronze nudes recline beside rams' skulls.",
		'The figures in the spandrels carry no names; they take the name of the lunette below, here the generation of Zerubbabel, Abiud and Eliakim. Zerubbabel led the exiles back from Babylon, and the spandrels have been read as the families of the exile, waiting in their tents.'
	),
	spandrelRec(
		'Josiah',
		'n',
		5,
		'File:Michelangelo, antenati di cristo, 02.jpg',
		'1511-12',
		'Between Isaiah and the Delphic Sibyl, a family rests in the triangle, usually identified as the family of Jechoniah with their son Shealtiel. The setting is bare, with only the painted architecture around them and bronze-coloured nudes above.',
		'It belongs to the lunette of Josiah, Jechoniah and Shealtiel below. Jechoniah was the king carried off to Babylon, and the deportation is a theme of the generations painted on this side of the chapel.'
	),
	spandrelRec(
		'Uzziah',
		's',
		4,
		'File:Michelangelo, antenati di cristo, 03.jpg',
		'1511-12',
		'Between the Erythraean Sibyl and Ezekiel, a young child tries to feed at the breast of his exhausted-looking mother, with the father and another boy behind them. The figures are identified as the young Uzziah with his mother, his father and a brother.',
		'It is named for the lunette of Uzziah, Jotham and Ahaz below. Like all the spandrels, it shows not kings in state but families, so that the ancestors of Christ appear as ordinary people waiting through the generations.'
	),
	spandrelRec(
		'Hezekiah',
		'n',
		4,
		'File:Michelangelo, antenati di cristo, 04.jpg',
		'1511-12',
		'Between the Cumaean Sibyl and Isaiah, a seated mother holds her child, who gazes straight out of the picture at the viewer, while a man sits withdrawn in the background. In keeping with the lunette below they are read as the child Hezekiah with his mother and his father Ahaz.',
		'It goes with the lunette of Hezekiah, Manasseh and Amon below. The child looking out of the picture is one of the few moments in the vault where a figure meets the eye of the visitor.'
	),
	spandrelRec(
		'Rehoboam',
		's',
		3,
		'File:Michelangelo, antenati di cristo, 05.jpg',
		'1511-12',
		'Between Ezekiel and the Persian Sibyl, a mother sits with her child in the narrowing triangle, while a male figure waits in the shadows behind; he is usually taken as Solomon, the father of Rehoboam.',
		'It is named after the lunette of Rehoboam and Abijah below. Rehoboam, son of Solomon, saw the kingdom of Israel split in two, and the generations from here on lead toward the exile.'
	),
	spandrelRec(
		'Asa',
		'n',
		3,
		'File:Michelangelo, antenati di cristo, 06.jpg',
		'1511-12',
		"Between Daniel and the Cumaean Sibyl, a mother sleeps in the foreground while in the background a young man consoles an older man in a pilgrim's robe. The young man is taken as the future king Asa and the older as his father.",
		'It belongs to the lunette of Asa, Jehoshaphat and Joram below. Scholars who read the spandrels as the childhood of the king named below see here a family divided by idolatry, a reading the figures themselves cannot confirm.'
	),
	spandrelRec(
		'Salmon',
		's',
		2,
		'File:Michelangelo, antenati di cristo, 07.jpg',
		'1511-12',
		'Between the Persian Sibyl and Jeremiah, a woman works at making a garment while her child, taken to be the young Salmon, looks on, and a man sits behind them in the shadow.',
		'It belongs to the lunette of Salmon, Boaz and Obed below, the line of Ruth and Boaz. The domestic work of the mother has been read as patient waiting for the redeemer.'
	),
	spandrelRec(
		'Jesse',
		'n',
		2,
		'File:Jesse Spandrel.jpg',
		'1511-12',
		'Between the Libyan Sibyl and Daniel, a young woman sits gazing out of the picture, with a man beside her and a child. The figures were once almost invisible under soot.',
		"Jesse was the father of David, and from the root of Jesse, in Isaiah's prophecy, the Messiah would spring. The young woman has been thought to stand for the Virgin Mary, the end of the line that begins with him."
	)
];

const ANCESTOR_READING =
	"The lunettes list Christ's forebears in the order of Matthew's genealogy, from Abraham to Joseph, painted as anonymous families waiting, travelling or resting rather than as kings. The sequence runs from the altar wall and alternates between the long walls toward the entrance, with one exception: Josiah follows Hezekiah on the same wall, perhaps to stress the deportation to Babylon.";

function lunetteRec(names, slug, place, commons, shows, makingExtra = '') {
	return {
		...M,
		id: `michelangelo-lunette-${slug}`,
		title: `Lunette of ${names}`,
		date: '1511-12',
		cycle: 'ancestors',
		label: slug.split('-')[0].replace(/^./, (c) => c.toUpperCase()),
		...place,
		shows:
			shows +
			' The name tablet hangs over the window arch, and the popes of 1481-82 stand in their niches below. A strip left unpainted at the foot of the lunette marks where the scaffold rested against the wall.',
		reading: ANCESTOR_READING,
		commons,
		making:
			'The lunettes were painted after the vault, from a small movable scaffold, very quickly and largely freehand, each in a few giornate. They were the first part of the ceiling to be restored, between 1980 and 1984, and the cleaning showed bright changing colours, pinks, greens and yellows, under a thick dark layer of soot and glue.' +
			(makingExtra ? ' ' + makingExtra : '')
	};
}

const lunetteOn = (wall, j) => ({
	where: `${wall === 's' ? 'South' : 'North'} wall, lunette over the ${ordinal(j)} window from the altar`,
	...lunette(wall, j)
});

const LUNETTES = [
	lunetteRec(
		'Eleazar and Matthan',
		'eleazar-matthan',
		{ where: 'Entrance wall, north lunette', ...entranceLunette('n') },
		'File:Michelangelo - Sistine Chapel - Lunette Eleazar and Mathan - WGA.jpg',
		'Two family groups sit to either side of the window, with the name tablet over its arch. On one side Eleazar sits with his wife; on the other a woman with a child. The figures are set against a plain ground, with no landscape.',
		'With Jacob and Joseph, this lunette is thought to have been painted first, and the later lunettes become broader and faster toward the altar.'
	),
	lunetteRec(
		'Jacob and Joseph',
		'jacob-joseph',
		{ where: 'Entrance wall, south lunette', ...entranceLunette('s') },
		'File:Jacob - Joseph.jpg',
		'The last lunette in the genealogy: Jacob, the father of Joseph, and Joseph, the husband of Mary. Family figures sit on either side of the window, under the name tablet, in the quiet poses typical of the series.',
		'It is the end of the line that began on the altar wall with Abraham.'
	),
	lunetteRec(
		'Achim and Eliud',
		'achim-eliud',
		lunetteOn('s', 6),
		'File:Achim ed Eliud.jpg',
		'On either side of the window, under the tablet with the names, a family group: figures seated on the ground, a mother with a child, a man resting. The lunette sits over the window next to the entrance on the Moses side.'
	),
	lunetteRec(
		'Azor and Zadok',
		'azor-zadok',
		lunetteOn('n', 6),
		'File:Asor und Zadoch (Michelangelo).jpg',
		'Two groups flank the window over the Christ wall nearest the entrance, family figures seated against a plain ground. Above, the name tablet reads Azor and Zadok.'
	),
	lunetteRec(
		'Zerubbabel, Abiud and Eliakim',
		'zerubbabel-abiud-eliakim',
		lunetteOn('s', 5),
		'File:Zorobabel a.jpg',
		'A family sits on either side of the window under the three names: a mother with children on one side, a man on the other. The poses are relaxed and domestic.'
	),
	lunetteRec(
		'Josiah, Jechoniah and Shealtiel',
		'josiah-jechoniah-shealtiel',
		lunetteOn('n', 5),
		'File:Josiah-Jechoniah-Sheatiel.jpg',
		'A family group divided by the window: on one side a mother and child, on the other a man with children. The tablet names Josiah, Jechoniah and Shealtiel, the generations of the deportation to Babylon.'
	),
	lunetteRec(
		'Uzziah, Jotham and Ahaz',
		'uzziah-jotham-ahaz',
		lunetteOn('s', 4),
		'File:Uzziah - Jotham - Ahaz.jpg',
		'On either side of the window, a mother with her children and a seated man. The figures are larger and more loosely painted than those near the entrance.'
	),
	lunetteRec(
		'Hezekiah, Manasseh and Amon',
		'hezekiah-manasseh-amon',
		lunetteOn('n', 4),
		'File:Michelangelo - Sistine Chapel ceiling - Lunette "Hezekiah - Manasseh - Amon".jpg',
		'A woman holding a child sits on one side of the window and a man on the other, under the tablet naming three kings of Judah. As in all the lunettes, there are no crowns or royal attributes.'
	),
	lunetteRec(
		'Rehoboam and Abijah',
		'rehoboam-abijah',
		lunetteOn('s', 3),
		'File:Rehoboam - Abijah.jpg',
		'Figures sit on either side of the window under the two names, a mother with a child on one side and a man on the other, painted broadly against a plain ground.'
	),
	lunetteRec(
		'Asa, Jehoshaphat and Joram',
		'asa-jehoshaphat-joram',
		lunetteOn('n', 3),
		'File:Michelangelo - Sistine Chapel ceiling - Lunette "Asa - Jehoshaphat - Joram".jpg',
		'Family figures on either side of the window, a woman with children among them, under the tablet with the names of Asa, Jehoshaphat and Joram.'
	),
	lunetteRec(
		'Salmon, Boaz and Obed',
		'salmon-boaz-obed',
		lunetteOn('s', 2),
		'File:Salmon - Boaz - Obed.jpg',
		'Family figures sit on either side of the window, a mother with her child on one side. The tablet above names Salmon, Boaz and Obed, the line of Ruth.'
	),
	lunetteRec(
		'Jesse, David and Solomon',
		'jesse-david-solomon',
		lunetteOn('n', 2),
		'File:Jesse - David - Solomon.jpg',
		'Under the names of Jesse and the two great kings, a family sits on either side of the window, without any sign of royalty: a woman, a man, children.'
	),
	lunetteRec(
		'Amminadab',
		'amminadab',
		lunetteOn('s', 1),
		'File:Aminadab a.jpg',
		'A single name, Amminadab, on the tablet. A seated figure occupies each side of the window, a man facing out on one side. It is the lunette nearest the altar on the Moses side, under the Punishment of Haman.'
	),
	lunetteRec(
		'Nahshon',
		'nahshon',
		lunetteOn('n', 1),
		'File:Michelangelo Sistine Chapel ceiling - Naason restored.jpg',
		'A single name, Nahshon, on the tablet. A seated figure occupies each side of the window, set against a plain ground. It is the lunette nearest the altar on the Christ side, under the Brazen Serpent.'
	)
];

const JUDGMENT = [
	{
		id: 'michelangelo-last-judgment',
		title: 'The Last Judgment',
		artist: 'michelangelo',
		date: '1536-41',
		cycle: 'judgment',
		from: 1541,
		label: 'Last Judgment',
		where: 'The whole altar wall',
		surface: {
			kind: 'wall',
			wall: 'altar',
			u0: 0.6,
			u1: 12.8,
			v0: 3.3,
			v1: 17.0
		},
		view: { x: 0, y: 1.6, z: -6.0 },
		shows:
			'Christ, beardless and muscular, stands at the centre raising his right arm in judgment, with the Virgin turning toward him at his side. Around them saints crowd on clouds holding the instruments of their martyrdom: Peter with the keys, Bartholomew with his flayed skin, Lawrence with his gridiron. Below, angels blow trumpets and hold the books of the saved and the damned; at lower left the dead climb from their graves, at lower right Charon drives the damned from his boat toward Minos. In the two arches at the top, wingless angels carry the cross, the crown of thorns and the column of the flagellation.',
		reading:
			"There are no thrones or ranks of the blessed in rows, as in earlier Judgments: everything turns around the gesture of Christ, and the saved rise on the left while the damned fall on the right. Charon and Minos come from Dante's Inferno. Vasari tells that Minos, with ass's ears and a serpent biting him, has the face of Biagio da Cesena, the papal master of ceremonies who had complained of the nudity. The flayed skin held by Bartholomew has a face widely read as Michelangelo's own. Jonah, over the wall, completes the meaning: the sign of the resurrection above the judgment.",
		making:
			"Clement VII commissioned it shortly before his death in 1534 and Paul III confirmed it. To make room the two windows were walled up and Perugino's altar wall, two lunettes and the first popes were destroyed. Sebastiano del Piombo prepared the wall for oil, but Michelangelo had it replastered for fresco. It was unveiled on 31 October 1541. After the Council of Trent condemned indecent images, Daniele da Volterra painted draperies over the nudes in 1565, earning the nickname Braghettone, and repainted Saint Blaise and Saint Catherine. The restoration of 1990-94 cleaned the wall and removed some later covers but kept the sixteenth-century ones as part of its history.",
		commons: 'File:Last Judgement (Michelangelo).jpg'
	}
];

const LOST = [
	{
		id: 'starry-ceiling',
		title: 'The starry vault',
		artist: 'piermatteo',
		date: '1481-83',
		cycle: 'lost',
		from: 1483,
		until: 1512,
		reconstruction: true,
		label: 'Starry vault',
		where: 'The whole vault, before Michelangelo',
		...vaultRect('vault', 0, 1, 0, 1),
		shows:
			'Before Michelangelo, the vault was painted deep blue and scattered with gold stars, a night sky over the chapel. The lunettes and spandrels below it were divided by simple architectural bands, and the wall cycles of 1481-82 ended at the cornice under this plain, shining field.',
		reading:
			'A starry vault was a traditional sign of heaven in churches and chapels, and it suited a chapel dedicated to the Assumption of the Virgin, who was crowned queen of heaven. It left all the storytelling to the walls, where the two laws faced each other, and gave the room the look of a sacred tent under the sky.',
		making:
			"It was designed and painted by Piermatteo d'Amelia; a drawing in the Uffizi is thought to record his design. In 1504 a crack opened in the vault, and after repairs Julius II, Sixtus IV's nephew, chose to have it repainted, which led to Michelangelo's commission in 1508. The blue and gold here is a reconstruction based on that drawing and on descriptions, not a record of the actual star pattern; the image is a nineteenth-century engraving reconstructing the chapel before Michelangelo.",
		commons:
			"File:Cappella sistina, ricostruzione dell'interno prima degli interventi di Michelangelo, stampa del XIX secolo.jpg"
	},
	{
		id: 'perugino-altar-wall',
		title: "Perugino's altar wall",
		artist: 'perugino',
		date: '1481-83',
		cycle: 'lost',
		from: 1483,
		until: 1541,
		reconstruction: true,
		label: 'Perugino altar',
		where: 'The altar wall, before the Last Judgment',
		surface: {
			kind: 'wall',
			wall: 'altar',
			u0: 0.6,
			u1: 12.8,
			v0: 1.2,
			v1: 17.0
		},
		view: { x: 0, y: 1.6, z: -6.0 },
		shows:
			"Over the altar Perugino painted the Assumption of the Virgin in fresco, with Sixtus IV kneeling as donor. Above it, at the level of the wall cycles, were the first scenes of both lives, the Finding of Moses and the Nativity of Christ; above those, Christ and the first popes, Peter, Linus and Cletus, in niches; and at the top, from 1512, Michelangelo's two lunettes with the first ancestors of Christ.",
		reading:
			'The chapel was dedicated to the Assumption on 15 August 1483, so the altar fresco gave the room its subject. The two lives began here, Moses on the left and Christ on the right, and so did the succession of popes, so the altar wall was the origin of every sequence in the chapel. The Last Judgment replaced a beginning with an end.',
		making:
			"All of it was destroyed in 1535-36 to prepare the wall for the Last Judgment. A drawing in the Albertina in Vienna, connected with the Assumption and attributed to Perugino's circle, perhaps Pinturicchio, records its composition. This record is a reconstruction; no image of the wall as a whole survives.",
		commons: 'File:Assumption of Mary perugino drawing.jpg'
	},
	{
		id: 'resurrection-entrance-wall',
		title: 'The Resurrection of Christ',
		artist: 'van-den-broeck',
		date: '1572 (original by Ghirlandaio, 1481-82)',
		cycle: 'lost',
		from: 1483,
		label: 'Resurrection',
		where: 'Entrance wall, north half, at the level of the wall cycles',
		surface: {
			kind: 'wall',
			wall: 'entrance',
			u0: 6.95,
			u1: 12.65,
			v0: 5.6,
			v1: FRIEZE
		},
		view: { x: 3.0, y: 1.6, z: 12.0 },
		shows:
			"Christ rises from the tomb holding a banner, in a burst of light, while the soldiers guarding the sepulchre fall back and sleep. What we see is Hendrick van den Broeck's repainting of the 1570s, in a late Mannerist style quite unlike the panels of a century earlier on the long walls.",
		reading:
			"It ends the Life of Christ as the Dispute over the Body of Moses ends the Life of Moses, so the two cycles finish side by side on the entrance wall as they began side by side on the altar wall. The frieze inscription pairs the resurrection and ascension of Christ with the end of Moses's life, completing the typology.",
		making:
			"Domenico Ghirlandaio painted the original in 1481-82. In 1522 the architrave over the entrance door collapsed and damaged the wall, and both panels were later replaced: this one by the Flemish painter Hendrick van den Broeck around 1572. Nothing visible remains of Ghirlandaio's composition. The image shows the repainting.",
		commons: 'File:Hendrick van den Broeck - The resurrection of Christ.jpg'
	},
	{
		id: 'dispute-over-the-body-of-moses',
		title: 'The Dispute over the Body of Moses',
		artist: 'matteo-da-lecce',
		date: '1574 (original attributed to Signorelli, 1481-82)',
		cycle: 'lost',
		from: 1483,
		label: 'Moses Body',
		where: 'Entrance wall, south half, at the level of the wall cycles',
		surface: {
			kind: 'wall',
			wall: 'entrance',
			u0: 0.75,
			u1: 6.45,
			v0: 5.6,
			v1: FRIEZE
		},
		view: { x: -3.0, y: 1.6, z: 12.0 },
		shows:
			"The archangel Michael fights the devil for the body of Moses, from the Letter of Jude, with the body lying below and onlookers around. What we see is Matteo da Lecce's repainting of 1574, crowded and agitated in the manner of late sixteenth-century Rome.",
		reading:
			'It closes the Moses cycle, facing across the door the Resurrection that closes the Christ cycle. The dispute over the dead lawgiver answers the triumph of the risen Christ: the old law ends in death and contention, the new in resurrection.',
		making:
			'The original, painted in 1481-82, is usually attributed to Luca Signorelli, who painted the Testament of Moses beside it, though some give it to Bartolomeo della Gatta. It was damaged when the door architrave collapsed in 1522 and replaced in 1574 by Matteo da Lecce. The image shows the repainting.',
		commons:
			'File:Matteo da Lecce - Disputa junto al cuerpo de Moisés (Capilla Sixtina, Roma, 1572-85).jpg'
	}
];

export const FRESCOES = [
	...WALLS_1481,
	...POPES,
	...CEILING_FIRST_HALF,
	...CEILING_SECOND_HALF,
	...SPANDRELS,
	...LUNETTES,
	...JUDGMENT,
	...LOST
].map((r, i) => rec({ ...r, order: i + 1 }));

export const SOURCES = [
	{
		title:
			'Sistine Chapel; Sistine Chapel ceiling; The Last Judgment (Michelangelo); Gallery of Sistine Chapel ceiling',
		author: 'Wikipedia contributors',
		year: 2026,
		url: 'https://en.wikipedia.org/wiki/Sistine_Chapel'
	},
	{
		title: 'Volta della Cappella Sistina',
		author: 'Wikipedia contributors (Italian)',
		year: 2026,
		url: 'https://it.wikipedia.org/wiki/Volta_della_Cappella_Sistina'
	},
	{
		title: 'Sistine Chapel: north wall, south wall, pontiffs',
		author: 'Musei Vaticani',
		year: 2026,
		url: 'https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/cappella-sistina.html'
	},
	{
		title: 'The Ancestors of Christ in the Lunettes',
		author: 'Web Gallery of Art',
		year: 2026,
		url: 'https://www.wga.hu/html_m/m/michelan/3sistina/6lunette/lunettes.html'
	},
	{
		title: 'The Sistine Chapel (wall and ceiling layout)',
		author: 'artbible.info',
		year: 2026,
		url: 'https://www.artbible.info/art/sistine-chapel.html'
	},
	{
		title: 'Sistine Chapel ceiling and wall fresco files and descriptions',
		author: 'Wikimedia Commons',
		year: 2026,
		url: 'https://commons.wikimedia.org/wiki/Category:Sistine_Chapel'
	},
	{
		title:
			'Le vite de\u2019 più eccellenti pittori, scultori e architettori (Life of Michelangelo; Life of Cosimo Rosselli), as cited in the above',
		author: 'Giorgio Vasari',
		year: 1568
	},
	{
		title: 'Vita di Michelagnolo Buonarroti, as cited in the above',
		author: 'Ascanio Condivi',
		year: 1553
	}
];
// RECORDS_END

export function inEra(f, era) {
	return era >= f.from && (f.until === null || era < f.until);
}

export function firstEra(f) {
	return ERAS.find((e) => inEra(f, e));
}
