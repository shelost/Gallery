// Uploads a creator's reel videos to the private Vercel Blob store, at audit/<handle>/reels/<code>.mp4, for the
// reel viewer on their Posts tab (served signed-in by /audit/reel/<handle>/<code>).
// Run: BLOB_READ_WRITE_TOKEN=… node scripts/audit-reel-videos.mjs <handle> <file.mp4 …> [--dry]
// Each file is named for its shortcode (<code>.mp4). Nothing goes up unless it passes every check first:
//   - the reel is on their Posts tab: a reel in <handle>/analysis.json `posts`, not in trained/page.json `hide`;
//   - ffprobe reads it and ffmpeg decodes its first second (it plays);
//   - it is portrait, its duration is above 0 (and under 15 minutes), and its size is sensible (50 KB to 60 MB).
// A failing file is logged and skipped. A video already stored is left alone. Only .mp4 files are taken, so a
// capture's .info.json (and its comments) never goes up.
import { execFileSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { basename } from 'node:path';
import { get, head, put } from '@vercel/blob';

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) throw new Error('Set BLOB_READ_WRITE_TOKEN first.');
const dry = process.argv.includes('--dry');
const [handle, ...files] = process.argv.slice(2).filter((a) => a !== '--dry');
if (!/^[\w.]{1,40}$/.test(handle ?? '') || !files.length) throw new Error('Usage: audit-reel-videos.mjs <handle> <file.mp4 …> [--dry]');

const MIN_BYTES = 50_000;
const MAX_BYTES = 60_000_000;
const MAX_SECONDS = 15 * 60;

async function readJson(path) {
	const got = await get(`audit/${path}`, { access: 'private', token, useCache: false }).catch(() => null);
	return got?.statusCode === 200 ? JSON.parse(await new Response(got.stream).text()) : null;
}
const analysis = await readJson(`${handle}/analysis.json`);
if (!analysis?.posts) throw new Error(`No analysis for ${handle}.`);
const hide = new Set((await readJson(`${handle}/trained/page.json`))?.hide?.map(String) ?? []);
const isReel = (p) => /reel|clip|video/i.test(p?.kind || '');

/* Why this file may not go up, or null when it may. */
async function refuse(file, code) {
	if (!file.endsWith('.mp4')) return 'not an .mp4';
	if (!/^[\w-]{6,20}$/.test(code)) return 'not named for a shortcode';
	if (!isReel(analysis.posts[code])) return 'not a reel on their Posts tab';
	if (hide.has(code)) return 'hidden from their Posts tab';
	const { size } = await stat(file);
	if (size < MIN_BYTES || size > MAX_BYTES) return `size ${size} bytes is outside ${MIN_BYTES}–${MAX_BYTES}`;
	let probe;
	try {
		probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file], { encoding: 'utf8' }));
	} catch {
		return 'ffprobe cannot read it';
	}
	const v = probe.streams?.find((s) => s.codec_type === 'video');
	if (!v) return 'no video stream';
	const turned = Math.abs(Number(v.side_data_list?.find((d) => 'rotation' in d)?.rotation ?? v.tags?.rotate ?? 0)) % 180 === 90;
	const [w, h] = turned ? [v.height, v.width] : [v.width, v.height];
	if (!(h > w)) return `not portrait (${w}×${h})`;
	const seconds = Number(probe.format?.duration);
	if (!(seconds > 0) || seconds > MAX_SECONDS) return `duration ${probe.format?.duration} is not between 0 and ${MAX_SECONDS}s`;
	try {
		execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-t', '1', '-i', file, '-f', 'null', '-'], { stdio: 'pipe' });
	} catch {
		return 'ffmpeg cannot decode its first second';
	}
	return null;
}

let up = 0;
for (const file of files) {
	const code = basename(file).replace(/\.mp4$/, '');
	const why = await refuse(file, code);
	if (why) {
		console.log(`skip ${code}: ${why}`);
		continue;
	}
	const key = `audit/${handle}/reels/${code}.mp4`;
	if (await head(key, { token }).catch(() => null)) {
		console.log(`have ${code}`);
		continue;
	}
	if (!dry) await put(key, await readFile(file), { access: 'private', token, addRandomSuffix: false, allowOverwrite: false, contentType: 'video/mp4' });
	console.log(`${dry ? 'would upload' : 'uploaded'} ${code}`);
	up++;
}
console.log(`${up} of ${files.length} ${dry ? 'would go up' : 'uploaded'}`);
