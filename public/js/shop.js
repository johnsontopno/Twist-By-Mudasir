/* ============================================================================
 *  TWIST BY MUDASIR — CUSTOMER STOREFRONT PLAIN JAVASCRIPT
 *  Handles filters, 3D tilt cards, Amazon/Flipkart-style 3D Zoom + AI Model
 *  viewer, shopping bag, size guide, and WhatsApp ordering.
 * ============================================================================ */

(function () {
  var U = window.ShopUtils;

  var GENDER_FILTERS = [
    { id: 'all', label: 'All Genders' },
    { id: 'women', label: 'Female (Women)' },
    { id: 'men', label: 'Male (Men)' },
    { id: 'girls', label: 'Kids · Girl' },
    { id: 'boys', label: 'Kids · Boy' },
    { id: 'unisex', label: 'Unisex' },
  ];

  var AGE_FILTERS = [
    { id: 'all', label: 'All Ages' },
    { id: 'toddler', label: 'Toddlers (0-4y)' },
    { id: 'kids', label: 'Kids (5-12y)' },
    { id: 'teens', label: 'Teens (13-17y)' },
    { id: 'adult', label: 'Adults (18+)' },
  ];

  var SIZE_FILTERS = ['All Sizes', '2-3Y', '4-5Y', '6-7Y', 'S', 'M', 'L', 'XL', 'One Size'];

  var SIZE_CHART_ROWS = [
    { size: '2-3Y', chest: 21, waist: 20, heightRange: '88–98 cm', weightRange: '11–14 kg', ageGroup: 'toddler', ageLabel: 'Toddlers (0–4y)', defaultHeight: 94, defaultWeight: 13 },
    { size: '4-5Y', chest: 23, waist: 21, heightRange: '102–114 cm', weightRange: '15–19 kg', ageGroup: 'kids', ageLabel: 'Kids (5–12y)', defaultHeight: 108, defaultWeight: 17 },
    { size: '6-7Y', chest: 25, waist: 22, heightRange: '115–128 cm', weightRange: '20–26 kg', ageGroup: 'kids', ageLabel: 'Kids (5–12y)', defaultHeight: 122, defaultWeight: 23 },
    { size: 'S', chest: 38, waist: 30, heightRange: '155–165 cm', weightRange: '48–58 kg', ageGroup: 'teens', ageLabel: 'Teens / Adult', defaultHeight: 160, defaultWeight: 54 },
    { size: 'M', chest: 40, waist: 32, heightRange: '166–175 cm', weightRange: '59–72 kg', ageGroup: 'adult', ageLabel: 'Adults (18+)', defaultHeight: 170, defaultWeight: 65 },
    { size: 'L', chest: 42, waist: 34, heightRange: '176–183 cm', weightRange: '73–84 kg', ageGroup: 'adult', ageLabel: 'Adults (18+)', defaultHeight: 179, defaultWeight: 78 },
    { size: 'XL', chest: 44, waist: 36, heightRange: '184–195 cm', weightRange: '85–105 kg', ageGroup: 'adult', ageLabel: 'Adults (18+)', defaultHeight: 188, defaultWeight: 92 },
    { size: 'One Size', chest: null, waist: null, heightRange: 'All heights', weightRange: 'Carryall / Free', ageGroup: 'adult', ageLabel: 'Universal', defaultHeight: 170, defaultWeight: 65 },
  ];

  var state = {
    products: [],
    store: null,
    genderFilter: 'all',
    ageFilter: 'all',
    sizeFilter: 'All Sizes',
    categoryFilter: 'All',
    searchQuery: '',
    selectedVariants: {},
    cardViewMode: {}, // product.id -> 'product' | 'model'
    wishlistIds: ['prod_summer_kurti'],
    cart: [],
    submittedOrder: null,
    bagError: '',
    submitting: false,
    sizeGuide: {
      ageGroup: 'adult',
      gender: 'all',
      fit: 'regular',
      height: 170,
      weight: 65,
      chest: 40,
      waist: 32,
      selectedSize: 'M',
    },
    zoom: {
      productId: null,
      mode: 'product',
      scale: 1,
      panX: 0,
      panY: 0,
      tilt3d: true,
      tiltX: 0,
      tiltY: 0,
      dragging: false,
      dragMoved: false,
      dragStartX: 0,
      dragStartY: 0,
      startPanX: 0,
      startPanY: 0,
    },
  };

  function getActiveVariant(product) {
    var chosenId = state.selectedVariants[product.id];
    if (chosenId) {
      var found = product.variants.find(function (v) { return v.id === chosenId; });
      if (found) return found;
    }
    if (state.sizeFilter !== 'All Sizes') {
      var match = product.variants.find(function (v) { return v.size_label === state.sizeFilter; });
      if (match) return match;
    }
    return product.variants.find(function (v) { return v.is_available === 1 && v.available_qty > 0; }) || product.variants[0];
  }

  function filteredProducts() {
    return state.products.filter(function (p) {
      if (state.genderFilter === 'kids_all') {
        if (p.age_group !== 'kids' && p.age_group !== 'toddler' && p.gender !== 'boys' && p.gender !== 'girls') return false;
      } else if (state.genderFilter !== 'all' && p.gender !== state.genderFilter) {
        return false;
      }
      if (state.ageFilter !== 'all' && p.age_group !== state.ageFilter) return false;
      if (state.categoryFilter !== 'All' && p.category !== state.categoryFilter) return false;
      if (state.sizeFilter !== 'All Sizes') {
        var hasSize = p.variants.some(function (v) { return v.size_label === state.sizeFilter && v.is_available === 1; });
        if (!hasSize) return false;
      }
      if (state.searchQuery.trim()) {
        var q = state.searchQuery.toLowerCase();
        var hay = (p.name + ' ' + p.category + ' ' + p.fabric + ' ' + p.sku_prefix + ' ' + p.gender + ' ' + p.age_group).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderStoreHeaderAndHero() {
    var s = state.store;
    if (!s) return;
    var brand = document.getElementById('brand-name-text');
    if (brand) brand.textContent = s.store_name || 'Twist by Mudasir';
    var openLbl = document.getElementById('store-open-label');
    if (openLbl) openLbl.textContent = s.is_open ? 'Boutique Open' : 'Boutique Closed';
    var statusNote = document.getElementById('store-status-note');
    if (statusNote) statusNote.textContent = s.status_note || '';
    var bannerNote = document.getElementById('store-banner-note');
    if (bannerNote) bannerNote.textContent = s.banner_note || '';

    var heroImg = document.getElementById('hero-picture');
    if (heroImg && U.safeUrl(s.hero_picture)) heroImg.src = U.safeUrl(s.hero_picture);
    var heroTag = document.getElementById('hero-tagline');
    if (heroTag && s.hero_tagline) heroTag.textContent = s.hero_tagline;
    var heroHead = document.getElementById('hero-headline');
    if (heroHead && s.hero_headline) heroHead.textContent = s.hero_headline;
    var heroPara = document.getElementById('hero-paragraph');
    if (heroPara && s.hero_paragraph) heroPara.textContent = s.hero_paragraph;

    var footerName = document.getElementById('footer-store-name');
    if (footerName) footerName.textContent = s.store_name || 'Twist by Mudasir';
    var footerUpi = document.getElementById('footer-upi-line');
    if (footerUpi) footerUpi.textContent = 'Women · Men · Kids Apparel · UPI: ' + (s.upi_id || 'twistbymudasir@okaxis');
    var footerWa = document.getElementById('footer-wa-link');
    if (footerWa) footerWa.href = 'https://wa.me/' + (s.admin_phone || '919820114455');
  }

  function renderFilterBars() {
    document.querySelectorAll('.nav-gender-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-nav-gender') === state.genderFilter;
      btn.className = 'nav-gender-btn py-1 whitespace-nowrap shrink-0 cursor-pointer ' + (active
        ? 'text-stone-900 dark:text-stone-100 underline underline-offset-8 decoration-2 decoration-[#2F4F42] dark:decoration-[#9DC3B2]'
        : 'hover:text-stone-900 dark:hover:text-stone-100');
    });

    document.querySelectorAll('.nav-gender-mobile').forEach(function (btn) {
      var active = btn.getAttribute('data-nav-gender') === state.genderFilter;
      btn.className = 'nav-gender-mobile px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ' + (active
        ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-stone-100 shadow-xs'
        : 'text-stone-600 dark:text-zinc-400');
    });

    var gBar = document.getElementById('gender-filter-bar');
    if (gBar) {
      gBar.innerHTML = GENDER_FILTERS.map(function (gf) {
        var active = state.genderFilter === gf.id;
        return '<button type="button" data-gf="' + gf.id + '" class="px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ' + (active
          ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-stone-100 shadow-sm'
          : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-stone-100') + '">' + U.escapeHtml(gf.label) + '</button>';
      }).join('');
    }

    var aBar = document.getElementById('age-filter-bar');
    if (aBar) {
      aBar.innerHTML = AGE_FILTERS.map(function (af) {
        var active = state.ageFilter === af.id;
        return '<button type="button" data-af="' + af.id + '" class="px-3 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ' + (active
          ? 'bg-[#2F4F42] text-white border-[#2F4F42] dark:bg-[#9DC3B2] dark:text-zinc-950 dark:border-[#9DC3B2]'
          : 'bg-white dark:bg-[#121416] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-400') + '">' + U.escapeHtml(af.label) + '</button>';
      }).join('');
    }

    var sBar = document.getElementById('size-filter-bar');
    if (sBar) {
      sBar.innerHTML = SIZE_FILTERS.map(function (sz) {
        var active = state.sizeFilter === sz;
        return '<button type="button" data-sf="' + U.escapeHtml(sz) + '" class="px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ' + (active
          ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-zinc-950 dark:border-stone-100'
          : 'bg-white dark:bg-[#121416] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-400') + '">' + U.escapeHtml(sz) + '</button>';
      }).join('');
    }

    var cats = ['All'];
    state.products.forEach(function (p) {
      if (cats.indexOf(p.category) === -1) cats.push(p.category);
    });
    var cBar = document.getElementById('category-filter-bar');
    if (cBar) {
      cBar.innerHTML = cats.map(function (cat) {
        var active = state.categoryFilter === cat;
        return '<button type="button" data-cf="' + U.escapeHtml(cat) + '" class="px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ' + (active
          ? 'bg-[#2F4F42] text-white border-[#2F4F42] dark:bg-[#9DC3B2] dark:text-zinc-950 dark:border-[#9DC3B2]'
          : 'bg-white dark:bg-[#121416] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-400') + '">' + U.escapeHtml(cat) + '</button>';
      }).join('');
    }
  }

  function getDisplayedImageUrl(product, mode) {
    var prodImg = U.safeUrl(product.image_url);
    var modelImg = U.safeUrl(product.model_image_url);
    if (mode === 'model' && modelImg) return modelImg;
    return prodImg || modelImg;
  }

  function renderCatalogGrid() {
    var list = filteredProducts();
    var grid = document.getElementById('catalog-grid');
    var emptyBox = document.getElementById('catalog-empty');
    if (!grid || !emptyBox) return;

    if (list.length === 0) {
      grid.classList.add('hidden');
      emptyBox.classList.remove('hidden');
      return;
    }
    grid.classList.remove('hidden');
    emptyBox.classList.add('hidden');

    var adminPhone = (state.store && state.store.admin_phone) || '919820114455';
    var storeName = (state.store && state.store.store_name) || 'Twist by Mudasir';

    grid.innerHTML = list.map(function (product) {
      var activeVariant = getActiveVariant(product);
      var cartEntry = activeVariant ? state.cart.find(function (c) { return c.variant_id === activeVariant.id; }) : null;
      var anyInStock = product.variants.some(function (v) { return v.is_available === 1 && v.available_qty > 0; });
      var unavailable = product.availability_status === 'not_available' || !anyInStock;
      var isSoldOut = unavailable || !activeVariant || activeVariant.is_available !== 1 || activeVariant.available_qty <= 0;
      var isLimited = !unavailable && (product.availability_status === 'limited' || (product.max_qty_per_order && product.max_qty_per_order > 0) || (activeVariant && activeVariant.available_qty > 0 && activeVariant.available_qty <= 3));
      var maxAllowed = activeVariant ? ((product.max_qty_per_order && product.max_qty_per_order > 0) ? Math.min(activeVariant.available_qty, product.max_qty_per_order) : activeVariant.available_qty) : 0;
      var wishlisted = state.wishlistIds.indexOf(product.id) !== -1;

      var hasModel = Boolean(U.safeUrl(product.model_image_url));
      var viewMode = state.cardViewMode[product.id] === 'model' && hasModel ? 'model' : 'product';
      var safeImg = getDisplayedImageUrl(product, viewMode);

      var waText = encodeURIComponent(
        unavailable
          ? 'Hi ' + storeName + '! I saw "' + product.name + '" is currently not available. Could you message me when it is back in stock?'
          : 'Hi ' + storeName + "! I'm interested in " + product.name + ' · Size: ' + (activeVariant ? activeVariant.size_label : 'M') + ' · Price: ' + U.formatInr(product.selling_price_paise) + '. Could you share availability or delivery details?'
      );

      var fallbackHtml =
        '<div class="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F2EFE9] to-[#E6E0D6] dark:from-zinc-900 dark:to-zinc-800 text-[#2F4F42] dark:text-[#9DC3B2]">' +
          U.icons.bag +
          '<span class="font-display text-lg text-stone-800 dark:text-stone-200">' + U.escapeHtml(product.name) + '</span>' +
        '</div>';

      var imgFitCls = viewMode === 'model' ? 'object-cover object-top' : 'object-cover object-center';
      var imageHtml = safeImg
        ? '<img src="' + U.escapeHtml(safeImg) + '" alt="' + U.escapeHtml(product.name) + (viewMode === 'model' ? ' on AI Model' : '') + '" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'" class="w-full h-full ' + imgFitCls + ' transition-transform duration-300 group-hover:scale-[1.06] ' + (unavailable ? 'opacity-60 grayscale-[35%]' : '') + '" />' +
          '<div style="display:none" class="w-full h-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F2EFE9] to-[#E6E0D6] dark:from-zinc-900 dark:to-zinc-800 text-[#2F4F42] dark:text-[#9DC3B2]">' +
            U.icons.bag + '<span class="font-display text-lg text-stone-800 dark:text-stone-200">' + U.escapeHtml(product.name) + '</span>' +
          '</div>'
        : fallbackHtml;

      var badgeHtml = '';
      if (unavailable) {
        badgeHtml = '<div class="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-zinc-900/90 text-white text-[11px] font-medium pointer-events-none">Not Available</div>';
      } else if (isLimited) {
        var limLabel = product.limited_note || (product.max_qty_per_order ? 'Limited · Max ' + product.max_qty_per_order + ' per order' : 'Limited Stock');
        badgeHtml = '<div class="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-[#8A5659]/95 text-white text-[11px] font-medium pointer-events-none">' + U.escapeHtml(limLabel) + '</div>';
      }

      var viewToggleHtml = hasModel
        ? '<div class="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-black/65 backdrop-blur-xs border border-white/15">' +
            '<button type="button" data-card-view="' + U.escapeHtml(product.id) + '" data-view-mode="product" class="px-2 py-1 text-[10px] font-medium rounded-md cursor-pointer transition-colors ' + (viewMode === 'product' ? 'bg-white text-zinc-950' : 'text-stone-200 hover:text-white') + '">Garment</button>' +
            '<button type="button" data-card-view="' + U.escapeHtml(product.id) + '" data-view-mode="model" class="px-2 py-1 text-[10px] font-medium rounded-md cursor-pointer transition-colors ' + (viewMode === 'model' ? 'bg-[#9DC3B2] text-zinc-950' : 'text-stone-200 hover:text-white') + '">AI Model</button>' +
          '</div>'
        : '';

      var zoomBtnHtml =
        '<button type="button" data-open-zoom="' + U.escapeHtml(product.id) + '" class="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/70 hover:bg-black/90 text-white text-[11px] font-medium border border-white/20 backdrop-blur-xs cursor-pointer transition-transform hover:scale-105">' +
          '<svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>' +
          '<span>3D Zoom</span>' +
        '</button>';

      var sizesHtml = product.variants.map(function (v) {
        var selected = activeVariant && activeVariant.id === v.id;
        var off = unavailable || v.is_available !== 1 || v.available_qty <= 0;
        return '<button type="button" data-pick-prod="' + U.escapeHtml(product.id) + '" data-pick-var="' + U.escapeHtml(v.id) + '" class="px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ' + (selected
          ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-zinc-950 dark:border-stone-100'
          : off
            ? 'bg-stone-100 dark:bg-zinc-900 text-stone-400 dark:text-zinc-600 border-stone-200 dark:border-zinc-800 line-through'
            : 'bg-white dark:bg-zinc-950 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-400') + '">' + U.escapeHtml(v.size_label) + '</button>';
      }).join('');

      var qtyOrAddHtml = '';
      if (cartEntry && activeVariant && !unavailable) {
        qtyOrAddHtml =
          '<div class="inline-flex items-center rounded-lg border border-[#2F4F42] dark:border-[#9DC3B2] overflow-hidden">' +
          '<button type="button" data-cart-dec="' + U.escapeHtml(activeVariant.id) + '" aria-label="Decrease quantity" class="px-2.5 py-1.5 text-xs font-semibold text-[#2F4F42] dark:text-[#9DC3B2] hover:bg-[#2F4F42]/10 cursor-pointer">-</button>' +
          '<span class="px-2.5 text-xs font-semibold tabular-nums">' + cartEntry.qty + '</span>' +
          '<button type="button" data-cart-inc="' + U.escapeHtml(activeVariant.id) + '" aria-label="Increase quantity" ' + (cartEntry.qty >= maxAllowed ? 'disabled' : '') + ' class="px-2.5 py-1.5 text-xs font-semibold text-[#2F4F42] dark:text-[#9DC3B2] hover:bg-[#2F4F42]/10 disabled:opacity-40 cursor-pointer">+</button>' +
          '</div>';
      } else {
        qtyOrAddHtml =
          '<button type="button" data-add-prod="' + U.escapeHtml(product.id) + '" data-add-var="' + U.escapeHtml(activeVariant ? activeVariant.id : '') + '" ' + (isSoldOut || !activeVariant ? 'disabled' : '') + ' class="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white hover:bg-[#253F35] dark:bg-[#9DC3B2] dark:text-zinc-950 disabled:bg-stone-200 disabled:text-stone-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer">' +
          (unavailable ? 'Not Available' : isSoldOut ? 'Sold Out' : 'Add to Bag') +
          '</button>';
      }

      var stockHint = unavailable
        ? 'Currently not available'
        : !activeVariant || activeVariant.is_available !== 1 || activeVariant.available_qty <= 0
          ? 'Size sold out'
          : activeVariant.available_qty + ' left';

      return (
        '<article class="group flex flex-col rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] overflow-hidden transition-shadow duration-200 hover:shadow-xl">' +
          '<div class="product-3d-stage relative aspect-[4/3] bg-[#121316] overflow-hidden cursor-zoom-in" data-open-zoom="' + U.escapeHtml(product.id) + '">' +
            '<div class="product-3d-surface w-full h-full relative">' +
              imageHtml +
              '<div class="product-3d-glare absolute inset-0"></div>' +
            '</div>' +
            viewToggleHtml +
            badgeHtml +
            zoomBtnHtml +
            '<button type="button" data-wish="' + U.escapeHtml(product.id) + '" aria-label="' + (wishlisted ? 'Remove from saved' : 'Save outfit') + '" class="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm flex items-center justify-center border border-stone-200 dark:border-zinc-700 hover:scale-105 transition-transform cursor-pointer">' +
              (wishlisted ? U.icons.heartFilled : U.icons.heartOutline) +
            '</button>' +
          '</div>' +
          '<div class="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">' +
            '<div class="space-y-1.5">' +
              '<div class="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-stone-500 dark:text-zinc-400">' +
                '<span>' + U.escapeHtml(product.gender) + '</span><span>·</span><span>' + U.escapeHtml(product.age_group) + '</span><span>·</span><span>' + U.escapeHtml(product.category) + '</span>' +
              '</div>' +
              '<h3 class="text-base font-semibold text-stone-900 dark:text-stone-100 leading-snug">' + U.escapeHtml(product.name) + '</h3>' +
              '<p class="text-xs text-stone-600 dark:text-zinc-400 line-clamp-1">' + U.escapeHtml(product.fabric) + ' · ' + U.escapeHtml(product.fit) + '</p>' +
            '</div>' +
            '<div class="space-y-2">' +
              '<div class="flex items-center justify-between text-xs"><span class="text-stone-500 dark:text-zinc-400">Select Size</span><span class="font-mono-code tabular-nums text-[11px] text-stone-500 dark:text-zinc-400">' + U.escapeHtml(stockHint) + '</span></div>' +
              '<div class="flex flex-wrap gap-1.5">' + sizesHtml + '</div>' +
            '</div>' +
            '<div class="pt-2 border-t border-stone-100 dark:border-zinc-800 space-y-2.5">' +
              '<div class="flex items-center justify-between gap-2">' +
                '<div><p class="text-[15px] font-semibold tabular-nums">' + U.formatInr(product.selling_price_paise) + '</p>' +
                  (product.mrp_paise > product.selling_price_paise ? '<p class="text-xs tabular-nums line-through text-stone-400">' + U.formatInr(product.mrp_paise) + '</p>' : '') +
                '</div>' +
                qtyOrAddHtml +
              '</div>' +
              '<a href="https://wa.me/' + U.escapeHtml(adminPhone) + '?text=' + waText + '" target="_blank" rel="noreferrer" class="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-medium rounded-md border border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:text-[#2F4F42] dark:hover:text-[#9DC3B2] hover:border-[#2F4F42]/40 transition-colors">' +
                U.icons.whatsapp +
                '<span>' + (unavailable ? 'Ask When Back on WhatsApp' : 'Ask on WhatsApp') + '</span>' +
              '</a>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  // ==========================================================================
  // AMAZON / FLIPKART STYLE 3D PERSPECTIVE + ZOOM-IN / ZOOM-OUT VIEWER
  // ==========================================================================
  function applyZoomStageTransform() {
    var z = state.zoom;
    var transformEl = document.getElementById('zoom-stage-transform');
    var viewportEl = document.getElementById('zoom-stage-viewport');
    var slider = document.getElementById('zoom-range-slider');
    var label = document.getElementById('zoom-level-label');
    var badge = document.getElementById('zoom-badge-overlay');
    if (!transformEl || !viewportEl) return;

    var pct = Math.round(z.scale * 100);
    if (slider) slider.value = String(pct);
    if (label) label.textContent = z.scale.toFixed(1) + 'x';

    viewportEl.classList.toggle('is-zoomed', z.scale > 1.02);
    viewportEl.classList.toggle('is-dragging', z.dragging);

    var rx = z.tilt3d ? z.tiltX : 0;
    var ry = z.tilt3d ? z.tiltY : 0;
    var depth = z.tilt3d ? 18 : 0;

    transformEl.style.transform =
      'translate3d(' + z.panX.toFixed(1) + 'px, ' + z.panY.toFixed(1) + 'px, ' + depth + 'px) ' +
      'rotateX(' + rx.toFixed(2) + 'deg) ' +
      'rotateY(' + ry.toFixed(2) + 'deg) ' +
      'scale(' + z.scale.toFixed(3) + ')';

    if (badge) {
      badge.textContent = z.scale > 1.05
        ? 'Zoomed ' + z.scale.toFixed(1) + 'x · Drag to inspect details · Scroll to adjust'
        : (z.tilt3d ? '3D Studio Tilt Active · Click or scroll to Zoom In' : 'Flat Studio View · Click or scroll to Zoom In');
    }
  }

  function setZoomScale(nextScale) {
    var clamped = Math.max(1, Math.min(3.2, Number(nextScale) || 1));
    state.zoom.scale = clamped;
    if (clamped <= 1.02) {
      state.zoom.scale = 1;
      state.zoom.panX = 0;
      state.zoom.panY = 0;
    } else {
      var maxPan = (state.zoom.scale - 1) * 180;
      state.zoom.panX = Math.max(-maxPan, Math.min(maxPan, state.zoom.panX));
      state.zoom.panY = Math.max(-maxPan, Math.min(maxPan, state.zoom.panY));
    }
    applyZoomStageTransform();
  }

  function openZoomModal(productId) {
    var product = state.products.find(function (p) { return p.id === productId; });
    if (!product) return;
    var hasModel = Boolean(U.safeUrl(product.model_image_url));
    var cardMode = state.cardViewMode[product.id] === 'model' && hasModel ? 'model' : 'product';

    state.zoom.productId = product.id;
    state.zoom.mode = cardMode;
    state.zoom.scale = 1;
    state.zoom.panX = 0;
    state.zoom.panY = 0;
    state.zoom.tiltX = 0;
    state.zoom.tiltY = 0;

    renderZoomModal();
    U.toggleOverlay(document.getElementById('product-zoom-modal'), true);
  }

  function closeZoomModal() {
    state.zoom.productId = null;
    state.zoom.dragging = false;
    U.toggleOverlay(document.getElementById('product-zoom-modal'), false);
  }

  function renderZoomModal() {
    var product = state.products.find(function (p) { return p.id === state.zoom.productId; });
    if (!product) return;

    var hasModel = Boolean(U.safeUrl(product.model_image_url));
    if (state.zoom.mode === 'model' && !hasModel) state.zoom.mode = 'product';
    var imgUrl = getDisplayedImageUrl(product, state.zoom.mode);

    var prodBtn = document.getElementById('zoom-mode-product-btn');
    var modelBtn = document.getElementById('zoom-mode-model-btn');
    var tiltBtn = document.getElementById('zoom-3d-toggle-btn');

    if (prodBtn) {
      prodBtn.className = 'px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ' +
        (state.zoom.mode === 'product' ? 'bg-white text-zinc-950' : 'text-stone-300 hover:text-white');
    }
    if (modelBtn) {
      modelBtn.disabled = !hasModel;
      modelBtn.className = 'px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors disabled:opacity-40 ' +
        (state.zoom.mode === 'model' ? 'bg-[#9DC3B2] text-zinc-950' : 'text-stone-300 hover:text-white');
    }
    if (tiltBtn) {
      tiltBtn.textContent = state.zoom.tilt3d ? '3D Effect: On' : '3D Effect: Off';
    }

    var imgEl = document.getElementById('zoom-modal-image');
    if (imgEl && imgUrl) {
      imgEl.src = imgUrl;
      imgEl.alt = product.name + (state.zoom.mode === 'model' ? ' AI Model Display' : '');
    }

    var thumbsRow = document.getElementById('zoom-thumbs-row');
    if (thumbsRow) {
      var prodSrc = U.safeUrl(product.image_url);
      var modelSrc = U.safeUrl(product.model_image_url);
      var thumbsHtml = '';
      if (prodSrc) {
        thumbsHtml +=
          '<button type="button" data-zoom-thumb="product" class="w-12 h-10 rounded-lg overflow-hidden border-2 cursor-pointer ' + (state.zoom.mode === 'product' ? 'border-white' : 'border-white/20 opacity-65 hover:opacity-100') + '">' +
            '<img src="' + U.escapeHtml(prodSrc) + '" alt="Product" referrerpolicy="no-referrer" class="w-full h-full object-cover" />' +
          '</button>';
      }
      if (modelSrc) {
        thumbsHtml +=
          '<button type="button" data-zoom-thumb="model" class="w-12 h-10 rounded-lg overflow-hidden border-2 cursor-pointer ' + (state.zoom.mode === 'model' ? 'border-[#9DC3B2]' : 'border-white/20 opacity-65 hover:opacity-100') + '">' +
            '<img src="' + U.escapeHtml(modelSrc) + '" alt="AI Model" referrerpolicy="no-referrer" class="w-full h-full object-cover object-top" />' +
          '</button>';
      }
      thumbsRow.innerHTML = thumbsHtml;
    }

    var activeVariant = getActiveVariant(product);
    var anyInStock = product.variants.some(function (v) { return v.is_available === 1 && v.available_qty > 0; });
    var unavailable = product.availability_status === 'not_available' || !anyInStock;
    var isSoldOut = unavailable || !activeVariant || activeVariant.is_available !== 1 || activeVariant.available_qty <= 0;
    var cartEntry = activeVariant ? state.cart.find(function (c) { return c.variant_id === activeVariant.id; }) : null;
    var maxAllowed = activeVariant ? ((product.max_qty_per_order && product.max_qty_per_order > 0) ? Math.min(activeVariant.available_qty, product.max_qty_per_order) : activeVariant.available_qty) : 0;

    document.getElementById('zoom-meta-line').textContent = product.gender + ' · ' + product.age_group + ' · ' + product.category;
    document.getElementById('zoom-product-title').textContent = product.name;
    document.getElementById('zoom-sku-line').textContent = 'SKU: ' + product.sku_prefix + (activeVariant ? ' · Tag ' + activeVariant.barcode : '');
    document.getElementById('zoom-price-text').textContent = U.formatInr(product.selling_price_paise);

    var mrpEl = document.getElementById('zoom-mrp-text');
    if (mrpEl) {
      mrpEl.textContent = product.mrp_paise > product.selling_price_paise ? U.formatInr(product.mrp_paise) : '';
    }
    var availEl = document.getElementById('zoom-avail-badge');
    if (availEl) {
      availEl.textContent = unavailable ? 'Not Available' : (product.availability_status === 'limited' ? 'Limited Drop' : 'Ready in Stock');
    }
    document.getElementById('zoom-fabric-text').textContent = product.fabric;
    document.getElementById('zoom-fit-text').textContent = product.fit;
    document.getElementById('zoom-stock-hint').textContent = unavailable
      ? 'Currently not available'
      : (!activeVariant || activeVariant.available_qty <= 0 ? 'Size sold out' : activeVariant.available_qty + ' pieces left');

    var sizeContainer = document.getElementById('zoom-size-options');
    if (sizeContainer) {
      sizeContainer.innerHTML = product.variants.map(function (v) {
        var selected = activeVariant && activeVariant.id === v.id;
        var off = unavailable || v.is_available !== 1 || v.available_qty <= 0;
        return '<button type="button" data-zoom-pick-var="' + U.escapeHtml(v.id) + '" class="px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ' + (selected
          ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-zinc-950 dark:border-stone-100'
          : off
            ? 'bg-stone-100 dark:bg-zinc-900 text-stone-400 border-stone-200 dark:border-zinc-800 line-through'
            : 'bg-white dark:bg-zinc-950 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-400') + '">' + U.escapeHtml(v.size_label) + '</button>';
      }).join('');
    }

    var actionRow = document.getElementById('zoom-action-row');
    if (actionRow) {
      if (cartEntry && activeVariant && !unavailable) {
        actionRow.innerHTML =
          '<div class="inline-flex items-center rounded-lg border border-[#2F4F42] dark:border-[#9DC3B2] overflow-hidden">' +
            '<button type="button" data-cart-dec="' + U.escapeHtml(activeVariant.id) + '" class="px-3.5 py-2 text-sm font-semibold text-[#2F4F42] dark:text-[#9DC3B2] cursor-pointer">-</button>' +
            '<span class="px-3 text-sm font-semibold tabular-nums">' + cartEntry.qty + ' in Bag</span>' +
            '<button type="button" data-cart-inc="' + U.escapeHtml(activeVariant.id) + '" ' + (cartEntry.qty >= maxAllowed ? 'disabled' : '') + ' class="px-3.5 py-2 text-sm font-semibold text-[#2F4F42] dark:text-[#9DC3B2] disabled:opacity-40 cursor-pointer">+</button>' +
          '</div>' +
          '<button type="button" id="zoom-open-bag-btn" class="flex-1 py-2.5 px-4 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Open Bag</button>';
      } else {
        actionRow.innerHTML =
          '<button type="button" data-add-prod="' + U.escapeHtml(product.id) + '" data-add-var="' + U.escapeHtml(activeVariant ? activeVariant.id : '') + '" ' + (isSoldOut || !activeVariant ? 'disabled' : '') + ' class="flex-1 py-2.5 px-4 text-xs font-medium rounded-lg bg-[#2F4F42] text-white hover:bg-[#253F35] dark:bg-[#9DC3B2] dark:text-zinc-950 disabled:bg-stone-200 disabled:text-stone-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600 cursor-pointer">' +
            (unavailable ? 'Not Available' : isSoldOut ? 'Sold Out' : 'Add Size ' + U.escapeHtml(activeVariant ? activeVariant.size_label : '') + ' to Bag') +
          '</button>';
      }
    }

    var adminPhone = (state.store && state.store.admin_phone) || '919820114455';
    var storeName = (state.store && state.store.store_name) || 'Twist by Mudasir';
    var waLink = document.getElementById('zoom-wa-link');
    if (waLink) {
      var msg = encodeURIComponent('Hi ' + storeName + '! I am viewing ' + product.name + ' (Size ' + (activeVariant ? activeVariant.size_label : 'M') + ', ' + U.formatInr(product.selling_price_paise) + ') in 3D view. Please share fit & delivery timing.');
      waLink.href = 'https://wa.me/' + adminPhone + '?text=' + msg;
    }

    applyZoomStageTransform();
  }

  function updateBagCounts() {
    var totalQty = state.cart.reduce(function (s, c) { return s + c.qty; }, 0);
    var b1 = document.getElementById('bag-count');
    var b2 = document.getElementById('drawer-bag-count');
    if (b1) b1.textContent = String(totalQty);
    if (b2) b2.textContent = String(totalQty);
  }

  function renderBagDrawer() {
    updateBagCounts();
    var body = document.getElementById('bag-drawer-body');
    if (!body) return;

    var s = state.store || {};
    var adminPhone = s.admin_phone || '919820114455';
    var upiId = s.upi_id || 'twistbymudasir@okaxis';

    if (state.submittedOrder) {
      var ord = state.submittedOrder;
      var upiAmountInr = (ord.totalPaise / 100).toFixed(2);
      var upiDeepLink = 'upi://pay?pa=' + encodeURIComponent(upiId) + '&pn=' + encodeURIComponent(s.store_name || 'Twist by Mudasir') + '&am=' + upiAmountInr + '&cu=INR';
      body.innerHTML =
        '<div class="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-4">' +
          '<h3 class="text-base font-semibold text-[#2F4F42] dark:text-[#9DC3B2]">Order Sent (' + U.escapeHtml(ord.id) + ')</h3>' +
          '<p class="text-xs leading-relaxed text-stone-600 dark:text-zinc-400">All order confirmation, payment verification, and delivery location/time updates will be sent directly in your WhatsApp chat with our boutique team.</p>' +
          (ord.channel === 'online_upi'
            ? '<div class="p-3.5 rounded-lg bg-[#F2EFE9] dark:bg-zinc-900 space-y-2"><p class="text-xs font-medium">Pay ' + U.formatInr(ord.totalPaise) + ' to ' + U.escapeHtml(upiId) + '</p><a href="' + upiDeepLink + '" class="inline-flex items-center px-3.5 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950">Open UPI App</a></div>'
            : '') +
          '<a href="https://wa.me/' + U.escapeHtml(adminPhone) + '?text=' + encodeURIComponent(ord.waMessage) + '" target="_blank" rel="noreferrer" class="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950">' + U.icons.whatsapp + '<span>Continue Chat on WhatsApp</span></a>' +
          '<div class="p-3.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900/50 space-y-1.5 text-[11px] text-stone-600 dark:text-zinc-400">' +
            '<p class="font-semibold text-stone-800 dark:text-stone-200">Order Cancellation Policy</p>' +
            '<p>To cancel after payment (before dispatch), message our support WhatsApp (+' + U.escapeHtml(adminPhone) + ') with a screenshot/PDF of your payment receipt and Order ID <span class="font-mono-code font-medium">' + U.escapeHtml(ord.id) + '</span>. <a href="/policy.html" class="underline">Read full policy</a>.</p>' +
          '</div>' +
          '<button type="button" id="continue-browsing-btn" class="w-full py-2 text-xs text-stone-600 dark:text-zinc-400 hover:text-stone-900 cursor-pointer">Continue Browsing Catalog</button>' +
        '</div>';
      return;
    }

    if (state.cart.length === 0) {
      body.innerHTML =
        '<div class="py-14 text-center space-y-3">' +
          '<p class="text-sm text-stone-500 dark:text-zinc-400">Your shopping bag is currently empty.</p>' +
          '<button type="button" id="empty-close-bag-btn" class="px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 cursor-pointer">Browse Outfits</button>' +
        '</div>';
      return;
    }

    var subtotalPaise = state.cart.reduce(function (sum, item) { return sum + item.price_paise * item.qty; }, 0);
    var taxPaise = state.cart.reduce(function (sum, item) { return sum + Math.round((item.price_paise * item.qty * item.tax_rate_bps) / 10000); }, 0);
    var totalPaise = subtotalPaise + taxPaise;

    var itemsHtml = state.cart.map(function (item) {
      var img = U.safeUrl(item.image_url);
      return (
        '<div class="flex items-center gap-3 p-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416]">' +
          '<div class="w-14 h-14 rounded-lg bg-[#F2EFE9] dark:bg-zinc-900 overflow-hidden shrink-0">' +
            (img ? '<img src="' + U.escapeHtml(img) + '" alt="" referrerpolicy="no-referrer" class="w-full h-full object-cover" />' : '') +
          '</div>' +
          '<div class="flex-1 min-w-0">' +
            '<p class="text-sm font-medium truncate">' + U.escapeHtml(item.name) + '</p>' +
            '<p class="text-xs text-stone-500 dark:text-zinc-400">Size ' + U.escapeHtml(item.size_label) + ' · ' + U.formatInr(item.price_paise) + '</p>' +
          '</div>' +
          '<div class="inline-flex items-center rounded-md border border-stone-200 dark:border-zinc-700">' +
            '<button type="button" data-cart-dec="' + U.escapeHtml(item.variant_id) + '" class="px-2 py-1 text-xs cursor-pointer">-</button>' +
            '<span class="px-2 text-xs font-semibold tabular-nums">' + item.qty + '</span>' +
            '<button type="button" data-cart-inc="' + U.escapeHtml(item.variant_id) + '" ' + (item.qty >= item.max_available ? 'disabled' : '') + ' class="px-2 py-1 text-xs disabled:opacity-40 cursor-pointer">+</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var savedName = localStorage.getItem('kl_customer_name') || '';
    var savedPhone = localStorage.getItem('kl_customer_phone') || '';
    var savedLoc = localStorage.getItem('kl_customer_location') || '';

    body.innerHTML =
      '<div class="space-y-3">' + itemsHtml + '</div>' +
      '<div class="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-3">' +
        '<p class="text-xs font-semibold">Your WhatsApp &amp; Delivery Location</p>' +
        '<div class="grid grid-cols-2 gap-2.5">' +
          '<input type="text" id="bag-cust-name" value="' + U.escapeHtml(savedName) + '" placeholder="Your Name" class="px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" />' +
          '<input type="tel" id="bag-cust-phone" value="' + U.escapeHtml(savedPhone) + '" placeholder="10-digit WhatsApp" class="px-3 py-2 text-xs font-mono-code rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" />' +
        '</div>' +
        '<textarea rows="2" id="bag-cust-location" placeholder="Area, building, street, or pin code for delivery estimate..." class="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900">' + U.escapeHtml(savedLoc) + '</textarea>' +
      '</div>' +
      (state.bagError ? '<div class="p-3 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">' + U.escapeHtml(state.bagError) + '</div>' : '') +
      '<div class="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-2 text-xs tabular-nums">' +
        '<div class="flex justify-between text-stone-600 dark:text-zinc-400"><span>Items Subtotal</span><span>' + U.formatInr(subtotalPaise) + '</span></div>' +
        '<div class="flex justify-between text-stone-600 dark:text-zinc-400"><span>GST</span><span>' + U.formatInr(taxPaise) + '</span></div>' +
        '<div class="pt-2 border-t border-stone-200 dark:border-zinc-800 flex justify-between text-sm font-semibold"><span>Order Total</span><span>' + U.formatInr(totalPaise) + '</span></div>' +
      '</div>' +
      '<div class="space-y-2.5">' +
        '<button type="button" id="place-wa-order-btn" ' + (state.submitting ? 'disabled' : '') + ' class="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium rounded-lg bg-[#2F4F42] text-white hover:bg-[#253F35] dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">' + U.icons.whatsapp + '<span>' + (state.submitting ? 'Sending Order...' : 'Order & Chat on WhatsApp') + '</span></button>' +
        '<button type="button" id="place-upi-order-btn" ' + (state.submitting ? 'disabled' : '') + ' class="w-full py-2.5 px-4 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-100 dark:hover:bg-zinc-900 cursor-pointer">Pay Now (UPI) &amp; Confirm on WhatsApp</button>' +
      '</div>';
  }

  function addToCart(productId, variantId) {
    var product = state.products.find(function (p) { return p.id === productId; });
    if (!product) return;
    var variant = product.variants.find(function (v) { return v.id === variantId; });
    if (!variant || product.availability_status === 'not_available' || variant.available_qty <= 0) return;

    var maxLimit = (product.max_qty_per_order && product.max_qty_per_order > 0)
      ? Math.min(variant.available_qty, product.max_qty_per_order)
      : variant.available_qty;

    var existing = state.cart.find(function (c) { return c.variant_id === variant.id; });
    if (existing) {
      existing.qty = Math.min(existing.qty + 1, maxLimit);
      existing.max_available = maxLimit;
    } else {
      state.cart.push({
        variant_id: variant.id,
        product_id: product.id,
        name: product.name,
        size_label: variant.size_label,
        barcode: variant.barcode,
        price_paise: product.selling_price_paise,
        tax_rate_bps: product.tax_rate_bps,
        image_url: product.image_url,
        qty: 1,
        max_available: maxLimit,
      });
    }
    renderCatalogGrid();
    renderBagDrawer();
    if (state.zoom.productId) renderZoomModal();
  }

  function updateCartQty(variantId, delta) {
    state.cart = state.cart
      .map(function (c) {
        if (c.variant_id === variantId) {
          c.qty = Math.min(c.qty + delta, c.max_available);
        }
        return c;
      })
      .filter(function (c) { return c.qty > 0; });
    renderCatalogGrid();
    renderBagDrawer();
    if (state.zoom.productId) renderZoomModal();
  }

  async function placeOrder(channel) {
    var nameEl = document.getElementById('bag-cust-name');
    var phoneEl = document.getElementById('bag-cust-phone');
    var locEl = document.getElementById('bag-cust-location');
    var name = (nameEl ? nameEl.value : '').trim();
    var phoneDigits = (phoneEl ? phoneEl.value : '').replace(/\D/g, '');
    var loc = (locEl ? locEl.value : '').trim();

    if (!name || phoneDigits.length < 10) {
      state.bagError = 'Please enter your name and 10-digit WhatsApp number.';
      renderBagDrawer();
      return;
    }
    if (!loc) {
      state.bagError = 'Please enter your area or delivery address.';
      renderBagDrawer();
      return;
    }

    localStorage.setItem('kl_customer_name', name);
    localStorage.setItem('kl_customer_phone', phoneDigits);
    localStorage.setItem('kl_customer_location', loc);

    state.bagError = '';
    state.submitting = true;
    renderBagDrawer();

    try {
      var res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phoneDigits,
          channel: channel,
          payment_method: channel === 'online_upi' ? 'upi' : 'tab_deferred',
          delivery_address: loc,
          customer_location: loc,
          items: state.cart.map(function (c) { return { variant_id: c.variant_id, qty: c.qty }; }),
        }),
      });
      var json = await res.json();
      if (!res.ok) {
        state.bagError = json.error || 'Could not place order.';
        state.submitting = false;
        renderBagDrawer();
        return;
      }

      var itemsSummary = state.cart.map(function (c) { return c.name + ' (Size ' + c.size_label + ', SKU ' + c.barcode + ') × ' + c.qty; }).join('\n• ');
      var storeName = (state.store && state.store.store_name) || 'Twist by Mudasir';
      state.submittedOrder = {
        id: json.transaction.id,
        totalPaise: json.transaction.total_paise,
        channel: channel,
        waMessage: [
          'Hi ' + storeName + '!',
          'Order Ref: ' + json.transaction.id,
          'Name: ' + name,
          'Location: ' + loc,
          'Payment: ' + (channel === 'online_upi' ? 'Paying via UPI' : 'Order on WhatsApp'),
          'Items:\n• ' + itemsSummary,
          'Total: ' + U.formatInr(json.transaction.total_paise),
        ].join('\n'),
      };
      state.cart = [];
      state.submitting = false;
      await loadCatalog();
      renderBagDrawer();
    } catch (_err) {
      state.bagError = 'Network error placing order.';
      state.submitting = false;
      renderBagDrawer();
    }
  }

  async function loadCatalog() {
    try {
      var res = await fetch('/api/catalog');
      if (!res.ok) throw new Error('Catalog unavailable');
      var data = await res.json();
      state.products = data.products || [];
      state.store = data.store || null;
      renderStoreHeaderAndHero();
      renderFilterBars();
      renderActiveFitSummary();
      renderCatalogGrid();
      updateBagCounts();
      if (!document.getElementById('size-guide-modal').classList.contains('hidden')) {
        renderSizeGuideModal();
      }
    } catch (_err) {
      var grid = document.getElementById('catalog-grid');
      if (grid) {
        grid.innerHTML =
          '<div class="col-span-full p-8 text-center rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-2">' +
            '<p class="text-sm font-medium text-stone-900 dark:text-stone-100">Could not load shop catalog</p>' +
            '<p class="text-xs text-stone-500 dark:text-zinc-400">If running locally in VS Code, start the shop server with <span class="font-mono-code">npm run dev</span> and open <span class="font-mono-code">http://localhost:3000</span>.</p>' +
          '</div>';
      }
    }
  }

  function findChartRow(size) {
    return SIZE_CHART_ROWS.find(function (r) { return r.size === size; }) || SIZE_CHART_ROWS[4];
  }

  function getMatchingProductsForSize(size, genderFilter) {
    return state.products.filter(function (p) {
      if (p.availability_status === 'not_available') return false;
      if (genderFilter && genderFilter !== 'all' && p.gender !== genderFilter) return false;
      return p.variants.some(function (v) {
        return v.size_label === size && v.is_available === 1 && v.available_qty > 0;
      });
    });
  }

  function renderActiveFitSummary() {
    var box = document.getElementById('active-fit-summary');
    var txt = document.getElementById('active-fit-summary-text');
    if (!box || !txt) return;
    if (state.sizeFilter === 'All Sizes') {
      U.toggleOverlay(box, false);
      return;
    }
    var row = findChartRow(state.sizeFilter);
    var count = filteredProducts().length;
    var spec = row.chest && row.waist
      ? 'Chest ' + row.chest + '" · Waist ' + row.waist + '" · ' + row.heightRange
      : row.weightRange;
    txt.textContent = 'Showing ' + count + ' ' + (count === 1 ? 'outfit' : 'outfits') + ' in Size ' + state.sizeFilter + ' · ' + spec;
    U.toggleOverlay(box, true);
  }

  function applyFitBump(baseSize, fit, ageGroup) {
    var orderedAdult = ['S', 'M', 'L', 'XL'];
    var orderedKids = ['2-3Y', '4-5Y', '6-7Y'];
    if (fit === 'relaxed') {
      var ai = orderedAdult.indexOf(baseSize);
      if (ai !== -1 && ai < orderedAdult.length - 1) return orderedAdult[ai + 1];
      var ki = orderedKids.indexOf(baseSize);
      if (ki !== -1 && ki < orderedKids.length - 1) return orderedKids[ki + 1];
    } else if (fit === 'slim') {
      if (ageGroup === 'teens' && baseSize === 'M') return 'S';
      var ai2 = orderedAdult.indexOf(baseSize);
      if (ai2 > 0) return orderedAdult[ai2 - 1];
    }
    return baseSize;
  }

  function syncSizeGuideInputsToDom() {
    var sg = state.sizeGuide;
    var ageEl = document.getElementById('size-age-select');
    var genEl = document.getElementById('size-gender-select');
    var fitEl = document.getElementById('size-fit-select');
    var hEl = document.getElementById('size-height-input');
    var wEl = document.getElementById('size-weight-input');
    var cEl = document.getElementById('size-chest-input');
    var waEl = document.getElementById('size-waist-input');
    if (ageEl) ageEl.value = sg.ageGroup;
    if (genEl) genEl.value = sg.gender;
    if (fitEl) fitEl.value = sg.fit;
    if (hEl) hEl.value = String(sg.height);
    if (wEl) wEl.value = String(sg.weight);
    if (cEl) cEl.value = String(sg.chest);
    if (waEl) waEl.value = String(sg.waist);
  }

  function updateRecommendedSize(source) {
    var sg = state.sizeGuide;
    var ageEl = document.getElementById('size-age-select');
    var genEl = document.getElementById('size-gender-select');
    var fitEl = document.getElementById('size-fit-select');
    var hEl = document.getElementById('size-height-input');
    var wEl = document.getElementById('size-weight-input');
    var cEl = document.getElementById('size-chest-input');
    var waEl = document.getElementById('size-waist-input');

    sg.ageGroup = ageEl ? ageEl.value : sg.ageGroup;
    sg.gender = genEl ? genEl.value : sg.gender;
    sg.fit = fitEl ? fitEl.value : sg.fit;
    sg.height = Math.max(70, Math.min(220, Number(hEl ? hEl.value : sg.height) || 170));
    sg.weight = Math.max(8, Math.min(160, Number(wEl ? wEl.value : sg.weight) || 65));
    sg.chest = Math.max(18, Math.min(54, Number(cEl ? cEl.value : sg.chest) || 40));
    sg.waist = Math.max(16, Math.min(48, Number(waEl ? waEl.value : sg.waist) || 32));

    var rec = sg.selectedSize || 'M';
    if (source === 'age') {
      var defaults = {
        toddler: '2-3Y',
        kids: '6-7Y',
        teens: 'S',
        adult: 'M',
        all: 'M',
      };
      rec = applyFitBump(defaults[sg.ageGroup] || 'M', sg.fit, sg.ageGroup);
      var defRow = findChartRow(rec);
      sg.height = defRow.defaultHeight;
      sg.weight = defRow.defaultWeight;
      if (defRow.chest) sg.chest = defRow.chest;
      if (defRow.waist) sg.waist = defRow.waist;
    } else if (source === 'body') {
      if (sg.ageGroup === 'toddler' || (sg.ageGroup === 'all' && sg.height < 100 && sg.weight < 15)) {
        rec = '2-3Y';
        if (sg.ageGroup === 'all') sg.ageGroup = 'toddler';
      } else if (sg.ageGroup === 'kids' || (sg.ageGroup === 'all' && sg.height < 140 && sg.weight < 36)) {
        rec = (sg.height < 115 && sg.weight < 20) ? '4-5Y' : '6-7Y';
        if (sg.ageGroup === 'all') sg.ageGroup = 'kids';
      } else {
        if (sg.height < 164 && sg.weight < 58) rec = 'S';
        else if (sg.height <= 175 && sg.weight <= 72) rec = 'M';
        else if (sg.height <= 183 && sg.weight <= 84) rec = 'L';
        else rec = 'XL';
      }
      rec = applyFitBump(rec, sg.fit, sg.ageGroup);
      var bodyRow = findChartRow(rec);
      if (bodyRow.chest) sg.chest = bodyRow.chest;
      if (bodyRow.waist) sg.waist = bodyRow.waist;
    } else if (source === 'chestwaist' || source === 'fit') {
      var targetChest = sg.chest + (sg.fit === 'relaxed' ? 1.5 : (sg.fit === 'slim' ? -1 : 0));
      var targetWaist = sg.waist + (sg.fit === 'relaxed' ? 1.5 : (sg.fit === 'slim' ? -1 : 0));
      var numericRows = SIZE_CHART_ROWS.filter(function (r) {
        if (!r.chest || !r.waist) return false;
        if (sg.ageGroup === 'toddler') return r.size === '2-3Y';
        if (sg.ageGroup === 'kids') return r.size === '4-5Y' || r.size === '6-7Y';
        if (sg.ageGroup === 'teens' || sg.ageGroup === 'adult') {
          return r.size === 'S' || r.size === 'M' || r.size === 'L' || r.size === 'XL';
        }
        return true;
      });
      if (source === 'chestwaist' && sg.chest <= 26 && sg.waist <= 24) {
        numericRows = SIZE_CHART_ROWS.filter(function (r) { return r.size === '2-3Y' || r.size === '4-5Y' || r.size === '6-7Y'; });
      }
      var bestRow = numericRows[0] || SIZE_CHART_ROWS[4];
      var bestScore = Infinity;
      numericRows.forEach(function (r) {
        var score = Math.abs(r.chest - targetChest) * 1.4 + Math.abs(r.waist - targetWaist);
        if (score < bestScore) {
          bestScore = score;
          bestRow = r;
        }
      });
      rec = bestRow.size;
      if (bestRow.ageGroup === 'toddler' || bestRow.ageGroup === 'kids') {
        sg.ageGroup = bestRow.ageGroup;
      } else if (sg.ageGroup === 'toddler' || sg.ageGroup === 'kids') {
        sg.ageGroup = bestRow.ageGroup;
      }
      sg.height = bestRow.defaultHeight;
      sg.weight = bestRow.defaultWeight;
    }

    sg.selectedSize = rec;
    syncSizeGuideInputsToDom();
    renderSizeGuideModal();
  }

  function selectChartRow(size) {
    var row = findChartRow(size);
    var sg = state.sizeGuide;
    sg.selectedSize = row.size;
    if (row.size !== 'One Size') {
      sg.ageGroup = row.ageGroup;
      sg.height = row.defaultHeight;
      sg.weight = row.defaultWeight;
      if (row.chest) sg.chest = row.chest;
      if (row.waist) sg.waist = row.waist;
    }
    syncSizeGuideInputsToDom();
    renderSizeGuideModal();
  }

  function renderSizeGuideModal() {
    var sg = state.sizeGuide;
    var activeRow = findChartRow(sg.selectedSize);
    var fitNames = { regular: 'Regular Tailored Fit', relaxed: 'Relaxed / Oversized Fit', slim: 'Slim / Fitted' };
    var ageNames = { all: 'All Ages', adult: 'Adult', teens: 'Teen', kids: 'Kids', toddler: 'Toddler' };

    var capEl = document.getElementById('recommended-fit-caption');
    if (capEl) {
      capEl.textContent = sg.selectedSize === 'One Size'
        ? 'Universal Carryall Fit · Fits all heights & builds'
        : (ageNames[sg.ageGroup] || 'Selected') + ' Fit · Chest ' + sg.chest + '" · Waist ' + sg.waist + '" · ' + (fitNames[sg.fit] || 'Regular Fit');
    }
    var outEl = document.getElementById('recommended-size-output');
    if (outEl) {
      outEl.textContent = sg.selectedSize === 'One Size' ? 'One Size (Universal)' : 'Size ' + sg.selectedSize;
    }

    var tbody = document.getElementById('size-chart-tbody');
    if (tbody) {
      tbody.innerHTML = SIZE_CHART_ROWS.map(function (row) {
        var isSel = row.size === sg.selectedSize;
        var count = getMatchingProductsForSize(row.size, sg.gender).length;
        return (
          '<tr data-chart-size="' + U.escapeHtml(row.size) + '" class="cursor-pointer transition-colors ' + (isSel
            ? 'bg-[#2F4F42]/12 dark:bg-[#9DC3B2]/15 text-stone-900 dark:text-stone-100 font-semibold'
            : 'hover:bg-[#F2EFE9]/70 dark:hover:bg-zinc-900/70') + '">' +
            '<td class="py-2.5 px-3 whitespace-nowrap">' +
              '<span class="inline-flex items-center gap-1.5">' +
                '<span class="w-2 h-2 rounded-full ' + (isSel ? 'bg-[#2F4F42] dark:bg-[#9DC3B2]' : 'bg-transparent border border-stone-300 dark:border-zinc-700') + '"></span>' +
                '<span>' + U.escapeHtml(row.size) + '</span>' +
              '</span>' +
            '</td>' +
            '<td class="py-2.5 px-3">' + (row.chest ? row.chest + '"' : 'All') + '</td>' +
            '<td class="py-2.5 px-3">' + (row.waist ? row.waist + '"' : 'All') + '</td>' +
            '<td class="py-2.5 px-3">' + U.escapeHtml(row.heightRange) + ' · ' + U.escapeHtml(row.weightRange) + '</td>' +
            '<td class="py-2.5 px-3">' + U.escapeHtml(row.ageLabel) + '</td>' +
            '<td class="py-2.5 px-3 text-right font-mono-code">' + count + '</td>' +
          '</tr>'
        );
      }).join('');
    }

    var matches = getMatchingProductsForSize(sg.selectedSize, sg.gender);
    var headEl = document.getElementById('size-matches-heading');
    var countEl = document.getElementById('size-matches-count');
    var gridEl = document.getElementById('size-matches-grid');
    var applyBtn = document.getElementById('apply-size-guide-btn');

    if (headEl) {
      headEl.textContent = 'Matching Outfits in ' + (sg.selectedSize === 'One Size' ? 'One Size' : 'Size ' + sg.selectedSize);
    }
    if (countEl) {
      countEl.textContent = matches.length + (matches.length === 1 ? ' outfit ready' : ' outfits ready');
    }
    if (applyBtn) {
      applyBtn.textContent = matches.length > 0
        ? 'Show ' + matches.length + ' Matching ' + (matches.length === 1 ? 'Outfit' : 'Outfits')
        : 'Show All Outfits';
    }

    if (gridEl) {
      if (matches.length === 0) {
        var allGenderCount = getMatchingProductsForSize(sg.selectedSize, 'all').length;
        gridEl.innerHTML =
          '<div class="col-span-full p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900/60 text-center space-y-2.5 text-xs">' +
            '<p class="text-stone-700 dark:text-zinc-300 font-medium">No outfits currently in stock for Size ' + U.escapeHtml(sg.selectedSize) + (sg.gender !== 'all' ? ' under ' + U.escapeHtml(sg.gender) : '') + '.</p>' +
            (sg.gender !== 'all' && allGenderCount > 0
              ? '<button type="button" id="size-show-all-genders-btn" class="px-3 py-1.5 rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 font-medium cursor-pointer">Show ' + allGenderCount + ' Outfits Across All Genders</button>'
              : '<p class="text-stone-500 dark:text-zinc-400">Select another size row above or adjust Chest / Waist measurements.</p>') +
          '</div>';
      } else {
        gridEl.innerHTML = matches.map(function (p) {
          var vMatch = p.variants.find(function (v) { return v.size_label === sg.selectedSize && v.is_available === 1 && v.available_qty > 0; }) || p.variants[0];
          var img = getDisplayedImageUrl(p, 'product');
          var cartEntry = vMatch ? state.cart.find(function (c) { return c.variant_id === vMatch.id; }) : null;
          var maxAllowed = vMatch ? ((p.max_qty_per_order && p.max_qty_per_order > 0) ? Math.min(vMatch.available_qty, p.max_qty_per_order) : vMatch.available_qty) : 0;

          var actionHtml = cartEntry && vMatch
            ? '<div class="inline-flex items-center rounded-md border border-[#2F4F42] dark:border-[#9DC3B2] overflow-hidden">' +
                '<button type="button" data-cart-dec="' + U.escapeHtml(vMatch.id) + '" class="px-2 py-1 text-xs font-semibold text-[#2F4F42] dark:text-[#9DC3B2] cursor-pointer">-</button>' +
                '<span class="px-2 text-xs font-semibold tabular-nums">' + cartEntry.qty + '</span>' +
                '<button type="button" data-cart-inc="' + U.escapeHtml(vMatch.id) + '" ' + (cartEntry.qty >= maxAllowed ? 'disabled' : '') + ' class="px-2 py-1 text-xs font-semibold text-[#2F4F42] dark:text-[#9DC3B2] disabled:opacity-40 cursor-pointer">+</button>' +
              '</div>'
            : '<button type="button" data-add-prod="' + U.escapeHtml(p.id) + '" data-add-var="' + U.escapeHtml(vMatch ? vMatch.id : '') + '" class="px-2.5 py-1 text-[11px] font-medium rounded-md bg-[#2F4F42] text-white hover:bg-[#253F35] dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Add Size ' + U.escapeHtml(sg.selectedSize) + '</button>';

          return (
            '<div class="flex gap-3 p-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900/60 items-center">' +
              '<div class="w-16 h-16 rounded-lg bg-[#121316] overflow-hidden shrink-0">' +
                (img
                  ? '<img src="' + U.escapeHtml(img) + '" alt="' + U.escapeHtml(p.name) + '" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'" class="w-full h-full object-cover" />'
                  : '') +
              '</div>' +
              '<div class="flex-1 min-w-0 space-y-1">' +
                '<p class="text-[10px] uppercase tracking-wider text-stone-500 dark:text-zinc-400">' + U.escapeHtml(p.gender) + ' · ' + U.escapeHtml(p.age_group) + ' · ' + U.escapeHtml(p.category) + '</p>' +
                '<p class="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">' + U.escapeHtml(p.name) + '</p>' +
                '<div class="flex items-center justify-between gap-2 text-xs tabular-nums">' +
                  '<span class="font-semibold text-stone-900 dark:text-stone-100">' + U.formatInr(p.selling_price_paise) + '</span>' +
                  '<span class="text-[11px] text-stone-500 dark:text-zinc-400 font-mono-code">' + (vMatch ? vMatch.available_qty : 0) + ' left</span>' +
                '</div>' +
                '<div class="flex items-center gap-1.5 pt-1">' +
                  '<button type="button" data-size-zoom="' + U.escapeHtml(p.id) + '" class="px-2 py-1 text-[11px] font-medium rounded-md border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 cursor-pointer">3D View</button>' +
                  actionHtml +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }
  }

  function applySizeGuideToStorefront() {
    var sg = state.sizeGuide;
    var matches = getMatchingProductsForSize(sg.selectedSize, sg.gender);
    if (matches.length === 0 && sg.gender !== 'all') {
      sg.gender = 'all';
      matches = getMatchingProductsForSize(sg.selectedSize, 'all');
    }

    if (matches.length === 0) {
      state.sizeFilter = 'All Sizes';
      state.genderFilter = 'all';
      state.ageFilter = 'all';
    } else {
      state.sizeFilter = sg.selectedSize;
      state.genderFilter = sg.gender !== 'all' ? sg.gender : 'all';
      state.ageFilter = 'all';
      state.categoryFilter = 'All';
      matches.forEach(function (p) {
        var v = p.variants.find(function (vr) { return vr.size_label === sg.selectedSize; });
        if (v) state.selectedVariants[p.id] = v.id;
      });
    }

    closeSizeGuide();
    renderFilterBars();
    renderActiveFitSummary();
    renderCatalogGrid();
    var targetEl = document.getElementById('active-fit-summary') || document.getElementById('catalog-grid');
    if (targetEl && typeof targetEl.scrollIntoView === 'function') {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function resetSizeGuide() {
    state.sizeGuide = {
      ageGroup: 'adult',
      gender: 'all',
      fit: 'regular',
      height: 170,
      weight: 65,
      chest: 40,
      waist: 32,
      selectedSize: 'M',
    };
    syncSizeGuideInputsToDom();
    renderSizeGuideModal();
  }

  function closeBagDrawer() {
    state.submittedOrder = null;
    U.toggleOverlay(document.getElementById('bag-drawer-overlay'), false);
  }

  function closeSizeGuide() {
    U.toggleOverlay(document.getElementById('size-guide-modal'), false);
  }

  // 3D Card Tilt & Glare on catalog cards
  var catalogGridEl = document.getElementById('catalog-grid');
  if (catalogGridEl) {
    catalogGridEl.addEventListener('pointermove', function (e) {
      var raw = e.target;
      if (!(raw instanceof Element)) return;
      var stage = raw.closest('.product-3d-stage');
      if (!stage) return;
      var surface = stage.querySelector('.product-3d-surface');
      if (!surface) return;
      var rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (e.clientX - rect.left) / rect.width;
      var ny = (e.clientY - rect.top) / rect.height;
      var rotY = (nx - 0.5) * 14;
      var rotX = (0.5 - ny) * 12;
      surface.style.transform = 'rotateX(' + rotX.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg) scale3d(1.03, 1.03, 1.03)';
      stage.style.setProperty('--glare-x', (nx * 100).toFixed(1) + '%');
      stage.style.setProperty('--glare-y', (ny * 100).toFixed(1) + '%');
    });

    catalogGridEl.addEventListener('pointerout', function (e) {
      var raw = e.target;
      if (!(raw instanceof Element)) return;
      var stage = raw.closest('.product-3d-stage');
      if (!stage) return;
      if (e.relatedTarget instanceof Node && stage.contains(e.relatedTarget)) return;
      var surface = stage.querySelector('.product-3d-surface');
      if (surface) surface.style.transform = '';
    });
  }

  // 3D Zoom Modal Stage interactions (Tilt, Wheel Zoom, Click Zoom, Drag-to-Pan)
  var zoomViewport = document.getElementById('zoom-stage-viewport');
  if (zoomViewport) {
    zoomViewport.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      state.zoom.dragging = true;
      state.zoom.dragMoved = false;
      state.zoom.dragStartX = e.clientX;
      state.zoom.dragStartY = e.clientY;
      state.zoom.startPanX = state.zoom.panX;
      state.zoom.startPanY = state.zoom.panY;
      try { zoomViewport.setPointerCapture(e.pointerId); } catch (_err) {}
      applyZoomStageTransform();
    });

    zoomViewport.addEventListener('pointermove', function (e) {
      var rect = zoomViewport.getBoundingClientRect();
      if (rect.width && rect.height) {
        var nx = (e.clientX - rect.left) / rect.width;
        var ny = (e.clientY - rect.top) / rect.height;
        zoomViewport.style.setProperty('--glare-x', (nx * 100).toFixed(1) + '%');
        zoomViewport.style.setProperty('--glare-y', (ny * 100).toFixed(1) + '%');
        if (!state.zoom.dragging && state.zoom.tilt3d) {
          var tiltFactor = state.zoom.scale > 1.2 ? 6 : 14;
          state.zoom.tiltY = (nx - 0.5) * tiltFactor;
          state.zoom.tiltX = (0.5 - ny) * tiltFactor;
        }
      }
      if (state.zoom.dragging) {
        var dx = e.clientX - state.zoom.dragStartX;
        var dy = e.clientY - state.zoom.dragStartY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) state.zoom.dragMoved = true;
        if (state.zoom.scale > 1.02) {
          var maxPan = (state.zoom.scale - 1) * 180;
          state.zoom.panX = Math.max(-maxPan, Math.min(maxPan, state.zoom.startPanX + dx));
          state.zoom.panY = Math.max(-maxPan, Math.min(maxPan, state.zoom.startPanY + dy));
        }
      }
      applyZoomStageTransform();
    });

    var endDrag = function (e) {
      if (!state.zoom.dragging) return;
      var wasClick = !state.zoom.dragMoved;
      state.zoom.dragging = false;
      try { zoomViewport.releasePointerCapture(e.pointerId); } catch (_err) {}
      if (wasClick) {
        if (state.zoom.scale < 1.5) setZoomScale(2.0);
        else setZoomScale(1.0);
      } else {
        applyZoomStageTransform();
      }
    };
    zoomViewport.addEventListener('pointerup', endDrag);
    zoomViewport.addEventListener('pointercancel', endDrag);
    zoomViewport.addEventListener('pointerleave', function () {
      if (!state.zoom.dragging) {
        state.zoom.tiltX = 0;
        state.zoom.tiltY = 0;
        applyZoomStageTransform();
      }
    });

    zoomViewport.addEventListener('wheel', function (e) {
      e.preventDefault();
      var step = e.deltaY < 0 ? 0.2 : -0.2;
      setZoomScale(state.zoom.scale + step);
    }, { passive: false });
  }

  document.addEventListener('click', function (e) {
    var rawTarget = e.target;
    if (!(rawTarget instanceof Element)) return;
    var t = rawTarget.closest('button, a, tr[data-chart-size], [data-open-zoom]') || rawTarget;

    var chartSize = t.getAttribute('data-chart-size');
    if (chartSize) {
      selectChartRow(chartSize);
      return;
    }

    var sizeZoomProd = t.getAttribute('data-size-zoom');
    if (sizeZoomProd) {
      var prod = state.products.find(function (p) { return p.id === sizeZoomProd; });
      if (prod) {
        var v = prod.variants.find(function (vr) { return vr.size_label === state.sizeGuide.selectedSize; });
        if (v) state.selectedVariants[prod.id] = v.id;
      }
      closeSizeGuide();
      openZoomModal(sizeZoomProd);
      return;
    }

    if (t.id === 'size-show-all-genders-btn') {
      state.sizeGuide.gender = 'all';
      syncSizeGuideInputsToDom();
      renderSizeGuideModal();
      return;
    }

    var cardViewProd = t.getAttribute('data-card-view');
    var cardViewMode = t.getAttribute('data-view-mode');
    if (cardViewProd && cardViewMode) {
      e.stopPropagation();
      state.cardViewMode[cardViewProd] = cardViewMode;
      renderCatalogGrid();
      return;
    }

    var wishId = t.getAttribute('data-wish');
    if (wishId) {
      e.stopPropagation();
      var idx = state.wishlistIds.indexOf(wishId);
      if (idx === -1) state.wishlistIds.push(wishId);
      else state.wishlistIds.splice(idx, 1);
      renderCatalogGrid();
      return;
    }

    var openZoomId = t.getAttribute('data-open-zoom');
    if (openZoomId) {
      openZoomModal(openZoomId);
      return;
    }

    var zoomThumb = t.getAttribute('data-zoom-thumb');
    if (zoomThumb) {
      state.zoom.mode = zoomThumb;
      renderZoomModal();
      return;
    }

    var zoomPickVar = t.getAttribute('data-zoom-pick-var');
    if (zoomPickVar && state.zoom.productId) {
      state.selectedVariants[state.zoom.productId] = zoomPickVar;
      renderCatalogGrid();
      renderZoomModal();
      return;
    }

    if (t.id === 'zoom-mode-product-btn') { state.zoom.mode = 'product'; renderZoomModal(); return; }
    if (t.id === 'zoom-mode-model-btn') { state.zoom.mode = 'model'; renderZoomModal(); return; }
    if (t.id === 'zoom-3d-toggle-btn') { state.zoom.tilt3d = !state.zoom.tilt3d; renderZoomModal(); return; }
    if (t.id === 'zoom-in-btn') { setZoomScale(state.zoom.scale + 0.25); return; }
    if (t.id === 'zoom-out-btn') { setZoomScale(state.zoom.scale - 0.25); return; }
    if (t.id === 'zoom-reset-btn') {
      state.zoom.tiltX = 0;
      state.zoom.tiltY = 0;
      setZoomScale(1.0);
      return;
    }
    if (t.id === 'close-zoom-modal-btn' || t.id === 'close-zoom-modal-desktop-btn') {
      closeZoomModal();
      return;
    }
    if (t.id === 'zoom-open-bag-btn') {
      closeZoomModal();
      renderBagDrawer();
      U.toggleOverlay(document.getElementById('bag-drawer-overlay'), true);
      return;
    }

    var navGender = t.getAttribute('data-nav-gender') || t.getAttribute('data-gf');
    if (navGender) {
      state.genderFilter = navGender;
      renderFilterBars();
      renderActiveFitSummary();
      renderCatalogGrid();
      return;
    }
    var af = t.getAttribute('data-af');
    if (af) { state.ageFilter = af; renderFilterBars(); renderActiveFitSummary(); renderCatalogGrid(); return; }
    var sf = t.getAttribute('data-sf');
    if (sf) { state.sizeFilter = sf; renderFilterBars(); renderActiveFitSummary(); renderCatalogGrid(); return; }
    var cf = t.getAttribute('data-cf');
    if (cf) { state.categoryFilter = cf; renderFilterBars(); renderActiveFitSummary(); renderCatalogGrid(); return; }

    var pickVar = t.getAttribute('data-pick-var');
    var pickProd = t.getAttribute('data-pick-prod');
    if (pickVar && pickProd) {
      state.selectedVariants[pickProd] = pickVar;
      renderCatalogGrid();
      return;
    }

    var addProd = t.getAttribute('data-add-prod');
    var addVar = t.getAttribute('data-add-var');
    if (addProd && addVar) {
      addToCart(addProd, addVar);
      if (!document.getElementById('size-guide-modal').classList.contains('hidden')) {
        renderSizeGuideModal();
      }
      return;
    }

    var incVar = t.getAttribute('data-cart-inc');
    if (incVar) {
      updateCartQty(incVar, 1);
      if (!document.getElementById('size-guide-modal').classList.contains('hidden')) {
        renderSizeGuideModal();
      }
      return;
    }
    var decVar = t.getAttribute('data-cart-dec');
    if (decVar) {
      updateCartQty(decVar, -1);
      if (!document.getElementById('size-guide-modal').classList.contains('hidden')) {
        renderSizeGuideModal();
      }
      return;
    }

    if (t.id === 'place-wa-order-btn') { placeOrder('whatsapp_tab'); return; }
    if (t.id === 'place-upi-order-btn') { placeOrder('online_upi'); return; }
    if (t.id === 'continue-browsing-btn' || t.id === 'empty-close-bag-btn' || t.id === 'close-bag-btn') {
      closeBagDrawer();
      return;
    }
  });

  var zoomSlider = document.getElementById('zoom-range-slider');
  if (zoomSlider) {
    zoomSlider.addEventListener('input', function (e) {
      setZoomScale(Number(e.target.value) / 100);
    });
  }

  var zoomModalOverlay = document.getElementById('product-zoom-modal');
  if (zoomModalOverlay) {
    zoomModalOverlay.addEventListener('click', function (e) {
      if (e.target === e.currentTarget) closeZoomModal();
    });
  }

  var bagOverlay = document.getElementById('bag-drawer-overlay');
  if (bagOverlay) {
    bagOverlay.addEventListener('click', function (e) {
      if (e.target === e.currentTarget) closeBagDrawer();
    });
  }
  var sizeModalOverlay = document.getElementById('size-guide-modal');
  if (sizeModalOverlay) {
    sizeModalOverlay.addEventListener('click', function (e) {
      if (e.target === e.currentTarget) closeSizeGuide();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeBagDrawer(); closeSizeGuide(); closeZoomModal(); }
  });

  var themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) themeBtn.addEventListener('click', U.toggleTheme);
  var openBagBtn = document.getElementById('open-bag-btn');
  if (openBagBtn) {
    openBagBtn.addEventListener('click', function () {
      renderBagDrawer();
      U.toggleOverlay(document.getElementById('bag-drawer-overlay'), true);
    });
  }
  var openSizeBtn = document.getElementById('open-size-guide-btn');
  if (openSizeBtn) {
    openSizeBtn.addEventListener('click', function () {
      syncSizeGuideInputsToDom();
      renderSizeGuideModal();
      U.toggleOverlay(document.getElementById('size-guide-modal'), true);
    });
  }
  var closeSizeBtn = document.getElementById('close-size-guide-btn');
  if (closeSizeBtn) closeSizeBtn.addEventListener('click', closeSizeGuide);

  var sizeAgeSel = document.getElementById('size-age-select');
  if (sizeAgeSel) sizeAgeSel.addEventListener('change', function () { updateRecommendedSize('age'); });
  var sizeGenSel = document.getElementById('size-gender-select');
  if (sizeGenSel) sizeGenSel.addEventListener('change', function () { updateRecommendedSize('gender'); });
  var sizeFitSel = document.getElementById('size-fit-select');
  if (sizeFitSel) sizeFitSel.addEventListener('change', function () { updateRecommendedSize('fit'); });
  var sizeHIn = document.getElementById('size-height-input');
  if (sizeHIn) sizeHIn.addEventListener('input', function () { updateRecommendedSize('body'); });
  var sizeWIn = document.getElementById('size-weight-input');
  if (sizeWIn) sizeWIn.addEventListener('input', function () { updateRecommendedSize('body'); });
  var sizeCIn = document.getElementById('size-chest-input');
  if (sizeCIn) sizeCIn.addEventListener('input', function () { updateRecommendedSize('chestwaist'); });
  var sizeWaIn = document.getElementById('size-waist-input');
  if (sizeWaIn) sizeWaIn.addEventListener('input', function () { updateRecommendedSize('chestwaist'); });

  var applySizeBtn = document.getElementById('apply-size-guide-btn');
  if (applySizeBtn) applySizeBtn.addEventListener('click', applySizeGuideToStorefront);
  var resetSizeBtn = document.getElementById('reset-size-guide-btn');
  if (resetSizeBtn) resetSizeBtn.addEventListener('click', resetSizeGuide);

  var clearSummaryBtn = document.getElementById('clear-size-summary-btn');
  if (clearSummaryBtn) {
    clearSummaryBtn.addEventListener('click', function () {
      state.sizeFilter = 'All Sizes';
      renderFilterBars();
      renderActiveFitSummary();
      renderCatalogGrid();
    });
  }

  var searchInput = document.getElementById('catalog-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', function (e) {
      state.searchQuery = e.target.value || '';
      renderActiveFitSummary();
      renderCatalogGrid();
    });
  }
  var resetFiltersBtn = document.getElementById('reset-filters-btn');
  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', function () {
      state.genderFilter = 'all';
      state.ageFilter = 'all';
      state.sizeFilter = 'All Sizes';
      state.categoryFilter = 'All';
      state.searchQuery = '';
      if (searchInput) searchInput.value = '';
      renderFilterBars();
      renderActiveFitSummary();
      renderCatalogGrid();
    });
  }

  U.applySavedTheme();
  loadCatalog();
})();
