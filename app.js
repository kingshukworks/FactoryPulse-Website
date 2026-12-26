// Interactive preview switcher, mobile navigation, APK auto-detection, and download toast.
(function () {
  const WEBSITE_DOWNLOADS_API =
    'https://api.github.com/repos/kingshukworks/FactoryPulse-Website/contents/downloads';
  const APP_ROOT_API =
    'https://api.github.com/repos/kingshukworks/FactoryPulse/contents';

  const tabs = document.querySelectorAll('.preview-tab');
  const panels = document.querySelectorAll('.phone-screen');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.screen;

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      panels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.panel === target);
      });
    });
  });

  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileMenu.hidden;
      mobileMenu.hidden = isOpen;
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const toast = document.getElementById('downloadToast');
  const toastClose = document.getElementById('toastClose');
  let toastTimer = null;

  function showDownloadToast() {
    if (!toast) return;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 8000);
  }

  document.querySelectorAll('.js-download-apk').forEach((btn) => {
    btn.addEventListener('click', showDownloadToast);
  });

  if (toastClose && toast) {
    toastClose.addEventListener('click', () => {
      toast.hidden = true;
      clearTimeout(toastTimer);
    });
  }

  function parseSemver(name) {
    const match = name.match(/v?(\d+)\.(\d+)\.(\d+)/i);
    if (!match) return [0, 0, 0];
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }

  function pickNewestApk(items) {
    if (!Array.isArray(items)) return null;
    const apks = items.filter(
      (item) => item && item.type === 'file' && /\.apk$/i.test(item.name)
    );
    if (apks.length === 0) return null;
    apks.sort((a, b) => {
      const va = parseSemver(a.name);
      const vb = parseSemver(b.name);
      for (let i = 0; i < 3; i += 1) {
        if (vb[i] !== va[i]) return vb[i] - va[i];
      }
      return b.name.localeCompare(a.name);
    });
    return apks[0];
  }

  function formatMb(bytes) {
    if (!bytes || typeof bytes !== 'number') return null;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function extractVersion(filename) {
    const match = filename.match(/v?(\d+\.\d+\.\d+)/i);
    return match ? match[1] : null;
  }

  async function syncLatestWebsiteApk() {
    try {
      const res = await fetch(WEBSITE_DOWNLOADS_API, { cache: 'no-store' });
      if (!res.ok) return;
      const apk = pickNewestApk(await res.json());
      if (!apk) return;

      const filename = apk.name;
      const versionNum = extractVersion(filename);
      const sizeText = formatMb(apk.size);

      document.querySelectorAll('.js-download-apk').forEach((link) => {
        link.setAttribute('href', `downloads/${encodeURIComponent(filename)}`);
        link.setAttribute('download', filename);
      });

      document.querySelectorAll('.js-apk-filename').forEach((el) => {
        el.textContent = filename;
      });

      if (versionNum) {
        document.querySelectorAll('.js-apk-version').forEach((el) => {
          el.textContent = `v${versionNum}`;
        });
        document.querySelectorAll('.js-apk-version-num').forEach((el) => {
          el.textContent = versionNum;
        });
      }

      if (sizeText) {
        document.querySelectorAll('.js-apk-size').forEach((el) => {
          el.textContent = sizeText;
        });
      }
    } catch (_) {
      // Keep built-in defaults if offline or rate-limited.
    }
  }

  async function syncLatestGithubMirror() {
    try {
      const res = await fetch(APP_ROOT_API, { cache: 'no-store' });
      if (!res.ok) return;
      const apk = pickNewestApk(await res.json());
      if (!apk) return;

      document.querySelectorAll('.js-github-mirror').forEach((link) => {
        link.setAttribute(
          'href',
          `https://github.com/kingshukworks/FactoryPulse/raw/main/${encodeURIComponent(apk.name)}`
        );
        link.setAttribute('download', apk.name);
      });
    } catch (_) {
      // Keep built-in mirror URL if offline or rate-limited.
    }
  }

  syncLatestWebsiteApk();
  syncLatestGithubMirror();
})();
