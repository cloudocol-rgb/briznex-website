'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { NavItem } from '@/config/navigation';
import { Container } from '@/components/ui/Container';

interface HeaderShellProps {
  brand: ReactNode;
  desktopNav: ReactNode;
  cta: ReactNode;
  mobileItems: readonly NavItem[];
  mobileCta: ReactNode;
}

/**
 * The header's only client logic: the mobile menu disclosure (D76).
 * In-flow panel (not a modal), aria-expanded on the trigger, Escape closes and returns focus,
 * choosing a link closes it, and it closes when the viewport reaches the desktop layout.
 */
export function HeaderShell({ brand, desktopNav, cta, mobileItems, mobileCta }: HeaderShellProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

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
        {desktopNav}
        <div className="ml-auto flex items-center gap-2">
          {/* The compact CTA is hidden while the menu (which repeats it) is open (F-12). */}
          {/* Below 360 px the compact CTA is dropped (still in the menu and hero) so the bar never overflows (1.4.12). */}
          <div className={open ? 'invisible max-[22.49rem]:hidden' : 'max-[22.49rem]:hidden'}>
            {cta}
          </div>
          <button
            ref={trigger}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-(--menu-button) items-center justify-center rounded-md border border-line bg-surface text-fg lg:hidden"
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
              {mobileItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-(--nav-row-h) items-center justify-between border-b border-line-subtle text-[17px] font-[550] text-fg no-underline after:text-neutral-400 after:content-['→']"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-4" onClick={() => setOpen(false)}>
            {mobileCta}
          </div>
        </Container>
      </div>
    </>
  );
}
