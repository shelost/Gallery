// What makes one picture of a creator's post unfit for the site, measured on its bytes.
// Shared by the publish gate (validate.mjs) and its tests. Plain thresholds, no model: each check names one
// way a tile has gone wrong on the live site before. A richer capture gate lives in daydream-svelte
// (scripts/ovid/capture-gate.ts); these codes and numbers are meant to agree with it, not replace it.
import sharp from 'sharp';

/* Full size: the pictures here are Instagram's own (1080 wide), clips of the post page (about 900 wide) and reel
   frames (720 wide). Instagram's previews and grid thumbnails are 640 wide or less. Measured Dec 20 across the four
   creators: nothing kept on purpose is narrower than 720. */
export const MIN_WIDTH = 720;
/* A cover whose brightest 2% of pixels sit below this is dim on the grid. Measured Dec 20: covers captured under
   Instagram's grey overlay sit at 78 to 89; the darkest real cover, a moody photo, at 157. */
export const MIN_COVER_P98 = 140;
/* Feed posts run from 1.91:1 to 3:4 (height / width 0.52 to 1.33); reels are 9:16 (1.78). A picture taller than
   a reel is a phone screen, and a feed picture taller than 3:4 with flat bars at both ends is one too: a
   screenshot of Instagram, not the post's own picture. */
export const MAX_FEED_ASPECT = 1.4;
export const MAX_ASPECT = 1.95;

/** Size, shape and brightness of one picture. Null when the bytes aren't a picture. */
export async function measure(bytes) {
	try {
		const img = sharp(bytes, { failOn: 'none' }).rotate();
		const meta = await img.metadata();
		const swap = (meta.orientation ?? 1) >= 5;
		const width = swap ? meta.height : meta.width;
		const height = swap ? meta.width : meta.height;
		const { data, info } = await img.clone().resize(160, 160, { fit: 'inside' }).greyscale().raw().toBuffer({ resolveWithObject: true });
		const hist = new Uint32Array(256);
		for (const v of data) hist[v]++;
		const n = info.width * info.height;
		return { width, height, p98: percentile(hist, n, 0.98), p50: percentile(hist, n, 0.5), bands: bands(data, info.width, info.height) };
	} catch {
		return null;
	}
}

function percentile(hist, n, q) {
	let seen = 0;
	for (let v = 0; v < 256; v++) if ((seen += hist[v]) >= q * n) return v;
	return 255;
}

/* Instagram's own chrome on a screenshot: a flat white or black bar across the top (status bar and header) and
   the bottom (actions and tab bar). True when both ends are flat and the same colour. */
function bands(data, w, h) {
	const flat = (y0, y1) => {
		let sum = 0, sq = 0, n = 0;
		for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { const v = data[y * w + x]; sum += v; sq += v * v; n++; }
		const mean = sum / n;
		return { mean, sd: Math.sqrt(Math.max(0, sq / n - mean * mean)) };
	};
	const top = flat(0, Math.max(1, Math.round(h * 0.06)));
	const bottom = flat(Math.round(h * 0.9), h);
	const ui = (b) => b.sd < 6 && (b.mean > 245 || b.mean < 12);
	return ui(top) && ui(bottom) && Math.abs(top.mean - bottom.mean) < 20;
}

/**
 * What is wrong with one picture, as [{ code, detail }] (empty when it's fine). role is 'cover' or 'slide';
 * reel says whether the post is a reel (its frames are 9:16, taller than any feed post).
 */
export function judge(m, { role = 'slide', reel = false } = {}) {
	if (!m) return [{ code: 'unreadable', detail: 'not a picture sharp can read' }];
	const out = [];
	if (m.width < MIN_WIDTH) out.push({ code: 'small', detail: `${m.width}×${m.height}, under ${MIN_WIDTH} wide` });
	const aspect = m.height / m.width;
	if (aspect > MAX_ASPECT || (!reel && aspect > MAX_FEED_ASPECT && m.bands)) out.push({ code: 'ig-ui', detail: `${m.width}×${m.height}${m.bands ? ', flat bars top and bottom' : ''}: a screenshot of Instagram, not the post's picture` });
	if (role === 'cover' && m.p98 < MIN_COVER_P98) out.push({ code: 'dim', detail: `brightest 2% at ${m.p98}, under ${MIN_COVER_P98}` });
	return out;
}
