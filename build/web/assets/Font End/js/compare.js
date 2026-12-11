/* ==========================================================================
   BYTEMART — compare products
   Pick two or three products; their specification tables are merged into
   one grid so differences are easy to read down a column.
   ========================================================================== */

let catalogue = [];
let slots = [];

document.addEventListener("DOMContentLoaded", async () => {
  await loadCatalogue();

  const preset = (new URLSearchParams(location.search).get("ids") || "")
    .split(",").map((s) => s.trim()).filter((s) => /^\d+$/.test(s)).slice(0, 3);

  slots = preset.length ? preset : ["", ""];
  while (slots.length < 2) slots.push("");

  renderSlots();
  document.getElementById("addSlot").addEventListener("click", () => {
    if (slots.length >= 3) { showToast("Three products is the most that fits a readable table."); return; }
    slots.push("");
    renderSlots();
  });

  runCompare();
});

async function loadCatalogue() {
  try {
    const res = await fetch("SearchProducts?pageSize=48");
    const json = await res.json();
    catalogue = json.status ? (json.productList || []) : [];
  } catch (e) {
    catalogue = [];
  }
}

function renderSlots() {
  const row = document.getElementById("pickRow");
  row.innerHTML = slots.map((value, i) => `
    <div class="pick-slot">
      <select class="field" data-slot="${i}">
        <option value="">Choose a product…</option>
        ${catalogue.map((p) =>
          `<option value="${p.id}" ${String(p.id) === String(value) ? "selected" : ""}>${escapeHTML(p.name)}</option>`
        ).join("")}
      </select>
      ${slots.length > 2 ? `<button type="button" data-drop="${i}" aria-label="Remove this column">&times;</button>` : ""}
    </div>`).join("");

  row.querySelectorAll("select").forEach((sel) => {
    sel.addEventListener("change", () => {
      slots[sel.dataset.slot] = sel.value;
      syncUrl();
      runCompare();
    });
  });
  row.querySelectorAll("[data-drop]").forEach((btn) => {
    btn.addEventListener("click", () => {
      slots.splice(parseInt(btn.dataset.drop, 10), 1);
      renderSlots();
      syncUrl();
      runCompare();
    });
  });
}

function syncUrl() {
  const ids = slots.filter(Boolean).join(",");
  history.replaceState(null, "", ids ? "?ids=" + ids : location.pathname);
}

async function runCompare() {
  const out = document.getElementById("compareOut");
  const ids = slots.filter(Boolean);

  if (ids.length < 2) {
    out.innerHTML = `
      <div class="empty" style="margin-block:var(--s-7)">
        <h3>Pick two products to begin</h3>
        <p>Choose from the dropdowns above. Specifications line up row by row so you can read straight down a column.</p>
      </div>`;
    return;
  }

  out.innerHTML = `<p class="muted small" style="padding-block:var(--s-6)">Loading specifications…</p>`;

  try {
    const results = await Promise.all(
      ids.map((id) => fetch("LoadSingleProduct?id=" + id).then((r) => r.json()))
    );
    const cols = results.filter((r) => r.status).map((r) => ({ p: r.product, specs: r.specList || [] }));

    if (cols.length < 2) {
      out.innerHTML = `<p class="muted small">Could not load enough products to compare.</p>`;
      return;
    }

    // Union of spec keys, in the order they first appear.
    const keys = [];
    cols.forEach((c) => c.specs.forEach((s) => { if (!keys.includes(s.key)) keys.push(s.key); }));

    const headRow = cols.map((c) => `
      <th>
        <img class="compare-head-img" ${productImgAttrs(c.p.id)} alt="" />
        <a href="single-product.html?id=${c.p.id}">${escapeHTML(c.p.name)}</a>
      </th>`).join("");

    const prices = cols.map((c) => Number(c.p.price) || 0);
    const cheapest = Math.min(...prices);

    const fixedRows = [
      ["Price", cols.map((c, i) =>
        `<td class="${prices[i] === cheapest ? "best" : ""}">${formatPrice(c.p.price)}</td>`)],
      ["Brand", cols.map((c) => `<td>${escapeHTML(c.p.brand ? c.p.brand.name : "—")}</td>`)],
      ["Model", cols.map((c) => `<td>${escapeHTML(c.p.model ? c.p.model.name : "—")}</td>`)],
      ["Configuration", cols.map((c) => `<td>${escapeHTML(c.p.size ? c.p.size.name : "—")}</td>`)],
      ["Condition", cols.map((c) => `<td>${escapeHTML(c.p.condition ? c.p.condition.name : "—")}</td>`)],
      ["Availability", cols.map((c) => {
        const st = stockState(c.p.qty);
        return `<td class="${st.cls === "stock--in" ? "best" : ""}">${st.label}</td>`;
      })],
    ];

    const specRows = keys.map((key) => {
      const cells = cols.map((c) => {
        const hit = c.specs.find((s) => s.key === key);
        return `<td>${hit ? escapeHTML(hit.value) : "—"}</td>`;
      });
      return `<tr><th class="row-label">${escapeHTML(key)}</th>${cells.join("")}</tr>`;
    });

    out.innerHTML = `
      <div class="compare-table-wrap">
        <table class="compare">
          <thead><tr><th class="row-label"></th>${headRow}</tr></thead>
          <tbody>
            ${fixedRows.map(([label, cells]) =>
              `<tr><th class="row-label">${label}</th>${cells.join("")}</tr>`).join("")}
            ${specRows.join("")}
          </tbody>
        </table>
      </div>`;
  } catch (e) {
    out.innerHTML = `<p class="muted small">Could not load that comparison.</p>`;
  }
}