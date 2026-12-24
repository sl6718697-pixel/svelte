export const N = 27; // сторона карты в клетках
export const BPM = 112;

// attack.kind: wave | blast | cymbal | stream | whistle | lob
export const HEROES = [
	{
		id: 'boom', name: 'Бум', role: 'Ближний бой', price: 0, hp: 325, speed: 3.9,
		about: 'Барабанщик уличного оркестра. Чем ближе подойдёт, тем громче прилетит.',
		attack: { name: 'Большой барабан', kind: 'wave', dmg: 13, count: 5, spread: 0.86, range: 5, speed: 11, size: 0.3, reload: 1.45 },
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
	},
	{
		id: 'bubna', name: 'Бубна', role: 'Бумеранг', price: 600, hp: 205, speed: 3.8,
		about: 'Плясунья с бубном. Бубен летит туда и обратно и бьёт оба раза.',
		attack: { name: 'Бубен', kind: 'boomer', dmg: 20, count: 1, spread: 0, range: 6.4, speed: 11, size: 0.42, reload: 1.5 },
		solo: { name: 'Хоровод', kind: 'orbit', dmg: 13, radius: 2.5, text: 'Пять бубнов пять секунд кружат рядом и бьют всех, кто подошёл.' },
		look: { skin: '#e9a878', main: '#ef6a2f', second: '#1fa3a0', accent: '#ffd75e', hair: '#2a1a18', shoe: '#8c2f2a' }
	},
	{
		id: 'struna', name: 'Струна', role: 'Пробивает насквозь', price: 1000, hp: 176, speed: 3.55,
		about: 'Контрабасистка в очках. Одна низкая нота проходит сквозь всю толпу.',
		attack: { name: 'Щипок', kind: 'pluck', dmg: 27, count: 1, spread: 0, range: 7.8, speed: 18, size: 0.34, reload: 1.6 },
		solo: { name: 'Иди сюда', kind: 'pull', dmg: 24, radius: 6, text: 'Струны подтягивают к ней всех соперников рядом и замедляют их.' },
		look: { skin: '#ffd9bd', main: '#7b2242', second: '#2a2c3d', accent: '#c4703a', hair: '#8c4a24', shoe: '#17191f' }
	},
	{
		id: 'lozhkin', name: 'Ложкин', role: 'Скорострел', price: 1500, hp: 222, speed: 3.9,
		about: 'Виртуоз на деревянных ложках. Мечет их с двух рук без передышки.',
		attack: { name: 'Расписные ложки', kind: 'spoons', dmg: 14, count: 4, spread: 0, range: 5.6, speed: 13, size: 0.26, gap: 0.08, reload: 1.3 },
		solo: { name: 'Вихрь', kind: 'spin', dmg: 15, radius: 2, text: 'Три секунды крутится с ложками: быстрый, крепкий и опасный.' },
		look: { skin: '#ffd0a8', main: '#f7f1e3', second: '#d62f2f', accent: '#f3bd35', hair: '#e8c25a', shoe: '#5a3322' }
	},
	{
		id: 'guslya', name: 'Гусля', role: 'Лекарь', price: 1700, hp: 180, speed: 3.65,
		about: 'Странник с гуслями. Каждое попадание лечит его и своих рядом.',
		attack: { name: 'Перезвон', kind: 'harp', dmg: 14, count: 3, spread: 0.34, range: 7, speed: 12, size: 0.26, reload: 1.5 },
		solo: { name: 'Колыбельная', kind: 'heal', dmg: 0, radius: 5, text: 'Возвращает больше половины здоровья себе и команде и даёт щит.' },
		look: { skin: '#f6c7a0', main: '#3f56c9', second: '#e9eefc', accent: '#d9a441', hair: '#f0d48a', shoe: '#6b4a2f' }
	},
	{
		id: 'volyna', name: 'Волына', role: 'Гудящие облака', price: 2300, hp: 205, speed: 3.5,
		about: 'Волынщик в клетчатой юбке. Там, где он прошёл, ещё долго гудит.',
		attack: { name: 'Гул', kind: 'cloud', dmg: 9, count: 1, spread: 0, range: 6.8, speed: 0, size: 1.45, reload: 1.9 },
		solo: { name: 'Туман над болотом', kind: 'drone', dmg: 11, radius: 3.8, text: 'Огромное гудящее облако бьёт и замедляет всех внутри шесть секунд.' },
		look: { skin: '#ffcdb0', main: '#2d3a4f', second: '#a8324a', accent: '#f0c64a', hair: '#e2672a', shoe: '#17191f' }
	},
	{
		id: 'klavisha', name: 'Клавиша', role: 'Бьёт за стены', price: 2800, hp: 170, speed: 3.6,
		about: 'Бывшая учительница музыки. Клавиши выскакивают из-под земли даже за стеной.',
		attack: { name: 'Гамма', kind: 'keys', dmg: 30, count: 1, spread: 0, range: 6.2, speed: 13, size: 0.8, reload: 1.75 },
		solo: { name: 'Рояль в кустах', kind: 'piano', dmg: 72, range: 7.5, radius: 2.5, text: 'На указанное место падает рояль. Лучше там не стоять.' },
		look: { skin: '#f2c9ae', main: '#17191f', second: '#ffffff', accent: '#ff5a7a', hair: '#cdd3e6', shoe: '#ff5a7a' }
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
	{ id: 'scratch-gold', hero: 'scratch', name: 'Золотая пластинка', cur: 'records', price: 260, hat: 'crown', look: { main: '#20222e', second: '#f4c443', accent: '#ffe9a6', hair: '#f4c443' } },
	{ id: 'bubna-flower', hero: 'bubna', name: 'Венок', cur: 'notes', price: 700, hat: 'flower', look: { main: '#5fae4b', second: '#fff4d8', accent: '#ff7fa5', hair: '#c98a3a' } },
	{ id: 'bubna-crown', hero: 'bubna', name: 'Царица ярмарки', cur: 'records', price: 200, hat: 'crown', look: { main: '#7a2bb0', second: '#ffd34d', accent: '#ffffff', hair: '#1c1420' } },
	{ id: 'struna-beret', hero: 'struna', name: 'Парижская', cur: 'notes', price: 800, hat: 'beret', look: { main: '#2f5f9e', second: '#f4f0e6', accent: '#b5402e', hair: '#1f1a22' } },
	{ id: 'struna-knit', hero: 'struna', name: 'Зимний вечер', cur: 'records', price: 200, hat: 'knit', look: { main: '#e8f3fa', second: '#3c7fb8', accent: '#d8304a', hair: '#e8c98a' } },
	{ id: 'lozhkin-pot', hero: 'lozhkin', name: 'Шеф-повар', cur: 'notes', price: 800, hat: 'pot', look: { main: '#ffffff', second: '#2f3b4a', accent: '#9fb3bd', hair: '#4a2f20' } },
	{ id: 'lozhkin-mush', hero: 'lozhkin', name: 'Боровик', cur: 'records', price: 220, hat: 'mush', look: { main: '#e9d6b4', second: '#5f7f3a', accent: '#c4553a', hair: '#8a5a34' } },
	{ id: 'guslya-flower', hero: 'guslya', name: 'Летний ветер', cur: 'notes', price: 900, hat: 'flower', look: { main: '#2e9d8c', second: '#fff7d9', accent: '#ff9a4d', hair: '#a8562e' } },
	{ id: 'guslya-crown', hero: 'guslya', name: 'Князь струн', cur: 'records', price: 260, hat: 'crown', look: { main: '#9c1f2e', second: '#ffe3a1', accent: '#f4c443', hair: '#3a2a22' } },
	{ id: 'volyna-cone', hero: 'volyna', name: 'Стройка века', cur: 'notes', price: 900, hat: 'cone', look: { main: '#f0a21c', second: '#30343c', accent: '#ffffff', hair: '#5a3a26' } },
	{ id: 'volyna-duck', hero: 'volyna', name: 'Утиный марш', cur: 'records', price: 260, hat: 'duck', look: { main: '#2f86c9', second: '#ffd84a', accent: '#ff8a2f', hair: '#f6e27a' } },
	{ id: 'klavisha-cat', hero: 'klavisha', name: 'Кошка на рояле', cur: 'notes', price: 1000, hat: 'ears', look: { main: '#6a6f86', second: '#ffe2ea', accent: '#ffb84d', hair: '#6a6f86', shoe: '#ffffff' } },
	{ id: 'klavisha-duck', hero: 'klavisha', name: 'В ванной лучше поётся', cur: 'records', price: 280, hat: 'duck', look: { main: '#6fd0ea', second: '#ffffff', accent: '#ffd84a', hair: '#ffffff', shoe: '#ffd84a' } },
	{ id: 'duda-duck', hero: 'duda', name: 'После дождя', cur: 'records', price: 240, hat: 'duck', look: { main: '#37a7d8', second: '#ffd84a', accent: '#ffffff', hair: '#123f5c', shoe: '#ffd84a' } },
	{ id: 'meha-mush', hero: 'meha', name: 'Лесной дед', cur: 'records', price: 260, hat: 'mush', look: { main: '#7a5230', second: '#efe2c0', accent: '#d8402e', hair: '#b9c98a' } },
	{ id: 'fyut-mush', hero: 'fyut', name: 'Опёнок', cur: 'records', price: 200, hat: 'mush', look: { main: '#f0e0bd', second: '#8a5fc4', accent: '#8a5fc4', hair: '#5a3a2a' } },
	{ id: 'scratch-cat', hero: 'scratch', name: 'Ночной кот', cur: 'records', price: 240, hat: 'ears', look: { main: '#14151d', second: '#ff3d7f', accent: '#ff3d7f', hair: '#14151d' } }
];

// Карманное оружие: подходит любому герою, перезаряжается по времени.
export const GEAR = [
	{ id: 'popper', name: 'Хлопушка', cur: 'notes', price: 0, cd: 9, reach: 3.2, text: 'Залп конфетти в упор. Отталкивает.' },
	{ id: 'spring', name: 'Пружина', cur: 'notes', price: 300, cd: 9, reach: 5, text: 'Прыжок вперёд, можно через стену.' },
	{ id: 'thermos', name: 'Термос', cur: 'notes', price: 500, cd: 18, reach: 0, text: 'Горячий чай лечит на 35%.' },
	{ id: 'metronome', name: 'Метроном', cur: 'notes', price: 700, cd: 11, reach: 0, text: 'Ставится на пол и взрывается под соперником.' },
	{ id: 'sling', name: 'Рогатка', cur: 'notes', price: 900, cd: 9, reach: 10, text: 'Дальний выстрел насквозь.' },
	{ id: 'fork', name: 'Камертон', cur: 'notes', price: 1100, cd: 14, reach: 3.6, text: 'Звон замедляет всех вокруг.' },
	{ id: 'umbrella', name: 'Зонтик', cur: 'notes', price: 1300, cd: 16, reach: 0, text: 'Четыре секунды половина урона мимо.' },
	{ id: 'harmonica', name: 'Губная гармошка', cur: 'records', price: 120, cd: 13, reach: 5, text: 'Двенадцать нот во все стороны.' },
	{ id: 'shaker', name: 'Погремушка', cur: 'records', price: 150, cd: 13, reach: 7, text: 'Разлетается на три взрыва.' },
	{ id: 'whistle', name: 'Свисток дворника', cur: 'records', price: 180, cd: 18, reach: 0, text: 'Показывает всех в укрытиях и ускоряет.' }
];
export const TRAILS = [
	{ id: 'snow', name: 'Снежок', price: 60, cols: ['#ffffff', '#cfeaff'] },
	{ id: 'leaves', name: 'Листопад', price: 80, cols: ['#ff8a3d', '#d8402e', '#ffcf3d'] },
	{ id: 'sparks', name: 'Искры', price: 110, cols: ['#ffe08a', '#ff5a45'] },
	{ id: 'mint', name: 'Неон', price: 130, cols: ['#5cf0c8', '#ff3d9a'] },
	{ id: 'rainbow', name: 'Радуга', price: 180, cols: ['#ff5a45', '#ffcf3d', '#5fe08a', '#58d0ea', '#a77bff'] }
];

// Наборы за донат. Новые добавлять только в конец: номер набора зашит в коды. Содержимое всегда известно заранее: никаких платных случайных коробок.
export const PACKS = [
	{ id: 'coin', name: 'Монетка в шляпу', records: 100, notes: 0, lines: ['100 пластинок'] },
	{ id: 'handful', name: 'Стопка пластинок', records: 350, notes: 300, lines: ['350 пластинок', '300 нот'] },
	{ id: 'crate', name: 'Ящик пластинок', records: 1000, notes: 1000, lines: ['1000 пластинок', '1000 нот'] },
	{ id: 'newyear', name: 'Новогодний набор', records: 200, notes: 500, skin: 'boom-ny', lines: ['Облик «Новогодний залп»', '200 пластинок', '500 нот'] },
	{ id: 'fanclub', name: 'Фан-клуб', records: 150, notes: 0, double: true, lines: ['Двойные ноты за бои навсегда', 'Золотое имя', '150 пластинок'] },
	{ id: 'headliner', name: 'Хедлайнер', records: 500, notes: 2000, heroes: 'all', lines: ['Все двенадцать героев', '500 пластинок', '2000 нот'] },
	{ id: 'pocketful', name: 'Полные карманы', records: 0, notes: 300, gear: 'all', lines: ['Всё карманное оружие', '300 нот'] },
	{ id: 'trails', name: 'Красиво иду', records: 40, notes: 0, trails: 'all', lines: ['Все следы за героем', '40 пластинок'] },
	{ id: 'pass', name: 'Абонемент', records: 0, notes: 0, pass: true, lines: ['Второй ряд наград в «Подарках», за пройденные шаги отдаём сразу'] },
	{ id: 'shift', name: 'Новая смена', records: 100, notes: 300, heroes: ['bubna', 'struna', 'lozhkin'], lines: ['Бубна, Струна и Ложкин', '100 пластинок', '300 нот'] },
	{ id: 'bigband', name: 'Большой состав', records: 100, notes: 300, heroes: ['guslya', 'volyna', 'klavisha'], lines: ['Гусля, Волына и Клавиша', '100 пластинок', '300 нот'] },
	{ id: 'closet', name: 'Гримёрка', records: 0, notes: 0, skins: 'notes', lines: ['Все двенадцать обликов, которые продаются за ноты'] },
	{ id: 'cart', name: 'Тележка пластинок', records: 2500, notes: 2500, lines: ['2500 пластинок', '2500 нот'] },
	{ id: 'starter', name: 'Первый выход', records: 120, notes: 400, heroes: ['dzyn'], lines: ['Герой Дзынь', '120 пластинок', '400 нот'] },
	{ id: 'legend', name: 'Легенда двора', records: 3000, notes: 5000, heroes: 'all', skins: 'all', gear: 'all', trails: 'all', pass: true, double: true, lines: ['Все герои, облики, оружие и следы', 'Абонемент и двойные ноты', '3000 пластинок, 5000 нот'] }
];

export const MODES = [
	{ id: 'solo', name: 'Сам за себя', text: 'Восемь музыкантов, один победитель. Тишина наступает с краёв.' },
	{ id: 'stage', name: 'Держи сцену', text: '3 на 3. Стойте на сцене в центре, пока шкала не дойдёт до 100.' },
	{ id: 'bands', name: 'Битва групп', text: '3 на 3. Кто первым выбьет соперников 10 раз.' },
	{ id: 'hot', name: 'Горячая пластинка', text: 'Восемь игроков. Пластинка горит: попади в другого, чтобы отдать. У кого догорит, тот выбыл.' },
	{ id: 'duel', name: 'Дуэль', text: 'Один на один до трёх побед.' },
	{ id: 'boss', name: 'Оркестрион', text: 'Втроём против огромной музыкальной машины. На команду восемь попыток.' }
];
export const FFA = { solo: true, hot: true };

// > < ^ v лента  o батут  O люк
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
	},
	{
		id: 'pier', name: 'Пристань', text: 'Доски, сети и вода со всех сторон.',
		theme: { sky: '#8ed0e0', floor: ['#c89a68', '#bf9060'], line: '#8f653d', wall: '#d9e3e6', top: '#2f6f9e', crate: '#d0793a', hide: 'nets', hideCol: ['#3f8f86', '#e9d9a8', '#ff7a4d'], pit: '#1f7fa6', tall: 'mast', sun: '#fff0cf', sunI: 2.7, amb: '#a5d6e6', ambI: 1.9, out: '#1f7fa6', dir: [6, 12, -4] },
		rows: [
			'...........................',
			'...........................',
			'..wwww......T......wwww....',
			'..wwww..gg.....gg..wwww....',
			'........gg.....gg..........',
			'....##.....www.....##......',
			'.gg.#......www......#.gg...',
			'.gg.....x.......x.....gg...',
			'....T...xx.....xx...T......',
			'.ww..........g..........ww.',
			'.ww..##.....ggg.....##..ww.',
			'.ww..#...............#..ww.',
			'........w.........w........',
			'..ggg...w.....'
		]
	},
	{
		id: 'factory', name: 'Завод пластинок', text: 'Ленты везут сами. Беги по ходу или против.',
		theme: { sky: '#39345a', floor: ['#6d6a86', '#66637f'], line: '#524f6b', wall: '#e0a030', top: '#2a2838', crate: '#4fa3a8', hide: 'sleeves', hideCol: ['#ff5a45', '#ffd34d', '#58c4c9'], pit: '#ff7a2a', tall: 'press', sun: '#ffe7c4', sunI: 2.4, amb: '#a59fd8', ambI: 2.1, out: '#2b2745', dir: [-6, 12, 5] },
		rows: [
			'...........................',
			'...........................',
			'...gg...##.......##...gg...',
			'...gg...#.........#...gg...',
			'..>>>>>>>>>>>>>>>>>>>>>v...',
			'.......................v...',
			'.##..T....gg...gg....T.v...',
			'..#.......gg...gg......v...',
			'.....xx.............xx.v...',
			'..ww......#.....#......v...',
			'..ww......#.....#..ww..v...',
			'.gg....T...........ww..v...',
			'.gg........................',
			'.....xx...#...'
		]
	},
	{
		id: 'park', name: 'Луна-парк', text: 'Батуты перекидывают через стены.',
		theme: { sky: '#ffb3cf', floor: ['#8fd6c8', '#84ccbe'], line: '#66b3a5', wall: '#f5587b', top: '#fff3d1', crate: '#f7a934', hide: 'candy', hideCol: ['#ffd1e6', '#c9e6ff', '#ffffff'], pit: '#4d7fd6', tall: 'lolly', sun: '#fff3df', sunI: 2.7, amb: '#e6b9d8', ambI: 1.8, out: '#6fbfae', dir: [5, 13, 5] },
		rows: [
			'...........................',
			'...........................',
			'....ggg...#.o.#...ggg......',
			'....ggg...##.##...ggg......',
			'..T.....................T..',
			'......##..ww.ww..##........',
			'.o....#...ww.ww...#....o...',
			'......#...........#........',
			'..gg.....x..T..x.....gg....',
			'..gg..................gg...',
			'......o............o.......',
			'.##.....##.....##.....##...',
			'.#......#.......#......#...',
			'....gg........'
		]
	},
	{
		id: 'theatre', name: 'Театр', text: 'За кулисами темно, а люки ведут на другой конец сцены.',
		theme: { sky: '#2a0f1c', floor: ['#9a5a34', '#8f5230'], line: '#6b3a20', wall: '#7a1528', top: '#e3b04b', crate: '#c79a5a', hide: 'drapes', hideCol: ['#c2243c', '#a01a30', '#f0c05a'], pit: '#1b0a14', tall: 'candle', sun: '#ffdca8', sunI: 2.5, amb: '#c98a9a', ambI: 2.0, out: '#4a1424', dir: [4, 13, 6] },
		rows: [
			'...........................',
			'...........................',
			'..O...ggg.........ggg......',
			'......ggg..#...#..ggg......',
			'..##.......#...#.......##..',
			'..#...T.............T...#..',
			'.........xx.....xx.........',
			'.gg...##.....w.....##...gg.',
			'.gg...#.....www.....#...gg.',
			'.gg..........w..........gg.',
			'....x...T.........T...x....',
			'....x.................x....',
			'..#.....gg.......gg.....#..',
			'..#.O...gg....'
		]
	},
	{
		id: 'glade', name: 'Поляна', text: 'Грибы выше головы и заросли, где легко потеряться.',
		theme: { sky: '#243b55', floor: ['#4f7d4a', '#487544'], line: '#3b6239', wall: '#6f7683', top: '#8fa36a', crate: '#9a6a3c', hide: 'ferns', hideCol: ['#2c6f4f', '#4a9a5c', '#a5d66a'], pit: '#235a78', tall: 'mushroom', sun: '#d8e6ff', sunI: 2.4, amb: '#8fb0c9', ambI: 2.3, out: '#2f5238', dir: [-6, 12, -3] },
		rows: [
			'...........................',
			'...........................',
			'...gggg....T...T....gggg...',
			'...gggg.............gggg...',
			'...gg....ggg...ggg....gg...',
			'......#..ggg...ggg..#......',
			'.....##.............##.....',
			'.gg.......T.....T.......gg.',
			'.ggg...ww....x....ww...ggg.',
			'.ggg...ww...xxx...ww...ggg.',
			'.gg.....................gg.',
			'.....T..gg.......gg..T.....',
			'..##....gg.......gg....##..',
			'..#...........'
		]
	}
];

export function gridOf(map) {
	const g = [];
	const pad = (s, n) => (s + '.'.repeat(n)).slice(0, n);
	const half = (N - 1) / 2;
	const turn = (row) => [...row].reverse().map((k) => ({ '>': '<', '<': '>', '^': 'v', v: '^' })[k] || k);
	for (let r = 0; r < half; r++) g[r] = [...pad(map.rows[r], N)];
	for (let r = 0; r < half; r++) g[N - 1 - r] = turn(g[r]);
	const left = [...pad(map.rows[half], half + 1)];
	g[half] = [...left, ...turn(left.slice(0, half))];
	return g;
}

export const LEVEL_MAX = 8;
export const levelCost = (lv) => 80 * lv * lv + 40 * lv;
export const levelMul = (lv) => 1 + (lv - 1) * 0.05;
