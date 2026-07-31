// ====================================================================
// MAIN — sahifani ishga tushirish, filtr/qidiruv/saralash, savat paneli,
// dark mode va til almashtirish
// ====================================================================

let ALL_PRODUCTS = [];
let currentFilters = { category: "all", search: "", sort: "default" };

// ==================== Filtrlash, qidiruv, saralash ====================

function applyFiltersAndRender() {
  let list = ALL_PRODUCTS.slice();

  if (currentFilters.category !== "all") {
    list = list.filter((p) => p.category === currentFilters.category);
  }

  if (currentFilters.search.trim()) {
    const q = currentFilters.search.trim().toLowerCase();
    const lang = getLang();
    list = list.filter((p) => {
      const name = (p.name[lang] || p.name.uz || "").toLowerCase();
      const nameOther = (p.name.uz || "").toLowerCase() + " " + (p.name.ru || "").toLowerCase();
      return name.includes(q) || nameOther.includes(q);
    });
  }

  if (currentFilters.sort === "price_asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (currentFilters.sort === "price_desc") {
    list.sort((a, b) => b.price - a.price);
  }

  renderProductGrid(list);
}

function initFilters() {
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip").forEach((c) => {
        c.classList.remove("is-active");
        c.setAttribute("aria-selected", "false");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-selected", "true");
      currentFilters.category = chip.dataset.category;
      applyFiltersAndRender();
    });
  });

  const searchInput = document.getElementById("search-input");
  searchInput.addEventListener("input", () => {
    currentFilters.search = searchInput.value;
    applyFiltersAndRender();
  });

  const sortSelect = document.getElementById("sort-select");
  sortSelect.addEventListener("change", () => {
    currentFilters.sort = sortSelect.value;
    applyFiltersAndRender();
  });
}

// ==================== Savatcha paneli ochish/yopish ====================

function openCartPanel() {
  renderCartPanel();
  const panel = document.getElementById("cart-panel");
  const overlay = document.getElementById("cart-overlay");
  panel.hidden = false;
  overlay.hidden = false;
  document.body.classList.add("body-locked");
  requestAnimationFrame(() => {
    panel.classList.add("is-open");
    overlay.classList.add("is-visible");
  });
}

function closeCartPanel() {
  const panel = document.getElementById("cart-panel");
  const overlay = document.getElementById("cart-overlay");
  panel.classList.remove("is-open");
  overlay.classList.remove("is-visible");
  document.body.classList.remove("body-locked");
  const onEnd = () => {
    panel.hidden = true;
    overlay.hidden = true;
    panel.removeEventListener("transitionend", onEnd);
  };
  panel.addEventListener("transitionend", onEnd, { once: true });
  setTimeout(() => {
    if (!panel.classList.contains("is-open")) onEnd();
  }, 350);
}

function initCartPanel() {
  document.getElementById("cart-toggle").addEventListener("click", openCartPanel);
  document.getElementById("cart-close").addEventListener("click", closeCartPanel);
  document.getElementById("cart-overlay").addEventListener("click", () => {
    // Ikkala panel ham shu overlay orqali yopiladi (qaysi biri ochiq bo'lsa)
    if (!document.getElementById("cart-panel").hidden) closeCartPanel();
  });

  document.getElementById("cart-clear").addEventListener("click", () => {
    clearCart();
    renderCartPanel();
    updateCartBadge();
  });

  document.getElementById("cart-checkout").addEventListener("click", () => {
    if (!getCart().length) return;
    window.open(buildTelegramCheckoutUrl(), "_blank", "noopener,noreferrer");
  });

  document.addEventListener("keydown", (e) => {
    const panel = document.getElementById("cart-panel");
    if (e.key === "Escape" && !panel.hidden) closeCartPanel();
  });
}

// ==================== Dark mode ====================

function initDarkMode() {
  const saved = localStorage.getItem("theme");
  if (saved === "dark") document.documentElement.classList.add("dark");

  document.getElementById("theme-toggle").addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");
    const isDark = document.documentElement.classList.contains("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

// ==================== Til almashtirish ====================

function initLangToggle() {
  const btn = document.getElementById("lang-toggle");
  btn.textContent = getLang().toUpperCase();

  btn.addEventListener("click", () => {
    const next = getLang() === "uz" ? "ru" : "uz";
    setLang(next);
    btn.textContent = next.toUpperCase();
    applyI18nGlobal();
    applyFiltersAndRender();
    renderCartPanel();
  });
}

// ==================== Config qiymatlarini DOM'ga joylash ====================

function applyConfigToDom() {
  document.getElementById("shop-name").textContent = CONFIG.SHOP_NAME;
  document.getElementById("footer-shop-name").textContent = CONFIG.SHOP_NAME;
  document.title = CONFIG.SHOP_NAME + " — Lyustra va yoritgichlar katalogi";

  document.getElementById("footer-telegram").href = `https://t.me/${CONFIG.TELEGRAM_USERNAME}`;
  document.getElementById("footer-instagram").href = CONFIG.INSTAGRAM_URL;
  document.getElementById("footer-phone").href = `tel:${CONFIG.PHONE_NUMBER}`;
  document.getElementById("footer-phone").textContent = CONFIG.PHONE_DISPLAY;

  document.getElementById("floating-telegram").href = `https://t.me/${CONFIG.TELEGRAM_USERNAME}`;

  document.getElementById("address-text").textContent = CONFIG.ADDRESS_TEXT;
  document.getElementById("work-hours").textContent = CONFIG.WORK_HOURS;
  document.getElementById("maps-link").href = CONFIG.YANDEX_MAPS_URL;
}

// ==================== Ishga tushirish ====================

async function init() {
  applyConfigToDom();
  applyI18nGlobal();
  initFilters();
  initCartPanel();
  initDarkMode();
  initLangToggle();
  initSheetGlobalHandlers();
  updateCartBadge();

  try {
    ALL_PRODUCTS = await loadProducts();
    applyFiltersAndRender();
  } catch (err) {
    console.error(err);
    document.getElementById("product-grid").innerHTML =
      '<p class="no-results">Mahsulotlarni yuklashda xatolik yuz berdi.</p>';
  }
}

document.addEventListener("DOMContentLoaded", init);
