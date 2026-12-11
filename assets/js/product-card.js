/**
 * SASIO — Common Reusable Product Card Component & Unified Catalog Data
 * Shared across index.html, organic-powders.html, millet-products.html, and about.html
 */

(function () {
  const SASIO_PRODUCTS = [
    {
      id: 'moringa-powder',
      name: 'Moringa Powder',
      category: 'powder',
      categoryLabel: 'Organic Powders',
      tagline: 'Pure & Nutrient-Rich',
      shortDesc: 'Pure & nutrient-rich moringa leaf powder.',
      description:
        'Shade-dried, finely milled organic moringa leaf powder packed with plant iron, calcium, and daily antioxidants for kids and families.',
      image: 'assets/images/prod-moringa-powder.png',
      defaultPackIdx: 1,
      packs: [
        { label: '50 g', price: 119 },
        { label: '100 g', price: 199 },
        { label: '250 g', price: 449 },
        { label: '500 g', price: 829 }
      ],
      features: [
        { icon: 'leaf', text: '100% Natural' },
        { icon: 'flask', text: 'No Additives' },
        { icon: 'leaf-off', text: 'No Preservatives' },
        { icon: 'nutrients', text: 'Rich in Iron, Calcium & Antioxidants' }
      ],
      badges: ['100% Natural', 'No Additives', 'No Preservatives', 'Rich in Iron & Calcium'],
      ingredients:
        '100% Certified Organic Shade-Dried Moringa Oleifera Leaves — Cold-Milled for Maximum Potency.',
      dietary: ['100% Natural', 'No Additives', 'No Preservatives'],
      ageGroups: ['Kids (3+ Years)', 'All Family'],
      popularity: 1
    },
    {
      id: 'banana-powder',
      name: 'Banana Powder',
      category: 'powder',
      categoryLabel: 'Organic Powders',
      tagline: 'Natural Energy & Goodness',
      shortDesc: 'Natural banana powder with goodness of real bananas.',
      description:
        'Gently dehydrated raw Nendran banana powder rich in potassium, natural prebiotics, and wholesome energy for growing kids.',
      image: 'assets/images/prod-banana-powder.png',
      defaultPackIdx: 1,
      packs: [
        { label: '50 g', price: 109 },
        { label: '100 g', price: 179 },
        { label: '250 g', price: 399 },
        { label: '500 g', price: 749 }
      ],
      features: [
        { icon: 'leaf', text: '100% Natural' },
        { icon: 'bolt', text: 'Instant Energy' },
        { icon: 'digest', text: 'Supports Digestion' },
        { icon: 'smile', text: 'Kids Friendly' }
      ],
      badges: ['100% Natural', 'Instant Energy', 'Supports Digestion', 'Kids Friendly'],
      ingredients:
        '100% Sun-Ripened & Gently Dehydrated Organic Raw Green Nendran Bananas — Zero Added Sugar.',
      dietary: ['100% Natural', 'No Additives', 'No Preservatives'],
      ageGroups: ['Toddlers & Kids', 'Kids (3+ Years)', 'All Family'],
      popularity: 2
    },
    {
      id: 'millet-noodles',
      name: 'Millet Noodles',
      category: 'millet',
      categoryLabel: 'Millet Products',
      tagline: 'Yummy & Healthy',
      shortDesc: 'Wholesome non-fried millet noodles your kids will love.',
      description:
        'Wholesome golden millet noodles crafted for kids — non-fried, zero maida, and naturally rich in dietary fibre.',
      image: 'assets/images/prod-millet-noodles.png',
      defaultPackIdx: 1,
      packs: [
        { label: '100 g', price: 79 },
        { label: '250 g', price: 149 },
        { label: '500 g', price: 279 },
        { label: '1 kg', price: 519 }
      ],
      features: [
        { icon: 'leaf', text: 'High Fibre Source' },
        { icon: 'shield', text: 'No Maida' },
        { icon: 'flask', text: 'No Artificial Colours' },
        { icon: 'leaf-off', text: 'No Preservatives' }
      ],
      badges: ['High Fibre Source', 'No Maida', 'No Artificial Colours', 'No Preservatives'],
      ingredients:
        'Foxtail Millet, Little Millet, Whole Wheat Flour, Natural Rock Salt & Cold-Pressed Groundnut Oil.',
      dietary: ['100% Natural', 'No Maida', 'No Preservatives', 'High Fibre'],
      ageGroups: ['Kids (3+ Years)', 'All Family'],
      popularity: 1
    },
    {
      id: 'millet-pancake-mix',
      name: 'Millet Pancake Mix',
      category: 'millet',
      categoryLabel: 'Millet Products',
      tagline: 'Fluffy · Tasty · Nutritious',
      shortDesc: 'Soft, fluffy millet pancakes filled with nutrition.',
      description:
        'Soft, fluffy golden pancakes ready in 5 minutes. Naturally sweetened with organic jaggery and nutrient-dense ancient millets.',
      image: 'assets/images/prod-millet-pancake-mix.png',
      defaultPackIdx: 1,
      packs: [
        { label: '100 g', price: 99 },
        { label: '250 g', price: 189 },
        { label: '500 g', price: 349 },
        { label: '1 kg', price: 649 }
      ],
      features: [
        { icon: 'nutrients', text: 'Rich in Nutrition' },
        { icon: 'shield', text: 'No Maida' },
        { icon: 'leaf-off', text: 'No Preservatives' },
        { icon: 'bolt', text: 'Quick & Easy' }
      ],
      badges: ['Rich in Nutrition', 'No Maida', 'No Preservatives', 'Quick & Easy'],
      ingredients:
        'Pearl Millet, Ragi (Finger Millet), Organic Jaggery Powder, Oat Flour & Natural Vanilla Bean.',
      dietary: ['100% Natural', 'No Maida', 'No Preservatives', 'High Fibre'],
      ageGroups: ['Toddlers & Kids', 'Kids (3+ Years)', 'All Family'],
      popularity: 2
    }
  ];

  const ICON_PATHS = {
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v5.4a2 2 0 0 1-.4 1.2L5.2 15.6A2 2 0 0 0 6.8 19h10.4a2 2 0 0 0 1.6-3.4l-4.4-6A2 2 0 0 1 14 8.4V3"/><path d="M7.5 14.5h9"/>',
    'leaf-off': '<path d="M12 21a7 7 0 0 0 7-7c0-4.2-3-8.2-7-10.5C8 5.8 5 9.8 5 14a7 7 0 0 0 7 7z"/><line x1="4" y1="4" x2="20" y2="20"/>',
    nutrients: '<circle cx="12" cy="12" r="2.2"/><circle cx="6" cy="8" r="1.6"/><circle cx="18" cy="8" r="1.6"/><circle cx="6" cy="16" r="1.6"/><circle cx="18" cy="16" r="1.6"/><path d="M7.5 9l3 2M16.5 9l-3 2M7.5 15l3-2M16.5 15l-3-2"/>',
    bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    digest: '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M9 9h6M9 13h6M9 17h4"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14s1.3 2 3.5 2 3.5-2 3.5-2"/><line x1="9" y1="9.5" x2="9.01" y2="9.5"/><line x1="15" y1="9.5" x2="15.01" y2="9.5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9" y1="12" x2="15" y2="12"/>'
  };

  function getFeatureIconSvg(iconName) {
    const inner = ICON_PATHS[iconName] || ICON_PATHS.leaf;
    return `
      <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        ${inner}
      </svg>
    `;
  }

  function formatINR(amount) {
    return `&#8377;${Math.round(amount).toLocaleString('en-IN')}`;
  }

  function renderCard(product, options = {}) {
    const selectedPackIdx =
      typeof options.selectedPackIdx === 'number'
        ? options.selectedPackIdx
        : product.defaultPackIdx || 0;
    const isWishlisted = Boolean(options.isWishlisted);
    const activePack = product.packs[selectedPackIdx] || product.packs[0];

    const heartFill = isWishlisted ? 'currentColor' : 'none';
    const heartColor = isWishlisted
      ? 'text-red-500 bg-red-50 border-red-200'
      : 'text-[#5C534A] hover:text-red-500 border-transparent hover:bg-[#FAF6EC]';

    const packButtonsHtml = product.packs
      .map((pack, idx) => {
        const isActive = idx === selectedPackIdx;
        const cls = isActive
          ? 'bg-[#0B5D36] text-white border-[#0B5D36] shadow-xs'
          : 'bg-white text-[#3B1E0E] border-[#E2D9CB] hover:border-[#0B5D36]';
        return `
          <button
            type="button"
            data-card-pack="${idx}"
            data-product-id="${product.id}"
            class="px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-[11.5px] font-bold border transition cursor-pointer ${cls}"
          >
            ${pack.label}
          </button>
        `;
      })
      .join('');

    const featuresHtml = product.features
      .map(
        (feat) => `
          <li class="flex items-center gap-2">
            <span class="w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] rounded-full bg-[#EEF3C8] text-[#0B5D36] flex items-center justify-center shrink-0">
              ${getFeatureIconSvg(feat.icon)}
            </span>
            <span class="text-[11.5px] sm:text-[12px] font-bold text-[#3B2E24] leading-tight">${feat.text}</span>
          </li>
        `
      )
      .join('');

    return `
      <article
        data-product-card="${product.id}"
        data-selected-pack="${selectedPackIdx}"
        class="sasio-product-card h-full"
      >
        <div class="sasio-product-card-inner">
          <div class="sasio-product-card-glow" aria-hidden="true"></div>
          <div class="sasio-product-card-surface bg-white rounded-[22px] border border-[#EAE2D6] shadow-[0_6px_22px_rgba(59,30,14,0.05)] p-3.5 sm:p-5 flex flex-col justify-between relative">
            <!-- Top-right Wishlist Heart Button -->
            <button
              type="button"
              data-wishlist-toggle="${product.id}"
              aria-label="Toggle wishlist for ${product.name}"
              aria-pressed="${isWishlisted}"
              class="absolute top-3.5 right-3.5 w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer z-10 ${heartColor}"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="${heartFill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 0 1 12 6.2a5 5 0 0 1 7.5 6.4Z"></path>
              </svg>
            </button>

            <!-- Upper 12-col Visual + Details Split -->
            <div class="grid grid-cols-12 gap-3 sm:gap-4 items-center">
              <div class="col-span-5 flex items-center justify-center">
                <button
                  type="button"
                  data-quickview="${product.id}"
                  aria-label="View details for ${product.name}"
                  class="w-full flex items-center justify-center cursor-pointer group focus:outline-none"
                >
                  <img
                    src="${product.image}"
                    alt="${product.name}"
                    class="sasio-product-img w-full max-w-[185px] h-[138px] sm:h-[180px] object-contain"
                  />
                </button>
              </div>

              <div class="col-span-7 pr-5">
                <h3 class="font-display text-[18.5px] sm:text-[22px] leading-tight font-bold text-[#0B5D36]">
                  <button type="button" data-quickview="${product.id}" class="text-left hover:underline cursor-pointer">
                    ${product.name}
                  </button>
                </h3>
                <p class="text-[12.5px] leading-[1.38] font-semibold text-[#5C4E43] mt-1 mb-3">
                  ${product.shortDesc}
                </p>
                <ul class="space-y-1.5">
                  ${featuresHtml}
                </ul>
              </div>
            </div>

            <!-- Pack Size Row -->
            <div class="mt-4 pt-3.5 border-t border-[#F2ECE1] flex flex-wrap items-center gap-2">
              <span class="text-[12px] font-bold text-[#6E5C4F] mr-0.5">Pack Size:</span>
              <div class="flex flex-wrap items-center gap-1.5">
                ${packButtonsHtml}
              </div>
            </div>

            <!-- Bottom Price & Add to Cart Row -->
            <div class="mt-3.5 flex items-center justify-between gap-3">
              <div class="flex items-baseline gap-1.5">
                <span data-card-price class="font-sans text-[20px] sm:text-[23px] font-extrabold text-[#1E1A16] tracking-tight">
                  ${formatINR(activePack.price)}
                </span>
              </div>

              <button
                type="button"
                data-card-add="${product.id}"
                class="bg-[#0B5D36] hover:bg-[#084628] text-white font-bold text-[12.5px] sm:text-[13px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full shadow-xs transition cursor-pointer inline-flex items-center gap-2"
              >
                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="9" cy="20" r="1.5"></circle>
                  <circle cx="18" cy="20" r="1.5"></circle>
                  <path d="M2.5 3.5h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1l1.7-7.3H6.5"></path>
                </svg>
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderGrid(container, products, options = {}) {
    if (!container) return;
    const wishlist = options.wishlist || [];
    const selectedPacks = options.selectedPacks || {};
    container.innerHTML = products
      .map((product) =>
        renderCard(product, {
          isWishlisted: wishlist.includes(product.id),
          selectedPackIdx: selectedPacks[product.id]
        })
      )
      .join('');
  }

  window.SASIO_PRODUCTS = SASIO_PRODUCTS;
  window.SasioProductCard = {
    render: renderCard,
    renderGrid,
    formatINR
  };
})();
