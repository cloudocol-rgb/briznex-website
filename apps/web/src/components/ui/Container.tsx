import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface ContainerProps {
  children: ReactNode;
  size?: 'content' | 'prose';
  className?: string;
}

/** Page container: max 1200 px with 20 / 32 / 40 px gutters. */
export function Container({ children, size = 'content', className }: ContainerProps) {
  return (
    <div
      className={cx(
        'mx-auto w-full px-(--gutter) md:px-(--gutter-md) lg:px-(--gutter-lg)',
        size === 'content' ? 'max-w-content' : 'max-w-prose',
        className,
      )}
    >
      {children}
    </div>
  );
}
