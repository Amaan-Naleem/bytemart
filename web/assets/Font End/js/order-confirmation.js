/* ==========================================================================
   BYTEMART — order confirmation
   ========================================================================== */

document.addEventListener("DOMContentLoaded", loadOrder);

async function loadOrder() {
  const orderId = new URLSearchParams(location.search).get("orderId");
  if (!orderId || !/^\d+$/.test(orderId)) {
    document.getElementById("confirmTitle").textContent = "No order to show";
    document.getElementById("confirmRef").textContent =
      "Open this page from a completed checkout, or check your account for past orders.";
    return;
  }

  document.getElementById("confirmRef").textContent =
    "Reference BM-" + String(orderId).padStart(5, "0");

  try {
    const res = await fetch("LoadOrders?orderId=" + encodeURIComponent(orderId));
    const json = await res.json();

    if (!json.status) {
      document.getElementById("confirmItems").innerHTML =
        `<p class="muted small">${escapeHTML(json.message || "Could not load this order.")}</p>`;
      return;
    }

    const o = json.order;
    document.getElementById("confirmItems").innerHTML = (json.itemList || []).map((i) =>
      `<div class="sum-row"><span>${escapeHTML(i.product.name)} × ${i.qty}</span><span>${formatPrice(i.unitPrice * i.qty)}</span></div>`
    ).join("") + `<div style="border-bottom:1px solid var(--rule);margin-block:var(--s-3)"></div>`;

    document.getElementById("cSubtotal").textContent = formatPrice(o.subtotal);
    document.getElementById("cShipping").textContent = o.shippingFee === 0 ? "Free" : formatPrice(o.shippingFee);
    document.getElementById("cTotal").textContent = formatPrice(o.total);

    const a = o.address;
    document.getElementById("confirmAddress").textContent = a
      ? `Going to ${a.fullName}, ${a.line1}${a.line2 ? ", " + a.line2 : ""}, ${a.city} ${a.postalCode}. We will call ${a.phone} before delivery.`
      : "";

    document.getElementById("confirmPayment").textContent =
      `Paying by ${o.paymentMethod} — currently ${o.paymentStatus.toLowerCase()}. Order status: ${o.orderStatus.toLowerCase()}.`;
  } catch (e) {
    document.getElementById("confirmItems").innerHTML =
      `<p class="muted small">Could not load this order.</p>`;
  }
}
