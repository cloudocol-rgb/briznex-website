import type { ReactNode } from 'react';
import {
  sampleProducts,
  sampleSummary,
  statusLabel,
  stockStatus,
  unitsLabel,
  type SampleProduct,
} from '@/content/sample-data';
import { cx } from '@/lib/cx';

/*
 * Illustrative product previews. Each is wrapped in a figure with role="img" and a full text
 * description; the visual parts are aria-hidden so the sample interface is never announced or
 * operated as a real control.
 */

export function StockMark({ onHand }: { onHand: number }) {
  const s = stockStatus(onHand);
  return <span className={`mk-st mk-st-${s}`}>{statusLabel[s]}</span>;
}

export function PreviewFigure({
  label,
  caption,
  children,
  className,
  captionClassName,
}: {
  label: string;
  caption?: string;
  children: ReactNode;
  className?: string;
  captionClassName?: string;
}) {
  return (
    <figure className={className}>
      <div role="img" aria-label={label}>
        <div aria-hidden="true">{children}</div>
      </div>
      {caption && (
        <figcaption
          className={cx(
            'mt-3 text-caption text-fg-muted in-[.tone-dark]:text-fg-inverse-muted',
            captionClassName,
          )}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

const product = (sku: string) => sampleProducts.find((p) => p.sku === sku) as SampleProduct;

/** Capability close-up: one product record, field by field. */
export function RecordFields({ sku = 'GRN-RIC-025' }: { sku?: string }) {
  const p = product(sku);
  return (
    <div className="mk-zoom rounded-sm border border-line bg-canvas p-4 md:p-7">
      <div className="mk-ui">
        <div className="mk-ui-h">
          <b>Product record</b>
          <span>Catalogue</span>
        </div>
        <div className="mk-fields">
          <div className="mk-wide">
            <span>Product name</span>
            <b>{p.name}</b>
          </div>
          <div>
            <span>SKU</span>
            <b className="mk-sku !text-[14px]">{p.sku}</b>
          </div>
          <div>
            <span>Category</span>
            <b>{p.category}</b>
          </div>
          <div>
            <span>Unit</span>
            <b>{p.unit}</b>
          </div>
          <div>
            <span>Pack size</span>
            <b>{p.pack}</b>
          </div>
          <div className="mk-wide">
            <span>Description</span>
            <b>{p.description}</b>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Capability close-up: the products that need attention, enlarged. */
export function AttentionList() {
  const rows = sampleProducts.filter((p) => stockStatus(p.onHand) !== 'ok');
  return (
    <div className="mk-zoom rounded-sm border border-line bg-canvas p-4 md:p-7">
      <div className="mk-ui">
        <div className="mk-ui-h">
          <b>Needs attention</b>
          <span>
            {rows.length} of {sampleProducts.length} products
          </span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th className="mk-n">On hand</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.sku}>
                <td className="mk-pn">
                  {p.name}
                  <br />
                  <span className="mk-sku font-normal">{p.sku}</span>
                </td>
                <td className="mk-n">
                  <b className="text-[17px] font-semibold">{p.onHand}</b>{' '}
                  <span className="text-fg-muted">{unitsLabel(p)}</span>
                </td>
                <td>
                  <StockMark onHand={p.onHand} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type View = 'catalogue' | 'stock';

/** The showcase workspace: product list with a record aside, in catalogue or stock view. */
export function Workspace({ view }: { view: View }) {
  const selected = product(view === 'catalogue' ? 'GRN-RIC-025' : 'OIL-SUN-001');
  const summary = sampleSummary();
  return (
    <div className="mk-ui mx-auto max-w-[860px]">
      <div className="mk-ui-h">
        <b>{view === 'catalogue' ? 'Products' : 'Stock levels'}</b>
        <span>
          {view === 'catalogue'
            ? `${sampleProducts.length} sample products`
            : `${summary.ok} in stock · ${summary.low} low · ${summary.out} out`}
        </span>
      </div>
      <div className="mk-app">
        <div>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                {view === 'catalogue' ? (
                  <>
                    <th className="mk-hide-s">SKU</th>
                    <th className="mk-hide-s">Category</th>
                    <th>Unit</th>
                  </>
                ) : (
                  <>
                    <th className="mk-n">On hand</th>
                    <th>Status</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {sampleProducts.map((p) => (
                <tr key={p.sku} className={p.sku === selected.sku ? 'mk-sel' : undefined}>
                  <td className="mk-pn">{p.name}</td>
                  {view === 'catalogue' ? (
                    <>
                      <td className="mk-hide-s">
                        <span className="mk-sku">{p.sku}</span>
                      </td>
                      <td className="mk-hide-s">{p.category}</td>
                      <td>{p.unit}</td>
                    </>
                  ) : (
                    <>
                      <td className="mk-n">{p.onHand}</td>
                      <td>
                        <StockMark onHand={p.onHand} />
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside>
          <div className="p-3.5">
            <span className="mk-sku">{selected.sku}</span>
            <div className="mk-pn mt-0.5 text-[14px]">{selected.name}</div>
          </div>
          {view === 'stock' && (
            <div className="px-3.5 pb-3.5">
              <div className="mk-qty">
                {selected.onHand}
                <small>{unitsLabel(selected)} on hand</small>
              </div>
              <div className="mt-2">
                <StockMark onHand={selected.onHand} />
              </div>
            </div>
          )}
          <dl className="mk-kv border-t border-line-subtle">
            <dt>Category</dt>
            <dd>{selected.category}</dd>
            <dt>Unit</dt>
            <dd>{selected.unit}</dd>
            <dt>Pack size</dt>
            <dd>{selected.pack}</dd>
            {view === 'catalogue' && (
              <>
                <dt>Description</dt>
                <dd>{selected.description}</dd>
              </>
            )}
          </dl>
        </aside>
      </div>
    </div>
  );
}

/** Text equivalents for the workspace previews (used as figure descriptions). */
export const workspaceLabel: Record<View, string> = {
  catalogue:
    'Illustrative preview with sample data: a product catalogue of six sample products with SKU, category and unit, with the record for Basmati rice 25 kg open: category Grains, unit Bag, pack size 25 kg. Briznex is in development; this is not a released product.',
  stock:
    'Illustrative preview with sample data: stock levels for six sample products, three in stock, two low and one out of stock, with Sunflower oil 1 L selected at 36 bottles on hand, low stock. Briznex is in development; this is not a released product.',
};
