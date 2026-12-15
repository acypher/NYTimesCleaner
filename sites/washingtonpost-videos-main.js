/**
 * MAIN world: block Washington Post Orca player videos that start on their own.
 *
 * The homepage lead video (video[data-testid="orca-video"]) is rendered with the
 * autoplay attribute and also started via HTMLVideoElement.play(). Both paths are
 * held paused until the user clicks or presses a key inside that player.
 *
 * Defaults on; the popup can disable it (nytCleanerAutoplayBlock).
 */
(function() {
  const h = window.location.hostname;
  const onWapo =
    h === 'www.washingtonpost.com' ||
    h === 'washingtonpost.com' ||
    (typeof h === 'string' && h.endsWith('.washingtonpost.com'));
  if (!onWapo) return;

  const STORAGE_KEY = 'nytCleanerAutoplayBlock';
  const PREFS_READY_KEY = 'nytCleanerPrefsReady';

  function noAutoplayEnabled() {
    try {
      if (sessionStorage.getItem(PREFS_READY_KEY) !== '1') return null;
      const value = sessionStorage.getItem(STORAGE_KEY);
      if (value === '0') return false;
      if (value === '1') return true;
    } catch (_) {}
    return true;
  }

  const enabled = noAutoplayEnabled();
  if (enabled === false) return;
  if (enabled === null) {
    if (window.__nunusWapoMainWaitingForPrefs) return;
    window.__nunusWapoMainWaitingForPrefs = true;
    const startedAt = Date.now();
    const waitForPrefs = () => {
      const nextEnabled = noAutoplayEnabled();
      if (nextEnabled === false) return;
      if (nextEnabled === true || Date.now() - startedAt > 1000) {
        installWapoAutoplayBlocker();
        return;
      }
      requestAnimationFrame(waitForPrefs);
    };
    requestAnimationFrame(waitForPrefs);
    return;
  }

  installWapoAutoplayBlocker();

  function installWapoAutoplayBlocker() {
    if (window.__nunusWapoMainAutoplayLoaded) return;
    window.__nunusWapoMainAutoplayLoaded = true;

    const PLAY_ALLOWED = 'nunusWapoPlayAllowed';
    const PLAYER_SELECTOR = '[data-testid="orca-wrapper"]';
    const VIDEO_SELECTOR = 'video[data-testid="orca-video"]';

    function isOrcaVideo(el) {
      try {
        return el instanceof HTMLVideoElement && el.matches(VIDEO_SELECTOR);
      } catch (_) {
        return false;
      }
    }

    function isAllowed(video) {
      return video.dataset[PLAY_ALLOWED] === '1';
    }

    function holdPaused(video) {
      if (video.hasAttribute('autoplay')) video.removeAttribute('autoplay');
      try {
        video.autoplay = false;
      } catch (_) {}
      try {
        video.pause();
      } catch (_) {}
    }

    function scanVideo(video) {
      if (!isOrcaVideo(video)) return;
      if (!isAllowed(video)) holdPaused(video);
    }

    function scanTree(node) {
      if (!node || node.nodeType !== Node.ELEMENT_NODE) return;
      if (node instanceof HTMLVideoElement) {
        scanVideo(node);
        return;
      }
      if (node.querySelectorAll) node.querySelectorAll(VIDEO_SELECTOR).forEach(scanVideo);
    }

    const origPlay = HTMLVideoElement.prototype.play;
    HTMLVideoElement.prototype.play = function nunusWapoPlayGuard() {
      if (isOrcaVideo(this) && !isAllowed(this)) {
        holdPaused(this);
        return Promise.reject(new DOMException('NewsMinus blocked autoplay', 'NotAllowedError'));
      }
      return origPlay.apply(this, arguments);
    };

    // Native autoplay (the autoplay attribute) does not go through play().
    document.addEventListener(
      'play',
      e => {
        const video = e.target;
        if (isOrcaVideo(video) && !isAllowed(video)) holdPaused(video);
      },
      true
    );

    function grantGesture(e) {
      if (!e.isTrusted) return;
      for (const node of e.composedPath()) {
        if (!(node instanceof Element)) continue;
        const player = node.closest?.(PLAYER_SELECTOR);
        if (!player) continue;
        const video = player.querySelector(VIDEO_SELECTOR);
        if (video) video.dataset[PLAY_ALLOWED] = '1';
        return;
      }
    }

    document.addEventListener('pointerdown', grantGesture, true);
    document.addEventListener('keydown', grantGesture, true);

    function boot() {
      const root = document.documentElement;
      if (!root) return;
      document.querySelectorAll(VIDEO_SELECTOR).forEach(scanVideo);

      if (!window.__nunusWapoDocMo) {
        window.__nunusWapoDocMo = new MutationObserver(mutations => {
          for (const m of mutations) {
            if (m.type === 'attributes') {
              scanVideo(m.target);
              continue;
            }
            for (const n of m.addedNodes) scanTree(n);
          }
        });
        window.__nunusWapoDocMo.observe(root, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['autoplay', 'src']
        });
      }
    }

    boot();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
    }
  }
})();
