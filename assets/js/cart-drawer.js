/**
 * SASIO — Shopify-Native Branded Shopping Cart Drawer Component (MVP)
 * Rules:
 *  - Native Shopify Shipping Rate: FREE Express Shipping at ₹499+ (stacks automatically)
 *  - Single Discount Code per Checkout: Only 1 coupon active at a time (passed via /checkout?discount=CODE)
 *  - Native compare_at_price (MRP) strike-through savings per item
 *  - Piecewise 2-tier progress bar: 0 -> ₹499 (50%, Free Ship) -> ₹999 (100%, Unlock BULK15 15% Off)
 */

(function () {
  const COUPON_STORAGE_KEY = 'sasio_coupon_v1';
  const FREE_SHIP_THRESHOLD = 499;
  const BULK_TIER_THRESHOLD = 999;
  const STANDARD_SHIPPING_FEE = 49;

  const SASIO_COUPONS = [
    {
      code: 'SASIO10',
      title: '10% OFF',
      desc: '10% off any order (up to ₹300)',
      type: 'percent',
      value: 10,
      maxDiscount: 300,
      minOrder: 0
    },
    {
      code: 'HEALTHY100',
      title: '₹100 OFF',
      desc: 'Flat ₹100 off on ₹499+',
      type: 'flat',
      value: 100,
      maxDiscount: 100,
      minOrder: 499
    },
    {
      code: 'BULK15',
      title: '15% OFF',
      desc: '15% off orders ₹999+ (up to ₹600)',
      type: 'percent',
      value: 15,
      maxDiscount: 600,
      minOrder: 999
    }
  ];

  function loadAppliedCoupon() {
    try {
      const code = (window.localStorage.getItem(COUPON_STORAGE_KEY) || '').trim().toUpperCase();
      if (!code) return '';
      const exists = SASIO_COUPONS.some((c) => c.code === code);
      if (!exists) {
        window.localStorage.removeItem(COUPON_STORAGE_KEY);
        return '';
      }
      return code;
    } catch {
      return '';
    }
  }

  function saveAppliedCoupon(code) {
    try {
      if (code) {
        window.localStorage.setItem(COUPON_STORAGE_KEY, code);
      } else {
        window.localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  function formatINR(amount) {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`;
  }

  function computeMRP(salePrice) {
    return Math.ceil((salePrice * 1.16) / 5) * 5;
  }

  function getProductsList() {
    return Array.isArray(window.SASIO_PRODUCTS) ? window.SASIO_PRODUCTS : [];
  }

  function computeProgressPercent(subtotal) {
    if (subtotal <= 0) return 0;
    if (subtotal <= FREE_SHIP_THRESHOLD) {
      return Math.min(50, (subtotal / FREE_SHIP_THRESHOLD) * 50);
    }
    const span = BULK_TIER_THRESHOLD - FREE_SHIP_THRESHOLD;
    const upper = Math.min(subtotal - FREE_SHIP_THRESHOLD, span);
    return Math.min(100, 50 + (upper / span) * 50);
  }

  function calculateTotals(cart, appliedCode) {
    let totalQty = 0;
    let bagMrp = 0;
    let saleSubtotal = 0;

    cart.forEach((item) => {
      const qty = Number(item.qty) || 0;
      const sale = Number(item.price) || 0;
      const mrp = computeMRP(sale);
      totalQty += qty;
      saleSubtotal += sale * qty;
      bagMrp += mrp * qty;
    });

    const mrpSavings = Math.max(0, bagMrp - saleSubtotal);

    // Single Shopify discount code validation against saleSubtotal
    let activeCoupon = SASIO_COUPONS.find((c) => c.code === appliedCode) || null;
    let couponInvalidReason = '';

    if (activeCoupon && totalQty > 0 && saleSubtotal < activeCoupon.minOrder) {
      couponInvalidReason = `Add ${formatINR(activeCoupon.minOrder - saleSubtotal)} more to keep ${activeCoupon.code} active (min ${formatINR(activeCoupon.minOrder)}).`;
      activeCoupon = null;
    }

    let couponDiscount = 0;
    if (activeCoupon && totalQty > 0) {
      if (activeCoupon.type === 'percent') {
        couponDiscount = Math.min(
          activeCoupon.maxDiscount,
          Math.round((saleSubtotal * activeCoupon.value) / 100)
        );
      } else if (activeCoupon.type === 'flat') {
        couponDiscount = Math.min(saleSubtotal, activeCoupon.value);
      }
    }

    const freeShipUnlocked = totalQty > 0 && saleSubtotal >= FREE_SHIP_THRESHOLD;
    const bulkTierUnlocked = totalQty > 0 && saleSubtotal >= BULK_TIER_THRESHOLD;
    const shippingFee = totalQty === 0 ? 0 : freeShipUnlocked ? 0 : STANDARD_SHIPPING_FEE;
    const shippingSaved = freeShipUnlocked ? STANDARD_SHIPPING_FEE : 0;

    const grandTotal = Math.max(0, saleSubtotal - couponDiscount) + shippingFee;
    const totalSavings = mrpSavings + couponDiscount + shippingSaved;

    return {
      totalQty,
      bagMrp,
      saleSubtotal,
      mrpSavings,
      activeCoupon,
      couponInvalidReason,
      couponDiscount,
      shippingFee,
      freeShipUnlocked,
      bulkTierUnlocked,
      grandTotal,
      totalSavings,
      progressPct: computeProgressPercent(saleSubtotal),
      checkoutUrl: activeCoupon
        ? `/checkout?discount=${encodeURIComponent(activeCoupon.code)}`
        : '/checkout'
    };
  }

  function getUpsellProducts(cart) {
    const products = getProductsList();
    const inCartIds = new Set(cart.map((c) => c.productId));
    const missing = products.filter((p) => !inCartIds.has(p.id));
    if (missing.length > 0) {
      return missing.slice(0, 3);
    }
    return products.slice(0, 2);
  }

  let feedbackState = { text: '', tone: 'info' };
  let orderConfirmation = null;

  function renderHeader(totalQty) {
    const itemWord = totalQty === 1 ? 'item' : 'items';
    return `
      <div class="bg-gradient-to-r from-[#FDF8F1] via-white to-[#EEF4D4]/60 border-b border-[#EAE0D0] px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between gap-2 shrink-0">
        <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <img
            src="assets/images/sasio-logo.png"
            alt="SASIO"
            class="h-9 sm:h-11 w-auto object-contain sasio-logo-shadow shrink-0"
          />
          <span class="hidden sm:block h-8 w-px bg-[#DFD4C4] shrink-0" aria-hidden="true"></span>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 sm:gap-2">
              <h3 class="font-display text-[16.5px] sm:text-[19px] font-bold text-[#3B1E0E] leading-none whitespace-nowrap">
                Your Basket
              </h3>
              <span class="bg-[#FDEFB8] text-[#0B5D36] text-[10.5px] sm:text-[11px] font-extrabold px-2 sm:px-2.5 py-0.5 rounded-full leading-tight whitespace-nowrap">
                ${totalQty} ${itemWord}
              </span>
            </div>
            <div class="flex items-center gap-1 sm:gap-1.5 mt-1 whitespace-nowrap">
              <span class="text-[9px] sm:text-[10px] text-[#7C6A5C] font-semibold">A Brand from</span>
              <svg class="w-3.5 h-2.5 sm:w-4 sm:h-3 shrink-0" viewBox="0 0 42 28" fill="none" aria-hidden="true">
                <path d="M18.5 6.5C15.5 4.2 10.5 4.4 8.3 7.2C6.4 9.6 7.8 12.4 11.4 13.7L15.1 15C18.6 16.3 19.7 19 17.8 21.4C15.7 24.1 10.3 24.4 6.8 22" stroke="#1E1E1E" stroke-width="2.8" stroke-linecap="round" />
                <path d="M24 5.5H33M28.5 5.5V22.5M24 22.5H33" stroke="#C59B38" stroke-width="2.8" stroke-linecap="round" />
              </svg>
              <span class="font-serif-brand text-[8.5px] sm:text-[9.5px] tracking-[0.05em] sm:tracking-[0.08em] font-bold text-[#3B1E0E]">
                SASI INTERNATIONAL
              </span>
            </div>
          </div>
        </div>

        <button
          id="cart-close-btn"
          type="button"
          aria-label="Close cart"
          class="w-9 h-9 rounded-full bg-white border border-[#E5DDD2] hover:bg-[#FAF6EC] text-[#3B1E0E] flex items-center justify-center shrink-0 transition cursor-pointer shadow-2xs"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    `;
  }

  function renderMilestoneBar(totals) {
    const sub = totals.saleSubtotal;
    const pct = totals.progressPct.toFixed(1);
    const hasBulkApplied = Boolean(totals.activeCoupon && totals.activeCoupon.code === 'BULK15');

    let statusHtml = '';
    if (totals.totalQty === 0) {
      statusHtml = `Add <strong class="text-[#0B5D36]">${formatINR(FREE_SHIP_THRESHOLD)}</strong> for <strong>FREE Shipping</strong> &amp; <strong class="text-[#B83E12]">${formatINR(BULK_TIER_THRESHOLD)}</strong> for <strong>15% OFF (BULK15)</strong>`;
    } else if (!totals.freeShipUnlocked) {
      const rem = FREE_SHIP_THRESHOLD - sub;
      statusHtml = `Add <strong class="text-[#0B5D36]">${formatINR(rem)}</strong> more to unlock <strong>FREE Express Shipping</strong>`;
    } else if (!totals.bulkTierUnlocked) {
      const remBulk = BULK_TIER_THRESHOLD - sub;
      statusHtml = `<strong class="text-[#0B5D36]">FREE Shipping unlocked!</strong> Add <strong class="text-[#B83E12]">${formatINR(remBulk)}</strong> more for <strong>15% OFF (BULK15)</strong>`;
    } else if (!hasBulkApplied) {
      statusHtml = `
        <span class="flex flex-wrap items-center gap-1.5">
          <span><strong class="text-[#0B5D36]">FREE Shipping unlocked!</strong> You qualify for <strong>15% OFF</strong></span>
          <button type="button" data-coupon-chip="BULK15" class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0B5D36] hover:bg-[#084628] text-white text-[10.5px] font-extrabold transition cursor-pointer">
            Apply BULK15
          </button>
        </span>
      `;
    } else {
      statusHtml = `<strong class="text-[#0B5D36]">FREE Express Shipping + 15% OFF (BULK15) unlocked!</strong>`;
    }

    const shipNodeCls = totals.freeShipUnlocked
      ? 'bg-[#0B5D36] border-[#0B5D36] text-white'
      : 'bg-white border-[#C8D89E] text-[#536847]';

    const bulkNodeCls = totals.bulkTierUnlocked
      ? 'bg-[#F28C18] border-[#F28C18] text-white'
      : 'bg-white border-[#C8D89E] text-[#536847]';

    return `
      <div class="bg-[#F4F8E4] border-b border-[#DCE8B4] px-4 sm:px-5 py-3 shrink-0">
        <div class="flex items-center gap-2 text-[11.5px] sm:text-[12px] font-semibold text-[#354731]">
          <span class="w-5 h-5 rounded-full bg-[#0B5D36] text-white flex items-center justify-center shrink-0">
            <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <rect x="1" y="3" width="15" height="13" rx="1"></rect>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
              <circle cx="5.5" cy="18.5" r="2.5"></circle>
              <circle cx="18.5" cy="18.5" r="2.5"></circle>
            </svg>
          </span>
          <div class="leading-snug flex-1 min-w-0">${statusHtml}</div>
        </div>

        <!-- Piecewise 2-Tier Progress Track (50% = ₹499 Free Ship, 100% = ₹999 BULK15) -->
        <div class="relative mt-3 mb-0.5">
          <div class="h-2.5 rounded-full bg-[#DCE8BC] overflow-hidden">
            <div
              class="h-full rounded-full bg-gradient-to-r from-[#0B5D36] via-[#238E52] to-[#F28C18] transition-all duration-500"
              style="width: ${pct}%"
            ></div>
          </div>

          <!-- Node 1 at exact 50% (₹499 Free Ship) -->
          <span
            aria-hidden="true"
            class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 flex items-center justify-center shadow-2xs transition-colors ${shipNodeCls}"
          >
            ${
              totals.freeShipUnlocked
                ? '<svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
                : '<svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13" rx="1"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/></svg>'
            }
          </span>

          <!-- Node 2 at exact 100% (₹999 BULK15) -->
          <span
            aria-hidden="true"
            class="absolute top-1/2 right-0 -translate-y-1/2 w-5 h-5 rounded-full border-2 flex items-center justify-center shadow-2xs transition-colors ${bulkNodeCls}"
          >
            ${
              totals.bulkTierUnlocked
                ? '<svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
                : '<svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.6 5.3 5.9.8-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.8z"/></svg>'
            }
          </span>
        </div>

        <div class="relative flex items-center justify-between text-[10px] font-bold text-[#536847] mt-1.5">
          <span>&#8377;0</span>
          <span class="absolute left-1/2 -translate-x-1/2 whitespace-nowrap ${totals.freeShipUnlocked ? 'text-[#0B5D36] font-extrabold' : ''}">
            ${totals.freeShipUnlocked ? '✓ ' : ''}&#8377;499 Free Ship
          </span>
          <span class="whitespace-nowrap ${totals.bulkTierUnlocked ? 'text-[#B83E12] font-extrabold' : ''}">
            ${totals.bulkTierUnlocked ? '✓ ' : ''}&#8377;999 15% Off
          </span>
        </div>
      </div>
    `;
  }

  function renderEmptyState() {
    const picks = getProductsList().slice(0, 3);
    const picksHtml = picks
      .map((p) => {
        const pack = p.packs[p.defaultPackIdx || 0] || p.packs[0];
        const mrp = computeMRP(pack.price);
        return `
          <div class="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white border border-[#ECE4D7] text-left">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${p.image}" alt="${p.name}" class="w-12 h-12 rounded-lg object-contain bg-[#FAF6EC] p-0.5 shrink-0" />
              <div class="min-w-0">
                <p class="font-display font-bold text-sm text-[#0B5D36] truncate">${p.name}</p>
                <p class="text-[11px] text-[#6E5C4F]">
                  ${pack.label} &bull; <strong class="text-[#3B1E0E]">${formatINR(pack.price)}</strong>
                  <span class="line-through text-neutral-400 ml-1">${formatINR(mrp)}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              data-upsell-add="${p.id}"
              class="shrink-0 bg-[#0B5D36] hover:bg-[#084628] text-white text-[11.5px] font-bold px-3 py-1.5 rounded-full transition cursor-pointer"
            >
              + Add
            </button>
          </div>
        `;
      })
      .join('');

    return `
      <div class="flex-1 overflow-y-auto cart-scroll bg-[#FDF8F1] px-5 py-6">
        <div class="bg-white rounded-2xl border border-[#ECE4D7] p-6 text-center shadow-2xs">
          <img src="assets/images/sasio-logo.png" alt="SASIO Mascot" class="h-16 w-auto mx-auto mb-3 sasio-logo-shadow" />
          <h4 class="font-display text-xl font-bold text-[#3B1E0E]">Your SASIO basket is empty</h4>
          <p class="text-xs text-[#6E5C4F] mt-1.5 max-w-xs mx-auto leading-relaxed">
            Fill it with wholesome millet meals or organic powders &mdash; apply <strong class="text-[#0B5D36]">SASIO10</strong> at checkout for 10% off!
          </p>
        </div>

        <div class="mt-5">
          <div class="flex items-center justify-between mb-2.5">
            <span class="font-display text-sm font-bold text-[#3B1E0E]">Popular Kids Picks</span>
            <span class="text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FEEBD6] text-[#B83E12]">Quick Add</span>
          </div>
          <div class="space-y-2">
            ${picksHtml}
          </div>
        </div>
      </div>
    `;
  }

  function renderOrderConfirmationView(conf) {
    return `
      <div class="flex-1 overflow-y-auto cart-scroll bg-[#FDF8F1] px-5 py-8 flex items-center justify-center">
        <div class="w-full bg-white rounded-3xl border border-[#DAEAA8] p-6 text-center shadow-md space-y-4">
          <div class="w-14 h-14 rounded-full bg-[#EEF4D4] text-[#0B5D36] flex items-center justify-center mx-auto">
            <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <img src="assets/images/sasio-logo.png" alt="SASIO" class="h-12 w-auto mx-auto sasio-logo-shadow" />
          <div>
            <span class="inline-block text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FDEFB8] text-[#0B5D36]">
              Order Confirmed &bull; ${conf.orderId}
            </span>
            <h4 class="font-display text-2xl font-bold text-[#3B1E0E] mt-2">Thank You for Choosing SASIO!</h4>
            <p class="text-xs text-[#5C4B3E] mt-1.5 leading-relaxed">
              Your order of <strong>${conf.itemCount} ${conf.itemCount === 1 ? 'pack' : 'packs'}</strong> (${formatINR(conf.totalPaid)}) is ready for dispatch from Sasi International.
            </p>
            <p class="text-[11px] text-[#7C6A5C] mt-1">
              Shopify Checkout Route: <code class="bg-[#FAF6EC] px-1.5 py-0.5 rounded text-[#0B5D36] font-bold">${conf.checkoutUrl}</code>
            </p>
          </div>
          ${
            conf.totalSaved > 0
              ? `<div class="bg-[#EEF4D4] text-[#0B5D36] rounded-xl py-2 px-3 text-xs font-extrabold">You saved ${formatINR(conf.totalSaved)} on this order!</div>`
              : ''
          }
          <button
            type="button"
            id="cart-continue-btn"
            class="w-full bg-[#0B5D36] hover:bg-[#084628] text-white font-bold text-sm py-3 rounded-full shadow-sm transition cursor-pointer"
          >
            Continue Shopping &rarr;
          </button>
        </div>
      </div>
    `;
  }

  function renderCartItemsList(cart) {
    const itemsHtml = cart
      .map((item, idx) => {
        const lineSale = item.price * item.qty;
        const lineMrp = computeMRP(item.price) * item.qty;
        const lineSave = Math.max(0, lineMrp - lineSale);

        return `
          <div class="flex items-start gap-3 p-3 rounded-2xl bg-white border border-[#ECE4D7] shadow-2xs">
            <img
              src="${item.image}"
              alt="${item.name}"
              class="w-16 h-16 rounded-xl object-contain bg-[#FAF6EC] p-1 border border-[#EFE7D8] shrink-0"
            />
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <h4 class="font-display font-bold text-[#0B5D36] text-[15px] leading-tight truncate">${item.name}</h4>
                  <div class="flex flex-wrap items-center gap-1.5 mt-1">
                    <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FAF6EC] border border-[#E5DDD2] text-[#4A3B30]">
                      ${item.packLabel}
                    </span>
                    <span class="text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#EEF4D4] text-[#0B5D36]">
                      Save ${formatINR(lineSave)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  data-cart-remove="${idx}"
                  aria-label="Remove ${item.name}"
                  class="p-1 text-neutral-400 hover:text-red-600 transition cursor-pointer shrink-0"
                >
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                    <path d="M10 11v6M14 11v6"></path>
                  </svg>
                </button>
              </div>

              <div class="flex items-center justify-between mt-2.5">
                <div class="inline-flex items-center rounded-full border border-[#DCD1C0] bg-[#FDF8F1]">
                  <button type="button" data-cart-dec="${idx}" aria-label="Decrease quantity" class="w-7 h-7 flex items-center justify-center text-[#3B1E0E] hover:text-[#0B5D36] font-extrabold cursor-pointer">-</button>
                  <span class="px-2 text-xs font-extrabold text-[#3B1E0E]">${item.qty}</span>
                  <button type="button" data-cart-inc="${idx}" aria-label="Increase quantity" class="w-7 h-7 flex items-center justify-center text-[#3B1E0E] hover:text-[#0B5D36] font-extrabold cursor-pointer">+</button>
                </div>

                <div class="text-right">
                  <span class="font-extrabold text-[15px] text-[#1E1A16]">${formatINR(lineSale)}</span>
                  <span class="text-[11px] text-neutral-400 line-through ml-1">${formatINR(lineMrp)}</span>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    return `<div class="space-y-2.5">${itemsHtml}</div>`;
  }

  function renderUpsellSection(cart) {
    const upsells = getUpsellProducts(cart);
    if (upsells.length === 0) return '';

    const cardsHtml = upsells
      .map((p) => {
        const pack = p.packs[p.defaultPackIdx || 0] || p.packs[0];
        const mrp = computeMRP(pack.price);
        return `
          <div class="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white border border-[#EFE5D7] hover:border-[#0B5D36]/40 transition">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${p.image}" alt="${p.name}" class="w-12 h-12 rounded-lg object-contain bg-[#FAF6EC] p-0.5 shrink-0" />
              <div class="min-w-0">
                <h5 class="font-display font-bold text-[13.5px] text-[#3B1E0E] leading-tight truncate">${p.name}</h5>
                <p class="text-[11px] text-[#6E5C4F] truncate">${pack.label} &bull; ${p.tagline}</p>
                <p class="text-[12px] font-extrabold text-[#0B5D36] mt-0.5">
                  ${formatINR(pack.price)}
                  <span class="text-[10.5px] font-normal text-neutral-400 line-through ml-1">${formatINR(mrp)}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              data-upsell-add="${p.id}"
              class="shrink-0 bg-[#EEF4D4] hover:bg-[#0B5D36] text-[#0B5D36] hover:text-white border border-[#D4E69E] text-[11.5px] font-extrabold px-3 py-1.5 rounded-full transition cursor-pointer"
            >
              + Add
            </button>
          </div>
        `;
      })
      .join('');

    return `
      <div class="bg-[#FFF9F1] rounded-2xl border border-[#F2DFC6] p-3.5">
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <h4 class="font-display text-[14.5px] font-bold text-[#3B1E0E]">
            Complete Their Healthy Meal
          </h4>
          <span class="text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FEEBD6] text-[#B83E12] whitespace-nowrap shrink-0">
            Mom&rsquo;s Combo Picks
          </span>
        </div>
        <div class="space-y-2">
          ${cardsHtml}
        </div>
      </div>
    `;
  }

  function renderCouponsCard(totals, appliedCode) {
    const hasActive = Boolean(totals.activeCoupon);

    const activeBanner = hasActive
      ? `
        <div class="bg-[#EEF4D4] border border-[#CDE09B] rounded-xl px-3.5 py-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="text-[12px] text-[#0B5D36] font-bold">
              <span class="font-extrabold">✓ ${totals.activeCoupon.code}</span> applied &mdash;
              <span>You save ${formatINR(totals.couponDiscount)}</span>
            </div>
            <button
              type="button"
              id="cart-coupon-remove-btn"
              class="text-[11px] font-extrabold text-red-600 hover:underline cursor-pointer shrink-0"
            >
              Remove
            </button>
          </div>
          <p class="text-[10.5px] font-semibold text-[#476042] mt-0.5">
            Applied at Shopify checkout &bull; Only 1 discount code per order
          </p>
        </div>
      `
      : `
        <div class="flex items-center gap-2">
          <input
            id="cart-coupon-input"
            type="text"
            value="${appliedCode || ''}"
            placeholder="Enter discount code (e.g. SASIO10)"
            aria-label="Discount code"
            class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#DFD4C4] bg-[#FDF8F1] text-xs font-bold uppercase text-[#3B1E0E] placeholder:normal-case placeholder:font-semibold placeholder:text-neutral-400 focus:outline-none focus:border-[#0B5D36]"
          />
          <button
            id="cart-coupon-apply-btn"
            type="button"
            class="bg-[#0B5D36] hover:bg-[#084628] text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer shrink-0"
          >
            Apply
          </button>
        </div>
      `;

    const msgText = feedbackState.text || totals.couponInvalidReason || '';
    const msgTone =
      feedbackState.text && feedbackState.tone === 'success'
        ? 'text-[#0B5D36]'
        : 'text-[#B83E12]';
    const msgHtml = msgText
      ? `<p id="cart-coupon-msg" class="mt-1.5 text-[11px] font-bold ${msgTone}">${msgText}</p>`
      : `<p id="cart-coupon-msg" class="hidden mt-1.5 text-[11px] font-bold"></p>`;

    const chipsHtml = SASIO_COUPONS.map((c) => {
      const isApplied = hasActive && totals.activeCoupon.code === c.code;
      const isEligible = totals.saleSubtotal >= c.minOrder;
      const chipStyle = isApplied
        ? 'bg-[#0B5D36] text-white border-[#0B5D36]'
        : isEligible
        ? 'bg-[#FDF8F1] hover:bg-[#EEF4D4] text-[#3B1E0E] border-[#E0D6C5]'
        : 'bg-neutral-50 text-neutral-400 border-neutral-200';

      const actionBadge = isApplied
        ? '✓ Applied'
        : hasActive && isEligible
        ? `Switch · ${c.title}`
        : c.title;

      return `
        <button
          type="button"
          data-coupon-chip="${c.code}"
          class="text-left p-2 rounded-xl border transition cursor-pointer ${chipStyle}"
        >
          <div class="flex items-center justify-between gap-1">
            <span class="text-[11px] font-extrabold tracking-wide">${c.code}</span>
            <span class="text-[10px] font-bold ${isApplied ? 'text-[#FDEFB8]' : 'text-[#0B5D36]'}">${actionBadge}</span>
          </div>
          <span class="block text-[10px] ${isApplied ? 'text-white/85' : 'text-[#6E5C4F]'} mt-0.5 leading-tight">${c.desc}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="bg-white rounded-2xl border border-dashed border-[#0B5D36]/40 p-3.5">
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <span class="inline-flex items-center gap-1.5 font-display text-[14.5px] font-bold text-[#3B1E0E]">
            <svg class="w-4 h-4 text-[#0B5D36]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"></path>
              <path d="M13 5v2M13 17v2M13 11v2"></path>
            </svg>
            <span>Discount Code</span>
          </span>
          <span class="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDEFB8] text-[#7D5100] whitespace-nowrap">
            1 code per order
          </span>
        </div>

        ${activeBanner}
        ${msgHtml}

        <div class="mt-2.5">
          <span class="block text-[10.5px] font-bold uppercase tracking-wider text-[#7C6A5C] mb-1.5">
            ${hasActive ? 'Or Switch Offer' : 'Available Offers'}
          </span>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            ${chipsHtml}
          </div>
        </div>
      </div>
    `;
  }

  function renderStickyFooter(totals) {
    const couponRow =
      totals.activeCoupon && totals.couponDiscount > 0
        ? `
        <div class="flex items-center justify-between text-[12px] font-bold text-[#0B5D36]">
          <span>Discount (${totals.activeCoupon.code})</span>
          <span>-${formatINR(totals.couponDiscount)}</span>
        </div>
      `
        : '';

    const shipDisplay = totals.freeShipUnlocked
      ? `<span class="text-[#0B5D36] font-extrabold">FREE</span>`
      : `<span class="font-bold text-[#3B1E0E]">${formatINR(totals.shippingFee)} <span class="text-[10.5px] font-normal text-[#7C6A5C]">(Free ₹499+)</span></span>`;

    return `
      <div id="cart-footer" class="bg-white border-t border-[#E6DCCB] shadow-[0_-8px_24px_rgba(59,30,14,0.06)] px-5 py-3.5 shrink-0 space-y-2.5">
        ${
          totals.totalSavings > 0
            ? `<div class="bg-[#EEF4D4] text-[#0B5D36] rounded-xl px-3 py-1.5 text-[11.5px] font-extrabold text-center">
                You&rsquo;re saving ${formatINR(totals.totalSavings)} on this order!
              </div>`
            : ''
        }

        <div class="space-y-1 text-[12px] text-[#5C4B3E]">
          <div class="flex items-center justify-between">
            <span>Bag MRP</span>
            <span>${formatINR(totals.bagMrp)}</span>
          </div>
          ${
            totals.mrpSavings > 0
              ? `<div class="flex items-center justify-between font-bold text-[#0B5D36]">
                  <span>Product Discount</span>
                  <span>-${formatINR(totals.mrpSavings)}</span>
                </div>`
              : ''
          }
          ${couponRow}
          <div class="flex items-center justify-between">
            <span>Express Shipping</span>
            ${shipDisplay}
          </div>
        </div>

        <div class="pt-2 border-t border-[#EFE5D7] flex items-center justify-between">
          <div>
            <span class="block font-display font-bold text-[15px] text-[#3B1E0E] leading-tight">Estimated Total</span>
            <span class="block text-[10px] text-[#7C6A5C]">Taxes &amp; discount finalized at checkout</span>
          </div>
          <span id="cart-subtotal" class="font-display text-[22px] font-bold text-[#0B5D36]">${formatINR(totals.grandTotal)}</span>
        </div>

        <button
          id="cart-checkout-btn"
          type="button"
          class="w-full bg-[#0B5D36] hover:bg-[#084628] text-white font-bold text-[14px] px-5 py-3 rounded-full shadow-md transition cursor-pointer flex items-center justify-between"
        >
          <span>Proceed to Checkout</span>
          <span>${formatINR(totals.grandTotal)} &rarr;</span>
        </button>

        <div class="flex items-center justify-center gap-3 text-[10.5px] font-bold text-[#7C6A5C] pt-0.5">
          <span>&#10003; 100% Secure</span>
          <span>&bull;</span>
          <span>Clean Label</span>
          <span>&bull;</span>
          <span>Fast Dispatch</span>
        </div>
      </div>
    `;
  }

  function render(cart) {
    const panel = document.getElementById('cart-panel');
    if (!panel) return;

    const appliedCode = loadAppliedCoupon();
    const totals = calculateTotals(cart, appliedCode);

    if (orderConfirmation) {
      panel.innerHTML = `
        ${renderHeader(0)}
        ${renderOrderConfirmationView(orderConfirmation)}
      `;
      return;
    }

    if (cart.length === 0) {
      panel.innerHTML = `
        ${renderHeader(0)}
        ${renderMilestoneBar(totals)}
        ${renderEmptyState()}
      `;
      return;
    }

    panel.innerHTML = `
      ${renderHeader(totals.totalQty)}
      ${renderMilestoneBar(totals)}
      <div class="flex-1 overflow-y-auto cart-scroll bg-[#FDF8F1] px-5 py-4 space-y-3.5">
        ${renderCartItemsList(cart)}
        ${renderUpsellSection(cart)}
        ${renderCouponsCard(totals, appliedCode)}
      </div>
      ${renderStickyFooter(totals)}
    `;
  }

  function applyCouponCode(rawCode, cart) {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) {
      feedbackState = { text: 'Please enter a discount code (try SASIO10).', tone: 'error' };
      render(cart);
      return { ok: false, code: '', switched: false };
    }

    const coupon = SASIO_COUPONS.find((c) => c.code === code);
    if (!coupon) {
      feedbackState = {
        text: `Code "${code}" not recognized. Try SASIO10, HEALTHY100, or BULK15.`,
        tone: 'error'
      };
      render(cart);
      return { ok: false, code, switched: false };
    }

    const prevCode = loadAppliedCoupon();
    const totals = calculateTotals(cart, '');
    if (totals.saleSubtotal < coupon.minOrder) {
      feedbackState = {
        text: `Add ${formatINR(coupon.minOrder - totals.saleSubtotal)} more to unlock ${coupon.code}.`,
        tone: 'error'
      };
      render(cart);
      return { ok: false, code: coupon.code, switched: false };
    }

    const switched = Boolean(prevCode && prevCode !== coupon.code);
    saveAppliedCoupon(coupon.code);
    feedbackState = {
      text: switched
        ? `Switched discount code to ${coupon.code} (only 1 code allowed per order).`
        : `${coupon.code} applied!`,
      tone: 'success'
    };
    render(cart);
    return { ok: true, code: coupon.code, switched };
  }

  function removeCoupon(cart) {
    saveAppliedCoupon('');
    feedbackState = { text: '', tone: 'info' };
    render(cart);
  }

  function confirmCheckout(cart) {
    const appliedCode = loadAppliedCoupon();
    const totals = calculateTotals(cart, appliedCode);
    const orderNum = Math.floor(100000 + Math.random() * 900000);
    orderConfirmation = {
      orderId: `#SAS-${orderNum}`,
      itemCount: totals.totalQty,
      totalPaid: totals.grandTotal,
      totalSaved: totals.totalSavings,
      checkoutUrl: totals.checkoutUrl
    };
    saveAppliedCoupon('');
    feedbackState = { text: '', tone: 'info' };
  }

  function clearOrderConfirmation() {
    orderConfirmation = null;
  }

  window.SasioCartDrawer = {
    render,
    applyCouponCode,
    removeCoupon,
    confirmCheckout,
    clearOrderConfirmation,
    calculateTotals,
    coupons: SASIO_COUPONS
  };
})();
