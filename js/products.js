// ====================================================================
// MAHSULOTLARNI YUKLASH
// Hozircha data/products.json fayldan o'qiydi. Kelajakda Google Sheets
// CSV'ga o'tish uchun faqat shu funksiya ichini o'zgartirish kifoya —
// qaytariladigan format (massiv) bir xil bo'lishi kerak.
// ====================================================================

async function loadProducts() {
  const response = await fetch(CONFIG.PRODUCTS_SOURCE, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Mahsulotlarni yuklab bo'lmadi: " + response.status);
  }
  const data = await response.json();
  return data;
}

// Narxni "1 250 000" ko'rinishida formatlash (bo'shliq bilan ajratish)
function formatPrice(number) {
  return Math.round(number)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// Rasm topilmasa ko'rsatiladigan placeholder (data URI SVG)
// Haqiqiy rasm images/ papkasiga qo'yilgandan so'ng avtomatik almashadi.
function placeholderImage(label) {
  const safeLabel = (label || "Lyustra").slice(0, 22);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <rect width="600" height="600" fill="#F3ECE1"/>
      <circle cx="300" cy="230" r="90" fill="none" stroke="#B08D57" stroke-width="4"/>
      <path d="M300 140 L300 90 M230 190 L180 150 M370 190 L420 150 M230 270 L180 310 M370 270 L420 310" stroke="#B08D57" stroke-width="4" stroke-linecap="round"/>
      <circle cx="300" cy="230" r="14" fill="#B08D57"/>
      <text x="300" y="420" font-family="Inter, sans-serif" font-size="26" fill="#4A4640" text-anchor="middle">${safeLabel}</text>
      <text x="300" y="455" font-family="Inter, sans-serif" font-size="16" fill="#9A9184" text-anchor="middle">rasm hali qo'yilmagan</text>
    </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

// <img> uchun rasm yuklanmasa placeholder qo'yish
function attachImageFallback(imgEl, label) {
  imgEl.addEventListener(
    "error",
    function onError() {
      imgEl.removeEventListener("error", onError);
      imgEl.src = placeholderImage(label);
    },
    { once: true }
  );
}
