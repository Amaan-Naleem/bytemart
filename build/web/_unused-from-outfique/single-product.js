/* ═══════════════════════════════════════════════════════════
   OUTFIQUE — Single product page data (LoadSingleProduct servlet)
   ═══════════════════════════════════════════════════════════ */

const COLOR_MAP = {
    "black": "#1a1a1a",
    "white": "#f5f2ec",
    "blue": "#3b5b8f",
    "navy": "#22304a",
    "purple": "#7b5ea7",
    "red": "#a83232",
    "green": "#4a6b4f",
    "camel": "#c9a877",
    "beige": "#d8c9a8",
    "brown": "#6b4f3a",
    "grey": "#8a8a8a",
    "gray": "#8a8a8a",
    "pink": "#d98fa5",
    "yellow": "#d9b84a",
    "orange": "#cf7f3e",
    "cream": "#efe8d8"
};

document.addEventListener("DOMContentLoaded", loadData);

async function loadData() {
    const productId = new URLSearchParams(window.location.search).get("id");
    if (!productId || !/^\d+$/.test(productId)) {
        showProductUnavailable("We couldn't find that piece.");
        return;
    }

    try {
        const response = await fetch("LoadSingleProduct?id=" + productId);
        const json = response.ok ? await response.json() : {status: false};
        if (!json.status) {
            showProductUnavailable(json.message || "We couldn't find that piece.");
            return;
        }
        renderProduct(json.product);
        renderSimilarProducts(json.productList || []);
    } catch (e) {
        showProductUnavailable("Something went wrong. Please try again shortly.");
    }
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value ?? "";
}

function renderProduct(p) {
    const front = `product-images/${p.id}/Front View.png`;
    document.title = `${p.name} — Outfique`;
    setText("crumb-name", p.name);

    const mainImage = document.getElementById("mainImage");
    mainImage.src = front;
    mainImage.alt = p.name;

    [["thumbImg1", "Front View.png"], ["thumbImg2", "Back View.png"], ["thumbImg3", "Folded View.png"]]
            .forEach(([id, file]) => {
                const img = document.getElementById(id);
                img.src = `product-images/${p.id}/${file}`;
                img.onerror = () => {
                    img.onerror = null;
                    img.src = front;
                };
            });

    document.getElementById("sizeOptions").innerHTML =
            `<span class="spec-chip">${escapeHTML(p.size ? p.size.name : "—")}</span>`;

    setProductColor(p.color ? p.color.name : "");
    setText("product-title", p.name);
    setText("brand-name", p.brand ? p.brand.name : "");
    setText("model-name", p.model ? p.model.name : "");
    setText("product-price", formatPrice(p.price));
    setText("product-description", p.description || "");
    setText("product-qualty", p.condition ? p.condition.name : "");

    const addBtn = document.getElementById("add-to-cart-main");
    addBtn.disabled = false;
    addBtn.addEventListener("click", () => {
        const qty = parseInt(document.getElementById("add-to-cart-qty").textContent, 10) || 1;
        addProductToCart(p.id, addBtn, qty);
    });
}

function setProductColor(colorName) {
    const hex = COLOR_MAP[(colorName || "").toLowerCase().trim()] || "#c9a877";
    document.getElementById("product-color").innerHTML =
            `<span class="swatch" style="--c:${hex}"></span> ${escapeHTML(colorName || "—")}`;
}

function renderSimilarProducts(list) {
    const section = document.getElementById("similarSection");
    const grid = document.getElementById("smiler-product-main");
    if (!list.length) {
        section.hidden = true;
        return;
    }
    grid.innerHTML = list.map((p, i) => productCardHTML(p, (i * 0.08).toFixed(2))).join("");
}

function showProductUnavailable(message) {
    document.title = "Piece unavailable — Outfique";
    setText("crumb-name", "Unavailable");
    setText("product-title", "Piece unavailable");
    setText("product-price", "");
    setText("product-description", message);
    document.getElementById("add-to-cart-main").disabled = true;
    document.getElementById("similarSection").hidden = true;
}