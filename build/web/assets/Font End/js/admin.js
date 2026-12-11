/* ==========================================================================
   BYTEMART — staff panel
   Every figure and row here is read from the database at load time.
   ========================================================================== */

let lookups = null;     // categories, brands, models, …
let allProducts = [];

const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const VIEW_TITLES = {
  dashboard: "Dashboard", add: "Add product", products: "Products",
  stock: "Low stock", orders: "Orders", customers: "Customers",
};

document.addEventListener("DOMContentLoaded", () => {
  wireNav();
  wireAddForm();
  loadLookups();
  loadStats();
  loadOrders();
});

/* ── Navigation ── */
function wireNav() {
  const nav = document.getElementById("sideNav");
  nav.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const view = btn.dataset.view;

    nav.querySelectorAll("button").forEach((b) => b.classList.toggle("is-on", b === btn));
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("is-on", v.id === "view-" + view));
    document.getElementById("viewTitle").textContent = VIEW_TITLES[view] || view;

    if (view === "products" || view === "stock") loadProducts();
    if (view === "customers") loadCustomers();
    if (view === "orders") loadOrders();
    if (view === "dashboard") loadStats();
  });
}

/* ── Dashboard ── */
async function loadStats() {
  try {
    const res = await fetch("AdminOrders?view=stats");
    const json = await res.json();
    if (!json.status) { json.auth === false ? requireSignIn(json.message) : showToast(json.message); return; }

    document.getElementById("statTiles").innerHTML = `
      <div class="stat"><dt>Products listed</dt><dd>${json.products}</dd></div>
      <div class="stat"><dt>Orders placed</dt><dd>${json.orders}</dd></div>
      <div class="stat"><dt>Awaiting action</dt><dd>${json.pendingOrders}</dd></div>
      <div class="stat"><dt>Customers</dt><dd>${json.customers}</dd></div>
      <div class="stat"><dt>Revenue</dt><dd>${formatPrice(json.revenue)}</dd></div>
      <div class="stat"><dt>Low stock lines</dt><dd>${(json.lowStock || []).length}</dd></div>`;

    document.getElementById("stockRows").innerHTML = (json.lowStock || []).length
      ? json.lowStock.map((p) => `
          <tr>
            <td class="wrap">${escapeHTML(p.name)}</td>
            <td class="num" style="color:${p.qty === 0 ? "var(--alert)" : "var(--warn)"}">${p.qty}</td>
            <td><a class="btn btn--quiet xs" href="single-product.html?id=${p.id}" target="_blank">View listing</a></td>
          </tr>`).join("")
      : `<tr><td colspan="3" class="muted">Nothing is running low.</td></tr>`;
  } catch (e) {
    showToast("Could not load the dashboard.");
  }
}

function requireSignIn(message) {
  document.querySelector(".admin-body").innerHTML = `
    <div class="empty" style="margin-top:var(--s-7)">
      <h3>Staff sign in required</h3>
      <p>${escapeHTML(message || "Sign in with a staff account to use this panel.")}</p>
      <a class="btn btn--primary" href="admin-signin.html" style="margin-top:var(--s-5)">Go to staff sign in</a>
    </div>`;
}

/* ── Orders ── */
async function loadOrders() {
  try {
    const res = await fetch("AdminOrders");
    const json = await res.json();
    if (!json.status) return;

    const list = json.orderList || [];
    const rows = list.map((o) => {
      const date = o.createdAt
        ? new Date(o.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
        : "";
      const options = ORDER_STATUSES
        .map((st) => `<option value="${st}" ${st === o.orderStatus ? "selected" : ""}>${st}</option>`).join("");
      return `
        <tr>
          <td class="num">BM-${String(o.id).padStart(5, "0")}</td>
          <td class="wrap">${escapeHTML(o.customer)}<br/><span class="xs muted">${escapeHTML(o.email || "")}</span></td>
          <td>${date}</td>
          <td class="num">${o.itemCount}</td>
          <td class="num">${formatPrice(o.total)}</td>
          <td>${escapeHTML(o.paymentMethod)}<br/><span class="xs muted">${escapeHTML(o.paymentStatus)}</span></td>
          <td><select class="field" onchange="setOrderStatus(${o.id}, this.value)">${options}</select></td>
        </tr>`;
    });

    document.getElementById("orderRows").innerHTML = rows.length
      ? rows.join("")
      : `<tr><td colspan="7" class="muted">No orders yet.</td></tr>`;

    document.getElementById("recentOrders").innerHTML = list.length
      ? list.slice(0, 6).map((o) => `
          <tr>
            <td class="num">BM-${String(o.id).padStart(5, "0")}</td>
            <td class="wrap">${escapeHTML(o.customer)}</td>
            <td class="num">${o.itemCount}</td>
            <td class="num">${formatPrice(o.total)}</td>
            <td>${escapeHTML(o.orderStatus)}</td>
          </tr>`).join("")
      : `<tr><td colspan="5" class="muted">No orders yet.</td></tr>`;
  } catch (e) {
    showToast("Could not load orders.");
  }
}

async function setOrderStatus(orderId, status) {
  try {
    const body = new URLSearchParams({ orderId, status });
    const res = await fetch("AdminOrders", { method: "POST", body });
    const json = await res.json();
    showToast(json.message || "");
    if (!json.status) loadOrders();
    else loadStats();
  } catch (e) {
    showToast("Could not update that order.");
    loadOrders();
  }
}

/* ── Customers ── */
async function loadCustomers() {
  try {
    const res = await fetch("AdminOrders?view=customers");
    const json = await res.json();
    if (!json.status) return;

    const list = json.customerList || [];
    document.getElementById("customerRows").innerHTML = list.length
      ? list.map((c) => `
          <tr>
            <td class="wrap">${escapeHTML(c.fullName)}</td>
            <td class="wrap">${escapeHTML(c.email)}</td>
            <td class="num">${c.orderCount}</td>
            <td class="num">${formatPrice(c.spend)}</td>
          </tr>`).join("")
      : `<tr><td colspan="4" class="muted">No customers registered yet.</td></tr>`;
  } catch (e) {
    showToast("Could not load customers.");
  }
}

/* ── Products ── */
async function loadProducts() {
  try {
    const res = await fetch("LoadData");
    const json = await res.json();
    allProducts = json.productList || [];
    renderProducts(allProducts);
  } catch (e) {
    showToast("Could not load the catalogue.");
  }
}

function renderProducts(list) {
  document.getElementById("productRows").innerHTML = list.length
    ? list.map((p) => {
        const stock = parseInt(p.qty, 10) || 0;
        const colour = stock === 0 ? "var(--alert)" : stock <= 5 ? "var(--warn)" : "inherit";
        return `
          <tr>
            <td><img class="thumb-cell" ${productImgAttrs(p.id)} alt="" /></td>
            <td class="wrap"><a href="single-product.html?id=${p.id}" target="_blank">${escapeHTML(p.name)}</a></td>
            <td>${escapeHTML(p.category ? p.category.name : "—")}</td>
            <td>${escapeHTML(p.brand ? p.brand.name : "—")}</td>
            <td class="num">${formatPrice(p.price)}</td>
            <td class="num" style="color:${colour}">${stock}</td>
          </tr>`;
      }).join("")
    : `<tr><td colspan="6" class="muted">Nothing listed yet.</td></tr>`;
}

document.addEventListener("input", (e) => {
  if (e.target.id !== "productSearch") return;
  const q = e.target.value.toLowerCase().trim();
  renderProducts(!q ? allProducts : allProducts.filter((p) =>
    [p.name, p.category && p.category.name, p.brand && p.brand.name]
      .filter(Boolean).join(" ").toLowerCase().includes(q)));
});

/* ── Add product ── */
async function loadLookups() {
  try {
    const res = await fetch("LoadData");
    const json = await res.json();
    lookups = json;

    fillSelect("pCategory", json.categoryList, "name");
    fillSelect("pBrand", json.brandList, "name");
    fillSelect("pSize", json.sizeList, "name");
    fillSelect("pConfiguration", json.configurationList, "name");
    fillSelect("pCondition", json.conditionList, "name");
    fillSelect("pColor", json.colorList, "name");
    fillSelect("pStatus", json.statusList, "value");

    // Models are filtered to the chosen brand, which is what SaveProduct expects.
    document.getElementById("pBrand").addEventListener("change", fillModels);
    fillModels();

    allProducts = json.productList || [];
  } catch (e) {
    showToast("Could not load the dropdown data.");
  }
}

function fillSelect(id, list, labelKey) {
  const el = document.getElementById(id);
  if (!el || !list) return;
  el.innerHTML = list.map((x) => `<option value="${x.id}">${escapeHTML(x[labelKey])}</option>`).join("");
}

function fillModels() {
  if (!lookups) return;
  const brandId = parseInt(document.getElementById("pBrand").value, 10);
  // Gson serialises fields, so Brand's key is `id` even though its getter is getIdl().
  const models = (lookups.modelList || []).filter((m) => m.brand && m.brand.id === brandId);
  const el = document.getElementById("pModel");
  el.innerHTML = models.length
    ? models.map((m) => `<option value="${m.id}">${escapeHTML(m.name)}</option>`).join("")
    : `<option value="">No models for this brand yet</option>`;
}

function wireAddForm() {
  addSpecRow(); addSpecRow(); addSpecRow();
  document.getElementById("addSpecRow").addEventListener("click", () => addSpecRow());

  // Show which files have been picked.
  document.querySelectorAll(".drop input").forEach((input) => {
    input.addEventListener("change", () => {
      const label = input.closest(".drop");
      label.classList.toggle("has-file", !!input.files.length);
      if (input.files.length) {
        label.childNodes[0].nodeValue = input.files[0].name + " ";
      }
    });
  });

  document.getElementById("addForm").addEventListener("submit", saveProduct);
}

function addSpecRow(key = "", value = "") {
  const row = document.createElement("div");
  row.className = "spec-row";
  row.innerHTML = `
    <input class="field" name="specKey" placeholder="Processor" value="${escapeHTML(key)}" />
    <input class="field" name="specValue" placeholder="Intel Core i7-13700H" value="${escapeHTML(value)}" />
    <button type="button" aria-label="Remove this row">&times;</button>`;
  row.querySelector("button").addEventListener("click", () => row.remove());
  document.getElementById("specRows").appendChild(row);
}

async function saveProduct(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');

  if (!document.getElementById("pModel").value) {
    showToast("Pick a brand that has at least one model.");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Saving…";

  try {
    const res = await fetch("SaveProduct", { method: "POST", body: new FormData(form) });
    const json = await res.json();
    showToast(json.message || "");

    if (json.status) {
      form.reset();
      document.getElementById("specRows").innerHTML = "";
      addSpecRow(); addSpecRow(); addSpecRow();
      document.querySelectorAll(".drop").forEach((d) => d.classList.remove("has-file"));
      loadStats();
    }
  } catch (err) {
    showToast("Could not save that product.");
  } finally {
    btn.disabled = false;
    btn.textContent = "Save product";
  }
}