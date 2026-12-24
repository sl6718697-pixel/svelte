import { HEROES, SKINS, PACKS, MODES, MAPS, LEVEL_MAX, levelCost, levelMul, heroById, gridOf, N } from './data.js';
import { save, store, openGift, dailyReady, CLAPS_PER_GIFT, DAY } from './save.js';
import { PAYMENT, PRICES } from './config.js';
import { redeem } from './codes.js';
import { sfx, applyVolume } from './audio.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const P = {
	note: '<path d="M9 17V5l10-2v12"/><ellipse cx="6.5" cy="17.5" rx="3" ry="2.4" fill="currentColor"/><ellipse cx="16.500" cy="15.500" rx="3" ry="2.4" fill="currentColor"/>',
	record: '<circle cx="12" cy="12" r="9.500" fill="currentColor"/><circle cx="12" cy="12" r="3.600" fill="#17191f" stroke="none"/><circle cx="12" cy="12" r="1" fill="#fff" stroke="none"/>',
	clap: '<path d="M7 13 4.500 9.500a1.500 1.500 0 0 1 2.400-1.700L10 12l-3.800-6a1.500 1.500 0 0 1 2.500-1.500l4 6L11 6.500A1.500 1.500 0 0 1 13.700 5l4.300 7.500c1.800 3.500.4 6.500-2 8-2.800 1.700-6.200.5-9-7.500Z" fill="currentColor"/><path d="M17 3v2.500M20.500 5 19 7M22 9h-2"/>',
	play: '<path d="M6 3.500v17l14-8.500Z" fill="currentColor"/>',
	hero: '<circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M4 21c0-5 3.500-8 8-8s8 3 8 8Z" fill="currentColor"/>',
	shop: '<path d="M4 9h16l-1.500 11.500h-13Z" fill="currentColor"/><path d="M8 9c0-7 8-7 8 0"/>',
	gift: '<path d="M4 12h16v9H4Z" fill="currentColor"/><path d="M2.500 7.500h19V12h-19ZM12 7.500V21M12 7.500C9 7.500 6.500 6 7.500 4S11 3.500 12 7.500c1-4 3.500-5.500 4.500-3.500S15 7.500 12 7.500Z"/>',
	gear: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.700" fill="currentColor"/><circle cx="8.500" cy="17" r="2.700" fill="currentColor"/>',
	lock: '<rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
	x: '<path d="m6 6 12 12M18 6 6 18"/>',
	hat: '<path d="M7 15 8 5.500c2.600-1.300 5.400-1.300 8 0L17 15Z" fill="#17191f"/><path d="M7.300 12.500h9.400l.3 2.500H7Z" fill="#ff4b2b" stroke="none"/><ellipse cx="12" cy="16" rx="10" ry="3" fill="#17191f"/><circle cx="17.500" cy="4" r="2.300" fill="#ffcf3d"/>',
	stack: '<ellipse cx="12" cy="18" rx="9.500" ry="3.200" fill="#17191f"/><ellipse cx="12" cy="14" rx="9.500" ry="3.200" fill="#ff4b2b"/><ellipse cx="12" cy="10" rx="9.500" ry="3.200" fill="#17191f"/><ellipse cx="12" cy="6.500" rx="9.500" ry="3.200" fill="#ffcf3d"/><ellipse cx="12" cy="6.500" rx="2.500" ry=".9" fill="#17191f"/>',
	crate: '<path d="M8 3h9v9H8Z" fill="#ff4b2b"/><path d="M5 5h9v9H5Z" fill="#ffcf3d"/><path d="M2.500 10h19V21h-19Z" fill="#a8743c"/><path d="M2.500 15.500h19M6 10v11M18 10v11"/>',
	tree: '<path d="m12 2 5 7h-3l5 6h-4l4 5H5l4-5H5l5-6H7Z" fill="#1d7a58"/><circle cx="10" cy="13" r="1.200" fill="#ffcf3d" stroke="none"/><circle cx="14" cy="16.500" r="1.200" fill="#ff4b2b" stroke="none"/><path d="M12 20v2.500"/>',
	fan: '<path d="M12 21C2 14 3 5 8 5c2.500 0 4 2.500 4 2.500S13.500 5 16 5c5 0 6 9-4 16Z" fill="#ff4b2b"/><path d="M12 10v5M9.500 12.500h5" stroke="#fff"/>',
	star: '<path d="M2.500 9 7 12.500 12 4l5 8.500L21.500 9 19 19H5Z" fill="#ffcf3d"/><path d="M5 21.500h14"/>'
};
export const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${P[n]}</svg>`;
const icPack = (n) => ic(n).replace('stroke="currentColor"', 'stroke="#17191f"').replace('stroke-width="2"', 'stroke-width="1.200"');
const PACK_ICON = { coin: 'hat', handful: 'stack', crate: 'crate', newyear: 'tree', fanclub: 'fan', headliner: 'star' };
const money = (cur, n) => `${ic(cur === 'notes' ? 'note' : 'record')}${n}`;

let app;
let tab = 'play';
let focus = save.hero;
let look = null; // примеряемый облик
const ui = $('#ui');
const modal = $('#modal');

export function toast(s) {
	const t = $('#toast');
	t.textContent = s;
	t.classList.add('on');
	clearTimeout(toast.t);
	toast.t = setTimeout(() => t.classList.remove('on'), 2400);
}
export function initUi(a) {
	app = a;
	$('#quit').innerHTML = ic('x');
	ui.addEventListener('click', click);
	modal.addEventListener('click', click);
	modal.addEventListener('submit', submit);
	ui.addEventListener('submit', submit);
	ui.addEventListener('change', (e) => {
		if (e.target.id !== 'name') return;
		save.name = e.target.value.trim().slice(0, 14) || 'Игрок';
		e.target.value = save.name;
		store();
	});
	render();
}
const giftsReady = () => save.gifts + (dailyReady() ? 1 : 0);

export function render() {
	const old = $('.sheet', ui)?.scrollTop || 0;
	const oldPicks = $('.picks', ui)?.scrollLeft || 0;
	const same = ui.dataset.tab === tab;
	const mode = MODES.find((m) => m.id === save.mode);
	const map = MAPS.find((m) => m.id === save.map);
	const h = heroById(tab === 'play' ? save.hero : focus);
	const sheet = { heroes, shop, gifts, more, where }[tab];
	const n = giftsReady();
	ui.dataset.tab = tab;
	ui.className = sheet ? 'with-sheet' : '';
	ui.innerHTML = `
		<div class="bar"><h1>Тарарам</h1>
			<span class="purse clap" title="Аплодисменты">${ic('clap')}${save.claps}</span>
			<span class="purse" title="Ноты">${ic('note')}${save.notes}</span>
			<span class="purse rec" title="Пластинки">${ic('record')}${save.records}</span></div>
		<div class="free">${tab === 'play' ? `<h2>${h.name}</h2><p>${h.role}, уровень ${save.heroes[h.id].lv}</p>` : ''}</div>
		${sheet ? `<section class="sheet">${sheet()}</section>` : `<div class="ticket"><button class="what" data-tab="where"><b>${mode.name}</b><span>Карта «${map.name}». Сменить</span></button><button class="go" data-do="play">Играть</button></div>`}
		<nav>${[['play', 'play', 'Играть'], ['heroes', 'hero', 'Герои'], ['shop', 'shop', 'Магазин'], ['gifts', 'gift', 'Подарки'], ['more', 'gear', 'Ещё']].map(([id, i, t]) => `<button data-tab="${id}" aria-current="${tab === id || (tab === 'where' && id === 'play')}">${ic(i)}${t}${id === 'gifts' && n ? `<em>${n}</em>` : ''}</button>`).join('')}</nav>`;
	if (same && $('.sheet', ui)) {
		$('.sheet', ui).scrollTop = old;
		if ($('.picks', ui)) $('.picks', ui).scrollLeft = oldPicks;
	}
	if (tab === 'where') for (const c of ui.querySelectorAll('canvas[data-map]')) mini(c);
	const own = save.heroes[h.id];
	app.show(tab === 'gifts' ? 'gift' : h.id, look && look.hero === h.id ? look.id : own?.skin || '');
}

const HPM = 290;
function heroes() {
	const h = heroById(focus);
	const own = save.heroes[h.id];
	const a = h.attack;
	const lv = own?.lv || 1;
	const mul = levelMul(lv);
	const bar = (t, v, max, s) => `<span>${t}</span><i><u style="width:${Math.min(100, (v / max) * 100)}%"></u></i><b>${s}</b>`;
	const cost = levelCost(lv);
	return `<h2>${h.name}</h2><p>${h.role}. ${h.about}</p>
		<div class="picks">${HEROES.map((x) => `<button data-hero="${x.id}" aria-pressed="${x.id === focus}">${save.heroes[x.id] ? '' : ic('lock')}${x.name}</button>`).join('')}</div>
		<div class="row">${own
			? `<button class="btn red" data-do="pick" ${save.hero === h.id ? 'disabled' : ''}>${save.hero === h.id ? 'Выбран' : 'Выбрать'}</button>
			${lv < LEVEL_MAX ? `<button class="btn" data-do="up">Уровень ${lv + 1} за ${money('notes', cost)}</button>` : '<b>Максимальный уровень</b>'}`
			: `<button class="btn red" data-do="unlock">Открыть за ${money('notes', h.price)}</button>`}</div>
		<div class="stats">${bar('Здоровье', h.hp * mul, HPM * 1.35, Math.round(h.hp * mul))}${bar('Урон', a.dmg * a.count * mul, 78, a.count > 1 ? `${a.count}×${Math.round(a.dmg * mul)}` : Math.round(a.dmg * mul))}${bar('Дальность', a.range, 12, a.range.toFixed(1))}${bar('Скорость', h.speed - 2.4, 2, h.speed.toFixed(1))}</div>
		<div class="moves"><p><b>${a.name}.</b> Обычный удар.</p><p><b>Соло «${h.solo.name}».</b> ${h.solo.text}</p></div>
		<h3>Облики</h3><div class="cards">${skinCard(null, h)}${SKINS.filter((s) => s.hero === h.id).map((s) => skinCard(s, h)).join('')}</div>`;
}
function skinCard(s, h) {
	const id = s ? s.id : '';
	const own = save.heroes[h.id];
	const has = !s || save.skins.includes(id);
	const worn = own && own.skin === id;
	const L = { ...h.look, ...(s ? s.look : {}) };
	const act = worn ? '<button class="btn alt" disabled>Надет</button>' : has ? `<button class="btn" data-wear="${id}" data-of="${h.id}" ${own ? '' : 'disabled'}>Надеть</button>` : s.cur === 'pack' ? '<button class="btn alt" data-tab="shop">В наборе</button>' : `<button class="btn" data-buy="${id}">${money(s.cur, s.price)}</button>`;
	return `<div class="card ${look?.id === id || (!look && worn) ? 'on' : ''}" data-try="${id}" data-of="${h.id}"><b>${s ? s.name : 'Обычный'}</b><div class="dots">${[L.main, L.second, L.accent].map((c) => `<i style="background:${c}"></i>`).join('')}</div>${act}</div>`;
}
const canPay = (id) => PRICES[id] && (PAYMENT.link || PAYMENT.card);
function shop() {
	const rest = SKINS.filter((s) => s.cur === 'records' && !save.skins.includes(s.id));
	return `<h2>Магазин</h2><p>Наборы за донат. Что внутри, видно сразу, платных сюрпризов нет.</p>
		<div class="cards packs" style="margin-top:12px">${PACKS.map((p) => `<div class="card">${icPack(PACK_ICON[p.id])}<div><b>${p.name}</b><ul>${p.lines.map((l) => `<li>${l}</li>`).join('')}</ul></div>
			<button class="btn red" data-pack="${p.id}" ${canPay(p.id) ? '' : 'disabled'}>${canPay(p.id) ? `${PRICES[p.id]} ${PAYMENT.currency}` : PRICES[p.id] ? `${PRICES[p.id]} ${PAYMENT.currency}, скоро` : 'Цена скоро'}</button></div>`).join('')}</div>
		${rest.length ? `<h3>Облики за пластинки</h3><div class="cards">${rest.map((s) => skinCard(s, heroById(s.hero)).replace('<b>', `<b>${heroById(s.hero).name}: `)).join('')}</div>` : ''}
		<h3>Обмен</h3><div class="row"><button class="btn" data-do="swap">${ic('record')}30 на ${ic('note')}250</button></div>
		<h3>Есть код за донат?</h3>${codeForm()}`;
}
const codeForm = () => `<form class="opts" data-form="code"><label for="code">Код от автора игры<input id="code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Вставь код целиком"></label><p class="err"></p><button class="btn">Получить</button></form>`;
function gifts() {
	const left = CLAPS_PER_GIFT - (save.claps % CLAPS_PER_GIFT);
	const wait = Math.max(0, DAY - (Date.now() - save.daily));
	const n = giftsReady();
	return `<h2>Подарки</h2><p>Они бесплатные: один каждый день и ещё по одному за каждые ${CLAPS_PER_GIFT} аплодисментов.</p>
		<div class="row" style="margin:14px 0"><button class="btn red wide" data-do="open" ${n ? '' : 'disabled'}>${n ? `Открыть подарок (${n})` : 'Пока пусто'}</button></div>
		<div class="panel"><p><b>До следующего за аплодисменты: ${left}</b></p><div class="prog"><u style="width:${100 - (left / CLAPS_PER_GIFT) * 100}%"></u></div></div>
		<div class="panel"><p><b>${dailyReady() ? 'Ежедневный подарок уже ждёт' : `Ежедневный через ${Math.ceil(wait / 3600000)} ч`}</b></p></div>
		<div class="panel"><p><b>Что внутри</b></p><p>Всегда 60–150 нот. Иногда ещё пластинки (46%), облик (8%) или новый герой (6%).</p></div>`;
}
function more() {
	return `<h2>Ещё</h2><div class="opts"><label for="name">Имя в бою<input id="name" maxlength="14" value="${esc(save.name)}"></label></div>
		<div class="row" style="margin-top:14px"><button class="btn ${save.music ? '' : 'alt'}" data-do="music">Музыка: ${save.music ? 'вкл' : 'выкл'}</button><button class="btn ${save.sound ? '' : 'alt'}" data-do="sound">Звуки: ${save.sound ? 'вкл' : 'выкл'}</button></div>
		<div class="panel"><p>Твой ID. Укажи его в сообщении к донату.</p><div class="row"><span class="id">${save.id}</span><button class="btn alt" data-copy="${save.id}">Скопировать</button></div></div>
		<div class="panel"><p><b>Как играть</b></p><p>На телефоне: левый палец бежит, правый тянет прицел и отпускает удар. Короткий тап справа сам бьёт ближайшего.</p><p>На компьютере: WASD, мышь, левая кнопка бьёт, правая кнопка или пробел запускает соло.</p><p>Вокруг героя сжимается кольцо. Ударь, когда оно вспыхнет, и урон вырастет на четверть.</p><p>В укрытии тебя не видно, пока не ударишь или пока соперник не подойдёт вплотную.</p></div>
		<div class="panel"><p>Боёв: ${save.matches}, побед: ${save.wins}. Прогресс хранится в этом браузере.</p></div>`;
}
function where() {
	return `<h2>Куда играть</h2><h3>Режим</h3><div class="opts">${MODES.map((m) => `<button class="opt text" data-mode="${m.id}" aria-pressed="${m.id === save.mode}"><div><b>${m.name}</b><span>${m.text}</span></div></button>`).join('')}</div>
		<h3>Карта</h3><div class="opts">${MAPS.map((m) => `<button class="opt" data-mapid="${m.id}" aria-pressed="${m.id === save.map}"><canvas data-map="${m.id}" width="${N * 6}" height="${N * 6}"></canvas><div><b>${m.name}</b><span>${m.text}</span></div></button>`).join('')}</div>
		<div class="row" style="margin-top:14px"><button class="btn red wide" data-do="play">Играть</button></div>`;
}
function mini(c) {
	const m = MAPS.find((x) => x.id === c.dataset.map);
	const g = c.getContext('2d');
	const t = m.theme;
	const col = { '#': t.wall, T: '#2d2430', x: t.crate, g: t.hideCol[1], w: t.pit, '=': '#d3dbe8' };
	gridOf(m).forEach((row, r) => row.forEach((k, x) => {
		g.fillStyle = col[k] || t.floor[(r + x) % 2];
		g.fillRect(x * 6, r * 6, 6, 6);
	}));
}

// ---------- окна ----------
function open(html) {
	modal.innerHTML = `<div class="win" role="dialog" aria-modal="true">${html}</div>`;
	modal.hidden = false;
	modal.querySelector('button')?.focus({ preventScroll: true });
}
export function close() {
	modal.hidden = true;
	modal.innerHTML = '';
}
function gain(list) {
	const icon = { notes: 'note', records: 'record', claps: 'clap', hero: 'hero', skin: 'star', gift: 'gift' };
	return `<div class="gain">${list.map((x) => `<span>${ic(icon[x.kind])}${esc(x.text)}</span>`).join('')}</div>`;
}
function donate(p) {
	const how = PAYMENT.link
		? `<a class="btn red" href="${esc(PAYMENT.link)}" target="_blank" rel="noopener">Перейти к донату</a>`
		: `<div class="row"><span class="id">${esc(PAYMENT.card)}</span><button class="btn alt" data-copy="${esc(PAYMENT.card)}">Скопировать</button></div>${PAYMENT.cardNote ? `<p>${esc(PAYMENT.cardNote)}</p>` : ''}`;
	open(`<h2>${p.name}</h2><p>${p.lines.join(', ')}. Цена ${PRICES[p.id]} ${PAYMENT.currency}.</p>
		<ol><li>Отправь донат.<div style="margin-top:8px">${how}</div></li>
		<li>В сообщении напиши название набора и свой ID.<div class="row" style="margin-top:8px"><span class="id">${save.id}</span><button class="btn alt" data-copy="${save.id}">Скопировать</button></div></li>
		<li>Автор проверит донат и пришлёт код. Введи его здесь или в магазине.${PAYMENT.contact ? ` Связь: ${esc(PAYMENT.contact)}.` : ''}</li></ol>
		${codeForm()}<p>Если тебе нет 18 лет, сначала спроси родителей.</p><button class="btn alt" data-do="close">Закрыть</button>`);
}
export function results(r, reward) {
	const t = r.win ? 'Победа!' : r.draw ? 'Ничья' : r.mode === 'solo' ? 'Бой окончен' : 'Поражение';
	open(`<h2>${t}</h2>${r.mode === 'solo' ? `<p class="big">${r.place} место</p>` : `<p class="big">${r.score[0]} : ${r.score[1]}</p>`}
		<p>Выбито соперников: ${r.kills}.</p>${gain(reward)}
		<div class="row"><button class="btn red" data-do="again">Ещё бой</button><button class="btn alt" data-do="home">На главную</button></div>`);
}
export function confirmQuit() {
	open('<h2>Выйти из боя?</h2><p>Награды за этот бой не будет.</p><div class="row"><button class="btn red" data-do="leave">Выйти</button><button class="btn alt" data-do="close">Остаться</button></div>');
}

// ---------- действия ----------
function spend(cur, n) {
	if (save[cur] < n) {
		sfx('no');
		toast(cur === 'notes' ? 'Не хватает нот. Их дают за бои и в подарках.' : 'Не хватает пластинок. Они бывают в подарках и магазине.');
		return false;
	}
	save[cur] -= n;
	return true;
}
const done = (s) => {
	store();
	sfx('take');
	if (s) toast(s);
	render();
};
function go(t) {
	tab = t;
	look = null;
	if (t === 'play' || t === 'heroes') focus = save.hero;
	render();
}
export const goHome = () => go('play');

function click(e) {
	const b = e.target.closest('button,[data-try]');
	if (!b || b.disabled) return;
	const d = b.dataset;
	if (d.do !== 'open') sfx('tap');
	if (d.tab) return go(d.tab);
	if (d.hero) {
		focus = d.hero;
		look = null;
		return render();
	}
	if (d.mode || d.mapid) {
		if (d.mode) save.mode = d.mode;
		else save.map = d.mapid;
		store();
		return render();
	}
	if (d.copy) {
		navigator.clipboard?.writeText(d.copy).then(() => toast('Скопировано'), () => toast('Не вышло. Выдели текст и скопируй вручную.'));
		return;
	}
	if (d.pack) return donate(PACKS.find((p) => p.id === d.pack));
	if (d.buy) {
		const s = SKINS.find((x) => x.id === d.buy);
		if (!spend(s.cur, s.price)) return;
		save.skins.push(s.id);
		if (save.heroes[s.hero]) save.heroes[s.hero].skin = s.id;
		focus = s.hero;
		look = s;
		return done(`Облик «${s.name}» твой${save.heroes[s.hero] ? '' : '. Осталось открыть героя'}`);
	}
	if (d.wear !== undefined) {
		save.heroes[d.of].skin = d.wear;
		look = null;
		return done();
	}
	if (d.try !== undefined) {
		focus = d.of;
		look = d.try ? SKINS.find((s) => s.id === d.try) : { id: '', hero: d.of };
		return render();
	}
	const h = heroById(focus);
	switch (d.do) {
		case 'play':
		case 'again':
			close();
			return app.play();
		case 'home':
			close();
			return go('play');
		case 'close':
			return close();
		case 'leave':
			close();
			return app.leave();
		case 'pick':
			save.hero = focus;
			return done(`${h.name} выходит на сцену`);
		case 'up':
			if (spend('notes', levelCost(save.heroes[focus].lv))) {
				save.heroes[focus].lv++;
				app.party();
				done(`${h.name}: уровень ${save.heroes[focus].lv}`);
			}
			return;
		case 'unlock':
			if (spend('notes', h.price)) {
				save.heroes[focus] = { lv: 1, skin: '' };
				save.hero = focus;
				app.party();
				done(`${h.name} теперь с тобой!`);
			}
			return;
		case 'swap':
			if (spend('records', 30)) {
				save.notes += 250;
				done('Плюс 250 нот');
			}
			return;
		case 'music':
		case 'sound':
			save[d.do] = !save[d.do];
			applyVolume();
			store();
			return render();
		case 'open':
			return unwrap();
	}
}
function unwrap() {
	if (!giftsReady()) return;
	if (dailyReady()) save.daily = Date.now();
	else save.gifts--;
	const got = openGift();
	sfx('solo');
	app.pop(() => {
		sfx('take');
		const more = giftsReady();
		render();
		open(`<h2>В подарке</h2>${gain(got)}<div class="row">${more ? `<button class="btn red" data-do="open">Ещё подарок (${more})</button>` : ''}<button class="btn alt" data-do="close">Забрать</button></div>`);
	});
	close();
	render();
}
async function submit(e) {
	e.preventDefault();
	const f = e.target;
	if (f.dataset.form !== 'code') return;
	const r = await redeem($('input', f).value);
	if (r.error) {
		$('.err', f).textContent = r.error;
		sfx('no');
		return;
	}
	app.party();
	sfx('win');
	render();
	open(`<h2>Спасибо за донат!</h2><p>Набор «${r.pack.name}» получен: ${r.pack.lines.join(', ')}.</p><button class="btn red" data-do="close">Ура</button>`);
}
