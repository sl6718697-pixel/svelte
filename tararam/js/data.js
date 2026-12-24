export const N = 27; // сторона карты в клетках
export const BPM = 112;

// attack.kind: wave | blast | cymbal | stream | whistle | lob
export const HEROES = [
	{
		id: 'boom', name: 'Бум', role: 'Ближний бой', price: 0, hp: 285, speed: 3.7,
		about: 'Барабанщик уличного оркестра. Чем ближе подойдёт, тем громче прилетит.',
		attack: { name: 'Большой барабан', kind: 'wave', dmg: 12, count: 5, spread: 0.9, range: 4.7, speed: 11, size: 0.3, reload: 1.45 },
		solo: { name: 'Дробь', kind: 'shock', dmg: 38, radius: 4, text: 'Ударная волна вокруг: отбрасывает всех и ломает ящики.' },
		look: { skin: '#f0b48c', main: '#d8304a', second: '#fff1d6', accent: '#f6c445', hair: '#4a2a1c', shoe: '#20262e' }
	},
	{
		id: 'duda', name: 'Дуда', role: 'Дальний бой', price: 0, hp: 178, speed: 3.6,
		about: 'Трубачка в жёлтом плаще. Одна нота, зато через всю улицу.',
		attack: { name: 'Медная нота', kind: 'blast', dmg: 34, count: 1, spread: 0, range: 9.2, speed: 15, size: 0.3, reload: 1.75 },
		solo: { name: 'Фанфары', kind: 'fanfare', dmg: 46, range: 14, text: 'Огромная волна летит сквозь стены и всех соперников.' },
		look: { skin: '#ffd2b0', main: '#f7b718', second: '#1f8a8c', accent: '#e8edf0', hair: '#126a73', shoe: '#e2572b' }
	},
	{
		id: 'dzyn', name: 'Дзынь', role: 'Рикошет', price: 400, hp: 212, speed: 3.85,
		about: 'Швыряет тарелки, и те скачут от стен. Прятаться за углом бесполезно.',
		attack: { name: 'Летучая тарелка', kind: 'cymbal', dmg: 27, count: 1, spread: 0, range: 12, speed: 10.5, size: 0.38, bounce: 3, reload: 1.35 },
		solo: { name: 'Звон', kind: 'ring', dmg: 15, count: 10, text: 'Десять тарелок разлетаются во все стороны и отскакивают от стен.' },
		look: { skin: '#a86b45', main: '#2f6fd6', second: '#ffffff', accent: '#e9b949', hair: '#f0672c', shoe: '#ffffff' }
	},
	{
		id: 'meha', name: 'Дед Меха', role: 'Здоровяк', price: 800, hp: 285, speed: 3.35,
		about: 'Гармонист, которого не сдвинуть с места. Растянет меха — и посыпались ноты.',
		attack: { name: 'Перебор', kind: 'stream', dmg: 8, count: 6, spread: 0.3, range: 5.8, speed: 11, size: 0.22, gap: 0.065, reload: 1.6 },
		solo: { name: 'Вприсядку', kind: 'leap', dmg: 40, range: 6.8, radius: 2.3, text: 'Прыжок через стены. Приземление бьёт и замедляет.' },
		look: { skin: '#f3bd9c', main: '#2e7d4f', second: '#f3e3c3', accent: '#c93a2b', hair: '#eef0f2', shoe: '#3a2a22' }
	},
	{
		id: 'fyut', name: 'Фьють', role: 'Скорость', price: 1300, hp: 152, speed: 4.35,
		about: 'Самый быстрый свист во дворе. Свистульки сами доворачивают в цель.',
		attack: { name: 'Трель', kind: 'whistle', dmg: 10, count: 3, spread: 0.12, range: 6.8, speed: 12, size: 0.24, gap: 0.09, homing: 2.2, reload: 1.15 },
		solo: { name: 'Стая', kind: 'flock', dmg: 13, count: 6, text: 'Шесть бумажных птиц сами ищут соперников, а Фьють ускоряется.' },
		look: { skin: '#ffdcc2', main: '#ff7fa5', second: '#4cc2b0', accent: '#fff3b0', hair: '#7a4a24', shoe: '#3a4bb8' }
	},
	{
		id: 'scratch', name: 'Скретч', role: 'Навес', price: 2000, hp: 172, speed: 3.6,
		about: 'Диджей с карманной дискотекой. Кидает басы через стены.',
		attack: { name: 'Сабвуфер', kind: 'lob', dmg: 27, count: 1, spread: 0, range: 7.6, speed: 0, size: 1.5, reload: 1.7 },
		solo: { name: 'Колонка', kind: 'tower', dmg: 13, range: 5, radius: 3.1, text: 'Ставит колонку. Она качает и бьёт всех соперников рядом.' },
		look: { skin: '#7d4e34', main: '#6b3fc4', second: '#1f2340', accent: '#5cf0c8', hair: '#5cf0c8', shoe: '#f4f4f4' }
	}
];
export const heroById = (id) => HEROES.find((h) => h.id === id);

// cur: notes | records | pack (только в наборе)
export const SKINS = [
	{ id: 'boom-cone', hero: 'boom', name: 'Ремонт дороги', cur: 'notes', price: 600, hat: 'cone', look: { main: '#f26a1b', second: '#f2f2f2', accent: '#30343c' } },
	{ id: 'boom-ny', hero: 'boom', name: 'Новогодний залп', cur: 'pack', price: 0, hat: 'knit', look: { main: '#1d7a58', second: '#fff7ea', accent: '#e33b3b' } },
	{ id: 'duda-cat', hero: 'duda', name: 'Мартовская', cur: 'notes', price: 600, hat: 'ears', look: { main: '#5b5f78', second: '#ff9db4', accent: '#f6d15a', hair: '#33364a' } },
	{ id: 'duda-royal', hero: 'duda', name: 'Королевский горн', cur: 'records', price: 180, hat: 'crown', look: { main: '#8c1c3f', second: '#f3d9a0', accent: '#f4c443', hair: '#2c1b16' } },
	{ id: 'dzyn-pot', hero: 'dzyn', name: 'С кухни сбежала', cur: 'notes', price: 700, hat: 'pot', look: { main: '#d9e4ea', second: '#e4572e', accent: '#b7c4cc', hair: '#3b2a20' } },
	{ id: 'dzyn-crown', hero: 'dzyn', name: 'Солнечная', cur: 'records', price: 180, hat: 'crown', look: { main: '#ffcf3f', second: '#fff', accent: '#ff7a2f', hair: '#8b1e3f' } },
	{ id: 'meha-knit', hero: 'meha', name: 'Дед с мороза', cur: 'records', price: 220, hat: 'knit', look: { main: '#2b62b8', second: '#f7fbff', accent: '#9fd8ff', hair: '#ffffff' } },
	{ id: 'meha-cone', hero: 'meha', name: 'Прораб', cur: 'notes', price: 800, hat: 'cone', look: { main: '#e4a11b', second: '#3b4552', accent: '#e4572e', hair: '#5b3a25' } },
	{ id: 'fyut-cat', hero: 'fyut', name: 'Котёнок', cur: 'notes', price: 800, hat: 'ears', look: { main: '#f28a3c', second: '#fff0df', accent: '#5a3b2c', hair: '#f28a3c' } },
	{ id: 'fyut-knit', hero: 'fyut', name: 'Снежок', cur: 'records', price: 180, hat: 'knit', look: { main: '#9fd8ff', second: '#ffffff', accent: '#ff5b6e', hair: '#e8d9b8' } },
	{ id: 'scratch-pot', hero: 'scratch', name: 'Кухонный бит', cur: 'notes', price: 900, hat: 'pot', look: { main: '#e4572e', second: '#33272a', accent: '#ffd84f', hair: '#ffd84f' } },
	{ id: 'scratch-gold', hero: 'scratch', name: 'Золотая пластинка', cur: 'records', price: 260, hat: 'crown', look: { main: '#20222e', second: '#f4c443', accent: '#ffe9a6', hair: '#f4c443' } }
];

// Наборы за донат. Содержимое всегда известно заранее: никаких платных случайных коробок.
export const PACKS = [
	{ id: 'coin', name: 'Монетка в шляпу', records: 100, notes: 0, lines: ['100 пластинок'] },
	{ id: 'handful', name: 'Стопка пластинок', records: 350, notes: 300, lines: ['350 пластинок', '300 нот'] },
	{ id: 'crate', name: 'Ящик пластинок', records: 1000, notes: 1000, lines: ['1000 пластинок', '1000 нот'] },
	{ id: 'newyear', name: 'Новогодний набор', records: 200, notes: 500, skin: 'boom-ny', lines: ['Облик «Новогодний залп»', '200 пластинок', '500 нот'] },
	{ id: 'fanclub', name: 'Фан-клуб', records: 150, notes: 0, double: true, lines: ['Двойные ноты за бои навсегда', 'Золотое имя', '150 пластинок'] },
	{ id: 'headliner', name: 'Хедлайнер', records: 500, notes: 2000, heroes: true, lines: ['Все шесть героев', '500 пластинок', '2000 нот'] }
];

export const MODES = [
	{ id: 'solo', name: 'Сам за себя', text: 'Восемь музыкантов, один победитель. Тишина наступает с краёв.' },
	{ id: 'stage', name: 'Держи сцену', text: '3 на 3. Стойте на сцене в центре, пока шкала не дойдёт до 100.' },
	{ id: 'bands', name: 'Битва групп', text: '3 на 3. Кто первым выбьет соперников 10 раз.' }
];

// . пол  # стена  T высокий предмет  x ящик  g укрытие  w провал или вода  = рельсы
// Записана верхняя половина карты и середина, низ получается поворотом на 180°.
export const MAPS = [
	{
		id: 'roofs', name: 'Крыши', text: 'Закат, трубы и бельё на верёвках.',
		theme: { sky: '#ff9a6b', floor: ['#c9694f', '#bf5f48'], line: '#a34b3a', wall: '#54304f', top: '#8d5272', crate: '#e0a550', hide: 'sheets', hideCol: ['#ffffff', '#58d0ea', '#fff3a6'], pit: '#5b2f55', tall: 'chimney', sun: '#ffdcb8', sunI: 2.4, amb: '#c9a0c0', ambI: 1.7, out: '#8c4560', dir: [-7, 11, 5] },
		rows: [
			'...........................',
			'...........................',
			'....gg....#.....#....gg....',
			'...ggg....#.....#....ggg...',
			'...gg....##.xxx.##....gg...',
			'......T.............T......',
			'..##........ggg........##..',
			'..#....ww...ggg...ww....#..',
			'.......ww.........ww.......',
			'..x....ww..#...#..ww....x..',
			'..x.......T.....T.......x..',
			'ggg...##...........##...ggg',
			'ggg...#.............#...ggg',
			'....T...x.....'
		]
	},
	{
		id: 'market', name: 'Рынок', text: 'Прилавки, арбузы и подсолнухи.',
		theme: { sky: '#8fd4f2', floor: ['#ecd6a4', '#e4cb93'], line: '#cdb077', wall: '#b5643c', top: 'stripes', crate: '#a8743c', hide: 'flowers', hideCol: ['#ffc928', '#4f9b3f', '#6b3f1d'], pit: '#3aa7c9', tall: 'umbrella', sun: '#fff3d6', sunI: 2.9, amb: '#a9cfe6', ambI: 1.9, out: '#d8b877', dir: [6, 13, 5] },
		rows: [
			'...........................',
			'...........................',
			'......###.........###......',
			'...x...................x...',
			'..xx..gggg..T.T..gggg..xx..',
			'......gggg.......gggg......',
			'.###.........x.........###.',
			'........##..xxx..##........',
			'..gg.....#.......#.....gg..',
			'..gg..T.............T..gg..',
			'..gg....................gg.',
			'.....##..ww.....ww..##.....',
			'.....#...w.......w...#.....',
			'.xx....gg.....'
		]
	},
	{
		id: 'garden', name: 'Оранжерея', text: 'Пруды, папоротники и влажный туман.',
		theme: { sky: '#9fe0c4', floor: ['#7fb796', '#76ad8c'], line: '#5f9678', wall: '#8a5a44', top: '#4f9b57', crate: '#c98b52', hide: 'ferns', hideCol: ['#1f7a4a', '#2f9a5a', '#7ccf6a'], pit: '#2f8fae', tall: 'palm', sun: '#fdf7cf', sunI: 2.6, amb: '#8fd9c4', ambI: 2.0, out: '#4b8568', dir: [-5, 13, -4] },
		rows: [
			'...........................',
			'...........................',
			'...www.....ggggg.....www...',
			'...wwww....ggggg....wwww...',
			'....www.T.........T.www....',
			'.........##.....##.........',
			'.ggg.....#..xxx..#.....ggg.',
			'.ggg...................ggg.',
			'.ggg..#...gg...gg...#..ggg.',
			'......#...gg...gg...#......',
			'..T...##...........##...T..',
			'.........x.......x.........',
			'.ww...gg...........gg...ww.',
			'.ww...gg......'
		]
	},
	{
		id: 'rink', name: 'Каток', text: 'Скользко! Разгоняйся заранее, тормозить трудно.', ice: true,
		theme: { sky: '#bfe4ff', floor: ['#cfeaf7', '#c4e3f3'], line: '#a5d0e6', wall: '#e9f5fb', top: '#ffffff', crate: '#c8553d', hide: 'firs', hideCol: ['#1f6b57', '#2b8a6d', '#ffffff'], pit: '#2d6ea8', tall: 'fir', sun: '#ffe9d0', sunI: 2.3, amb: '#a9c9f2', ambI: 2.1, out: '#dff1fa', dir: [7, 10, 3] },
		rows: [
			'...........................',
			'...........................',
			'......T.............T......',
			'..ggg.....#######.....ggg..',
			'..ggg.................ggg..',
			'.......ww.........ww.......',
			'.##....ww..gg.gg..ww....##.',
			'..#........gg.gg........#..',
			'......x.............x......',
			'....xxx...#.....#...xxx....',
			'..........#.....#..........',
			'.gg..T.................T.gg',
			'.gg.....#.........#.....gg.',
			'........#.....'
		]
	},
	{
		id: 'depot', name: 'Депо', text: 'Ночь. Услышал звонок — уходи с рельсов, едет трамвай.', tram: true,
		theme: { sky: '#17233f', floor: ['#4b5a72', '#455369'], line: '#37445a', wall: '#c2452f', top: '#f0d9a8', crate: '#d9a441', hide: 'reeds', hideCol: ['#4f8f6a', '#7ab87c', '#b9d98a'], pit: '#12304f', tall: 'lamp', sun: '#d3deff', sunI: 2.3, amb: '#97a6e0', ambI: 2.7, out: '#1f2c49', dir: [-6, 12, 6] },
		rows: [
			'......=.............=......',
			'......=.............=......',
			'...T..=...##...##...=..T...',
			'......=.............=......',
			'.gg...=..T.ggggg.T..=...gg.',
			'.gg...=....ggggg....=...gg.',
			'.gg...=.............=...gg.',
			'......=..xx.....xx..=......',
			'.###..=..x.......x..=..###.',
			'......=.............=......',
			'..ww..=.gg.......gg.=..ww..',
			'..ww..=.gg.......gg.=..ww..',
			'......=.............=......',
			'.##...=.......'
		]
	}
];

export function gridOf(map) {
	const g = [];
	const pad = (s, n) => (s + '.'.repeat(n)).slice(0, n);
	const half = (N - 1) / 2;
	for (let r = 0; r < half; r++) g[r] = [...pad(map.rows[r], N)];
	for (let r = 0; r < half; r++) g[N - 1 - r] = [...g[r]].reverse();
	const left = [...pad(map.rows[half], half + 1)];
	g[half] = [...left, ...left.slice(0, half).reverse()];
	return g;
}

export const LEVEL_MAX = 8;
export const levelCost = (lv) => 80 * lv * lv + 40 * lv;
export const levelMul = (lv) => 1 + (lv - 1) * 0.05;
