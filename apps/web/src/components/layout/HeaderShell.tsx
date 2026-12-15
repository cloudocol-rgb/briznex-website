'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import type { NavItem } from '@/config/navigation';
import { ThemeToggle } from './ThemeToggle';

interface HeaderShellProps {
  brand: ReactNode;
  items: readonly NavItem[];
  cta: { label: string; compactLabel: string; href: string };
  /** Link to the Briznex application's sign-in page (an external URL). */
  signIn: { label: string; href: string };
}

/**
 * The header's only client logic: current-page state (aria-current) and the mobile menu
 * disclosure (D76). The menu is in-flow (not a modal); Escape closes it and returns focus to the
 * trigger; choosing a link or reaching the desktop breakpoint closes it.
 */
export function HeaderShell({ brand, items, cta, signIn }: HeaderShellProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const pathname = usePathname();
  const isCurrent = (href: string) => href.split('#')[0] === pathname;
  // A link chosen in the mobile menu disappears with the menu, so focus would fall back to <body>.
  // Move it to the start of the main content instead (WCAG 2.4.3).
  const focusMainOnRoute = useRef(false);
  const focusMain = () => document.getElementById('main')?.focus({ preventScroll: true });
  const chooseMobileLink = (href: string) => {
    setOpen(false);
    if (isCurrent(href)) requestAnimationFrame(focusMain);
    else focusMainOnRoute.current = true;
  };

  useEffect(() => {
    if (!focusMainOnRoute.current) return;
    focusMainOnRoute.current = false;
    focusMain();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const onChange = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);

  return (
    <>
      <Container className="flex min-h-(--header-h) items-center gap-3 lg:min-h-(--header-h-lg)">
        {brand}
        <nav aria-label="Main" className="ml-3 hidden gap-4 lg:flex xl:ml-12 xl:gap-8">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? 'page' : undefined}
              className="inline-flex min-h-(--control-h) items-center text-[15px] font-medium text-fg-secondary no-underline hover:text-fg aria-[current=page]:text-fg aria-[current=page]:shadow-[inset_0_-2px_0_var(--color-selected)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Button href={signIn.href} variant="secondary" size="header" className="max-lg:hidden" preserveTheme>
            {signIn.label}
          </Button>
          {/* The mobile menu repeats this action on narrow screens. */}
          <div className={open ? 'invisible max-[30rem]:hidden' : 'max-[30rem]:hidden'}>
            <Button href={cta.href} size="header" current={isCurrent(cta.href)}>
              <span className="lg:hidden">{cta.compactLabel}</span>
              <span className="hidden lg:inline">{cta.label}</span>
            </Button>
          </div>
          <button
            ref={trigger}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-(--menu-button) shrink-0 items-center justify-center rounded-md border border-line-input bg-surface text-fg hover:bg-canvas lg:hidden"
          >
            <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true" focusable="false">
              <path
                d={open ? 'M5 5l10 10M15 5L5 15' : 'M3 6h14M3 10h14M3 14h14'}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </Container>
      <div id={panelId} hidden={!open} className="border-t border-line-subtle bg-surface lg:hidden">
        <Container className="pt-1 pb-5">
          <nav aria-label="Main">
            <ul>
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => chooseMobileLink(item.href)}
                    aria-current={isCurrent(item.href) ? 'page' : undefined}
                    className="flex min-h-(--nav-row-h) items-center justify-between border-b border-line-subtle text-[17px] font-[550] text-fg no-underline after:text-fg-muted after:content-['→'] aria-[current=page]:text-fg-link aria-[current=page]:after:text-fg-brand"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-4" onClick={() => chooseMobileLink(cta.href)}>
            <Button href={cta.href} size="lg" className="w-full" current={isCurrent(cta.href)}>
              {cta.label}
            </Button>
          </div>
          <Button href={signIn.href} variant="secondary" size="lg" className="mt-3 w-full" preserveTheme>
            {signIn.label}
          </Button>
        </Container>
      </div>
    </>
  );
}
