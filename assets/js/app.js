/* =========================================================
   Bebidas del Valle — lógica del catálogo
   ========================================================= */

const STORAGE_KEY = "bdv_cart_v1";
const CATEGORIES = ["Todos", ...new Set(PRODUCTS.map((p) => p.category))];

const money = (value) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);

const state = {
  category: "Todos",
  query: "",
  sort: "destacados",
  cart: loadCart(),
};

/* ---------- persistencia ---------- */

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const clean = {};
    for (const [id, qty] of Object.entries(raw)) {
      if (PRODUCTS.some((p) => p.id === id) && Number(qty) > 0) {
        clean[id] = Math.min(Number(qty), 99);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    /* modo privado: el carrito dura lo que la sesión */
  }
}

/* ---------- helpers ---------- */

const $ = (sel) => document.querySelector(sel);

const cartCount = () =>
  Object.values(state.cart).reduce((acc, qty) => acc + qty, 0);

const cartTotal = () =>
  Object.entries(state.cart).reduce((acc, [id, qty]) => {
    const product = PRODUCTS.find((p) => p.id === id);
    return product ? acc + product.price * qty : acc;
  }, 0);

const prettyCategory = (cat) =>
  cat === "Todos" ? "Todos" : cat;

/* ---------- catálogo ---------- */

function visibleProducts() {
  const query = state.query.trim().toLowerCase();

  const list = PRODUCTS.filter((p) => {
    const matchesCategory =
      state.category === "Todos" || p.category === state.category;
    const haystack = `${p.name} ${p.category} ${p.description}`.toLowerCase();
    return matchesCategory && (!query || haystack.includes(query));
  });

  switch (state.sort) {
    case "precio-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "precio-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "nombre":
      list.sort((a, b) => a.name.localeCompare(b.name, "es"));
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating);
      break;
    default:
      /* "destacados": respeta el orden del catálogo */
      break;
  }

  return list;
}

function productCard(product) {
  const badge = product.badge
    ? `<span class="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-stone-800 shadow-sm backdrop-blur">${product.badge}</span>`
    : "";

  const inCart = state.cart[product.id] || 0;

  return `
    <article class="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <button
        type="button"
        data-open="${product.id}"
        class="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-gradient-to-br ${product.gradient}"
        aria-label="Ver detalle de ${product.name}"
      >
        <span class="text-6xl drop-shadow-lg transition duration-500 group-hover:scale-110 sm:text-7xl">${product.emoji}</span>
        ${badge}
        <span class="absolute bottom-3 right-3 rounded-full bg-black/25 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">${product.volume}</span>
      </button>

      <div class="flex flex-1 flex-col gap-3 p-5">
        <div class="flex items-center justify-between gap-2">
          <span class="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-stone-600">${product.category}</span>
          <span class="flex items-center gap-1 text-xs font-medium text-stone-500">
            <span class="text-amber-500">★</span>${product.rating.toFixed(1)}
          </span>
        </div>

        <div>
          <h3 class="font-display text-lg font-semibold leading-tight text-stone-900">${product.name}</h3>
          <p class="mt-1 line-clamp-2 text-sm text-stone-500">${product.description}</p>
        </div>

        <div class="mt-auto flex items-end justify-between gap-3 pt-1">
          <div>
            <p class="text-[11px] uppercase tracking-wide text-stone-400">Precio</p>
            <p class="font-display text-xl font-bold text-stone-900">${money(product.price)}</p>
          </div>
          <button
            type="button"
            data-add="${product.id}"
            class="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-4 w-4" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14M5 12h14" />
            </svg>
            ${inCart ? `En carrito (${inCart})` : "Agregar"}
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderProducts() {
  const grid = $("#product-grid");
  const empty = $("#empty-state");
  const list = visibleProducts();

  grid.innerHTML = list.map(productCard).join("");
  empty.classList.toggle("hidden", list.length > 0);

  const label = list.length === 1 ? "producto" : "productos";
  $("#result-count").textContent = `${list.length} ${label}`;
}

/* ---------- filtros ---------- */

function renderCategories() {
  $("#category-filters").innerHTML = CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        data-category="${cat}"
        class="rounded-full border px-4 py-2 text-sm font-medium transition ${
          state.category === cat
            ? "border-stone-900 bg-stone-900 text-white shadow"
            : "border-stone-200 bg-white text-stone-600 hover:border-stone-400 hover:text-stone-900"
        }"
      >
        ${prettyCategory(cat)}
      </button>
    `,
  ).join("");
}

/* ---------- carrito ---------- */

function renderCart() {
  const items = Object.entries(state.cart);
  const list = $("#cart-items");
  const empty = $("#cart-empty");
  const footer = $("#cart-footer");

  $("#cart-count").textContent = cartCount();
  $("#cart-count").classList.toggle("hidden", cartCount() === 0);

  empty.classList.toggle("hidden", items.length > 0);
  footer.classList.toggle("hidden", items.length === 0);

  list.innerHTML = items
    .map(([id, qty]) => {
      const product = PRODUCTS.find((p) => p.id === id);
      if (!product) return "";
      return `
        <li class="flex gap-3 rounded-2xl border border-stone-100 bg-stone-50/60 p-3">
          <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${product.gradient} text-2xl">
            ${product.emoji}
          </div>
          <div class="flex min-w-0 flex-1 flex-col">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-stone-900">${product.name}</p>
                <p class="text-xs text-stone-500">${product.volume} · ${money(product.price)}</p>
              </div>
              <button type="button" data-remove="${product.id}" class="rounded-full p-1 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600" aria-label="Quitar ${product.name}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-4 w-4"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div class="mt-auto flex items-center justify-between pt-2">
              <div class="flex items-center gap-2 rounded-full border border-stone-200 bg-white p-0.5">
                <button type="button" data-dec="${product.id}" class="flex h-7 w-7 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100" aria-label="Restar uno">−</button>
                <span class="w-6 text-center text-sm font-semibold">${qty}</span>
                <button type="button" data-inc="${product.id}" class="flex h-7 w-7 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100" aria-label="Sumar uno">+</button>
              </div>
              <p class="text-sm font-bold text-stone-900">${money(product.price * qty)}</p>
            </div>
          </div>
        </li>
      `;
    })
    .join("");

  $("#cart-total").textContent = money(cartTotal());
}

function addToCart(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;

  state.cart[id] = Math.min((state.cart[id] || 0) + 1, 99);
  saveCart();
  renderCart();
  renderProducts();

  toast(`${product.name} agregado 🛒`);
  pulseCartButton();

  if (window.matchMedia("(min-width: 1024px)").matches) openCart();
}

function changeQty(id, delta) {
  const next = (state.cart[id] || 0) + delta;
  if (next <= 0) {
    delete state.cart[id];
  } else {
    state.cart[id] = Math.min(next, 99);
  }
  saveCart();
  renderCart();
  renderProducts();
}

function removeFromCart(id) {
  delete state.cart[id];
  saveCart();
  renderCart();
  renderProducts();
}

function clearCart() {
  state.cart = {};
  saveCart();
  renderCart();
  renderProducts();
  toast("Carrito vaciado");
}

/* ---------- paneles ---------- */

function lockScroll(lock) {
  document.body.classList.toggle("overflow-hidden", lock);
}

function openCart() {
  $("#cart-panel").classList.remove("translate-x-full");
  $("#cart-panel").setAttribute("aria-hidden", "false");
  $("#overlay").classList.remove("hidden");
  lockScroll(true);
  $("#close-cart").focus();
}

function closeCart() {
  $("#cart-panel").classList.add("translate-x-full");
  $("#cart-panel").setAttribute("aria-hidden", "true");
  $("#overlay").classList.add("hidden");
  lockScroll(false);
}

function openModal(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;

  $("#modal-content").innerHTML = `
    <div class="relative flex aspect-[16/9] items-center justify-center bg-gradient-to-br ${product.gradient}">
      <span class="text-7xl drop-shadow-lg">${product.emoji}</span>
      <span class="absolute bottom-4 right-4 rounded-full bg-black/25 px-3 py-1 text-sm font-medium text-white backdrop-blur">${product.volume}</span>
    </div>
    <div class="p-6 sm:p-8">
      <div class="flex flex-wrap items-center gap-2">
        <span class="rounded-full bg-stone-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-stone-600">${product.category}</span>
        ${product.badge ? `<span class="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-700">${product.badge}</span>` : ""}
        <span class="ml-auto flex items-center gap-1 text-sm font-medium text-stone-500"><span class="text-amber-500">★</span>${product.rating.toFixed(1)}</span>
      </div>
      <h2 class="mt-4 font-display text-3xl font-bold text-stone-900">${product.name}</h2>
      <p class="mt-2 text-stone-600">${product.description}</p>

      <div class="mt-6 flex items-end justify-between gap-4 border-t border-stone-100 pt-5">
        <div>
          <p class="text-xs uppercase tracking-wide text-stone-400">Precio</p>
          <p class="font-display text-3xl font-bold text-stone-900">${money(product.price)}</p>
        </div>
        <button type="button" data-add="${product.id}" class="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 active:scale-95">
          Agregar al carrito
        </button>
      </div>
    </div>
  `;

  $("#modal").classList.remove("hidden");
  $("#modal").classList.add("flex");
  $("#overlay").classList.remove("hidden");
  lockScroll(true);
  $("#close-modal").focus();
}

function closeModal() {
  $("#modal").classList.add("hidden");
  $("#modal").classList.remove("flex");
  if ($("#cart-panel").getAttribute("aria-hidden") === "true") {
    $("#overlay").classList.add("hidden");
    lockScroll(false);
  }
}

/* ---------- feedback ---------- */

let toastTimer;

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.remove("opacity-0", "translate-y-4");
  el.classList.add("opacity-100", "translate-y-0");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add("opacity-0", "translate-y-4");
    el.classList.remove("opacity-100", "translate-y-0");
  }, 2200);
}

function pulseCartButton() {
  const btn = $("#open-cart");
  btn.classList.add("ring-4", "ring-amber-300/70");
  setTimeout(() => btn.classList.remove("ring-4", "ring-amber-300/70"), 450);
}

/* ---------- eventos ---------- */

function bindEvents() {
  $("#category-filters").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.dataset.category;
    renderCategories();
    renderProducts();
  });

  $("#search").addEventListener("input", (event) => {
    state.query = event.target.value;
    renderProducts();
  });

  $("#sort").addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderProducts();
  });

  document.addEventListener("click", (event) => {
    const open = event.target.closest("[data-open]");
    if (open) return openModal(open.dataset.open);

    const add = event.target.closest("[data-add]");
    if (add) {
      if (add.closest("#modal")) closeModal();
      return addToCart(add.dataset.add);
    }

    const inc = event.target.closest("[data-inc]");
    if (inc) return changeQty(inc.dataset.inc, 1);

    const dec = event.target.closest("[data-dec]");
    if (dec) return changeQty(dec.dataset.dec, -1);

    const remove = event.target.closest("[data-remove]");
    if (remove) return removeFromCart(remove.dataset.remove);
  });

  $("#open-cart").addEventListener("click", openCart);
  $("#close-cart").addEventListener("click", closeCart);
  $("#close-modal").addEventListener("click", closeModal);
  $("#overlay").addEventListener("click", () => {
    closeModal();
    closeCart();
  });

  $("#clear-cart").addEventListener("click", clearCart);

  $("#checkout").addEventListener("click", () => {
    if (cartCount() === 0) return;
    toast("¡Gracias! Pedido simulado por " + money(cartTotal()));
    clearCart();
    closeCart();
  });

  $("#reset-filters").addEventListener("click", () => {
    state.category = "Todos";
    state.query = "";
    $("#search").value = "";
    renderCategories();
    renderProducts();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeModal();
    closeCart();
  });
}

/* ---------- arranque ---------- */

document.addEventListener("DOMContentLoaded", () => {
  renderCategories();
  renderProducts();
  renderCart();
  bindEvents();
  $("#year").textContent = new Date().getFullYear();
});
