// ====================================================================
// BOTTOM SHEET — mahsulot tafsiloti oynasi (pastdan chiqadi)
// ====================================================================

let currentSheetProduct = null;
let currentSlideIndex = 0;
let sheetDragStartY = null;
let sheetDragCurrentY = null;
let lastFocusedBeforeSheet = null;

const SPEC_KEYS = [
  ["size", "spec_size"],
  ["material", "spec_material"],
  ["socket", "spec_socket"],
  ["lamps", "spec_lamps"],
  ["power", "spec_power"],
  ["color", "spec_color"],
];

function openProductSheet(product) {
  currentSheetProduct = product;
  currentSlideIndex = 0;
  lastFocusedBeforeSheet = document.activeElement;

  const lang = getLang();
  const name = product.name[lang] || product.name.uz;
  const desc = product.description[lang] || product.description.uz;

  document.getElementById("sheet-title").textContent = name;
  document.getElementById("sheet-price").textContent = `${formatPrice(product.price)} ${t("currency")}`;
  document.getElementById("sheet-description").textContent = desc;

  const statusKey = STATUS_KEY_MAP[product.status] || "status_mavjud";
  const statusClass = STATUS_CLASS_MAP[product.status] || "status-ok";
  const statusBadge = document.getElementById("sheet-status");
  statusBadge.textContent = t(statusKey);
  statusBadge.className = `status-badge ${statusClass}`;

  // Xususiyatlar jadvali
  const specsBody = document.getElementById("sheet-specs");
  specsBody.innerHTML = "";
  SPEC_KEYS.forEach(([specKey, i18nKey]) => {
    if (!product.specs || product.specs[specKey] === undefined) return;
    const tr = document.createElement("tr");
    tr.innerHTML = `<th>${t(i18nKey)}</th><td>${product.specs[specKey]}</td>`;
    specsBody.appendChild(tr);
  });

  // Rasm karuseli
  renderCarousel(product.images, name);

  // Tugmalar
  const addBtn = document.getElementById("sheet-add-cart");
  addBtn.disabled = product.status === "tugagan";
  addBtn.onclick = () => {
    addToCart(product, 1);
    updateCartBadge();
    pulseCartIcon();
  };

  const askBtn = document.getElementById("sheet-ask-telegram");
  const askText = encodeURIComponent(`${name} haqida so'ramoqchiman.`);
  askBtn.href = `https://t.me/${CONFIG.TELEGRAM_USERNAME}?text=${askText}`;

  applyI18nToElement(document.getElementById("product-sheet"));

  showSheet();
}

function renderCarousel(images, altText) {
  const wrap = document.getElementById("sheet-images");
  const dotsWrap = document.getElementById("carousel-dots");
  wrap.innerHTML = "";
  dotsWrap.innerHTML = "";

  images.forEach((src, index) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = `${altText} — ${index + 1}`;
    img.loading = "lazy";
    img.width = 600;
    img.height = 600;
    img.className = "sheet-slide";
    attachImageFallback(img, altText);
    wrap.appendChild(img);

    const dot = document.createElement("button");
    dot.className = "carousel-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Rasm ${index + 1}`);
    dot.addEventListener("click", () => goToSlide(index));
    dotsWrap.appendChild(dot);
  });

  const multi = images.length > 1;
  document.getElementById("carousel-prev").style.display = multi ? "flex" : "none";
  document.getElementById("carousel-next").style.display = multi ? "flex" : "none";
  dotsWrap.style.display = multi ? "flex" : "none";

  goToSlide(0);
}

function goToSlide(index) {
  const wrap = document.getElementById("sheet-images");
  const total = wrap.children.length;
  if (total === 0) return;
  currentSlideIndex = (index + total) % total;
  wrap.style.transform = `translateX(-${currentSlideIndex * 100}%)`;

  document.querySelectorAll("#carousel-dots .carousel-dot").forEach((dot, i) => {
    dot.classList.toggle("is-active", i === currentSlideIndex);
  });
}

function showSheet() {
  const sheet = document.getElementById("product-sheet");
  const overlay = document.getElementById("sheet-overlay");

  overlay.hidden = false;
  sheet.hidden = false;
  document.body.classList.add("body-locked");

  // Keyingi freymda klass qo'shamiz — CSS o'tishi ishga tushishi uchun
  requestAnimationFrame(() => {
    overlay.classList.add("is-visible");
    sheet.classList.add("is-open");
  });

  document.getElementById("sheet-close").focus();
}

function closeProductSheet() {
  const sheet = document.getElementById("product-sheet");
  const overlay = document.getElementById("sheet-overlay");

  overlay.classList.remove("is-visible");
  sheet.classList.remove("is-open");
  sheet.style.transform = "";

  const onEnd = () => {
    sheet.hidden = true;
    overlay.hidden = true;
    document.body.classList.remove("body-locked");
    sheet.removeEventListener("transitionend", onEnd);
  };
  sheet.addEventListener("transitionend", onEnd, { once: true });
  // Agar transitionend ishlamasa (masalan reduce-motion) — zaxira
  setTimeout(() => {
    if (!sheet.classList.contains("is-open")) onEnd();
  }, 350);

  if (lastFocusedBeforeSheet) lastFocusedBeforeSheet.focus();
}

// ==================== Pastga surib yopish (drag-to-close) ====================

function initSheetDrag() {
  const sheet = document.getElementById("product-sheet");
  const handle = sheet.querySelector(".sheet-handle");

  function onStart(clientY) {
    sheetDragStartY = clientY;
    sheetDragCurrentY = clientY;
    sheet.style.transition = "none";
  }
  function onMove(clientY) {
    if (sheetDragStartY === null) return;
    sheetDragCurrentY = clientY;
    const delta = Math.max(0, clientY - sheetDragStartY);
    sheet.style.transform = `translateY(${delta}px)`;
  }
  function onEnd() {
    if (sheetDragStartY === null) return;
    const delta = sheetDragCurrentY - sheetDragStartY;
    sheet.style.transition = "";
    sheetDragStartY = null;
    sheetDragCurrentY = null;
    if (delta > 120) {
      closeProductSheet();
    } else {
      sheet.style.transform = "";
    }
  }

  handle.addEventListener("touchstart", (e) => onStart(e.touches[0].clientY), { passive: true });
  handle.addEventListener("touchmove", (e) => onMove(e.touches[0].clientY), { passive: true });
  handle.addEventListener("touchend", onEnd);

  handle.addEventListener("mousedown", (e) => {
    onStart(e.clientY);
    const moveHandler = (ev) => onMove(ev.clientY);
    const upHandler = () => {
      onEnd();
      document.removeEventListener("mousemove", moveHandler);
      document.removeEventListener("mouseup", upHandler);
    };
    document.addEventListener("mousemove", moveHandler);
    document.addEventListener("mouseup", upHandler);
  });
}

// ==================== Karuselni surish (svayp) ====================

function initCarouselSwipe() {
  const wrap = document.getElementById("sheet-images");
  let startX = null;

  wrap.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const delta = e.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 40) {
      goToSlide(currentSlideIndex + (delta < 0 ? 1 : -1));
    }
    startX = null;
  });

  document.getElementById("carousel-prev").addEventListener("click", () => goToSlide(currentSlideIndex - 1));
  document.getElementById("carousel-next").addEventListener("click", () => goToSlide(currentSlideIndex + 1));
}

function initSheetGlobalHandlers() {
  document.getElementById("sheet-close").addEventListener("click", closeProductSheet);
  document.getElementById("sheet-overlay").addEventListener("click", closeProductSheet);

  document.addEventListener("keydown", (e) => {
    const sheet = document.getElementById("product-sheet");
    if (e.key === "Escape" && !sheet.hidden) {
      closeProductSheet();
    }
  });

  initSheetDrag();
  initCarouselSwipe();
}
