/*
 * Theme pre-paint script (design system 3.3).
 * Runs in <head> before first paint: applies the stored choice so there is
 * no flash of the wrong theme. Stored in localStorage["ds-theme"] as
 * "light", "dark" or "system". Only a stored "light" or "dark" sets the
 * attribute; "system", nothing stored, or storage unavailable leaves no
 * attribute so the page follows prefers-color-scheme via the tokens'
 * media-query block (system is the default).
 */
(function () {
  var t = null;
  try {
    t = localStorage.getItem('ds-theme');
  } catch (e) {
    /* Storage unavailable (restricted context): no attribute, so the OS preference decides. */
  }
  if (t === 'dark' || t === 'light') {
    document.documentElement.setAttribute('data-theme', t);
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
})();
