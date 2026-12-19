// The Sistine hall: a plain three.js viewer for /sistine. Loads the chapel
// model (static/sistine/chapel.glb) and the fresco photographs, and lets a
// visitor stand inside, look around, pick a fresco, step through the three
// eras and filter by cycle or artist. No Svelte here: Hall.svelte drives it.
//
// Model contract (scripts/blender/sistine.py): glTF, Y up, metres, origin at
// floor centre. Nodes `shell`, `floor`, `screen`, `cantoria`, `glass` keep
// their own materials; `vault` is the whole vault surface (UV = the unrolled
// vault) and wears one whole-ceiling photograph; `fresco:<id>` is one mesh
// per catalogue record. Vault, spandrel and pendentive records share the
// ceiling photograph (their UVs are the vault's); walls and lunettes carry
// their own image, UV 0..1. If the model is missing, a plain room is drawn
// from the catalogue so the page still works.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { inEra } from './frescoes.js';
import {
	ROOM,
	clampToRoom,
	eraFor,
	visibleIds,
	vaultHeightAt,
	vaultPoint,
	surfacePoint,
	surfaceCentre,
	lookAngles,
	angleDelta
} from './hallMath.js';

export {
	ROOM,
	clampToRoom,
	eraFor,
	visibleIds,
	vaultHeightAt,
	HALF_WIDTH,
	HALF_LENGTH,
	SPRINGING,
	CROWN
} from './hallMath.js';

const VAULT_KINDS = new Set(['vault', 'spandrel', 'pendentive']);

// Look
const PLASTER = new THREE.Color(0xd8ccb6);
const BACKGROUND = 0x15110d;
const BASE = 0.94; // a fresco at rest
const LIT = 1.12; // the picked fresco
const DIM = 0.25; // everything else while one is picked
const FILTER_DIM = 0.22; // frescoes the filter leaves out
const ARCH_FOCUS = 0.38; // architecture light while one is picked
const ARCH_FILTER = 0.8;
const HEMI = 1.35;
const SUN = 1.1;
const SPOT = 110;

// Motion
const FOCUS_MS = 1200;
const FADE_S = 0.8;
const EASE_RATE = 7; // per second, for colour multipliers and lights
const WALK = 3.2; // m/s
const RUN = 6.5;
const TURN = 1.6; // rad/s, arrow keys
const LOOK = 0.0042; // rad per pixel of drag
const DRAG_PX = 6; // more than this is a look, not a click
const PITCH_MIN = -1.1;
const PITCH_MAX = Math.PI / 2 - 0.001; // straight up, for the ceiling

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Whether this browser can draw WebGL at all. */
export function webglAvailable() {
	if (typeof document === 'undefined') return false;
	try {
		const c = document.createElement('canvas');
		return !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl');
	} catch {
		return false;
	}
}

/**
 * Create the hall on a canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {{ frescoes: any[], base?: string, era?: number, model?: string,
 *   onProgress?: (fraction: number) => void, onReady?: (info: { model: boolean }) => void }} options
 */
export function createHall(canvas, options) {
	const { frescoes, base = '', onProgress, onReady } = options;
	const modelUrl = options.model ?? `${base}/sistine/chapel.glb`;
	const byId = new Map(frescoes.map((f) => [f.id, f]));

	let era = options.era ?? 1541;
	let filter = { artist: null, cycle: null };
	let focusedId = null;
	let disposed = false;

	const listeners = { pick: [], hover: [], focus: [], era: [] };
	const emit = (name, value) => listeners[name].forEach((fn) => fn(value));
	const on = (name) => (fn) => {
		listeners[name].push(fn);
		return () => (listeners[name] = listeners[name].filter((g) => g !== fn));
	};

	const motionQuery =
		typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
	const reduced = () => !!motionQuery?.matches;

	// --- Renderer, scene, camera --------------------------------------------

	const renderer = new THREE.WebGLRenderer({
		canvas,
		antialias: true,
		powerPreference: 'high-performance'
	});
	renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(BACKGROUND);

	const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 140);
	camera.rotation.order = 'YXZ';

	// Soft warm ambient, plus daylight falling from the high windows on both
	// long walls (stronger from the south, as in Rome).
	const hemi = new THREE.HemisphereLight(0xfff1dc, 0x9c8366, HEMI);
	const sunSouth = new THREE.DirectionalLight(0xfff3df, SUN);
	sunSouth.position.set(-14, 26, 6);
	const sunNorth = new THREE.DirectionalLight(0xe9eeff, SUN * 0.45);
	sunNorth.position.set(14, 24, -8);
	const spot = new THREE.SpotLight(0xfff0d8, 0, 0, 0.38, 0.85, 2);
	scene.add(hemi, sunSouth, sunNorth, spot, spot.target);

	// --- Visitor -------------------------------------------------------------

	const pos = { x: 0, y: ROOM.eye, z: 15.5 };
	let yaw = 0; // 0 faces the altar (-z)
	let pitch = 0.2;
	let dolly = 0; // metres still to travel from wheel or pinch
	let flight = null;
	const keys = new Set();

	function applyCamera() {
		const p = clampToRoom(pos);
		pos.x = p.x;
		pos.y = p.y;
		pos.z = p.z;
		camera.position.set(pos.x, pos.y, pos.z);
		camera.rotation.set(pitch, yaw, 0);
	}

	// --- Pieces: one per catalogue record, plus the vault itself --------------

	/** @type {Map<string, any>} */
	const pieces = new Map();
	const vaultPiece = makePiece('__vault', null, true);
	const ceiling = { tex: null, full: false, loading: false };
	const textures = new Set();
	const arch = { mul: 1, target: 1 };

	function makePiece(id, f, shared) {
		return {
			id,
			f,
			shared, // wears the whole-ceiling photograph
			meshes: [],
			mats: [],
			opacity: 1,
			mul: BASE,
			present: true,
			tex: null,
			full: false,
			loading: false,
			sphere: new THREE.Sphere(),
			centre: null
		};
	}

	function frescoMaterial(piece, order = 0) {
		const mat = new THREE.MeshStandardMaterial({
			color: PLASTER.clone(),
			roughness: 1,
			metalness: 0,
			side: THREE.DoubleSide
		});
		if (order) {
			// draw over the vault surface it sits on
			mat.polygonOffset = true;
			mat.polygonOffsetFactor = -order;
			mat.polygonOffsetUnits = -2 * order;
		}
		piece.mats.push(mat);
		return mat;
	}

	function drawOrder(f) {
		if (!f || !VAULT_KINDS.has(f.surface.kind)) return 0;
		if (f.frames) return 1; // ignudi under the scene they frame
		if (f.cycle === 'lost') return 1; // the starry vault
		return 2;
	}

	function adopt(piece, mesh) {
		mesh.userData.pieceId = piece.id;
		const old = mesh.material;
		mesh.material = frescoMaterial(piece, drawOrder(piece.f));
		disposeMaterial(old);
		piece.meshes.push(mesh);
	}

	function finishPieces() {
		scene.updateMatrixWorld(true);
		for (const piece of [vaultPiece, ...pieces.values()]) {
			const box = new THREE.Box3();
			for (const m of piece.meshes) box.expandByObject(m);
			if (!box.isEmpty()) {
				box.getBoundingSphere(piece.sphere);
				piece.centre = box.getCenter(new THREE.Vector3());
			}
		}
	}

	// --- Loading -------------------------------------------------------------

	const progress = { model: 0, done: 0, total: 1 };
	function reportProgress() {
		const f = 0.55 * progress.model + 0.45 * (progress.done / Math.max(1, progress.total));
		onProgress?.(Math.min(1, f));
	}

	const texLoader = new THREE.TextureLoader();
	function loadTexture(url) {
		return new Promise((resolve) => {
			texLoader.load(
				url,
				(tex) => {
					if (disposed) {
						tex.dispose();
						return resolve(null);
					}
					tex.flipY = false;
					tex.colorSpace = THREE.SRGBColorSpace;
					tex.anisotropy = maxAniso;
					tex.needsUpdate = true;
					textures.add(tex);
					resolve(tex);
				},
				undefined,
				() => resolve(null) // a missing photograph leaves plaster
			);
		});
	}

	function setPieceTexture(piece, tex) {
		if (!tex) return;
		const old = piece.tex;
		piece.tex = tex;
		if (old && old !== tex) {
			old.dispose();
			textures.delete(old);
		}
		applyLook(piece, true);
	}

	function setCeilingTexture(tex) {
		if (!tex) return;
		const old = ceiling.tex;
		ceiling.tex = tex;
		if (old && old !== tex) {
			old.dispose();
			textures.delete(old);
		}
		for (const p of [vaultPiece, ...pieces.values()]) if (p.shared) applyLook(p, true);
	}

	const frescoUrl = (id, lo) => `${base}/sistine/frescoes/${lo ? 'lo/' : ''}${id}.webp`;
	const ceilingUrl = (lo) => `${base}/sistine/${lo ? 'lo/' : ''}ceiling.webp`;

	async function loadLowTextures() {
		const own = [...pieces.values()].filter((p) => !p.shared);
		progress.total = own.length + 1;
		progress.done = 0;
		reportProgress();
		const tick = () => {
			progress.done += 1;
			reportProgress();
			invalidate();
		};
		const jobs = own.map((p) =>
			loadTexture(frescoUrl(p.id, true)).then((tex) => {
				if (!p.tex) setPieceTexture(p, tex);
				tick();
			})
		);
		jobs.push(
			loadTexture(ceilingUrl(true)).then((tex) => {
				if (!ceiling.tex) setCeilingTexture(tex);
				tick();
			})
		);
		await Promise.all(jobs);
	}

	// Full-resolution photographs for what is in view, a few at a time.
	const frustum = new THREE.Frustum();
	const projView = new THREE.Matrix4();
	let upgrading = 0;
	let upgradeTimer = 0;
	function scheduleUpgrades() {
		clearTimeout(upgradeTimer);
		upgradeTimer = setTimeout(runUpgrades, 280);
	}
	function runUpgrades() {
		if (disposed || !ready) return;
		camera.updateMatrixWorld();
		projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
		frustum.setFromProjectionMatrix(projView);
		const wanted = [];
		let ceilingWanted = false;
		for (const p of [vaultPiece, ...pieces.values()]) {
			if (!p.present || p.opacity < 0.5 || !p.meshes.length) continue;
			if (!frustum.intersectsSphere(p.sphere)) continue;
			if (p.shared) ceilingWanted = true;
			else if (!p.full && !p.loading) wanted.push(p);
		}
		if (ceilingWanted && !ceiling.full && !ceiling.loading) {
			ceiling.loading = true;
			upgrading += 1;
			loadTexture(ceilingUrl(false)).then((tex) => {
				upgrading -= 1;
				ceiling.loading = false;
				ceiling.full = true; // even on failure: do not retry
				setCeilingTexture(tex);
				invalidate();
				scheduleUpgrades();
			});
		}
		// nearest first
		wanted.sort(
			(a, b) => a.sphere.center.distanceTo(camera.position) - b.sphere.center.distanceTo(camera.position)
		);
		for (const p of wanted) {
			if (upgrading >= 3) break;
			p.loading = true;
			upgrading += 1;
			loadTexture(frescoUrl(p.id, false)).then((tex) => {
				upgrading -= 1;
				p.loading = false;
				p.full = true;
				setPieceTexture(p, tex);
				invalidate();
				scheduleUpgrades();
			});
		}
	}

	let ready = false;
	let usedModel = false;

	function indexModel(root) {
		const lights = [];
		root.traverse((obj) => {
			if (obj.isLight) lights.push(obj);
			const name = obj.userData?.name ?? obj.name ?? '';
			let id = null;
			if (name.startsWith('fresco:')) id = name.slice(7);
			else if (obj.name?.startsWith('fresco') && byId.has(obj.name.slice(6))) id = obj.name.slice(6);
			if (id && byId.has(id)) obj.userData.frescoId = id;
			if (name === 'vault') obj.userData.isVault = true;
		});
		// Lighting is ours: drop any lights exported with the model.
		for (const l of lights) l.parent?.remove(l);
		root.traverse((obj) => {
			if (!obj.isMesh) return;
			let a = obj;
			while (a && a !== root && !a.userData.frescoId && !a.userData.isVault) a = a.parent;
			if (a?.userData.frescoId) adopt(pieceFor(a.userData.frescoId), obj);
			else if (a?.userData.isVault) adopt(vaultPiece, obj);
		});
	}

	function pieceFor(id) {
		let p = pieces.get(id);
		if (!p) {
			const f = byId.get(id);
			const shared = VAULT_KINDS.has(f.surface.kind) && f.cycle !== 'lost';
			p = makePiece(id, f, shared);
			pieces.set(id, p);
		}
		return p;
	}

	// The fallback room, from the catalogue, when the model cannot be loaded.
	function buildFallback() {
		const root = new THREE.Group();
		root.name = 'fallback';
		const plaster = new THREE.MeshStandardMaterial({
			color: 0xcfc2aa,
			roughness: 0.95,
			side: THREE.DoubleSide
		});
		const floorMat = new THREE.MeshStandardMaterial({ color: 0x7d6c58, roughness: 0.8 });
		const W = ROOM.halfWidth;
		const L = ROOM.halfLength;

		const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 2 * L), floorMat);
		floor.rotation.x = -Math.PI / 2;
		root.add(floor);

		for (const side of [-1, 1]) {
			const wall = new THREE.Mesh(new THREE.PlaneGeometry(2 * L, ROOM.springing), plaster);
			wall.position.set(side * W, ROOM.springing / 2, 0);
			wall.rotation.y = -side * (Math.PI / 2);
			root.add(wall);

			const shape = new THREE.Shape();
			shape.moveTo(-W, 0);
			shape.lineTo(W, 0);
			shape.lineTo(W, ROOM.springing);
			for (let i = 1; i <= 32; i++) {
				const x = W - (2 * W * i) / 32;
				shape.lineTo(x, vaultHeightAt(x));
			}
			shape.closePath();
			const end = new THREE.Mesh(new THREE.ShapeGeometry(shape), plaster);
			end.position.z = side * L;
			root.add(end);
		}

		const vault = new THREE.Mesh(
			gridGeometry(48, 64, (s, t) => {
				const p = vaultPoint(s, t, 0);
				return [p.x, p.y, p.z, s, t];
			}),
			plaster
		);
		root.add(vault);
		adopt(vaultPiece, vault);

		for (const f of frescoes) {
			const piece = pieceFor(f.id);
			const isVault = VAULT_KINDS.has(f.surface.kind);
			const inset = isVault ? 0.02 + 0.015 * drawOrder(f) : 0.03;
			const geo = gridGeometry(isVault ? 10 : 1, isVault ? 10 : 1, (s, t) => {
				const p = surfacePoint(f.surface, s, t, inset);
				if (piece.shared) {
					const { u0, u1, v0, v1 } = f.surface;
					return [p.x, p.y, p.z, u0 + s * (u1 - u0), v0 + t * (v1 - v0)];
				}
				return [p.x, p.y, p.z, s, t];
			});
			const mesh = new THREE.Mesh(geo);
			root.add(mesh);
			adopt(piece, mesh);
		}
		return root;
	}

	function gridGeometry(ns, nt, at) {
		const verts = [];
		const uvs = [];
		const index = [];
		for (let j = 0; j <= nt; j++) {
			for (let i = 0; i <= ns; i++) {
				const [x, y, z, u, v] = at(i / ns, j / nt);
				verts.push(x, y, z);
				uvs.push(u, v);
			}
		}
		for (let j = 0; j < nt; j++) {
			for (let i = 0; i < ns; i++) {
				const a = j * (ns + 1) + i;
				const b = a + 1;
				const c = a + ns + 1;
				const d = c + 1;
				index.push(a, c, b, b, c, d);
			}
		}
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
		geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
		geo.setIndex(index);
		geo.computeVertexNormals();
		return geo;
	}

	const gltfLoader = new GLTFLoader();
	gltfLoader.load(
		modelUrl,
		(gltf) => {
			if (disposed) return disposeObject(gltf.scene);
			usedModel = true;
			scene.add(gltf.scene);
			indexModel(gltf.scene);
			// records the model has no surface for still get one
			const missing = frescoes.filter((f) => !pieces.has(f.id));
			if (missing.length) console.warn('[sistine] no mesh in chapel.glb for', missing.map((f) => f.id));
			afterBuild();
		},
		(e) => {
			if (e.total) progress.model = e.loaded / e.total;
			reportProgress();
		},
		(err) => {
			if (disposed) return;
			console.warn('[sistine] chapel.glb not loaded; drawing a plain room', err?.message ?? err);
			scene.add(buildFallback());
			afterBuild();
		}
	);

	function afterBuild() {
		progress.model = 1;
		finishPieces();
		refresh(true);
		applyCamera();
		invalidate();
		loadLowTextures().then(() => {
			if (disposed) return;
			ready = true;
			onReady?.({ model: usedModel });
			invalidate();
			scheduleUpgrades();
		});
	}

	// --- Appearance ------------------------------------------------------------

	function applyLook(piece, textureChanged = false) {
		const tex = piece.shared ? ceiling.tex : piece.tex;
		const transparent = piece.opacity < 0.999;
		for (const mat of piece.mats) {
			if (textureChanged || (tex && mat.emissiveMap !== tex) || (!tex && mat.emissiveMap)) {
				mat.emissiveMap = tex;
				mat.toneMapped = !tex; // photographs read true, plaster takes the light
				mat.needsUpdate = true;
			}
			if (tex) {
				mat.color.setRGB(0, 0, 0);
				mat.emissive.setScalar(piece.mul);
			} else {
				mat.color.copy(PLASTER).multiplyScalar(piece.mul);
				mat.emissive.setScalar(0);
			}
			if (mat.transparent !== transparent) {
				mat.transparent = transparent;
				mat.depthWrite = !transparent;
				mat.needsUpdate = true;
			}
			mat.opacity = piece.opacity;
		}
		const visible = piece.opacity > 0.002;
		for (const m of piece.meshes) m.visible = visible;
	}

	let pickable = [];
	let shown = new Set();
	const targetOf = new Map(); // id -> { opacity, mul }

	/** Recompute targets after an era, filter or focus change. */
	function refresh(instant = false) {
		const present = visibleIds(frescoes, era, {});
		shown = visibleIds(frescoes, era, filter);
		const filtering = !!(filter.artist || filter.cycle);
		for (const p of pieces.values()) {
			p.present = present.has(p.id);
			let mul = BASE;
			if (focusedId) mul = p.id === focusedId ? LIT : DIM;
			else if (filtering && !shown.has(p.id)) mul = FILTER_DIM;
			targetOf.set(p.id, { opacity: p.present ? 1 : 0, mul });
		}
		vaultPiece.present = era >= 1512;
		targetOf.set(vaultPiece.id, {
			opacity: vaultPiece.present ? 1 : 0,
			mul: focusedId || filtering ? DIM : BASE
		});
		arch.target = focusedId ? ARCH_FOCUS : filtering ? ARCH_FILTER : 1;
		pickable = [];
		for (const p of pieces.values()) {
			if (!p.present) continue;
			if (filtering && !shown.has(p.id) && p.id !== focusedId) continue;
			pickable.push(...p.meshes);
		}
		if (instant || reduced()) {
			for (const p of [vaultPiece, ...pieces.values()]) {
				const t = targetOf.get(p.id);
				p.opacity = t.opacity;
				p.mul = t.mul;
				applyLook(p);
			}
			arch.mul = arch.target;
			applyLights();
		}
		invalidate();
	}

	function stepLooks(dt) {
		let active = false;
		const k = 1 - Math.exp(-dt * EASE_RATE);
		const fade = dt / FADE_S;
		for (const p of [vaultPiece, ...pieces.values()]) {
			const t = targetOf.get(p.id);
			if (!t) continue;
			let changed = false;
			if (p.opacity !== t.opacity) {
				const d = t.opacity - p.opacity;
				p.opacity = Math.abs(d) <= fade ? t.opacity : p.opacity + Math.sign(d) * fade;
				changed = true;
			}
			if (p.mul !== t.mul) {
				const d = t.mul - p.mul;
				p.mul = Math.abs(d) < 0.003 ? t.mul : p.mul + d * k;
				changed = true;
			}
			if (changed) {
				applyLook(p);
				active = true;
			}
		}
		if (arch.mul !== arch.target) {
			const d = arch.target - arch.mul;
			arch.mul = Math.abs(d) < 0.003 ? arch.target : arch.mul + d * k;
			active = true;
		}
		applyLights();
		return active;
	}

	let spotTarget = 0;
	function applyLights() {
		hemi.intensity = HEMI * arch.mul;
		sunSouth.intensity = SUN * arch.mul;
		sunNorth.intensity = SUN * 0.45 * arch.mul;
		const want = focusedId ? SPOT : 0;
		spotTarget = want;
		spot.intensity = reduced() ? want : spot.intensity + (want - spot.intensity) * 0.15;
		if (Math.abs(spot.intensity - want) < 1) spot.intensity = want;
		spot.visible = spot.intensity > 0.5;
	}

	// --- Focus, era, filter ------------------------------------------------------

	function centreOf(id) {
		const p = pieces.get(id);
		if (p?.centre) return { x: p.centre.x, y: p.centre.y, z: p.centre.z };
		return surfaceCentre(byId.get(id).surface);
	}

	function setEra(next, { silent = false } = {}) {
		if (next === era || !Number.isFinite(next)) return;
		era = next;
		if (focusedId && !inEra(byId.get(focusedId), era)) setFocus(null);
		refresh();
		if (!silent) emit('era', era);
		scheduleUpgrades();
	}

	function setFocus(id) {
		if (id === focusedId) return;
		focusedId = id;
		emit('focus', id);
	}

	function focus(id) {
		if (id && !byId.has(id)) id = null;
		if (!id) {
			setFocus(null);
			refresh();
			return;
		}
		const f = byId.get(id);
		if (!inEra(f, era)) {
			era = eraFor(f, era);
			emit('era', era);
		}
		setFocus(id);
		refresh();
		const centre = centreOf(id);
		const to = clampToRoom(f.view ?? pos);
		const look = lookAngles(to, centre);
		const target = { pos: to, yaw: look.yaw, pitch: Math.min(PITCH_MAX, look.pitch) };
		// light the piece from the visitor's side: from a little above a wall
		// painting, as in a gallery; from well below a ceiling one
		const sx = to.x + (centre.x - to.x) * 0.35;
		const sy = VAULT_KINDS.has(f.surface.kind) ? to.y + 5 : centre.y + 1.5;
		spot.position.set(
			sx,
			Math.min(vaultHeightAt(sx) - 0.8, sy),
			to.z + (centre.z - to.z) * 0.35
		);
		spot.target.position.set(centre.x, centre.y, centre.z);
		spot.target.updateMatrixWorld();
		if (reduced()) {
			flight = null;
			Object.assign(pos, to);
			yaw = target.yaw;
			pitch = target.pitch;
		} else {
			flight = {
				start: performance.now(),
				from: { pos: { ...pos }, yaw, pitch },
				to: target
			};
		}
		invalidate();
		scheduleUpgrades();
	}

	function setFilter(next = {}) {
		filter = { artist: next.artist || null, cycle: next.cycle || null };
		refresh();
	}

	function stepFlight(now) {
		if (!flight) return false;
		const t = Math.min(1, (now - flight.start) / FOCUS_MS);
		const k = easeInOut(t);
		const { from, to } = flight;
		pos.x = from.pos.x + (to.pos.x - from.pos.x) * k;
		pos.y = from.pos.y + (to.pos.y - from.pos.y) * k;
		pos.z = from.pos.z + (to.pos.z - from.pos.z) * k;
		yaw = from.yaw + angleDelta(from.yaw, to.yaw) * k;
		pitch = from.pitch + (to.pitch - from.pitch) * k;
		if (t >= 1) {
			flight = null;
			scheduleUpgrades();
		}
		return true;
	}

	function stepMove(dt) {
		let active = false;
		if (keys.size) {
			const speed = keys.has('Shift') ? RUN : WALK;
			let f = 0;
			let s = 0;
			if (keys.has('w') || keys.has('ArrowUp')) f += 1;
			if (keys.has('s') || keys.has('ArrowDown')) f -= 1;
			if (keys.has('d')) s += 1;
			if (keys.has('a')) s -= 1;
			if (keys.has('ArrowLeft')) yaw += TURN * dt;
			if (keys.has('ArrowRight')) yaw -= TURN * dt;
			if (keys.has('q')) pitch = Math.min(PITCH_MAX, pitch + TURN * dt);
			if (keys.has('e')) pitch = Math.max(PITCH_MIN, pitch - TURN * dt);
			walk(f * speed * dt, s * speed * dt);
			active = true;
		}
		if (Math.abs(dolly) > 0.001) {
			const step = reduced() ? dolly : dolly * (1 - Math.exp(-dt * 10));
			walk(step, 0);
			dolly -= step;
			active = Math.abs(dolly) > 0.001 || active;
			if (!active) dolly = 0;
		}
		return active;
	}

	/** Move along the view direction projected on the floor, and sideways. */
	function walk(forward, right) {
		const sin = Math.sin(yaw);
		const cos = Math.cos(yaw);
		pos.x += -sin * forward + cos * right;
		pos.z += -cos * forward - sin * right;
	}

	// --- Frame loop: only while something moves ----------------------------------

	let raf = 0;
	let last = 0;
	function invalidate() {
		if (!raf && !disposed) raf = requestAnimationFrame(frame);
	}
	function frame(now) {
		raf = 0;
		if (disposed) return;
		const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
		last = now;
		let active = false;
		if (stepFlight(now)) active = true;
		if (stepMove(dt)) active = true;
		if (stepLooks(dt)) active = true;
		if (spot.intensity !== spotTarget) active = true;
		applyCamera();
		renderer.render(scene, camera);
		if (active) invalidate();
		else {
			last = 0;
			scheduleUpgrades();
		}
	}

	function resize() {
		const w = canvas.clientWidth || canvas.parentElement?.clientWidth || 1;
		const h = canvas.clientHeight || canvas.parentElement?.clientHeight || 1;
		renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		invalidate();
	}

	// --- Picking -----------------------------------------------------------------

	const raycaster = new THREE.Raycaster();
	const ndc = new THREE.Vector2();
	function pickAt(clientX, clientY) {
		if (!pickable.length) return null;
		const r = canvas.getBoundingClientRect();
		ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
		applyCamera();
		camera.updateMatrixWorld();
		raycaster.setFromCamera(ndc, camera);
		const hits = raycaster.intersectObjects(pickable, false);
		if (!hits.length) return null;
		const ids = hits.map((h) => h.object.userData.pieceId);
		let id = ids[0];
		// An ignudi record surrounds a Genesis scene: the scene wins.
		const f = byId.get(id);
		if (f?.frames) {
			const near = hits[0].distance + 0.25;
			const framed = hits.find((h) => h.distance <= near && h.object.userData.pieceId === f.frames);
			if (framed) id = f.frames;
		}
		return id;
	}

	// --- Input -------------------------------------------------------------------

	const pointers = new Map();
	let drag = null; // { id, x, y, moved }
	let pinch = 0;
	let over = false;
	let hovered = null;
	let hoverRaf = 0;
	let hoverAt = null;

	function cancelFlight() {
		if (flight) {
			flight = null;
			scheduleUpgrades();
		}
	}

	function onPointerDown(e) {
		if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
		canvas.focus({ preventScroll: true });
		pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
		canvas.setPointerCapture?.(e.pointerId);
		if (pointers.size === 1) {
			drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
		} else if (pointers.size === 2) {
			if (drag) drag.moved = true; // a pinch is never a click
			pinch = pinchDistance();
		}
	}

	function pinchDistance() {
		const [a, b] = [...pointers.values()];
		return Math.hypot(a.x - b.x, a.y - b.y);
	}

	function onPointerMove(e) {
		if (pointers.has(e.pointerId)) {
			pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
			if (pointers.size >= 2) {
				const d = pinchDistance();
				dolly += (d - pinch) * 0.03;
				pinch = d;
				cancelFlight();
				invalidate();
				return;
			}
			if (drag && drag.id === e.pointerId) {
				if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > DRAG_PX) {
					drag.moved = true;
					canvas.style.cursor = 'grabbing';
					setHover(null);
				}
				if (drag.moved) {
					const k = LOOK * (camera.fov / 62);
					yaw += (e.clientX - drag.x) * k;
					pitch = Math.max(PITCH_MIN, Math.min(PITCH_MAX, pitch + (e.clientY - drag.y) * k));
					cancelFlight();
					invalidate();
				}
				drag.x = e.clientX;
				drag.y = e.clientY;
				return;
			}
		}
		if (e.pointerType === 'mouse') {
			hoverAt = { x: e.clientX, y: e.clientY };
			if (!hoverRaf) hoverRaf = requestAnimationFrame(runHover);
		}
	}

	function runHover() {
		hoverRaf = 0;
		if (disposed || !hoverAt || drag) return;
		const id = pickAt(hoverAt.x, hoverAt.y);
		setHover(id, hoverAt);
	}

	function setHover(id, at = null) {
		const r = canvas.getBoundingClientRect();
		if (id !== hovered || id) {
			hovered = id;
			canvas.style.cursor = id ? 'pointer' : 'grab';
			emit(
				'hover',
				id && at
					? { id, label: byId.get(id).label, x: at.x - r.left, y: at.y - r.top }
					: null
			);
		}
	}

	function onPointerUp(e) {
		const wasClick =
			drag && drag.id === e.pointerId && !drag.moved && pointers.size === 1 && e.type === 'pointerup';
		pointers.delete(e.pointerId);
		canvas.releasePointerCapture?.(e.pointerId);
		if (pointers.size === 1) {
			const [[id, p]] = [...pointers.entries()];
			drag = { id, x: p.x, y: p.y, sx: p.x, sy: p.y, moved: true };
		} else if (pointers.size === 0) {
			drag = null;
			canvas.style.cursor = hovered ? 'pointer' : 'grab';
		}
		if (wasClick) {
			const id = pickAt(e.clientX, e.clientY);
			if (id) {
				focus(id);
				emit('pick', id);
			} else if (focusedId) {
				focus(null);
			}
		}
	}

	function onDblClick(e) {
		const id = pickAt(e.clientX, e.clientY);
		if (id && id !== focusedId) {
			focus(id);
			emit('pick', id);
		}
	}

	function onWheel(e) {
		// Until the visitor has clicked into the hall the wheel scrolls the page;
		// a trackpad pinch (ctrlKey) always moves.
		if (document.activeElement !== canvas && !e.ctrlKey) return;
		e.preventDefault();
		const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
		const amount = Math.max(-3, Math.min(3, -e.deltaY * unit * 0.012));
		dolly += amount;
		cancelFlight();
		invalidate();
	}

	const KEYMAP = {
		w: 'w',
		a: 'a',
		s: 's',
		d: 'd',
		q: 'q',
		e: 'e',
		ArrowUp: 'ArrowUp',
		ArrowDown: 'ArrowDown',
		ArrowLeft: 'ArrowLeft',
		ArrowRight: 'ArrowRight',
		Shift: 'Shift'
	};
	function typing(target) {
		const el = /** @type {HTMLElement} */ (target);
		if (!el || !el.tagName) return false;
		return (
			el.isContentEditable ||
			el.tagName === 'INPUT' ||
			el.tagName === 'TEXTAREA' ||
			el.tagName === 'SELECT'
		);
	}
	function keyName(e) {
		return KEYMAP[e.key.length === 1 ? e.key.toLowerCase() : e.key];
	}
	function onKeyDown(e) {
		if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
		const engaged = document.activeElement === canvas || over;
		if (!engaged) return;
		if (e.key === 'Escape' && focusedId) {
			focus(null);
			return;
		}
		const k = keyName(e);
		if (!k) return;
		if (document.activeElement === canvas || k.startsWith('Arrow')) e.preventDefault();
		keys.add(k);
		cancelFlight();
		invalidate();
	}
	function onKeyUp(e) {
		const k = keyName(e);
		if (k) keys.delete(k);
	}
	function onBlur() {
		keys.clear();
	}
	const onEnter = () => (over = true);
	const onLeave = () => {
		over = false;
		hoverAt = null;
		if (!drag) setHover(null);
	};
	const onLost = (e) => e.preventDefault();

	canvas.style.cursor = 'grab';
	canvas.addEventListener('pointerdown', onPointerDown);
	canvas.addEventListener('pointermove', onPointerMove);
	canvas.addEventListener('pointerup', onPointerUp);
	canvas.addEventListener('pointercancel', onPointerUp);
	canvas.addEventListener('pointerenter', onEnter);
	canvas.addEventListener('pointerleave', onLeave);
	canvas.addEventListener('dblclick', onDblClick);
	canvas.addEventListener('wheel', onWheel, { passive: false });
	canvas.addEventListener('webglcontextlost', onLost);
	window.addEventListener('keydown', onKeyDown);
	window.addEventListener('keyup', onKeyUp);
	window.addEventListener('blur', onBlur);

	resize();
	applyCamera();
	invalidate();

	// --- Disposal ----------------------------------------------------------------

	function disposeMaterial(mat) {
		if (!mat) return;
		for (const m of Array.isArray(mat) ? mat : [mat]) {
			for (const key of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) {
				const t = m[key];
				if (t && !textures.has(t)) t.dispose();
			}
			m.dispose();
		}
	}

	function disposeObject(root) {
		root.traverse((obj) => {
			if (obj.geometry) obj.geometry.dispose();
			if (obj.material) disposeMaterial(obj.material);
		});
	}

	function dispose() {
		if (disposed) return;
		disposed = true;
		cancelAnimationFrame(raf);
		cancelAnimationFrame(hoverRaf);
		clearTimeout(upgradeTimer);
		canvas.removeEventListener('pointerdown', onPointerDown);
		canvas.removeEventListener('pointermove', onPointerMove);
		canvas.removeEventListener('pointerup', onPointerUp);
		canvas.removeEventListener('pointercancel', onPointerUp);
		canvas.removeEventListener('pointerenter', onEnter);
		canvas.removeEventListener('pointerleave', onLeave);
		canvas.removeEventListener('dblclick', onDblClick);
		canvas.removeEventListener('wheel', onWheel);
		canvas.removeEventListener('webglcontextlost', onLost);
		window.removeEventListener('keydown', onKeyDown);
		window.removeEventListener('keyup', onKeyUp);
		window.removeEventListener('blur', onBlur);
		disposeObject(scene);
		for (const t of textures) t.dispose();
		textures.clear();
		for (const key of Object.keys(listeners)) listeners[key] = [];
		renderer.dispose();
	}

	return {
		setEra: (e) => setEra(e, { silent: true }),
		setFilter,
		focus,
		onPick: on('pick'),
		onHover: on('hover'),
		onFocusChange: on('focus'),
		onEraChange: on('era'),
		resize,
		dispose,
		get era() {
			return era;
		},
		get focused() {
			return focusedId;
		}
	};
}
