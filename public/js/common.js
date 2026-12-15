/* ============================================================================
 *  KAYA & LOOM — SHARED PLAIN JAVASCRIPT HELPERS
 *  Simple browser helper functions (no React, Angular, or complex frameworks)
 * ============================================================================ */

window.ShopUtils = {
  formatInr: function (paise) {
    var val = Number(paise) || 0;
    return (
      '₹' +
      (val / 100).toLocaleString('en-IN', {
        minimumFractionDigits: val % 100 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
      })
    );
  },

  escapeHtml: function (str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  safeUrl: function (url) {
    var raw = String(url || '').trim();
    if (!raw) return '';
    if (
      raw.indexOf('/') === 0 ||
      raw.indexOf('https://') === 0 ||
      raw.indexOf('http://') === 0 ||
      raw.indexOf('data:image/') === 0
    ) {
      return raw;
    }
    return '';
  },

  formatPhoneDisplay: function (phone) {
    var clean = String(phone || '').replace(/\D/g, '');
    if (clean.indexOf('91') === 0 && clean.length === 12) {
      return '+91 ' + clean.slice(2, 7) + ' ' + clean.slice(7);
    }
    return clean || '+91 98201 14455';
  },

  toggleOverlay: function (el, show) {
    if (!el) return;
    if (show) {
      el.classList.remove('hidden');
      el.classList.add('flex');
    } else {
      el.classList.add('hidden');
      el.classList.remove('flex');
    }
  },

  toggleInlineFlex: function (el, show) {
    if (!el) return;
    if (show) {
      el.classList.remove('hidden');
      el.classList.add('inline-flex');
    } else {
      el.classList.add('hidden');
      el.classList.remove('inline-flex');
    }
  },

  applySavedTheme: function () {
    var isDark = localStorage.getItem('kl_theme') === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    var label = document.getElementById('theme-label');
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
    return isDark;
  },

  toggleTheme: function () {
    var nextDark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', nextDark);
    localStorage.setItem('kl_theme', nextDark ? 'dark' : 'light');
    var label = document.getElementById('theme-label');
    if (label) label.textContent = nextDark ? 'Light' : 'Dark';
  },

  icons: {
    whatsapp:
      '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    bag:
      '<svg class="w-8 h-8 mb-2 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    heartFilled:
      '<svg class="w-4 h-4 fill-[#9B6A6C] text-[#9B6A6C]" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    heartOutline:
      '<svg class="w-4 h-4 text-stone-600 dark:text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  },
};
