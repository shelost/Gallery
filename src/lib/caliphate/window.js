/**
 * One relief, many windows. The sheet is built past the frame the cell asked for,
 * and the cell's canvas is only the camera. Land outside the subject stays in the
 * mesh, so a crop never ends in an empty ocean where a continent continues.
 */
import { CanvasTexture, Color, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { RISE, createGround, loadLights } from './ground.js';
import { createMarches, paintMarches } from './marches.js';
import { insetAspect, NUDGE, paint, panelsOf, placesOf, project, reliefBoxes, screenPins, squareFrame } from './sheets.js';

const SEA = '#9cb7d1';
/** Radians up from the ground. Far enough over that a wide sheet stays readable. */
const EL = 0.98;
/** One play of a map's change, and the beat before it starts. */
const DURATION = 2600;
const HOLD = 280;
/** The texture a window paints, sized to the cell's device pixels and kept in steps so a small resize never rebuilds. */
const BOARD = 960;
const BOARD_MIN = 768;
const BOARD_MAX = 2048;
const BOARD_STEP = 256;

/**
 * An eased play head: smoothstep for a gentle start, blended with ease-out so the change
 * settles instead of stopping.
 * @param {number} t
 */
export function glide(t) {
	const smooth = t * t * (3 - 2 * t);
	const out = 1 - (1 - t) * (1 - t);
	return smooth * 0.4 + out * 0.6;
}

/**
 * @typedef {{
 *   world: typeof import('./sheets.js').antique,
 *   period?: number,
 *   from?: number,
 *   frame?: import('./sheets.js').Frame,
 *   star?: boolean,
 *   hide?: string[],
 *   underlay?: boolean,
 *   marks?: import('./empire.js').Region[],
 *   fromMarks?: import('./empire.js').Region[],
 *   spread?: import('./sheets.js').Spread,
 *   focus?: (string | import('./empire.js').Region)[],
 *   borders?: boolean,
 *   solo?: boolean,
 *   dramatic?: boolean,
 *   keepFrame?: boolean,
 *   cities?: string[] | false,
 *   labels?: { lon: number, lat: number, text: string, flag?: string }[],
 *   marches?: import('./marches.js').March[],
 *   duration?: number,
 *   hold?: number
 * }} MapSpec
 */

/**
 * @typedef {{ name: string, x: number, y: number, glow?: boolean, kind?: string }} Pin
 */

/**
 * @typedef {MapSpec & {
 *   seed?: HTMLCanvasElement,
 *   autoplay?: boolean,
 *   controls?: { replay: () => void },
 *   flat?: boolean,
 *   onPins?: (pins: Pin[]) => void
 * }} WindowOpts
 */

/**
 * The spec with its frame squared, so every window, flat or relief, is square.
 * @param {WindowOpts} opts
 * @returns {WindowOpts}
 */
const squared = (opts) =>
	opts.keepFrame || !opts.frame ? opts : { ...opts, frame: squareFrame(opts.frame) };

/**
 * One frame of the map's change onto a 2D board.
 * @param {CanvasRenderingContext2D} ctx
 * @param {MapSpec} opts
 * @param {import('./sheets.js').Frame | null} frame
 * @param {number} progress 0 to 1, before easing
 * @param {number} scale
 */
function paintBoard(ctx, opts, frame, progress, scale, relief = true) {
	const period = opts.period ?? 0;
	const head = glide(progress);
	paint(ctx, opts.world, opts.from ?? period, period, opts.dramatic ? Math.pow(head, 0.55) : head, 0.35, {
		frame: frame ?? undefined,
		relief,
		scale,
		star: opts.star,
		hide: opts.hide,
		underlay: opts.underlay,
		marks: opts.marks,
		fromMarks: opts.fromMarks,
		spread: opts.spread,
		focus: opts.focus,
		borders: opts.borders,
		solo: opts.solo,
		cities: opts.cities,
		labels: opts.labels
	});
}

/** @type {WeakMap<object, number>} */
const ids = new WeakMap();
let nextId = 0;

/**
 * A stable id per marks array, so a repaint check never serializes province rings.
 * @param {object | undefined} value
 */
function idOf(value) {
	if (!value) return 0;
	let id = ids.get(value);
	if (!id) {
		id = ++nextId;
		ids.set(value, id);
	}
	return id;
}

/**
 * @param {import('./sheets.js').Frame} frame
 * @param {number} margin
 */
function grow(frame, margin) {
	const mx = (frame.lon1 - frame.lon0) * margin;
	const my = (frame.lat1 - frame.lat0) * margin;
	return {
		lon0: frame.lon0 - mx,
		lon1: frame.lon1 + mx,
		lat0: Math.max(-72, frame.lat0 - my),
		lat1: Math.min(78, frame.lat1 + my)
	};
}

/**
 * The cell's view, and the larger ground built around it.
 * @param {{ world: typeof import('./sheets.js').antique, frame?: import('./sheets.js').Frame }} opts
 */
function sheetBox(opts) {
	const { world } = opts;
	const view = opts.frame ?? (world.mode === 'equirect' ? world.frame : null);
	return { view, box: view ? grow(view, opts.frame ? 0.55 : 0.04) : null };
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {MapSpec} opts
 * @param {number} progress
 */
function paintFlat(canvas, opts, progress) {
	const width = Math.max(8, Math.round(canvas.clientWidth || canvas.width || 0));
	if (width < 8) return;
	const ratio = insetAspect(opts.world, opts.frame ?? null);
	const height = Math.max(8, Math.round(width / ratio));
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d');
	if (!ctx) return;
	paintBoard(ctx, opts, opts.frame ?? null, progress, 0.7);
	if (opts.marches?.length) {
		paintMarches(ctx, opts.world, opts.frame ?? null, width, height, opts.marches, glide(progress));
	}
	opts.onPins?.(screenPins(opts.world, opts.frame ?? null, width, height, opts.labels ?? [], opts.cities));
}

/**
 * A map window on a 2D canvas: flat until it nears the screen, relief once it does. The first
 * time it is mostly on screen its change plays once, and `controls.replay` plays it again.
 * A `seed` canvas is shown first, so a window opened from another starts on the same picture.
 * @param {HTMLCanvasElement} canvas
 * @param {WindowOpts} raw
 */
export function mountWindow(canvas, raw) {
	const live = { current: squared(raw) };
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	let progress = still || live.current.autoplay === false ? 1 : 0;
	/** @type {ReturnType<typeof openWindow> | null} */
	let relief = null;
	let mounted = true;
	let tick = 0;

	const show = () => {
		if (relief) relief.show(progress);
		else paintFlat(canvas, live.current, progress);
	};

	const play = () => {
		cancelAnimationFrame(tick);
		if (still) {
			progress = 1;
			show();
			return;
		}
		const spec = live.current;
		const start = performance.now() + (spec.hold ?? HOLD);
		const length = spec.duration ?? (spec.dramatic ? 5200 : DURATION);
		progress = 0;
		show();
		const step = (/** @type {number} */ now) => {
			if (!mounted) return;
			progress = Math.min(1, Math.max(0, (now - start) / length));
			show();
			if (progress < 1) tick = requestAnimationFrame(step);
		};
		tick = requestAnimationFrame(step);
	};
	if (live.current.controls) live.current.controls.replay = play;

	if (live.current.seed) {
		canvas.width = live.current.seed.width;
		canvas.height = live.current.seed.height;
		canvas.getContext('2d')?.drawImage(live.current.seed, 0, 0);
	} else paintFlat(canvas, live.current, progress);

	loadLights(reliefBoxes(live.current.world, live.current.frame ?? null)).then(() => {
		if (mounted && !relief) paintFlat(canvas, live.current, progress);
	});
	const near = new IntersectionObserver(
		(entries) => {
			const visible = entries.some((entry) => entry.isIntersecting);
			if (visible && !relief && !live.current.flat) relief = openWindow(canvas, live, progress);
			else if (!visible && relief) {
				relief.stop();
				relief = null;
				paintFlat(canvas, live.current, progress);
			}
		},
		{ rootMargin: '240px' }
	);
	near.observe(canvas);
	let armed = true;
	const seen = new IntersectionObserver(
		(entries) => {
			const entry = entries[0];
			if (!entry) return;
			const rootH = entry.rootBounds?.height ?? 0;
			const fits = entry.boundingClientRect.height <= rootH * 0.98;
			const full = fits
				? entry.intersectionRatio >= 0.92
				: entry.intersectionRatio >= 0.7 && entry.intersectionRect.height >= rootH * 0.85;
			if (full && armed && live.current.autoplay !== false) {
				armed = false;
				play();
			} else if (entry.intersectionRatio === 0) {
				cancelAnimationFrame(tick);
				progress = 0;
				show();
				armed = true;
			}
		},
		{ threshold: [0, 0.92, 1] }
	);
	seen.observe(canvas);
	const resize = new ResizeObserver(() => {
		if (!relief) paintFlat(canvas, live.current, progress);
	});
	resize.observe(canvas);

	/** @param {WindowOpts} next */
	const frameKey = (frame) =>
		frame ? `${frame.lon0},${frame.lon1},${frame.lat0},${frame.lat1}` : '';

	return {
		stop() {
			mounted = false;
			cancelAnimationFrame(tick);
			near.disconnect();
			seen.disconnect();
			resize.disconnect();
			relief?.stop();
		},
		/** Swap the painted year without building a new window. @param {WindowOpts} next */
		update(next) {
			const incoming = squared(next);
			const prev = live.current;
			const same =
				prev.world.id === incoming.world.id &&
				prev.period === incoming.period &&
				idOf(prev.marks) === idOf(incoming.marks) &&
				idOf(prev.fromMarks) === idOf(incoming.fromMarks) &&
				idOf(prev.marches) === idOf(incoming.marches) &&
				frameKey(prev.frame) === frameKey(incoming.frame);
			live.current = incoming;
			if (incoming.controls) incoming.controls.replay = play;
			if (same) return;
			play();
		}
	};
}

/**
 * Relief on an offscreen WebGL canvas, then copied onto the 2D cell.
 * The cell itself never takes a WebGL context, so disposing 3D cannot blank it.
 * @param {HTMLCanvasElement} display
 * @param {WindowOpts} opts
 * @param {number} start
 */
function openWindow(display, live, start) {
	const glCanvas = document.createElement('canvas');
	const renderer = new WebGLRenderer({
		canvas: glCanvas,
		antialias: true,
		alpha: false,
		preserveDrawingBuffer: true
	});
	renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
	const scene = new Scene();
	scene.background = new Color(SEA);
	const camera = new PerspectiveCamera(34, 1, 0.04, 80);

	let disposed = false;
	let progress = start;
	/** @type {ReturnType<typeof createGround> | null} */
	let ground = null;
	/** @type {CanvasTexture | null} */
	let texture = null;
	/** @type {((progress: number, spec: MapSpec) => void) | null} */
	let repaint = null;
	/** @type {((lon: number, lat: number) => Vector3 | null) | null} */
	let placeOn = null;
	let reach = 1;
	let built = '';
	let marched = -1;
	/** @type {Vector3[]} */
	let corners = [];
	/** @type {{ minX: number, maxX: number, minZ: number, maxZ: number }} */
	let bounds = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
	/** @type {'frame' | 'sheet'} */
	let fill = 'sheet';
	let meshSize = { width: 2, depth: 2 };
	/** @type {import('./sheets.js').Frame | null} */
	let sheet = null;
	/** @type {ReturnType<typeof createMarches> | null} */
	let marches = null;
	let lastPins = '';

	/**
	 * Project city dots from mesh space into the cell, as percent.
	 * @param {WindowOpts} spec
	 * @param {PerspectiveCamera} cam
	 * @param {import('./sheets.js').Frame | null} box
	 * @param {{ width: number, depth: number }} size
	 */
	const emitPins = (spec, cam, box, size) => {
		if (!spec.onPins) return;
		const pins = [];
		for (const place of placesOf(spec.world, spec.labels ?? [], spec.cities)) {
			let x;
			let z;
			if (box) {
				const u = (place.lon - box.lon0) / (box.lon1 - box.lon0);
				const vNorth = (place.lat - box.lat0) / (box.lat1 - box.lat0);
				if (u < -0.02 || u > 1.02 || vNorth < -0.02 || vNorth > 1.02) continue;
				x = (u - 0.5) * size.width;
				z = (0.5 - vNorth) * size.depth;
			} else {
				const pt = project(spec.world, place.lon, place.lat, 1, 1, null);
				if (!pt) continue;
				x = (pt[0] - 0.5) * size.width;
				z = (pt[1] - 0.5) * size.depth;
			}
			const clip = new Vector3(x, 0.06, z).project(cam);
			if (clip.z > 1 || clip.z < -1) continue;
			const shift = NUDGE[place.name] ?? { x: 0, y: 0 };
			const sx = (clip.x * 0.5 + 0.5) * 100 + shift.x;
			const sy = (-clip.y * 0.5 + 0.5) * 100 + shift.y;
			if (sx < 1.5 || sx > 98.5 || sy < 2 || sy > 98) continue;
			pins.push({
				name: place.name,
				glow: place.glow,
				kind: place.kind,
				flag: place.flag,
				x: sx,
				y: sy
			});
		}
		const key = pins.map((pin) => `${pin.name}:${pin.x.toFixed(1)}:${pin.y.toFixed(1)}`).join('|');
		if (key === lastPins) return;
		lastPins = key;
		spec.onPins(pins);
	};

	const target = new Vector3(0, 0.03, 0);
	/** @param {number} dist */
	const place = (dist) => {
		camera.position.set(0, target.y + dist * Math.sin(EL), dist * Math.cos(EL));
		camera.lookAt(target);
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld();
	};

	/**
	 * True when the canvas corners all land on the relief, so the cell is a
	 * window and not a tile floating in the background color.
	 * @param {{ minX: number, maxX: number, minZ: number, maxZ: number }} box
	 */
	const viewportOnMesh = (box) => {
		for (const x of [-1, 1]) {
			for (const y of [-1, 1]) {
				const point = new Vector3(x, y, 0.5).unproject(camera).sub(camera.position);
				if (point.y >= -1e-5) return false;
				const t = (0.02 - camera.position.y) / point.y;
				if (!(t > 0)) return false;
				const gx = camera.position.x + point.x * t;
				const gz = camera.position.z + point.z * t;
				if (gx <= box.minX || gx >= box.maxX || gz <= box.minZ || gz >= box.maxZ) return false;
			}
		}
		return true;
	};

	/**
	 * A whole sheet fills the cell. A framed crop stays in frame, and the
	 * ground built past that crop covers the corners the tilt would leave empty.
	 * @param {Vector3[]} frameCorners
	 * @param {{ minX: number, maxX: number, minZ: number, maxZ: number }} box
	 * @param {'frame' | 'sheet'} mode
	 */
	const fit = (frameCorners, box, mode) => {
		if (mode === 'sheet') {
			let near = 0.35;
			let far = 48;
			for (let step = 0; step < 22; step++) {
				const dist = (near + far) / 2;
				place(dist);
				if (viewportOnMesh(box)) near = dist;
				else far = dist;
			}
			place(near * 0.97);
			return;
		}
		let dist = 3.5;
		for (let step = 0; step < 16; step++) {
			place(dist);
			let maxN = 0.001;
			for (const corner of frameCorners) {
				const projected = corner.clone().project(camera);
				maxN = Math.max(maxN, Math.abs(projected.x), Math.abs(projected.y));
			}
			dist = Math.min(80, Math.max(0.3, dist * (maxN / 0.97)));
		}
		place(dist);
		for (let step = 0; step < 6 && !viewportOnMesh(box); step++) {
			dist *= 0.9;
			place(dist);
		}
	};

	const draw = () => {
		if (disposed) return;
		const opts = live.current;
		const width = display.clientWidth || 0;
		if (width < 8) return;
		const ratio = insetAspect(opts.world, opts.frame ?? null);
		const measured = display.clientHeight || 0;
		const height = measured > 12 ? measured : Math.max(8, Math.round(width / ratio));
		renderer.setSize(width, height, false);
		camera.aspect = width / Math.max(1, height);

		const dense = Math.max(width, height) * Math.min(devicePixelRatio || 1, 2) * 1.5;
		const size = Math.min(BOARD_MAX, Math.max(BOARD_MIN, Math.ceil(dense / BOARD_STEP) * BOARD_STEP));
		const key = [
			opts.world.id,
			opts.frame ? `${opts.frame.lon0},${opts.frame.lon1},${opts.frame.lat0},${opts.frame.lat1}` : 'sheet',
			size
		].join('|');
		if (key !== built) {
			built = key;
			texture?.dispose();
			if (ground) {
				scene.remove(ground.group);
				ground.dispose();
			}
			const sheetOf = buildSheet(opts, size, progress, () => {
				// Another plate landed: campaign arrows re-seat on the new heights.
				marched = -1;
				draw();
			});
			ground = sheetOf.ground;
			texture = sheetOf.texture;
			repaint = sheetOf.repaint;
			placeOn = sheetOf.place;
			reach = sheetOf.visible;
			marched = -1;
			scene.add(ground.group);
			corners = sheetOf.corners;
			bounds = sheetOf.bounds;
			fill = sheetOf.fill;
			meshSize = { width: sheetOf.width, depth: sheetOf.depth };
			sheet = sheetOf.box;
		}
		if (marched !== idOf(opts.marches) && placeOn) {
			marched = idOf(opts.marches);
			if (marches) {
				scene.remove(marches.group);
				marches.dispose();
				marches = null;
			}
			if (opts.marches?.length) {
				marches = createMarches(opts.marches, placeOn, reach);
				scene.add(marches.group);
			}
		}
		if (corners.length) fit(corners, bounds, fill);
		display.dataset.cam = `${fill} ${camera.position.x.toFixed(2)},${camera.position.y.toFixed(2)},${camera.position.z.toFixed(2)}`;
		marches?.update(glide(progress));
		renderer.render(scene, camera);
		display.width = glCanvas.width;
		display.height = glCanvas.height;
		const ctx = display.getContext('2d');
		if (ctx) ctx.drawImage(glCanvas, 0, 0);
		emitPins(opts, camera, sheet, meshSize);
	};

	const observer = new ResizeObserver(draw);
	observer.observe(display);
	draw();

	return {
		/** @param {number} next */
		show(next) {
			progress = next;
			if (repaint && texture) {
				repaint(progress, live.current);
				texture.needsUpdate = true;
			}
			draw();
		},
		stop() {
			disposed = true;
			observer.disconnect();
			texture?.dispose();
			ground?.dispose();
			if (marches) {
				scene.remove(marches.group);
				marches.dispose();
			}
			renderer.dispose();
		}
	};
}

/**
 * @param {MapSpec} opts
 * @param {number} size board width in pixels
 * @param {number} progress
 * @param {() => void} onload called as each plate of the ground arrives
 */
function buildSheet(opts, size, progress, onload) {
	const { world } = opts;
	const { view, box } = sheetBox(opts);
	const board = document.createElement('canvas');
	const ratio = insetAspect(world, box);
	board.width = size;
	board.height = Math.max(1, Math.round(size / ratio));
	const context = board.getContext('2d');
	const scale = 0.7 * (size / BOARD);
	/** @param {number} next @param {MapSpec} [spec] */
	const repaint = (next, spec = opts) => {
		if (context) paintBoard(context, spec, box, next, scale, false);
	};
	repaint(progress);
	const texture = new CanvasTexture(board);
	texture.anisotropy = 8;
	texture.needsUpdate = true;

	const midLat = box
		? ((box.lat0 + box.lat1) / 2) * (Math.PI / 180)
		: ((world.lat0 + world.lat1) / 2) * (Math.PI / 180);
	const xDeg = box ? (box.lon1 - box.lon0) * Math.cos(midLat) : ratio;
	const yDeg = box ? box.lat1 - box.lat0 : 1;
	const width = 2;
	const depth = box ? width * (yDeg / xDeg) : width / ratio;
	const viewX = view && box ? width * ((view.lon1 - view.lon0) / (box.lon1 - box.lon0)) : width;
	const viewZ = view && box ? depth * ((view.lat1 - view.lat0) / (box.lat1 - box.lat0)) : depth;
	const visible = Math.max(0.4, Math.min(viewX, viewZ));
	const ground = createGround({
		map: texture,
		panels: panelsOf(world, box),
		width,
		depth,
		up: 'y',
		rise: RISE * Math.min(width, depth),
		onload
	});

	/** @param {number} u @param {number} vNorth */
	const locate = (u, vNorth) => ({ x: (u - 0.5) * width, z: (0.5 - vNorth) * depth });

	const corners = view
		? [
				[view.lon0, view.lat0],
				[view.lon1, view.lat0],
				[view.lon0, view.lat1],
				[view.lon1, view.lat1]
			].map(([lon, lat]) => {
				const u = box ? (lon - box.lon0) / (box.lon1 - box.lon0) : 0;
				const vNorth = box ? (lat - box.lat0) / (box.lat1 - box.lat0) : 0;
				const at = locate(u, vNorth);
				return new Vector3(at.x, 0.04, at.z);
			})
		: [
				new Vector3(-width / 2, 0.04, depth / 2),
				new Vector3(width / 2, 0.04, depth / 2),
				new Vector3(-width / 2, 0.04, -depth / 2),
				new Vector3(width / 2, 0.04, -depth / 2)
			];

	const lift = visible * 0.006;

	/**
	 * A point of the campaign, on this sheet. Null when it falls off the ground.
	 * @param {number} lon
	 * @param {number} lat
	 */
	const place = (lon, lat) => {
		let u;
		let vNorth;
		if (box) {
			u = (lon - box.lon0) / (box.lon1 - box.lon0);
			vNorth = (lat - box.lat0) / (box.lat1 - box.lat0);
		} else {
			const pt = project(world, lon, lat, 1, 1, null);
			if (!pt) return null;
			u = pt[0];
			vNorth = 1 - pt[1];
		}
		if (u < -0.04 || u > 1.04 || vNorth < -0.04 || vNorth > 1.04) return null;
		u = Math.min(1, Math.max(0, u));
		vNorth = Math.min(1, Math.max(0, vNorth));
		const at = locate(u, vNorth);
		return new Vector3(at.x, ground.heightAt(lon, lat) + lift, at.z);
	};

	return {
		ground,
		texture,
		repaint,
		corners,
		fill: opts.frame ? 'frame' : 'sheet',
		bounds: { minX: -width / 2, maxX: width / 2, minZ: -depth / 2, maxZ: depth / 2 },
		width,
		depth,
		box,
		place,
		visible
	};
}
