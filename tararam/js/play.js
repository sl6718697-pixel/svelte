import { PACKS } from './data.js';
import { grantBought } from './save.js';

// Покупки через Google Play. Работают только в приложении из Play Market:
// объект PlayShop туда добавляет android/app/src/play/java/com/tararam/arena/Shop.java
const shop = window.PlayShop;
export const prices = {};
export const inPlay = !!shop;
let on = () => {};

export function start(listener) {
	if (listener) on = listener;
	shop?.start(JSON.stringify(PACKS.map((p) => p.id)));
}
export const buy = (id) => shop?.buy(id);

window.tararamPlay = {
	// { coin: '59,00 ₴' }: только те наборы, которые заведены в Play Console
	prices(list) {
		for (const k of Object.keys(prices)) delete prices[k];
		Object.assign(prices, list);
		on('prices');
	},
	// Приложение ждёт ответ: какие покупки выданы и какие из них можно купить снова.
	// Чего нет в ответе, то придёт ещё раз при следующем запуске.
	bought(list) {
		const done = [];
		const fresh = [];
		for (const { id, token, count } of list) {
			const p = PACKS.find((x) => x.id === id);
			if (!p) continue;
			const r = grantBought(p, token, count || 1);
			if (r === 'failed') continue;
			if (r === 'new') fresh.push(p);
			done.push({ token, again: !forever(p) });
		}
		if (fresh.length) on('bought', fresh);
		return done;
	},
	// 'pending' или 'error'
	status: (s) => on(s)
};

// Наборы, в которых есть что-то навсегда, покупаются один раз и возвращаются после переустановки.
export const forever = (p) => !!(p.heroes || p.skins || p.skin || p.gear || p.trails || p.pass || p.double);
