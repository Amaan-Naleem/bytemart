/* ==========================================================================
   BYTEMART — shared header and footer
   Injected into <div id="siteNav"> / <div id="siteFoot"> so every page
   carries the same navigation without duplicating the markup.
   ========================================================================== */

const NAV_ITEMS = [
  ["product.html", "Shop all"],
  ["product.html?category=Laptops", "Laptops"],
  ["product.html?category=Components", "Components"],
  ["product.html?category=Peripherals", "Peripherals"],
  ["compare.html", "Compare"],
  ["about.html", "About"],
];

function renderChrome() {
  const navHost = document.getElementById("siteNav");
  const here = location.pathname.split("/").pop() || "index.html";
  const search = location.search;

  if (navHost) {
    navHost.outerHTML = `
<header class="site-nav">
  <div class="site-nav__inner">
    <a href="index.html" class="logo"><span class="logo__mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path class="logo__pins" d="M4.5 11.5H11M4.5 20.5H11M21.5 12H27.5M22.5 20H27.5"/><circle cx="4.5" cy="11.5" r="1.7"/><circle cx="4.5" cy="20.5" r="1.7"/><circle cx="27.5" cy="12" r="1.7"/><circle cx="27.5" cy="20" r="1.7"/><path class="logo__b" d="M11 7.5v17M11 7.5h6.3a4.2 4.2 0 0 1 0 8.4H11M11 15.9h7.3a4.3 4.3 0 0 1 0 8.6H11"/></svg></span><span class="logo__word">Byte<span>Mart</span></span></a>

    <nav class="nav-links" id="navLinks">
      ${NAV_ITEMS.map(([href, label]) => {
        const current = href === here + search || (href.split("?")[0] === here && !href.includes("?") && !search);
        return `<a href="${href}"${current ? ' aria-current="page"' : ""}>${label}</a>`;
      }).join("")}
    </nav>

    <div class="nav-tools">
      <button class="icon-btn" onclick="toggleTheme()" aria-label="Switch between light and dark">
        <svg id="themeIconMoon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        <svg id="themeIconSun" viewBox="0 0 24 24" style="display:none"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>
      </button>

      <a class="icon-btn" href="admin-signin.html" aria-label="Admin panel" title="Admin panel">
        <svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/></svg>
      </a>

      <a class="icon-btn" href="my-profile.html" aria-label="Your account">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
      </a>

      <div class="nav-cart" id="cartWrap" style="position:relative">
        <button class="icon-btn" id="cartBtn" aria-label="Your cart" aria-expanded="false" onclick="toggleCartPreview(event)">
          <svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <span class="icon-btn__count" id="cartBadge" hidden>0</span>
        </button>
        <div class="cart-pop" id="cartPreview" role="dialog" aria-label="Cart preview">
          <div class="cart-pop__head"><b>Your cart</b><span id="cpCount">0 items</span></div>
          <div class="cart-pop__body" id="cpBody"><p class="cart-pop__empty">Your cart is empty.</p></div>
          <div class="cart-pop__foot">
            <div class="cart-pop__total"><span>Subtotal</span><strong class="price" id="cpTotal">Rs. 0.00</strong></div>
            <a class="btn btn--primary btn--block" href="cart.html">View cart</a>
          </div>
        </div>
      </div>

      <button class="icon-btn nav-burger" onclick="toggleNav()" aria-label="Open the menu">
        <svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
      </button>
    </div>
  </div>
</header>`;
  }

  const footHost = document.getElementById("siteFoot");
  if (footHost) {
    footHost.outerHTML = `
<footer class="site-foot">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a href="index.html" class="logo"><span class="logo__mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path class="logo__pins" d="M4.5 11.5H11M4.5 20.5H11M21.5 12H27.5M22.5 20H27.5"/><circle cx="4.5" cy="11.5" r="1.7"/><circle cx="4.5" cy="20.5" r="1.7"/><circle cx="27.5" cy="12" r="1.7"/><circle cx="27.5" cy="20" r="1.7"/><path class="logo__b" d="M11 7.5v17M11 7.5h6.3a4.2 4.2 0 0 1 0 8.4H11M11 15.9h7.3a4.3 4.3 0 0 1 0 8.6H11"/></svg></span><span class="logo__word">Byte<span>Mart</span></span></a>
        <p class="small muted" style="margin-top:var(--s-3)">
          Computer hardware, specified honestly. 123 Galle Road, Colombo.
        </p>
      </div>
      <div>
        <h4>Shop</h4>
        <ul>
          <li><a href="product.html">All products</a></li>
          <li><a href="product.html?category=Laptops">Laptops</a></li>
          <li><a href="product.html?category=Components">Components</a></li>
          <li><a href="compare.html">Compare</a></li>
        </ul>
      </div>
      <div>
        <h4>Help</h4>
        <ul>
          <li><a href="faq.html">FAQ</a></li>
          <li><a href="shipping-returns.html">Shipping and returns</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="my-profile.html">Order status</a></li>
        </ul>
      </div>
      <div>
        <h4>Company</h4>
        <ul>
          <li><a href="about.html">About</a></li>
          <li><a href="privacy.html">Privacy</a></li>
          <li><a href="terms.html">Terms</a></li>
          <li><a href="admin-signin.html">Staff sign in</a></li>
        </ul>
      </div>
    </div>
    <div class="foot-note">
      <span>© 2026 ByteMart</span>
      <span>Prices include VAT</span>
    </div>
  </div>
</footer>`;
  }

  if (typeof applyTheme === "function") {
    applyTheme(document.documentElement.getAttribute("data-theme") || "light");
  }
  if (typeof refreshCartCount === "function") refreshCartCount();
}

document.addEventListener("DOMContentLoaded", renderChrome);