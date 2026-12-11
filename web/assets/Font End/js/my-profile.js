/* ==========================================================================
   BYTEMART — account page
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  wireTabs();
  loadAccount();
  loadOrders();
  loadWishlist();
  loadAddresses();
});

function wireTabs() {
  const nav = document.getElementById("accountNav");
  nav.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    nav.querySelectorAll("button").forEach((b) => b.classList.toggle("is-on", b === btn));
    document.querySelectorAll(".tab").forEach((t) =>
      t.classList.toggle("is-on", t.id === "tab-" + btn.dataset.tab));
  });

  // Deep links such as my-profile.html#wishlist open that tab directly.
  const hash = location.hash.replace("#", "");
  if (hash) {
    const btn = nav.querySelector(`[data-tab="${hash}"]`);
    if (btn) btn.click();
  }
}

async function loadAccount() {
  try {
    const res = await fetch("MyAccount");
    const json = await res.json();

    if (json.status === false) {
      document.getElementById("accountName").textContent = "Sign in to see your account";
      document.getElementById("accountMeta").innerHTML =
        `<a href="signIn.html" style="color:var(--signal)">Sign in</a> to view your orders, wishlist and addresses.`;
      return;
    }

    document.getElementById("accountName").textContent = json.fullname || "Your account";
    document.getElementById("accountMeta").textContent =
      `${json.email || ""}${json.since ? " · member since " + json.since : ""}`;

    const name = document.getElementById("dfName");
    const email = document.getElementById("dfEmail");
    if (name) name.value = json.fullname || "";
    if (email) email.value = json.email || "";
  } catch (e) {
    document.getElementById("accountMeta").textContent = "Could not load your details.";
  }
}

/* ── Orders ── */
async function loadOrders() {
  const host = document.getElementById("ordersList");
  try {
    const res = await fetch("LoadOrders");
    const json = await res.json();

    if (!json.status) {
      host.innerHTML = `<p class="muted small">${escapeHTML(json.message || "Sign in to see your orders.")}</p>`;
      return;
    }

    const list = json.orderList || [];
    if (!list.length) {
      host.innerHTML = `
        <div class="empty">
          <h3>No orders yet</h3>
          <p>When you buy something it will appear here with its delivery status.</p>
          <a class="btn btn--primary" href="product.html" style="margin-top:var(--s-5)">Browse the catalogue</a>
        </div>`;
      return;
    }

    host.innerHTML = list.map((o) => {
      const date = o.createdAt
        ? new Date(o.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
        : "";
      const status = (o.orderStatus || "").toLowerCase();
      return `
        <div class="order-row">
          <div>
            <p class="order-row__ref">BM-${String(o.id).padStart(5, "0")}</p>
            <p class="order-row__meta">${date} · ${escapeHTML(o.paymentMethod || "")} · ${escapeHTML(o.paymentStatus || "")}</p>
          </div>
          <div class="order-row__right">
            <span class="price">${formatPrice(o.total)}</span>
            <span class="pill pill--${status}">${escapeHTML(o.orderStatus || "")}</span>
          </div>
        </div>`;
    }).join("");
  } catch (e) {
    host.innerHTML = `<p class="muted small">Could not load your orders.</p>`;
  }
}

/* ── Wishlist ── */
async function loadWishlist() {
  const grid = document.getElementById("wishlistGrid");
  const empty = document.getElementById("wishlistEmpty");
  try {
    const res = await fetch("LoadWishlist");
    const json = await res.json();

    if (!json.status || !(json.wishlist || []).length) {
      grid.innerHTML = "";
      empty.innerHTML = `
        <div class="empty">
          <h3>Nothing saved yet</h3>
          <p>Tap the heart on any product to keep it here for later.</p>
        </div>`;
      return;
    }

    empty.innerHTML = "";
    grid.innerHTML = json.wishlist.map((w) => productCardHTML(w.product)).join("");
  } catch (e) {
    empty.innerHTML = `<p class="muted small">Could not load your wishlist.</p>`;
  }
}

/* ── Addresses ── */
async function loadAddresses() {
  const host = document.getElementById("addrCards");
  try {
    const res = await fetch("LoadAddresses");
    const json = await res.json();

    if (!json.status || !(json.addressList || []).length) {
      host.innerHTML = `<p class="muted small">No addresses saved yet.</p>`;
      return;
    }

    host.innerHTML = json.addressList.map((a) => `
      <div class="addr-card">
        <b>${escapeHTML(a.fullName)}${a.isDefault ? ' <span class="pill">Default</span>' : ""}</b>
        <span>${escapeHTML(a.line1)}${a.line2 ? ", " + escapeHTML(a.line2) : ""}</span>
        <span>${escapeHTML(a.city)} ${escapeHTML(a.postalCode)}</span>
        <span>${escapeHTML(a.phone)}</span>
      </div>`).join("");
  } catch (e) {
    host.innerHTML = `<p class="muted small">Could not load your addresses.</p>`;
  }
}
