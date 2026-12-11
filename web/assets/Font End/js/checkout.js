/* ==========================================================================
   BYTEMART — checkout
   ========================================================================== */

const FREE_DELIVERY_OVER = 50000;
const DELIVERY_FEE = 850;

let selectedAddressId = null;

document.addEventListener("DOMContentLoaded", () => {
  loadSummary();
  loadAddresses();
  wireAddressForm();
  wirePayment();
  document.getElementById("placeOrder").addEventListener("click", placeOrder);
});

/* ── Summary ── */
async function loadSummary() {
  const host = document.getElementById("summaryLines");
  try {
    const items = await fetchCartItems();

    if (!items.length) {
      host.innerHTML = `<p class="muted small">Your cart is empty.</p>`;
      document.getElementById("placeOrder").disabled = true;
      return;
    }

    let subtotal = 0;
    host.innerHTML = items.map((item) => {
      const qty = cartQty(item);
      const line = (Number(item.product.price) || 0) * qty;
      subtotal += line;
      return `<div class="sum-row"><span>${escapeHTML(item.product.name)} × ${qty}</span><span>${formatPrice(line)}</span></div>`;
    }).join("") + `<div style="border-bottom:1px solid var(--rule);margin-block:var(--s-3)"></div>`;

    const shipping = subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
    document.getElementById("sumSubtotal").textContent = formatPrice(subtotal);
    document.getElementById("sumShipping").textContent = shipping === 0 ? "Free" : formatPrice(shipping);
    document.getElementById("sumTotal").textContent = formatPrice(subtotal + shipping);
  } catch (e) {
    host.innerHTML = `<p class="muted small">Could not load your cart.</p>`;
  }
}

/* ── Addresses ── */
async function loadAddresses() {
  const host = document.getElementById("addressList");
  try {
    const res = await fetch("LoadAddresses");
    const json = await res.json();

    if (!json.status) {
      host.innerHTML = `<p class="muted small">${escapeHTML(json.message || "Sign in to continue.")}
        <a href="signIn.html" style="color:var(--signal)">Sign in</a></p>`;
      document.getElementById("placeOrder").disabled = true;
      return;
    }

    const list = json.addressList || [];
    if (!list.length) {
      host.innerHTML = `<p class="muted small">No saved addresses yet — add one below.</p>`;
      showAddressForm(true);
      return;
    }

    host.innerHTML = list.map((a, i) => `
      <label class="addr ${i === 0 ? "is-on" : ""}">
        <input type="radio" name="addr" value="${a.id}" ${i === 0 ? "checked" : ""} />
        <span>
          <b>${escapeHTML(a.fullName)}${a.isDefault ? '<span class="addr__default">Default</span>' : ""}</b>
          <span>${escapeHTML(a.line1)}${a.line2 ? ", " + escapeHTML(a.line2) : ""}</span>
          <span>${escapeHTML(a.city)} ${escapeHTML(a.postalCode)}</span>
          <span>${escapeHTML(a.phone)}</span>
        </span>
      </label>`).join("");

    selectedAddressId = list[0].id;

    host.querySelectorAll("input[name=addr]").forEach((input) => {
      input.addEventListener("change", () => {
        selectedAddressId = input.value;
        host.querySelectorAll(".addr").forEach((el) =>
          el.classList.toggle("is-on", el.contains(input)));
      });
    });
  } catch (e) {
    host.innerHTML = `<p class="muted small">Could not load your addresses.</p>`;
  }
}

function showAddressForm(show) {
  document.getElementById("addrForm").hidden = !show;
  document.getElementById("showAddrForm").hidden = show;
}

function wireAddressForm() {
  document.getElementById("showAddrForm").addEventListener("click", () => showAddressForm(true));
  document.getElementById("cancelAddr").addEventListener("click", () => showAddressForm(false));

  document.getElementById("addrForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = new URLSearchParams({
      fullName: val("afName"), phone: val("afPhone"), line1: val("afLine1"),
      line2: val("afLine2"), city: val("afCity"), postalCode: val("afPost"),
      isDefault: document.getElementById("afDefault").checked ? "true" : "false",
    });
    try {
      const res = await fetch("AddAddress", { method: "POST", body });
      const json = await res.json();
      showToast(json.message || "");
      if (json.status) {
        e.target.reset();
        showAddressForm(false);
        loadAddresses();
      }
    } catch (err) {
      showToast("Could not save that address.");
    }
  });
}

function val(id) { return document.getElementById(id).value.trim(); }

/* ── Payment ── */
function wirePayment() {
  document.querySelectorAll(".pay input").forEach((input) => {
    input.addEventListener("change", () => {
      document.querySelectorAll(".pay").forEach((el) => el.classList.toggle("is-on", el.contains(input)));
    });
  });
}

/* ── Place the order ── */
async function placeOrder() {
  if (!selectedAddressId) { showToast("Choose a delivery address first."); return; }

  const method = document.querySelector(".pay input:checked").value;
  const btn = document.getElementById("placeOrder");
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Placing order…";

  try {
    const body = new URLSearchParams({ addressId: selectedAddressId, paymentMethod: method });
    const res = await fetch("PlaceOrder", { method: "POST", body });
    const json = await res.json();

    if (json.status) {
      location.href = "order-confirmation.html?orderId=" + json.orderId;
    } else {
      showToast(json.message || "Could not place your order.");
      btn.disabled = false;
      btn.textContent = label;
    }
  } catch (e) {
    showToast("Could not place your order. Nothing was charged.");
    btn.disabled = false;
    btn.textContent = label;
  }
}
