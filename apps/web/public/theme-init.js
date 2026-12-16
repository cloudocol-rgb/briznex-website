(() => {
  const key = 'briznex-theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const isTheme = (value) => value === 'light' || value === 'dark' || value === 'system';
  const url = new URL(location.href);
  const incoming = url.searchParams.get(key);
  let preference = 'system';

  try {
    const saved = localStorage.getItem(key);
    if (isTheme(saved)) preference = saved;
  } catch {
    // System still works without storage.
  }
  if (isTheme(incoming)) {
    preference = incoming;
    try {
      localStorage.setItem(key, incoming);
    } catch {
      // The incoming choice still applies to this visit.
    }
  }
  if (url.searchParams.has(key)) {
    url.searchParams.delete(key);
    history.replaceState(history.state, '', url);
  }

  function applyTheme() {
    root.dataset.theme = root.dataset.themePreference === 'system'
      ? system.matches ? 'dark' : 'light'
      : root.dataset.themePreference;
  }

  root.dataset.themePreference = preference;
  applyTheme();
  new MutationObserver(applyTheme).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme-preference'],
  });
  system.addEventListener('change', applyTheme);
  addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      root.dataset.themePreference = isTheme(event.newValue) ? event.newValue : 'system';
    }
  });
})();
