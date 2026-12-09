import type { Block } from './home.ts';

/** /about copy (4.2 brand narrative, 4.16). No company description, address, contact or team until approved (B-01, B-02). */
export const aboutPage = {
  claims: [
    'CL-01',
    'CL-02',
    'CL-03',
    'CL-09',
    'CL-10',
    'CL-12',
    'CL-13',
    'CL-14',
    'CL-15',
    'CL-16',
  ],
  title: "Why we're building Briznex",
  description:
    'Why Cloudocol Technologies is building Briznex, trade operations software for importers, exporters and B2B traders, and where it is today.',
  story: [
    'Trade runs on quotes, proforma invoices, advances, cheques and bank lines. In most trading businesses they live in different places: spreadsheets, chat threads, paper ledgers and bank portals. Simple questions become hard to answer.',
    "We're building Briznex to keep those pieces connected to the deal they belong to, so owners, accountants and staff work from the same records. We're starting with the work every trading business shares and building outward, guided by the businesses that use it.",
  ],
  /** The questions from the story, set as the page's pull quote. */
  questions: ['Which deals are paid?', 'Which cheques are due?', 'What do we owe in VAT?'],
  facts: [
    { term: 'Developed by', value: 'Cloudocol Technologies' },
    { term: 'Starting with', value: 'Trading businesses in Nepal' },
    { term: 'Status', value: 'In development' },
  ],
  whoTitle: 'From Cloudocol Technologies',
  who: 'Briznex is a product of Cloudocol Technologies.',
  principlesTitle: 'What guides our work',
  nowTitle: 'Where we are now',
  now: [
    'Briznex is in development and not generally available.',
    "We haven't announced a launch date or pricing.",
    'When early-access registration opens, registered businesses will receive product availability updates.',
  ],
  startingTitle: "Where we're starting",
  starting:
    "We're beginning with import, export and B2B trading businesses in Nepal. Briznex is being built to an international standard, for trading businesses wherever they operate.",
} as const satisfies Block & Record<string, unknown>;
