import { closedPanel } from '@/content/early-access';
import { cx } from '@/lib/cx';

/**
 * Closed-registration panel (D77, D104, D109), V3 ledger style. Rendered while
 * `registrationAvailability` is `closed`: no form, no submit button and no data collection.
 */
export function RegistrationStatus({
  id,
  headingLevel = 'h3',
  className,
}: {
  id?: string;
  headingLevel?: 'h2' | 'h3';
  className?: string;
}) {
  const Heading = headingLevel;
  return (
    <div id={id} className={cx('rounded-sm border border-line bg-surface shadow-panel', className)}>
      <div className="flex items-center justify-between gap-4 border-b border-line-subtle px-5 py-3.5 md:px-7">
        <span className="text-small font-medium text-fg-muted">Early-access registration</span>
        <span className="inline-flex items-center gap-2 text-small font-semibold text-warning">
          <span aria-hidden="true" className="size-[7px] rounded-[1px] bg-current" />
          Opens later
        </span>
      </div>
      <div className="px-5 py-6 md:px-7 md:py-8">
        <Heading className="text-[1.5rem] leading-tight font-semibold tracking-[-0.02em]">
          {closedPanel.title}
        </Heading>
        <p className="mt-3 text-fg-secondary">{closedPanel.body}</p>
        <p className="mt-2 text-fg-secondary">{closedPanel.next}</p>
      </div>
    </div>
  );
}
