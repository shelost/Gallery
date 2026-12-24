// The moments of one reel, for /slides/internal/remix: 5 to 10 stills from the reel's video, so its card can show the
// reel as a row of frames above the carousel made from it.
//
//   node --env-file=.env.development.local scripts/audit-reel-moments.mjs --handle <h> --code <reel code> --video <file.mp4>
//     → picks the moments and writes them, with a contact sheet, to a folder outside the repo; nothing is uploaded.
//   … the same, plus --upload [--skip 3,7]
//     → once the sheet has been looked at: drops the moments named in --skip and puts the rest in the audit's
//       bucket through the cloud generator, as <h>/reels/<code>/moments.json and <h>/reels/<code>/NN.jpg.
//
// The video is never read from Instagram here: it has to be a file already on this machine. Nothing it writes
// goes in the repo. Every upload is looked at first, because a frame can show someone who must never be on the
// page (Jess's children), and no check here can tell.
//
// How the moments are picked (no model): the reel's shots, by ffmpeg's scene-change score. The hook (the
// first half second, what the cover answers to) and the payoff (the last second) are always in; between them
// go the strongest cuts, each taken just after it so a new caption has landed, no two closer than the reel's
// length over 1.6 × the count; any count left is filled at the middle of the widest gap. The count is one per
// five seconds, or one per shot when the reel cuts faster (a list with a shot per point), 5 at least and 10
// at most. Each moment is then the sharpest of a few frames around it (the variance of the Laplacian, as
// frames.json measures library frames), so a blink or a whip pan isn't the one kept.
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';

const run = promisify(execFile);
const arg = (name) => {
	const i = process.argv.indexOf(`--${name}`);
	return i > 0 ? process.argv[i + 1] : undefined;
};
const handle = arg('handle'), code = arg('code'), video = arg('video');
const upload = process.argv.includes('--upload');
const skip = new Set(String(arg('skip') ?? '').split(',').filter(Boolean).map(Number));
if (!/^[\w.]{1,40}$/.test(handle ?? '') || !/^[\w-]{5,40}$/.test(code ?? '') || !video) {
	throw new Error('usage: --handle <handle> --code <reel code> --video <file> [--upload [--skip 3,7]]');
}
const out = arg('out') ?? join(tmpdir(), 'reel-moments', handle, code);

const MIN = 5, MAX = 10, EVERY = 5, WIDTH = 720;

async function duration(file) {
	const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
	const d = Number(stdout.trim());
	if (!(d > 0)) throw new Error(`no duration for ${file}`);
	return d;
}

/** Each cut in the video, with how different the shot after it is (0 to 1). */
async function cuts(file) {
	const { stdout } = await run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-an', '-vf', "scale=320:-2,select='gt(scene,0.18)',metadata=print:file=-", '-f', 'null', '-'], { maxBuffer: 64 << 20 });
	const found = [];
	let t = null;
	for (const line of stdout.split('\n')) {
		const at = line.match(/pts_time:([\d.]+)/);
		if (at) t = Number(at[1]);
		const s = line.match(/lavfi\.scene_score=([\d.]+)/);
		if (s && t != null) found.push({ t, score: Number(s[1]) });
	}
	return found;
}

/** The moments' times, each with why it is there. */
function pick(dur, found) {
	/* A reel cut into more shots than one per five seconds (a list, a shot per point) gets a moment per shot. */
	let shots = 1, last = -Infinity;
	for (const c of found) if (c.t - last >= 1.5) { shots++; last = c.t; }
	const n = Math.max(MIN, Math.min(MAX, Math.max(Math.round(dur / EVERY), shots + 1)));
	const gap = dur / (n * 1.6);
	const chosen = [{ t: Math.min(0.5, dur * 0.05), why: 'hook' }, { t: Math.max(dur - 1, dur * 0.95), why: 'end' }];
	const far = (t) => chosen.every((c) => Math.abs(c.t - t) >= gap);
	for (const c of found.slice().sort((a, b) => b.score - a.score)) {
		if (chosen.length >= n) break;
		const t = Math.min(c.t + 0.5, dur - 0.1);
		if (far(t)) chosen.push({ t, why: 'cut', after: c.t });
	}
	while (chosen.length < n) {
		const s = chosen.map((c) => c.t).sort((a, b) => a - b);
		let at = 0;
		for (let i = 1; i + 1 < s.length; i++) if (s[i + 1] - s[i] > s[at + 1] - s[at]) at = i;
		chosen.push({ t: (s[at] + s[at + 1]) / 2, why: 'fill' });
	}
	return chosen.sort((a, b) => a.t - b.t);
}

async function frameAt(file, t) {
	const { stdout } = await run('ffmpeg', ['-v', 'error', '-ss', t.toFixed(3), '-i', file, '-frames:v', '1', '-vf', `scale='min(${WIDTH},iw)':-2`, '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { encoding: 'buffer', maxBuffer: 32 << 20 });
	return stdout;
}

/** Sharpness: the variance of the Laplacian on a grey copy whose short side is 360 px. */
async function sharpness(jpg) {
	const { channels } = await sharp(jpg).greyscale().resize(360, 360, { fit: 'outside' }).convolve({ width: 3, height: 3, kernel: [0, 1, 0, 1, -4, 1, 0, 1, 0], offset: 128 }).stats();
	return Math.round(channels[0].stdev ** 2);
}

/** The sharpest frame near a moment; after a cut, only frames from the new shot. */
async function best(file, dur, m) {
	const offsets = m.why === 'cut' ? [-0.25, 0, 0.25, 0.5] : [-0.3, -0.15, 0, 0.15, 0.3];
	let top = null;
	for (const o of offsets) {
		const t = Math.max(0, Math.min(dur - 0.05, m.t + o));
		if (m.after != null && t < m.after + 0.15) continue;
		const jpg = await frameAt(file, t).catch(() => null);
		if (!jpg?.length) continue;
		const sharp = await sharpness(jpg);
		if (!top || sharp > top.sharp) top = { t, jpg, sharp };
	}
	return top;
}

const dur = await duration(video);
const moments = [];
for (const m of pick(dur, await cuts(video))) {
	const f = await best(video, dur, m);
	if (f) moments.push({ t: Math.round(f.t * 10) / 10, why: m.why, sharp: f.sharp, jpg: f.jpg });
}
await mkdir(out, { recursive: true });
for (const [i, m] of moments.entries()) await writeFile(join(out, `${String(i + 1).padStart(2, '0')}.jpg`), m.jpg);

/* A contact sheet, numbered as --skip counts them, to look at before anything goes up. */
const tile = 200;
const tiles = await Promise.all(moments.map((m) => sharp(m.jpg).resize(tile, Math.round(tile * 16 / 9), { fit: 'cover' }).toBuffer()));
const tileH = Math.round(tile * 16 / 9);
const labels = moments.map((m, i) => Buffer.from(`<svg width="${tile}" height="28"><rect width="100%" height="100%" fill="#000" opacity=".6"/><text x="8" y="19" font-family="sans-serif" font-size="15" fill="#fff">${i + 1} · ${m.t.toFixed(1)}s · ${m.why}</text></svg>`));
await sharp({ create: { width: tile * moments.length + 8 * (moments.length - 1), height: tileH, channels: 3, background: '#fff' } })
	.composite(moments.flatMap((m, i) => [{ input: tiles[i], left: i * (tile + 8), top: 0 }, { input: labels[i], left: i * (tile + 8), top: tileH - 28 }]))
	.jpeg({ quality: 80 }).toFile(join(out, 'sheet.jpg'));

const kept = moments.filter((_, i) => !skip.has(i + 1));
console.log(`${code}: ${dur.toFixed(1)}s, ${moments.length} moments (${moments.map((m, i) => `${i + 1}@${m.t}s ${m.why}`).join(', ')})`);
console.log(`look at ${join(out, 'sheet.jpg')} before --upload`);
if (!upload) process.exit(0);
if (kept.length < MIN) throw new Error(`only ${kept.length} moments left after --skip; ${MIN} is the least the page shows`);

const { AUDIT_WORKER_URL: url, AUDIT_WORKER_TOKEN: key } = process.env;
if (!url || !key) throw new Error('needs AUDIT_WORKER_URL and AUDIT_WORKER_TOKEN');
const put = async (path, body, type) => {
	const res = await fetch(`${url.replace(/\/$/, '')}/files/${path}`, { method: 'PUT', headers: { authorization: `Bearer ${key}`, 'content-type': type }, body });
	if (!res.ok) throw new Error(`${path}: ${res.status}`);
};
const dir = `${handle}/reels/${code}`;
const record = { code, handle, duration: Math.round(dur * 10) / 10, made: new Date().toISOString(), method: 'scene cuts, hook and payoff, sharpest nearby frame', moments: [] };
for (const [i, m] of kept.entries()) {
	const name = `${String(i + 1).padStart(2, '0')}.jpg`;
	await put(`${dir}/${name}`, m.jpg, 'image/jpeg');
	const { width: w, height: h } = await sharp(m.jpg).metadata();
	record.moments.push({ t: m.t, src: `${dir}/${name}`, why: m.why, w, h });
}
await put(`${dir}/moments.json`, JSON.stringify(record), 'application/json');
console.log(`uploaded ${kept.length} moments to ${dir}/`);
