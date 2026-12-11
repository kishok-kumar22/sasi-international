/**
 * Sasi International — Import & Export Interactive Controller
 * Powers the standalone export home page (export.html):
 *   - Hero 8-product orbiting circular showcase & stat counters
 *   - IntersectionObserver scroll reveals & floating WhatsApp FAB toggle
 *   - Products 4-column Mega Menu & Region/Market selector
 *   - Category Bento Grid -> Filter Tabs -> 23-SKU catalog & Quick Spec Modal
 *   - Interactive Sea Shipping Lanes Map with ship placement & animated routes
 *   - Embedded "Send your requirement" Quote Form, FAQ accordion & Mobile drawer
 */

(function () {
  const EXPORT_PRODUCTS = [
    // Millet Noodles (4)
    {
      id: 'millet-noodles-classic',
      name: 'SASIO Millet Noodles',
      category: 'noodles',
      categoryLabel: 'Millet Noodles',
      hsCode: 'HS 1902.19',
      image: 'assets/images/prod-millet-noodles.png',
      cardFit: 'contain',
      desc: 'Non-fried steamed Foxtail & Little Millet noodles with zero maida, no artificial colours and no preservatives.',
      origin: 'Chennai, Tamil Nadu, India',
      specs: 'Zero maida · Non-fried · 100g / 250g / 500g / 1 kg pouches · 12-month shelf life',
      moq: '50 Cartons / LCL or 20 ft FCL'
    },
    {
      id: 'foxtail-millet-noodles',
      name: 'Foxtail Millet Export Noodles',
      category: 'noodles',
      categoryLabel: 'Millet Noodles',
      hsCode: 'HS 1902.19',
      image: 'assets/images/why-millet-tummy.png',
      desc: 'High-fibre, low-GI golden foxtail millet noodles crafted for clean-label retail shelves & kids food aisles.',
      origin: 'Tamil Nadu, India',
      specs: 'Foxtail millet + whole grain · Moisture < 10% · Cooks in 5 mins',
      moq: '500 kg / 100 Cartons'
    },
    {
      id: 'little-millet-noodles',
      name: 'Little Millet Kids Noodles',
      category: 'noodles',
      categoryLabel: 'Millet Noodles',
      hsCode: 'HS 1902.19',
      image: 'assets/images/card-noodles.png',
      desc: 'Tender little millet noodles made with cold-pressed groundnut oil & rock salt, with clean-label seasoning options.',
      origin: 'Tamil Nadu, India',
      specs: 'Zero MSG · Zero preservatives · Custom country label pouches',
      moq: '500 kg / Mixed FCL'
    },
    {
      id: 'bulk-millet-noodle-blocks',
      name: 'HoReCa & Private-Label Noodle Blocks',
      category: 'noodles',
      categoryLabel: 'Millet Noodles',
      hsCode: 'HS 1902.19',
      image: 'assets/images/why-millet-energy.png',
      desc: 'Steamed unbranded multi-millet noodle cakes in bulk master cartons for international private labels & foodservice.',
      origin: 'Chennai, Tamil Nadu, India',
      specs: '75g–200g noodle cakes · Custom multilingual pouch printing',
      moq: '1 MT / 20 ft FCL'
    },

    // Millet Pancake Mixes (2)
    {
      id: 'millet-pancake-mix',
      name: 'SASIO Millet Pancake Mix',
      category: 'breakfast',
      categoryLabel: 'Millet Pancake Mixes',
      hsCode: 'HS 1901.20',
      image: 'assets/images/prod-millet-pancake-mix.png',
      cardFit: 'contain',
      desc: 'Fluffy Pearl Millet & Ragi pancake premix naturally sweetened with organic jaggery powder and vanilla bean.',
      origin: 'Chennai, Tamil Nadu, India',
      specs: 'Zero maida · Zero refined sugar · 100g / 250g / 500g / 1 kg barrier pouches',
      moq: '50 Cartons / LCL or FCL'
    },
    {
      id: 'ragi-pancake-premix',
      name: 'Ragi & Pearl Millet Bulk Premix',
      category: 'breakfast',
      categoryLabel: 'Millet Pancake Mixes',
      hsCode: 'HS 1901.20',
      image: 'assets/images/why-millet-flavour.png',
      desc: 'Ready-to-whisk finger millet & pearl millet breakfast pancake and waffle mix for cafes, hotels & white-label brands.',
      origin: 'Tamil Nadu, India',
      specs: 'Rich in iron & calcium · Moisture < 7% · 5 kg / 20 kg kraft liner bags',
      moq: '500 kg / Container'
    },

    // Organic Powders (4)
    {
      id: 'moringa-leaf-powder',
      name: 'SASIO Organic Moringa Powder',
      category: 'powders',
      categoryLabel: 'Organic Powders',
      hsCode: 'HS 1211.90',
      image: 'assets/images/prod-moringa-powder.png',
      cardFit: 'contain',
      desc: '100% certified organic shade-dried Moringa Oleifera leaf powder, cold-milled to retain iron, calcium & antioxidants.',
      origin: 'Erode / Dindigul, Tamil Nadu, India',
      specs: '100–120 Mesh · Heavy-metal & pesticide tested · 50g–500g pouches',
      moq: '50 Cartons / 250 kg'
    },
    {
      id: 'bulk-moringa-oleifera',
      name: 'Shade-Dried Moringa Bulk Grade',
      category: 'powders',
      categoryLabel: 'Organic Powders',
      hsCode: 'HS 1211.90',
      image: 'assets/images/card-moringa.png',
      desc: 'Vibrant emerald cold-milled organic moringa powder supplied in food-grade liners for wellness & nutraceutical brands.',
      origin: 'Tamil Nadu, India',
      specs: 'Moisture < 7% · Zero additives · 20/25 kg multi-wall kraft bags',
      moq: '250 kg / Air or Sea LCL'
    },
    {
      id: 'nendran-banana-powder',
      name: 'SASIO Raw Banana Powder',
      category: 'powders',
      categoryLabel: 'Organic Powders',
      hsCode: 'HS 1106.30',
      image: 'assets/images/prod-banana-powder.png',
      cardFit: 'contain',
      desc: 'Gently dehydrated organic raw green Nendran banana powder rich in potassium & natural prebiotics with zero added sugar.',
      origin: 'Tamil Nadu & Kerala, India',
      specs: '80 Mesh · 100% Pure raw Nendran banana · 50g–500g retail pouches',
      moq: '50 Cartons / 250 kg'
    },
    {
      id: 'bulk-banana-powder',
      name: 'Dehydrated Nendran Banana Bulk',
      category: 'powders',
      categoryLabel: 'Organic Powders',
      hsCode: 'HS 1106.30',
      image: 'assets/images/export/export-banana-powder.png',
      desc: 'Free-flowing raw green banana powder for infant nutrition, gluten-free bakeries and international health-food lines.',
      origin: 'South India',
      specs: 'Moisture < 6% · Resistant starch rich · Zero sulfites · 20 kg liner bags',
      moq: '500 kg / Container'
    },

    // Ancient Millets & Flours (2)
    {
      id: 'ancient-millets-blend',
      name: 'Foxtail, Little & Ragi Millets',
      category: 'millets',
      categoryLabel: 'Ancient Millets',
      hsCode: 'HS 1008.29',
      image: 'assets/images/why-millet-iron.png',
      desc: 'Farm-direct South Indian heirloom foxtail, little, pearl and finger (ragi) millets — destoned and sortex cleaned.',
      origin: 'South India Partner FPOs',
      specs: '99.5% Sortex clean · Moisture < 11% · 25 kg PP / kraft export bags',
      moq: '5 MT / Mixed FCL'
    },
    {
      id: 'cold-milled-millet-flours',
      name: 'Cold-Milled Export Millet Flours',
      category: 'millets',
      categoryLabel: 'Ancient Millets',
      hsCode: 'HS 1102.90',
      image: 'assets/images/about-farm.png',
      desc: 'Freshly stone- and cold-milled ragi, foxtail and pearl millet flours crafted for clean-label noodle and bakery plants.',
      origin: 'Tamil Nadu, India',
      specs: '60–80 Mesh · Moisture < 9% · Vacuum or nitrogen-flushed liner bags',
      moq: '1 MT / Container'
    }
  ];

  const ORBIT_SHOWCASE = [
    {
      name: 'Millet Noodles',
      categoryLabel: 'Millet Noodles',
      hsCode: 'HS 1902.19',
      image: 'assets/images/card-noodles.png'
    },
    {
      name: 'Millet Pancake Mix',
      categoryLabel: 'Millet Pancake Mixes',
      hsCode: 'HS 1901.20',
      image: 'assets/images/card-pancakes.png'
    },
    {
      name: 'Organic Moringa Powder',
      categoryLabel: 'Organic Powders',
      hsCode: 'HS 1211.90',
      image: 'assets/images/card-moringa.png'
    },
    {
      name: 'Raw Nendran Banana Powder',
      categoryLabel: 'Organic Powders',
      hsCode: 'HS 1106.30',
      image: 'assets/images/export/export-banana-powder.png'
    },
    {
      name: 'Foxtail Millet Noodles',
      categoryLabel: 'Millet Noodles',
      hsCode: 'HS 1902.19',
      image: 'assets/images/why-millet-tummy.png'
    },
    {
      name: 'Ragi & Pearl Millet Premix',
      categoryLabel: 'Millet Pancake Mixes',
      hsCode: 'HS 1901.20',
      image: 'assets/images/why-millet-flavour.png'
    },
    {
      name: 'Shade-Dried Moringa Leaves',
      categoryLabel: 'Organic Powders',
      hsCode: 'HS 1211.90',
      image: 'assets/images/why-millet-immunity.png'
    },
    {
      name: 'Ancient Indian Millets',
      categoryLabel: 'Ancient Millets',
      hsCode: 'HS 1008.29',
      image: 'assets/images/why-millet-iron.png'
    }
  ];

  const SHIPPING_LANES = {
    ME: {
      code: 'ME',
      region: 'Middle East',
      ports: 'Jebel Ali · Dammam · Doha',
      primaryPort: 'Jebel Ali Port, UAE',
      transit: '4 – 7 days',
      loading: 'Chennai / Mundra Port, India',
      pathD: 'M 519.0 176.0 Q 519.5 198.8 478.5 173.5 Q 469.0 155.0 459.8 143.2',
      shipX: 486,
      shipY: 168
    },
    EU: {
      code: 'EU',
      region: 'Europe',
      ports: 'Rotterdam · Hamburg · Antwerp',
      primaryPort: 'Port of Rotterdam, NL',
      transit: '20 – 25 days',
      loading: 'Chennai / Nhava Sheva, India',
      pathD: 'M 519.0 176.0 Q 519.5 198.8 478.5 173.5 Q 445.0 178.0 432.5 177.3 Q 420.0 152.0 406.9 127.3 Q 375.0 112.0 317.5 113.3 Q 296.0 90.0 341.2 69.2',
      shipX: 392,
      shipY: 120
    },
    NA: {
      code: 'NA',
      region: 'North America',
      ports: 'New York · Houston · Toronto',
      primaryPort: 'Port Newark / NY, USA',
      transit: '28 – 35 days',
      loading: 'Chennai / Mundra, India',
      pathD: 'M 519.0 176.0 Q 519.5 198.8 478.5 173.5 Q 445.0 178.0 432.5 177.3 Q 420.0 152.0 406.9 127.3 Q 375.0 112.0 317.5 113.3 Q 241.5 104.8 157.1 100.0',
      shipX: 256,
      shipY: 106
    },
    AF: {
      code: 'AF',
      region: 'Africa',
      ports: 'Mombasa · Durban · Lagos',
      primaryPort: 'Port of Mombasa, Kenya',
      transit: '10 – 14 days',
      loading: 'Chennai / Mundra, India',
      pathD: 'M 519.0 176.0 Q 508.0 212.0 423.7 223.1',
      shipX: 472,
      shipY: 205
    },
    SEA: {
      code: 'SEA',
      region: 'South-East Asia',
      ports: 'Singapore · Port Klang · Jakarta',
      primaryPort: 'PSA Singapore Terminal',
      transit: '6 – 10 days',
      loading: 'Chennai Port, India',
      pathD: 'M 519.0 176.0 Q 546.0 189.0 574.2 208.5',
      shipX: 546,
      shipY: 192
    },
    EA: {
      code: 'EA',
      region: 'East Asia',
      ports: 'Busan · Tokyo · Hong Kong',
      primaryPort: 'Port of Busan, South Korea',
      transit: '14 – 19 days',
      loading: 'Chennai Port, India',
      pathD: 'M 519.0 176.0 Q 548.0 198.0 574.2 208.5 Q 612.0 180.0 633.5 115.3',
      shipX: 598,
      shipY: 170
    }
  };

  let activeFilter = 'all';
  let showAllProducts = false;

  /* 1. HERO ORBIT SHOWCASE */
  function initOrbitShowcase() {
    const items = ORBIT_SHOWCASE;

    const orbitTrack = document.getElementById('hero-orbit-track');
    const centerImg = document.getElementById('hero-stage-img');
    const capTitle = document.getElementById('hero-stage-title');
    const capSub = document.getElementById('hero-stage-sub');
    if (!orbitTrack || !centerImg || items.length === 0) return;

    orbitTrack.innerHTML = items
      .map((item, idx) => {
        const angle = (360 / items.length) * idx;
        return `
          <div class="orbit-node${idx === 0 ? ' is-active' : ''}" style="--angle: ${angle}deg" data-orbit-idx="${idx}">
            <button type="button" class="orbit-btn" aria-label="Preview ${item.name}">
              <img src="${item.image}" alt="${item.name}" />
            </button>
          </div>
        `;
      })
      .join('');

    let activeIdx = 0;
    let isStageHovered = false;

    function selectSlide(idx) {
      activeIdx = idx;
      const item = items[idx];
      if (!item) return;

      centerImg.classList.add('is-swapping');
      setTimeout(() => {
        centerImg.src = item.image;
        centerImg.alt = item.name;
        if (capTitle) capTitle.textContent = item.name;
        if (capSub) capSub.textContent = `${item.categoryLabel} · ${item.hsCode}`;
        centerImg.classList.remove('is-swapping');
      }, 170);

      orbitTrack.querySelectorAll('.orbit-node').forEach((node) => {
        node.classList.toggle('is-active', Number(node.getAttribute('data-orbit-idx')) === idx);
      });
    }

    orbitTrack.addEventListener('click', (e) => {
      const node = e.target.closest('[data-orbit-idx]');
      if (!node) return;
      selectSlide(Number(node.getAttribute('data-orbit-idx')));
    });

    const stageWrap = document.querySelector('.stage-wrap');
    stageWrap?.addEventListener('mouseenter', () => {
      isStageHovered = true;
    });
    stageWrap?.addEventListener('mouseleave', () => {
      isStageHovered = false;
    });

    setInterval(() => {
      if (!isStageHovered) {
        selectSlide((activeIdx + 1) % items.length);
      }
    }, 3200);
  }

  /* 2. HEADER DROPDOWNS & MEGA MENU */
  function initHeaderMenus() {
    const megaRoot = document.querySelector('.mega-root');
    const megaBtn = document.getElementById('export-mega-btn');
    const langRoot = document.querySelector('.lang-root');
    const langBtn = document.getElementById('export-lang-btn');
    const langLabel = document.getElementById('export-lang-label');
    const header = document.querySelector('.hdr');

    let megaCloseTimer = null;

    const megaPanel = megaRoot?.querySelector('.mega-panel');

    const syncMegaTop = () => {
      if (header && megaPanel) {
        megaPanel.style.top = `${Math.round(header.getBoundingClientRect().height) + 2}px`;
      }
    };

    const closeMega = () => {
      megaRoot?.classList.remove('is-open');
      megaBtn?.setAttribute('aria-expanded', 'false');
    };

    const openMega = () => {
      if (megaCloseTimer) clearTimeout(megaCloseTimer);
      syncMegaTop();
      megaRoot?.classList.add('is-open');
      megaBtn?.setAttribute('aria-expanded', 'true');
    };

    megaRoot?.addEventListener('mouseenter', openMega);
    megaRoot?.addEventListener('mouseleave', () => {
      megaCloseTimer = setTimeout(closeMega, 160);
    });
    megaBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      if (megaRoot?.classList.contains('is-open')) closeMega();
      else openMega();
    });

    langBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !langRoot?.classList.contains('is-open');
      langRoot?.classList.toggle('is-open', willOpen);
      langBtn.setAttribute('aria-expanded', String(willOpen));
    });

    document.querySelectorAll('.lang-opt').forEach((opt) => {
      opt.addEventListener('click', () => {
        const flag = opt.getAttribute('data-flag') || '🌐';
        const code = opt.getAttribute('data-code') || 'EN';
        if (langLabel) langLabel.textContent = `${flag} ${code}`;
        document.querySelectorAll('.lang-opt').forEach((o) => o.classList.remove('is-selected'));
        opt.classList.add('is-selected');
        langRoot?.classList.remove('is-open');
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.mega-root')) closeMega();
      if (!e.target.closest('.lang-root')) langRoot?.classList.remove('is-open');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMega();
        langRoot?.classList.remove('is-open');
        closeSpecModal();
        closeQuoteModal();
        closeMobileDrawer();
      }
    });

    // Mega menu & footer category click filters products section cleanly
    document.querySelectorAll('[data-mega-cat], [data-footer-cat]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const cat = btn.getAttribute('data-mega-cat') || btn.getAttribute('data-footer-cat');
        closeMega();
        applyProductFilter(cat || 'all', true);
      });
    });

    // Mega menu direct product spec click
    document.querySelectorAll('[data-mega-spec]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const pid = btn.getAttribute('data-mega-spec');
        closeMega();
        if (pid) openSpecModal(pid);
      });
    });

    // Close mega menu when clicking anchor links inside it
    megaPanel?.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', closeMega);
    });

    // Trigger main SASIO landing preloader when returning to store from Export page
    document.addEventListener('click', (e) => {
      if (e.target.closest('a[href="index.html"]')) {
        try {
          sessionStorage.setItem('sasio_force_home_loader', '1');
        } catch {
          // Ignore storage errors
        }
      }
    });

    // Sticky header elevation & on-hero FAB visibility
    const heroEl = document.getElementById('export-hero');
    const onScroll = () => {
      const y = window.scrollY || 0;
      header?.classList.toggle('is-scrolled', y > 16);
      if (megaRoot?.classList.contains('is-open')) syncMegaTop();
      if (heroEl) {
        const pastHero = y > heroEl.offsetHeight * 0.68;
        document.body.classList.toggle('on-hero', !pastHero);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 3. MARQUEE TICKER */
  function initTicker() {
    const track = document.getElementById('export-ticker-track');
    if (!track) return;
    const html = EXPORT_PRODUCTS.map(
      (p) => `
        <span class="ticker-item">
          <img src="${p.image}" alt="" class="w-6 h-6 rounded-full border border-white/25 shrink-0 ${p.cardFit === 'contain' ? 'bg-white object-contain p-0.5' : 'object-cover'}" />
          <span>${p.name}</span>
          <span class="ticker-dot" aria-hidden="true"></span>
        </span>
      `
    ).join('');
    track.innerHTML = html + html;
  }

  /* 4. PRODUCT CATALOG GRID, FILTERS & SPEC MODAL */
  function renderProductGrid() {
    const grid = document.getElementById('export-products-grid');
    const toggleBtn = document.getElementById('export-view-all-btn');
    if (!grid) return;

    const filtered =
      activeFilter === 'all'
        ? EXPORT_PRODUCTS
        : EXPORT_PRODUCTS.filter((p) => p.category === activeFilter);

    const visibleItems =
      activeFilter === 'all' && !showAllProducts ? filtered.slice(0, 8) : filtered;

    grid.innerHTML = visibleItems
      .map(
        (p) => `
        <article class="exp-card">
          <div>
            <div class="relative h-[196px] overflow-hidden ${p.cardFit === 'contain' ? 'bg-[#faf5ea]' : 'bg-[#f7f2e7]'}">
              <img src="${p.image}" alt="${p.name}" loading="lazy" class="exp-card-img w-full h-full ${p.cardFit === 'contain' ? 'object-contain p-3' : 'object-cover'}" />
              <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#0f4a32] text-[11px] font-bold shadow-xs">
                ${p.hsCode}
              </span>
            </div>
            <div class="p-5 pb-3">
              <span class="block text-[10.5px] font-extrabold uppercase tracking-[0.11em] text-[#f07a17]">
                ${p.categoryLabel}
              </span>
              <h3 class="text-[19px] font-bold text-[#0f2219] mt-1 leading-snug">
                ${p.name}
              </h3>
              <p class="text-[13px] text-[#5d6b63] mt-1.5 leading-relaxed line-clamp-2">
                ${p.desc}
              </p>
            </div>
          </div>
          <div class="px-5 pb-5 pt-2 flex items-center gap-2.5">
            <button
              type="button"
              data-enquire-product="${p.id}"
              class="btn btn-green btn-sm flex-1 cursor-pointer"
            >
              Enquire
            </button>
            <button
              type="button"
              data-spec-product="${p.id}"
              aria-label="View export specifications for ${p.name}"
              class="w-[42px] h-[42px] rounded-full border border-[#e7e0d2] hover:border-[#0f4a32] hover:bg-[#f5efe2] text-[#0f4a32] flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>
        </article>
      `
      )
      .join('');

    if (toggleBtn) {
      if (activeFilter !== 'all') {
        toggleBtn.style.display = 'none';
      } else {
        toggleBtn.style.display = 'inline-flex';
        toggleBtn.innerHTML = showAllProducts
          ? '<span>Show fewer featured products</span><span aria-hidden="true">&uarr;</span>'
          : `<span>View all ${EXPORT_PRODUCTS.length} products</span><span aria-hidden="true">&rarr;</span>`;
      }
    }
  }

  function applyProductFilter(filter, shouldScroll = false) {
    activeFilter = filter || 'all';
    document.querySelectorAll('[data-export-tab]').forEach((tab) => {
      tab.classList.toggle('is-active', tab.getAttribute('data-export-tab') === activeFilter);
    });
    renderProductGrid();
    if (shouldScroll) {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  let quoteFormOriginalHtml = '';

  function syncQuoteThumb(productId) {
    const thumb = document.getElementById('export-quote-thumb');
    if (!thumb) return;
    const p = productId ? EXPORT_PRODUCTS.find((item) => item.id === productId) : null;
    if (p) {
      thumb.src = p.image;
      thumb.alt = p.name;
      thumb.className = `w-11 h-11 rounded-xl border border-[#e7e0d2] shrink-0 ${
        p.cardFit === 'contain' ? 'bg-white object-contain p-0.5' : 'object-cover'
      }`;
    } else {
      thumb.src = 'assets/images/card-noodles.png';
      thumb.alt = 'Sasi International Export';
      thumb.className = 'w-11 h-11 rounded-xl object-cover border border-[#e7e0d2] shrink-0';
    }
  }

  function openQuoteModal(options = {}) {
    const modal = document.getElementById('export-quote-modal');
    const body = document.getElementById('export-quote-body');
    if (!modal || !body) return;

    closeSpecModal();
    closeMobileDrawer();
    document.querySelector('.mega-root')?.classList.remove('is-open');

    if (!document.getElementById('export-quote-form') && quoteFormOriginalHtml) {
      body.innerHTML = quoteFormOriginalHtml;
      bindQuoteFormInteractions();
    }

    const productSelect = document.getElementById('export-form-product');
    if (productSelect) {
      const targetId = options.productId || '';
      const optExists = !targetId || [...productSelect.options].some((o) => o.value === targetId);
      if (optExists) productSelect.value = targetId;
      syncQuoteThumb(productSelect.value);
    }

    selectQuotePill('packaging', options.packaging || 'SASIO retail cartons');

    body.scrollTop = 0;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeQuoteModal() {
    const modal = document.getElementById('export-quote-modal');
    modal?.classList.remove('is-open');
    const specOpen = document.getElementById('export-spec-modal')?.classList.contains('is-open');
    const mobOpen = document.getElementById('export-mob-drawer')?.classList.contains('is-open');
    if (!specOpen && !mobOpen) {
      document.body.style.overflow = '';
    }
  }

  function openSpecModal(productId) {
    const p = EXPORT_PRODUCTS.find((item) => item.id === productId);
    const modal = document.getElementById('export-spec-modal');
    const body = document.getElementById('export-spec-body');
    if (!p || !modal || !body) return;

    body.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-12">
        <div class="sm:col-span-5 ${p.cardFit === 'contain' ? 'bg-[#faf5ea]' : 'bg-[#fbf8f1]'} p-5 flex items-center justify-center">
          <img src="${p.image}" alt="${p.name}" class="w-full h-52 sm:h-64 rounded-2xl border border-[#e7e0d2] ${p.cardFit === 'contain' ? 'bg-white object-contain p-3' : 'object-cover'}" />
        </div>
        <div class="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-[#f5efe2] text-[#0f4a32] text-[11px] font-bold">${p.hsCode}</span>
              <span class="text-[11px] font-extrabold uppercase tracking-wider text-[#f07a17]">${p.categoryLabel}</span>
            </div>
            <h3 class="text-2xl font-extrabold text-[#0f2219] mt-2">${p.name}</h3>
            <p class="text-[13.5px] text-[#5d6b63] mt-2 leading-relaxed">${p.desc}</p>
            <div class="mt-4 space-y-2 text-[12.5px] bg-[#fbf8f1] p-3.5 rounded-2xl border border-[#efe9dc]">
              <div><strong class="text-[#0f2219]">Origin:</strong> <span class="text-[#5d6b63]">${p.origin}</span></div>
              <div><strong class="text-[#0f2219]">Export Specs:</strong> <span class="text-[#5d6b63]">${p.specs}</span></div>
              <div><strong class="text-[#0f2219]">Typical MOQ:</strong> <span class="text-[#5d6b63]">${p.moq}</span></div>
            </div>
          </div>
          <div class="flex items-center gap-3 pt-2 border-t border-[#efe9dc]">
            <button type="button" data-spec-enquire="${p.id}" class="btn btn-sun btn-sm flex-1 cursor-pointer">
              Request Export Quote &rarr;
            </button>
          </div>
        </div>
      </div>
    `;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeSpecModal() {
    const modal = document.getElementById('export-spec-modal');
    modal?.classList.remove('is-open');
    const mobOpen = document.getElementById('export-mob-drawer')?.classList.contains('is-open');
    const quoteOpen = document.getElementById('export-quote-modal')?.classList.contains('is-open');
    if (!mobOpen && !quoteOpen) {
      document.body.style.overflow = '';
    }
  }

  function initCatalogInteractions() {
    document.querySelectorAll('[data-export-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        applyProductFilter(tab.getAttribute('data-export-tab'), false);
      });
    });

    document.querySelectorAll('[data-bento-cat]').forEach((card) => {
      card.addEventListener('click', () => {
        applyProductFilter(card.getAttribute('data-bento-cat'), true);
      });
    });

    document.getElementById('export-view-all-btn')?.addEventListener('click', () => {
      showAllProducts = !showAllProducts;
      renderProductGrid();
    });

    document.addEventListener('click', (e) => {
      const openQuoteTrigger = e.target.closest('[data-open-quote], a[href="#quote"]');
      if (openQuoteTrigger) {
        e.preventDefault();
        openQuoteModal();
        return;
      }

      const enqBtn = e.target.closest('[data-enquire-product]');
      if (enqBtn) {
        openQuoteModal({ productId: enqBtn.getAttribute('data-enquire-product') });
        return;
      }

      const specBtn = e.target.closest('[data-spec-product]');
      if (specBtn) {
        openSpecModal(specBtn.getAttribute('data-spec-product'));
        return;
      }

      const specEnqBtn = e.target.closest('[data-spec-enquire]');
      if (specEnqBtn) {
        const pid = specEnqBtn.getAttribute('data-spec-enquire');
        openQuoteModal({ productId: pid });
      }
    });

    const specModal = document.getElementById('export-spec-modal');
    document.getElementById('export-spec-close')?.addEventListener('click', closeSpecModal);
    specModal?.addEventListener('click', (e) => {
      if (e.target === specModal) closeSpecModal();
    });

    renderProductGrid();
  }

  /* 5. INTERACTIVE SEA SHIPPING LANES MAP */
  function initShippingLanes() {
    const activePath = document.getElementById('sea-active-path');
    const shipTrail = document.getElementById('sea-ship-trail');
    const shipMarker = document.getElementById('sea-ship-marker');
    const portLabel = document.getElementById('sea-readout-port');
    const transitLabel = document.getElementById('sea-readout-transit');
    const loadingLabel = document.getElementById('sea-readout-loading');

    const prefersReducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    let rafId = 0;
    let voyageStart = 0;

    function easeInOutQuad(t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    function positionShipAtProgress(progress, elapsedMs) {
      if (!activePath || !shipMarker) return 0;

      let totalLen = 0;
      try {
        totalLen = activePath.getTotalLength();
      } catch {
        return 0;
      }
      if (!totalLen || !Number.isFinite(totalLen)) return 0;

      const clamped = Math.max(0, Math.min(1, progress));
      const dist = clamped * totalLen;
      const pt = activePath.getPointAtLength(dist);
      const p1 = activePath.getPointAtLength(Math.max(0, dist - 2));
      const p2 = activePath.getPointAtLength(Math.min(totalLen, dist + 2));

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const facing = dx < 0 ? -1 : 1;
      const rawAngle = (Math.atan2(dy, Math.abs(dx) || 0.001) * 180) / Math.PI;
      const tilt = Math.max(-16, Math.min(16, rawAngle * 0.45));

      const bobY = prefersReducedMotion ? 0 : Math.sin(elapsedMs * 0.0075) * 1.4;
      let scaleFactor = 1;
      let opacity = 1;
      if (!prefersReducedMotion) {
        if (clamped < 0.08) {
          const k = clamped / 0.08;
          scaleFactor = 0.72 + 0.28 * k;
          opacity = k;
        } else if (clamped > 0.9) {
          const k = (1 - clamped) / 0.1;
          scaleFactor = 0.75 + 0.25 * k;
          opacity = k;
        }
      }

      shipMarker.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(2)}, ${(pt.y + bobY).toFixed(2)}) scale(${facing}, 1) rotate(${tilt.toFixed(2)}) scale(${scaleFactor.toFixed(3)})`
      );
      shipMarker.setAttribute('opacity', opacity.toFixed(3));

      if (shipTrail) {
        shipTrail.setAttribute('stroke-dasharray', `${totalLen.toFixed(2)}`);
        shipTrail.setAttribute('stroke-dashoffset', `${Math.max(0, totalLen - dist).toFixed(2)}`);
      }

      return totalLen;
    }

    function startVoyageAnimation() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }

      if (prefersReducedMotion) {
        positionShipAtProgress(0.52, 0);
        return;
      }

      voyageStart = performance.now();

      function tick(now) {
        if (!activePath) return;
        let totalLen = 0;
        try {
          totalLen = activePath.getTotalLength();
        } catch {
          totalLen = 0;
        }

        if (!totalLen) {
          rafId = requestAnimationFrame(tick);
          return;
        }

        const sailMs = Math.max(3000, Math.min(5600, Math.round(totalLen * 13)));
        const dwellMs = 650;
        const cycleMs = sailMs + dwellMs;
        const elapsed = now - voyageStart;
        const cyclePos = elapsed % cycleMs;

        if (cyclePos <= sailMs) {
          const eased = easeInOutQuad(cyclePos / sailMs);
          positionShipAtProgress(eased, elapsed);
        } else {
          positionShipAtProgress(1, elapsed);
        }

        rafId = requestAnimationFrame(tick);
      }

      positionShipAtProgress(0, 0);
      rafId = requestAnimationFrame(tick);
    }

    function activateLane(code) {
      const lane = SHIPPING_LANES[code];
      if (!lane) return;

      document.querySelectorAll('.lane-card').forEach((card) => {
        card.classList.toggle('is-active', card.getAttribute('data-lane-code') === code);
      });

      document.querySelectorAll('[data-port-code]').forEach((port) => {
        const isTarget = port.getAttribute('data-port-code') === code;
        port.classList.toggle('is-active-port', isTarget);
      });

      if (activePath) activePath.setAttribute('d', lane.pathD);
      if (shipTrail) shipTrail.setAttribute('d', lane.pathD);
      if (portLabel) portLabel.textContent = lane.primaryPort;
      if (transitLabel) transitLabel.textContent = lane.transit;
      if (loadingLabel) loadingLabel.textContent = lane.loading;

      startVoyageAnimation();
    }

    document.querySelectorAll('.lane-card').forEach((card) => {
      card.addEventListener('click', () => {
        activateLane(card.getAttribute('data-lane-code'));
      });
    });

    document.querySelectorAll('.sea-port-node[data-port-code]').forEach((port) => {
      port.addEventListener('click', () => {
        activateLane(port.getAttribute('data-port-code'));
      });
      port.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateLane(port.getAttribute('data-port-code'));
        }
      });
    });

    activateLane('ME');
  }

  /* 6. QUOTE FORM, PRIVATE LABEL SHORTCUT, BROCHURE & FAQ */
  function selectQuotePill(group, value) {
    const hidden = document.getElementById(`export-input-${group}`);
    if (hidden) hidden.value = value;
    document.querySelectorAll(`[data-pill-group="${group}"] .pill-choice`).forEach((btn) => {
      btn.classList.toggle('is-selected', btn.getAttribute('data-pill-val') === value);
    });
  }

  function bindQuoteFormInteractions() {
    const currentForm = document.getElementById('export-quote-form');
    const body = document.getElementById('export-quote-body');
    if (!currentForm || !body) return;

    currentForm.querySelectorAll('.pill-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        const grp = btn.closest('[data-pill-group]')?.getAttribute('data-pill-group');
        const val = btn.getAttribute('data-pill-val');
        if (grp && val) selectQuotePill(grp, val);
      });
    });

    const productSelect = document.getElementById('export-form-product');
    productSelect?.addEventListener('change', () => {
      syncQuoteThumb(productSelect.value);
    });

    currentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(currentForm);
      const sel = document.getElementById('export-form-product');
      const prodName = sel?.options[sel.selectedIndex]?.textContent?.trim() || 'Multiple products';
      const country = (fd.get('country') || '').toString().trim();
      const name = (fd.get('name') || '').toString().trim();
      const email = (fd.get('email') || '').toString().trim();
      const refId = `SASI-EXP-${Math.floor(10000 + Math.random() * 90000)}`;

      body.innerHTML = `
        <div class="py-6 px-3 text-center space-y-4">
          <div class="w-16 h-16 rounded-full bg-[#eef5e6] text-[#0f4a32] flex items-center justify-center mx-auto">
            <svg class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <span class="inline-block px-3 py-1 rounded-full bg-[#f5efe2] text-[#0f4a32] text-xs font-bold">
            Reference #${refId}
          </span>
          <h3 class="text-2xl font-extrabold text-[#0f2219]">Thank You, ${name}!</h3>
          <p class="text-sm text-[#5d6b63] max-w-md mx-auto leading-relaxed">
            Our export desk has received your requirement for <strong>${prodName}</strong> (${country}). Detailed FOB/CIF pricing and COA sample sheets will be sent to <strong>${email}</strong> within 24 hours.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button type="button" id="export-quote-again" class="btn btn-green btn-sm cursor-pointer">
              Submit Another Requirement
            </button>
            <button type="button" id="export-quote-done" class="btn btn-white btn-sm cursor-pointer">
              Close
            </button>
          </div>
        </div>
      `;
      document.getElementById('export-quote-again')?.addEventListener('click', () => {
        if (quoteFormOriginalHtml) {
          body.innerHTML = quoteFormOriginalHtml;
          bindQuoteFormInteractions();
          syncQuoteThumb('');
        }
      });
      document.getElementById('export-quote-done')?.addEventListener('click', closeQuoteModal);
    });
  }

  function initFormsAndFaq() {
    document.getElementById('private-label-cta')?.addEventListener('click', () => {
      openQuoteModal({ packaging: 'Private label' });
    });

    const quoteModal = document.getElementById('export-quote-modal');
    const quoteBody = document.getElementById('export-quote-body');
    quoteFormOriginalHtml = quoteBody ? quoteBody.innerHTML : '';

    bindQuoteFormInteractions();

    document.getElementById('export-quote-close')?.addEventListener('click', closeQuoteModal);
    quoteModal?.addEventListener('click', (e) => {
      if (e.target === quoteModal) closeQuoteModal();
    });

    // FAQ Single-open smooth accordion
    document.querySelectorAll('.faq-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.faq-item');
        if (!item) return;
        const willOpen = !item.classList.contains('is-open');
        document.querySelectorAll('.faq-item').forEach((other) => {
          other.classList.remove('is-open');
          other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });

    // Brochure trigger -> show quick toast notification
    document.querySelectorAll('[data-brochure-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        showExportToast('Preparing Sasi International 2026 Export Catalogue PDF — or click Get a Quote for instant COA specs!');
      });
    });
  }

  function showExportToast(msg) {
    const host = document.getElementById('export-toast');
    if (!host) return;
    host.textContent = msg;
    host.classList.remove('hidden');
    setTimeout(() => host.classList.add('hidden'), 3200);
  }

  /* 7. MOBILE DRAWER */
  function openMobileDrawer() {
    document.getElementById('export-mob-drawer')?.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    document.getElementById('export-mob-drawer')?.classList.remove('is-open');
    const specOpen = document.getElementById('export-spec-modal')?.classList.contains('is-open');
    const quoteOpen = document.getElementById('export-quote-modal')?.classList.contains('is-open');
    if (!specOpen && !quoteOpen) {
      document.body.style.overflow = '';
    }
  }

  function initMobileDrawer() {
    const drawer = document.getElementById('export-mob-drawer');
    document.getElementById('export-mob-open')?.addEventListener('click', openMobileDrawer);
    document.getElementById('export-mob-close')?.addEventListener('click', closeMobileDrawer);
    drawer?.addEventListener('click', (e) => {
      if (e.target === drawer || e.target.closest('a')) {
        closeMobileDrawer();
      }
    });
  }

  /* 8. SCROLL REVEALS & COUNTERS */
  function animateCount(el) {
    const target = Number(el.getAttribute('data-exp-count'));
    const suffix = el.getAttribute('data-exp-suffix') || '';
    if (!Number.isFinite(target)) return;
    const duration = 900;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = `${target}${suffix}`;
    }
    requestAnimationFrame(tick);
  }

  function initScrollAndCounters() {
    const revEls = [...document.querySelectorAll('.rv')];
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('vis');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
      );
      revEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) el.classList.add('vis');
        else obs.observe(el);
      });
    } else {
      revEls.forEach((el) => el.classList.add('vis'));
    }

    const triggerCounters = () => {
      document.querySelectorAll('[data-exp-count]').forEach((el) => {
        if (!el.dataset.counted) {
          el.dataset.counted = '1';
          animateCount(el);
        }
      });
    };

    if (window.__SX_PRELOADER_DONE__ || !window.__SX_SHOW_PRELOADER__) {
      triggerCounters();
    } else {
      document.addEventListener('sxPreloaderDone', triggerCounters, { once: true });
    }
  }

  /* 9. INTERACTIVE & AUTO-SEQUENCING MILESTONE TIMELINE */
  function initProcessMilestones() {
    const timeline = document.getElementById('process-timeline');
    const processSec = document.getElementById('process');
    const steps = [...document.querySelectorAll('.process-step[data-process-step]')];
    const lineFill = document.getElementById('process-line-fill');
    const mobFill = document.getElementById('process-mob-fill');
    if (!timeline || steps.length === 0) return;

    const prefersReducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    let activeIdx = 0;
    let timerId = null;
    let isPaused = false;
    let isInView = false;

    function setStep(idx) {
      activeIdx = ((idx % steps.length) + steps.length) % steps.length;
      steps.forEach((step, i) => {
        step.classList.toggle('is-active', i === activeIdx);
        step.classList.toggle('is-passed', i < activeIdx);
      });

      if (lineFill && steps.length > 1) {
        lineFill.style.width = `${(activeIdx / (steps.length - 1)) * 100}%`;
      }
      if (mobFill) {
        mobFill.style.width = `${((activeIdx + 1) / steps.length) * 100}%`;
      }
    }

    if (prefersReducedMotion) {
      steps.forEach((step) => step.classList.add('is-passed'));
      if (lineFill) lineFill.style.width = '100%';
      if (mobFill) mobFill.style.width = '100%';
      return;
    }

    function startCycle() {
      if (timerId) return;
      timerId = setInterval(() => {
        if (!isPaused && isInView) {
          setStep(activeIdx + 1);
        }
      }, 1900);
    }

    function stopCycle() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    steps.forEach((step) => {
      const idx = Number(step.getAttribute('data-process-step'));
      step.addEventListener('mouseenter', () => {
        isPaused = true;
        setStep(idx);
      });
      step.addEventListener('click', () => {
        isPaused = true;
        setStep(idx);
      });
      step.addEventListener('focus', () => {
        isPaused = true;
        setStep(idx);
      });
    });

    timeline.addEventListener('mouseleave', () => {
      isPaused = false;
    });
    timeline.addEventListener('focusout', (e) => {
      if (!timeline.contains(e.relatedTarget)) {
        isPaused = false;
      }
    });

    if ('IntersectionObserver' in window && processSec) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isInView = entry.isIntersecting;
            if (isInView) startCycle();
            else stopCycle();
          });
        },
        { threshold: 0.22 }
      );
      obs.observe(processSec);
    } else {
      isInView = true;
      startCycle();
    }

    setStep(0);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initOrbitShowcase();
    initHeaderMenus();
    initTicker();
    initCatalogInteractions();
    initShippingLanes();
    initFormsAndFaq();
    initMobileDrawer();
    initScrollAndCounters();
    initProcessMilestones();
  });
})();
