/* ==========================================================================
   BYTEMART — home page controller
   Everything on this page is drawn from the database; nothing is hard-coded.
   ========================================================================== */

const REDUCED_MOTION = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

document.addEventListener("DOMContentLoaded", () => {
  if (typeof CheckSessionCart === "function") CheckSessionCart();
  if (typeof loadnewArrivals === "function") {
    loadnewArrivals()
      .then(() => { buildArrivalTabs(); return afterArrivals(); })
      .catch(() => {});
  }
  loadCatalogueStats();
  loadHomeReviews();
  startDealCountdown();

  initReveal();
  initScrollChrome();
  initStagePointer();
  initCategoryGlow();
  initProcessTrace();
});

/* ── Hero showcase + deal both use the newest products that have photos ── */
const SLIDE_MS = 6000;
const SHOWCASE_MAX = 4;

/* Resolve the first image URL that actually loads for a product, or null. */
function firstLoadingImage(id) {
  const urls = productImageCandidates(id, "front");
  return new Promise((resolve) => {
    let i = 0;
    const tryNext = () => {
      if (i >= urls.length) { resolve(null); return; }
      const probe = new Image();
      const url = urls[i++];
      probe.onload = () => resolve(url);
      probe.onerror = tryNext;
      probe.src = url;
    };
    tryNext();
  });
}

async function afterArrivals() {
  const list = (window.__bmNewArrivals || []).slice(0, 12);
  if (!list.length) return;

  const resolved = await Promise.all(list.map(async (p) => ({ p, url: await firstLoadingImage(p.id) })));
  const withPhotos = resolved.filter((r) => r.url);

  // Prefer products with real photos; otherwise show the newest product on the illustration.
  const slides = (withPhotos.length ? withPhotos : [{ p: list[0], url: null }]).slice(0, SHOWCASE_MAX);
  startShowcase(slides);

  const deal = withPhotos[1] || withPhotos[0] || { p: list[1] || list[0], url: null };
  fillDeal(deal.p, deal.url);
}

let showcaseTimer = null;
let showcaseIndex = 0;

function startShowcase(slides) {
  const wrap = document.getElementById("showcase");
  const rail = document.getElementById("showcaseRail");
  if (!wrap || !rail) return;
  wrap.style.setProperty("--slide-ms", SLIDE_MS + "ms");

  rail.innerHTML = slides.length > 1 ? slides.map((s, i) => `
    <button class="rail-item" type="button" role="tab" data-i="${i}"
            aria-selected="${i === 0}" aria-label="Show ${escapeHTML(s.p.name)}">
      <img src="${s.url || "assets/images/hero-fallback.svg"}" alt="" />
      <span>${escapeHTML(s.p.name)}</span>
    </button>`).join("") : "";

  rail.onclick = (e) => {
    const btn = e.target.closest(".rail-item");
    if (!btn) return;
    showSlide(slides, parseInt(btn.dataset.i, 10));
    restartTimer(slides);
  };

  // Pause while the visitor is looking at it.
  wrap.onmouseenter = () => { wrap.classList.add("is-paused"); clearInterval(showcaseTimer); };
  wrap.onmouseleave = () => { wrap.classList.remove("is-paused"); restartTimer(slides); };

  showSlide(slides, 0, true);
  restartTimer(slides);
}

function restartTimer(slides) {
  clearInterval(showcaseTimer);
  if (slides.length < 2 || REDUCED_MOTION) return;
  showcaseTimer = setInterval(() => showSlide(slides, (showcaseIndex + 1) % slides.length), SLIDE_MS);
}

function showSlide(slides, i, first = false) {
  const s = slides[i];
  if (!s) return;
  showcaseIndex = i;
  const p = s.p;

  const cur = document.getElementById("heroImage");
  const next = document.getElementById("heroImageNext");
  const src = s.url || "assets/images/hero-fallback.svg";

  if (first) {
    cur.src = src;
    cur.alt = p.name;
    cur.classList.toggle("is-fallback", !s.url);
  } else {
    next.src = src;
    next.alt = p.name;
    next.classList.toggle("is-fallback", !s.url);
    next.removeAttribute("aria-hidden");
    cur.setAttribute("aria-hidden", "true");
    // Swap roles: the incoming image fades in over the outgoing one.
    requestAnimationFrame(() => {
      next.classList.add("is-shown");
      cur.classList.remove("is-shown");
      next.id = "heroImage";
      cur.id = "heroImageNext";
    });
    const wrap = document.getElementById("showcase");
    if (wrap) {
      wrap.classList.remove("is-switching");
      void wrap.offsetWidth;
      wrap.classList.add("is-switching");
    }
  }

  const tag = document.getElementById("heroTag");
  if (tag) {
    tag.hidden = false;
    tag.style.animation = "none"; void tag.offsetWidth; tag.style.animation = "";
  }
  setText("heroSpecA", [p.brand && p.brand.name, p.size && p.size.name].filter(Boolean).join("  /  "));
  setText("heroSpecC", formatPrice(p.price));
  const name = document.getElementById("heroName");
  if (name) { name.textContent = p.name; name.href = "single-product.html?id=" + p.id; }

  // Floating chips: live stock and condition, straight from the row.
  const stock = stockState(p.qty);
  const chipA = document.getElementById("heroChipStock");
  if (chipA) {
    chipA.hidden = false;
    chipA.textContent = stock.label;
    chipA.classList.toggle("is-low", stock.cls === "stock--low");
    chipA.classList.toggle("is-out", stock.cls === "stock--out");
  }
  const chipB = document.getElementById("heroChipCond");
  if (chipB) {
    const cond = (p.condition && p.condition.name) || (p.model && p.model.name) || "";
    chipB.hidden = !cond;
    chipB.textContent = cond;
  }

  const link = document.getElementById("heroProductLink");
  if (link) { link.href = "single-product.html?id=" + p.id; link.textContent = "View this product"; }
  const kicker = document.getElementById("heroKicker");
  if (kicker) kicker.textContent = p.category ? "New in " + p.category.name : "New in the catalogue";

  document.querySelectorAll("#showcaseRail .rail-item").forEach((b, j) => {
    // Re-set to restart the CSS progress animation on the active item.
    b.setAttribute("aria-selected", "false");
    if (j === i) { void b.offsetWidth; b.setAttribute("aria-selected", "true"); }
  });
}

function fillDeal(p, url) {
  if (!p) return;
  const img = document.getElementById("dealImage");
  if (img) {
    img.alt = p.name;
    if (url) { img.classList.remove("is-fallback"); img.src = url; }
    else { img.classList.add("is-fallback"); img.src = "assets/images/hero-fallback.svg"; }
  }
  setText("dealName", p.name);
  setText("dealDesc", p.description || "");
  setText("dealPrice", formatPrice(p.price));

  const specs = document.getElementById("dealSpecs");
  if (specs) {
    const bits = [];
    if (p.brand) bits.push(p.brand.name);
    if (p.model) bits.push(p.model.name);
    if (p.size) bits.push(p.size.name);
    if (p.condition) bits.push(p.condition.name);
    specs.innerHTML = bits.map((b) => `<span>${escapeHTML(b)}</span>`).join("");
  }
  const link = document.getElementById("dealLink");
  if (link) link.href = "single-product.html?id=" + p.id;
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value ?? "";
}

/* ── New arrivals: category tabs built from the loaded list ── */
function buildArrivalTabs() {
  const tabs = document.getElementById("arrivalTabs");
  const grid = document.getElementById("productsGrid");
  const list = (window.__bmNewArrivals || []).slice(0, typeof NEW_ARRIVALS_LIMIT === "number" ? NEW_ARRIVALS_LIMIT : 8);
  if (!tabs || !grid || !list.length) return;

  const counts = {};
  list.forEach((p) => {
    const c = p.category && p.category.name;
    if (c) counts[c] = (counts[c] || 0) + 1;
  });
  const cats = Object.keys(counts);
  if (cats.length < 2) return; // nothing to filter between

  tabs.innerHTML =
    `<button class="tab" role="tab" aria-selected="true" data-cat="">All<b>${list.length}</b></button>` +
    cats.map((c) => `<button class="tab" role="tab" aria-selected="false" data-cat="${escapeHTML(c)}">${escapeHTML(c)}<b>${counts[c]}</b></button>`).join("");
  tabs.hidden = false;

  tabs.onclick = (e) => {
    const btn = e.target.closest(".tab");
    if (!btn || btn.getAttribute("aria-selected") === "true") return;
    tabs.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", String(t === btn)));
    const cat = btn.dataset.cat;
    const shown = cat ? list.filter((p) => p.category && p.category.name === cat) : list;
    grid.innerHTML = shown.map(productCardHTML).join("");
  };
}

/* ── Category counts, brand rail, catalogue size ── */
async function loadCatalogueStats() {
  try {
    const res = await fetch("LoadCatalogueStats");
    const json = await res.json();
    if (!json.status) return;

    countUp(document.getElementById("factCount"), Number(json.totalProducts) || 0, (n) => n + (n === 1 ? " product" : " products"));

    (json.categoryCounts || []).forEach((row) => {
      const el = document.querySelector(`[data-count="${CSS.escape(row.name)}"]`);
      if (el) el.textContent = row.count + (row.count === 1 ? " product" : " products");
    });
    document.querySelectorAll(".cat-tile__count").forEach((el) => {
      if (el.textContent === "—") el.textContent = "0 products";
    });

    const rail = document.getElementById("brandRail");
    if (rail && json.brands) {
      rail.innerHTML = json.brands
        .map((b) => `<a class="brand-chip" href="product.html?brand=${encodeURIComponent(b)}">${escapeHTML(b)}</a>`)
        .join("");
      // Duplicate the chips once so the marquee loops seamlessly.
      const marquee = document.getElementById("brandMarquee");
      if (marquee && json.brands.length > 5 && !REDUCED_MOTION) {
        rail.innerHTML += rail.innerHTML.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ');
        marquee.classList.add("is-moving");
      }
    }
  } catch (e) {
    /* The page still works without the counts. */
  }
}

function countUp(el, target, format) {
  if (!el) return;
  if (REDUCED_MOTION || target < 2) { el.textContent = format(target); return; }
  const start = performance.now();
  const dur = 1200;
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = format(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ── Recent reviews ── */
async function loadHomeReviews() {
  const wrap = document.getElementById("homeReviews");
  if (!wrap) return;
  try {
    const res = await fetch("LoadRecentReviews");
    const json = await res.json();
    const list = json.status ? (json.reviewList || []) : [];
    if (!list.length) {
      wrap.innerHTML = `<p class="muted small">No reviews yet. Yours could be the first.</p>`;
      return;
    }
    wrap.innerHTML = list.slice(0, 3).map((r) => `
      <article class="review-card">
        <p class="review-card__stars" aria-label="${r.rating} out of 5">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</p>
        <p>${escapeHTML(r.comment || "")}</p>
        <p class="review-card__who">${escapeHTML(r.userName || "Verified buyer")} on ${escapeHTML(r.productName || "")}</p>
      </article>`).join("");
  } catch (e) {
    wrap.innerHTML = `<p class="muted small">Reviews are unavailable right now.</p>`;
  }
}

/* ── Deal countdown: runs to the end of the current week ── */
function startDealCountdown() {
  const timer = document.getElementById("dealTimer");
  if (!timer) return;

  const end = new Date();
  end.setDate(end.getDate() + (7 - end.getDay()) % 7);
  end.setHours(23, 59, 59, 999);
  const weekStart = new Date(end.getTime() - 7 * 86400000);

  const units = {
    d: timer.querySelector('[data-unit="d"]'),
    h: timer.querySelector('[data-unit="h"]'),
    m: timer.querySelector('[data-unit="m"]'),
    s: timer.querySelector('[data-unit="s"]'),
  };
  const bar = document.getElementById("dealWeekBar");

  function pad(n) { return String(Math.max(0, n)).padStart(2, "0"); }
  function put(el, v) {
    if (!el || el.textContent === v) return;
    el.textContent = v;
    if (!REDUCED_MOTION) { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
  }

  function tick() {
    const diff = end - Date.now();
    if (bar) bar.style.width = Math.min(100, Math.max(0, ((Date.now() - weekStart) / (end - weekStart)) * 100)) + "%";
    if (diff <= 0) { Object.values(units).forEach((u) => u && (u.textContent = "00")); return; }
    const s = Math.floor(diff / 1000);
    put(units.d, pad(Math.floor(s / 86400)));
    put(units.h, pad(Math.floor(s / 3600) % 24));
    put(units.m, pad(Math.floor(s / 60) % 60));
    put(units.s, pad(s % 60));
  }
  tick();
  setInterval(tick, 1000);
}

/* ==========================================================================
   Motion and interaction
   ========================================================================== */

/* Sections settle in as they enter the viewport. Siblings are staggered. */
function initReveal() {
  const items = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window) || REDUCED_MOTION) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const groups = new Map();
  items.forEach((el) => {
    const parent = el.parentElement;
    const i = groups.get(parent) || 0;
    el.style.setProperty("--d", Math.min(i, 6) * 80 + "ms");
    groups.set(parent, i + 1);
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach((el) => io.observe(el));
}

/* Header shadow, scroll meter and back-to-top button. */
function initScrollChrome() {
  const header = document.getElementById("siteHeader");
  const meter = document.getElementById("scrollMeter");
  const top = document.getElementById("toTop");
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (meter) meter.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    if (top) top.classList.toggle("is-on", y > window.innerHeight * 0.9);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();

  if (top) top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? "auto" : "smooth" }));
}

/* Hero: spotlight follows the pointer and the socket tilts toward it. */
function initStagePointer() {
  const stage = document.querySelector(".stage");
  const spot = document.getElementById("stageSpot");
  const socket = document.getElementById("socket");
  if (!stage || REDUCED_MOTION || !window.matchMedia("(hover: hover)").matches) return;

  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (spot) { spot.style.setProperty("--sx", x + "px"); spot.style.setProperty("--sy", y + "px"); }
    if (socket) {
      const sr = socket.getBoundingClientRect();
      const dx = (e.clientX - (sr.left + sr.width / 2)) / sr.width;
      const dy = (e.clientY - (sr.top + sr.height / 2)) / sr.height;
      socket.style.transform = `perspective(1200px) rotateY(${(dx * 7).toFixed(2)}deg) rotateX(${(-dy * 6).toFixed(2)}deg)`;
    }
  });
  stage.addEventListener("pointerleave", () => { if (socket) socket.style.transform = ""; });
}

/* Category tiles: a soft light that tracks the pointer. */
function initCategoryGlow() {
  document.querySelectorAll(".cat-tile").forEach((tile) => {
    tile.addEventListener("pointermove", (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", e.clientX - r.left + "px");
      tile.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
}

/* The trace joining the four process steps draws once it is on screen. */
function initProcessTrace() {
  const list = document.getElementById("process");
  if (!list) return;
  if (!("IntersectionObserver" in window) || REDUCED_MOTION) { list.style.setProperty("--progress", 1); return; }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) {
      list.style.setProperty("--progress", 1);
      io.disconnect();
    }
  }, { threshold: 0.4 });
  io.observe(list);
}