<script>
	import { onDestroy } from 'svelte';
	import { T, useTask, useThrelte } from '@threlte/core';
	import { prefersReducedMotion } from 'svelte/motion';
	import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace } from 'three';
	import { loadLights, loadSlab } from './ground.js';
	import { paint } from './sheets.js';
	import BOXES from './slabs.json';

	/** @type {{ maps: import('./leaning.js').SlabSpec[] }} */
	let { maps } = $props();

	const { scene, renderer, invalidate } = useThrelte();
	scene.background = null;
	renderer.setClearColor(0x000000, 0);

	const still = prefersReducedMotion.current;

	/**
	 * The slab's face: the political map of its box, lit by the same Blender relief as the
	 * flat maps. Blender cut the mesh and gave it UVs across the box, north at v = 0.
	 * @param {import('./leaning.js').SlabSpec} spec
	 * @param {import('three').BufferGeometry} geo
	 */
	function buildPiece(spec, geo) {
		const box = /** @type {Record<string, import('./sheets.js').Box>} */ (BOXES)[spec.slab];
		geo.computeBoundingBox();
		const size = geo.boundingBox;
		const ratio = size ? (size.max.y - size.min.y) / (size.max.x - size.min.x) : 1;
		const canvas = document.createElement('canvas');
		canvas.width = ratio > 1 ? Math.round(1280 / ratio) : 1280;
		canvas.height = ratio > 1 ? 1280 : Math.round(1280 * ratio);
		const ctx = canvas.getContext('2d');
		if (ctx) {
			paint(ctx, spec.world, spec.from ?? 0, spec.period ?? 0, 1, 0.35, {
				frame: box,
				marks: spec.marks,
				focus: spec.focus,
				cities: false,
				star: false,
				scale: 1.8
			});
		}
		const tex = new CanvasTexture(canvas);
		tex.colorSpace = SRGBColorSpace;
		tex.flipY = false;
		tex.anisotropy = 8;
		const face = new MeshStandardMaterial({ map: tex, roughness: 0.84, metalness: 0 });
		return { geo, tex, face };
	}

	/** @type {{ geo: import('three').BufferGeometry, tex: CanvasTexture, face: MeshStandardMaterial }[]} */
	let pieces = $state([]);
	/** @type {import('three').Group[]} */
	let groups = [];
	let alive = true;
	let generation = 0;
	let clock = 0;
	const bodies = [
		{ y: 1.7, vy: 0, squash: 1, delay: 0.05, lean: [-0.1, 0.2, -0.08] },
		{ y: 2.05, vy: 0, squash: 1, delay: 0.28, lean: [-0.1, -0.2, 0.08] }
	];

	$effect(() => {
		const specs = maps;
		const token = ++generation;
		Promise.all([
			Promise.all(specs.map((spec) => loadSlab(spec.slab))),
			loadLights(specs.map((spec) => BOXES[/** @type {keyof typeof BOXES} */ (spec.slab)]))
		]).then(([meshes]) => {
			if (!alive || token !== generation) return;
			const old = pieces;
			pieces = specs.flatMap((spec, i) => (meshes[i] ? [buildPiece(spec, meshes[i])] : []));
			for (const piece of old) dispose(piece);
			clock = 0;
			bodies[0].y = still ? 0 : 1.7;
			bodies[1].y = still ? 0 : 2.05;
			bodies[0].vy = 0;
			bodies[1].vy = 0;
			bodies[0].delay = still ? 0 : 0.05;
			bodies[1].delay = still ? 0 : 0.28;
			bodies[0].squash = 1;
			bodies[1].squash = 1;
			invalidate();
		});
	});

	/** The geometry is shared with every other scene showing the slab, so it stays. */
	/** @param {{ tex: CanvasTexture, face: MeshStandardMaterial }} piece */
	function dispose(piece) {
		piece.tex.dispose();
		piece.face.dispose();
	}

	useTask(() => {
		const now = performance.now() / 1000;
		const dt = clock ? Math.min(0.032, now - clock) : 0.016;
		clock = now;
		let moving = false;
		for (let i = 0; i < bodies.length; i++) {
			const body = bodies[i];
			const group = groups[i];
			if (!group) continue;
			if (!still && body.delay > 0) {
				body.delay -= dt;
				moving = true;
			} else if (!still && (body.y > 0.0001 || Math.abs(body.vy) > 0.02 || body.squash < 0.995)) {
				body.vy -= 11 * dt;
				body.y += body.vy * dt;
				if (body.y <= 0) {
					body.y = 0;
					body.squash = Math.abs(body.vy) > 0.8 ? 0.78 : 0.9;
					body.vy = Math.abs(body.vy) > 0.55 ? -body.vy * 0.38 : 0;
				} else {
					body.squash += (1 - body.squash) * Math.min(1, dt * 8);
				}
				moving = true;
			}
			const air = Math.min(1, body.y / 1.4);
			group.position.y = body.y - 0.05;
			group.rotation.set(body.lean[0] * (1 - air), body.lean[1] * (1 - air * 0.35), body.lean[2] * (1 - air));
			const wide = 1 + (1 - body.squash) * 0.45;
			group.scale.set(wide, body.squash, wide);
		}
		if (moving) invalidate();
	});

	onDestroy(() => {
		alive = false;
		for (const piece of pieces) dispose(piece);
	});
</script>

<T.PerspectiveCamera makeDefault fov={28} near={0.05} far={20} position={[0, 0.28, 3.35]} />
<T.AmbientLight intensity={0.86} />
<T.DirectionalLight position={[1.2, 2.8, 2.4]} intensity={1.45} />
{#each pieces as piece, i (i)}
	<T.Group
		oncreate={(ref) => {
			groups[i] = ref;
		}}
		position.x={i === 0 ? -0.68 : 0.68}
		position.z={i === 0 ? 0.04 : -0.02}
	>
		<T.Mesh geometry={piece.geo} material={piece.face} />
	</T.Group>
{/each}
