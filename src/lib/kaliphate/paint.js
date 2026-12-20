/**
 * Paints the globe's skin: an equirectangular canvas, west edge at 180°W, that three.js wraps
 * around a sphere. Also answers which territory a longitude and latitude fall in.
 */
import { INK, REGIONS, ROUTES } from './story.js';

/** @typedef {{ pts: Float32Array, x0: number, x1: number, y0: number, y1: number }} Ring */
/** @typedef {{ countries: Record<string, number[][]>, units: { iso: string, name: string, rings: number[][] }[], lakes: number[][], rivers: number[][] }} Atlas */

/** @param {number[]} packed twentieths of a degree, first vertex then steps @returns {Ring} */
function decode(packed) {
	const pts = new Float32Array(packed.length);
	let x = 0;
	let y = 0;
	let x0 = Infinity;
	let x1 = -Infinity;
	let y0 = Infinity;
	let y1 = -Infinity;
	for (let i = 0; i < packed.length; i += 2) {
		x += packed[i];
		y += packed[i + 1];
		const lon = x / 20;
		const lat = y / 20;
		pts[i] = lon;
		pts[i + 1] = lat;
		if (lon < x0) x0 = lon;
		if (lon > x1) x1 = lon;
		if (lat < y0) y0 = lat;
		if (lat > y1) y1 = lat;
	}
	return { pts, x0, x1, y0, y1 };
}

/** @param {[number, number][]} points @returns {Ring} */
function ringOf(points) {
	const pts = new Float32Array(points.flat());
	const lons = points.map((p) => p[0]);
	const lats = points.map((p) => p[1]);
	return { pts, x0: Math.min(...lons), x1: Math.max(...lons), y0: Math.min(...lats), y1: Math.max(...lats) };
}

/**
 * Decodes the atlas once and works out which region owns each shape.
 * @param {Atlas} atlas
 */
export function prepare(atlas) {
	/** @type {Record<string, string>} */
	const regionOfCountry = {};
	/** @type {Record<string, string>} */
	const regionOfUnit = {};
	for (const region of REGIONS) {
		for (const iso of region.countries ?? []) regionOfCountry[iso] = region.id;
		for (const key of region.units ?? []) regionOfUnit[key] = region.id;
	}
	const countries = Object.entries(atlas.countries).map(([iso, rings]) => ({
		iso,
		region: regionOfCountry[iso] ?? null,
		rings: rings.map(decode)
	}));
	const units = atlas.units.map((unit) => ({
		iso: unit.iso,
		name: unit.name,
		region: regionOfUnit[`${unit.iso}:${unit.name}`] ?? null,
		rings: unit.rings.map(decode)
	}));
	/** Regions drawn as a hand-made band, cut to one country's land. */
	const bands = REGIONS.filter((region) => region.ring && region.inside).map((region) => ({
		region: region.id,
		ring: ringOf(/** @type {[number, number][]} */ (region.ring)),
		inside: /** @type {string} */ (region.inside)
	}));
	return {
		countries,
		units,
		bands,
		lakes: atlas.lakes.map(decode),
		rivers: atlas.rivers.map(decode)
	};
}

/** @typedef {ReturnType<typeof prepare>} World */

/**
 * @param {Ring[]} rings
 * @param {number} W
 * @param {number} H
 * @param {boolean} closed
 */
function trace(rings, W, H, closed = true) {
	const path = new Path2D();
	const sx = W / 360;
	const sy = H / 180;
	for (const ring of rings) {
		const p = ring.pts;
		for (let i = 0; i < p.length; i += 2) {
			const x = (p[i] + 180) * sx;
			const y = (90 - p[i + 1]) * sy;
			if (i === 0) path.moveTo(x, y);
			else if (!closed && Math.abs(p[i] - p[i - 2]) > 180) path.moveTo(x, y);
			else path.lineTo(x, y);
		}
		if (closed) path.closePath();
	}
	return path;
}

/**
 * A route as a path, broken where it crosses the antimeridian.
 * @param {[number, number][]} points
 * @param {number} W
 * @param {number} H
 */
function line(points, W, H) {
	const path = new Path2D();
	const X = (/** @type {number} */ lon) => ((lon + 180) * W) / 360;
	const Y = (/** @type {number} */ lat) => ((90 - lat) * H) / 180;
	points.forEach(([lon, lat], i) => {
		if (i === 0) return path.moveTo(X(lon), Y(lat));
		const [plon, plat] = points[i - 1];
		if (Math.abs(lon - plon) > 180) {
			const east = plon > 0;
			const edge = east ? 180 : -180;
			const span = east ? 360 - plon + lon : 360 + plon - lon;
			const lat180 = plat + ((lat - plat) * Math.abs(edge - plon)) / span;
			path.lineTo(X(edge), Y(lat180));
			path.moveTo(X(-edge), Y(lat180));
		}
		path.lineTo(X(lon), Y(lat));
	});
	return path;
}

/**
 * Path2D objects for one texture size, made once and reused by every repaint.
 * @param {World} world
 * @param {number} W
 * @param {number} H
 */
export function shapes(world, W, H) {
	/** @type {Record<string, Path2D>} */
	const byRegion = {};
	/** @type {Record<string, Ring[]>} */
	const ringsByRegion = {};
	for (const unit of world.units) {
		if (!unit.region) continue;
		(ringsByRegion[unit.region] ??= []).push(...unit.rings);
	}
	for (const country of world.countries) {
		if (!country.region) continue;
		(ringsByRegion[country.region] ??= []).push(...country.rings);
	}
	for (const [id, rings] of Object.entries(ringsByRegion)) byRegion[id] = trace(rings, W, H);
	/** @type {Record<string, { band: Path2D, clip: Path2D }>} */
	const bands = {};
	for (const band of world.bands) {
		const country = world.countries.find((c) => c.iso === band.inside);
		bands[band.region] = { band: trace([band.ring], W, H), clip: trace(country?.rings ?? [], W, H) };
	}
	return {
		bands,
		W,
		H,
		land: trace(world.countries.flatMap((country) => country.rings), W, H),
		borders: world.countries.map((country) => trace(country.rings, W, H)),
		provinces: trace(world.units.flatMap((unit) => unit.rings), W, H),
		byRegion,
		lakes: trace(world.lakes, W, H),
		rivers: trace(world.rivers, W, H, false),
		routes: Object.fromEntries(ROUTES.map((route) => [route.id, line(route.points, W, H)]))
	};
}

/** @typedef {ReturnType<typeof shapes>} Shapes */

/** @param {string} hex @param {number} alpha */
function mix(hex, alpha) {
	const a = parseInt(hex.slice(1), 16);
	const b = parseInt(INK.land.slice(1), 16);
	const ch = (/** @type {number} */ s) =>
		Math.round(((a >> s) & 255) * alpha + ((b >> s) & 255) * (1 - alpha));
	return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/** @param {string} hex @param {number} f */
function darken(hex, f) {
	const a = parseInt(hex.slice(1), 16);
	const ch = (/** @type {number} */ s) => Math.round(((a >> s) & 255) * f);
	return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {Shapes} s
 * @param {import('./story.js').Stage} stage
 * @param {number} stageIndex
 * @param {{ selected: string | null, roads: boolean }} opts
 */
export function paint(ctx, s, stage, stageIndex, opts) {
	const { W, H } = s;
	const px = W / 8192;
	ctx.save();
	ctx.lineJoin = 'round';
	ctx.lineCap = 'round';
	ctx.fillStyle = INK.sea;
	ctx.fillRect(0, 0, W, H);

	ctx.strokeStyle = 'rgba(255,255,255,0.28)';
	ctx.lineWidth = 1.2 * px;
	ctx.beginPath();
	for (let lon = -180; lon <= 180; lon += 15) {
		const x = ((lon + 180) * W) / 360;
		ctx.moveTo(x, 0);
		ctx.lineTo(x, H);
	}
	for (let lat = -75; lat <= 75; lat += 15) {
		const y = ((90 - lat) * H) / 180;
		ctx.moveTo(0, y);
		ctx.lineTo(W, y);
	}
	ctx.stroke();
	const parallel = (/** @type {number} */ lat) => {
		const y = ((90 - lat) * H) / 180;
		ctx.moveTo(0, y);
		ctx.lineTo(W, y);
	};
	ctx.strokeStyle = 'rgba(255,255,255,0.5)';
	ctx.setLineDash([10 * px, 8 * px]);
	ctx.beginPath();
	parallel(66.56);
	parallel(-66.56);
	ctx.stroke();
	ctx.strokeStyle = 'rgba(255,255,255,0.32)';
	ctx.setLineDash([4 * px, 8 * px]);
	ctx.beginPath();
	parallel(23.44);
	parallel(-23.44);
	ctx.stroke();
	ctx.setLineDash([]);
	ctx.strokeStyle = 'rgba(255,248,230,0.85)';
	ctx.lineWidth = 2.4 * px;
	ctx.beginPath();
	parallel(0);
	ctx.stroke();

	ctx.fillStyle = INK.land;
	ctx.fill(s.land, 'evenodd');

	// Everyone else first, then the Kaliphate's bands of influence, then its provinces on top.
	const rank = (/** @type {import('./story.js').Region} */ r) => (r.kaliphate ? (r.ring ? 1 : 2) : 0);
	const order = [...REGIONS].sort((a, b) => rank(a) - rank(b));
	for (const region of order) {
		const fill = stage.fills[region.id];
		if (fill && s.bands[region.id]) {
			const { band, clip } = s.bands[region.id];
			ctx.save();
			ctx.clip(clip, 'evenodd');
			ctx.fillStyle = mix(fill.color, fill.alpha);
			ctx.fill(band);
			ctx.clip(band);
			ctx.strokeStyle = darken(fill.color, 0.8);
			ctx.globalAlpha = 0.55;
			ctx.lineWidth = 1.6 * px;
			ctx.beginPath();
			for (let x = -H; x < W; x += 9 * px) {
				ctx.moveTo(x, H);
				ctx.lineTo(x + H, 0);
			}
			ctx.stroke();
			ctx.restore();
			continue;
		}
		const path = s.byRegion[region.id];
		if (!fill || !path) continue;
		if (region.kaliphate || region.power) {
			ctx.strokeStyle = darken(fill.color, 0.62);
			ctx.lineWidth = 3.2 * px;
			ctx.stroke(path);
		}
		ctx.fillStyle = mix(fill.color, fill.alpha);
		ctx.fill(path, 'evenodd');
	}

	ctx.strokeStyle = 'rgba(60,45,30,0.16)';
	ctx.lineWidth = 0.8 * px;
	ctx.stroke(s.provinces);
	ctx.strokeStyle = 'rgba(52,40,28,0.55)';
	ctx.lineWidth = 1.1 * px;
	for (const border of s.borders) ctx.stroke(border);

	ctx.fillStyle = INK.sea;
	ctx.fill(s.lakes, 'evenodd');
	ctx.strokeStyle = 'rgba(110,150,190,0.9)';
	ctx.lineWidth = 1 * px;
	ctx.stroke(s.rivers);

	const chosen = opts.selected ? (s.byRegion[opts.selected] ?? s.bands[opts.selected]?.band) : null;
	if (chosen) {
		ctx.save();
		if (opts.selected && s.bands[opts.selected]) ctx.clip(s.bands[opts.selected].clip, 'evenodd');
		ctx.strokeStyle = '#fffaf0';
		ctx.lineWidth = 4 * px;
		ctx.stroke(chosen);
		ctx.fillStyle = 'rgba(255,250,235,0.16)';
		ctx.fill(chosen, 'evenodd');
		ctx.restore();
	}

	if (opts.roads) {
		for (const route of ROUTES) {
			if (stageIndex < route.from) continue;
			const color = route.side === 'k' ? '#0f4d2a' : INK.red;
			const sea = route.id === 'nsr' || route.id === 'nwp';
			ctx.strokeStyle = 'rgba(255,255,255,0.75)';
			ctx.lineWidth = (sea ? 7 : 5.5) * px;
			ctx.setLineDash([]);
			ctx.stroke(s.routes[route.id]);
			ctx.strokeStyle = color;
			ctx.lineWidth = (sea ? 3.6 : 3) * px;
			ctx.setLineDash(sea ? [16 * px, 10 * px] : []);
			ctx.stroke(s.routes[route.id]);
		}
		ctx.setLineDash([]);
	}
	ctx.restore();
}

/** @param {Ring} ring @param {number} lon @param {number} lat */
function inside(ring, lon, lat) {
	if (lon < ring.x0 || lon > ring.x1 || lat < ring.y0 || lat > ring.y1) return false;
	const p = ring.pts;
	let hit = false;
	for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
		const xi = p[i];
		const yi = p[i + 1];
		const xj = p[j];
		const yj = p[j + 1];
		if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
	}
	return hit;
}

/** @param {Ring[]} rings @param {number} lon @param {number} lat */
const within = (rings, lon, lat) => rings.reduce((hit, ring) => (inside(ring, lon, lat) ? !hit : hit), false);

/**
 * The region under a point, as the given step colors it.
 * @param {World} world
 * @param {import('./story.js').Stage} stage
 * @param {number} lon
 * @param {number} lat
 * @returns {{ region: string | null, place: string } | null}
 */
export function pick(world, stage, lon, lat) {
	for (const band of world.bands) {
		if (!stage.fills[band.region] || !inside(band.ring, lon, lat)) continue;
		const country = world.countries.find((c) => c.iso === band.inside);
		if (country && within(country.rings, lon, lat)) return { region: band.region, place: band.inside };
	}
	for (const unit of world.units) {
		if (!within(unit.rings, lon, lat)) continue;
		if (unit.region && stage.fills[unit.region]) return { region: unit.region, place: unit.name };
		const country = world.countries.find((c) => c.iso === unit.iso);
		return { region: country?.region ?? null, place: unit.name };
	}
	for (const country of world.countries) {
		if (within(country.rings, lon, lat)) return { region: country.region, place: country.iso };
	}
	return null;
}
