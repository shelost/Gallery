<script>
	import { onDestroy } from 'svelte';
	import { groundVersion, loadLights } from './ground.js';
	import { NUDGE, paint, placesOf, project, theaterOf } from './sheets.js';

	/** @type {{
	 *   world: import('./sheets.js').World,
	 *   origin: number,
	 *   index: number,
	 *   t: number,
	 *   frame?: import('./sheets.js').Frame | null,
	 *   onpins?: (pins: import('./window.js').Pin[]) => void
	 * }} */
	let { world, origin, index, t, frame = null, onpins = undefined } = $props();

	const TEX = 2400;
	const EASE = 3.4;
	const PULSE = 0.6;
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

	/** @type {HTMLCanvasElement | undefined} */
	let display = $state();
	const board = document.createElement('canvas');
	const boardCtx = board.getContext('2d');
	const theater = $derived(theaterOf(world, frame));

	/** The view on the board, in board pixels: centre and width. */
	let aim = { x: 0, y: 0, w: 0 };
	let painted = '';
	let lastPins = '';
	let tick = 0;
	let then = 0;

	$effect(() => {
		const box = theater;
		const mid = ((box.lat0 + box.lat1) / 2) * (Math.PI / 180);
		board.width = TEX;
		board.height = Math.round(TEX * ((box.lat1 - box.lat0) / ((box.lon1 - box.lon0) * Math.cos(mid))));
		painted = '';
		aim = { x: 0, y: 0, w: 0 };
		wake();
		loadLights([box]).then(wake);
	});

	$effect(() => {
		void origin;
		void index;
		void t;
		void frame;
		wake();
	});

	/**
	 * The rectangle that holds the frame at the canvas's shape, kept on the board.
	 * @param {number} aspect
	 */
	function goalOf(aspect) {
		const box = theater;
		const target = frame ?? box;
		const px = (/** @type {number} */ lon) => ((lon - box.lon0) / (box.lon1 - box.lon0)) * board.width;
		const py = (/** @type {number} */ lat) => ((box.lat1 - lat) / (box.lat1 - box.lat0)) * board.height;
		const fw = Math.abs(px(target.lon1) - px(target.lon0));
		const fh = Math.abs(py(target.lat0) - py(target.lat1));
		let w = Math.max(fw, fh * aspect) * 1.04;
		w = Math.min(w, board.width, board.height * aspect);
		const h = w / aspect;
		const x = Math.min(board.width - w / 2, Math.max(w / 2, (px(target.lon0) + px(target.lon1)) / 2));
		const y = Math.min(board.height - h / 2, Math.max(h / 2, (py(target.lat0) + py(target.lat1)) / 2));
		return { x, y, w };
	}

	function wake() {
		if (!tick) {
			then = performance.now();
			tick = requestAnimationFrame(frameStep);
		}
	}

	/** @param {number} now */
	function frameStep(now) {
		tick = 0;
		const canvas = display;
		if (!canvas || !boardCtx) return;
		const cw = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2));
		const ch = Math.round(canvas.clientHeight * Math.min(devicePixelRatio || 1, 2));
		if (cw < 8 || ch < 8) return;
		if (canvas.width !== cw || canvas.height !== ch) {
			canvas.width = cw;
			canvas.height = ch;
		}
		const paintKey = `${origin}:${index}:${t.toFixed(4)}:${groundVersion()}`;
		let dirty = false;
		if (paintKey !== painted) {
			painted = paintKey;
			paint(boardCtx, world, origin, index, t, PULSE, { frame: theater, scale: TEX / 960 });
			dirty = true;
		}
		const aspect = cw / ch;
		const goal = goalOf(aspect);
		const dt = Math.min(0.05, (now - then) / 1000);
		then = now;
		const first = aim.w === 0;
		const k = still || first ? 1 : 1 - Math.exp(-EASE * dt);
		const moving =
			Math.abs(goal.x - aim.x) > 0.3 || Math.abs(goal.y - aim.y) > 0.3 || Math.abs(goal.w - aim.w) > 0.3;
		aim = moving
			? { x: aim.x + (goal.x - aim.x) * k, y: aim.y + (goal.y - aim.y) * k, w: aim.w + (goal.w - aim.w) * k }
			: goal;
		const ctx = canvas.getContext('2d');
		if (ctx && (dirty || moving || first)) {
			const h = aim.w / aspect;
			ctx.imageSmoothingQuality = 'high';
			ctx.drawImage(board, aim.x - aim.w / 2, aim.y - h / 2, aim.w, h, 0, 0, cw, ch);
			emitPins(aspect);
		}
		if (moving || t < 1) tick = requestAnimationFrame(frameStep);
	}

	/** @param {number} aspect */
	function emitPins(aspect) {
		if (!onpins) return;
		const h = aim.w / aspect;
		const pins = [];
		for (const spot of placesOf(world)) {
			const pt = project(world, spot.lon, spot.lat, board.width, board.height, theater);
			if (!pt) continue;
			const shift = NUDGE[spot.name] ?? { x: 0, y: 0 };
			const sx = ((pt[0] - (aim.x - aim.w / 2)) / aim.w) * 100 + shift.x;
			const sy = ((pt[1] - (aim.y - h / 2)) / h) * 100 + shift.y;
			if (sx < 1.5 || sx > 98.5 || sy < 2 || sy > 98) continue;
			pins.push({ name: spot.name, glow: spot.glow, kind: spot.kind, x: sx, y: sy });
		}
		const key = pins.map((pin) => `${pin.name}:${pin.x.toFixed(1)}:${pin.y.toFixed(1)}`).join('|');
		if (key === lastPins) return;
		lastPins = key;
		onpins(pins);
	}

	onDestroy(() => cancelAnimationFrame(tick));
</script>

<canvas
	class="flat"
	{@attach (node) => {
		display = node;
		const observer = new ResizeObserver(wake);
		observer.observe(node);
		return () => observer.disconnect();
	}}
></canvas>

<style>
	.flat {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
