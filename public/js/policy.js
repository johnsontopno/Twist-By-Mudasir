/* ============================================================================
 *  KAYA & LOOM — CANCELLATION POLICY PAGE SCRIPT
 * ============================================================================ */

(function () {
  var U = window.ShopUtils;

  async function initPolicyPage() {
    U.applySavedTheme();
    document.getElementById('theme-toggle-btn').addEventListener('click', U.toggleTheme);

    try {
      var res = await fetch('/api/catalog');
      if (!res.ok) return;
      var data = await res.json();
      var store = data.store || {};
      var storeName = store.store_name || 'Twist by Mudasir';
      var phone = store.admin_phone || '919820114455';

      var brandText = document.getElementById('policy-brand-text');
      if (brandText) brandText.textContent = storeName;
      document.getElementById('policy-store-kicker').textContent = storeName;
      document.getElementById('policy-wa-number').textContent = U.formatPhoneDisplay(phone);
      document.getElementById('policy-wa-cta').href =
        'https://wa.me/' +
        encodeURIComponent(phone) +
        '?text=' +
        encodeURIComponent(
          'Hi ' + storeName + ', I would like to request an order cancellation. Please find my payment receipt and Order ID attached below:'
        );
    } catch (_err) {
      // Keeps static fallback values visible if offline
    }
  }

  initPolicyPage();
})();
