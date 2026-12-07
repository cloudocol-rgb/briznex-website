import { site } from './site.ts';

export interface NavItem {
  label: string;
  href: string;
}

/**
 * Only destinations that exist in this build (WP-03 rule: no broken links, no empty pages).
 * Until WP-06 publishes /features, /solutions and /about, these point to the matching
 * homepage sections. Contact is withheld until an approved contact route exists (B-02).
 */
export const mainNav: readonly NavItem[] = [
  { label: 'Features', href: '/#product' },
  { label: 'Solutions', href: '/#solutions' },
  { label: 'About', href: '/#about' },
];

export interface FooterGroup {
  title: string;
  items: readonly NavItem[];
}

/** Footer groups with no available links are omitted (the Legal group returns with WP-06 and counsel-approved text). */
export const footerGroups: readonly FooterGroup[] = [
  {
    title: 'Product',
    items: [
      { label: 'Features', href: '/#product' },
      { label: 'Solutions', href: '/#solutions' },
      { label: site.primaryCta.label, href: site.primaryCta.href },
    ],
  },
  { title: 'Company', items: [{ label: 'About', href: '/#about' }] },
].filter((group) => group.items.length > 0);
