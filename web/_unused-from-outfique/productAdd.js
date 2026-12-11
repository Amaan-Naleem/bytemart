async function addProduct() {
    console.log("CLICKED");
    const  title = document.getElementById("pName").value;
    const  price = document.getElementById("pPrice").value;
    const  categoryId = document.getElementById("pCategory").value;
    const brandId = document.getElementById("brand").value;
    const modelId = document.getElementById("model").value;
    const  description = document.getElementById("Description").value;
    const condition = document.getElementById("pBadge").value;
    const colorId = document.getElementById("colors").value;
    const qty = document.getElementById("qtyInput").value;
    const  sizeId = document.getElementById("size").value;
    const statusId = document.getElementById("status").value;

    const image1 = document.getElementById("img1").files[0];
    const image2 = document.getElementById("img2").files[0];
    const image3 = document.getElementById("img3").files[0];



    const  form = new FormData();
    form.append("title", title);
    form.append("price", price);
    form.append("categoryId", categoryId);
    form.append("brandId", brandId);
    form.append("modelId", modelId);
    form.append("description", description);
    form.append("condition", condition);
    form.append("colorId", colorId);
    form.append("qty", qty);
    form.append("sizeId", sizeId);
    form.append("status" , statusId)
    form.append("image1", image1);
    form.append("image2", image2);
    form.append("image3", image3);

    try {
        const response = await fetch("SaveProduct", {method: "POST", body: form});
        if (response.ok) {
            const json = await response.json();
            if (json.status) {
                showNotifySuccess(json.message);
                if (typeof resetForm === "function")
                    resetForm();
            } else if (json.message === "please sign in !") {
                window.location = "signIn.html";
            } else {
                showPremiumError(json.message);
            }
        } else {
            showPremiumError("Server error (" + response.status + ") - check GlassFish log");
        }
    } catch (e) {
        showPremiumError("Request failed: " + e.message);
    }
}

// Premium error notification function
function showPremiumError(message) {
    // Create notification if it doesn't exist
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
                        <path fill="currentColor" d="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z" />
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
                        <path fill="currentColor" d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
                    </svg>
                </button>
            </div>
            <div class="error-progress"></div>
        `;
        document.body.appendChild(errorNotification);

        // Add close button event
        document.getElementById('closeErrorBtn').addEventListener('click', hidePremiumError);
    } else {
        // Update existing notification
        errorNotification.querySelector('.error-message').textContent = message;
        errorNotification.querySelector('.error-time').textContent = 'Just now';

        // Reset progress bar
        const progress = errorNotification.querySelector('.error-progress');
        progress.style.width = '100%';
        progress.style.animation = 'none';
        progress.offsetHeight; // Trigger reflow
        progress.style.animation = 'progressAnimation 5s linear forwards';
    }

    // Show with animation
    errorNotification.classList.add('show-notification');

    // Auto-hide after 5 seconds
    setTimeout(hidePremiumError, 5000);
}

function hidePremiumError() {
    const errorNotification = document.getElementById('premium-error-notification');
    if (errorNotification) {
        errorNotification.classList.remove('show-notification');
        errorNotification.classList.add('hide-notification');

        // Remove element after animation completes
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