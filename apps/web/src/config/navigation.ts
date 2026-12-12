import { registration } from './registration.ts';
import { site } from './site.ts';

export interface NavItem {
  label: string;
  href: string;
}

/** Header navigation. Early access is reached through the header CTA (D110). */
export const mainNav: readonly NavItem[] = [
  { label: 'Features', href: '/features' },
  { label: 'Solutions', href: '/solutions' },
  { label: 'About', href: '/about' },
];

export interface FooterGroup {
  title: string;
  items: readonly NavItem[];
}

/**
 * Contact, Privacy Notice, Terms of Use and Pricing stay unpublished until their content is
 * approved (B-01 to B-03), so the Legal group is omitted.
 */
export const footerGroups: readonly FooterGroup[] = [
  {
    title: 'Product',
    items: [
      { label: 'Features', href: '/features' },
      { label: 'Solutions', href: '/solutions' },
      { label: 'Early access', href: registration.href },
      site.signIn,
    ],
  },
  { title: 'Company', items: [{ label: 'About', href: '/about' }] },
];
