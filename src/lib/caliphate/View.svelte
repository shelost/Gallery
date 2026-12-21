<script>
	import { onDestroy } from 'svelte';
	import { T, useTask, useThrelte } from '@threlte/core';
	import { CanvasTexture, Color, PerspectiveCamera, Vector3 } from 'three';
	import { RISE, createGround } from './ground.js';
	import { NUDGE, paint, panelsOf, placesOf, project, theaterOf } from './sheets.js';

	/** @type {{
	 *   world: import('./sheets.js').World,
	 *   origin: number,
	 *   index: number,
	 *   t: number,
	 *   frame?: import('./sheets.js').Frame | null,
	 *   onpins?: (pins: import('./window.js').Pin[]) => void
	 * }} */
	let { world, origin, index, t, frame = null, onpins = undefined } = $props();

	const { camera, invalidate, scene, size } = useThrelte();
	scene.background = new Color('#9cb7d1');

	/** Texture width. The theater is wide, so a close-up still gets enough pixels. */
	const TEX = 2400;
	/** Camera elevation, radians up from the ground. */
	const EL = 1.12;
	/** How fast the camera closes on its goal, per second. */
	const EASE = 3.4;
	const PULSE = 0.6;
	const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

	/** @type {ReturnType<typeof createGround> | null} */
	let ground = $state.raw(null);
	/** @type {CanvasTexture | null} */
	let texture = null;
	/** @type {CanvasRenderingContext2D | null} */
	let context = null;
	let half = { w: 1.25, h: 1 };
	/** @type {import('./sheets.js').Frame | null} */
	let home = null;
	let painted = '';
	let lastPins = '';
	let alive = true;
	let aim = { x: 0, y: 0, dist: 4 };
	let goal = { x: 0, y: 0, dist: 4 };
	let goalKey = '';

	const theater = $derived(theaterOf(world, frame));

	$effect(() => {
		const box = theater;
		const built = build(world, box);
		ground = built.ground;
		texture = built.tex;
		context = built.context;
		half = built.half;
		home = box;
		painted = '';
		goalKey = '';
		invalidate();
		warm(box, built.context?.canvas ?? null);
		return () => {
			built.ground.dispose();
			built.tex.dispose();
		};
	});

	/**
	 * The theater at its true ground proportions: a painted canvas over the Blender plates.
	 * @param {import('./sheets.js').World} map
	 * @param {import('./sheets.js').Frame} box
	 */
	function build(map, box) {
		const mid = ((box.lat0 + box.lat1) / 2) * (Math.PI / 180);
		const xDeg = (box.lon1 - box.lon0) * Math.cos(mid);
		const yDeg = box.lat1 - box.lat0;
		const width = 2.5;
		const height = width * (yDeg / xDeg);
		const canvas = document.createElement('canvas');
		canvas.width = TEX;
		canvas.height = Math.max(1, Math.round(TEX * (height / width)));
		const tex = new CanvasTexture(canvas);
		tex.anisotropy = 8;
		const made = createGround({
			map: tex,
			panels: panelsOf(map, box),
			width,
			depth: height,
			up: 'z',
			rise: RISE * Math.min(width, height),
			onload: invalidate
		});
		return { ground: made, tex, context: canvas.getContext('2d'), half: { w: width / 2, h: height / 2 } };
	}

	/**
	 * Paints every moment once on a spare canvas while the page is idle, so the first move to a
	 * moment never stalls on building its layers.
	 * @param {import('./sheets.js').Frame} box
	 * @param {HTMLCanvasElement | null} like
	 */
	function warm(box, like) {
		if (!like || typeof requestIdleCallback !== 'function') return;
		const spare = document.createElement('canvas');
		spare.width = like.width;
		spare.height = like.height;
		const ctx = spare.getContext('2d');
		if (!ctx) return;
		let next = 0;
		const step = () => {
			if (!alive || home !== box || next > 8) return;
			paint(ctx, world, next, next, 1, PULSE, { frame: box, relief: false, scale: TEX / 960 });
			next++;
			requestIdleCallback(step);
		};
		requestIdleCallback(step);
	}

	/**
	 * @param {PerspectiveCamera} current
	 * @param {{ x: number, y: number, dist: number }} shot
	 */
	function place(current, shot) {
		current.position.set(shot.x, shot.y - shot.dist * Math.cos(EL), shot.dist * Math.sin(EL));
		current.lookAt(shot.x, shot.y, 0.02);
		current.updateProjectionMatrix();
		current.updateMatrixWorld();
	}

	/**
	 * True when all four corners of the view land on the mesh, so no edge of the ground shows.
	 * @param {PerspectiveCamera} current
	 */
	function onGround(current) {
		for (const x of [-1, 1]) {
			for (const y of [-1, 1]) {
				const ray = new Vector3(x, y, 0.5).unproject(current).sub(current.position);
				if (ray.z >= -1e-6) return false;
				const k = (0.02 - current.position.z) / ray.z;
				const gx = current.position.x + ray.x * k;
				const gy = current.position.y + ray.y * k;
				if (Math.abs(gx) >= half.w || Math.abs(gy) >= half.h) return false;
			}
		}
		return true;
	}

	/**
	 * Where a scene sits on the theater and how far back the camera stands to hold it, then
	 * pulled in and nudged until the view stays on the ground.
	 * @param {PerspectiveCamera} current
	 * @param {import('./sheets.js').Frame} box
	 */
	function solve(current, box) {
		const ground = home ?? box;
		const u = (/** @type {number} */ lon) => (lon - ground.lon0) / (ground.lon1 - ground.lon0);
		const v = (/** @type {number} */ lat) => (lat - ground.lat0) / (ground.lat1 - ground.lat0);
		const x0 = (u(box.lon0) - 0.5) * half.w * 2;
		const x1 = (u(box.lon1) - 0.5) * half.w * 2;
		const y0 = (v(box.lat0) - 0.5) * half.h * 2;
		const y1 = (v(box.lat1) - 0.5) * half.h * 2;
		const shot = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, dist: 4 };
		const hx = Math.max(0.05, Math.abs(x1 - x0) / 2);
		const hy = Math.max(0.05, Math.abs(y1 - y0) / 2);
		for (let step = 0; step < 14; step++) {
			place(current, shot);
			let reach = 0.001;
			for (const [x, y] of [
				[shot.x - hx, shot.y - hy],
				[shot.x + hx, shot.y - hy],
				[shot.x - hx, shot.y + hy],
				[shot.x + hx, shot.y + hy]
			]) {
				const p = new Vector3(x, y, 0.02).project(current);
				reach = Math.max(reach, Math.abs(p.x), Math.abs(p.y));
			}
			shot.dist = Math.min(20, Math.max(0.3, shot.dist * (reach / 0.92)));
		}
		for (let step = 0; step < 24; step++) {
			place(current, shot);
			if (onGround(current)) break;
			shot.dist *= 0.95;
			shot.x *= 0.97;
			shot.y *= 0.97;
		}
		return shot;
	}

	useTask(
		(delta) => {
			const current = camera.current;
			if (!(current instanceof PerspectiveCamera) || !home || !context || !texture) return;
			if (size.current.width < 8 || size.current.height < 8) return;
			const box = frame ?? home;
			const key = `${box.lon0}:${box.lat0}:${box.lon1}:${box.lat1}:${current.aspect.toFixed(3)}`;
			if (key !== goalKey) {
				const first = goalKey === '';
				goalKey = key;
				goal = solve(current, box);
				if (still || first) aim = { ...goal };
			}
			const dx = goal.x - aim.x;
			const dy = goal.y - aim.y;
			const dd = goal.dist - aim.dist;
			const moving = Math.hypot(dx, dy) > 0.0004 || Math.abs(dd) > 0.0006;
			if (moving) {
				const k = still ? 1 : 1 - Math.exp(-EASE * Math.min(0.05, delta));
				aim = { x: aim.x + dx * k, y: aim.y + dy * k, dist: aim.dist + dd * k };
			} else aim = { ...goal };
			place(current, aim);

			let dirty = moving;
			const paintKey = `${origin}:${index}:${t.toFixed(4)}`;
			if (paintKey !== painted) {
				painted = paintKey;
				paint(context, world, origin, index, t, PULSE, { frame: home, relief: false, scale: TEX / 960 });
				texture.needsUpdate = true;
				dirty = true;
			}
			if (onpins && (dirty || lastPins === '')) emitPins(current);
			if (dirty) invalidate();
		},
		{ autoInvalidate: false }
	);

	/** @param {PerspectiveCamera} current */
	function emitPins(current) {
		if (!onpins || !home) return;
		const pins = [];
		for (const spot of placesOf(world)) {
			const pt = project(world, spot.lon, spot.lat, 1, 1, home);
			if (!pt) continue;
			const x = (pt[0] - 0.5) * half.w * 2;
			const y = (0.5 - pt[1]) * half.h * 2;
			const clip = new Vector3(x, y, 0.05).project(current);
			if (clip.z > 1 || clip.z < -1) continue;
			const shift = NUDGE[spot.name] ?? { x: 0, y: 0 };
			const sx = (clip.x * 0.5 + 0.5) * 100 + shift.x;
			const sy = (-clip.y * 0.5 + 0.5) * 100 + shift.y;
			if (sx < 1.5 || sx > 98.5 || sy < 2 || sy > 98) continue;
			pins.push({ name: spot.name, glow: spot.glow, kind: spot.kind, x: sx, y: sy });
		}
		const pinKey = pins.map((pin) => `${pin.name}:${pin.x.toFixed(1)}:${pin.y.toFixed(1)}`).join('|');
		if (pinKey === lastPins) return;
		lastPins = pinKey;
		onpins(pins);
	}

	$effect(() => {
		// A new moment or a new box needs at least one frame, even with the camera at rest.
		void origin;
		void index;
		void t;
		void frame;
		invalidate();
	});

	onDestroy(() => {
		alive = false;
	});
</script>

<T.PerspectiveCamera makeDefault fov={36} near={0.05} far={40} position={[0, -2, 2]} />
{#if ground}
	<T is={ground.group} />
{/if}
