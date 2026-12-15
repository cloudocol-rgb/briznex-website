export type RegistrationAvailability = 'closed' | 'open';

/**
 * Site-wide facts. Unapproved company details stay `null`: components that need them
 * must not render until they are approved (launch blockers B-01, B-02).
 */
export const site = {
  name: 'Briznex',
  tagline: 'Run smarter. Grow further.', // provisional (D32)
  category: 'Trade operations management software',
  secondaryCta: { label: 'Explore Briznex', href: '/features' },
  /**
   * Sign-in to the Briznex application (D204, D205): the application's own address,
   * app.briznex.com. That hostname must be live on Vercel before this build is published
   * (docs/26 §4 Phase 2, step 1).
   */
  signIn: { label: 'Sign in', href: 'https://app.briznex.com/signin' },
  parentCompany: 'Cloudocol Technologies',
  /** Verified legal company name (B-01). */
  legalName: null as string | null,
  /** Approved company description (B-01). */
  companyDescription: null as string | null,
  /** Approved public contact address (B-02). */
  contactEmail: null as string | null,
  /** Registration stays closed until the WP-07 backend is built and verified (D77). */
  registrationAvailability: 'closed' as RegistrationAvailability,
} as const;

export function getSignInLink() {
  if (
    process.env.NODE_ENV === 'development' &&
    (process.env.NEXT_PUBLIC_SITE_ENV ?? 'development') === 'development'
  ) {
    const appOrigin = process.env.NEXT_PUBLIC_LOCAL_APP_ORIGIN || 'http://localhost:5174';
    return { ...site.signIn, href: new URL('/signin', appOrigin).href };
  }
  return site.signIn;
}
