import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

type Tone = 'surface' | 'canvas' | 'night';

const tones: Record<Tone, string> = {
  surface: 'bg-surface text-fg border-line',
  canvas: 'bg-canvas text-fg border-line',
  night: 'tone-dark bg-surface-night text-fg-inverse border-surface-night',
};

/**
 * A full-width ruled band (V3 frame). The hairline runs edge to edge; the inner Frame carries the
 * container rails. `first` drops the top rule under the header.
 */
export function Band({
  children,
  labelledBy,
  label,
  tone = 'surface',
  first,
  id,
  className,
}: {
  children: ReactNode;
  labelledBy?: string;
  label?: string;
  tone?: Tone;
  first?: boolean;
  id?: string;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      aria-label={label}
      className={cx(!first && 'border-t', tones[tone], className)}
    >
      {children}
    </section>
  );
}

/**
 * Container with the architectural rails: 1 px lines at the container edges once the viewport is
 * wider than the container (77 rem), aligned with the navigation container (max 1200 px).
 */
export function Frame({
  children,
  className,
  pad = 'default',
  night,
}: {
  children: ReactNode;
  className?: string;
  /** Vertical rhythm: default 56 / 72 / 96 px; `none` for split layouts that pad their own cells. */
  pad?: 'default' | 'none';
  night?: boolean;
}) {
  return (
    <div
      className={cx(
        'mx-auto w-full max-w-content px-(--gutter) md:px-(--gutter-md) lg:px-(--gutter-lg)',
        'min-[77rem]:border-x',
        night ? 'border-line-night' : 'border-line',
        pad === 'default' && 'py-14 md:py-18 lg:py-24',
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Section heading. `accent` sets a second line in Precision Indigo; use it sparingly, where the
 * second phrase is the point (approved refinement: not on every heading).
 */
export function Heading({
  id,
  children,
  accent,
  as: Tag = 'h2',
  className,
}: {
  id?: string;
  children: ReactNode;
  accent?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}) {
  return (
    <Tag
      id={id}
      className={cx(
        'text-[clamp(1.875rem,1.5rem+1.6vw,2.75rem)] leading-[1.1] font-medium tracking-[-0.028em] text-balance',
        className,
      )}
    >
      {children}
      {accent && (
        <>
          {' '}
          <span className="text-fg-brand in-[.tone-dark]:text-fg-brand-inverse md:block">
            {accent}
          </span>
        </>
      )}
    </Tag>
  );
}

/** Small square status marker, e.g. "Early-access registration opens later." */
export function Status({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cx(
        'inline-flex items-center gap-2 text-small font-medium text-fg-secondary in-[.tone-dark]:text-fg-inverse-muted',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-[7px] flex-none rounded-[1px] bg-indigo-600 in-[.tone-dark]:bg-indigo-300"
      />
      {children}
    </p>
  );
}
