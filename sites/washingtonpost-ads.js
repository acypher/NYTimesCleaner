/**
 * Washington Post self-promotion cleanup.
 *
 * Removes The Post's own in-page subscribe boxes, newsletter sign-up cards and
 * brand-promo modules. The header "Subscribe" link is left alone. Uses the same
 * setting as the NYTimes self-ad cleanup (nytCleanerNoTimesAds). Defaults on.
 */
(function() {
  const ext = globalThis.browser ?? globalThis.chrome;
  const h = window.location.hostname;
  const onWapo =
    h === 'www.washingtonpost.com' ||
    h === 'washingtonpost.com' ||
    (typeof h === 'string' && h.endsWith('.washingtonpost.com'));
  if (!onWapo) return;

  const STORAGE_KEY = 'nytCleanerNoTimesAds';
  const ns = (window.__nytCleanerWapoAds = window.__nytCleanerWapoAds || {});

  const SELECTORS = [
    // Homepage grid cards
    '.card[data-feature-name^="newsletter"]',
    '.card[data-feature-name^="frontsbrand-promo"]',
    // Same modules outside the homepage grid
    '[data-qa="sc-newsletter-signup"]',
    '[data-testid="brand-promo-module"]',
    // "Stay ahead of what's ahead. Save and subscribe" box
    '.hide-for-print:has(> div > div > [data-qa="inline-subs-cta-btn"])'
  ];
  const SELECTOR = SELECTORS.join(',');

  function isEnabledFromSession() {
    try {
      const value = sessionStorage.getItem(STORAGE_KEY);
      if (value === '0') return false;
      if (value === '1') return true;
    } catch (_) {}
    return true;
  }

  function removeAds(root) {
    if (!ns.enabled || !root?.querySelectorAll) return;
    try {
      root.querySelectorAll(SELECTOR).forEach(el => el.remove());
    } catch (_) {}
  }

  function boot() {
    ns.enabled = isEnabledFromSession();
    if (!ns.enabled) return;

    const root = document.documentElement;
    if (!root) return;
    removeAds(root);

    if (ns.docMo) return;
    ns.docMo = new MutationObserver(mutations => {
      if (!ns.enabled) return;
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          if (!node.isConnected) continue;
          try {
            if (node.matches(SELECTOR)) {
              node.remove();
              continue;
            }
          } catch (_) {}
          removeAds(node);
          // The subscribe box matches on its children, so check the parent chain too.
          const box = node.closest?.('.hide-for-print');
          if (box?.matches?.(SELECTOR)) box.remove();
        }
      }
    });
    ns.docMo.observe(root, { childList: true, subtree: true });
  }

  function setEnabled(enabled) {
    ns.enabled = enabled;
    try {
      sessionStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
    } catch (_) {}
    if (enabled) boot();
  }

  boot();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  }

  try {
    ext?.storage?.local?.get({ [STORAGE_KEY]: true }, values => {
      setEnabled(values[STORAGE_KEY] !== false);
    });
    ext?.storage?.onChanged?.addListener((changes, area) => {
      if (area === 'local' && changes[STORAGE_KEY]) {
        setEnabled(changes[STORAGE_KEY].newValue !== false);
      }
    });
  } catch (_) {}
})();
