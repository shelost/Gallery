<script>
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { geoEquirectangular, geoPath } from 'd3-geo';
	import { replaceState } from '$app/navigation';
	import { at, eraOf, formatYear, loadIndex, loadLand } from '$lib/world/history.js';
	import { AGES, BANDS, EVENTS, GROUPS, LINES, LINKS, NOTES, PEOPLE, PERIODS, PHASES, RAIL, RAIL_WORDS, RANGE } from './data.js';
	import { STEP, formatArea, formatMoney, formatPeople, formatShare, powerByName, profile, rowsByName, sizeAt } from './sizes.js';
	import MiniMap from './MiniMap.svelte';

	/**
	 * The Civilization Timeline as a chart you can read into: each region a column, each realm
	 * a bar as wide as the square root of its land in each year (from the globe at /world), and
	 * one year shared with a small map of the world beside it.
	 */

	// ── Layout ──────────────────────────────────────────────────────────────────────────────
	const PPY = 1; // pixels per year
	const TOP = 24;
	const Y = (/** @type {number} */ year) => TOP + (year - RANGE.from) * PPY;
	const yearAt = (/** @type {number} */ y) => RANGE.from + (y - TOP) / PPY;
	const BOTTOM = Y(RANGE.to);
	const H = BOTTOM + 90;
	const AXIS = 54;
	const HEAD = 150;
	/** The column width the bar sizes in sizes.js were drawn for. */
	const BASE_COLW = 52;
	/** How wide the right-hand side (turning points, rulers, periods, ages) is drawn at full size. */
	const BASE_RIGHT = 300;
	/**
	 * The side text: China's eras on the left rail, and the turning points, rulers, periods and
	 * ages on the right. Off, so the columns take the whole width; the data stays in data.js.
	 */
	const SIDE = false;

	const COLUMNS = GROUPS.flatMap((g) => g.cols);
	const NGAPS = GROUPS.filter((g) => g.gap).length;
	const NGROUPS = GROUPS.length - NGAPS;

	/**
	 * Lay the whole chart out across one width: the rail, every column and the right-hand side.
	 * The right side is four packed lanes (turning points, rulers, periods, ages); its text
	 * shrinks a little with it, and the columns take what is left.
	 * @param {number} fit
	 */
	function layout(fit) {
		const avail = Math.max(320, fit - AXIS);
		const right = SIDE ? Math.round(Math.min(330, Math.max(220, avail * 0.21))) : 0;
		const RAILW = SIDE ? Math.round(Math.min(132, Math.max(78, avail * 0.088))) : 12;
		// The oceans are drawn as columns of their own, wide enough to carry their names.
		const GAPW = Math.round(Math.min(34, Math.max(13, avail * 0.018)));
		const SEP = 3;
		const room = avail - RAILW - right - NGAPS * GAPW - NGROUPS * SEP - 10;
		const COLW = Math.max(10, Math.floor((room / COLUMNS.length) * 10) / 10);
		/** @type {Record<string, number>} */
		const cx = {};
		/** @type {{ name: string, x0: number, x1: number, gap: boolean }[]} */
		const spans = [];
		let x = RAILW;
		for (const group of GROUPS) {
			const x0 = x;
			if (group.gap) x += GAPW;
			for (const col of group.cols) {
				cx[col.id] = x + COLW / 2;
				x += COLW;
			}
			spans.push({ name: group.name, x0, x1: x, gap: Boolean(group.gap) });
			if (!group.gap) x += SEP;
		}
		const XR = SIDE ? x + 10 : x;
		/** Horizontal scale of the right side, and of the rail. */
		const s = right / BASE_RIGHT;
		const rr = RAILW / 200;
		const W = Math.max(avail, XR + right);
		return {
			COLW,
			GAPW,
			RAILW,
			cx,
			spans,
			XR,
			W,
			s,
			rr,
			/** Font scale for the right side and the rail. */
			fs: Math.max(0.78, Math.min(1, s)),
			fr: Math.max(0.7, Math.min(1, rr / 0.75)),
			/** Bars shrink with the columns, a little less than they do. */
			kx: Math.min(1, (COLW / BASE_COLW) * 1.5),
			/** Where each lane of the right side starts. */
			R: {
				events: XR + 2 * s,
				rulers: XR + 112 * s,
				periods: XR + 204 * s,
				ages: XR + 286 * s
			}
		};
	}

	// ── Label placement: names may not sit on each other ───────────────────────────────────
	/** @type {CanvasRenderingContext2D | null} */
	let measureCtx = null;
	/** Width of a line of text in a CSS font. @param {string} text @param {string} font */
	function textW(text, font) {
		if (typeof document === 'undefined') return text.length * parseFloat(font.replace(/^\D+/, '')) * 0.6;
		measureCtx ??= document.createElement('canvas').getContext('2d');
		if (!measureCtx) return text.length * 6;
		measureCtx.font = font;
		return measureCtx.measureText(text).width;
	}
	const FONT_BAR = '700 10px Inter, system-ui, sans-serif';
	const FONT_VERT = '600 9px Inter, system-ui, sans-serif';
	const FONT_LINK = '700 9.5px Inter, system-ui, sans-serif';
	const FONT_NOTE = '600 9.5px Inter, system-ui, sans-serif';

	/** Boxes already taken, bucketed by height on the chart so a check stays cheap. */
	class Taken {
		/** @type {Map<number, { x0: number, x1: number, y0: number, y1: number }[]>} */
		rows = new Map();
		/** @param {{ x0: number, x1: number, y0: number, y1: number }} b */
		hits(b) {
			for (let r = Math.floor(b.y0 / 64); r <= Math.floor(b.y1 / 64); r++)
				for (const o of this.rows.get(r) ?? []) if (b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0) return true;
			return false;
		}
		/** @param {{ x0: number, x1: number, y0: number, y1: number }} b */
		add(b) {
			for (let r = Math.floor(b.y0 / 64); r <= Math.floor(b.y1 / 64); r++) {
				let list = this.rows.get(r);
				if (!list) this.rows.set(r, (list = []));
				list.push(b);
			}
		}
	}

	/**
	 * Push labels down a lane so none overlaps the one above; each keeps its true year as `y`.
	 * @template {{ y: number, h: number }} T @param {T[]} items @returns {(T & { ly: number })[]}
	 */
	function dodge(items) {
		let next = -Infinity;
		return [...items]
			.sort((a, b) => a.y - b.y)
			.map((it) => {
				const ly = Math.max(it.y, next);
				next = ly + it.h;
				return { ...it, ly };
			});
	}

	/** A smooth line through points (Catmull–Rom as cubic Béziers), drawn on from the first. @param {number[][]} pts */
	function curve(pts) {
		let d = '';
		for (let i = 0; i < pts.length - 1; i++) {
			const p0 = pts[Math.max(0, i - 1)];
			const p1 = pts[i];
			const p2 = pts[i + 1];
			const p3 = pts[Math.min(pts.length - 1, i + 2)];
			const c1x = p1[0] + (p2[0] - p0[0]) / 6;
			const c1y = p1[1] + (p2[1] - p0[1]) / 6;
			const c2x = p2[0] - (p3[0] - p1[0]) / 6;
			const c2y = p2[1] - (p3[1] - p1[1]) / 6;
			d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
		}
		return d;
	}

	/** The width the chart has to fill. */
	let fitW = $state(1440);
	const L = $derived(layout(fitW));

	/** Every bar, with its column and an id. */
	const BARS = COLUMNS.flatMap((col) => col.bars.map((bar, i) => ({ ...bar, id: `${col.id}:${i}`, col })));
	/** @typedef {typeof BARS[number]} Item */

	// ── Sizes from the globe ────────────────────────────────────────────────────────────────
	/** @type {import('$lib/world/history.js').Index | null} */
	let index = $state.raw(null);
	let indexFailed = $state(false);
	/** People and wealth inside each realm's borders, by year. @type {import('./sizes.js').Power | null} */
	let power = $state.raw(null);
	let powerFailed = $state(false);
	const rows = $derived(index ? rowsByName(index) : null);
	const pw = $derived(power ? { power, byName: powerByName(power) } : null);
	const profiles = $derived(new Map(BARS.map((bar) => [bar.id, profile(rows, pw, bar)])));

	/**
	 * Side-by-side realms (Wei, Shu, Wu) keep a few pixels apart even in narrow columns, and
	 * never leave their column.
	 * @param {Item} bar
	 */
	const centre = (bar) => {
		const lane = bar.lane ?? 0;
		const off = Math.sign(lane) * Math.min(L.COLW / 2 - 1.5, Math.abs(lane) * Math.max(L.COLW / BASE_COLW, 0.42));
		return L.cx[bar.col.id] + off;
	};
	const from = (/** @type {Item} */ bar) => Math.max(bar.f, RANGE.from);

	/**
	 * Where one state hands its land straight to the next in the same lane (Ming to Qing), the
	 * widths meet across the last and first ten years instead of jumping. Dates never move, and
	 * a real collapse (a width that more than halves, or a gap of years) is left as it is.
	 */
	const widths = $derived.by(() => {
		/** @type {Map<string, number[]>} */
		const out = new Map();
		for (const bar of BARS) out.set(bar.id, [...(profiles.get(bar.id)?.width ?? [])]);
		const solid = (/** @type {Item} */ b) => (b.k ?? 'bar') === 'bar' && !b.part;
		for (const col of COLUMNS) {
			const mine = BARS.filter((b) => b.col.id === col.id && solid(b));
			for (const a of mine) {
				const next = mine.find((b) => b !== a && (b.lane ?? 0) === (a.lane ?? 0) && Math.abs(b.f - a.t) <= 1);
				if (!next) continue;
				const wa = /** @type {number[]} */ (out.get(a.id));
				const wb = /** @type {number[]} */ (out.get(next.id));
				if (!wa.length || !wb.length) continue;
				const ea = wa[wa.length - 1];
				const sb = wb[0];
				if (Math.max(ea, sb) / Math.max(0.1, Math.min(ea, sb)) > 2) continue;
				const mid = (ea + sb) / 2;
				for (let k = 0; k < 3; k++) {
					const t = (3 - k) / 4; // 0.75, 0.5, 0.25 of the way to the meeting width
					const ia = wa.length - 1 - k;
					if (ia >= 0) wa[ia] += (mid - wa[ia]) * t * (k === 0 ? 4 / 3 : 1);
					if (k < wb.length) wb[k] += (mid - wb[k]) * t * (k === 0 ? 4 / 3 : 1);
				}
			}
		}
		return out;
	});

	/** Each bar's outline, strands and hit area. */
	const shapes = $derived(
		BARS.map((bar) => {
			const p = /** @type {import('./sizes.js').Profile} */ (profiles.get(bar.id));
			const w = /** @type {number[]} */ (widths.get(bar.id));
			const c = centre(bar);
			const kind = bar.k ?? 'bar';
			const keep = p.years.map((yr, i) => [yr, Math.max(bar.part ? 2.5 : 2, w[i] * L.kx)]).filter(([yr]) => yr >= RANGE.from);
			const y0 = Y(from(bar));
			const y1 = Y(bar.t);
			const widest = Math.max(...keep.map(([, w]) => w), 2);
			let d = '';
			/** @type {string[]} */
			let strands = [];
			if (kind === 'fan') {
				const s = bar.s ?? 5;
				strands = Array.from({ length: s }, (_, k) =>
					keep.map(([yr, w]) => {
						// The strands spread across the realms' measured width, only widened so they stay apart.
						const span = Math.max(w, s * 1.5);
						return `${(c - span / 2 + (span * (k + 0.5)) / s).toFixed(1)},${Y(yr).toFixed(1)}`;
					}).join(' ')
				);
			} else if (kind === 'line') {
				d = `M${c - 0.8},${y0}H${c + 0.8}V${y1}H${c - 0.8}Z`;
			} else if (keep.length < 2 || keep.every(([, w]) => Math.abs(w - keep[0][1]) < 0.05)) {
				// One width all the way: a plain block, with square ends at its true dates.
				const ww = keep[0]?.[1] ?? 2;
				d = `M${(c - ww / 2).toFixed(1)},${y0}H${(c + ww / 2).toFixed(1)}V${y1}H${(c - ww / 2).toFixed(1)}Z`;
			} else {
				// Smooth sides; flat ends exactly at the first and last year.
				const left = keep.map(([yr, ww]) => [c - ww / 2, Y(yr)]);
				const right = keep.map(([yr, ww]) => [c + ww / 2, Y(yr)]).reverse();
				d = `M${left[0][0].toFixed(1)},${left[0][1].toFixed(1)}${curve(left)}L${right[0][0].toFixed(1)},${right[0][1].toFixed(1)}${curve(right)}Z`;
			}
			const hitW = Math.max(widest, Math.min(14, L.COLW));
			return { bar, p, c, y0, y1, d, strands, widest, hit: { x: c - hitW / 2, w: hitW }, kind };
		})
	);

	/**
	 * Every name on the chart, placed so none lies on another. Arrows' names go first, then
	 * the notes, then realms from the longest down. A name that finds no free place along its
	 * own bar is left off; pointing at the bar still names it.
	 */
	const labels = $derived.by(() => {
		const taken = new Taken();
		/** @param {{ x0: number, x1: number, y0: number, y1: number }} b */
		const free = (b) => !taken.hits(b);

		/** @type {{ x: number, y: number, anchor: string, name: string, color: string, key: number }[]} */
		const links = [];
		LINKS.forEach(([a, z, y, name, color], i) => {
			const dir = L.cx[z] > L.cx[a] ? 1 : -1;
			const w = textW(name, FONT_LINK) + 3;
			const end = L.cx[z] - dir * 14;
			const span = Math.max(0, Math.abs(L.cx[z] - L.cx[a]) - 26 - w);
			/** @type {{ x: number, y: number }[]} */
			const tries = [];
			for (let k = 0; k <= 3; k++) for (const dy of [-4, 11]) tries.push({ x: end - dir * ((span * k) / 3), y: Y(y) + dy });
			for (const dy of [-15, 22]) tries.push({ x: end, y: Y(y) + dy });
			const box = (/** @type {{ x: number, y: number }} */ t) => ({ x0: dir > 0 ? t.x - w : t.x, x1: dir > 0 ? t.x : t.x + w, y0: t.y - 8, y1: t.y + 2 });
			const pick = tries.find((t) => free(box(t))) ?? tries[0];
			taken.add(box(pick));
			links.push({ ...pick, anchor: dir > 0 ? 'end' : 'start', name, color, key: i });
		});

		/** @type {{ x: number, y: number, text: string }[]} */
		const notes = [];
		// "Century of Humiliation" names an era of China, like the rail's, so it goes with the side text.
		for (const [col, y, text] of NOTES.filter((n) => SIDE || n[2] !== 'Century of Humiliation')) {
			const x = L.cx[col] - L.COLW * 0.45;
			const w = textW(text, FONT_NOTE) + 2;
			const box = (/** @type {number} */ yy) => ({ x0: x - w, x1: x, y0: yy - 8, y1: yy + 2 });
			const yy = [0, 11, -11, 22, -22].map((d) => Y(y) + d).find((v) => free(box(v))) ?? Y(y);
			taken.add(box(yy));
			notes.push({ x, y: yy, text });
		}

		// Glyphs (漢, 明, 🇫🇷) are fixed in place: names keep off them.
		/** @type {{ id: string, x: number, y: number, glyph: string }[]} */
		const glyphs = [];
		for (const s of shapes) {
			if (!s.bar.glyph || s.widest < 11 || s.y1 - s.y0 <= 50) continue;
			const gy = Math.min(s.y1 - 6, Math.max(s.y0 + 34, Y(Math.max(from(s.bar), Math.min(s.bar.t, s.p.peakYear)))));
			glyphs.push({ id: s.bar.id, x: s.c, y: gy, glyph: s.bar.glyph });
			taken.add({ x0: s.c - 8, x1: s.c + 8, y0: gy - 14, y1: gy + 3 });
		}

		const narrow = L.COLW < 34;
		/** @type {{ id: string, x: number, y: number, vert: boolean, anchor: string, name: string }[]} */
		const bars = [];
		const order = shapes.filter((s) => s.bar.label !== false).sort((a, b) => b.y1 - b.y0 - (a.y1 - a.y0));
		for (const s of order) {
			const name = /** @type {string} */ (s.bar.label ?? s.bar.n);
			const room = s.y1 - s.y0;
			if (narrow) {
				const len = textW(name, FONT_VERT) + 2;
				if (room <= len + 8) continue;
				const inside = s.kind === 'bar' && s.widest >= 7;
				const xs = inside ? [s.c, s.c + s.widest / 2 + 5] : [s.c + Math.max(s.widest / 2, 1) + 4];
				let done = false;
				for (const x of xs) {
					for (let dy = 0; s.y0 + 4 + dy + len <= s.y1 - 2 && !done; dy += 14) {
						const box = { x0: x - 5, x1: x + 5, y0: s.y0 + 4 + dy, y1: s.y0 + 4 + dy + len };
						if (!free(box)) continue;
						taken.add(box);
						bars.push({ id: s.bar.id, x, y: box.y0, vert: true, anchor: 'start', name });
						done = true;
					}
					if (done) break;
				}
			} else {
				if (room <= 8) continue;
				const w = textW(name, FONT_BAR) + 2;
				const side = s.kind === 'line' || (s.kind === 'fan' && s.widest < 30);
				const x = side ? s.c + (s.kind === 'fan' ? -s.widest / 2 - 6 : 7) : s.c;
				const anchor = side ? (s.kind === 'fan' ? 'end' : 'start') : 'middle';
				const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
				for (let dy = 0; dy === 0 || s.y0 + 13 + dy <= s.y1 - 4; dy += 14) {
					const y = s.y0 + (side ? 12 : 13) + dy;
					const box = { x0, x1: x0 + w, y0: y - 9, y1: y + 2 };
					if (!free(box)) continue;
					taken.add(box);
					bars.push({ id: s.bar.id, x, y, vert: false, anchor, name });
					break;
				}
			}
		}
		return { links, notes, glyphs, bars };
	});

	/** The right side's lanes, with every label pushed clear of the one above it. */
	const right = $derived.by(() => {
		const fs = L.fs;
		const events = dodge(EVENTS.map(([y, name, shown, color]) => ({ y: Y(y), h: (shown ? 25 : 15) * fs, name, shown, color })));
		const people = dodge(PEOPLE.map(([f, t, name, fixed]) => ({ y: Y(f), h: 21 * fs, f, t, name, fixed })));
		// Periods that overlap (Early Dynastic and the Middle Kingdom) take side-by-side lines.
		/** @type {number[]} */
		const ends = [];
		const periods = PERIODS.map(([f, t, name, big]) => {
			let lane = ends.findIndex((e) => e <= f);
			if (lane < 0) lane = ends.length;
			ends[lane] = t;
			return { f, t, name, big: Boolean(big), lane };
		});
		const named = dodge(periods.filter((p) => !p.big).map((p) => ({ ...p, y: (Y(p.f) + Y(p.t)) / 2 - (p.name.split(' ').length * 6.5 * fs), h: (p.name.split(' ').length * 13 + 6) * fs })));
		return { events, people, periods, named };
	});

	// ── State: one shared year, and what is hovered or chosen ───────────────────────────────
	let year = $state(1);
	/** @type {number | null} */
	let hoverYear = $state(null);
	/** @type {Item | null} */
	let hoverBar = $state.raw(null);
	/** @type {Item | null} */
	let chosen = $state.raw(null);
	let view = $state(/** @type {'chart' | 'table'} */ ('chart'));
	/** @type {{ x: number, y: number } | null} */
	let pointer = $state(null);

	const mapYear = $derived(Math.round(hoverYear ?? year));
	const focus = $derived(hoverBar ?? chosen);
	/** @param {Item | null} bar */
	const globeNames = (bar) => (bar ? (bar.part ? [bar.part] : (bar.g ?? [])) : null);
	const lit = $derived(globeNames(focus));

	let figure = $state(/** @type {HTMLElement | undefined} */ (undefined));
	let scroller = $state(/** @type {HTMLElement | undefined} */ (undefined));
	let svg = $state(/** @type {SVGSVGElement | undefined} */ (undefined));
	let body = $state(/** @type {HTMLElement | undefined} */ (undefined));
	let panel = $state(/** @type {HTMLElement | undefined} */ (undefined));

	// ── The map: docked beside the chart on wide screens, floating on narrow ones ──────────
	let panelOpen = $state(true);
	/** @type {{ x: number, y: number } | null} */
	let panelPos = $state(null);
	/** Wide enough to give the map its own column, so it covers nothing. */
	let wide = $state(false);
	const docked = $derived(wide && panelPos == null);
	const reduce = $derived(prefersReducedMotion.current);

	/** @param {PointerEvent} e */
	function startDrag(e) {
		if (!panel || !body || e.button !== 0) return;
		const box = panel.getBoundingClientRect();
		const area = body.getBoundingClientRect();
		const dx = e.clientX - box.left;
		const dy = e.clientY - box.top;
		const grip = /** @type {HTMLElement} */ (e.currentTarget);
		grip.setPointerCapture(e.pointerId);
		/** @param {PointerEvent} m */
		const move = (m) => {
			if (!panel || !body) return;
			const a = body.getBoundingClientRect();
			panelPos = {
				x: Math.max(4, Math.min(a.width - panel.offsetWidth - 4, m.clientX - a.left - dx)),
				y: Math.max(4, Math.min(a.height - 40, m.clientY - a.top - dy))
			};
		};
		const up = () => {
			grip.removeEventListener('pointermove', move);
			grip.removeEventListener('pointerup', up);
			grip.removeEventListener('pointercancel', up);
		};
		grip.addEventListener('pointermove', move);
		grip.addEventListener('pointerup', up);
		grip.addEventListener('pointercancel', up);
		panelPos = { x: box.left - area.left, y: box.top - area.top };
		e.preventDefault();
	}

	/** @param {number} y */
	const clampYear = (y) => Math.max(-3200, Math.min(2024, Math.round(y)));

	/** @param {PointerEvent} e */
	function onMove(e) {
		const box = e.currentTarget.getBoundingClientRect();
		hoverYear = clampYear(yearAt(e.clientY - box.top));
		const fig = (figure ?? e.currentTarget).getBoundingClientRect();
		pointer = { x: e.clientX - fig.left, y: e.clientY - fig.top };
	}
	function onLeave() {
		hoverYear = null;
		hoverBar = null;
		pointer = null;
	}
	/** @param {MouseEvent} e */
	function onClick(e) {
		const box = e.currentTarget.getBoundingClientRect();
		const y = clampYear(yearAt(e.clientY - box.top));
		const id = /** @type {HTMLElement} */ (e.target).dataset?.bar;
		const bar = id ? (BARS.find((b) => b.id === id) ?? null) : null;
		if (bar) {
			const inside = yearIn(bar, y);
			chosen = chosen?.id === bar.id && year === inside ? null : bar;
			year = inside;
		} else {
			chosen = null;
			year = y;
		}
	}

	/**
	 * Bring a year, and a column, into view. Glides there, unless motion is reduced or this is
	 * the first screen.
	 * @param {number} y @param {string} [col] @param {boolean} [instant]
	 */
	function reveal(y, col, instant = false) {
		if (!scroller) return;
		scroller.scrollTo({
			top: Math.max(0, Y(y) - scroller.clientHeight * 0.4 + HEAD),
			left: col ? Math.max(0, AXIS + L.cx[col] - scroller.clientWidth / 2) : scroller.scrollLeft,
			behavior: instant || reduce ? 'instant' : 'smooth'
		});
	}

	/** A year inside a realm's own dates: the one asked for, else its greatest, else its start. @param {Item} bar @param {number} [want] */
	function yearIn(bar, want) {
		const peak = profiles.get(bar.id)?.peakYear;
		const y = want ?? (peak != null && Number.isFinite(peak) ? peak : bar.f);
		return clampYear(Math.max(Math.max(bar.f, -3200), Math.min(Math.min(bar.t, 2024), y)));
	}

	/** @param {Item} bar */
	function choose(bar) {
		chosen = bar;
		year = yearIn(bar);
		view = 'chart';
		requestAnimationFrame(() => reveal(year, bar.col.id));
	}

	/** @param {number} by */
	function step(by) {
		year = clampYear(year + by);
		reveal(year);
	}

	// The shared year sits in the address, so a link can open the chart or the globe at it.
	let urlTimer = 0;
	$effect(() => {
		const y = year;
		clearTimeout(urlTimer);
		urlTimer = window.setTimeout(() => {
			const url = new URL(location.href);
			if (url.searchParams.get('year') === String(y)) return;
			url.searchParams.set('year', String(y));
			try {
				replaceState(url, {});
			} catch {}
		}, 300);
	});

	// ── Map outlines in the header: today's states from the globe, else the land ───────────
	/** @type {Record<string, string>} */
	let outlines = $state({});

	onMount(() => {
		let alive = true;
		const asked = Number(new URL(location.href).searchParams.get('year'));
		if (asked && Number.isFinite(asked)) year = clampYear(asked);
		const measure = () => figure?.style.setProperty('--vw', `${document.documentElement.clientWidth}px`);
		measure();
		window.addEventListener('resize', measure);
		// On a phone the map starts folded to its year bar, so the chart has the screen.
		if (body && body.clientWidth < 700) panelOpen = false;
		// Fit the chart to the width it has: the body, less the docked map and a scrollbar.
		const fit = () => {
			if (!body) return;
			wide = body.clientWidth >= 1100;
			const w = scroller ? scroller.clientWidth : body.clientWidth - 12;
			if (w > 0 && Math.abs(w - fitW) > 1) fitW = w;
		};
		// Open on the shared year, not on the empty top of 3300 BC. Tried now and again until
		// the chart can scroll (a tab opened in the background has no frames until it's shown),
		// and never after the reader has scrolled it themselves.
		let opened = false;
		let touched = false;
		const touch = () => (touched = true);
		const openOnYear = () => {
			if (opened || touched || !scroller || scroller.scrollHeight <= scroller.clientHeight) return;
			reveal(year, undefined, true);
			opened = scroller.scrollTop > 0 || Y(year) < scroller.clientHeight * 0.4;
		};
		scroller?.addEventListener('wheel', touch, { passive: true });
		scroller?.addEventListener('touchstart', touch, { passive: true });
		document.addEventListener('visibilitychange', openOnYear);
		const tries = setInterval(() => (opened || touched ? clearInterval(tries) : openOnYear()), 120);
		setTimeout(() => clearInterval(tries), 6000);
		// While the chart fills the screen, the page's own contents rail would sit on top of it.
		const io = new IntersectionObserver(
			([entry]) => document.documentElement.toggleAttribute('data-timeline-full', entry.intersectionRatio > 0.6),
			{ threshold: [0, 0.6, 1] }
		);
		if (figure) io.observe(figure);
		const ro = new ResizeObserver(() => {
			fit();
			openOnYear();
		});
		if (body) ro.observe(body);
		if (scroller) ro.observe(scroller);
		fit();
		openOnYear();

		loadIndex()
			.then((i) => alive && (index = i))
			.catch(() => (indexFailed = true));
		fetch('/blog/timeline/power.json')
			.then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
			.then((d) => alive && (power = d))
			.catch(() => (powerFailed = true));
		Promise.all([loadLand(), at(2024)])
			.then(([land, now]) => {
				if (!alive) return;
				/** @type {Record<string, string>} */
				const out = {};
				for (const col of COLUMNS) {
					const [x0, y0, x1, y1] = col.box;
					const proj = geoEquirectangular()
						.fitExtent(
							[
								[2, 2],
								[46, 30]
							],
							/** @type {any} */ ({ type: 'MultiPoint', coordinates: [[x0, y0], [x1, y1]] })
						)
						.clipExtent([
							[0, 0],
							[48, 32]
						]);
					const path = geoPath(proj);
					const last = col.bars.at(-1);
					const names = new Set(last && !last.part ? (last.g ?? []) : []);
					const states = now.features.filter((f) => names.has(f.name));
					out[col.id] = states.length ? states.map((f) => path(f.geo)).join('') : (path(land.coarse) ?? '');
				}
				outlines = out;
			})
			.catch(() => {});
		return () => {
			alive = false;
			clearInterval(tries);
			document.removeEventListener('visibilitychange', openOnYear);
			window.removeEventListener('resize', measure);
			ro.disconnect();
			io.disconnect();
			document.documentElement.removeAttribute('data-timeline-full');
		};
	});

	// The chart view's scroller comes and goes with the Table toggle: fit to it whenever it's there.
	$effect(() => {
		const el = scroller;
		if (!el) return;
		const ro = new ResizeObserver(() => {
			const w = el.clientWidth;
			if (w > 0 && Math.abs(w - fitW) > 1) fitW = w;
		});
		ro.observe(el);
		return () => ro.disconnect();
	});

	// ── Words ───────────────────────────────────────────────────────────────────────────────
	/** @param {number} f @param {number} t */
	const dates = (f, t) => (t >= 2024 ? `${formatYear(f)} – today` : `${formatYear(f)} – ${formatYear(t)}`);
	/** Where each ocean's name is written down its column: halfway between the thousands. */
	const seaMarks = Array.from({ length: 6 }, (_, i) => -2500 + i * 1000);
	const axisYears = Array.from({ length: Math.floor((RANGE.to - RANGE.from) / 100) + 1 }, (_, i) => Math.ceil(RANGE.from / 100) * 100 + i * 100).filter((y) => y <= RANGE.to);
	const axisLabel = (/** @type {number} */ y) => (y < 0 ? `${-y}` : y === 0 ? '0' : `${y}`);
	/** Short names for continents when their columns are narrow. */
	const SHORT = /** @type {Record<string, string>} */ ({
		'Korea & Japan': 'K. & J.',
		'New World': 'Americas',
		'Eastern Europe': 'E. Europe',
		'Sub-Saharan Africa': 'Africa',
		'Near East': 'Near East',
		'Central Asia': 'C. Asia',
		'South Asia': 'S. Asia',
		'Southeast Asia': 'SE Asia'
	});
	/** Shortest names, for the narrowest screens. */
	const TINY = /** @type {Record<string, string>} */ ({
		'Korea & Japan': 'K·J',
		'Eastern Europe': 'E. Eur.',
		'Sub-Saharan Africa': 'Afr.',
		'Near East': 'N. East',
		'Central Asia': 'C. As.',
		'South Asia': 'S. As.',
		'Southeast Asia': 'SE As.',
		'New World': 'Amer.'
	});
	/** The longest name for a continent that fits over its columns. @param {{ name: string, x0: number, x1: number }} span */
	const groupName = (span) => {
		const room = span.x1 - span.x0 + 4;
		const font = L.COLW < 34 ? '600 11px "Playfair Display", Georgia, serif' : '600 15px "Playfair Display", Georgia, serif';
		for (const n of [span.name, SHORT[span.name], TINY[span.name]]) if (n && textW(n, font) <= room) return n;
		return TINY[span.name] ?? SHORT[span.name] ?? span.name;
	};
	const linkColors = [...new Set(LINKS.map((l) => l[4]))];
	const markerId = (/** @type {string} */ c) => `arrow-${c.replace('#', '')}`;

	const tableRows = $derived(
		BARS.map((bar) => {
			const p = profiles.get(bar.id);
			return { bar, peak: p?.peak ?? null, peakYear: p?.peakYear ?? null, peakKm2: p?.peakKm2 ?? null, hand: Boolean(p?.hand), estimated: Boolean(p?.estimated), part: Boolean(bar.part) };
		})
	);

	const info = $derived.by(() => {
		if (!focus) return null;
		const p = /** @type {import('./sizes.js').Profile} */ (profiles.get(focus.id));
		const inside = mapYear >= focus.f && mapYear <= focus.t;
		const now = inside ? sizeAt(p, mapYear) : null;
		return { bar: focus, p, now, inside };
	});
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;800&display=swap" rel="stylesheet" />
</svelte:head>

<figure class="timeline timeline" bind:this={figure} style:--fs={L.fs} style:--fr={L.fr}>
	<div class="toolbar">
		<h2>Epochs &amp; Civilizations</h2>
		<div class="views" role="group" aria-label="View">
			<button type="button" aria-pressed={view === 'chart'} onclick={() => (view = 'chart')}>Chart</button>
			<button type="button" aria-pressed={view === 'table'} onclick={() => (view = 'table')}>Table</button>
		</div>
	</div>

	<div class="body" class:docked bind:this={body}>
		{#if view === 'chart'}
			<div class="scroller" bind:this={scroller} onscroll={onLeave}>
				<div class="sheet" style:width="{AXIS + L.W}px">
					<!-- The header stays put as the columns scroll under it. -->
					<div class="colhead" style:height="{HEAD}px">
						<div class="corner" style:width="{AXIS}px"></div>
						<div class="cells" class:narrow={L.COLW < 34} style:width="{L.W}px" style:--colw="{L.COLW}px">
							{#each L.spans.filter((sp) => !sp.gap) as span (span.x0)}
								<div class="group" style:left="{span.x0}px" style:width="{span.x1 - span.x0}px" title={span.name}>{groupName(span)}</div>
							{/each}
							<!-- The oceans between the continents: columns of water, named like the others. -->
							{#each L.spans.filter((sp) => sp.gap) as span (span.x0)}
								<div class="ocean" style:left="{span.x0}px" style:width="{span.x1 - span.x0}px" title="{span.name}: sea between the regions either side, not a region of its own">
									<span>{span.name}</span>
								</div>
							{/each}
							{#each COLUMNS as col (col.id)}
								<div class="cell" class:added={col.new} style:left="{L.cx[col.id] - L.COLW / 2}px" style:width="{L.COLW}px" title={`${col.name} (${col.sub})${col.new ? ", added, not in the original image" : ""}`}>
									<svg class="outline" viewBox="0 0 48 32" aria-hidden="true">
										<path d={outlines[col.id] ?? ''} fill={col.color} />
									</svg>
									{#if col.native}<span class="native">{col.native}</span>{/if}
									<strong>{L.COLW < 34 && col.short ? col.short : col.name}</strong>
									<span class="sub">{col.sub}</span>
								</div>
							{/each}
						</div>
					</div>

					<div class="rows">
						<div class="axis" style:width="{AXIS}px" style:height="{H}px" aria-hidden="true">
							{#each axisYears as y (y)}
								<span style:top="{Y(y)}px">{axisLabel(y)}<small>{y < 0 ? ' BC' : ''}</small></span>
							{/each}
							{#if hoverYear != null}<span class="cursor" style:top="{Y(hoverYear)}px">{formatYear(hoverYear)}</span>{/if}
						</div>

						<!-- svelte-ignore a11y_click_events_have_key_events -->
						<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
						<svg
							bind:this={svg}
							class="chart"
							width={L.W}
							height={H}
							viewBox="0 0 {L.W} {H}"
							role="img"
							aria-label="The Civilization Timeline, {COLUMNS.length} regions from {formatYear(-3200)} to today. The table view lists every bar."
							onpointermove={onMove}
							onpointerleave={onLeave}
							onclick={onClick}
						>
							<defs>
								<!-- Water: faint swells across a deep blue. -->
								<pattern id="swell" width="12" height="9" patternUnits="userSpaceOnUse">
									<path d="M0,6 Q3,3 6,6 T12,6" fill="none" stroke="#5f9fd4" stroke-width="0.8" opacity="0.28" />
								</pattern>
								<pattern id="hand" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
									<line x1="0" y1="0" x2="0" y2="5" stroke="rgba(0,0,0,0.45)" stroke-width="2" />
								</pattern>
								{#each linkColors as c (c)}
									<marker id={markerId(c)} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
										<path d="M0,0L8,4L0,8Z" fill={c} />
									</marker>
								{/each}
							</defs>

							<!-- The oceans between the continents, named again every thousand years so the
							     name is in view wherever you scroll. Arrows cross over them. -->
							{#each L.spans.filter((s) => s.gap) as s (s.x0)}
								{@const mx = (s.x0 + s.x1) / 2}
								<g class="sea">
									<rect x={s.x0} y="0" width={s.x1 - s.x0} height={H} fill="#0b1b2c" />
									<rect x={s.x0} y="0" width={s.x1 - s.x0} height={H} fill="url(#swell)" />
									<line x1={s.x0 + 0.5} x2={s.x0 + 0.5} y1="0" y2={H} class="shore" />
									<line x1={s.x1 - 0.5} x2={s.x1 - 0.5} y1="0" y2={H} class="shore" />
									{#each seaMarks as y (y)}
										<text x={mx} y={Y(y)} transform="rotate(-90 {mx} {Y(y)})" text-anchor="middle" dominant-baseline="central" class="seaname">{s.name.toUpperCase()}</text>
									{/each}
								</g>
							{/each}

							<!-- The grid. -->
							{#each axisYears as y (y)}
								<line x1={L.RAILW - 10} x2={L.XR} y1={Y(y)} y2={Y(y)} class={y === 0 ? 'zero' : 'grid'} />
							{/each}
							{#each COLUMNS as col (col.id)}
								<line x1={L.cx[col.id]} x2={L.cx[col.id]} y1={TOP} y2={BOTTOM} class="guide" />
							{/each}

							<!-- Era bands: one realm's reach across columns. -->
							{#each BANDS as [a, z, f, t, color, name] (`${a}${f}${name}`)}
								<rect x={Math.min(L.cx[a], L.cx[z]) - L.COLW / 2} width={Math.abs(L.cx[z] - L.cx[a]) + L.COLW} y={Y(f)} height={Y(t) - Y(f)} fill={color} opacity="0.16" rx="3">
									<title>{name}, {dates(f, t)}</title>
								</rect>
							{/each}

							<!-- Turning points that cut across everything. -->
							{#each LINES as [y, color] (y)}
								<line x1="0" x2={L.W} y1={Y(y)} y2={Y(y)} stroke={color} stroke-width="2" stroke-dasharray="5 5" opacity="0.75" />
							{/each}

							{#if SIDE}
							<!-- The left rail: China's eras and how long each lasted. -->
							{#each RAIL as [f, t, name, tone] (f)}
								{@const mid = (Y(f) + Y(t)) / 2}
								<line x1={L.RAILW - 22 * L.rr} x2={L.RAILW - 22 * L.rr} y1={Y(f) + 3} y2={Y(t) - 3} class="rail" class:pink={tone} />
								<text x={L.RAILW - 78 * L.rr} y={mid} class="railname" class:pink={tone} text-anchor="end">
									{#each name.split(' ') as word, i (i)}
										<tspan x={L.RAILW - 78 * L.rr} dy={i === 0 ? `${-(name.split(' ').length - 1) * 0.55}em` : '1.1em'}>{word}</tspan>
									{/each}
								</text>
								<text x={L.RAILW - 70 * L.rr} y={mid} class="railyears" class:pink={tone}>{Math.round((t - f) / 10) * 10}<tspan x={L.RAILW - 70 * L.rr} dy="1.25em" class="small">YEARS</tspan></text>
							{/each}
							{#each RAIL_WORDS as [y, word] (word)}
								<text x="22" y={Y(/** @type {number} */ (y))} transform="rotate(-90 22 {Y(/** @type {number} */ (y))})" text-anchor="middle" class="bigword">{String(word).toUpperCase()}</text>
							{/each}
							{/if}

							<!-- Links: a conquest, a colony, a raid, from one column to another. -->
							{#each LINKS as [a, z, y, , color, dashed], i (i)}
								{@const dir = L.cx[z] > L.cx[a] ? 1 : -1}
								<line
									x1={L.cx[a] + dir * 6}
									x2={L.cx[z] - dir * 8}
									y1={Y(y)}
									y2={Y(y)}
									stroke={color}
									stroke-width="1.6"
									stroke-dasharray={dashed ? '7 3 2 3' : undefined}
									marker-end="url(#{markerId(color)})"
									opacity="0.9"
								/>
							{/each}

							<!-- The bars. -->
							{#each shapes as s (s.bar.id)}
								{@const on = focus?.id === s.bar.id}
								<g class="bar" class:on class:dim={focus && !on} opacity={s.bar.part ? 0.95 : 1}>
									{#if s.kind === 'fan'}
										{#each s.strands as pts, k (k)}
											<polyline points={pts} fill="none" stroke={s.bar.c} stroke-width="1.3" />
											<circle cx={Number(pts.split(' ')[0].split(',')[0])} cy={s.y0} r="2.6" fill={s.bar.c} />
										{/each}
									{:else}
										<path d={s.d} fill={s.bar.c} />
										{#if s.kind === 'line'}<circle cx={s.c} cy={s.y0} r="4" fill={s.bar.c} />{/if}
										{#if s.p.hand && s.kind === 'bar' && !s.bar.part}<path d={s.d} fill="url(#hand)" />{/if}
									{/if}
									{#if on}<rect x={s.hit.x - 2} y={s.y0 - 2} width={s.hit.w + 4} height={s.y1 - s.y0 + 4} fill="none" stroke="#fff" stroke-width="1.5" rx="4" />{/if}
								</g>
							{/each}

							<!-- Names, each placed clear of the others (see `labels`). -->
							{#each labels.bars as t (t.id)}
								{#if t.vert}
									<text x={t.x} y={t.y} transform="rotate(90 {t.x} {t.y})" dominant-baseline="central" class="barname vert">{t.name}</text>
								{:else}
									<text x={t.x} y={t.y} text-anchor={t.anchor} class="barname">{t.name}</text>
								{/if}
							{/each}
							{#each labels.glyphs as g (g.id)}
								<text x={g.x} y={g.y} text-anchor="middle" class="glyph">{g.glyph}</text>
							{/each}
							{#each labels.links as t (t.key)}
								<text x={t.x} y={t.y} text-anchor={t.anchor} class="linkname" fill={t.color}>{t.name}</text>
							{/each}
							{#each labels.notes as t (t.text)}
								<text x={t.x} y={t.y} text-anchor="end" class="note">{t.text}</text>
							{/each}

							<!-- Hit areas, wider than the thin marks. -->
							{#each shapes as s (s.bar.id)}
								<rect
									class="hit"
									data-bar={s.bar.id}
									x={s.hit.x}
									y={s.y0 - 2}
									width={s.hit.w}
									height={Math.max(6, s.y1 - s.y0 + 4)}
									role="presentation"
									onpointerenter={() => (hoverBar = s.bar)}
									onpointerleave={() => hoverBar?.id === s.bar.id && (hoverBar = null)}
								/>
							{/each}

							{#if SIDE}
							<!-- The right side, in four packed lanes: turning points, rulers, periods, ages.
							     Each mark sits at its true year; a label pushed clear of its neighbour
							     keeps a hairline back to it. -->
							<g class="rightside" style:--fs={L.fs}>
								{#each right.events as e (e.name + e.y)}
									{@const x = L.R.events}
									<line x1={x} x2={x + 7 * L.s} y1={e.y} y2={e.y} stroke={e.color} class="tick" />
									{#if Math.abs(e.ly - e.y) > 1}<path d="M{x + 7 * L.s},{e.y}L{x + 11 * L.s},{e.ly}" class="leader" />{/if}
									<text x={x + 13 * L.s} y={e.ly + 4} class="event" fill={e.color}>{e.name}</text>
									{#if e.shown}<text x={x + 13 * L.s} y={e.ly + 4 + 11.5 * L.fs} class="eventyear">{e.shown}</text>{/if}
								{/each}

								<line x1={L.R.rulers} x2={L.R.rulers} y1={Y(-2700)} y2={Y(-1177)} class="ruler" />
								<line x1={L.R.rulers} x2={L.R.rulers} y1={Y(-753)} y2={Y(476)} class="ruler" />
								<line x1={L.R.rulers} x2={L.R.rulers} y1={Y(871)} y2={Y(2024)} class="ruler" />
								{#each right.people as p (p.name + p.f)}
									{@const x = L.R.rulers}
									<circle cx={x} cy={p.y} r="1.6" class="rulerdot" />
									{#if Math.abs(p.ly - p.y) > 1}<path d="M{x + 2},{p.y}L{x + 5 * L.s},{p.ly}" class="leader" />{/if}
									<text x={x + 6 * L.s} y={p.ly + 4} class="person">{p.name}{#if p.fixed}<title>Date fixed: {p.fixed}</title>{/if}</text>
									<text x={x + 6 * L.s} y={p.ly + 4 + 9.5 * L.fs} class="persondates" class:fixed={p.fixed}>{dates(p.f, p.t).replace(' – today', '–')}</text>
								{/each}

								{#each right.periods as p (p.f + p.name)}
									{@const x = L.R.periods + p.lane * 5 * L.s}
									<line x1={x} x2={x} y1={Y(p.f) + 2} y2={Y(p.t) - 2} class="period" class:big={p.big} />
									{#if p.big}
										{@const my = (Y(p.f) + Y(p.t)) / 2}
										<text x={x + 9 * L.s} y={my} transform="rotate(90 {x + 9 * L.s} {my})" text-anchor="middle" dominant-baseline="central" class="periodbig">{p.name.toUpperCase()}</text>
									{/if}
								{/each}
								{#each right.named as p (p.f + p.name)}
									<text x={L.R.periods + 9 * L.s} y={p.ly + 10 * L.fs} class="periodname">
										{#each p.name.split(' ') as word, i (i)}
											<tspan x={L.R.periods + 9 * L.s} dy={i === 0 ? '0' : '1.1em'}>{word}</tspan>
										{/each}
									</text>
								{/each}
								{#each PHASES as [f, t, name] (f)}
									{@const x = L.R.periods + 20 * L.s}
									<line x1={x} x2={x} y1={Y(f) + 2} y2={Y(t) - 2} class="phasebar" class:crisis={name === 'Crisis'} />
									<text x={x + 4 * L.s} y={(Y(f) + Y(t)) / 2 + 3} class="phase" class:crisis={name === 'Crisis'}>{name}</text>
								{/each}

								{#each AGES as [y, name, list] (name)}
									<!-- Turned to read downward, so the letters stand out to the right of x. -->
									{@const x = L.XR + 270 * L.s}
									{@const lx = x - 10 * L.fs}
									<text x={x} y={Y(y)} transform="rotate(90 {x} {Y(y)})" class="age">{name.toUpperCase()}</text>
									<text x={lx} y={Y(y)} transform="rotate(90 {lx} {Y(y)})" class="agelist">{list.join(' · ')}</text>
								{/each}
							</g>
							{/if}

							<!-- Flags, under the columns. -->
							{#each COLUMNS as col (col.id)}
								{@const n = [...col.flags].length / 2}
								<text x={L.cx[col.id]} y={BOTTOM + 44} text-anchor="middle" class="flags" style:font-size="{n > 2 ? 12 : n > 1 ? 15 : 18}px">{col.flags}</text>
							{/each}

							<!-- The shared year, and the one under the pointer. -->
							<line x1={L.RAILW - 10} x2={L.W} y1="0" y2="0" class="pinned" style:transform="translateY({Y(year)}px)" />
							{#if hoverYear != null}<line x1={L.RAILW - 10} x2={L.W} y1={Y(hoverYear)} y2={Y(hoverYear)} class="hover" />{/if}
						</svg>
					</div>
				</div>
			</div>
		{:else}
			<div class="tablewrap">
				<table>
					<caption>
						Every bar on the chart. Weight is the realm's greatest share of the world, blending its share of the world's people, economy and land; “by hand” means the globe has no borders for it, so its land is set by hand and its people estimated from its region; “part of” means the bar is a province of a bigger realm.
					</caption>
					<thead>
						<tr><th scope="col">Region</th><th scope="col">Realm</th><th scope="col">From</th><th scope="col">To</th><th scope="col" class="num">Peak weight</th><th scope="col" class="num">Around</th><th scope="col" class="num">Most land</th><th scope="col">Size from</th></tr>
					</thead>
					<tbody>
						{#each tableRows as row (row.bar.id)}
							<tr class:sel={chosen?.id === row.bar.id}>
								<td>{row.bar.col.name}</td>
								<td><button type="button" class="linkish" onclick={() => choose(row.bar)}><span class="sw" style:background={row.bar.c}></span>{row.bar.n}</button></td>
								<td class="num">{formatYear(row.bar.f)}</td>
								<td class="num">{row.bar.t >= 2024 ? 'today' : formatYear(row.bar.t)}</td>
								<td class="num">{row.part ? '' : formatShare(row.peak)}</td>
								<td class="num">{row.part || row.peakYear == null ? '' : formatYear(row.peakYear)}</td>
								<td class="num">{row.part ? '' : formatArea(row.peakKm2)}</td>
								<td>{row.part ? `part of ${row.bar.part}` : (row.bar.k ?? 'bar') === 'line' && !row.bar.g ? 'a culture, no borders' : row.hand ? 'by hand' : 'the globe'}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}

		<aside
			class="side"
			class:closed={!panelOpen}
			class:moved={panelPos != null}
			bind:this={panel}
			style:left={panelPos ? `${panelPos.x}px` : null}
			style:top={panelPos ? `${panelPos.y}px` : null}
			aria-label="Map and details"
		>
			<div class="grip" onpointerdown={startDrag} role="toolbar" aria-label="Drag to move the map">
				<span class="dots" aria-hidden="true"></span>
				{#if wide && panelPos != null}<button type="button" class="dock" aria-label="Put the map back beside the chart" title="Put the map back beside the chart" onpointerdown={(e) => e.stopPropagation()} onclick={() => (panelPos = null)}>⇥</button>{/if}
				<button type="button" class="fold" aria-expanded={panelOpen} aria-label={panelOpen ? "Fold the map away" : "Show the map"} onpointerdown={(e) => e.stopPropagation()} onclick={() => (panelOpen = !panelOpen)}>{panelOpen ? "–" : "+"}</button>
			</div>
			<div class="when">
				<div class="yearrow">
					<button type="button" aria-label="100 years back" onclick={() => step(-100)}>«</button>
					<button type="button" aria-label="10 years back" onclick={() => step(-10)}>‹</button>
					<span class="year">{formatYear(mapYear)}</span>
					<button type="button" aria-label="10 years on" onclick={() => step(10)}>›</button>
					<button type="button" aria-label="100 years on" onclick={() => step(100)}>»</button>
				</div>
				<span class="era">{eraOf(mapYear)}</span>
			</div>
			<div class="foldable" class:open={panelOpen} inert={!panelOpen}><div class="foldin">
			<div class="map"><MiniMap year={mapYear} {lit} {index} /></div>
			<div class="rest">
			<div class="card" aria-live="polite">
				{#if info}
					<h3><span class="sw" style:background={info.bar.c}></span>{info.bar.n}</h3>
					<p class="meta">{info.bar.col.name} · {dates(info.bar.f, info.bar.t)}</p>
					{#if info.bar.part}
						<p>Part of the {info.bar.part}: a province, drawn thin in its color. Its width is not to scale; the whole realm's is shown in its own column.</p>
					{:else if (info.bar.k ?? 'bar') === 'line' && !info.bar.g}
						<p>A culture or a people, not a state with borders: drawn as a thin line.</p>
					{:else}
						<p>
							{#if info.inside && info.now?.km2}
								In {formatYear(mapYear)}: {formatShare(info.now.share)} of the world's weight.
							{/if}
							{#if info.p.peak}Greatest: {formatShare(info.p.peak)}, around {formatYear(info.p.peakYear)}.{/if}
						</p>
						{#if info.inside && info.now?.parts}
							<dl class="parts">
								{#if info.now.pop != null}<dt>People</dt><dd>{formatPeople(info.now.pop)} <span>{formatShare(info.now.parts.pop)}</span></dd>{/if}
								{#if info.now.gdp != null}<dt>Economy</dt><dd>{formatMoney(info.now.gdp)} <span>{formatShare(info.now.parts.gdp)}</span></dd>{/if}
								<dt>Land</dt><dd>{formatArea(info.now.km2)} <span>{formatShare(info.now.parts.land)}</span></dd>
							</dl>
						{/if}
						{#if info.p.hand}
							<p class="hand">Land set by hand: the globe has no borders for it{info.p.estimated ? `, so its people and economy are estimated from its region's density` : ''}.</p>
						{:else if info.p.globe.some((g) => !g)}
							{@const held = info.p.globe.filter((g) => !g).length}
							<p class="hand">Estimate for about {held * STEP} of its {info.bar.t - info.bar.f} years{info.inside && info.now && !info.now.globe ? `, ${formatYear(mapYear)} among them` : ''}: the globe has no borders then, so the size of the nearest year it has is held.</p>
						{/if}
					{/if}
					{#if !info.inside}
						<p class="hand">{formatYear(mapYear)} is outside its years. <button type="button" class="linkish go" onclick={() => { if (info) { year = yearIn(info.bar); reveal(year); } }}>Go to {formatYear(yearIn(info.bar))}</button></p>
					{/if}
					{#if info.bar.note}<p class="note">{info.bar.note}</p>{/if}
				{:else}
					<p class="hint">Point at a bar to see it on the map; click to keep it. Click anywhere on the chart to set the year.</p>
				{/if}
				<a class="toglobe" href="/world?year={mapYear}">Open the globe at {formatYear(mapYear)} →</a>
			</div>
			<details class="legend">
				<summary>How to read it</summary>
				<ul>
					<li><span class="key bar"></span>A state. Its width is the square root of its weight in the world that year, on one scale for every realm and every year (a quarter of the world is 62 px at full size). Weight is a weighted geometric mean of its shares of the world's people (40%), economy (40%) and land (20%), inside the globe's borders, smoothed over about 30 years. Anything under 3 px (about 0.06% of the world) is drawn at 3 px so it shows.</li>
					<li><span class="key hatch"></span>Hatched: the globe has no borders for it, so its land is set by hand and its people and economy estimated from its region.</li>
					<li><span class="key part"></span>A thin bar in another realm's color: a province of it, not to scale.</li>
					<li>Where the globe has no borders for some years, the nearest year's size is held: the card and the tip say “estimate”.</li>
					<li><span class="key line"></span>A hairline: a culture, not a state. Strands: many small states.</li>
					<li><span class="key arrow"></span>Arrows: a conquest or a colony, from one region to another.</li>
				</ul>
				{#if indexFailed}<p class="hand">The globe's sizes didn't load, so every bar is drawn at its smallest.</p>{:else if powerFailed}<p class="hand">Population and economy didn't load, so bars are sized by land alone.</p>{/if}
				<p class="src">People: HYDE 3.x. Economy: Maddison Project (2011 $). Borders: Cliopatria. Before 1850, people are spread within today's countries by their 1850 pattern.</p>
			</details>
			</div>
			</div></div>
		</aside>
	</div>

	{#if pointer && hoverBar && view === 'chart'}
		{@const p = profiles.get(hoverBar.id)}
		{@const now = p && hoverYear != null && hoverYear >= hoverBar.f && hoverYear <= hoverBar.t ? sizeAt(p, hoverYear) : null}
		<div class="tip" style:transform="translate({Math.min(pointer.x + 16, (figure?.clientWidth ?? 9999) - 240)}px, {pointer.y + 16}px)">
			<strong>{hoverBar.n}</strong>
			<span>{dates(hoverBar.f, hoverBar.t)}</span>
			{#if hoverBar.part}
				<span>Part of the {hoverBar.part}</span>
			{:else if now?.km2 && !((hoverBar.k ?? 'bar') === 'line' && !hoverBar.g)}
				<span>{formatShare(now.share)} of the world in {formatYear(/** @type {number} */ (hoverYear))}{p?.hand ? ' (estimate: land set by hand)' : !now.globe ? ' (estimate: nearest year held)' : ''}</span>
				{#if now.pop != null}<span>{formatPeople(now.pop)} · {formatArea(now.km2)}</span>{/if}
			{/if}
		</div>
	{/if}
</figure>

<style>
	/* Doubled class: outranks the article's `.prose figure` margins. */
	:global(html[data-timeline-full] nav.rail) {
		opacity: 0 !important;
		pointer-events: none;
		transition: opacity 0.2s;
	}

	.timeline.timeline {
		--ink: #efe8da;
		--muted: #9a9384;
		--serif: 'Playfair Display', 'Iowan Old Style', Palatino, Georgia, serif;
		--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
		--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
		position: relative;
		z-index: 20;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		width: var(--vw, 100vw);
		max-width: none;
		height: 100vh;
		height: 100svh;
		margin: 1.5rem calc(50% - var(--vw, 100vw) / 2) 2.5rem;
		color: var(--ink);
		background: #0b0b0c;
		font-family: Inter, system-ui, sans-serif;
		isolation: isolate;
	}

	.timeline *,
	.timeline *::before,
	.timeline *::after {
		box-sizing: border-box;
	}

	.toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.6rem 4rem 0.5rem 1rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.06);
	}

	.toolbar h2 {
		margin: 0;
		color: #fbe3cf;
		font-family: var(--serif);
		font-size: clamp(1.2rem, 2.6vw, 2rem);
		font-weight: 800;
		letter-spacing: 0.01em;
		text-transform: uppercase;
	}

	.views {
		display: flex;
		gap: 0.25rem;
	}

	button {
		font: inherit;
		color: inherit;
		cursor: pointer;
	}

	.views button,
	.yearrow button {
		padding: 0.3rem 0.7rem;
		border: 1px solid rgba(255, 255, 255, 0.14);
		border-radius: 8px;
		background: transparent;
		font-size: 0.8rem;
	}

	.views button[aria-pressed='true'] {
		border-color: #c8961a;
		background: rgba(200, 150, 26, 0.18);
	}

	.body {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-height: 0;
		flex: 1;
	}

	.scroller,
	.tablewrap {
		min-width: 0;
		min-height: 0;
		overflow: auto;
		/* Sideways stays inside, so a swipe at the edge doesn't go Back. Up and down hand on to the
		   page at the chart's top and bottom: on a phone the chart fills most of the screen, and
		   containing it there left no way to scroll past. */
		overscroll-behavior-x: contain;
		overscroll-behavior-y: auto;
	}

	.sheet {
		position: relative;
	}

	.colhead {
		position: sticky;
		top: 0;
		z-index: 3;
		display: flex;
		background: #0b0b0c;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
	}

	.corner {
		position: sticky;
		left: 0;
		z-index: 2;
		flex: none;
		background: #0b0b0c;
	}

	.cells {
		position: relative;
		flex: none;
	}

	.group {
		position: absolute;
		top: 6px;
		overflow: hidden;
		color: #fbe3cf;
		font-family: var(--serif);
		font-size: 15px;
		font-weight: 600;
		text-align: center;
		white-space: nowrap;
	}

	.cell {
		position: absolute;
		top: 30px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1px;
		text-align: center;
	}

	.cell.added::after {
		content: '';
		width: 16px;
		height: 2px;
		margin-top: 3px;
		border-radius: 2px;
		background: #c8961a;
	}

	.outline {
		width: 46px;
		height: 31px;
	}

	.native {
		height: 12px;
		color: #fff;
		font-size: 10px;
		line-height: 12px;
	}

	.cell strong {
		font-size: 9.5px;
		line-height: 1.1;
		font-weight: 700;
	}

	.sub {
		color: #77726a;
		font-size: 8px;
		line-height: 1.1;
	}

	/* Narrow columns: a small outline, and the name running up the column. */
	.cells.narrow .group {
		font-size: 11px;
		line-height: 1.05;
		white-space: nowrap;
		overflow: visible;
	}

	/* An ocean's column in the header: water, its name reading up like the columns' names. */
	.ocean {
		position: absolute;
		top: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background:
			repeating-linear-gradient(180deg, transparent 0 7px, rgba(95, 159, 212, 0.14) 7px 8px),
			linear-gradient(180deg, #0a1522, #0d2135);
		border-inline: 1px solid rgba(95, 159, 212, 0.35);
	}

	.ocean span {
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		color: #9cc9ee;
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.sea .shore {
		stroke: rgba(95, 159, 212, 0.3);
		stroke-width: 1;
	}

	.sea .seaname {
		fill: #7fb3df;
		opacity: 0.55;
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.3em;
		pointer-events: none;
	}

	.cells.narrow .cell {
		top: 34px;
		bottom: 6px;
	}

	.cells.narrow .outline {
		flex: none;
		width: calc(var(--colw) - 2px);
		height: calc((var(--colw) - 2px) * 0.67);
	}

	.cells.narrow .native,
	.cells.narrow .sub {
		display: none;
	}

	.cells.narrow strong {
		flex: 1;
		min-height: 0;
		margin-top: 4px;
		overflow: hidden;
		font-size: min(10px, calc(var(--colw) * 0.72));
		line-height: 1;
		white-space: nowrap;
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		text-align: left;
	}

	.cells.narrow .cell.added::after {
		margin-top: 2px;
		width: 70%;
	}

	.barname.vert {
		font-size: 9px;
		font-weight: 600;
	}

	.rows {
		display: flex;
	}

	.axis {
		position: sticky;
		left: 0;
		z-index: 2;
		flex: none;
		background: linear-gradient(90deg, rgba(11, 11, 12, 0.95) 70%, rgba(11, 11, 12, 0));
	}

	.axis span {
		position: absolute;
		right: 8px;
		transform: translateY(-50%);
		color: #6a665e;
		font-size: 11px;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.axis small {
		font-size: 8px;
	}

	.axis .cursor {
		right: 2px;
		padding: 1px 4px;
		border-radius: 4px;
		background: #efe8da;
		color: #111;
		font-weight: 700;
		font-size: 10px;
	}

	.chart {
		display: block;
		flex: none;
		cursor: crosshair;
		touch-action: pan-x pan-y;
	}

	.chart text {
		user-select: none;
		pointer-events: none;
	}

	.grid {
		stroke: rgba(255, 255, 255, 0.07);
	}

	.zero {
		stroke: rgba(255, 255, 255, 0.4);
	}

	.guide {
		stroke: rgba(255, 255, 255, 0.07);
		stroke-dasharray: 6 6;
	}

	.bar {
		transition: opacity 0.12s;
	}

	.bar.dim {
		opacity: 0.55;
	}

	.hit {
		fill: transparent;
		cursor: pointer;
	}

	.barname {
		fill: #fff;
		font-size: 10px;
		font-weight: 700;
		paint-order: stroke;
		stroke: rgba(0, 0, 0, 0.55);
		stroke-width: 2.5px;
		stroke-linejoin: round;
	}

	.glyph {
		fill: #fff;
		font-size: 15px;
		font-weight: 700;
		opacity: 0.92;
	}

	.note {
		fill: #e8e2d6;
		font-size: 9.5px;
		font-weight: 600;
	}

	.linkname {
		font-size: 9.5px;
		font-weight: 700;
		paint-order: stroke;
		stroke: rgba(8, 8, 9, 0.85);
		stroke-width: 3px;
		stroke-linejoin: round;
	}

	.rail {
		stroke: #fbe3cf;
		stroke-width: 2;
	}

	.rail.pink {
		stroke: #555;
	}

	.railname {
		fill: #fbe3cf;
		font-family: var(--serif);
		font-size: calc(15px * var(--fr, 1));
		font-weight: 800;
		text-transform: uppercase;
	}

	.railname.pink {
		fill: #ff8aa0;
		font-family: Inter, system-ui, sans-serif;
		font-size: calc(12px * var(--fr, 1));
		font-weight: 600;
		text-transform: none;
	}

	.railyears {
		fill: #fbe3cf;
		font-size: calc(18px * var(--fr, 1));
		font-weight: 800;
	}

	.railyears.pink {
		fill: #ff8aa0;
	}

	.railyears .small {
		font-family: var(--serif);
		font-size: calc(9px * var(--fr, 1));
		letter-spacing: 0.04em;
	}

	.bigword {
		fill: #fbe3cf;
		font-family: var(--serif);
		font-size: calc(26px * var(--fr, 1));
		letter-spacing: 0.12em;
		opacity: 0.85;
		font-weight: 800;
	}

	/* The right side. Text sizes follow its width, through --fs. */
	.tick {
		stroke-width: 1.5;
	}

	.leader {
		fill: none;
		stroke: rgba(255, 255, 255, 0.28);
		stroke-width: 0.8;
	}

	.event {
		font-size: calc(11.5px * var(--fs, 1));
		font-weight: 600;
	}

	.eventyear {
		fill: #9a9384;
		font-size: calc(9.5px * var(--fs, 1));
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.ruler {
		stroke: rgba(224, 48, 64, 0.5);
	}

	.rulerdot {
		fill: #e03040;
	}

	.person {
		fill: #ddd6ca;
		font-size: calc(10.5px * var(--fs, 1));
		font-weight: 600;
	}

	.persondates {
		fill: #6f6a61;
		font-size: calc(8px * var(--fs, 1));
		font-variant-numeric: tabular-nums;
	}

	.persondates.fixed {
		fill: #c8961a;
	}

	.phase {
		fill: #c8a77a;
		font-size: calc(9.5px * var(--fs, 1));
		font-weight: 600;
	}

	.phasebar {
		stroke: rgba(200, 167, 122, 0.45);
		stroke-width: 1.5;
	}

	.phase.crisis {
		fill: #ff5a6a;
	}

	.phasebar.crisis {
		stroke: rgba(255, 90, 106, 0.6);
	}

	.period {
		stroke: #5a5650;
		stroke-width: 2;
		stroke-linecap: round;
	}

	.period.big {
		stroke: #fbe3cf;
	}

	.periodname {
		fill: #8a857c;
		font-size: calc(11px * var(--fs, 1));
		font-weight: 600;
	}

	.periodbig {
		fill: #fbe3cf;
		font-family: var(--serif);
		font-size: calc(15px * var(--fs, 1));
		font-weight: 800;
		letter-spacing: 0.08em;
	}

	.age {
		fill: #fbe3cf;
		font-family: var(--serif);
		font-size: calc(22px * var(--fs, 1));
		font-weight: 800;
		letter-spacing: 0.1em;
	}

	.agelist {
		fill: #b9ad98;
		font-size: calc(10px * var(--fs, 1));
		font-weight: 600;
	}

	.flags {
		font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
	}

	/* The shared year glides to where it was set: it shows the reader where the year went. */
	.pinned {
		stroke: #f0c987;
		stroke-width: 1;
		opacity: 0.8;
		transition: transform 240ms var(--ease-in-out);
	}

	.hover {
		stroke: rgba(255, 255, 255, 0.45);
		stroke-width: 1;
		pointer-events: none;
	}

	.tip {
		position: absolute;
		left: 0;
		top: 0;
		z-index: 6;
		display: flex;
		flex-direction: column;
		gap: 2px;
		max-width: 230px;
		padding: 0.45rem 0.6rem;
		border: 1px solid rgba(255, 255, 255, 0.12);
		border-radius: 8px;
		background: rgba(14, 14, 16, 0.94);
		color: var(--ink);
		font-size: 0.75rem;
		line-height: 1.3;
		pointer-events: none;
	}

	.tip strong {
		font-size: 0.82rem;
	}

	.tip span {
		color: #b9b1a2;
		font-variant-numeric: tabular-nums;
	}

	/* The map floats over the chart; drag it by its grip, or fold it away. */
	.side {
		position: absolute;
		right: 14px;
		bottom: 14px;
		z-index: 5;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		width: 300px;
		max-height: calc(100% - 28px);
		overflow: auto;
		padding: 0 0.8rem 0.8rem;
		border: 1px solid rgba(255, 255, 255, 0.12);
		border-radius: 12px;
		background: rgba(16, 16, 18, 0.9);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		box-shadow: 0 12px 40px rgba(0, 0, 0, 0.55);
	}

	.side.moved {
		right: auto;
		bottom: auto;
	}

	.side.closed {
		padding-bottom: 0.5rem;
		gap: 0;
	}

	.side.closed .era {
		display: none;
	}

	.rest {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.grip {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 22px;
		margin: 0 -0.8rem;
		cursor: grab;
		touch-action: none;
	}

	.grip:active {
		cursor: grabbing;
	}

	.dots {
		width: 36px;
		height: 4px;
		border-radius: 4px;
		background: rgba(255, 255, 255, 0.22);
	}

	.fold {
		position: absolute;
		right: 6px;
		top: 3px;
		width: 22px;
		height: 18px;
		padding: 0;
		border: 0;
		border-radius: 5px;
		background: transparent;
		color: var(--muted);
		font-size: 0.95rem;
		line-height: 1;
	}

	.fold:hover {
		background: rgba(255, 255, 255, 0.08);
		color: var(--ink);
	}

	.when {
		text-align: center;
	}

	.yearrow {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
	}

	.yearrow button {
		padding: 0.15rem 0.45rem;
	}

	.year {
		min-width: 7.5rem;
		font-family: var(--serif);
		font-size: 1.7rem;
		font-weight: 800;
		font-variant-numeric: tabular-nums;
	}

	.era {
		display: block;
		margin-top: 0.1rem;
		color: var(--muted);
		font-size: 0.78rem;
	}

	.map {
		height: 180px;
		flex: none;
	}

	.card h3 {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		margin: 0;
		font-size: 1rem;
	}

	.card p {
		margin: 0.35rem 0 0;
		color: #cfc7b8;
		font-size: 0.8rem;
		line-height: 1.4;
	}

	.card .meta {
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}

	.parts {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.1rem 0.6rem;
		margin: 0.3rem 0 0;
		font-size: 0.78rem;
	}
	.parts dt {
		opacity: 0.6;
	}
	.parts dd {
		margin: 0;
		font-variant-numeric: tabular-nums;
	}
	.parts dd span {
		opacity: 0.55;
		margin-left: 0.3rem;
	}
	.legend .src {
		font-size: 0.7rem;
		opacity: 0.55;
		margin: 0.4rem 0 0;
	}
	.card .hand,
	.legend .hand {
		color: #e0b45a;
	}

	.card .note {
		font-style: italic;
	}

	.card .hint {
		color: var(--muted);
	}

	.sw {
		display: inline-block;
		flex: none;
		width: 10px;
		height: 10px;
		border-radius: 3px;
	}

	.toglobe {
		display: inline-block;
		margin-top: 0.6rem;
		color: #f0c987;
		font-size: 0.82rem;
		text-decoration: none;
	}

	.toglobe:hover {
		text-decoration: underline;
	}

	.legend {
		color: #b9b1a2;
		font-size: 0.75rem;
	}

	.legend summary {
		cursor: pointer;
		color: var(--ink);
	}

	.legend ul {
		margin: 0.5rem 0 0;
		padding: 0;
		list-style: none;
	}

	.legend li {
		display: flex;
		gap: 0.5rem;
		margin: 0.35rem 0;
		line-height: 1.35;
	}

	.key {
		flex: none;
		width: 14px;
		height: 14px;
		margin-top: 1px;
		border-radius: 3px;
	}

	.key.bar {
		background: linear-gradient(90deg, transparent 25%, #c8961a 25% 75%, transparent 75%);
	}

	.key.hatch {
		background: repeating-linear-gradient(45deg, #c8961a 0 3px, #5a430c 3px 5px);
	}

	.key.part {
		background: linear-gradient(90deg, transparent 40%, #e0103c 40% 60%, transparent 60%);
	}

	.key.line {
		background: linear-gradient(90deg, transparent 46%, #9a9384 46% 54%, transparent 54%);
	}

	.key.arrow {
		background: linear-gradient(0deg, transparent 46%, #e0103c 46% 54%, transparent 54%);
	}

	.tablewrap table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8rem;
	}

	caption {
		padding: 0.7rem 1rem;
		color: var(--muted);
		text-align: left;
		font-size: 0.78rem;
	}

	.tablewrap th,
	.tablewrap td {
		padding: 0.3rem 0.8rem;
		border: 0;
		border-radius: 0;
		border-bottom: 1px solid rgba(255, 255, 255, 0.06);
		background: transparent;
		color: inherit;
		font-size: 0.8rem;
		line-height: 1.4;
		text-align: left;
		white-space: nowrap;
	}

	.tablewrap th {
		position: sticky;
		top: 0;
		z-index: 1;
		background: #141416;
		color: var(--muted);
		font-weight: 600;
	}

	.num {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	.tablewrap tr.sel td {
		background: rgba(200, 150, 26, 0.12);
	}

	.linkish {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0;
		border: 0;
		background: none;
		text-align: left;
	}

	.linkish:hover {
		text-decoration: underline;
	}

	/* Wide screens: the map is a column of its own beside the chart, so it covers nothing. */
	.body.docked {
		grid-template-columns: minmax(0, 1fr) auto;
	}

	.body.docked .side {
		position: relative;
		right: auto;
		bottom: auto;
		width: 280px;
		max-height: none;
		height: 100%;
		border: 0;
		border-left: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: 0;
		background: #0e0e10;
		box-shadow: none;
		backdrop-filter: none;
		-webkit-backdrop-filter: none;
	}

	/* Fold: the map and card close downward, like an accordion. */
	.foldable {
		display: grid;
		grid-template-rows: 0fr;
		opacity: 0;
		transition:
			grid-template-rows 220ms var(--ease-out),
			opacity 160ms var(--ease-out);
	}

	.foldable.open {
		grid-template-rows: 1fr;
		opacity: 1;
	}

	.foldin {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		min-height: 0;
		overflow: hidden;
	}

	.dock {
		position: absolute;
		right: 32px;
		top: 3px;
		width: 22px;
		height: 18px;
		padding: 0;
		border: 0;
		border-radius: 5px;
		background: transparent;
		color: var(--muted);
		font-size: 0.8rem;
		line-height: 1;
	}

	.dock:hover {
		background: rgba(255, 255, 255, 0.08);
		color: var(--ink);
	}

	.linkish.go {
		color: #f0c987;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		.pinned {
			transition: none;
		}

		.foldable {
			transition: opacity 160ms var(--ease-out);
		}
	}

	@media (max-width: 820px) {
		.side:not(.moved) {
			right: auto;
			left: 8px;
		}

		.side {
			bottom: 8px;
			width: min(260px, calc(100% - 16px));
			max-height: 55%;
			gap: 0.4rem;
			padding: 0 0.6rem 0.6rem;
		}

		.year {
			min-width: 5.5rem;
			font-size: 1.2rem;
		}

		.era {
			display: none;
		}

		.map {
			height: 120px;
		}

		.card h3 {
			font-size: 0.88rem;
		}

		.card p {
			font-size: 0.74rem;
		}

		.toolbar h2 {
			font-size: 1.05rem;
		}
	}
</style>
