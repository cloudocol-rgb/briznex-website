import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

type Tone = 'surface' | 'canvas' | 'dark';

interface SectionProps {
  children: ReactNode;
  /** id of the section's heading; every section must be labelled. */
  labelledBy: string;
  tone?: Tone;
  /** `tight`: brief sections (64 px on desktop). `hero`: 36/48 · 56/64 · 72/80. */
  spacing?: 'default' | 'tight' | 'hero';
  /** @deprecated use `spacing="tight"` */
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
  spacing = 'default',
  tight,
  divider,
  id,
  className,
}: SectionProps) {
  const space = tight ? 'tight' : spacing;
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cx(
        space === 'hero'
          ? 'pt-9 pb-12 md:pt-14 md:pb-16 lg:pt-18 lg:pb-20'
          : cx(
              'py-(--section-y) md:py-(--section-y-md)',
              space === 'tight' ? 'lg:py-(--section-y-tight-lg)' : 'lg:py-(--section-y-lg)',
            ),
        divider && 'border-t border-line-subtle',
        toneClass[tone],
        className,
      )}
    >
      {children}
    </section>
  );
}
