'use client';

import { useSyncExternalStore } from 'react';

const themeKey = 'briznex-theme';

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === 'dark',
    () => false,
  );
  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';

  function toggleTheme() {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.themePreference = theme;
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // The current page still switches theme.
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className="inline-flex size-(--control-h) shrink-0 items-center justify-center rounded-md border border-line-input bg-surface text-fg hover:bg-canvas"
    >
      <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path className="bx-theme-moon" d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z" />
        <g className="bx-theme-sun">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3L4.93 19.07" />
        </g>
      </svg>
    </button>
  );
}
