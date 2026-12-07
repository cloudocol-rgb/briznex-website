/**
 * Site-wide facts. Unapproved company details stay `null`: components that need them
 * must not render until they are approved (launch blockers B-01, B-02).
 */
export const site = {
  name: 'Briznex',
  tagline: 'Run smarter. Grow further.', // provisional (D32)
  category: 'Business management software',
  // Until WP-05/WP-06 add /early-access and /features, both CTAs lead to homepage sections.
  primaryCta: { label: 'Get Early Access', href: '/#early-access' },
  secondaryCta: { label: 'Explore Briznex', href: '/#product' },
  parentCompany: 'Cloudocol Technologies',
  /** Verified legal company name (B-01). */
  legalName: null as string | null,
  /** Approved company description (B-01). */
  companyDescription: null as string | null,
  /** Approved public contact address (B-02). */
  contactEmail: null as string | null,
  /** Registration stays closed until the WP-07 backend is built and verified (D77). */
  registrationAvailability: 'closed' as 'closed' | 'open',
} as const;
