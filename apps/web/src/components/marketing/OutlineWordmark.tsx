import { cx } from '@/lib/cx';

/**
 * Outlined "briznex" in the lockup's construction (the i's dot clipped, the level bar in its place). Decorative:
 * callers wrap it in an aria-hidden container. Size it with a font-size class.
 */
export function OutlineWordmark({ className }: { className?: string }) {
  return (
    <span className={cx('mk-outline', className)}>
      br
      <span className="mk-i">
        <span>i</span>
        <b />
      </span>
      znex
    </span>
  );
}
