/**
 * Washington Post (isolated world): strip autoplay from Orca player videos and
 * pause them until the user interacts with that player. Programmatic play() is
 * blocked in washingtonpost-videos-main.js (MAIN world), which also records the
 * user's click/keypress on the shared data-nunus-wapo-play-allowed attribute.
 *
 * Defaults on; the popup can disable it. document_start; MutationObserver singleton.
 */
(function() {
  const ext = globalThis.browser ?? globalThis.chrome;
  const h = window.location.hostname;
  const onWapo =
    h === 'www.washingtonpost.com' ||
    h === 'washingtonpost.com' ||
    (typeof h === 'string' && h.endsWith('.washingtonpost.com'));
  if (!onWapo) return;

  const STORAGE_KEY = 'nytCleanerAutoplayBlock';
  const VIDEO_SELECTOR = 'video[data-testid="orca-video"]';
  const ns = (window.__nunusWapoVideos = window.__nunusWapoVideos || {});

  function isEnabledFromSession() {
    try {
      const value = sessionStorage.getItem(STORAGE_KEY);
      if (value === '0') return false;
      if (value === '1') return true;
    } catch (_) {}
    return true;
  }

  function isAllowed(el) {
    return el.dataset.nunusWapoPlayAllowed === '1';
  }

  function applyVideo(el) {
    if (ns.enabled === false) return;
    if (!(el instanceof HTMLVideoElement) || !el.matches(VIDEO_SELECTOR)) return;
    if (isAllowed(el)) return;

    if (el.hasAttribute('autoplay')) el.removeAttribute('autoplay');
    try {
      el.autoplay = false;
    } catch (_) {}
    try {
      el.pause();
    } catch (_) {}

    if (el.dataset.nunusWapoVideoPatched === '1') return;
    el.dataset.nunusWapoVideoPatched = '1';
    el.addEventListener(
      'playing',
      () => {
        if (ns.enabled !== false && !isAllowed(el)) {
          try {
            el.pause();
          } catch (_) {}
        }
      },
      true
    );
  }

  function scanSubtree(node) {
    if (ns.enabled === false) return;
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return;
    if (node instanceof HTMLVideoElement) {
      applyVideo(node);
      return;
    }
    if (node.querySelectorAll) node.querySelectorAll(VIDEO_SELECTOR).forEach(applyVideo);
  }

  function boot() {
    ns.enabled = isEnabledFromSession();
    if (!ns.enabled) return;
    const root = document.documentElement;
    if (!root) return;
    scanSubtree(root);

    if (ns.docMoAttached) return;
    ns.docMoAttached = true;
    ns.docMo = new MutationObserver(mutations => {
      for (const m of mutations) {
        for (const n of m.addedNodes) {
          if (n.nodeType === Node.ELEMENT_NODE) scanSubtree(n);
        }
      }
    });
    ns.docMo.observe(root, { childList: true, subtree: true });
  }

  boot();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  }

  try {
    ext?.storage?.local?.get({ [STORAGE_KEY]: true }, values => {
      ns.enabled = values[STORAGE_KEY] !== false;
      try {
        sessionStorage.setItem(STORAGE_KEY, ns.enabled ? '1' : '0');
      } catch (_) {}
      if (ns.enabled) boot();
    });
    ext?.storage?.onChanged?.addListener((changes, area) => {
      if (area !== 'local' || !changes[STORAGE_KEY]) return;
      ns.enabled = changes[STORAGE_KEY].newValue !== false;
      try {
        sessionStorage.setItem(STORAGE_KEY, ns.enabled ? '1' : '0');
      } catch (_) {}
      if (ns.enabled) boot();
    });
  } catch (_) {}
})();
