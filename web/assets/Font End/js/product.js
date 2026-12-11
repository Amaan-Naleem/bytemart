/* ==========================================================================
   BYTEMART — catalogue page
   Filters, search, sorting and paging, all served by /SearchProducts.
   Facet values come from /LoadData, so they always match the database.
   ========================================================================== */

const state = {
  q: "", category: "", brand: "", model: "", color: "",
  condition: "", size: "", minPrice: "", maxPrice: "",
  sort: "newest", page: 1,
};

const COLOR_HEX = {
  black: "#1b1e22", silver: "#c8ccd0", "space grey": "#6e7479", grey: "#8b9199",
  white: "#f4f5f2", graphite: "#43484d", blue: "#2f4bf0", red: "#c62f2f",
  rgb: "linear-gradient(135deg,#f0434a,#f0b429,#35b86b,#2f4bf0)",
};

document.addEventListener("DOMContentLoaded", () => {
  readUrl();
  wireToolbar();
  wireFacetAccordions();
  loadFacets();
  runSearch();
});

/* ── URL ⇄ state ── */
function readUrl() {
  const p = new URLSearchParams(location.search);
  ["q", "category", "brand", "model", "color", "condition", "size", "minPrice", "maxPrice", "sort"]
    .forEach((k) => { if (p.get(k)) state[k] = p.get(k); });
  state.page = parseInt(p.get("page"), 10) || 1;

  const input = document.getElementById("searchInput");
  if (input) input.value = state.q;
  if (state.minPrice) document.getElementById("minPrice").value = state.minPrice;
  if (state.maxPrice) document.getElementById("maxPrice").value = state.maxPrice;

  const label = { newest: "Newest first", "price-asc": "Price: low to high",
                  "price-desc": "Price: high to low", az: "Name: A to Z" }[state.sort];
  if (label) document.getElementById("sortLabel").textContent = label;

  if (state.category) {
    document.getElementById("pageTitle").textContent = state.category;
    document.getElementById("crumbNow").textContent = state.category;
    document.getElementById("pageSub").textContent =
      "Every " + state.category.toLowerCase().replace(/s$/, "") + " we stock, with the full specification listed.";
  }
}

function writeUrl() {
  const p = new URLSearchParams();
  Object.entries(state).forEach(([k, v]) => {
    if (v && !(k === "page" && v === 1) && !(k === "sort" && v === "newest")) p.set(k, v);
  });
  const qs = p.toString();
  history.replaceState(null, "", qs ? "?" + qs : location.pathname);
}

/* ── Toolbar ── */
function wireToolbar() {
  const input = document.getElementById("searchInput");
  let t;
  input.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(() => { state.q = input.value.trim(); state.page = 1; runSearch(); }, 300);
  });

  const btn = document.getElementById("sortBtn");
  const menu = document.getElementById("sortMenu");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = menu.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });
  menu.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    state.sort = li.dataset.sort;
    state.page = 1;
    document.getElementById("sortLabel").textContent = li.textContent;
    menu.querySelectorAll("li").forEach((x) => x.setAttribute("aria-selected", String(x === li)));
    menu.classList.remove("open");
    runSearch();
  });
  document.addEventListener("click", () => menu.classList.remove("open"));

  ["minPrice", "maxPrice"].forEach((id) => {
    const el = document.getElementById(id);
    let timer;
    el.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => { state[id] = el.value; state.page = 1; runSearch(); }, 450);
    });
  });
}

function wireFacetAccordions() {
  document.querySelectorAll(".facet__head").forEach((head) => {
    head.addEventListener("click", () => head.closest(".facet").classList.toggle("is-open"));
  });
}

function openFilters() { document.getElementById("filters").classList.add("open"); }
function closeFilters() { document.getElementById("filters").classList.remove("open"); }

function clearFilters() {
  Object.assign(state, {
    q: "", category: "", brand: "", model: "", color: "",
    condition: "", size: "", minPrice: "", maxPrice: "", page: 1,
  });
  document.getElementById("searchInput").value = "";
  document.getElementById("minPrice").value = "";
  document.getElementById("maxPrice").value = "";
  loadFacets();
  runSearch();
}

/* ── Facets, drawn from the database ── */
async function loadFacets() {
  try {
    const res = await fetch("LoadData");
    const json = await res.json();

    checkList("facetCategory", "category", (json.categoryList || []).map((x) => x.name));
    checkList("facetBrand", "brand", (json.brandList || []).map((x) => x.name));
    checkList("facetModel", "model", (json.modelList || []).map((x) => x.name));
    chipList("facetSize", "size", (json.sizeList || []).map((x) => x.name));
    chipList("facetCondition", "condition", (json.conditionList || []).map((x) => x.name));
    swatchList("facetColor", (json.colorList || []).map((x) => x.name));
  } catch (e) {
    /* Filters are an aid; results still load without them. */
  }
}

function checkList(containerId, key, values) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = values.map((v) => `
    <label class="opt">
      <input type="checkbox" value="${escapeHTML(v)}" ${state[key] === v ? "checked" : ""} />
      <span class="opt__box"></span><span>${escapeHTML(v)}</span>
    </label>`).join("");

  el.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      // Single-select: ticking one clears the rest in this facet.
      el.querySelectorAll("input").forEach((o) => { if (o !== input) o.checked = false; });
      state[key] = input.checked ? input.value : "";
      state.page = 1;
      runSearch();
    });
  });
}

function chipList(containerId, key, values) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = values.map((v) =>
    `<button class="chip ${state[key] === v ? "is-on" : ""}" data-value="${escapeHTML(v)}">${escapeHTML(v)}</button>`
  ).join("");

  el.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const v = chip.dataset.value;
      state[key] = state[key] === v ? "" : v;
      el.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-on", c.dataset.value === state[key]));
      state.page = 1;
      runSearch();
    });
  });
}

function swatchList(containerId, values) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = values.map((v) => {
    const fill = COLOR_HEX[v.toLowerCase()] || "#9aa0a6";
    const style = fill.startsWith("linear") ? `background:${fill}` : `background:${fill}`;
    return `<button class="swatch ${state.color === v ? "is-on" : ""}" data-value="${escapeHTML(v)}"
              style="${style}" title="${escapeHTML(v)}" aria-label="${escapeHTML(v)}"></button>`;
  }).join("");

  el.querySelectorAll(".swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      const v = sw.dataset.value;
      state.color = state.color === v ? "" : v;
      el.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("is-on", s.dataset.value === state.color));
      state.page = 1;
      runSearch();
    });
  });
}

/* ── Search ── */
async function runSearch() {
  writeUrl();
  renderActiveFilters();

  const results = document.getElementById("results");
  results.innerHTML = Array.from({ length: 6 }, () => '<div class="skeleton"></div>').join("");

  const params = new URLSearchParams();
  Object.entries(state).forEach(([k, v]) => { if (v) params.set(k, v); });

  try {
    const res = await fetch("SearchProducts?" + params.toString());
    const json = await res.json();

    if (!json.status) {
      results.innerHTML = `<p class="muted small">${escapeHTML(json.message || "Search failed.")}</p>`;
      return;
    }

    const list = json.productList || [];
    document.getElementById("resultCount").textContent =
      json.total === 1 ? "1 product" : `${json.total} products`;

    if (!list.length) {
      results.innerHTML = `
        <div class="empty" style="grid-column:1/-1">
          <h3>Nothing matches those filters</h3>
          <p>Try widening the price range, or clear the filters to see the whole catalogue.</p>
          <button class="btn btn--ghost" style="margin-top:var(--s-4)" onclick="clearFilters()">Clear all filters</button>
        </div>`;
      document.getElementById("pager").innerHTML = "";
      return;
    }

    results.innerHTML = list.map(productCardHTML).join("");
    renderPager(json.page, json.pageCount);
  } catch (e) {
    results.innerHTML = `<p class="muted small">Could not reach the catalogue. Please try again.</p>`;
  }
}

function renderActiveFilters() {
  const wrap = document.getElementById("activeFilters");
  const labels = {
    category: "Category", brand: "Brand", model: "Model", color: "Finish",
    condition: "Condition", size: "Config", q: "Search",
    minPrice: "Min", maxPrice: "Max",
  };
  const pills = Object.keys(labels)
    .filter((k) => state[k])
    .map((k) => `<span class="active-pill">${labels[k]}: ${escapeHTML(state[k])}
        <button onclick="dropFilter('${k}')" aria-label="Remove this filter">&times;</button></span>`);
  wrap.innerHTML = pills.join("");
}

function dropFilter(key) {
  state[key] = "";
  state.page = 1;
  if (key === "q") document.getElementById("searchInput").value = "";
  if (key === "minPrice") document.getElementById("minPrice").value = "";
  if (key === "maxPrice") document.getElementById("maxPrice").value = "";
  loadFacets();
  runSearch();
}

function renderPager(page, pageCount) {
  const pager = document.getElementById("pager");
  if (!pageCount || pageCount <= 1) { pager.innerHTML = ""; return; }

  const parts = [`<button ${page <= 1 ? "disabled" : ""} onclick="goPage(${page - 1})">Previous</button>`];
  for (let i = 1; i <= pageCount; i++) {
    if (i === 1 || i === pageCount || Math.abs(i - page) <= 1) {
      parts.push(`<button aria-current="${i === page}" onclick="goPage(${i})">${i}</button>`);
    } else if (Math.abs(i - page) === 2) {
      parts.push(`<button disabled>…</button>`);
    }
  }
  parts.push(`<button ${page >= pageCount ? "disabled" : ""} onclick="goPage(${page + 1})">Next</button>`);
  pager.innerHTML = parts.join("");
}

function goPage(n) {
  state.page = n;
  runSearch();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
