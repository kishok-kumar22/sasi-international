/**
 * SASIO — A Brand from Sasi International
 * Shared Interactive Controller (Home, Organic Powders, Millet Products, About Us)
 */

const CART_STORAGE_KEY = 'sasio_cart_v1';
const WISHLIST_STORAGE_KEY = 'sasio_wishlist_v1';

function loadJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveJsonStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function getProducts() {
  return Array.isArray(window.SASIO_PRODUCTS) ? window.SASIO_PRODUCTS : [];
}

function formatINR(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

const state = {
  cart: loadJsonStorage(CART_STORAGE_KEY, []),
  wishlist: loadJsonStorage(WISHLIST_STORAGE_KEY, []),
  selectedPacks: {},
  activeFilter: 'all',
  quickViewProductId: null,
  quickViewPackIdx: 0,
  categoryPage: {
    baseCategory: null,
    selectedIds: [],
    dietary: [],
    ageGroups: [],
    packSizes: [],
    sortBy: 'popular'
  }
};

// Initialize default selected pack per product
getProducts().forEach((p) => {
  state.selectedPacks[p.id] = typeof p.defaultPackIdx === 'number' ? p.defaultPackIdx : 0;
});

const els = {
  cartCount: document.getElementById('cart-count'),
  cartDrawer: document.getElementById('cart-drawer'),
  cartPanel: document.getElementById('cart-panel'),
  cartItems: document.getElementById('cart-items'),
  cartEmpty: document.getElementById('cart-empty'),
  cartFooter: document.getElementById('cart-footer'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  searchModal: document.getElementById('search-modal'),
  searchInput: document.getElementById('search-input'),
  searchResults: document.getElementById('search-results'),
  bulkModal: document.getElementById('bulk-modal'),
  bulkForm: document.getElementById('bulk-form'),
  quickViewModal: document.getElementById('quickview-modal'),
  quickViewBody: document.getElementById('quickview-body'),
  catalogGrid: document.getElementById('catalog-grid'),
  categoryGrid: document.getElementById('category-product-grid'),
  categorySort: document.getElementById('category-sort'),
  mobileMenu: document.getElementById('mobile-menu'),
  toastContainer: document.getElementById('toast-container')
};

/* ---------------------------
   UNIFIED OVERLAY TRANSITION CONTROLLER
---------------------------- */
const overlayCloseTimers = new WeakMap();
const activeOverlays = new Set();

function prefersReducedMotion() {
  return Boolean(
    window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function syncBodyLock() {
  if (activeOverlays.size > 0) {
    if (document.body.dataset.scrollLocked !== '1') {
      const sbWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (sbWidth > 0) {
        document.body.style.paddingRight = `${sbWidth}px`;
      }
      document.body.dataset.scrollLocked = '1';
    }
  } else if (document.body.dataset.scrollLocked === '1') {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    delete document.body.dataset.scrollLocked;
  }
}

function openOverlay(el) {
  if (!el) return;
  const pendingTimer = overlayCloseTimers.get(el);
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    overlayCloseTimers.delete(el);
  }

  activeOverlays.add(el);
  syncBodyLock();

  if (el.classList.contains('hidden')) {
    el.classList.remove('hidden');
    el.classList.remove('is-open');
    void el.offsetWidth;
  }

  if (prefersReducedMotion()) {
    el.classList.add('is-open');
    return;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (activeOverlays.has(el)) {
        el.classList.add('is-open');
      }
    });
  });
}

function closeOverlay(el, options = {}) {
  if (!el || el.classList.contains('hidden')) {
    if (el) {
      activeOverlays.delete(el);
      syncBodyLock();
    }
    return;
  }

  const pendingTimer = overlayCloseTimers.get(el);
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    overlayCloseTimers.delete(el);
  }

  activeOverlays.delete(el);
  syncBodyLock();
  el.classList.remove('is-open');

  const wait = prefersReducedMotion() ? 0 : options.duration ?? 320;
  const timer = setTimeout(() => {
    overlayCloseTimers.delete(el);
    if (!activeOverlays.has(el)) {
      el.classList.add('hidden');
      if (typeof options.onAfterClose === 'function') {
        options.onAfterClose();
      }
    }
  }, wait);
  overlayCloseTimers.set(el, timer);
}

function isOverlayOpen(el) {
  return Boolean(el && activeOverlays.has(el));
}

window.SasioOverlay = {
  open: openOverlay,
  close: closeOverlay,
  isOpen: isOverlayOpen,
  syncBodyLock
};

function showToast(message, tone = 'green') {
  if (!els.toastContainer) return;
  const toast = document.createElement('div');
  const bgClass =
    tone === 'orange' ? 'bg-[#D65A1A] text-white' : 'bg-[#0B5D36] text-white';

  toast.className = `toast-animate fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] ${bgClass} px-5 py-3 rounded-full shadow-xl flex items-center gap-2.5 text-sm font-bold pointer-events-none`;
  toast.innerHTML = `
    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
    <span>${message}</span>
  `;
  els.toastContainer.innerHTML = '';
  els.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
    setTimeout(() => toast.remove(), 320);
  }, 2600);
}

/* ---------------------------
   CART FUNCTIONALITY
---------------------------- */
function updateCartUI() {
  saveJsonStorage(CART_STORAGE_KEY, state.cart);
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  if (els.cartCount) {
    els.cartCount.textContent = totalQty;
    els.cartCount.classList.toggle('scale-110', totalQty > 0);
    setTimeout(() => els.cartCount?.classList.remove('scale-110'), 180);
  }

  if (window.SasioCartDrawer) {
    window.SasioCartDrawer.render(state.cart);
  }
}

function addToCart(productId, packIdx, qty = 1) {
  window.SasioCartDrawer?.clearOrderConfirmation();
  const product = getProducts().find((p) => p.id === productId);
  if (!product) return;

  const resolvedIdx =
    typeof packIdx === 'number'
      ? packIdx
      : typeof state.selectedPacks[product.id] === 'number'
      ? state.selectedPacks[product.id]
      : product.defaultPackIdx || 0;

  const pack = product.packs[resolvedIdx] || product.packs[0];

  const existing = state.cart.find(
    (c) => c.productId === productId && c.packLabel === pack.label
  );
  if (existing) {
    existing.qty += qty;
  } else {
    state.cart.push({
      productId: product.id,
      name: product.name,
      packLabel: pack.label,
      price: pack.price,
      image: product.image,
      qty
    });
  }

  updateCartUI();
  showToast(`Added ${product.name} (${pack.label}) to cart!`);
}

function openCartDrawer() {
  if (!els.cartDrawer) return;
  window.SasioOverlay.open(els.cartDrawer);
}

function closeCartDrawer() {
  if (!els.cartDrawer) return;
  window.SasioOverlay.close(els.cartDrawer, { duration: 340 });
}

/* ---------------------------
   WISHLIST & CARD PACK SWITCH
---------------------------- */
function toggleWishlist(productId) {
  const idx = state.wishlist.indexOf(productId);
  const added = idx === -1;
  if (added) {
    state.wishlist.push(productId);
  } else {
    state.wishlist.splice(idx, 1);
  }
  saveJsonStorage(WISHLIST_STORAGE_KEY, state.wishlist);

  // Sync any rendered cards for this product
  document.querySelectorAll(`[data-wishlist-toggle="${productId}"]`).forEach((btn) => {
    btn.setAttribute('aria-pressed', String(added));
    const svg = btn.querySelector('svg');
    if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
    btn.className = `absolute top-3.5 right-3.5 w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer z-10 ${
      added
        ? 'text-red-500 bg-red-50 border-red-200'
        : 'text-[#5C534A] hover:text-red-500 border-transparent hover:bg-[#FAF6EC]'
    }`;
  });

  const product = getProducts().find((p) => p.id === productId);
  if (product) {
    showToast(
      added ? `Saved ${product.name} to wishlist` : `Removed ${product.name} from wishlist`
    );
  }
}

function handleCardPackSelect(productId, packIdx) {
  const product = getProducts().find((p) => p.id === productId);
  if (!product) return;
  const pack = product.packs[packIdx];
  if (!pack) return;

  state.selectedPacks[productId] = packIdx;

  document.querySelectorAll(`[data-product-card="${productId}"]`).forEach((cardEl) => {
    cardEl.setAttribute('data-selected-pack', String(packIdx));
    const priceEl = cardEl.querySelector('[data-card-price]');
    if (priceEl) {
      priceEl.textContent = formatINR(pack.price);
    }

    cardEl.querySelectorAll('[data-card-pack]').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-card-pack'));
      const active = idx === packIdx;
      btn.className = `px-3 py-1 rounded-full text-[11.5px] font-bold border transition cursor-pointer ${
        active
          ? 'bg-[#0B5D36] text-white border-[#0B5D36] shadow-xs'
          : 'bg-white text-[#3B1E0E] border-[#E2D9CB] hover:border-[#0B5D36]'
      }`;
    });
  });
}

/* ---------------------------
   HOMEPAGE CATALOG RENDERING
---------------------------- */
function renderHomeCatalog(filter = state.activeFilter) {
  state.activeFilter = filter;
  if (!els.catalogGrid || !window.SasioProductCard) return;

  const products = getProducts();
  const filtered =
    filter === 'all' ? products : products.filter((p) => p.category === filter);

  document.querySelectorAll('[data-filter-btn]').forEach((btn) => {
    const active = btn.getAttribute('data-filter-btn') === filter;
    btn.className = active
      ? 'px-5 py-2 rounded-full text-sm font-bold bg-[#0B5D36] text-white shadow-sm transition cursor-pointer'
      : 'px-5 py-2 rounded-full text-sm font-bold bg-white text-[#3B1E0E] border border-[#E5DDD2] hover:border-[#0B5D36] transition cursor-pointer';
  });

  window.SasioProductCard.renderGrid(els.catalogGrid, filtered, {
    wishlist: state.wishlist,
    selectedPacks: state.selectedPacks
  });

  // Smooth staggered card entrance on render / filter switch
  const cards = els.catalogGrid.querySelectorAll('[data-product-card]');
  cards.forEach((card, idx) => {
    card.classList.add('catalog-card-enter');
    card.style.animationDelay = `${idx * 75}ms`;
  });
}

/* ---------------------------
   CATEGORY PRODUCT PAGES CONTROLLER
---------------------------- */
function getProductSortPrice(product) {
  const idx =
    typeof state.selectedPacks[product.id] === 'number'
      ? state.selectedPacks[product.id]
      : product.defaultPackIdx || 0;
  return (product.packs[idx] || product.packs[0]).price;
}

function getFilteredCategoryItems() {
  const cfg = state.categoryPage;
  let items = getProducts().filter((p) => p.category === cfg.baseCategory);

  if (cfg.selectedIds.length > 0) {
    items = items.filter((p) => cfg.selectedIds.includes(p.id));
  }
  if (cfg.dietary.length > 0) {
    items = items.filter((p) => cfg.dietary.every((d) => p.dietary.includes(d)));
  }
  if (cfg.ageGroups.length > 0) {
    items = items.filter((p) => cfg.ageGroups.some((a) => p.ageGroups.includes(a)));
  }
  if (cfg.packSizes.length > 0) {
    items = items.filter((p) => p.packs.some((pk) => cfg.packSizes.includes(pk.label)));
  }

  return [...items].sort((a, b) => {
    if (cfg.sortBy === 'price-asc') return getProductSortPrice(a) - getProductSortPrice(b);
    if (cfg.sortBy === 'price-desc') return getProductSortPrice(b) - getProductSortPrice(a);
    if (cfg.sortBy === 'name-asc') return a.name.localeCompare(b.name);
    return (a.popularity || 99) - (b.popularity || 99);
  });
}

function updateMobileFilterIndicators(matchedCount) {
  const cfg = state.categoryPage;
  const activeCount =
    cfg.selectedIds.length +
    cfg.dietary.length +
    cfg.ageGroups.length +
    cfg.packSizes.length;

  const badgeEl = document.getElementById('mobile-filter-badge');
  if (badgeEl) {
    badgeEl.textContent = String(activeCount);
    badgeEl.classList.toggle('hidden', activeCount === 0);
  }

  const applyCountEl = document.getElementById('mobile-filter-result-count');
  if (applyCountEl) {
    applyCountEl.textContent = String(matchedCount);
  }

  const chipsBar = document.getElementById('mobile-active-filters');
  if (!chipsBar) return;

  if (activeCount === 0) {
    chipsBar.classList.add('hidden');
    chipsBar.innerHTML = '';
    return;
  }

  const chips = [];
  cfg.selectedIds.forEach((id) => {
    const prod = getProducts().find((p) => p.id === id);
    chips.push({ attr: 'data-cat-id', val: id, label: prod ? prod.name : id });
  });
  cfg.dietary.forEach((d) => chips.push({ attr: 'data-filter-dietary', val: d, label: d }));
  cfg.ageGroups.forEach((a) => chips.push({ attr: 'data-filter-age', val: a, label: a }));
  cfg.packSizes.forEach((pk) => chips.push({ attr: 'data-filter-pack', val: pk, label: pk }));

  chipsBar.classList.remove('hidden');
  chipsBar.innerHTML =
    chips
      .map(
        (c) => `
      <button
        type="button"
        data-remove-filter-chip
        data-chip-attr="${c.attr}"
        data-chip-val="${c.val}"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4D4] text-[#0B5D36] border border-[#CDE09B] text-xs font-bold cursor-pointer"
      >
        <span>${c.label}</span>
        <span aria-hidden="true">&times;</span>
      </button>
    `
      )
      .join('') +
    `<button type="button" id="reset-category-filters-btn" class="text-xs font-extrabold text-[#B83E12] underline px-1.5 py-1 cursor-pointer">Clear all</button>`;
}

function renderCategoryPageGrid() {
  if (!els.categoryGrid || !window.SasioProductCard) return;
  const items = getFilteredCategoryItems();
  updateMobileFilterIndicators(items.length);

  if (items.length === 0) {
    els.categoryGrid.innerHTML = `
      <div class="catalog-card-enter col-span-full bg-white rounded-[22px] border border-[#EAE2D6] p-10 text-center">
        <p class="font-display text-xl font-bold text-[#3B1E0E]">No matching products found</p>
        <p class="text-sm text-[#6E5C4F] mt-1.5">Try clearing some filter selections to see all available SASIO items.</p>
        <button type="button" id="reset-category-filters-btn" class="mt-4 bg-[#0B5D36] hover:bg-[#084628] text-white text-xs font-bold px-5 py-2.5 rounded-full transition cursor-pointer">
          Reset All Filters
        </button>
      </div>
    `;
    return;
  }

  window.SasioProductCard.renderGrid(els.categoryGrid, items, {
    wishlist: state.wishlist,
    selectedPacks: state.selectedPacks
  });

  // Smooth staggered card entrance on category filter or sort
  const cards = els.categoryGrid.querySelectorAll('[data-product-card]');
  cards.forEach((card, idx) => {
    card.classList.add('catalog-card-enter');
    card.style.animationDelay = `${idx * 55}ms`;
  });
}

function syncCategoryCheckboxesFromUI(scopeSelector = '#desktop-filter-sidebar') {
  const scope = document.querySelector(scopeSelector) || document;
  const cfg = state.categoryPage;
  const allCatBox = scope.querySelector('[data-cat-all]');
  const idBoxes = [...scope.querySelectorAll('[data-cat-id]')];

  cfg.selectedIds = idBoxes.filter((b) => b.checked).map((b) => b.getAttribute('data-cat-id'));
  if (allCatBox) {
    allCatBox.checked = cfg.selectedIds.length === 0;
  }

  cfg.dietary = [...scope.querySelectorAll('[data-filter-dietary]:checked')].map((b) =>
    b.getAttribute('data-filter-dietary')
  );
  cfg.ageGroups = [...scope.querySelectorAll('[data-filter-age]:checked')].map((b) =>
    b.getAttribute('data-filter-age')
  );
  cfg.packSizes = [...scope.querySelectorAll('[data-filter-pack]:checked')].map((b) =>
    b.getAttribute('data-filter-pack')
  );
}

function syncPopupCheckboxesFromDesktop() {
  const desktop = document.getElementById('desktop-filter-sidebar');
  const modal = document.getElementById('mobile-filter-modal');
  if (!desktop || !modal) return;

  const syncAttr = (attr) => {
    desktop.querySelectorAll(`[${attr}]`).forEach((dBox) => {
      const val = dBox.getAttribute(attr);
      const mBox = modal.querySelector(`[${attr}="${val}"]`);
      if (mBox) mBox.checked = dBox.checked;
    });
  };
  const dAll = desktop.querySelector('[data-cat-all]');
  const mAll = modal.querySelector('[data-cat-all]');
  if (dAll && mAll) mAll.checked = dAll.checked;
  syncAttr('data-cat-id');
  syncAttr('data-filter-dietary');
  syncAttr('data-filter-age');
  syncAttr('data-filter-pack');
}

function syncDesktopCheckboxesFromPopup() {
  const desktop = document.getElementById('desktop-filter-sidebar');
  const modal = document.getElementById('mobile-filter-modal');
  if (!desktop || !modal) return;

  const syncAttr = (attr) => {
    modal.querySelectorAll(`[${attr}]`).forEach((mBox) => {
      const val = mBox.getAttribute(attr);
      const dBox = desktop.querySelector(`[${attr}="${val}"]`);
      if (dBox) dBox.checked = mBox.checked;
    });
  };
  const dAll = desktop.querySelector('[data-cat-all]');
  const mAll = modal.querySelector('[data-cat-all]');
  if (dAll && mAll) dAll.checked = mAll.checked;
  syncAttr('data-cat-id');
  syncAttr('data-filter-dietary');
  syncAttr('data-filter-age');
  syncAttr('data-filter-pack');
}

function resetAllCategoryFilters() {
  document
    .querySelectorAll('[data-cat-id], [data-filter-dietary], [data-filter-age], [data-filter-pack]')
    .forEach((b) => {
      b.checked = false;
    });
  document.querySelectorAll('[data-cat-all]').forEach((b) => {
    b.checked = true;
  });
  syncCategoryCheckboxesFromUI('#desktop-filter-sidebar');
  renderCategoryPageGrid();
}

function openMobileFilterModal() {
  const modal = document.getElementById('mobile-filter-modal');
  if (!modal) return;
  syncPopupCheckboxesFromDesktop();
  window.SasioOverlay.open(modal);
}

function closeMobileFilterModal() {
  const modal = document.getElementById('mobile-filter-modal');
  if (!modal) return;
  window.SasioOverlay.close(modal, { duration: 340 });
}

function buildMobileFilterModal() {
  const desktop = document.getElementById('desktop-filter-sidebar');
  const modal = document.getElementById('mobile-filter-modal');
  if (!desktop || !modal) return;

  // Clone desktop filter groups cleanly and open all sections inside mobile popup
  const cloned = desktop.cloneNode(true);
  cloned.removeAttribute('id');
  cloned.className = 'px-5 py-4 space-y-4 overflow-y-auto cart-scroll flex-1';
  cloned.querySelectorAll('[id^="filter-"]').forEach((section) => {
    section.id = `mobile-${section.id}`;
    section.classList.remove('hidden');
  });
  cloned.querySelectorAll('[data-accordion-toggle]').forEach((btn) => {
    const oldTarget = btn.getAttribute('data-accordion-toggle');
    btn.setAttribute('data-accordion-toggle', `mobile-${oldTarget}`);
    btn.setAttribute('aria-expanded', 'true');
    const chev = btn.querySelector('[data-accordion-chevron]');
    if (chev) chev.classList.add('rotate-180');
  });

  const initialCount = getFilteredCategoryItems().length;

  modal.innerHTML = `
    <div class="sasio-sheet-panel bg-[#FAF6EC] rounded-t-[26px] sm:rounded-[24px] w-full sm:max-w-[440px] max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-[#EAE2D6]">
      <div class="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0">
        <span class="w-10 h-1 rounded-full bg-[#D9CEBE]"></span>
      </div>
      <div class="px-5 py-4 bg-white border-b border-[#EFE5D7] flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-xl bg-[#EEF4D4] text-[#0B5D36] flex items-center justify-center">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <line x1="4" y1="6" x2="20" y2="6"></line>
              <line x1="7" y1="12" x2="17" y2="12"></line>
              <line x1="10" y1="18" x2="14" y2="18"></line>
            </svg>
          </span>
          <h3 class="font-display text-xl font-bold text-[#1E3B2B]">Filter Products</h3>
        </div>
        <button id="mobile-filter-close-btn" type="button" aria-label="Close filters" class="w-9 h-9 rounded-xl bg-[#F5F1E8] hover:bg-[#EAE3D5] text-[#2F2A25] flex items-center justify-center cursor-pointer transition">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div id="mobile-filter-body-host" class="flex-1 overflow-y-auto flex flex-col"></div>
      <div class="px-5 py-3.5 bg-white border-t border-[#EFE5D7] flex items-center justify-between gap-3 shrink-0">
        <button id="mobile-filter-clear-btn" type="button" class="px-4 py-2.5 rounded-full border border-[#DFD4C4] bg-[#FAF8F2] hover:bg-[#F0E9DC] text-xs font-bold text-[#3B1E0E] cursor-pointer transition">
          Clear All
        </button>
        <button id="mobile-filter-apply-btn" type="button" class="flex-1 bg-[#0B5D36] hover:bg-[#084628] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-sm cursor-pointer transition">
          Show Results (<span id="mobile-filter-result-count">${initialCount}</span>)
        </button>
      </div>
    </div>
  `;

  modal.querySelector('#mobile-filter-body-host')?.appendChild(cloned);

  // Wire mobile popup interactions
  document.getElementById('mobile-filter-open-btn')?.addEventListener('click', openMobileFilterModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('#mobile-filter-close-btn') || e.target.closest('#mobile-filter-apply-btn')) {
      closeMobileFilterModal();
      return;
    }
    if (e.target.closest('#mobile-filter-clear-btn')) {
      resetAllCategoryFilters();
    }
  });

  // Sync changes made inside mobile popup back to desktop sidebar & grid
  modal.addEventListener('change', (e) => {
    const target = e.target;
    if (!target || target.type !== 'checkbox') return;
    if (target.hasAttribute('data-cat-all') && target.checked) {
      modal.querySelectorAll('[data-cat-id]').forEach((b) => {
        b.checked = false;
      });
    }
    syncCategoryCheckboxesFromUI('#mobile-filter-modal');
    const modalAll = modal.querySelector('[data-cat-all]');
    if (modalAll) modalAll.checked = state.categoryPage.selectedIds.length === 0;
    syncDesktopCheckboxesFromPopup();
    renderCategoryPageGrid();
  });
}

function upgradeAccordions(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-accordion-toggle]').forEach((btn) => {
    const targetId = btn.getAttribute('data-accordion-toggle');
    if (!targetId) return;
    const body = document.getElementById(targetId);
    if (!body || body.dataset.accordionUpgraded === '1') return;

    const isOpen = !body.classList.contains('hidden');
    body.classList.remove('hidden');
    if (body.classList.contains('mt-3')) {
      body.classList.remove('mt-3');
      body.classList.add('pt-3');
    }

    const wrap = document.createElement('div');
    wrap.className = `sasio-accordion-wrap${isOpen ? ' is-expanded' : ''}`;
    wrap.setAttribute('data-accordion-wrap', targetId);

    const inner = document.createElement('div');
    inner.className = 'sasio-accordion-inner';

    body.parentNode.insertBefore(wrap, body);
    inner.appendChild(body);
    wrap.appendChild(inner);
    body.dataset.accordionUpgraded = '1';
  });
}

let accordionListenerBound = false;
function initAccordionListener() {
  if (accordionListenerBound) return;
  accordionListenerBound = true;

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-accordion-toggle]');
    if (!btn) return;
    const targetId = btn.getAttribute('data-accordion-toggle');
    const body = document.getElementById(targetId);
    const chevron = btn.querySelector('[data-accordion-chevron]');
    const wrap = document.querySelector(`[data-accordion-wrap="${targetId}"]`);

    if (wrap) {
      const willOpen = !wrap.classList.contains('is-expanded');
      wrap.classList.toggle('is-expanded', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
      if (chevron) chevron.classList.toggle('rotate-180', willOpen);
      return;
    }

    if (!body) return;
    const willOpen = body.classList.contains('hidden');
    body.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', String(willOpen));
    if (chevron) chevron.classList.toggle('rotate-180', willOpen);
  });
}

function initCategoryPage() {
  const baseCat = document.body.getAttribute('data-product-page');
  if (!baseCat) return;
  state.categoryPage.baseCategory = baseCat;

  buildMobileFilterModal();

  const desktopSidebar = document.getElementById('desktop-filter-sidebar');
  upgradeAccordions(desktopSidebar);
  upgradeAccordions(document.getElementById('mobile-filter-modal'));

  // Desktop "All" checkbox behavior
  const allCatBox = desktopSidebar?.querySelector('[data-cat-all]');
  allCatBox?.addEventListener('change', () => {
    if (allCatBox.checked) {
      desktopSidebar.querySelectorAll('[data-cat-id]').forEach((b) => {
        b.checked = false;
      });
    }
    syncCategoryCheckboxesFromUI('#desktop-filter-sidebar');
    renderCategoryPageGrid();
  });

  // Desktop category/dietary/age/pack checkboxes
  desktopSidebar
    ?.querySelectorAll('[data-cat-id], [data-filter-dietary], [data-filter-age], [data-filter-pack]')
    .forEach((box) => {
      box.addEventListener('change', () => {
        syncCategoryCheckboxesFromUI('#desktop-filter-sidebar');
        renderCategoryPageGrid();
      });
    });

  // Removable active chips on mobile/tablet
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-remove-filter-chip]');
    if (!chip) return;
    const attr = chip.getAttribute('data-chip-attr');
    const val = chip.getAttribute('data-chip-val');
    document.querySelectorAll(`[${attr}="${val}"]`).forEach((b) => {
      b.checked = false;
    });
    syncCategoryCheckboxesFromUI('#desktop-filter-sidebar');
    renderCategoryPageGrid();
  });

  // Sort select
  els.categorySort?.addEventListener('change', (e) => {
    state.categoryPage.sortBy = e.target.value;
    renderCategoryPageGrid();
  });

  renderCategoryPageGrid();
}

/* ---------------------------
   PRODUCT QUICK-VIEW MODAL
---------------------------- */
function openQuickView(productId) {
  const product = getProducts().find((p) => p.id === productId);
  if (!product || !els.quickViewModal || !els.quickViewBody) return;

  const initialPackIdx =
    typeof state.selectedPacks[product.id] === 'number'
      ? state.selectedPacks[product.id]
      : product.defaultPackIdx || 0;

  state.quickViewProductId = product.id;
  state.quickViewPackIdx = initialPackIdx;

  const isOrange = product.id === 'millet-pancake-mix';
  const titleColor = isOrange ? 'text-[#B83E12]' : 'text-[#0B5D36]';
  const btnBg = isOrange
    ? 'bg-[#D65A1A] hover:bg-[#BC4C12]'
    : 'bg-[#0B5D36] hover:bg-[#084628]';

  els.quickViewBody.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-12">
      <div class="md:col-span-5 bg-[#FAF6EC] p-6 flex items-center justify-center">
        <img src="${product.image}" alt="${product.name}" class="w-56 h-56 object-contain" />
      </div>
      <div class="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
        <div>
          <span class="inline-block text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FDEFB8] text-[#0B5D36]">
            ${product.categoryLabel}
          </span>
          <h3 class="font-display text-3xl font-bold ${titleColor} mt-2">${product.name}</h3>
          <p class="text-sm text-[#4A3B30] mt-2 leading-relaxed">${product.description}</p>
          <p class="text-xs text-[#6E5C4F] mt-3"><strong class="text-[#3B1E0E]">Key Ingredients:</strong> ${product.ingredients}</p>

          <div class="flex flex-wrap gap-1.5 mt-4">
            ${product.badges
              .map(
                (b) =>
                  `<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-[#EEF4D4] text-[#0B5D36]">&#10003; ${b}</span>`
              )
              .join('')}
          </div>

          <div class="mt-5">
            <label class="block text-xs font-extrabold uppercase tracking-wider text-[#6E5C4F] mb-2">Select Pack Size</label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2" id="quickview-packs">
              ${product.packs
                .map(
                  (pack, idx) => `
                  <button type="button" data-pack-idx="${idx}" class="text-left p-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    idx === initialPackIdx
                      ? 'border-[#0B5D36] bg-[#EEF4D4]/70 text-[#0B5D36]'
                      : 'border-[#E5DDD2] bg-white text-[#3B1E0E] hover:border-[#0B5D36]'
                  }">
                    <span class="block leading-snug">${pack.label}</span>
                    <span class="block font-display text-sm mt-1">${formatINR(pack.price)}</span>
                  </button>
                `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between gap-4 mt-6 pt-4 border-t border-[#EFE5D7]">
          <div>
            <span class="block text-[11px] font-bold uppercase text-[#7C6A5C]">Price</span>
            <span id="quickview-price" class="font-display text-2xl font-bold text-[#3B1E0E]">${formatINR(
              product.packs[initialPackIdx].price
            )}</span>
          </div>
          <button type="button" id="quickview-add-btn" class="${btnBg} text-white font-bold text-sm px-6 py-3 rounded-full shadow-md transition cursor-pointer inline-flex items-center gap-2">
            Add to Cart <span>&rarr;</span>
          </button>
        </div>
      </div>
    </div>
  `;

  window.SasioOverlay.open(els.quickViewModal);
}

function closeQuickView() {
  window.SasioOverlay.close(els.quickViewModal, { duration: 300 });
}

/* ---------------------------
   SEARCH MODAL
---------------------------- */
function renderSearchResults(query = '') {
  if (!els.searchResults) return;
  const q = query.trim().toLowerCase();
  const products = getProducts();
  const matches = !q
    ? products
    : products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.badges.some((b) => b.toLowerCase().includes(q))
      );

  if (matches.length === 0) {
    els.searchResults.innerHTML = `
      <div class="text-center py-8 text-sm text-[#6E5C4F]">
        No SASIO products matched "<strong>${query}</strong>". Try <em>Millet</em>, <em>Noodles</em>, <em>Pancake</em>, <em>Moringa</em>, or <em>Banana</em>.
      </div>
    `;
    return;
  }

  els.searchResults.innerHTML = matches
    .map((p) => {
      const defPack = p.packs[p.defaultPackIdx || 0] || p.packs[0];
      return `
      <div class="flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-[#FDF8F1] border border-transparent hover:border-[#EFE5D7] transition">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${p.image}" alt="${p.name}" class="w-14 h-14 rounded-xl object-contain bg-[#FAF6EC] p-1 shrink-0" />
          <div class="min-w-0">
            <h4 class="font-display font-bold text-[#3B1E0E] text-base truncate">${p.name}</h4>
            <p class="text-xs text-[#6E5C4F] truncate">${p.categoryLabel} &bull; ${defPack.label} &bull; ${formatINR(defPack.price)}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" data-search-view="${p.id}" class="px-3 py-1.5 rounded-full text-xs font-bold bg-[#EEF4D4] text-[#0B5D36] hover:bg-[#0B5D36] hover:text-white transition cursor-pointer">
            View
          </button>
          <button type="button" data-search-add="${p.id}" class="px-3 py-1.5 rounded-full text-xs font-bold bg-[#0B5D36] text-white hover:bg-[#084628] transition cursor-pointer">
            + Add
          </button>
        </div>
      </div>
    `;
    })
    .join('');
}

function openSearchModal() {
  if (!els.searchModal) return;
  renderSearchResults(els.searchInput?.value || '');
  window.SasioOverlay.open(els.searchModal);
  setTimeout(() => els.searchInput?.focus(), 120);
}

function closeSearchModal() {
  window.SasioOverlay.close(els.searchModal, { duration: 280 });
}

/* ---------------------------
   MOBILE SIDE NAVIGATION DRAWER
---------------------------- */
function initOverlayTransitions() {
  if (els.cartDrawer) {
    els.cartDrawer.classList.add('sasio-overlay');
  }
  if (els.cartPanel) {
    els.cartPanel.classList.remove('translate-x-full', 'drawer-panel');
    els.cartPanel.classList.add('sasio-drawer-right');
  }
  if (els.searchModal) {
    els.searchModal.classList.add('sasio-overlay');
    const searchPanel = els.searchModal.firstElementChild;
    if (searchPanel) searchPanel.classList.add('sasio-search-panel');
  }
  if (els.quickViewModal) {
    els.quickViewModal.classList.add('sasio-overlay');
    const qvPanel = els.quickViewModal.firstElementChild;
    if (qvPanel) qvPanel.classList.add('sasio-modal-panel');
  }
  const mobileFilterModal = document.getElementById('mobile-filter-modal');
  if (mobileFilterModal) {
    mobileFilterModal.classList.add('sasio-overlay');
  }
}

function openMobileMenu() {
  if (!els.mobileMenu) return;
  window.SasioOverlay.open(els.mobileMenu);
  document.getElementById('mobile-menu-btn')?.setAttribute('aria-expanded', 'true');
}

function closeMobileMenu() {
  if (!els.mobileMenu) return;
  window.SasioOverlay.close(els.mobileMenu, { duration: 340 });
  document.getElementById('mobile-menu-btn')?.setAttribute('aria-expanded', 'false');
}

/* ---------------------------
   OUR PRODUCTS HOVER MEGA MENU
---------------------------- */
function closeAllMegaMenus() {
  document.querySelectorAll('[data-mega-menu-root]').forEach((root) => {
    root.classList.remove('is-mega-open');
    root.querySelector('[data-mega-trigger]')?.setAttribute('aria-expanded', 'false');
  });
}

function renderMegaCollectionCard(product) {
  const defPack = product.packs[product.defaultPackIdx || 0] || product.packs[0];
  return `
    <button
      type="button"
      data-mega-quickview="${product.id}"
      class="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#FDF8F1]/70 hover:bg-[#EEF4D4]/65 border border-transparent hover:border-[#CFE29E] transition text-left cursor-pointer group"
    >
      <img
        src="${product.image}"
        alt="${product.name}"
        class="w-12 h-12 rounded-xl object-contain bg-white p-1 border border-[#EFE5D7] shrink-0 transition-transform duration-300 group-hover:scale-105"
      />
      <div class="min-w-0 flex-1">
        <span class="block font-display text-[15px] font-bold text-[#0B5D36] group-hover:text-[#084628] truncate">
          ${product.name}
        </span>
        <span class="block text-[11.5px] font-semibold text-[#5C4B3E] truncate">
          From ${formatINR(product.packs[0].price)} &bull; ${defPack.label}
        </span>
      </div>
      <span class="text-[#0B5D36] text-xs font-extrabold opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition" aria-hidden="true">&rarr;</span>
    </button>
  `;
}

function initMegaMenu() {
  const roots = document.querySelectorAll('[data-mega-menu-root]');
  if (!roots.length) return;

  const isHome = document.body.getAttribute('data-home-page') === 'true';
  const allProductsHref = isHome ? '#millet-products' : 'index.html#millet-products';
  const whyMilletsHref = isHome ? '#why-millets' : 'index.html#why-millets';

  const megaHtml = `
    <div class="sasio-mega-panel hidden xl:block" role="region" aria-label="Our Products Collections">
      <div class="sasio-mega-layout">
        <div class="sasio-mega-cols">
          <!-- Row 1: 4 Category Columns -->
          <div>
            <a href="millet-products.html" class="sasio-mega-col-title">Millet Products</a>
            <ul class="sasio-mega-list">
              <li><button type="button" data-mega-quickview="millet-noodles" class="sasio-mega-link">Millet Noodles</button></li>
              <li><button type="button" data-mega-quickview="millet-pancake-mix" class="sasio-mega-link">Millet Pancake Mix</button></li>
              <li><a href="millet-products.html" class="sasio-mega-more">+ Shop all</a></li>
            </ul>
          </div>

          <div>
            <a href="organic-powders.html" class="sasio-mega-col-title">Organic Powders</a>
            <ul class="sasio-mega-list">
              <li><button type="button" data-mega-quickview="moringa-powder" class="sasio-mega-link">Moringa Powder</button></li>
              <li><button type="button" data-mega-quickview="banana-powder" class="sasio-mega-link">Banana Powder</button></li>
              <li><a href="organic-powders.html" class="sasio-mega-more">+ Shop all</a></li>
            </ul>
          </div>

          <div>
            <span class="sasio-mega-col-title">Pack Formats</span>
            <ul class="sasio-mega-list">
              <li><a href="${allProductsHref}" data-mega-close-on-click class="sasio-mega-link">Trial Packs (50 g &ndash; 100 g)</a></li>
              <li><a href="${allProductsHref}" data-mega-close-on-click class="sasio-mega-link">Family Packs (250 g &ndash; 500 g)</a></li>
              <li><a href="${allProductsHref}" data-mega-close-on-click class="sasio-mega-link">Value Packs (1 kg)</a></li>
            </ul>
          </div>

          <div>
            <span class="sasio-mega-col-title">Clean-Label Promise</span>
            <ul class="sasio-mega-list">
              <li><a href="millet-products.html" class="sasio-mega-link">Zero Maida &amp; Non-Fried</a></li>
              <li><a href="organic-powders.html" class="sasio-mega-link">No Preservatives</a></li>
              <li><a href="${allProductsHref}" data-mega-close-on-click class="sasio-mega-link">Kids Friendly (3+ Years)</a></li>
            </ul>
          </div>

          <!-- Row 2: 3 Brand & Export Columns -->
          <div>
            <a href="${whyMilletsHref}" data-mega-close-on-click class="sasio-mega-col-title">Why Ancient Millets</a>
            <ul class="sasio-mega-list">
              <li><a href="${whyMilletsHref}" data-mega-close-on-click class="sasio-mega-link">Gentle on Little Tummies</a></li>
              <li><a href="${whyMilletsHref}" data-mega-close-on-click class="sasio-mega-link">Sustained Natural Energy</a></li>
              <li><a href="${whyMilletsHref}" data-mega-close-on-click class="sasio-mega-link">Iron &amp; Calcium Rich</a></li>
            </ul>
          </div>

          <div>
            <a href="about.html" class="sasio-mega-col-title">About SASIO</a>
            <ul class="sasio-mega-list">
              <li><a href="about.html" class="sasio-mega-link">Our Story &amp; Farm Network</a></li>
              <li><a href="about.html" class="sasio-mega-link">FSSAI &amp; ISO 22000 Quality</a></li>
            </ul>
          </div>

          <div>
            <a href="export.html" class="sasio-mega-col-title">Wholesale &amp; Exports</a>
            <ul class="sasio-mega-list">
              <li><a href="export.html" class="sasio-mega-link">Export &amp; Bulk Supply</a></li>
              <li><a href="export.html" class="sasio-mega-link">Private Label Partnerships</a></li>
            </ul>
          </div>
        </div>

        <!-- Right Photo-Backed Emerald CTA Card -->
        <div class="sasio-mega-promo">
          <img src="assets/images/why-millet-tummy.png" alt="SASIO Wholesome Millet Foods" class="sasio-mega-promo-bg" />
          <div class="sasio-mega-promo-scrim" aria-hidden="true"></div>
          <div class="relative z-10">
            <h4 class="font-display text-[22px] font-bold text-white leading-tight">
              Wholesome Millet Foods
            </h4>
            <p class="text-[12.5px] text-white/85 mt-2 leading-relaxed">
              Zero maida, no preservatives, kid-friendly nutrition &mdash; explore every SASIO pack.
            </p>
            <a href="${allProductsHref}" data-mega-close-on-click class="sasio-mega-cta">
              Shop All Products
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  roots.forEach((root) => {
    const host = root.querySelector('[data-mega-panel-host]');
    const trigger = root.querySelector('[data-mega-trigger]');
    if (!host || !trigger) return;

    host.innerHTML = megaHtml;
    const panel = host.querySelector('.sasio-mega-panel');
    let closeTimer = null;

    const syncMegaTop = () => {
      const hdr = document.querySelector('header');
      if (hdr && panel) {
        panel.style.top = `${Math.round(hdr.getBoundingClientRect().bottom)}px`;
      }
    };

    const openMega = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      closeAllMegaMenus();
      syncMegaTop();
      root.classList.add('is-mega-open');
      trigger.setAttribute('aria-expanded', 'true');
    };

    const scheduleCloseMega = () => {
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        root.classList.remove('is-mega-open');
        trigger.setAttribute('aria-expanded', 'false');
      }, 170);
    };

    root.addEventListener('mouseenter', openMega);
    root.addEventListener('mouseleave', scheduleCloseMega);
    window.addEventListener(
      'scroll',
      () => {
        if (root.classList.contains('is-mega-open')) syncMegaTop();
      },
      { passive: true }
    );

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      if (root.classList.contains('is-mega-open')) {
        closeAllMegaMenus();
      } else {
        openMega();
      }
    });

    root.addEventListener('click', (e) => {
      const qvBtn = e.target.closest('[data-mega-quickview]');
      if (qvBtn) {
        const pid = qvBtn.getAttribute('data-mega-quickview');
        closeAllMegaMenus();
        openQuickView(pid);
        return;
      }
      if (e.target.closest('[data-mega-close-on-click]') || e.target.closest('[data-open-bulk]')) {
        closeAllMegaMenus();
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-mega-menu-root]')) {
      closeAllMegaMenus();
    }
  });
}

/* ---------------------------
   WHY ANCIENT MILLETS SEAMLESS TIMER AUTO-SCROLL
---------------------------- */
function initWhyMilletsSlider() {
  const track = document.getElementById('why-millets-track');
  if (!track) return;

  // Clone items once so loop wraps seamlessly with zero visual jump
  if (track.dataset.loopCloned !== '1') {
    const originals = [...track.querySelectorAll('article')];
    originals.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
    track.dataset.loopCloned = '1';
  }

  let isHovered = false;
  let isHolding = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let virtualScroll = track.scrollLeft || 0;

  const isPaused = () => isHovered || isHolding;
  const syncStateAttr = () => {
    track.setAttribute('data-autoscroll-state', isPaused() ? 'paused' : 'running');
  };

  track.addEventListener('mouseenter', () => {
    isHovered = true;
    syncStateAttr();
  });

  track.addEventListener('mouseleave', () => {
    isHovered = false;
    isHolding = false;
    virtualScroll = track.scrollLeft;
    syncStateAttr();
  });

  track.addEventListener('pointerdown', (e) => {
    isHolding = true;
    dragStartX = e.pageX;
    dragStartScroll = track.scrollLeft;
    syncStateAttr();
  });

  track.addEventListener(
    'touchstart',
    () => {
      isHolding = true;
      syncStateAttr();
    },
    { passive: true }
  );

  track.addEventListener('pointermove', (e) => {
    if (!isHolding) return;
    const dx = e.pageX - dragStartX;
    if (Math.abs(dx) > 4) {
      track.scrollLeft = dragStartScroll - dx;
      virtualScroll = track.scrollLeft;
    }
  });

  const handleRelease = () => {
    if (!isHolding) return;
    isHolding = false;
    virtualScroll = track.scrollLeft;
    syncStateAttr();
  };

  window.addEventListener('pointerup', handleRelease);
  window.addEventListener('pointercancel', handleRelease);
  window.addEventListener('touchend', handleRelease, { passive: true });
  window.addEventListener('touchcancel', handleRelease, { passive: true });

  track.addEventListener('focusin', () => {
    isHovered = true;
    syncStateAttr();
  });

  track.addEventListener('focusout', () => {
    isHovered = false;
    virtualScroll = track.scrollLeft;
    syncStateAttr();
  });

  if (prefersReducedMotion()) {
    track.setAttribute('data-autoscroll-state', 'paused');
    return;
  }

  syncStateAttr();
  const SPEED_PX_PER_SEC = 44;
  let lastTime = performance.now();

  function tick(now) {
    const dt = Math.min(50, Math.max(0, now - lastTime));
    lastTime = now;

    if (!isPaused()) {
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        virtualScroll += (SPEED_PX_PER_SEC * dt) / 1000;
        if (virtualScroll >= halfWidth) {
          virtualScroll -= halfWidth;
        }
        track.scrollLeft = virtualScroll;
      }
    } else {
      virtualScroll = track.scrollLeft;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function initMobileSideDrawer() {
  const menu = els.mobileMenu;
  if (!menu) return;

  const isHome = document.body.getAttribute('data-home-page') === 'true';
  const allProductsHref = isHome ? '#millet-products' : 'index.html#millet-products';

  const topNodes = [];
  let itemIdx = 0;
  [...menu.children].forEach((child) => {
    if (child.tagName === 'A') {
      topNodes.push({
        type: 'link',
        href: child.getAttribute('href') || '#',
        text: child.textContent.trim(),
        isActive:
          child.getAttribute('aria-current') === 'page' ||
          child.classList.contains('bg-[#FDEFB8]')
      });
    } else if (child.hasAttribute('data-mobile-products-group')) {
      const subLinks = [...child.querySelectorAll('a')].map((a) => ({
        href: a.getAttribute('href') || '#',
        text: a.textContent.trim(),
        isActive:
          a.getAttribute('aria-current') === 'page' ||
          a.classList.contains('bg-[#FDEFB8]')
      }));
      const hasActiveChild = subLinks.some((s) => s.isActive);
      topNodes.push({
        type: 'products-accordion',
        hasActiveChild,
        subLinks
      });
    }
  });

  // Move out of sticky header so backdrop-blur stacking context never clips fixed overlay
  if (menu.parentElement !== document.body) {
    document.body.appendChild(menu);
  }

  menu.className =
    'hidden xl:hidden fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end sasio-overlay';
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-modal', 'true');
  menu.setAttribute('aria-label', 'Mobile Navigation');

  const navItemsHtml = topNodes
    .map((node) => {
      const currentIdx = itemIdx++;
      if (node.type === 'products-accordion') {
        const triggerCls = node.hasActiveChild
          ? 'bg-[#FDEFB8] text-[#0B5D36] shadow-2xs'
          : 'text-[#3B1E0E] hover:bg-white/90 hover:text-[#0B5D36]';
        const subItemsHtml = [
          ...node.subLinks,
          { href: allProductsHref, text: 'All Products', isActive: false }
        ]
          .map((sub) => {
            const subCls = sub.isActive
              ? 'bg-[#EEF4D4] text-[#0B5D36] font-extrabold'
              : 'text-[#4A3B30] hover:bg-white hover:text-[#0B5D36]';
            return `
              <a
                href="${sub.href}"
                ${sub.isActive ? 'aria-current="page"' : ''}
                class="flex items-center justify-between px-4 py-2 rounded-xl text-[13.5px] font-bold transition ${subCls}"
              >
                <span>${sub.text}</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            `;
          })
          .join('');

        return `
          <div style="--item-idx: ${currentIdx}" class="mobile-drawer-item">
            <button
              type="button"
              data-accordion-toggle="mobile-nav-products-group"
              aria-expanded="${node.hasActiveChild ? 'true' : 'false'}"
              class="w-full flex items-center justify-between px-4 py-3 rounded-2xl font-bold text-[15px] transition cursor-pointer ${triggerCls}"
            >
              <span>Our Products</span>
              <svg data-accordion-chevron class="w-4 h-4 opacity-70 shrink-0 transition-transform ${node.hasActiveChild ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <div id="mobile-nav-products-group" class="${node.hasActiveChild ? '' : 'hidden '}mt-1.5 pl-3 pr-1 space-y-1">
              ${subItemsHtml}
            </div>
          </div>
        `;
      }

      const cls = node.isActive
        ? 'bg-[#FDEFB8] text-[#0B5D36] shadow-2xs'
        : 'text-[#3B1E0E] hover:bg-white/90 hover:text-[#0B5D36]';
      return `
        <a
          href="${node.href}"
          style="--item-idx: ${currentIdx}"
          ${node.isActive ? 'aria-current="page"' : ''}
          class="mobile-drawer-item flex items-center justify-between px-4 py-3 rounded-2xl font-bold text-[15px] transition ${cls}"
        >
          <span>${node.text}</span>
          <svg class="w-4 h-4 opacity-55 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </a>
      `;
    })
    .join('');

  menu.innerHTML = `
    <div id="mobile-nav-panel" class="sasio-drawer-right w-[85vw] max-w-[330px] h-full bg-[#FDF8F1] shadow-2xl border-l border-[#EFE5D7] flex flex-col overflow-hidden">
      <div class="px-5 py-4 bg-white border-b border-[#EFE5D7] flex items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-3 min-w-0">
          <span class="sasio-logo-wrap shrink-0 mr-1">
            <img src="assets/images/sasio-logo.png" alt="SASIO" class="h-10 w-auto sasio-logo-shadow shrink-0" />
            <span class="sasio-tm sasio-tm-sm" aria-hidden="true">TM</span>
          </span>
          <div class="min-w-0">
            <span class="block text-[9.5px] font-bold uppercase tracking-wider text-[#6E5C4F] truncate">A Brand from</span>
            <img src="assets/images/sasi-international-logo.png" alt="Sasi International" class="h-4 w-auto object-contain mt-0.5" />
          </div>
        </div>
        <button
          id="mobile-menu-close-btn"
          type="button"
          aria-label="Close navigation menu"
          class="w-9 h-9 rounded-xl bg-[#F5F1E8] hover:bg-[#EAE3D5] text-[#2F2A25] flex items-center justify-center transition cursor-pointer shrink-0"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <nav class="flex-1 overflow-y-auto cart-scroll px-4 py-4 space-y-1.5" aria-label="Mobile navigation links">
        ${navItemsHtml}
      </nav>

      <div class="px-4 py-4 bg-white border-t border-[#EFE5D7] space-y-2.5 shrink-0">
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-mobile-drawer-search
            class="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full border border-[#E5DDD2] bg-[#FAF8F2] hover:border-[#0B5D36] text-xs font-bold text-[#3B1E0E] transition cursor-pointer"
          >
            <svg class="w-3.5 h-3.5 text-[#0B5D36]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <circle cx="11" cy="11" r="7.5"></circle>
              <line x1="20.5" y1="20.5" x2="16.5" y2="16.5"></line>
            </svg>
            <span>Search</span>
          </button>
          <button
            type="button"
            data-mobile-drawer-cart
            class="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full border border-[#E5DDD2] bg-[#FAF8F2] hover:border-[#0B5D36] text-xs font-bold text-[#3B1E0E] transition cursor-pointer"
          >
            <svg class="w-3.5 h-3.5 text-[#0B5D36]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="20" r="1.5"></circle>
              <circle cx="18" cy="20" r="1.5"></circle>
              <path d="M2.5 3.5h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1l1.7-7.3H6.5"></path>
            </svg>
            <span>View Cart</span>
          </button>
        </div>
        <button
          type="button"
          data-mobile-drawer-bulk
          style="--item-idx: ${itemIdx}"
          class="mobile-drawer-item w-full bg-[#0B5D36] hover:bg-[#084628] text-white font-bold text-sm px-5 py-3 rounded-full shadow-sm text-center transition cursor-pointer inline-flex items-center justify-center gap-1.5"
        >
          <span>Export / Bulk Inquiries</span>
          <span aria-hidden="true">&rarr;</span>
        </button>
      </div>
    </div>
  `;

  upgradeAccordions(menu);
  document.getElementById('mobile-menu-btn')?.setAttribute('aria-expanded', 'false');

  menu.addEventListener('click', (e) => {
    if (e.target === menu || e.target.closest('#mobile-menu-close-btn')) {
      closeMobileMenu();
      return;
    }
    if (e.target.closest('a')) {
      closeMobileMenu();
      return;
    }
    if (e.target.closest('[data-mobile-drawer-search]')) {
      closeMobileMenu();
      openSearchModal();
      return;
    }
    if (e.target.closest('[data-mobile-drawer-cart]')) {
      closeMobileMenu();
      openCartDrawer();
      return;
    }
    if (e.target.closest('[data-mobile-drawer-bulk]')) {
      closeMobileMenu();
      navigateToExportPage();
    }
  });
}

/* ---------------------------
   EXPORT / BULK MODAL
---------------------------- */
function openBulkModal() {
  if (window.SasioEnquiryModal) {
    window.SasioEnquiryModal.open();
  } else {
    els.bulkModal?.classList.remove('hidden');
  }
}

function closeBulkModal() {
  if (window.SasioEnquiryModal) {
    window.SasioEnquiryModal.close();
  } else {
    els.bulkModal?.classList.add('hidden');
  }
}

function navigateToExportPage() {
  try {
    sessionStorage.setItem('sasi_force_export_loader', '1');
  } catch {
    // Ignore storage errors
  }
  window.location.href = 'export.html';
}

/* ---------------------------
   SCROLL TRANSITIONS & MOTION CONTROLLER
---------------------------- */
function animateStatCounter(el) {
  const target = Number(el.getAttribute('data-count-to'));
  const suffix = el.getAttribute('data-count-suffix') || '';
  if (!Number.isFinite(target)) return;

  const duration = 850;
  const start = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 4);
    const current = Math.round(target * eased);
    el.textContent = `${current}${suffix}`;
    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = `${target}${suffix}`;
    }
  }

  requestAnimationFrame(tick);
}

function initScrollTransitions() {
  const isHome = document.body.getAttribute('data-home-page') === 'true';
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  const progressBar = document.getElementById('scroll-progress-bar');
  const headerEl = document.querySelector('header');
  const heroParallaxImg = document.getElementById('hero-parallax-img');
  const backToTopBtn = document.getElementById('back-to-top-btn');

  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    document.documentElement.classList.add('hero-ready');
    return;
  }

  document.documentElement.classList.add('js-motion');

  // Trigger above-the-fold Hero staggered entrance immediately unless inline preloader handles handoff
  if (!window.__SASIO_SHOW_PRELOADER__ || window.__SASIO_PRELOADER_DONE__) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.add('hero-ready');
      });
    });
  }

  // Immediately reveal elements already in/above the initial viewport
  const revealImmediatelyIfVisible = (el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      el.classList.add('is-visible');
      return true;
    }
    return false;
  };

  let observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);

            entry.target.querySelectorAll('[data-count-to]').forEach((counterEl) => {
              if (!counterEl.dataset.counted) {
                counterEl.dataset.counted = '1';
                animateStatCounter(counterEl);
              }
            });
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => {
      if (!revealImmediatelyIfVisible(el)) {
        observer.observe(el);
      }
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Back-to-top click handler
  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Scroll-spy setup for home anchor links
  const navHomeLinks = isHome
    ? {
        home: document.querySelector('header nav a[href="#home"]'),
        why: document.querySelector('header nav a[href="#why-millets"]'),
        contact: document.querySelector('header nav a[href="#contact"]')
      }
    : null;

  const setActiveHomePill = (activeKey) => {
    if (!navHomeLinks) return;
    Object.entries(navHomeLinks).forEach(([key, link]) => {
      if (!link) return;
      if (key === activeKey) {
        link.classList.add('bg-[#FDEFB8]', 'px-4', 'py-1.5', 'rounded-full');
      } else {
        link.classList.remove('bg-[#FDEFB8]', 'px-4', 'py-1.5', 'rounded-full');
      }
    });
  };

  // Single requestAnimationFrame-throttled scroll listener
  let scrollTicking = false;
  const updateOnScroll = () => {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const progress = Math.max(0, Math.min(1, scrollY / maxScroll));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    if (headerEl) {
      headerEl.classList.toggle('header-scrolled', scrollY > 18);
    }

    if (heroParallaxImg) {
      if (window.innerWidth >= 1024 && scrollY < 760) {
        const offset = Math.min(scrollY * 0.14, 90);
        heroParallaxImg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.03)`;
      } else if (window.innerWidth < 1024) {
        heroParallaxImg.style.transform = '';
      }
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-shown', scrollY > 420);
    }

    // Ensure elements skipped during fast anchor jumps also reveal cleanly
    revealEls.forEach((el) => {
      if (!el.classList.contains('is-visible') && revealImmediatelyIfVisible(el)) {
        observer?.unobserve(el);
        el.querySelectorAll('[data-count-to]').forEach((counterEl) => {
          if (!counterEl.dataset.counted) {
            counterEl.dataset.counted = '1';
            animateStatCounter(counterEl);
          }
        });
      }
    });

    if (isHome && navHomeLinks) {
      const contactEl = document.getElementById('contact');
      const whyEl = document.getElementById('why-millets');
      const nearBottom = scrollY + window.innerHeight >= document.documentElement.scrollHeight - 120;

      if (nearBottom || (contactEl && contactEl.getBoundingClientRect().top <= 240)) {
        setActiveHomePill('contact');
      } else if (whyEl && whyEl.getBoundingClientRect().top <= 240) {
        setActiveHomePill('why');
      } else {
        setActiveHomePill('home');
      }
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );

  updateOnScroll();
}

/* ---------------------------
   EVENT WIRING
---------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const paramFilter = urlParams.get('filter');
  const initialFilter =
    paramFilter === 'millet' || paramFilter === 'powder' ? paramFilter : 'all';

  initAccordionListener();
  initOverlayTransitions();
  initMegaMenu();
  initMobileSideDrawer();
  renderHomeCatalog(initialFilter);
  initCategoryPage();
  initWhyMilletsSlider();
  updateCartUI();
  initScrollTransitions();
  window.SasioEnquiryModal?.init((msg) => showToast(msg));

  // Header & CTA triggers
  document.getElementById('search-open-btn')?.addEventListener('click', openSearchModal);
  document.getElementById('search-close-btn')?.addEventListener('click', closeSearchModal);
  document.getElementById('cart-open-btn')?.addEventListener('click', openCartDrawer);
  document.getElementById('bulk-open-btn')?.addEventListener('click', navigateToExportPage);
  document.getElementById('about-bulk-btn')?.addEventListener('click', navigateToExportPage);
  document.getElementById('footer-bulk-btn')?.addEventListener('click', navigateToExportPage);
  document.getElementById('quickview-close-btn')?.addEventListener('click', closeQuickView);

  // Mobile side drawer toggle
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    if (window.SasioOverlay.isOpen(els.mobileMenu)) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  // Auto-close breakpoint-specific drawers on viewport resize
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1280 && window.SasioOverlay.isOpen(els.mobileMenu)) {
      closeMobileMenu();
    }
    const mobileFilterModal = document.getElementById('mobile-filter-modal');
    if (window.innerWidth >= 1024 && window.SasioOverlay.isOpen(mobileFilterModal)) {
      closeMobileFilterModal();
    }
  });

  // Backdrop click close
  els.cartDrawer?.addEventListener('click', (e) => {
    if (e.target === els.cartDrawer) closeCartDrawer();
  });
  els.searchModal?.addEventListener('click', (e) => {
    if (e.target === els.searchModal) closeSearchModal();
  });
  els.bulkModal?.addEventListener('click', (e) => {
    if (e.target === els.bulkModal) closeBulkModal();
  });
  els.quickViewModal?.addEventListener('click', (e) => {
    if (e.target === els.quickViewModal) closeQuickView();
  });

  // Search live filtering
  els.searchInput?.addEventListener('input', (e) => {
    renderSearchResults(e.target.value);
  });

  // Delegated clicks
  document.addEventListener('click', (e) => {
    if (e.target.closest('#cart-close-btn')) {
      closeCartDrawer();
      return;
    }

    if (e.target.closest('#cart-continue-btn')) {
      window.SasioCartDrawer?.clearOrderConfirmation();
      updateCartUI();
      closeCartDrawer();
      return;
    }

    if (e.target.closest('#cart-checkout-btn')) {
      if (state.cart.length === 0) return;
      window.SasioCartDrawer?.confirmCheckout(state.cart);
      state.cart = [];
      updateCartUI();
      showToast('Order placed! Thank you for choosing SASIO.');
      return;
    }

    const upsellBtn = e.target.closest('[data-upsell-add]');
    if (upsellBtn) {
      const pid = upsellBtn.getAttribute('data-upsell-add');
      addToCart(pid, state.selectedPacks[pid], 1);
      return;
    }

    if (e.target.closest('#cart-coupon-apply-btn')) {
      const input = document.getElementById('cart-coupon-input');
      const res = window.SasioCartDrawer?.applyCouponCode(input?.value || '', state.cart);
      if (res?.ok) {
        showToast(
          res.switched
            ? `Switched to ${res.code} (1 code per order)`
            : `Coupon ${res.code} applied!`
        );
      }
      return;
    }

    if (e.target.closest('#cart-coupon-remove-btn')) {
      window.SasioCartDrawer?.removeCoupon(state.cart);
      showToast('Coupon removed');
      return;
    }

    const couponChip = e.target.closest('[data-coupon-chip]');
    if (couponChip) {
      const code = couponChip.getAttribute('data-coupon-chip');
      const res = window.SasioCartDrawer?.applyCouponCode(code, state.cart);
      if (res?.ok) {
        showToast(
          res.switched
            ? `Switched to ${res.code} (1 code per order)`
            : `Coupon ${res.code} applied!`
        );
      }
      return;
    }

    if (e.target.closest('#bulk-close-btn')) {
      closeBulkModal();
      return;
    }

    if (e.target.closest('[data-open-bulk]')) {
      navigateToExportPage();
      return;
    }

    if (e.target.closest('a[href="export.html"]')) {
      try {
        sessionStorage.setItem('sasi_force_export_loader', '1');
      } catch {
        // Ignore storage errors
      }
      return;
    }

    const cardPackBtn = e.target.closest('[data-card-pack]');
    if (cardPackBtn) {
      const productId = cardPackBtn.getAttribute('data-product-id');
      const packIdx = Number(cardPackBtn.getAttribute('data-card-pack'));
      handleCardPackSelect(productId, packIdx);
      return;
    }

    const cardAddBtn = e.target.closest('[data-card-add]');
    if (cardAddBtn) {
      const productId = cardAddBtn.getAttribute('data-card-add');
      addToCart(productId, state.selectedPacks[productId], 1);
      return;
    }

    const wishlistBtn = e.target.closest('[data-wishlist-toggle]');
    if (wishlistBtn) {
      toggleWishlist(wishlistBtn.getAttribute('data-wishlist-toggle'));
      return;
    }

    if (e.target.closest('#reset-category-filters-btn')) {
      resetAllCategoryFilters();
      return;
    }

    const quickBtn = e.target.closest('[data-quickview]');
    if (quickBtn) {
      openQuickView(quickBtn.getAttribute('data-quickview'));
      return;
    }

    const addDirectBtn = e.target.closest('[data-add-direct]');
    if (addDirectBtn) {
      const pid = addDirectBtn.getAttribute('data-add-direct');
      addToCart(pid, state.selectedPacks[pid], 1);
      return;
    }

    const filterBtn = e.target.closest('[data-filter-btn]');
    if (filterBtn) {
      renderHomeCatalog(filterBtn.getAttribute('data-filter-btn'));
      return;
    }

    const navFilterLink = e.target.closest('[data-nav-filter]');
    if (navFilterLink) {
      renderHomeCatalog(navFilterLink.getAttribute('data-nav-filter'));
      return;
    }

    const packBtn = e.target.closest('[data-pack-idx]');
    if (packBtn && state.quickViewProductId) {
      const idx = Number(packBtn.getAttribute('data-pack-idx'));
      state.quickViewPackIdx = idx;
      const product = getProducts().find((p) => p.id === state.quickViewProductId);
      if (product) {
        document.querySelectorAll('[data-pack-idx]').forEach((b) => {
          const isSel = Number(b.getAttribute('data-pack-idx')) === idx;
          b.className = isSel
            ? 'text-left p-2.5 rounded-xl border text-xs font-bold transition cursor-pointer border-[#0B5D36] bg-[#EEF4D4]/70 text-[#0B5D36]'
            : 'text-left p-2.5 rounded-xl border text-xs font-bold transition cursor-pointer border-[#E5DDD2] bg-white text-[#3B1E0E] hover:border-[#0B5D36]';
        });
        const priceEl = document.getElementById('quickview-price');
        if (priceEl) priceEl.textContent = formatINR(product.packs[idx].price);
      }
      return;
    }

    if (e.target.closest('#quickview-add-btn') && state.quickViewProductId) {
      addToCart(state.quickViewProductId, state.quickViewPackIdx, 1);
      closeQuickView();
      return;
    }

    const decBtn = e.target.closest('[data-cart-dec]');
    if (decBtn) {
      const idx = Number(decBtn.getAttribute('data-cart-dec'));
      if (state.cart[idx]) {
        state.cart[idx].qty -= 1;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        updateCartUI();
      }
      return;
    }

    const incBtn = e.target.closest('[data-cart-inc]');
    if (incBtn) {
      const idx = Number(incBtn.getAttribute('data-cart-inc'));
      if (state.cart[idx]) {
        state.cart[idx].qty += 1;
        updateCartUI();
      }
      return;
    }

    const remBtn = e.target.closest('[data-cart-remove]');
    if (remBtn) {
      const idx = Number(remBtn.getAttribute('data-cart-remove'));
      state.cart.splice(idx, 1);
      updateCartUI();
      return;
    }

    const searchView = e.target.closest('[data-search-view]');
    if (searchView) {
      const id = searchView.getAttribute('data-search-view');
      closeSearchModal();
      openQuickView(id);
      return;
    }

    const searchAdd = e.target.closest('[data-search-add]');
    if (searchAdd) {
      const pid = searchAdd.getAttribute('data-search-add');
      addToCart(pid, state.selectedPacks[pid], 1);
    }
  });

  // Enter key in cart coupon input
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.id === 'cart-coupon-input') {
      e.preventDefault();
      const res = window.SasioCartDrawer?.applyCouponCode(e.target.value || '', state.cart);
      if (res?.ok) {
        showToast(
          res.switched
            ? `Switched to ${res.code} (1 code per order)`
            : `Coupon ${res.code} applied!`
        );
      }
    }
  });

  // Legacy fallback bulk inquiry submission (only when SasioEnquiryModal is not loaded)
  if (!window.SasioEnquiryModal) {
    els.bulkForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(els.bulkForm);
      const company = (formData.get('company') || '').toString().trim();
      els.bulkForm.reset();
      closeBulkModal();
      showToast(
        company
          ? `Export inquiry received for ${company}! Sasi International will reply shortly.`
          : 'Export inquiry received! Sasi International will contact you shortly.'
      );
    });
  }

  // Active nav pill tracking for in-page hash links
  const navLinks = document.querySelectorAll('.nav-pill-link');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      navLinks.forEach((l) => {
        l.classList.remove('bg-[#FDEFB8]', 'px-4', 'py-1.5', 'rounded-full');
      });
      link.classList.add('bg-[#FDEFB8]', 'px-4', 'py-1.5', 'rounded-full');
    });
  });

  // Escape closes modals/drawers
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMegaMenus();
      closeMobileMenu();
      closeCartDrawer();
      closeSearchModal();
      closeBulkModal();
      closeQuickView();
      closeMobileFilterModal();
    }
  });
});
