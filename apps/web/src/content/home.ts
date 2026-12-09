import type { ClaimId } from './claims.ts';

/**
 * Homepage copy, content alignment (approved 2026-12-09, D183–D188). Journey: what Briznex is
 * → who it is for → what it covers (four pillars) → how it works → who sees what → who builds it
 * → questions → early access. All capabilities are in development (readiness option A).
 */
export interface Block {
  claims: readonly ClaimId[];
}

export const hero = {
  claims: ['CL-01', 'CL-02', 'CL-03', 'CL-13', 'CL-14', 'CL-15'],
  title: 'Manage your trade operations in one place.',
  lede: 'Briznex is being built to help importers, exporters and B2B trading businesses manage proforma invoices, track deliveries, monitor payments and organise financial records from one connected workspace.',
  status: 'Currently in development',
  figure:
    'Illustrative preview with sample data: proforma invoice PI-2026-018 for Harbour Retail Ltd., two lines totalling NPR 13,22,100 including VAT, currently in production. Linked to it: a 40% advance of NPR 5,28,840 received and matched to a bank statement line, a supplier cheque of NPR 3,00,000 due on 18 December, and NPR 1,52,100 of sales VAT recorded for November. Briznex is in development; this is not a released product.',
} as const satisfies Block & Record<string, unknown>;

export const audience = {
  claims: ['CL-02'],
  title: 'Built for businesses that buy, make and ship goods.',
  items: [
    { id: 'importers', title: 'Importers', body: 'Supplier payments, cheques and incoming goods' },
    { id: 'exporters', title: 'Exporters', body: 'Advance terms, production and receivables' },
    {
      id: 'wholesale',
      title: 'Wholesalers and distributors',
      body: 'Deliveries, customer payments and bank lines',
    },
    { id: 'b2b', title: 'B2B traders', body: 'Many deals, one view of where each stands' },
  ],
} as const satisfies Block & Record<string, unknown>;

/** Split so the meaningful phrases carry the indigo emphasis. */
export const statement = {
  claims: ['CL-13', 'CL-14', 'CL-15'],
  parts: [
    {
      text: 'A single trade deal touches a quote, a manufacturer, several payments, a cheque or two, a bank line and a VAT register.',
      emphasis: false,
    },
    { text: ' Briznex keeps them ', emphasis: false },
    { text: 'attached to the deal they belong to.', emphasis: true },
  ],
} as const satisfies Block & Record<string, unknown>;

export const pillars = {
  claims: ['CL-03', 'CL-13', 'CL-14', 'CL-15', 'CL-16'],
  title: 'Deals, money and records.',
  accent: 'Connected from the start.',
  intro: 'Four areas, grouped by what they do for your business. All are in development.',
  status: 'In development',
  items: [
    {
      id: 'trade',
      title: 'Trade operations',
      outcome: 'Run each deal from quote to delivery.',
      body: 'Prepare proforma invoices, follow production with your manufacturers and coordinate deliveries with suppliers and customers.',
      scope: [
        'Proforma invoices',
        'Production and order tracking',
        'Supplier and delivery coordination',
      ],
    },
    {
      id: 'money',
      title: 'Payments and financial operations',
      outcome: 'Know where every payment stands.',
      body: 'Record what comes in and goes out, keep post-dated cheques on schedule and match your bank statements to what you have recorded.',
      scope: ['Payment management', 'Post-dated cheques', 'Expenses', 'Bank statement matching'],
    },
    {
      id: 'vat',
      title: 'VAT and tax records',
      outcome: 'Keep your records in order.',
      body: 'Maintain VAT registers and tax records alongside the deals they come from, ready to share with your accountant.',
      scope: ['VAT registers', 'Tax records', 'Reports from your recorded data'],
    },
    {
      id: 'control',
      title: 'Business control and confidentiality',
      outcome: 'Share the work, not the margins.',
      body: 'Give owners, accountants and staff the access their role needs, and keep costs and margins visible to the owner alone.',
      scope: [
        'Role-based access',
        'Owner, Accountant and Staff permissions',
        "Owner's Vault for costs and margins",
      ],
    },
  ],
} as const satisfies Block & Record<string, unknown>;

export const showcase = {
  claims: ['CL-03', 'CL-13', 'CL-14', 'CL-15'],
  title: 'See the whole deal.',
  accent: 'Know where the money is.',
  lede: 'An illustrative preview of the workspace we’re building, following one sample deal from proforma invoice to VAT record.',
  tabs: [
    {
      id: 'trade',
      label: 'Trade operations',
      note: 'Every deal shows its stage, its value and what happens next, so nothing waits on a phone call.',
    },
    {
      id: 'payments',
      label: 'Payments and cheques',
      note: 'Receipts, supplier payouts, expenses and post-dated cheques sit together, each linked to its deal.',
    },
    {
      id: 'bank',
      label: 'Bank matching',
      note: 'Statement lines are matched to the payments you recorded, and anything unexplained is left for review.',
    },
    {
      id: 'vat',
      label: 'VAT records',
      note: 'Sales and purchase VAT are recorded with the deals they come from, so the period’s position is clear.',
    },
  ],
} as const satisfies Block & Record<string, unknown>;

export const workflow = {
  claims: ['CL-03', 'CL-13', 'CL-14', 'CL-15'],
  title: 'From proforma invoice to reconciled records.',
  lede: 'How we intend Briznex to work, in three steps.',
  label:
    'Three steps with sample data. Step 1: proforma invoice PI-2026-018 is finalised with a 40% advance. Step 2: the advance of NPR 5,28,840 is received and a supplier cheque of NPR 3,00,000 is scheduled. Step 3: the bank statement line for the advance is matched and the sales VAT is recorded.',
  steps: [
    {
      key: '01',
      title: 'Create and finalise the proforma invoice',
      body: 'Add line items, set advance terms, assign the manufacturer and share a clean PDF with your client.',
      node: 'PI-2026-018',
      rows: [
        ['Client', 'Harbour Retail Ltd.'],
        ['Total', 'NPR 13,22,100'],
        ['Advance', '40%'],
      ],
    },
    {
      key: '02',
      title: 'Track production and money',
      body: 'Log client payments, schedule supplier cheques, record expenses and follow progress at the factory.',
      node: 'Payments',
      rows: [
        ['Advance in', 'NPR 5,28,840'],
        ['Cheque 004512', 'Due 18 Dec'],
      ],
    },
    {
      key: '03',
      title: 'Match and keep records ready',
      body: 'Import bank statements, match them to what you recorded and keep VAT registers ready for your accountant.',
      node: 'Bank and VAT',
      rows: [
        ['Statement line', 'Matched'],
        ['Sales VAT', 'Recorded'],
      ],
    },
  ],
} as const satisfies Block & Record<string, unknown>;

export const control = {
  claims: ['CL-03', 'CL-16'],
  title: 'Built for teams.',
  accent: 'Private where it matters.',
  lede: 'Each person sees the work they are responsible for. Costs and margins stay with the owner.',
  label:
    "Illustrative access matrix. Owner: trade operations, payments and banking, VAT and tax records, and the Owner's Vault. Accountant: payments and banking, and VAT and tax records. Staff: trade operations only. Only the owner can open the Owner's Vault.",
  roles: ['Owner', 'Accountant', 'Staff'] as const,
  areas: [
    { area: 'Trade operations', access: [true, false, true] },
    { area: 'Payments and banking', access: [true, true, false] },
    { area: 'VAT and tax records', access: [true, true, false] },
    { area: "Owner's Vault: costs and margins", access: [true, false, false], vault: true },
  ],
  points: [
    {
      title: 'Owner, Accountant and Staff',
      body: 'Permissions follow the way trading teams already divide the work.',
    },
    {
      title: "Owner's Vault",
      body: 'Actual manufacturer costs and margins are kept apart, for the owner alone.',
    },
  ],
} as const satisfies Block & Record<string, unknown>;

export const about = {
  claims: ['CL-03', 'CL-09', 'CL-10'],
  title: 'Built in Nepal, for the way trade works.',
  body: [
    'Briznex is being developed by Cloudocol Technologies, beginning with import, export and B2B trading businesses in Nepal.',
    'We’re building for the details that shape trade here: advance terms, post-dated cheques, rupee amounts and VAT records.',
  ],
  facts: [
    { term: 'Developed by', value: 'Cloudocol Technologies' },
    { term: 'Starting with', value: 'Trading businesses in Nepal' },
    { term: 'Status', value: 'In development' },
  ],
} as const satisfies Block & Record<string, unknown>;

export const faqSection = {
  claims: [],
  title: 'Questions, answered plainly.',
  intro: 'Briznex is in development. Here’s what we can say today.',
} as const satisfies Block & Record<string, unknown>;

export const closing = {
  claims: ['CL-02', 'CL-03'],
  title: 'Run your trade operations',
  accent: 'from one connected workspace.',
  lede: 'See what we’re building for importers, exporters and B2B trading businesses.',
} as const satisfies Block & Record<string, unknown>;

export const homeBlocks: readonly Block[] = [
  hero,
  audience,
  statement,
  pillars,
  showcase,
  workflow,
  control,
  about,
  faqSection,
  closing,
];

/** Principles, shown on /about. */
export const approach = {
  claims: ['CL-12', 'CL-16'],
  title: 'What guides our work.',
  items: [
    {
      title: 'Every rupee traceable',
      body: 'Payments, cheques and bank lines should always lead back to the deal they belong to.',
    },
    {
      title: 'Private where it matters',
      body: 'Teams share the work; costs and margins stay with the owner.',
    },
    {
      title: 'Built for local practice',
      body: 'Advance terms, post-dated cheques and VAT registers are part of the design, not afterthoughts.',
    },
  ],
} as const satisfies Block & Record<string, unknown>;
