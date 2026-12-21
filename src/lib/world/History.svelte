<script>
	import { onMount } from 'svelte';
	import { geoDistance, geoEquirectangular, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
	import { DATASET, INK, RANGE, at, eraOf, formatYear, loadIndex, loadLand, pick, ready } from './history.js';

	/**
	 * The slider runs over every year. There is no year zero, so position p is the year p
	 * before Christ when negative, and the year p + 1 after.
	 */
	const MIN = RANGE.from;
	const MAX = RANGE.to - 1;
	const yearOf = (/** @type {number} */ p) => (p < 0 ? p : p + 1);
	const posOf = (/** @type {number} */ y) => (y < 0 ? y : y - 1);

	let pos = $state(posOf(750));
	const year = $derived(yearOf(pos));
	/** @type {import('./history.js').Snapshot | null} */
	let snap = $state.raw(null);
	/** @type {import('./history.js').Index | null} */
	let index = $state.raw(null);
	let failed = $state(false);
	/** @type {import('./history.js').Feature | null} */
	let selected = $state.raw(null);
	let labels = $state(true);
	let rivers = $state(true);
	let playing = $state(false);
	let speed = $state(25);
	let full = $state(false);
	let engaged = $state(false);
	/** @type {{ text: string, x: number, y: number } | null} */
	let hover = $state(null);
	let mode = $state(/** @type {'globe' | 'flat'} */ ('globe'));
	let vw = $state(0);

	/** @type {HTMLElement} */ let figure;
	/** @type {HTMLCanvasElement} */ let canvas;

	/** Where the map looks: the point at its centre, and how far in. */
	const view = { lon: 40, lat: 28, zoom: 1 };
	/** @type {any} */
	let land = null;
	let dirty = true;
	let moving = 0;
	const redraw = () => (dirty = true);

	/** @param {number} p */
	const setPos = (p) => (pos = Math.max(MIN, Math.min(MAX, Math.round(p))));

	let frameId = 0;
	function play() {
		if (pos >= MAX) pos = MIN;
		playing = true;
		let last = performance.now();
		let carry = 0;
		const tick = (/** @type {number} */ now) => {
			if (!playing) return;
			carry += ((now - last) / 1000) * speed;
			last = now;
			// Hold on a year until its map is drawn, so fast play never skips into blank frames.
			if (carry >= 1 && snap?.year === year) {
				const step = Math.floor(carry);
				carry -= step;
				if (pos >= MAX) {
					playing = false;
					return;
				}
				setPos(pos + step);
			}
			frameId = requestAnimationFrame(tick);
		};
		frameId = requestAnimationFrame(tick);
	}
	function stop() {
		playing = false;
		cancelAnimationFrame(frameId);
	}

	function toggleFull() {
		if (document.fullscreenElement) document.exitFullscreen();
		else figure.requestFullscreen?.();
	}

	// The year on the slider: draw it at once if its shapes are in, otherwise fetch them and
	// keep the last map up meanwhile.
	$effect(() => {
		const want = year;
		const now = ready(index, want);
		if (now) {
			snap = now;
			failed = false;
			return;
		}
		let live = true;
		at(want)
			.then((next) => {
				if (!live) return;
				snap = next;
				failed = false;
			})
			.catch(() => live && (failed = true));
		return () => {
			live = false;
		};
	});

	// Warm the century ahead while playing.
	$effect(() => {
		if (playing && index) at(Math.min(RANGE.to, year + Math.max(50, speed * 4))).catch(() => {});
	});

	$effect(() => {
		void snap;
		void selected;
		void labels;
		void rivers;
		void mode;
		redraw();
	});

	$effect(() => {
		if (selected && snap && !snap.features.some((f) => f.name === selected?.name)) selected = null;
	});

	const TICKS = [-3000, -2000, -1000, -500, 1, 500, 1000, 1500, 2000];
	/** Ticks that still fit on a phone. */
	const MAJOR = new Set([-3000, -1000, 1, 1000, 2000]);
	const tickAt = (/** @type {number} */ y) => ((posOf(y) - MIN) / (MAX - MIN)) * 100;

	/** @param {number} w @param {number} h */
	function projection(w, h) {
		if (mode === 'flat') {
			const s = (h / Math.PI) * view.zoom;
			return geoEquirectangular()
				.rotate([-view.lon, 0])
				.center([0, view.lat])
				.scale(s)
				.translate([w / 2, h / 2]);
		}
		return geoOrthographic()
			.rotate([-view.lon, -view.lat])
			.scale(Math.min(w, h) * 0.42 * view.zoom)
			.translate([w / 2, h / 2])
			.clipAngle(90);
	}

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

	/** @param {CanvasRenderingContext2D} ctx */
	function draw(ctx) {
		const dpr = Math.min(window.devicePixelRatio || 1, 3);
		const w = canvas.clientWidth;
		const h = canvas.clientHeight;
		if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);
		const flat = mode === 'flat';
		const proj = projection(w, h);
		const scale = proj.scale();
		const busy = moving > 0;
		proj.precision(busy ? 2 : 0.7);
		const sink = thinned(ctx, busy ? 1 : 0.5);
		const path = geoPath(proj, /** @type {any} */ (sink));
		const r = scale;
		const [cx, cy] = [w / 2, h / 2];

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
		// are cut to Natural Earth's coast, which is far finer than their own edges.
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
			ctx.beginPath();
			path(feature.geo);
			ctx.fillStyle = feature.color;
			ctx.fill();
			ctx.strokeStyle = INK.border;
			ctx.lineWidth = border;
			ctx.stroke();
		}
		ctx.restore();

		if (land) {
			ctx.beginPath();
			path(land.lakes);
			ctx.fillStyle = INK.sea;
			ctx.fill();
			if (rivers && scale > 500) {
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

		if (selected) {
			ctx.beginPath();
			path(selected.geo);
			ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
			ctx.lineWidth = 3.2;
			ctx.stroke();
			ctx.strokeStyle = 'rgba(20, 16, 10, 0.9)';
			ctx.lineWidth = 1.3;
			ctx.stroke();
		}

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

		if (labels && snap) drawLabels(ctx, proj, scale, w, h, flat);
	}

	/**
	 * Names, biggest polity first, where they fit and nothing is there already.
	 * @param {CanvasRenderingContext2D} ctx @param {any} proj @param {number} scale
	 * @param {number} w @param {number} h @param {boolean} flat
	 */
	function drawLabels(ctx, proj, scale, w, h, flat) {
		/** @type {number[][]} */
		const taken = [];
		const km = scale / 6371;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.lineJoin = 'round';
		/** @type {any} */ (ctx).letterSpacing = '0.06em';
		let shown = 0;
		const centre = /** @type {[number, number]} */ ([view.lon, view.lat]);
		for (const feature of /** @type {import('./history.js').Snapshot} */ (snap).features) {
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

	/** @param {number} x @param {number} y */
	function locate(x, y) {
		const proj = projection(canvas.clientWidth, canvas.clientHeight);
		const ll = proj.invert?.([x, y]);
		if (!ll || Number.isNaN(ll[0])) return null;
		if (mode === 'globe' && geoDistance(ll, [view.lon, view.lat]) > Math.PI / 2) return null;
		if (mode === 'flat' && Math.abs(ll[1]) > 90) return null;
		return pick(snap, ((ll[0] + 540) % 360) - 180, ll[1]);
	}

	/** @param {number} factor */
	function zoomBy(factor) {
		view.zoom = Math.max(0.7, Math.min(mode === 'flat' ? 120 : 90, view.zoom * factor));
		clampView();
		redraw();
	}

	function clampView() {
		if (mode === 'flat') {
			if (view.zoom < 1) view.zoom = 1;
			const halfH = 90 / view.zoom;
			view.lat = Math.max(-90 + halfH, Math.min(90 - halfH, view.lat));
		} else view.lat = Math.max(-89, Math.min(89, view.lat));
		view.lon = ((view.lon + 540) % 360) - 180;
	}

	/** @param {'globe' | 'flat'} next */
	function setMode(next) {
		if (next === mode) return;
		mode = next;
		clampView();
		hover = null;
		redraw();
	}

	function recenter() {
		view.lon = 40;
		view.lat = 28;
		view.zoom = mode === 'flat' ? 1.6 : 1;
		clampView();
		redraw();
	}

	onMount(() => {
		let alive = true;
		const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
		const onFull = () => {
			full = document.fullscreenElement === figure;
			redraw();
		};
		document.addEventListener('fullscreenchange', onFull);
		const measure = () => {
			vw = document.documentElement.clientWidth;
			redraw();
		};
		measure();
		window.addEventListener('resize', measure);
		const ro = new ResizeObserver(redraw);
		ro.observe(canvas);

		loadIndex()
			.then((i) => alive && (index = i))
			.catch(() => (failed = true));
		loadLand()
			.then((l) => {
				if (!alive) return;
				land = l;
				redraw();
			})
			.catch(() => {});

		const touch = matchMedia('(pointer: coarse)').matches;
		if (touch) view.zoom = 0.95;

		// Dragging, pinching, and the wheel.
		/** @type {Map<number, { x: number, y: number }>} */
		const pointers = new Map();
		let down = { x: 0, y: 0 };
		let pinch = 0;
		let settle = 0;
		const busy = () => {
			moving++;
			clearTimeout(settle);
			settle = window.setTimeout(() => {
				moving = 0;
				redraw();
			}, 160);
		};
		/** @param {PointerEvent} e */
		const onDown = (e) => {
			try {
				canvas.setPointerCapture(e.pointerId);
			} catch {}
			pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
			if (pointers.size === 1) down = { x: e.clientX, y: e.clientY };
			if (pointers.size === 2) {
				const [a, b] = [...pointers.values()];
				pinch = Math.hypot(a.x - b.x, a.y - b.y);
			}
			engaged = true;
			hover = null;
		};
		/** @type {PointerEvent | null} */
		let pendingHover = null;
		/** @param {PointerEvent} e */
		const onMove = (e) => {
			const last = pointers.get(e.pointerId);
			if (!last) {
				pendingHover = e;
				return;
			}
			const dx = e.clientX - last.x;
			const dy = e.clientY - last.y;
			pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
			if (pointers.size === 2) {
				const [a, b] = [...pointers.values()];
				const span = Math.hypot(a.x - b.x, a.y - b.y);
				if (pinch) zoomBy(span / pinch);
				pinch = span;
				busy();
				return;
			}
			const proj = projection(canvas.clientWidth, canvas.clientHeight);
			const perPx = DEG / proj.scale();
			view.lon -= dx * perPx;
			view.lat += dy * perPx;
			clampView();
			busy();
			redraw();
		};
		/** @param {PointerEvent} e */
		const onUp = (e) => {
			const was = pointers.size;
			pointers.delete(e.pointerId);
			if (pointers.size < 2) pinch = 0;
			if (was !== 1 || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
			const box = canvas.getBoundingClientRect();
			const found = locate(e.clientX - box.left, e.clientY - box.top);
			selected = found && found.name !== selected?.name ? found : null;
		};
		const onLeave = () => {
			pendingHover = null;
			hover = null;
			if (!pointers.size) engaged = false;
		};
		/** @param {WheelEvent} e */
		const onWheel = (e) => {
			if (!(engaged || full || touch)) return;
			e.preventDefault();
			// Zoom toward the cursor: keep the point under it in place.
			const box = canvas.getBoundingClientRect();
			const x = e.clientX - box.left;
			const y = e.clientY - box.top;
			const before = projection(canvas.clientWidth, canvas.clientHeight).invert?.([x, y]);
			zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)));
			const after = projection(canvas.clientWidth, canvas.clientHeight).invert?.([x, y]);
			if (before && after && !Number.isNaN(before[0]) && !Number.isNaN(after[0])) {
				view.lon += before[0] - after[0];
				view.lat += before[1] - after[1];
				clampView();
			}
			busy();
		};
		canvas.addEventListener('pointerdown', onDown);
		canvas.addEventListener('pointermove', onMove);
		canvas.addEventListener('pointerup', onUp);
		canvas.addEventListener('pointercancel', onUp);
		canvas.addEventListener('pointerleave', onLeave);
		canvas.addEventListener('wheel', onWheel, { passive: false });

		let visible = true;
		const io = new IntersectionObserver((entries) => {
			visible = entries.some((entry) => entry.isIntersecting);
			redraw();
		});
		io.observe(canvas);

		let frame = 0;
		const loop = () => {
			frame = requestAnimationFrame(loop);
			if (!visible) return;
			if (dirty) {
				dirty = false;
				draw(ctx);
			}
			if (pendingHover && !pointers.size) {
				const e = pendingHover;
				pendingHover = null;
				const box = canvas.getBoundingClientRect();
				const found = locate(e.clientX - box.left, e.clientY - box.top);
				hover = found ? { text: found.name, x: e.clientX - box.left, y: e.clientY - box.top } : null;
				canvas.style.cursor = found ? 'pointer' : 'grab';
			}
		};
		loop();

		return () => {
			alive = false;
			stop();
			cancelAnimationFrame(frame);
			clearTimeout(settle);
			ro.disconnect();
			io.disconnect();
			document.removeEventListener('fullscreenchange', onFull);
			window.removeEventListener('resize', measure);
		};
	});

	const wiki = (/** @type {import('./history.js').Feature} */ f) =>
		f.wiki ? `https://en.wikipedia.org/wiki/${encodeURIComponent(f.wiki.replaceAll(' ', '_'))}` : `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(f.name)}`;
	const span = (/** @type {import('./history.js').Feature} */ f) => `${formatYear(f.from)} – ${formatYear(f.to)}`;
	const area = (/** @type {number} */ km2) =>
		km2 >= 1e6 ? `${(km2 / 1e6).toFixed(1)} million km²` : `${Math.round(km2 / 1000).toLocaleString()} thousand km²`;
</script>

<figure class="globe" class:full bind:this={figure} style:--vw={vw ? `${vw}px` : '100vw'}>
	<canvas bind:this={canvas}></canvas>
	{#if !snap}<p class="loading">{failed ? 'The map didn’t load. Check your connection and reload.' : `Drawing the world in ${formatYear(year)}…`}</p>{/if}
	{#if hover}
		<div class="hover" style:transform="translate({hover.x + 14}px, {hover.y + 14}px)">{hover.text}</div>
	{/if}

	<header class="title panel">
		<span class="year">{formatYear(year)}</span>
		<strong>{eraOf(year)}</strong>
		<p>
			{#if snap?.year === year}
				{snap.features.length} polities on the map.
			{:else if failed}
				This year didn’t load. Try another.
			{:else}
				Loading…
			{/if}
		</p>
	</header>

	<aside class="card panel" aria-live="polite">
		{#if selected}
			<button type="button" class="close" aria-label="Close" onclick={() => (selected = null)}>×</button>
			<span class="swatch" style:background={selected.color}></span>
			<h3>{selected.name}</h3>
			<dl>
				{#if selected.memberOf}
					<dt>Part of</dt>
					<dd>{selected.memberOf.replace(/^\((.*)\)$/, '$1')}</dd>
				{/if}
				<dt>These borders</dt>
				<dd>{span(selected)}</dd>
				<dt>Area</dt>
				<dd>{area(selected.area)}</dd>
			</dl>
			<p><a href={wiki(selected)} target="_blank" rel="noopener">Read about it on Wikipedia</a></p>
		{:else}
			<p class="hint">
				{mode === 'flat' ? 'Drag to move the map.' : 'Drag to turn the globe.'} Drag the timeline, or use the arrow keys on it,
				to move a year at a time. Click a polity to read about it. {full ? 'Scroll' : `Click the ${mode === 'flat' ? 'map' : 'globe'}, then scroll`}
				or pinch to zoom.
			</p>
		{/if}
	</aside>

	<div class="zoom panel">
		<button type="button" aria-label="Zoom in" onclick={() => zoomBy(1.5)}>+</button>
		<button type="button" aria-label="Zoom out" onclick={() => zoomBy(1 / 1.5)}>−</button>
	</div>

	<div class="bar panel">
		<div class="row">
			<button type="button" class="play" onclick={() => (playing ? stop() : play())}>{playing ? 'Pause' : 'Play'}</button>
			<button type="button" class="step" aria-label="One year back" onclick={() => (stop(), setPos(pos - 1))}>‹</button>
			<div class="scrub">
				<input
					type="range"
					min={MIN}
					max={MAX}
					step="1"
					bind:value={pos}
					oninput={stop}
					aria-label="Year"
					aria-valuetext={formatYear(year)}
				/>
				<div class="ticks" aria-hidden="true">
					{#each TICKS as tick (tick)}
						<span class:minor={!MAJOR.has(tick)} style:left="{tickAt(tick)}%">{formatYear(tick)}</span>
					{/each}
				</div>
			</div>
			<button type="button" class="step" aria-label="One year forward" onclick={() => (stop(), setPos(pos + 1))}>›</button>
		</div>
		<div class="tools">
			<span class="modes" role="group" aria-label="Map">
				<button type="button" aria-pressed={mode === 'globe'} onclick={() => setMode('globe')}>Globe</button>
				<button type="button" aria-pressed={mode === 'flat'} onclick={() => setMode('flat')}>2D map</button>
			</span>
			<span class="modes" role="group" aria-label="Play speed">
				{#each [5, 25, 100] as s (s)}
					<button type="button" aria-pressed={speed === s} onclick={() => (speed = s)}>{s} yr/s</button>
				{/each}
			</span>
			<button type="button" aria-pressed={labels} onclick={() => (labels = !labels)}>Labels</button>
			<button type="button" aria-pressed={rivers} onclick={() => (rivers = !rivers)}>Rivers</button>
			<button type="button" onclick={recenter}>Recenter</button>
			<button type="button" onclick={toggleFull}>{full ? 'Exit full screen' : 'Full screen'}</button>
		</div>
	</div>

	<p class="credit">
		Borders: <a href={DATASET.url} target="_blank" rel="noopener">{DATASET.name}</a>, {DATASET.author},
		<a href={DATASET.licenseUrl} target="_blank" rel="noopener">{DATASET.license}</a>, simplified. Coasts and rivers: Natural Earth.
	</p>
</figure>

<style>
	/* Doubled class: outranks the article's `.prose figure` margins. */
	.globe.globe {
		position: relative;
		box-sizing: border-box;
		width: var(--vw);
		max-width: none;
		height: 100vh;
		height: 100svh;
		margin: 0 calc(50% - var(--vw) / 2) 2.5rem;
		overflow: hidden;
		color: #efe8da;
		background: radial-gradient(ellipse at 50% 45%, #1b2a3c 0%, #0c121b 55%, #06090d 100%);
		isolation: isolate;
	}

	.globe.globe.full {
		width: 100vw;
		height: 100vh;
		margin: 0;
	}

	.globe *,
	.globe *::before,
	.globe *::after {
		box-sizing: border-box;
	}

	canvas {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		cursor: grab;
		touch-action: none;
	}

	.loading {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: 0;
		font-style: italic;
		opacity: 0.7;
		pointer-events: none;
	}

	.hover {
		position: absolute;
		left: 0;
		top: 0;
		z-index: 3;
		pointer-events: none;
		padding: 0.25rem 0.55rem;
		border-radius: 6px;
		background: rgba(10, 14, 20, 0.85);
		font-size: 0.78rem;
		white-space: nowrap;
	}

	.panel {
		position: absolute;
		z-index: 2;
		color: #efe8da;
		background: rgba(9, 13, 19, 0.74);
		backdrop-filter: blur(8px);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: 10px;
	}

	.title {
		top: 1rem;
		left: 1rem;
		width: min(19rem, calc(50% - 1.5rem));
		padding: 0.8rem 1rem;
	}

	.title .year {
		display: block;
		font-family: Iowan Old Style, Palatino, Georgia, serif;
		font-size: 2.2rem;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	.title strong {
		display: block;
		margin-top: 0.3rem;
		color: #f3eee4;
		font-size: 0.95rem;
	}

	.title p {
		margin: 0.35rem 0 0;
		color: #b9b1a2;
		font-size: 0.8rem;
	}

	.card {
		top: 1rem;
		/* Clear of the site's theme button in the corner. */
		right: 4.5rem;
		width: min(20rem, calc(50% - 1.5rem));
		max-height: calc(100% - 10rem);
		overflow: auto;
		padding: 1rem 1.1rem;
		font-size: 0.86rem;
		line-height: 1.5;
	}

	.card h3 {
		margin: 0 0 0.6rem;
		color: #f3eee4;
		font-family: Iowan Old Style, Palatino, Georgia, serif;
		font-size: 1.3rem;
		overflow-wrap: anywhere;
	}

	.card .swatch {
		display: block;
		width: 2rem;
		height: 0.35rem;
		margin-bottom: 0.6rem;
		border-radius: 2px;
	}

	.card dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.15rem 0.8rem;
		margin: 0 0 0.6rem;
	}

	.card dt {
		color: #8f887b;
		font-size: 0.72rem;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		padding-top: 0.12rem;
	}

	.card dd {
		margin: 0;
	}

	.card p {
		margin: 0;
	}

	.card a,
	.credit a {
		color: #9fc6ee;
	}

	.card .hint {
		color: #b9b1a2;
	}

	.close {
		float: right;
		border: none;
		background: none;
		color: inherit;
		font-size: 1.3rem;
		line-height: 1;
		cursor: pointer;
	}

	.zoom {
		right: 1rem;
		bottom: 9rem;
		display: flex;
		flex-direction: column;
		padding: 0.2rem;
	}

	.zoom button {
		width: 2rem;
		height: 2rem;
		border: none;
		border-radius: 7px;
		background: transparent;
		color: inherit;
		font-size: 1.1rem;
		cursor: pointer;
	}

	.zoom button:hover {
		background: rgba(255, 255, 255, 0.12);
	}

	.bar {
		left: 1rem;
		/* Clear of the site's contents button in the corner. */
		right: 5rem;
		bottom: 2.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		padding: 0.45rem 0.6rem 0.4rem;
	}

	.row {
		display: flex;
		align-items: flex-start;
		gap: 0.4rem;
	}

	.bar button {
		border: none;
		border-radius: 7px;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: 0.76rem;
		cursor: pointer;
		white-space: nowrap;
		padding: 0.35rem 0.6rem;
	}

	.bar button[aria-pressed='true'] {
		background: rgba(255, 255, 255, 0.14);
	}

	.play {
		flex-shrink: 0;
		min-width: 4rem;
		background: rgba(255, 255, 255, 0.08) !important;
	}

	.step {
		flex-shrink: 0;
		font-size: 1rem !important;
		padding: 0.2rem 0.5rem !important;
	}

	.scrub {
		position: relative;
		flex: 1;
		min-width: 0;
		padding-bottom: 1.1rem;
	}

	.scrub input {
		width: 100%;
		margin: 0.45rem 0 0;
		accent-color: #6aa84f;
		cursor: pointer;
	}

	.ticks {
		position: absolute;
		left: 0.5rem;
		right: 0.5rem;
		bottom: 0;
		height: 1rem;
	}

	.ticks span {
		position: absolute;
		translate: -50% 0;
		color: #8f887b;
		font-size: 0.64rem;
		white-space: nowrap;
	}

	.tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem;
	}

	.modes {
		display: flex;
		margin-right: 0.35rem;
		padding: 0.15rem;
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.06);
	}

	.modes button[aria-pressed='true'] {
		background: #2f7d51;
		color: #fff;
	}

	.tools button:hover {
		background: rgba(255, 255, 255, 0.1);
	}

	.credit {
		position: absolute;
		left: 1rem;
		bottom: 0.35rem;
		z-index: 2;
		margin: 0;
		color: #8f887b;
		font-size: 0.62rem;
	}

	@media (max-width: 640px) {
		.globe.globe {
			height: 88svh;
		}

		.title {
			width: calc(100% - 5.5rem);
		}

		.card {
			top: auto;
			bottom: 13rem;
			left: 1rem;
			right: 1rem;
			width: auto;
			max-height: 40%;
		}

		.card:not(:has(h3)) {
			display: none;
		}

		.bar {
			right: 1rem;
			bottom: 4.6rem;
		}

		.ticks span.minor {
			display: none;
		}

		.zoom {
			bottom: auto;
			top: 7rem;
		}
	}
</style>
