import Link from 'next/link';
import { cx } from '@/lib/cx';

/** Provisional "level b" symbol (docs/05-visual-foundation.md, 8.1). */
export function BrandSymbol({
  className = 'size-7',
  variant = 'default',
}: {
  className?: string;
  variant?: 'default' | 'reversed';
}) {
  const tile = variant === 'default' ? 'var(--color-indigo-600)' : '#ffffff';
  const glyph = variant === 'default' ? '#ffffff' : 'var(--color-indigo-600)';
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill={tile} />
      <path d="M10.4 6.6v18.8" stroke={glyph} strokeWidth="3.4" strokeLinecap="round" />
      <rect
        x="10.4"
        y="13.1"
        width="12.6"
        height="12.3"
        rx="6.15"
        fill="none"
        stroke={glyph}
        strokeWidth="3.4"
      />
      <path d="M14.9 19.25h3.6" stroke={glyph} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Horizontal lockup. INTERIM (finding F-01): the wordmark is live Inter text: an "i" with its
 * dot clipped and replaced by a level bar. Replace with the designer's outlined SVG before launch.
 */
export function Lockup({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Briznex home"
      className={cx(
        'inline-flex min-h-(--control-h) items-center gap-[9px] whitespace-nowrap no-underline',
        inverse ? 'text-white' : 'text-fg',
        className,
      )}
    >
      <BrandSymbol className="size-7 lg:size-[30px]" variant={inverse ? 'reversed' : 'default'} />
      <span
        aria-hidden="true"
        className="relative inline-block text-[22px] leading-none font-[680] tracking-[-0.04em] lg:text-[23px]"
      >
        br
        {/* A real "i" (so the visible text reads "briznex", WCAG 2.5.3) with its dot clipped
            away; the brand bar takes the dot's place. */}
        <span className="relative inline-block">
          <span className="inline-block [clip-path:inset(0.3em_-0.1em_-0.3em_-0.1em)]">i</span>
          <b
            className={cx(
              'absolute top-[0.02em] left-1/2 -ml-[0.15em] h-[0.1em] w-[0.3em] rounded-[0.05em]',
              inverse ? 'bg-indigo-300' : 'bg-indigo-600',
            )}
          />
        </span>
        znex
      </span>
    </Link>
  );
}
