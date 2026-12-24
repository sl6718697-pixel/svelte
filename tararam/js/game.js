import * as THREE from '../lib/three.module.js';
import { N, heroById, HEROES, SKINS, GEAR, TRAILS, FFA, levelMul } from './data.js';
import { buildHero, shotGeo, toon } from './models.js';
import { buildWorld, SPAWNS, toWorld, toTile, lightFor } from './world.js';
import { think } from './bots.js';
import * as audio from './audio.js';

const HALF = Math.PI / 2;
const EDGE = N / 2 - 0.4;
const NAMES = ['Гаммыч', 'Тётя Нота', 'Бемоль', 'Чижик', 'Дворник Лёва', 'Кнопка', 'Ля-минор', 'Самовар', 'Скрип', 'Пятый этаж', 'Фантик', 'Диез', 'Баба Валя', 'Паштет', 'Рояль', 'Шнурок', 'Кефир', 'Балкон'];
const TEAM = ['#2fb8a6', '#ff5a45'];
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const SOLO_NEED = 150;

export class Game {
	constructor({ renderer, hud, input, map, mode, hero, skin, level, name, gold, claps, gear, trail, onEnd, onKill }) {
		Object.assign(this, { renderer, hud, input, map, mode, onEnd, onKill });
		this.g2 = hud.getContext('2d');
		this.scene = new THREE.Scene();
		this.scene.background = new THREE.Color(map.theme.sky);
		this.scene.fog = new THREE.Fog(map.theme.sky, 27, 62);
		this.camera = new THREE.PerspectiveCamera(36, 1, 1, 120);
		this.light = lightFor(this.scene, map.theme);
		this.world = buildWorld(map, mode);
		this.scene.add(this.world.group);
		this.mat = toon();
		this.units = [];
		this.shots = [];
		this.items = [];
		this.later = [];
		this.texts = [];
		this.flows = new Map();
		this.zones = [];
		this.ffa = !!FFA[mode];
		this.goal = mode === 'duel' ? 3 : 10;
		this.lives = 8;
		this.t = -3.1;
		this.over = 0;
		this.shake = 0;
		this.score = [0, 0];
		this.holder = -1;
		this.safe = EDGE + 0.6;
		this.nextGift = 12;
		this.count = 4;
		this.skill = clamp(claps / 450, 0.05, 1);
		this.beat = 0;
		this.cam = new THREE.Vector3();
		this.initFx();

		const pool = NAMES.slice().sort(() => Math.random() - 0.5);
		const pick = () => HEROES[Math.floor(Math.random() * HEROES.length)].id;
		const bot = (team, at) => {
			const id = pick();
			const own = SKINS.filter((s) => s.hero === id);
			const sk = Math.random() < 0.35 ? own[Math.floor(Math.random() * own.length)].id : '';
			const lv = clamp(Math.round(level + rnd(-1.4, 0.7 + this.skill)), 1, 8);
			const gr = Math.random() < 0.4 + this.skill * 0.5 ? GEAR[Math.floor(Math.random() * GEAR.length)].id : 'popper';
			const tr = Math.random() < 0.25 ? TRAILS[Math.floor(Math.random() * TRAILS.length)].id : '';
			return this.addUnit({ id, skin: sk, level: lv, team, at, name: pool.pop(), bot: true, gear: gr, trail: tr });
		};
		const mine = { id: hero, skin, level, team: 0, name, gold, gear, trail };
		if (this.ffa) {
			const spots = SPAWNS.solo.slice().sort(() => Math.random() - 0.5);
			this.me = this.addUnit({ ...mine, at: spots[0] });
			for (let i = 1; i < 8; i++) bot(i, spots[i]);
			if (mode === 'solo') this.placeChests();
			else this.hotMesh = this.addMesh('hotrec');
		} else if (mode === 'duel') {
			this.me = this.addUnit({ ...mine, at: SPAWNS.duel[0] });
			bot(1, SPAWNS.duel[1]);
		} else {
			this.me = this.addUnit({ ...mine, at: SPAWNS.a[1] });
			bot(0, SPAWNS.a[0]);
			bot(0, SPAWNS.a[2]);
			if (mode === 'boss') {
				const [x, z] = toWorld(...SPAWNS.boss[0]);
				this.boss = this.addProp('boss', 1, x, z, Math.round((5000 + this.skill * 2400) * levelMul(level)), { r: 1.35, wait: 2.5, step: 0, name: 'Оркестрион', face: 0 });
			} else SPAWNS.b.forEach((s) => bot(1, s));
		}
		this.cam.set(this.me.x, 0, this.me.z);
		this.makeAim();
		this.resize();
	}

	addUnit({ id, skin, level, team, at, name, bot = false, gold = false, gear = 'popper', trail = '' }) {
		const def = heroById(id);
		const model = buildHero(id, skin);
		const [x, z] = toWorld(...at);
		const mul = levelMul(level);
		const u = {
			def, model, team, name, bot, gold, level, home: [x, z], x, z, vx: 0, vz: 0, px: 0, pz: 0, r: 0.4,
			max: Math.round(def.hp * mul), mul, face: team === 1 ? 0 : Math.PI, ammo: 3, charge: 0, vol: 0, kills: 0,
			alive: true, reveal: 0, calm: 9, flash: 0, cool: 0, slow: 0, speed: 0, shield: 0, loud: 0, leap: null, back: 0, mx: 0, mz: 0, ai: {},
			gear: GEAR.find((g) => g.id === gear) || GEAR[0], wait: 3, trail: TRAILS.find((q) => q.id === trail)
		};
		u.hp = u.max;
		model.root.position.set(x, 0, z);
		model.root.rotation.y = u.face;
		this.scene.add(model.root);
		this.units.push(u);
		return u;
	}
	addMesh(kind) {
		const m = new THREE.Mesh(shotGeo(kind), this.mat);
		m.castShadow = true;
		m.visible = false;
		this.scene.add(m);
		return m;
	}
	addProp(kind, team, x, z, hp, extra = {}) {
		const mesh = new THREE.Mesh(shotGeo(kind), this.mat.clone());
		mesh.castShadow = true;
		mesh.position.set(x, 0, z);
		this.scene.add(mesh);
		const u = { prop: kind, mesh, team, x, z, r: 0.45, hp, max: hp, alive: true, flash: 0, reveal: 9, t: 0, vx: 0, vz: 0, ...extra };
		this.units.push(u);
		return u;
	}
	freeSpot(pad = 3, from = null) {
		for (let i = 0; i < 80; i++) {
			const c = Math.floor(rnd(2, N - 2));
			const r = Math.floor(rnd(2, N - 2));
			if (this.world.grid[r][c] !== '.') continue;
			const [x, z] = toWorld(c, r);
			if (Math.max(Math.abs(x), Math.abs(z)) > this.safe - 1) continue;
			if (from && from.some((u) => Math.hypot(u.x - x, u.z - z) < pad)) continue;
			return [x, z];
		}
		return [0, 0];
	}
	placeChests() {
		for (let i = 0; i < 11; i++) this.addProp('gift', -1, ...this.freeSpot(3, this.units), 45);
	}

	// ---------- эффекты ----------
	initFx() {
		this.bits = Array.from({ length: 260 }, () => ({ life: 0 }));
		this.bitI = 0;
		this.bitMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), new THREE.MeshBasicMaterial(), this.bits.length);
		this.bitMesh.frustumCulled = false;
		const c = new THREE.Color('#fff');
		const zero = new THREE.Matrix4().makeScale(0, 0, 0);
		this.bits.forEach((_, i) => {
			this.bitMesh.setColorAt(i, c);
			this.bitMesh.setMatrixAt(i, zero);
		});
		this.scene.add(this.bitMesh);
		const rg = new THREE.RingGeometry(0.84, 1, 40);
		this.rings = Array.from({ length: 22 }, () => {
			const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }));
			m.rotation.x = -HALF;
			m.visible = false;
			this.scene.add(m);
			return { m, life: 0 };
		});
		const zg = new THREE.CircleGeometry(1, 40);
		this.zoneMesh = Array.from({ length: 14 }, () => {
			const m = new THREE.Mesh(zg, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.34, depthWrite: false }));
			m.rotation.x = -HALF;
			m.visible = false;
			this.scene.add(m);
			return m;
		});
		if (this.mode === 'solo') {
			const g = new THREE.BoxGeometry(1, 1, 1);
			const m = new THREE.MeshBasicMaterial({ color: '#4a4560', transparent: true, opacity: 0.62, depthWrite: false });
			this.hush = [0, 1, 2, 3].map(() => {
				const q = new THREE.Mesh(g, m);
				q.renderOrder = 5;
				this.scene.add(q);
				return q;
			});
		}
	}
	burst(x, y, z, color, n = 8, pow = 3) {
		const c = new THREE.Color(color);
		for (let i = 0; i < n; i++) {
			const k = this.bitI++ % this.bits.length;
			const a = Math.random() * 6.28;
			const p = rnd(0.3, 1) * pow;
			this.bits[k] = { x, y, z, vx: Math.cos(a) * p, vy: rnd(1, 4.5), vz: Math.sin(a) * p, life: rnd(0.35, 0.75), s: rnd(0.6, 1.5) };
			this.bitMesh.setColorAt(k, c);
		}
		this.bitMesh.instanceColor.needsUpdate = true;
	}
	ring(x, z, r, color, time = 0.4) {
		const q = this.rings.find((e) => e.life <= 0) || this.rings[0];
		Object.assign(q, { life: time, time, r });
		q.m.material.color.set(color);
		q.m.position.set(x, 0.09, z);
		q.m.visible = true;
	}
	text(x, y, z, s, color, size = 17) {
		if (this.texts.length > 40) this.texts.shift();
		this.texts.push({ x: x + rnd(-0.25, 0.25), y, z, s, color, size, life: 0.85 });
	}
	hear(x, z) {
		return clamp(1.15 - Math.hypot(x - this.me.x, z - this.me.z) / 14, 0, 1);
	}

	// ---------- бой ----------
	seen(u, team) {
		if (u.team === team || u === this.hot || u.prop || u.reveal > 0) return true;
		if (this.world.cell(u.x, u.z) !== 'g') return true;
		return this.units.some((o) => o.alive && !o.prop && o.team === team && (o.x - u.x) ** 2 + (o.z - u.z) ** 2 < 4.4);
	}
	power(u, onBeat) {
		return (u.mul || 1) * (1 + (u.vol || 0) * 0.07) * (u.loud > 0 ? 1.6 : 1) * (onBeat ? 1.25 : 1);
	}
	attack(u, dx, dz, dist = 99) {
		if (!u.alive || u.ammo < 1 || u.cool > 0 || u.leap || this.t < 0 || this.over) return false;
		const a = u.def.attack;
		const tact = u.bot ? Math.random() < 0.12 + this.skill * 0.25 : audio.beatOff() < 0.095;
		const pw = this.power(u, tact);
		const ang = Math.atan2(dx, dz);
		u.ammo -= 1;
		u.cool = 0.28;
		u.reveal = 0.8;
		u.calm = 0;
		u.face = ang;
		u.model.strike();
		audio.sfx(a.kind, this.hear(u.x, u.z));
		if (tact && u === this.me) {
			this.text(u.x, 2.4, u.z, 'В такт!', '#ffe08a', 19);
			this.ring(u.x, u.z, 1.4, '#ffe08a', 0.3);
			audio.sfx('tact');
		}
		if (a.kind === 'lob') {
			const d = clamp(dist, 1.2, a.range);
			this.lob(u, u.x + Math.sin(ang) * d, u.z + Math.cos(ang) * d, a.dmg * pw, a.size, tact);
			return true;
		}
		if (a.kind === 'cloud') {
			const d = clamp(dist, 1.2, a.range);
			this.lob(u, u.x + Math.sin(ang) * d, u.z + Math.cos(ang) * d, a.dmg * 1.4 * pw, a.size, tact, 'cloud', { zone: { r: a.size, life: 3, dmg: a.dmg * pw, color: '#a8324a' } });
			return true;
		}
		if (a.kind === 'keys') {
			const hit = new Set();
			for (let i = 1; i <= 5; i++) {
				const x = u.x + (Math.sin(ang) * a.range * i) / 5;
				const z = u.z + (Math.cos(ang) * a.range * i) / 5;
				this.later.push({ t: i * 0.09, f: () => this.keyUp(u, x, z, a.size, a.dmg * pw, hit) });
			}
			return true;
		}
		for (let i = 0; i < a.count; i++) {
			const k = a.count > 1 ? i / (a.count - 1) - 0.5 : 0;
			const fire = () => {
				if (!u.alive) return;
				const base = a.gap ? u.face : ang;
				const side = a.kind === 'spoons' ? (i % 2 ? 0.26 : -0.26) : 0;
				this.shoot(u, a.kind, base + k * a.spread, a, a.dmg * pw, { tact, side, pierce: a.kind === 'pluck' || a.kind === 'boomer', back: a.kind === 'boomer' ? 1 : 0, heal: a.kind === 'harp' });
			};
			if (a.gap) this.later.push({ t: i * a.gap, f: fire });
			else fire();
		}
		return true;
	}
	shoot(u, kind, ang, a, dmg, extra = {}) {
		const mesh = new THREE.Mesh(shotGeo(kind), this.mat);
		const sx = Math.sin(ang);
		const cz = Math.cos(ang);
		const s = { mesh, kind, u, team: u.team, x: u.x + sx * 0.5, z: u.z + cz * 0.5, y: 0.85, vx: sx * a.speed, vz: cz * a.speed, left: a.range, r: a.size, dmg, bounce: a.bounce || 0, homing: a.homing || 0, hit: new Set(), ...extra };
		if (extra.side) {
			s.x += cz * extra.side;
			s.z -= sx * extra.side;
		}
		if (extra.tact) mesh.scale.setScalar(1.3);
		mesh.position.set(s.x, s.y, s.z);
		mesh.rotation.y = ang;
		this.scene.add(mesh);
		this.shots.push(s);
	}
	keyUp(u, x, z, r, dmg, hit) {
		for (const o of this.units) {
			if (!o.alive || o.team === u.team || o.leap || hit.has(o) || Math.hypot(o.x - x, o.z - z) > r + o.r) continue;
			hit.add(o);
			this.damage(o, dmg, u);
		}
		const mesh = new THREE.Mesh(shotGeo('key'), this.mat);
		mesh.position.set(x, -1, z);
		mesh.rotation.y = u.face;
		this.scene.add(mesh);
		this.shots.push({ mesh, kind: 'key', x, z, k: 0 });
		this.ring(x, z, r, '#ff5a7a', 0.25);
	}
	zone(u, x, z, { r, life, dmg, color, slow = 0, every = 0.5 }) {
		if (this.zones.length > 12) this.zones.shift();
		this.zones.push({ u, team: u.team, x, z, r, life, dmg, color, slow, every, tick: 0.05 });
	}
	hurtAround(u, x, z, r, dmg, slow = 0, push = 0) {
		for (const o of this.units.slice()) {
			if (!o.alive || o.team === u.team || o.leap) continue;
			const d = Math.hypot(o.x - x, o.z - z);
			if (d > r + o.r) continue;
			if (dmg) this.damage(o, dmg, u, true);
			if (slow) o.slow = Math.max(o.slow || 0, slow);
			if (push && !o.prop) {
				o.px += ((o.x - x) / (d || 1)) * push;
				o.pz += ((o.z - z) / (d || 1)) * push;
			}
		}
	}
	mend(u, r, part) {
		for (const o of this.units) {
			if (!o.alive || o.prop || o.team !== u.team || Math.hypot(o.x - u.x, o.z - u.z) > r) continue;
			const n = Math.min(o.max - o.hp, part > 1 ? part : o.max * part);
			if (n < 1) continue;
			o.hp += n;
			if (o === this.me) this.text(o.x, 2.2, o.z, '+' + Math.round(n), '#7dffa8', 17);
			this.burst(o.x, 0.8, o.z, '#7dffa8', 3, 1.4);
		}
	}
	// Карманное оружие
	pocket(u, dx, dz, dist = 99) {
		if (!u.alive || u.wait > 0 || u.leap || this.t < 0 || this.over) return false;
		const ang = dx || dz ? Math.atan2(dx, dz) : u.face;
		const sx = Math.sin(ang);
		const cz = Math.cos(ang);
		const pw = this.power(u, false);
		const loud = this.hear(u.x, u.z);
		u.wait = u.gear.cd;
		u.reveal = 0.8;
		switch (u.gear.id) {
			case 'popper':
				u.face = ang;
				this.hurtAround(u, u.x + sx * 1.6, u.z + cz * 1.6, 1.7, 24 * pw, 0, 8);
				for (const c of ['#ff5a45', '#ffcf3d', '#58d0ea', '#ff7fa5']) this.burst(u.x + sx * 1.6, 0.9, u.z + cz * 1.6, c, 8, 4);
				audio.sfx('crack', loud);
				break;
			case 'spring':
				this.hop(u, ang, 5, 12 * pw, 1.2);
				audio.sfx('lob', loud);
				break;
			case 'thermos':
				this.mend(u, 0.1, 0.35);
				audio.sfx('take', loud);
				break;
			case 'metronome':
				this.addProp('metronome', u.team, u.x, u.z, 30, { owner: u, life: 25, dmg: 46 * pw, r: 0.3, mine: true });
				audio.sfx('tap', loud);
				break;
			case 'sling':
				u.face = ang;
				this.shoot(u, 'sling', ang, { speed: 20, range: 10.5, size: 0.3 }, 40 * pw, { pierce: true });
				audio.sfx('blast', loud);
				break;
			case 'fork':
				this.hurtAround(u, u.x, u.z, 3.6, 14 * pw, 2.5);
				this.ring(u.x, u.z, 3.6, '#58d0ea', 0.6);
				this.later.push({ t: 0.12, f: () => this.ring(u.x, u.z, 3, '#ffffff', 0.5) });
				audio.sfx('cymbal', loud);
				break;
			case 'umbrella':
				u.shield = 4;
				this.ring(u.x, u.z, 1.3, '#58d0ea', 0.5);
				audio.sfx('take', loud);
				break;
			case 'harmonica':
				for (let i = 0; i < 12; i++) this.shoot(u, 'stream', ang + i * 0.5236, { speed: 10, range: 5.5, size: 0.24 }, 15 * pw);
				audio.sfx('stream', loud);
				break;
			case 'shaker': {
				const d = clamp(dist, 1.5, 7);
				for (const [a, b] of [[0, 0], [-0.32, 0.9], [0.32, 0.9]]) this.lob(u, u.x + Math.sin(ang + a) * d * (b || 1), u.z + Math.cos(ang + a) * d * (b || 1), 23 * pw, 1.15, false, 'shaker');
				audio.sfx('lob', loud);
				break;
			}
			case 'whistle':
				u.speed = Math.max(u.speed, 4);
				for (const o of this.units) if (o.alive && !o.prop && o.team !== u.team) o.reveal = 5;
				this.ring(u.x, u.z, 7, '#ffe08a', 0.7);
				audio.sfx('whistle', loud);
		}
		return true;
	}
	// Прыжок до ближайшей свободной клетки по направлению
	hop(u, ang, far, dmg = 0, r = 0, time = 0.62) {
		let tx = u.x, tz = u.z;
		for (let d = far; d > 0.5; d -= 0.25) {
			const x = clamp(u.x + Math.sin(ang) * d, -EDGE, EDGE);
			const z = clamp(u.z + Math.cos(ang) * d, -EDGE, EDGE);
			if (!this.world.walkable(...toTile(x, z))) continue;
			tx = x;
			tz = z;
			break;
		}
		u.leap = { k: 0, x0: u.x, z0: u.z, tx, tz, dmg, r, time };
	}
	lob(u, tx, tz, dmg, radius, tact, kind = 'lob', extra = {}) {
		const mesh = new THREE.Mesh(shotGeo(kind), this.mat);
		mesh.castShadow = true;
		this.scene.add(mesh);
		const d = Math.hypot(tx - u.x, tz - u.z);
		this.shots.push({ mesh, kind: 'lob', u, team: u.team, x: u.x, z: u.z, x0: u.x, z0: u.z, tx, tz, k: 0, time: 0.42 + d * 0.045, dmg, r: radius, tact, col: kind === 'cloud' ? '#e06a80' : kind === 'shaker' ? '#ffd84a' : '#5cf0c8', ...extra });
	}
	soloUp(u, dx, dz, dist = 99) {
		if (!u.alive || u.charge < SOLO_NEED || u.leap || this.t < 0 || this.over) return false;
		const s = u.def.solo;
		const pw = this.power(u, false);
		const ang = dx || dz ? Math.atan2(dx, dz) : u.face;
		u.charge = 0;
		u.reveal = 1.2;
		u.calm = 0;
		u.face = ang;
		u.model.strike();
		audio.sfx('solo', this.hear(u.x, u.z));
		this.ring(u.x, u.z, 1.8, u.def.look.accent, 0.5);
		if (s.kind === 'shock') {
			this.blast(u, u.x, u.z, s.radius, s.dmg * pw, { push: 9 });
			this.ring(u.x, u.z, s.radius, '#ffe08a', 0.45);
			this.later.push({ t: 0.1, f: () => this.ring(u.x, u.z, s.radius * 0.8, '#ff5a45', 0.4) });
		} else if (s.kind === 'fanfare') this.shoot(u, 'fanfare', ang, { speed: 13, range: s.range, size: 1.25 }, s.dmg * pw, { ghost: true });
		else if (s.kind === 'ring') for (let i = 0; i < s.count; i++) this.shoot(u, 'cymbal', ang + (i / s.count) * 6.283, { speed: 9.5, range: 13, size: 0.38, bounce: 4 }, s.dmg * pw);
		else if (s.kind === 'flock') {
			for (let i = 0; i < s.count; i++) this.later.push({ t: i * 0.06, f: () => u.alive && this.shoot(u, 'bird', ang + (i - 2.5) * 0.42, { speed: 8.5, range: 13, size: 0.3, homing: 5.5 }, s.dmg * pw) });
			u.speed = Math.max(u.speed, 3);
		} else if (s.kind === 'leap') {
			this.hop(u, ang, clamp(dist, 1.5, s.range), s.dmg * pw, s.radius);
		} else if (s.kind === 'orbit') u.orbit = { life: 5, tick: 0, dmg: s.dmg * pw, r: s.radius, every: 0.5 };
		else if (s.kind === 'spin') {
			u.orbit = { life: 3, tick: 0, dmg: s.dmg * pw, r: s.radius, every: 0.3, spin: true };
			u.speed = Math.max(u.speed, 3);
			u.shield = Math.max(u.shield, 3);
		} else if (s.kind === 'pull') {
			this.ring(u.x, u.z, s.radius, '#ffe3a1', 0.5);
			for (const o of this.units.slice()) {
				const dd = Math.hypot(o.x - u.x, o.z - u.z);
				if (!o.alive || o.team === u.team || o.leap || dd > s.radius + o.r) continue;
				this.damage(o, s.dmg * pw, u);
				if (o.prop || !o.alive) continue;
				o.slow = 1.8;
				const k = Math.max(0, dd - 1.4) * 6;
				o.px += ((u.x - o.x) / (dd || 1)) * k;
				o.pz += ((u.z - o.z) / (dd || 1)) * k;
			}
		} else if (s.kind === 'heal') {
			this.mend(u, s.radius, 0.55);
			for (const o of this.units) if (o.alive && !o.prop && o.team === u.team && Math.hypot(o.x - u.x, o.z - u.z) < s.radius) o.shield = Math.max(o.shield, 3);
			this.ring(u.x, u.z, s.radius, '#7dffa8', 0.6);
		} else if (s.kind === 'drone') this.zone(u, u.x, u.z, { r: s.radius, life: 6, dmg: s.dmg * pw, color: '#a8324a', slow: 0.7 });
		else if (s.kind === 'piano') {
			const d = clamp(dist, 1, s.range);
			this.dropPiano(u, clamp(u.x + Math.sin(ang) * d, -EDGE, EDGE), clamp(u.z + Math.cos(ang) * d, -EDGE, EDGE), s.radius, s.dmg * pw);
		} else if (s.kind === 'tower') {
			let d = clamp(dist, 1, s.range);
			let tx = u.x, tz = u.z;
			for (; d > 0; d -= 0.25) {
				tx = u.x + Math.sin(ang) * d;
				tz = u.z + Math.cos(ang) * d;
				if (this.world.walkable(...toTile(tx, tz))) break;
			}
			this.addProp('tower', u.team, tx, tz, 130 * u.mul, { owner: u, life: 11, dmg: s.dmg * pw, radius: s.radius });
			this.burst(tx, 0.4, tz, '#5cf0c8', 14);
		}
		return true;
	}
	dropPiano(u, x, z, r, dmg) {
		const mesh = new THREE.Mesh(shotGeo('piano'), this.mat);
		mesh.castShadow = true;
		mesh.rotation.y = rnd(-0.5, 0.5);
		mesh.position.set(x, 14, z);
		this.scene.add(mesh);
		this.shots.push({ mesh, kind: 'piano', u, x, z, r, dmg, k: 0 });
		for (let i = 0; i < 3; i++) this.later.push({ t: i * 0.26, f: () => this.ring(x, z, r, '#ff5a45', 0.3) });
	}
	blast(src, x, z, r, dmg, { push = 0, slow = 0 } = {}) {
		for (const o of this.units) {
			if (!o.alive || o.team === src.team || o.leap) continue;
			const d = Math.hypot(o.x - x, o.z - z);
			if (d > r + o.r) continue;
			this.damage(o, dmg, src);
			if (push && !o.prop) {
				o.px += ((o.x - x) / (d || 1)) * push;
				o.pz += ((o.z - z) / (d || 1)) * push;
			}
			if (slow) o.slow = slow;
		}
		const k = Math.ceil(r);
		for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (a * a + b * b <= r * r) this.crack(x + a, z + b, push > 0 || r > 2);
		this.shake = Math.max(this.shake, 0.35 * this.hear(x, z));
	}
	crack(x, z, strong) {
		if (!strong || !this.world.breakAt(x, z)) return;
		this.burst(Math.round(x), 0.5, Math.round(z), '#b07a3e', 10);
		audio.sfx('crack', this.hear(x, z));
	}
	damage(o, dmg, src, quiet = false) {
		if (!o.alive || this.over) return;
		const hitter = src?.owner || src;
		if (this.mode === 'hot' && o.def) {
			// здесь здоровье не тратится: удар передаёт пластинку или притормаживает
			if (!hitter?.def) return;
			o.flash = 0.13;
			o.reveal = Math.max(o.reveal, 0.4);
			if (hitter.charge !== undefined) hitter.charge = Math.min(SOLO_NEED, hitter.charge + dmg);
			if (hitter === this.hot && this.hotCool <= 0) this.passHot(o);
			else o.slow = Math.max(o.slow, 0.45);
			if (hitter === this.me) audio.sfx('hit', 0.8);
			return;
		}
		if (o.shield > 0) dmg *= 0.5;
		dmg = Math.max(1, Math.round(dmg));
		o.hp -= dmg;
		o.flash = 0.13;
		o.calm = 0;
		o.reveal = Math.max(o.reveal, 0.4);
		const mine = src === this.me || src?.owner === this.me;
		if (mine || o === this.me) this.text(o.x, 2, o.z, String(dmg), o === this.me ? '#ff8f80' : '#ffffff', mine ? 19 : 17);
		if (!quiet) this.burst(o.x, 0.9, o.z, o.prop === 'gift' ? '#ffe08a' : o.def ? o.def.look.main : '#5cf0c8', 5, 2.4);
		const owner = src?.owner || src;
		if (owner && owner.charge !== undefined && (!o.prop || o.prop === 'boss')) owner.charge = Math.min(SOLO_NEED, owner.charge + dmg);
		if (mine) audio.sfx('hit', 0.8);
		if (o === this.me) {
			audio.sfx('hurt', quiet ? 0.4 : 0.9);
			this.shake = Math.max(this.shake, 0.16);
			this.pain = 0.3;
		}
		if (o.hp <= 0) this.down(o, owner);
	}
	down(o, src) {
		o.alive = false;
		o.hp = 0;
		if (o.prop) {
			this.scene.remove(o.mesh);
			o.mesh.material.dispose();
			this.burst(o.x, 0.6, o.z, o.prop === 'gift' ? '#e33b4b' : '#6b3fc4', 16, 4);
			audio.sfx('crack', this.hear(o.x, o.z));
			if (o.prop === 'gift') this.dropVolume(o.x, o.z);
			if (o.prop === 'boss') {
				for (const c of ['#e2b13c', '#7b1f3a', '#fff1c9', '#2f9aa8']) this.burst(o.x, 1.5, o.z, c, 26, 7);
				this.shake = 0.9;
				this.finish(true);
			}
			this.units.splice(this.units.indexOf(o), 1);
			return;
		}
		o.model.root.visible = false;
		this.burst(o.x, 0.9, o.z, o.def.look.main, 20, 4.5);
		this.burst(o.x, 0.9, o.z, o.def.look.accent, 12, 4);
		this.ring(o.x, o.z, 1.6, '#ffffff', 0.4);
		audio.sfx('down', Math.max(0.35, this.hear(o.x, o.z)));
		if (src && src.def) src.kills++;
		this.onKill(src && src.def ? src : null, o, this.me);
		if (this.ffa) {
			if (this.mode === 'solo') for (let i = 0; i < 1 + Math.ceil(o.vol / 2); i++) this.dropVolume(o.x + rnd(-0.7, 0.7), o.z + rnd(-0.7, 0.7));
			const left = this.alive();
			o.place = left + 1;
			if (o === this.me) this.finish(false, left + 1);
			else if (left === 1 && this.me.alive) this.finish(true, 1);
		} else {
			o.back = this.mode === 'duel' ? 2.5 : 4;
			if (this.mode === 'boss' && --this.lives <= 0) this.finish(false);
			if (this.mode === 'bands' || this.mode === 'duel') {
				this.score[o.team ^ 1]++;
				if (this.score[o.team ^ 1] >= this.goal) this.finish(o.team === 1);
			}
		}
	}
	alive() {
		return this.units.filter((u) => u.alive && !u.prop).length;
	}
	finish(win, place = 0, draw = false) {
		if (this.over) return;
		this.over = 0.001;
		this.result = { win, draw, place, kills: this.me.kills, mode: this.mode, ffa: this.ffa, score: this.score.map(Math.floor) };
		audio.sfx(win ? 'win' : 'lose');
	}
	dropVolume(x, z) {
		if (!this.world.walkable(...toTile(x, z))) {
			const [c, r] = toTile(x, z);
			for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, -1]]) if (this.world.walkable(c + a, r + b)) {
				[x, z] = toWorld(c + a, r + b);
				break;
			}
		}
		this.item('volume', x, z);
	}
	item(kind, x, z, fall = 0) {
		const mesh = new THREE.Mesh(shotGeo(kind), this.mat);
		mesh.castShadow = true;
		if (kind === 'gift') mesh.add(new THREE.Mesh(shotGeo('balloon'), this.mat));
		this.scene.add(mesh);
		this.items.push({ kind, x, z, y: fall, mesh, t: 0 });
	}
	take(u, it) {
		const say = (s, c) => this.text(u.x, 2.5, u.z, s, c, 18);
		if (it.kind === 'volume') {
			u.vol++;
			u.max += 14;
			u.hp += 14;
			if (u === this.me) say('Громче!', '#ffb199');
		} else {
			const k = u.hp < u.max * 0.6 ? 'heal' : ['speed', 'shield', 'loud', 'solo'][Math.floor(Math.random() * 4)];
			if (k === 'heal') u.hp = Math.min(u.max, u.hp + u.max * 0.6);
			else if (k === 'solo') u.charge = SOLO_NEED;
			else u[k] = 7;
			if (u === this.me) say({ heal: 'Лечение!', speed: 'Скорость!', shield: 'Щит!', loud: 'Громкий удар!', solo: 'Соло готово!' }[k], '#ffe08a');
			this.ring(u.x, u.z, 1.5, '#ff8a3d', 0.4);
		}
		if (u === this.me) audio.sfx('take');
		this.burst(it.x, 0.6, it.z, '#ffe08a', 10);
	}

	// ---------- шаг ----------
	step(dt) {
		const w = this.world;
		this.t += dt;
		if (this.t < 0) {
			const c = Math.ceil(-this.t);
			if (c !== this.count && c <= 3) {
				this.count = c;
				audio.sfx('tap');
			}
		} else if (this.count) {
			this.count = 0;
			this.go = 1;
			audio.sfx('solo', 0.7);
		}
		if (this.go) this.go = Math.max(0, this.go - dt);
		if (this.pain) this.pain = Math.max(0, this.pain - dt);
		for (let i = this.later.length - 1; i >= 0; i--) {
			const l = this.later[i];
			if ((l.t -= dt) <= 0) {
				this.later.splice(i, 1);
				l.f();
			}
		}
		if (this.t > 0 && !this.over) this.rules(dt);
		for (const u of this.units.slice()) u.prop ? this.stepProp(u, dt) : this.stepUnit(u, dt);
		this.stepShots(dt);
		this.stepItems(dt);
		this.stepZones(dt);
		if (w.tram) this.stepTram(w.tram, dt);
	}
	passHot(o) {
		this.hot = o;
		this.hotCool = 0.55;
		this.ring(o.x, o.z, 1.6, '#ff8a2f', 0.4);
		this.burst(o.x, 1.6, o.z, '#ff8a2f', 10, 3);
		if (o === this.me) {
			this.text(o.x, 2.8, o.z, 'Горячо! Отдай!', '#ffb52e', 21);
			this.shake = Math.max(this.shake, 0.2);
		}
		audio.sfx('take', this.hear(o.x, o.z));
	}
	stepHot(dt) {
		this.hotCool = (this.hotCool || 0) - dt;
		if (!this.hot?.alive) {
			const live = this.units.filter((u) => u.def && u.alive);
			this.fuse = 9 + live.length;
			this.passHot(live[Math.floor(Math.random() * live.length)]);
		}
		const was = this.fuse;
		this.fuse -= dt;
		if (Math.floor(was * 2) !== Math.floor(this.fuse * 2) && (this.fuse < 4 || Math.floor(was) !== Math.floor(this.fuse))) audio.sfx('tap', this.hear(this.hot.x, this.hot.z) * (this.fuse < 4 ? 1 : 0.5));
		if (this.fuse <= 0) {
			const h = this.hot;
			this.hot = null;
			this.ring(h.x, h.z, 2.6, '#ff5a2b', 0.5);
			this.shake = Math.max(this.shake, 0.5 * this.hear(h.x, h.z));
			audio.sfx('boom', this.hear(h.x, h.z));
			this.down(h, null);
		}
	}
	stepZones(dt) {
		for (let i = this.zones.length - 1; i >= 0; i--) {
			const q = this.zones[i];
			q.life -= dt;
			if ((q.tick -= dt) <= 0) {
				q.tick = q.every;
				this.hurtAround(q.u, q.x, q.z, q.r, q.dmg, q.slow);
			}
			if (q.life <= 0) this.zones.splice(i, 1);
		}
	}
	stepBoss(u, dt) {
		if (this.t < 0 || this.over) return;
		const foes = this.units.filter((o) => o.alive && o.def);
		const near = foes.sort((a, b) => Math.hypot(a.x - u.x, a.z - u.z) - Math.hypot(b.x - u.x, b.z - u.z))[0];
		if (!near) return;
		const d = Math.hypot(near.x - u.x, near.z - u.z) || 1;
		const rage = u.hp < u.max * 0.45;
		const dir = Math.atan2(near.x - u.x, near.z - u.z);
		u.face += Math.atan2(Math.sin(dir - u.face), Math.cos(dir - u.face)) * Math.min(1, dt * 3);
		const v = u.rush > 0 ? 8.5 : d > 3 ? (rage ? 2.1 : 1.5) : 0;
		if (u.rush > 0) u.rush -= dt;
		u.x = clamp(u.x + Math.sin(u.face) * v * dt, -EDGE + 1, EDGE - 1);
		u.z = clamp(u.z + Math.cos(u.face) * v * dt, -EDGE + 1, EDGE - 1);
		for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) this.crack(u.x + a, u.z + b, true);
		if (u.rush > 0) this.hurtAround(u, u.x, u.z, 1.6, 0, 0, 5);
		if ((u.wait -= dt) > 0) return;
		const k = u.step++ % 5;
		u.wait = rage ? 1.9 : 2.7;
		const pow = 0.7 + this.skill * 0.45;
		if (k === 0 || k === 3) {
			const n = rage ? 20 : 14;
			for (let i = 0; i < n; i++) this.shoot(u, 'stream', (i / n) * 6.283 + u.step * 0.2, { speed: 6.5, range: 11, size: 0.26 }, 22 * pow, { ghosty: true });
			audio.sfx('stream');
		} else if (k === 1) {
			for (const o of foes) for (let i = 0; i < (rage ? 2 : 1); i++) this.lob(u, o.x + rnd(-1, 1) * i, o.z + rnd(-1, 1) * i, 38 * pow, 1.6, false);
			audio.sfx('lob');
		} else if (k === 2) {
			for (let i = 0; i < 16; i++) this.later.push({ t: i * 0.07, f: () => u.alive && this.shoot(u, 'cymbal', u.face + (i - 8) * 0.16, { speed: 8, range: 12, size: 0.36, bounce: 1 }, 20 * pow) });
			audio.sfx('cymbal');
		} else {
			this.ring(u.x, u.z, 2.6, '#ff5a45', 0.6);
			u.wait = 2.4;
			this.later.push({ t: 0.65, f: () => (u.rush = 0.7) }, { t: 1.4, f: () => {
				if (!u.alive) return;
				this.blast(u, u.x, u.z, 3, 40 * pow, { push: 8 });
				this.ring(u.x, u.z, 3, '#ffe08a', 0.45);
				audio.sfx('boom');
			} });
		}
	}
	rules(dt) {
		if (this.mode === 'hot') this.stepHot(dt);
		if (this.mode === 'solo') {
			const goal = this.t < 24 ? EDGE + 0.6 : Math.max(1.6, EDGE + 0.6 - (this.t - 24) / 4.6);
			this.safe = goal;
		}
		if (this.t > this.nextGift && this.mode !== 'hot') {
			this.nextGift = this.t + 17;
			this.item('gift', ...this.freeSpot(), 9);
		}
		if (this.mode === 'stage') {
			const on = [0, 0];
			for (const u of this.units) if (u.alive && !u.prop && Math.hypot(u.x, u.z) < 2.9) on[u.team]++;
			this.holder = on[0] && !on[1] ? 0 : on[1] && !on[0] ? 1 : on[0] && on[1] ? 2 : -1;
			if (this.holder === 0 || this.holder === 1) {
				const k = this.holder;
				this.score[k] = Math.min(100, this.score[k] + dt * (2.4 + 0.7 * on[k]));
				if (this.score[k] >= 100) this.finish(k === 0);
			}
			const { rec, ring } = w3(this.world.stage);
			rec.rotation.z -= dt * (this.holder >= 0 ? 2.4 : 0.6);
			ring.material.color.set(this.holder === 0 || this.holder === 1 ? TEAM[this.holder] : this.holder === 2 ? '#ffe08a' : '#ffffff');
		}
		this.limit = this.ffa ? 0 : this.mode === 'boss' ? 200 : 150;
		if (this.limit && this.t > this.limit) {
			if (this.mode === 'boss') return this.finish(false);
			const [a, b] = this.score.map(Math.floor);
			this.finish(a > b, 0, a === b);
		}
	}
	stepUnit(u, dt) {
		const w = this.world;
		if (!u.alive) {
			if (!this.ffa && !this.over && (u.back -= dt) <= 0) {
				Object.assign(u, { alive: true, hp: u.max, x: u.home[0], z: u.home[1], ammo: 3, vx: 0, vz: 0, px: 0, pz: 0, shield: 2, calm: 9, leap: null, orbit: null, ai: {} });
				u.model.root.visible = true;
				this.ring(u.x, u.z, 1.4, TEAM[u.team], 0.5);
			}
			return;
		}
		for (const k of ['reveal', 'flash', 'cool', 'slow', 'speed', 'shield', 'loud']) if (u[k] > 0) u[k] -= dt;
		u.calm += dt;
		if (u.wait > 0 && this.t > 0) u.wait -= dt;
		if (u.orbit) {
			const q = u.orbit;
			q.life -= dt;
			if ((q.tick -= dt) <= 0) {
				q.tick = q.every;
				this.hurtAround(u, u.x, u.z, q.r, q.dmg);
				if (q.spin) this.ring(u.x, u.z, q.r, '#ffe08a', 0.25);
			}
			if (q.life <= 0 || this.over) u.orbit = null;
		}
		if (u.trail && u.shown && (u.mx || u.mz) && (u.puff = (u.puff || 0) - dt) <= 0) {
			u.puff = 0.07;
			this.burst(u.x, 0.15, u.z, u.trail.cols[Math.floor(Math.random() * u.trail.cols.length)], 1, 0.5);
		}
		if (u.ammo < 3) u.ammo = Math.min(3, u.ammo + dt / u.def.attack.reload);
		if (u.calm > 3 && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.max * 0.14 * dt);
		if (u.bot && this.t > 0 && !this.over) think(this, u, dt);
		if (this.t < 0 || this.over) u.mx = u.mz = 0;
		if (u.leap) {
			const l = u.leap;
			l.k = Math.min(1, l.k + dt / (l.time || 0.62));
			u.x = l.x0 + (l.tx - l.x0) * l.k;
			u.z = l.z0 + (l.tz - l.z0) * l.k;
			if (l.k >= 1) {
				u.leap = null;
				u.vx = u.vz = 0;
				if (l.dmg) {
					this.blast(u, u.x, u.z, l.r, l.dmg, { slow: 1.6, push: 3 });
					this.ring(u.x, u.z, l.r, '#ffe08a', 0.4);
				}
				this.burst(u.x, 0.2, u.z, '#ffffff', 16, 5);
				audio.sfx(l.dmg ? 'boom' : 'tap', this.hear(u.x, u.z));
			}
		} else {
			const sp = u.def.speed * (u.slow > 0 ? 0.6 : 1) * (u.speed > 0 ? 1.4 : 1);
			const grip = this.map.ice ? 2.6 : 16;
			const k = 1 - Math.exp(-grip * dt);
			u.vx += (u.mx * sp - u.vx) * k;
			u.vz += (u.mz * sp - u.vz) * k;
			const f = Math.exp(-6 * dt);
			u.px *= f;
			u.pz *= f;
			const belt = w.drift(u.x, u.z);
			u.x += (u.vx + u.px + (belt ? belt[0] * 2.3 : 0)) * dt;
			u.z += (u.vz + u.pz + (belt ? belt[1] * 2.3 : 0)) * dt;
			this.collide(u);
			this.special(u);
			if ((u.mx || u.mz) && u.cool <= 0) u.face = Math.atan2(u.mx, u.mz);
		}
		if (this.mode === 'solo' && this.t > 24 && Math.max(Math.abs(u.x), Math.abs(u.z)) > this.safe) {
			u.hush = (u.hush || 0) + dt;
			if (u.hush > 0.5) {
				u.hush = 0;
				this.damage(u, u.max * 0.045 + this.t * 0.03, null, true);
			}
		}
	}
	special(u) {
		const [c, r] = toTile(u.x, u.z);
		const k = this.world.grid[r]?.[c];
		if (k !== 'o' && k !== 'O') {
			u.off = true;
			return;
		}
		const [x, z] = toWorld(c, r);
		if (!u.off || this.t < 0 || Math.hypot(u.x - x, u.z - z) > 0.42) return;
		u.off = false;
		if (k === 'o') {
			this.hop(u, u.mx || u.mz ? Math.atan2(u.mx, u.mz) : u.face, 5.5, 0, 0, 0.7);
			this.world.bounce(x, z);
			audio.sfx('lob', this.hear(x, z));
		} else {
			this.burst(x, 0.4, z, '#ffcf3d', 12, 3);
			u.x = -x;
			u.z = -z;
			u.reveal = 0.5;
			if (u === this.me) this.cam.set(clamp(u.x, -9.5, 9.5), 0, clamp(u.z, -10.5, 9.5));
			this.ring(u.x, u.z, 1.3, '#ffcf3d', 0.4);
			audio.sfx('take', this.hear(u.x, u.z) * 0.7);
		}
	}
	collide(u) {
		const w = this.world;
		const [c, r] = toTile(u.x, u.z);
		for (let b = -1; b <= 1; b++)
			for (let a = -1; a <= 1; a++) {
				if (w.walkable(c + a, r + b)) continue;
				const [tx, tz] = toWorld(c + a, r + b);
				const nx = clamp(u.x, tx - 0.5, tx + 0.5);
				const nz = clamp(u.z, tz - 0.5, tz + 0.5);
				const dx = u.x - nx;
				const dz = u.z - nz;
				const d = Math.hypot(dx, dz);
				if (d >= u.r) continue;
				if (d > 0.001) {
					u.x = nx + (dx / d) * u.r;
					u.z = nz + (dz / d) * u.r;
				} else if (Math.abs(u.x - tx) > Math.abs(u.z - tz)) u.x = tx + Math.sign(u.x - tx || 1) * (0.5 + u.r);
				else u.z = tz + Math.sign(u.z - tz || 1) * (0.5 + u.r);
			}
		for (const o of this.units) {
			if (o === u || !o.alive || o.leap) continue;
			const dx = u.x - o.x;
			const dz = u.z - o.z;
			const d = Math.hypot(dx, dz);
			const m = u.r + o.r;
			if (d < m && d > 0.001) {
				const p = ((m - d) / d) * (o.prop ? 1 : 0.4);
				u.x += dx * p;
				u.z += dz * p;
			}
		}
		u.x = clamp(u.x, -EDGE - 0.4, EDGE + 0.4);
		u.z = clamp(u.z, -EDGE - 0.4, EDGE + 0.4);
	}
	stepProp(u, dt) {
		if (!u.alive) return;
		u.flash -= dt;
		u.t += dt;
		u.mesh.material.emissive.set(u.flash > 0 ? '#ffffff' : '#000000');
		if (u.prop === 'gift') {
			u.mesh.scale.y = 1 + Math.sin(u.t * 3 + u.x) * 0.04;
			return;
		}
		if (u.prop === 'boss') {
			this.stepBoss(u, dt);
			u.mesh.position.set(u.x, 0.12 + Math.sin(u.t * 2.4) * 0.12, u.z);
			u.mesh.rotation.set(Math.sin(u.t * 1.7) * 0.03, u.face, Math.sin(u.t * 2.1) * 0.04);
			const b = 1 + (u.wait < 0.35 ? 0.06 : 0);
			u.mesh.scale.set(b, 1 / b, b);
			return;
		}
		u.life -= dt;
		if (u.mine) {
			u.mesh.rotation.z = Math.sin(u.t * 6) * 0.12;
			const foe = u.t > 0.7 && this.units.some((o) => o.alive && o.def && !o.leap && o.team !== u.team && Math.hypot(o.x - u.x, o.z - u.z) < 1.25);
			if (foe) {
				this.blast(u, u.x, u.z, 1.8, u.dmg, { slow: 1 });
				this.ring(u.x, u.z, 1.8, '#ff8a3d', 0.4);
				audio.sfx('boom', this.hear(u.x, u.z));
			}
			if (foe || u.life <= 0) this.down(u, null);
			return;
		}
		u.pulse = (u.pulse ?? 0.5) - dt;
		const s = 1 + Math.max(0, u.pulse - 0.75) * 0.7;
		u.mesh.scale.set(s, s, s);
		if (u.pulse <= 0 && !this.over) {
			u.pulse = 1.07;
			this.ring(u.x, u.z, u.radius, '#5cf0c8', 0.5);
			this.blast(u, u.x, u.z, u.radius, u.dmg);
			audio.sfx('wave', this.hear(u.x, u.z) * 0.6);
		}
		if (u.life <= 0) this.down(u, null);
	}
	stepShots(dt) {
		for (let i = this.shots.length - 1; i >= 0; i--) {
			const s = this.shots[i];
			let dead = false;
			if (s.kind === 'key') {
				s.k += dt / 0.42;
				s.mesh.position.y = -1 + Math.sin(Math.min(1, s.k) * Math.PI) * 1.05;
				dead = s.k >= 1;
			} else if (s.kind === 'piano') {
				s.k += dt / 0.85;
				const y = 14 * (1 - s.k * s.k);
				s.mesh.position.y = Math.max(0, y);
				if (s.k >= 1 && !s.done) {
					s.done = true;
					this.blast(s.u, s.x, s.z, s.r, s.dmg, { push: 6, slow: 1.5 });
					this.ring(s.x, s.z, s.r, '#ffe08a', 0.5);
					this.burst(s.x, 0.4, s.z, '#17191f', 16, 6);
					this.burst(s.x, 0.4, s.z, '#ffffff', 14, 6);
					audio.sfx('boom', this.hear(s.x, s.z));
					audio.sfx('solo', this.hear(s.x, s.z) * 0.6);
				}
				if (s.k >= 1) s.mesh.scale.setScalar(Math.max(0.01, 1 - (s.k - 1) * 1.6));
				dead = s.k > 1.6;
			} else if (s.x0 !== undefined) {
				s.k += dt / s.time;
				const k = Math.min(1, s.k);
				s.x = s.x0 + (s.tx - s.x0) * k;
				s.z = s.z0 + (s.tz - s.z0) * k;
				s.mesh.position.set(s.x, 0.8 + Math.sin(k * Math.PI) * 2.7 - k * 0.6, s.z);
				s.mesh.rotation.x += dt * 9;
				s.mesh.rotation.z += dt * 5;
				if (k >= 1) {
					dead = true;
					this.blast(s.u, s.x, s.z, s.r, s.dmg);
					if (s.zone) this.zone(s.u, s.x, s.z, s.zone);
					this.ring(s.x, s.z, s.r, s.col, 0.35);
					this.burst(s.x, 0.3, s.z, s.col, 12, 3.6);
					audio.sfx('boom', this.hear(s.x, s.z) * 0.8);
				}
			} else {
				if (s.homing) {
					let best = null;
					let bd = 30;
					for (const o of this.units) {
						if (!o.alive || o.team === s.team || o.prop === 'gift' || !this.seen(o, s.team)) continue;
						const d = (o.x - s.x) ** 2 + (o.z - s.z) ** 2;
						if (d < bd && (s.kind === 'bird' || (o.x - s.x) * s.vx + (o.z - s.z) * s.vz > 0)) {
							bd = d;
							best = o;
						}
					}
					if (best) {
						const cur = Math.atan2(s.vx, s.vz);
						let da = Math.atan2(best.x - s.x, best.z - s.z) - cur;
						da = Math.atan2(Math.sin(da), Math.cos(da));
						const a = cur + clamp(da, -s.homing * dt, s.homing * dt);
						const v = Math.hypot(s.vx, s.vz);
						s.vx = Math.sin(a) * v;
						s.vz = Math.cos(a) * v;
					}
				}
				if (s.back === 2) {
					const d = Math.hypot(s.u.x - s.x, s.u.z - s.z) || 1;
					s.vx = ((s.u.x - s.x) / d) * 12.5;
					s.vz = ((s.u.z - s.z) / d) * 12.5;
					if (d < 0.6 || !s.u.alive) dead = true;
				}
				const v = Math.hypot(s.vx, s.vz);
				const n = Math.ceil((v * dt) / 0.16);
				for (let q = 0; q < n && !dead; q++) {
					const ox = s.x;
					const oz = s.z;
					s.x += (s.vx * dt) / n;
					s.z += (s.vz * dt) / n;
					s.left -= (v * dt) / n;
					if (s.ghost) {
						for (const e of [-1, 0, 1]) this.crack(s.x + (s.vz / v) * e, s.z - (s.vx / v) * e, true);
						if (Math.max(Math.abs(s.x), Math.abs(s.z)) > EDGE + 0.6) dead = true;
					} else if (s.back !== 2 && !s.ghosty && this.world.blocks(s.x, s.z)) {
						if (s.back) {
							s.back = 2;
							s.hit.clear();
							s.x = ox;
							s.z = oz;
							break;
						}
						if (s.bounce-- > 0) {
							const bx = this.world.blocks(s.x, oz);
							const bz = this.world.blocks(ox, s.z);
							if (bx || !bz) s.vx *= -1;
							if (bz || !bx) s.vz *= -1;
							s.x = ox;
							s.z = oz;
							s.hit.clear();
							this.burst(s.x, 0.9, s.z, '#ffe08a', 4, 2);
							audio.sfx('hit', this.hear(s.x, s.z) * 0.5);
						} else dead = true;
						break;
					}
					for (const o of this.units) {
						if (!o.alive || o.team === s.team || o.leap || s.hit.has(o)) continue;
						if ((o.x - s.x) ** 2 + (o.z - s.z) ** 2 > (o.r + s.r) ** 2) continue;
						s.hit.add(o);
						this.damage(o, s.dmg, s.u);
						if (s.heal) this.mend(s.u, 4.5, Math.max(2, s.dmg * 0.4));
						if (s.pierce) continue;
						if (!s.ghost) {
							dead = true;
							break;
						}
						o.px = (o.px || 0) + s.vx * 0.35;
						o.pz = (o.pz || 0) + s.vz * 0.35;
					}
					if (s.left <= 0) {
						if (s.back === 1) {
							s.back = 2;
							s.hit.clear();
							break;
						}
						if (s.back !== 2) dead = true;
					}
				}
				s.mesh.position.set(s.x, s.y, s.z);
				if (s.kind === 'boomer') s.mesh.rotation.set(0.25, s.mesh.rotation.y + dt * 16, 0);
				else if (s.kind === 'cymbal') {
					s.mesh.rotation.y += dt * 20;
					s.mesh.rotation.x = 0.18;
				} else if (s.kind === 'stream' || s.kind === 'harp') {
					s.mesh.rotation.y = 0;
					s.mesh.position.y = s.y + Math.sin(s.left * 5) * 0.12;
				} else s.mesh.rotation.y = Math.atan2(s.vx, s.vz);
				if (dead) this.burst(s.x, s.y, s.z, s.kind === 'whistle' || s.kind === 'bird' ? '#ff9dba' : '#ffe08a', 4, 1.8);
			}
			if (dead) {
				this.scene.remove(s.mesh);
				this.shots.splice(i, 1);
			}
		}
	}
	stepItems(dt) {
		for (let i = this.items.length - 1; i >= 0; i--) {
			const it = this.items[i];
			it.t += dt;
			if (it.y > 0) {
				it.y = Math.max(0, it.y - dt * 2.6);
				if (!it.y) it.mesh.children[0].visible = false;
			}
			const bob = it.kind === 'volume' ? 0.45 + Math.sin(it.t * 4) * 0.08 : 0.05;
			it.mesh.position.set(it.x + (it.y > 0 ? Math.sin(it.t * 1.6) * 0.3 : 0), it.y + bob, it.z);
			it.mesh.rotation.y += dt * (it.kind === 'volume' ? 2 : 0.7);
			if (it.y > 0.7) continue;
			const u = this.units.find((q) => q.alive && !q.prop && !q.leap && (q.x - it.x) ** 2 + (q.z - it.z) ** 2 < 0.62);
			if (u) {
				this.take(u, it);
				this.scene.remove(it.mesh);
				this.items.splice(i, 1);
			}
		}
	}
	stepTram(tr, dt) {
		if (this.t < 0) return;
		if (!tr.live) {
			tr.wait -= dt;
			if (tr.wait < 2.2 && !tr.alarm) {
				tr.alarm = 1;
				tr.x = Math.random() < 0.5 ? -7 : 7;
				tr.dir = Math.random() < 0.5 ? 1 : -1;
				tr.warn.position.x = tr.x;
				audio.sfx('bell', Math.max(0.3, clamp(1.2 - Math.abs(this.me.x - tr.x) / 14, 0, 1)));
			}
			tr.warn.material.opacity = tr.alarm ? 0.2 + 0.2 * Math.sin(this.t * 14) : 0;
			if (tr.wait <= 0) {
				tr.live = true;
				tr.z = -tr.dir * 24;
				tr.mesh.visible = true;
			}
			return;
		}
		tr.z += tr.dir * 17 * dt;
		tr.mesh.position.set(tr.x, Math.sin(this.t * 30) * 0.015, tr.z);
		tr.warn.material.opacity = 0.14;
		for (const u of this.units.slice()) {
			if (!u.alive || u.leap || Math.abs(u.x - tr.x) > 0.75 + u.r || Math.abs(u.z - tr.z) > 2.8) continue;
			if (u.tramAt && this.t - u.tramAt < 1.2) continue;
			u.tramAt = this.t;
			this.damage(u, 65, null);
			u.px = (Math.sign(u.x - tr.x) || 1) * 11;
			u.pz = tr.dir * 5;
			this.shake = Math.max(this.shake, 0.4 * this.hear(u.x, u.z));
		}
		if (Math.abs(tr.z) > 26 && Math.sign(tr.z) === tr.dir) Object.assign(tr, { live: false, wait: rnd(9, 14), alarm: 0 }), (tr.mesh.visible = false);
	}

	// ---------- игрок ----------
	makeAim() {
		const u = this.me;
		const a = u.def.attack;
		const flat = (g) => {
			const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false }));
			m.rotation.order = 'YXZ';
			m.rotation.x = -HALF;
			m.position.y = 0.07;
			m.visible = false;
			this.scene.add(m);
			return m;
		};
		const bar = (w, l) => new THREE.PlaneGeometry(w, l).translate(0, -l / 2, 0);
		const disc = (r) => new THREE.CircleGeometry(r, 32);
		const fan = (r, s) => new THREE.CircleGeometry(r, 20, -HALF - s / 2, s);
		const shape = { wave: () => fan(a.range + 0.3, a.spread + 0.25), lob: () => disc(a.size), cloud: () => disc(a.size), harp: () => fan(a.range, a.spread + 0.12) }[a.kind] || (() => bar(Math.max(0.5, a.size * 2 + a.spread * 3), Math.min(a.range, 9.5)));
		const s = u.def.solo;
		const sshape = { shock: () => disc(s.radius), fanfare: () => bar(2.6, s.range), ring: () => disc(3), flock: () => disc(3.4), leap: () => disc(s.radius), tower: () => disc(s.radius) }[s.kind] || (() => disc(s.radius));
		this.aimA = flat(shape());
		this.aimS = flat(sshape());
		this.aimS.material.color.set('#ffe08a');
		this.ray = new THREE.Raycaster();
		this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
	}
	mouseDir() {
		const m = this.input.mouse;
		if (!m) return null;
		const b = this.renderer.domElement.getBoundingClientRect();
		this.ray.setFromCamera(new THREE.Vector2(((m.x - b.left) / b.width) * 2 - 1, 1 - ((m.y - b.top) / b.height) * 2), this.camera);
		const p = this.ray.ray.intersectPlane(this.plane, new THREE.Vector3());
		if (!p) return null;
		const x = p.x - this.me.x;
		const z = p.z - this.me.z;
		return { x, y: z, d: Math.hypot(x, z) || 1 };
	}
	nearest(range) {
		let best = null;
		let bs = 1e9;
		for (const o of this.units) {
			if (!o.alive || o.team === this.me.team || !this.seen(o, this.me.team)) continue;
			const d = Math.hypot(o.x - this.me.x, o.z - this.me.z);
			const score = d - o.r + (o.prop === 'gift' ? 5 : 0);
			if (d < range + 1.5 && score < bs) {
				bs = score;
				best = o;
			}
		}
		return best;
	}
	control() {
		const u = this.me;
		const inp = this.input;
		u.mx = inp.move.x;
		u.mz = inp.move.y;
		if (inp.held && !inp.touch && u.ammo >= 1 && u.cool <= 0) inp.fire.push({ kind: 'attack', mouse: true });
		for (const f of inp.fire.splice(0)) {
			const solo = f.kind === 'solo';
			const gear = f.kind === 'gear';
			const s = u.def.solo;
			const range = gear ? u.gear.reach || 4 : solo ? s.range || s.radius || 8 : u.def.attack.range;
			let dx = 0, dz = 0, d = range * 0.8;
			if (f.mouse) {
				const m = this.mouseDir();
				if (!m) continue;
				[dx, dz, d] = [m.x, m.y, m.d];
			} else if (f.dir) {
				[dx, dz] = [f.dir.x, f.dir.y];
				d = Math.hypot(dx, dz) * range;
			} else {
				const o = this.nearest(range);
				if (o) {
					const lead = solo ? 0 : Math.hypot(o.x - u.x, o.z - u.z) / (u.def.attack.speed || 11);
					dx = o.x + o.vx * lead * 0.8 - u.x;
					dz = o.z + o.vz * lead * 0.8 - u.z;
					d = Math.hypot(dx, dz);
				} else {
					dx = Math.sin(u.face);
					dz = Math.cos(u.face);
				}
			}
			if (gear && u.gear.id === 'spring' && !f.mouse && (u.mx || u.mz)) [dx, dz] = [u.mx, u.mz];
			const ok = gear ? this.pocket(u, dx, dz, d) : solo ? this.soloUp(u, dx, dz, d) : this.attack(u, dx, dz, d);
			if (!ok && u.alive && !f.mouse && this.t > 0) audio.sfx('no');
		}
		// прицел
		const show = (m, on, x, z, d) => {
			m.visible = on;
			if (!on) return;
			const a = Math.atan2(x, z);
			const disc = m.geometry.type === 'CircleGeometry' && m.geometry.parameters.thetaLength > 6;
			const s = u.def.solo;
			const far = m === this.aimA ? ['lob', 'cloud'].includes(u.def.attack.kind) : ['leap', 'tower', 'piano'].includes(s.kind);
			const r = m === this.aimA ? u.def.attack.range : s.range || 0;
			const q = disc && far ? clamp(d, 1, r) : 0;
			m.position.x = u.x + Math.sin(a) * q;
			m.position.z = u.z + Math.cos(a) * q;
			m.rotation.y = a;
		};
		const live = u.alive && !this.over && this.t > 0;
		const aim = inp.aim;
		if (aim && live) {
			const solo = aim.kind === 'solo';
			const r = solo ? u.def.solo.range || 1 : u.def.attack.range;
			const d = Math.hypot(aim.x, aim.y) * r;
			show(this.aimA, !solo, aim.x, aim.y, d);
			show(this.aimS, solo && u.charge >= SOLO_NEED, aim.x, aim.y, d);
		} else if (!inp.touch && inp.mouse && live) {
			const m = this.mouseDir();
			this.aimS.visible = false;
			if (m) show(this.aimA, true, m.x, m.y, m.d);
			this.aimA.material.opacity = 0.16;
		} else this.aimA.visible = this.aimS.visible = false;
	}

	// ---------- кадр ----------
	resize() {
		const w = this.hud.clientWidth || innerWidth;
		const h = this.hud.clientHeight || innerHeight;
		const dpr = Math.min(devicePixelRatio || 1, 2);
		this.hud.width = w * dpr;
		this.hud.height = h * dpr;
		this.g2.setTransform(dpr, 0, 0, dpr, 0, 0);
		this.w = w;
		this.h = h;
		this.camera.aspect = w / h;
		const tan = Math.tan((this.camera.fov * Math.PI) / 360);
		this.dist = clamp(Math.max(6.4 / (tan * this.camera.aspect), 6 / tan), 12, 27);
		this.camera.updateProjectionMatrix();
	}
	frame(dt) {
		this.control();
		this.acc = Math.min(0.1, (this.acc || 0) + dt);
		while (this.acc >= 1 / 60) {
			this.step(1 / 60);
			this.acc -= 1 / 60;
		}
		if (this.over) {
			this.over += dt;
			if (this.over > 2.1 && !this.sent) {
				this.sent = true;
				this.onEnd(this.result);
			}
		}
		const phase = audio.beatPhase();
		const me = this.me;
		for (const u of this.units) {
			if (u.prop || !u.alive) continue;
			const vis = this.seen(u, me.team);
			u.shown = vis;
			const root = u.model.root;
			root.visible = vis;
			if (!vis) continue;
			root.position.set(u.x, u.leap ? Math.sin(u.leap.k * Math.PI) * 3 : 0, u.z);
			let d = u.face - root.rotation.y;
			d = Math.atan2(Math.sin(d), Math.cos(d));
			root.rotation.y += d * Math.min(1, dt * 16);
			u.model.tick(dt, this.t > 0 && (u.mx || u.mz) && !this.over ? 1 : 0, phase);
			u.model.mat.emissive.set(u.flash > 0 ? '#a8a29a' : u.loud > 0 ? '#5a1500' : u.shield > 0 ? '#0c4058' : u.slow > 0 ? '#1d2c66' : '#000000');
		}
		if (this.over && this.result.win && me.alive) me.model.root.rotation.y += dt * 5;
		for (let i = 0; i < this.bits.length; i++) {
			const b = this.bits[i];
			if (b.life <= 0) continue;
			b.life -= dt;
			b.vy -= 13 * dt;
			b.x += b.vx * dt;
			b.z += b.vz * dt;
			b.y += b.vy * dt;
			if (b.y < 0.06) {
				b.y = 0.06;
				b.vy *= -0.4;
			}
			const s = b.life > 0 ? b.s * Math.min(1, b.life * 3) : 0;
			this.bitMesh.setMatrixAt(i, M4.makeRotationY(b.life * 9).scale(V3.set(s, s, s)).setPosition(b.x, b.y, b.z));
		}
		this.bitMesh.instanceMatrix.needsUpdate = true;
		for (const q of this.rings) {
			if (q.life <= 0) continue;
			q.life -= dt;
			const k = 1 - Math.max(0, q.life) / q.time;
			const s = q.r * (0.25 + 0.75 * (1 - (1 - k) ** 2));
			q.m.scale.set(s, s, 1);
			q.m.material.opacity = 0.85 * (1 - k);
			if (q.life <= 0) q.m.visible = false;
		}
		if (this.hush) {
			const s = this.safe;
			const o = 22;
			const l = o - s;
			const on = this.t > 24;
			const place = (m, x, z, a, b) => {
				m.visible = on;
				m.position.set(x, 0.95, z);
				m.scale.set(a, 1.9, b);
			};
			place(this.hush[0], 0, -(s + l / 2), o * 2, l);
			place(this.hush[1], 0, s + l / 2, o * 2, l);
			place(this.hush[2], -(s + l / 2), 0, l, s * 2);
			place(this.hush[3], s + l / 2, 0, l, s * 2);
			audio.setSilence(on && me.alive && Math.max(Math.abs(me.x), Math.abs(me.z)) > s);
		}
		for (let i = 0; i < this.zoneMesh.length; i++) {
			const m = this.zoneMesh[i];
			const q = this.zones[i];
			m.visible = !!q;
			if (!q) continue;
			const s = q.r * (1 + Math.sin(this.t * 6 + i) * 0.03) * Math.min(1, q.life * 3);
			m.position.set(q.x, 0.05 + i * 0.002, q.z);
			m.scale.set(s, s, 1);
			m.material.color.set(q.color);
		}
		if (this.hotMesh) {
			const h = this.hot;
			this.hotMesh.visible = !!h && !this.over;
			if (h) {
				this.hotMesh.position.set(h.x, h.model.height + 1.05 + Math.sin(this.t * 7) * 0.08, h.z);
				this.hotMesh.rotation.y += dt * (this.fuse < 4 ? 14 : 5);
				this.hotMesh.scale.setScalar(this.fuse < 4 ? 1.25 + Math.sin(this.t * 22) * 0.2 : 1.1);
			}
		}
		this.orbiters ||= [];
		let used = 0;
		for (const u of this.units) {
			if (!u.orbit || !u.alive || !u.shown) continue;
			if (u.orbit.spin) u.model.root.rotation.y = this.t * 22;
			for (let i = 0; i < 5; i++) {
				const m = (this.orbiters[used] ||= this.addMesh('boomer'));
				m.geometry = shotGeo(u.orbit.spin ? 'spoons' : 'boomer');
				used++;
				const a = this.t * (u.orbit.spin ? 13 : 4.4) + i * 1.257;
				const r = u.orbit.r * 0.78;
				m.visible = true;
				m.position.set(u.x + Math.sin(a) * r, 0.85, u.z + Math.cos(a) * r);
				m.rotation.set(0, u.orbit.spin ? a : this.t * 12, 0);
			}
		}
		for (let i = used; i < this.orbiters.length; i++) this.orbiters[i].visible = false;
		this.world.tickBelts(dt);
		this.world.tickHide(dt, me.alive ? me.x : 99, me.z);

		// камера
		const cx = clamp(me.x, -9.5, 9.5);
		const cz = clamp(me.z, -10.5, 9.5);
		this.cam.x += (cx - this.cam.x) * Math.min(1, dt * 6);
		this.cam.z += (cz - this.cam.z) * Math.min(1, dt * 6);
		this.shake = Math.max(0, this.shake - dt * 1.6);
		const sh = this.shake * 0.7;
		const pitch = 0.98;
		const dist = this.dist + (this.t < 0 ? -this.t * 1.5 : 0);
		this.camera.position.set(this.cam.x + rnd(-sh, sh), Math.sin(pitch) * dist, this.cam.z + Math.cos(pitch) * dist + rnd(-sh, sh));
		this.camera.lookAt(this.cam.x, 0.4, this.cam.z);
		const s = this.light.sun;
		const d = this.map.theme.dir;
		s.target.position.set(this.cam.x, 0, this.cam.z);
		s.position.set(this.cam.x + d[0] * 1.6, d[1] * 1.6, this.cam.z + d[2] * 1.6);
		this.renderer.render(this.scene, this.camera);
		this.drawHud(dt, phase);
	}
	project(x, y, z) {
		V3.set(x, y, z).project(this.camera);
		return [(V3.x * 0.5 + 0.5) * this.w, (0.5 - V3.y * 0.5) * this.h, V3.z < 1];
	}
	drawHud(dt, phase) {
		const g = this.g2;
		const me = this.me;
		g.clearRect(0, 0, this.w, this.h);
		g.textAlign = 'center';
		g.lineJoin = 'round';
		const label = (s, x, y, size, color, edge = 4) => {
			g.font = `${size}px "Dela Gothic One", "Arial Black", sans-serif`;
			g.lineWidth = edge;
			g.strokeStyle = '#17191f';
			g.strokeText(s, x, y);
			g.fillStyle = color;
			g.fillText(s, x, y);
		};
		for (const u of this.units) {
			if (!u.alive || u.prop === 'gift' ? u.hp >= u.max || !u.alive : !u.prop && !u.shown) continue;
			const [x, y] = this.project(u.x, (u.prop ? 1.5 : u.model.height + 0.5) + (u.leap ? Math.sin(u.leap.k * Math.PI) * 3 : 0), u.z);
			if (u.prop === 'boss' || u.mine) continue;
			const W = u.prop ? 40 : 62;
			const mine = u.team === me.team;
			const col = u === me ? '#5fe08a' : mine ? TEAM[0] : u.prop === 'gift' ? '#ffcf3d' : TEAM[1];
			const hot = this.mode === 'hot';
			if (!hot || u === this.hot) {
				g.fillStyle = '#17191f';
				g.fillRect(x - W / 2 - 2, y - 7, W + 4, 12);
				g.fillStyle = '#4b4f5a';
				g.fillRect(x - W / 2, y - 5, W, 8);
				g.fillStyle = hot ? '#ff8a2f' : col;
				g.fillRect(x - W / 2, y - 5, W * clamp(hot ? this.fuse / 12 : u.hp / u.max, 0, 1), 8);
			}
			if (u.prop) continue;
			label(u.name, x, y - 12, 12, u.gold ? '#ffd45c' : '#ffffff', 3);
			if (u.vol) label('×' + u.vol, x + W / 2 + 15, y + 4, 13, '#ff8f70', 3);
			if (u === me) {
				for (let i = 0; i < 3; i++) {
					const k = clamp(u.ammo - i, 0, 1);
					g.fillStyle = '#17191f';
					g.fillRect(x - W / 2 - 2 + i * 22, y + 6, 22, 8);
					g.fillStyle = k >= 1 ? '#ffcf3d' : '#8a6d2a';
					g.fillRect(x - W / 2 + i * 22, y + 8, 18 * k, 4);
				}
			}
		}
		// метроном: кольцо сжимается к герою, удар в момент касания сильнее
		if (me.alive && this.t > 0 && !this.over) {
			const [x, y] = this.project(me.x, 0.05, me.z);
			const [x2] = this.project(me.x + 0.72, 0.05, me.z);
			const r = x2 - x;
			const hot = Math.min(phase, 1 - phase) < 0.18;
			g.lineWidth = hot ? 4 : 2;
			g.strokeStyle = hot ? '#ffe08a' : 'rgba(255,255,255,.55)';
			g.beginPath();
			g.ellipse(x, y, r, r * 0.8, 0, 0, 7);
			g.stroke();
			if (!hot) {
				g.globalAlpha = phase * 0.7;
				g.beginPath();
				g.ellipse(x, y, r * (1.9 - phase * 0.9), r * 0.8 * (1.9 - phase * 0.9), 0, 0, 7);
				g.stroke();
				g.globalAlpha = 1;
			}
		}
		for (let i = this.texts.length - 1; i >= 0; i--) {
			const t = this.texts[i];
			t.life -= dt;
			t.y += dt * 1.3;
			if (t.life <= 0) {
				this.texts.splice(i, 1);
				continue;
			}
			const [x, y] = this.project(t.x, t.y, t.z);
			g.globalAlpha = Math.min(1, t.life * 3);
			label(t.s, x, y, t.size, t.color);
			g.globalAlpha = 1;
		}
		if (this.pain) {
			g.fillStyle = `rgba(255,60,40,${this.pain * 0.5})`;
			g.fillRect(0, 0, this.w, this.h);
		}
		const big = Math.min(78, this.w / 7);
		if (this.t < 0 && this.count <= 3) label(String(this.count), this.w / 2, this.h * 0.36, big * 1.5, '#ffffff', 10);
		if (this.go) {
			g.globalAlpha = Math.min(1, this.go * 2);
			label('Тарарам!', this.w / 2, this.h * 0.36, big, '#ffcf3d', 9);
			g.globalAlpha = 1;
		}
		if (this.over) label(this.result.win ? 'Победа!' : this.result.draw ? 'Ничья' : this.ffa ? `Место ${this.result.place}` : 'Поражение', this.w / 2, this.h * 0.36, big, this.result.win ? '#ffcf3d' : '#ffffff', 9);
		else if (!me.alive && !this.ffa) label(`Выход через ${Math.ceil(me.back)}`, this.w / 2, this.h * 0.36, big * 0.5, '#ffffff', 7);
	}
	dispose() {
		audio.setSilence(false);
		for (const u of this.units) u.model ? u.model.dispose() : u.mesh.material.dispose();
		this.world.dispose();
		this.bitMesh.dispose();
		for (const q of this.rings) q.m.material.dispose();
		for (const q of this.zoneMesh) q.material.dispose();
		this.light.sun.shadow.map?.dispose();
		this.light.sun.dispose();
		this.mat.dispose();
		this.g2.clearRect(0, 0, this.w, this.h);
	}
}
const M4 = new THREE.Matrix4();
const V3 = new THREE.Vector3();
const w3 = (o) => o.userData;
