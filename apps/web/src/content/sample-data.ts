/**
 * Synthetic sample data for illustrative product previews (approved V3 brief: "realistic synthetic
 * data"; supersedes D85/D93 for the redesigned pages). Every preview that uses it is labelled as an
 * illustrative preview with sample data. Status rule: 0 = out of stock, under 40 = low stock.
 */
export interface SampleProduct {
  sku: string;
  name: string;
  category: string;
  unit: string;
  pack: string;
  onHand: number;
  description: string;
}

export const sampleWorkspace = 'Sample Trading Co.';

export const sampleProducts: readonly SampleProduct[] = [
  {
    sku: 'GRN-RIC-025',
    name: 'Basmati rice 25 kg',
    category: 'Grains',
    unit: 'Bag',
    pack: '25 kg',
    onHand: 184,
    description: 'Long-grain rice',
  },
  {
    sku: 'OIL-SUN-001',
    name: 'Sunflower oil 1 L',
    category: 'Oils',
    unit: 'Bottle',
    pack: '1 L',
    onHand: 36,
    description: 'Refined sunflower oil',
  },
  {
    sku: 'BEV-TEA-500',
    name: 'Black tea 500 g',
    category: 'Beverages',
    unit: 'Pack',
    pack: '500 g',
    onHand: 412,
    description: 'Loose-leaf black tea',
  },
  {
    sku: 'HHD-WSH-001',
    name: 'Washing powder 1 kg',
    category: 'Household',
    unit: 'Pack',
    pack: '1 kg',
    onHand: 0,
    description: 'Laundry powder',
  },
  {
    sku: 'GRN-LEN-005',
    name: 'Red lentils 5 kg',
    category: 'Grains',
    unit: 'Bag',
    pack: '5 kg',
    onHand: 96,
    description: 'Split red lentils',
  },
  {
    sku: 'SPC-TUR-200',
    name: 'Turmeric powder 200 g',
    category: 'Spices',
    unit: 'Pack',
    pack: '200 g',
    onHand: 22,
    description: 'Ground turmeric',
  },
];

export type StockStatus = 'ok' | 'low' | 'out';

export function stockStatus(onHand: number): StockStatus {
  if (onHand === 0) return 'out';
  return onHand < 40 ? 'low' : 'ok';
}

export const statusLabel: Record<StockStatus, string> = {
  ok: 'In stock',
  low: 'Low stock',
  out: 'Out of stock',
};

export function unitsLabel(product: SampleProduct): string {
  const unit = product.unit.toLowerCase();
  return product.onHand === 1 ? unit : `${unit}s`;
}

export function sampleSummary(products: readonly SampleProduct[] = sampleProducts) {
  const count = (s: StockStatus) => products.filter((p) => stockStatus(p.onHand) === s).length;
  return { ok: count('ok'), low: count('low'), out: count('out') };
}
