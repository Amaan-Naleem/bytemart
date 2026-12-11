/* ==========================================================================
   BYTEMART — home page data loaders (servlet calls)
   ========================================================================== */

const NEW_ARRIVALS_LIMIT = 8;

async function CheckSessionCart() {
    try {
        await fetch("CheckSessionCart");
    } catch (e) {
        /* A cold cart is not worth interrupting the page for. */
    }
}

async function loadnewArrivals() {
    const container = document.getElementById("productsGrid");
    if (!container) return;

    try {
        const response = await fetch("LoadNewArrivals");
        const json = response.ok ? await response.json() : { status: false };

        if (!json.status) {
            container.innerHTML = `<p class="muted small">Could not load new arrivals. Please refresh.</p>`;
            return;
        }

        const list = json.productList || [];
        window.__bmNewArrivals = list;

        if (!list.length) {
            container.innerHTML = `<p class="muted small">Nothing listed yet. Products added in the admin panel appear here.</p>`;
            return;
        }

        container.innerHTML = list.slice(0, NEW_ARRIVALS_LIMIT).map(productCardHTML).join("");
    } catch (e) {
        container.innerHTML = `<p class="muted small">Could not load new arrivals. Please refresh.</p>`;
    }
}

/* ── Notifications kept for the pages that already call them ── */
function showPremiumError(message) {
    if (typeof showToast === "function") showToast(message);
}

function showNotifySuccess(message) {
    if (typeof showToast === "function") showToast(message);
}

function hidePremiumError() { /* toast clears itself */ }
function hideNotifySuccess() { /* toast clears itself */ }
