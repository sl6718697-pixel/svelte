import { PACKS, SKINS, HEROES } from './data.js';

const KEY = 'tararam.v1';
const fresh = () => ({
	id: newId(),
	name: 'Игрок',
	notes: 150,
	records: 20,
	claps: 0,
	heroes: { boom: { lv: 1, skin: '' }, duda: { lv: 1, skin: '' } },
	skins: [],
	hero: 'boom',
	mode: 'solo',
	map: 'roofs',
	gifts: 1, // подарки, ждущие открытия
	clapGifts: 0, // сколько подарков за аплодисменты уже выдано
	daily: 0, // время последнего ежедневного подарка
	double: false,
	used: [], // использованные коды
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
	} catch {
		/* хранилище недоступно: играем без сохранения */
	}
}
store();

export const CLAPS_PER_GIFT = 60;
export const DAY = 20 * 3600 * 1000;
export const dailyReady = () => Date.now() - save.daily > DAY;

export function addClaps(n) {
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
	if (p.heroes) for (const h of HEROES) save.heroes[h.id] ||= { lv: 1, skin: '' };
	store();
	return p;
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
		const h = lockedHero[0];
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
