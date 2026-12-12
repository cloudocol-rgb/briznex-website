import { isPublishable, type ClaimId } from './claims.ts';

/** Single source of truth for FAQ content reused across pages (revised for D183–D188). */
export type FaqPage = 'home' | 'early-access';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  claims: readonly ClaimId[];
  pages: readonly FaqPage[];
  /** Items that need approved company details are withheld until those details exist. */
  requires?: 'contactEmail';
  /** States only what Briznex does not claim; its wording is allow-listed by the output guard. */
  negative?: true;
}

export const faq: readonly FaqItem[] = [
  {
    id: 'what',
    question: 'What is Briznex?',
    answer:
      'Trade operations management software for importers, exporters and B2B trading businesses, developed by Cloudocol Technologies. It connects proforma invoices, production and deliveries, payments and cheques, bank statement matching and VAT records in one workspace.',
    claims: ['CL-01', 'CL-09', 'CL-13', 'CL-14', 'CL-15'],
    pages: ['home', 'early-access'],
  },
  {
    id: 'who',
    question: 'Who is Briznex for?',
    answer:
      'Importers, exporters, wholesalers, distributors and other B2B trading businesses, starting in Nepal.',
    claims: ['CL-02', 'CL-10'],
    pages: ['home', 'early-access'],
  },
  {
    id: 'accountant',
    question: 'Does Briznex replace my accountant?',
    answer:
      "No. It keeps VAT registers and tax records organised alongside your deals, so your accountant can work from them. It doesn't file returns for you.",
    claims: ['CL-15'],
    pages: ['home', 'early-access'],
  },
  {
    id: 'margins',
    question: 'Who can see our costs and margins?',
    answer:
      "Only the owner. Briznex has separate Owner, Accountant and Staff access, with manufacturer costs and margins kept in an Owner's Vault that other roles can't open.",
    claims: ['CL-16'],
    pages: ['home', 'early-access'],
  },
  {
    id: 'tax-claims',
    question: 'Is Briznex approved by the Inland Revenue Department?',
    answer:
      "No. We make no tax approval or compliance claims. Briznex keeps VAT and tax records organised; it doesn't file returns or connect to CBMS.",
    claims: ['CL-03', 'CL-15'],
    pages: ['early-access'],
    negative: true,
  },
  {
    id: 'registration-opens',
    question: 'When will early-access registration open?',
    answer:
      "Registration opens later, and we haven't set a date. Until it opens, this site doesn't collect any personal details.",
    claims: ['CL-03', 'CL-08'],
    pages: ['home', 'early-access'],
  },
  {
    id: 'free-reg',
    question: 'Will registration be free?',
    answer: "Yes. There's no cost and no obligation.",
    claims: ['CL-08'],
    pages: ['early-access'],
  },
  {
    id: 'free-product',
    question: 'Is Briznex free?',
    answer: "No. Briznex is a paid subscription. Pricing isn't published on this site.",
    claims: ['CL-07'],
    pages: ['early-access'],
  },
  {
    id: 'nepal',
    question: 'Is Briznex only for Nepal?',
    answer:
      'No. Briznex starts with trading businesses in Nepal and is built for trading businesses wherever they operate.',
    claims: ['CL-10'],
    pages: ['early-access'],
  },
  {
    id: 'data',
    question: 'What do you do with my information?',
    answer:
      'We use it to manage your registration and send you updates about Briznex availability. We send other news only if you opt in. See our Privacy Notice.',
    claims: ['CL-11'],
    pages: ['early-access'],
  },
  {
    id: 'delete',
    question: 'How do I unsubscribe or delete my details?',
    answer:
      "Use the link in any email, or email us. We'll confirm when your details have been deleted.",
    claims: ['CL-11'],
    pages: ['early-access'],
    requires: 'contactEmail',
  },
];

/** Items that may be rendered on a page today: claims eligible and required details present. */
export function faqFor(page: FaqPage, details: { contactEmail: string | null }): FaqItem[] {
  return faq.filter(
    (item) =>
      item.pages.includes(page) &&
      isPublishable(item.claims) &&
      (item.requires !== 'contactEmail' || details.contactEmail !== null),
  );
}
