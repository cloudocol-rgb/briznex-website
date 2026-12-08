import type { Block } from './home.ts';

/** /features copy (docs/04-content-strategy.md 4.14). Intent wording only (CL-04 to CL-06). */
export const featuresPage = {
  claims: ['CL-01', 'CL-03', 'CL-04', 'CL-05', 'CL-06', 'CL-12'],
  title: "What we're building first",
  description:
    'What Briznex is being built to do first: an organised product catalogue, inventory management and clear stock levels for trading businesses. Not yet available.',
  intro:
    "Briznex is business management software for trading businesses. It's in development and not yet available. This page describes what we're building first and why. It doesn't describe features you can use today.",
  modules: [
    {
      key: '01',
      id: 'catalogue',
      question: 'What do we sell?',
      title: 'Product catalogue',
      why: 'A trading business runs on its product list. When that list is scattered across files and people, errors creep into orders, prices and stock counts.',
      intent:
        "We're building Briznex to keep one organised, consistent record of your products that your whole team works from.",
      covers: ['Product names and SKUs', 'Categories and units', 'Descriptions and pack sizes'],
    },
    {
      key: '02',
      id: 'inventory',
      question: 'What do we hold?',
      title: 'Inventory management',
      why: "Stock is often a trading business's biggest investment.",
      intent:
        "We're building Briznex to give you a structured way to manage the stock your business holds, in place of separate spreadsheets and notebooks.",
      covers: [
        'The stock your business holds',
        'Kept with each product record',
        'One place, not several files',
      ],
    },
    {
      key: '03',
      id: 'stock-levels',
      question: "What's on hand right now?",
      title: 'Stock-level visibility',
      why: "Good decisions start with knowing what's on hand.",
      intent:
        "We're building Briznex to show your stock levels in one place, so checking availability doesn't depend on a phone call or a walk to the warehouse.",
      covers: ['Quantities on hand', 'Products running low', 'Products out of stock'],
    },
  ],
  exploringTitle: "Questions we're exploring with early users",
  exploring: [
    'How do you organise your products: by category, brand or supplier?',
    'Which units do you buy and sell in?',
    'Do you hold stock in more than one place?',
    'Do you track batches or expiry dates?',
  ],
  exploringNote: 'Your answers will help decide what we build and in what order.',
  visionTitle: 'Where Briznex is heading',
  vision:
    "Briznex is intended to grow into a broader business management platform. We'll extend it into more areas of day-to-day operations based on what we learn from businesses like yours, and share specifics only when they're confirmed.",
  notIncludedTitle: "What Briznex doesn't include today",
  notIncluded:
    "Billing, invoicing and accounting aren't part of what we're building first. We don't make claims about these, or about regulatory compliance, until they're confirmed.",
} as const satisfies Block & Record<string, unknown>;
