/**
 * Synthetic sample data for illustrative product previews (D181, revised by D188). One fictional
 * trading business and one fictional deal, used consistently by every preview, so the visuals
 * tell a single connected story. Nothing here comes from the Briznex application, its users or
 * any real business: parties, references and figures are invented. Every preview that uses this
 * data is labelled as an illustrative preview with sample data.
 */

export const sampleBusiness = 'Sample Trading Co.';

export interface PiLine {
  item: string;
  qty: number;
  unit: string;
  rate: number;
}

/** The deal at the centre of every preview. Amounts in NPR, whole rupees. */
export const sampleDeal = {
  pi: 'PI-2026-018',
  client: 'Harbour Retail Ltd.',
  manufacturer: 'Sample Manufacturing Pvt. Ltd.',
  issued: '24 Nov 2026',
  advancePercent: 40,
  vatPercent: 13,
  lines: [
    { item: 'Steel cookware set', qty: 400, unit: 'sets', rate: 2250 },
    { item: 'Cotton tote bag', qty: 1500, unit: 'pcs', rate: 180 },
  ] satisfies PiLine[],
  stages: ['Quote', 'Finalised', 'Production', 'Delivered'] as const,
  currentStage: 2,
  production: { milestone: 'Finishing and packing', ready: 2, of: 3, due: '19 Dec 2026' },
};

export const dealSubtotal = sampleDeal.lines.reduce((sum, l) => sum + l.qty * l.rate, 0);
export const dealVat = Math.round((dealSubtotal * sampleDeal.vatPercent) / 100);
export const dealTotal = dealSubtotal + dealVat;
export const dealAdvance = Math.round((dealTotal * sampleDeal.advancePercent) / 100);
export const dealBalance = dealTotal - dealAdvance;

/** Other deals in the same workspace (trade operations list). */
export const sampleDeals = [
  {
    pi: sampleDeal.pi,
    client: sampleDeal.client,
    stage: 'Production',
    value: dealTotal,
    next: 'Packing by 19 Dec',
  },
  {
    pi: 'PI-2026-016',
    client: 'Northline Traders',
    stage: 'Delivered',
    value: 482_160,
    next: 'Balance received',
  },
  {
    pi: 'PI-2026-017',
    client: 'Summit Wholesale',
    stage: 'Finalised',
    value: 759_300,
    next: 'Awaiting advance',
  },
  {
    pi: 'PI-2026-019',
    client: 'Valley Stores',
    stage: 'Quote',
    value: 214_700,
    next: 'Sent 6 Dec',
  },
] as const;

/** Money around the deal. Receipts in, payouts and expenses out. */
export const samplePayments = [
  {
    date: '02 Dec',
    party: sampleDeal.client,
    kind: 'Client receipt',
    ref: `Advance · ${sampleDeal.pi}`,
    amount: dealAdvance,
    dir: 'in' as const,
  },
  {
    date: '03 Dec',
    party: sampleDeal.manufacturer,
    kind: 'Supplier payout',
    ref: 'Production advance',
    amount: 360_000,
    dir: 'out' as const,
  },
  {
    date: '05 Dec',
    party: 'Sample Freight Services',
    kind: 'Expense',
    ref: 'Inbound freight · proof attached',
    amount: 42_500,
    dir: 'out' as const,
  },
];

export const sampleCheques = [
  {
    no: '004512',
    payee: sampleDeal.manufacturer,
    due: '18 Dec 2026',
    amount: 300_000,
    status: 'Due in 9 days',
  },
  {
    no: '004513',
    payee: sampleDeal.manufacturer,
    due: '15 Jan 2027',
    amount: 300_000,
    status: 'Scheduled',
  },
];

/** Bank statement lines (sample bank, sample account) matched to the records above. */
export const sampleStatement = {
  bank: 'Sample Bank · current account ••0142',
  lines: [
    {
      date: '02 Dec',
      text: 'HARBOUR RETAIL ADV',
      amount: dealAdvance,
      dir: 'in' as const,
      match: `Client receipt · ${sampleDeal.pi}`,
    },
    {
      date: '03 Dec',
      text: 'SAMPLE MFG ADVANCE',
      amount: 360_000,
      dir: 'out' as const,
      match: 'Supplier payout',
    },
    {
      date: '05 Dec',
      text: 'SAMPLE FREIGHT 1188',
      amount: 42_500,
      dir: 'out' as const,
      match: 'Expense · freight',
    },
    { date: '06 Dec', text: 'SERVICE CHARGE', amount: 1_250, dir: 'out' as const, match: null },
  ],
};

/** VAT register for one period: sales VAT on the deal, purchase VAT on production. */
export const purchaseTaxable = 720_000;
export const purchaseVat = Math.round((purchaseTaxable * sampleDeal.vatPercent) / 100);
export const sampleVat = {
  period: 'November 2026',
  sales: [
    { ref: 'Sales bill SB-0412', party: sampleDeal.client, taxable: dealSubtotal, vat: dealVat },
  ],
  purchases: [
    {
      ref: 'Bill SM-2231',
      party: sampleDeal.manufacturer,
      taxable: purchaseTaxable,
      vat: purchaseVat,
    },
  ],
  net: dealVat - purchaseVat,
};

/** Nepali digit grouping, e.g. 1322100 → "13,22,100". */
export function npr(amount: number): string {
  const s = Math.round(Math.abs(amount)).toString();
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return (amount < 0 ? '−' : '') + (rest ? `${rest},${last3}` : last3);
}
