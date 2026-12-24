import type { Universe } from './types';

/*
 * Original abstract marks, one per universe. They hint at a material or
 * motion (orbits, a honeycomb of panels, interlaced rings, frost, a spiral of
 * change, rays of light, a whirl of wind, a running key border, a chariot
 * wheel, a world tree, a sea swell, a sphere of stars, three linked
 * realms, a curling cloud, light from a cave mouth, woven strapwork, hanging candles, four turning arcs, a blade in stone, a sun between hills, a stepped platform under a sun, knotted cords, a ring of shells, a drawn bow, a tall carved stone, a drum skin, a great feather) and borrow no logo or symbol.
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
		case 'cloud':
			// A cloud curling into spirals at both ends, drawn as one line.
			return `<g fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round"><path d="M10 40c0-8 10-9 12-3 1-9 17-10 18-1 4-6 14-3 13 4"/><path d="M10 40a5 5 0 1 0 6-5" opacity=".7"/><path d="M53 40a5 5 0 1 1-6-5" opacity=".7"/><path d="M14 48h36" opacity=".4"/></g>`;
		case 'gate':
			// A cave mouth with light spilling out of it: the hidden sun.
			return `<g fill="none" stroke="${c}" stroke-linecap="round"><path d="M12 52V34a20 20 0 0 1 40 0v18" stroke-width="1.2"/><path d="M8 52h48" stroke-width=".8" opacity=".6"/></g><circle cx="32" cy="40" r="6" fill="${c}" opacity=".85"/><g stroke="${c}" stroke-width=".8" stroke-linecap="round" opacity=".6">${[-60, -30, 0, 30, 60]
				.map((a) => `<path d="M32 40l${(Math.sin((a * Math.PI) / 180) * 14).toFixed(1)} ${(-Math.cos((a * Math.PI) / 180) * 14).toFixed(1)}" stroke-dasharray="2 3"/>`)
				.join('')}</g>`;
		case 'interlace':
			// Two bands woven over and under each other in a loop, like carved strapwork.
			return `<g fill="none" stroke="${c}" stroke-linecap="round"><path d="M10 32c8-18 20-18 22 0s14 18 22 0" stroke-width="1.2"/><path d="M10 32c8 18 20 18 22 0s14-18 22 0" stroke-width="1.2" opacity=".6"/><circle cx="32" cy="32" r="24" stroke-width=".6" opacity=".35"/></g>`;
		case 'candles':
			// Three candles hanging at different heights, each with a small flame.
			return `<g stroke="${c}" stroke-width="1" fill="none" stroke-linecap="round">${[
				[18, 24],
				[32, 16],
				[46, 28]
			]
				.map(([x, y], i) => `<g opacity="${1 - i * 0.15}"><path d="M${x - 2.5} ${y}h5v18h-5z"/><path d="M${x} ${y - 2}c-3-3 0-7 0-9 0 2 3 6 0 9z" fill="${c}"/></g>`)
				.join('')}</g>`;
		case 'quarters':
			// Four arcs turning round a still centre: four elements, one cycle.
			return `<g fill="none" stroke="${c}" stroke-width="1.1" stroke-linecap="round">${[0, 90, 180, 270]
				.map((a, i) => `<path d="M32 10a22 22 0 0 1 22 22" transform="rotate(${a} 32 32)" opacity="${1 - i * 0.15}"/><path d="M32 18a14 14 0 0 1 14 14" transform="rotate(${a + 45} 32 32)" opacity=".45"/>`)
				.join('')}</g><circle cx="32" cy="32" r="3" fill="${c}"/>`;
		case 'blade':
			// A plain blade standing in a rounded stone, under a crescent.
			return `<g fill="none" stroke="${c}" stroke-linecap="round"><path d="M32 8v32" stroke-width="1.6"/><path d="M26 16h12" stroke-width="1.2"/><path d="M14 54c0-10 8-16 18-16s18 6 18 16z" stroke-width="1"/><path d="M44 10a8 8 0 1 0 6 12" stroke-width=".8" opacity=".55"/></g>`;
		case 'horizon':
			// A sun disc rising between two low hills, rays falling on a river.
			return `<circle cx="32" cy="30" r="8" fill="${c}" opacity=".85"/><g fill="none" stroke="${c}" stroke-linecap="round"><path d="M6 40c8 0 14-10 20-10h12c6 0 12 10 20 10" stroke-width="1.1"/><path d="M10 48c5-3 9 3 14 0s9 3 14 0 9 3 14 0" stroke-width=".8" opacity=".55"/><path d="M14 54h36" stroke-width=".6" opacity=".4"/></g>`;
		case 'trine':
			// Three interlocking arcs around a centre: three realms, one land.
			return `<g fill="none" stroke="${c}" stroke-width="1">${[0, 120, 240]
				.map((a) => `<path d="M32 32m0-20a14 14 0 1 1-12.1 21" transform="rotate(${a} 32 32)"/>`)
				.join('')}</g><circle cx="32" cy="32" r="2.6" fill="${c}"/>`;
		case 'steps':
			// A stepped platform of four tiers under a small sun.
			return `<g fill="none" stroke="${c}" stroke-width="1" stroke-linejoin="miter">${[0, 1, 2, 3]
				.map((i) => `<path d="M${10 + i * 6} ${54 - i * 7}h${44 - i * 12}" opacity="${1 - i * 0.12}"/><path d="M${10 + i * 6} ${54 - i * 7}v-7M${54 - i * 6} ${54 - i * 7}v-7"/>`)
				.join('')}</g><circle cx="32" cy="16" r="4.5" fill="${c}"/>`;
		case 'knots':
			// A main cord with hanging cords, each tied with knots at different heights.
			return `<g fill="none" stroke="${c}" stroke-linecap="round"><path d="M8 14c8 3 40 3 48 0" stroke-width="1.2"/>${[14, 23, 32, 41, 50]
				.map((x, i) => `<path d="M${x} ${15.5}v${30 + (i % 2) * 6}" stroke-width=".8" opacity="${i % 2 ? 0.6 : 1}"/>`)
				.join('')}</g>${[
				[14, 28],
				[14, 36],
				[23, 24],
				[32, 32],
				[32, 40],
				[32, 46],
				[41, 30],
				[50, 26],
				[50, 42]
			]
				.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${c}"/>`)
				.join('')}`;
		case 'cowrie':
			// Eight small shells set in a ring, each with its slit.
			return `<g fill="none" stroke="${c}" stroke-width=".9">${Array.from({ length: 8 }, (_, i) => {
				const a = (i / 8) * 360;
				return `<g transform="rotate(${a} 32 32) translate(32 12)" opacity="${i % 2 ? 0.6 : 1}"><ellipse rx="3.6" ry="5.4"/><path d="M0-3.6v7.2"/></g>`;
			}).join('')}</g><circle cx="32" cy="32" r="3" fill="${c}"/>`;
		case 'bow':
			// A drawn bow with its string and a resting arrow.
			return `<g fill="none" stroke="${c}" stroke-linecap="round"><path d="M22 8c18 10 18 38 0 48" stroke-width="1.3"/><path d="M22 8L16 32 22 56" stroke-width=".7" opacity=".7"/><path d="M16 32h40" stroke-width="1"/><path d="M52 29l4 3-4 3" stroke-width="1"/></g>`;
		case 'stele':
			// A tall carved stone with banded storeys, rounded at the top.
			return `<g fill="none" stroke="${c}" stroke-width="1"><path d="M24 56V14a8 8 0 0 1 16 0v42"/>${[22, 30, 38, 46]
				.map((y, i) => `<path d="M24 ${y}h16" opacity="${0.4 + i * 0.12}"/><circle cx="32" cy="${y + 4}" r="1.2" fill="${c}" stroke="none" opacity=".7"/>`)
				.join('')}<path d="M16 56h32" stroke-width=".8" opacity=".6"/></g>`;
		case 'drum':
			// A drum seen from above: a skin, its lacing, a struck centre.
			return `<g fill="none" stroke="${c}" stroke-width="1"><circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="16" opacity=".5"/></g><g stroke="${c}" stroke-width=".7" opacity=".7">${Array.from({ length: 12 }, (_, i) => {
				const a = (i / 12) * Math.PI * 2;
				const b = a + Math.PI / 12;
				return `<path d="M${(32 + Math.cos(a) * 16).toFixed(1)} ${(32 + Math.sin(a) * 16).toFixed(1)}L${(32 + Math.cos(b) * 22).toFixed(1)} ${(32 + Math.sin(b) * 22).toFixed(1)}"/>`;
			}).join('')}</g><circle cx="32" cy="32" r="3.5" fill="${c}"/>`;
		case 'leafmark':
			// A single leaf on a short stem, its veins drawn in thin strokes.
			return `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><path d="M32 54C18 42 18 22 32 10C46 22 46 42 32 54Z" stroke-width="1.4"/><path d="M32 58V14" stroke-width="1"/>${[20, 28, 36, 44].map((y) => `<path d="M32 ${y}l-${(9 - Math.abs(y - 32) / 4).toFixed(1)} -5M32 ${y}l${(9 - Math.abs(y - 32) / 4).toFixed(1)} -5" stroke-width=".7" opacity=".7"/>`).join('')}</g>`;
		case 'plume':
			// One great feather, curved, its barbs fanning from the shaft.
			return `<g fill="none" stroke="${c}" stroke-linecap="round"><path d="M18 54C24 40 34 22 50 10" stroke-width="1.3"/>${Array.from({ length: 9 }, (_, i) => {
				const t = 0.15 + i * 0.09;
				const x = 18 + (50 - 18) * t + Math.sin(t * 3) * 2;
				const y = 54 - (54 - 10) * t;
				return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(-10 + i).toFixed(1)} ${(-3 - i * 0.6).toFixed(1)}" stroke-width=".8" opacity="${0.5 + i * 0.05}"/><path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(9 - i * 0.4).toFixed(1)} ${(4 - i * 0.2).toFixed(1)}" stroke-width=".8" opacity="${0.4 + i * 0.05}"/>`;
			}).join('')}</g>`;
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
