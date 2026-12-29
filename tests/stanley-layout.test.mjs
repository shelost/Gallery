// Stanley's slide layout opened as editable text in the carousel editor. One test per way it could go wrong quietly:
//   1. A slide with something the editor's slide can't hold (a shape, a sticker, a second photo, a photo in a frame or
//      letterboxed, no photo at all) opens editable and silently drops that part. It must stay the finished picture.
//   2. Words Stanley drew under the photo (hidden) would show on top in the editor.
//   3. Words land at another size, place or width than Stanley drew them.
//   4. A font the editor doesn't have reaches it, and the words draw in some fallback.
//   5. A photo Stanley zoomed or panned opens unzoomed.
// Everything below is made-up data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { editablePlan, fontOf, textItemOf } from '../src/lib/server/stanley-layout.js';

const photo = (over = {}) => ({ kind: 'photo', id: 'p', z: 0, transform: { x: 0, y: 0, scale: 1, rotation: 0 }, photoId: 'x', uri: 'https://photos.example.test/p.jpg', width: 1080, height: 1350, frame: null, ...over });
const words = (over = {}) => ({
	kind: 'text', id: 't', z: 1, text: 'Made-up words', transform: { x: 12, y: -80, scale: 1.1, rotation: -3 },
	textStyle: { fontFamily: 'InterBold', backdropStyle: 'rectangle', color: '#111111', outlineColor: '#ffeeaa', textAlign: 'left', italic: true, textCase: 'uppercase' },
	...over
});
const slide = (elements) => ({ slideIndex: 0, photoUri: null, elements });

/* The editor's fonts (packages/assembly FONTS), by name. */
const EDITOR_FONTS = new Set('CrimsonTextRegular CrimsonText InstagramSans InterRegular InterBold PlusJakartaSans TikTokSans ChirpRegular ChirpBold AscenderSansBold AdvercaseLight Advercase ArimoRegular ArimoBold RubikDistressed GreatVibes SwitzerRegular SwitzerBold InstrumentSerif UnboundedRegular UnboundedBold InterTightRegular InterTightBold BarlowCondensedMedium BarlowCondensedBold SourceCodeProRegular SourceCodeProBold LibreBaskervilleRegular LibreBaskervilleBold PlayfairDisplayRegular PlayfairDisplayBold DMSerifDisplay Allura Damion PoppinsRegular PoppinsBold Anton BebasNeue DynaPuffRegular DynaPuffBold Bangers OxygenRegular OxygenBold RubikRegular RubikBold MontserratRegular MontserratBold PublicSansRegular PublicSansBold OnestRegular OnestBold NunitoRegular NunitoBold JosefinSansRegular JosefinSansBold Allison PlaypenSansRegular PlaypenSansBold Bevan'.split(' '));
/* Stanley's fonts (packages/carousel FONT_REGISTRY), by name. */
const STANLEY_FONTS = 'CrimsonText InstagramSans InterRegular InterBold ChirpRegular ChirpBold AscenderSansBold PlusJakartaSans TikTokSans Advercase AdvercaseLight DejaVuSans DejaVuSansBold DejaVuSerif DejaVuSerifBold DejaVuCondensed DejaVuCondensedBold DejaVuMono NotoSans NotoSansBold NotoSerif NotoSerifBold LatoBlack'.split(' ');

/* 1 */
test('a slide the editor cannot hold stays its picture', () => {
	const cases = {
		shape: [photo(), words(), { kind: 'shape', id: 's', z: 2, shape: 'rect', w: 100, h: 20, transform: { x: 0, y: 0, scale: 1, rotation: 0 } }],
		sticker: [photo(), words(), { kind: 'asset', id: 'a', z: 2, uri: 'x', width: 10, height: 10, r2Key: null, transform: { x: 0, y: 0, scale: 1, rotation: 0 } }],
		icon: [photo(), { kind: 'vector', id: 'v', z: 2, w: 20, color: '#ffffff', source: { icon: 'heart' }, transform: { x: 0, y: 0, scale: 1, rotation: 0 } }],
		twoPhotos: [photo(), photo({ id: 'p2' }), words()],
		framed: [photo({ frame: { w: 180, h: 225 }, transform: { x: -90, y: 0, scale: 1, rotation: 0 } }), words()],
		letterboxed: [photo({ fit: 'contain' }), words()],
		noPhoto: [words()]
	};
	for (const [name, elements] of Object.entries(cases)) assert.equal(editablePlan(slide(elements)), null, name);
	assert.equal(editablePlan({ slideIndex: 0, photoUri: 'https://x.test/p.jpg', tweetCard: {} }), null, 'tweet card');
	assert.ok(editablePlan(slide([photo(), words()])), 'a photo with words opens');
	assert.ok(editablePlan(slide([photo({ frame: { w: 360, h: 450 } }), words()])), 'a frame the size of the slide is the slide');
});

/* 2 */
test('words drawn under the photo keep the slide a picture', () => {
	assert.equal(editablePlan(slide([photo({ z: 2 }), words({ z: 1 })])), null);
});

/* 3 */
test('words keep their size, place, width, look and order', () => {
	const plan = editablePlan(slide([photo(), words({ id: 'b', z: 3, size: 36, maxWidth: 280 }), words({ id: 'a', z: 1, text: 'First' })]));
	assert.deepEqual(plan.textItems.map((t) => t.id), ['a', 'b'], 'drawn back to front');
	const b = plan.textItems[1];
	assert.equal(b.textStyle.size, 0.1, '36 px of a 360-px slide');
	assert.deepEqual(b.transform, { x: 12, y: -80, scale: 1.1, rotation: -3, width: 280 });
	assert.deepEqual(
		{ ...b.textStyle, size: undefined },
		{ fontFamily: 'InterBold', backdropStyle: 'rectangle', color: '#111111', outlineColor: '#ffeeaa', textAlign: 'left', italic: true, textCase: 'uppercase', size: undefined }
	);
	assert.equal('size' in plan.textItems[0].textStyle, false, 'no size: the editor default, as Stanley drew it');
	assert.equal(textItemOf(words({ text: '   ' })), null, 'an empty layer is dropped');
	const padded = textItemOf(words({ textStyle: { ...words().textStyle, paddingScale: 2 } }));
	assert.deepEqual([padded.textStyle.boxPadX, padded.textStyle.boxPadY], [1, 0.6]);
});

/* 4 */
test('every one of Stanley\u2019s fonts opens as a font the editor has', () => {
	for (const name of [...STANLEY_FONTS, 'SomethingNew', undefined]) assert.ok(EDITOR_FONTS.has(fontOf(name).fontFamily), String(name));
	assert.deepEqual(fontOf('InstagramSans'), { fontFamily: 'InterBold', weight: 800 }, "Stanley's Classic is heavy Inter");
});

/* 5 */
test('a zoomed or panned photo opens as Stanley framed it', () => {
	const plan = editablePlan(slide([photo({ frame: { w: 360, h: 450 }, crop: { zoom: 1.4, x: -20, y: 10 } }), words()]));
	assert.deepEqual(plan.photoTransform, { x: -20, y: 10, scale: 1.4, rotation: 0 });
	assert.equal(editablePlan(slide([photo(), words()])).photoTransform, undefined, 'an unframed photo is a plain cover');
});
