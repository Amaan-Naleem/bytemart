
async function loadCartItems() {
    const response = await fetch("LoadCartItems");

    if (response.ok) {
        const json = await response.json();

        if (json.status) {
            const cart_item_container = document.getElementById("cart-item-container");
            let total = 0;
            let totalQty = 0;

            cart_item_container.innerHTML = "";

            json.cartItem.forEach(cart => {
                let productSubTotal = cart.product.price * cart.qty;
                total += productSubTotal;
                totalQty += cart.qty;

                let tableData = `
          <tr class="item" id="cart-item-row" data-cart-id="${cart.id}" style="--i:0">
            <td class="product-remove"><button class="remove" aria-label="Remove"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></td>
            <td class="product-thumbnail"><div class="item__media"><img src="product-images/${cart.product.id}/Front View.png" alt="product"></div></td>
            <td class="product-title">
              <p class="item__cat">Category</p>
              <h3 class="item__name">${cart.product.name}</h3>
              <div class="item__meta">
                <span>
                    <i class="swatch" style="background-color: ${cart.product.color.name}"></i>
                    <b class="item__color">${cart.product.color.name}</b>
                </span>
                <span class="item__size">${cart.product.size.name}</span>
              </div>
            </td>
            <td class="product-price item__unit" data-title="Price">${new Intl.NumberFormat(
                        "en-US",
                        {minimumFractionDigits: 2}
                ).format(cart.product.price)}</td>
            <td class="product-quantity" data-title="Quantity"><div class="qty"><button data-step="-1" aria-label="Decrease">–</button><output>${cart.qty}</output><button data-step="1" aria-label="Increase">+</button></div></td>
            <td class="product-subtotal item__total" data-title="Subtotal">${new Intl.NumberFormat(
                        "en-US",
                        {minimumFractionDigits: 2}
                ).format(productSubTotal)}</td>
          </tr>
`;

                cart_item_container.innerHTML += tableData;
            });
            document.getElementById("total").innerHTML = new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(total);

        } else if (json.message === "Your cart Is Empty !") {
            document.getElementById("cart-item-container").innerHTML = "";
            document.getElementById("total").innerHTML = "0.00";
        } else {
            showPremiumError(json.message);
        }
    } else {
        showPremiumError("Cart Item Loading Failed !");
    }
}

// Premium error notification function
function showPremiumError(message) {
    let errorNotification = document.getElementById('premium-error-notification');

    if (!errorNotification) {
        errorNotification = document.createElement('div');
        errorNotification.id = 'premium-error-notification';
        errorNotification.className = 'error-notification';
        errorNotification.innerHTML = `
            <div class="notification-border"></div>
            <div class="notification-content">
                <div class="error-icon">
                    <svg viewBox="0 0 24 24">
                        <path fill="currentColor" d="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z" />
                    </svg>
                </div>
                <div class="error-content">
                    <div class="error-header">
                        <h3 class="error-title">Error Occurred</h3>
                        <span class="error-time">Just now</span>
                    </div>
                    <p class="error-message">${message}</p>
                </div>
                <button class="close-btn" id="closeErrorBtn">
                    <svg viewBox="0 0 24 24">
                        <path fill="currentColor" d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L19,6.41Z" />
                    </svg>
                </button>
            </div>
            <div class="error-progress"></div>
        `;
        document.body.appendChild(errorNotification);

        document.getElementById('closeErrorBtn').addEventListener('click', hidePremiumError);
    } else {
        errorNotification.querySelector('.error-message').textContent = message;
        errorNotification.querySelector('.error-time').textContent = 'Just now';

        const progress = errorNotification.querySelector('.error-progress');
        progress.style.width = '100%';
        progress.style.animation = 'none';
        progress.offsetHeight;
        progress.style.animation = 'progressAnimation 5s linear forwards';
    }

    errorNotification.classList.add('show-notification');

    setTimeout(hidePremiumError, 5000);
}

function hidePremiumError() {
    const errorNotification = document.getElementById('premium-error-notification');

    if (errorNotification) {
        errorNotification.classList.remove('show-notification');
        errorNotification.classList.add('hide-notification');

        setTimeout(() => {
            if (errorNotification.parentNode) {
                errorNotification.parentNode.removeChild(errorNotification);
            }
        }, 300);
    }
}

// notify-success.js
function showNotifySuccess(message, animation = 'notify-slide') {
    let ns = document.getElementById('notify-success-root');

    if (!ns) {
        ns = document.createElement('div');
        ns.id = 'notify-success-root';
        ns.className = `notify-success-root ${animation}`;
        ns.innerHTML = `
            <div class="notify-left-border"></div>
            <div class="notify-icon">
                <div class="notify-icon-bg"></div>
                <i class="fas fa-check-circle"></i>
            </div>
            <div class="notify-content">
                <div class="notify-header">
                    <h3 class="notify-title">Success</h3>
                    <span class="notify-time">Just now</span>
                </div>
                <p class="notify-message">${message}</p>
                <div class="notify-progress"><div class="notify-progress-fill"></div></div>
            </div>
            <button class="notify-close-btn" id="notifyCloseBtn">
                <i class="fas fa-times"></i>
            </button>
        `;
        document.body.appendChild(ns);
        document.getElementById('notifyCloseBtn').addEventListener('click', hideNotifySuccess);
    } else {
        ns.querySelector('.notify-message').textContent = message;
        ns.querySelector('.notify-time').textContent = 'Just now';
        const progress = ns.querySelector('.notify-progress');
        progress.innerHTML = '<div class="notify-progress-fill"></div>';
        ns.className = `notify-success-root ${animation}`;
    }

    clearTimeout(ns.dismissTimer);
    ns.dismissTimer = setTimeout(hideNotifySuccess, 5000);
}

function hideNotifySuccess() {
    const ns = document.getElementById('notify-success-root');

    if (ns) {
        ns.className = 'notify-success-root notify-hide';

        setTimeout(() => {
            if (ns.parentNode)
                ns.parentNode.removeChild(ns);
        }, 600);
    }
}

// ---- Quantity (+/-) and remove: saved to the database, then the cart is reloaded ----
let cartBusy = false;

async function postCartAction(url) {
    if (cartBusy) return;
    cartBusy = true;
    try {
        const response = await fetch(url);
        if (response.ok) {
            const json = await response.json();
            if (!json.status) showPremiumError(json.message);
        } else {
            showPremiumError("Cart update failed !");
        }
    } catch (e) {
        showPremiumError("Cart update failed !");
    } finally {
        cartBusy = false;
        await loadCartItems();
    }
}

document.getElementById("cart-item-container").addEventListener("click", e => {
    const row = e.target.closest("tr[data-cart-id]");
    if (!row) return;
    const cartId = row.dataset.cartId;

    const stepBtn = e.target.closest("button[data-step]");
    if (stepBtn) {
        postCartAction("UpdateCartQty?cartId=" + cartId + "&step=" + stepBtn.dataset.step);
        return;
    }
    if (e.target.closest(".remove")) {
        postCartAction("RemoveFromCart?cartId=" + cartId);
    }
});