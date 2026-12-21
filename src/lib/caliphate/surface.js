/**
 * The ground under every relief. Elevation only rises where the painted map has land, and the
 * sea stays flat where it has water, so a coast in the texture is a coast in the mesh: no blue
 * hills, and no land sunk under the sea. Each vertex averages four samples and the field is
 * softened three times, so a coarse grid reads as terrain instead of steps.
 */
import { groundHeight, metresAt } from './relief.js';
import { landRaster, reliefFor, sample } from './sheets.js';

const SOFTEN = 3;

/** @param {number} value */
const unit = (value) => Math.min(1, Math.max(0, value));

/**
 * One pass of a [1, 2, 1] blur, across and then down, in place.
 * @param {Float32Array} field
 * @param {number} cols
 * @param {number} rows
 */
function soften(field, cols, rows) {
	const line = new Float32Array(Math.max(cols, rows));
	for (let row = 0; row < rows; row++) {
		const base = row * cols;
		for (let col = 0; col < cols; col++) {
			const left = field[base + Math.max(0, col - 1)];
			const right = field[base + Math.min(cols - 1, col + 1)];
			line[col] = (left + 2 * field[base + col] + right) / 4;
		}
		field.set(line.subarray(0, cols), base);
	}
	for (let col = 0; col < cols; col++) {
		for (let row = 0; row < rows; row++) {
			const up = field[Math.max(0, row - 1) * cols + col];
			const down = field[Math.min(rows - 1, row + 1) * cols + col];
			line[row] = (up + 2 * field[row * cols + col] + down) / 4;
		}
		for (let row = 0; row < rows; row++) field[row * cols + col] = line[row];
	}
}

/**
 * Heights for a cols × rows grid of vertices spread evenly over the window, row 0 at the north.
 * @param {import('./sheets.js').World} world
 * @param {import('./sheets.js').Frame | null} frame
 * @param {number} cols
 * @param {number} rows
 * @param {number} span the mesh's shorter side, in scene units
 * @returns {Float32Array}
 */
export function surface(world, frame, cols, rows, span) {
	const regions = reliefFor(world, frame);
	const maskW = cols * 2;
	const maskH = rows * 2;
	const mask = landRaster(world, frame, maskW, maskH);
	const land = new Uint8Array(cols * rows);
	const field = new Float32Array(cols * rows);
	const du = 0.25 / Math.max(1, cols - 1);
	const dv = 0.25 / Math.max(1, rows - 1);
	const offsets = [
		[-du, -dv],
		[du, -dv],
		[-du, dv],
		[du, dv]
	];
	for (let row = 0; row < rows; row++) {
		const down = row / Math.max(1, rows - 1);
		const my = Math.min(maskH - 1, Math.floor(down * maskH));
		for (let col = 0; col < cols; col++) {
			const u = col / Math.max(1, cols - 1);
			const mx = Math.min(maskW - 1, Math.floor(u * maskW));
			if (!mask[my * maskW + mx]) continue;
			const i = row * cols + col;
			land[i] = 1;
			let sum = 0;
			for (const [su, sv] of offsets) {
				const [lon, lat] = sample(world, unit(u + su), unit(1 - down + sv), frame);
				sum += Math.max(0, metresAt(regions, lon, lat) ?? 0);
			}
			field[i] = sum / offsets.length;
		}
	}
	for (let pass = 0; pass < SOFTEN; pass++) soften(field, cols, rows);
	const heights = new Float32Array(cols * rows);
	for (let i = 0; i < heights.length; i++) {
		if (land[i]) heights[i] = groundHeight(field[i], span, true);
	}
	return heights;
}
