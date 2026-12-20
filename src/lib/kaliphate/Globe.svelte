<script>
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { CITIES, INK, REGION, REGIONS, STAGES } from './story.js';
	import { paint, pick, prepare, shapes } from './paint.js';

	let index = $state(STAGES.length - 2);
	/** @type {string | null} */
	let selected = $state(null);
	let roads = $state(true);
	let labels = $state(true);
	let playing = $state(false);
	let loading = $state(true);
	let full = $state(false);
	/** @type {{ text: string, x: number, y: number } | null} */
	let hover = $state(null);

	const stage = $derived(STAGES[index]);
	const info = $derived(selected ? REGION[selected] : null);
	const owner = $derived(selected ? stage.fills[selected] : null);

	/** @type {HTMLElement} */
	let figure;
	/** @type {HTMLDivElement} */
	let mount;
	/** @type {HTMLDivElement} */
	let overlay;

	/** Set by onMount once three.js and the atlas are in. */
	let repaint = () => {};
	/** @type {(view: [number, number, number]) => void} */
	let fly = () => {};
	/** @type {(factor: number) => void} */
	let zoom = () => {};
	/** Scroll zooms only after a click inside the globe, so the page still scrolls past it. */
	let engaged = $state(false);
	let showKey = $state(false);
	/** The viewport's width without its scrollbar, so the globe never makes the page scroll sideways. */
	let vw = $state(0);

	/** Region names that float over the globe, placed by hand. */
	const NAMES = [
		{ id: 'emirate', lon: 115, lat: 64, text: 'Northern Emirate', power: true },
		{ id: 'sea', lon: 136.5, lat: 51.5, text: 'Sea Province' },
		{ id: 'mukden', lon: 128.5, lat: 47.6, text: 'Mukden' },
		{ id: 'plain', lon: 115.2, lat: 38.4, text: 'Plain of Yan' },
		{ id: 'grass', lon: 110.5, lat: 43.6, text: 'Grass Marches' },
		{ id: 'delta', lon: 117.6, lat: 34.6, text: 'Yellow Delta' },
		{ id: 'khan', lon: 101.5, lat: 46.2, text: 'Khan’s Protectorate' },
		{ id: 'china', lon: 103.5, lat: 31.5, text: 'Middle Kingdom' },
		{ id: 'russia', lon: 62, lat: 60, text: 'Russia' },
		{ id: 'usa', lon: -99, lat: 40, text: 'American Republic', power: true },
		{ id: 'greenland', lon: -41, lat: 74, text: 'Greenland (U.S.)' },
		{ id: 'canada', lon: -106, lat: 59, text: 'Canada' },
		{ id: 'europe', lon: 14, lat: 49, text: 'Europe' },
		{ id: 'japan', lon: 140.5, lat: 38.5, text: 'Japan' },
		{ id: 'south', lon: 128.6, lat: 36.4, text: 'Sanctuaries', min: 1 },
		{ id: 'shore', lon: 58, lat: 69.2, text: 'Arctic Shore' },
		{ id: 'tibet', lon: 88, lat: 32.2, text: 'Tibet', min: 3 },
		{ id: 'eturk', lon: 84, lat: 41.2, text: 'East Turkestan', min: 3 },
		{ id: 'turkey', lon: 35, lat: 39, text: 'Turkey' },
		{ id: 'turkic', lon: 66, lat: 45.5, text: 'Turkic States' },
		{ id: 'india', lon: 79, lat: 22, text: 'India' },
		{ id: 'arab', lon: 22, lat: 26, text: 'Arab League' },
		{ id: 'asean', lon: 108, lat: 8, text: 'ASEAN' },
		{ id: 'africa', lon: 22, lat: 2, text: 'African Union' },
		{ id: 'latam', lon: -58, lat: -10, text: 'Latin America' },
		{ id: 'anzac', lon: 134, lat: -25, text: 'Australia' },
		{ id: 'equator', lon: -20, lat: 0.9, text: 'Equator' },
		{ id: 'equator', lon: 70, lat: 0.9, text: 'Equator' },
		{ id: 'equator', lon: 160, lat: 0.9, text: 'Equator' },
		{ id: 'equator', lon: -110, lat: 0.9, text: 'Equator' },
		{ id: 'arctic', lon: 150, lat: 84, text: 'Arctic Ocean' },
		{ id: 'pacific', lon: -170, lat: 42, text: 'Pacific Ocean' }
	];

	/** @param {number} i */
	function go(i) {
		index = (i + STAGES.length) % STAGES.length;
		fly(STAGES[index].view);
	}

	/** @type {ReturnType<typeof setInterval> | undefined} */
	let timer;
	function stop() {
		playing = false;
		clearInterval(timer);
	}
	function play() {
		playing = true;
		if (index === STAGES.length - 1) go(0);
		clearInterval(timer);
		timer = setInterval(() => {
			if (index === STAGES.length - 1) return stop();
			go(index + 1);
		}, 4200);
	}

	function toggleFull() {
		if (document.fullscreenElement) document.exitFullscreen();
		else figure.requestFullscreen?.();
	}

	$effect(() => {
		// Repaint whenever the step, the selection, or the roads change.
		void index;
		void selected;
		void roads;
		repaint();
	});

	onMount(() => {
		let alive = true;
		/** @type {() => void} */
		let cleanup = () => {};
		const onFull = () => (full = document.fullscreenElement === figure);
		document.addEventListener('fullscreenchange', onFull);
		const measure = () => (vw = document.documentElement.clientWidth);
		measure();
		showKey = window.innerWidth > 1100;
		window.addEventListener('resize', measure);

		(async () => {
			const [THREE, { OrbitControls }, atlas] = await Promise.all([
				import('three'),
				import('three/examples/jsm/controls/OrbitControls.js'),
				import('./atlas.json')
			]);
			if (!alive) return;
			const world = prepare(atlas.default ?? atlas);

			const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
			renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			mount.appendChild(renderer.domElement);

			const touch = matchMedia('(pointer: coarse)').matches;
			const W = Math.min(renderer.capabilities.maxTextureSize, touch ? 4096 : 8192);
			const H = W / 2;
			const canvas = document.createElement('canvas');
			canvas.width = W;
			canvas.height = H;
			const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
			const s = shapes(world, W, H);
			const texture = new THREE.CanvasTexture(canvas);
			texture.colorSpace = THREE.SRGBColorSpace;
			texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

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

			const halo = new THREE.Mesh(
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
			);
			scene.add(halo);

			/** @param {number} lon @param {number} lat @param {number} r */
			const vec = (lon, lat, r = 1) => {
				const a = (lon * Math.PI) / 180;
				const b = (lat * Math.PI) / 180;
				return new THREE.Vector3(r * Math.cos(b) * Math.cos(a), r * Math.sin(b), -r * Math.cos(b) * Math.sin(a));
			};

			const controls = new OrbitControls(camera, renderer.domElement);
			controls.enableDamping = true;
			controls.dampingFactor = 0.08;
			controls.enablePan = false;
			controls.minDistance = 1.12;
			controls.maxDistance = 8;
			controls.zoomSpeed = 0.7;
			controls.enableZoom = false;
			const unroot = $effect.root(() => {
				$effect(() => {
					controls.enableZoom = engaged || full || touch;
				});
			});
			zoom = (factor) => {
				flight = null;
				const d = Math.min(controls.maxDistance, Math.max(controls.minDistance, camera.position.length() * factor));
				camera.position.setLength(d);
			};
			/** On a tall, narrow screen, back off so the globe still fits sideways. */
			const fit = (/** @type {number} */ d) => {
				const aspect = mount.clientWidth / Math.max(1, mount.clientHeight);
				return aspect < 1 ? Math.min(controls.maxDistance, d / Math.max(0.55, aspect) ** 0.85) : d;
			};
			const first = STAGES[index].view;
			camera.position.copy(vec(first[0], first[1], fit(first[2])));
			controls.update();

			/** @type {{ from: any, to: any, d0: number, d1: number, start: number } | null} */
			let flight = null;
			fly = ([lon, lat, near]) => {
				const dist = fit(near);
				const to = vec(lon, lat, 1);
				if (prefersReducedMotion.current) {
					camera.position.copy(to.multiplyScalar(dist));
					return;
				}
				flight = {
					from: camera.position.clone().normalize(),
					to,
					d0: camera.position.length(),
					d1: dist,
					start: performance.now()
				};
			};
			controls.addEventListener('start', () => (flight = null));

			repaint = () => {
				paint(ctx, s, STAGES[index], index, { selected, roads });
				texture.needsUpdate = true;
			};
			repaint();

			// Labels: one element per city and region name, moved every frame.
			/** @type {{ el: HTMLElement, p: any, kind: string, from: number, id?: string, big?: boolean, top?: boolean, min?: number }[]} */
			const tags = [];
			for (const city of CITIES) {
				const el = document.createElement('div');
				el.className = `tag city${city.star ? ' star' : ''}${city.pole ? ' pole' : ''}${city.side ? ` ${city.side}` : ''}`;
				el.innerHTML = `<i></i><span>${city.name}</span>`;
				el.title = city.note;
				overlay.appendChild(el);
				tags.push({ el, p: vec(city.lon, city.lat, 1.001), kind: 'city', from: city.from ?? 0, big: city.big || city.star, top: city.top || city.star });
			}
			for (const name of NAMES) {
				const el = document.createElement('div');
				el.className = `tag name${/arctic|pacific|equator/.test(name.id) ? ' ocean' : ''}${name.power ? ' power' : ''}`;
				el.textContent = name.text;
				overlay.appendChild(el);
				tags.push({ el, p: vec(name.lon, name.lat, 1.001), kind: 'name', from: name.min ?? 0, id: name.id });
			}

			const ray = new THREE.Raycaster();
			const ndc = new THREE.Vector2();
			/** @param {PointerEvent} e */
			const locate = (e) => {
				const box = renderer.domElement.getBoundingClientRect();
				ndc.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1);
				ray.setFromCamera(ndc, camera);
				const hit = ray.intersectObject(globe)[0];
				if (!hit) return null;
				const p = hit.point;
				const lat = (Math.asin(Math.max(-1, Math.min(1, p.y))) * 180) / Math.PI;
				const lon = (Math.atan2(-p.z, p.x) * 180) / Math.PI;
				return pick(world, STAGES[index], lon, lat);
			};

			let down = { x: 0, y: 0 };
			let pending = /** @type {PointerEvent | null} */ (null);
			const dom = renderer.domElement;
			const onDown = (/** @type {PointerEvent} */ e) => {
				down = { x: e.clientX, y: e.clientY };
				engaged = true;
			};
			const onUp = (/** @type {PointerEvent} */ e) => {
				if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
				const found = locate(e);
				selected = found?.region && found.region !== selected ? found.region : null;
				stop();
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
			};
			const ro = new ResizeObserver(resize);
			ro.observe(mount);
			resize();

			let visible = true;
			const io = new IntersectionObserver((entries) => {
				visible = entries.some((entry) => entry.isIntersecting);
			});
			io.observe(mount);

			const glide = (/** @type {number} */ t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
			const v = new THREE.Vector3();
			const toCam = new THREE.Vector3();
			let frame = 0;
			const loop = () => {
				frame = requestAnimationFrame(loop);
				if (!visible) return;
				if (flight) {
					const raw = Math.min(1, (performance.now() - flight.start) / 1600);
					const t = glide(raw);
					const dir = flight.from.clone().lerp(flight.to, t).normalize();
					const lift = Math.sin(Math.PI * t) * 0.15 * flight.from.distanceTo(flight.to);
					camera.position.copy(dir.multiplyScalar(flight.d0 + (flight.d1 - flight.d0) * t + lift));
					if (raw >= 1) flight = null;
				}
				const dist = camera.position.length();
				controls.rotateSpeed = Math.min(0.9, 0.25 + (dist - 1) * 0.3);
				controls.zoomSpeed = Math.min(0.9, 0.3 + (dist - 1) * 0.3);
				controls.update();
				renderer.render(scene, camera);

				if (pending) {
					const e = pending;
					pending = null;
					const found = locate(e);
					const region = found?.region ? REGION[found.region] : null;
					const box = mount.getBoundingClientRect();
					hover = region ? { text: region.name, x: e.clientX - box.left, y: e.clientY - box.top } : null;
					dom.style.cursor = region ? 'pointer' : 'grab';
				}

				const w = mount.clientWidth;
				const h = mount.clientHeight;
				const near = dist < 1.9;
				for (const tag of tags) {
					let show = labels && index >= tag.from;
					if (show && tag.kind === 'name' && tag.id && REGION[tag.id]?.kaliphate) {
						show = Boolean(STAGES[index].fills[tag.id]) && (tag.id !== 'south' || near);
					}
					if (show && tag.kind === 'city' && !tag.top) show = tag.big ? dist < 3.6 : dist < 2.4;
					if (show && tag.kind === 'name' && !tag.id?.match(/arctic|pacific|equator|usa|canada|greenland|emirate|russia|china|india|arab|africa|latam|turkic|asean/)) show = dist < 4.4;
					if (show) {
						toCam.copy(camera.position).sub(tag.p);
						const facing = toCam.normalize().dot(tag.p.clone().normalize());
						if (facing < 0.08) show = false;
						else {
							v.copy(tag.p).project(camera);
							const x = (v.x * 0.5 + 0.5) * w;
							const y = (-v.y * 0.5 + 0.5) * h;
							tag.el.style.transform = `translate(${x}px, ${y}px)`;
							tag.el.style.opacity = String(Math.min(1, (facing - 0.08) * 6));
						}
					}
					tag.el.style.display = show ? '' : 'none';
				}
			};
			loop();
			loading = false;

			cleanup = () => {
				cancelAnimationFrame(frame);
				unroot();
				ro.disconnect();
				io.disconnect();
				controls.dispose();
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
</script>

<figure class="globe" class:full bind:this={figure} style:--vw={vw ? `${vw}px` : '100vw'}>
	<div class="mount" bind:this={mount}></div>
	<div class="overlay" bind:this={overlay}></div>
	{#if loading}<p class="loading">Drawing the world…</p>{/if}
	{#if hover}
		<div class="hover" style:transform="translate({hover.x + 14}px, {hover.y + 14}px)">{hover.text}</div>
	{/if}

	<header class="title panel">
		<span class="year">{stage.year}</span>
		<strong>{stage.name}</strong>
		<p>{stage.line}</p>
		<p class="twin">{stage.twin}</p>
		{#if stage.capital}<p class="capital">Capital: {stage.capital}</p>{/if}
	</header>

	<aside class="card panel" aria-live="polite">
		{#if info}
			<button type="button" class="close" aria-label="Close" onclick={() => (selected = null)}>×</button>
			<span class="swatch" style:background={owner ? owner.color : INK.land}></span>
			<h3>{info.name}</h3>
			<p class="real">{info.real}</p>
			<dl>
				<dt>Twin</dt>
				<dd>{info.twin}</dd>
				{#if info.seat}<dt>Seat</dt><dd>{info.seat}</dd>{/if}
				{#if info.joined}
					<dt>Joined</dt>
					<dd>{owner && info.kaliphate ? info.joined : `${info.joined} (not yet)`}</dd>
				{/if}
			</dl>
			<p>{info.text}</p>
		{:else}
			<p class="hint">
				Drag to turn the globe. Click a territory to read its entry. {full ? 'Scroll' : 'Click the globe, then scroll'} or pinch to zoom.
			</p>
		{/if}
	</aside>

	<div class="zoom panel">
		<button type="button" aria-label="Zoom in" onclick={() => zoom(0.8)}>+</button>
		<button type="button" aria-label="Zoom out" onclick={() => zoom(1.25)}>−</button>
	</div>

	{#if showKey}
		<ul class="legend panel">
			<li class="head">The great powers</li>
			<li><i style:background={INK.green}></i>The Kaliphate</li>
			<li><i style:background="#7fae8c"></i>Its outer provinces</li>
			<li><i style:background={INK.emirate}></i>Northern Emirate, after 2079</li>
			<li><i style:background={INK.red}></i>America</li>
			<li><i style:background="#c49aa0"></i>American clients</li>
			<li class="head">Everyone else</li>
			<li><i style:background={INK.gold}></i>China</li>
			<li><i style:background={INK.steppe}></i>Russia</li>
			<li><i style:background={INK.pink}></i>Europe</li>
			<li><i style:background={INK.turkic}></i>Turkey and the Turkic states</li>
			<li><i style:background={INK.india}></i>India</li>
			<li><i style:background={INK.arab}></i>Arab League</li>
			<li><i style:background={INK.asean}></i>ASEAN</li>
			<li><i style:background={INK.africa}></i>African Union</li>
			<li><i style:background={INK.latam}></i>Latin America</li>
			<li><i style:background={INK.tibet}></i>Tibet</li>
			<li><i class="hatch"></i>Kaliphate influence</li>
			<li><i class="dash k"></i>Kaliphate roads</li>
			<li><i class="dash a"></i>American roads</li>
		</ul>
	{/if}

	<div class="bar panel" role="group" aria-label="Along the story">
		<button type="button" class="play" onclick={() => (playing ? stop() : play())}>
			{playing ? 'Pause' : 'Play'}
		</button>
		<ol>
			{#each STAGES as item, i (item.year)}
				<li>
					<button
						type="button"
						class:active={i === index}
						aria-current={i === index ? 'step' : undefined}
						onclick={() => {
							stop();
							go(i);
						}}
					>
						<span class="y">{item.year}</span>
						<span class="n">{item.name}</span>
					</button>
				</li>
			{/each}
		</ol>
		<div class="tools">
			<button type="button" aria-pressed={showKey} onclick={() => (showKey = !showKey)}>Key</button>
			<button type="button" aria-pressed={roads} onclick={() => (roads = !roads)}>Roads</button>
			<button type="button" aria-pressed={labels} onclick={() => (labels = !labels)}>Labels</button>
			<button type="button" onclick={() => fly(stage.view)}>Recenter</button>
			<button type="button" onclick={toggleFull}>{full ? 'Exit' : 'Full screen'}</button>
		</div>
	</div>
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
		/* Equal negative margins on both sides: the box spans the viewport, and the column's
		   padding no longer pushes the page's scroll width past it. */
		margin: 2rem calc(50% - var(--vw) / 2) 2.5rem;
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

	.overlay :global(.city) {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		margin: -0.3rem 0 0 -0.3rem;
		font-size: 0.72rem;
		font-weight: 600;
		color: #1f1a14;
		text-shadow:
			0 0 3px #f4ecdd,
			0 0 3px #f4ecdd,
			0 0 6px #f4ecdd;
	}

	.overlay :global(.city i) {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: #1f1a14;
		border: 1.5px solid #f6efe2;
		flex-shrink: 0;
	}

	.overlay :global(.city.k i) {
		background: #0f4d2a;
	}

	.overlay :global(.city.a i) {
		background: #8e1028;
	}

	.overlay :global(.city.star i) {
		width: 0.95rem;
		height: 0.95rem;
		margin: -0.22rem;
		border: none;
		border-radius: 0;
		background: #e6c36a;
		clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
		filter: drop-shadow(0 0 2px #000);
	}

	.overlay :global(.name) {
		translate: -50% -50%;
		font-family: Iowan Old Style, Palatino, Georgia, serif;
		font-size: 0.78rem;
		font-style: italic;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: rgba(25, 20, 14, 0.82);
		text-shadow: 0 0 4px rgba(244, 236, 221, 0.9);
	}

	.overlay :global(.name.power) {
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: 0.16em;
		color: #14110c;
	}

	.overlay :global(.city.pole i) {
		width: 0.7rem;
		height: 0.7rem;
		background: transparent;
		border: 2px solid #fff;
		box-shadow: 0 0 0 1.5px #1f1a14;
	}

	.overlay :global(.city.pole) {
		color: #fff;
		text-shadow: 0 0 3px #0b1018, 0 0 6px #0b1018;
	}

	.overlay :global(.name.ocean) {
		color: rgba(240, 246, 255, 0.85);
		text-shadow: none;
		letter-spacing: 0.3em;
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
		width: min(21rem, calc(50% - 1.5rem));
		max-height: calc(100% - 7rem);
		overflow: auto;
		padding: 0.8rem 1rem;
	}

	.title .year {
		display: block;
		font-family: Iowan Old Style, Palatino, Georgia, serif;
		font-size: 2rem;
		line-height: 1;
	}

	.title strong {
		display: block;
		margin-top: 0.2rem;
		color: #f3eee4;
		font-size: 0.95rem;
	}

	.title p {
		margin: 0.4rem 0 0;
		font-size: 0.84rem;
		line-height: 1.4;
	}

	.title .twin,
	.title .capital {
		color: #b9b1a2;
		font-size: 0.78rem;
	}

	.card {
		top: 1rem;
		/* Clear of the site's theme button in the corner. */
		right: 4.5rem;
		width: min(22rem, calc(50% - 1.5rem));
		max-height: calc(100% - 7rem);
		overflow: auto;
		overscroll-behavior: contain;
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
		min-width: 0;
	}

	.card p {
		margin: 0;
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
		bottom: 6.5rem;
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

	.legend {
		left: 1rem;
		bottom: 6.5rem;
		display: grid;
		grid-template-columns: repeat(2, auto);
		align-content: start;
		gap: 0.25rem 1rem;
		height: auto;
		max-width: calc(100% - 5rem);
		max-height: calc(100% - 20rem);
		overflow: auto;
		margin: 0;
		padding: 0.6rem 0.8rem;
		list-style: none;
		font-size: 0.7rem;
		line-height: 1.3;
		color: #cfc7b8;
	}

	.legend .head {
		grid-column: 1 / -1;
		margin-top: 0.2rem;
		color: #8f887b;
		font-size: 0.68rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.legend i.hatch {
		background: repeating-linear-gradient(-45deg, #0f4d2a 0 2px, #a9c7b2 2px 5px);
	}

	/* Doubled class: outranks the article's list spacing. */
	.legend.legend li {
		margin: 0;
		padding: 0;
	}

	.legend.legend li::before {
		content: none;
	}

	.legend li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.legend i {
		flex-shrink: 0;
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 2px;
	}

	.legend i.dash {
		width: 1.4rem;
		height: 0;
		border-top: 3px dashed;
		border-radius: 0;
	}

	.legend i.dash.k {
		color: #3fa36b;
	}

	.legend i.dash.a {
		color: #c23a52;
	}

	.bar {
		left: 1rem;
		/* Clear of the site's contents button in the corner. */
		right: 5rem;
		bottom: 1rem;
		display: flex;
		align-items: stretch;
		gap: 0.4rem;
		padding: 0.35rem;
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
	}

	.play {
		flex-shrink: 0;
		padding: 0 0.9rem;
		background: rgba(255, 255, 255, 0.08) !important;
	}

	.bar ol {
		display: flex;
		flex: 1;
		gap: 0.25rem;
		min-width: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		overflow-x: auto;
		scrollbar-width: none;
	}

	.bar li {
		flex: 1 0 auto;
	}

	.bar ol button {
		width: 100%;
		height: 100%;
		padding: 0.3rem 0.55rem;
		color: #b9b1a2;
		text-align: left;
	}

	.bar ol button:hover {
		background: rgba(255, 255, 255, 0.06);
	}

	.bar ol button.active {
		background: rgba(30, 122, 70, 0.4);
		color: #f3eee4;
	}

	.bar .y {
		display: block;
		font-family: Iowan Old Style, Palatino, Georgia, serif;
		font-size: 0.95rem;
	}

	.bar .n {
		display: block;
		font-size: 0.68rem;
	}

	.tools {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		gap: 0.15rem;
		padding-left: 0.35rem;
		border-left: 1px solid rgba(255, 255, 255, 0.1);
	}

	.tools button {
		padding: 0.45rem 0.6rem;
	}

	.tools button:hover,
	.tools button[aria-pressed='true'] {
		background: rgba(255, 255, 255, 0.12);
	}

	@media (max-width: 1180px) {
		.bar {
			flex-wrap: wrap;
		}

		.bar ol {
			order: 3;
			flex-basis: 100%;
		}

		.tools {
			margin-left: auto;
			border-left: none;
		}

		.play {
			padding: 0.45rem 0.9rem;
		}

		.tools button {
			padding: 0.45rem 0.6rem;
		}

		.zoom,
		.legend {
			bottom: 9.5rem;
		}
	}

	@media (max-width: 640px) {
		.globe:not(.full) {
			height: 88svh;
		}

		.title {
			right: 1rem;
			width: auto;
			padding: 0.55rem 0.8rem;
		}

		.title .year {
			display: inline;
			font-size: 1.3rem;
		}

		.title strong {
			display: inline;
			margin-left: 0.4rem;
		}

		.title p {
			font-size: 0.78rem;
		}

		.title .twin,
		.title .capital {
			display: none;
		}

		.card {
			top: auto;
			right: 1rem;
			left: 1rem;
			width: auto;
			max-height: 42%;
		}

		.card:not(:has(h3)) {
			display: none;
		}

		.zoom {
			display: none;
		}

		.legend {
			grid-template-columns: 1fr;
		}

		/* Above the site's contents button, which sits in the bottom corner. */
		.bar {
			right: 1rem;
			bottom: 4.6rem;
		}

		.card,
		.legend {
			bottom: 13rem;
		}

		.tools button {
			padding: 0.45rem 0.4rem;
			font-size: 0.7rem;
		}

		.bar ol button {
			padding: 0.3rem 0.45rem;
		}
	}
</style>
