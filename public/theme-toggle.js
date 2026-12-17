/*
 * Theme selector wiring (design system 3.3).
 * The header selector is a segmented control of three buttons
 * ([data-theme-set]) that becomes a single cycling button ([data-theme-cycle])
 * below 768px. The choice persists in localStorage["ds-theme"] as "light",
 * "dark" or "system"; "system" follows the OS preference and survives a
 * reload via theme-init.js.
 */
(function () {
  var ORDER = ['light', 'dark', 'system'];

  function storedTheme() {
    var t = null;
    try {
      t = localStorage.getItem('ds-theme');
    } catch (e) {
      /* ignore */
    }
    return ORDER.indexOf(t) > -1 ? t : 'light';
  }

  function applyTheme(mode) {
    var root = document.documentElement;
    if (mode === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', mode);
    }
    try {
      localStorage.setItem('ds-theme', mode);
    } catch (e) {
      /* ignore */
    }
    document.querySelectorAll('[data-theme-set]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === mode));
    });
    var cycle = document.querySelector('[data-theme-cycle]');
    if (cycle) {
      cycle.textContent = mode.charAt(0).toUpperCase() + mode.slice(1);
    }
  }

  document.querySelectorAll('[data-theme-set]').forEach(function (b) {
    b.addEventListener('click', function () {
      applyTheme(b.getAttribute('data-theme-set'));
    });
  });

  var cycleBtn = document.querySelector('[data-theme-cycle]');
  if (cycleBtn) {
    cycleBtn.addEventListener('click', function () {
      applyTheme(ORDER[(ORDER.indexOf(storedTheme()) + 1) % ORDER.length]);
    });
  }

  /* Sync the control with the theme applied before paint. */
  applyTheme(storedTheme());

  /* Below 1024px the nav links sit behind the Menu button (design system 8.1). */
  var nav = document.querySelector('header.nav');
  var menuBtn = document.querySelector('[data-menu-toggle]');
  if (nav && menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }
})();
