/* ==========================================================================
   BYTEMART — shared behaviour (cards, cart, theme, toast, nav)
   Loaded on every storefront page.
   ========================================================================== */

const BM_FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
    '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4353ff"/>' +
    '<stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>' +
    '<ellipse cx="200" cy="236" rx="120" ry="9" fill="#0d1324" opacity=".08"/>' +
    '<rect x="112" y="70" width="176" height="114" rx="9" fill="#1a2442"/>' +
    '<rect x="120" y="78" width="160" height="98" rx="4" fill="url(#s)" opacity=".9"/>' +
    '<path d="M120 150c34-24 62-4 96-28s46-16 64-24v78H120z" fill="#fff" opacity=".14"/>' +
    '<path d="M150 104h22l8 8h24M250 96h-18l-6 6h-10" fill="none" stroke="#ffd29c" stroke-width="2" opacity=".8"/>' +
    '<path d="M86 190h228l-16 24H102z" fill="#26324f"/>' +
    '<rect x="178" y="196" width="44" height="5" rx="2.5" fill="#3a4870"/>' +
    "</svg>"
  );

const BM_HEART_PATH =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

/* Kept under the old name so existing page scripts keep working. */
const OFQ_FALLBACK_IMG = BM_FALLBACK_IMG;
const OFQ_HEART_PATH = BM_HEART_PATH;

function escapeHTML(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function formatPrice(value) {
  const n = Number(value) || 0;
  return "Rs. " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ── Product images ──
   Served by the ProductImage servlet, which reads both the deployed folder and
   web/product-images, so new uploads show without a rebuild. If the servlet is
   unreachable, the static file is tried next, then the neutral placeholder. */
const BM_VIEW_FILES = {
  front: ["Front View.png"],
  back: ["Back View.png"],
  side: ["Side View.png", "Folded View.png"],
};

function productImage(id, view = "front") {
  return `ProductImage?id=${Number(id)}&view=${encodeURIComponent(view)}`;
}

function productImageCandidates(id, view = "front") {
  const files = BM_VIEW_FILES[view] || BM_VIEW_FILES.front;
  return [productImage(id, view)].concat(
    files.map((f) => `product-images/${Number(id)}/${encodeURIComponent(f)}`)
  );
}

/* Attributes for an <img> that walks the candidate list on error.
   onFail: "placeholder" (default), "hide" or "remove-thumb". */
function productImgAttrs(id, view = "front", onFail = "placeholder") {
  return `src="${productImage(id, view)}" data-pid="${Number(id)}" data-view="${view}" ` +
         `data-fail="${onFail}" onerror="bmImgError(this)"`;
}

function bmImgError(img) {
  const id = img.dataset.pid;
  const step = (parseInt(img.dataset.step, 10) || 0) + 1;
  img.dataset.step = step;
  const list = id ? productImageCandidates(id, img.dataset.view || "front") : [];
  if (step < list.length) { img.src = list[step]; return; }

  img.onerror = null;
  const fail = img.dataset.fail || "placeholder";
  if (fail === "hide") img.style.visibility = "hidden";
  else if (fail === "remove-thumb") { const t = img.closest(".thumb"); if (t) t.remove(); }
  else { img.src = BM_FALLBACK_IMG; img.classList.add("is-fallback"); }
}

/* Point an existing <img> at a product, resetting the fallback chain. */
function setProductImage(img, id, view = "front", onFail = "placeholder") {
  if (!img) return;
  img.dataset.pid = Number(id);
  img.dataset.view = view;
  img.dataset.fail = onFail;
  img.dataset.step = 0;
  img.classList.remove("is-fallback");
  img.style.visibility = "visible";
  img.onerror = () => bmImgError(img);
  img.src = productImage(id, view);
}

/* ── Stock badge from the product's qty column ── */
function stockState(qty) {
  const n = parseInt(qty, 10);
  if (!Number.isFinite(n) || n <= 0) return { cls: "stock--out", label: "Out of stock" };
  if (n <= 5) return { cls: "stock--low", label: `Only ${n} left` };
  return { cls: "stock--in", label: "In stock" };
}

/* ── The spec strip: a product's defining numbers, stamped like a part mark.
      Built from whatever the row actually carries, so it never shows blanks. ── */
function specStrip(product) {
  const bits = [];
  if (product.model && product.model.name) bits.push(product.model.name);
  if (product.size && product.size.name) bits.push(product.size.name);
  if (product.condition && product.condition.name) bits.push(product.condition.name);
  if (!bits.length) return "";
  return `<div class="spec-strip">${bits.map((b) => `<span>${escapeHTML(b)}</span>`).join("")}</div>`;
}

function productCardHTML(product) {
  const id = Number(product.id);
  const brand = product.brand ? product.brand.name : (product.category ? product.category.name : "");
  const stock = stockState(product.qty);
  const soldOut = stock.cls === "stock--out";

  return `
    <article class="card">
      <div class="card__media">
        <img ${productImgAttrs(id)} alt="${escapeHTML(product.name)}" loading="lazy" decoding="async" />
        <img class="card__img-alt" data-alt-pid="${id}" alt="" aria-hidden="true" decoding="async" />
        ${soldOut ? '<span class="card__flag card__flag--sale">Sold out</span>' : ""}
        <a class="card__quick" href="single-product.html?id=${id}">View details</a>
        <button class="card__fav" data-product-id="${id}" onclick="toggleFav(this, event, ${id})"
                aria-label="Save ${escapeHTML(product.name)} to wishlist">
          <svg viewBox="0 0 24 24"><path d="${BM_HEART_PATH}"/></svg>
        </button>
      </div>
      <div class="card__body">
        <p class="card__brand">${escapeHTML(brand)}</p>
        <h3 class="card__name"><a href="single-product.html?id=${id}">${escapeHTML(product.name)}</a></h3>
        ${specStrip(product)}
        <span class="stock ${stock.cls}">${stock.label}</span>
        <div class="card__foot">
          <span class="price">${formatPrice(product.price)}</span>
          <div class="card__actions">
            <button class="btn btn--primary" ${soldOut ? "disabled" : ""}
                    onclick="addProductToCart(${id}, this)">Add</button>
          </div>
        </div>
      </div>
    </article>`;
}

/* ── Cart data ── */
async function fetchCartItems() {
  const response = await fetch("LoadCartItems");
  if (!response.ok) throw new Error("Cart request failed");
  const json = await response.json();
  return json.status ? (json.cartItem || []) : [];
}

function cartQty(item) {
  return parseInt(item.qty, 10) || 0;
}

function setCartBadge(count) {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;
  badge.textContent = count;
  badge.hidden = count <= 0;
}

async function refreshCartCount() {
  try {
    const items = await fetchCartItems();
    setCartBadge(items.reduce((sum, item) => sum + cartQty(item), 0));
  } catch (e) {
    setCartBadge(0);
  }
}

async function addProductToCart(productId, btn, qty = 1) {
  const label = btn ? btn.textContent : "";
  if (btn) btn.disabled = true;
  try {
    const response = await fetch(`AddToCart?prId=${productId}&qty=${qty}`);
    const json = response.ok ? await response.json() : { status: false };
    if (json.status) {
      showToast(json.message || "Added to cart");
      await refreshCartCount();
      if (btn) {
        btn.textContent = "Added";
        setTimeout(() => { btn.textContent = label; }, 1600);
      }
    } else {
      showToast(json.message || "Could not add that to your cart.");
    }
  } catch (e) {
    showToast("Could not add that to your cart.");
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* ── Wishlist ── */
async function toggleFav(btn, event, productId) {
  if (event) event.stopPropagation();
  const id = productId !== undefined ? productId : btn.dataset.productId;
  if (!id) return;
  try {
    const res = await fetch("ToggleWishlist?prId=" + id);
    const json = await res.json();
    if (json.status) btn.classList.toggle("is-active", !!json.inWishlist);
    showToast(json.message || "");
  } catch (e) {
    showToast("Could not update your wishlist.");
  }
}

/* ── Cart preview (drops from the bag icon) ── */
function renderCartPreview(items) {
  const body = document.getElementById("cpBody");
  const countEl = document.getElementById("cpCount");
  const totalEl = document.getElementById("cpTotal");
  if (!body) return;

  if (!items.length) {
    body.innerHTML = `<p class="cart-pop__empty">Your cart is empty.</p>`;
    if (countEl) countEl.textContent = "0 items";
    if (totalEl) totalEl.textContent = formatPrice(0);
    setCartBadge(0);
    return;
  }

  let total = 0;
  let count = 0;
  body.innerHTML = items.map((item) => {
    const p = item.product;
    const qty = cartQty(item);
    const line = (Number(p.price) || 0) * qty;
    total += line;
    count += qty;
    return `
      <div class="cart-pop__row">
        <img ${productImgAttrs(p.id)} alt="" />
        <div>
          <b>${escapeHTML(p.name)}</b>
          <span>${qty} × ${formatPrice(p.price)}</span>
        </div>
        <span class="mono xs">${formatPrice(line)}</span>
      </div>`;
  }).join("");

  if (countEl) countEl.textContent = `${count} ${count === 1 ? "item" : "items"}`;
  if (totalEl) totalEl.textContent = formatPrice(total);
  setCartBadge(count);
}

function setCartPreviewOpen(open) {
  const panel = document.getElementById("cartPreview");
  const trigger = document.getElementById("cartBtn");
  if (!panel) return;
  panel.classList.toggle("open", open);
  if (trigger) trigger.setAttribute("aria-expanded", String(open));
}

async function toggleCartPreview(event) {
  if (event) event.stopPropagation();
  const panel = document.getElementById("cartPreview");
  if (!panel) return;
  if (panel.classList.contains("open")) { setCartPreviewOpen(false); return; }
  setCartPreviewOpen(true);
  document.getElementById("cpBody").innerHTML = `<p class="cart-pop__empty">Loading…</p>`;
  try {
    renderCartPreview(await fetchCartItems());
  } catch (e) {
    document.getElementById("cpBody").innerHTML = `<p class="cart-pop__empty">Could not load your cart.</p>`;
  }
}

/* ── Theme ── */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const moon = document.getElementById("themeIconMoon");
  const sun = document.getElementById("themeIconSun");
  if (moon) moon.style.display = theme === "dark" ? "none" : "block";
  if (sun) sun.style.display = theme === "dark" ? "block" : "none";
}

function toggleTheme() {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  try { localStorage.setItem("bytemart-theme", next); } catch (e) { /* private mode */ }
  applyTheme(next);
}

(function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem("bytemart-theme"); } catch (e) { /* private mode */ }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));
})();

/* ── Toast ── */
let bmToastTimer;
function showToast(message) {
  if (!message) return;
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(bmToastTimer);
  bmToastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ── Mobile nav ── */
function toggleNav() {
  const links = document.getElementById("navLinks");
  if (links) links.classList.toggle("open");
}

/* ── Card hover: load the back view only when someone hovers, and only if
      the product has a real photo. Missing photos simply keep the front. ── */
document.addEventListener("pointerover", (e) => {
  const card = e.target.closest && e.target.closest(".card");
  if (!card) return;
  const alt = card.querySelector(".card__img-alt[data-alt-pid]");
  if (!alt || alt.dataset.tried) return;
  alt.dataset.tried = "1";
  const front = card.querySelector(".card__media img:not(.card__img-alt)");
  if (front && front.classList.contains("is-fallback")) return;
  const urls = productImageCandidates(alt.dataset.altPid, "back");
  let i = 0;
  alt.onload = () => alt.classList.add("is-ready");
  alt.onerror = () => { if (++i < urls.length) alt.src = urls[i]; else alt.remove(); };
  alt.src = urls[0];
});

/* ── Header shadow once the page scrolls (every page) ── */
window.addEventListener("scroll", () => {
  const nav = document.querySelector(".site-nav");
  if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8);
}, { passive: true });

/* ── Wiring ── */
document.addEventListener("click", (e) => {
  if (!e.target.closest("#cartWrap")) setCartPreviewOpen(false);
});
document.addEventListener("DOMContentLoaded", refreshCartCount);