import type { Universe, Age, Work } from './types';

/*
 * Era colours. Each era of a universe gets its own hue, starting from the
 * universe's own colour and stepping round the wheel, so neighbouring eras
 * never share a colour and a band reads left to right as a run of distinct
 * periods. The page sets the hue as --eh and the CSS picks lightness and
 * chroma per theme, so the same hue works on the dark and the light ground.
 * Colour is never the only cue: every era is also named, and lore-only eras
 * are hatched.
 */

const STEP = 47; // degrees between neighbouring eras

/** OKLCH hue, in degrees, of a #rrggbb colour. */
export function hexHue(hex: string): number {
	const n = parseInt(hex.slice(1), 16);
	const lin = (c: number) => {
		c /= 255;
		return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
	};
	const r = lin((n >> 16) & 255),
		g = lin((n >> 8) & 255),
		b = lin(n & 255);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	return ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
}

/** The hue of every era in a universe, by era id. */
export function eraHues(un: Universe): Record<string, number> {
	const base = hexHue(un.palette.hue);
	const out: Record<string, number> = {};
	un.ages.forEach((a, i) => (out[a.id] = Math.round((base + i * STEP) % 360)));
	return out;
}

/** The era a moment falls in (the last one that has started). */
export function eraAt(un: Universe, t: number): Age {
	let found = un.ages[0];
	for (const a of un.ages) if (t >= a.start - 1e-9) found = a;
	return found;
}

/** The era a work belongs to: the one its midpoint falls in. */
export function eraOfWork(un: Universe, w: Work): Age {
	return eraAt(un, (w.start + w.end) / 2);
}
