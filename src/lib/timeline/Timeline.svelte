<script>
	import { onMount } from 'svelte';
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
	const AXIS = 44;
	const HEAD = 150;
	/** The column width the bar sizes in sizes.js were drawn for. */
	const BASE_COLW = 52;
	/** How wide the right-hand side (turning points, rulers, periods, ages) was drawn. */
	const BASE_RIGHT = 790;

	const COLUMNS = GROUPS.flatMap((g) => g.cols);
	const NGAPS = GROUPS.filter((g) => g.gap).length;
	const NGROUPS = GROUPS.length - NGAPS;

	/**
	 * Lay the whole chart out across one width: the rail, every column and the right-hand side.
	 * Text on the rail and the right side shrinks with them; columns take what is left.
	 * @param {number} fit
	 */
	function layout(fit) {
		const avail = Math.max(320, fit - AXIS);
		const right = Math.round(Math.min(470, Math.max(260, avail * 0.27)));
		const RAILW = Math.round(Math.min(150, Math.max(84, avail * 0.1)));
		const GAPW = Math.round(Math.min(40, Math.max(8, avail * 0.016)));
		const SEP = 3;
		const room = avail - RAILW - right - NGAPS * GAPW - NGROUPS * SEP - 12;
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
		const XR = x + 12;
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
			fs: Math.max(0.66, Math.min(1, s / 0.58)),
			fr: Math.max(0.7, Math.min(1, rr / 0.75)),
			/** Bars shrink with the columns, a little less than they do. */
			kx: Math.min(1, (COLW / BASE_COLW) * 1.5),
			R: {
				events: XR + 170 * s,
				people: XR + 330 * s,
				phases: XR + 344 * s,
				periods: XR + 440 * s,
				ages: XR + 775 * s
			}
		};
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

	/** @param {Item} bar */
	const centre = (bar) => L.cx[bar.col.id] + (bar.lane ?? 0) * (L.COLW / BASE_COLW);
	const from = (/** @type {Item} */ bar) => Math.max(bar.f, RANGE.from);

	/** Each bar's outline, strands and hit area. */
	const shapes = $derived(
		BARS.map((bar) => {
			const p = /** @type {import('./sizes.js').Profile} */ (profiles.get(bar.id));
			const c = centre(bar);
			const kind = bar.k ?? 'bar';
			const keep = p.years.map((yr, i) => [yr, Math.max(bar.part ? 2.5 : 2, p.width[i] * L.kx)]).filter(([yr]) => yr >= RANGE.from);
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
						const span = Math.max(w, Math.min(s * 3, L.COLW - 2));
						return `${(c - span / 2 + (span * (k + 0.5)) / s).toFixed(1)},${Y(yr).toFixed(1)}`;
					}).join(' ')
				);
			} else if (kind === 'line') {
				d = `M${c - 0.8},${y0}H${c + 0.8}V${y1}H${c - 0.8}Z`;
			} else {
				const left = keep.map(([yr, w]) => `${(c - w / 2).toFixed(1)},${Y(yr).toFixed(1)}`);
				const right = keep.map(([yr, w]) => `${(c + w / 2).toFixed(1)},${Y(yr).toFixed(1)}`).reverse();
				d = `M${left.join('L')}L${right.join('L')}Z`;
			}
			const hitW = Math.max(widest, Math.min(14, L.COLW));
			return { bar, p, c, y0, y1, d, strands, widest, hit: { x: c - hitW / 2, w: hitW }, kind };
		})
	);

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

	// ── The floating map: open or folded, and wherever it was dragged ───────────────────────
	let panelOpen = $state(true);
	/** @type {{ x: number, y: number } | null} */
	let panelPos = $state(null);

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
			chosen = chosen?.id === bar.id && year === Math.max(bar.f, Math.min(bar.t, y)) ? null : bar;
			year = Math.max(bar.f, Math.min(bar.t, y));
		} else {
			chosen = null;
			year = y;
		}
	}

	/** Bring a year, and a column, into view. @param {number} y @param {string} [col] */
	function reveal(y, col) {
		if (!scroller) return;
		scroller.scrollTo({
			top: Math.max(0, Y(y) - scroller.clientHeight * 0.4 + HEAD),
			left: col ? Math.max(0, AXIS + L.cx[col] - scroller.clientWidth / 2) : scroller.scrollLeft
		});
	}

	/** @param {Item} bar */
	function choose(bar) {
		chosen = bar;
		year = Math.max(bar.f, Math.min(bar.t, bar.f >= -3200 ? Math.round((profiles.get(bar.id)?.peakYear ?? bar.f)) : -3200));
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
		requestAnimationFrame(() => reveal(year));
		const measure = () => figure?.style.setProperty('--vw', `${document.documentElement.clientWidth}px`);
		measure();
		window.addEventListener('resize', measure);
		// Fit the chart to the width it has, less a vertical scrollbar.
		const fit = () => {
			if (!body) return;
			const bar = scroller ? scroller.offsetWidth - scroller.clientWidth : 0;
			const w = body.clientWidth - (bar || 12);
			if (w > 0 && Math.abs(w - fitW) > 1) fitW = w;
		};
		// While the chart fills the screen, the page's own contents rail would sit on top of it.
		const io = new IntersectionObserver(
			([entry]) => document.documentElement.toggleAttribute('data-timeline-full', entry.intersectionRatio > 0.6),
			{ threshold: [0, 0.6, 1] }
		);
		if (figure) io.observe(figure);
		const ro = new ResizeObserver(fit);
		if (body) ro.observe(body);
		fit();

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
			window.removeEventListener('resize', measure);
			ro.disconnect();
			io.disconnect();
			document.documentElement.removeAttribute('data-timeline-full');
		};
	});

	// ── Words ───────────────────────────────────────────────────────────────────────────────
	/** @param {number} f @param {number} t */
	const dates = (f, t) => (t >= 2024 ? `${formatYear(f)} – today` : `${formatYear(f)} – ${formatYear(t)}`);
	const axisYears = Array.from({ length: Math.floor((RANGE.to - RANGE.from) / 100) + 1 }, (_, i) => Math.ceil(RANGE.from / 100) * 100 + i * 100).filter((y) => y <= RANGE.to);
	const axisLabel = (/** @type {number} */ y) => (y < 0 ? `${-y}` : y === 0 ? '0' : `${y}`);
	/** Short names for continents when their columns are narrow. */
	const SHORT = /** @type {Record<string, string>} */ ({
		'Pacific': 'Pac.',
		'New World': 'Americas',
		'Eastern Europe': 'E. Europe',
		'Sub-Saharan Africa': 'Africa',
		'Near East': 'Near East',
		'Central Asia': 'C. Asia',
		'South Asia': 'S. Asia',
		'Southeast Asia': 'SE Asia'
	});
	/** @param {{ name: string, x0: number, x1: number }} span */
	const groupName = (span) => (span.x1 - span.x0 >= span.name.length * 7.5 ? span.name : (SHORT[span.name] ?? span.name));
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

	<div class="body" bind:this={body}>
		{#if view === 'chart'}
			<div class="scroller" bind:this={scroller} onscroll={onLeave}>
				<div class="sheet" style:width="{AXIS + L.W}px">
					<!-- The header stays put as the columns scroll under it. -->
					<div class="colhead" style:height="{HEAD}px">
						<div class="corner" style:width="{AXIS}px"></div>
						<div class="cells" class:narrow={L.COLW < 34} style:width="{L.W}px" style:--colw="{L.COLW}px">
							{#each L.spans.filter((sp) => !sp.gap || sp.x1 - sp.x0 > 60) as span (span.x0)}
								<div class="group" class:gap={span.gap} style:left="{span.x0}px" style:width="{span.x1 - span.x0}px" title={span.name}>{groupName(span)}</div>
							{/each}
							{#each COLUMNS as col (col.id)}
								<div class="cell" class:added={col.new} style:left="{L.cx[col.id] - L.COLW / 2}px" style:width="{L.COLW}px" title={`${col.name} (${col.sub})${col.new ? ", added, not in the original image" : ""}`}>
									<svg class="outline" viewBox="0 0 48 32" aria-hidden="true">
										<path d={outlines[col.id] ?? ''} fill={col.color} />
									</svg>
									{#if col.native}<span class="native">{col.native}</span>{/if}
									<strong>{col.name}</strong>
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
								<pattern id="hand" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
									<line x1="0" y1="0" x2="0" y2="5" stroke="rgba(0,0,0,0.45)" stroke-width="2" />
								</pattern>
								{#each linkColors as c (c)}
									<marker id={markerId(c)} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
										<path d="M0,0L8,4L0,8Z" fill={c} />
									</marker>
								{/each}
							</defs>

							<!-- Gaps between the continents. -->
							{#each L.spans.filter((s) => s.gap) as s (s.x0)}
								<rect x={s.x0} y="0" width={s.x1 - s.x0} height={H} fill="#151517" />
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

							<!-- Links: a conquest, a colony, a raid, from one column to another. -->
							{#each LINKS as [a, z, y, name, color, dashed], i (i)}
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
								<text x={L.cx[z] - dir * 14} y={Y(y) - 4} text-anchor={dir > 0 ? 'end' : 'start'} class="linkname" fill={color}>{name}</text>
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

							<!-- Names on the bars. -->
							{#each shapes as s (s.bar.id)}
								{@const name = s.bar.label ?? s.bar.n}
								{#if s.bar.label !== false && L.COLW < 34}
									<!-- Narrow columns: names run down the bar, where they fit. -->
									{#if s.y1 - s.y0 > name.length * 5.6 + 8}
										{@const nx = s.kind === 'bar' && s.widest >= 7 ? s.c : s.c + Math.max(s.widest / 2, 1) + 4}
										<text x={nx} y={s.y0 + 4} transform="rotate(90 {nx} {s.y0 + 4})" dominant-baseline="central" class="barname vert">{name}</text>
									{/if}
								{:else if s.bar.label !== false && s.y1 - s.y0 > 8}
									{@const side = s.kind === 'line' || (s.kind === 'fan' && s.widest < 30)}
									<text
										x={side ? s.c + (s.kind === 'fan' ? -s.widest / 2 - 6 : 7) : s.c}
										y={s.y0 + (side ? 12 : 13)}
										text-anchor={side ? (s.kind === 'fan' ? 'end' : 'start') : 'middle'}
										class="barname"
									>{s.bar.label ?? s.bar.n}</text>
								{/if}
								{#if s.bar.glyph && s.widest >= 11 && s.y1 - s.y0 > 50}
									{@const gy = Y(Math.max(from(s.bar), Math.min(s.bar.t, s.p.peakYear)))}
									<text x={s.c} y={Math.min(s.y1 - 6, Math.max(s.y0 + 34, gy))} text-anchor="middle" class="glyph">{s.bar.glyph}</text>
								{/if}
							{/each}

							{#each NOTES as [col, y, text] (text)}
								<text x={L.cx[col] - L.COLW * 0.45} y={Y(y)} text-anchor="end" class="note">{text}</text>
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

							<!-- The right side: turning points, rulers, periods, ages. -->
							{#each EVENTS as [y, name, shown, color] (name + y)}
								{#if shown}
									<line x1={L.R.events - 110 * L.s} x2={L.R.events - 46 * L.s} y1={Y(y)} y2={Y(y)} stroke="#2ad0a0" stroke-dasharray="3 3" />
									<text x={L.R.events - 40 * L.s} y={Y(y) + 4} class="eventyear">{shown}</text>
								{/if}
								<text x={L.R.events} y={Y(y) + (shown ? 22 * L.fs : 4)} text-anchor="end" class="event" fill={color}>{name}</text>
							{/each}
							<line x1={L.R.people + 6 * L.s} x2={L.R.people + 6 * L.s} y1={Y(-2700)} y2={Y(-1177)} class="ruler" />
							<line x1={L.R.people + 6 * L.s} x2={L.R.people + 6 * L.s} y1={Y(-753)} y2={Y(476)} class="ruler" />
							<line x1={L.R.people + 6 * L.s} x2={L.R.people + 6 * L.s} y1={Y(871)} y2={Y(2024)} class="ruler" />
							{#each PEOPLE as [f, t, name, fixed] (name + f)}
								<text x={L.R.people} y={Y(f)} text-anchor="end" class="person">{name}{#if fixed}<title>Date fixed: {fixed}</title>{/if}</text>
								<text x={L.R.people} y={Y(f) + 9} text-anchor="end" class="persondates" class:fixed>{dates(f, t).replace(' – today', '–')}</text>
							{/each}
							{#each PHASES as [f, t, name] (f)}
								<text x={L.R.phases} y={(Y(f) + Y(t)) / 2 + 3} class="phase" class:crisis={name === 'Crisis'}>{name}</text>
							{/each}
							{#each PERIODS as [f, t, name, big] (f + name)}
								<line x1={L.R.periods} x2={L.R.periods} y1={Y(f) + 3} y2={Y(t) - 3} class="period" class:big />
								<text x={L.R.periods + 12 * L.s} y={(Y(f) + Y(t)) / 2} class={big ? 'periodbig' : 'periodname'}>
									{#each (big ? name.toUpperCase() : name).split(' ') as word, i (i)}
										<tspan x={L.R.periods + 12 * L.s} dy={i === 0 ? '0' : '1.15em'}>{word}</tspan>
									{/each}
								</text>
							{/each}
							{#each AGES as [y, name, list] (name)}
								<text x={L.R.ages} y={Y(y)} text-anchor="end" class="age">{name.toUpperCase()}</text>
								{#each list as people, i (people)}
									<text x={L.R.ages} y={Y(y) + (30 + i * 17) * L.fs} text-anchor="end" class="agelist">{people}</text>
								{/each}
							{/each}

							<!-- Flags, under the columns. -->
							{#each COLUMNS as col (col.id)}
								{@const n = [...col.flags].length / 2}
								<text x={L.cx[col.id]} y={BOTTOM + 44} text-anchor="middle" class="flags" style:font-size="{n > 2 ? 12 : n > 1 ? 15 : 18}px">{col.flags}</text>
							{/each}

							<!-- The shared year, and the one under the pointer. -->
							<line x1={L.RAILW - 10} x2={L.W} y1={Y(year)} y2={Y(year)} class="pinned" />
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
			{#if panelOpen}<div class="map"><MiniMap year={mapYear} {lit} {index} /></div>
			<div class="rest">
			<div class="card" aria-live="polite">
				{#if info}
					<h3><span class="sw" style:background={info.bar.c}></span>{info.bar.n}</h3>
					<p class="meta">{info.bar.col.name} · {dates(info.bar.f, info.bar.t)}</p>
					{#if info.bar.part}
						<p>Part of the {info.bar.part}{info.now?.km2 ? `, which held ${formatArea(info.now.km2)} in ${formatYear(mapYear)}` : ''}.</p>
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
						{:else if info.p.covered && (info.p.covered[0] > info.bar.f + STEP * 4 || info.p.covered[1] < Math.min(info.bar.t, 2024) - STEP * 4)}
							<p class="hand">The globe has borders for {formatYear(info.p.covered[0])} – {formatYear(info.p.covered[1])}; the rest is held at the nearest size.</p>
						{/if}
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
					<li><span class="key bar"></span>A state. Its width is the square root of its weight in the world that year: its shares of the world's people (40%), economy (40%) and land (20%), inside the globe's borders.</li>
					<li><span class="key hatch"></span>Hatched: the globe has no borders for it, so its land is set by hand and its people and economy estimated from its region.</li>
					<li><span class="key part"></span>A thin bar in another realm's color: a province of it.</li>
					<li><span class="key line"></span>A hairline: a culture, not a state. Strands: many small states.</li>
					<li><span class="key arrow"></span>Arrows: a conquest or a colony, from one region to another.</li>
				</ul>
				{#if indexFailed}<p class="hand">The globe's sizes didn't load, so every bar is drawn at its smallest.</p>{:else if powerFailed}<p class="hand">Population and economy didn't load, so bars are sized by land alone.</p>{/if}
				<p class="src">People: HYDE 3.x. Economy: Maddison Project (2011 $). Borders: Cliopatria. Before 1850, people are spread within today's countries by their 1850 pattern.</p>
			</details>
			</div>{/if}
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
				<span>{formatShare(now.share)} of the world in {formatYear(/** @type {number} */ (hoverYear))}{p?.hand ? ' (land set by hand)' : ''}</span>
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
		overscroll-behavior: contain;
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
		color: #fbe3cf;
		font-family: var(--serif);
		font-size: 15px;
		font-weight: 600;
		text-align: center;
		white-space: nowrap;
	}

	.group.gap {
		top: 8px;
		color: var(--muted);
		font-size: 10px;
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

	.cells.narrow .group.gap {
		font-size: 8px;
		opacity: 0.7;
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

	.event {
		font-size: calc(12px * var(--fs, 1));
		font-weight: 600;
	}

	.eventyear {
		fill: #fff;
		font-size: calc(12px * var(--fs, 1));
		font-weight: 700;
	}

	.ruler {
		stroke: rgba(224, 48, 64, 0.5);
	}

	.person {
		fill: #ddd6ca;
		font-size: calc(10px * var(--fs, 1));
		font-weight: 600;
	}

	.persondates {
		fill: #6a665e;
		font-size: calc(7.5px * var(--fs, 1));
	}

	.persondates.fixed {
		fill: #c8961a;
	}

	.phase {
		fill: #c8a77a;
		font-size: calc(9.5px * var(--fs, 1));
		font-weight: 600;
	}

	.phase.crisis {
		fill: #ff5a6a;
	}

	.period {
		stroke: #666;
		stroke-width: 2;
	}

	.period.big {
		stroke: #fbe3cf;
	}

	.periodname {
		fill: #8a857c;
		font-size: calc(12px * var(--fs, 1));
		font-weight: 600;
	}

	.periodbig {
		fill: #fbe3cf;
		font-family: var(--serif);
		font-size: calc(17px * var(--fs, 1));
		font-weight: 800;
	}

	.age {
		fill: #fbe3cf;
		font-family: var(--serif);
		font-size: calc(32px * var(--fs, 1));
		font-weight: 800;
	}

	.agelist {
		fill: #fbe3cf;
		font-size: calc(13px * var(--fs, 1));
		font-weight: 600;
	}

	.flags {
		font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
	}

	.pinned {
		stroke: #f0c987;
		stroke-width: 1;
		opacity: 0.8;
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
		width: auto;
		padding-bottom: 0.5rem;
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

	@media (max-width: 820px) {
		.side {
			right: 8px;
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
