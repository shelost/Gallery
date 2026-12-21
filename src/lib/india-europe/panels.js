/**
 * The map windows for "India and Europe are the same thing". Every window is a Lambert
 * azimuthal equal-area projection centred on its own region, so two windows with the same
 * kilometres per pixel are drawn at the same scale and can be compared by eye.
 *
 * Shared by the bake script (`scripts/india-europe-maps.js`), which renders the relief and the
 * borders, and by the components, which place pins and labels from longitude and latitude.
 */

const R = 6371;
const RAD = Math.PI / 180;

/** @typedef {{ name: string, lon: number, lat: number, km: [number, number], px: [number, number] }} Panel */

/** Same frame for the three big windows, so Europe, South Asia and China share one scale. */
const BIG = /** @type {[number, number]} */ ([5400, 4400]);
const BIG_PX = /** @type {[number, number]} */ ([1000, 815]);
const ISLE = /** @type {[number, number]} */ ([1300, 1300]);
const ISLE_PX = /** @type {[number, number]} */ ([700, 700]);

/** @type {Record<string, Panel>} */
export const PANELS = {
	world: { name: 'world', lon: 62, lat: 22, km: [16500, 12500], px: [1400, 1061] },
	steppe: { name: 'steppe', lon: 47, lat: 41, km: [11000, 7000], px: [1300, 827] },
	europe: { name: 'europe', lon: 19, lat: 51, km: BIG, px: BIG_PX },
	india: { name: 'india', lon: 80, lat: 22, km: BIG, px: BIG_PX },
	china: { name: 'china', lon: 104, lat: 36, km: BIG, px: BIG_PX },
	britain: { name: 'britain', lon: -3.6, lat: 54.4, km: ISLE, px: ISLE_PX },
	lanka: { name: 'lanka', lon: 79.9, lat: 8.3, km: ISLE, px: ISLE_PX }
};

/** @param {Panel} panel */
export const kmPerPx = (panel) => panel.km[0] / panel.px[0];

/**
 * Longitude and latitude to panel pixels, origin at the top left.
 * @param {Panel} panel @param {number} lon @param {number} lat
 * @returns {[number, number]}
 */
export function project(panel, lon, lat) {
	const l0 = panel.lon * RAD;
	const p0 = panel.lat * RAD;
	const l = lon * RAD;
	const p = lat * RAD;
	const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l - l0);
	const k = Math.sqrt(2 / Math.max(1e-9, 1 + cosc));
	const x = R * k * Math.cos(p) * Math.sin(l - l0);
	const y = R * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l - l0));
	const s = kmPerPx(panel);
	return [panel.px[0] / 2 + x / s, panel.px[1] / 2 - y / s];
}

/**
 * Panel pixels back to longitude and latitude.
 * @param {Panel} panel @param {number} px @param {number} py
 * @returns {[number, number]}
 */
export function unproject(panel, px, py) {
	const s = kmPerPx(panel);
	const x = (px - panel.px[0] / 2) * s;
	const y = (panel.px[1] / 2 - py) * s;
	const rho = Math.hypot(x, y);
	if (rho < 1e-9) return [panel.lon, panel.lat];
	const c = 2 * Math.asin(Math.min(1, rho / (2 * R)));
	const p0 = panel.lat * RAD;
	const lat = Math.asin(Math.cos(c) * Math.sin(p0) + (y * Math.sin(c) * Math.cos(p0)) / rho);
	const lon =
		panel.lon * RAD +
		Math.atan2(x * Math.sin(c), rho * Math.cos(p0) * Math.cos(c) - y * Math.sin(p0) * Math.sin(c));
	return [lon / RAD, lat / RAD];
}
