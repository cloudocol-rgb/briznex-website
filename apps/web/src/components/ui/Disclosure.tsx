import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface DisclosureProps {
  summary: ReactNode;
  children: ReactNode;
  /** `faq`: borderless row list. `card`: bordered box (used for optional form fields). */
  variant?: 'faq' | 'card';
  defaultOpen?: boolean;
  id?: string;
}

/** Native details/summary: keyboard and screen-reader support without JavaScript. */
export function Disclosure({
  summary,
  children,
  variant = 'faq',
  defaultOpen,
  id,
}: DisclosureProps) {
  return (
    <details
      id={id}
      open={defaultOpen}
      className={cx(
        'bx-disclosure',
        variant === 'faq'
          ? 'border-t border-line last-of-type:border-b'
          : 'rounded-md border border-line',
      )}
    >
      <summary
        className={cx(
          'flex cursor-pointer items-center justify-between gap-4 font-semibold',
          variant === 'faq'
            ? 'min-h-(--disclosure-row-h) py-3 text-base'
            : 'min-h-(--control-h-lg) px-3.5 text-label',
        )}
      >
        {summary}
      </summary>
      <div
        className={
          variant === 'faq'
            ? 'max-w-[64ch] pb-4 text-fg-secondary'
            : 'border-t border-line-subtle px-3.5 pt-1.5'
        }
      >
        {children}
      </div>
    </details>
  );
}
