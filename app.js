// Interactive preview switcher, mobile navigation, and APK download helper toast.
(function () {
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
})();
