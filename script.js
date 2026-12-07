/**
 * Kairo Gear — Storefront Application (Version 1)
 * Clean, modular Vanilla JS managing catalog filtering, live search,
 * product details modal, and slide-over shopping cart state.
 */

(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // Constants & Catalog Data
  // ---------------------------------------------------------------------------

  const CATEGORIES = ["All", "Audio", "Desk Setup", "Accessories"];
  const CART_STORAGE_KEY = "kairo_gear_cart_v1";

  /**
   * 8 realistic mock products priced in INR using local .avif photography.
   */
  const PRODUCTS = [
    {
      id: "kg-audio-01",
      name: "Kairo Studio ANC Headphones",
      category: "Audio",
      price: 12999,
      description:
        "Wireless over-ear headphones with hybrid active noise cancellation, 40-hour battery life, and plush memory foam earcups.",
      image: "images/headphones.avif",
    },
    {
      id: "kg-audio-02",
      name: "Kairo Pulse TWS Earbuds",
      category: "Audio",
      price: 4499,
      description:
        "Low-latency true wireless earbuds featuring 11mm dynamic drivers, dual-mic ENC call clarity, and IPX5 sweat resistance.",
      image: "images/earbuds.avif",
    },
    {
      id: "kg-audio-03",
      name: "Kairo Desk Mic Pro",
      category: "Audio",
      price: 6999,
      description:
        "Cardioid USB-C condenser microphone with a tactile gain dial, tap-to-mute sensor, and weighted acoustic desk stand.",
      image: "images/deskmic.avif",
    },
    {
      id: "kg-desk-01",
      name: "Kairo Tactile 75% Keyboard",
      category: "Desk Setup",
      price: 5499,
      description:
        "Hot-swappable wireless mechanical keyboard with gasket-mounted acoustics, double-shot PBT keycaps, and an aluminum rotary knob.",
      image: "images/keyboard.avif",
    },
    {
      id: "kg-acc-01",
      name: "Kairo Merino Desk Mat",
      category: "Desk Setup",
      price: 1899,
      description:
        "900 x 400mm merino wool felt and natural cork desk mat with anti-fray stitched edges for quiet, cushioned wrist support.",
      image: "images/deskmat.avif",
    },
    {
      id: "kg-desk-03",
      name: "Kairo Dual-Arm Monitor Light",
      category: "Desk Setup",
      price: 1999,
      description:
        "Asymmetric glare-free LED light bar with a wireless rotary dimmer puck and stepless warm-to-cool color temperature.",
      image: "images/monitorlight.avif",
    },
    {
      id: "kg-desk-02",
      name: "Kairo Aero Ergonomic Mouse",
      category: "Accessories",
      price: 1299,
      description:
        "Ultra-light 58g wireless mouse powered by a 26,000 DPI optical sensor, silent micro-switches, and tri-mode connectivity.",
      image: "images/mouse.avif",
    },
    {
      id: "kg-acc-02",
      name: "Kairo 100W GaN Charging Hub",
      category: "Accessories",
      price: 2299,
      description:
        "Compact 4-port USB-C and USB-A GaN fast charger with smart power allocation for laptops, tablets, and phones simultaneously.",
      image: "images/charginghub.avif",
    },
  ];

  const LEGAL_DOCS = {
    privacy: {
      badge: "Client-Side Demo Notice",
      title: "Privacy Policy",
      paragraphs: [
        "Kairo Gear is a 100% client-side demo store running locally in your browser.",
        "No backend database, external analytics trackers, or third-party tracking cookies are used on this site.",
        "Any Name or Delivery City you enter in the Demo Checkout form exists only temporarily in browser memory during your current session to display the simulated order confirmation and is never transmitted or stored externally.",
      ],
      bullets: [
        "Cart item quantities are saved only in your browser's localStorage on your own device.",
        "Refreshing or clearing your browser data resets local demo state without affecting any external server.",
      ],
    },
    terms: {
      badge: "DEVINTCO Prototype",
      title: "Terms & Conditions",
      paragraphs: [
        "Kairo Gear is an educational and portfolio prototype built under DEVINTCO.",
        "All products, specifications, images, stock availability, and INR prices shown on this storefront are fictional mock data created solely for demonstration.",
        "No real commercial transactions, sales contracts, warranties, or customer accounts are formed through this website.",
      ],
      bullets: [],
    },
    disclaimer: {
      badge: "Zero-Billing Policy",
      title: "Demo Disclaimer",
      paragraphs: [
        "No real payments, card processing, invoicing, or financial transactions are processed anywhere on this site.",
        "No actual shipping, physical fulfillment, delivery timelines, or returns apply to any order submitted through the Demo Checkout.",
        "All storefront copy, product details, and placeholder branding remain non-binding and are pending project owner approval.",
      ],
      bullets: [],
    },
  };

  // ---------------------------------------------------------------------------
  // Application State
  // ---------------------------------------------------------------------------

  const state = {
    products: PRODUCTS,
    activeCategory: "All",
    searchQuery: "",
    cart: loadCartFromStorage(), // Array of { productId: string, quantity: number }
    isCartOpen: false,
    selectedProductId: null,
    isCheckoutOpen: false,
    confirmedOrder: null,
    activeLegalDoc: null,
    isProfileOpen: false,
    showSessionOrders: false,
    sessionOrders: [], // Current browser session demo orders only
  };

  // ---------------------------------------------------------------------------
  // DOM References
  // ---------------------------------------------------------------------------

  const dom = {
    searchInput: document.getElementById("search-input"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    categoryFilters: document.getElementById("category-filters"),
    resultsCount: document.getElementById("results-count"),
    productGrid: document.getElementById("product-grid"),
    emptyState: document.getElementById("empty-state"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),

    profileToggleBtn: document.getElementById("profile-toggle-btn"),
    cartToggleBtn: document.getElementById("cart-toggle-btn"),
    cartCountBadge: document.getElementById("cart-count-badge"),
    cartDrawer: document.getElementById("cart-drawer"),
    closeCartBtn: document.getElementById("close-cart-btn"),
    cartDrawerSubtitle: document.getElementById("cart-drawer-subtitle"),
    cartItemsContainer: document.getElementById("cart-items-container"),
    cartSubtotal: document.getElementById("cart-subtotal"),
    cartShipping: document.getElementById("cart-shipping"),
    cartTotal: document.getElementById("cart-total"),
    checkoutBtn: document.getElementById("checkout-btn"),

    overlayBackdrop: document.getElementById("overlay-backdrop"),
    productModal: document.getElementById("product-modal"),
    closeModalBtn: document.getElementById("close-modal-btn"),
    productModalContent: document.getElementById("product-modal-content"),
    checkoutModal: document.getElementById("checkout-modal"),
    closeCheckoutBtn: document.getElementById("close-checkout-btn"),
    checkoutModalContent: document.getElementById("checkout-modal-content"),
    footerLegalNav: document.getElementById("footer-legal-nav"),
    legalModal: document.getElementById("legal-modal"),
    closeLegalBtn: document.getElementById("close-legal-btn"),
    legalModalContent: document.getElementById("legal-modal-content"),
    profileModal: document.getElementById("profile-modal"),
    closeProfileBtn: document.getElementById("close-profile-btn"),
    profileModalContent: document.getElementById("profile-modal-content"),
    toast: document.getElementById("toast"),
  };

  let toastTimerId = null;
  let toastHideTimerId = null;

  // ---------------------------------------------------------------------------
  // Utilities & Selectors
  // ---------------------------------------------------------------------------

  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  function formatINR(amount) {
    return inrFormatter.format(amount);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Generates a crisp offline-safe SVG placeholder if an external image fails to load.
   */
  function createSvgFallback(title, category) {
    const safeTitle = escapeHtml(title);
    const safeCategory = escapeHtml(category.toUpperCase());
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EFF6FF"/>
            <stop offset="100%" stop-color="#E2E8F0"/>
          </linearGradient>
        </defs>
        <rect width="640" height="480" fill="url(#bg)"/>
        <circle cx="320" cy="200" r="56" fill="#2563EB" fill-opacity="0.12"/>
        <circle cx="320" cy="200" r="26" fill="#2563EB"/>
        <text x="320" y="294" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" letter-spacing="2" fill="#2563EB">${safeCategory}</text>
        <text x="320" y="328" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#0F172A">${safeTitle}</text>
      </svg>
    `.trim();
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function findProductById(productId) {
    return state.products.find((product) => product.id === productId) || null;
  }

  function getFilteredProducts() {
    const query = state.searchQuery.trim().toLowerCase();

    return state.products.filter((product) => {
      const matchesCategory =
        state.activeCategory === "All" || product.category === state.activeCategory;
      if (!matchesCategory) return false;

      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
      );
    });
  }

  function getCartDetails() {
    const detailedItems = state.cart
      .map((entry) => {
        const product = findProductById(entry.productId);
        if (!product) return null;
        return {
          product,
          quantity: entry.quantity,
          lineTotal: product.price * entry.quantity,
        };
      })
      .filter(Boolean);

    const totalItems = detailedItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const shipping = 0; // Free express shipping in Version 1
    const total = subtotal + shipping;

    return {
      items: detailedItems,
      totalItems,
      subtotal,
      shipping,
      total,
    };
  }

  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.productId === "string" &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0
      );
    } catch {
      return [];
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  // ---------------------------------------------------------------------------
  // State Mutations
  // ---------------------------------------------------------------------------

  function setCategory(category) {
    state.activeCategory = category;
    renderCatalog();
  }

  function setSearchQuery(query) {
    state.searchQuery = query;
    dom.clearSearchBtn.hidden = query.length === 0;
    renderCatalog();
  }

  function resetFilters() {
    state.activeCategory = "All";
    state.searchQuery = "";
    dom.searchInput.value = "";
    dom.clearSearchBtn.hidden = true;
    renderCatalog();
  }

  function addToCart(productId, quantity = 1) {
    const product = findProductById(productId);
    if (!product) return;

    const existing = state.cart.find((item) => item.productId === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      state.cart.push({ productId, quantity });
    }

    saveCartToStorage();
    renderCart();
    showToast(`Added ${product.name} to cart!`);
  }

  function updateCartQuantity(productId, delta) {
    const index = state.cart.findIndex((item) => item.productId === productId);
    if (index === -1) return;

    const nextQuantity = state.cart[index].quantity + delta;
    if (nextQuantity <= 0) {
      state.cart.splice(index, 1);
    } else {
      state.cart[index].quantity = nextQuantity;
    }

    saveCartToStorage();
    renderCart();
  }

  function removeFromCart(productId) {
    const product = findProductById(productId);
    state.cart = state.cart.filter((item) => item.productId !== productId);
    saveCartToStorage();
    renderCart();
    if (product) {
      showToast(`Removed "${product.name}"`);
    }
  }

  function openCart() {
    state.selectedProductId = null;
    state.isCheckoutOpen = false;
    state.confirmedOrder = null;
    state.activeLegalDoc = null;
    state.isProfileOpen = false;
    state.isCartOpen = true;
    renderOverlays();
  }

  function closeCart() {
    state.isCartOpen = false;
    renderOverlays();
  }

  function openProductModal(productId) {
    if (!findProductById(productId)) return;
    state.isCartOpen = false;
    state.isCheckoutOpen = false;
    state.confirmedOrder = null;
    state.activeLegalDoc = null;
    state.isProfileOpen = false;
    state.selectedProductId = productId;
    renderProductModal();
    renderOverlays();
  }

  function closeProductModal() {
    state.selectedProductId = null;
    renderOverlays();
  }

  function openCheckoutModal() {
    const { totalItems } = getCartDetails();
    if (totalItems === 0) return;

    state.isCartOpen = false;
    state.selectedProductId = null;
    state.confirmedOrder = null;
    state.activeLegalDoc = null;
    state.isProfileOpen = false;
    state.isCheckoutOpen = true;
    renderCheckoutModal();
    renderOverlays();
  }

  function closeCheckoutModal() {
    state.isCheckoutOpen = false;
    state.confirmedOrder = null;
    renderOverlays();
  }

  function openLegalModal(docKey) {
    if (!LEGAL_DOCS[docKey]) return;
    state.isCartOpen = false;
    state.selectedProductId = null;
    state.isCheckoutOpen = false;
    state.confirmedOrder = null;
    state.isProfileOpen = false;
    state.activeLegalDoc = docKey;
    renderLegalModal();
    renderOverlays();
  }

  function closeLegalModal() {
    state.activeLegalDoc = null;
    renderOverlays();
  }

  function openProfileModal() {
    state.isCartOpen = false;
    state.selectedProductId = null;
    state.isCheckoutOpen = false;
    state.confirmedOrder = null;
    state.activeLegalDoc = null;
    state.isProfileOpen = true;
    renderProfileModal();
    renderOverlays();
  }

  function closeProfileModal() {
    state.isProfileOpen = false;
    renderOverlays();
  }

  function toggleSessionOrders() {
    state.showSessionOrders = !state.showSessionOrders;
    renderProfileModal();
  }

  function closeAllOverlays() {
    state.isCartOpen = false;
    state.selectedProductId = null;
    state.isCheckoutOpen = false;
    state.confirmedOrder = null;
    state.activeLegalDoc = null;
    state.isProfileOpen = false;
    renderOverlays();
  }

  function generateDemoOrderId() {
    const digits = 1000 + Math.floor(Math.random() * 9000);
    return `#KG-${digits}`;
  }

  function submitDemoOrder(customerName, city) {
    const { totalItems, total } = getCartDetails();
    if (totalItems === 0) return;

    const orderSummary = {
      orderId: generateDemoOrderId(),
      customerName,
      city,
      totalItems,
      total,
    };

    state.sessionOrders.unshift(orderSummary);
    state.cart = [];
    saveCartToStorage();
    renderCart();

    state.confirmedOrder = orderSummary;
    renderCheckoutModal();
  }

  // ---------------------------------------------------------------------------
  // Rendering Functions
  // ---------------------------------------------------------------------------

  function renderCategoryFilters() {
    dom.categoryFilters.innerHTML = CATEGORIES.map((category) => {
      const isActive = state.activeCategory === category;
      return `
        <button
          type="button"
          class="filter-btn ${isActive ? "is-active" : ""}"
          data-category="${escapeHtml(category)}"
          aria-pressed="${isActive}"
        >
          ${escapeHtml(category)}
        </button>
      `;
    }).join("");
  }

  function renderProductGrid() {
    const filtered = getFilteredProducts();
    const totalCount = state.products.length;

    dom.resultsCount.textContent =
      filtered.length === totalCount
        ? `Showing all ${totalCount} products`
        : `Showing ${filtered.length} of ${totalCount} products`;

    if (filtered.length === 0) {
      dom.productGrid.innerHTML = "";
      dom.emptyState.hidden = false;
      return;
    }

    dom.emptyState.hidden = true;
    dom.productGrid.innerHTML = filtered
      .map(
        (product) => `
        <article class="product-card" data-product-id="${escapeHtml(product.id)}">
          <div class="product-image-wrap">
            <img
              src="${escapeHtml(product.image)}"
              alt="${escapeHtml(product.name)}"
              class="product-image"
              loading="lazy"
              data-fallback-title="${escapeHtml(product.name)}"
              data-fallback-category="${escapeHtml(product.category)}"
              onerror="this.onerror=null;window.__kairoImageFallback&&window.__kairoImageFallback(this)"
            />
          </div>
          <div class="product-body">
            <div class="product-meta">
              <span class="category-tag">${escapeHtml(product.category)}</span>
            </div>
            <h2 class="product-title">${escapeHtml(product.name)}</h2>
            <p class="product-desc">${escapeHtml(product.description)}</p>
            <div class="product-footer">
              <div class="product-price">${formatINR(product.price)}</div>
              <div class="product-actions">
                <button
                  type="button"
                  class="btn btn-secondary"
                  data-action="view-details"
                  data-product-id="${escapeHtml(product.id)}"
                >
                  View Details
                </button>
                <button
                  type="button"
                  class="btn btn-primary"
                  data-action="add-to-cart"
                  data-product-id="${escapeHtml(product.id)}"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    attachImageFallbacks(dom.productGrid);
  }

  function renderCart() {
    const { items, totalItems, subtotal, total } = getCartDetails();

    dom.cartCountBadge.textContent = String(totalItems);
    dom.cartDrawerSubtitle.textContent =
      totalItems === 1 ? "1 item in bag" : `${totalItems} items in bag`;

    dom.cartSubtotal.textContent = formatINR(subtotal);
    dom.cartShipping.textContent = totalItems > 0 ? "Free" : "—";
    dom.cartTotal.textContent = formatINR(total);
    dom.checkoutBtn.disabled = totalItems === 0;

    if (items.length === 0) {
      dom.cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <svg
            class="cart-empty-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            aria-hidden="true"
          >
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <p>Your cart is empty</p>
          <span>Add audio or desk gear from the catalog to get started.</span>
          <button
            type="button"
            class="btn btn-secondary cart-continue-btn"
            data-action="continue-shopping"
          >
            Continue Shopping
          </button>
        </div>
      `;
      return;
    }

    dom.cartItemsContainer.innerHTML = `
      <ul class="cart-list">
        ${items
        .map(
          ({ product, quantity, lineTotal }) => `
          <li class="cart-item" data-product-id="${escapeHtml(product.id)}">
            <img
              src="${escapeHtml(product.image)}"
              alt="${escapeHtml(product.name)}"
              class="cart-item-img"
              data-fallback-title="${escapeHtml(product.name)}"
              data-fallback-category="${escapeHtml(product.category)}"
              onerror="this.onerror=null;window.__kairoImageFallback&&window.__kairoImageFallback(this)"
            />
            <div class="cart-item-info">
              <div class="cart-item-top">
                <h3 class="cart-item-name">${escapeHtml(product.name)}</h3>
                <button
                  type="button"
                  class="remove-item-btn"
                  data-action="remove-item"
                  data-product-id="${escapeHtml(product.id)}"
                  aria-label="Remove ${escapeHtml(product.name)} from cart"
                >
                  Remove
                </button>
              </div>
              <p class="cart-item-unit-price">${formatINR(product.price)} each</p>
              <div class="cart-item-bottom">
                <div class="qty-control" aria-label="Quantity for ${escapeHtml(product.name)}">
                  <button
                    type="button"
                    class="qty-btn"
                    data-action="decrease-qty"
                    data-product-id="${escapeHtml(product.id)}"
                    aria-label="Decrease quantity of ${escapeHtml(product.name)}"
                  >
                    &minus;
                  </button>
                  <span class="qty-value">${quantity}</span>
                  <button
                    type="button"
                    class="qty-btn"
                    data-action="increase-qty"
                    data-product-id="${escapeHtml(product.id)}"
                    aria-label="Increase quantity of ${escapeHtml(product.name)}"
                  >
                    +
                  </button>
                </div>
                <span class="cart-item-subtotal">${formatINR(lineTotal)}</span>
              </div>
            </div>
          </li>
        `
        )
        .join("")}
      </ul>
    `;

    attachImageFallbacks(dom.cartItemsContainer);
  }

  function renderProductModal() {
    const product = findProductById(state.selectedProductId);
    if (!product) {
      dom.productModalContent.innerHTML = "";
      return;
    }

    dom.productModalContent.innerHTML = `
      <div class="modal-image-wrap">
        <img
          src="${escapeHtml(product.image)}"
          alt="${escapeHtml(product.name)}"
          class="modal-image"
          data-fallback-title="${escapeHtml(product.name)}"
          data-fallback-category="${escapeHtml(product.category)}"
          onerror="this.onerror=null;window.__kairoImageFallback&&window.__kairoImageFallback(this)"
        />
      </div>
      <div class="modal-details">
        <div>
          <span class="category-tag">${escapeHtml(product.category)}</span>
        </div>
        <h2 id="modal-product-name" class="modal-title">${escapeHtml(product.name)}</h2>
        <p class="modal-price">${formatINR(product.price)}</p>
        <p class="modal-description">${escapeHtml(product.description)}</p>
        <div class="modal-actions">
          <button
            type="button"
            class="btn btn-primary btn-full"
            data-action="modal-add-to-cart"
            data-product-id="${escapeHtml(product.id)}"
          >
            Add to Cart
          </button>
        </div>
      </div>
    `;

    attachImageFallbacks(dom.productModalContent);
  }

  function renderCheckoutModal() {
    if (!state.isCheckoutOpen) {
      dom.checkoutModalContent.innerHTML = "";
      return;
    }

    if (state.confirmedOrder) {
      const order = state.confirmedOrder;
      dom.checkoutModalContent.innerHTML = `
        <div class="order-confirmed">
          <div class="order-confirmed-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <span class="order-id-pill">Demo Order ${escapeHtml(order.orderId)}</span>
          <h2 id="checkout-modal-title" class="order-confirmed-title">Order Confirmed</h2>
          <p class="order-confirmed-text">
            Thank you, ${escapeHtml(order.customerName)}! Your demo order has been placed and will be simulated for delivery to ${escapeHtml(order.city)}.
          </p>
          <div class="order-confirmed-details">
            <div class="order-detail-row">
              <span>Order ID</span>
              <span>${escapeHtml(order.orderId)}</span>
            </div>
            <div class="order-detail-row">
              <span>Recipient</span>
              <span>${escapeHtml(order.customerName)}</span>
            </div>
            <div class="order-detail-row">
              <span>Delivery City</span>
              <span>${escapeHtml(order.city)}</span>
            </div>
            <div class="order-detail-row">
              <span>Items (${order.totalItems})</span>
              <span>${formatINR(order.total)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-full" data-action="finish-checkout">
            Continue Shopping
          </button>
        </div>
      `;
      return;
    }

    const { items, total } = getCartDetails();

    dom.checkoutModalContent.innerHTML = `
      <div class="checkout-header">
        <h2 id="checkout-modal-title" class="checkout-title">Demo Checkout</h2>
        <p class="checkout-subtitle">Review your order summary and enter delivery details.</p>
      </div>

      <div class="checkout-summary">
        <h3 class="checkout-summary-heading">Order Summary</h3>
        <ul class="checkout-summary-list">
          ${items
        .map(
          ({ product, quantity, lineTotal }) => `
            <li class="checkout-summary-item">
              <span class="checkout-summary-name">
                ${escapeHtml(product.name)}
                <span class="checkout-summary-qty">&times; ${quantity}</span>
              </span>
              <span class="checkout-summary-price">${formatINR(lineTotal)}</span>
            </li>
          `
        )
        .join("")}
        </ul>
        <div class="checkout-summary-total">
          <span>Total</span>
          <span>${formatINR(total)}</span>
        </div>
      </div>

      <form id="demo-checkout-form" class="checkout-form">
        <div class="form-field">
          <label for="checkout-name" class="form-label">Name</label>
          <input
            type="text"
            id="checkout-name"
            name="name"
            class="form-input"
            placeholder="e.g., Aarav Sharma"
            required
          />
        </div>

        <div class="form-field">
          <label for="checkout-city" class="form-label">Delivery City</label>
          <input
            type="text"
            id="checkout-city"
            name="city"
            class="form-input"
            placeholder="e.g., Bengaluru"
            required
          />
        </div>

        <p class="demo-notice">Demo Mode: No real payment or personal data is collected.</p>

        <div class="checkout-actions">
          <button type="button" class="btn btn-secondary" data-action="back-to-cart">
            Back to Cart
          </button>
          <button type="submit" class="btn btn-primary">
            Confirm Demo Order
          </button>
        </div>
      </form>
    `;
  }

  function renderLegalModal() {
    const doc = LEGAL_DOCS[state.activeLegalDoc];
    if (!doc) {
      dom.legalModalContent.innerHTML = "";
      return;
    }

    const bulletsMarkup =
      doc.bullets.length > 0
        ? `<ul class="legal-list">${doc.bullets
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join("")}</ul>`
        : "";

    dom.legalModalContent.innerHTML = `
      <div class="legal-header">
        <div>
          <span class="category-tag">${escapeHtml(doc.badge)}</span>
        </div>
        <h2 id="legal-modal-title" class="legal-title">${escapeHtml(doc.title)}</h2>
      </div>
      <div class="legal-body">
        ${doc.paragraphs.map((text) => `<p>${escapeHtml(text)}</p>`).join("")}
        ${bulletsMarkup}
      </div>
      <button type="button" class="btn btn-primary btn-full" data-action="close-legal">
        Close
      </button>
    `;
  }

  function renderProfileModal() {
    if (!state.isProfileOpen) {
      dom.profileModalContent.innerHTML = "";
      return;
    }

    const ordersCount = state.sessionOrders.length;
    const toggleLabel = state.showSessionOrders
      ? "Hide Recent Demo Orders"
      : `Recent Demo Orders (${ordersCount})`;

    const ordersPanelMarkup = state.showSessionOrders
      ? `
        <div class="profile-orders-panel">
          ${ordersCount === 0
        ? `<p class="profile-orders-empty">No demo orders placed yet</p>`
        : `<ul class="profile-orders-list">
                  ${state.sessionOrders
          .map(
            (order) => `
                    <li class="profile-order-item">
                      <div class="profile-order-meta">
                        <span class="profile-order-id">${escapeHtml(order.orderId)} &bull; ${order.totalItems} item(s)</span>
                        <span class="profile-order-dest">${escapeHtml(order.customerName)}, ${escapeHtml(order.city)}</span>
                      </div>
                      <span class="profile-order-total">${formatINR(order.total)}</span>
                    </li>
                  `
          )
          .join("")}
                </ul>`
      }
        </div>
      `
      : "";

    dom.profileModalContent.innerHTML = `
      <div class="profile-card-head">
        <div class="profile-avatar" aria-hidden="true">DG</div>
        <div class="profile-identity">
          <span class="category-tag">Demo Guest Account</span>
          <h2 id="profile-modal-title" class="profile-title">Demo Guest User</h2>
          <p class="profile-role">DEVINTCO Sprint Reviewer</p>
        </div>
      </div>

      <p class="demo-notice">
        Demo Profile: Local browser session only &mdash; no real user accounts or external database used.
      </p>

      <div class="profile-actions">
        <button
          type="button"
          class="btn btn-secondary btn-full"
          data-action="toggle-session-orders"
          aria-expanded="${state.showSessionOrders}"
        >
          ${toggleLabel}
        </button>
      </div>

      ${ordersPanelMarkup}

      <div class="profile-actions">
        <button type="button" class="btn btn-primary btn-full" data-action="close-profile">
          Close
        </button>
      </div>
    `;
  }

  function renderOverlays() {
    const hasProductModal = Boolean(state.selectedProductId);
    const hasLegalModal = Boolean(state.activeLegalDoc);
    const hasOverlay =
      state.isCartOpen ||
      hasProductModal ||
      state.isCheckoutOpen ||
      hasLegalModal ||
      state.isProfileOpen;

    dom.cartDrawer.classList.toggle("is-open", state.isCartOpen);
    dom.cartDrawer.setAttribute("aria-hidden", String(!state.isCartOpen));

    dom.productModal.hidden = !hasProductModal;
    dom.checkoutModal.hidden = !state.isCheckoutOpen;
    dom.legalModal.hidden = !hasLegalModal;
    dom.profileModal.hidden = !state.isProfileOpen;
    dom.overlayBackdrop.hidden = !hasOverlay;
    document.body.classList.toggle("no-scroll", hasOverlay);
  }

  function renderCatalog() {
    renderCategoryFilters();
    renderProductGrid();
  }

  function applyImageFallback(img) {
    if (!img || img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = "1";
    const title = img.dataset.fallbackTitle || "Kairo Gear";
    const category = img.dataset.fallbackCategory || "Product";
    img.src = createSvgFallback(title, category);
  }

  if (typeof window !== "undefined") {
    window.__kairoImageFallback = applyImageFallback;
  }

  function attachImageFallbacks(container) {
    container.querySelectorAll("img[data-fallback-title]").forEach((img) => {
      img.addEventListener("error", () => applyImageFallback(img), { once: true });
    });
  }

  function showToast(message) {
    if (toastTimerId) {
      clearTimeout(toastTimerId);
    }
    if (toastHideTimerId) {
      clearTimeout(toastHideTimerId);
      toastHideTimerId = null;
    }

    dom.toast.textContent = message;
    dom.toast.hidden = false;
    dom.toast.classList.remove("is-visible");

    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        dom.toast.classList.add("is-visible");
      });
    } else {
      dom.toast.classList.add("is-visible");
    }

    toastTimerId = setTimeout(() => {
      dom.toast.classList.remove("is-visible");
      toastTimerId = null;
      toastHideTimerId = setTimeout(() => {
        dom.toast.hidden = true;
        toastHideTimerId = null;
      }, 260);
    }, 2500);
  }

  // ---------------------------------------------------------------------------
  // Event Binding
  // ---------------------------------------------------------------------------

  function bindEvents() {
    // Live search input
    dom.searchInput.addEventListener("input", (event) => {
      setSearchQuery(event.target.value);
    });

    dom.clearSearchBtn.addEventListener("click", () => {
      dom.searchInput.value = "";
      setSearchQuery("");
      dom.searchInput.focus();
    });

    dom.resetFiltersBtn.addEventListener("click", resetFilters);

    // Category filter buttons (event delegation)
    dom.categoryFilters.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-category]");
      if (!btn) return;
      setCategory(btn.dataset.category);
    });

    // Product grid actions (View Details / Add to Cart)
    dom.productGrid.addEventListener("click", (event) => {
      const actionBtn = event.target.closest("[data-action]");
      if (!actionBtn) return;

      const { action, productId } = actionBtn.dataset;
      if (action === "add-to-cart") {
        addToCart(productId, 1);
      } else if (action === "view-details") {
        openProductModal(productId);
      }
    });

    // Cart drawer open/close & checkout
    dom.cartToggleBtn.addEventListener("click", openCart);
    dom.closeCartBtn.addEventListener("click", closeCart);
    dom.checkoutBtn.addEventListener("click", openCheckoutModal);

    // Cart item quantity, removal & empty-state actions (event delegation)
    dom.cartItemsContainer.addEventListener("click", (event) => {
      const actionBtn = event.target.closest("[data-action]");
      if (!actionBtn) return;

      const { action, productId } = actionBtn.dataset;
      if (action === "increase-qty") {
        updateCartQuantity(productId, 1);
      } else if (action === "decrease-qty") {
        updateCartQuantity(productId, -1);
      } else if (action === "remove-item") {
        removeFromCart(productId);
      } else if (action === "continue-shopping") {
        closeCart();
      }
    });

    // Product modal controls
    dom.closeModalBtn.addEventListener("click", closeProductModal);
    dom.productModalContent.addEventListener("click", (event) => {
      const addBtn = event.target.closest('[data-action="modal-add-to-cart"]');
      if (!addBtn) return;
      addToCart(addBtn.dataset.productId, 1);
      closeProductModal();
    });

    // Demo checkout modal controls & form submission
    dom.closeCheckoutBtn.addEventListener("click", closeCheckoutModal);
    dom.checkoutModalContent.addEventListener("click", (event) => {
      const actionBtn = event.target.closest("[data-action]");
      if (!actionBtn) return;

      const { action } = actionBtn.dataset;
      if (action === "back-to-cart") {
        openCart();
      } else if (action === "finish-checkout") {
        closeCheckoutModal();
      }
    });

    dom.checkoutModalContent.addEventListener("submit", (event) => {
      if (event.target.id !== "demo-checkout-form") return;
      event.preventDefault();

      const nameInput = event.target.querySelector("#checkout-name");
      const cityInput = event.target.querySelector("#checkout-city");
      const customerName = nameInput ? nameInput.value.trim() : "";
      const city = cityInput ? cityInput.value.trim() : "";

      if (!customerName) {
        if (nameInput) nameInput.focus();
        return;
      }
      if (!city) {
        if (cityInput) cityInput.focus();
        return;
      }

      const submitBtn = event.target.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      submitDemoOrder(customerName, city);
    });

    // Legal & transparency modal controls
    if (dom.footerLegalNav) {
      dom.footerLegalNav.addEventListener("click", (event) => {
        const linkBtn = event.target.closest("[data-legal]");
        if (!linkBtn) return;
        openLegalModal(linkBtn.dataset.legal);
      });
    }
    dom.closeLegalBtn.addEventListener("click", closeLegalModal);
    dom.legalModalContent.addEventListener("click", (event) => {
      if (event.target.closest('[data-action="close-legal"]')) {
        closeLegalModal();
      }
    });

    // Demo Profile modal controls
    if (dom.profileToggleBtn) {
      dom.profileToggleBtn.addEventListener("click", openProfileModal);
    }
    dom.closeProfileBtn.addEventListener("click", closeProfileModal);
    dom.profileModalContent.addEventListener("click", (event) => {
      const actionBtn = event.target.closest("[data-action]");
      if (!actionBtn) return;

      const { action } = actionBtn.dataset;
      if (action === "toggle-session-orders") {
        toggleSessionOrders();
      } else if (action === "close-profile") {
        closeProfileModal();
      }
    });

    // Backdrop & Escape key to close drawer/modals
    dom.overlayBackdrop.addEventListener("click", closeAllOverlays);
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        (state.isCartOpen ||
          state.selectedProductId ||
          state.isCheckoutOpen ||
          state.activeLegalDoc ||
          state.isProfileOpen)
      ) {
        closeAllOverlays();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Initialize Storefront
  // ---------------------------------------------------------------------------

  function init() {
    bindEvents();
    renderCatalog();
    renderCart();
    renderOverlays();
  }

  init();
})();
