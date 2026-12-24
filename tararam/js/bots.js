import { N } from './data.js';
import { toTile, toWorld } from './world.js';
import { SOLO_NEED } from './game.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NB = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];

// Карта расстояний до цели, общая для всех ботов, которым нужно туда же.
function flow(g, c, r) {
	const key = `${c},${r},${g.world.version}`;
	let f = g.flows.get(key);
	if (f) return f;
	if (g.flows.size > 90) g.flows.clear();
	f = new Int32Array(N * N).fill(1e9);
	const q = [[c, r]];
	f[r * N + c] = 0;
	for (let i = 0; i < q.length; i++) {
		const [x, y] = q[i];
		const d = f[y * N + x];
		for (const [a, b, k] of NB) {
			const nx = x + a, ny = y + b;
			if (!g.world.walkable(nx, ny)) continue;
			if (a && b && (!g.world.walkable(nx, y) || !g.world.walkable(x, ny))) continue;
			if (d + k < f[ny * N + nx]) {
				f[ny * N + nx] = d + k;
				q.push([nx, ny]);
			}
		}
	}
	g.flows.set(key, f);
	return f;
}
function nearestWalk(g, x, z) {
	const [c, r] = toTile(x, z);
	for (let d = 0; d < 6; d++) for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) if (g.world.walkable(c + a, r + b)) return [c + a, r + b];
	return [13, 13];
}
function steer(g, u, x, z) {
	const [gc, gr] = nearestWalk(g, x, z);
	const [c, r] = nearestWalk(g, u.x, u.z);
	if (c === gc && r === gr) {
		const d = Math.hypot(x - u.x, z - u.z);
		return d < 0.3 ? [0, 0] : [(x - u.x) / d, (z - u.z) / d];
	}
	const f = flow(g, gc, gr);
	let best = f[r * N + c];
	let to = null;
	for (const [a, b] of NB) {
		if (!g.world.walkable(c + a, r + b)) continue;
		if (a && b && (!g.world.walkable(c + a, r) || !g.world.walkable(c, r + b))) continue;
		const v = f[(r + b) * N + c + a];
		if (v < best) {
			best = v;
			to = [c + a, r + b];
		}
	}
	if (!to) return [0, 0];
	const [tx, tz] = toWorld(...to);
	const d = Math.hypot(tx - u.x, tz - u.z) || 1;
	return [(tx - u.x) / d, (tz - u.z) / d];
}
export function clearShot(g, ax, az, bx, bz) {
	const d = Math.hypot(bx - ax, bz - az);
	const n = Math.ceil(d / 0.3);
	for (let i = 1; i < n; i++) if (g.world.blocks(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n)) return false;
	return true;
}

export function think(g, u, dt) {
	const ai = u.ai;
	ai.next = (ai.next ?? rnd(0, 0.3)) - dt;
	ai.shot = (ai.shot ?? rnd(0.2, 0.8)) - dt;
	if (ai.next <= 0) {
		ai.next = rnd(0.18, 0.34);
		plan(g, u, ai);
	}
	// движение
	let [mx, mz] = steer(g, u, ai.x ?? u.x, ai.z ?? u.z);
	if (ai.strafe && ai.foe?.alive) {
		const dx = ai.foe.x - u.x;
		const dz = ai.foe.z - u.z;
		const d = Math.hypot(dx, dz) || 1;
		const sx = (-dz / d) * ai.strafe;
		const sz = (dx / d) * ai.strafe;
		if (g.world.walkable(...toTile(u.x + sx * 0.9, u.z + sz * 0.9))) {
			mx = mx * 0.45 + sx * 0.8;
			mz = mz * 0.45 + sz * 0.8;
		}
	}
	// с рельсов — вон
	const tr = g.world.tram;
	if (tr && (tr.alarm || tr.live) && Math.abs(u.x - tr.x) < 1.7) {
		mx = Math.sign(u.x - tr.x) || 1;
		mz *= 0.2;
	} else if (tr && (tr.alarm || tr.live) && Math.abs(u.x - tr.x) < 2.5 && Math.sign(tr.x - u.x) === Math.sign(mx)) mx = 0;
	const l = Math.hypot(mx, mz);
	u.mx = l > 1 ? mx / l : mx;
	u.mz = l > 1 ? mz / l : mz;

	// удар
	const foe = ai.foe;
	if (!foe || !foe.alive || ai.shot > 0) return;
	if (!g.seen(foe, u.team)) return;
	const a = u.def.attack;
	const d = Math.hypot(foe.x - u.x, foe.z - u.z);
	const lead = a.kind === 'lob' ? 0.42 + d * 0.045 : d / (a.speed || 11);
	const err = (1 - g.skill) * 0.2 + 0.05;
	const k = 0.35 + g.skill * 0.6;
	const tx = foe.x + (foe.vx || 0) * lead * k - u.x;
	const tz = foe.z + (foe.vz || 0) * lead * k - u.z;
	const ang = Math.atan2(tx, tz) + rnd(-err, err);
	const open = a.kind === 'lob' || clearShot(g, u.x, u.z, foe.x, foe.z);
	const s = u.def.solo;
	const reach = { shock: 3.4, fanfare: 10, ring: 5, flock: 7, leap: s.range, tower: 5 }[s.kind];
	if (u.charge >= SOLO_NEED && !foe.prop && d < reach && (open || s.kind === 'fanfare' || s.kind === 'leap') && Math.random() < 0.5) {
		g.soloUp(u, tx, tz, d);
		ai.shot = 0.6;
		return;
	}
	if (open && d < Math.min(a.range * 0.96, 9)) {
		if (g.attack(u, Math.sin(ang), Math.cos(ang), Math.hypot(tx, tz) + rnd(-err, err) * 3)) ai.shot = rnd(0.55, 1.15) + (1 - g.skill) * 0.7;
	}
}

function plan(g, u, ai) {
	const a = u.def.attack;
	let foe = null;
	let bs = 1e9;
	let threat = 0;
	for (const o of g.units) {
		if (!o.alive || o.team === u.team || !g.seen(o, u.team)) continue;
		const d = Math.hypot(o.x - u.x, o.z - u.z);
		if (o.prop === 'gift') {
			if (d < 7 && d + 5 < bs) {
				bs = d + 5;
				foe = o;
			}
			continue;
		}
		if (d > 10) continue;
		if (d < 6) threat++;
		const score = d + (o.hp / o.max) * 3 + (o.prop ? 2 : 0) - (o === ai.foe ? 1.2 : 0);
		if (score < bs) {
			bs = score;
			foe = o;
		}
	}
	ai.foe = foe;
	if (!ai.flip || Math.random() < 0.16) ai.flip = Math.random() < 0.5 ? 1 : -1;
	ai.strafe = 0;
	const lim = g.mode === 'solo' ? Math.max(1, g.safe - 1.6) : 12.6;
	const go = (x, z) => {
		ai.x = clamp(x, -lim, lim);
		ai.z = clamp(z, -lim, lim);
	};
	const outside = Math.max(Math.abs(u.x), Math.abs(u.z)) > lim + 0.8;
	if (g.mode === 'solo' && outside) return go(u.x * 0.6, u.z * 0.6);

	let item = null;
	let idist = u.hp < u.max * 0.6 ? 9 : 5.5;
	for (const it of g.items) {
		const d = Math.hypot(it.x - u.x, it.z - u.z);
		if (it.y < 3 && d < idist && Math.max(Math.abs(it.x), Math.abs(it.z)) < lim + 0.5) {
			idist = d;
			item = it;
		}
	}
	const weak = u.hp < u.max * (g.mode === 'solo' ? 0.45 : 0.3);
	if (weak && foe && !foe.prop && u.calm < 4) {
		const d = Math.hypot(foe.x - u.x, foe.z - u.z) || 1;
		return go(u.x + ((u.x - foe.x) / d) * 5 + ai.flip * 1.5, u.z + ((u.z - foe.z) / d) * 5);
	}
	if (item && (!foe || idist < 3)) return go(item.x, item.z);

	const stage = g.mode === 'stage';
	if (foe) {
		const d = Math.hypot(foe.x - u.x, foe.z - u.z) || 1;
		const want = foe.prop === 'gift' ? Math.min(a.range * 0.6, 3) : a.kind === 'wave' ? 1.7 : a.kind === 'stream' ? 3.2 : a.range * 0.68;
		if (stage && Math.hypot(u.x, u.z) < 3.4) {
			ai.strafe = ai.flip;
			ai.wander = ai.wander && Math.random() < 0.8 ? ai.wander : [rnd(-1.8, 1.8), rnd(-1.8, 1.8)];
			return go(...ai.wander);
		}
		const open = a.kind === 'lob' || clearShot(g, u.x, u.z, foe.x, foe.z);
		if (!foe.prop) ai.strafe = open && d < a.range ? ai.flip : 0;
		if (!open || d > want + 0.8 || (u.ammo < 1 && d > want + 2)) return go(foe.x, foe.z);
		if (d < want - 0.8 || (u.ammo < 0.6 && threat > 1)) return go(u.x - ((foe.x - u.x) / d) * 3, u.z - ((foe.z - u.z) / d) * 3);
		return go(u.x, u.z);
	}
	if (stage) {
		ai.wander = ai.wander && Math.random() < 0.85 ? ai.wander : [rnd(-2, 2), rnd(-2, 2)];
		return go(...ai.wander);
	}
	// никого не видно: идём к ближайшему живому сопернику или бродим
	if (!ai.roam || Math.random() < 0.05 || Math.hypot(ai.roam[0] - u.x, ai.roam[1] - u.z) < 1.5) {
		const foes = g.units.filter((o) => o.alive && o.team !== u.team && (!o.prop || o.prop === 'gift'));
		const calm = g.mode === 'solo' && g.t < 42;
		const list = calm ? foes.filter((o) => o.prop) : foes;
		const near = list.sort((p, q) => Math.hypot(p.x - u.x, p.z - u.z) - Math.hypot(q.x - u.x, q.z - u.z))[g.mode === 'solo' ? 0 : Math.floor(Math.random() * list.length)];
		ai.roam = near && Math.random() < 0.8 ? [near.x + rnd(-2, 2), near.z + rnd(-2, 2)] : g.freeSpot(0);
	}
	go(...ai.roam);
}
