import { productDirection } from '@/content/home';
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

function CardHeader({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-line-subtle px-3.5 py-2.5 text-small font-semibold text-neutral-800">
      <KeyChip className="size-5 text-[12px] leading-none">{k}</KeyChip>
      {children}
    </div>
  );
}

/**
 * Concept board (D85, D93): finished cards with sample product names only. No quantities,
 * prices or metrics; the bars are explicitly illustrative. The whole board is one image
 * with a full text description, so nothing depends on reading bar lengths.
 */
export function ConceptBoard() {
  return (
    <figure>
      <div
        role="img"
        aria-label={concept.label}
        className="relative rounded-2xl border border-line bg-surface-subtle bg-[radial-gradient(var(--color-indigo-100)_1.1px,transparent_1.3px)] bg-size-[18px_18px] px-3.5 pt-[52px] pb-3.5"
      >
        <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-[7px] rounded-full border border-neutral-300 bg-surface px-[11px] py-[3px] text-caption font-semibold text-neutral-700">
          <i className="size-1.5 rounded-full bg-indigo-600" />
          {concept.tag}
        </span>
        <div
          aria-hidden="true"
          className="grid gap-3.5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]"
        >
          <div className="rounded-lg border border-line bg-surface shadow-card">
            <CardHeader k="A">Product record</CardHeader>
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
                <div>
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
          </div>
          <div className="rounded-lg border border-line bg-surface shadow-card">
            <CardHeader k="C">
              Stock levels <span className="font-normal text-fg-secondary">(illustrative)</span>
            </CardHeader>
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
          </div>
          <div className="hidden rounded-lg border border-line bg-surface shadow-card sm:block md:col-span-2">
            <CardHeader k="B">Inventory</CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-small">
                <thead>
                  <tr>
                    {['Product', 'Category', 'On hand (illustrative)'].map((heading) => (
                      <th
                        key={heading}
                        className="border-b border-line bg-surface-subtle px-3.5 py-2 text-left text-caption font-semibold text-fg-secondary"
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
                      <td className="px-3.5 py-2.5">{row.category}</td>
                      <td className="w-[34%] px-3.5 py-2.5">
                        <Track width={row.bar} highlight={row.highlight} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-caption text-fg-secondary">{concept.caption}</figcaption>
    </figure>
  );
}
