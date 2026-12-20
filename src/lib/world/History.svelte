<script>
	import { onMount } from 'svelte';
	import { DATASET, SNAPSHOTS, eraOf, formatYear, load, paint, pick } from './history.js';

	/** The date on the slider, as an index into SNAPSHOTS. Opens on 750's neighbour, 700 AD. */
	let index = $state(SNAPSHOTS.indexOf(700));
	const year = $derived(SNAPSHOTS[index]);
	/** @type {import('./history.js').Snapshot | null} */
	let snap = $state.raw(null);
	let loading = $state(true);
	let failed = $state(false);
	/** @type {import('./history.js').Feature | null} */
	let selected = $state.raw(null);
	let labels = $state(true);
	let playing = $state(false);
	let full = $state(false);
	let engaged = $state(false);
	/** @type {{ text: string, x: number, y: number } | null} */
	let hover = $state(null);
	let mode = $state(/** @type {'globe' | 'flat'} */ ('globe'));
	let vw = $state(0);

	/** @type {HTMLElement} */ let figure;
	/** @type {HTMLDivElement} */ let mount;
	/** @type {HTMLDivElement} */ let overlay;

	let repaint = () => {};
	/** @type {(factor: number) => void} */
	let zoom = () => {};
	/** @type {(next: 'globe' | 'flat') => void} */
	let setMode = (next) => (mode = next);
	let recenter = () => {};

	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let timer;
	function play() {
		playing = true;
		if (index >= SNAPSHOTS.length - 1) index = 0;
		const step = () => {
			if (!playing) return;
			if (index >= SNAPSHOTS.length - 1) {
				playing = false;
				return;
			}
			index += 1;
			timer = setTimeout(step, 1300);
		};
		timer = setTimeout(step, 900);
	}
	function stop() {
		playing = false;
		clearTimeout(timer);
	}

	function toggleFull() {
		if (document.fullscreenElement) document.exitFullscreen();
		else figure.requestFullscreen?.();
	}

	// Load the date on the slider; keep showing the last map until it arrives, and warm the next.
	$effect(() => {
		const want = year;
		let live = true;
		loading = true;
		failed = false;
		load(want)
			.then((next) => {
				if (!live) return;
				snap = next;
				loading = false;
				if (selected && !next.features.some((f) => f.name === selected?.name)) selected = null;
				const after = SNAPSHOTS[SNAPSHOTS.indexOf(want) + 1];
				if (after !== undefined) load(after).catch(() => {});
			})
			.catch(() => {
				if (!live) return;
				loading = false;
				failed = true;
			});
		return () => {
			live = false;
		};
	});

	$effect(() => {
		void snap;
		void selected;
		repaint();
	});

	/** Ticks for the scrubber: a handful of dates spread along it. */
	const TICKS = [-3000, -1000, -323, 100, 500, 1000, 1492, 1800, 1914, 2010];
	/** The few that still fit on a phone. */
	const MAJOR = new Set([-3000, 500, 1492, 2010]);

	onMount(() => {
		let alive = true;
		let cleanup = () => {};
		const onFull = () => (full = document.fullscreenElement === figure);
		document.addEventListener('fullscreenchange', onFull);
		const measure = () => (vw = document.documentElement.clientWidth);
		measure();
		window.addEventListener('resize', measure);

		(async () => {
			const [THREE, { OrbitControls }, { MapControls }] = await Promise.all([
				import('three'),
				import('three/examples/jsm/controls/OrbitControls.js'),
				import('three/examples/jsm/controls/MapControls.js')
			]);
			if (!alive) return;

			const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
			renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			mount.appendChild(renderer.domElement);
			const dom = renderer.domElement;

			const touch = matchMedia('(pointer: coarse)').matches;
			const W = Math.min(renderer.capabilities.maxTextureSize, touch ? 4096 : 8192);
			const canvas = document.createElement('canvas');
			canvas.width = W;
			canvas.height = W / 2;
			const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
			const texture = new THREE.CanvasTexture(canvas);
			texture.colorSpace = THREE.SRGBColorSpace;
			texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

			// The globe.
			const scene = new THREE.Scene();
			const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
			const globe = new THREE.Mesh(
				new THREE.SphereGeometry(1, 160, 120),
				new THREE.MeshStandardMaterial({ map: texture, roughness: 0.95, metalness: 0 })
			);
			scene.add(globe);
			scene.add(new THREE.AmbientLight(0xffffff, 1.9));
			const sun = new THREE.DirectionalLight(0xffffff, 1.4);
			sun.position.set(-1.5, 2, 3);
			camera.add(sun);
			scene.add(camera);
			scene.add(
				new THREE.Mesh(
					new THREE.SphereGeometry(1.06, 96, 64),
					new THREE.ShaderMaterial({
						side: THREE.BackSide,
						transparent: true,
						depthWrite: false,
						blending: THREE.AdditiveBlending,
						vertexShader: `varying vec3 vN; varying vec3 vV;
							void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
							vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
							gl_Position = projectionMatrix * mv; }`,
						fragmentShader: `varying vec3 vN; varying vec3 vV;
							void main(){ float f = pow(max(0.0, 0.55 - dot(vN, vV)), 3.0) * 2.2;
							gl_FragColor = vec4(0.35, 0.55, 0.95, 1.0) * f; }`
					})
				)
			);

			/** @param {number} lon @param {number} lat @param {number} r */
			const vec = (lon, lat, r = 1) => {
				const a = (lon * Math.PI) / 180;
				const b = (lat * Math.PI) / 180;
				return new THREE.Vector3(r * Math.cos(b) * Math.cos(a), r * Math.sin(b), -r * Math.cos(b) * Math.sin(a));
			};

			const controls = new OrbitControls(camera, dom);
			controls.enableDamping = true;
			controls.dampingFactor = 0.08;
			controls.enablePan = false;
			controls.minDistance = 1.12;
			controls.maxDistance = 8;

			// The flat map: three copies side by side, so panning sideways never runs out.
			const flatScene = new THREE.Scene();
			const flatCam = new THREE.OrthographicCamera(-2, 2, 1, -1, -10, 10);
			flatCam.position.set(0, 0, 5);
			const sheet = new THREE.PlaneGeometry(4, 2);
			const flatMat = new THREE.MeshBasicMaterial({ map: texture });
			/** @type {any[]} */
			const copies = [];
			for (const dx of [-4, 0, 4]) {
				const copy = new THREE.Mesh(sheet, flatMat);
				copy.position.x = dx;
				flatScene.add(copy);
				copies.push(copy);
			}
			const map = new MapControls(flatCam, dom);
			map.enableRotate = false;
			map.screenSpacePanning = true;
			map.enableDamping = true;
			map.dampingFactor = 0.12;
			map.zoomToCursor = true;
			map.minZoom = 1;
			map.maxZoom = 40;
			map.enabled = false;
			const frustum = () => {
				const a = mount.clientWidth / Math.max(1, mount.clientHeight);
				flatCam.left = -a;
				flatCam.right = a;
				flatCam.top = 1;
				flatCam.bottom = -1;
				flatCam.updateProjectionMatrix();
			};
			const clampFlat = () => {
				const room = Math.max(0, 1 - 1 / flatCam.zoom);
				const y = Math.max(-room, Math.min(room, map.target.y));
				let x = map.target.x;
				if (x > 2) x -= 4;
				if (x < -2) x += 4;
				const dx = x - map.target.x;
				const dy = y - map.target.y;
				if (dx || dy) {
					map.target.x += dx;
					map.target.y += dy;
					flatCam.position.x += dx;
					flatCam.position.y += dy;
				}
			};

			const unroot = $effect.root(() => {
				$effect(() => {
					const zoomable = engaged || full || touch;
					controls.enableZoom = zoomable;
					map.enableZoom = zoomable;
					controls.enabled = mode === 'globe';
					map.enabled = mode === 'flat';
				});
			});

			const home = () => vec(45, 32, mount.clientWidth < mount.clientHeight ? 6 : 4.4);
			camera.position.copy(home());
			controls.update();
			recenter = () => {
				if (mode === 'flat') {
					map.target.set(40 / 90, 0.2, 0);
					flatCam.position.set(40 / 90, 0.2, 5);
					flatCam.zoom = 1.6;
					flatCam.updateProjectionMatrix();
				} else camera.position.copy(home());
			};
			zoom = (factor) => {
				if (mode === 'flat') {
					flatCam.zoom = Math.max(map.minZoom, Math.min(map.maxZoom, flatCam.zoom / factor));
					flatCam.updateProjectionMatrix();
					return;
				}
				camera.position.setLength(Math.min(controls.maxDistance, Math.max(controls.minDistance, camera.position.length() * factor)));
			};
			setMode = (next) => {
				if (next === mode) return;
				if (next === 'flat') {
					const p = camera.position.clone().normalize();
					const lon = (Math.atan2(-p.z, p.x) * 180) / Math.PI;
					const lat = (Math.asin(p.y) * 180) / Math.PI;
					frustum();
					map.target.set(lon / 90, lat / 90, 0);
					flatCam.position.set(lon / 90, lat / 90, 5);
					flatCam.zoom = Math.max(1, Math.min(map.maxZoom, 6 / camera.position.length()));
					flatCam.updateProjectionMatrix();
				} else {
					let lon = map.target.x * 90;
					if (lon > 180) lon -= 360;
					if (lon < -180) lon += 360;
					camera.position.copy(vec(lon, map.target.y * 90, Math.max(1.4, Math.min(8, 6 / flatCam.zoom))));
				}
				mode = next;
				hover = null;
			};

			repaint = () => {
				paint(ctx, snap, { selected: selected?.name ?? null });
				texture.needsUpdate = true;
				relabel();
			};

			// Labels: rebuilt for each date, the biggest realms first.
			/** @type {{ el: HTMLElement, lon: number, lat: number, p: any, area: number }[]} */
			let tags = [];
			const relabel = () => {
				for (const tag of tags) tag.el.remove();
				tags = (snap?.labels ?? []).slice(0, 160).map((label) => {
					const el = document.createElement('div');
					el.className = 'tag name';
					el.textContent = label.name;
					overlay.appendChild(el);
					return { el, lon: label.lon, lat: label.lat, p: vec(label.lon, label.lat, 1.001), area: label.area };
				});
			};
			repaint();

			const ray = new THREE.Raycaster();
			const ndc = new THREE.Vector2();
			/** @param {PointerEvent} e */
			const locate = (e) => {
				const box = dom.getBoundingClientRect();
				ndc.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1);
				if (mode === 'flat') {
					ray.setFromCamera(ndc, flatCam);
					const hit = ray.intersectObjects(copies)[0];
					return hit?.uv ? pick(snap, hit.uv.x * 360 - 180, hit.uv.y * 180 - 90) : null;
				}
				ray.setFromCamera(ndc, camera);
				const hit = ray.intersectObject(globe)[0];
				if (!hit) return null;
				const p = hit.point;
				return pick(snap, (Math.atan2(-p.z, p.x) * 180) / Math.PI, (Math.asin(Math.max(-1, Math.min(1, p.y))) * 180) / Math.PI);
			};

			let down = { x: 0, y: 0 };
			/** @type {PointerEvent | null} */
			let pending = null;
			const onDown = (/** @type {PointerEvent} */ e) => {
				down = { x: e.clientX, y: e.clientY };
				engaged = true;
			};
			const onUp = (/** @type {PointerEvent} */ e) => {
				if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
				const found = locate(e);
				selected = found && found.name !== selected?.name ? found : null;
			};
			const onMove = (/** @type {PointerEvent} */ e) => (pending = e);
			const onLeave = () => {
				pending = null;
				hover = null;
				engaged = false;
			};
			dom.addEventListener('pointerdown', onDown);
			dom.addEventListener('pointerup', onUp);
			dom.addEventListener('pointermove', onMove);
			dom.addEventListener('pointerleave', onLeave);

			const resize = () => {
				const w = mount.clientWidth;
				const h = mount.clientHeight;
				renderer.setSize(w, h, false);
				camera.aspect = w / h;
				camera.updateProjectionMatrix();
				frustum();
			};
			const ro = new ResizeObserver(resize);
			ro.observe(mount);
			resize();

			let visible = true;
			const io = new IntersectionObserver((entries) => (visible = entries.some((entry) => entry.isIntersecting)));
			io.observe(mount);

			const v = new THREE.Vector3();
			const toCam = new THREE.Vector3();
			let frame = 0;
			const loop = () => {
				frame = requestAnimationFrame(loop);
				if (!visible) return;
				const flat = mode === 'flat';
				const dist = flat ? 6 / flatCam.zoom : camera.position.length();
				if (flat) {
					map.update();
					clampFlat();
					renderer.render(flatScene, flatCam);
				} else {
					controls.rotateSpeed = Math.min(0.9, 0.25 + (dist - 1) * 0.3);
					controls.zoomSpeed = Math.min(0.9, 0.3 + (dist - 1) * 0.3);
					controls.update();
					renderer.render(scene, camera);
				}

				if (pending) {
					const e = pending;
					pending = null;
					const found = locate(e);
					const box = mount.getBoundingClientRect();
					hover = found ? { text: found.name ?? '', x: e.clientX - box.left, y: e.clientY - box.top } : null;
					dom.style.cursor = found ? 'pointer' : 'grab';
				}

				// Show a realm's name once it is big enough on screen; never more than a few dozen.
				const w = mount.clientWidth;
				const h = mount.clientHeight;
				const scale = (w / 900) * (2.6 / Math.max(0.3, dist - 0.9)) ** 2;
				let shown = 0;
				for (const tag of tags) {
					let show = labels && tag.area * scale > 90 && shown < 60;
					if (show && flat) {
						let x = tag.lon / 90;
						while (x - map.target.x > 2) x -= 4;
						while (x - map.target.x < -2) x += 4;
						v.set(x, tag.lat / 90, 0).project(flatCam);
						const sx = (v.x * 0.5 + 0.5) * w;
						const sy = (-v.y * 0.5 + 0.5) * h;
						if (sx < -40 || sx > w + 40 || sy < -20 || sy > h + 20) show = false;
						else {
							tag.el.style.transform = `translate(${sx}px, ${sy}px)`;
							tag.el.style.opacity = '1';
						}
					} else if (show) {
						toCam.copy(camera.position).sub(tag.p);
						const facing = toCam.normalize().dot(tag.p.clone().normalize());
						if (facing < 0.15) show = false;
						else {
							v.copy(tag.p).project(camera);
							tag.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px)`;
							tag.el.style.opacity = String(Math.min(1, (facing - 0.15) * 6));
						}
					}
					if (show) shown++;
					tag.el.style.display = show ? '' : 'none';
				}
			};
			loop();

			cleanup = () => {
				cancelAnimationFrame(frame);
				unroot();
				ro.disconnect();
				io.disconnect();
				controls.dispose();
				map.dispose();
				texture.dispose();
				renderer.dispose();
				dom.remove();
				for (const tag of tags) tag.el.remove();
			};
		})();

		return () => {
			alive = false;
			stop();
			document.removeEventListener('fullscreenchange', onFull);
			window.removeEventListener('resize', measure);
			cleanup();
		};
	});

	/** @param {KeyboardEvent} e */
	function onKey(e) {
		if (e.key === 'ArrowLeft' && index > 0) index -= 1;
		else if (e.key === 'ArrowRight' && index < SNAPSHOTS.length - 1) index += 1;
		else return;
		stop();
		e.preventDefault();
	}
</script>

<figure class="globe" class:full bind:this={figure} style:--vw={vw ? `${vw}px` : '100vw'}>
	<div class="mount" bind:this={mount}></div>
	<div class="overlay" bind:this={overlay}></div>
	{#if !snap && loading}<p class="loading">Drawing the world in {formatYear(year)}…</p>{/if}
	{#if hover}
		<div class="hover" style:transform="translate({hover.x + 14}px, {hover.y + 14}px)">{hover.text}</div>
	{/if}

	<header class="title panel">
		<span class="year">{formatYear(year)}</span>
		<strong>{eraOf(year)}</strong>
		<p>
			{#if failed}
				This year’s map didn’t load. Try another, or check your connection.
			{:else if snap?.year === year}
				{snap.count} states, empires, and peoples on the map.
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
			<p class="real">In {formatYear(year)}</p>
			<dl>
				{#if selected.subject && selected.subject !== selected.name}
					<dt>Under</dt>
					<dd>{selected.subject}</dd>
				{/if}
				{#if selected.partOf && selected.partOf !== selected.name && selected.partOf !== selected.subject}
					<dt>Part of</dt>
					<dd>{selected.partOf}</dd>
				{/if}
				<dt>Borders</dt>
				<dd>{selected.precision >= 3 ? 'Precise' : selected.precision === 2 ? 'Moderately precise' : 'Approximate'}</dd>
			</dl>
			<p>
				<a href="https://en.wikipedia.org/wiki/Special:Search?search={encodeURIComponent(selected.name ?? '')}" target="_blank" rel="noopener">
					Read about it on Wikipedia
				</a>
			</p>
		{:else}
			<p class="hint">
				{mode === 'flat' ? 'Drag to move the map.' : 'Drag to turn the globe.'} Drag the timeline to move through history.
				Click a realm to read about it. {full ? 'Scroll' : `Click the ${mode === 'flat' ? 'map' : 'globe'}, then scroll`} or pinch to zoom.
			</p>
		{/if}
	</aside>

	<div class="zoom panel">
		<button type="button" aria-label="Zoom in" onclick={() => zoom(0.8)}>+</button>
		<button type="button" aria-label="Zoom out" onclick={() => zoom(1.25)}>−</button>
	</div>

	<div class="bar panel">
		<div class="row">
			<button type="button" class="play" onclick={() => (playing ? stop() : play())}>{playing ? 'Pause' : 'Play'}</button>
			<div class="scrub">
				<input
					type="range"
					min="0"
					max={SNAPSHOTS.length - 1}
					step="1"
					bind:value={index}
					oninput={stop}
					onkeydown={onKey}
					aria-label="Year"
					aria-valuetext={formatYear(year)}
				/>
				<div class="ticks" aria-hidden="true">
					{#each TICKS as tick (tick)}
						<span class:minor={!MAJOR.has(tick)} style:left="{(SNAPSHOTS.indexOf(tick) / (SNAPSHOTS.length - 1)) * 100}%">{formatYear(tick)}</span>
					{/each}
				</div>
			</div>
		</div>
		<div class="tools">
			<span class="modes" role="group" aria-label="Map">
				<button type="button" aria-pressed={mode === 'globe'} onclick={() => setMode('globe')}>Globe</button>
				<button type="button" aria-pressed={mode === 'flat'} onclick={() => setMode('flat')}>2D map</button>
			</span>
			<button type="button" aria-pressed={labels} onclick={() => (labels = !labels)}>Labels</button>
			<button type="button" onclick={() => recenter()}>Recenter</button>
			<button type="button" onclick={toggleFull}>{full ? 'Exit full screen' : 'Full screen'}</button>
		</div>
	</div>

	<p class="credit">
		Borders: <a href={DATASET.url} target="_blank" rel="noopener">{DATASET.name}</a> by {DATASET.author},
		<a href={DATASET.licenseUrl} target="_blank" rel="noopener">{DATASET.license}</a>. Approximate, especially before 1500.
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

	.mount,
	.overlay {
		position: absolute;
		inset: 0;
	}

	.mount :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
		cursor: grab;
		touch-action: none;
	}

	.overlay {
		pointer-events: none;
		overflow: hidden;
	}

	.overlay :global(.tag) {
		position: absolute;
		left: 0;
		top: 0;
		white-space: nowrap;
		will-change: transform;
	}

	.overlay :global(.name) {
		translate: -50% -50%;
		font-family: Iowan Old Style, Palatino, Georgia, serif;
		font-size: 0.74rem;
		font-style: italic;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: rgba(25, 20, 14, 0.85);
		text-shadow: 0 0 4px rgba(250, 244, 230, 0.95);
	}

	.loading {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: 0;
		font-style: italic;
		opacity: 0.7;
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
		max-height: calc(100% - 9rem);
		overflow: auto;
		padding: 1rem 1.1rem;
		font-size: 0.86rem;
		line-height: 1.5;
	}

	.card h3 {
		margin: 0;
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

	.card .real {
		margin: 0.15rem 0 0.6rem;
		color: #b9b1a2;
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
		bottom: 8.5rem;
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
		bottom: 2.2rem;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		padding: 0.45rem 0.6rem 0.4rem;
	}

	.row {
		display: flex;
		align-items: flex-start;
		gap: 0.8rem;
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
			bottom: 12rem;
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
