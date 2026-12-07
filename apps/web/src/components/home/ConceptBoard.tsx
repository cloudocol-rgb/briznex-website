import type { ReactNode } from 'react';
import { productDirection } from '@/content/home';
import { cx } from '@/lib/cx';
import { KeyChip } from './KeyChip';

const { concept } = productDirection;

function Track({ width, highlight }: { width: number; highlight: boolean }) {
  return (
    <span className="relative block h-2 overflow-hidden rounded-full bg-neutral-100">
      <i
        className={`absolute inset-y-0 left-0 rounded-full ${highlight ? 'bg-indigo-600' : 'bg-neutral-400'}`}
        style={{ width: `${width}%` }}
      />
    </span>
  );
}

function Card({
  k,
  title,
  children,
  className,
}: {
  k: string;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx('rounded-lg border border-line bg-surface shadow-card', className)}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-line-subtle px-3.5 py-2.5 text-small font-semibold text-neutral-800">
        <KeyChip className="size-5 text-[12px] leading-none">{k}</KeyChip>
        {title}
      </div>
      {children}
    </div>
  );
}

export function RecordCard({ className }: { className?: string }) {
  return (
    <Card k="A" title="Product record" {...(className ? { className } : {})}>
      <div className="p-3.5">
        <div className="flex items-center gap-3">
          <span className="grid size-11 flex-none place-items-center rounded-[10px] bg-indigo-50 text-indigo-600">
            <svg viewBox="0 0 24 24" className="size-6">
              <path
                d="M4 8l8-4.5L20 8v8.5L12 21l-8-4.5z M4 8l8 4.5L20 8 M12 12.5V21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <div className="text-base leading-snug font-[620] tracking-[-0.01em]">
              {concept.record.name}
            </div>
            <div className="text-small text-fg-secondary">{concept.record.category}</div>
          </div>
        </div>
        <dl className="mt-3.5 grid grid-cols-[96px_minmax(0,1fr)] gap-x-3 gap-y-2 text-small leading-[1.45]">
          <dt className="text-fg-secondary">Category</dt>
          <dd>{concept.record.category}</dd>
          <dt className="text-fg-secondary">Description</dt>
          <dd>{concept.record.description}</dd>
        </dl>
      </div>
    </Card>
  );
}

export function LevelsCard({ className }: { className?: string }) {
  return (
    <Card
      k="C"
      title={
        <>
          Stock levels <span className="font-normal text-fg-secondary">(illustrative)</span>
        </>
      }
      {...(className ? { className } : {})}
    >
      <div className="p-3.5">
        {concept.levels.map((row, index) => (
          <div
            key={row.product}
            className={`grid grid-cols-[minmax(0,1fr)_42%] items-center gap-3 text-small ${index === 0 ? 'pt-0.5 pb-2' : 'border-t border-line-subtle py-2'}`}
          >
            <span>{row.product}</span>
            <Track width={row.bar} highlight={row.highlight} />
          </div>
        ))}
        <p className="mt-2 text-caption text-fg-secondary">{concept.levelsNote}</p>
      </div>
    </Card>
  );
}

export function InventoryCard({ className }: { className?: string }) {
  return (
    <Card k="B" title="Inventory" {...(className ? { className } : {})}>
      {/* Fixed layout keeps the table inside the card at any text size; it sits inside role="img", so it must never scroll. */}
      <div>
        <table className="w-full table-fixed border-collapse text-small">
          <thead>
            <tr>
              {(
                [
                  ['Product', 'w-[40%]'],
                  // The decorative category column is hidden on phones so words never break mid-word (WP-08A).
                  ['Category', 'w-[26%] max-sm:hidden'],
                  ['On hand (illustrative)', 'w-[34%]'],
                ] as const
              ).map(([heading, width]) => (
                <th
                  key={heading}
                  className={`${width} border-b border-line bg-surface-subtle px-3.5 py-2 text-left align-bottom text-caption font-semibold text-fg-secondary`}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {concept.levels.slice(0, 3).map((row) => (
              <tr key={row.product} className="border-b border-line-subtle last:border-b-0">
                <td className="px-3.5 py-2.5">{row.product}</td>
                <td className="px-3.5 py-2.5 max-sm:hidden">{row.category}</td>
                <td className="px-3.5 py-2.5">
                  <Track width={row.bar} highlight={row.highlight} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function Board({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure>
      <div
        role="img"
        aria-label={label}
        className="relative rounded-2xl border border-line bg-surface-subtle bg-[radial-gradient(var(--color-indigo-100)_1.1px,transparent_1.3px)] bg-size-[18px_18px] px-3.5 pt-[52px] pb-3.5"
      >
        <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-[7px] rounded-full border border-neutral-300 bg-surface px-[11px] py-[3px] text-caption font-semibold text-neutral-700">
          <i className="size-1.5 rounded-full bg-indigo-600" />
          {concept.tag}
        </span>
        <div aria-hidden="true">{children}</div>
      </div>
      <figcaption className="mt-2 text-caption text-fg-secondary">{concept.caption}</figcaption>
    </figure>
  );
}

/**
 * Concept board (D85, D93): sample product names only. No quantities, prices or metrics; the
 * bars are explicitly illustrative. Each board is one image with a full text description.
 */
export function ConceptBoard() {
  return (
    <Board label={concept.label}>
      <div className="grid gap-3.5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <RecordCard />
        <LevelsCard />
        <InventoryCard className="hidden sm:block md:col-span-2" />
      </div>
    </Board>
  );
}

const singleLabels = {
  A: "Illustrative concept with sample content: a product record for 'Basmati rice 25 kg' with its category and description. Not the final product.",
  B: 'Illustrative concept with sample content: an inventory table of three sample products with illustrative bars that represent no real data. Not the final product.',
  C: 'Illustrative concept with sample content: stock levels for four sample products drawn as illustrative bars that represent no real data. Not the final product.',
} as const;

/** One concept card on its own board (used beside each module on /features). */
export function ConceptFigure({ kind }: { kind: 'A' | 'B' | 'C' }) {
  return (
    <Board label={singleLabels[kind]}>
      {kind === 'A' ? <RecordCard /> : kind === 'B' ? <InventoryCard /> : <LevelsCard />}
    </Board>
  );
}
