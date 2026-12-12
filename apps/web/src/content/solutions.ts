import type { Block } from './home.ts';

/** /solutions copy (content alignment, D183–D188): distinct situations per segment, intent wording only. */
export const solutionsPage = {
  claims: ['CL-02', 'CL-03', 'CL-13', 'CL-14', 'CL-15', 'CL-16'],
  title: 'For businesses that buy, make and ship goods',
  description:
    'How Briznex works for importers, exporters, wholesalers, distributors and B2B trading businesses: deals, payments and records in one workspace.',
  intro:
    "Importers, exporters and distributors share the same building blocks, deals, payments and records, but use them differently. Here's how Briznex fits each one.",
  labels: {
    deals: 'Deals and deliveries',
    money: 'Payments and cheques',
    records: 'VAT and records',
    learn: 'Questions Briznex answers',
  },
  segments: [
    {
      id: 'importers',
      title: 'Importers',
      situation:
        'Goods bought from overseas suppliers, paid in stages, often with post-dated cheques and VAT on every purchase.',
      deals: 'Follow each order from supplier confirmation to goods received.',
      money: 'Keep supplier payouts and post-dated cheques on schedule, linked to each order.',
      records: 'Record purchase VAT against the order it came from.',
      learn: 'Which supplier cheques fall due this month, and for which orders?',
    },
    {
      id: 'exporters',
      title: 'Exporters',
      situation:
        'Client orders confirmed with a proforma invoice and an advance, then produced by a manufacturer before delivery.',
      deals: 'Issue proforma invoices with advance terms and follow production milestones.',
      money: 'See the advance received and the balance still due on every deal.',
      records: 'Keep sales records tied to the proforma invoice that started them.',
      learn: 'How much advance is still to come on each deal?',
    },
    {
      id: 'distributors',
      title: 'Wholesalers and distributors',
      situation:
        'Many customers and frequent deliveries, where payments arrive across several bank accounts.',
      deals: 'Record partial and full deliveries against each order.',
      money: 'Match bank statement lines to customer payments, and see what is still open.',
      records: 'Keep sales and purchase VAT registers current as deals close.',
      learn: 'Which customer payments have not reached the bank yet?',
    },
    {
      id: 'b2b',
      title: 'B2B trading teams',
      situation:
        'A growing team where staff, an accountant and the owner all touch the same deals.',
      deals: 'Give staff the deals and deliveries they handle, without the financials.',
      money: 'Let your accountant manage payments and banking in one place.',
      records: "Keep costs and margins in the owner's view only.",
      learn: 'Who on the team can see costs and margins?',
    },
  ],
  alsoTitle: 'Selling to trade in another way?',
  also: 'Retailers and manufacturers that sell to trade use the same building blocks. Tell us how you work when early-access registration opens.',
} as const satisfies Block & Record<string, unknown>;
