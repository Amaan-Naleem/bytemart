/* ==========================================================================
   BYTEMART — home page controller
   Everything on this page is drawn from the database; nothing is hard-coded.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  if (typeof CheckSessionCart === "function") CheckSessionCart();
  if (typeof loadnewArrivals === "function") loadnewArrivals().then(afterArrivals).catch(() => {});
  loadCatalogueStats();
  loadHomeReviews();
  startDealCountdown();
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
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (slides.length < 2 || reduced) return;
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
  }

  const tag = document.getElementById("heroTag");
  if (tag) tag.hidden = false;
  setText("heroSpecA", [p.brand && p.brand.name, p.size && p.size.name].filter(Boolean).join("  /  "));
  setText("heroSpecC", formatPrice(p.price));
  const name = document.getElementById("heroName");
  if (name) { name.textContent = p.name; name.href = "single-product.html?id=" + p.id; }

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

/* ── Category counts, brand rail, catalogue size ── */
async function loadCatalogueStats() {
  try {
    const res = await fetch("LoadCatalogueStats");
    const json = await res.json();
    if (!json.status) return;

    setText("factCount", json.totalProducts + " products");

    (json.categoryCounts || []).forEach((row) => {
      const el = document.querySelector(`[data-count="${CSS.escape(row.name)}"]`);
      if (el) el.textContent = row.count + (row.count === 1 ? " product" : " products");
    });
    document.querySelectorAll(".cat-cell__count").forEach((el) => {
      if (el.textContent === "—") el.textContent = "0 products";
    });

    const rail = document.getElementById("brandRail");
    if (rail && json.brands) {
      rail.innerHTML = json.brands
        .map((b) => `<a class="brand-chip" href="product.html?brand=${encodeURIComponent(b)}">${escapeHTML(b)}</a>`)
        .join("");
      // Duplicate the chips once so the marquee loops seamlessly.
      const marquee = document.getElementById("brandMarquee");
      if (marquee && json.brands.length > 5) {
        rail.innerHTML += rail.innerHTML.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ');
        marquee.classList.add("is-moving");
      }
    }
  } catch (e) {
    /* The page still works without the counts. */
  }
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

  const units = {
    d: timer.querySelector('[data-unit="d"]'),
    h: timer.querySelector('[data-unit="h"]'),
    m: timer.querySelector('[data-unit="m"]'),
    s: timer.querySelector('[data-unit="s"]'),
  };

  function pad(n) { return String(Math.max(0, n)).padStart(2, "0"); }

  function tick() {
    const diff = end - Date.now();
    if (diff <= 0) { Object.values(units).forEach((u) => u && (u.textContent = "00")); return; }
    const s = Math.floor(diff / 1000);
    if (units.d) units.d.textContent = pad(Math.floor(s / 86400));
    if (units.h) units.h.textContent = pad(Math.floor(s / 3600) % 24);
    if (units.m) units.m.textContent = pad(Math.floor(s / 60) % 60);
    if (units.s) units.s.textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);
}