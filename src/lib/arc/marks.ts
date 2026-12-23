import type { Universe } from './types';

/*
 * Original abstract marks, one per universe. They hint at a material or
 * motion (orbits, a honeycomb of panels, interlaced rings, frost, a spiral of
 * change, rays of light, a whirl of wind, a running key border, a chariot
 * wheel, a world tree, a sea swell, a sphere of stars, three linked
 * realms) and borrow no logo or symbol.
 */

type Mark = Universe['mark'];

function body(mark: Mark, c: string): string {
	switch (mark) {
		case 'orbits':
			return `<g fill="none" stroke="${c}" stroke-width="1"><ellipse cx="32" cy="32" rx="26" ry="9" transform="rotate(-18 32 32)"/><ellipse cx="32" cy="32" rx="18" ry="5" transform="rotate(-18 32 32)" opacity=".6"/></g><circle cx="32" cy="32" r="3.2" fill="${c}"/><circle cx="54" cy="24" r="1.4" fill="${c}"/><circle cx="9" cy="40" r="1" fill="${c}" opacity=".7"/>`;
		case 'hex':
			return `<g fill="none" stroke="${c}" stroke-width="1"><path d="M32 8l20 11.5v23L32 54 12 42.5v-23z"/><path d="M32 20l10 5.8v11.5L32 43l-10-5.7V25.8z" opacity=".6"/></g><path d="M32 20v23M22 25.8l20 11.5M42 25.8L22 37.3" stroke="${c}" stroke-width=".6" opacity=".5"/>`;
		case 'rings':
			return `<g fill="none" stroke="${c}" stroke-width="1"><circle cx="25" cy="32" r="14"/><circle cx="39" cy="32" r="14"/><circle cx="32" cy="20" r="14" opacity=".55"/></g>`;
		case 'frost':
			return `<g stroke="${c}" stroke-width="1" stroke-linecap="round">${[0, 60, 120]
				.map(
					(a) =>
						`<g transform="rotate(${a} 32 32)"><path d="M32 8v48"/><path d="M32 16l-5-5M32 16l5-5M32 48l-5 5M32 48l5 5" opacity=".7"/></g>`
				)
				.join('')}</g><circle cx="32" cy="32" r="4" fill="none" stroke="${c}"/>`;
		case 'spiral': {
			let d = 'M32 32';
			for (let i = 1; i < 90; i++) {
				const a = i * 0.25;
				const r = 0.9 * Math.pow(1.045, i * 1.6) - 0.6;
				d += `L${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`;
			}
			return `<path d="${d}" fill="none" stroke="${c}" stroke-width="1"/>`;
		}
		case 'rays':
			return `<g stroke="${c}" stroke-width="1" stroke-linecap="round">${Array.from({ length: 16 }, (_, i) => {
				const a = (i / 16) * Math.PI * 2;
				const r0 = i % 2 ? 12 : 9;
				const r1 = i % 2 ? 22 : 28;
				return `<path d="M${(32 + Math.cos(a) * r0).toFixed(1)} ${(32 + Math.sin(a) * r0).toFixed(1)}L${(32 + Math.cos(a) * r1).toFixed(1)} ${(32 + Math.sin(a) * r1).toFixed(1)}" opacity="${i % 2 ? 0.55 : 1}"/>`;
			}).join('')}</g><circle cx="32" cy="32" r="5" fill="${c}"/>`;
		case 'whirl':
			return `<g fill="none" stroke="${c}" stroke-width="1.1" stroke-linecap="round">${[0, 120, 240]
				.map((a) => `<path transform="rotate(${a} 32 32)" d="M32 32c8-2 14 3 14 10M38 22c8 0 13 6 12 14" opacity="${a ? 0.65 : 1}"/>`)
				.join('')}</g>`;
		case 'meander': {
			// A running key border, bent round into a ring of four turns.
			const key = 'M-9 0h18v-9h-12v6h6';
			return `<g fill="none" stroke="${c}" stroke-width="1.1" stroke-linejoin="miter">${[0, 90, 180, 270]
				.map((a) => `<path transform="rotate(${a} 32 32) translate(32 15)" d="${key}" opacity="${a % 180 ? 0.65 : 1}"/>`)
				.join('')}</g><circle cx="32" cy="32" r="9" fill="none" stroke="${c}" stroke-width=".8" opacity=".55"/>`;
		}
		case 'wheel':
			// A chariot wheel: hub, rim, twelve spokes, the rim slightly worn.
			return `<g fill="none" stroke="${c}" stroke-width="1"><circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="18" opacity=".5"/><circle cx="32" cy="32" r="4"/></g><g stroke="${c}" stroke-width=".9" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => {
				const a = (i / 12) * Math.PI * 2;
				return `<path d="M${(32 + Math.cos(a) * 4).toFixed(1)} ${(32 + Math.sin(a) * 4).toFixed(1)}L${(32 + Math.cos(a) * 18).toFixed(1)} ${(32 + Math.sin(a) * 18).toFixed(1)}" opacity="${i % 3 ? 0.6 : 1}"/>`;
			}).join('')}</g>`;
		case 'roots': {
			// A trunk that splits into three roots below and three limbs above.
			const br = (y: number, dir: number) => [-1, 0, 1].map((k) => `<path d="M32 ${32 + dir * 6}C${32 + k * 4} ${32 + dir * 14} ${32 + k * 16} ${32 + dir * 14} ${32 + k * 20} ${y}"/>`).join('');
			return `<g fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round"><path d="M32 26v12"/>${br(10, -1)}<g opacity=".6">${br(54, 1)}</g></g><circle cx="32" cy="32" r="24" fill="none" stroke="${c}" stroke-width=".6" opacity=".35"/>`;
		}
		case 'swell':
			// Three rolling swells under a low sun.
			return `<g fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round">${[36, 44, 52]
				.map((y, i) => `<path d="M8 ${y}c6-6 10-6 16 0s10 6 16 0 10-6 16 0" opacity="${1 - i * 0.25}"/>`)
				.join('')}<path d="M20 28a12 12 0 0 1 24 0"/></g>`;
		case 'stars': {
			// A sphere holding small stars, seen from an angle.
			const star = (x: number, y: number, r: number) =>
				`<path d="${Array.from({ length: 10 }, (_, i) => {
					const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
					const rr = i % 2 ? r * 0.45 : r;
					return `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
				}).join('')}Z" fill="${c}"/>`;
			return `<circle cx="32" cy="32" r="22" fill="none" stroke="${c}" stroke-width="1"/><path d="M18 22a18 18 0 0 1 12-8" fill="none" stroke="${c}" stroke-width="1" opacity=".5"/>${star(27, 30, 5)}${star(38, 28, 4)}${star(33, 40, 4.5)}`;
		}
		case 'trine':
			// Three interlocking arcs around a centre: three realms, one land.
			return `<g fill="none" stroke="${c}" stroke-width="1">${[0, 120, 240]
				.map((a) => `<path d="M32 32m0-20a14 14 0 1 1-12.1 21" transform="rotate(${a} 32 32)"/>`)
				.join('')}</g><circle cx="32" cy="32" r="2.6" fill="${c}"/>`;
	}
}

export function markSvg(mark: Mark, color: string, size = 64): string {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">${body(mark, color)}</svg>`;
}

/** A faint repeating texture for age blocks: the mark small and scattered. */
export function texture(mark: Mark, color: string): string {
	const inner = body(mark, color);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="48" viewBox="0 0 72 48"><g opacity=".16"><g transform="translate(2 4) scale(.34)">${inner}</g><g transform="translate(40 22) scale(.26) rotate(14 32 32)">${inner}</g></g></svg>`;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
