(function () {
  try {
    var root = document.documentElement;
    var stored = null;
    try { stored = window.localStorage.getItem('theme'); } catch (e) {}
    var theme = stored === 'light' || stored === 'dark' ? stored : 'system';
    if (theme === 'system') {
      delete root.dataset.theme;
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.resolvedTheme = prefersDark ? 'dark' : 'light';
    } else {
      root.dataset.theme = theme;
      root.dataset.resolvedTheme = theme;
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', root.dataset.resolvedTheme === 'dark' ? '#0d0d0f' : '#ffffff');
    // Keep system resolution in sync.
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
        if (!root.dataset.theme) {
          root.dataset.resolvedTheme = e.matches ? 'dark' : 'light';
          var m = document.querySelector('meta[name="theme-color"]');
          if (m) m.setAttribute('content', e.matches ? '#0d0d0f' : '#ffffff');
        }
      });
    }
  } catch (e) {}
})();
