/* ============================================================================
 *  TWIST BY MUDASIR — OWNER PORTAL PLAIN JAVASCRIPT
 *  Handles Owner Login, Orders & 24h Refund Receipts, WhatsApp Chat,
 *  Easy Catalog & Shop Editor (with Auto Gender/Age Studio Photos), and Billing.
 * ============================================================================ */

(function () {
  var U = window.ShopUtils;

  var GALLERY_PHOTOS = [
    { label: 'Twist: Black Two-Way Zip Hoodie', url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM__1__3d037d41.jpeg' },
    { label: 'Twist: Slate Clasp Utility Hoodie', url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM__2__31b55fb0.jpeg' },
    { label: 'Twist: Forest Emerald Sweatshirt', url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM__1__1e4209eb.jpeg' },
    { label: 'Twist: Obsidian Brush Sweatshirt', url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM_0f82cd3f.jpeg' },
    { label: 'Twist: Emerald Zip Studio Hoodie', url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM_d7dc676f.jpeg' },
    { label: 'AI Model · Women Emerald Sweatshirt', url: '/src/assets/images/model_women_hoodie_1797087514825.jpg' },
    { label: 'AI Model · Women Handloom Kurti', url: '/src/assets/images/model_women_kurti_1797087514038.jpg' },
    { label: 'AI Model · Men Linen Studio', url: '/src/assets/images/model_men_linen_1797087515727.jpg' },
    { label: 'AI Model · Teens Unisex Zip Hoodie', url: '/src/assets/images/model_teens_streetwear_1797087514908.jpg' },
    { label: 'AI Model · Kids Girl Muslin Set', url: '/src/assets/images/model_kids_girl_1797087516736.jpg' },
    { label: 'AI Model · Kids Boy Forest Fleece', url: '/src/assets/images/model_kids_boy_1797087515784.jpg' },
    { label: 'Homepage Lookbook', url: '/src/assets/images/boutique_hero_lookbook_1796885465776.jpg' },
    { label: 'Linen Shirt', url: '/src/assets/images/product_linen_shirt_1796885465635.jpg' },
    { label: 'Graphic Tee', url: '/src/assets/images/product_graphic_tee_1796885467688.jpg' },
    { label: 'Summer Kurti', url: '/src/assets/images/product_summer_kurti_1796885467925.jpg' },
    { label: 'Denim & Trousers', url: '/src/assets/images/product_denim_trousers_1796885467533.jpg' },
    { label: 'Kids Co-ord Set', url: '/src/assets/images/product_kids_coord_1796885469078.jpg' },
  ];

  function pickAutoStudioImages(gender, ageGroup, category) {
    var g = String(gender || 'women').toLowerCase();
    var a = String(ageGroup || 'adult').toLowerCase();
    var c = String(category || '').toLowerCase();

    if (a === 'toddler' || a === 'kids' || g === 'girls' || g === 'boys') {
      if (g === 'girls') {
        return {
          image_url: '/src/assets/images/product_kids_coord_1796885469078.jpg',
          model_image_url: '/src/assets/images/model_kids_girl_1797087516736.jpg',
        };
      }
      if (c.indexOf('hoodie') !== -1 || c.indexOf('sweat') !== -1) {
        return {
          image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM__1__1e4209eb.jpeg',
          model_image_url: '/src/assets/images/model_kids_boy_1797087515784.jpg',
        };
      }
      return {
        image_url: '/src/assets/images/product_kids_coord_1796885469078.jpg',
        model_image_url: '/src/assets/images/model_kids_boy_1797087515784.jpg',
      };
    }

    if (c.indexOf('zip') !== -1 || c.indexOf('hoodie') !== -1) {
      if (g === 'men') {
        return {
          image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM_d7dc676f.jpeg',
          model_image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM__2__31b55fb0.jpeg',
        };
      }
      if (g === 'women') {
        return {
          image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM__1__1e4209eb.jpeg',
          model_image_url: '/src/assets/images/model_women_hoodie_1797087514825.jpg',
        };
      }
      return {
        image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM__1__3d037d41.jpeg',
        model_image_url: '/src/assets/images/model_teens_streetwear_1797087514908.jpg',
      };
    }

    if (c.indexOf('sweat') !== -1 || c.indexOf('crew') !== -1) {
      if (g === 'women') {
        return {
          image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM__1__1e4209eb.jpeg',
          model_image_url: '/src/assets/images/model_women_hoodie_1797087514825.jpg',
        };
      }
      return {
        image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM_0f82cd3f.jpeg',
        model_image_url: '/src/assets/images/model_teens_streetwear_1797087514908.jpg',
      };
    }

    if (a === 'teens' || g === 'unisex' || c.indexOf('tee') !== -1) {
      return {
        image_url: '/src/assets/images/product_graphic_tee_1796885467688.jpg',
        model_image_url: '/src/assets/images/model_teens_streetwear_1797087514908.jpg',
      };
    }

    if (g === 'men') {
      if (c.indexOf('denim') !== -1 || c.indexOf('trouser') !== -1 || c.indexOf('pant') !== -1) {
        return {
          image_url: '/src/assets/images/product_denim_trousers_1796885467533.jpg',
          model_image_url: '/src/assets/images/model_men_linen_1797087515727.jpg',
        };
      }
      return {
        image_url: '/src/assets/images/product_linen_shirt_1796885465635.jpg',
        model_image_url: '/src/assets/images/model_men_linen_1797087515727.jpg',
      };
    }

    if (c.indexOf('trouser') !== -1 || c.indexOf('denim') !== -1) {
      return {
        image_url: '/src/assets/images/product_denim_trousers_1796885467533.jpg',
        model_image_url: '/src/assets/images/model_women_kurti_1797087514038.jpg',
      };
    }
    return {
      image_url: '/src/assets/images/product_summer_kurti_1796885467925.jpg',
      model_image_url: '/src/assets/images/model_women_kurti_1797087514038.jpg',
    };
  }

  var defaultAutoAdd = pickAutoStudioImages('women', 'adult', 'Summer Kurtis');

  var state = {
    token: sessionStorage.getItem('kl_owner_token') || '',
    tab: 'orders',
    store: null,
    products: [],
    orders: [],
    customers: [],
    waMessages: [],

    // Orders tab state
    orderFilter: 'all',
    ordersError: '',
    refundDraftId: null,
    cancelDraftId: null,
    activeReceipt: null,
    receiptCopyTab: 'customer',
    receiptCopied: false,

    // WhatsApp tab state
    selectedPhone: '',
    waSending: false,

    // Catalog editor state
    catalogSearch: '',
    catalogSection: 'all',
    showAddForm: false,
    addPhotoAuto: true,
    addPhotoUrl: defaultAutoAdd.image_url,
    addModelPhotoUrl: defaultAutoAdd.model_image_url,
    addForm: {
      name: '',
      price: '',
      gender: 'women',
      age_group: 'adult',
      category: 'Summer Kurtis',
      fabric: 'Pure Breathable Cotton',
      sizes: 'S, M, L, XL',
      stock: '5',
      avail: 'available',
      limit: '',
    },
    heroPictureDraft: '',
    editingOutfitId: null,
    editOutfitPhotoDraft: {},
    editOutfitModelDraft: {},
    confirmDeleteId: null,
    savedNotice: '',
    catalogError: '',

    // POS tab state
    posLines: [],
    posPhone: '919820114455',
    posName: 'Ananya Deshmukh',
    posCustomer: null,
    posLedger: [],
    posRedeemPts: 0,
    posPaymentMethod: 'upi',
    posOfflineMode: false,
    posPendingSync: 0,
    posLastReceipt: null,
    posError: '',
  };

  function apiFetch(url, opts) {
    opts = opts || {};
    var headers = Object.assign({}, opts.headers || {});
    if (state.token) headers.Authorization = 'Bearer ' + state.token;
    if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    return fetch(url, Object.assign({}, opts, { headers: headers }));
  }

  function flashNotice(msg) {
    state.savedNotice = msg;
    state.catalogError = '';
    renderDashboard();
    setTimeout(function () {
      if (state.savedNotice === msg) {
        state.savedNotice = '';
        renderDashboard();
      }
    }, 2600);
  }

  function readResizedPhoto(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maxSide = 900;
        var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        var canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        var ctx = canvas.getContext('2d');
        if (!ctx) { cb(String(reader.result || '')); return; }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        cb(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { cb(String(reader.result || '')); };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  function updateHeaderState(isLoggedIn) {
    var deskNav = document.getElementById('owner-desktop-nav');
    var mobNav = document.getElementById('owner-mobile-nav');
    var logoutBtn = document.getElementById('owner-logout-btn');
    var storeTop = document.getElementById('owner-top-store-link');
    var loginView = document.getElementById('owner-login-view');
    var dashView = document.getElementById('owner-dashboard-view');

    if (isLoggedIn) {
      deskNav.classList.remove('hidden');
      deskNav.classList.add('md:flex');
      mobNav.classList.remove('hidden');
      mobNav.classList.add('flex');
      U.toggleInlineFlex(logoutBtn, true);
      storeTop.classList.add('hidden');
      loginView.classList.add('hidden');
      dashView.classList.remove('hidden');
    } else {
      deskNav.classList.add('hidden');
      deskNav.classList.remove('md:flex');
      mobNav.classList.add('hidden');
      mobNav.classList.remove('flex');
      U.toggleInlineFlex(logoutBtn, false);
      storeTop.classList.remove('hidden');
      loginView.classList.remove('hidden');
      dashView.classList.add('hidden');
    }

    document.querySelectorAll('.owner-tab-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-owner-tab') === state.tab;
      btn.className = 'owner-tab-btn py-1 whitespace-nowrap shrink-0 cursor-pointer ' + (active
        ? 'text-stone-900 dark:text-stone-100 underline underline-offset-8 decoration-2 decoration-[#2F4F42] dark:decoration-[#9DC3B2]'
        : 'hover:text-stone-900 dark:hover:text-stone-100');
    });

    document.querySelectorAll('.owner-tab-mobile').forEach(function (btn) {
      var active = btn.getAttribute('data-owner-tab') === state.tab;
      btn.className = 'owner-tab-mobile px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ' + (active
        ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-stone-100 shadow-xs'
        : 'text-stone-600 dark:text-zinc-400');
    });

    if (state.store && state.store.store_name) {
      var ownerBrandText = document.getElementById('owner-brand-text');
      if (ownerBrandText) ownerBrandText.textContent = state.store.store_name;
    }
  }

  async function refreshAllData() {
    if (!state.token) return;
    var catRes = await fetch('/api/catalog');
    if (catRes.ok) {
      var catData = await catRes.json();
      state.products = catData.products || [];
      if (catData.store) {
        state.store = catData.store;
        if (!state.heroPictureDraft) state.heroPictureDraft = catData.store.hero_picture || GALLERY_PHOTOS[0].url;
      }
    }

    var dashRes = await apiFetch('/api/owner/dashboard');
    if (dashRes.status === 401) {
      sessionStorage.removeItem('kl_owner_token');
      state.token = '';
      updateHeaderState(false);
      return;
    }
    if (dashRes.ok) {
      var dash = await dashRes.json();
      state.orders = dash.orders || [];
      state.customers = dash.customers || [];
      state.waMessages = dash.whatsapp_messages || [];
      if (dash.store) {
        state.store = dash.store;
        state.heroPictureDraft = dash.store.hero_picture || GALLERY_PHOTOS[0].url;
      }
      if (!state.selectedPhone && state.customers.length > 0) {
        state.selectedPhone = state.customers[0].whatsapp_phone;
      }
    }
    updateHeaderState(true);
    renderDashboard();
  }

  // ==========================================================================
  // TAB 1: ORDERS & REFUND RECEIPTS
  // ==========================================================================
  function renderOrdersTab() {
    var filtered = state.orders.filter(function (ord) {
      if (state.orderFilter === 'unpaid') return ord.payment_status !== 'paid_verified' && ord.payment_status !== 'refunded';
      if (state.orderFilter === 'active_delivery') return ord.delivery_status !== 'delivered' && ord.delivery_status !== 'undeliverable' && ord.owner_approval !== 'cancelled';
      if (state.orderFilter === 'refunds') return Boolean(ord.refund_receipt) || ord.delivery_status === 'undeliverable' || ord.owner_approval === 'cancelled';
      return true;
    });

    var filters = [
      { id: 'all', label: 'All (' + state.orders.length + ')' },
      { id: 'unpaid', label: 'Payment Pending' },
      { id: 'active_delivery', label: 'In Delivery' },
      { id: 'refunds', label: 'Undeliverable / Refunds' },
    ];

    var cardsHtml = filtered.length === 0
      ? '<div class="p-10 text-center rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] text-sm text-stone-500">No orders match this view.</div>'
      : filtered.map(function (ord) {
        var custName = (ord.customer && ord.customer.full_name) || 'Walk-in Guest';
        var custPhone = (ord.customer && ord.customer.whatsapp_phone) || '';
        var payText = ord.payment_status === 'paid_verified' ? 'Payment Confirmed'
          : ord.payment_status === 'paid_claimed' ? 'Customer Sent Payment'
          : ord.payment_status === 'refund_initiated' ? 'Refund in 24 Hours'
          : ord.payment_status === 'refunded' ? 'Refund Completed' : 'Payment Pending';
        var channelText = ord.channel === 'in_store_pos' ? 'In-Store Counter'
          : ord.channel === 'online_upi' ? 'Online UPI Order'
          : ord.channel === 'local_delivery' ? 'Local Delivery' : 'WhatsApp Order';
        var hasReceipt = Boolean(ord.refund_receipt);
        var isDelivered = ord.delivery_status === 'delivered';

        var itemsHtml = (ord.items || []).map(function (it) {
          return '<div class="flex items-center justify-between gap-2 py-1 border-b border-stone-100 dark:border-zinc-800/70 last:border-none">' +
            '<span>' + U.escapeHtml(it.product_title_snapshot) + ' (' + U.escapeHtml(it.size_snapshot) + ') × ' + it.qty + '</span>' +
            '<span class="font-mono-code text-[11px] text-stone-500">' + U.escapeHtml(it.barcode_snapshot) + ' · ' + U.formatInr(it.line_total_paise) + '</span>' +
          '</div>';
        }).join('');

        var actionHtml = '';
        if (hasReceipt && ord.refund_receipt) {
          actionHtml += '<button type="button" data-open-receipt="' + U.escapeHtml(ord.id) + '" class="px-3 py-1.5 text-xs font-medium rounded-md bg-[#8A5659] text-white hover:bg-[#744649] cursor-pointer">View Dual Refund Receipt (' + U.escapeHtml(ord.refund_receipt.receipt_number) + ')</button>';
        } else if (!isDelivered) {
          actionHtml += '<button type="button" data-toggle-undeliv="' + U.escapeHtml(ord.id) + '" class="px-3 py-1.5 text-xs font-medium rounded-md border border-[#8A5659]/40 text-[#8A5659] dark:text-[#D9A7AA] hover:bg-[#8A5659]/10 cursor-pointer">Delivery Not Possible · 24h Refund</button>';
          if (ord.delivery_status === 'preparing') {
            actionHtml += ' <button type="button" data-toggle-cancel="' + U.escapeHtml(ord.id) + '" class="px-3 py-1.5 text-xs font-medium rounded-md border border-stone-300 dark:border-zinc-700 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer">Verify Receipt &amp; Cancel Order</button>';
          }
        } else {
          actionHtml += '<span class="text-[11px] text-stone-500">Product handed over (delivered)</span>';
        }

        var defaultReason = 'Delivery is not possible in ' + (ord.customer_location || ord.delivery_address || 'your location') + '. Product has not been handed over; full payment will be refunded within 24 hours.';

        return (
          '<div class="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] p-5 space-y-4">' +
            '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100 dark:border-zinc-800">' +
              '<div>' +
                '<div class="flex flex-wrap items-center gap-2 text-sm">' +
                  '<span class="font-mono-code font-semibold">' + U.escapeHtml(ord.id) + '</span><span>·</span>' +
                  '<span class="font-medium">' + U.escapeHtml(custName) + '</span>' +
                  (custPhone ? '<span>·</span><span class="font-mono-code text-xs text-stone-500">' + U.escapeHtml(custPhone) + '</span>' : '') +
                '</div>' +
                '<p class="text-xs text-stone-500">' + new Date(ord.created_at).toLocaleString() + ' · ' + U.escapeHtml(channelText) + '</p>' +
              '</div>' +
              '<div class="text-right">' +
                '<p class="text-lg font-semibold tabular-nums">' + U.formatInr(ord.total_paise) + '</p>' +
                '<p class="text-xs text-stone-500">' + U.escapeHtml(payText) + (ord.upi_txn_ref ? ' (' + U.escapeHtml(ord.upi_txn_ref) + ')' : '') + ((ord.is_public_hidden || ord.owner_approval === 'cancelled') ? ' · Removed from Customer View' : '') + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5">' +
              '<div class="lg:col-span-5 space-y-2">' +
                '<p class="text-xs font-semibold">Ordered Products</p>' +
                '<div class="space-y-1.5 text-xs">' + itemsHtml + '</div>' +
                '<p class="pt-2 text-xs text-stone-600 dark:text-zinc-400"><strong>Location: </strong>' + U.escapeHtml(ord.customer_location || ord.delivery_address || 'In-store pickup') + '</p>' +
              '</div>' +
              '<div class="lg:col-span-7 space-y-3 bg-[#FBF9F6] dark:bg-zinc-900/60 p-4 rounded-lg border border-stone-200/70 dark:border-zinc-800">' +
                '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
                  '<label class="space-y-1 text-xs"><span class="font-medium text-stone-600 dark:text-zinc-400">Payment Status</span>' +
                    '<select data-ord-pay="' + U.escapeHtml(ord.id) + '" ' + (hasReceipt ? 'disabled' : '') + ' class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 disabled:opacity-60">' +
                      '<option value="unpaid" ' + (ord.payment_status === 'unpaid' ? 'selected' : '') + '>Unpaid / Pending</option>' +
                      '<option value="paid_claimed" ' + (ord.payment_status === 'paid_claimed' ? 'selected' : '') + '>UPI Claimed by Customer</option>' +
                      '<option value="paid_verified" ' + (ord.payment_status === 'paid_verified' ? 'selected' : '') + '>Paid &amp; Verified</option>' +
                      '<option value="refund_initiated" ' + (ord.payment_status === 'refund_initiated' ? 'selected' : '') + '>Refund Initiated (24h)</option>' +
                      '<option value="refunded" ' + (ord.payment_status === 'refunded' ? 'selected' : '') + '>Refunded</option>' +
                    '</select></label>' +
                  '<label class="space-y-1 text-xs"><span class="font-medium text-stone-600 dark:text-zinc-400">Delivery Stage</span>' +
                    '<select data-ord-deliv="' + U.escapeHtml(ord.id) + '" ' + (hasReceipt ? 'disabled' : '') + ' class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 disabled:opacity-60">' +
                      '<option value="preparing" ' + (ord.delivery_status === 'preparing' ? 'selected' : '') + '>Preparing / Packing</option>' +
                      '<option value="dispatched" ' + (ord.delivery_status === 'dispatched' ? 'selected' : '') + '>Dispatched from Boutique</option>' +
                      '<option value="out_for_delivery" ' + (ord.delivery_status === 'out_for_delivery' ? 'selected' : '') + '>Out for Delivery</option>' +
                      '<option value="delivered" ' + (ord.delivery_status === 'delivered' ? 'selected' : '') + '>Delivered (Handed Over)</option>' +
                      '<option value="undeliverable" ' + (ord.delivery_status === 'undeliverable' ? 'selected' : '') + '>Undeliverable in Location</option>' +
                    '</select></label>' +
                '</div>' +
                (!hasReceipt
                  ? '<div class="flex flex-col sm:flex-row gap-2"><input type="text" id="eta-input-' + U.escapeHtml(ord.id) + '" value="' + U.escapeHtml(ord.delivery_eta || '') + '" placeholder="Delivery location update & ETA..." class="flex-1 px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900" />' +
                    '<button type="button" data-save-eta="' + U.escapeHtml(ord.id) + '" class="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 whitespace-nowrap cursor-pointer">Save &amp; Send WhatsApp ETA</button></div>'
                  : '') +
                '<div class="flex flex-wrap items-center justify-between gap-2 pt-1">' +
                  '<div class="flex flex-wrap items-center gap-2">' +
                    (ord.payment_status !== 'paid_verified' && !hasReceipt ? '<button type="button" data-mark-paid="' + U.escapeHtml(ord.id) + '" class="text-xs font-medium text-[#2F4F42] dark:text-[#9DC3B2] hover:underline cursor-pointer mr-2">Mark Paid</button>' : '') +
                    actionHtml +
                  '</div>' +
                  (custPhone ? '<button type="button" data-open-chat="' + U.escapeHtml(custPhone) + '" class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-stone-300 dark:border-zinc-700 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer">' + U.icons.whatsapp + '<span>WhatsApp Chat</span></button>' : '') +
                '</div>' +
                (state.cancelDraftId === ord.id && !hasReceipt
                  ? '<div class="mt-2 p-3.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 space-y-2.5">' +
                      '<p class="text-xs font-semibold">Cancel Order &amp; Issue Refund (Before Dispatch)</p>' +
                      '<p class="text-[11px] text-stone-600 dark:text-zinc-400">Confirm you checked the customer payment receipt on WhatsApp. This hides the order from public view, puts items back in stock, and creates a dual refund receipt.</p>' +
                      '<input type="text" id="cancel-ref-' + U.escapeHtml(ord.id) + '" value="' + U.escapeHtml(ord.upi_txn_ref || '') + '" placeholder="Payment Receipt Number (optional)" class="w-full px-3 py-2 text-xs font-mono-code rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" />' +
                      '<div class="flex justify-end gap-2"><button type="button" data-toggle-cancel="' + U.escapeHtml(ord.id) + '" class="px-3 py-1.5 text-xs cursor-pointer">Close</button>' +
                      '<button type="button" data-confirm-cancel="' + U.escapeHtml(ord.id) + '" class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Confirm Cancellation &amp; Refund Receipt</button></div>' +
                    '</div>'
                  : '') +
                (state.refundDraftId === ord.id && !hasReceipt
                  ? '<div class="mt-2 p-3.5 rounded-lg border border-[#8A5659]/40 bg-white dark:bg-zinc-950 space-y-2.5">' +
                      '<p class="text-xs font-semibold">Forward Undeliverable Notice &amp; Issue 24-Hour Refund Receipt</p>' +
                      '<textarea rows="2" id="undeliv-reason-' + U.escapeHtml(ord.id) + '" class="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900">' + U.escapeHtml(defaultReason) + '</textarea>' +
                      '<div class="flex justify-end gap-2"><button type="button" data-toggle-undeliv="' + U.escapeHtml(ord.id) + '" class="px-3 py-1.5 text-xs cursor-pointer">Cancel</button>' +
                      '<button type="button" data-confirm-undeliv="' + U.escapeHtml(ord.id) + '" class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#8A5659] text-white hover:bg-[#744649] cursor-pointer">Confirm &amp; Generate Dual Receipt</button></div>' +
                    '</div>'
                  : '') +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

    return (
      '<div class="space-y-8">' +
        '<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-zinc-800 pb-6">' +
          '<div class="space-y-1.5">' +
            '<p class="text-xs font-medium tracking-wider uppercase text-[#2F4F42] dark:text-[#9DC3B2]">Shop Owner Desk · Customer Orders</p>' +
            '<h1 class="font-display text-3xl sm:text-4xl font-semibold">Customer Orders &amp; Delivery</h1>' +
            '<p class="text-sm text-stone-600 dark:text-zinc-400">Confirm payments, update delivery times for each area, chat on WhatsApp, or send a 24-hour refund receipt if delivery is not possible.</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F2EFE9] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 shrink-0">' +
            filters.map(function (f) {
              var active = state.orderFilter === f.id;
              return '<button type="button" data-ord-filter="' + f.id + '" class="px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ' + (active ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-stone-100 shadow-sm' : 'text-stone-600 dark:text-zinc-400') + '">' + U.escapeHtml(f.label) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        (state.ordersError ? '<div class="p-3.5 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">' + U.escapeHtml(state.ordersError) + '</div>' : '') +
        '<div class="space-y-4">' + cardsHtml + '</div>' +
      '</div>'
    );
  }

  // ==========================================================================
  // TAB 2: WHATSAPP CUSTOMER CHAT
  // ==========================================================================
  function renderWhatsappTab() {
    var activeCust = state.customers.find(function (c) { return c.whatsapp_phone === state.selectedPhone; }) || state.customers[0] || null;
    var custOrders = activeCust ? state.orders.filter(function (o) { return o.customer_id === activeCust.id; }) : [];
    var latestOrder = custOrders[0] || null;

    var thread = !activeCust ? state.waMessages : state.waMessages.filter(function (m) {
      return m.customer_phone === activeCust.whatsapp_phone || m.sender_phone === activeCust.whatsapp_phone || (latestOrder && m.related_txn_id === latestOrder.id);
    });

    var itemsList = (latestOrder && latestOrder.items) ? latestOrder.items.map(function (i) { return i.product_title_snapshot + ' (' + i.size_snapshot + ')'; }).join(', ') : 'your selected outfit';
    var location = (latestOrder && (latestOrder.customer_location || latestOrder.delivery_address)) || 'your location';

    var templates = activeCust ? [
      { label: 'Send Product & Stock Details', text: 'Hi ' + activeCust.full_name + ', regarding ' + itemsList + ': it is freshly steamed and ready in stock! Total order value is ' + (latestOrder ? U.formatInr(latestOrder.total_paise) : 'confirmed') + '.' },
      { label: 'Share Delivery Location & ETA', text: 'Hi ' + activeCust.full_name + ', your order ' + (latestOrder ? latestOrder.id : '') + ' (' + itemsList + ') is out for delivery toward ' + location + '. Expected arrival: ' + ((latestOrder && latestOrder.delivery_eta) || 'within 40 minutes') + '.' },
      { label: 'Confirm Payment Received', text: 'Thank you ' + activeCust.full_name + '! We received your payment for ' + (latestOrder ? latestOrder.id : 'your order') + '. Dispatching to ' + location + ' shortly.' },
    ] : [];
    if (activeCust && latestOrder && latestOrder.delivery_status !== 'delivered') {
      templates.push({
        label: 'Location Undeliverable (24h Refund)',
        text: 'Dear ' + activeCust.full_name + ', regarding ' + latestOrder.id + ' (' + itemsList + '): delivery is currently not possible in your location (' + location + '). As the product has not been handed over, your payment of ' + U.formatInr(latestOrder.total_paise) + ' will be refunded within 24 hours.',
      });
    }

    var custListHtml = state.customers.map(function (cust) {
      var ord = state.orders.find(function (o) { return o.customer_id === cust.id; });
      var selected = activeCust && activeCust.id === cust.id;
      return '<button type="button" data-select-chat-cust="' + U.escapeHtml(cust.whatsapp_phone) + '" class="w-full text-left p-3.5 cursor-pointer ' + (selected ? 'bg-[#F2EFE9] dark:bg-zinc-900' : 'hover:bg-stone-50 dark:hover:bg-zinc-900/50') + '">' +
        '<p class="text-sm font-semibold">' + U.escapeHtml(cust.full_name) + '</p>' +
        '<p class="text-xs font-mono-code text-stone-500">' + U.escapeHtml(cust.whatsapp_phone) + '</p>' +
        (ord ? '<p class="text-[11px] text-[#2F4F42] dark:text-[#9DC3B2] mt-1 truncate">' + U.escapeHtml(ord.id) + ' · ' + U.escapeHtml(ord.delivery_status.replace(/_/g, ' ')) + '</p>' : '') +
      '</button>';
    }).join('');

    var threadHtml = thread.length === 0
      ? '<p class="text-xs text-center text-stone-500 py-10">No messages with this customer yet.</p>'
      : thread.map(function (msg) {
        var out = msg.direction === 'outbound';
        return '<div class="flex flex-col ' + (out ? 'items-end' : 'items-start') + '">' +
          '<div class="max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed border ' + (out ? 'bg-[#2F4F42] dark:bg-[#9DC3B2] border-transparent text-white dark:text-zinc-950' : 'bg-white dark:bg-[#141716] border-stone-200 dark:border-zinc-800') + '">' +
            '<p class="whitespace-pre-line">' + U.escapeHtml(msg.body_text) + '</p>' +
            '<p class="mt-1 text-[10px] opacity-75 font-mono-code">' + new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</p>' +
          '</div></div>';
      }).join('');

    var prodListHtml = state.products.map(function (p) {
      return '<button type="button" data-insert-prod="' + U.escapeHtml(p.id) + '" class="w-full text-left p-2.5 rounded-lg border border-stone-200 dark:border-zinc-800 hover:border-[#2F4F42] text-xs cursor-pointer">' +
        '<div class="flex justify-between font-medium"><span>' + U.escapeHtml(p.name) + '</span><span class="tabular-nums">' + U.formatInr(p.selling_price_paise) + '</span></div>' +
        '<p class="text-[11px] text-stone-500">' + U.escapeHtml(p.gender) + ' · ' + U.escapeHtml(p.age_group) + '</p>' +
      '</button>';
    }).join('');

    return (
      '<div class="space-y-8">' +
        '<div class="space-y-1.5 border-b border-stone-200 dark:border-zinc-800 pb-6">' +
          '<p class="text-xs font-medium tracking-wider uppercase text-[#2F4F42] dark:text-[#9DC3B2]">Owner Desk · Direct WhatsApp Customer Chat</p>' +
          '<h1 class="font-display text-3xl sm:text-4xl font-semibold">Chat with Customers on WhatsApp</h1>' +
          '<p class="text-sm text-stone-600 dark:text-zinc-400">Handle customer questions, insert product details with one click, and share exact delivery location updates and arrival times.</p>' +
        '</div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">' +
          '<div class="lg:col-span-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] overflow-hidden">' +
            '<div class="px-4 py-3 border-b border-stone-200 dark:border-zinc-800 bg-[#F2EFE9] dark:bg-zinc-900"><h2 class="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-zinc-400">Customers (' + state.customers.length + ')</h2></div>' +
            '<div class="divide-y divide-stone-100 dark:divide-zinc-800">' + custListHtml + '</div>' +
          '</div>' +
          '<div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] overflow-hidden flex flex-col">' +
            '<div class="px-4 py-3 border-b border-stone-200 dark:border-zinc-800 bg-[#F2EFE9] dark:bg-zinc-900 flex items-center justify-between gap-2">' +
              '<div><p class="text-sm font-semibold">' + U.escapeHtml((activeCust && activeCust.full_name) || 'Customer Chat') + '</p><p class="text-xs font-mono-code text-stone-500">' + U.escapeHtml((activeCust && activeCust.whatsapp_phone) || '') + '</p></div>' +
              (activeCust ? '<a href="https://wa.me/' + U.escapeHtml(activeCust.whatsapp_phone) + '" target="_blank" rel="noreferrer" class="px-2.5 py-1.5 text-xs font-medium rounded-md border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">Open WhatsApp</a>' : '') +
            '</div>' +
            '<div class="p-4 space-y-3 h-[360px] overflow-y-auto bg-[#FBF9F6] dark:bg-[#0B0C0D]">' + threadHtml + '</div>' +
            '<div class="px-4 py-2.5 border-t border-stone-200 dark:border-zinc-800 bg-[#F2EFE9]/50 dark:bg-zinc-900/50 flex flex-wrap gap-1.5">' +
              templates.map(function (tpl) {
                return '<button type="button" data-wa-tpl="' + U.escapeHtml(tpl.text) + '" class="px-2.5 py-1 text-[11px] font-medium rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer">' + U.escapeHtml(tpl.label) + '</button>';
              }).join('') +
            '</div>' +
            '<form id="wa-send-form" class="p-3 border-t border-stone-200 dark:border-zinc-800 flex items-center gap-2">' +
              '<input type="text" id="wa-chat-input" placeholder="Write WhatsApp update on product, location, or ETA..." class="flex-1 px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" />' +
              '<button type="submit" ' + (state.waSending ? 'disabled' : '') + ' class="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 disabled:opacity-50 cursor-pointer">' + (state.waSending ? 'Sending...' : 'Send') + '</button>' +
            '</form>' +
          '</div>' +
          '<div class="lg:col-span-4 space-y-5">' +
            (latestOrder ? '<div class="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-3 text-xs"><div class="flex justify-between font-semibold text-sm"><span>Order ' + U.escapeHtml(latestOrder.id) + '</span><span>' + U.formatInr(latestOrder.total_paise) + '</span></div><p><strong>Location:</strong> ' + U.escapeHtml(location) + '</p><p><strong>ETA:</strong> ' + U.escapeHtml(latestOrder.delivery_eta || 'Not set yet') + '</p></div>' : '') +
            '<div class="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-3">' +
              '<h3 class="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-zinc-400">Insert Product Details into Chat</h3>' +
              '<div class="space-y-2 max-h-[240px] overflow-y-auto">' + prodListHtml + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  // ==========================================================================
  // TAB 3: EASY SHOP EDITOR (SEARCH PARAGRAPHS, PICTURES, PRICES + ADD/DELETE)
  // ==========================================================================
  function renderCatalogTab() {
    var s = state.store || {};
    var q = state.catalogSearch.trim().toLowerCase();

    var showHomepage = !q || ('homepage banner hero paragraph picture photo ' + (s.store_name || '') + ' ' + (s.status_note || '') + ' ' + (s.banner_note || '') + ' ' + (s.hero_tagline || '') + ' ' + (s.hero_headline || '') + ' ' + (s.hero_paragraph || '') + ' ' + (s.upi_id || '') + ' ' + (s.admin_phone || '')).toLowerCase().indexOf(q) !== -1;

    var prods = !q ? state.products : state.products.filter(function (p) {
      var rs = String(Math.round(p.selling_price_paise / 100));
      var hay = [p.name, p.category, p.fabric, p.fit, p.gender, rs, '₹' + rs, p.availability_status || 'available'].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var prodCardsHtml = prods.map(function (p) {
      var rs = String(Math.round(p.selling_price_paise / 100));
      var st = p.availability_status || 'available';
      var isEd = state.editingOutfitId === p.id || state.catalogSection === 'paragraphs' || state.catalogSection === 'pictures';
      var edPhoto = String(state.editOutfitPhotoDraft[p.id] !== undefined ? state.editOutfitPhotoDraft[p.id] : (p.image_url || ''));
      var edModel = String(state.editOutfitModelDraft[p.id] !== undefined ? state.editOutfitModelDraft[p.id] : (p.model_image_url || ''));
      var safeImg = U.safeUrl(p.image_url);
      var safeEdImg = U.safeUrl(edPhoto);
      var safeEdModel = U.safeUrl(edModel);

      var sizesHtml = p.variants.map(function (v) {
        var active = v.is_available === 1 && v.stock_on_hand > 0;
        return '<div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900 text-xs">' +
          '<button type="button" data-var-toggle="' + U.escapeHtml(v.id) + '" data-var-avail="' + (v.is_available === 1 ? '1' : '0') + '" class="font-medium cursor-pointer ' + (active ? 'text-[#2F4F42] dark:text-[#9DC3B2]' : 'text-stone-400 line-through') + '">' + U.escapeHtml(v.size_label) + '</button>' +
          '<button type="button" data-var-dec="' + U.escapeHtml(v.id) + '" data-var-qty="' + v.stock_on_hand + '" class="px-1 text-stone-500 cursor-pointer">-</button>' +
          '<span class="tabular-nums font-mono-code text-[11px]">' + v.stock_on_hand + '</span>' +
          '<button type="button" data-var-inc="' + U.escapeHtml(v.id) + '" data-var-qty="' + v.stock_on_hand + '" class="px-1 text-stone-500 cursor-pointer">+</button>' +
        '</div>';
      }).join('');

      return (
        '<div class="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-4">' +
          '<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">' +
            '<div class="flex items-center gap-4 min-w-0">' +
              '<div class="w-16 h-16 rounded-lg bg-[#F2EFE9] dark:bg-zinc-900 overflow-hidden shrink-0">' + (safeImg ? '<img src="' + U.escapeHtml(safeImg) + '" alt="" class="w-full h-full object-cover" />' : '') + '</div>' +
              '<div class="min-w-0 space-y-1">' +
                '<h3 class="text-base font-semibold truncate">' + U.escapeHtml(p.name) + '</h3>' +
                '<p class="text-xs text-stone-500">' + U.escapeHtml(p.fabric) + ' · ' + U.escapeHtml(p.fit) + '</p>' +
                '<p class="text-xs text-stone-500">' + U.escapeHtml(p.gender) + ' · ' + U.escapeHtml(p.category) + ' · Price Rate: <strong class="text-stone-900 dark:text-stone-100 tabular-nums">' + U.formatInr(p.selling_price_paise) + '</strong></p>' +
              '</div>' +
            '</div>' +
            '<div class="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">' +
              '<div class="flex items-center gap-1.5">' +
                '<span class="text-xs text-stone-500">₹</span>' +
                '<input type="number" id="price-in-' + U.escapeHtml(p.id) + '" value="' + rs + '" class="w-24 px-2.5 py-1.5 text-xs font-mono-code tabular-nums rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" />' +
                '<button type="button" data-save-price="' + U.escapeHtml(p.id) + '" class="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer">Update Price</button>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-2">' + sizesHtml +
                (state.catalogSection === 'all' || state.catalogSection === 'prices' ? '<button type="button" data-toggle-edit-prod="' + U.escapeHtml(p.id) + '" class="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 cursor-pointer">' + (state.editingOutfitId === p.id ? 'Close Edit' : 'Edit Text / Photo') + '</button>' : '') +
                (state.confirmDeleteId === p.id
                  ? '<span class="inline-flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/30 text-xs"><span class="text-red-700 dark:text-red-300 font-medium">Delete?</span><button type="button" data-confirm-del="' + U.escapeHtml(p.id) + '" class="px-2 py-0.5 rounded bg-red-600 text-white cursor-pointer">Yes</button><button type="button" data-cancel-del="1" class="px-1.5 py-0.5 cursor-pointer">No</button></span>'
                  : '<button type="button" data-ask-del="' + U.escapeHtml(p.id) + '" class="px-2.5 py-1.5 rounded-lg text-xs text-stone-500 hover:text-red-600 border border-stone-200 dark:border-zinc-800 cursor-pointer">Delete</button>') +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="pt-3 border-t border-stone-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="text-stone-500 mr-1">Website Status:</span>' +
              [{ id: 'available', label: 'Available' }, { id: 'limited', label: 'Limited Stock' }, { id: 'not_available', label: 'Not Available' }].map(function (opt) {
                var act = st === opt.id;
                var cls = act ? (opt.id === 'not_available' ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-stone-100 dark:text-zinc-950' : opt.id === 'limited' ? 'bg-[#8A5659] text-white border-[#8A5659]' : 'bg-[#2F4F42] text-white border-[#2F4F42] dark:bg-[#9DC3B2] dark:text-zinc-950') : 'bg-[#FBF9F6] dark:bg-zinc-900 text-stone-600 dark:text-zinc-400 border-stone-200 dark:border-zinc-800';
                return '<button type="button" data-set-avail="' + U.escapeHtml(p.id) + '" data-avail-val="' + opt.id + '" class="px-2.5 py-1 rounded-md border font-medium cursor-pointer ' + cls + '">' + opt.label + '</button>';
              }).join('') +
            '</div>' +
            '<div class="flex items-center gap-2">' +
              '<span class="text-stone-500">Customer Limit (Max Qty):</span>' +
              '<input type="number" min="0" id="limit-in-' + U.escapeHtml(p.id) + '" value="' + (p.max_qty_per_order ? p.max_qty_per_order : '') + '" placeholder="No limit" class="w-20 px-2 py-1 rounded-md border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900 text-center tabular-nums" />' +
              '<button type="button" data-save-limit="' + U.escapeHtml(p.id) + '" data-cur-avail="' + st + '" class="px-2.5 py-1 rounded-md border border-stone-300 dark:border-zinc-700 font-medium cursor-pointer">Save Limit</button>' +
            '</div>' +
          '</div>' +

          (isEd
            ? '<div class="pt-4 border-t border-stone-100 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">' +
                (state.catalogSection !== 'pictures'
                  ? '<div class="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">' +
                      '<label class="space-y-1"><span>Outfit Name</span><input type="text" id="ed-name-' + U.escapeHtml(p.id) + '" value="' + U.escapeHtml(p.name) + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                      '<label class="space-y-1"><span>Category</span><input type="text" id="ed-cat-' + U.escapeHtml(p.id) + '" value="' + U.escapeHtml(p.category) + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                      '<label class="space-y-1 sm:col-span-2"><span>Description Paragraph (Fabric &amp; Details)</span><input type="text" id="ed-fabric-' + U.escapeHtml(p.id) + '" value="' + U.escapeHtml(p.fabric) + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                      '<label class="space-y-1"><span>Fit Note</span><input type="text" id="ed-fit-' + U.escapeHtml(p.id) + '" value="' + U.escapeHtml(p.fit) + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                      '<label class="space-y-1"><span>Price Rate (₹)</span><input type="number" id="ed-price-' + U.escapeHtml(p.id) + '" value="' + rs + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                    '</div>'
                  : '') +
                (state.catalogSection !== 'paragraphs'
                  ? '<div class="' + (state.catalogSection === 'pictures' ? 'md:col-span-12' : 'md:col-span-5') + ' space-y-2.5">' +
                      '<span class="block">Garment Photo (Upload or Choose)</span>' +
                      '<div class="flex flex-wrap items-center gap-2">' +
                        (safeEdImg ? '<img src="' + U.escapeHtml(safeEdImg) + '" alt="Preview" referrerpolicy="no-referrer" class="w-10 h-10 rounded-lg object-cover border border-stone-200 shrink-0" />' : '') +
                        '<label class="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-[#FBF9F6] dark:bg-zinc-900 cursor-pointer">Upload Photo<input type="file" accept="image/*" data-upload-prod="' + U.escapeHtml(p.id) + '" class="hidden" /></label>' +
                        '<select data-gallery-prod="' + U.escapeHtml(p.id) + '" class="flex-1 min-w-[140px] px-2.5 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900">' +
                          GALLERY_PHOTOS.map(function (g) { return '<option value="' + U.escapeHtml(g.url) + '" ' + (edPhoto === g.url ? 'selected' : '') + '>Gallery: ' + U.escapeHtml(g.label) + '</option>'; }).join('') +
                        '</select>' +
                      '</div>' +
                      '<input type="text" data-ed-img-input="' + U.escapeHtml(p.id) + '" id="ed-img-' + U.escapeHtml(p.id) + '" value="' + U.escapeHtml(edPhoto.indexOf('data:') === 0 ? 'Uploaded photo ready to save' : edPhoto) + '" placeholder="Or paste garment photo URL..." class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" />' +
                      '<span class="block pt-1">AI Model Display Photo</span>' +
                      '<div class="flex flex-wrap items-center gap-2">' +
                        (safeEdModel ? '<img src="' + U.escapeHtml(safeEdModel) + '" alt="AI Model" referrerpolicy="no-referrer" class="w-10 h-10 rounded-lg object-cover object-top border border-stone-200 shrink-0" />' : '') +
                        '<select data-model-gallery-prod="' + U.escapeHtml(p.id) + '" class="flex-1 min-w-[140px] px-2.5 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900">' +
                          GALLERY_PHOTOS.map(function (g) { return '<option value="' + U.escapeHtml(g.url) + '" ' + (edModel === g.url ? 'selected' : '') + '>Model: ' + U.escapeHtml(g.label) + '</option>'; }).join('') +
                        '</select>' +
                        '<button type="button" data-auto-model-prod="' + U.escapeHtml(p.id) + '" class="px-2.5 py-2 rounded-lg border border-[#2F4F42]/40 text-[#2F4F42] dark:text-[#9DC3B2] font-medium cursor-pointer">Auto-Match</button>' +
                      '</div>' +
                    '</div>'
                  : '') +
                '<div class="md:col-span-12 flex justify-end"><button type="button" data-save-details="' + U.escapeHtml(p.id) + '" class="px-4 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Save Changes for ' + U.escapeHtml(p.name) + '</button></div>' +
              '</div>'
            : '') +
        '</div>'
      );
    }).join('');

    return (
      '<div class="space-y-8">' +
        '<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-zinc-800 pb-6">' +
          '<div class="space-y-1.5">' +
            '<p class="text-xs font-medium tracking-wider uppercase text-[#2F4F42] dark:text-[#9DC3B2]">Easy Shop Editor · No Coding Needed</p>' +
            '<h1 class="font-display text-3xl sm:text-4xl font-semibold">Search &amp; Edit Paragraphs, Pictures &amp; Prices</h1>' +
            '<p class="text-sm text-stone-600 dark:text-zinc-400">Type any word, photo, or price below to jump right to what you want to change—no coding required.</p>' +
          '</div>' +
          '<div class="flex items-center gap-2 shrink-0">' +
            (state.savedNotice ? '<div class="px-3.5 py-2 rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 text-xs font-medium">' + U.escapeHtml(state.savedNotice) + '</div>' : '') +
            '<button type="button" id="toggle-add-outfit-btn" class="px-4 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">' + (state.showAddForm ? 'Close Form' : 'Add New Outfit') + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#F2EFE9]/70 dark:bg-[#121416] space-y-3">' +
          '<input type="text" id="owner-catalog-search" value="' + U.escapeHtml(state.catalogSearch) + '" placeholder="Search any paragraph word, outfit name, or price rate (e.g. linen, 1499, kurti, banner)..." class="w-full px-4 py-2.5 text-sm rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900" />' +
          '<div class="flex flex-wrap items-center gap-2 text-xs"><span class="text-stone-500 mr-1">Jump to edit:</span>' +
            [{ id: 'all', label: 'Everything' }, { id: 'paragraphs', label: 'Paragraphs & Text' }, { id: 'pictures', label: 'Pictures & Photos' }, { id: 'prices', label: 'Price Rates & Stock' }].map(function (t) {
              var act = state.catalogSection === t.id;
              return '<button type="button" data-cat-sec="' + t.id + '" class="px-3 py-1.5 rounded-md border font-medium cursor-pointer ' + (act ? 'bg-[#2F4F42] text-white border-[#2F4F42] dark:bg-[#9DC3B2] dark:text-zinc-950' : 'bg-white dark:bg-zinc-900 border-stone-200 dark:border-zinc-800') + '">' + t.label + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        (state.catalogError ? '<div class="p-3.5 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">' + U.escapeHtml(state.catalogError) + '</div>' : '') +

        (state.showAddForm
          ? '<form id="add-outfit-form" class="p-5 rounded-xl border border-[#2F4F42]/30 bg-white dark:bg-[#121416] space-y-4">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<h2 class="text-sm font-semibold">Add a New Clothing Item to Your Storefront</h2>' +
                '<button type="button" id="auto-match-add-photo-btn" class="px-3 py-1 text-[11px] font-medium rounded-md border border-[#2F4F42]/40 ' + (state.addPhotoAuto ? 'bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950' : 'text-[#2F4F42] dark:text-[#9DC3B2]') + ' cursor-pointer">' + (state.addPhotoAuto ? 'Auto-Match Studio Photo: ON' : 'Enable Auto-Match Photo') + '</button>' +
              '</div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">' +
                '<label class="space-y-1"><span>Outfit Name</span><input type="text" id="new-prod-name" required value="' + U.escapeHtml(state.addForm.name) + '" placeholder="e.g. Floral Cotton Kurta" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                '<label class="space-y-1"><span>Price Rate (in ₹)</span><input type="number" id="new-prod-price" required min="1" value="' + U.escapeHtml(state.addForm.price) + '" placeholder="1299" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                '<label class="space-y-1"><span>Gender</span><select id="new-prod-gender" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900">' +
                  '<option value="women" ' + (state.addForm.gender === 'women' ? 'selected' : '') + '>Women</option>' +
                  '<option value="men" ' + (state.addForm.gender === 'men' ? 'selected' : '') + '>Men</option>' +
                  '<option value="girls" ' + (state.addForm.gender === 'girls' ? 'selected' : '') + '>Kids · Girl</option>' +
                  '<option value="boys" ' + (state.addForm.gender === 'boys' ? 'selected' : '') + '>Kids · Boy</option>' +
                  '<option value="unisex" ' + (state.addForm.gender === 'unisex' ? 'selected' : '') + '>Unisex</option>' +
                '</select></label>' +
                '<label class="space-y-1"><span>Age Group</span><select id="new-prod-age" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900">' +
                  '<option value="adult" ' + (state.addForm.age_group === 'adult' ? 'selected' : '') + '>Adults (18+)</option>' +
                  '<option value="teens" ' + (state.addForm.age_group === 'teens' ? 'selected' : '') + '>Teens (13-17y)</option>' +
                  '<option value="kids" ' + (state.addForm.age_group === 'kids' ? 'selected' : '') + '>Kids (5-12y)</option>' +
                  '<option value="toddler" ' + (state.addForm.age_group === 'toddler' ? 'selected' : '') + '>Toddlers (0-4y)</option>' +
                '</select></label>' +
                '<label class="space-y-1"><span>Category</span><input type="text" id="new-prod-cat" value="' + U.escapeHtml(state.addForm.category) + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                '<label class="space-y-1"><span>Description Paragraph</span><input type="text" id="new-prod-fabric" value="' + U.escapeHtml(state.addForm.fabric) + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                '<label class="space-y-1"><span>Sizes (comma separated)</span><input type="text" id="new-prod-sizes" value="' + U.escapeHtml(state.addForm.sizes) + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                '<label class="space-y-1"><span>Stock per Size</span><input type="number" id="new-prod-stock" value="' + U.escapeHtml(state.addForm.stock) + '" min="0" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                '<label class="space-y-1"><span>Product Availability</span><select id="new-prod-avail" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900">' +
                  '<option value="available" ' + (state.addForm.avail === 'available' ? 'selected' : '') + '>Available</option>' +
                  '<option value="limited" ' + (state.addForm.avail === 'limited' ? 'selected' : '') + '>Limited Stock</option>' +
                  '<option value="not_available" ' + (state.addForm.avail === 'not_available' ? 'selected' : '') + '>Not Available</option>' +
                '</select></label>' +
                '<label class="space-y-1"><span>Max Limit per Customer</span><input type="number" id="new-prod-limit" min="1" value="' + U.escapeHtml(state.addForm.limit) + '" placeholder="No limit (or e.g. 2)" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
              '</div>' +
              '<div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">' +
                '<div class="flex flex-wrap items-center gap-2.5 p-3 rounded-lg bg-[#FBF9F6] dark:bg-zinc-900/60 border border-stone-200 dark:border-zinc-800">' +
                  '<img id="new-prod-preview-img" src="' + U.escapeHtml(U.safeUrl(state.addPhotoUrl)) + '" alt="Garment Preview" referrerpolicy="no-referrer" class="w-12 h-12 rounded-lg object-cover border border-stone-200 shrink-0" />' +
                  '<div class="flex-1 min-w-[160px] space-y-1.5">' +
                    '<p class="font-medium text-stone-700 dark:text-zinc-300">Garment Studio Photo</p>' +
                    '<div class="flex flex-wrap items-center gap-2">' +
                      '<label class="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer">Upload<input type="file" accept="image/*" id="new-prod-upload" class="hidden" /></label>' +
                      '<select id="new-prod-gallery" class="flex-1 px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">' +
                        GALLERY_PHOTOS.map(function (g) { return '<option value="' + U.escapeHtml(g.url) + '" ' + (state.addPhotoUrl === g.url ? 'selected' : '') + '>' + U.escapeHtml(g.label) + '</option>'; }).join('') +
                      '</select>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="flex flex-wrap items-center gap-2.5 p-3 rounded-lg bg-[#FBF9F6] dark:bg-zinc-900/60 border border-stone-200 dark:border-zinc-800">' +
                  '<img id="new-prod-model-preview" src="' + U.escapeHtml(U.safeUrl(state.addModelPhotoUrl)) + '" alt="AI Model Preview" referrerpolicy="no-referrer" class="w-12 h-12 rounded-lg object-cover object-top border border-stone-200 shrink-0" />' +
                  '<div class="flex-1 min-w-[160px] space-y-1.5">' +
                    '<p class="font-medium text-stone-700 dark:text-zinc-300">AI Fashion Model Display</p>' +
                    '<select id="new-prod-model-gallery" class="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">' +
                      GALLERY_PHOTOS.map(function (g) { return '<option value="' + U.escapeHtml(g.url) + '" ' + (state.addModelPhotoUrl === g.url ? 'selected' : '') + '>' + U.escapeHtml(g.label) + '</option>'; }).join('') +
                    '</select>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="flex justify-end gap-2"><button type="button" id="cancel-add-outfit-btn" class="px-3.5 py-2 text-xs cursor-pointer">Cancel</button><button type="submit" class="px-4 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Save &amp; Show in Store</button></div>' +
            '</form>'
          : '') +

        (state.catalogSection !== 'prices' && showHomepage
          ? '<section class="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-5">' +
              '<div class="flex flex-wrap items-center justify-between gap-3">' +
                '<h2 class="text-sm font-semibold">Homepage Paragraphs, Banner Picture &amp; Shop Details</h2>' +
                '<div class="flex items-center gap-2">' +
                  '<button type="button" data-save-store="open" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ' + (s.is_open ? 'bg-[#2F4F42] text-white border-[#2F4F42] dark:bg-[#9DC3B2] dark:text-zinc-950' : 'border-stone-300 dark:border-zinc-700') + '">Shop Open</button>' +
                  '<button type="button" data-save-store="closed" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ' + (!s.is_open ? 'bg-[#8A5659] text-white border-[#8A5659]' : 'border-stone-300 dark:border-zinc-700') + '">Shop Closed</button>' +
                '</div>' +
              '</div>' +
              (state.catalogSection !== 'pictures'
                ? '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">' +
                    '<label class="space-y-1"><span>Shop Name</span><input type="text" id="st-name" value="' + U.escapeHtml(s.store_name || '') + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                    '<label class="space-y-1"><span>Owner WhatsApp Number</span><input type="text" id="st-phone" value="' + U.escapeHtml(s.admin_phone || '') + '" class="w-full px-3 py-2 font-mono-code rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                    '<label class="space-y-1"><span>UPI ID for Payments</span><input type="text" id="st-upi" value="' + U.escapeHtml(s.upi_id || '') + '" class="w-full px-3 py-2 font-mono-code rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                    '<label class="space-y-1"><span>New Owner PIN (optional)</span><input type="password" id="st-pin" placeholder="Leave blank to keep current" class="w-full px-3 py-2 font-mono-code rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                  '</div>' +
                  '<div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">' +
                    '<label class="space-y-1"><span>Timing Note Shown to Customers</span><input type="text" id="st-status-note" value="' + U.escapeHtml(s.status_note || '') + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                    '<label class="space-y-1"><span>Top Announcement Line</span><input type="text" id="st-banner-note" value="' + U.escapeHtml(s.banner_note || '') + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                    '<label class="space-y-1"><span>Homepage Top Tagline</span><input type="text" id="st-hero-tagline" value="' + U.escapeHtml(s.hero_tagline || '') + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                    '<label class="space-y-1"><span>Homepage Main Headline</span><input type="text" id="st-hero-headline" value="' + U.escapeHtml(s.hero_headline || '') + '" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /></label>' +
                  '</div>' +
                  '<label class="block space-y-1 text-xs"><span>Homepage Welcome Paragraph</span><textarea rows="2" id="st-hero-para" class="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900">' + U.escapeHtml(s.hero_paragraph || '') + '</textarea></label>'
                : '') +
              (state.catalogSection !== 'paragraphs'
                ? '<div class="p-3.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">' +
                    '<div class="flex items-center gap-3"><img src="' + U.escapeHtml(U.safeUrl(state.heroPictureDraft)) + '" alt="" class="w-20 h-14 rounded-lg object-cover border border-stone-200 shrink-0" /><div><p class="font-semibold">Homepage Banner Picture</p><p class="text-stone-500">Upload a new banner photo from your phone/PC or paste an image link.</p></div></div>' +
                    '<div class="flex flex-wrap items-center gap-2"><label class="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer">Upload Banner Photo<input type="file" accept="image/*" id="hero-photo-upload" class="hidden" /></label><input type="text" id="st-hero-pic" value="' + U.escapeHtml(state.heroPictureDraft.indexOf('data:') === 0 ? 'Custom uploaded photo' : state.heroPictureDraft) + '" placeholder="Or paste photo URL..." class="w-48 px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900" /></div>' +
                  '</div>'
                : '') +
              '<div class="flex justify-end"><button type="button" data-save-store="keep" class="px-4 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Save Homepage &amp; Shop Details</button></div>' +
            '</section>'
          : '') +

        '<section class="space-y-4">' +
          '<h2 class="text-sm font-semibold">Outfits (' + prods.length + ')</h2>' +
          (prods.length === 0 ? '<div class="p-8 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] text-center text-sm text-stone-500">No outfits matched.</div>' : prodCardsHtml) +
        '</section>' +
      '</div>'
    );
  }

  // ==========================================================================
  // TAB 4: IN-STORE BILLING & CUSTOMER POINTS
  // ==========================================================================
  function renderBillingTab() {
    var subtotal = state.posLines.reduce(function (s, l) { return s + l.price_paise * l.qty; }, 0);
    var tax = state.posLines.reduce(function (s, l) { return s + Math.round((l.price_paise * l.qty * l.tax_rate_bps) / 10000); }, 0);
    var maxRedeem = Math.min((state.posCustomer && state.posCustomer.points_balance) || 0, Math.floor((subtotal + tax) / 100));
    var appliedRedeem = Math.min(state.posRedeemPts, maxRedeem);
    var netTotal = Math.max(0, subtotal + tax - appliedRedeem * 100);
    var earnPts = Math.floor(netTotal / 10000);

    var quickBtns = state.products.slice(0, 6).map(function (p) {
      var v = p.variants[0];
      if (!v) return '';
      return '<button type="button" data-pos-scan="' + U.escapeHtml(v.barcode) + '" class="px-2.5 py-1.5 text-[11px] rounded-md border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900 cursor-pointer">' + U.escapeHtml(p.name) + ' (' + U.escapeHtml(v.size_label) + ')</button>';
    }).join('');

    return (
      '<div class="space-y-8">' +
        '<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-zinc-800 pb-6">' +
          '<div class="space-y-2"><p class="text-xs font-medium tracking-wider uppercase text-[#2F4F42] dark:text-[#9DC3B2]">Shop Counter Billing · Tag Scan &amp; Customer Rewards</p><h1 class="font-display text-3xl sm:text-4xl font-semibold">In-Store Billing &amp; Customer Points</h1></div>' +
          '<div class="flex items-center gap-2.5">' +
            '<button type="button" id="pos-offline-btn" class="px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ' + (state.posOfflineMode ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300' : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416]') + '">' + (state.posOfflineMode ? 'Saving Bills Without Internet' : 'No Internet Mode') + '</button>' +
            (state.posPendingSync > 0 ? '<button type="button" id="pos-sync-btn" class="px-3 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Upload ' + state.posPendingSync + ' Saved Bill(s)</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">' +
          '<div class="lg:col-span-7 space-y-6">' +
            '<div class="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-4">' +
              '<h2 class="text-sm font-semibold">Scan or Tap Garment Tag</h2>' +
              '<form id="pos-scan-form" class="flex items-center gap-2"><input type="text" id="pos-barcode-in" placeholder="Type or scan garment tag number (e.g. 8901201001028)" class="flex-1 px-3 py-2 text-xs font-mono-code rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /><button type="submit" class="px-4 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Add Item</button></form>' +
              (state.posError ? '<p class="text-xs text-red-600 dark:text-red-400">' + U.escapeHtml(state.posError) + '</p>' : '') +
              '<div class="space-y-2"><p class="text-[11px] text-stone-500">Quick-Add Outfits:</p><div class="flex flex-wrap gap-1.5">' + quickBtns + '</div></div>' +
            '</div>' +
            '<div class="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-4">' +
              '<div class="flex justify-between items-center"><h3 class="text-sm font-semibold">Walk-in POS Bill</h3>' + (state.posLines.length ? '<button type="button" id="pos-clear-btn" class="text-xs text-stone-500 cursor-pointer">Clear Bill</button>' : '') + '</div>' +
              (state.posLines.length === 0
                ? '<p class="py-6 text-center text-xs text-stone-500">Scan a garment barcode above to start an in-store sale.</p>'
                : '<div class="divide-y divide-stone-100 dark:divide-zinc-800 text-xs">' +
                    state.posLines.map(function (l) {
                      return '<div class="py-2.5 flex justify-between"><div><p class="font-medium">' + U.escapeHtml(l.name) + ' (' + U.escapeHtml(l.size_label) + ') × ' + l.qty + '</p><p class="font-mono-code text-[11px] text-stone-500">' + U.escapeHtml(l.barcode) + '</p></div><span class="font-mono-code tabular-nums font-medium">' + U.formatInr(l.price_paise * l.qty) + '</span></div>';
                    }).join('') +
                  '</div>' +
                  '<div class="pt-3 border-t border-stone-200 dark:border-zinc-800 space-y-1.5 text-xs tabular-nums">' +
                    '<div class="flex justify-between text-stone-500"><span>Subtotal + GST</span><span>' + U.formatInr(subtotal + tax) + '</span></div>' +
                    (appliedRedeem > 0 ? '<div class="flex justify-between text-[#2F4F42] dark:text-[#9DC3B2]"><span>Loyalty Redeemed</span><span>-' + U.formatInr(appliedRedeem * 100) + '</span></div>' : '') +
                    '<div class="flex justify-between text-base font-semibold"><span>Net Bill</span><span>' + U.formatInr(netTotal) + '</span></div>' +
                  '</div>' +
                  '<div class="flex flex-wrap items-center justify-between gap-3 pt-2">' +
                    '<div class="flex items-center gap-1 p-1 rounded-lg bg-[#F2EFE9] dark:bg-zinc-900">' +
                      ['upi', 'cash', 'card'].map(function (pm) { return '<button type="button" data-pos-pm="' + pm + '" class="px-3 py-1 text-xs font-medium uppercase rounded cursor-pointer ' + (state.posPaymentMethod === pm ? 'bg-white dark:bg-zinc-800 shadow-sm' : 'text-stone-500') + '">' + pm + '</button>'; }).join('') +
                    '</div>' +
                    '<button type="button" id="pos-complete-btn" class="px-4 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Complete Sale (+' + earnPts + ' pts)</button>' +
                  '</div>') +
            '</div>' +
            (state.posLastReceipt ? '<div class="p-5 rounded-xl border border-[#2F4F42]/30 bg-[#F2EFE9]/70 dark:bg-[#121416] text-xs space-y-1"><p class="font-semibold text-[#2F4F42] dark:text-[#9DC3B2]">Customer Receipt Created (' + U.escapeHtml(state.posLastReceipt.txnId) + ')</p><p>Bill paid: <strong>' + U.formatInr(state.posLastReceipt.totalPaise) + '</strong> · Points earned: <strong>+' + state.posLastReceipt.earnedPts + ' pts</strong></p></div>' : '') +
          '</div>' +
          '<div class="lg:col-span-5 space-y-6">' +
            '<div class="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] space-y-4">' +
              '<h3 class="text-sm font-semibold">Customer Loyalty Lookup</h3>' +
              '<div class="flex items-center gap-2"><input type="tel" id="pos-cust-phone" value="' + U.escapeHtml(state.posPhone) + '" class="flex-1 px-3 py-2 text-xs font-mono-code rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900" /><button type="button" id="pos-load-cust-btn" class="px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 cursor-pointer">Load</button></div>' +
              (state.posCustomer
                ? '<div class="p-4 rounded-lg bg-[#F2EFE9] dark:bg-zinc-900 space-y-3"><div class="flex justify-between"><div><p class="text-sm font-semibold">' + U.escapeHtml(state.posCustomer.full_name) + '</p><p class="text-xs text-stone-500 capitalize">' + U.escapeHtml(state.posCustomer.loyalty_tier) + ' Tier · Lifetime ' + U.formatInr(state.posCustomer.lifetime_spend_paise) + '</p></div><div class="text-right"><p class="text-xl font-semibold tabular-nums text-[#2F4F42] dark:text-[#9DC3B2]">' + state.posCustomer.points_balance + ' pts</p></div></div>' +
                  (state.posLines.length > 0 && maxRedeem > 0 ? '<button type="button" id="pos-redeem-btn" class="w-full py-2 text-xs font-medium rounded-md border border-[#2F4F42] text-[#2F4F42] dark:text-[#9DC3B2] cursor-pointer">' + (appliedRedeem > 0 ? 'Remove ' + appliedRedeem + ' pt Discount' : 'Redeem ' + maxRedeem + ' Points (-₹' + maxRedeem + ')') + '</button>' : '') +
                  '</div>'
                : '<p class="text-xs text-stone-500">Click Load to check customer loyalty balance.</p>') +
            '</div>' +
            '<div class="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121416] overflow-hidden">' +
              '<div class="px-5 py-3.5 border-b border-stone-200 dark:border-zinc-800 flex justify-between text-sm font-semibold"><span>Customer Points History</span><span class="text-xs text-stone-500">' + state.posLedger.length + ' entries</span></div>' +
              '<div class="divide-y divide-stone-100 dark:divide-zinc-800 max-h-[280px] overflow-y-auto text-xs">' +
                state.posLedger.map(function (e) {
                  return '<div class="px-5 py-3 flex justify-between"><div><p class="font-medium capitalize">' + U.escapeHtml(e.entry_type) + ' · ' + U.escapeHtml(e.rule_applied.replace(/_/g, ' ')) + '</p><p class="text-[11px] text-stone-500">' + U.escapeHtml(e.transaction_id || 'Welcome Points') + '</p></div><div class="text-right font-mono-code tabular-nums"><p class="font-semibold">' + (e.points_delta >= 0 ? '+' + e.points_delta : e.points_delta) + ' pts</p><p class="text-[11px] text-stone-500">Bal: ' + e.balance_after + '</p></div></div>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  // ==========================================================================
  // DUAL-SIDE REFUND RECEIPT MODAL
  // ==========================================================================
  function buildReceiptText(r, storeName, upiId, includeOwnerCopy) {
    var amt = U.formatInr(r.refund_amount_paise);
    var lines = [
      '*OFFICIAL REFUND & NON-DELIVERY RECEIPT*',
      'Store: ' + storeName,
      'Receipt No: ' + r.receipt_number,
      'Order ID: ' + r.transaction_id,
      'Date: ' + new Date(r.issued_at).toLocaleString(),
      '',
      'Dear ' + r.customer_name + ',',
      'Delivery / Cancellation Update for location (' + r.customer_location + '). Because the product has not been handed over, the order has been cancelled.',
      r.refund_amount_paise > 0
        ? '*Refund Commitment:* Your full payment of *' + amt + '* (' + String(r.original_payment_method || 'upi').toUpperCase() + (r.original_payment_ref ? ' · Ref ' + r.original_payment_ref : '') + ') will be refunded *within 24 hours*.'
        : '*Payment Status:* No payment was collected for this order.',
      '',
      'Items (Not Handed Over):',
    ];
    (r.items_snapshot || []).forEach(function (it) {
      lines.push('• ' + it.title + ' (Size ' + it.size + ') × ' + it.qty + ' — ' + U.formatInr(it.line_total_paise));
    });
    lines.push('');
    lines.push('Status: ' + (r.refund_status === 'settled' ? 'Refund Settled' : 'Refund Initiated (Within 24 Hours)'));
    if (includeOwnerCopy) {
      lines.push('');
      lines.push('----------------------------------------');
      lines.push('OWNER ACCOUNTING COPY');
      lines.push('Issued By: ' + (r.issued_by_phone || ''));
      lines.push('Store UPI ID: ' + upiId);
      lines.push('Handover Status: Product NOT handed over (Inventory restored)');
      lines.push('Reason Logged: ' + r.reason);
      lines.push('----------------------------------------');
    }
    return lines.join('\n');
  }

  function renderRefundModal() {
    var overlay = document.getElementById('refund-modal-overlay');
    var card = document.getElementById('refund-modal-card');
    if (!state.activeReceipt) {
      U.toggleOverlay(overlay, false);
      return;
    }
    U.toggleOverlay(overlay, true);

    var r = state.activeReceipt;
    var storeName = (state.store && state.store.store_name) || 'Twist by Mudasir';
    var upiId = (state.store && state.store.upi_id) || 'twistbymudasir@okaxis';
    var amt = U.formatInr(r.refund_amount_paise);
    var waMsg = buildReceiptText(r, storeName, upiId, false);

    var itemsRowsHtml = (r.items_snapshot || []).map(function (it) {
      return '<tr>' +
        '<td class="py-2.5 px-3 font-medium">' + U.escapeHtml(it.title) + '</td>' +
        '<td class="py-2.5 px-3 font-mono-code text-stone-500 dark:text-zinc-400">' + U.escapeHtml(it.size) + ' · ' + U.escapeHtml(it.barcode) + '</td>' +
        '<td class="py-2.5 px-3 text-right">' + it.qty + '</td>' +
        '<td class="py-2.5 px-3 text-right font-medium">' + U.formatInr(it.line_total_paise) + '</td>' +
      '</tr>';
    }).join('');

    card.innerHTML =
      '<div class="px-6 py-4 border-b border-stone-200 dark:border-zinc-800 bg-[#F2EFE9] dark:bg-zinc-900 flex flex-wrap items-center justify-between gap-3">' +
        '<div><p class="text-xs font-medium uppercase tracking-wider text-[#2F4F42] dark:text-[#9DC3B2]">Dual-Side Official Refund Receipt</p><h2 class="font-display text-2xl font-semibold">' + U.escapeHtml(r.receipt_number) + '</h2></div>' +
        '<div class="flex items-center gap-2">' +
          '<button type="button" data-rcp-tab="customer" class="px-3 py-1 text-xs font-medium rounded cursor-pointer ' + (state.receiptCopyTab === 'customer' ? 'bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950' : 'bg-white dark:bg-zinc-800') + '">Customer Copy</button>' +
          '<button type="button" data-rcp-tab="owner" class="px-3 py-1 text-xs font-medium rounded cursor-pointer ' + (state.receiptCopyTab === 'owner' ? 'bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950' : 'bg-white dark:bg-zinc-800') + '">Owner Copy</button>' +
          '<button type="button" id="close-refund-modal-btn" class="px-2.5 py-1 text-xs rounded text-stone-500 hover:bg-stone-200/70 dark:hover:bg-zinc-800 cursor-pointer">Close</button>' +
        '</div>' +
      '</div>' +
      '<div class="p-6 space-y-5 text-xs">' +
        '<div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-stone-200 dark:border-zinc-800">' +
          '<div class="space-y-1"><p class="font-display text-xl font-semibold">' + U.escapeHtml(storeName) + '</p><p class="text-stone-500">' + (state.receiptCopyTab === 'customer' ? 'Customer Refund Voucher (Non-Delivery)' : 'Owner Accounting &amp; Inventory Reversal Voucher') + '</p><p class="font-mono-code text-[11px] text-stone-500">Issued: ' + U.escapeHtml(new Date(r.issued_at).toLocaleString()) + '</p></div>' +
          '<div class="sm:text-right space-y-1"><p class="font-mono-code font-semibold text-sm">Order: ' + U.escapeHtml(r.transaction_id) + '</p><p class="text-[#8A5659] dark:text-[#D9A7AA] font-medium">' + (r.refund_status === 'settled' ? 'Refund Settled' : 'Refund Within 24 Hours') + '</p><p class="text-[11px] text-stone-500">Handover Status: Product Not Handed Over</p></div>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-[#FBF9F6] dark:bg-zinc-900/60 border border-stone-200 dark:border-zinc-800">' +
          '<div class="space-y-1"><p class="text-[11px] uppercase tracking-wider text-stone-500">Customer Details</p><p class="font-semibold text-sm">' + U.escapeHtml(r.customer_name) + '</p><p class="font-mono-code">WhatsApp: ' + U.escapeHtml(r.customer_phone || 'Not provided') + '</p><p>Location: ' + U.escapeHtml(r.customer_location) + '</p></div>' +
          '<div class="space-y-1"><p class="text-[11px] uppercase tracking-wider text-stone-500">' + (state.receiptCopyTab === 'customer' ? 'Refund Guarantee' : 'Settlement Audit') + '</p><p class="text-lg font-semibold tabular-nums text-[#2F4F42] dark:text-[#9DC3B2]">' + amt + '</p><p>Method: ' + U.escapeHtml(String(r.original_payment_method || 'upi').toUpperCase()) + (r.original_payment_ref ? ' · ' + U.escapeHtml(r.original_payment_ref) : '') + '</p><p>' + (state.receiptCopyTab === 'customer' ? 'SLA: ' + U.escapeHtml(r.refund_sla) : 'Store UPI: ' + U.escapeHtml(upiId)) + '</p></div>' +
        '</div>' +
        '<div class="p-3.5 rounded-lg border border-stone-200 dark:border-zinc-800 space-y-1"><p class="font-semibold">Non-Delivery &amp; Cancellation Reason</p><p class="text-stone-600 dark:text-zinc-400 leading-relaxed">' + U.escapeHtml(r.reason) + '</p></div>' +
        '<div class="rounded-lg border border-stone-200 dark:border-zinc-800 overflow-hidden"><table class="w-full text-left border-collapse"><thead><tr class="bg-[#F2EFE9] dark:bg-zinc-900 border-b border-stone-200 dark:border-zinc-800 text-[11px] uppercase tracking-wider text-stone-500"><th class="py-2 px-3">Garment</th><th class="py-2 px-3">Size / SKU</th><th class="py-2 px-3 text-right">Qty</th><th class="py-2 px-3 text-right">Amount</th></tr></thead><tbody class="divide-y divide-stone-100 dark:divide-zinc-800 tabular-nums">' + itemsRowsHtml + '</tbody></table></div>' +
        (state.receiptCopyTab === 'owner'
          ? '<div class="p-3.5 rounded-lg bg-[#F2EFE9]/70 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">' +
              '<div><p class="font-semibold">Owner Inventory &amp; Settlement Verification</p><p class="text-stone-600 dark:text-zinc-400">Stock restored automatically. Mark settled once UPI/bank refund transfer completes.</p></div>' +
              (r.refund_status === 'settled'
                ? '<span class="font-semibold text-[#2F4F42] dark:text-[#9DC3B2]">Refund Settled</span>'
                : '<button type="button" id="settle-refund-btn" class="px-3.5 py-2 font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950 cursor-pointer">Mark Refund Settled</button>') +
            '</div>'
          : '') +
      '</div>' +
      '<div class="px-6 py-4 border-t border-stone-200 dark:border-zinc-800 bg-[#FBF9F6] dark:bg-zinc-900/60 flex flex-wrap justify-between gap-2">' +
        '<div class="flex flex-wrap gap-2">' +
          '<button type="button" id="copy-receipt-btn" class="px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 cursor-pointer">' + (state.receiptCopied ? 'Copied Message' : 'Copy Receipt Text') + '</button>' +
          '<button type="button" id="download-receipt-btn" class="px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 cursor-pointer">Download Dual Receipt</button>' +
          '<button type="button" id="print-receipt-btn" class="px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 cursor-pointer">Print / PDF</button>' +
        '</div>' +
        (r.customer_phone ? '<a href="https://wa.me/' + U.escapeHtml(r.customer_phone) + '?text=' + encodeURIComponent(waMsg) + '" target="_blank" rel="noreferrer" class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#2F4F42] text-white dark:bg-[#9DC3B2] dark:text-zinc-950">' + U.icons.whatsapp + '<span>Forward Receipt to Customer on WhatsApp</span></a>' : '') +
      '</div>';
  }

  function renderDashboard() {
    var root = document.getElementById('owner-dashboard-view');
    if (!root || !state.token) return;
    if (state.tab === 'orders') root.innerHTML = renderOrdersTab();
    else if (state.tab === 'whatsapp') root.innerHTML = renderWhatsappTab();
    else if (state.tab === 'catalog') root.innerHTML = renderCatalogTab();
    else if (state.tab === 'billing') root.innerHTML = renderBillingTab();
    renderRefundModal();
  }

  async function loadPosCustomer(phone) {
    var clean = String(phone || '').replace(/\D/g, '');
    if (clean.length < 10) return;
    var res = await apiFetch('/api/orders?phone=' + encodeURIComponent(clean));
    if (res.ok) {
      var data = await res.json();
      state.posCustomer = data.customer;
      if (data.customer && data.customer.full_name) state.posName = data.customer.full_name;
      state.posLedger = data.point_ledger || [];
      renderDashboard();
    }
  }

  async function scanPosBarcode(code) {
    state.posError = '';
    var res = await apiFetch('/api/pos/barcode/' + encodeURIComponent(String(code || '').trim()));
    var json = await res.json();
    if (!res.ok) { state.posError = json.error || 'Barcode not found'; renderDashboard(); return; }
    if (json.variant.available_qty <= 0 || json.variant.is_available !== 1) {
      state.posError = json.product.name + ' (' + json.variant.size_label + ') has 0 available stock.';
      renderDashboard();
      return;
    }
    var ex = state.posLines.find(function (l) { return l.variant_id === json.variant.id; });
    if (ex) ex.qty += 1;
    else {
      state.posLines.push({
        variant_id: json.variant.id,
        barcode: json.variant.barcode,
        name: json.product.name,
        size_label: json.variant.size_label,
        price_paise: json.product.selling_price_paise,
        tax_rate_bps: json.product.tax_rate_bps,
        qty: 1,
      });
    }
    renderDashboard();
  }

  // ==========================================================================
  // EVENT HANDLERS (LOGIN, TABS, ORDERS, CHAT, CATALOG, POS)
  // ==========================================================================
  document.getElementById('theme-toggle-btn').addEventListener('click', U.toggleTheme);

  document.getElementById('owner-login-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var errEl = document.getElementById('login-error');
    errEl.classList.add('hidden');
    var phone = document.getElementById('login-phone').value;
    var pin = document.getElementById('login-pin').value;

    try {
      var res = await fetch('/api/owner/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phone, pin: pin }),
      });
      var json = await res.json();
      if (!res.ok || !json.token) {
        errEl.textContent = json.error || 'Invalid login details.';
        errEl.classList.remove('hidden');
        return;
      }
      state.token = json.token;
      sessionStorage.setItem('kl_owner_token', json.token);
      await refreshAllData();
      loadPosCustomer(state.posPhone);
    } catch (_err) {
      errEl.textContent = 'Could not reach shop server. Make sure npm run dev is running and refresh.';
      errEl.classList.remove('hidden');
    }
  });

  document.getElementById('owner-logout-btn').addEventListener('click', async function () {
    if (state.token) await apiFetch('/api/owner/logout', { method: 'POST' });
    state.token = '';
    sessionStorage.removeItem('kl_owner_token');
    updateHeaderState(false);
  });

  document.getElementById('refund-modal-overlay').addEventListener('click', function (e) {
    if (e.target === e.currentTarget) { state.activeReceipt = null; renderRefundModal(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.activeReceipt) { state.activeReceipt = null; renderRefundModal(); }
  });

  document.addEventListener('click', async function (e) {
    var rawTarget = e.target;
    if (!(rawTarget instanceof Element)) return;
    var t = rawTarget.closest('button, a') || rawTarget;

    var tab = t.getAttribute('data-owner-tab');
    if (tab) { state.tab = tab; updateHeaderState(true); renderDashboard(); return; }

    var ordFilter = t.getAttribute('data-ord-filter');
    if (ordFilter) { state.orderFilter = ordFilter; renderDashboard(); return; }

    var openChat = t.getAttribute('data-open-chat');
    if (openChat) { state.selectedPhone = openChat; state.tab = 'whatsapp'; updateHeaderState(true); renderDashboard(); return; }

    var chatCust = t.getAttribute('data-select-chat-cust');
    if (chatCust) { state.selectedPhone = chatCust; renderDashboard(); return; }

    var waTpl = t.getAttribute('data-wa-tpl');
    if (waTpl) { var inp = document.getElementById('wa-chat-input'); if (inp) inp.value = waTpl; return; }

    var insProd = t.getAttribute('data-insert-prod');
    if (insProd) {
      var p = state.products.find(function (pr) { return pr.id === insProd; });
      if (p) {
        var szs = p.variants.filter(function (v) { return v.is_available === 1 && v.available_qty > 0; }).map(function (v) { return v.size_label + ' (' + v.available_qty + ')'; }).join(', ');
        var box = document.getElementById('wa-chat-input');
        if (box) box.value = 'Here are the details for ' + p.name + ': ' + p.fabric + ', ' + p.fit + ', Price ' + U.formatInr(p.selling_price_paise) + '. Available sizes: ' + (szs || 'Currently out of stock') + '.';
      }
      return;
    }

    var saveEta = t.getAttribute('data-save-eta');
    if (saveEta) {
      state.ordersError = '';
      var etaEl = document.getElementById('eta-input-' + saveEta);
      var etaRes = await apiFetch('/api/owner/orders/' + saveEta + '/update', { method: 'POST', body: JSON.stringify({ delivery_eta: etaEl ? etaEl.value : '', notify_whatsapp: true }) });
      if (!etaRes.ok) { var ej = await etaRes.json(); state.ordersError = ej.error || 'Could not save ETA.'; }
      await refreshAllData();
      return;
    }

    var markPaid = t.getAttribute('data-mark-paid');
    if (markPaid) {
      state.ordersError = '';
      var mpRes = await apiFetch('/api/owner/orders/' + markPaid + '/update', { method: 'POST', body: JSON.stringify({ payment_status: 'paid_verified', owner_approval: 'confirmed', notify_whatsapp: true }) });
      if (!mpRes.ok) { var mj = await mpRes.json(); state.ordersError = mj.error || 'Could not update payment.'; }
      await refreshAllData();
      return;
    }

    var tUndeliv = t.getAttribute('data-toggle-undeliv');
    if (tUndeliv) { state.cancelDraftId = null; state.refundDraftId = state.refundDraftId === tUndeliv ? null : tUndeliv; renderDashboard(); return; }

    var tCancel = t.getAttribute('data-toggle-cancel');
    if (tCancel) { state.refundDraftId = null; state.cancelDraftId = state.cancelDraftId === tCancel ? null : tCancel; renderDashboard(); return; }

    var confUndeliv = t.getAttribute('data-confirm-undeliv');
    if (confUndeliv) {
      state.ordersError = '';
      var rsn = document.getElementById('undeliv-reason-' + confUndeliv);
      var rRes = await apiFetch('/api/owner/orders/' + confUndeliv + '/undeliverable-refund', { method: 'POST', body: JSON.stringify({ reason: rsn ? rsn.value : '' }) });
      var rJson = await rRes.json();
      if (rRes.ok && rJson.receipt) { state.refundDraftId = null; state.activeReceipt = rJson.receipt; await refreshAllData(); }
      else { state.ordersError = rJson.error || 'Could not issue refund receipt.'; renderDashboard(); }
      return;
    }

    var confCancel = t.getAttribute('data-confirm-cancel');
    if (confCancel) {
      state.ordersError = '';
      var ref = document.getElementById('cancel-ref-' + confCancel);
      var cRes = await apiFetch('/api/owner/orders/' + confCancel + '/customer-cancel', { method: 'POST', body: JSON.stringify({ verified_payment_ref: ref ? ref.value : '' }) });
      var cJson = await cRes.json();
      if (cRes.ok && cJson.receipt) { state.cancelDraftId = null; state.activeReceipt = cJson.receipt; await refreshAllData(); }
      else { state.ordersError = cJson.error || 'Could not cancel order.'; renderDashboard(); }
      return;
    }

    var openRcp = t.getAttribute('data-open-receipt');
    if (openRcp) {
      var foundOrd = state.orders.find(function (o) { return o.id === openRcp; });
      if (foundOrd && foundOrd.refund_receipt) { state.activeReceipt = foundOrd.refund_receipt; renderRefundModal(); }
      return;
    }

    var rcpTab = t.getAttribute('data-rcp-tab');
    if (rcpTab) { state.receiptCopyTab = rcpTab; renderRefundModal(); return; }
    if (t.id === 'close-refund-modal-btn') { state.activeReceipt = null; renderRefundModal(); return; }
    if (t.id === 'print-receipt-btn') { window.print(); return; }
    if (t.id === 'copy-receipt-btn' && state.activeReceipt) {
      var storeNm = (state.store && state.store.store_name) || 'Twist by Mudasir';
      var storeUpi = (state.store && state.store.upi_id) || 'twistbymudasir@okaxis';
      navigator.clipboard.writeText(buildReceiptText(state.activeReceipt, storeNm, storeUpi, false)).then(function () {
        state.receiptCopied = true;
        renderRefundModal();
        setTimeout(function () { state.receiptCopied = false; if (state.activeReceipt) renderRefundModal(); }, 1800);
      }).catch(function () {});
      return;
    }
    if (t.id === 'download-receipt-btn' && state.activeReceipt) {
      var r = state.activeReceipt;
      var fullTxt = buildReceiptText(r, (state.store && state.store.store_name) || 'Twist by Mudasir', (state.store && state.store.upi_id) || 'twistbymudasir@okaxis', true);
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([fullTxt], { type: 'text/plain;charset=utf-8' }));
      a.download = r.receipt_number + '.txt';
      a.click();
      return;
    }
    if (t.id === 'settle-refund-btn' && state.activeReceipt) {
      var sRes = await apiFetch('/api/owner/refunds/' + state.activeReceipt.id + '/settle', { method: 'POST' });
      if (sRes.ok) { state.activeReceipt.refund_status = 'settled'; await refreshAllData(); }
      return;
    }

    // Catalog events
    if (t.id === 'toggle-add-outfit-btn' || t.id === 'cancel-add-outfit-btn') { state.showAddForm = !state.showAddForm; renderDashboard(); return; }
    var catSec = t.getAttribute('data-cat-sec');
    if (catSec) { state.catalogSection = catSec; renderDashboard(); return; }
    var savePrice = t.getAttribute('data-save-price');
    if (savePrice) {
      var pEl = document.getElementById('price-in-' + savePrice);
      var prRes = await apiFetch('/api/owner/products/' + savePrice + '/price', { method: 'POST', body: JSON.stringify({ price_inr: Number(pEl.value) }) });
      if (prRes.ok) { await refreshAllData(); flashNotice('Updated price rate'); }
      else { var pj = await prRes.json(); state.catalogError = pj.error || 'Could not update price.'; renderDashboard(); }
      return;
    }
    var varTog = t.getAttribute('data-var-toggle');
    if (varTog) {
      var wasOn = t.getAttribute('data-var-avail') === '1';
      await apiFetch('/api/owner/variants/' + varTog + '/stock', { method: 'POST', body: JSON.stringify({ is_available: !wasOn }) });
      await refreshAllData();
      return;
    }
    var varDec = t.getAttribute('data-var-dec');
    if (varDec) {
      var qDec = Math.max(0, Number(t.getAttribute('data-var-qty')) - 1);
      await apiFetch('/api/owner/variants/' + varDec + '/stock', { method: 'POST', body: JSON.stringify({ stock_on_hand: qDec }) });
      await refreshAllData();
      return;
    }
    var varInc = t.getAttribute('data-var-inc');
    if (varInc) {
      var qInc = Number(t.getAttribute('data-var-qty')) + 1;
      await apiFetch('/api/owner/variants/' + varInc + '/stock', { method: 'POST', body: JSON.stringify({ stock_on_hand: qInc, is_available: true }) });
      await refreshAllData();
      return;
    }
    var setAvail = t.getAttribute('data-set-avail');
    if (setAvail) {
      await apiFetch('/api/owner/products/' + setAvail + '/availability', { method: 'POST', body: JSON.stringify({ availability_status: t.getAttribute('data-avail-val') }) });
      await refreshAllData(); flashNotice('Updated product status');
      return;
    }
    var saveLimit = t.getAttribute('data-save-limit');
    if (saveLimit) {
      var limEl = document.getElementById('limit-in-' + saveLimit);
      var limNum = Number(limEl.value);
      var curSt = t.getAttribute('data-cur-avail') || 'available';
      await apiFetch('/api/owner/products/' + saveLimit + '/availability', {
        method: 'POST',
        body: JSON.stringify({
          availability_status: limNum > 0 && curSt === 'available' ? 'limited' : curSt,
          max_qty_per_order: limNum > 0 ? limNum : null,
        }),
      });
      await refreshAllData(); flashNotice('Updated customer order limit');
      return;
    }
    if (t.id === 'auto-match-add-photo-btn') {
      state.addPhotoAuto = true;
      var matchedAdd = pickAutoStudioImages(state.addForm.gender, state.addForm.age_group, state.addForm.category);
      state.addPhotoUrl = matchedAdd.image_url;
      state.addModelPhotoUrl = matchedAdd.model_image_url;
      renderDashboard();
      return;
    }
    var autoModelProd = t.getAttribute('data-auto-model-prod');
    if (autoModelProd) {
      var targetProd = state.products.find(function (pr) { return pr.id === autoModelProd; });
      if (targetProd) {
        var cInput = document.getElementById('ed-cat-' + autoModelProd);
        var autoRes = pickAutoStudioImages(targetProd.gender, targetProd.age_group, cInput ? cInput.value : targetProd.category);
        state.editOutfitModelDraft[autoModelProd] = autoRes.model_image_url;
        renderDashboard();
      }
      return;
    }
    var edTog = t.getAttribute('data-toggle-edit-prod');
    if (edTog) { state.editingOutfitId = state.editingOutfitId === edTog ? null : edTog; renderDashboard(); return; }
    var saveDet = t.getAttribute('data-save-details');
    if (saveDet) {
      var nEl = document.getElementById('ed-name-' + saveDet);
      var cEl = document.getElementById('ed-cat-' + saveDet);
      var fEl = document.getElementById('ed-fabric-' + saveDet);
      var fitEl = document.getElementById('ed-fit-' + saveDet);
      var prEl = document.getElementById('ed-price-' + saveDet);
      var imgEl = document.getElementById('ed-img-' + saveDet);
      var imgVal = state.editOutfitPhotoDraft[saveDet] !== undefined
        ? state.editOutfitPhotoDraft[saveDet]
        : (imgEl && imgEl.value !== 'Uploaded photo ready to save' ? imgEl.value : undefined);
      var modelVal = state.editOutfitModelDraft[saveDet];
      var detRes = await apiFetch('/api/owner/products/' + saveDet + '/details', {
        method: 'POST',
        body: JSON.stringify({
          name: nEl ? nEl.value : undefined,
          category: cEl ? cEl.value : undefined,
          fabric: fEl ? fEl.value : undefined,
          fit: fitEl ? fitEl.value : undefined,
          price_inr: prEl ? Number(prEl.value) : undefined,
          image_url: imgVal,
          model_image_url: modelVal,
        }),
      });
      if (detRes.ok) {
        state.editingOutfitId = null;
        await refreshAllData(); flashNotice('Saved outfit text & photo');
      } else {
        var dj = await detRes.json();
        state.catalogError = dj.error || 'Could not save changes.';
        renderDashboard();
      }
      return;
    }
    var askDel = t.getAttribute('data-ask-del');
    if (askDel) { state.confirmDeleteId = askDel; renderDashboard(); return; }
    if (t.getAttribute('data-cancel-del')) { state.confirmDeleteId = null; renderDashboard(); return; }
    var confDel = t.getAttribute('data-confirm-del');
    if (confDel) {
      await apiFetch('/api/owner/products/' + confDel, { method: 'DELETE' });
      state.confirmDeleteId = null;
      await refreshAllData(); flashNotice('Deleted outfit from store');
      return;
    }
    var saveStore = t.getAttribute('data-save-store');
    if (saveStore) {
      var nextOpen = saveStore === 'open' ? true : saveStore === 'closed' ? false : Boolean(state.store && state.store.is_open);
      var stName = document.getElementById('st-name');
      var stPhone = document.getElementById('st-phone');
      var stUpi = document.getElementById('st-upi');
      var stPin = document.getElementById('st-pin');
      var stNote = document.getElementById('st-status-note');
      var stBanner = document.getElementById('st-banner-note');
      var stTag = document.getElementById('st-hero-tagline');
      var stHead = document.getElementById('st-hero-headline');
      var stPara = document.getElementById('st-hero-para');
      var stPic = document.getElementById('st-hero-pic');
      await apiFetch('/api/owner/store-status', {
        method: 'POST',
        body: JSON.stringify({
          is_open: nextOpen,
          store_name: stName ? stName.value : undefined,
          admin_phone: stPhone ? stPhone.value : undefined,
          upi_id: stUpi ? stUpi.value : undefined,
          owner_pin: stPin && stPin.value.trim() ? stPin.value.trim() : undefined,
          status_note: stNote ? stNote.value : undefined,
          banner_note: stBanner ? stBanner.value : undefined,
          hero_tagline: stTag ? stTag.value : undefined,
          hero_headline: stHead ? stHead.value : undefined,
          hero_paragraph: stPara ? stPara.value : undefined,
          hero_picture: state.heroPictureDraft || (stPic && stPic.value !== 'Custom uploaded photo' ? stPic.value : undefined),
        }),
      });
      await refreshAllData(); flashNotice('Saved homepage text, photo & shop details');
      return;
    }

    // POS events
    var posScan = t.getAttribute('data-pos-scan');
    if (posScan) { scanPosBarcode(posScan); return; }
    if (t.id === 'pos-clear-btn') { state.posLines = []; renderDashboard(); return; }
    var posPm = t.getAttribute('data-pos-pm');
    if (posPm) { state.posPaymentMethod = posPm; renderDashboard(); return; }
    if (t.id === 'pos-offline-btn') { state.posOfflineMode = !state.posOfflineMode; renderDashboard(); return; }
    if (t.id === 'pos-load-cust-btn') {
      state.posPhone = document.getElementById('pos-cust-phone').value;
      loadPosCustomer(state.posPhone);
      return;
    }
    if (t.id === 'pos-redeem-btn') {
      var sub = state.posLines.reduce(function (s, l) { return s + l.price_paise * l.qty; }, 0);
      var tx = state.posLines.reduce(function (s, l) { return s + Math.round((l.price_paise * l.qty * l.tax_rate_bps) / 10000); }, 0);
      var mx = Math.min((state.posCustomer && state.posCustomer.points_balance) || 0, Math.floor((sub + tx) / 100));
      state.posRedeemPts = state.posRedeemPts > 0 ? 0 : mx;
      renderDashboard();
      return;
    }
    if (t.id === 'pos-sync-btn') {
      var syncR = await apiFetch('/api/pos/sync-offline', { method: 'POST' });
      if (syncR.ok) { state.posPendingSync = 0; await refreshAllData(); }
      return;
    }
    if (t.id === 'pos-complete-btn' && state.posLines.length > 0) {
      state.posError = '';
      var resPos = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: state.posName,
          customer_phone: state.posPhone,
          channel: 'in_store_pos',
          payment_method: state.posPaymentMethod,
          points_to_redeem: state.posRedeemPts,
          sync_state: state.posOfflineMode ? 'pending_offline_sync' : 'synced',
          items: state.posLines.map(function (l) { return { variant_id: l.variant_id, qty: l.qty }; }),
        }),
      });
      var jPos = await resPos.json();
      if (resPos.ok) {
        if (state.posOfflineMode) state.posPendingSync += 1;
        state.posLastReceipt = {
          txnId: jPos.transaction.id,
          totalPaise: jPos.transaction.total_paise,
          earnedPts: Math.floor(jPos.transaction.total_paise / 10000),
        };
        state.posLines = [];
        state.posRedeemPts = 0;
        await loadPosCustomer(state.posPhone);
        await refreshAllData();
      } else {
        state.posError = jPos.error || 'Could not complete in-store sale.';
        renderDashboard();
      }
      return;
    }
  });

  document.addEventListener('change', async function (e) {
    var t = e.target;
    if (!(t instanceof HTMLElement)) return;

    var paySel = t.getAttribute('data-ord-pay');
    if (paySel) {
      state.ordersError = '';
      var pUpd = await apiFetch('/api/owner/orders/' + paySel + '/update', { method: 'POST', body: JSON.stringify({ payment_status: t.value, owner_approval: 'confirmed' }) });
      if (!pUpd.ok) { var pjErr = await pUpd.json(); state.ordersError = pjErr.error || 'Could not update payment status.'; }
      await refreshAllData();
      return;
    }
    var delivSel = t.getAttribute('data-ord-deliv');
    if (delivSel) {
      state.ordersError = '';
      var dUpd = await apiFetch('/api/owner/orders/' + delivSel + '/update', { method: 'POST', body: JSON.stringify({ delivery_status: t.value }) });
      if (!dUpd.ok) { var djErr = await dUpd.json(); state.ordersError = djErr.error || 'Could not update delivery stage.'; }
      await refreshAllData();
      return;
    }
    if (t.id === 'new-prod-gender' || t.id === 'new-prod-age') {
      if (t.id === 'new-prod-gender') state.addForm.gender = t.value;
      else state.addForm.age_group = t.value;
      if (state.addForm.age_group === 'kids' || state.addForm.age_group === 'toddler') {
        state.addForm.sizes = state.addForm.age_group === 'toddler' ? '2-3Y, 4-5Y' : '4-5Y, 6-7Y';
      } else {
        state.addForm.sizes = 'S, M, L, XL';
      }
      if (state.addPhotoAuto) {
        var autoNow = pickAutoStudioImages(state.addForm.gender, state.addForm.age_group, state.addForm.category);
        state.addPhotoUrl = autoNow.image_url;
        state.addModelPhotoUrl = autoNow.model_image_url;
      }
      renderDashboard();
      return;
    }
    if (t.id === 'new-prod-avail') { state.addForm.avail = t.value; return; }
    if (t.id === 'new-prod-gallery') { state.addPhotoAuto = false; state.addPhotoUrl = t.value; renderDashboard(); return; }
    if (t.id === 'new-prod-model-gallery') { state.addPhotoAuto = false; state.addModelPhotoUrl = t.value; renderDashboard(); return; }
    if (t.id === 'new-prod-upload' && t.files && t.files[0]) {
      readResizedPhoto(t.files[0], function (url) { state.addPhotoAuto = false; state.addPhotoUrl = url; renderDashboard(); });
      return;
    }
    if (t.id === 'hero-photo-upload' && t.files && t.files[0]) {
      readResizedPhoto(t.files[0], function (url) { state.heroPictureDraft = url; renderDashboard(); });
      return;
    }
    var galProd = t.getAttribute('data-gallery-prod');
    if (galProd) { state.editOutfitPhotoDraft[galProd] = t.value; renderDashboard(); return; }
    var modelGalProd = t.getAttribute('data-model-gallery-prod');
    if (modelGalProd) { state.editOutfitModelDraft[modelGalProd] = t.value; renderDashboard(); return; }
    var upProd = t.getAttribute('data-upload-prod');
    if (upProd && t.files && t.files[0]) {
      readResizedPhoto(t.files[0], function (url) { state.editOutfitPhotoDraft[upProd] = url; renderDashboard(); });
      return;
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!(t instanceof HTMLElement)) return;
    if (t.id === 'new-prod-name') { state.addForm.name = t.value; return; }
    if (t.id === 'new-prod-price') { state.addForm.price = t.value; return; }
    if (t.id === 'new-prod-fabric') { state.addForm.fabric = t.value; return; }
    if (t.id === 'new-prod-sizes') { state.addForm.sizes = t.value; return; }
    if (t.id === 'new-prod-stock') { state.addForm.stock = t.value; return; }
    if (t.id === 'new-prod-limit') { state.addForm.limit = t.value; return; }
    if (t.id === 'new-prod-cat') {
      state.addForm.category = t.value;
      if (state.addPhotoAuto) {
        var matchedCat = pickAutoStudioImages(state.addForm.gender, state.addForm.age_group, state.addForm.category);
        state.addPhotoUrl = matchedCat.image_url;
        state.addModelPhotoUrl = matchedCat.model_image_url;
        var prevImg = document.getElementById('new-prod-preview-img');
        var prevMod = document.getElementById('new-prod-model-preview');
        var galSel = document.getElementById('new-prod-gallery');
        var modSel = document.getElementById('new-prod-model-gallery');
        if (prevImg) prevImg.src = state.addPhotoUrl;
        if (prevMod) prevMod.src = state.addModelPhotoUrl;
        if (galSel) galSel.value = state.addPhotoUrl;
        if (modSel) modSel.value = state.addModelPhotoUrl;
      }
      return;
    }
    if (t.id === 'owner-catalog-search') {
      state.catalogSearch = t.value || '';
      var caret = t.selectionStart;
      renderDashboard();
      var fresh = document.getElementById('owner-catalog-search');
      if (fresh) { fresh.focus(); if (caret != null) fresh.setSelectionRange(caret, caret); }
      return;
    }
    if (t.id === 'st-hero-pic') {
      if (t.value !== 'Custom uploaded photo') state.heroPictureDraft = t.value;
      return;
    }
    var edImgId = t.getAttribute('data-ed-img-input');
    if (edImgId && t.value !== 'Uploaded photo ready to save') {
      state.editOutfitPhotoDraft[edImgId] = t.value;
    }
  });

  document.addEventListener('submit', async function (e) {
    var form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id === 'wa-send-form') {
      e.preventDefault();
      var box = document.getElementById('wa-chat-input');
      var txt = (box ? box.value : '').trim();
      var activeCust = state.customers.find(function (c) { return c.whatsapp_phone === state.selectedPhone; }) || state.customers[0];
      if (!activeCust || !txt || state.waSending) return;
      state.waSending = true;
      renderDashboard();
      await apiFetch('/api/owner/whatsapp/send-customer', {
        method: 'POST',
        body: JSON.stringify({ customer_phone: activeCust.whatsapp_phone, body_text: txt }),
      });
      state.waSending = false;
      await refreshAllData();
    } else if (form.id === 'add-outfit-form') {
      e.preventDefault();
      var sizesRaw = (document.getElementById('new-prod-sizes').value || 'S, M, L').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var limRaw = Number(document.getElementById('new-prod-limit').value);
      var res = await apiFetch('/api/owner/products', {
        method: 'POST',
        body: JSON.stringify({
          name: document.getElementById('new-prod-name').value,
          price_inr: Number(document.getElementById('new-prod-price').value),
          gender: document.getElementById('new-prod-gender').value,
          age_group: document.getElementById('new-prod-age').value,
          category: document.getElementById('new-prod-cat').value,
          fabric: document.getElementById('new-prod-fabric').value,
          sizes: sizesRaw.length ? sizesRaw : ['One Size'],
          stock_per_size: Math.max(0, Number(document.getElementById('new-prod-stock').value) || 0),
          availability_status: document.getElementById('new-prod-avail').value,
          max_qty_per_order: limRaw > 0 ? limRaw : null,
          image_url: state.addPhotoAuto ? 'auto' : state.addPhotoUrl,
          model_image_url: state.addPhotoAuto ? 'auto' : state.addModelPhotoUrl,
        }),
      });
      if (res.ok) {
        state.showAddForm = false;
        state.addForm.name = '';
        state.addForm.price = '';
        state.addForm.limit = '';
        await refreshAllData();
        flashNotice('Added new outfit to your storefront');
      } else {
        var j = await res.json();
        state.catalogError = j.error || 'Could not add outfit.';
        renderDashboard();
      }
    } else if (form.id === 'pos-scan-form') {
      e.preventDefault();
      var codeIn = document.getElementById('pos-barcode-in');
      if (codeIn && codeIn.value.trim()) {
        scanPosBarcode(codeIn.value);
      }
    }
  });

  // Boot: check saved owner session
  U.applySavedTheme();
  if (state.token) {
    apiFetch('/api/owner/session').then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.authenticated) {
        refreshAllData();
        loadPosCustomer(state.posPhone);
      } else {
        state.token = '';
        sessionStorage.removeItem('kl_owner_token');
        updateHeaderState(false);
      }
    }).catch(function () { updateHeaderState(false); });
  } else {
    updateHeaderState(false);
  }
})();
