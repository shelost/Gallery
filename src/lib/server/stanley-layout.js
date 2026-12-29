/*
 * Stanley's slide layout, opened as editable text in the carousel editor.
 *
 * Stanley's route returns each finished slide's layout beside its picture: the slide's layers (photos, words, shapes,
 * pictures, icons), each placed in a 360-px-wide slide, the same space the editor works in. A slide that is one
 * photo filling the slide with words on it (most of them) converts without loss: the photo becomes the slide's photo,
 * each word layer a text item with its font, size, colour, box, alignment and place. Any other slide (a collage, a
 * shape or a sticker, a coloured card with no photo) stays the finished picture, so it looks exactly as Stanley drew
 * it; its words are then part of the picture.
 */

export const SLIDE_WIDTH = 360;
/* The editor's own box padding and corners, in em; Stanley scales the padding with one number. */
const PAD_X = 0.5;
const PAD_Y = 0.3;

/* Fonts the editor draws under the same name as Stanley. */
const SAME = new Set([
	'CrimsonText', 'CrimsonTextRegular', 'InterRegular', 'InterBold', 'PlusJakartaSans', 'TikTokSans', 'ChirpRegular',
	'ChirpBold', 'AscenderSansBold', 'Advercase', 'AdvercaseLight'
]);
/* Stanley's fonts the editor lacks, as the nearest face it has, with Stanley's weight where it differs. */
const NEAREST = {
	// Stanley draws "Classic" as heavy Inter; the editor's Classic is TikTok Sans.
	InstagramSans: { fontFamily: 'InterBold', weight: 800 },
	DejaVuSans: { fontFamily: 'InterRegular' },
	DejaVuSansBold: { fontFamily: 'InterBold' },
	NotoSans: { fontFamily: 'InterRegular' },
	NotoSansBold: { fontFamily: 'InterBold' },
	DejaVuSerif: { fontFamily: 'LibreBaskervilleRegular' },
	DejaVuSerifBold: { fontFamily: 'LibreBaskervilleBold' },
	NotoSerif: { fontFamily: 'LibreBaskervilleRegular' },
	NotoSerifBold: { fontFamily: 'LibreBaskervilleBold' },
	DejaVuCondensed: { fontFamily: 'BarlowCondensedMedium' },
	DejaVuCondensedBold: { fontFamily: 'BarlowCondensedBold' },
	DejaVuMono: { fontFamily: 'SourceCodeProRegular' },
	LatoBlack: { fontFamily: 'MontserratBold', weight: 900 }
};

const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const pick = (v, allowed, d) => (allowed.includes(v) ? v : d);
const colour = (v, d) => (typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v) ? v : d);

/** The editor font for one of Stanley's: { fontFamily, weight? }. Unknown: Inter. */
export function fontOf(name) {
	if (SAME.has(name)) return { fontFamily: name };
	return NEAREST[name] ?? { fontFamily: 'InterBold' };
}

/** One of Stanley's word layers as an editor text item; null when it has no words. */
export function textItemOf(el, i = 0) {
	const text = typeof el?.text === 'string' ? el.text : '';
	if (!text.trim()) return null;
	const s = el.textStyle ?? {};
	const font = fontOf(s.fontFamily);
	const t = el.transform ?? {};
	const pad = num(s.paddingScale, 1);
	return {
		id: typeof el.id === 'string' && el.id ? el.id : `stanley-text-${i}`,
		text,
		textStyle: {
			fontFamily: font.fontFamily,
			backdropStyle: pick(s.backdropStyle, ['transparent', 'outline', 'rectangle'], 'transparent'),
			color: colour(s.color, '#ffffff'),
			outlineColor: colour(s.outlineColor, '#000000'),
			textAlign: pick(s.textAlign, ['left', 'center', 'right'], 'center'),
			italic: s.italic === true,
			textCase: pick(s.textCase, ['none', 'uppercase'], 'none'),
			...(font.weight ? { weight: font.weight } : {}),
			// Stanley's size is px in the 360-px slide; the editor's is a share of the slide's width.
			...(num(el.size, 0) > 0 ? { size: Math.round((el.size / SLIDE_WIDTH) * 10000) / 10000 } : {}),
			...(pad !== 1 ? { boxPadX: PAD_X * pad, boxPadY: PAD_Y * pad } : {})
		},
		transform: {
			x: num(t.x, 0),
			y: num(t.y, 0),
			scale: num(t.scale, 1),
			rotation: num(t.rotation, 0),
			...(num(el.maxWidth, 0) > 0 ? { width: el.maxWidth } : {})
		}
	};
}

/* Whether a photo layer fills the whole slide as a plain cover photo, the one kind the editor's slide photo is. */
function fillsSlide(el, heightRatio) {
	if (el.fit === 'contain') return false;
	if (el.frame == null) return true;
	const t = el.transform ?? {};
	return (
		near(num(el.frame.w, 0), SLIDE_WIDTH, 2) &&
		near(num(el.frame.h, 0), SLIDE_WIDTH * heightRatio, 2) &&
		near(num(t.x, 0), 0, 1) &&
		near(num(t.y, 0), 0, 1) &&
		near(num(t.scale, 1), 1, 0.01) &&
		near(num(t.rotation, 0), 0, 0.5)
	);
}

const HEIGHT = { '16:9': 9 / 16, '4:3': 3 / 4, '1:1': 1, '4:5': 5 / 4, '3:4': 4 / 3, '9:16': 16 / 9 };

/**
 * What the editor can open of one of Stanley's slides: { photoUrl, photoTransform?, textItems } or null when the
 * slide must stay its finished picture. `photoUrl` is where Stanley's photo is (to be copied in).
 */
export function editablePlan(layout, aspect = '4:5') {
	if (!layout || typeof layout !== 'object') return null;
	const heightRatio = HEIGHT[aspect] ?? 5 / 4;
	const elements = Array.isArray(layout.elements) ? layout.elements : null;

	if (!elements || !elements.length) {
		// An older slide: one photo and its word items, already in the editor's own terms.
		if (typeof layout.photoUri !== 'string' || !layout.photoUri || layout.tweetCard) return null;
		const items = (Array.isArray(layout.textItems) ? layout.textItems : []).map(textItemOf).filter(Boolean);
		return { photoUrl: layout.photoUri, textItems: items };
	}

	const photos = elements.filter((e) => e?.kind === 'photo');
	const words = elements.filter((e) => e?.kind === 'text');
	if (photos.length !== 1 || words.length + 1 !== elements.length) return null;
	const [photo] = photos;
	if (typeof photo.uri !== 'string' || !photo.uri || !fillsSlide(photo, heightRatio)) return null;
	// Words under the photo would be hidden in Stanley's picture and shown in the editor's.
	if (words.some((w) => num(w.z, 0) < num(photo.z, 0))) return null;

	const crop = photo.frame == null ? null : photo.crop;
	const photoTransform =
		crop && (num(crop.zoom, 1) !== 1 || num(crop.x, 0) !== 0 || num(crop.y, 0) !== 0)
			? { x: num(crop.x, 0), y: num(crop.y, 0), scale: num(crop.zoom, 1), rotation: 0 }
			: null;
	const textItems = [...words]
		.sort((a, b) => num(a.z, 0) - num(b.z, 0))
		.map(textItemOf)
		.filter(Boolean);
	return { photoUrl: photo.uri, ...(photoTransform ? { photoTransform } : {}), textItems };
}
