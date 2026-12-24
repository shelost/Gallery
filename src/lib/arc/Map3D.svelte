<script lang="ts">
	/**
	 * A story's map on real terrain, in 3D. The ground is a glTF built in Blender by
	 * scripts/arc-3d/build.py (static/arc/3d/<id>.glb, .bin, .json); places, journeys and stops come
	 * from the world's data. Labels are HTML over the canvas, projected each frame, so they stay
	 * sharp, selectable and searchable. three.js loads only when the map scrolls into view.
	 */
	import { onMount } from 'svelte';
	import type { World, GeoMap, Journey, Pt } from './worlds/index';

	let {
		world,
		id,
		hue,
		onjump
	}: { world: World; id: string; hue: string; onjump?: (t: number) => void } = $props();

	type Style = 'city' | 'holy' | 'mountain' | 'peak' | 'water' | 'region' | 'site' | 'nature';
	interface Label {
		key: string;
		name: string;
		style: Style;
		rank: 1 | 2 | 3;
		lon: number;
		lat: number;
		note?: string;
		t?: number;
		/** a numbered stop on a journey */
		stop?: number;
		color?: string;
		uncertain?: boolean;
	}
	interface Meta {
		box: [number, number, number, number];
		lon0: number;
		lat0: number;
		kx: number;
		exag: number;
		metresPerUnit: number;
		shore: number;
		size: [number, number];
		field: { file: string; cols: number; rows: number; step: number };
		landmarks: { name: string; kind: string; at: Pt; rank: 1 | 2 | 3 }[];
	}

	let host: HTMLDivElement;
	let canvasBox: HTMLDivElement;
	let phase = $state<'idle' | 'loading' | 'ready' | 'nogl' | 'error'>('idle');
	let meta = $state<Meta | null>(null);
	let labels = $state<Label[]>([]);
	let journeys = $state<{ name: string; color: string; history?: boolean; dashed?: boolean }[]>([]);
	const els: Record<string, HTMLElement> = {};
	let resetView: () => void = () => {};

	const CITY = new Set(['capital', 'city', 'town', 'village', 'port', 'fortress']);
	const MOUNT = /\b(mount|mountains?|peak|range|shan|pass|hills?|ridge)\b/i;

	function styleOf(kind: string, name: string): Style {
		if (CITY.has(kind)) return 'city';
		if (kind === 'holy') return 'holy';
		if (kind === 'nature') return MOUNT.test(name) ? 'peak' : 'nature';
		if (kind === 'realm') return 'region';
		return 'site';
	}

	const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

	/** Every place, feature and journey the world puts inside the terrain's box. */
	function gather(m: Meta, accents: string[]) {
		const [w, s, e, n] = m.box;
		const inside = (lon: number, lat: number) => lon >= w && lon <= e && lat >= s && lat <= n;
		const geos: GeoMap[] = [world.geo, ...(world.ages ?? []).map((a) => a.geo)].filter(Boolean) as GeoMap[];
		const out: Label[] = [];
		const seen = new Set<string>();
		const add = (l: Label) => {
			const k = norm(l.name);
			if (!inside(l.lon, l.lat) || seen.has(k)) return;
			seen.add(k);
			out.push(l);
		};
		const routes: { j: Journey; color: string }[] = [];
		for (const g of geos) for (const j of g.routes ?? []) {
			if (routes.some((r) => r.j.name === j.name)) continue;
			if (!j.points.some(([lo, la]) => inside(lo, la))) continue;
			routes.push({ j, color: j.history ? 'var(--muted)' : accents[routes.filter((r) => !r.j.history).length % accents.length] });
		}
		// stops first, so a place the journey halts at is shown once, as its numbered stop
		for (const { j, color } of routes)
			(j.stops ?? []).forEach((st, i) =>
				add({ key: `s:${j.name}:${i}`, name: st.name, style: 'city', rank: j.history ? 2 : 1, lon: st.at[0], lat: st.at[1], note: st.note, t: st.t, stop: i + 1, color, uncertain: st.is === 'guess' })
			);
		for (const g of geos) {
			for (const p of g.places)
				add({ key: `p:${p.name}`, name: p.name, style: styleOf(p.kind, p.name), rank: p.rank ?? 2, lon: p.lon, lat: p.lat, note: p.note, t: p.t, uncertain: p.uncertain });
			for (const r of g.regions ?? []) add({ key: `r:${r.name}`, name: r.name, style: 'region', rank: 2, lon: r.lon, lat: r.lat });
			const f = g.features;
			for (const wa of f?.water ?? []) add({ key: `w:${wa.name}`, name: wa.name, style: 'water', rank: wa.rank ?? 2, lon: wa.at[0], lat: wa.at[1] });
			for (const r of f?.ranges ?? []) {
				const mid = r.points[Math.floor(r.points.length / 2)];
				add({ key: `m:${r.name}`, name: r.name, style: 'mountain', rank: r.rank ?? 2, lon: mid[0], lat: mid[1] });
			}
			for (const r of f?.rivers ?? []) {
				if (!r.name) continue;
				const mid = r.points[Math.floor(r.points.length / 2)];
				add({ key: `v:${r.name}`, name: r.name, style: 'water', rank: r.rank ?? 3, lon: mid[0], lat: mid[1] });
			}
		}
		const LM: Record<string, Style> = { range: 'mountain', peak: 'peak', region: 'region', river: 'water', lake: 'water', sea: 'water' };
		for (const l of m.landmarks ?? [])
			add({ key: `l:${l.name}`, name: l.name, style: LM[l.kind] ?? 'site', rank: l.rank, lon: l.at[0], lat: l.at[1] });
		return { labels: out, routes };
	}

	onMount(() => {
		let disposed = false;
		let cleanup = () => {};
		const io = new IntersectionObserver(
			(es) => {
				if (es.some((e) => e.isIntersecting) && phase === 'idle') {
					io.disconnect();
					start().then((c) => (disposed ? c() : (cleanup = c)));
				}
			},
			{ rootMargin: '200px' }
		);
		io.observe(host);
		return () => {
			disposed = true;
			io.disconnect();
			cleanup();
		};
	});

	/** Any CSS colour (var(), color-mix(), oklch()...) as [r, g, b] in 0..1, read through a 1px canvas. */
	function readColor(css: string, probeCtx: CanvasRenderingContext2D, probe: HTMLElement): [number, number, number] {
		probe.style.color = css;
		const c = getComputedStyle(probe).color;
		probeCtx.clearRect(0, 0, 1, 1);
		probeCtx.fillStyle = '#000';
		probeCtx.fillStyle = c;
		probeCtx.fillRect(0, 0, 1, 1);
		const d = probeCtx.getImageData(0, 0, 1, 1).data;
		return [d[0] / 255, d[1] / 255, d[2] / 255];
	}

	async function start(): Promise<() => void> {
		const test = document.createElement('canvas');
		if (!(test.getContext('webgl2') || test.getContext('webgl'))) {
			phase = 'nogl';
			return () => {};
		}
		phase = 'loading';
		try {
			const [THREE, { OrbitControls }, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
				import('three'),
				import('three/addons/controls/OrbitControls.js'),
				import('three/addons/loaders/GLTFLoader.js'),
				import('three/addons/loaders/DRACOLoader.js')
			]);
			const base = `/arc/3d/${id}`;
			const m: Meta = await fetch(`${base}.json`).then((r) => {
				if (!r.ok) throw new Error(`no terrain for ${id}`);
				return r.json();
			});
			const fieldBuf = await fetch(`/arc/3d/${m.field.file}`).then((r) => r.arrayBuffer());
			const field = new Int16Array(fieldBuf);
			const draco = new DRACOLoader().setDecoderPath('/arc/3d/draco/');
			const loader = new GLTFLoader().setDRACOLoader(draco);
			const gltf = await loader.loadAsync(`${base}.glb`);
			draco.dispose();
			meta = m;

			const [w, s, e, n] = m.box;
			const scale = m.exag / m.metresPerUnit;
			/** Ground height (units) at lon/lat, bilinear on the coarse field. */
			const heightAt = (lon: number, lat: number) => {
				const fx = Math.min(Math.max((lon - w) / m.field.step, 0), m.field.cols - 1.001);
				const fy = Math.min(Math.max((n - lat) / m.field.step, 0), m.field.rows - 1.001);
				const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j;
				const at = (a: number, b: number) => {
					const mm = field[b * m.field.cols + a];
					return mm < 0 ? 0 : m.shore + mm * scale;
				};
				return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
			};
			const toWorld = (lon: number, lat: number, lift = 0) =>
				new THREE.Vector3((lon - m.lon0) * m.kx, heightAt(lon, lat) + lift, -(lat - m.lat0));

			// ------------------------------------------------ colours from the page
			const probe = document.createElement('span');
			probe.style.display = 'none';
			host.appendChild(probe);
			const pc = document.createElement('canvas');
			pc.width = pc.height = 1;
			const pctx = pc.getContext('2d', { willReadFrequently: true })!;
			const col = (css: string) => new THREE.Color().setRGB(...readColor(css, pctx, probe), THREE.SRGBColorSpace);
			const accentsCss = [hue, 'var(--s3, #00a888)', 'var(--s6, #8e6fe8)', 'var(--s2, #e76624)'];
			const { labels: ls, routes } = gather(m, accentsCss);
			labels = ls;
			journeys = routes.map((r) => ({ name: r.j.name, color: r.color, history: r.j.history, dashed: r.j.dashed }));

			// ------------------------------------------------ scene
			const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
			renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			canvasBox.appendChild(renderer.domElement);
			const scene = new THREE.Scene();
			scene.fog = new THREE.Fog(0xffffff, 10, 100);
			const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
			const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1.6);
			const sun = new THREE.DirectionalLight(0xffffff, 1.6);
			sun.position.set(-1, 1.3, -0.8); // from the north-west, the cartographers' light
			scene.add(hemi, sun);

			const ground = gltf.scene.children[0] as import('three').Mesh;
			const geo = ground.geometry;
			geo.computeVertexNormals();
			const pos = geo.getAttribute('position');
			const colors = new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3);
			geo.setAttribute('color', colors);
			const landMat = new THREE.MeshLambertMaterial({ vertexColors: true });
			ground.material = landMat;
			scene.add(gltf.scene);

			const lineGroup = new THREE.Group();
			scene.add(lineGroup);
			const lineMats: { mat: import('three').LineBasicMaterial; css: string; ghost: boolean }[] = [];
			for (const { j, color } of routes) {
				// densify, so the line follows the ground between halts
				const pts: import('three').Vector3[][] = [[]];
				for (let k = 0; k < j.points.length - 1; k++) {
					const [a, b] = [j.points[k], j.points[k + 1]];
					const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.08));
					for (let q = 0; q <= steps; q++) {
						if (q === steps && k < j.points.length - 2) continue;
						const lon = a[0] + ((b[0] - a[0]) * q) / steps;
						const lat = a[1] + ((b[1] - a[1]) * q) / steps;
						if (lon < w || lon > e || lat < s || lat > n) {
							if (pts[pts.length - 1].length) pts.push([]);
							continue;
						}
						pts[pts.length - 1].push(toWorld(lon, lat, 0.03));
					}
				}
				for (const seg of pts) {
					if (seg.length < 2) continue;
					const g = new THREE.BufferGeometry().setFromPoints(seg);
					for (const ghost of [false, true]) {
						const dashed = j.dashed || j.history;
						const mat = dashed
							? new THREE.LineDashedMaterial({ dashSize: 0.18, gapSize: 0.12, transparent: true })
							: new THREE.LineBasicMaterial({ transparent: true });
						// the ghost pass shows, faintly, the stretches a mountain hides
						if (ghost) {
							mat.depthFunc = THREE.GreaterDepth;
							mat.opacity = 0.22;
							mat.depthWrite = false;
						}
						mat.fog = false;
						const line = new THREE.Line(g, mat);
						if (dashed) line.computeLineDistances();
						line.renderOrder = ghost ? 2 : 1;
						lineGroup.add(line);
						lineMats.push({ mat, css: color, ghost });
					}
				}
			}

			// ------------------------------------------------ theme
			let bgColor = new THREE.Color();
			const paint = () => {
				const bg = col('var(--bg, #eef1f6)');
				const ink = col('var(--ink, #18203a)');
				const focus = col('var(--focus, #1f6fd1)');
				bgColor = bg;
				const dark = bg.r + bg.g + bg.b < 1.5;
				const warm = new THREE.Color(dark ? 0xc9b48a : 0xc7b590);
				const cool = new THREE.Color(dark ? 0x9fb2d0 : 0x8f9fbc);
				const low = bg.clone().lerp(ink, dark ? 0.14 : 0.05).lerp(warm, dark ? 0.06 : 0.16);
				const high = bg.clone().lerp(ink, dark ? 0.24 : 0.08).lerp(cool, dark ? 0.1 : 0.14);
				const snow = bg.clone().lerp(new THREE.Color(0xffffff), dark ? 0.55 : 0.85);
				const sea = bg.clone().lerp(focus, dark ? 0.1 : 0.09);
				const top = (6000 * m.exag) / m.metresPerUnit;
				const c = new THREE.Color();
				for (let i = 0; i < pos.count; i++) {
					const y = pos.getY(i);
					if (y < m.shore * 0.5) c.copy(sea);
					else {
						const f = Math.min(1, (y - m.shore) / top);
						if (f < 0.55) c.copy(low).lerp(high, f / 0.55);
						else c.copy(high).lerp(snow, Math.min(1, (f - 0.55) / 0.45) ** 1.5);
					}
					colors.setXYZ(i, c.r, c.g, c.b);
				}
				colors.needsUpdate = true;
				hemi.color.setScalar(dark ? 0.9 : 1);
				hemi.groundColor.copy(bg).lerp(ink, 0.3);
				hemi.intensity = dark ? 1.3 : 1.7;
				sun.intensity = dark ? 1.2 : 1.5;
				(scene.fog as import('three').Fog).color.copy(bg);
				for (const l of lineMats) l.mat.color.copy(col(l.css));
				dirty = true;
			};

			// ------------------------------------------------ camera and controls
			const controls = new OrbitControls(camera, renderer.domElement);
			controls.enableDamping = true;
			controls.dampingFactor = 0.08;
			controls.screenSpacePanning = false;
			controls.minPolarAngle = 0.12;
			controls.maxPolarAngle = 1.2;
			controls.zoomSpeed = 0.8;
			controls.rotateSpeed = 0.6;
			const reduce = matchMedia('(prefers-reduced-motion: reduce)');
			controls.autoRotate = !reduce.matches;
			controls.autoRotateSpeed = 0.25;
			const stopSpin = () => (controls.autoRotate = false);
			controls.addEventListener('start', stopSpin);

			// frame the journeys (or the whole box) on first view
			const frame = () => {
				const pts = routes.flatMap((r) => r.j.points).filter(([lo, la]) => lo >= w && lo <= e && la >= s && la <= n);
				const xs = pts.length ? pts.map((p) => (p[0] - m.lon0) * m.kx) : [-m.size[0] / 2, m.size[0] / 2];
				const zs = pts.length ? pts.map((p) => -(p[1] - m.lat0)) : [-m.size[1] / 2, m.size[1] / 2];
				const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
				const span = Math.max(Math.max(...xs) - Math.min(...xs) + 6, (Math.max(...zs) - Math.min(...zs) + 6) * camera.aspect);
				const fovH = 2 * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
				// on a tall phone screen, start closer and more from above, so the route fills it; drag to follow it
				const tall = camera.aspect < 1;
				const d = Math.min((span / 2 / Math.tan(fovH / 2)) * (tall ? 0.42 : 1.05), 90);
				const polar = tall ? 0.55 : 0.85;
				controls.target.set(cx, 0, cz);
				camera.position.set(cx, d * Math.cos(polar), cz + d * Math.sin(polar));
				controls.maxDistance = Math.max(d * 1.8, 30);
				controls.minDistance = 2.5;
				home = d;
				controls.update();
				dirty = true;
			};
			let home = 40;
			resetView = () => {
				controls.autoRotate = false;
				frame();
			};

			// ------------------------------------------------ labels
			const LIMIT = { 1: Infinity, 2: 1.15, 3: 0.6 } as const;
			const anchors = new Map(labels.map((l) => [l.key, toWorld(l.lon, l.lat, 0.02)]));
			const sizes = new Map<string, [number, number]>();
			const measure = () => {
				for (const el of host.querySelectorAll<HTMLElement>('[data-k]')) {
					els[el.dataset.k!] = el;
					el.classList.remove('bare'); // measure the whole label; the next frame decides again
				}
				for (const l of labels) {
					const el = els[l.key];
					if (el) sizes.set(l.key, [el.offsetWidth, el.offsetHeight]);
				}
			};
			const v = new THREE.Vector3();
			// primary stops first (their numbers always show), then by rank
			const order = [...labels].sort((a, b) => (a.stop && a.rank === 1 ? 0 : a.rank) - (b.stop && b.rank === 1 ? 0 : b.rank));
			const hits = (b: number[], boxes: number[][]) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
			const placeLabels = (W: number, H: number) => {
				const boxes: number[][] = [];
				// every primary badge claims its own small spot first, so names never cover a number
				const badges: number[][] = [];
				const proj = new Map<string, [number, number, boolean]>();
				for (const l of order) {
					const p = anchors.get(l.key)!;
					v.copy(p).project(camera);
					const on = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
					const x = ((v.x + 1) / 2) * W, y = ((1 - v.y) / 2) * H;
					proj.set(l.key, [x, y, on]);
					if (on && l.stop && l.rank === 1) badges.push([x - 8, y - 8, x + 8, y + 8]);
				}
				boxes.push(...badges);
				for (const l of order) {
					const el = els[l.key];
					if (!el) continue;
					const [x, y, on] = proj.get(l.key)!;
					const primary = !!l.stop && l.rank === 1;
					const dist = camera.position.distanceTo(anchors.get(l.key)!) / home;
					let show = on && (primary || dist < LIMIT[l.rank]);
					let bare = false;
					if (show) {
						const [bw, bh] = sizes.get(l.key) ?? [60, 14];
						const centred = l.style !== 'city' && l.style !== 'holy' && l.style !== 'site' && l.style !== 'peak';
						const x0 = l.stop ? x + 8 : centred ? x - bw / 2 : x + 3, y0 = y - bh / 2;
						const b = l.stop ? [x - 8, y0 - 1, x - 8 + bw + 2, y0 + bh + 1] : [x0 - 2, y0 - 1, x0 + bw - 6 + 2, y0 + bh + 1];
						const own = primary ? badges.find((q) => q[0] === x - 8 && q[1] === y - 8) : null;
						const others = own ? boxes.filter((o) => o !== own) : boxes;
						if (hits(b, others)) {
							if (primary) bare = true;
							else show = false;
						} else boxes.push(b);
					}
					el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
					el.classList.toggle('off', !show);
					el.classList.toggle('bare', bare);
				}
			};

			// ------------------------------------------------ loop
			let dirty = true;
			let W = 0, H = 0;
			const resize = () => {
				W = canvasBox.clientWidth;
				H = canvasBox.clientHeight;
				renderer.setSize(W, H);
				camera.aspect = W / Math.max(1, H);
				camera.updateProjectionMatrix();
				dirty = true;
			};
			const ro = new ResizeObserver(resize);
			ro.observe(canvasBox);
			resize();
			controls.addEventListener('change', () => (dirty = true));
			let raf = 0;
			let visible = true;
			const tick = () => {
				raf = requestAnimationFrame(tick);
				if (!visible) return;
				controls.update();
				// keep the target over the land
				const t = controls.target;
				const cl = (x: number, a: number, b: number) => Math.min(Math.max(x, a), b);
				const tx = cl(t.x, -m.size[0] / 2, m.size[0] / 2), tz = cl(t.z, -m.size[1] / 2, m.size[1] / 2);
				if (tx !== t.x || tz !== t.z) {
					camera.position.x += tx - t.x;
					camera.position.z += tz - t.z;
					t.x = tx;
					t.z = tz;
				}
				if (!dirty) return;
				dirty = false;
				const d = camera.position.distanceTo(t);
				const fog = scene.fog as import('three').Fog;
				fog.near = d * 1.1;
				fog.far = d * 3.4;
				renderer.render(scene, camera);
				placeLabels(W, H);
			};
			const vio = new IntersectionObserver((es) => {
				visible = es.some((x) => x.isIntersecting);
				dirty = true;
			});
			vio.observe(host);

			// repaint when the page's theme changes
			const themed = host.closest('[data-theme]');
			const mo = new MutationObserver(paint);
			if (themed) mo.observe(themed, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
			const dm = matchMedia('(prefers-color-scheme: dark)');
			dm.addEventListener('change', paint);

			paint();
			phase = 'ready';
			await Promise.resolve();
			requestAnimationFrame(() => {
				measure();
				frame();
				document.fonts?.ready.then(() => {
					measure();
					dirty = true;
				});
				tick();
			});

			return () => {
				cancelAnimationFrame(raf);
				ro.disconnect();
				vio.disconnect();
				mo.disconnect();
				dm.removeEventListener('change', paint);
				controls.dispose();
				scene.traverse((o) => {
					const x = o as import('three').Mesh;
					x.geometry?.dispose();
					const mats = Array.isArray(x.material) ? x.material : x.material ? [x.material] : [];
					mats.forEach((mm) => mm.dispose());
				});
				renderer.dispose();
				renderer.domElement.remove();
				probe.remove();
			};
		} catch (err) {
			console.error(err);
			phase = 'error';
			return () => {};
		}
	}

	function jump(l: Label) {
		if (l.t !== undefined) onjump?.(l.t);
	}
</script>

<div class="m3d" bind:this={host} style="--hue:{hue}">
	<div class="stage" bind:this={canvasBox} aria-hidden={phase !== 'ready'}></div>
	{#if phase === 'ready'}
		<div class="labels" role="list" aria-label="Places on the map">
			{#each labels as l (l.key)}
				{#if l.stop}
					<button
						class="lab stop off"
						role="listitem"
						data-k={l.key}
						style="--c:{l.color}"
						title={l.note ?? l.name}
						onclick={() => jump(l)}
						disabled={l.t === undefined}
					>
						<span class="num">{l.stop}</span><span class="tx" class:q={l.uncertain}>{l.name}</span>
					</button>
				{:else if l.t !== undefined && onjump}
					<button class="lab {l.style} r{l.rank} off" role="listitem" data-k={l.key} title={l.note ?? l.name} onclick={() => jump(l)}>
						<span class="mk"></span><span class="tx" class:q={l.uncertain}>{l.name}</span>
					</button>
				{:else}
					<span class="lab {l.style} r{l.rank} off" role="listitem" data-k={l.key} title={l.note ?? l.name}>
						<span class="mk"></span><span class="tx" class:q={l.uncertain}>{l.name}</span>
					</span>
				{/if}
			{/each}
		</div>
		<div class="foot">
			<span>Height exaggerated ×{meta?.exag}</span>
			<span class="src">Terrain: SRTM, GMTED2010, ETOPO1 (public domain)</span>
			<button class="reset" onclick={() => resetView()}>Reset view</button>
		</div>
		{#if journeys.length}
			<ul class="key">
				{#each journeys as j (j.name)}
					<li style="--c:{j.color}"><span class="sw" class:dash={j.dashed || j.history}></span>{j.name}</li>
				{/each}
			</ul>
		{/if}
	{:else if phase === 'nogl'}
		<p class="msg">The 3D map needs WebGL, which this browser has turned off or does not have. The flat map shows the same places.</p>
	{:else if phase === 'error'}
		<p class="msg">The 3D map could not load. The flat map shows the same places.</p>
	{:else}
		<p class="msg wait">{phase === 'loading' ? 'Raising the ground…' : ''}</p>
	{/if}
</div>

<style>
	.m3d {
		position: relative;
		width: 100%;
		height: min(72vh, 620px);
		min-height: 360px;
		overflow: hidden;
		border-radius: 6px;
		background: var(--bg, #eef1f6);
		color: var(--ink, #18203a);
		font-family: var(--ui, system-ui, sans-serif);
		-webkit-user-select: none;
		user-select: none;
	}
	.stage {
		position: absolute;
		inset: 0;
		touch-action: none;
		cursor: grab;
	}
	.stage:active {
		cursor: grabbing;
	}
	.stage :global(canvas) {
		display: block;
	}
	.labels {
		position: absolute;
		inset: 0;
		pointer-events: none;
		overflow: hidden;
	}
	.lab {
		position: absolute;
		left: 0;
		top: 0;
		display: flex;
		align-items: center;
		gap: 4px;
		margin: 0;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		font-size: 11px;
		line-height: 1.2;
		letter-spacing: 0.01em;
		color: var(--ink-2, var(--ink));
		white-space: nowrap;
		translate: 0 -50%;
		transition: opacity 0.25s;
		text-shadow:
			0 0 3px var(--bg, #fff),
			0 0 2px var(--bg, #fff),
			0 0 1px var(--bg, #fff);
		-webkit-user-select: text;
		user-select: text;
	}
	.lab .tx,
	.foot span,
	.key li {
		color: inherit;
	}
	.lab.off {
		opacity: 0;
		visibility: hidden;
	}
	button.lab {
		pointer-events: auto;
		cursor: pointer;
		box-shadow: none;
		border-radius: 0;
		min-height: 0;
		width: auto;
		height: auto;
	}
	.lab.bare .tx {
		display: none;
	}
	button.lab:hover .tx,
	button.lab:focus-visible .tx {
		text-decoration: underline;
		text-decoration-thickness: 0.5px;
		text-underline-offset: 2px;
	}
	button.lab:focus-visible {
		outline: 1px solid var(--focus, #1f6fd1);
		outline-offset: 2px;
	}
	.mk {
		flex: none;
	}
	.q::after {
		content: '?';
		opacity: 0.55;
		margin-left: 1px;
	}
	/* cities: a small open ring and upright text */
	.city .mk {
		width: 5px;
		height: 5px;
		border-radius: 50%;
		border: 1px solid currentColor;
		margin-left: -3px;
	}
	.city.r1 {
		font-size: 12px;
		color: var(--ink, #18203a);
	}
	/* holy places: a thin diamond in the story's colour, italic */
	.holy {
		font-style: italic;
	}
	.holy .mk {
		width: 5px;
		height: 5px;
		border: 1px solid var(--hue);
		rotate: 45deg;
		margin-left: -3px;
	}
	/* single peaks: a thin caret */
	.peak .mk {
		width: 0;
		height: 0;
		border-left: 3px solid transparent;
		border-right: 3px solid transparent;
		border-bottom: 5px solid var(--muted, #5d6680);
		margin-left: -3px;
	}
	.peak {
		font-size: 10px;
		color: var(--muted, #5d6680);
	}
	/* ranges: spaced small capitals, no marker */
	.mountain {
		translate: -50% -50%;
		font-size: 9.5px;
		text-transform: uppercase;
		letter-spacing: 0.22em;
		color: var(--muted, #5d6680);
	}
	.mountain.r1 {
		font-size: 10.5px;
	}
	/* water: italic, faintly blue */
	.water {
		translate: -50% -50%;
		font-family: var(--display, Georgia, serif);
		font-style: italic;
		font-size: 11px;
		letter-spacing: 0.04em;
		color: color-mix(in oklab, var(--focus, #1f6fd1) 55%, var(--muted, #5d6680));
	}
	.water.r1 {
		font-size: 13px;
		letter-spacing: 0.12em;
	}
	/* regions and deserts: wide-tracked, faint */
	.region {
		translate: -50% -50%;
		font-size: 9.5px;
		text-transform: uppercase;
		letter-spacing: 0.3em;
		color: color-mix(in oklab, var(--muted, #5d6680) 75%, transparent);
	}
	.region.r1 {
		font-size: 11px;
	}
	.nature {
		font-style: italic;
	}
	.nature .mk,
	.site .mk {
		width: 3px;
		height: 3px;
		border-radius: 50%;
		background: currentColor;
		margin-left: -2px;
	}
	.site {
		color: var(--muted, #5d6680);
	}
	.mountain .mk,
	.water .mk,
	.region .mk {
		display: none;
	}
	/* numbered stops */
	.stop {
		gap: 5px;
		color: var(--ink, #18203a);
		font-size: 11.5px;
	}
	.stop .num {
		flex: none;
		display: grid;
		place-items: center;
		width: 15px;
		height: 15px;
		margin-left: -8px;
		border-radius: 50%;
		border: 1px solid var(--c);
		background: var(--bg, #fff);
		color: var(--c);
		font-size: 8.5px;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0;
		text-shadow: none;
	}
	.stop:disabled {
		cursor: default;
	}
	.foot {
		position: absolute;
		left: 10px;
		right: 10px;
		bottom: 8px;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 12px;
		font-size: 10.5px;
		color: var(--muted, #5d6680);
		pointer-events: none;
	}
	.foot .src {
		opacity: 0.75;
	}
	.reset {
		box-shadow: none;
		margin-left: auto;
		pointer-events: auto;
		padding: 3px 8px;
		border: 0.5px solid var(--rule, rgb(0 0 0 / 0.15));
		border-radius: 99px;
		background: color-mix(in oklab, var(--bg, #fff) 85%, transparent);
		color: var(--ink-2, var(--ink));
		font: inherit;
		cursor: pointer;
	}
	.reset:hover {
		border-color: var(--muted, #5d6680);
	}
	.key {
		position: absolute;
		top: 8px;
		left: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 10.5px;
		color: var(--ink-2, var(--ink));
		pointer-events: none;
	}
	.key li {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.sw {
		width: 18px;
		height: 0;
		border-top: 1.5px solid var(--c);
	}
	.sw.dash {
		border-top-style: dashed;
	}
	.msg {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: 0;
		padding: 24px;
		text-align: center;
		font-size: 13px;
		color: var(--muted, #5d6680);
	}
	@media (max-width: 480px) {
		.m3d {
			height: min(68vh, 520px);
		}
		.foot .src {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.lab {
			transition: none;
		}
	}
</style>
