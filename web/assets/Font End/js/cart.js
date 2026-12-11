/* ==========================================================================
   BYTEMART — cart page
   ========================================================================== */

const FREE_DELIVERY_OVER = 50000;
const DELIVERY_FEE = 850;

document.addEventListener("DOMContentLoaded", () => {
  loadCart();
  document.getElementById("clearCart").addEventListener("click", emptyCart);
});

async function loadCart() {
  try {
    const items = await fetchCartItems();
    renderCart(items);
  } catch (e) {
    document.getElementById("lines").innerHTML =
      `<p class="muted small" style="padding-block:var(--s-5)">Could not load your cart. Please refresh.</p>`;
  }
}

function renderCart(items) {
  const layout = document.getElementById("cartLayout");
  const empty = document.getElementById("cartEmpty");
  const lines = document.getElementById("lines");

  if (!items.length) {
    layout.hidden = true;
    empty.hidden = false;
    document.getElementById("cartSub").textContent = "Nothing saved yet.";
    setCartBadge(0);
    return;
  }

  layout.hidden = false;
  empty.hidden = true;

  let subtotal = 0;
  let count = 0;

  lines.innerHTML = items.map((item) => {
    const p = item.product;
    const qty = cartQty(item);
    const stockMax = parseInt(p.qty, 10) || 0;
    const lineTotal = (Number(p.price) || 0) * qty;
    subtotal += lineTotal;
    count += qty;

    const bits = [];
    if (p.brand) bits.push(p.brand.name);
    if (p.size) bits.push(p.size.name);
    if (p.condition) bits.push(p.condition.name);

    return `
      <div class="line-item" data-cart-id="${item.id}">
        <div class="line-item__media">
          <img ${productImgAttrs(p.id)} alt="" />
        </div>
        <div>
          <p class="line-item__name"><a href="single-product.html?id=${p.id}">${escapeHTML(p.name)}</a></p>
          <div class="spec-strip">${bits.map((b) => `<span>${escapeHTML(b)}</span>`).join("")}</div>
          <div class="line-item__controls">
            <div class="qty">
              <button type="button" data-step="-1" ${qty <= 1 ? "disabled" : ""} aria-label="Reduce quantity">−</button>
              <output>${qty}</output>
              <button type="button" data-step="1" ${qty >= stockMax ? "disabled" : ""} aria-label="Increase quantity">+</button>
            </div>
            <button class="btn btn--quiet xs" data-remove>Remove</button>
          </div>
          ${qty >= stockMax && stockMax > 0
            ? `<p class="xs" style="color:var(--warn);margin-top:var(--s-2)">That is all we have in stock.</p>` : ""}
        </div>
        <div class="line-item__right">
          <span class="price">${formatPrice(lineTotal)}</span>
          <span class="line-item__unit">${formatPrice(p.price)} each</span>
        </div>
      </div>`;
  }).join("");

  document.getElementById("cartSub").textContent =
    `${count} ${count === 1 ? "item" : "items"} ready to check out.`;

  renderTotals(subtotal);
  setCartBadge(count);
  wireLineButtons();
}

function renderTotals(subtotal) {
  const shipping = subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  document.getElementById("sumSubtotal").textContent = formatPrice(subtotal);
  document.getElementById("sumShipping").textContent = shipping === 0 ? "Free" : formatPrice(shipping);
  document.getElementById("sumTotal").textContent = formatPrice(subtotal + shipping);

  const remaining = FREE_DELIVERY_OVER - subtotal;
  const text = document.getElementById("shipMeterText");
  const fill = document.getElementById("shipMeterFill");
  if (remaining > 0) {
    text.textContent = `Add ${formatPrice(remaining)} more for free delivery.`;
    fill.style.width = Math.min(100, (subtotal / FREE_DELIVERY_OVER) * 100) + "%";
  } else {
    text.textContent = "This order qualifies for free delivery.";
    fill.style.width = "100%";
  }
}

function wireLineButtons() {
  document.querySelectorAll(".line-item").forEach((row) => {
    const cartId = row.dataset.cartId;

    row.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        await post(`UpdateCartQty?cartId=${cartId}&step=${btn.dataset.step}`);
        loadCart();
      });
    });

    const remove = row.querySelector("[data-remove]");
    remove.addEventListener("click", async () => {
      remove.disabled = true;
      await post(`RemoveFromCart?cartId=${cartId}`);
      loadCart();
    });
  });
}

async function emptyCart() {
  const rows = document.querySelectorAll(".line-item");
  if (!rows.length) return;
  for (const row of rows) {
    await post(`RemoveFromCart?cartId=${row.dataset.cartId}`);
  }
  showToast("Cart emptied.");
  loadCart();
}

async function post(url) {
  try {
    const res = await fetch(url);
    const json = await res.json();
    if (!json.status && json.message) showToast(json.message);
    return json;
  } catch (e) {
    showToast("That did not go through. Please try again.");
    return { status: false };
  }
}