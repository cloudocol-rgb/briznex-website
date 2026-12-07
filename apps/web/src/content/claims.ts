/**
 * Claims register (docs/04-content-strategy.md, section 4.23). Every factual statement
 * rendered on the site references a claim ID; only `eligible` claims may be published.
 */
export type ClaimStatus = 'eligible' | 'eligible-intent-only' | 'pending-legal' | 'not-allowed';

export interface Claim {
  id: string;
  summary: string;
  status: ClaimStatus;
  wording: string;
}

export const claims = {
  'CL-01': {
    id: 'CL-01',
    summary: 'Briznex is business management software',
    status: 'eligible',
    wording: 'Present tense',
  },
  'CL-02': {
    id: 'CL-02',
    summary: 'For traders, wholesalers, distributors and trading SMEs',
    status: 'eligible',
    wording: 'Present tense',
  },
  'CL-03': {
    id: 'CL-03',
    summary: 'In development and not yet available',
    status: 'eligible',
    wording: 'Present tense (required)',
  },
  'CL-04': {
    id: 'CL-04',
    summary: 'Product catalogue',
    status: 'eligible-intent-only',
    wording: 'Intent wording only',
  },
  'CL-05': {
    id: 'CL-05',
    summary: 'Inventory management',
    status: 'eligible-intent-only',
    wording: 'Intent wording only',
  },
  'CL-06': {
    id: 'CL-06',
    summary: 'Stock-level visibility',
    status: 'eligible-intent-only',
    wording: 'Intent wording only',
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
  'CL-X': {
    id: 'CL-X',
    summary:
      'Billing, invoicing, accounting, reports, automation, integrations, AI, POS, multi-location, mobile, compliance, certification, customer numbers, testimonials, screenshots',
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
