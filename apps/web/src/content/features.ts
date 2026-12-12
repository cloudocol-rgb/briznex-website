import type { Block } from './home.ts';

/**
 * /features copy (content alignment, D183–D188): the four approved pillars, intent wording only.
 * Each module's scope follows the reference landing page, rewritten as benefits.
 */
export const featuresPage = {
  claims: ['CL-01', 'CL-03', 'CL-04', 'CL-05', 'CL-06', 'CL-13', 'CL-14', 'CL-15', 'CL-16'],
  title: 'Everything a trade deal touches, in one workspace.',
  description:
    'Proforma invoices, deliveries, payments and cheques, bank matching, VAT records and role-based access: what Briznex does for trading businesses.',
  intro:
    'Briznex is trade operations management software for importers, exporters and B2B trading businesses. This page sets out what it covers and how the parts connect.',
  modules: [
    {
      key: '01',
      id: 'trade-operations',
      question: 'Where does each deal stand?',
      title: 'Trade operations',
      why: 'A trade deal moves from quote to delivery through several hands: your client, your manufacturer, your suppliers and your own team.',
      intent:
        'Briznex keeps each deal in one record, from the proforma invoice to production, delivery and the money around it.',
      covers: [
        'Proforma invoices: create, revise and share as PDF',
        'Advance terms and payment stages',
        'Production and order tracking with manufacturers',
        'Partial and full deliveries',
      ],
    },
    {
      key: '02',
      id: 'payments',
      question: 'Where is the money?',
      title: 'Payments and financial operations',
      why: 'Receipts, supplier payouts, post-dated cheques and expenses are easy to lose track of when they live in different books and bank portals.',
      intent:
        "Briznex records every payment against its deal, keep cheques on schedule and match bank statements to what you've recorded.",
      covers: [
        'Client receipts and supplier payouts',
        'Post-dated cheques with due dates',
        'Expenses with proof attached',
        'Bank statement import and matching',
      ],
    },
    {
      key: '03',
      id: 'vat-records',
      question: 'Are the records in order?',
      title: 'VAT and tax records',
      why: 'VAT and tax records are only as good as the deals and payments behind them.',
      intent:
        'Briznex keeps VAT registers and tax records next to the deals they come from, with reports your accountant can review.',
      covers: [
        'VAT sales and purchase registers',
        'Net VAT position for a period',
        'Tax records and estimates',
        'Reports from your recorded data',
      ],
    },
    {
      key: '04',
      id: 'control',
      question: 'Who sees what?',
      title: 'Business control and confidentiality',
      why: 'Staff, accountants and owners need different parts of the business, and costs and margins are rarely for everyone.',
      intent:
        'Briznex uses role-based access, so each person sees what their work needs and the owner alone sees costs and margins.',
      covers: [
        'Owner, Accountant and Staff permissions',
        'Role-based access to each area',
        "Owner's Vault for manufacturer costs",
        'Margins visible to the owner only',
      ],
    },
  ],
  exploringTitle: 'Questions Briznex answers every day',
  exploring: [
    'Which deals are still waiting on an advance?',
    'Which supplier cheques fall due this week?',
    'Which bank lines have no matching payment?',
    'What is our VAT position this month?',
  ],
  exploringNote: 'Each answer comes from the same connected records.',
  notClaimedTitle: "What we don't claim",
  notClaimed: [
    "Briznex isn't an ERP or a complete accounting system, and we make no tax compliance, audit or Inland Revenue Department approval claims.",
    "It doesn't file returns or connect to CBMS; reports are prepared for you and your accountant to review.",
  ],
} as const satisfies Block & Record<string, unknown>;
