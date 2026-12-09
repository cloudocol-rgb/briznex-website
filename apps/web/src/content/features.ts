import type { Block } from './home.ts';

/**
 * /features copy (content alignment, D183–D188): the four approved pillars, intent wording only.
 * Each module's scope follows the reference landing page, rewritten as benefits.
 */
export const featuresPage = {
  claims: ['CL-01', 'CL-03', 'CL-04', 'CL-05', 'CL-06', 'CL-13', 'CL-14', 'CL-15', 'CL-16'],
  title: 'Everything a trade deal touches, in one workspace.',
  description:
    'Proforma invoices, deliveries, payments and cheques, bank matching, VAT records and role-based access: what Briznex is being built to do.',
  intro:
    "Briznex is trade operations management software for importers, exporters and B2B trading businesses. It's in development and not yet available. This page describes what we're building and how the parts connect; it doesn't describe features you can use today.",
  modules: [
    {
      key: '01',
      id: 'trade-operations',
      question: 'Where does each deal stand?',
      title: 'Trade operations',
      why: 'A trade deal moves from quote to delivery through several hands: your client, your manufacturer, your suppliers and your own team.',
      intent:
        "We're building Briznex to keep each deal in one record, from the proforma invoice to production, delivery and the money around it.",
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
        "We're building Briznex to record every payment against its deal, keep cheques on schedule and match bank statements to what you've recorded.",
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
        "We're building Briznex to keep VAT registers and tax records next to the deals they come from, with reports your accountant can review.",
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
        "We're building Briznex with role-based access, so each person sees what their work needs and the owner alone sees costs and margins.",
      covers: [
        'Owner, Accountant and Staff permissions',
        'Role-based access to each area',
        "Owner's Vault for manufacturer costs",
        'Margins visible to the owner only',
      ],
    },
  ],
  exploringTitle: "Questions we're exploring with early users",
  exploring: [
    'What advance terms do you agree with clients?',
    'How many post-dated cheques do you manage each month?',
    'How many bank accounts do you match statements for?',
    'Which records does your accountant ask for?',
  ],
  exploringNote: 'Your answers will help decide what we build and in what order.',
  roadmapTitle: 'Also on our roadmap',
  roadmap:
    'Product catalogue and stock levels remain on our roadmap, connected to deliveries. We will share specifics only once they are confirmed.',
  notClaimedTitle: "What we don't claim",
  notClaimed: [
    "Briznex isn't an ERP or a complete accounting system, and we make no tax compliance, audit or Inland Revenue Department approval claims.",
    "It doesn't file returns or connect to CBMS; reports are prepared for you and your accountant to review.",
  ],
} as const satisfies Block & Record<string, unknown>;
