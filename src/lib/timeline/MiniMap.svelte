<script>
	import { onMount } from 'svelte';
	import { geoEquirectangular } from 'd3-geo';
	import { at, loadLand, ready } from '$lib/world/history.js';
	import { paintWorld } from '$lib/world/paint.js';

	/**
	 * A small flat map of one year, drawn by the globe's own code. The polities named in
	 * `lit` are outlined and the rest fade, and the map moves to frame them.
	 * @type {{ year: number, lit?: string[] | null, index: import('$lib/world/history.js').Index | null }}
	 */
	let { year, lit = null, index } = $props();

	/** @type {HTMLCanvasElement} */ let canvas;
	/** @type {import('$lib/world/history.js').Snapshot | null} */
	let snap = $state.raw(null);
	/** @type {any} */
	let land = $state.raw(null);
	let failed = $state(false);
	let size = $state({ w: 0, h: 0 });

	$effect(() => {
		const want = year;
		const now = ready(index, want);
		if (now) {
			snap = now;
			return;
		}
		let live = true;
		at(want)
			.then((next) => live && (snap = next))
			.catch(() => live && (failed = true));
		return () => {
			live = false;
		};
	});

	const litSet = $derived(lit && lit.length ? new Set(lit) : null);
	/** What is lit this year: if nothing the bar names has borders now, say so. */
	const shown = $derived(litSet && snap ? snap.features.filter((f) => litSet.has(f.name) || (f.memberOf != null && litSet.has(f.memberOf))) : []);

	/** The view: framed on what is lit, else the Old World. */
	function frame(/** @type {number} */ w, /** @type {number} */ h) {
		const world = Math.min(w / (2 * Math.PI), h / Math.PI);
		let lon = 50;
		let lat = 22;
		let scale = world * 1.5;
		if (shown.length) {
			let x0 = 180, y0 = 90, x1 = -180, y1 = -90;
			for (const f of shown) {
				x0 = Math.min(x0, f.box[0]);
				y0 = Math.min(y0, f.box[1]);
				x1 = Math.max(x1, f.box[2]);
				y1 = Math.max(y1, f.box[3]);
			}
			if (x1 - x0 > 300) {
				lon = 20;
				lat = 20;
				scale = world;
			} else {
				lon = (x0 + x1) / 2;
				lat = (y0 + y1) / 2;
				const rad = Math.PI / 180;
				const dx = Math.max(12, (x1 - x0) * 1.6) * rad;
				const dy = Math.max(8, (y1 - y0) * 1.6) * rad;
				scale = Math.max(world, Math.min(w / dx, h / dy, world * 14));
			}
		}
		// Keep the map's edges inside the world.
		const halfH = h / 2 / scale / (Math.PI / 180);
		lat = Math.max(-90 + halfH, Math.min(90 - halfH, lat));
		if (halfH >= 90) lat = 0;
		return { lon, lat, scale };
	}

	function draw() {
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const dpr = Math.min(window.devicePixelRatio || 1, 3);
		const { w, h } = size;
		if (!w || !h) return;
		if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);
		const view = frame(w, h);
		const proj = geoEquirectangular()
			.rotate([-view.lon, 0])
			.center([0, view.lat])
			.scale(view.scale)
			.translate([w / 2, h / 2]);
		paintWorld(ctx, { w, h, proj, flat: true, view, land, snap, highlight: litSet, rivers: false, labels: false });
	}

	let frameId = 0;
	$effect(() => {
		void snap;
		void land;
		void litSet;
		void size;
		cancelAnimationFrame(frameId);
		frameId = requestAnimationFrame(draw);
	});

	onMount(() => {
		loadLand()
			.then((l) => (land = l))
			.catch(() => {});
		const ro = new ResizeObserver(() => (size = { w: canvas.clientWidth, h: canvas.clientHeight }));
		ro.observe(canvas);
		return () => ro.disconnect();
	});
</script>

<div class="minimap">
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	{#if !snap}<p>{failed ? 'The map didn’t load.' : 'Drawing the map…'}</p>{/if}
	{#if litSet && snap && !shown.length}<p class="none">The globe has no borders for this in this year.</p>{/if}
</div>

<style>
	.minimap {
		position: relative;
		width: 100%;
		height: 100%;
		border-radius: 8px;
		overflow: hidden;
		background: #cfe7f5;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	p {
		position: absolute;
		inset: auto 0 0;
		margin: 0;
		padding: 0.3rem 0.5rem;
		background: rgba(10, 12, 16, 0.75);
		color: #efe8da;
		font-size: 0.72rem;
		font-style: italic;
	}
</style>
