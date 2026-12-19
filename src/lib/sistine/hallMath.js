// Pure geometry and filtering for the Sistine hall viewer. No three.js and no
// DOM, so node can test it (scripts/sistine/hall.test.mjs). Points are plain
// { x, y, z } in the glTF frame of frescoes.js: Y up, metres, origin at floor
// centre, x across (-6.7 south .. 6.7 north), z along (altar -20.45 ..
// entrance 20.45).

import { ERAS, inEra } from './frescoes.js';

// The vault profile, as scripts/blender/sistine.py builds it: half an
// ellipse from the springing line on each long wall up to the crown on the
// centre line, with the unrolled u measured along the arc.
export const HALF_WIDTH = 6.7;
export const HALF_LENGTH = 20.45;
export const SPRINGING = 16.4; // height of the vault's springing line, m (READING)
export const CROWN = 20.7; // height of the crown, m

export const ROOM = {
	halfWidth: HALF_WIDTH,
	halfLength: HALF_LENGTH,
	springing: SPRINGING,
	crown: CROWN,
	margin: 0.4, // the camera keeps this far from every surface
	minEye: 1.2, // lowest eye height
	eye: 1.65 // default eye height
};

/** Height of the vault's inner surface above the floor at cross position x. */
export function vaultHeightAt(x) {
	const t = Math.abs(x) / HALF_WIDTH;
	if (!(t < 1)) return SPRINGING;
	return SPRINGING + (CROWN - SPRINGING) * Math.sqrt(1 - t * t);
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const finite = (v, fallback) => (Number.isFinite(v) ? v : fallback);

/** The nearest point inside the room to p, as a new object. */
export function clampToRoom(p) {
	const m = ROOM.margin;
	const x = clamp(finite(p.x, 0), -HALF_WIDTH + m, HALF_WIDTH - m);
	const z = clamp(finite(p.z, 0), -HALF_LENGTH + m, HALF_LENGTH - m);
	const top = vaultHeightAt(x) - m;
	const y = clamp(finite(p.y, ROOM.eye), ROOM.minEye, top);
	return { x, y, z };
}

/**
 * The era in which to show a fresco: the current one if it is there, else
 * the era nearest to it in which the fresco exists (later wins a tie).
 */
export function eraFor(fresco, currentEra) {
	if (inEra(fresco, currentEra)) return currentEra;
	let best = null;
	for (const e of ERAS) {
		if (!inEra(fresco, e)) continue;
		if (best === null || Math.abs(e - currentEra) <= Math.abs(best - currentEra)) best = e;
	}
	return best ?? currentEra;
}

/** Ids of the frescoes present in `era` that pass the filter. */
export function visibleIds(frescoes, era, filter = {}) {
	const { artist = null, cycle = null } = filter ?? {};
	const out = new Set();
	for (const f of frescoes) {
		if (!inEra(f, era)) continue;
		if (artist && f.artist !== artist) continue;
		if (cycle && f.cycle !== cycle) continue;
		out.add(f.id);
	}
	return out;
}

/**
 * A point on a catalogue surface, for the fallback room drawn when the GLB is
 * missing. s and t run 0..1 across the image (s left to right as seen from
 * inside the chapel, t top to bottom), so they double as texture coordinates
 * with flipY off. Returns { x, y, z } and the inward normal { nx, ny, nz }.
 */
export function surfacePoint(surface, s, t, inset = 0.03) {
	const { kind, wall, u0, u1, v0, v1 } = surface;
	if (kind === 'wall' || kind === 'lunette') {
		const y = v1 - t * (v1 - v0);
		if (wall === 's') {
			// facing south the altar is on the right
			const u = u1 - s * (u1 - u0);
			return { x: -HALF_WIDTH + inset, y, z: -HALF_LENGTH + u, nx: 1, ny: 0, nz: 0 };
		}
		if (wall === 'n') {
			const u = u0 + s * (u1 - u0);
			return { x: HALF_WIDTH - inset, y, z: -HALF_LENGTH + u, nx: -1, ny: 0, nz: 0 };
		}
		if (wall === 'altar') {
			const u = u0 + s * (u1 - u0);
			return { x: -HALF_WIDTH + u, y, z: -HALF_LENGTH + inset, nx: 0, ny: 0, nz: 1 };
		}
		// entrance: facing the door, south is on the right
		const u = u1 - s * (u1 - u0);
		return { x: -HALF_WIDTH + u, y, z: HALF_LENGTH - inset, nx: 0, ny: 0, nz: -1 };
	}
	// vault: u from the south springing over the crown to the north springing,
	// v from the altar to the entrance. Seen from below, looking up with the
	// altar at the top of the picture, north is on the right.
	const u = u0 + s * (u1 - u0);
	const v = v0 + t * (v1 - v0);
	return vaultPoint(u, v, inset);
}

// Arc length along the vault section, sampled once: u is a fraction of it.
let ARC_T = null;
let ARC_S = null;
function arcTable() {
	if (ARC_T) return;
	const n = 1024;
	const b = CROWN - SPRINGING;
	ARC_T = new Float64Array(n + 1);
	ARC_S = new Float64Array(n + 1);
	let px = -HALF_WIDTH;
	let py = SPRINGING;
	for (let i = 0; i <= n; i++) {
		const t = (Math.PI * i) / n;
		const x = -HALF_WIDTH * Math.cos(t);
		const y = SPRINGING + b * Math.sin(t);
		ARC_T[i] = t;
		ARC_S[i] = i ? ARC_S[i - 1] + Math.hypot(x - px, y - py) : 0;
		px = x;
		py = y;
	}
	for (let i = 0; i <= n; i++) ARC_S[i] /= ARC_S[n];
}

/** The angle on the section ellipse (0 at the south springing) for unrolled u. */
function angleAt(u) {
	arcTable();
	const s = Math.min(1, Math.max(0, u));
	let lo = 0;
	let hi = ARC_S.length - 1;
	while (hi - lo > 1) {
		const mid = (lo + hi) >> 1;
		if (ARC_S[mid] <= s) lo = mid;
		else hi = mid;
	}
	const span = ARC_S[hi] - ARC_S[lo] || 1;
	return ARC_T[lo] + ((s - ARC_S[lo]) / span) * (ARC_T[hi] - ARC_T[lo]);
}

/** A point on the vault at unrolled (u, v), 0..1, moved `inset` inward. */
export function vaultPoint(u, v, inset = 0) {
	const a = Math.PI - angleAt(u); // pi at the south springing, 0 at the north
	const b = CROWN - SPRINGING;
	const cx = Math.cos(a);
	const sy = Math.sin(a);
	// inward normal of the ellipse x = W cos a, y = S + b sin a
	let nx = -cx / HALF_WIDTH;
	let ny = -sy / b;
	const len = Math.hypot(nx, ny) || 1;
	nx /= len;
	ny /= len;
	return {
		x: HALF_WIDTH * cx + nx * inset,
		y: SPRINGING + b * sy + ny * inset,
		z: -HALF_LENGTH + v * 2 * HALF_LENGTH,
		nx,
		ny,
		nz: 0
	};
}

/** Centre of a catalogue surface, as a point. */
export function surfaceCentre(surface) {
	const p = surfacePoint(surface, 0.5, 0.5, 0);
	return { x: p.x, y: p.y, z: p.z };
}

/** Yaw and pitch (radians) to look from `from` to `to`; yaw 0 faces the altar (-z). */
export function lookAngles(from, to) {
	const dx = to.x - from.x;
	const dy = to.y - from.y;
	const dz = to.z - from.z;
	const yaw = Math.atan2(-dx, -dz);
	const pitch = Math.atan2(dy, Math.hypot(dx, dz));
	return { yaw, pitch };
}

/** Shortest signed angle from a to b. */
export function angleDelta(a, b) {
	let d = (b - a) % (2 * Math.PI);
	if (d > Math.PI) d -= 2 * Math.PI;
	if (d < -Math.PI) d += 2 * Math.PI;
	return d;
}
