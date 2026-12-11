/**
 * SASIO / Sasi International — Reusable "Send Your Requirement" Export Enquiry Modal
 * Matches the clean warm-ivory B2B export requirement form across all pages.
 */

(function () {
  const PRODUCT_GROUPS = [
    {
      label: 'SASIO Millet Products',
      items: [
        { value: 'sasio-millet-noodles', name: 'Millet Noodles' },
        { value: 'sasio-millet-pancake-mix', name: 'Millet Pancake Mix' }
      ]
    },
    {
      label: 'SASIO Organic Powders',
      items: [
        { value: 'sasio-moringa-powder', name: 'Moringa Powder' },
        { value: 'sasio-banana-powder', name: 'Banana Powder' }
      ]
    },
    {
      label: 'Spices & Seeds',
      items: [
        { value: '6', name: 'Turmeric Finger' },
        { value: '7', name: 'Turmeric Powder' },
        { value: '13', name: 'Fennel Seeds' },
        { value: '14', name: 'Fenugreek Seeds' },
        { value: '15', name: 'Coriander Powder' },
        { value: '16', name: 'Mustard Seeds' },
        { value: '17', name: 'Cumin Seeds' },
        { value: '18', name: 'Star Anise' }
      ]
    },
    {
      label: 'Dehydrated Powders',
      items: [
        { value: '19', name: 'Dehydrated Onion Powder' },
        { value: '20', name: 'Dehydrated Garlic Powder' },
        { value: '21', name: 'Dehydrated Banana Powder' },
        { value: '23', name: 'Potato Powder' }
      ]
    },
    {
      label: 'Natural Sweeteners',
      items: [
        { value: '24', name: 'Jaggery' },
        { value: '25', name: 'Jaggery Powder' },
        { value: '26', name: 'Natural Honey' }
      ]
    },
    {
      label: 'Grains',
      items: [{ value: '27', name: 'Pearl Millet (Bajra)' }]
    },
    {
      label: 'Food Ingredients & Additives',
      items: [
        { value: '34', name: 'Potato Starch' },
        { value: '35', name: 'Guar Gum Powder' }
      ]
    },
    {
      label: 'Specialty Salts',
      items: [{ value: '44', name: 'Roasted Bamboo Salt' }]
    },
    {
      label: 'Coco Peat & Agri Inputs',
      items: [
        { value: '45', name: 'Coco Peat Block' },
        { value: '46', name: 'Coco Peat Powder' }
      ]
    }
  ];

  const PRODUCT_THUMBS = {
    'sasio-moringa-powder': 'assets/images/prod-moringa-powder.png',
    'sasio-banana-powder': 'assets/images/prod-banana-powder.png',
    '21': 'assets/images/prod-banana-powder.png',
    'sasio-millet-noodles': 'assets/images/prod-millet-noodles.png',
    'sasio-millet-pancake-mix': 'assets/images/prod-millet-pancake-mix.png'
  };

  const DEFAULT_THUMB = 'assets/images/about-farm.png';

  const PACKAGING_OPTIONS = ['Bulk bags', 'Private label', 'Retail packs', 'Not sure'];
  const SHIPPING_TERMS_OPTIONS = ['FOB', 'CFR', 'CIF', 'Not sure'];
  const UNIT_OPTIONS = ['MT', 'KG', 'Cartons', '20ft Container', '40ft Container'];

  const INPUT_CLS =
    'w-full bg-[#FBF9F4] border border-[#E7E1D5] rounded-[12px] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1E1A16] placeholder:text-[#9A9186] focus:outline-none focus:border-[#0B5D36] focus:bg-white focus:ring-2 focus:ring-[#0B5D36]/12 transition';

  const LABEL_CLS =
    'block text-[12.5px] font-bold text-[#2D2620] mb-1.5';

  let currentState = {
    packaging: 'Not sure',
    shippingTerms: 'Not sure',
    productId: '',
    submittedRef: null
  };

  function getThumbForProduct(productVal) {
    return PRODUCT_THUMBS[productVal] || DEFAULT_THUMB;
  }

  function getLabelForProduct(productVal) {
    if (!productVal) return 'Multiple products / not listed';
    for (const grp of PRODUCT_GROUPS) {
      const found = grp.items.find((it) => it.value === productVal);
      if (found) return found.name;
    }
    return 'Multiple products / not listed';
  }

  function renderPillGroup(groupName, options, activeVal) {
    return options
      .map((opt) => {
        const isActive = opt === activeVal;
        const cls = isActive
          ? 'bg-[#0B5D36] text-white border-[#0B5D36] shadow-2xs'
          : 'bg-[#FAF8F2] text-[#352F29] border-[#E5DFD2] hover:border-[#0B5D36]';
        return `
          <button
            type="button"
            data-enquiry-pill="${groupName}"
            data-pill-value="${opt}"
            aria-pressed="${isActive}"
            class="px-4 py-1.5 rounded-full border text-[12.5px] font-bold transition cursor-pointer ${cls}"
          >
            ${opt}
          </button>
        `;
      })
      .join('');
  }

  function renderFormModal(isSwap = false) {
    const thumbSrc = getThumbForProduct(currentState.productId);
    const productGroupsHtml = PRODUCT_GROUPS.map(
      (grp) => `
        <optgroup label="${grp.label}">
          ${grp.items
            .map(
              (item) =>
                `<option value="${item.value}" data-en="${item.name}" ${
                  item.value === currentState.productId ? 'selected' : ''
                }>${item.name}</option>`
            )
            .join('')}
        </optgroup>
      `
    ).join('');

    const unitOptionsHtml = UNIT_OPTIONS.map(
      (u) => `<option value="${u}" ${u === 'MT' ? 'selected' : ''}>${u}</option>`
    ).join('');

    return `
      <div class="sasio-modal-panel${isSwap ? ' sasio-modal-swap' : ''} bg-white rounded-[24px] shadow-[0_24px_64px_rgba(30,22,12,0.18)] border border-[#EFE9DF] w-full max-w-[600px] max-h-[90vh] flex flex-col overflow-hidden">
        <!-- Header -->
        <div class="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#F2ECE2] flex items-center justify-between gap-4 shrink-0">
          <div class="flex items-center gap-3.5 min-w-0">
            <img
              id="enquiry-thumb"
              src="${thumbSrc}"
              alt="Sasi International Export Product"
              class="w-11 h-11 rounded-[12px] object-cover bg-[#FAF6EC] border border-[#EFE7D8] shrink-0"
            />
            <div class="min-w-0">
              <h3 class="text-[18px] sm:text-[19px] font-extrabold text-[#1E1A16] leading-tight">
                Send Your Requirement
              </h3>
              <p class="text-[11px] sm:text-[12.5px] font-medium text-[#6B635B] mt-0.5 leading-snug">
                Bulk supply &middot; Private label &middot; Export documentation
              </p>
            </div>
          </div>

          <button
            id="bulk-close-btn"
            type="button"
            aria-label="Close inquiry modal"
            class="w-9 h-9 rounded-[11px] bg-[#F5F1E8] hover:bg-[#EAE3D5] text-[#2F2A25] flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <!-- Scrollable Form Body -->
        <form id="enquiry-form" class="px-5 sm:px-6 py-5 space-y-4 overflow-y-auto cart-scroll">
          <!-- Product Select -->
          <div>
            <label for="dlgForm-product" class="${LABEL_CLS}">Product</label>
            <select
              id="dlgForm-product"
              name="product_id"
              class="${INPUT_CLS} cursor-pointer"
            >
              <option value="">Multiple products / not listed</option>
              ${productGroupsHtml}
            </select>
          </div>

          <!-- Quantity + Destination Country -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="enquiry-qty" class="${LABEL_CLS}">Quantity</label>
              <div class="grid grid-cols-12 gap-2.5">
                <input
                  id="enquiry-qty"
                  name="quantity"
                  type="text"
                  inputmode="decimal"
                  placeholder="e.g. 20"
                  class="col-span-7 ${INPUT_CLS}"
                />
                <div class="col-span-5">
                  <select
                    id="enquiry-unit"
                    name="unit"
                    aria-label="Quantity unit"
                    class="${INPUT_CLS} cursor-pointer"
                  >
                    ${unitOptionsHtml}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label for="enquiry-country" class="${LABEL_CLS}">
                Destination country <span class="text-[#D95B16]">*</span>
              </label>
              <input
                id="enquiry-country"
                name="country"
                type="text"
                required
                placeholder="e.g. UAE, Germany, USA"
                class="${INPUT_CLS}"
              />
            </div>
          </div>

          <!-- Packaging Pills -->
          <div>
            <span class="${LABEL_CLS}">Packaging</span>
            <input type="hidden" id="enquiry-packaging-input" name="packaging" value="${currentState.packaging}" />
            <div class="flex flex-wrap items-center gap-2" data-pill-group="packaging">
              ${renderPillGroup('packaging', PACKAGING_OPTIONS, currentState.packaging)}
            </div>
          </div>

          <!-- Shipping Terms Pills -->
          <div>
            <span class="${LABEL_CLS}">Shipping terms</span>
            <input type="hidden" id="enquiry-shipping-input" name="shippingTerms" value="${currentState.shippingTerms}" />
            <div class="flex flex-wrap items-center gap-2" data-pill-group="shippingTerms">
              ${renderPillGroup('shippingTerms', SHIPPING_TERMS_OPTIONS, currentState.shippingTerms)}
            </div>
          </div>

          <!-- Your Name + Company -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="enquiry-name" class="${LABEL_CLS}">
                Your name <span class="text-[#D95B16]">*</span>
              </label>
              <input
                id="enquiry-name"
                name="name"
                type="text"
                required
                class="${INPUT_CLS}"
              />
            </div>

            <div>
              <label for="enquiry-company" class="${LABEL_CLS}">Company</label>
              <input
                id="enquiry-company"
                name="company"
                type="text"
                class="${INPUT_CLS}"
              />
            </div>
          </div>

          <!-- Email + Phone / WhatsApp -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="enquiry-email" class="${LABEL_CLS}">
                Email <span class="text-[#D95B16]">*</span>
              </label>
              <input
                id="enquiry-email"
                name="email"
                type="email"
                required
                class="${INPUT_CLS}"
              />
            </div>

            <div>
              <label for="enquiry-phone" class="${LABEL_CLS}">
                Phone / WhatsApp <span class="text-[#D95B16]">*</span>
              </label>
              <input
                id="enquiry-phone"
                name="phone"
                type="tel"
                required
                placeholder="+971 50 000 0000"
                class="${INPUT_CLS}"
              />
            </div>
          </div>

          <!-- Requirement Details -->
          <div>
            <label for="enquiry-details" class="${LABEL_CLS}">Requirement details</label>
            <textarea
              id="enquiry-details"
              name="details"
              rows="3"
              placeholder="Grade, mesh size, monthly volume, target price, delivery timeline..."
              class="${INPUT_CLS} resize-none"
            ></textarea>
          </div>
        </form>

        <!-- Sticky Footer -->
        <div class="px-5 sm:px-6 py-4 border-t border-[#F2ECE2] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <span class="text-[11.5px] font-semibold text-[#7A7167]">
            Sasi International Export Desk &middot; Response within 24 hrs
          </span>
          <button
            type="submit"
            form="enquiry-form"
            class="bg-[#0B5D36] hover:bg-[#084628] text-white font-bold text-[13.5px] px-6 py-2.5 rounded-full shadow-sm transition cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <span>Send Requirement</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderConfirmationModal(summary) {
    return `
      <div class="sasio-modal-panel sasio-modal-swap bg-white rounded-[24px] shadow-[0_24px_64px_rgba(30,22,12,0.18)] border border-[#EFE9DF] w-full max-w-[540px] overflow-hidden">
        <div class="px-6 py-5 border-b border-[#F2ECE2] flex items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <img src="${summary.thumb}" alt="${summary.product}" class="w-11 h-11 rounded-[12px] object-cover bg-[#FAF6EC] border border-[#EFE7D8]" />
            <div>
              <span class="inline-block text-[10.5px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4D4] text-[#0B5D36]">
                Requirement Sent &bull; ${summary.refId}
              </span>
              <h3 class="text-[18px] font-extrabold text-[#1E1A16] mt-0.5">Thank You, ${summary.name}!</h3>
            </div>
          </div>
          <button
            id="bulk-close-btn"
            type="button"
            aria-label="Close inquiry modal"
            class="w-9 h-9 rounded-[11px] bg-[#F5F1E8] hover:bg-[#EAE3D5] text-[#2F2A25] flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="p-6 space-y-4">
          <p class="text-[13.5px] text-[#5C534A] leading-relaxed">
            Our export team at <strong>Sasi International</strong> has received your requirement and will send pricing, MOQ, and export documentation details to <strong>${summary.email}</strong> within 24 hours.
          </p>

          <div class="grid grid-cols-2 gap-3 bg-[#FBF9F4] border border-[#E7E1D5] rounded-2xl p-4 text-[12.5px]">
            <div>
              <span class="block text-[10.5px] font-bold uppercase text-[#8A8176]">Product</span>
              <span class="font-bold text-[#1E1A16]">${summary.product}</span>
            </div>
            <div>
              <span class="block text-[10.5px] font-bold uppercase text-[#8A8176]">Quantity</span>
              <span class="font-bold text-[#1E1A16]">${summary.qtyLabel}</span>
            </div>
            <div>
              <span class="block text-[10.5px] font-bold uppercase text-[#8A8176]">Destination</span>
              <span class="font-bold text-[#1E1A16]">${summary.country}</span>
            </div>
            <div>
              <span class="block text-[10.5px] font-bold uppercase text-[#8A8176]">Packaging &amp; Terms</span>
              <span class="font-bold text-[#1E1A16]">${summary.packaging} &middot; ${summary.shippingTerms}</span>
            </div>
          </div>

          <div class="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              id="enquiry-reset-btn"
              class="px-5 py-2.5 rounded-full border border-[#E2D9CB] bg-[#FAF8F2] hover:bg-[#F2EDE2] text-[13px] font-bold text-[#352F29] transition cursor-pointer"
            >
              Send Another
            </button>
            <button
              type="button"
              id="enquiry-done-btn"
              class="px-6 py-2.5 rounded-full bg-[#0B5D36] hover:bg-[#084628] text-white text-[13px] font-bold shadow-sm transition cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function mount() {
    const modal = document.getElementById('bulk-modal');
    if (!modal) return;
    modal.className =
      'hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 sasio-overlay';
    modal.innerHTML = currentState.submittedRef
      ? renderConfirmationModal(currentState.submittedRef)
      : renderFormModal(false);
  }

  function resetToForm(isSwap = false) {
    currentState = {
      packaging: 'Not sure',
      shippingTerms: 'Not sure',
      productId: '',
      submittedRef: null
    };
    const modal = document.getElementById('bulk-modal');
    if (modal) {
      modal.innerHTML = renderFormModal(isSwap);
    }
  }

  function open(preselectProductId) {
    const modal = document.getElementById('bulk-modal');
    if (!modal) return;
    if (typeof preselectProductId === 'string') {
      currentState.productId = preselectProductId;
    }
    currentState.submittedRef = null;
    modal.innerHTML = renderFormModal(false);
    if (window.SasioOverlay) {
      window.SasioOverlay.open(modal);
    } else {
      modal.classList.remove('hidden');
    }
  }

  function close(onAfterClose) {
    const modal = document.getElementById('bulk-modal');
    if (!modal) return;
    if (window.SasioOverlay) {
      window.SasioOverlay.close(modal, { duration: 300, onAfterClose });
    } else {
      modal.classList.add('hidden');
      if (typeof onAfterClose === 'function') onAfterClose();
    }
  }

  function init(onSubmitToast) {
    mount();

    const modal = document.getElementById('bulk-modal');
    if (!modal) return;

    modal.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'dlgForm-product') {
        currentState.productId = e.target.value;
        const thumb = document.getElementById('enquiry-thumb');
        if (thumb) {
          thumb.src = getThumbForProduct(currentState.productId);
        }
      }
    });

    modal.addEventListener('click', (e) => {
      const pillBtn = e.target.closest('[data-enquiry-pill]');
      if (pillBtn) {
        const group = pillBtn.getAttribute('data-enquiry-pill');
        const val = pillBtn.getAttribute('data-pill-value');
        currentState[group] = val;

        const hiddenId =
          group === 'packaging' ? 'enquiry-packaging-input' : 'enquiry-shipping-input';
        const hiddenInput = document.getElementById(hiddenId);
        if (hiddenInput) hiddenInput.value = val;

        const container = modal.querySelector(`[data-pill-group="${group}"]`);
        if (container) {
          const opts = group === 'packaging' ? PACKAGING_OPTIONS : SHIPPING_TERMS_OPTIONS;
          container.innerHTML = renderPillGroup(group, opts, val);
        }
        return;
      }

      if (e.target.closest('#enquiry-reset-btn')) {
        resetToForm(true);
        return;
      }

      if (e.target.closest('#enquiry-done-btn')) {
        close(() => resetToForm(false));
      }
    });

    modal.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'enquiry-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const productSelect = document.getElementById('dlgForm-product');
        const selectedOpt = productSelect?.options[productSelect.selectedIndex];
        const productId = (fd.get('product_id') || '').toString();
        const productName =
          selectedOpt?.getAttribute('data-en') ||
          selectedOpt?.textContent?.trim() ||
          getLabelForProduct(productId);

        const qty = (fd.get('quantity') || '').toString().trim();
        const unit = (fd.get('unit') || 'MT').toString().trim();
        const summary = {
          refId: `#ENQ-${Math.floor(10000 + Math.random() * 90000)}`,
          productId,
          product: productName,
          thumb: getThumbForProduct(productId),
          qtyLabel: qty ? `${qty} ${unit}` : `To be discussed (${unit})`,
          country: (fd.get('country') || '').toString().trim(),
          packaging: (fd.get('packaging') || 'Not sure').toString(),
          shippingTerms: (fd.get('shippingTerms') || 'Not sure').toString(),
          name: (fd.get('name') || '').toString().trim(),
          company: (fd.get('company') || '').toString().trim(),
          email: (fd.get('email') || '').toString().trim(),
          phone: (fd.get('phone') || '').toString().trim()
        };

        currentState.submittedRef = summary;
        modal.innerHTML = renderConfirmationModal(summary);

        if (typeof onSubmitToast === 'function') {
          onSubmitToast(
            summary.company
              ? `Requirement ${summary.refId} sent for ${summary.company}!`
              : `Requirement ${summary.refId} sent to Sasi International!`
          );
        }
      }
    });
  }

  window.SasioEnquiryModal = {
    init,
    open,
    close
  };
})();
