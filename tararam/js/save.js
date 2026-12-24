import { PACKS, SKINS, HEROES, GEAR, TRAILS } from './data.js';

const KEY = 'tararam.v1';
const fresh = () => ({
	id: newId(),
	name: 'Игрок',
	notes: 150,
	records: 20,
	claps: 0,
	heroes: { boom: { lv: 1, skin: '' }, duda: { lv: 1, skin: '' } },
	skins: [],
	gears: ['popper'],
	gear: 'popper',
	trails: [],
	trail: '',
	pass: false, // куплен ли абонемент
	steps: 0, // аплодисменты, набранные для абонемента
	freeTaken: 0,
	paidTaken: 0,
	hero: 'boom',
	mode: 'solo',
	map: 'roofs',
	gifts: 1, // подарки, ждущие открытия
	clapGifts: 0, // сколько подарков за аплодисменты уже выдано
	daily: 0, // время последнего ежедневного подарка
	double: false,
	used: [], // использованные коды
	bought: {}, // покупки Google Play: метка покупки и набор
	matches: 0,
	wins: 0,
	music: true,
	sound: true
});

function newId() {
	const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
	const r = crypto.getRandomValues(new Uint8Array(8));
	return [...r].map((b) => abc[b % abc.length]).join('');
}

export const save = Object.assign(fresh(), read());
function read() {
	try {
		return JSON.parse(localStorage.getItem(KEY)) || {};
	} catch {
		return {};
	}
}
export function store() {
	try {
		localStorage.setItem(KEY, JSON.stringify(save));
		return true;
	} catch {
		return false; // хранилище недоступно: играем без сохранения
	}
}
store();

export const CLAPS_PER_GIFT = 60;
export const DAY = 20 * 3600 * 1000;
export const dailyReady = () => Date.now() - save.daily > DAY;

export function addClaps(n) {
	if (n > 0) save.steps += n;
	save.claps = Math.max(0, save.claps + n);
	const due = Math.floor(save.claps / CLAPS_PER_GIFT);
	const got = Math.max(0, due - save.clapGifts);
	save.gifts += got;
	save.clapGifts = Math.max(save.clapGifts, due);
	return got;
}

export function grantPack(id) {
	const p = PACKS.find((x) => x.id === id);
	if (!p) return false;
	save.records += p.records;
	save.notes += p.notes;
	if (p.double) save.double = true;
	if (p.skin && !save.skins.includes(p.skin)) save.skins.push(p.skin);
	const add = (list, id) => list.includes(id) || list.push(id);
	for (const h of HEROES) if (p.heroes === 'all' || p.heroes?.includes(h.id)) save.heroes[h.id] ||= { lv: 1, skin: '' };
	if (p.skins) for (const s of SKINS) if (p.skins === 'all' || s.cur === p.skins) add(save.skins, s.id);
	if (p.gear) for (const g of GEAR) add(save.gears, g.id);
	if (p.trails) for (const t of TRAILS) add(save.trails, t.id);
	if (p.pass) save.pass = true;
	store();
	return p;
}

// Покупка из Google Play. Одну и ту же метку выдаём один раз.
export function grantBought(p, token, count) {
	if (save.bought[token]) return 'old';
	save.bought[token] = p.id;
	if (!store()) {
		delete save.bought[token];
		return 'failed';
	}
	for (let i = 0; i < count; i++) grantPack(p.id);
	return 'new';
}
// Всё, что набор даёт навсегда, уже есть
export function hasPack(p) {
	const heroes = p.heroes === 'all' ? HEROES.map((h) => h.id) : p.heroes || [];
	const skins = p.skins ? SKINS.filter((s) => p.skins === 'all' || s.cur === p.skins).map((s) => s.id) : p.skin ? [p.skin] : [];
	if (!heroes.length && !skins.length && !p.gear && !p.trails && !p.pass && !p.double) return false;
	return heroes.every((h) => save.heroes[h]) && skins.every((s) => save.skins.includes(s)) && (!p.gear || GEAR.every((g) => save.gears.includes(g.id))) && (!p.trails || TRAILS.every((t) => save.trails.includes(t.id))) && (!p.pass || save.pass) && (!p.double || save.double);
}

// Абонемент: 20 шагов, верхний ряд бесплатный, нижний открывается набором «Абонемент».
export const STEP = 30;
export const PASS = [
	['n60', 'r25'], ['n70', 'n200'], ['r8', 'r30'], ['n80', 't:leaves'], ['g1', 'r35'],
	['n90', 'n300'], ['r10', 'r35'], ['n100', 'g:shaker'], ['n110', 'r40'], ['g1', 's:duda-duck'],
	['n120', 'n400'], ['r12', 'r45'], ['n130', 'n450'], ['n140', 'r50'], ['g2', 't:sparks'],
	['n150', 'n500'], ['r15', 'r60'], ['n170', 'r70'], ['r20', 'r80'], ['s:bubna-flower', 's:guslya-crown']
];
export const stepNow = () => Math.min(PASS.length, Math.floor(save.steps / STEP));
export function passLabel(x) {
	const [k, id] = x.split(':');
	if (id) return k === 's' ? `Облик «${SKINS.find((s) => s.id === id).name}»` : k === 'g' ? GEAR.find((g) => g.id === id).name : `След «${TRAILS.find((t) => t.id === id).name}»`;
	const n = +x.slice(1);
	return x[0] === 'n' ? `${n} нот` : x[0] === 'r' ? `${n} пластинок` : n > 1 ? `${n} подарка` : 'Подарок';
}
const passKind = (x) => (x[1] === ':' ? { s: 'skin', g: 'gear', t: 'trail' } : { n: 'notes', r: 'records', g: 'gift' })[x[0]];
export const passWait = () => stepNow() - save.freeTaken + (save.pass ? stepNow() - save.paidTaken : 0);
export function takePass() {
	const got = [];
	const give = (x) => {
		const [k, id] = x.split(':');
		if (id) {
			const list = k === 's' ? save.skins : k === 'g' ? save.gears : save.trails;
			// если такая вещь уже есть, вместо неё пластинки
			if (list.includes(id)) {
				save.records += 60;
				return got.push({ kind: 'records', text: '60 пластинок' });
			}
			list.push(id);
		} else save[{ n: 'notes', r: 'records', g: 'gifts' }[x[0]]] += +x.slice(1);
		got.push({ kind: passKind(x), text: passLabel(x) });
	};
	while (save.freeTaken < stepNow()) give(PASS[save.freeTaken++][0]);
	if (save.pass) while (save.paidTaken < stepNow()) give(PASS[save.paidTaken++][1]);
	store();
	return got;
}

// Бесплатный подарок: ноты всегда, иногда пластинки, герой или облик.
export function openGift() {
	const out = [];
	const notes = 60 + Math.floor(Math.random() * 91);
	save.notes += notes;
	out.push({ kind: 'notes', n: notes, text: `${notes} нот` });
	const r = Math.random();
	const lockedHero = HEROES.filter((h) => !save.heroes[h.id]);
	const lockedSkin = SKINS.filter((s) => s.cur === 'notes' && save.heroes[s.hero] && !save.skins.includes(s.id));
	if (r < 0.06 && lockedHero.length) {
		const h = lockedHero[Math.floor(Math.random() * lockedHero.length)];
		save.heroes[h.id] = { lv: 1, skin: '' };
		out.push({ kind: 'hero', id: h.id, text: `Новый герой: ${h.name}` });
	} else if (r < 0.14 && lockedSkin.length) {
		const s = lockedSkin[Math.floor(Math.random() * lockedSkin.length)];
		save.skins.push(s.id);
		out.push({ kind: 'skin', id: s.id, hero: s.hero, text: `Облик «${s.name}»` });
	} else if (r < 0.6) {
		const n = 5 + Math.floor(Math.random() * 11);
		save.records += n;
		out.push({ kind: 'records', n, text: `${n} пластинок` });
	}
	store();
	return out;
}
