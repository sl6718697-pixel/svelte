import * as THREE from '../lib/three.module.js';
import { N, gridOf } from './data.js';
import { bake, toon, box, cyl, ball, cone, tor } from './models.js';

const HALF = Math.PI / 2;
const C = (N - 1) / 2;
export const toWorld = (c, r) => [c - C, r - C];
export const toTile = (x, z) => [Math.round(x + C), Math.round(z + C)];
const hash = (a, b) => {
	const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return s - Math.floor(s);
};
export const SPAWNS = {
	solo: [[2, 2], [13, 1], [24, 2], [25, 13], [24, 24], [13, 25], [2, 24], [1, 13]],
	duel: [[13, 25], [13, 1]],
	boss: [[13, 5]],
	a: [[10, 25], [13, 25], [16, 25]],
	b: [[16, 1], [13, 1], [10, 1]]
};

function tallGeo(kind) {
	switch (kind) {
		case 'chimney':
			return bake([[box(0.74, 1.7, 0.74), '#a8483c', [0, 0.85, 0]], [box(0.9, 0.16, 0.9), '#e8b89a', [0, 1.7, 0]], [cyl(0.16, 0.2, 0.4, 10), '#5b2f45', [0.14, 1.95, 0]], [cyl(0.12, 0.15, 0.3, 10), '#5b2f45', [-0.18, 1.9, 0.1]]]);
		case 'umbrella': {
			const p = [[cyl(0.05, 0.05, 1.7, 8), '#fff', [0, 0.85, 0]], [cyl(0.34, 0.38, 0.4, 14), '#4f9b3f', [0, 0.2, 0]]];
			for (let i = 0; i < 8; i++) p.push([new THREE.ConeGeometry(0.98, 0.42, 1, 1, true, (i * Math.PI) / 4, Math.PI / 4), i % 2 ? '#fff6e2' : '#e23f3a', [0, 1.75, 0]]);
			return bake(p);
		}
		case 'palm': {
			const p = [[cyl(0.36, 0.28, 0.45, 12), '#c96f45', [0, 0.22, 0]], [cyl(0.09, 0.13, 1.4, 8), '#8a6a3e', [0, 1, 0]]];
			for (let i = 0; i < 7; i++) p.push([ball(0.5, 8), i % 2 ? '#2f9a5a' : '#58b85c', [Math.sin(i * 0.9) * 0.45, 1.75, Math.cos(i * 0.9) * 0.45], [0.35, i * 0.9, 0], [0.32, 0.1, 1.1]]);
			return bake(p);
		}
		case 'fir':
			return bake([[cyl(0.13, 0.15, 0.4, 8), '#6b4630', [0, 0.2, 0]], [cone(0.62, 0.9, 9), '#1f6b57', [0, 0.75, 0]], [cone(0.48, 0.8, 9), '#2b8a6d', [0, 1.25, 0]], [cone(0.32, 0.65, 9), '#ffffff', [0, 1.72, 0]], [ball(0.08, 8), '#ffcf3d', [0, 2.08, 0]], [ball(0.07, 6), '#ff4b2b', [0.36, 0.72, 0.28]], [ball(0.07, 6), '#5cc8ff', [-0.34, 0.98, 0.22]], [ball(0.07, 6), '#ffcf3d', [0.12, 1.2, 0.36]]]);
		case 'mast': {
			const p = [[cyl(0.07, 0.1, 2.3, 8), '#8a5a34', [0, 1.15, 0]], [cyl(0.34, 0.38, 0.5, 14), '#b5703a', [0, 0.25, 0]], [tor(0.36, 0.03), '#4a3a30', [0, 0.38, 0], [HALF, 0, 0]], [box(0.62, 0.3, 0.03), '#ff5a45', [0.34, 2.05, 0]], [box(0.62, 0.1, 0.035), '#ffffff', [0.34, 2.05, 0]]];
			return bake(p);
		}
		case 'press':
			return bake([[cyl(0.42, 0.45, 0.4, 16), '#2a2838', [0, 0.2, 0]], [cyl(0.4, 0.4, 0.08, 20), '#17191f', [0, 0.44, 0]], [cyl(0.13, 0.13, 0.09, 12), '#ff4b2b', [0, 0.45, 0]], [cyl(0.09, 0.09, 1, 10), '#c9d0dc', [0, 1.1, 0]], [box(0.86, 0.34, 0.86), '#4fa3a8', [0, 1.65, 0]], [cyl(0.34, 0.38, 0.14, 16), '#e0a030', [0, 1.4, 0]]]);
		case 'lolly': {
			const p = [[cyl(0.05, 0.05, 1.5, 8), '#ffffff', [0, 0.75, 0]], [cyl(0.32, 0.38, 0.3, 14), '#58c4e9', [0, 0.15, 0]]];
			for (let i = 0; i < 4; i++) p.push([tor(0.1 + i * 0.13, 0.075, Math.PI * 2, 18), i % 2 ? '#ffffff' : '#f5387a', [0, 1.75, 0], [-0.5, 0, 0]]);
			return bake(p);
		}
		case 'candle': {
			const p = [[cyl(0.3, 0.36, 0.14, 14), '#e3b04b', [0, 0.07, 0]], [cyl(0.05, 0.07, 1.5, 8), '#e3b04b', [0, 0.8, 0]], [box(0.8, 0.06, 0.06), '#e3b04b', [0, 1.45, 0]]];
			for (const x of [-0.37, 0, 0.37]) p.push([cyl(0.07, 0.07, 0.3, 8), '#fff6e2', [x, 1.63 + (x ? 0 : 0.12), 0]], [cone(0.06, 0.18, 8), '#ffb52e', [x, 1.87 + (x ? 0 : 0.12), 0]]);
			return bake(p);
		}
		case 'mushroom':
			return bake([[cyl(0.17, 0.25, 1.1, 12), '#f3e6cc', [0, 0.55, 0]], [ball(0.72, 16), '#d8402e', [0, 1.15, 0], [0, 0, 0], [1, 0.62, 1]], [cyl(0.7, 0.3, 0.12, 18), '#ffe9cf', [0, 1.1, 0]], ...[[0.3, 1.5, 0.25], [-0.32, 1.48, 0.22], [0.05, 1.6, -0.1], [0.4, 1.35, -0.3], [-0.35, 1.42, -0.3], [0, 1.4, 0.52]].map((q) => [ball(0.12, 8), '#fff6e2', q, [0, 0, 0], [1, 0.5, 1]])]);
		default:
			return bake([[cyl(0.16, 0.24, 0.3, 10), '#232c44', [0, 0.15, 0]], [cyl(0.05, 0.06, 1.9, 8), '#232c44', [0, 1, 0]], [ball(0.21, 12), '#fff3b8', [0, 2.05, 0]], [cyl(0.03, 0.15, 0.08, 10), '#232c44', [0, 2.24, 0]]]);
	}
}
function wallGeo(id, t) {
	const p = [[box(1, 0.92, 1), t.wall, [0, 0.46, 0]]];
	if (t.top === 'stripes') {
		for (let i = 0; i < 4; i++) p.push([box(0.26, 0.09, 1.12), i % 2 ? '#fff6e2' : '#2f9aa8', [-0.375 + i * 0.25, 1.02, 0], [0.1, 0, 0]]);
		p.push([ball(0.15, 8), '#4f9b3f', [-0.2, 0.62, 0.48]], [ball(0.13, 8), '#e23f3a', [0.18, 0.6, 0.48]]);
	} else if (id === 'garden') {
		p.push([box(0.84, 0.1, 0.84), '#5a3b2c', [0, 0.94, 0]], [ball(0.3, 8), t.top, [-0.2, 1.05, 0.14]], [ball(0.34, 8), '#6cc06a', [0.2, 1.05, -0.12]], [ball(0.09, 6), '#ff7fa5', [0.1, 1.33, 0.12]], [ball(0.08, 6), '#fff', [-0.26, 1.3, 0.2]]);
	} else if (id === 'rink') {
		p.push([box(1.04, 0.2, 1.04), t.top, [0, 0.98, 0]], [box(1.01, 0.1, 1.01), '#8cc3e6', [0, 0.3, 0]]);
	} else if (id === 'depot') {
		p.push([box(1.02, 0.12, 1.02), t.top, [0, 0.96, 0]], [box(1.01, 0.28, 0.6), '#ffe7a0', [0, 0.58, 0]], [box(0.6, 0.28, 1.01), '#ffe7a0', [0, 0.58, 0]]);
	} else if (id === 'pier') {
		p.push([box(1.05, 0.12, 1.05), t.top, [0, 0.97, 0]], [box(1.02, 0.12, 1.02), t.top, [0, 0.45, 0]], [ball(0.1, 8), '#ff7a4d', [0, 0.7, 0.52], [0, 0, 0], [1, 1, 0.4]]);
	} else if (id === 'factory') {
		p.push([box(1.04, 0.12, 1.04), t.top, [0, 0.97, 0]]);
		for (let i = 0; i < 3; i++) p.push([box(0.16, 0.5, 1.02), t.top, [-0.34 + i * 0.34, 0.45, 0], [0, 0, 0.5]]);
	} else if (id === 'park') {
		for (let i = 0; i < 4; i++) p.push([box(0.26, 0.12, 1.06), i % 2 ? t.top : '#58c4e9', [-0.375 + i * 0.25, 0.97, 0]]);
		p.push([ball(0.07, 6), '#ffe08a', [-0.25, 0.7, 0.51]], [ball(0.07, 6), '#ffe08a', [0.25, 0.7, 0.51]]);
	} else if (id === 'theatre') {
		p.push([box(1.05, 0.1, 1.05), t.top, [0, 0.96, 0]], [box(0.6, 0.45, 1.01), '#a4233c', [0, 0.46, 0]], [box(1.02, 0.06, 1.02), t.top, [0, 0.12, 0]]);
	} else if (id === 'glade') {
		p.pop();
		p.push([ball(0.6, 9), t.wall, [0, 0.42, 0], [0, 0, 0], [1, 0.85, 1]], [ball(0.42, 8), '#7f8794', [0.24, 0.3, 0.3], [0, 0, 0], [1, 0.8, 1]], [ball(0.5, 8), t.top, [-0.06, 0.66, -0.06], [0, 0, 0], [1, 0.5, 1]], [box(0.94, 0.4, 0.94), t.wall, [0, 0.2, 0]]);
	} else p.push([box(1.06, 0.13, 1.06), t.top, [0, 0.97, 0]]);
	return bake(p);
}
function hideGeo(kind, [a, b, c]) {
	const p = [];
	if (kind === 'sheets') {
		p.push([cyl(0.025, 0.025, 1.25, 6), '#5b2f45', [-0.48, 0.62, 0]], [box(0.44, 0.86, 0.035), a, [-0.23, 0.74, 0.22], [0.08, 0, 0]], [box(0.42, 0.7, 0.035), b, [0.24, 0.8, 0.22], [-0.05, 0, 0]], [box(0.46, 0.78, 0.035), c, [-0.2, 0.78, -0.22], [-0.07, 0, 0]], [box(0.4, 0.9, 0.035), a, [0.25, 0.72, -0.22], [0.06, 0, 0]], [box(1, 0.02, 0.02), '#fff', [0, 1.17, 0.22]], [box(1, 0.02, 0.02), '#fff', [0, 1.17, -0.22]]);
	} else if (kind === 'flowers') {
		for (let i = 0; i < 6; i++) {
			const x = -0.33 + (i % 3) * 0.33 + (hash(i, 1) - 0.5) * 0.12;
			const z = i < 3 ? -0.24 : 0.24;
			const h = 0.75 + hash(i, 2) * 0.4;
			p.push([cyl(0.03, 0.035, h, 5), b, [x, h / 2, z]], [cyl(0.2, 0.2, 0.05, 10), a, [x, h, z], [0.65, 0, 0]], [cyl(0.1, 0.1, 0.07, 8), c, [x, h + 0.01, z + 0.01], [0.65, 0, 0]], [ball(0.16, 6), b, [x + 0.08, h * 0.45, z], [0, 0, 0.5], [1, 0.25, 0.7]]);
		}
	} else if (kind === 'ferns') {
		for (let i = 0; i < 9; i++) p.push([cone(0.13, 0.95, 4), [a, b, c][i % 3], [Math.sin(i * 0.7) * 0.28, 0.42, Math.cos(i * 0.7) * 0.28], [Math.cos(i * 0.7) * 0.45, 0, -Math.sin(i * 0.7) * 0.45]]);
	} else if (kind === 'nets') {
		p.push([cyl(0.04, 0.04, 1.15, 6), '#8a5a34', [-0.46, 0.57, 0]], [box(1, 0.05, 0.05), '#8a5a34', [0, 1.1, 0]]);
		for (let i = 0; i < 6; i++) p.push([box(0.035, 1.02, 0.03), a, [-0.4 + i * 0.16, 0.58, 0.16], [0.16, 0, 0]], [box(0.035, 1.02, 0.03), a, [-0.4 + i * 0.16, 0.58, -0.16], [-0.16, 0, 0]]);
		for (let i = 0; i < 4; i++) p.push([box(0.98, 0.035, 0.03), b, [0, 0.2 + i * 0.25, 0.24 - i * 0.045]], [box(0.98, 0.035, 0.03), b, [0, 0.2 + i * 0.25, -0.24 + i * 0.045]]);
		p.push([ball(0.1, 8), c, [0.22, 0.2, 0.27]], [ball(0.1, 8), c, [-0.24, 0.45, -0.22]]);
	} else if (kind === 'sleeves') {
		for (let i = 0; i < 6; i++) p.push([box(0.05, 0.8 + hash(i, 8) * 0.2, 0.8), [a, b, c][i % 3], [-0.4 + i * 0.16, 0.45, (hash(i, 9) - 0.5) * 0.14], [0, 0, (hash(i, 10) - 0.5) * 0.2]], [cyl(0.3, 0.3, 0.02, 16), '#17191f', [-0.37 + i * 0.16, 0.86, 0], [0, 0, HALF]]);
	} else if (kind === 'candy') {
		for (const [x, z, s] of [[-0.25, -0.22, 1], [0.25, -0.15, 0.9], [-0.05, 0.25, 1.05]]) p.push([cyl(0.025, 0.025, 0.6, 5), c, [x, 0.3, z]], [ball(0.25 * s, 9), s > 0.95 ? a : b, [x, 0.72, z]], [ball(0.18 * s, 8), s > 0.95 ? a : b, [x + 0.13, 0.9, z]], [ball(0.17 * s, 8), s > 0.95 ? a : b, [x - 0.1, 0.94, z + 0.05]]);
	} else if (kind === 'drapes') {
		for (let i = 0; i < 5; i++) p.push([cyl(0.12, 0.14, 1.08, 7), i % 2 ? b : a, [-0.4 + i * 0.2, 0.54, 0.2]], [cyl(0.12, 0.14, 1.08, 7), i % 2 ? a : b, [-0.4 + i * 0.2, 0.54, -0.2]]);
		p.push([box(1.02, 0.06, 0.56), c, [0, 1.1, 0]]);
	} else if (kind === 'firs') {
		for (const [x, z, s] of [[-0.24, -0.2, 1], [0.24, -0.1, 0.85], [0, 0.26, 0.95]]) p.push([cone(0.32 * s, 0.75 * s, 7), s > 0.9 ? a : b, [x, 0.4 * s, z]], [cone(0.2 * s, 0.5 * s, 7), c, [x, 0.85 * s, z]]);
	} else {
		for (let i = 0; i < 12; i++) p.push([cone(0.055, 0.8 + hash(i, 5) * 0.45, 4), [a, b, c][i % 3], [hash(i, 3) * 0.9 - 0.45, 0.45, hash(i, 4) * 0.9 - 0.45], [(hash(i, 6) - 0.5) * 0.4, 0, (hash(i, 7) - 0.5) * 0.4]]);
	}
	return bake(p);
}
export const tramGeo = () => {
	const p = [[box(1.5, 0.75, 5.2), '#d8392c', [0, 0.62, 0]], [box(1.5, 0.62, 5.2), '#fff0cf', [0, 1.3, 0]], [box(1.36, 0.16, 5), '#8f2a22', [0, 1.68, 0]], [box(1.3, 0.25, 4.8), '#1c2030', [0, 0.16, 0]], [box(1.0, 0.06, 0.06), '#1c2030', [0, 2.1, 0.4]], [box(0.05, 0.4, 0.05), '#1c2030', [0, 1.9, 0.3]]];
	for (let i = 0; i < 5; i++) p.push([box(1.53, 0.4, 0.74), '#ffd76b', [0, 1.3, -2 + i]]);
	for (const s of [-1, 1]) p.push([box(1.2, 0.46, 0.04), '#ffd76b', [0, 1.3, s * 2.6]], [ball(0.13, 8), '#ffffff', [0.45, 0.6, s * 2.6]], [ball(0.13, 8), '#ffffff', [-0.45, 0.6, s * 2.6]]);
	return bake(p);
};

function floorTexture(map, grid) {
	const S = 40;
	const cv = document.createElement('canvas');
	cv.width = cv.height = N * S;
	const g = cv.getContext('2d');
	const t = map.theme;
	for (let r = 0; r < N; r++)
		for (let c = 0; c < N; c++) {
			const x = c * S;
			const y = r * S;
			g.fillStyle = t.floor[(r + c) % 2];
			g.fillRect(x, y, S, S);
			const h = hash(c, r);
			g.strokeStyle = t.line;
			g.fillStyle = t.line;
			g.lineWidth = 2;
			if (map.id === 'roofs') {
				g.globalAlpha = 0.55;
				for (let i = 0; i < 2; i++) {
					g.beginPath();
					g.arc(x + S / 4 + (i * S) / 2, y + S / 2, S / 4 - 1, 0, Math.PI);
					g.stroke();
				}
			} else if (map.id === 'market') {
				g.globalAlpha = 0.5;
				g.strokeRect(x + 3, y + 3, S - 6, S - 6);
				if (h > 0.86) {
					g.fillStyle = '#4f9b3f';
					g.beginPath();
					g.ellipse(x + 20, y + 22, 7, 3, h * 6, 0, 7);
					g.fill();
				}
			} else if (map.id === 'garden') {
				g.globalAlpha = 0.6;
				if (h > 0.45) for (let i = 0; i < 3; i++) g.fillRect(x + 6 + hash(c + i, r) * 26, y + 6 + hash(c, r + i) * 26, 2, 7);
			} else if (map.id === 'rink') {
				g.globalAlpha = 0.7;
				g.strokeStyle = '#ffffff';
				if (h > 0.55) {
					g.beginPath();
					g.arc(x + h * 40, y + 10, 26, h * 5, h * 5 + 1);
					g.stroke();
				}
			} else if (map.id === 'pier' || map.id === 'theatre') {
				g.globalAlpha = 0.65;
				for (let i = 0; i < 3; i++) g.strokeRect(x - 1, y + (i * S) / 3, S + 2, S / 3);
				if (h > 0.5) g.fillRect(x + h * 24, y + S / 3, 3, S / 3);
			} else if (map.id === 'park') {
				g.globalAlpha = 0.45;
				g.beginPath();
				g.arc(x + S / 2, y + S / 2, 7, 0, 7);
				g.fill();
			} else if (map.id === 'glade') {
				g.globalAlpha = 0.55;
				if (h > 0.35) for (let i = 0; i < 4; i++) g.fillRect(x + 4 + hash(c + i, r) * 30, y + 4 + hash(c, r + i) * 28, 2, 8);
				if (h > 0.9) {
					g.globalAlpha = 0.9;
					g.fillStyle = '#ffe9a8';
					g.fillRect(x + 18, y + 18, 4, 4);
				}
			} else {
				g.globalAlpha = 0.6;
				g.strokeRect(x, y, S, S);
				if (h > 0.8) g.fillRect(x + 10, y + 14, 9, 5);
			}
			g.globalAlpha = 1;
			if ('<>^v'.includes(grid[r][c])) {
				g.fillStyle = '#2a2838';
				g.fillRect(x, y, S, S);
				g.fillStyle = '#3c3a4e';
				const flat = '<>'.includes(grid[r][c]);
				for (let i = 0; i < 4; i++) flat ? g.fillRect(x + i * 10 + 2, y + 3, 5, S - 6) : g.fillRect(x + 3, y + i * 10 + 2, S - 6, 5);
			}
			if (grid[r][c] === '=') {
				g.fillStyle = '#2b2430';
				for (let i = 0; i < 2; i++) g.fillRect(x - 6, y + 5 + i * 20, S + 12, 9);
				g.fillStyle = '#aebad0';
				g.fillRect(x + 4, y, 5, S);
				g.fillRect(x + S - 9, y, 5, S);
			}
		}
	if (map.id === 'depot' || map.id === 'theatre') {
		g.globalCompositeOperation = 'lighter';
		for (let r = 0; r < N; r++)
			for (let c = 0; c < N; c++)
				if (grid[r][c] === 'T') {
					const gr = g.createRadialGradient((c + 0.5) * S, (r + 0.5) * S, 6, (c + 0.5) * S, (r + 0.5) * S, S * 3.4);
					gr.addColorStop(0, map.id === 'theatre' ? 'rgba(255,170,60,.32)' : 'rgba(255,170,40,.95)');
					gr.addColorStop(1, 'rgba(255,150,30,0)');
					g.fillStyle = gr;
					g.fillRect((c - 4) * S, (r - 4) * S, S * 9, S * 9);
				}
		g.globalCompositeOperation = 'source-over';
	}
	if (map.id === 'rink') {
		g.lineWidth = 7;
		g.strokeStyle = '#ff6a5a';
		g.beginPath();
		g.moveTo(0, cv.height / 2);
		g.lineTo(cv.width, cv.height / 2);
		g.stroke();
		g.strokeStyle = '#4a92d8';
		g.beginPath();
		g.arc(cv.width / 2, cv.height / 2, S * 3.6, 0, 7);
		g.stroke();
	}
	const tex = new THREE.CanvasTexture(cv);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

export function recordTexture(label = '#ff4b2b', ink = '#17191f') {
	const cv = document.createElement('canvas');
	cv.width = cv.height = 512;
	const g = cv.getContext('2d');
	const disc = (r, f) => {
		g.fillStyle = f;
		g.beginPath();
		g.arc(256, 256, r, 0, 7);
		g.fill();
	};
	disc(256, ink);
	g.lineWidth = 1.4;
	for (let r = 98; r < 250; r += 5) {
		g.strokeStyle = r % 25 < 5 ? '#3d424d' : '#262a33';
		g.beginPath();
		g.arc(256, 256, r, 0, 7);
		g.stroke();
	}
	g.globalAlpha = 0.16;
	g.fillStyle = '#fff';
	for (const a of [0.4, 0.4 + Math.PI]) {
		g.beginPath();
		g.moveTo(256, 256);
		g.arc(256, 256, 250, a, a + 0.4);
		g.fill();
	}
	g.globalAlpha = 1;
	disc(88, label);
	disc(80, '#fff1c9');
	disc(74, label);
	g.fillStyle = '#fff1c9';
	g.font = '30px "Dela Gothic One", sans-serif';
	g.textAlign = 'center';
	g.fillText('ТАРАРАМ', 256, 232, 126);
	disc(9, ink);
	const tex = new THREE.CanvasTexture(cv);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

export function buildWorld(map, mode) {
	const t = map.theme;
	const grid = gridOf(map);
	const clear = (c, r, d) => {
		for (let y = r - d; y <= r + d; y++) for (let x = c - d; x <= c + d; x++) if (grid[y]?.[x] && grid[y][x] !== '=') grid[y][x] = '.';
	};
	for (const k of Object.keys(SPAWNS)) for (const [c, r] of SPAWNS[k]) clear(c, r, 0);
	if (mode === 'stage') clear(C, C, 2);
	if (mode === 'boss') clear(...SPAWNS.boss[0], 1);
	const group = new THREE.Group();
	const mat = toon();
	const trash = [mat];
	const keep = (o) => (trash.push(o), o);

	// Пол с отверстиями под воду и провалы
	const pos = [];
	const uv = [];
	const sides = [];
	const list = { '#': [], T: [], x: [], g: [], w: [], o: [], O: [], '>': [], '<': [], '^': [], v: [] };
	const quad = (a, b, c, d) => sides.push(...a, ...b, ...c, ...a, ...c, ...d);
	for (let r = 0; r < N; r++)
		for (let c = 0; c < N; c++) {
			const [x, z] = toWorld(c, r);
			const k = grid[r][c];
			if (list[k]) list[k].push([c, r, x, z]);
			if (k === 'w') {
				const l = x - 0.5, rr = x + 0.5, a = z - 0.5, b = z + 0.5, y = -0.5;
				if (grid[r - 1]?.[c] !== 'w') quad([l, 0, a], [l, y, a], [rr, y, a], [rr, 0, a]);
				if (grid[r][c - 1] !== 'w') quad([l, 0, b], [l, y, b], [l, y, a], [l, 0, a]);
				if (grid[r][c + 1] !== 'w') quad([rr, 0, a], [rr, y, a], [rr, y, b], [rr, 0, b]);
				continue;
			}
			const u0 = c / N, u1 = (c + 1) / N, v0 = 1 - r / N, v1 = 1 - (r + 1) / N;
			pos.push(x - 0.5, 0, z - 0.5, x - 0.5, 0, z + 0.5, x + 0.5, 0, z + 0.5, x - 0.5, 0, z - 0.5, x + 0.5, 0, z + 0.5, x + 0.5, 0, z - 0.5);
			uv.push(u0, v0, u0, v1, u1, v1, u0, v0, u1, v1, u1, v0);
		}
	const fg = keep(new THREE.BufferGeometry());
	fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	fg.computeVertexNormals();
	const tex = keep(floorTexture(map, grid));
	const floor = new THREE.Mesh(fg, keep(new THREE.MeshLambertMaterial({ map: tex })));
	floor.receiveShadow = true;
	group.add(floor);
	if (sides.length) {
		const sg = keep(new THREE.BufferGeometry());
		sg.setAttribute('position', new THREE.Float32BufferAttribute(sides, 3));
		sg.computeVertexNormals();
		group.add(new THREE.Mesh(sg, keep(new THREE.MeshLambertMaterial({ color: new THREE.Color(t.line).multiplyScalar(0.75), side: THREE.DoubleSide }))));
		const pit = new THREE.Mesh(keep(new THREE.PlaneGeometry(N, N)), keep(new THREE.MeshLambertMaterial({ color: t.pit, emissive: t.pit, emissiveIntensity: 0.25 })));
		pit.rotation.x = -HALF;
		pit.position.y = -0.42;
		group.add(pit);
	}
	const apron = new THREE.Mesh(keep(new THREE.RingGeometry((N / 2) * Math.SQRT2, 70, 4, 1, Math.PI / 4)), keep(new THREE.MeshLambertMaterial({ color: t.out })));
	apron.rotation.x = -HALF;
	apron.position.y = map.id === 'roofs' ? -4 : -0.03;
	group.add(apron);

	// Предметы на клетках
	const M = new THREE.Matrix4();
	const Q = new THREE.Quaternion();
	const UP = new THREE.Vector3(0, 1, 0);
	const P = new THREE.Vector3();
	const Sc = new THREE.Vector3();
	const inst = (geo, items, place, shadow = true) => {
		if (!items.length) return null;
		const m = new THREE.InstancedMesh(keep(geo), mat, items.length);
		items.forEach((it, i) => m.setMatrixAt(i, place(it)));
		m.castShadow = shadow;
		m.receiveShadow = true;
		m.frustumCulled = false;
		group.add(m);
		return m;
	};
	const at = (x, y, z, ry = 0, sx = 1, sy = 1) => M.compose(P.set(x, y, z), Q.setFromAxisAngle(UP, ry), Sc.set(sx, sy, sx));
	const rim = [];
	for (let i = -1; i <= N; i++) rim.push([i, -1], [i, N]);
	for (let i = 0; i < N; i++) rim.push([-1, i], [N, i]);
	const walls = list['#'].concat(rim.filter(([c, r]) => !(map.tram && (c === 6 || c === 20) && (r < 0 || r >= N))).map(([c, r]) => [c, r, ...toWorld(c, r)]));
	inst(wallGeo(map.id, t), walls, ([c, r, x, z]) => at(x, 0, z, 0, 1, 0.94 + hash(c, r) * 0.16));
	inst(tallGeo(t.tall), list.T, ([c, r, x, z]) => at(x, 0, z, t.tall === 'chimney' ? 0 : hash(c, r) * 6));
	const crateGeo = bake([[box(0.86, 0.8, 0.86), t.crate, [0, 0.4, 0]], [box(0.94, 0.08, 0.94), '#7a4f2c', [0, 0.76, 0]], [box(0.8, 0.06, 0.8), t.crate, [0, 0.8, 0]], [box(0.92, 0.1, 0.92), '#7a4f2c', [0, 0.06, 0]], [box(0.1, 0.8, 0.9), '#7a4f2c', [0.4, 0.4, 0]], [box(0.1, 0.8, 0.9), '#7a4f2c', [-0.4, 0.4, 0]]]);
	const crates = inst(crateGeo, list.x, ([c, r, x, z]) => at(x, 0, z, (hash(c, r) - 0.5) * 0.24));
	const turn = (c, r) => (['sheets', 'drapes', 'nets', 'sleeves'].includes(t.hide) ? 0 : t.hide === 'flowers' ? (hash(c, r) - 0.5) * 0.5 : hash(c, r) * 6);
	const hides = inst(hideGeo(t.hide, t.hideCol), list.g, ([c, r, x, z]) => at(x, 0, z, turn(c, r), 1.06, 1));

	const pads = inst(bake([[cyl(0.44, 0.47, 0.14, 20), '#4d7fd6', [0, 0.07, 0]], [cyl(0.36, 0.36, 0.04, 20), '#fff3d1', [0, 0.15, 0]], [cyl(0.2, 0.2, 0.05, 16), '#f5387a', [0, 0.16, 0]]]), list.o, ([, , x, z]) => at(x, 0, z), false);
	inst(bake([[cyl(0.42, 0.42, 0.03, 22), '#0f060b', [0, 0.02, 0]], [tor(0.43, 0.05), '#ffcf3d', [0, 0.04, 0], [HALF, 0, 0]], [box(0.12, 0.02, 0.5), '#ffcf3d', [0, 0.04, 0]]]), list.O, ([, , x, z]) => at(x, 0, z), false);
	const DIR = { '>': [1, 0], '<': [-1, 0], '^': [0, -1], v: [0, 1] };
	const belts = Object.keys(DIR).flatMap((k) => list[k].map(([, , x, z]) => [x, z, ...DIR[k]]));
	const arrows = inst(bake([[box(0.42, 0.02, 0.13), '#ffcf3d', [0.12, 0.03, 0.1], [0, 0.7, 0]], [box(0.42, 0.02, 0.13), '#ffcf3d', [-0.12, 0.03, 0.1], [0, -0.7, 0]]]), belts, ([x, z, a, b]) => at(x, 0, z, Math.atan2(a, b)), false);
	let roll = 0;

	// Окружение за бортом
	if (map.id === 'pier') apron.position.y = -0.45;
	const far = [];
	for (let i = 0; i < 150; i++) {
		const a = hash(i, 11) * Math.PI * 2;
		const d = 17.5 + hash(i, 12) * 22;
		const x = Math.cos(a) * d * 1.1;
		const z = Math.sin(a) * d;
		if (Math.abs(x) > 16 || Math.abs(z) > 16) if (!(map.tram && Math.abs(Math.abs(x) - 7) < 2)) far.push([i, z > 14 ? 0.7 : 1, x, z]);
	}
	if (map.id === 'roofs' || map.id === 'depot' || map.id === 'factory') {
		const night = map.id !== 'roofs';
		const parts = [[box(1, 1, 1), night ? '#2a3a63' : '#a85a68', [0, 0.5, 0]], [box(1.06, 0.06, 1.06), night ? '#3a4d80' : '#f0b08a', [0, 1, 0]]];
		for (let y = 0; y < 3; y++) for (let k = -1; k < 2; k++) if ((y + k) % 2 || !night) parts.push([box(0.16, 0.13, 1.02), '#ffd98a', [k * 0.3, 0.25 + y * 0.25, 0]], [box(1.02, 0.13, 0.16), '#ffd98a', [0, 0.25 + y * 0.25, k * 0.3]]);
		inst(bake(parts), far.filter((_, i) => i % 2), ([i, s, x, z]) => {
			const h = (night ? 2 : 4.2) + hash(i, 13) * (z > 12 ? 0.4 : 3.6);
			return M.compose(P.set(x, night ? 0 : -4, z), Q.identity(), Sc.set(3.4 * s, h, 3.4 * s));
		}, false);
	} else {
		inst(tallGeo(t.tall), far.filter((_, i) => i % 2), ([i, s, x, z]) => at(x, 0, z, hash(i, 1) * 6, 1.5 * s, (1.3 + hash(i, 2) * 0.8) * s), false);
		inst(hideGeo(t.hide, t.hideCol), far.filter((_, i) => !(i % 2)), ([i, , x, z]) => at(x, 0, z, hash(i, 3) * 6, 1.9, 1.2), false);
	}

	// Сцена-пластинка
	let stage = null;
	if (mode === 'stage') {
		stage = new THREE.Group();
		const rec = new THREE.Mesh(keep(new THREE.CircleGeometry(2.75, 48)), keep(new THREE.MeshLambertMaterial({ map: keep(recordTexture()) })));
		rec.rotation.x = -HALF;
		rec.position.y = 0.03;
		rec.receiveShadow = true;
		const ring = new THREE.Mesh(keep(tor(2.8, 0.09, Math.PI * 2, 56)), keep(new THREE.MeshBasicMaterial({ color: '#ffffff' })));
		ring.rotation.x = HALF;
		ring.position.y = 0.06;
		stage.add(rec, ring);
		stage.userData = { rec, ring };
		group.add(stage);
	}

	// Трамвай
	let tram = null;
	if (map.tram) {
		const mesh = new THREE.Mesh(keep(tramGeo()), mat);
		mesh.castShadow = true;
		mesh.visible = false;
		const warn = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.6, N)), keep(new THREE.MeshBasicMaterial({ color: '#ff4b2b', transparent: true, opacity: 0, depthWrite: false })));
		warn.rotation.x = -HALF;
		warn.position.y = 0.04;
		group.add(mesh, warn);
		tram = { mesh, warn, x: -7, z: -40, dir: 1, wait: 9, live: false, alarm: 0 };
	}

	const cell = (x, z) => {
		const [c, r] = toTile(x, z);
		return grid[r]?.[c] ?? '#';
	};
	const squash = new Float32Array(list.g.length).fill(1);
	const w = {
		map, grid, group, stage, tram, version: 0, crateLeft: list.x.length,
		cell,
		walkable: (c, r) => {
			const k = grid[r]?.[c];
			return k !== undefined && !'#Txw'.includes(k);
		},
		blocks: (x, z) => {
			const k = cell(x, z);
			return k === '#' || k === 'T' || k === 'x';
		},
		breakAt(x, z) {
			const [c, r] = toTile(x, z);
			if (grid[r]?.[c] !== 'x') return false;
			grid[r][c] = '.';
			const i = list.x.findIndex((e) => e[0] === c && e[1] === r);
			crates.setMatrixAt(i, M.makeScale(0, 0, 0));
			crates.instanceMatrix.needsUpdate = true;
			w.version++;
			return true;
		},
		// Лента тянет, батут подбрасывает: возвращает снос для клетки.
		drift: (x, z) => DIR[cell(x, z)],
		tickBelts(dt) {
			if (!arrows) return;
			roll = (roll + dt * 1.9) % 1;
			belts.forEach(([x, z, a, b], i) => arrows.setMatrixAt(i, at(x + a * (roll - 0.5), 0, z + b * (roll - 0.5), Math.atan2(a, b))));
			arrows.instanceMatrix.needsUpdate = true;
		},
		bounce(x, z) {
			const i = list.o.findIndex((e) => e[2] === x && e[3] === z);
			if (i < 0) return;
			pads.setMatrixAt(i, at(x, 0, z, 0, 1.25, 0.4));
			pads.instanceMatrix.needsUpdate = true;
			setTimeout(() => {
				pads.setMatrixAt(i, at(x, 0, z));
				pads.instanceMatrix.needsUpdate = true;
			}, 160);
		},
		// Укрытие пригибается вокруг своего игрока, чтобы его было видно.
		tickHide(dt, x, z) {
			if (!hides) return;
			let dirty = false;
			for (let i = 0; i < list.g.length; i++) {
				const e = list.g[i];
				const near = (e[2] - x) ** 2 + (e[3] - z) ** 2 < 3.2;
				const goal = near ? 0.36 : 1;
				if (Math.abs(squash[i] - goal) < 0.01) continue;
				squash[i] += (goal - squash[i]) * Math.min(1, dt * 12);
				hides.setMatrixAt(i, at(e[2], 0, e[3], turn(e[0], e[1]), 1.06, squash[i]));
				dirty = true;
			}
			if (dirty) hides.instanceMatrix.needsUpdate = true;
		},
		dispose() {
			group.traverse((o) => o.isInstancedMesh && o.dispose());
			for (const o of trash) o.dispose();
		}
	};
	return w;
}

export function lightFor(scene, t) {
	const hemi = new THREE.HemisphereLight(t.amb, t.out, t.ambI);
	const sun = new THREE.DirectionalLight(t.sun, t.sunI);
	sun.position.set(...t.dir);
	sun.castShadow = true;
	sun.shadow.mapSize.set(1536, 1536);
	const c = sun.shadow.camera;
	c.left = c.bottom = -15;
	c.right = c.top = 15;
	c.near = 1;
	c.far = 45;
	sun.shadow.bias = -0.0006;
	sun.shadow.normalBias = 0.03;
	scene.add(hemi, sun, sun.target);
	return { hemi, sun };
}
