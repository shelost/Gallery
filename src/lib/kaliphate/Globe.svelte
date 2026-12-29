<script>
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { AMERICAN_CAPITAL, CITIES, EUROPE_NAMES, INK, REGION, REGIONS, STAGES, pieceOf } from './story.js';
	import { paint, pick, prepare, shapes } from './paint.js';
	import { GROUPS, tally } from './spheres.js';

	/**
	 * `embed`: the globe set inside another article. No title, timeline, key or stats, the box
	 * sized by its parent, and on touch screens an up-and-down swipe always scrolls the page.
	 */
	let { embed = false } = $props();

	let index = $state(STAGES.length - 2);
	/** @type {string | null} */
	let selected = $state(null);
	/** The piece clicked inside a fragmented region: a European country or a Russian successor state. */
	let place = $state(/** @type {string | null} */ (null));
	let roads = $state(true);
	let labels = $state(true);
	let playing = $state(false);
	let loading = $state(true);
	let full = $state(false);
	/** @type {{ text: string, x: number, y: number } | null} */
	let hover = $state(null);

	const stage = $derived(STAGES[index]);
	const spheres = $derived(tally(stage.fills, Number(stage.year)));
	const world = $derived(spheres.reduce((t, s) => ({ pop: t.pop + s.pop, gdp: t.gdp + s.gdp }), { pop: 0, gdp: 0 }));
	const topGdp = $derived(Math.max(...spheres.map((s) => s.gdp)));

	/** @param {number} m millions of people */
	const people = (m) => (m >= 1000 ? `${(m / 1000).toFixed(2)} bn` : m >= 10 ? `${Math.round(m)} m` : `${m.toFixed(1)} m`);
	/** @param {number} b billions of dollars */
	const money = (b) => (b >= 1000 ? `$${(b / 1000).toFixed(1)} tn` : `$${Math.round(b)} bn`);
	/** @param {number} b billions @param {number} m millions */
	const perHead = (b, m) => {
		const v = b / m;
		return v >= 10 ? `$${Math.round(v)}k` : `$${v.toFixed(1)}k`;
	};
	/** @param {number} k square kilometres */
	const land = (k) => (k >= 1e6 ? `${(k / 1e6).toFixed(1)} m` : `${Math.round(k / 1000)}k`);
	const info = $derived(selected ? REGION[selected] : null);
	const owner = $derived(selected ? stage.fills[selected] : null);
	/** The piece's own name, when a fragmented region was clicked. */
	const piece = $derived(
		!place || !info?.fragments || !owner?.fragments
			? null
			: selected === 'russia'
				? pieceOf(place)
				: (EUROPE_NAMES[/** @type {keyof typeof EUROPE_NAMES} */ (place)] ?? null)
	);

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
	let showStats = $state(false);
	/** Which map: the globe, or a flat map that wraps around sideways. */
	let mode = $state(/** @type {'globe' | 'flat'} */ ('globe'));
	/** @type {(next: 'globe' | 'flat') => void} */
	let setMode = (next) => (mode = next);
	/** The viewport's width without its scrollbar, so the globe never makes the page scroll sideways. */
	let vw = $state(0);

	/** Region names that float over the globe, placed by hand. */
	/**
	 * One big label per sphere, with a line in its own script; the nations inside it get small
	 * ones, shown once you zoom in.
	 */
	const NAMES = [
		{ id: 'north', lon: 106, lat: 45.5, text: 'Koryo', script: '삼한', sphere: true, power: true, crown: true },
		{ id: 'usa', lon: -99, lat: 40, text: 'America', script: 'United States · Estados Unidos', sphere: true, power: true, crown: true },
		{ id: 'turkic', lon: 64, lat: 41, text: 'Turan', script: 'Turan · Тұран · توران', sphere: true },
		{ id: 'china', lon: 103.5, lat: 31.5, text: 'China', script: '中国 · 중국', sphere: true },
		{ id: 'europe', lon: 14, lat: 49, text: 'Europe', script: 'Europa · Europe · Ευρώπη', sphere: true },
		{ id: 'india', lon: 78, lat: 22, text: 'Bharat', script: 'भारत · ভারত · பாரதம்', sphere: true },
		{ id: 'tibet', lon: 91, lat: 33, text: 'Tibet', script: 'བོད་ · 藏', sphere: true, min: 3 },
		{ id: 'arab', lon: 22, lat: 26, text: 'Arab League', script: 'الجامعة العربية', sphere: true },
		{ id: 'asean', lon: 108, lat: 8, text: 'ASEAN', script: 'Đông Nam Á · Asia Tenggara · อาเซียน', sphere: true },
		{ id: 'africa', lon: 22, lat: 2, text: 'African Union', script: 'Umoja wa Afrika · Union africaine', sphere: true },
		{ id: 'latam', lon: -58, lat: -10, text: 'Latin America', script: 'América Latina · Latinoamérica', sphere: true },
		// Nations and provinces inside the spheres.
		{ id: 'japan', lon: 140.5, lat: 38.5, text: 'Japan', script: '日本 · 일본' },
		{ id: 'canada', lon: -106, lat: 59, text: 'Canada', script: 'Canada · Kanata' },
		{ id: 'greenland', lon: -41, lat: 74, text: 'Greenland', script: 'Kalaallit Nunaat' },
		{ id: 'turkey', lon: 35, lat: 39, text: 'Turkey', script: 'Türkiye' },
		{ id: 'iran', lon: 54, lat: 32.5, text: 'Iran', script: 'ایران' },
		{ id: 'khan', lon: 101, lat: 47, text: 'Mongolia', script: 'Монгол Улс · ᠮᠣᠩᠭᠣᠯ' },
		{ id: 'eturk', lon: 84, lat: 41.2, text: 'East Turkestan', script: 'شەرقىي تۈركىستان', min: 3 },
		{ id: 'turkic', lon: 69, lat: 49, text: 'Kazakhstan', script: 'Қазақстан · Qazaqstan' },
		{ id: 'iranic', lon: 66, lat: 33.6, text: 'Afghanistan', script: 'افغانستان · Afğānistān' },
		{ id: 'nanyue', lon: 112.5, lat: 25.6, text: 'Bách Việt', script: '百越 · Bách Việt' },
		{ id: 'yunnan', lon: 101.5, lat: 24.6, text: 'Yunnan', script: '云南 · Vân Nam' },
		{ id: 'pacific', lon: 172, lat: -12, text: 'Pacific Islands', script: 'Moana · Pasifika', sphere: true },
		{ id: 'nepal', lon: 84, lat: 28.4, text: 'Nepal', script: 'नेपाल' },
		{ id: 'russia', lon: 37, lat: 54.6, text: 'Muscovy', script: 'Московия', min: 5 },
		{ id: 'equator', lon: -20, lat: 0.9, text: 'Equator', ocean: true },
		{ id: 'equator', lon: 70, lat: 0.9, text: 'Equator', ocean: true },
		{ id: 'arctic', lon: 150, lat: 84, text: 'Arctic Ocean', ocean: true },
		{ id: 'pacific', lon: -170, lat: 42, text: 'Pacific Ocean', ocean: true }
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
		void place;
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
		showKey = !embed && window.innerWidth > 1100;
		showStats = !embed && window.innerWidth > 1100;
		window.addEventListener('resize', measure);

		(async () => {
			const [THREE, { OrbitControls }, { MapControls }, atlas] = await Promise.all([
				import('three'),
				import('three/examples/jsm/controls/OrbitControls.js'),
				import('three/examples/jsm/controls/MapControls.js'),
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

			// The flat map: three copies of the world side by side, so panning never runs out.
			// One map unit is 90°, so the world is 4 wide and 2 tall.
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
			const map = new MapControls(flatCam, renderer.domElement);
			map.enableRotate = false;
			map.screenSpacePanning = true;
			map.enableDamping = true;
			map.dampingFactor = 0.12;
			map.zoomToCursor = true;
			map.minZoom = 1;
			map.maxZoom = 40;
			map.enabled = false;
			/** At zoom 1 the map fills the height, pole to pole; sideways it wraps, so a narrow screen pans. */
			const frustum = () => {
				const a = mount.clientWidth / Math.max(1, mount.clientHeight);
				const halfH = 1;
				flatCam.left = -halfH * a;
				flatCam.right = halfH * a;
				flatCam.top = halfH;
				flatCam.bottom = -halfH;
				flatCam.updateProjectionMatrix();
			};
			/** Keep the camera over the middle copy and the map's top and bottom in view. */
			const clampFlat = () => {
				const halfH = flatCam.top / flatCam.zoom;
				const room = Math.max(0, 1 - halfH);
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
			const flatZoomFor = (/** @type {number} */ dist) => Math.max(1, Math.min(map.maxZoom, 6 / dist));
			/** Where the middle of the screen is, in degrees, in whichever map is showing. */
			const centre = () => {
				if (mode === 'flat') {
					let lon = map.target.x * 90;
					if (lon > 180) lon -= 360;
					if (lon < -180) lon += 360;
					return { lon, lat: map.target.y * 90 };
				}
				const p = camera.position.clone().normalize();
				return {
					lon: (Math.atan2(-p.z, p.x) * 180) / Math.PI,
					lat: (Math.asin(p.y) * 180) / Math.PI
				};
			};

			const controls = new OrbitControls(camera, renderer.domElement);
			controls.enableDamping = true;
			controls.dampingFactor = 0.08;
			controls.enablePan = false;
			controls.minDistance = 1.12;
			controls.maxDistance = 8;
			controls.zoomSpeed = 0.7;
			controls.enableZoom = false;
			// The controls set `touch-action: none`. The globe always sits in an article, and on a
			// phone it fills most of the screen, so let a vertical swipe scroll the page instead;
			// sideways still turns the globe, and two fingers zoom.
			renderer.domElement.style.touchAction = 'pan-y';
			const unroot = $effect.root(() => {
				$effect(() => {
					const zoomable = engaged || full || touch;
					controls.enableZoom = zoomable;
					map.enableZoom = zoomable;
					controls.enabled = mode === 'globe';
					map.enabled = mode === 'flat';
				});
			});
			zoom = (factor) => {
				flight = null;
				if (mode === 'flat') {
					flatCam.zoom = Math.max(map.minZoom, Math.min(map.maxZoom, flatCam.zoom / factor));
					flatCam.updateProjectionMatrix();
					return;
				}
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
			/** @type {{ x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, start: number } | null} */
			let glide2d = null;
			fly = ([lon, lat, near]) => {
				const dist = fit(near);
				if (mode === 'flat') {
					let x = lon / 90;
					while (x - map.target.x > 2) x -= 4;
					while (x - map.target.x < -2) x += 4;
					glide2d = {
						x0: map.target.x,
						y0: map.target.y,
						x1: x,
						y1: lat / 90,
						z0: flatCam.zoom,
						z1: flatZoomFor(dist),
						start: prefersReducedMotion.current ? -1e9 : performance.now()
					};
					return;
				}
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
			map.addEventListener('start', () => (glide2d = null));

			setMode = (next) => {
				if (next === mode) return;
				const here = centre();
				const dist = mode === 'globe' ? camera.position.length() : 6 / flatCam.zoom;
				mode = next;
				flight = null;
				glide2d = null;
				if (next === 'flat') {
					frustum();
					map.target.set(here.lon / 90, here.lat / 90, 0);
					flatCam.position.set(here.lon / 90, here.lat / 90, 5);
					flatCam.zoom = flatZoomFor(dist);
					flatCam.updateProjectionMatrix();
				} else {
					camera.position.copy(vec(here.lon, here.lat, Math.max(controls.minDistance, Math.min(controls.maxDistance, dist))));
				}
				hover = null;
			};

			repaint = () => {
				paint(ctx, s, STAGES[index], index, { selected, place, roads });
				texture.needsUpdate = true;
			};
			repaint();

			// Labels: one element per city and region name, moved every frame.
			/** @type {{ el: HTMLElement, city?: any, span?: any, lon: number, lat: number, p: any, kind: string, from: number, id?: string, big?: boolean, top?: boolean, min?: number }[]} */
			const tags = [];
			for (const city of CITIES) {
				const el = document.createElement('div');
				el.className = `tag city${city.star ? ' star' : ''}${city.pole ? ' pole' : ''}${city.capital ? ' capital' : ''}${city.side ? ` ${city.side}` : ''}`;
				el.innerHTML = `<i></i><span>${city.name}</span>`;
				el.title = city.note;
				const span = /** @type {HTMLElement} */ (el.querySelector('span'));
				overlay.appendChild(el);
				tags.push({ el, lon: city.lon, lat: city.lat, p: vec(city.lon, city.lat, 1.001), kind: 'city', from: city.from ?? 0, big: city.big || city.star, top: city.top || city.star, city, span });
			}
			for (const name of NAMES) {
				const el = document.createElement('div');
				el.className = `tag name${name.ocean ? ' ocean' : name.sphere ? ' sphere' : ' nation'}${name.power ? ' power' : ''}${name.crown ? ' crown' : ''}`;
				const text = document.createElement('span');
				text.textContent = name.text;
				el.appendChild(text);
				if (name.script) {
					const script = document.createElement('small');
					script.textContent = name.script;
					el.appendChild(script);
				}
				overlay.appendChild(el);
				tags.push({ el, lon: name.lon, lat: name.lat, p: vec(name.lon, name.lat, 1.001), kind: 'name', from: name.min ?? 0, id: name.id, nation: !name.sphere && !name.ocean });
			}

			const ray = new THREE.Raycaster();
			const ndc = new THREE.Vector2();
			/** @param {PointerEvent} e */
			const locate = (e) => {
				const box = renderer.domElement.getBoundingClientRect();
				ndc.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1);
				if (mode === 'flat') {
					ray.setFromCamera(ndc, flatCam);
					const flatHit = ray.intersectObjects(copies)[0];
					if (!flatHit?.uv) return null;
					return pick(world, STAGES[index], flatHit.uv.x * 360 - 180, flatHit.uv.y * 180 - 90);
				}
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
				const same = found?.region === selected && (!REGION[selected ?? '']?.fragments || found?.place === place);
				selected = found?.region && !same ? found.region : null;
				place = selected ? (found?.place ?? null) : null;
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
				frustum();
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
				const flat = mode === 'flat';
				if (flat && glide2d) {
					const raw = Math.min(1, (performance.now() - glide2d.start) / 1400);
					const t = glide(raw);
					const x = glide2d.x0 + (glide2d.x1 - glide2d.x0) * t;
					const y = glide2d.y0 + (glide2d.y1 - glide2d.y0) * t;
					map.target.set(x, y, 0);
					flatCam.position.set(x, y, 5);
					flatCam.zoom = glide2d.z0 + (glide2d.z1 - glide2d.z0) * t;
					flatCam.updateProjectionMatrix();
					if (raw >= 1) glide2d = null;
				}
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
					// Lands Koryo has swallowed lose their own names: it is one blue mass.
					if (show && tag.kind === 'name' && tag.id && tag.id !== 'north' && tag.id !== 'japan' && !REGION[tag.id]?.kaliphate && STAGES[index].fills[tag.id]?.color === INK.blue) show = false;
					// Partitioned Tibet keeps no label of its own.
					if (show && tag.id === 'tibet' && STAGES[index].fills.tibet?.color !== INK.tibet) show = false;
					if (show && tag.kind === 'city' && !tag.top) show = tag.big ? dist < 3.6 : dist < 2.4;
					if (show && tag.nation) show = dist < 3.4;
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
						if (facing < 0.08) show = false;
						else {
							v.copy(tag.p).project(camera);
							const x = (v.x * 0.5 + 0.5) * w;
							const y = (-v.y * 0.5 + 0.5) * h;
							tag.el.style.transform = `translate(${x}px, ${y}px)`;
							tag.el.style.opacity = String(Math.min(1, (facing - 0.08) * 6));
						}
					}
					if (show && tag.city?.ko) {
						// Koryo cities take Korean names once they are taken.
						const korean = index >= (tag.city.koFrom ?? 0);
						const text = korean ? tag.city.ko : tag.city.name;
						if (tag.span.textContent !== text) {
							tag.span.textContent = text;
							tag.el.title = korean ? `${tag.city.name}. ${tag.city.note}` : tag.city.note;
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

<figure class="globe" class:full class:embed bind:this={figure} style:--vw={vw ? `${vw}px` : '100vw'}>
	<div class="mount" bind:this={mount}></div>
	<div class="overlay" bind:this={overlay}></div>
	{#if loading}<p class="loading">Drawing the world…</p>{/if}
	{#if hover}
		<div class="hover" style:transform="translate({hover.x + 14}px, {hover.y + 14}px)">{hover.text}</div>
	{/if}

	{#if !embed}
	<header class="title panel">
		<span class="year">{stage.year}</span>
		<strong>{stage.name}</strong>
		<p>{stage.line}</p>
		<p class="twin">{stage.twin}</p>
		<p class="capital">{#if stage.capital}Koryo capital: {stage.capital}{" · "}{/if}American capital: {AMERICAN_CAPITAL}</p>
	</header>
	{/if}

	<aside class="card panel" aria-live="polite">
		{#if info}
			<button type="button" class="close" aria-label="Close" onclick={() => ((selected = null), (place = null))}>×</button>
			<span class="swatch" style:background={owner ? owner.color : INK.land}></span>
			{#if piece}<p class="piece">{piece}, one of</p>{/if}
			<h3>{info.name}</h3>
			<p class="real">{info.real}</p>
			<dl>
				<dt>Twin</dt>
				<dd>{info.twin}</dd>
				{#if info.seat}<dt>Seat</dt><dd>{info.seat}</dd>{/if}
				{#if info.joined}
					<dt>Joined</dt>
					<dd>{owner && (info.kaliphate || owner.color === INK.blue) ? info.joined : `${info.joined} (not yet)`}</dd>
				{/if}
			</dl>
			<p>{info.text}</p>
		{:else}
			<p class="hint">
				{mode === 'flat' ? 'Drag to move the map.' : 'Drag to turn the globe.'} Click a territory to read its entry. {full ? 'Scroll' : `Click the ${mode === 'flat' ? 'map' : 'globe'}, then scroll`} or pinch to zoom.
			</p>
		{/if}
	</aside>

	<div class="zoom panel">
		<button type="button" aria-label="Zoom in" onclick={() => zoom(0.8)}>+</button>
		<button type="button" aria-label="Zoom out" onclick={() => zoom(1.25)}>−</button>
	</div>

	{#if showKey}
		<ul class="legend panel">
			<li class="head">America vs Koryo</li>
			<li><i style:background={INK.blue}></i>Koryo and Japan</li>
			<li><i style:background={INK.emirate}></i>Northern Emirate, after 2079</li>
			<li><i style:background={INK.red}></i>America, Canada, Greenland, Cuba</li>
			<li><i style:background="#c49aa0"></i>American clients: Australia, the Pacific</li>
			<li class="head">Everyone else</li>
			<li><i style:background={INK.gold}></i>China</li>
			<li><i class="shades e"></i>Europe, Russia included, country by country</li>
			<li><i style:background={INK.turan}></i>Turan: Turks, Mongols, and Iranians</li>
			<li><i style:background={INK.india}></i>Bharat</li>
			<li><i class="hatch"></i>Nepal, between Bharat and Tibet</li>
			<li><i style:background={INK.arab}></i>Arab League</li>
			<li><i style:background={INK.asean}></i>ASEAN</li>
			<li><i style:background={INK.africa}></i>African Union</li>
			<li><i style:background={INK.latam}></i>Latin America</li>
			<li><i style:background={INK.tibet}></i>Tibet, until the partition of 2070</li>
			<li><i class="dash k"></i>Koryo roads</li>
			<li><i class="dash a"></i>American roads</li>
		</ul>
	{/if}

	{#if showStats}
		<section class="stats panel" aria-label="The spheres in {stage.year}">
			<h4>The spheres in {stage.year}</h4>
			<table>
				<thead>
					<tr>
						<th scope="col">Sphere</th>
						<th scope="col">People</th>
						<th scope="col">GDP</th>
						<th scope="col">Per head</th>
						<th scope="col">km²</th>
						<th scope="col">Ancestry</th>
					</tr>
				</thead>
				<tbody>
					{#each spheres as s (s.key)}
						<tr class:power={s.key === 'kaliphate' || s.key === 'america'}>
							<th scope="row">
								<i class:hatch={s.hatch} style:background={s.hatch ? undefined : s.color}></i>{s.name}
							</th>
							<td>{people(s.pop)}<small>{Math.round((s.pop / world.pop) * 100)}%</small></td>
							<td class="gdp">
								<span class="fill" style:width="{(s.gdp / topGdp) * 100}%" style:background={s.hatch ? INK.tibet : s.color}></span>
								<span class="v">{money(s.gdp)}<small>{Math.round((s.gdp / world.gdp) * 100)}%</small></span>
							</td>
							<td>{perHead(s.gdp, s.pop)}</td>
							<td>{land(s.area)}</td>
							<td class="ancestry" title={GROUPS.filter((g) => (s.ancestry[g.key] ?? 0) >= 0.005)
								.map((g) => `${g.name} ${Math.round(s.ancestry[g.key] * 100)}%`)
								.join(', ')}>
								<span class="stack">
									{#each GROUPS as g (g.key)}
										{#if (s.ancestry[g.key] ?? 0) > 0.002}
											<span style:width="{s.ancestry[g.key] * 100}%" style:background={g.color}></span>
										{/if}
									{/each}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
			<ul class="groups">
				{#each GROUPS as g (g.key)}
					<li><i style:background={g.color}></i>{g.name}</li>
				{/each}
			</ul>
			<p class="note">Ancestry in broad census-style groups, shifting with each country’s immigration. People projected to {stage.year} from today’s birth rates and migration, after the UN’s medium path: East Asia, Russia, and most of Europe shrink, Africa and South Asia grow, and immigrant countries like America, Canada, Australia, and the Gulf keep growing. Output per head grows 1% a year at the frontier and faster the further behind a country starts, the way Japan, Korea, and China caught up, with 0.8% a year more for land Koryo holds after unification. Dollars are 2019 dollars. Totalled by who holds each country and province in {stage.year}.</p>
		</section>
	{/if}

	{#if !embed}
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
			<span class="modes" role="group" aria-label="Map">
				<button type="button" aria-pressed={mode === 'globe'} onclick={() => setMode('globe')}>Globe</button>
				<button type="button" aria-pressed={mode === 'flat'} onclick={() => setMode('flat')}>2D map</button>
			</span>
			<button type="button" aria-pressed={showKey} onclick={() => (showKey = !showKey)}>Key</button>
			<button type="button" aria-pressed={showStats} onclick={() => (showStats = !showStats)}>Stats</button>
			<button type="button" aria-pressed={roads} onclick={() => (roads = !roads)}>Roads</button>
			<button type="button" aria-pressed={labels} onclick={() => (labels = !labels)}>Labels</button>
			<button type="button" onclick={() => fly(stage.view)}>Recenter</button>
			<button type="button" onclick={toggleFull}>{full ? 'Exit' : 'Full screen'}</button>
		</div>
	</div>
	{/if}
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
		background: #163a7a;
	}

	.overlay :global(.city.a i) {
		background: #8e1028;
	}

	/* Capitals glow, and the two great capitals glow brightest. */
	.overlay :global(.city.capital) {
		font-size: 0.8rem;
		font-weight: 700;
	}
	.overlay :global(.city.capital i) {
		width: 0.62rem;
		height: 0.62rem;
		background: #f7d774;
		border: 2px solid #1f1a14;
		box-shadow:
			0 0 0 2px rgba(247, 215, 116, 0.55),
			0 0 10px 4px rgba(255, 214, 102, 0.85),
			0 0 22px 8px rgba(255, 196, 64, 0.45);
		animation: capital-glow 2.4s ease-in-out infinite;
	}
	.overlay :global(.city.capital.k i) {
		border-color: #163a7a;
	}
	.overlay :global(.city.capital.a i) {
		border-color: #8e1028;
	}
	@keyframes capital-glow {
		50% {
			box-shadow:
				0 0 0 3px rgba(247, 215, 116, 0.35),
				0 0 14px 6px rgba(255, 214, 102, 0.95),
				0 0 30px 12px rgba(255, 196, 64, 0.35);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.overlay :global(.city.capital i) {
			animation: none;
		}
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
		letter-spacing: 0.03em;
		text-transform: uppercase;
		color: rgba(25, 20, 14, 0.82);
		text-shadow: 0 0 4px rgba(244, 236, 221, 0.9);
		display: flex;
		flex-direction: column;
		align-items: center;
		line-height: 1.1;
	}

	.overlay :global(.name small) {
		font-family: system-ui, sans-serif;
		font-size: 0.72em;
		font-style: normal;
		font-weight: 500;
		letter-spacing: 0;
		text-transform: none;
		opacity: 0.85;
	}

	.overlay :global(.name.nation) {
		font-size: 0.62rem;
		color: rgba(25, 20, 14, 0.7);
	}

	.overlay :global(.name.power) {
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: 0.04em;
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
		color: rgba(40, 85, 135, 0.75);
		text-shadow: none;
		letter-spacing: 0.12em;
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

	.stats {
		right: 3.9rem;
		bottom: 6.5rem;
		width: min(29.5rem, calc(50% - 5rem));
		max-height: calc(100% - 20rem);
		overflow: auto;
		overscroll-behavior: contain;
		padding: 0.6rem 0.8rem 0.5rem;
		font-size: 0.7rem;
		line-height: 1.3;
		color: #cfc7b8;
	}

	.stats h4 {
		margin: 0 0 0.35rem;
		color: #8f887b;
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	/* Doubled class: outranks the article's table styles. */
	.stats.stats table {
		display: table;
		width: 100%;
		min-width: 0;
		font-size: inherit;
		line-height: inherit;
		margin: 0;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}

	.stats.stats th,
	.stats.stats td {
		padding: 0.14rem 0.22rem;
		border: none;
		background: none;
		text-align: right;
		white-space: nowrap;
		font-family: inherit;
		font-size: inherit;
		line-height: inherit;
		letter-spacing: normal;
		text-transform: none;
	}

	.stats.stats thead th {
		color: #8f887b;
		font-weight: 500;
	}

	.stats.stats th:first-child {
		padding-left: 0;
		text-align: left;
	}

	.stats tbody th {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-weight: 500;
		color: #e8e0d0;
	}

	.stats tr.power th,
	.stats tr.power td {
		color: #fff7e0;
		font-weight: 650;
	}

	.stats tbody i {
		flex-shrink: 0;
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 2px;
	}

	.stats tbody i.hatch {
		background: repeating-linear-gradient(-45deg, #c06a1c 0 2px, #fbfaf4 2px 5px);
	}

	.stats td small {
		display: inline-block;
		min-width: 2.1em;
		margin-left: 0.3rem;
		color: #8f887b;
		font-size: 0.62rem;
	}

	.stats.stats td.gdp {
		position: relative;
		min-width: 5.6rem;
	}

	.stats .fill {
		position: absolute;
		left: 0.3rem;
		top: 50%;
		height: 0.5rem;
		translate: 0 -50%;
		border-radius: 2px;
		opacity: 0.38;
	}

	.stats .v {
		position: relative;
	}

	.stats.stats td.ancestry {
		width: 4.5rem;
		min-width: 3.5rem;
	}

	.stats .stack {
		display: flex;
		width: 100%;
		height: 0.55rem;
		overflow: hidden;
		border-radius: 2px;
	}

	.stats .stack span {
		height: 100%;
	}

	/* Doubled class: outranks the article's list spacing. */
	.stats.stats .groups {
		display: flex;
		flex-wrap: wrap;
		gap: 0.15rem 0.7rem;
		margin: 0.45rem 0 0;
		padding: 0;
		list-style: none;
	}

	.stats.stats .groups li {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		margin: 0;
		padding: 0;
		font-size: 0.62rem;
	}

	.stats.stats .groups li::before {
		content: none;
	}

	.stats .groups i {
		width: 0.55rem;
		height: 0.55rem;
		border-radius: 2px;
	}

	.stats .note {
		margin: 0.4rem 0 0;
		color: #8f887b;
		font-size: 0.62rem;
		line-height: 1.35;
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

	.legend i.shades.r {
		background: linear-gradient(90deg, #b48f9c 0 33%, #c3a0a0 33% 66%, #a88a9f 66%);
	}

	.legend i.shades.e {
		background: linear-gradient(90deg, #d9a3b0 0 33%, #e4b2a8 33% 66%, #cf9cb6 66%);
	}

	.card .piece {
		margin: 0;
		font-size: 0.78rem;
		opacity: 0.7;
	}

	.overlay :global(.name.crown) {
		font-size: 1.2rem;
		letter-spacing: 0.05em;
		color: #fff7e0;
		text-shadow: 0 0 6px rgba(0, 0, 0, 0.85), 0 0 14px rgba(0, 0, 0, 0.6);
	}

	.legend i.hatch {
		background: repeating-linear-gradient(-45deg, #c06a1c 0 2px, #fbfaf4 2px 5px);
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
		color: #5b8de0;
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
		background: rgba(43, 95, 194, 0.4);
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

	.modes {
		display: flex;
		margin-right: 0.35rem;
		padding: 0.15rem;
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.06);
	}

	.modes button[aria-pressed='true'] {
		background: #2b5fc2;
		color: #fff;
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
		.legend,
		.stats {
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

		.stats {
			right: 1rem;
			left: 1rem;
			width: auto;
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

	/* Set inside another article: the parent sizes the box. */
	.globe.globe.embed {
		width: 100%;
		height: 100%;
		margin: 0;
		border-radius: 10px;
	}

	.embed .zoom {
		bottom: 1rem;
	}

	.embed .card {
		top: auto;
		bottom: 1rem;
		max-height: calc(100% - 2rem);
		overscroll-behavior: auto;
	}

	/* The caption under the globe gives the hint; the card opens only for an entry. */
	.embed .card:not(:has(h3)) {
		display: none;
	}

	@media (max-width: 640px) {
		.globe.globe.embed {
			height: 100%;
		}

		.embed .zoom {
			display: flex;
		}

		.embed .card {
			right: 4.2rem;
			left: 0.75rem;
			bottom: 0.75rem;
			max-height: 55%;
		}
	}
</style>
