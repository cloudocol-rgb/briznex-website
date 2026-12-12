'use client';

import { useEffect, useRef } from 'react';

/**
 * Cloudflare Turnstile widget for the STAGING test form only (WP-07C). Rendered only when a
 * non-production build sets NEXT_PUBLIC_TURNSTILE_SITE_KEY; production builds fail if it is set,
 * and the test form is never compiled into production. The script comes from
 * challenges.cloudflare.com, which only the non-production CSP allows (generate-headers.ts).
 * Tokens are single use: the form takes the current token on submit and the widget is reset.
 */
interface TurnstileApi {
  render(element: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId?: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let currentWidget: string | null = null;

function loadScript(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  return new Promise((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (!script) {
      script = document.createElement('script');
      script.src = SCRIPT_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')),
    );
    script.addEventListener('error', () => reject(new Error('turnstile')));
  });
}

/** Clears the used token so the next submission needs a fresh challenge. */
export function resetTurnstile(): void {
  if (currentWidget && window.turnstile) window.turnstile.reset(currentWidget);
}

export function TurnstileWidget({
  siteKey,
  onToken,
}: {
  siteKey: string;
  onToken: (token: string | null) => void;
}) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let id: string | null = null;
    loadScript()
      .then((turnstile) => {
        if (cancelled || !container.current) return;
        id = turnstile.render(container.current, {
          sitekey: siteKey,
          action: 'early_access',
          theme: 'light',
          size: 'flexible',
          callback: (token: string) => onToken(token),
          'expired-callback': () => onToken(null),
          'error-callback': () => onToken(null),
        });
        currentWidget = id;
      })
      .catch(() => onToken(null));
    return () => {
      cancelled = true;
      if (id && window.turnstile) window.turnstile.remove(id);
      currentWidget = null;
    };
  }, [siteKey, onToken]);

  return (
    <div className="grid gap-2">
      <p className="text-small font-semibold">Spam check (staging)</p>
      <div ref={container} />
    </div>
  );
}
