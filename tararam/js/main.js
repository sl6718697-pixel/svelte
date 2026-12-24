import * as THREE from '../lib/three.module.js';
import { MAPS, HEROES } from './data.js';
import { save, store, addClaps } from './save.js';
import { buildHero, giftGeo, toon, bake, box, cyl, ball, tor } from './models.js';
import { recordTexture } from './world.js';
import { Game, SOLO_NEED } from './game.js';
import { makeInput } from './input.js';
import * as audio from './audio.js';
import { initUi, results, goHome, confirmQuit, close, back, gearIcon, playEvent } from './ui.js';
import * as play from './play.js';

const $ = (s) => document.querySelector(s);
const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
let ratio = Math.min(devicePixelRatio || 1, 2);

// ---------- сцена меню ----------
const menu = (() => {
	const scene = new THREE.Scene();
	scene.background = new THREE.Color('#0e5b55');
	const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
	const mat = toon();
	const add = (geo, m = mat, shadow = true) => {
		const q = new THREE.Mesh(geo, m);
		q.castShadow = shadow;
		q.receiveShadow = true;
		scene.add(q);
		return q;
	};
	const parts = [[box(30, 0.5, 9), '#0a4743', [0, -0.55, 0]], [box(30, 0.12, 9.1), '#137a70', [0, -0.27, 0]], [cyl(2.0, 2.15, 0.26, 40), '#ff4b2b', [0, -0.12, 0]]];
	// занавес
	const folds = [];
	for (let i = -13; i <= 13; i++) folds.push([cyl(0.62, 0.7, 11, 10), i % 2 ? '#c23a2a' : '#a92f27', [i * 0.98, 5, -4.6 - (i % 2 ? 0.25 : 0)]]);
	// колонки
	for (const s of [-1, 1]) {
		for (const [y, h, x, z] of [[-0.2, 1.9, 3.3, -1.9], [1.7, 1.5, 3.35, -2], [-0.2, 1.4, 5.1, -1.2]]) {
			parts.push([box(1.7, h, 1.2), '#17191f', [s * x, y + h / 2, z]], [cyl(h * 0.29, h * 0.29, 0.08, 24), '#fff1c9', [s * x, y + h * 0.42, z + 0.6], [Math.PI / 2, 0, 0]], [cyl(h * 0.22, h * 0.22, 0.1, 24), '#ff4b2b', [s * x, y + h * 0.42, z + 0.61], [Math.PI / 2, 0, 0]], [ball(h * 0.09, 12), '#17191f', [s * x, y + h * 0.42, z + 0.66]], [cyl(0.13, 0.13, 0.08, 16), '#ffcf3d', [s * x - 0.45, y + h * 0.86, z + 0.6], [Math.PI / 2, 0, 0]], [cyl(0.13, 0.13, 0.08, 16), '#ffcf3d', [s * x + 0.45, y + h * 0.86, z + 0.6], [Math.PI / 2, 0, 0]]);
		}
	}
	add(bake(parts));
	add(bake(folds), mat, false).receiveShadow = false;
	const bulbs = [];
	for (let i = 0; i <= 24; i++) {
		const x = -7 + i * 0.583;
		bulbs.push([ball(0.1, 8), ['#ffcf3d', '#ffffff', '#8ee0c9'][i % 3], [x, 4.75 - Math.abs(Math.sin((i / 6) * Math.PI)) * 0.55, -2.6]]);
	}
	const glow = add(bake(bulbs), new THREE.MeshBasicMaterial({ vertexColors: true }), false);
	const disc = add(new THREE.CylinderGeometry(1.85, 1.85, 0.08, 56), [new THREE.MeshLambertMaterial({ color: '#17191f' }), new THREE.MeshLambertMaterial({ map: recordTexture() }), new THREE.MeshLambertMaterial({ color: '#17191f' })]);
	disc.position.y = 0.05;
	document.fonts?.load('30px "Dela Gothic One"', 'Тарарам').then(() => {
		disc.material[1].map = recordTexture();
		disc.material[1].needsUpdate = true;
	}).catch(() => {});
	scene.add(new THREE.HemisphereLight('#ffe9cf', '#0a4743', 1.7));
	const key = new THREE.DirectionalLight('#fff3df', 2.7);
	key.position.set(2.6, 9, 4.6);
	key.castShadow = true;
	key.shadow.mapSize.set(1024, 1024);
	key.shadow.normalBias = 0.03;
	Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, far: 25 });
	scene.add(key);
	const rim = new THREE.DirectionalLight('#8ee0c9', 1.4);
	rim.position.set(-5, 4, -3);
	scene.add(rim);

	const gift = add(giftGeo('#ff4b2b', '#ffcf3d', 2.1));
	gift.position.y = 0.1;
	gift.visible = false;
	const conf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.1, 0.02), new THREE.MeshBasicMaterial(), 140);
	conf.frustumCulled = false;
	const cs = ['#ffcf3d', '#fff1c9', '#8ee0c9', '#ff8a6f'].map((c) => new THREE.Color(c));
	const bits = Array.from({ length: 140 }, (_, i) => (conf.setColorAt(i, cs[i % 4]), { life: 0 }));
	scene.add(conf);
	const M = new THREE.Matrix4();
	const V = new THREE.Vector3();

	let model = null;
	let key0 = '';
	let turn = 0;
	let t = 0;
	let popping = 0;
	let after = null;
	return {
		show(id, skin) {
			gift.visible = id === 'gift';
			if (model) model.root.visible = id !== 'gift';
			if (id === 'gift' || key0 === id + skin) return;
			key0 = id + skin;
			if (model) {
				scene.remove(model.root);
				model.dispose();
			}
			model = buildHero(id, skin);
			model.root.position.y = 0.1;
			model.base = model.root.scale.x * 1.55;
			model.root.scale.setScalar(model.base);
			scene.add(model.root);
			model.strike();
			turn = -0.9;
		},
		party(y = 1.4) {
			bits.forEach((b) => Object.assign(b, { life: 1.5 + Math.random(), x: 0, y, z: 0, vx: (Math.random() - 0.5) * 7, vy: 2 + Math.random() * 6, vz: (Math.random() - 0.3) * 5, r: Math.random() * 6 }));
		},
		pop(f) {
			popping = 0.75;
			after = f;
		},
		frame(dt) {
			t += dt;
			const w = innerWidth;
			const h = innerHeight;
			// герой стоит в центре свободного от листа места
			const sheet = document.querySelector('.sheet');
			const free = { x: 0, y: 40, w, h: h - (sheet ? 0 : 215 + Math.min(70, h * 0.09)) };
			if (sheet) {
				const b = sheet.getBoundingClientRect();
				if (b.left > 60) free.w = b.left;
				else free.h = b.top - 40;
			}
			if (sheet && free.w < w) free.h = h - 130;
			const tan = Math.tan((cam.fov * Math.PI) / 360);
			const dist = Math.min(26, Math.max((3.5 * h) / (Math.max(120, free.h) * 2 * tan), (3.7 * h) / (Math.max(200, free.w) * 2 * tan)));
			cam.aspect = w / h;
			cam.position.set(0, 1.5 + dist * 0.17, dist);
			cam.lookAt(0, 1.35, 0);
			cam.setViewOffset(w, h, w / 2 - (free.x + free.w / 2), h / 2 - (free.y + free.h / 2), w, h);
			const beat = audio.beatPhase();
			disc.rotation.y -= dt * 1.1;
			glow.scale.y = 1 + (1 - beat) * 0.006;
			turn += (0 - turn) * Math.min(1, dt * 3);
			if (model) {
				model.tick(dt, 0, beat);
				model.root.rotation.y = turn * 3 + Math.sin(t * 0.6) * 0.45;
			}
			if (popping > 0) {
				popping -= dt;
				const k = 1 - popping / 0.75;
				gift.rotation.z = Math.sin(k * 40) * 0.12 * k;
				gift.scale.setScalar(1 + k * 0.25);
				if (popping <= 0) {
					gift.rotation.z = 0;
					gift.scale.setScalar(1);
					this.party(1);
					after?.();
				}
			} else gift.scale.y = 1 + (1 - beat) * 0.05;
			gift.rotation.y = t * 0.5;
			bits.forEach((b, i) => {
				if (b.life > 0) {
					b.life -= dt;
					b.vy -= 7 * dt;
					b.x += b.vx * dt;
					b.y += b.vy * dt;
					b.z += b.vz * dt;
				}
				const s = b.life > 0 ? Math.min(1, b.life * 2) : 0;
				conf.setMatrixAt(i, M.makeRotationFromEuler(new THREE.Euler(t * 5 + i, t * 3, i)).scale(V.set(s, s, s)).setPosition(b.x || 0, b.y || 0, b.z || 0));
			});
			conf.instanceMatrix.needsUpdate = true;
			renderer.render(scene, cam);
		}
	};
})();

// ---------- бой ----------
let game = null;
let input = null;
const match = $('#match');
const TIPS = {
	touch: 'Левый палец бежит, правый тянет прицел. Тап справа бьёт ближайшего. Бей, когда кольцо вспыхнет: +25% урона.',
	mouse: 'WASD бегать, левая кнопка мыши бьёт, пробел запускает соло, Q карманное оружие. Бей, когда кольцо вспыхнет: +25% урона.'
};
const app = {
	show: menu.show,
	party: () => menu.party(),
	pop: (f) => menu.pop(f),
	play() {
		audio.unlock();
		audio.setMood('fight');
		$('#ui').hidden = true;
		match.hidden = false;
		const own = save.heroes[save.hero];
		input = makeInput($('#touch'), { move: $('#st-move'), attack: $('#st-attack'), solo: $('#st-solo'), gear: $('#st-gear') });
		$('#st-gear i').innerHTML = gearIcon(save.gear);
		match.classList.toggle('coarse', input.touch);
		$('#feed').innerHTML = '';
		game = new Game({
			renderer, hud: $('#hud'), input,
			map: MAPS.find((m) => m.id === save.map), mode: save.mode,
			hero: save.hero, skin: own.skin, level: own.lv, name: save.name, gold: save.double, claps: save.claps, gear: save.gear, trail: save.trail,
			onEnd: finish,
			onKill: feed
		});
		$('#tip').textContent = save.matches < 3 ? TIPS[input.touch ? 'touch' : 'mouse'] : '';
		$('#tip').style.opacity = 1;
		setTimeout(() => ($('#tip').style.opacity = 0), 9000);
	},
	leave() {
		stop();
		goHome();
	}
};
function stop() {
	game?.dispose();
	input?.dispose();
	game = input = null;
	match.hidden = true;
	$('#ui').hidden = false;
	audio.setMood('menu');
}
function finish(r) {
	let claps, notes;
	if (r.ffa) {
		claps = [14, 10, 8, 5, 3, 1, -2, -3][r.place - 1];
		notes = [70, 52, 42, 34, 28, 22, 18, 15][r.place - 1];
	} else {
		claps = r.win ? 11 : r.draw ? 4 : -3;
		notes = r.win ? (r.mode === 'boss' ? 90 : 60) : r.draw ? 35 : 24;
		if (r.mode === 'duel') {
			claps = r.win ? 8 : r.draw ? 2 : -3;
			notes -= 15;
		}
	}
	notes += r.kills * 4;
	if (save.double) notes *= 2;
	const before = save.claps;
	const gifts = addClaps(claps);
	claps = save.claps - before;
	save.notes += notes;
	save.matches++;
	if (r.win) save.wins++;
	store();
	stop();
	goHome();
	if (r.win) menu.party();
	const list = [{ kind: 'notes', text: `+${notes}` }, { kind: 'claps', text: (claps >= 0 ? '+' : '') + claps }];
	if (gifts) list.push({ kind: 'gift', text: 'Новый подарок' });
	results(r, list);
}
function feed(a, b, me) {
	const p = document.createElement('p');
	p.textContent = a ? b.name : `${b.name} выбывает`;
	if (a) {
		p.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24"><path d="m12 1 3 7 8-3-4 7 4 7-8-3-3 7-3-7-8 3 4-7-4-7 8 3Z"/></svg>');
		p.prepend(a.name);
	}
	if (a === me || b === me) p.className = 'me';
	const f = $('#feed');
	f.append(p);
	while (f.children.length > 3) f.firstChild.remove();
	setTimeout(() => p.remove(), 3500);
}
let topHtml = '';
function hud() {
	const g = game;
	const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
	let s;
	if (g.mode === 'hot') s = `<span>Осталось: ${g.alive()}</span><span class="${g.hot === g.me ? 't1' : ''}">${g.hot === g.me ? 'Отдай пластинку!' : 'Держись подальше'} ${Math.max(0, Math.ceil(g.fuse || 0))}</span>`;
	else if (g.mode === 'boss') s = `<span class="meter b wide"><u style="width:${Math.max(0, (g.boss.hp / g.boss.max) * 100).toFixed(1)}%"></u><b>Оркестрион</b></span><span>Попытки: ${g.lives}</span><span>${time(Math.max(0, 200 - Math.max(0, g.t)))}</span>`;
	else if (g.mode === 'solo') s = `<span>Осталось: ${g.alive()}</span><span>${g.t < 24 ? `Тишина через ${Math.ceil(24 - Math.max(0, g.t))}` : 'Тишина наступает'}</span>`;
	else {
		const left = time(Math.max(0, 150 - Math.max(0, g.t)));
		const [a, b] = g.score.map(Math.floor);
		s = g.mode === 'stage' ? `<span class="meter"><u style="width:${a}%"></u><b>${a}</b></span><span>${left}</span><span class="meter b"><u style="width:${b}%"></u><b>${b}</b></span>` : `<span class="t0">${a}</span><span>${left}</span><span class="t1">${b}</span>`;
	}
	if (s !== topHtml) $('#top').innerHTML = topHtml = s;
	const k = g.me.charge / SOLO_NEED;
	const el = $('#st-solo');
	el.style.setProperty('--k', k.toFixed(2));
	el.classList.toggle('ready', k >= 1);
	const q = 1 - Math.max(0, g.me.wait) / g.me.gear.cd;
	const ge = $('#st-gear');
	ge.style.setProperty('--k', q.toFixed(2));
	ge.classList.toggle('ready', q >= 1);
	match.classList.toggle('coarse', input.touch);
}

// ---------- общий цикл ----------
function resize() {
	renderer.setPixelRatio(ratio);
	renderer.setSize(innerWidth, innerHeight, false);
	game?.resize();
}
addEventListener('resize', resize);
resize();
$('#quit').addEventListener('click', confirmQuit);
// вызывается из приложения для Android
window.tararamBack = () => back(!!game);
play.start(playEvent);
document.addEventListener('visibilitychange', () => audio.sleep(document.hidden));
addEventListener('pointerdown', () => audio.unlock());
addEventListener('keydown', () => audio.unlock());

let last = performance.now();
let slow = 0;
function loop(n) {
	const dt = Math.min(0.1, (n - last) / 1000);
	last = n;
	if (game) {
		game.frame(dt);
		if (game) hud();
	} else menu.frame(dt);
	// слабому устройству снижаем чёткость, чтобы бой шёл плавно
	slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 0.5);
	if (slow > 70 && ratio > 0.8) {
		ratio = Math.max(0.8, ratio * 0.8);
		slow = 0;
		resize();
	}
	requestAnimationFrame(loop);
}
$('#boot')?.remove();
initUi(app);
requestAnimationFrame(loop);
// для отладки на своём компьютере
if (location.hostname === 'localhost') window.tararam = { app, save, HEROES, get game() { return game; }, close };
