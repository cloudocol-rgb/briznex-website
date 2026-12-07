import type { Block } from './home.ts';

/** /solutions copy (4.15, extended per WP-06): distinct situations per segment, intent wording only. */
export const solutionsPage = {
  claims: ['CL-02', 'CL-03', 'CL-04', 'CL-05', 'CL-06', 'CL-12'],
  title: 'For businesses that buy, hold and sell goods',
  description:
    'How Briznex is being built for the daily work of traders, wholesalers, distributors and growing trading businesses, starting with products and stock.',
  intro:
    "Briznex is being built for trading businesses and is not yet available. We know they don't all work the same way, so we're starting with what they share, products and stock, and learning what makes each one different.",
  labels: {
    products: 'Why product information matters',
    stock: 'Why stock visibility matters',
    start: 'Where Briznex is starting',
    learn: 'What we want to learn',
  },
  segments: [
    {
      id: 'traders',
      title: 'Traders',
      situation:
        'A varied range and a small team, where product and stock knowledge often sits with one or two people.',
      products:
        'When names and prices live in one person’s head or notebook, everyone else has to ask before they can sell.',
      stock:
        'Knowing what is on the shelf without checking by hand lets anyone on the team answer a customer.',
      start:
        'One shared product catalogue and visible stock levels, intended to be simple enough for a small team.',
      learn: 'How you buy and sell day to day, and how many people need access.',
    },
    {
      id: 'wholesalers',
      title: 'Wholesalers',
      situation:
        'High volumes across many products and customers, where small record errors grow quickly.',
      products: 'Consistent product names, codes and prices reduce mistakes on large orders.',
      stock:
        'Seeing stock levels in one place helps you confirm availability before you commit to a bulk order.',
      start: 'A consistent catalogue and a structured view of the stock you hold.',
      learn: 'Your units and pack sizes, and how stock is counted and checked.',
    },
    {
      id: 'distributors',
      title: 'Distributors',
      situation:
        'Stock moved for brands across a territory, where every commitment depends on what is actually on hand.',
      products:
        'When product details match across your team, orders and returns are easier to reconcile.',
      stock:
        'Knowing what is on hand before you commit helps avoid promising stock you don’t have.',
      start: 'Product records and stock levels in one place.',
      learn:
        'How you handle locations, batches or expiry dates, and what you need to tell the brands you work with.',
    },
    {
      id: 'growing',
      title: 'Growing trading businesses',
      situation: 'Spreadsheets that worked when you were smaller but now slow you down.',
      products: 'A single catalogue gives new staff one place to learn your range.',
      stock: 'Shared stock visibility means growth doesn’t depend on one person’s memory.',
      start: 'A firmer foundation for products and stock, which we intend to extend over time.',
      learn: 'What is holding back your growth today.',
    },
  ],
  alsoTitle: 'Also exploring',
  also: "We're interested in how Briznex could serve retailers, importers and exporters. If that's your business, tell us how you work when early-access registration opens.",
} as const satisfies Block & Record<string, unknown>;
