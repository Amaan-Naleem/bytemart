/* ═══════════════════════════════════════════════════════════
   OUTFIQUE — Products page data
   · LoadData        → filter options + full live product list
   · SearchProducts  → server-side filters (brand, colour, price…)
   · Category        → applied to the returned list, driven by
                       the sidebar or by ?category=Women (index.html tiles)
   ═══════════════════════════════════════════════════════════ */

const DEFAULT_PAGE_HEADING = 'The <em>Boutique</em>';

async function viewAllProducts() {
    const response = await fetch("LoadData");
    if (response.ok) {
        const json = await response.json();
        if (json.status) {
            loadOption("brand", json.brandList, "name");
            loadOption("condition", json.conditionList, "name");
            loadOption("color", json.colorList, "name");
            loadOption("category", json.categoryList, "name");
            loadOption("model", json.modelList, "name");
            loadOption("size", json.sizeList, "name");

            const presetCategory = getCategoryFromUrl();
            if (presetCategory) {
                selectCategoryOption(presetCategory);
                setPageHeading(presetCategory);
            }
            updateProductView(json.productList, presetCategory);
        } else {
            showNotify("Something Went Wrong !");
        }
    } else {
        showNotify("Something Went Wrong !");
    }
}

function loadOption(prefix, dataList, property) {
    const options = document.getElementById(prefix + "-option");
    const template = document.getElementById(prefix + "-li");
    if (!options || !template)
        return;

    options.innerHTML = "";

    dataList.forEach(item => {
        const clone = template.cloneNode(true);
        clone.removeAttribute("id");
        clone.classList.remove("choosen", "ofq-chip--active", "ofq-swatch--active", "ofq-tpl");

        const target = clone.querySelector("#" + prefix + "-a");
        if (!target)
            return;
        target.removeAttribute("id");

        const input = clone.querySelector("input");
        if (input) {
            input.removeAttribute("id");
            input.type = "radio";
            input.name = prefix;
            input.value = item.id;
            input.dataset.name = item[property];
            input.checked = false;
        }

        if (prefix === "color") {
            clone.style.borderColor = "black";
            clone.style.setProperty("--sw", item[property]);
            clone.dataset.color = item[property];
            target.style.backgroundColor = item[property];
        } else {
            clone.dataset[prefix] = item[property];
            target.innerHTML = item[property];
        }

        options.appendChild(clone);
    });
}

async function searchProducts(firstResult) {

    const brand_option = document.querySelector('#brand-option input[name="brand"]:checked')?.dataset.name;


    const category_option = document.querySelector('#category-option input[name="category"]:checked')?.dataset.name;


    const model_option = document.querySelector('#model-option input[name="model"]:checked')?.dataset.name;


    const conditionEl = document.querySelector("#condition-option .choosen");
    const condition_option = conditionEl ? (conditionEl.dataset.condition || conditionEl.textContent.trim()) : undefined;


    const sizeEl = document.querySelector("#size-option .choosen");
    const size_option = sizeEl ? (sizeEl.dataset.size || sizeEl.textContent.trim()) : undefined;


    const color_option = document.querySelector("#color-option .choosen")?.dataset.color;


    const price_range_start = window.ofqPriceRange.start;
    const price_range_end = window.ofqPriceRange.end;


    const data = {
        firstResult: firstResult,
        brand_option: brand_option,
        category_option: category_option,
        model_option: model_option,
        condition_option: condition_option,
        size_option: size_option,
        color_option: color_option,
        price_range_start: price_range_start,
        price_range_end: price_range_end

    };
    const dataJSON = JSON.stringify(data);
    const response = await fetch("SearchProducts",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"

                },
                body: dataJSON

            }
    );

    if (response.ok) {
        const json = await response.json();
        if (json.status) {
            updateProductView(json.productList, category_option || "");
        } else {
            showNotify("Something went wrong Please Try Again Later!");
        }
    } else {
        showNotify("Something went wrong Please Try Again Later!");
    }

}

/* ── Category helpers ── */

function getCategoryFromUrl() {
    return new URLSearchParams(window.location.search).get("category") || "";
}

function selectCategoryOption(name) {
    const wanted = name.trim().toLowerCase();
    const input = [...document.querySelectorAll('#category-option input[name="category"]')]
            .find(el => (el.dataset.name || "").trim().toLowerCase() === wanted);
    if (input)
        input.checked = true;
    return Boolean(input);
}

function setPageHeading(categoryName) {
    const title = document.getElementById("pageTitle");
    if (!title)
        return;
    if (categoryName) {
        title.textContent = categoryName;
        document.title = categoryName + " — Outfique";
    } else {
        title.innerHTML = DEFAULT_PAGE_HEADING;
        document.title = "Shop — Outfique";
    }
}

/* ── Rendering: every card uses the index.html "Season Picks" design ── */

function updateProductView(productList, categoryName = "") {
    const container = document.getElementById("st-product-container");
    const countEl = document.getElementById("all-item-count");

    const wanted = (categoryName || "").trim().toLowerCase();
    const list = wanted
            ? productList.filter(p => p.category && String(p.category.name).trim().toLowerCase() === wanted)
            : productList;

    if (countEl)
        countEl.textContent = list.length;

    if (list.length === 0) {
        const label = categoryName ? escapeHTML(categoryName) : "";
        container.innerHTML = `
            <div class="ofq-empty">
                <div class="ofq-empty-icon"><i class="fa-regular fa-gem"></i></div>
                <h3 class="ofq-empty-title">No products found.</h3>
                <p class="ofq-empty-text">${label
                        ? `There are no ${label} pieces available right now. Check back soon.`
                        : "Try refining your filters — the perfect piece may be one step away."}</p>
            </div>`;
        return;
    }

    container.innerHTML = `<div class="products-grid ofq-grid">${
            list.map((product, i) => productCardHTML(product, (i % 8) * 0.06)).join("")
    }</div>`;

    if (typeof hookMagnetic === "function") hookMagnetic();
    if (typeof hookCursorTargets === "function") hookCursorTargets();
}

/* ── Sidebar "Clear all" resets every filter and reloads the list ── */
document.addEventListener("DOMContentLoaded", () => {
    const clearBtn = document.querySelector(".ofq-clear-btn");
    if (!clearBtn)
        return;
    clearBtn.addEventListener("click", () => {
        document.querySelectorAll("#ofqSidebar input[type='radio']").forEach(el => el.checked = false);
        document.querySelectorAll("#ofqSidebar .choosen, #ofqSidebar .ofq-chip--active, #ofqSidebar .ofq-swatch--active")
                .forEach(el => el.classList.remove("choosen", "ofq-chip--active", "ofq-swatch--active"));
        if (window.ofqResetPriceRange) window.ofqResetPriceRange();
        setPageHeading("");
        searchProducts(0);
    });
});

function showNotify(message, type = "error") {
    let bar = document.getElementById("notifyBar");
    if (!bar) {
        bar = document.createElement("div");
        bar.id = "notifyBar";
        bar.className = "notify-bar";
        bar.innerHTML = `
      <div class="notify-inner">
        <div class="icon">&#9888;</div>
        <div>
          <div class="brand">OUTFIQUE</div>
          <div id="notifyMsg" class="notify-text"></div>
        </div>
        <div class="progress"></div>
      </div>
    `;
        document.body.appendChild(bar);
    }
    const msg = bar.querySelector("#notifyMsg");
    const icon = bar.querySelector(".icon");
    const progress = bar.querySelector(".progress");
    msg.innerText = message;
    bar.className = "notify-bar " + type + " show";
    if (type === "error")
        icon.innerText = "\u274C";
    if (type === "success")
        icon.innerText = "\u2714";
    if (type === "warning")
        icon.innerText = "\u26A0";
    progress.style.animation = "none";
    progress.offsetHeight;
    progress.style.animation = "load 3s linear forwards";
    setTimeout(() => {
        bar.classList.add("hide");
    }, 2600);
    setTimeout(() => {
        bar.className = "notify-bar";
    }, 3200);
}