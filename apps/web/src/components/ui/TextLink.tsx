import Link from 'next/link';
import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface TextLinkProps {
  href: string;
  children: ReactNode;
  /** `arrow`: standalone call to action. `inline`: link inside running text (always underlined). */
  variant?: 'arrow' | 'inline';
  className?: string;
}

export function TextLink({ href, children, variant = 'arrow', className }: TextLinkProps) {
  const classes = cx(
    variant === 'arrow'
      ? 'bx-arrow inline-flex min-h-(--control-h) items-center gap-1.5 font-semibold no-underline'
      : 'text-fg-link underline decoration-1 underline-offset-[3px] in-[.tone-dark]:text-fg-brand-inverse',
    className,
  );
  return href.startsWith('/') ? (
    <Link href={href} className={classes}>
      {children}
    </Link>
  ) : (
    <a href={href} className={classes}>
      {children}
    </a>
  );
}
