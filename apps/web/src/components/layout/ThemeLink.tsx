'use client';

import { useSyncExternalStore, type AnchorHTMLAttributes } from 'react';

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme-preference'],
  });
  return () => observer.disconnect();
}

/** Carry only the theme preference across the marketing and app origins. */
export function ThemeLink({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const preference = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.themePreference ?? 'system',
    () => null,
  );
  if (!preference) return <a href={href} {...props} />;

  const target = new URL(href);
  target.searchParams.set('briznex-theme', preference);
  return <a href={target.href} {...props} />;
}
