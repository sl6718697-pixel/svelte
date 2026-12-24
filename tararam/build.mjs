// Собирает игру: dist/site для сайта и dist/store для Play Market (без доната на карту).
// Карта и контакт берутся из owner.json, его в репозитории нет:
// { "card": "номер", "cardNote": "", "contact": "почта или телеграм", "link": "" }
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = path.dirname(fileURLToPath(import.meta.url));
const at = (...p) => path.join(root, ...p);
const read = (p) => fs.readFileSync(at(p), 'utf8');
const owner = fs.existsSync(at('owner.json')) ? JSON.parse(read('owner.json')) : {};

export function config(store) {
	let s = read('js/config.js');
	if (store) return s.replace('STORE = false', 'STORE = true');
	for (const k of ['link', 'card', 'cardNote', 'contact']) if (owner[k]) s = s.replace(`${k}: ''`, () => `${k}: ${JSON.stringify(owner[k])}`);
	return s;
}

const fonts = [
	['dela-gothic-one', 'Dela Gothic One', [400]],
	['sofia-sans-semi-condensed', 'Sofia Sans Semi Condensed', [500, 700, 800]]
];
const ranges = { latin: 'U+0000-00FF,U+2013-2014,U+2018-201E,U+2026,U+20AC,U+2212', cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116', 'cyrillic-ext': 'U+0460-052F,U+20B4' };

async function build(kind) {
	const store = kind === 'store';
	const out = at('dist', kind);
	fs.rmSync(out, { recursive: true, force: true });
	fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
	const put = (name, data) => fs.writeFileSync(path.join(out, name), data);

	await esbuild.build({
		entryPoints: [at('js/main.js')],
		bundle: true,
		minify: true,
		format: 'iife',
		target: 'es2020',
		legalComments: 'none',
		outfile: path.join(out, 'game.js'),
		plugins: [{ name: 'config', setup: (b) => b.onLoad({ filter: /js[\\/]config\.js$/ }, () => ({ contents: config(store), loader: 'js' })) }]
	});

	let faces = '';
	for (const [pkg, family, weights] of fonts)
		for (const w of weights)
			for (const set of Object.keys(ranges)) {
				const f = `${pkg}-${set}-${w}-normal.woff2`;
				const src = at('node_modules/@fontsource', pkg, 'files', f);
				if (!fs.existsSync(src)) continue;
				fs.copyFileSync(src, path.join(out, 'fonts', f));
				faces += `@font-face{font-family:"${family}";font-weight:${w};font-display:swap;src:url(fonts/${f}) format("woff2");unicode-range:${ranges[set]}}\n`;
			}
	put('style.css', faces + read('style.css'));

	let html = read('index.html')
		.replace(/<link rel="preconnect".*\n/, '')
		.replace(/<link rel="stylesheet" href="https:\/\/fonts.*\n/, '')
		.replace('<script type="module" src="js/main.js"></script>', '<script src="game.js"></script>');
	if (!store) {
		html = html
			.replace('<link rel="stylesheet" href="style.css">', '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n<meta name="theme-color" content="#0e5b55">\n<link rel="stylesheet" href="style.css">')
			.replace('</body>', `<script>if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname!=='appassets.androidplatform.net')navigator.serviceWorker.register('sw.js').catch(function(){})</script>\n</body>`);
		for (const f of ['icon-192.png', 'icon-512.png', 'icon-maskable.png']) fs.copyFileSync(at('art', f), path.join(out, f));
		put('manifest.webmanifest', JSON.stringify({
			name: 'Тарарам', short_name: 'Тарарам', description: 'Музыкальная 3D-арена: двенадцать героев, десять карт, шесть режимов.',
			lang: 'ru', start_url: './', scope: './', display: 'fullscreen', orientation: 'any', background_color: '#0e5b55', theme_color: '#0e5b55', categories: ['games'],
			icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
		}, null, '\t'));
	}
	put('index.html', html);
	const contact = String(owner.contact || '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
	const privacy = (app) => read('privacy.html').replace(/<!--contact-->/g, () => contact).replace(app ? /<!--site-->[\s\S]*?<!--\/site-->/g : /<!--app-->[\s\S]*?<!--\/app-->\n?/g, '').replace(/<!--\/?(site|app)-->/g, '');
	put('privacy.html', privacy(store));
	// Эту страницу указывают в Play Console: в ней нет ни донатов, ни ссылки на версию с донатом
	if (!store) put('privacy-app.html', privacy(true).replace(/<p><a href="index.html">.*\n/, ''));
	put('licenses.txt', `three.js 0.186.1\n${read('lib/three.LICENSE.txt')}\n\nDela Gothic One, Sofia Sans Semi Condensed: SIL Open Font License 1.1\n${fs.readFileSync(at('node_modules/@fontsource/dela-gothic-one/LICENSE'), 'utf8')}`);
	if (!store) {
		const files = [];
		const walk = (d) => fs.readdirSync(path.join(out, d), { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(`${d}${e.name}/`) : files.push(d + e.name)));
		walk('');
		const hash = crypto.createHash('sha1');
		for (const f of files) hash.update(fs.readFileSync(path.join(out, f)));
		// Сначала сеть, без неё берём сохранённое: игра открывается офлайн и сама обновляется.
		put('sw.js', `const C='tararam-${hash.digest('hex').slice(0, 10)}',F=${JSON.stringify(['./', ...files.filter((f) => f !== 'licenses.txt')])};
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('tararam-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const q=r.clone();caches.open(C).then(c=>c.put(e.request,q))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
`);
	}
	const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
	console.log(kind, Math.round(size(out) / 1024), 'КБ');
}
await build('site');
await build('store');
