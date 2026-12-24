/**
 * Draws one year of the world onto a canvas: sea, land, every polity, lakes, rivers, the
 * graticule, a selection, and names. The globe at /world and the small map beside the
 * timeline both draw with this, so they look the same.
 */

import { geoDistance, geoGraticule10, geoPath } from 'd3-geo';
import { INK } from './history.js';

/**
 * A canvas that skips points closer together than a fraction of a pixel. The shapes have
 * more detail than a zoomed-out screen can show; this keeps drawing fast without losing any.
 * @param {CanvasRenderingContext2D} ctx @param {number} tolerance
 */
function thinned(ctx, tolerance) {
	const t2 = tolerance * tolerance;
	let px = 0;
	let py = 0;
	return {
		moveTo(/** @type {number} */ x, /** @type {number} */ y) {
			ctx.moveTo(x, y);
			px = x;
			py = y;
		},
		lineTo(/** @type {number} */ x, /** @type {number} */ y) {
			const dx = x - px;
			const dy = y - py;
			if (dx * dx + dy * dy < t2) return;
			ctx.lineTo(x, y);
			px = x;
			py = y;
		},
		closePath: () => ctx.closePath(),
		arc: (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r) => ctx.arc(x, y, r, 0, 2 * Math.PI)
	};
}

const DEG = 180 / Math.PI;
const graticule = geoGraticule10();
const equator = { type: 'LineString', coordinates: [[-180, 0], [-90, 0], [0, 0], [90, 0], [180, 0]] };

/**
 * @typedef {import('./history.js').Feature} Feature
 * @typedef {{
 *   w: number, h: number, proj: any, flat: boolean, busy?: boolean,
 *   view: { lon: number, lat: number },
 *   land: any, snap: import('./history.js').Snapshot | null,
 *   selected?: Feature | null, rivers?: boolean, labels?: boolean,
 *   highlight?: Set<string> | null
 * }} Paint
 */

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {Paint} o
 */
export function paintWorld(ctx, o) {
	const { w, h, proj, flat, view, land, snap } = o;
	const busy = Boolean(o.busy);
	const scale = proj.scale();
	proj.precision(busy ? 2 : 0.7);
	const sink = thinned(ctx, busy ? 1 : 0.5);
	const path = geoPath(proj, /** @type {any} */ (sink));
	const r = scale;
	const [cx, cy] = [w / 2, h / 2];
	const lit = o.highlight && o.highlight.size ? o.highlight : null;

	// What is on screen, in degrees, to skip shapes that are not.
	const centre = /** @type {[number, number]} */ ([view.lon, view.lat]);
	const reach = flat ? 0 : Math.min(90, Math.asin(Math.min(1, Math.hypot(w, h) / 2 / r)) * DEG);
	const halfW = flat ? (w / 2 / scale) * DEG : 0;
	const halfH = flat ? (h / 2 / scale) * DEG : 0;
	/** @param {[number, number, number, number]} box */
	const onScreen = ([x0, y0, x1, y1]) => {
		if (flat) {
			if (y1 < view.lat - halfH || y0 > view.lat + halfH) return false;
			if (halfW >= 180 || x1 - x0 >= 300) return true;
			let d = Math.abs((((x0 + x1) / 2 - view.lon + 540) % 360) - 180);
			return d <= halfW + (x1 - x0) / 2;
		}
		if (x1 - x0 >= 300) return true;
		const mid = /** @type {[number, number]} */ ([(x0 + x1) / 2, (y0 + y1) / 2]);
		const radius = Math.hypot(((x1 - x0) / 2) * Math.cos((mid[1] * Math.PI) / 180), (y1 - y0) / 2);
		return geoDistance(centre, mid) * DEG <= reach + radius + 1;
	};

	// The atmosphere behind the globe.
	if (!flat) {
		const glow = ctx.createRadialGradient(cx, cy, r * 0.98, cx, cy, r * 1.12);
		glow.addColorStop(0, 'rgba(120, 170, 255, 0.45)');
		glow.addColorStop(1, 'rgba(120, 170, 255, 0)');
		ctx.fillStyle = glow;
		ctx.beginPath();
		ctx.arc(cx, cy, r * 1.12, 0, 2 * Math.PI);
		ctx.fill();
	}

	// Sea and land.
	ctx.beginPath();
	path({ type: 'Sphere' });
	ctx.fillStyle = INK.sea;
	ctx.fill();
	// Natural Earth's 1:10m coast once it shows; the 1:50m one is identical on screen below that.
	const ground = land ? (scale > (busy ? 2400 : 1300) ? land.land : land.coarse) : null;
	if (ground) {
		ctx.beginPath();
		path(ground);
		ctx.fillStyle = INK.land;
		ctx.fill();
	}

	// The polities, biggest first, so members and enclaves sit on top of their wholes. They
	// are cut to Natural Earth's coast, which is far finer than their own edges. When some are
	// lit, the rest fade back.
	ctx.save();
	if (ground) {
		ctx.beginPath();
		path(ground);
		ctx.clip();
	}
	ctx.lineJoin = 'round';
	const border = Math.max(0.5, Math.min(1.1, scale / 900));
	for (const feature of snap?.features ?? []) {
		if (!onScreen(feature.box)) continue;
		const on = !lit || lit.has(feature.name) || (feature.memberOf != null && lit.has(feature.memberOf));
		ctx.globalAlpha = on ? 1 : 0.28;
		ctx.beginPath();
		path(feature.geo);
		ctx.fillStyle = feature.color;
		ctx.fill();
		ctx.strokeStyle = INK.border;
		ctx.lineWidth = border;
		ctx.stroke();
	}
	ctx.globalAlpha = 1;
	ctx.restore();

	if (land) {
		ctx.beginPath();
		path(land.lakes);
		ctx.fillStyle = INK.sea;
		ctx.fill();
		if (o.rivers && scale > 500) {
			ctx.beginPath();
			path(land.rivers);
			ctx.strokeStyle = INK.river;
			ctx.lineWidth = Math.min(1.4, scale / 1400);
			ctx.stroke();
		}
		if (ground) {
			ctx.beginPath();
			path(ground);
			ctx.strokeStyle = INK.coast;
			ctx.lineWidth = 0.6;
			ctx.stroke();
		}
	}

	// Lines of latitude and longitude, and the equator.
	ctx.beginPath();
	path(graticule);
	ctx.strokeStyle = 'rgba(40, 85, 135, 0.13)';
	ctx.lineWidth = 0.6;
	ctx.stroke();
	ctx.beginPath();
	path(/** @type {any} */ (equator));
	ctx.strokeStyle = 'rgba(40, 85, 135, 0.35)';
	ctx.setLineDash([5, 4]);
	ctx.stroke();
	ctx.setLineDash([]);

	/** @param {Feature['geo']} geo */
	const outline = (geo) => {
		ctx.beginPath();
		path(geo);
		ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
		ctx.lineWidth = 3.2;
		ctx.stroke();
		ctx.strokeStyle = 'rgba(20, 16, 10, 0.9)';
		ctx.lineWidth = 1.3;
		ctx.stroke();
	};
	if (lit) for (const feature of snap?.features ?? []) if (lit.has(feature.name) || (feature.memberOf != null && lit.has(feature.memberOf))) outline(feature.geo);
	if (o.selected) outline(o.selected.geo);

	// Light and shadow on the globe, so it reads as a ball.
	if (!flat) {
		const shade = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
		shade.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
		shade.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
		shade.addColorStop(1, 'rgba(10, 20, 40, 0.28)');
		ctx.fillStyle = shade;
		ctx.beginPath();
		ctx.arc(cx, cy, r, 0, 2 * Math.PI);
		ctx.fill();
	}

	if (o.labels && snap) drawLabels(ctx, o, scale);
}

/**
 * Names, biggest polity first, where they fit and nothing is there already.
 * @param {CanvasRenderingContext2D} ctx @param {Paint} o @param {number} scale
 */
function drawLabels(ctx, o, scale) {
	const { proj, w, h, flat, view } = o;
	/** @type {number[][]} */
	const taken = [];
	const km = scale / 6371;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.lineJoin = 'round';
	/** @type {any} */ (ctx).letterSpacing = '0.06em';
	let shown = 0;
	const centre = /** @type {[number, number]} */ ([view.lon, view.lat]);
	for (const feature of /** @type {import('./history.js').Snapshot} */ (o.snap).features) {
		if (shown > 90) break;
		const size = Math.sqrt(feature.area) * km;
		if (size < 34) break;
		if (!flat && geoDistance(centre, feature.at) > 1.35) continue;
		const p = proj(feature.at);
		if (!p || p[0] < -50 || p[0] > w + 50 || p[1] < -20 || p[1] > h + 20) continue;
		const px = Math.max(10, Math.min(17, 8 + size / 30));
		ctx.font = `italic 600 ${px}px "Iowan Old Style", Palatino, Georgia, serif`;
		const text = feature.name.toUpperCase();
		const tw = ctx.measureText(text).width;
		if (tw > size * 2.4) continue;
		const box = [p[0] - tw / 2 - 3, p[1] - px / 2 - 2, p[0] + tw / 2 + 3, p[1] + px / 2 + 2];
		if (taken.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
		taken.push(box);
		ctx.strokeStyle = 'rgba(250, 244, 230, 0.9)';
		ctx.lineWidth = 3;
		ctx.strokeText(text, p[0], p[1]);
		ctx.fillStyle = 'rgba(28, 22, 14, 0.88)';
		ctx.fillText(text, p[0], p[1]);
		shown++;
	}
	/** @type {any} */ (ctx).letterSpacing = '0px';
}
