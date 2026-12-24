// НАСТРОЙКИ ВЛАДЕЛЬЦА ИГРЫ. Менять можно только этот файл, остальное подхватится само.

// Как игрок отправляет донат. Пока оба поля пустые, кнопки покупки выключены.
export const PAYMENT = {
	// Ссылка на страницу доната (DonationAlerts, Boosty, CloudTips, ЮMoney и т. п.).
	link: '',
	// Номер карты для перевода. Его увидят ВСЕ игроки. Только номер: никаких CVV, срока действия и кодов из СМС.
	card: '',
	// Подпись к карте: банк или имя получателя, как хочется показать.
	cardNote: '',
	// Куда игроку писать, если код не пришёл: телеграм, почта, группа.
	contact: '',
	currency: '₽'
};

// Цены наборов. null = «цена скоро», купить нельзя.
export const PRICES = {
	coin: null,
	handful: null,
	crate: null,
	newyear: null,
	fanclub: null,
	headliner: null
};

// Открытый ключ для проверки кодов. Парный секретный ключ лежит только в кассе владельца.
export const PUBLIC_KEY = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEIcA-QZ3JXYSFm8cTcKz298ghSxf7Yf5Ixbt_v91dBMgxr36LRg0QzCcB2lp5DDjMfgQ2xctpP6gzyXPcK92ArA';
