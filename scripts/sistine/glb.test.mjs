// The chapel GLB (static/sistine/chapel.glb, built by scripts/blender/sistine.py):
// node names, proportions, one pick surface per catalogue record, UVs, size.
// Parses the GLB by hand: no loader dependency.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { FRESCOES } from '../../src/lib/sistine/frescoes.js';

const FILE = new URL('../../static/sistine/chapel.glb', import.meta.url);
const W = 13.4, H = 20.7, L = 40.9;

function readGlb(path) {
	const buf = readFileSync(path);
	assert.equal(buf.readUInt32LE(0), 0x46546c67, 'glTF magic');
	let off = 12, json = null, bin = null;
	while (off < buf.length) {
		const len = buf.readUInt32LE(off);
		const type = buf.readUInt32LE(off + 4);
		const data = buf.subarray(off + 8, off + 8 + len);
		if (type === 0x4e4f534a) json = JSON.parse(data.toString('utf8'));
		if (type === 0x004e4942) bin = data;
		off += 8 + len;
	}
	return { json, bin };
}

const { json, bin } = readGlb(FILE);
const byName = new Map(json.nodes.map((n) => [n.name, n]));

function positions(node) {
	const out = [];
	const mesh = json.meshes[node.mesh];
	const t = node.translation ?? [0, 0, 0];
	const s = node.scale ?? [1, 1, 1];
	assert.ok(!node.rotation || Math.abs(node.rotation[3]) > 0.99999, `${node.name} is not rotated`);
	for (const p of mesh.primitives) {
		const a = json.accessors[p.attributes.POSITION];
		const bv = json.bufferViews[a.bufferView];
		const stride = bv.byteStride ?? 12;
		const base = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
		for (let i = 0; i < a.count; i++) {
			const o = base + i * stride;
			out.push([
				bin.readFloatLE(o) * s[0] + t[0],
				bin.readFloatLE(o + 4) * s[1] + t[1],
				bin.readFloatLE(o + 8) * s[2] + t[2]
			]);
		}
	}
	return out;
}

function texcoords(node) {
	const out = [];
	for (const p of json.meshes[node.mesh].primitives) {
		const a = json.accessors[p.attributes.TEXCOORD_0];
		const bv = json.bufferViews[a.bufferView];
		const stride = bv.byteStride ?? 8;
		const base = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
		for (let i = 0; i < a.count; i++) out.push([bin.readFloatLE(base + i * stride), bin.readFloatLE(base + i * stride + 4)]);
	}
	return out;
}

function bbox(node) {
	const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
	for (const p of positions(node))
		for (let k = 0; k < 3; k++) {
			lo[k] = Math.min(lo[k], p[k]);
			hi[k] = Math.max(hi[k], p[k]);
		}
	return { lo, hi, size: hi.map((h, k) => h - lo[k]) };
}

// The vault profile is published on the shell node's extras by the build.
const shell = byName.get('shell');
const S = shell?.extras?.springing ?? 16.4;
const R = shell?.extras?.rise ?? H - S;
const ELL = Array.from({ length: 721 }, (_, i) => {
	const t = (Math.PI * i) / 720;
	return [-(W / 2) * Math.cos(t), S + R * Math.sin(t)];
});

/** Distance from a point to the room's inner surface (walls, floor, vault). */
function toSurface([x, y, z]) {
	let d = Math.min(Math.abs(y), Math.abs(L / 2 - Math.abs(z)));
	if (y <= S) d = Math.min(d, Math.abs(W / 2 - Math.abs(x)));
	else for (const [ex, ey] of ELL) d = Math.min(d, Math.hypot(x - ex, y - ey));
	return d;
}
/** Is a point inside the room (with a tolerance)? */
function inside([x, y, z], tol) {
	if (y < -tol || Math.abs(z) > L / 2 + tol || Math.abs(x) > W / 2 + tol) return false;
	if (y <= S) return true;
	const r = Math.hypot(x / (W / 2), (y - S) / R);
	return r <= 1 + tol / R;
}

test('the architecture nodes are present', () => {
	for (const n of ['shell', 'vault', 'floor', 'screen', 'cantoria', 'glass'])
		assert.ok(byName.has(n), `node ${n}`);
});

test('shell has the chapel proportions: 13.4 x 20.7 x 40.9 m', () => {
	const b = bbox(shell);
	assert.ok(Math.abs(b.size[0] - W) < 0.05, `width ${b.size[0]}`);
	assert.ok(Math.abs(b.size[1] - H) < 0.05, `height ${b.size[1]}`);
	assert.ok(Math.abs(b.size[2] - L) < 0.05, `length ${b.size[2]}`);
	assert.ok(Math.abs(b.lo[1]) < 0.05, 'floor at y = 0');
	assert.ok(Math.abs(b.lo[2] + L / 2) < 0.05, 'altar wall at z = -20.45');
});

test('one fresco:<id> node per catalogue record and nothing else', () => {
	const want = new Set(FRESCOES.map((f) => `fresco:${f.id}`));
	const have = json.nodes.map((n) => n.name).filter((n) => n?.startsWith('fresco:'));
	assert.equal(have.length, new Set(have).size, 'no duplicates');
	assert.deepEqual([...have].sort(), [...want].sort());
});

test('every fresco mesh has TEXCOORD_0', () => {
	for (const f of FRESCOES) {
		const n = byName.get(`fresco:${f.id}`);
		for (const p of json.meshes[n.mesh].primitives)
			assert.ok('TEXCOORD_0' in p.attributes, f.id);
	}
});

test('every fresco mesh lies on the inner surface of the room', () => {
	for (const f of FRESCOES) {
		const pts = positions(byName.get(`fresco:${f.id}`));
		for (const p of pts) {
			assert.ok(toSurface(p) < 0.3, `${f.id} vertex ${p.map((v) => v.toFixed(2))} off the surface`);
			assert.ok(inside(p, 0.05), `${f.id} vertex ${p.map((v) => v.toFixed(2))} outside the room`);
		}
	}
});

test('wall frescoes sit where the catalogue puts them', () => {
	for (const f of FRESCOES) {
		const s = f.surface;
		if (s.kind !== 'wall' && s.kind !== 'lunette') continue;
		const b = bbox(byName.get(`fresco:${f.id}`));
		assert.ok(Math.abs(b.lo[1] - s.v0) < 0.02 && Math.abs(b.hi[1] - s.v1) < 0.02, `${f.id} height`);
		const along = s.wall === 'n' || s.wall === 's' ? [b.lo[2] + L / 2, b.hi[2] + L / 2] : [b.lo[0] + W / 2, b.hi[0] + W / 2];
		assert.ok(Math.abs(along[0] - s.u0) < 0.02 && Math.abs(along[1] - s.u1) < 0.02, `${f.id} along`);
		const side = { n: b.lo[0] > 6, s: b.hi[0] < -6, altar: b.hi[2] < -20, entrance: b.lo[2] > 20 }[s.wall];
		assert.ok(side, `${f.id} on wall ${s.wall}`);
	}
});

// The viewer's right, standing in the room facing each wall (glTF, Y up).
const RIGHT = { n: [0, 0, 1], s: [0, 0, -1], altar: [1, 0, 0], entrance: [-1, 0, 0] };

test('wall images are upright and not mirrored from inside the room', () => {
	for (const f of FRESCOES) {
		const s = f.surface;
		if (s.kind !== 'wall' && s.kind !== 'lunette') continue;
		const n = byName.get(`fresco:${f.id}`);
		const P = positions(n), T = texcoords(n);
		const r = RIGHT[s.wall];
		for (let i = 0; i < P.length; i++) {
			const along = P[i][0] * r[0] + P[i][2] * r[2];
			for (let j = 0; j < P.length; j++) {
				const d = P[j][0] * r[0] + P[j][2] * r[2] - along;
				if (Math.abs(d) > 0.5) assert.ok(Math.sign(T[j][0] - T[i][0]) === Math.sign(d), `${f.id} mirrored`);
				const dy = P[j][1] - P[i][1];
				if (Math.abs(dy) > 0.5) assert.ok(Math.sign(T[j][1] - T[i][1]) === -Math.sign(dy), `${f.id} upside down`);
			}
		}
	}
});

test('vault surfaces carry the unrolled (u, v): south springing u = 0, altar wall v = 0', () => {
	for (const name of ['vault', ...FRESCOES.filter((f) => !f.surface.wall).map((f) => `fresco:${f.id}`)]) {
		const n = byName.get(name);
		const P = positions(n), T = texcoords(n);
		for (let i = 0; i < P.length; i++) {
			const [u, v] = T[i];
			assert.ok(Math.abs(P[i][2] - (-L / 2 + v * L)) < 0.01, `${name} v`);
			if (u < 0.001) assert.ok(P[i][0] < -6.6, `${name} u = 0 on the south`);
			if (u > 0.999) assert.ok(P[i][0] > 6.6, `${name} u = 1 on the north`);
			if (Math.abs(u - 0.5) < 0.001) assert.ok(Math.abs(P[i][0]) < 0.01 && P[i][1] > H - 0.05, `${name} crown`);
		}
	}
});

test('a scene framed by ignudi sits in front of its frame', () => {
	for (const f of FRESCOES.filter((f) => f.frames)) {
		const yf = Math.max(...positions(byName.get(`fresco:${f.id}`)).map((p) => p[1]));
		const ys = Math.max(...positions(byName.get(`fresco:${f.frames}`)).map((p) => p[1]));
		assert.ok(ys < yf - 0.005, `${f.frames} under ${f.id}`);
	}
});

test('the file is at most 3 MB', () => {
	assert.ok(statSync(FILE).size <= 3 * 1024 * 1024, `${statSync(FILE).size} bytes`);
});
