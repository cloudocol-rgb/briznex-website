import type { ClaimId } from './claims.ts';

/**
 * Approved homepage copy (docs/04-content-strategy.md 4.13; D91, D96, D97).
 * Every block lists the claims it relies on; tests check they are publishable.
 */
export interface Block {
  claims: readonly ClaimId[];
}

export const hero = {
  claims: ['CL-01', 'CL-02', 'CL-03', 'CL-04', 'CL-05', 'CL-06', 'CL-08'],
  title: 'Clear control of your products and stock.',
  lede: 'Briznex is business management software being built to help traders, wholesalers and distributors manage products, organise inventory and understand stock levels in one place.',
  status: 'Free to register. No obligation.',
  illustrationLabel:
    'Illustrative concept: product cards (A), a shelf of stocked boxes (B) and stock-level bars (C), linked together. Not the final product.',
  legend: [
    { key: 'A', label: 'Product catalogue' },
    { key: 'B', label: 'Inventory' },
    { key: 'C', label: 'Stock levels' },
  ],
  caption: 'Illustrative concept. Not the final product.',
} as const satisfies Block & Record<string, unknown>;

export const challenges = {
  claims: [],
  title: 'When records disagree, every decision takes longer.',
  items: [
    {
      title: 'Product details in too many places',
      body: 'If names, codes and prices differ between files and people, mistakes follow.',
    },
    {
      title: "Stock you can't see at a glance",
      body: "If checking what's available means a phone call or a walk to the warehouse, decisions wait.",
    },
    {
      title: 'Time spent reconciling',
      body: "If your team spends hours matching records, that's time not spent serving customers.",
    },
  ],
} as const satisfies Block & Record<string, unknown>;

export const productDirection = {
  claims: ['CL-03', 'CL-04', 'CL-05', 'CL-06'],
  title: 'Starting with the foundation.',
  intro:
    "Every trading business depends on knowing what it sells and what it holds. That's where Briznex begins. Briznex is in development: these describe what we're building, not features available today.",
  items: [
    {
      key: 'A',
      title: 'Product catalogue',
      body: 'An organised, consistent record of the products you sell, so everyone works from the same information.',
    },
    {
      key: 'B',
      title: 'Inventory management',
      body: 'A structured way to manage the stock your business holds.',
    },
    {
      key: 'C',
      title: 'Stock-level visibility',
      body: "Your stock levels in one place, so you can see what's available before you buy or sell.",
    },
  ],
  concept: {
    tag: 'Illustrative concept · sample content',
    label:
      "Illustrative concept with sample content: A, a product record for 'Basmati rice 25 kg' in the Grains category; C, stock levels for four sample products drawn as illustrative bars that represent no real data; B, an inventory table of three sample products. Not the final product.",
    record: {
      name: 'Basmati rice 25 kg',
      category: 'Grains',
      description: 'Long-grain rice, 25 kg bag',
    },
    // Bar widths are decoration only: they are not quantities and carry no data (D93).
    levels: [
      { product: 'Basmati rice 25 kg', category: 'Grains', bar: 74, highlight: true },
      { product: 'Sunflower oil 1 L', category: 'Oils', bar: 22, highlight: false },
      { product: 'Black tea 500 g', category: 'Beverages', bar: 56, highlight: false },
      { product: 'Washing powder 1 kg', category: 'Household', bar: 40, highlight: false },
    ],
    levelsNote: 'Bars are illustrative only, not stock data.',
    caption: 'Illustrative concept. Not the final product.',
  },
} as const satisfies Block & Record<string, unknown>;

export const segments = {
  claims: ['CL-02'],
  title: 'Built around the work of trading businesses.',
  intro:
    'No two trading businesses work exactly alike. Early-access conversations help us understand how yours works.',
  items: [
    {
      id: 'traders',
      title: 'Traders',
      body: 'If product and stock knowledge sits with one or two people, everyone else has to ask.',
    },
    {
      id: 'wholesalers',
      title: 'Wholesalers',
      body: 'If you sell in volume across many products, small record errors grow quickly.',
    },
    {
      id: 'distributors',
      title: 'Distributors',
      body: "If you move stock for brands, you need to know what's on hand before you commit.",
    },
    {
      id: 'growing',
      title: 'Growing trading businesses',
      body: 'If spreadsheets worked when you were smaller but now slow you down, you need a firmer foundation.',
    },
  ],
} as const satisfies Block & Record<string, unknown>;

export const approach = {
  claims: ['CL-12'],
  title: 'What guides our work.',
  items: [
    { title: 'Clarity first', body: 'Every screen should answer a real business question.' },
    {
      title: 'Records you can rely on',
      body: 'One consistent source of information, not another copy.',
    },
    { title: 'Simple to adopt', body: 'Designed for the people who run the business every day.' },
  ],
} as const satisfies Block & Record<string, unknown>;

export const about = {
  claims: ['CL-09', 'CL-10', 'CL-03'],
  title: 'From Cloudocol Technologies.',
  attribution: 'Briznex is developed by Cloudocol Technologies.',
  body: "We're beginning with businesses in Nepal and building Briznex to a standard that works for trading businesses anywhere. We haven't announced a launch date or pricing.",
} as const satisfies Block & Record<string, unknown>;

export const faqSection = {
  claims: [],
  title: 'Questions before you register.',
} as const satisfies Block & Record<string, unknown>;

export const earlyAccess = {
  claims: ['CL-07', 'CL-08', 'CL-03'],
  title: 'Help shape Briznex.',
  intro:
    'Register your interest in Briznex while we build it. When registration opens, this is what it will mean:',
  offer: [
    { icon: 'check', strong: 'Free to register,', text: ' with no obligation to buy.' },
    {
      icon: 'check',
      strong: '',
      text: 'Updates on availability. We may contact you to learn how your business works, or invite you to give feedback or test early versions, subject to availability.',
    },
    {
      icon: 'info',
      strong: '',
      text: "Briznex will be a paid subscription. Registering doesn't guarantee beta access, a launch date, a discount, specific features or pricing.",
    },
  ],
  closed: {
    title: "Registration isn't open yet.",
    body: "We're preparing early-access registration. Until it opens, this site doesn't collect any personal details.",
    next: 'Please check back later.',
  },
} as const satisfies Block & Record<string, unknown>;

export const homeBlocks: readonly Block[] = [
  hero,
  challenges,
  productDirection,
  segments,
  approach,
  about,
  faqSection,
  earlyAccess,
];
