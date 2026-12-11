/* ==========================================================================
   BYTEMART — product detail page
   ========================================================================== */

let currentProduct = null;
let qty = 1;
let pendingRating = 0;

const VIEWS = ["front", "back", "side"];

document.addEventListener("DOMContentLoaded", () => {
  loadProduct();
  wireReviewForm();
});

function productId() {
  const id = new URLSearchParams(location.search).get("id");
  return /^\d+$/.test(id || "") ? id : null;
}

async function loadProduct() {
  const id = productId();
  if (!id) { showUnavailable("No product was selected."); return; }

  try {
    const res = await fetch("LoadSingleProduct?id=" + id);
    const json = res.ok ? await res.json() : { status: false };
    if (!json.status || !json.product) {
      showUnavailable(json.message || "That product is no longer listed.");
      return;
    }

    currentProduct = json.product;
    renderProduct(json.product);
    renderGallery(json.product.id, json.imageList || []);
    renderSpecs(json.specList || []);
    renderRating(json.avgRating || 0, json.reviewCount || 0);
    renderReviews(json.reviewList || []);
    renderRelated(json.productList || []);
    wireBuy(json.product);
  } catch (e) {
    showUnavailable("Something went wrong loading this product.");
  }
}

function renderProduct(p) {
  document.title = p.name + " — ByteMart";
  setText("crumbName", p.name);
  setText("pdpName", p.name);
  setText("pdpBrand", p.brand ? p.brand.name : "");
  setText("pdpDesc", p.description || "");
  setText("pdpPrice", formatPrice(p.price));
  setText("pdpSku", "Product reference BM-" + String(p.id).padStart(5, "0"));

  const crumbCat = document.getElementById("crumbCategory");
  if (crumbCat && p.category) {
    crumbCat.textContent = p.category.name;
    crumbCat.href = "product.html?category=" + encodeURIComponent(p.category.name);
  }

  const stock = stockState(p.qty);
  const stockEl = document.getElementById("pdpStock");
  stockEl.className = "stock " + stock.cls;
  stockEl.textContent = stock.label;

  // The facts quad: only rows the database actually filled in.
  const facts = [
    ["Brand", p.brand && p.brand.name],
    ["Model", p.model && p.model.name],
    ["Configuration", p.size && p.size.name],
    ["Condition", p.condition && p.condition.name],
    ["Grade", p.qualty && p.qualty.value],
    ["Finish", p.color && p.color.name],
  ].filter(([, v]) => v);

  document.getElementById("pdpFacts").innerHTML = facts
    .map(([k, v]) => `<div><dt>${escapeHTML(k)}</dt><dd>${escapeHTML(v)}</dd></div>`)
    .join("");

  const cmp = document.getElementById("compareLink");
  if (cmp) cmp.href = "compare.html?ids=" + p.id;
}

function renderGallery(id, extraImages) {
  const main = document.getElementById("mainImage");
  const thumbs = document.getElementById("thumbs");

  // Each source is { view } for the three standard shots or { file } for extras.
  const sources = VIEWS.map((view) => ({ view }))
    .concat((extraImages || [])
      .filter((im) => im && im.fileName)
      .map((im) => ({ file: im.fileName })));

  const urlFor = (src) => src.file
    ? `ProductImage?id=${Number(id)}&file=${encodeURIComponent(src.file)}`
    : productImage(id, src.view);

  setProductImage(main, id, "front");
  main.alt = currentProduct ? currentProduct.name : "";

  thumbs.innerHTML = sources.map((src, i) => `
    <button class="thumb ${i === 0 ? "is-active" : ""}" type="button"
            data-view="${src.view || ""}" data-file="${escapeHTML(src.file || "")}">
      ${src.file
        ? `<img src="${urlFor(src)}" alt="" onerror="this.closest('.thumb').remove()" />`
        : `<img ${productImgAttrs(id, src.view, "remove-thumb")} alt="" />`}
    </button>`).join("");

  // Assigned (not added) so reloading after a review does not stack handlers.
  thumbs.onclick = (e) => {
    const btn = e.target.closest(".thumb");
    if (!btn) return;
    const shown = btn.querySelector("img");
    main.style.opacity = "0";
    setTimeout(() => {
      if (btn.dataset.view) {
        setProductImage(main, id, btn.dataset.view);
        // Reuse the URL the thumbnail actually loaded from.
        if (shown && shown.currentSrc) main.src = shown.currentSrc;
      } else {
        main.onerror = () => { main.onerror = null; main.src = BM_FALLBACK_IMG; };
        main.src = urlFor({ file: btn.dataset.file });
      }
      main.style.opacity = "1";
    }, 140);
    thumbs.querySelectorAll(".thumb").forEach((t) => t.classList.toggle("is-active", t === btn));
  };
}

function renderSpecs(specs) {
  const section = document.getElementById("specsSection");
  if (!specs.length) { section.hidden = true; return; }
  section.hidden = false;
  document.getElementById("specBody").innerHTML = specs
    .map((s) => `<tr><th scope="row">${escapeHTML(s.key)}</th><td>${escapeHTML(s.value)}</td></tr>`)
    .join("");
}

function renderRating(avg, count) {
  const wrap = document.getElementById("pdpRating");
  if (!count) { wrap.hidden = true; return; }
  wrap.hidden = false;
  const n = Math.round(avg);
  document.getElementById("pdpStars").textContent = "★".repeat(n) + "☆".repeat(5 - n);
  document.getElementById("pdpRatingText").textContent =
    `${avg.toFixed(1)} from ${count} review${count === 1 ? "" : "s"}`;
}

function renderReviews(reviews) {
  const list = document.getElementById("reviewList");
  if (!reviews.length) {
    list.innerHTML = `<p class="muted small">No reviews yet. If you own this, yours would be the first.</p>`;
    return;
  }
  list.innerHTML = reviews.map((r) => {
    const date = r.createdAt
      ? new Date(r.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
      : "";
    const who = r.user && r.user.fullName ? r.user.fullName : "Verified buyer";
    return `
      <article class="review">
        <div class="review__head">
          <span class="review__stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
          <span class="review__meta">${escapeHTML(who)} · ${date}</span>
        </div>
        <p>${escapeHTML(r.comment || "")}</p>
      </article>`;
  }).join("");
}

function renderRelated(list) {
  const section = document.getElementById("relatedSection");
  if (!list.length) { section.hidden = true; return; }
  section.hidden = false;
  document.getElementById("relatedGrid").innerHTML = list.map(productCardHTML).join("");
}

/* ── Buying ── */
function wireBuy(p) {
  const btn = document.getElementById("addToCart");
  const stock = stockState(p.qty);
  if (stock.cls === "stock--out") {
    btn.textContent = "Out of stock";
    btn.disabled = true;
  } else {
    btn.disabled = false;
    btn.addEventListener("click", () => addProductToCart(p.id, btn, qty));
  }

  document.getElementById("wishBtn").addEventListener("click", function () {
    toggleFav(this, null, p.id);
  });
}

function stepQty(delta) {
  const max = currentProduct ? (parseInt(currentProduct.qty, 10) || 1) : 1;
  qty = Math.min(Math.max(1, qty + delta), Math.max(1, max));
  document.getElementById("qtyValue").textContent = qty;
}

/* ── Review form ── */
function wireReviewForm() {
  const stars = document.getElementById("starsInput");
  stars.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    pendingRating = parseInt(btn.dataset.val, 10);
    stars.querySelectorAll("button").forEach((b) =>
      b.classList.toggle("on", parseInt(b.dataset.val, 10) <= pendingRating));
  });

  document.getElementById("reviewForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = productId();
    if (!id) return;
    if (!pendingRating) { showToast("Choose a star rating first."); return; }

    const comment = document.getElementById("reviewComment").value.trim();
    try {
      const body = new URLSearchParams({ prId: id, rating: pendingRating, comment });
      const res = await fetch("AddReview", { method: "POST", body });
      const json = await res.json();
      showToast(json.message || "");
      if (json.status) {
        e.target.reset();
        pendingRating = 0;
        stars.querySelectorAll("button").forEach((b) => b.classList.remove("on"));
        loadProduct();
      }
    } catch (err) {
      showToast("Could not post your review.");
    }
  });
}

/* ── Helpers ── */
function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value ?? "";
}

function showUnavailable(message) {
  setText("pdpName", "Product unavailable");
  setText("pdpDesc", message);
  setText("crumbName", "Unavailable");
  const btn = document.getElementById("addToCart");
  if (btn) { btn.disabled = true; btn.textContent = "Unavailable"; }
  ["specsSection", "relatedSection"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
}