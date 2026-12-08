import type { ClaimId } from './claims.ts';

/**
 * Homepage copy, V3 redesign (approved 2026-12-08). Journey: product understanding → business
 * relevance → capability exploration → trust → early access. Every block lists the claims it
 * relies on; tests check they are publishable. Capabilities use intent wording (CL-04, CL-06).
 */
export interface Block {
  claims: readonly ClaimId[];
}

export const hero = {
  claims: ['CL-01', 'CL-02', 'CL-03', 'CL-04', 'CL-05', 'CL-06'],
  title: 'Clear control of your products and stock.',
  lede: 'Briznex is being built to help traders, wholesalers and distributors organise product information, manage inventory and understand stock levels from one connected workspace.',
  status: 'Currently in development',
  illustrationLabel:
    'Illustrative concept: product cards (A), a shelf of stocked boxes (B) and stock-level bars (C), linked together. Not the final product.',
  legend: [
    { key: 'A', label: 'Product catalogue' },
    { key: 'B', label: 'Inventory' },
    { key: 'C', label: 'Stock levels' },
  ],
  caption: 'Illustrative concept. Not the final product.',
} as const satisfies Block & Record<string, unknown>;

export const audience = {
  claims: ['CL-02'],
  title: 'Built around the everyday work of trading businesses.',
  items: [
    { id: 'wholesalers', title: 'Wholesalers', body: 'Large ranges, sold in volume' },
    { id: 'distributors', title: 'Distributors', body: 'Stock moved to many customers' },
    { id: 'traders', title: 'General traders', body: 'Varied ranges, small teams' },
  ],
} as const satisfies Block & Record<string, unknown>;

/** The statement is split so the meaningful phrases can carry the indigo emphasis. */
export const statement = {
  claims: ['CL-03'],
  parts: [
    { text: 'Knowing what you sell and what you have in stock', emphasis: true },
    {
      text: ' should not require searching through multiple records. We’re building Briznex to ',
      emphasis: false,
    },
    { text: 'bring these essentials together.', emphasis: true },
  ],
} as const satisfies Block & Record<string, unknown>;

export const capabilities = {
  claims: ['CL-03', 'CL-04', 'CL-06'],
  title: 'The essentials of managing',
  accent: 'your products and inventory.',
  intro: 'Two capabilities come first. Both are in development; previews use sample data.',
  status: 'In development',
  items: [
    {
      id: 'catalogue',
      title: 'Product catalogue',
      body: 'Keep product names, SKUs, categories, units and descriptions organised within one consistent product record.',
      figure:
        'Illustrative close-up with sample data: the product record for Basmati rice 25 kg, with SKU GRN-RIC-025, category Grains, unit Bag, pack size 25 kg and description Long-grain rice.',
    },
    {
      id: 'stock',
      title: 'Stock visibility',
      body: 'Understand quantities on hand and identify products that are running low or out of stock.',
      figure:
        'Illustrative close-up with sample data: three products need attention. Sunflower oil 1 L, 36 bottles, low stock; Washing powder 1 kg, 0 packs, out of stock; Turmeric powder 200 g, 22 packs, low stock.',
    },
  ],
} as const satisfies Block & Record<string, unknown>;

export const showcase = {
  claims: ['CL-03', 'CL-04', 'CL-06'],
  title: 'See what you sell.',
  accent: 'Know what you hold.',
  lede: 'An illustrative preview of the workspace we’re building, shown with sample data for a trading business.',
  tabs: [
    {
      id: 'catalogue',
      label: 'Product catalogue',
      note: 'Every product keeps one name, code, category and unit, so the whole team works from the same record.',
    },
    {
      id: 'stock',
      label: 'Stock visibility',
      note: 'Quantities sit beside each product, so low and out-of-stock items stand out before you buy or sell.',
    },
  ],
} as const satisfies Block & Record<string, unknown>;

export const trade = {
  claims: ['CL-02', 'CL-12'],
  title: 'Built for the business of trade.',
  note: 'Illustrations of trading environments, not Briznex customers.',
  items: [
    {
      id: 'wholesalers',
      scene: 'wholesale',
      title: 'Wholesalers',
      body: 'Keep information about large product ranges organised and consistent.',
      label: 'Line drawing of warehouse racking with cartons on three levels.',
    },
    {
      id: 'distributors',
      scene: 'distribution',
      title: 'Distributors',
      body: 'Understand stock availability before committing to customer requirements.',
      label: 'Line drawing of a loading bay with a stacked pallet and a delivery van.',
    },
    {
      id: 'traders',
      scene: 'trading',
      title: 'General traders',
      body: 'Reduce dependence on scattered spreadsheets and individual product knowledge.',
      label: 'Line drawing of a shopfront with stocked shelves and a counter.',
    },
  ],
} as const satisfies Block & Record<string, unknown>;

/** Workflow and connected information, consolidated into one section (approved refinement). */
export const foundation = {
  claims: ['CL-03', 'CL-04', 'CL-06'],
  title: 'A simpler foundation for everyday operations.',
  lede: 'Your products and stock, connected by design. How we intend Briznex to work.',
  label:
    'Diagram with sample data. Step 1, organise your products: product information becomes one catalogue record, Basmati rice 25 kg, code GRN-RIC-025, unit Bag. Step 2, understand your inventory: the record carries its stock level, 184 bags on hand, in stock. Step 3, make informed decisions: check the same record before buying or selling.',
  steps: [
    {
      key: '01',
      title: 'Organise your products',
      body: 'Maintain consistent names, product codes, categories and units.',
      node: 'Product catalogue',
      rows: [
        ['Name', 'Basmati rice 25 kg'],
        ['Code', 'GRN-RIC-025'],
        ['Unit', 'Bag'],
      ],
    },
    {
      key: '02',
      title: 'Understand your inventory',
      body: 'Keep track of product quantities and availability.',
      node: 'Stock levels',
      rows: [
        ['On hand', '184 bags'],
        ['Status', 'In stock'],
      ],
    },
    {
      key: '03',
      title: 'Make informed decisions',
      body: 'Refer to organised product and stock information before buying or selling.',
      node: 'Before you commit',
      rows: [
        ['Check', 'One record'],
        ['Then', 'Buy or sell'],
      ],
    },
  ],
} as const satisfies Block & Record<string, unknown>;

export const about = {
  claims: ['CL-03', 'CL-09', 'CL-10'],
  title: 'Built around real business needs.',
  body: [
    'Briznex is being developed by Cloudocol Technologies, beginning with the needs of trading businesses in Nepal.',
    'Our focus is on practical software that makes everyday product and inventory information easier to organise and understand.',
  ],
  facts: [
    { term: 'Developed by', value: 'Cloudocol Technologies' },
    { term: 'Starting with', value: 'Trading businesses in Nepal' },
    { term: 'Status', value: 'In development' },
  ],
} as const satisfies Block & Record<string, unknown>;

export const faqSection = {
  claims: [],
  title: 'Questions,',
  accent: 'answered plainly.',
  intro: 'Briznex is in development. Here’s what we can say today.',
} as const satisfies Block & Record<string, unknown>;

export const closing = {
  claims: ['CL-03', 'CL-02'],
  title: 'Better organised business starts',
  accent: 'with clearer information.',
  lede: 'Discover what we’re building for traders, wholesalers and distributors.',
} as const satisfies Block & Record<string, unknown>;

export const homeBlocks: readonly Block[] = [
  hero,
  audience,
  statement,
  capabilities,
  showcase,
  trade,
  foundation,
  about,
  faqSection,
  closing,
];

/** Principles, shown on /about (4.5 brand personality). */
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
