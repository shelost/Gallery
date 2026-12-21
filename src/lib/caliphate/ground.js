/**
 * The Blender-built ground (see `plates.js`), loaded once and shared by every map on the page.
 *
 * A map is a sheet: a painted canvas of empires over one or more panels, where a panel is a
 * lon/lat box laid somewhere on the sheet at its own scale. The whole-sheet Pacific map is
 * three panels (Asia, a squeezed ocean, America), a split map is two, everything else is one.
 * `createGround` lays the plates under each panel and lights the painted canvas with the
 * plate's relief light, so the mesh never has to be rebuilt for a new window.
 */
import {
	BufferGeometry,
	DataTexture,
	DoubleSide,
	Group,
	LinearFilter,
	LinearMipmapLinearFilter,
	Matrix4,
	Mesh,
	NoColorSpace,
	PlaneGeometry,
	RedFormat,
	ShaderMaterial,
	Texture,
	Vector4
} from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { platesFor } from './plates.js';

const HOME = '/blog/caliphate/ground/';
/** How high 5000 m stands, as a share of a window's shorter side. */
export const RISE = 0.036;

/** @typedef {import('./plates.js').Plate} Plate */
/** @typedef {import('./plates.js').Box} Box */
/**
 * @typedef {{
 *   box: Box,
 *   u0: number, u1: number, v0: number, v1: number
 * }} Panel a lon/lat box and the part of the sheet it covers; v runs up, to the north
 */

/** @type {Map<string, HTMLImageElement>} */
const lights = new Map();
/** @type {Map<string, Promise<void>>} */
const lightJobs = new Map();
/** @type {Map<string, Texture>} */
const lightTextures = new Map();
/** @type {Map<string, BufferGeometry>} */
const terrains = new Map();
/** @type {Map<string, Promise<BufferGeometry | null>>} */
const terrainJobs = new Map();
/** @type {Map<string, { cols: number, rows: number, cell: number, data: Float32Array }>} */
const fields = new Map();
let version = 0;

/** Bumps each time another relief light arrives, so cached paint knows to redraw. */
export const groundVersion = () => version;

/** The relief light of a plate as an image, once it has loaded. @param {string} name */
export const lightImage = (name) => lights.get(name) ?? null;

/**
 * Fetches the relief lights a set of boxes reads. Resolves when all have arrived or failed.
 * @param {Box[]} boxes
 */
export function loadLights(boxes) {
	if (typeof Image === 'undefined') return Promise.resolve(version);
	const jobs = platesFor(boxes).map(({ plate }) => {
		let job = lightJobs.get(plate.name);
		if (!job) {
			job = new Promise((done) => {
				const image = new Image();
				image.decoding = 'async';
				image.onload = () => {
					lights.set(plate.name, image);
					version++;
					done();
				};
				image.onerror = () => done();
				image.src = `${HOME}${plate.name}.webp`;
			});
			lightJobs.set(plate.name, job);
		}
		return job;
	});
	return Promise.all(jobs).then(() => version);
}

/** @type {GLTFLoader | null} */
let loader = null;

/**
 * The one mesh in a Blender export, by file name. Shared: callers must not dispose it.
 * @param {string} name
 * @returns {Promise<BufferGeometry | null>}
 */
function loadMesh(name) {
	let job = terrainJobs.get(name);
	if (!job) {
		if (!loader) {
			const draco = new DRACOLoader();
			draco.setDecoderPath('/blog/caliphate/draco/');
			loader = new GLTFLoader();
			loader.setDRACOLoader(draco);
		}
		job = loader
			.loadAsync(`${HOME}${name}.glb`)
			.then((gltf) => {
				/** @type {BufferGeometry | null} */
				let found = null;
				gltf.scene.traverse((node) => {
					if (!found && /** @type {Mesh} */ (node).isMesh) found = /** @type {Mesh} */ (node).geometry;
				});
				if (found) terrains.set(name, found);
				return found;
			})
			.catch(() => null);
		terrainJobs.set(name, job);
	}
	return job;
}

/** @param {Plate} plate */
const loadTerrain = (plate) => loadMesh(plate.name);

/**
 * A standing slab: one nation cut from the terrain, sized and centred to stand up as it is,
 * with UVs across the box `slabs.json` gives it.
 * @param {string} id
 */
export const loadSlab = (id) => loadMesh(`slab-${id}`);

/** @param {Plate} plate */
function lightTexture(plate) {
	let texture = lightTextures.get(plate.name);
	const image = lights.get(plate.name);
	if (!texture && image) {
		texture = new Texture(image);
		texture.format = RedFormat;
		texture.colorSpace = NoColorSpace;
		texture.minFilter = LinearMipmapLinearFilter;
		texture.magFilter = LinearFilter;
		texture.anisotropy = 8;
		texture.needsUpdate = true;
		lightTextures.set(plate.name, texture);
	}
	return texture ?? null;
}

/** Flat ground: what the floor under the plates is lit with. */
const even = new DataTexture(new Uint8Array([128]), 1, 1, RedFormat);
even.needsUpdate = true;

const VERTEX = /* glsl */ `
	uniform vec4 uPlate;
	uniform vec4 uSheet;
	uniform float uShift;
	varying vec2 vLight;
	varying vec2 vMap;
	varying vec2 vAt;
	void main() {
		vec3 p = position;
		p.x += uShift;
		vAt = p.xy;
		vLight = (position.xy - uPlate.xy) * uPlate.zw;
		vMap = uSheet.xy + p.xy * uSheet.zw;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
	}
`;

/**
 * The painted map under the relief light, blended the way the flat map blends them
 * (hard light: 0.5 leaves the paint alone), then warmed where the sun lands and cooled in
 * shade. Colors go through as painted, so relief and flat maps match.
 */
const FRAGMENT = /* glsl */ `
	uniform sampler2D uMap;
	uniform sampler2D uLight;
	uniform vec4 uBox;
	uniform float uRelief;
	varying vec2 vLight;
	varying vec2 vMap;
	varying vec2 vAt;
	void main() {
		if (vAt.x < uBox.x || vAt.x > uBox.z || vAt.y < uBox.y || vAt.y > uBox.w) discard;
		vec3 paint = texture2D(uMap, vMap).rgb;
		float light = 0.5 + (texture2D(uLight, vLight).r - 0.5) * uRelief;
		vec3 shade = 2.0 * paint * light;
		vec3 shine = 1.0 - 2.0 * (1.0 - paint) * (1.0 - light);
		vec3 color = light < 0.5 ? shade : shine;
		float lean = (light - 0.5) * 2.0;
		color *= vec3(1.0 + 0.05 * lean, 1.0 + 0.012 * lean, 1.0 - 0.07 * lean);
		gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
	}
`;

/**
 * @param {Texture} map the painted sheet, sampled raw
 * @param {Texture} light
 * @param {number} relief
 */
function material(map, light, relief) {
	return new ShaderMaterial({
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		side: DoubleSide,
		uniforms: {
			uMap: { value: map },
			uLight: { value: light },
			uPlate: { value: new Vector4(0, 0, 1, 1) },
			uSheet: { value: new Vector4(0, 0, 1, 1) },
			uBox: { value: new Vector4(-1e6, -1e6, 1e6, 1e6) },
			uShift: { value: 0 },
			uRelief: { value: relief }
		}
	});
}

/**
 * The ground of one sheet. The sheet lies centred on the origin, `width` across and `depth`
 * from south to north; `up` says which axis height runs along ('z' puts north on +y, 'y' puts
 * north on −z). A painted floor is there at once, and each plate lands on it as it loads.
 * @param {{
 *   map: Texture,
 *   panels: Panel[],
 *   width: number,
 *   depth: number,
 *   up: 'y' | 'z',
 *   rise: number,
 *   relief?: number,
 *   onload?: () => void
 * }} opts `rise` is how far one plate height unit (5000 m) stands, in scene units
 */
export function createGround({ map, panels, width, depth, up, rise, relief = 1, onload }) {
	map.colorSpace = NoColorSpace;
	const group = new Group();
	let alive = true;
	/** @type {ShaderMaterial[]} */
	const materials = [];

	/**
	 * Scene position of sheet coordinates (u across, v north, h up).
	 * @param {number} uScale @param {number} uAt @param {number} vScale @param {number} vAt @param {number} hScale
	 */
	const frameOf = (uScale, uAt, vScale, vAt, hScale) => {
		const x0 = (uAt - 0.5) * width;
		const n0 = (vAt - 0.5) * depth;
		const m = new Matrix4();
		if (up === 'z') m.set(uScale * width, 0, 0, x0, 0, vScale * depth, 0, n0, 0, 0, hScale, 0, 0, 0, 0, 1);
		else m.set(uScale * width, 0, 0, x0, 0, 0, hScale, 0, 0, -vScale * depth, 0, -n0, 0, 0, 0, 1);
		return m;
	};

	const floorMaterial = material(map, even, 0);
	materials.push(floorMaterial);
	const floorGeometry = new PlaneGeometry(1, 1);
	floorGeometry.translate(0.5, 0.5, 0);
	const floor = new Mesh(floorGeometry, floorMaterial);
	floor.matrixAutoUpdate = false;
	floor.matrix.copy(frameOf(1, 0, 1, 0, 1));
	if (up === 'z') floor.matrix.elements[14] = -rise * 0.02;
	else floor.matrix.elements[13] = -rise * 0.02;
	floor.matrixWorldNeedsUpdate = true;
	floor.frustumCulled = false;
	group.add(floor);

	for (const panel of panels) {
		const { box } = panel;
		const perLon = (panel.u1 - panel.u0) / (box.lon1 - box.lon0);
		const perLat = (panel.v1 - panel.v0) / (box.lat1 - box.lat0);
		for (const { plate, shift } of platesFor([box])) {
			Promise.all([loadTerrain(plate), loadLights([box])]).then(([geometry]) => {
				const light = lightTexture(plate);
				if (!alive || !geometry || !light) return;
				const mat = material(map, light, relief);
				mat.uniforms.uShift.value = shift;
				mat.uniforms.uPlate.value.set(
					plate.lon0,
					plate.lat0,
					1 / (plate.lon1 - plate.lon0),
					1 / (plate.lat1 - plate.lat0)
				);
				mat.uniforms.uSheet.value.set(
					panel.u0 - box.lon0 * perLon,
					panel.v0 - box.lat0 * perLat,
					perLon,
					perLat
				);
				mat.uniforms.uBox.value.set(box.lon0, box.lat0, box.lon1, box.lat1);
				materials.push(mat);
				const mesh = new Mesh(geometry, mat);
				mesh.matrixAutoUpdate = false;
				// Shader positions are lon/lat/height, so the matrix carries degrees onto the sheet.
				mesh.matrix.copy(
					frameOf(perLon, panel.u0 - box.lon0 * perLon, perLat, panel.v0 - box.lat0 * perLat, rise)
				);
				mesh.matrixWorldNeedsUpdate = true;
				mesh.frustumCulled = false;
				group.add(mesh);
				onload?.();
			});
		}
	}

	return {
		group,
		/**
		 * Height of the ground at a place, in scene units, from whichever plates have loaded.
		 * @param {number} lon @param {number} lat
		 */
		heightAt(lon, lat) {
			for (const panel of panels) {
				const { box } = panel;
				for (const turn of [0, 360, -360]) {
					const at = lon + turn;
					if (at < box.lon0 || at > box.lon1 || lat < box.lat0 || lat > box.lat1) continue;
					for (const { plate, shift } of platesFor([box])) {
						const value = fieldAt(plate, at - shift, lat);
						if (value !== null) return value * rise;
					}
				}
			}
			return 0;
		},
		dispose() {
			alive = false;
			floorGeometry.dispose();
			for (const mat of materials) mat.dispose();
		}
	};
}

/**
 * The plate's height under a point, read off its triangles (rasterized once into a grid).
 * @param {Plate} plate @param {number} lon @param {number} lat
 * @returns {number | null} plate height units, or null off the plate or before it loads
 */
function fieldAt(plate, lon, lat) {
	if (lon < plate.lon0 || lon > plate.lon1 || lat < plate.lat0 || lat > plate.lat1) return null;
	let field = fields.get(plate.name);
	if (!field) {
		const geometry = terrains.get(plate.name);
		if (!geometry) return null;
		field = rasterize(plate, geometry);
		fields.set(plate.name, field);
	}
	const x = Math.min(field.cols - 1, Math.max(0, Math.floor((lon - plate.lon0) / field.cell)));
	const y = Math.min(field.rows - 1, Math.max(0, Math.floor((lat - plate.lat0) / field.cell)));
	return field.data[y * field.cols + x];
}

/** @param {Plate} plate @param {BufferGeometry} geometry */
function rasterize(plate, geometry) {
	const cell = Math.max(plate.lon1 - plate.lon0, plate.lat1 - plate.lat0) / 640;
	const cols = Math.ceil((plate.lon1 - plate.lon0) / cell);
	const rows = Math.ceil((plate.lat1 - plate.lat0) / cell);
	const data = new Float32Array(cols * rows);
	const position = geometry.attributes.position;
	const index = geometry.index;
	const count = index ? index.count : position.count;
	const at = (/** @type {number} */ i) => (index ? index.getX(i) : i);
	for (let i = 0; i < count; i += 3) {
		const a = at(i);
		const b = at(i + 1);
		const c = at(i + 2);
		const ax = (position.getX(a) - plate.lon0) / cell;
		const ay = (position.getY(a) - plate.lat0) / cell;
		const bx = (position.getX(b) - plate.lon0) / cell;
		const by = (position.getY(b) - plate.lat0) / cell;
		const cx = (position.getX(c) - plate.lon0) / cell;
		const cy = (position.getY(c) - plate.lat0) / cell;
		const az = position.getZ(a);
		const bz = position.getZ(b);
		const cz = position.getZ(c);
		const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
		if (Math.abs(area) < 1e-9) continue;
		const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
		const x1 = Math.min(cols - 1, Math.ceil(Math.max(ax, bx, cx)));
		const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy)));
		const y1 = Math.min(rows - 1, Math.ceil(Math.max(ay, by, cy)));
		for (let y = y0; y <= y1; y++) {
			for (let x = x0; x <= x1; x++) {
				const px = x + 0.5;
				const py = y + 0.5;
				const wa = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area;
				const wb = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area;
				const wc = 1 - wa - wb;
				if (wa < -0.02 || wb < -0.02 || wc < -0.02) continue;
				const z = wa * az + wb * bz + wc * cz;
				if (z > data[y * cols + x]) data[y * cols + x] = z;
			}
		}
	}
	return { cols, rows, cell, data };
}
