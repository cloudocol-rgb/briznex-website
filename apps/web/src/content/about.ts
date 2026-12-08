import type { Block } from './home.ts';

/** /about copy (4.2 brand narrative, 4.16). No company description, address, contact or team until approved (B-01, B-02). */
export const aboutPage = {
  claims: ['CL-01', 'CL-03', 'CL-04', 'CL-05', 'CL-06', 'CL-09', 'CL-10', 'CL-12'],
  title: "Why we're building Briznex",
  description:
    'Why Cloudocol Technologies is building Briznex, the principles behind it, and where it is today: in development, starting with trading businesses in Nepal.',
  story: [
    'Trading businesses buy, hold and sell goods every day, often across many products, suppliers and customers. When product details live in one place, stock counts in another and the rest in someone’s memory, simple questions become hard to answer: what do we have, where is it, and what should we order next?',
    "We're building Briznex to make those questions easy to answer. We're starting with the foundation every trading business relies on: an organised product catalogue and a clear view of stock. We'll build outward from there, guided by the businesses that use it.",
  ],
  /** The three questions from the story, set as the page's pull quote. */
  questions: ['What do we have?', 'Where is it?', 'What should we order next?'],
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
    'Briznex is in development and not yet available.',
    "We haven't announced a launch date or pricing.",
    'When early-access registration opens, registered businesses will receive product availability updates.',
  ],
  startingTitle: "Where we're starting",
  starting:
    "We're beginning with businesses in Nepal. Briznex is being built to an international standard, for trading businesses wherever they operate.",
} as const satisfies Block & Record<string, unknown>;
