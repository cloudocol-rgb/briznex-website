/**
 * Claims register (docs/04-content-strategy.md 4.23; revised by D183–D188, 2026-12-09). Every
 * factual statement rendered on the site references a claim ID; only `eligible` and
 * `eligible-intent-only` claims may be published. The product scope follows the four approved
 * pillars; all capabilities are in development (readiness option A) and use intent wording.
 */
export type ClaimStatus =
  'eligible' | 'eligible-intent-only' | 'pending-evidence' | 'pending-legal' | 'not-allowed';

export interface Claim {
  id: string;
  summary: string;
  status: ClaimStatus;
  wording: string;
}

export const claims = {
  'CL-01': {
    id: 'CL-01',
    summary: 'Briznex is trade operations management software (D183)',
    status: 'eligible',
    wording: 'Present tense for the category; capabilities in intent wording',
  },
  'CL-02': {
    id: 'CL-02',
    summary:
      'For importers, exporters, wholesalers, distributors and B2B trading businesses (D183)',
    status: 'eligible',
    wording: 'Present tense',
  },
  'CL-03': {
    id: 'CL-03',
    summary: 'In development; not generally available (readiness option A, D185)',
    status: 'eligible',
    wording: 'Present tense (required)',
  },
  'CL-04': {
    id: 'CL-04',
    summary: 'Product catalogue (roadmap, D187)',
    status: 'eligible-intent-only',
    wording: 'Intent wording only; roadmap, not a pillar',
  },
  'CL-05': {
    id: 'CL-05',
    summary: 'Inventory management (roadmap, D187)',
    status: 'eligible-intent-only',
    wording: 'Intent wording only; roadmap, not a pillar',
  },
  'CL-06': {
    id: 'CL-06',
    summary: 'Stock-level visibility (roadmap, D187)',
    status: 'eligible-intent-only',
    wording: 'Intent wording only; roadmap, not a pillar',
  },
  'CL-07': {
    id: 'CL-07',
    summary: 'Will be a paid subscription',
    status: 'eligible',
    wording: 'Future, factual',
  },
  'CL-08': {
    id: 'CL-08',
    summary: 'Early-access offer terms',
    status: 'eligible',
    wording: 'As approved, no additions',
  },
  'CL-09': {
    id: 'CL-09',
    summary: 'Developed by Cloudocol Technologies',
    status: 'eligible',
    wording: 'Present tense; details pending',
  },
  'CL-10': {
    id: 'CL-10',
    summary: 'Starting in Nepal; international ambition',
    status: 'eligible',
    wording: 'Present tense',
  },
  'CL-11': {
    id: 'CL-11',
    summary: 'Data-handling statements',
    status: 'pending-legal',
    wording: 'As approved by counsel',
  },
  'CL-12': {
    id: 'CL-12',
    summary: 'Broader platform vision',
    status: 'eligible',
    wording: 'Generic vision only',
  },
  'CL-13': {
    id: 'CL-13',
    summary:
      'Trade operations: proforma invoices, production and order tracking, supplier and delivery coordination (pillar 1, D184)',
    status: 'eligible-intent-only',
    wording: 'Intent wording only; reference landing page is the source, not verified',
  },
  'CL-14': {
    id: 'CL-14',
    summary:
      'Payments and financial operations: payments, post-dated cheques, expenses, bank statement matching (pillar 2, D184)',
    status: 'eligible-intent-only',
    wording: 'Intent wording only; "matching", never "automatic"',
  },
  'CL-15': {
    id: 'CL-15',
    summary: 'VAT and tax records: VAT registers, tax records, reports (pillar 3, D184)',
    status: 'eligible-intent-only',
    wording: 'Records and reports only; never compliance, approval, audit-readiness or filing',
  },
  'CL-16': {
    id: 'CL-16',
    summary:
      "Business control: role-based access, Owner/Accountant/Staff permissions, Owner's Vault for costs and margins (pillar 4, D184)",
    status: 'eligible-intent-only',
    wording: 'Intent wording only; access model, not security guarantees',
  },
  'CL-17': {
    id: 'CL-17',
    summary:
      'Specific security, precision and integrity claims: two-factor authentication, append-only ledgers, reversal-only corrections, paisa-exact or server-verified calculations (D186)',
    status: 'pending-evidence',
    wording: 'Not published until engineering provides evidence',
  },
  'CL-X': {
    id: 'CL-X',
    summary:
      'ERP, complete accounting or sales billing, tax compliance, IRD approval, CBMS, audit readiness, return filing, automation, integrations, AI, POS, customer numbers, testimonials, real screenshots, figures or client data from the application',
    status: 'not-allowed',
    wording: 'Never',
  },
} as const satisfies Record<string, Claim>;

export type ClaimId = keyof typeof claims;

export function isPublishable(ids: readonly ClaimId[]): boolean {
  return ids.every((id) => {
    const status: ClaimStatus = claims[id].status;
    return status === 'eligible' || status === 'eligible-intent-only';
  });
}
