import { PUBLIC_KEY } from './config.js';
import { PACKS } from './data.js';
import { save, store, grantPack } from './save.js';

// Код = base64url( номер набора (1 байт) + случайное число (4 байта) + подпись ECDSA P-256 (64 байта) ).
// Подписана строка «tararam:ID игрока:набор:число», поэтому чужой код не подойдёт, а подделать его нельзя.
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export async function redeem(text) {
	const code = text.replace(/\s+/g, '');
	let raw;
	try {
		raw = unb64(code);
	} catch {
		return { error: 'Это не похоже на код. Скопируй его целиком.' };
	}
	if (raw.length !== 69) return { error: 'Код неполный. Скопируй его целиком.' };
	const pack = PACKS[raw[0]];
	const nonce = [...raw.slice(1, 5)].map((b) => b.toString(16).padStart(2, '0')).join('');
	if (!pack) return { error: 'Такого набора нет.' };
	if (save.used.includes(nonce)) return { error: 'Этот код уже использован.' };
	let ok = false;
	try {
		const alg = { name: 'ECDSA', namedCurve: 'P-256' };
		const key = await crypto.subtle.importKey('spki', unb64(PUBLIC_KEY), alg, false, ['verify']);
		const msg = new TextEncoder().encode(`tararam:${save.id}:${pack.id}:${nonce}`);
		ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, raw.slice(5), msg);
	} catch {
		return { error: 'Браузер не смог проверить код. Открой игру по https.' };
	}
	if (!ok) return { error: 'Код не подходит к этому игроку. Проверь ID в сообщении к донату.' };
	save.used.push(nonce);
	store();
	return { pack: grantPack(pack.id) };
}
