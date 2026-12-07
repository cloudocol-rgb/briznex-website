import { cx } from '@/lib/cx';

/** Letter key that links list items to illustration zones. Decorative: the text carries the meaning. */
export function KeyChip({ children, className }: { children: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'grid flex-none place-items-center rounded-sm bg-neutral-900 font-semibold text-white',
        className ?? 'size-6 text-caption',
      )}
    >
      {children}
    </span>
  );
}
