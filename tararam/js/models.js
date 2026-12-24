import * as THREE from '../lib/three.module.js';
import { heroById, SKINS } from './data.js';

const ramp = new THREE.DataTexture(new Uint8Array([95, 165, 225, 255]), 4, 1, THREE.RedFormat);
ramp.needsUpdate = true;
export const toon = (opt = {}) => new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, ...opt });

// Склеивает простые фигуры с цветом в одну геометрию: один герой = считаные вызовы отрисовки.
export function bake(parts) {
	const pos = [];
	const nor = [];
	const col = [];
	const m = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const c = new THREE.Color();
	for (const [geo, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]] of parts) {
		const g = geo.index ? geo.toNonIndexed() : geo.clone();
		m.compose(new THREE.Vector3(...p), q.setFromEuler(new THREE.Euler(r[0], r[1], r[2], r[3])), new THREE.Vector3(...s));
		g.applyMatrix4(m);
		pos.push(...g.attributes.position.array);
		nor.push(...g.attributes.normal.array);
		c.set(color);
		for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
		g.dispose();
	}
	const out = new THREE.BufferGeometry();
	out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
	return out;
}
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
export const ball = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
export const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
export const cone = (r, h, n = 12) => new THREE.ConeGeometry(r, h, n);
export const tor = (r, t, arc = Math.PI * 2, n = 20) => new THREE.TorusGeometry(r, t, 7, n, arc);

const HALF = Math.PI / 2;
const DARK = '#1c1a22';
const GOLD = '#f2b93b';

function hats(kind, L) {
	switch (kind) {
		case 'cone':
			return [[cyl(0.3, 0.3, 0.04, 4), '#f26a1b', [0, 0.42, 0], [0, 0.78, 0]], [cone(0.2, 0.46), '#f26a1b', [0, 0.65, 0]], [cyl(0.105, 0.145, 0.1), '#ffffff', [0, 0.66, 0]]];
		case 'knit':
			return [[tor(0.26, 0.065), '#ffffff', [0, 0.4, 0], [HALF, 0, 0]], [cone(0.26, 0.42), L.accent, [0, 0.6, -0.03], [-0.25, 0, 0]], [ball(0.09, 10), '#ffffff', [0, 0.8, -0.1]]];
		case 'ears':
			return [[cone(0.11, 0.22, 4), L.hair, [0.17, 0.55, 0], [0, 0.78, -0.25]], [cone(0.11, 0.22, 4), L.hair, [-0.17, 0.55, 0], [0, 0.78, 0.25]], [cone(0.06, 0.13, 4), '#ffb3c1', [0.17, 0.54, 0.045], [0, 0.78, -0.25]], [cone(0.06, 0.13, 4), '#ffb3c1', [-0.17, 0.54, 0.045], [0, 0.78, 0.25]]];
		case 'crown': {
			const p = [[cyl(0.24, 0.21, 0.13, 16), GOLD, [0, 0.5, 0]]];
			for (let i = 0; i < 6; i++) p.push([cone(0.06, 0.15, 6), GOLD, [Math.sin(i * 1.047) * 0.2, 0.62, Math.cos(i * 1.047) * 0.2]], [ball(0.032, 6), '#e33b5b', [Math.sin(i * 1.047) * 0.2, 0.7, Math.cos(i * 1.047) * 0.2]]);
			return p;
		}
		case 'duck':
			return [[ball(0.2, 12), '#ffd84a', [0, 0.6, -0.02], [0, 0, 0], [1, 0.75, 1.25]], [ball(0.13, 10), '#ffd84a', [0, 0.8, 0.13]], [cone(0.05, 0.12, 6), '#ff8a2f', [0, 0.79, 0.28], [HALF, 0, 0]], [ball(0.022, 6), DARK, [0.07, 0.83, 0.23]], [ball(0.022, 6), DARK, [-0.07, 0.83, 0.23]], [cone(0.08, 0.16, 6), '#ffd84a', [0, 0.68, -0.27], [-0.9, 0, 0]]];
		case 'mush':
			return [[ball(0.42, 16), L.accent, [0, 0.42, 0], [0, 0, 0], [1, 0.72, 1]], [cyl(0.41, 0.3, 0.06, 18), '#fff4dc', [0, 0.4, 0]], ...[[0.2, 0.62, 0.2], [-0.24, 0.6, 0.12], [0.02, 0.72, -0.08], [0.24, 0.58, -0.2], [-0.12, 0.63, -0.26]].map((p) => [ball(0.075, 8), '#fff4dc', p, [0, 0, 0], [1, 0.5, 1]])];
		case 'flower': {
			const p = [[tor(0.27, 0.05), '#4f9b3f', [0, 0.42, 0], [HALF - 0.15, 0, 0]]];
			for (let i = 0; i < 8; i++) p.push([ball(0.085, 8), ['#ff7fa5', '#ffffff', '#ffd34d', '#58c4e9'][i % 4], [Math.sin(i * 0.785) * 0.28, 0.45 + Math.cos(i * 0.785) * 0.035, Math.cos(i * 0.785) * 0.28], [0, 0, 0], [1, 0.8, 1]]);
			return p;
		}
		case 'beret':
			return [[ball(0.33, 14), L.accent, [0.05, 0.47, -0.03], [0, 0, -0.2], [1, 0.4, 1]], [cyl(0.015, 0.015, 0.08, 5), L.accent, [0.08, 0.62, -0.03]]];
		case 'pot':
			return [[cyl(0.31, 0.29, 0.24, 18), '#c9d4da', [0, 0.5, 0]], [tor(0.31, 0.022), '#93a3ac', [0, 0.39, 0], [HALF, 0, 0]], [cyl(0.025, 0.025, 0.36, 8), DARK, [0.48, 0.45, 0], [0, 0, HALF]]];
	}
	return null;
}

// Каждый герой собран из костей: тело, голова, руки, ноги, инструмент.
export function buildHero(id, skinId = '') {
	const def = heroById(id);
	const sk = SKINS.find((s) => s.id === skinId && s.hero === id);
	const L = { ...def.look, ...(sk ? sk.look : {}) };
	const w = { boom: 1.15, meha: 1.4, fyut: 0.82, volyna: 1.18, lozhkin: 1.02 }[id] || 0.92; // ширина
	const tall = { duda: 1.12, fyut: 0.84, meha: 1.08, struna: 1.14, guslya: 1.05, klavisha: 1.03 }[id] || 1;
	const mat = toon();
	const root = new THREE.Group();
	const body = new THREE.Group();
	root.add(body);
	body.position.y = 0.44;
	const B = {};
	const bone = (name, parent, p, parts) => {
		const g = new THREE.Group();
		g.position.set(...p);
		if (parts.length) {
			const mesh = new THREE.Mesh(bake(parts), mat);
			mesh.castShadow = true;
			g.add(mesh);
		}
		parent.add(g);
		B[name] = g;
		return g;
	};
	const pants = { boom: L.second, duda: '#33405c', dzyn: '#f2e8d8', meha: '#3f4a5a', fyut: L.second, scratch: L.second, bubna: L.second, struna: L.second, lozhkin: '#34507c', guslya: '#6b5a44', volyna: '#f4f0e6', klavisha: '#2a2c3d' }[id];
	for (const sx of [-1, 1]) {
		bone(sx < 0 ? 'legL' : 'legR', root, [sx * 0.13 * w, 0.46, 0], [
			[cap(0.082 * w, 0.24), pants, [0, -0.19, 0]],
			[ball(0.13), L.shoe, [0, -0.39, 0.05], [0, 0, 0], [0.92, 0.6, 1.45]]
		]);
	}

	// Туловище
	const T = [];
	const tw = 0.24 * w;
	if (id === 'duda') T.push([cyl(0.17, 0.33, 0.62, 16), L.main, [0, 0.27, 0]], [cyl(0.335, 0.335, 0.05, 16), L.second, [0, -0.02, 0]], [ball(0.03, 6), DARK, [0, 0.36, 0.215]], [ball(0.03, 6), DARK, [0, 0.2, 0.255]], [tor(0.17, 0.06), L.second, [0, 0.57, 0], [HALF, 0, 0]]);
	else if (id === 'boom') T.push([cap(tw, 0.24), L.main, [0, 0.28, 0]], [box(0.56, 0.06, 0.05), L.accent, [0, 0.42, -0.27], [0, 0, 0.6]], [ball(0.1, 8), L.accent, [0.31, 0.54, 0], [0, 0, 0], [1.2, 0.5, 1.2]], [ball(0.1, 8), L.accent, [-0.31, 0.54, 0], [0, 0, 0], [1.2, 0.5, 1.2]]);
	else if (id === 'dzyn') for (let i = 0; i < 5; i++) T.push([cyl(0.2 + i * 0.004, 0.2 + i * 0.004, 0.105, 16), i % 2 ? L.second : L.main, [0, 0.05 + i * 0.105, 0]]);
	else if (id === 'meha') T.push([ball(0.36, 16), L.main, [0, 0.26, 0], [0, 0, 0], [1.02, 1.08, 0.92]], [cyl(0.355, 0.355, 0.07, 18), DARK, [0, 0.12, 0]], [box(0.11, 0.09, 0.04), GOLD, [0, 0.12, 0.35]]);
	else if (id === 'fyut') T.push([cap(0.2, 0.2), L.main, [0, 0.25, 0]], [tor(0.17, 0.07), L.second, [0, 0.47, -0.02], [HALF, 0, 0]], [box(0.26, 0.28, 0.14), L.accent, [0, 0.28, -0.22]]);
	else if (id === 'bubna') T.push([cap(0.2, 0.18), L.second, [0, 0.33, 0]], [cyl(0.2, 0.44, 0.34, 18), L.main, [0, 0.06, 0]], [cyl(0.445, 0.45, 0.05, 18), L.accent, [0, -0.1, 0]], [cyl(0.32, 0.34, 0.04, 18), L.accent, [0, 0.07, 0]], [ball(0.035, 6), '#ff4b5e', [0.07, 0.46, 0.17]], [ball(0.035, 6), '#ff4b5e', [0, 0.44, 0.19]], [ball(0.035, 6), '#ff4b5e', [-0.07, 0.46, 0.17]]);
	else if (id === 'struna') T.push([cyl(0.18, 0.21, 0.32, 14), L.main, [0, 0.36, 0]], [cyl(0.2, 0.34, 0.42, 16), L.main, [0, 0.02, 0]], [box(0.16, 0.05, 0.05), '#ffffff', [0, 0.5, 0.17]], [tor(0.12, 0.02), '#ffffff', [0, 0.52, 0.03], [HALF, 0, 0]]);
	else if (id === 'lozhkin') T.push([cap(0.23, 0.22), L.main, [0, 0.29, 0]], [cyl(0.25, 0.3, 0.16, 16), L.main, [0, 0.04, 0]], [cyl(0.262, 0.262, 0.07, 16), L.second, [0, 0.13, 0]], [box(0.07, 0.24, 0.03), L.second, [0.08, 0.38, 0.225]], [box(0.06, 0.2, 0.04), L.second, [-0.19, 0, 0.22], [0, 0, 0.15]], [cyl(0.302, 0.306, 0.04, 16), L.second, [0, -0.03, 0]]);
	else if (id === 'guslya') T.push([cyl(0.17, 0.3, 0.58, 14), L.main, [0, 0.24, 0]], [cyl(0.305, 0.305, 0.05, 14), L.accent, [0, -0.03, 0]], [box(0.5, 0.62, 0.06), L.second, [0, 0.2, -0.24], [0.16, 0, 0]], [tor(0.2, 0.07), L.second, [0, 0.52, -0.03], [HALF, 0, 0]], [ball(0.045, 8), L.accent, [0, 0.5, 0.2]]);
	else if (id === 'volyna') {
		T.push([cap(0.27, 0.16), L.main, [0, 0.33, 0]], [cyl(0.29, 0.4, 0.3, 18), L.second, [0, 0.04, 0]], [cyl(0.37, 0.385, 0.035, 18), L.accent, [0, 0, 0]], [box(0.1, 0.62, 0.03), L.second, [0, 0.32, 0.27], [0, 0, 0.7]], [ball(0.08, 8), '#ffffff', [0, 0.04, 0.4], [0, 0, 0], [1, 1.3, 0.6]]);
		for (let i = 0; i < 6; i++) T.push([box(0.03, 0.3, 0.02), L.accent, [Math.sin(i * 1.047) * 0.355, 0.04, Math.cos(i * 1.047) * 0.355], [0, i * 1.047, 0]]);
	} else if (id === 'klavisha') {
		T.push([cap(0.2, 0.24), L.main, [0, 0.28, 0]], [cyl(0.22, 0.34, 0.24, 16), L.main, [0, 0.03, 0]], [tor(0.19, 0.045), L.accent, [0, 0.5, 0], [HALF, 0, 0]]);
		for (let i = 0; i < 12; i++) T.push([box(0.09, 0.09, 0.02), i % 2 ? L.second : L.main, [Math.sin(i * 0.5236) * 0.335, -0.05, Math.cos(i * 0.5236) * 0.335], [-0.3, i * 0.5236, 0, 'YXZ']]);
	} else T.push([cap(0.22, 0.24), L.main, [0, 0.27, 0]], [box(0.05, 0.5, 0.03), L.accent, [0, 0.27, 0.215]], [tor(0.17, 0.05), L.second, [0, 0.5, 0], [HALF, 0, 0]]);
	bone('torso', body, [0, 0, 0], T);

	// Голова
	const H = [[ball(0.27, 18), L.skin, [0, 0.24, 0], [0, 0, 0], [1, 0.98, 0.95]], [ball(0.05, 8), L.skin, [0, 0.2, 0.27]]];
	for (const sx of [-1, 1]) H.push([ball(0.042, 8), DARK, [sx * 0.1, 0.27, 0.235], [0, 0, 0], [0.85, 1.35, 0.6]], [ball(0.055, 8), L.skin, [sx * 0.265, 0.22, 0]]);
	const cover = sk && sk.hat;
	if (id === 'boom') {
		H.push([cap(0.042, 0.15), L.hair, [0.085, 0.135, 0.26], [0, 0.25, HALF - 0.35]], [cap(0.042, 0.15), L.hair, [-0.085, 0.135, 0.26], [0, -0.25, HALF + 0.35]], [ball(0.275, 14), L.hair, [0, 0.27, -0.035], [0, 0, 0], [1, 0.95, 0.95]]);
		if (!cover) H.push([cyl(0.25, 0.22, 0.42, 16), L.main, [0, 0.62, 0]], [cyl(0.255, 0.255, 0.05, 16), L.accent, [0, 0.8, 0]], [cyl(0.24, 0.24, 0.05, 16), L.accent, [0, 0.43, 0]], [box(0.3, 0.03, 0.18), DARK, [0, 0.42, 0.24], [0.25, 0, 0]], [cap(0.06, 0.16), L.second, [0, 0.95, 0.12]]);
	} else if (id === 'duda') {
		H.push([ball(0.31, 16), L.hair, [0, 0.29, -0.055], [0, 0, 0], [1.05, 0.98, 0.92]], [box(0.46, 0.11, 0.1), L.hair, [0, 0.42, 0.18]], [cap(0.09, 0.14), L.hair, [0.25, 0.13, -0.02]], [cap(0.09, 0.14), L.hair, [-0.25, 0.13, -0.02]]);
		if (!cover) H.push([cyl(0.24, 0.42, 0.13, 18), L.main, [0, 0.5, -0.02], [-0.1, 0, 0]], [ball(0.24, 14), L.main, [0, 0.53, -0.03], [0, 0, 0], [1, 0.7, 1]]);
	} else if (id === 'dzyn') {
		H.push([ball(0.285, 16), L.hair, [0, 0.29, -0.045], [0, 0, 0], [1, 0.97, 0.95]], [ball(0.16, 12), L.hair, [0.25, 0.5, -0.06]], [ball(0.16, 12), L.hair, [-0.25, 0.5, -0.06]], [tor(0.09, 0.025), L.main, [0.2, 0.43, -0.04], [0, 0, 0.8]], [tor(0.09, 0.025), L.main, [-0.2, 0.43, -0.04], [0, 0, -0.8]]);
	} else if (id === 'meha') {
		H.push([ball(0.2, 14), L.hair, [0, 0.03, 0.15], [0, 0, 0], [1.15, 1.25, 0.75]], [cap(0.045, 0.13), L.hair, [0.08, 0.13, 0.27], [0, 0.2, HALF - 0.3]], [cap(0.045, 0.13), L.hair, [-0.08, 0.13, 0.27], [0, -0.2, HALF + 0.3]], [box(0.13, 0.04, 0.05), L.hair, [0.1, 0.35, 0.24]], [box(0.13, 0.04, 0.05), L.hair, [-0.1, 0.35, 0.24]], [ball(0.28, 14), L.hair, [0, 0.25, -0.05]]);
		if (!cover) H.push([cyl(0.34, 0.3, 0.1, 18), '#2d3440', [0, 0.47, 0.01]], [cyl(0.27, 0.27, 0.07, 18), L.accent, [0, 0.41, 0]], [box(0.34, 0.03, 0.17), '#15181e', [0, 0.38, 0.25], [0.2, 0, 0]], [ball(0.07, 8), '#e84a5f', [0.22, 0.52, 0.2]]);
	} else if (id === 'fyut') {
		H.push([ball(0.283, 14), L.hair, [0, 0.28, -0.045]], [cone(0.07, 0.16, 6), L.hair, [0.06, 0.42, 0.22], [1.9, 0, 0.2]]);
		if (!cover) H.push([ball(0.285, 16), L.second, [0, 0.34, -0.01], [0, 0, 0], [1.02, 0.78, 1.02]], [box(0.3, 0.03, 0.2), L.main, [0, 0.36, 0.29], [0.12, 0, 0]], [cyl(0.02, 0.02, 0.12, 6), DARK, [0, 0.61, 0]]);
	} else if (id === 'bubna') {
		H.push([ball(0.285, 14), L.hair, [0, 0.28, -0.045]], [cap(0.06, 0.34), L.hair, [0.25, 0.0, -0.06], [0, 0, 0.18]], [cap(0.06, 0.34), L.hair, [-0.25, 0.0, -0.06], [0, 0, -0.18]], [ball(0.07, 8), L.accent, [0.29, -0.2, -0.06]], [ball(0.07, 8), L.accent, [-0.29, -0.2, -0.06]], [tor(0.05, 0.014), GOLD, [0.28, 0.14, 0.03], [0, HALF, 0]], [tor(0.05, 0.014), GOLD, [-0.28, 0.14, 0.03], [0, HALF, 0]]);
		if (!cover) H.push([ball(0.3, 16), L.main, [0, 0.33, -0.04], [0, 0, 0], [1.02, 0.86, 1]], [tor(0.27, 0.03, Math.PI), L.accent, [0, 0.31, 0.06], [-0.25, 0, 0]], [cone(0.13, 0.24, 6), L.main, [0, 0.24, -0.34], [-1.9, 0, 0]]);
	} else if (id === 'struna') {
		H.push([ball(0.285, 16), L.hair, [0, 0.29, -0.05]], [ball(0.15, 12), L.hair, [0, 0.55, -0.12]], [tor(0.08, 0.015), DARK, [0.105, 0.26, 0.255]], [tor(0.08, 0.015), DARK, [-0.105, 0.26, 0.255]], [box(0.06, 0.016, 0.016), DARK, [0, 0.27, 0.27]]);
		if (!cover) H.push([cyl(0.012, 0.012, 0.42, 5), L.accent, [0, 0.55, -0.12], [0, 0, 1.2]]);
	} else if (id === 'lozhkin') {
		H.push([ball(0.3, 16), L.hair, [0, 0.31, -0.03], [0, 0, 0], [1.05, 0.9, 1.02]], [box(0.46, 0.09, 0.08), L.hair, [0, 0.38, 0.23]], [ball(0.05, 8), '#ff9d85', [0.16, 0.17, 0.215]], [ball(0.05, 8), '#ff9d85', [-0.16, 0.17, 0.215]]);
		if (!cover) H.push([tor(0.295, 0.028), L.second, [0, 0.39, -0.01], [HALF, 0, 0]]);
	} else if (id === 'guslya') {
		H.push([ball(0.29, 16), L.hair, [0, 0.29, -0.05]], [cap(0.07, 0.22), L.hair, [0.23, 0.08, 0.02]], [cap(0.07, 0.22), L.hair, [-0.23, 0.08, 0.02]], [ball(0.1, 10), L.hair, [0, 0.06, 0.2], [0, 0, 0], [1, 1.1, 0.7]]);
		if (!cover) H.push([tor(0.283, 0.026), L.accent, [0, 0.39, -0.01], [HALF, 0, 0]], [ball(0.045, 8), '#58d0ea', [0, 0.4, 0.27]]);
	} else if (id === 'volyna') {
		H.push([ball(0.285, 14), L.hair, [0, 0.27, -0.05]], [ball(0.13, 10), L.hair, [0.2, 0.09, 0.09]], [ball(0.13, 10), L.hair, [-0.2, 0.09, 0.09]], [cap(0.045, 0.12), L.hair, [0.08, 0.13, 0.265], [0, 0.2, HALF - 0.2]], [cap(0.045, 0.12), L.hair, [-0.08, 0.13, 0.265], [0, -0.2, HALF + 0.2]]);
		if (!cover) H.push([ball(0.34, 14), L.second, [0.03, 0.47, -0.02], [0, 0, -0.14], [1, 0.42, 1]], [cyl(0.275, 0.275, 0.07, 16), L.accent, [0, 0.4, 0]], [ball(0.08, 8), '#ff4b5e', [0.04, 0.63, -0.02]]);
	} else if (id === 'klavisha') {
		H.push([ball(0.285, 14), L.hair, [0, 0.3, -0.05]], [ball(0.21, 12), L.hair, [0, 0.52, -0.05]], [ball(0.11, 10), L.hair, [0.25, 0.32, 0.04]], [ball(0.11, 10), L.hair, [-0.25, 0.32, 0.04]], [box(0.15, 0.05, 0.03), L.accent, [0.105, 0.31, 0.262], [0, 0, 0.3]], [box(0.15, 0.05, 0.03), L.accent, [-0.105, 0.31, 0.262], [0, 0, -0.3]], [box(0.16, 0.09, 0.03), '#1d2030', [0.105, 0.27, 0.262]], [box(0.16, 0.09, 0.03), '#1d2030', [-0.105, 0.27, 0.262]]);
		if (!cover) H.push([ball(0.13, 10), L.hair, [0, 0.72, -0.05]], [box(0.16, 0.09, 0.05), L.accent, [0.12, 0.66, 0.06], [0, 0, 0.5]], [box(0.16, 0.09, 0.05), L.accent, [-0.03, 0.66, 0.08], [0, 0, -0.5]]);
	} else {
		H.push([ball(0.05, 6), L.skin, [0, 0.12, 0.25]], [box(0.42, 0.1, 0.06), DARK, [0, 0.28, 0.24]], [box(0.17, 0.07, 0.04), L.accent, [0.1, 0.28, 0.265]], [box(0.17, 0.07, 0.04), L.accent, [-0.1, 0.28, 0.265]], [tor(0.3, 0.035, Math.PI), L.second, [0, 0.27, 0]], [cyl(0.11, 0.11, 0.09, 14), L.main, [0.31, 0.24, 0], [0, 0, HALF]], [cyl(0.11, 0.11, 0.09, 14), L.main, [-0.31, 0.24, 0], [0, 0, HALF]]);
		if (!cover) for (let i = 0; i < 5; i++) H.push([cone(0.075, 0.3 - Math.abs(i - 1.5) * 0.03, 6), L.hair, [0, 0.55 - i * 0.05, 0.16 - i * 0.1], [-0.15 - i * 0.28, 0, 0]]);
	}
	const hat = cover && hats(sk.hat, L);
	if (hat) H.push(...hat);
	bone('head', body, [0, { duda: 0.6, dzyn: 0.55, meha: 0.6 }[id] || 0.54, 0], H);
	if (id === 'fyut' && !cover) bone('prop', B.head, [0, 0.67, 0], [[box(0.5, 0.02, 0.08), L.accent], [box(0.08, 0.021, 0.5), L.main]]);

	// Руки и инструмент
	const sleeve = id === 'dzyn' || id === 'bubna' ? L.second : L.main;
	const arm = (extra = []) => [[cap(0.07, 0.22), sleeve, [0, -0.14, 0]], [ball(0.085, 10), id === 'boom' ? '#ffffff' : L.skin, [0, -0.32, 0]], ...extra];
	const shX = tw + 0.07;
	const cymbal = (sx) => [[cyl(0.25, 0.27, 0.025, 20), L.accent, [sx * -0.03, -0.38, 0.02], [0, 0, HALF]], [ball(0.07, 8), GOLD, [sx * 0.02, -0.38, 0.02]]];
	const stick = [[cyl(0.018, 0.022, 0.42, 6), '#e8c48a', [0, -0.42, 0.12], [1.1, 0, 0]], [ball(0.07, 8), L.second, [0, -0.52, 0.31]]];
	const spoon = [[cyl(0.025, 0.02, 0.4, 6), GOLD, [0, -0.36, 0.22], [HALF, 0, 0]], [ball(0.11, 10), L.second, [0, -0.36, 0.46], [0, 0, 0], [0.9, 0.5, 1.25]], [ball(0.05, 8), GOLD, [0, -0.32, 0.46], [0, 0, 0], [1, 0.5, 1]]];
	const drumlet = [[tor(0.23, 0.045), L.accent, [0, -0.36, 0.22], [0, HALF, 0]], [cyl(0.225, 0.225, 0.03, 20), '#fff6e2', [0, -0.36, 0.22], [0, 0, HALF]], ...[0, 1, 2, 3, 4].map((i) => [ball(0.04, 6), '#ffffff', [0, -0.36 + Math.sin(i * 1.257) * 0.24, 0.22 + Math.cos(i * 1.257) * 0.24]])];
	const hold = { dzyn: [cymbal(-1), cymbal(1)], boom: [stick, stick], lozhkin: [spoon, spoon], bubna: [[], drumlet] }[id] || [[], []];
	bone('armL', body, [-shX, 0.46, 0], arm(hold[0]));
	bone('armR', body, [shX, 0.46, 0], arm(hold[1]));

	const I = [];
	if (id === 'boom') {
		I.push([cyl(0.38, 0.38, 0.28, 22), L.main, [0, 0.22, 0.47], [HALF, 0, 0]], [cyl(0.355, 0.355, 0.3, 22), '#fff8ea', [0, 0.22, 0.47], [HALF, 0, 0]], [tor(0.38, 0.03), L.accent, [0, 0.22, 0.61]], [tor(0.38, 0.03), L.accent, [0, 0.22, 0.33]], [ball(0.13, 10), L.accent, [0, 0.22, 0.6], [0, 0, 0], [1, 1, 0.25]]);
	} else if (id === 'duda') {
		I.push([cyl(0.03, 0.03, 0.7, 8), GOLD, [0, 0, 0.5], [HALF, 0, 0]], [cyl(0.19, 0.035, 0.26, 18), GOLD, [0, 0, 0.94], [HALF, 0, 0]], [tor(0.19, 0.022), '#ffe08a', [0, 0, 1.07]], [tor(0.085, 0.024), GOLD, [0, -0.09, 0.52], [0, HALF, 0], [2, 1, 1]]);
		for (let i = 0; i < 3; i++) I.push([cyl(0.03, 0.03, 0.13, 8), '#ffe08a', [0, 0.05, 0.42 + i * 0.09]]);
	} else if (id === 'fyut') {
		I.push([cyl(0.035, 0.05, 0.5, 10), L.second, [0, -0.02, 0.42], [HALF - 0.12, 0, 0]], [cyl(0.056, 0.056, 0.05, 10), L.accent, [0, -0.05, 0.64], [HALF - 0.12, 0, 0]]);
	} else if (id === 'scratch') {
		I.push([box(0.86, 0.09, 0.42), L.second, [0, 0.14, 0.42]], [cyl(0.16, 0.16, 0.03, 18), DARK, [-0.22, 0.2, 0.42]], [cyl(0.16, 0.16, 0.03, 18), DARK, [0.22, 0.2, 0.42]], [cyl(0.055, 0.055, 0.035, 10), L.accent, [-0.22, 0.2, 0.42]], [cyl(0.055, 0.055, 0.035, 10), L.main, [0.22, 0.2, 0.42]], [box(0.05, 0.05, 0.16), L.accent, [0, 0.2, 0.42]]);
	}
	else if (id === 'struna') {
		const W = L.accent;
		I.push([ball(0.27, 14), W, [0.02, 0.0, 0.42], [0, 0, 0], [1, 1, 0.5]], [ball(0.21, 14), W, [0.02, 0.32, 0.42], [0, 0, 0], [1, 1, 0.5]], [box(0.07, 0.62, 0.06), '#3a2018', [0.02, 0.66, 0.45]], [box(0.02, 0.9, 0.015), '#fff3d6', [0, 0.42, 0.56]], [box(0.02, 0.9, 0.015), '#fff3d6', [0.05, 0.42, 0.56]], [ball(0.07, 8), W, [0.02, 1.0, 0.45]], [box(0.18, 0.04, 0.04), '#3a2018', [0.02, 0.02, 0.56]], [cyl(0.015, 0.01, 0.2, 5), DARK, [0.02, -0.34, 0.42]]);
	} else if (id === 'guslya') {
		I.push([box(0.72, 0.06, 0.34), L.accent, [0.02, 0.2, 0.4], [0.45, 0, 0.12]], [box(0.62, 0.02, 0.26), '#fff0cf', [0.02, 0.235, 0.41], [0.45, 0, 0.12]]);
		for (let i = 0; i < 5; i++) I.push([box(0.58, 0.012, 0.012), '#8a5a24', [0.02, 0.26 - (i - 2) * 0.022, 0.42 + (i - 2) * 0.05], [0.45, 0, 0.12]]);
	} else if (id === 'volyna') {
		I.push([ball(0.27, 14), L.second, [0.1, 0.26, 0.34], [0, 0, 0.3], [1.25, 0.85, 0.75]], [cyl(0.03, 0.045, 0.5, 8), DARK, [0, 0.02, 0.5], [-0.5, 0, 0]], [cyl(0.02, 0.02, 0.3, 6), DARK, [0, 0.5, 0.36], [0.5, 0, 0]]);
		for (let i = 0; i < 3; i++) I.push([cyl(0.03, 0.03, 0.72, 8), DARK, [0.26 + i * 0.09, 0.72, 0.18 - i * 0.05], [-0.2, 0, -0.25 - i * 0.12]], [cyl(0.05, 0.04, 0.09, 8), L.accent, [0.35 + i * 0.13, 1.06, 0.11 - i * 0.05], [-0.2, 0, -0.25 - i * 0.12]]);
	} else if (id === 'klavisha') {
		I.push([box(0.92, 0.08, 0.26), L.accent, [0.03, 0.2, 0.36], [0.5, 0, 0.18]], [box(0.8, 0.03, 0.17), '#ffffff', [0.03, 0.245, 0.4], [0.5, 0, 0.18]], [box(0.2, 0.06, 0.12), L.accent, [-0.5, 0.11, 0.36], [0.5, 0, 0.18]]);
		for (let i = 0; i < 7; i++) I.push([box(0.045, 0.03, 0.09), DARK, [-0.29 + i * 0.107, 0.215 + i * 0.019, 0.375], [0.5, 0, 0.18]]);
	}
	if (id === 'meha') {
		bone('boxL', body, [-0.24, 0.27, 0.44], [[box(0.12, 0.44, 0.24), L.accent], [box(0.03, 0.36, 0.18), '#fff', [-0.07, 0, 0.01]]]);
		bone('boxR', body, [0.24, 0.27, 0.44], [[box(0.12, 0.44, 0.24), L.accent], [box(0.03, 0.36, 0.18), DARK, [0.07, 0, 0.01]]]);
		const f = [];
		for (let i = 0; i < 7; i++) f.push([box(0.045, i % 2 ? 0.34 : 0.4, i % 2 ? 0.17 : 0.21), i % 2 ? DARK : L.second, [-0.15 + i * 0.05, 0, 0]]);
		bone('bellows', body, [0, 0.27, 0.44], f);
	} else if (I.length) bone('inst', id === 'duda' || id === 'fyut' ? B.head : body, id === 'duda' || id === 'fyut' ? [0, 0.12, 0] : [0, 0, 0], I);

	const rest = { boom: [-0.95, 0.12], duda: [-1.75, -0.32], dzyn: [-0.7, -0.35], meha: [-0.85, 0.1], fyut: [-1.7, -0.4], scratch: [-1.0, -0.12], bubna: [-0.6, 0.25], struna: [-1.05, -0.2], lozhkin: [-0.75, 0.1], guslya: [-0.95, -0.15], volyna: [-0.9, -0.1], klavisha: [-0.95, -0.12] }[id];
	root.scale.setScalar(tall);
	let t = Math.random() * 9;
	let swing = 1;
	return {
		root, mat, B, height: 1.75 * tall,
		strike() {
			swing = 0;
		},
		tick(dt, moving = 0, beat = 0) {
			t += dt * (moving ? 11.5 : 2.6);
			swing = Math.min(1, swing + dt * 4.2);
			const s = Math.sin(t);
			const k = Math.sin(swing * Math.PI);
			B.legL.rotation.x = moving ? s * 0.95 : 0;
			B.legR.rotation.x = moving ? -s * 0.95 : 0;
			body.position.y = 0.44 + (moving ? Math.abs(Math.cos(t)) * 0.07 : (1 - beat) * 0.025);
			body.rotation.x = (moving ? 0.13 : 0) - k * 0.12;
			body.rotation.z = moving ? s * 0.05 : 0;
			B.head.rotation.x = moving ? -0.08 : (1 - beat) * 0.07;
			B.head.rotation.z = moving ? 0 : Math.sin(t * 0.5) * 0.05;
			const sway = moving ? s * 0.14 : Math.sin(t) * 0.04;
			B.armL.rotation.set(rest[0] + sway, 0, -rest[1]);
			B.armR.rotation.set(rest[0] - sway, 0, rest[1]);
			if (id === 'boom') {
				B.armL.rotation.x -= k * 1.1;
				B.armR.rotation.x -= Math.sin(Math.min(1, swing * 1.4) * Math.PI) * 0.9;
			} else if (id === 'dzyn') {
				B.armR.rotation.x -= k * 1.5;
				B.armL.rotation.z = -rest[1] - k * 0.6;
				B.armR.rotation.z = rest[1] + k * 0.4;
			} else if (id === 'meha') {
				const open = 0.16 + k * 0.24 + Math.sin(t * 0.7) * 0.03;
				B.boxL.position.x = -open - 0.07;
				B.boxR.position.x = open + 0.07;
				B.bellows.scale.x = open / 0.17;
				B.armL.rotation.z = -rest[1] - k * 0.5;
				B.armR.rotation.z = rest[1] + k * 0.5;
			} else if (id === 'bubna') {
				B.armR.rotation.x -= k * 1.7;
				B.armR.rotation.z = rest[1] + k * 0.5;
				B.armL.rotation.z = -rest[1] - 0.5 - Math.sin(t * 0.8) * 0.2;
			} else if (id === 'lozhkin') {
				B.armR.rotation.x -= k * 1.2;
				B.armL.rotation.x -= Math.sin(Math.min(1, swing * 1.5) * Math.PI) * 1.2;
			} else if (id === 'scratch' || id === 'klavisha' || id === 'guslya') B.armR.rotation.z = rest[1] + Math.sin(swing * 18) * 0.4 * (1 - swing);
			if (B.inst && id !== 'scratch') B.inst.scale.setScalar(1 + k * 0.16);
			if (B.prop) B.prop.rotation.y += dt * (moving ? 22 : 5);
		},
		dispose() {
			root.traverse((o) => o.geometry && o.geometry.dispose());
			mat.dispose();
		}
	};
}

// Снаряды
const cache = {};
const memo = (k, f) => (cache[k] ||= f());
export const shotGeo = (kind) =>
	memo(kind, () => {
		switch (kind) {
			case 'wave':
				return bake([[tor(0.32, 0.055, Math.PI * 0.75, 12), '#ffffff', [0, 0, -0.2], [HALF, 0, Math.PI * 0.125]], [tor(0.2, 0.04, Math.PI * 0.75, 10), '#ffd76b', [0, 0, -0.24], [HALF, 0, Math.PI * 0.125]]]);
			case 'blast':
				return bake([[ball(0.2, 12), '#ffcf3d', [0, 0, 0.1], [0, 0, 0], [1, 0.85, 1.25]], [cyl(0.028, 0.028, 0.42, 6), '#ffcf3d', [0.17, 0.2, 0.1]], [box(0.05, 0.08, 0.2), '#ffcf3d', [0.17, 0.38, 0.02]], [cone(0.13, 0.5, 8), '#fff2b8', [0, 0, -0.28], [-HALF, 0, 0]]]);
			case 'fanfare':
				return bake([[tor(1.3, 0.13, Math.PI, 24), '#ffcf3d', [0, 0, -0.6], [HALF, 0, 0]], [tor(0.95, 0.1, Math.PI, 20), '#fff2b8', [0, 0, -0.75], [HALF, 0, 0]], [tor(0.6, 0.08, Math.PI, 16), '#ff8a3d', [0, 0, -0.85], [HALF, 0, 0]]]);
			case 'cymbal':
				return bake([[cyl(0.33, 0.36, 0.05, 20), GOLD], [ball(0.12, 10), '#ffe08a', [0, 0.03, 0], [0, 0, 0], [1, 0.6, 1]], [tor(0.24, 0.012), '#b98420', [0, 0.03, 0], [HALF, 0, 0]]]);
			case 'stream':
				return bake([[ball(0.13, 10), '#ff5a45', [0, 0, 0], [0, 0, 0], [1.2, 0.85, 1]], [cyl(0.022, 0.022, 0.34, 5), '#ff5a45', [0.12, 0.17, 0]], [box(0.13, 0.05, 0.03), '#ff5a45', [0.17, 0.33, 0]]]);
			case 'whistle':
				return bake([[cone(0.11, 0.42, 6), '#ff7fa5', [0, 0, 0], [HALF, 0, 0]], [cone(0.07, 0.3, 6), '#fff', [0, 0, -0.18], [-HALF, 0, 0]]]);
			case 'bird':
				return bake([[cone(0.09, 0.44, 4), '#ffffff', [0, 0, 0], [HALF, 0, 0]], [box(0.62, 0.02, 0.18), '#dff6ff', [0, 0.03, -0.04]], [cone(0.05, 0.1, 4), '#ff7fa5', [0, 0, 0.24], [HALF, 0, 0]]]);
			case 'lob':
				return bake([[box(0.42, 0.42, 0.42), '#2a2140'], [cyl(0.15, 0.15, 0.44, 14), '#5cf0c8'], [cyl(0.15, 0.15, 0.44, 14), '#5cf0c8', [0, 0, 0], [HALF, 0, 0]], [cyl(0.07, 0.07, 0.46, 10), '#2a2140'], [cyl(0.07, 0.07, 0.46, 10), '#2a2140', [0, 0, 0], [HALF, 0, 0]]]);
			case 'tower':
				return bake([[box(0.7, 1.3, 0.6), '#2a2140', [0, 0.65, 0]], [cyl(0.25, 0.25, 0.04, 18), '#5cf0c8', [0, 0.4, 0.3], [HALF, 0, 0]], [cyl(0.16, 0.16, 0.05, 16), '#6b3fc4', [0, 0.4, 0.31], [HALF, 0, 0]], [cyl(0.16, 0.16, 0.04, 16), '#5cf0c8', [0, 0.95, 0.3], [HALF, 0, 0]], [box(0.74, 0.07, 0.64), '#6b3fc4', [0, 1.3, 0]]]);
			case 'boomer':
				return bake([[tor(0.34, 0.07), '#ffd75e', [0, 0, 0], [HALF, 0, 0]], [cyl(0.33, 0.33, 0.04, 20), '#fff6e2'], ...[0, 1, 2, 3, 4, 5].map((i) => [ball(0.065, 6), '#1fa3a0', [Math.sin(i * 1.047) * 0.36, 0, Math.cos(i * 1.047) * 0.36]])]);
			case 'pluck':
				return bake([[box(0.09, 0.09, 1.5), '#ffe3a1', [0, 0, -0.4]], [tor(0.26, 0.05, Math.PI, 12), '#c4703a', [0, 0, 0.1], [HALF, 0, 0]], [tor(0.18, 0.04, Math.PI, 12), '#ffffff', [0, 0, -0.2], [HALF, 0, 0]]]);
			case 'spoons':
				return bake([[cyl(0.03, 0.025, 0.42, 6), GOLD, [0, 0, -0.18], [HALF, 0, 0]], [ball(0.13, 10), '#d62f2f', [0, 0, 0.13], [0, 0, 0], [0.9, 0.5, 1.25]], [ball(0.06, 8), GOLD, [0, 0.05, 0.13], [0, 0, 0], [1, 0.5, 1]]]);
			case 'harp':
				return bake([[ball(0.13, 10), '#7fa2ff', [0, 0, 0], [0, 0, 0], [1.2, 0.85, 1]], [cyl(0.022, 0.022, 0.34, 5), '#7fa2ff', [0.12, 0.17, 0]], [ball(0.05, 6), '#ffffff', [0.12, 0.36, 0]]]);
			case 'sling':
				return bake([[ball(0.2, 10), '#8a5a34'], [cone(0.17, 0.7, 8), '#ffe3a1', [0, 0, -0.4], [-HALF, 0, 0]]]);
			case 'cloud':
				return bake([[ball(0.26, 10), '#a8324a', [0, 0, 0], [0, 0, 0], [1.2, 0.9, 0.9]], [cyl(0.03, 0.03, 0.4, 6), DARK, [0.1, 0.25, 0], [0, 0, -0.4]], [cyl(0.03, 0.03, 0.4, 6), DARK, [-0.1, 0.25, 0], [0, 0, 0.4]]]);
			case 'shaker':
				return bake([[ball(0.24, 12), '#ff7fa5', [0, 0.1, 0]], [cyl(0.04, 0.04, 0.34, 8), '#ffffff', [0, -0.2, 0]], [tor(0.24, 0.03), '#ffd84a', [0, 0.1, 0], [HALF, 0, 0]]]);
			case 'key':
				return bake([[box(0.42, 1.1, 0.42), '#ffffff', [0, 0.55, 0]], [box(0.2, 0.7, 0.5), DARK, [0.16, 0.78, 0]], [box(0.46, 0.08, 0.46), '#ff5a7a', [0, 0.04, 0]]]);
			case 'piano':
				return bake([[box(2.3, 0.7, 1.7), '#17191f', [0, 1.15, -0.1]], [box(2.36, 0.08, 1.8), '#2c303b', [0, 1.55, -0.1]], [box(2.1, 0.12, 0.5), '#17191f', [0, 0.95, 0.95]], [box(1.9, 0.05, 0.36), '#ffffff', [0, 1.03, 0.98]], [box(1.5, 0.05, 1.3), '#c98a3a', [0, 1.62, -0.1], [0.5, 0, 0]], ...[[-0.9, 0.7], [0.9, 0.7], [0, -0.8]].map(([x, z]) => [cyl(0.1, 0.07, 0.85, 8), '#17191f', [x, 0.42, z]]), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [box(0.09, 0.05, 0.2), '#17191f', [-0.8 + i * 0.23, 1.06, 0.9]])]);
			case 'metronome':
				return bake([[new THREE.CylinderGeometry(0.1, 0.32, 0.72, 4, 1), '#b5402e', [0, 0.36, 0], [0, 0.785, 0]], [box(0.3, 0.46, 0.02), '#fff1c9', [0, 0.32, 0.2], [-0.32, 0, 0]], [box(0.025, 0.52, 0.02), DARK, [0.05, 0.42, 0.2], [-0.32, 0, -0.35]], [ball(0.05, 8), GOLD, [0.12, 0.56, 0.16]]]);
			case 'hotrec':
				return bake([[cyl(0.36, 0.36, 0.05, 24), DARK], [cyl(0.13, 0.13, 0.06, 16), '#ff4b2b'], [tor(0.36, 0.05), '#ff8a2f', [0, 0, 0], [HALF, 0, 0]], [cone(0.12, 0.3, 6), '#ffcf3d', [0.2, 0.18, 0]], [cone(0.14, 0.38, 6), '#ff5a2b', [-0.12, 0.2, 0.12]], [cone(0.12, 0.3, 6), '#ffcf3d', [-0.06, 0.18, -0.2]]]);
			case 'boss': {
				const p = [[box(2.5, 1.5, 1.4), '#7b1f3a', [0, 1.1, 0]], [box(2.7, 0.22, 1.6), GOLD, [0, 0.36, 0]], [box(2.7, 0.18, 1.6), GOLD, [0, 1.9, 0]], [cyl(0.55, 0.55, 0.2, 24), '#fff1c9', [0, 1.1, 0.72], [HALF, 0, 0]], [tor(0.55, 0.07), GOLD, [0, 1.1, 0.82]], [ball(0.13, 10), DARK, [-0.2, 1.22, 0.83], [0, 0, 0], [0.8, 1.2, 0.5]], [ball(0.13, 10), DARK, [0.2, 1.22, 0.83], [0, 0, 0], [0.8, 1.2, 0.5]], [box(0.62, 0.1, 0.08), '#e33b4b', [0, 0.87, 0.83]], [box(0.34, 0.07, 0.06), DARK, [-0.22, 1.42, 0.84], [0, 0, -0.35]], [box(0.34, 0.07, 0.06), DARK, [0.22, 1.42, 0.84], [0, 0, 0.35]]];
				for (let i = 0; i < 7; i++) p.push([cyl(0.13, 0.13, 1.5 - Math.abs(i - 3) * 0.24, 12), i % 2 ? '#ffe08a' : GOLD, [-0.96 + i * 0.32, 2.6 - Math.abs(i - 3) * 0.12, -0.25]], [cyl(0.17, 0.13, 0.12, 12), '#fff1c9', [-0.96 + i * 0.32, 3.36 - Math.abs(i - 3) * 0.24, -0.25]]);
				for (const s of [-1, 1]) p.push([cyl(0.5, 0.5, 0.3, 20), '#2f9aa8', [s * 1.45, 1.05, 0.2], [0, 0, HALF]], [cyl(0.44, 0.44, 0.34, 20), '#fff1c9', [s * 1.45, 1.05, 0.2], [0, 0, HALF]], [ball(0.2, 10), '#ff8a3d', [s * 1.1, 0.1, 0.4]], [ball(0.2, 10), '#ff8a3d', [s * 1.1, 0.1, -0.4]]);
				return bake(p);
			}
			case 'gift':
				return giftGeo('#e33b4b', '#fff1c9');
			case 'balloon':
				return bake([[ball(0.42, 16), '#ff8a3d', [0, 1.55, 0], [0, 0, 0], [1, 1.15, 1]], [cone(0.07, 0.1, 6), '#ff8a3d', [0, 1.05, 0]], [cyl(0.008, 0.008, 0.6, 4), '#ffffff', [0, 0.74, 0]]]);
			case 'volume':
				return bake([[box(0.16, 0.2, 0.12), '#ff4b2b', [-0.12, 0, 0]], [cone(0.22, 0.26, 4), '#ff4b2b', [0, 0, 0], [0, 0, HALF]], [tor(0.16, 0.03, Math.PI, 10), '#fff', [0.12, 0, 0], [0, 0, -HALF]], [tor(0.27, 0.03, Math.PI, 12), '#fff', [0.12, 0, 0], [0, 0, -HALF]]]);
		}
	});
export const giftGeo = (a, b, s = 1) =>
	bake([
		[box(0.62 * s, 0.46 * s, 0.62 * s), a, [0, 0.23 * s, 0]], [box(0.7 * s, 0.13 * s, 0.7 * s), a, [0, 0.5 * s, 0]],
		[box(0.13 * s, 0.6 * s, 0.72 * s), b, [0, 0.285 * s, 0]], [box(0.72 * s, 0.6 * s, 0.13 * s), b, [0, 0.285 * s, 0]],
		[tor(0.12 * s, 0.04 * s), b, [0.12 * s, 0.66 * s, 0], [0, 0, 0.4]], [tor(0.12 * s, 0.04 * s), b, [-0.12 * s, 0.66 * s, 0], [0, 0, -0.4]]
	]);
