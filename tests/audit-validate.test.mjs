// The publish gate on a creator's Posts, one test per way a tile has gone wrong on the live site: a cover or
// slide missing from the store, a preview-sized picture, a cover captured dim (under Instagram's grey overlay),
// and a tile that is a screenshot of Instagram rather than the post. Synthetic pictures, fake handles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { localSource, validateHandle } from '../scripts/audit-gate/validate.mjs';

const picture = (width, height, v, extra = []) => sharp({ create: { width, height, channels: 3, background: { r: v, g: v, b: v } } }).composite(extra).jpeg().toBuffer();
/* A photo-like slide: a mid-grey field with a bright patch, so it isn't flat. */
const photo = (w = 1080, h = 1350) => picture(w, h, 120, [{ input: { create: { width: Math.round(w / 3), height: Math.round(h / 3), channels: 3, background: '#f4f4f4' } }, left: 40, top: 40 }]);
/* Instagram on a phone: white status bar and header, the post in the middle, white action and tab bars. */
const phoneShot = () => picture(1170, 2532, 255, [{ input: { create: { width: 1170, height: 1462, channels: 3, background: '#5a6470' } }, left: 0, top: 380 }]);

async function creator(root, handle, posts, files, page) {
	await mkdir(join(root, handle, 'examples'), { recursive: true });
	await writeFile(join(root, handle, 'analysis.json'), JSON.stringify({ posts }));
	for (const [name, bytes] of Object.entries(files)) await writeFile(join(root, handle, 'examples', name), await bytes);
	if (page) {
		await mkdir(join(root, handle, 'trained'), { recursive: true });
		await writeFile(join(root, handle, 'trained', 'page.json'), JSON.stringify(page));
	}
}

const codes = (r) => r.problems.map((p) => `${p.post}:${p.slide}:${p.code}`).sort();

test('a creator whose every post is whole, full size and bright passes', async () => {
	const root = await mkdtemp(join(tmpdir(), 'gate-'));
	await creator(root, 'fixture.good', {
		AAAAAAAAAAA: { kind: 'carousel', slides: ['AAAAAAAAAAA_01.jpg', 'AAAAAAAAAAA_02.png'] },
		BBBBBBBBBBB: { kind: 'reel', slides: ['BBBBBBBBBBB_01.jpg'] }
	}, { 'AAAAAAAAAAA_01.jpg': photo(), 'AAAAAAAAAAA_02.jpg': photo(), 'BBBBBBBBBBB_01.jpg': photo(720, 1280) });
	const r = await validateHandle(localSource(root), 'fixture.good');
	assert.equal(r.checked, 2);
	assert.deepEqual(codes(r), []);
});

test('each broken tile is named: missing, small, dim cover, screenshot of Instagram', async () => {
	const root = await mkdtemp(join(tmpdir(), 'gate-'));
	await creator(root, 'fixture.bad', {
		MISSINGCVR1: { kind: 'carousel', slides: ['MISSINGCVR1_01.jpg', 'MISSINGCVR1_02.jpg'] },
		// The page asks for .jpg where the pipeline wrote .png: a .png alone is a missing tile.
		PNGONLY0001: { kind: 'carousel', slides: ['PNGONLY0001_01.png'] },
		SMALLSLIDE1: { kind: 'carousel', slides: ['SMALLSLIDE1_01.jpg', 'SMALLSLIDE1_02.jpg'] },
		DIMCOVER001: { kind: 'carousel', slides: ['DIMCOVER001_01.jpg'] },
		PHONESHOT01: { kind: 'carousel', slides: ['PHONESHOT01_01.jpg'] },
		HIDDENPOST1: { kind: 'carousel', slides: ['HIDDENPOST1_01.jpg'] }
	}, {
		'MISSINGCVR1_02.jpg': photo(),
		'PNGONLY0001_01.png': photo(),
		'SMALLSLIDE1_01.jpg': photo(),
		'SMALLSLIDE1_02.jpg': photo(640, 800),
		'DIMCOVER001_01.jpg': picture(1080, 1350, 60, [{ input: { create: { width: 300, height: 300, channels: 3, background: '#555' } }, left: 10, top: 10 }]),
		'PHONESHOT01_01.jpg': phoneShot()
	}, { hide: ['HIDDENPOST1'] });
	const r = await validateHandle(localSource(root), 'fixture.bad');
	assert.equal(r.checked, 5, 'the hidden post is left out');
	assert.deepEqual(codes(r), ['DIMCOVER001:0:dim', 'MISSINGCVR1:0:missing', 'PHONESHOT01:0:ig-ui', 'PNGONLY0001:0:missing', 'SMALLSLIDE1:1:small']);
});

test('white text slides at 3:4 are not mistaken for screenshots', async () => {
	const root = await mkdtemp(join(tmpdir(), 'gate-'));
	const text = picture(898, 1196, 255, [{ input: { create: { width: 700, height: 300, channels: 3, background: '#111' } }, left: 99, top: 450 }]);
	await creator(root, 'fixture.text', { TEXTSLIDE01: { kind: 'carousel', slides: ['TEXTSLIDE01_01.jpg'] } }, { 'TEXTSLIDE01_01.jpg': text });
	assert.deepEqual(codes(await validateHandle(localSource(root), 'fixture.text')), []);
});

test('a creator with no analysis.json, or none of its posts, fails', async () => {
	const root = await mkdtemp(join(tmpdir(), 'gate-'));
	assert.deepEqual(codes(await validateHandle(localSource(root), 'fixture.none')), ['null:null:no-analysis']);
	await creator(root, 'fixture.empty', {}, {});
	assert.deepEqual(codes(await validateHandle(localSource(root), 'fixture.empty')), ['null:null:no-posts']);
});
