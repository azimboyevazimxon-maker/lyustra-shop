// ====================================================================
// SAVATCHA — localStorage orqali saqlanadi, sahifa yopilsa ham yo'qolmaydi
// ====================================================================

const CART_KEY = "cart_v1";

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Savatga mahsulot qo'shish (mavjud bo'lsa sonini oshiradi)
function addToCart(product, qty = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images && product.images[0],
      qty: qty,
    });
  }
  saveCart(cart);
  return cart;
}

function updateCartQty(id, qty) {
  let cart = getCart();
  if (qty <= 0) {
    cart = cart.filter((item) => item.id !== id);
  } else {
    const item = cart.find((i) => i.id === id);
    if (item) item.qty = qty;
  }
  saveCart(cart);
  return cart;
}

function removeFromCart(id) {
  const cart = getCart().filter((item) => item.id !== id);
  saveCart(cart);
  return cart;
}

function clearCart() {
  saveCart([]);
  return [];
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotal() {
  return getCart().reduce((sum, item) => sum + item.qty * item.price, 0);
}

// Savat tarkibidan Telegramga yuboriladigan matnni tuzish
function buildTelegramMessage() {
  const cart = getCart();
  const lang = getLang();
  let lines = [t("telegram_greeting")];
  cart.forEach((item, index) => {
    const name = (item.name && item.name[lang]) || (item.name && item.name.uz) || "Mahsulot";
    lines.push(
      `${index + 1}) ${name} — ${item.qty} ${t("piece")} — ${formatPrice(item.price * item.qty)} ${t("currency")}`
    );
  });
  lines.push(`${t("telegram_total")}: ${formatPrice(getCartTotal())} ${t("currency")}`);
  return lines.join("\n");
}

function buildTelegramCheckoutUrl() {
  const text = encodeURIComponent(buildTelegramMessage());
  return `https://t.me/${CONFIG.TELEGRAM_USERNAME}?text=${text}`;
}
