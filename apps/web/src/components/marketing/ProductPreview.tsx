import type { ReactNode } from 'react';
import {
  dealAdvance,
  dealBalance,
  dealSubtotal,
  dealTotal,
  dealVat,
  npr,
  purchaseVat,
  sampleCheques,
  sampleDeal,
  sampleDeals,
  samplePayments,
  sampleStatement,
  sampleVat,
} from '@/content/sample-data';
import { cx } from '@/lib/cx';

/*
 * Illustrative product previews built from one synthetic sample deal (content/sample-data.ts).
 * Each is wrapped in a figure whose role="img" carries a full text description; the visual parts
 * are aria-hidden, so the sample interface is never announced or operated as a real control.
 */

type Tone = 'ok' | 'low' | 'out' | 'brand' | 'neutral';

export function Mark({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`mk-st mk-st-${tone}`}>{children}</span>;
}

export function PreviewFigure({
  label,
  caption,
  children,
  className,
}: {
  label: string;
  caption?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure className={className}>
      <div role="img" aria-label={label}>
        <div aria-hidden="true">{children}</div>
      </div>
      {caption && (
        <figcaption className="mt-3 text-caption text-fg-muted in-[.tone-dark]:text-fg-inverse-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Quote → Finalised → Production → Delivered, with the current stage marked. */
function StageTrack({ compact }: { compact?: boolean }) {
  return (
    <ol className={cx('mk-stages', compact && 'mk-stages-compact')}>
      {sampleDeal.stages.map((stage, i) => (
        <li
          key={stage}
          className={
            i < sampleDeal.currentStage ? 'mk-done' : i === sampleDeal.currentStage ? 'mk-now' : ''
          }
        >
          <span>{stage}</span>
        </li>
      ))}
    </ol>
  );
}

const amount = (n: number) => <span className="tabular-nums">{npr(n)}</span>;

/* ---------- Hero: one deal and the records attached to it ---------- */

export function DealComposition() {
  const linked = [
    {
      label: 'Advance received',
      value: npr(dealAdvance),
      mark: <Mark tone="ok">Matched to bank</Mark>,
    },
    {
      label: `Cheque ${sampleCheques[0]!.no}`,
      value: npr(sampleCheques[0]!.amount),
      mark: <Mark tone="low">Due 18 Dec</Mark>,
    },
    {
      label: `Sales VAT · ${sampleVat.period.split(' ')[0]}`,
      value: npr(dealVat),
      mark: <Mark tone="ok">Recorded</Mark>,
    },
  ];
  return (
    <div className="mk-deal">
      <div className="mk-ui">
        <div className="mk-ui-h">
          <b>Proforma invoice</b>
          <span className="mk-sku">{sampleDeal.pi}</span>
        </div>
        <dl className="mk-meta">
          <div>
            <dt>Client</dt>
            <dd>{sampleDeal.client}</dd>
          </div>
          <div>
            <dt>Issued</dt>
            <dd>{sampleDeal.issued}</dd>
          </div>
          <div>
            <dt>Advance</dt>
            <dd>{sampleDeal.advancePercent}%</dd>
          </div>
        </dl>
        <div className="border-y border-line-subtle px-3.5 py-3">
          <StageTrack />
        </div>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th className="mk-n mk-hide-s">Qty</th>
              <th className="mk-n mk-hide-s">Rate</th>
              <th className="mk-n">Amount</th>
            </tr>
          </thead>
          <tbody>
            {sampleDeal.lines.map((l) => (
              <tr key={l.item}>
                <td className="mk-pn">{l.item}</td>
                <td className="mk-n mk-hide-s">
                  {l.qty.toLocaleString('en-IN')} {l.unit}
                </td>
                <td className="mk-n mk-hide-s">{npr(l.rate)}</td>
                <td className="mk-n">{npr(l.qty * l.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mk-totals">
          <dt>Subtotal</dt>
          <dd>{amount(dealSubtotal)}</dd>
          <dt>VAT {sampleDeal.vatPercent}%</dt>
          <dd>{amount(dealVat)}</dd>
          <dt className="mk-grand">Total</dt>
          <dd className="mk-grand">NPR {amount(dealTotal)}</dd>
        </dl>
      </div>
      <ul className="mk-linked">
        {linked.map((item) => (
          <li key={item.label}>
            <span className="text-fg-muted">{item.label}</span>
            <b className="mt-1 block text-[15px] font-semibold tabular-nums">NPR {item.value}</b>
            <span className="mt-1.5 block">{item.mark}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Showcase: four operational scenarios around the same deal ---------- */

export type View = 'trade' | 'payments' | 'bank' | 'vat';

function Window({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  return (
    <div className="mk-ui mx-auto max-w-[900px]">
      <div className="mk-ui-h">
        <b>{title}</b>
        <span>{meta}</span>
      </div>
      <div className="mk-app">{children}</div>
    </div>
  );
}

const stageTone = (stage: string): Tone =>
  stage === 'Delivered' ? 'ok' : stage === 'Production' ? 'brand' : 'neutral';

function TradeView() {
  return (
    <Window title="Trade operations" meta={`${sampleDeals.length} open deals · sample data`}>
      <div>
        <table>
          <thead>
            <tr>
              <th>Deal</th>
              <th className="mk-hide-s">Client</th>
              <th>Stage</th>
              <th className="mk-n mk-hide-s">Value (NPR)</th>
            </tr>
          </thead>
          <tbody>
            {sampleDeals.map((d) => (
              <tr key={d.pi} className={d.pi === sampleDeal.pi ? 'mk-sel' : undefined}>
                <td>
                  <span className="mk-sku">{d.pi}</span>
                  <span className="mk-sub">{d.next}</span>
                </td>
                <td className="mk-hide-s">{d.client}</td>
                <td>
                  <Mark tone={stageTone(d.stage)}>{d.stage}</Mark>
                </td>
                <td className="mk-n mk-hide-s">{npr(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside>
        <div className="p-3.5">
          <span className="mk-sku">{sampleDeal.pi}</span>
          <div className="mk-pn mt-0.5 text-[14px]">{sampleDeal.client}</div>
        </div>
        <div className="border-y border-line-subtle px-3.5 py-3">
          <StageTrack compact />
        </div>
        <dl className="mk-kv">
          <dt>Production</dt>
          <dd>
            {sampleDeal.production.ready} of {sampleDeal.production.of} milestones
          </dd>
          <dt>Next</dt>
          <dd>{sampleDeal.production.milestone}</dd>
          <dt>Advance in</dt>
          <dd>{npr(dealAdvance)}</dd>
          <dt>Balance due</dt>
          <dd>{npr(dealBalance)}</dd>
        </dl>
      </aside>
    </Window>
  );
}

function PaymentsView() {
  return (
    <Window title="Payments and cheques" meta="December · sample data">
      <div>
        <table>
          <thead>
            <tr>
              <th className="mk-hide-s">Date</th>
              <th>Party</th>
              <th className="mk-hide-s">Type</th>
              <th className="mk-n">NPR</th>
            </tr>
          </thead>
          <tbody>
            {samplePayments.map((p) => (
              <tr key={p.date + p.kind}>
                <td className="mk-hide-s tabular-nums">{p.date}</td>
                <td>
                  <span className="mk-pn">{p.party}</span>
                  <span className="mk-sub">
                    <span className="mk-only-s">{p.date} · </span>
                    {p.ref}
                  </span>
                </td>
                <td className="mk-hide-s">{p.kind}</td>
                <td className={cx('mk-n', p.dir === 'in' ? 'mk-in' : undefined)}>
                  {p.dir === 'in' ? '+' : '−'}
                  {npr(p.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside>
        <div className="p-3.5">
          <b className="text-[13px] font-semibold">Post-dated cheques</b>
          <span className="mk-sub">Issued to suppliers</span>
        </div>
        <ul className="border-t border-line-subtle">
          {sampleCheques.map((c, i) => (
            <li key={c.no} className="border-b border-line-subtle px-3.5 py-3 last:border-b-0">
              <div className="flex justify-between gap-3">
                <span className="mk-sku">No. {c.no}</span>
                <b className="font-semibold tabular-nums">{npr(c.amount)}</b>
              </div>
              <div className="mt-1 flex justify-between gap-3">
                <span className="text-fg-muted">{c.due}</span>
                <Mark tone={i === 0 ? 'low' : 'neutral'}>{c.status}</Mark>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </Window>
  );
}

function BankView() {
  const matched = sampleStatement.lines.filter((l) => l.match).length;
  const open = sampleStatement.lines.length - matched;
  return (
    <Window title="Bank matching" meta={`${matched} matched · ${open} to review`}>
      <div>
        <table>
          <thead>
            <tr>
              <th>Statement line</th>
              <th className="mk-n">NPR</th>
              <th className="mk-hide-s">Matched to</th>
            </tr>
          </thead>
          <tbody>
            {sampleStatement.lines.map((l) => (
              <tr key={l.text} className={l.match ? undefined : 'mk-sel'}>
                <td>
                  <span className="mk-sku">{l.text}</span>
                  <span className="mk-sub">{l.date}</span>
                  <span className="mk-only-s mt-1 block">
                    {l.match ? (
                      <Mark tone="ok">Matched</Mark>
                    ) : (
                      <Mark tone="low">Needs review</Mark>
                    )}
                  </span>
                </td>
                <td className={cx('mk-n', l.dir === 'in' ? 'mk-in' : undefined)}>
                  {l.dir === 'in' ? '+' : '−'}
                  {npr(l.amount)}
                </td>
                <td className="mk-hide-s">
                  {l.match ? (
                    <Mark tone="ok">{l.match}</Mark>
                  ) : (
                    <Mark tone="low">Needs review</Mark>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside>
        <div className="p-3.5">
          <b className="text-[13px] font-semibold">Statement</b>
          <span className="mk-sub">{sampleStatement.bank}</span>
        </div>
        <dl className="mk-kv border-t border-line-subtle">
          <dt>Lines imported</dt>
          <dd>{sampleStatement.lines.length}</dd>
          <dt>Matched</dt>
          <dd>{matched}</dd>
          <dt>To review</dt>
          <dd>{open}</dd>
        </dl>
        <p className="border-t border-line-subtle px-3.5 py-3 text-fg-muted">
          A service charge with no recorded payment is left for you to review.
        </p>
      </aside>
    </Window>
  );
}

function VatView() {
  const register = (title: string, rows: typeof sampleVat.sales) => (
    <table>
      <thead>
        <tr>
          <th>{title}</th>
          <th className="mk-n mk-hide-s">Taxable</th>
          <th className="mk-n">VAT</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.ref}>
            <td>
              <span className="mk-pn">{r.party}</span>
              <span className="mk-sub">{r.ref}</span>
            </td>
            <td className="mk-n mk-hide-s">{npr(r.taxable)}</td>
            <td className="mk-n">{npr(r.vat)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <Window title="VAT records" meta={`${sampleVat.period} · sample data`}>
      <div>
        {register('Sales register', sampleVat.sales)}
        <div className="border-t border-line-subtle">
          {register('Purchase register', sampleVat.purchases)}
        </div>
      </div>
      <aside>
        <div className="p-3.5">
          <b className="text-[13px] font-semibold">{sampleVat.period}</b>
          <span className="mk-sub">VAT position</span>
        </div>
        <dl className="mk-kv border-t border-line-subtle">
          <dt>Sales VAT</dt>
          <dd>{npr(dealVat)}</dd>
          <dt>Purchase VAT</dt>
          <dd>{npr(purchaseVat)}</dd>
          <dt>Net VAT</dt>
          <dd className="font-semibold">{npr(sampleVat.net)}</dd>
        </dl>
        <p className="border-t border-line-subtle px-3.5 py-3 text-fg-muted">
          Records for your accountant to review.
        </p>
      </aside>
    </Window>
  );
}

export function Workspace({ view }: { view: View }) {
  if (view === 'trade') return <TradeView />;
  if (view === 'payments') return <PaymentsView />;
  if (view === 'bank') return <BankView />;
  return <VatView />;
}

/** Text equivalents for the workspace previews (figure descriptions). */
export const workspaceLabel: Record<View, string> = {
  trade: `Illustrative preview with sample data: four open deals. ${sampleDeal.pi} for ${sampleDeal.client} is selected: in production, ${sampleDeal.production.ready} of ${sampleDeal.production.of} milestones complete, advance of NPR ${npr(dealAdvance)} received and NPR ${npr(dealBalance)} balance due. Briznex is in development; this is not a released product.`,
  payments: `Illustrative preview with sample data: December payments. A client receipt of NPR ${npr(dealAdvance)}, a supplier payout of NPR 3,60,000 and a freight expense of NPR 42,500 with proof attached. Two post-dated supplier cheques of NPR 3,00,000 each, due 18 December and 15 January. Briznex is in development; this is not a released product.`,
  bank: `Illustrative preview with sample data: four imported bank statement lines. Three are matched to recorded payments: the client advance, the supplier payout and the freight expense. A service charge of NPR 1,250 has no matching record and is left for review. Briznex is in development; this is not a released product.`,
  vat: `Illustrative preview with sample data: VAT records for ${sampleVat.period}. Sales VAT of NPR ${npr(dealVat)}, purchase VAT of NPR ${npr(purchaseVat)} and a net VAT position of NPR ${npr(sampleVat.net)}, as records for an accountant to review. Briznex is in development; this is not a released product.`,
};

/* ---------- Control: who sees what ---------- */

export function RoleMatrix({
  roles,
  areas,
}: {
  roles: readonly string[];
  areas: readonly { area: string; access: readonly boolean[]; vault?: boolean }[];
}) {
  return (
    <div className="mk-ui">
      <div className="mk-ui-h">
        <b>Access by role</b>
        <span>Illustrative</span>
      </div>
      <table className="mk-matrix">
        <thead>
          <tr>
            <th>Area</th>
            {roles.map((r) => (
              <th key={r} className="text-center">
                {r}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {areas.map((a) => (
            <tr key={a.area} className={a.vault ? 'mk-sel' : undefined}>
              <td className="mk-pn">{a.area}</td>
              {a.access.map((on, i) => (
                <td key={roles[i]} className="text-center">
                  {on ? <span className="mk-yes">✓</span> : <span className="mk-no">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
