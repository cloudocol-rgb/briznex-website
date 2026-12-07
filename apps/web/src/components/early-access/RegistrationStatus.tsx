import { closedPanel } from '@/content/early-access';
import { cx } from '@/lib/cx';

/**
 * Closed-registration panel (D77, D104, D109). Rendered while `registrationAvailability` is
 * `closed`: no form, no submit button and no data collection.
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
    <div
      id={id}
      className={cx('rounded-lg border border-line bg-surface p-5 shadow-panel md:p-7', className)}
    >
      <span
        aria-hidden="true"
        className="mb-4 grid size-11 place-items-center rounded-full bg-neutral-100 text-neutral-700"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-[22px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      </span>
      <Heading className="text-[1.375rem] leading-tight font-[640] tracking-[-0.015em]">
        {closedPanel.title}
      </Heading>
      <p className="mt-2 text-neutral-700">{closedPanel.body}</p>
      <p className="mt-2 text-neutral-700">{closedPanel.next}</p>
    </div>
  );
}
