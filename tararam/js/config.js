// НАСТРОЙКИ ВЛАДЕЛЬЦА ИГРЫ. Менять можно только этот файл, остальное подхватится само.

// Как игрок отправляет донат. Пока оба поля пустые, кнопки покупки выключены.
export const PAYMENT = {
	// Ссылка на страницу доната (Monobank-банка, DonatePay, Buy Me a Coffee и т. п.).
	link: '',
	// Номер карты для перевода. Его увидят ВСЕ игроки. Только номер: никаких CVV, срока действия и кодов из СМС.
	card: '',
	// Подпись к карте: банк или имя получателя, как хочется показать.
	cardNote: '',
	// Куда игроку написать, чтобы получить код: телеграм, почта, группа. Без контакта покупка выключена.
	contact: '',
	currency: '₴'
};

// Цены наборов. null = «цена скоро», купить нельзя.
export const PRICES = {
	coin: 59,
	starter: 79,
	trails: 129,
	pocketful: 149,
	handful: 169,
	newyear: 189,
	fanclub: 229,
	pass: 259,
	shift: 299,
	bigband: 329,
	crate: 399,
	closet: 449,
	headliner: 649,
	cart: 899,
	legend: 1890
};

// true = сборка для Play Market: донат на карту и коды скрыты, иначе Google удалит игру.
export const STORE = false;

// Открытый ключ для проверки кодов. Парный секретный ключ лежит только в кассе владельца.
export const PUBLIC_KEY = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEIcA-QZ3JXYSFm8cTcKz298ghSxf7Yf5Ixbt_v91dBMgxr36LRg0QzCcB2lp5DDjMfgQ2xctpP6gzyXPcK92ArA';
