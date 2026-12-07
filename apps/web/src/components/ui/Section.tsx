import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

type Tone = 'surface' | 'canvas' | 'dark';

interface SectionProps {
  children: ReactNode;
  /** id of the section's heading; every section must be labelled. */
  labelledBy: string;
  tone?: Tone;
  /** Shorter vertical padding for brief sections (64 px on desktop). */
  tight?: boolean;
  divider?: boolean;
  id?: string;
  className?: string;
}

const toneClass: Record<Tone, string> = {
  surface: 'bg-surface text-fg',
  canvas: 'bg-canvas text-fg',
  dark: 'tone-dark bg-surface-dark text-fg-inverse',
};

/** Section wrapper: 48 / 64 / 80 px vertical rhythm and one of three grounds. */
export function Section({
  children,
  labelledBy,
  tone = 'surface',
  tight,
  divider,
  id,
  className,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cx(
        'py-(--section-y) md:py-(--section-y-md)',
        tight ? 'lg:py-(--section-y-tight-lg)' : 'lg:py-(--section-y-lg)',
        divider && 'border-t border-line-subtle',
        toneClass[tone],
        className,
      )}
    >
      {children}
    </section>
  );
}
