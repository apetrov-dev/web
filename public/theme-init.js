/*
 * Theme pre-paint script (design system 3.3).
 * Runs in <head> before first paint: applies the stored choice so there is
 * no flash of the wrong theme. Stored in localStorage["ds-theme"] as
 * "light", "dark" or "system". "system" removes the attribute so the page
 * follows prefers-color-scheme via the tokens' media-query block.
 */
(function () {
  var t = null;
  try {
    t = localStorage.getItem('ds-theme');
  } catch (e) {
    /* Storage unavailable (restricted context): keep the light default. */
  }
  if (t === 'dark' || t === 'light') {
    document.documentElement.setAttribute('data-theme', t);
  } else if (t === 'system') {
    document.documentElement.removeAttribute('data-theme');
  }
})();
