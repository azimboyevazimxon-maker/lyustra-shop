# Yorug'lik Olami — Lyustra katalog-sayti

Instagram profil shapkasiga qo'yiladigan, onlayn to'lovsiz, buyurtmalar
Telegram orqali qabul qilinadigan bitta sahifali katalog-sayt.

Toza HTML + CSS + vanilla JavaScript. Hech qanday framework, build-step
yoki `node_modules` kerak emas — brauzerda to'g'ridan-to'g'ri ochiladi.

## Papka tuzilishi

```
lyustra-katalog/
├── index.html            <- sahifaning o'zi
├── css/                  <- barcha stillar, bo'limlarga bo'lingan
├── js/
│   ├── config.js         <- Telegram, telefon, manzil — SIZ TO'LDIRASIZ
│   ├── i18n.js            <- UZ/RU interfeys matnlari
│   ├── products.js        <- loadProducts() — mahsulotlarni o'qish
│   ├── cart.js            <- savatcha logikasi (localStorage)
│   ├── render.js           <- DOM'ga chizish funksiyalari
│   ├── bottomsheet.js       <- mahsulot tafsiloti oynasi
│   └── main.js              <- ishga tushirish, filtr/qidiruv/dark mode
├── data/
│   └── products.json      <- MAHSULOTLAR RO'YXATI — narx/nom shu yerda
└── images/                <- mahsulot rasmlari shu yerga qo'yiladi
```

---

## 1. Telegram, telefon va manzilni sozlash (birinchi navbatda shuni qiling)

`js/config.js` faylini oching va quyidagi qiymatlarni almashtiring:

```js
const CONFIG = {
  TELEGRAM_USERNAME: "SIZNING_TELEGRAM_USERNAME",   // @ belgisisiz
  PHONE_NUMBER: "+998901234567",                     // tel: link uchun
  PHONE_DISPLAY: "+998 90 123 45 67",                // ko'rinadigan format
  INSTAGRAM_URL: "https://instagram.com/SIZNING_INSTAGRAM",
  SHOP_NAME: "Yorug'lik Olami",
  ADDRESS_TEXT: "Toshkent sh., ...",
  WORK_HOURS: "Har kuni 09:00 — 19:00",
  YANDEX_MAPS_URL: "https://yandex.uz/maps/?text=...",
};
```

`YANDEX_MAPS_URL` uchun: Yandex Xaritada do'koningiz joylashuvini toping,
"Ulashish" (Поделиться) tugmasini bosib havolani nusxalang va shu yerga
joylashtiring.

---

## 2. Yangi mahsulot qanday qo'shiladi

`data/products.json` faylini oching. Bu — JSON massiv, har bir element
bitta mahsulot. Yangi mahsulot qo'shish uchun massiv oxiriga vergul bilan
ajratib, yangi obyekt qo'shing:

```json
{
  "id": "lyu-013",
  "name": { "uz": "Yangi lyustra nomi", "ru": "Название новой люстры" },
  "category": "lyustra",
  "price": 2100000,
  "status": "mavjud",
  "images": ["images/lyu-013-1.jpg", "images/lyu-013-2.jpg"],
  "description": {
    "uz": "Mahsulot haqida qisqacha tavsif.",
    "ru": "Краткое описание товара."
  },
  "specs": {
    "size": "55 sm",
    "material": "metall, shisha",
    "socket": "E27",
    "lamps": 6,
    "power": "30W",
    "color": "oltin"
  }
}
```

**Muhim qoidalar:**
- `id` — takrorlanmas bo'lishi kerak (masalan `lyu-013`, `bra-004`).
- `category` faqat shulardan biri bo'lishi kerak: `lyustra`, `bra`,
  `lampochka`, `ugalok`, `led` — aks holda filtr ishlamaydi.
- `status` faqat shulardan biri: `mavjud`, `tugagan`, `buyurtma asosida`.
- `images` — kamida bitta rasm yo'li. Ro'yxatga bir nechta yozsangiz,
  bottom sheet'da karusel (surib ko'rish) avtomatik ishlaydi.
- JSON formatida oxirgi elementdan keyin vergul QOLDIRMANG, aks holda
  sayt butunlay ishlamay qoladi. Saqlashdan oldin faylni biror JSON
  validator (masalan jsonlint.com) orqali tekshiring.

---

## 3. Narxni qanday o'zgartirish

`data/products.json` ichida kerakli mahsulotni toping va `"price"`
qiymatini o'zgartiring. Narx sonda, bo'shliqsiz va so'mda kiritiladi:

```json
"price": 1250000
```

Saytda bu avtomatik "1 250 000 so'm" ko'rinishida chiqadi — formatlashni
o'zingiz qilishingiz shart emas.

---

## 4. Rasmni qanday siqish va qo'yish

1. Telefon/kameradan olingan rasmni kvadrat (1:1) nisbatga kesing —
   masalan 1000x1000 piksel.
2. Rasmni siqish uchun bepul onlayn xizmatlardan foydalaning:
   - squoosh.app (Google'ning rasm siqish vositasi)
   - tinypng.com
   Maqsad — 150-300 KB atrofida hajm, sayt tez ochilishi uchun.
3. Siqilgan faylni `images/` papkasiga, `products.json`'dagi nom bilan
   AYNAN bir xil nomda joylashtiring. Masalan:
   `images/lyu-013-1.jpg`
4. Rasm hali qo'yilmagan bo'lsa, sayt avtomatik chiroyli placeholder
   ko'rsatadi — hech narsa buzilmaydi, faqat rasmni keyin qo'yasiz.

---

## 5. Saytni kompyuteringizda ishga tushirish

Fayllarni to'g'ridan-to'g'ri brauzerda ochish ham ishlaydi, lekin
`fetch()` orqali JSON o'qish ba'zi brauzerlarda `file://` protokolida
bloklanishi mumkin. Shuning uchun kichik lokal server orqali ochish
tavsiya etiladi:

**Node.js o'rnatilgan bo'lsa (eng oson):**
```bash
npx serve .
```
so'ng terminalda ko'rsatilgan havolani (masalan `http://localhost:3000`)
brauzerda oching.

**Python o'rnatilgan bo'lsa:**
```bash
python -m http.server 8000
```
va `http://localhost:8000` ni oching.

---

## 6. Vercel'ga bepul chiqarish

1. [vercel.com](https://vercel.com) saytida ro'yxatdan o'ting (GitHub
   akkaunt bilan kirish eng qulayi).
2. Ushbu loyiha papkasini GitHub'ga yuklang (yangi repository yarating,
   fayllarni push qiling). Agar GitHub bilan ishlash qiyin bo'lsa,
   Vercel CLI orqali ham to'g'ridan-to'g'ri joylashtirish mumkin:
   ```bash
   npx vercel
   ```
   so'ralgan savollarga (loyiha nomi, papka) enter bosib javob bering —
   build buyrug'i kerak emas, chunki bu statik sayt.
3. GitHub orqali qilsangiz: Vercel dashboard'da "Add New → Project" →
   repository'ni tanlang → Framework: **Other** → Deploy tugmasini bosing.
4. Bir necha soniyada `https://loyiha-nomi.vercel.app` ko'rinishidagi
   havola tayyor bo'ladi. Shu havolani Instagram profil shapkasiga
   (bio linkiga) qo'yishingiz mumkin.
5. Keyinchalik `data/products.json` yoki rasmlarni yangilasangiz, GitHub
   repositoryga push qilishning o'zi yetarli — Vercel avtomatik qayta
   joylashtiradi (auto-deploy).

---

## 7. Kelajakda Google Sheets'ga o'tish

Hozir mahsulotlar `data/products.json`'dan o'qiladi. Bu ish `js/products.js`
faylidagi **bitta** funksiya orqali amalga oshadi:

```js
async function loadProducts() {
  const response = await fetch(CONFIG.PRODUCTS_SOURCE, { cache: "no-store" });
  ...
}
```

Kelajakda Google Sheets'ni CSV formatida nashr qilib (File → Share →
Publish to web → CSV), shu funksiya ichida CSV'ni JSON massiviga
aylantiradigan kod yozib qo'yish kifoya — qolgan barcha kod (filtr,
qidiruv, savat, bottom sheet) o'zgarishsiz ishlayveradi, chunki ular
faqat `loadProducts()` qaytargan massiv formati bilan ishlaydi.

---

## 8. Tez-tez so'raladigan narsalar

**Kategoriya nomlarini o'zgartirmoqchiman (masalan "Ugalok" so'zi
noto'g'ri)** — `js/i18n.js` faylida `filter_ugalok` kalitini toping va
matnini o'zgartiring, `index.html`'dagi tegishli tugma matnini ham
yangilang.

**Yangi kategoriya qo'shmoqchiman** — 3 joyni yangilash kerak:
1. `index.html` — yangi filtr tugmasi (`data-category="yangi"`)
2. `js/i18n.js` — `filter_yangi` matni (uz va ru)
3. `data/products.json` — mahsulotlarda `"category": "yangi"`

**Rangni o'zgartirmoqchiman** — `css/variables.css` faylidagi
`--color-accent` qiymatini almashtiring, butun saytdagi urg'u rangi
o'zgaradi.
