// Настройки Firebase для общего прогресса команды Aventus.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyC07Vh8U1LtwZjnps9HMHNeTk-SZO4xl4o",
  authDomain: "aventus-robrun.firebaseapp.com",
  projectId: "aventus-robrun",
  storageBucket: "aventus-robrun.firebasestorage.app",
  messagingSenderId: "926878232635",
  appId: "1:926878232635:web:ed2adb7d4ec3ea34beac1e"
};

// Почта для связи на странице «О сайте». Оставьте null, чтобы не показывать почту.
// Пример: window.CONTACT_EMAIL = "aventus.team@gmail.com";
window.CONTACT_EMAIL = null;

// Донаты: ссылки на ваши страницы для пожертвований. Кнопки появятся на странице «О сайте».
// Оставьте список пустым, чтобы блок не показывался. Ссылки должны начинаться с https://
window.DONATE = [
  { name: "DonationAlerts", url: "https://www.donationalerts.com/r/mik1sh" },
  // { name: "PayPal", url: "https://paypal.me/ВАШ_НИК" },
  // { name: "Ko-fi", url: "https://ko-fi.com/ВАШ_НИК" },
  // { name: "Buy Me a Coffee", url: "https://buymeacoffee.com/ВАШ_НИК" },
  // { name: "Monobank", url: "https://send.monobank.ua/jar/ВАШ_КОД" },
  // { name: "Revolut", url: "https://revolut.me/ВАШ_НИК" },
];

// Банковский перевод: IBAN появится в блоке «Поддержать проект» с кнопкой «Копировать».
// holder — имя получателя (можно оставить пустым ""), bic — по желанию.
window.IBAN = { iban: "IT90D3608105138227293027308", holder: "", bic: "" };

// Статистика посещений (Google Analytics через Firebase). Код смотрите в Firebase:
// Project settings → Your apps → measurementId. Поставьте null, чтобы выключить счётчик.
window.GA_ID = "G-EHL3L89MM1";
