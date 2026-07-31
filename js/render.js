// ====================================================================
// RENDER — DOM'ga mahsulotlarni, savatni va sheet tarkibini chizish
// ====================================================================

// Status kodi -> i18n kaliti
const STATUS_KEY_MAP = {
  mavjud: "status_mavjud",
  tugagan: "status_tugagan",
  "buyurtma asosida": "status_buyurtma",
};

const STATUS_CLASS_MAP = {
  mavjud: "status-ok",
  tugagan: "status-out",
  "buyurtma asosida": "status-order",
};

// Bitta mahsulot kartochkasini yasash
function createProductCard(product) {
  const lang = getLang();
  const name = product.name[lang] || product.name.uz;
  const card = document.createElement("article");
  card.className = "product-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", name);
  card.dataset.id = product.id;

  const statusKey = STATUS_KEY_MAP[product.status] || "status_mavjud";
  const statusClass = STATUS_CLASS_MAP[product.status] || "status-ok";

  card.innerHTML = `
    <div class="card-image-wrap">
      <img class="card-image" src="${product.images[0]}" alt="${name}" loading="lazy" width="400" height="400" />
      <span class="status-badge ${statusClass}" data-i18n="${statusKey}"></span>
    </div>
    <div class="card-body">
      <h3 class="card-title">${name}</h3>
      <p class="card-price">${formatPrice(product.price)} <span data-i18n="currency"></span></p>
    </div>
    <button class="card-add-btn" type="button" aria-label="${t("add_to_cart")}">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>
    </button>
  `;

  const img = card.querySelector(".card-image");
  attachImageFallback(img, name);

  const addBtn = card.querySelector(".card-add-btn");
  addBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (product.status === "tugagan") return;
    addToCart(product, 1);
    updateCartBadge();
    pulseCartIcon();
  });

  card.addEventListener("click", () => openProductSheet(product));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openProductSheet(product);
    }
  });

  applyI18nToElement(card);
  return card;
}

// Mahsulotlar gridini chizish
function renderProductGrid(products) {
  const grid = document.getElementById("product-grid");
  const noResults = document.getElementById("no-results");
  grid.innerHTML = "";

  if (!products.length) {
    noResults.hidden = false;
    return;
  }
  noResults.hidden = true;

  const fragment = document.createDocumentFragment();
  products.forEach((product) => fragment.appendChild(createProductCard(product)));
  grid.appendChild(fragment);
}

// Kichik "puls" animatsiyasi savat ikonkasida (mayin, sakramaydigan)
function pulseCartIcon() {
  const btn = document.getElementById("cart-toggle");
  btn.classList.remove("pulse");
  void btn.offsetWidth;
  btn.classList.add("pulse");
}

function updateCartBadge() {
  const count = getCartCount();
  const badge = document.getElementById("cart-count");
  badge.textContent = count;
  badge.style.display = count > 0 ? "flex" : "none";
}

// ==================== SAVATCHA PANELI ====================

function renderCartPanel() {
  const lang = getLang();
  const cart = getCart();
  const itemsWrap = document.getElementById("cart-items");
  const emptyMsg = document.getElementById("cart-empty-msg");
  itemsWrap.innerHTML = "";

  if (!cart.length) {
    emptyMsg.hidden = false;
  } else {
    emptyMsg.hidden = true;
    cart.forEach((item) => {
      const name = (item.name && item.name[lang]) || (item.name && item.name.uz) || "";
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <img class="cart-item-image" src="${item.image}" alt="${name}" width="72" height="72" loading="lazy" />
        <div class="cart-item-info">
          <p class="cart-item-name">${name}</p>
          <p class="cart-item-price">${formatPrice(item.price)} ${t("currency")}</p>
          <div class="cart-item-qty">
            <button class="qty-btn qty-minus" type="button" aria-label="Kamaytirish">−</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn qty-plus" type="button" aria-label="Oshirish">+</button>
          </div>
        </div>
        <button class="cart-item-remove" type="button" aria-label="O'chirish">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
        </button>
      `;
      attachImageFallback(row.querySelector(".cart-item-image"), name);

      row.querySelector(".qty-minus").addEventListener("click", () => {
        updateCartQty(item.id, item.qty - 1);
        renderCartPanel();
        updateCartBadge();
      });
      row.querySelector(".qty-plus").addEventListener("click", () => {
        updateCartQty(item.id, item.qty + 1);
        renderCartPanel();
        updateCartBadge();
      });
      row.querySelector(".cart-item-remove").addEventListener("click", () => {
        removeFromCart(item.id);
        renderCartPanel();
        updateCartBadge();
      });

      itemsWrap.appendChild(row);
    });
  }

  document.getElementById("cart-total-price").textContent = `${formatPrice(getCartTotal())} ${t("currency")}`;
}

// ==================== I18N — DOM'ga matnlarni qo'llash ====================

function applyI18nToElement(root) {
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
}

function applyI18nGlobal() {
  applyI18nToElement(document);
  document.documentElement.lang = getLang();
}
