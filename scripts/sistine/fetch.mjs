// Fetches the Commons photographs named in the catalogue and writes optimised
// WebP copies: node scripts/sistine/fetch.mjs [--only id,id] [--ceiling-only]
// Originals are cached in scripts/sistine/.cache/ (git-ignored, never committed).
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { FRESCOES } from '../../src/lib/sistine/frescoes.js';

const root = new URL('../../', import.meta.url);
const p = (rel) => new URL(rel, root);
const CACHE = p('scripts/sistine/.cache/');
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'sistine-fetch/0.1 (static site build)';
const CEILING_TITLE = process.env.CEILING_TITLE || 'File:Sistine Chapel ceiling photo 2.jpg';

mkdirSync(CACHE, { recursive: true });
mkdirSync(p('static/sistine/frescoes/lo/'), { recursive: true });
mkdirSync(p('static/sistine/lo/'), { recursive: true });

// The starry-ceiling texture is baked by scripts/blender/sistine.py; never overwrite it here.
const SKIP = new Set(['starry-ceiling']);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, tries = 8) {
	for (let i = 0; i < tries; i++) {
		const res = await fetch(url, { headers: { 'User-Agent': UA } });
		if (res.ok) return res;
		if (res.status === 429 || res.status >= 500) {
			const ra = Number(res.headers.get('retry-after'));
			await sleep(Math.min(ra > 0 ? ra * 1000 : 20000 * (i + 1), 120000));
			continue;
		}
		throw new Error(`${res.status} ${url}`);
	}
	throw new Error(`gave up on ${url}`);
}

const strip = (s) =>
	(s ?? '')
		.replace(/<[^>]*>/g, '')
		.replace(/&amp;/g, '&')
		.replace(/&quot;/g, '"')
		.replace(/&#039;/g, "'")
		.replace(/\s+/g, ' ')
		.trim();

async function info(title, width) {
	const q = new URLSearchParams({
		action: 'query',
		format: 'json',
		titles: title,
		prop: 'imageinfo',
		iiprop: 'url|size|extmetadata',
		iiurlwidth: String(width)
	});
	const j = await (await get(`${API}?${q}`)).json();
	const page = Object.values(j.query.pages)[0];
	const ii = page?.imageinfo?.[0];
	if (!ii) throw new Error(`no such file ${title}`);
	return ii;
}

async function original(key, title, width) {
	const file = new URL(`${key}.jpg`, CACHE);
	const meta = new URL(`${key}.json`, CACHE);
	let ii;
	if (existsSync(file) && existsSync(meta)) return { file: file.pathname, ii: JSON.parse(readFileSync(meta, 'utf8')) };
	ii = await info(title, width);
	// Use the scaled rendition when the original is much larger than needed.
	const url = ii.width > width ? ii.thumburl : ii.url;
	const buf = Buffer.from(await (await get(url)).arrayBuffer());
	writeFileSync(file, buf);
	writeFileSync(meta, JSON.stringify(ii));
	await sleep(5000);
	return { file: file.pathname, ii };
}

function credit(title, ii) {
	const m = ii.extmetadata ?? {};
	return {
		title,
		author: strip(m.Artist?.value) || 'Unknown',
		licence: strip(m.LicenseShortName?.value) || strip(m.UsageTerms?.value) || 'Public domain',
		url: ii.descriptionurl
	};
}

async function emit(file, crop, long, quality, out) {
	let img = sharp(file, { failOn: 'none' }).rotate();
	if (crop) {
		const { width, height } = await img.metadata();
		// metadata is pre-rotation; rotate() applies EXIF, so read size from a buffer pass
		const buf = await img.toBuffer();
		const m = await sharp(buf).metadata();
		const left = Math.round(crop.x0 * m.width);
		const top = Math.round(crop.y0 * m.height);
		img = sharp(buf).extract({
			left,
			top,
			width: Math.round(crop.x1 * m.width) - left,
			height: Math.round(crop.y1 * m.height) - top
		});
	}
	await img
		.resize({ width: long, height: long, fit: 'inside', withoutEnlargement: true })
		.webp({ quality })
		.toFile(out.pathname);
}

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const ceilingOnly = args.includes('--ceiling-only');
const credits = existsSync(p('src/lib/sistine/credits.json'))
	? JSON.parse(readFileSync(p('src/lib/sistine/credits.json'), 'utf8'))
	: {};
const problems = [];

if (!ceilingOnly) {
	for (const f of FRESCOES) {
		if (!f.commons || SKIP.has(f.id) || (only && !only.includes(f.id))) continue;
		try {
			const { file, ii } = await original(f.id, f.commons, f.crop ? 4096 : 2560);
			// Quality 82; step down only if a file would break the 600 KB budget.
			const full = p(`static/sistine/frescoes/${f.id}.webp`);
			for (const q of [82, 76, 70, 64]) {
				await emit(file, f.crop, 2048, q, full);
				if (readFileSync(full).length <= 600 * 1024) break;
			}
			await emit(file, f.crop, 256, 70, p(`static/sistine/frescoes/lo/${f.id}.webp`));
			credits[f.id] = credit(f.commons, ii);
			console.log('ok  ', f.id);
		} catch (e) {
			problems.push([f.id, f.commons, e.message]);
			console.log('FAIL', f.id, e.message);
		}
	}
}

if (!only) {
	try {
		const { file, ii } = await original('ceiling', CEILING_TITLE, 6144);
		const cfg = existsSync(p('scripts/sistine/ceiling.json'))
			? JSON.parse(readFileSync(p('scripts/sistine/ceiling.json'), 'utf8'))
			: {};
		let img = sharp(file, { failOn: 'none' }).rotate();
		if (cfg.rotate) img = img.rotate(cfg.rotate);
		if (cfg.flop) img = img.flop();
		if (cfg.flip) img = img.flip();
		const buf = await img.toBuffer();
		const m = await sharp(buf).metadata();
		const c = cfg.crop ?? { x0: 0, y0: 0, x1: 1, y1: 1 };
		const left = Math.round(c.x0 * m.width);
		const top = Math.round(c.y0 * m.height);
		const cropped = await sharp(buf)
			.extract({
				left,
				top,
				width: Math.round(c.x1 * m.width) - left,
				height: Math.round(c.y1 * m.height) - top
			})
			.toBuffer();
		await sharp(cropped)
			.resize({ width: 4096, height: 4096, fit: 'inside', withoutEnlargement: true })
			.webp({ quality: 82 })
			.toFile(p('static/sistine/ceiling.webp').pathname);
		await sharp(cropped)
			.resize({ width: 512, height: 512, fit: 'inside' })
			.webp({ quality: 75 })
			.toFile(p('static/sistine/lo/ceiling.webp').pathname);
		credits.ceiling = credit(CEILING_TITLE, ii);
		console.log('ok   ceiling');
	} catch (e) {
		problems.push(['ceiling', CEILING_TITLE, e.message]);
	}
}

writeFileSync(p('src/lib/sistine/credits.json'), JSON.stringify(credits, null, '\t') + '\n');
if (problems.length) {
	console.table(problems.map(([id, title, error]) => ({ id, title, error })));
	process.exit(1);
}
