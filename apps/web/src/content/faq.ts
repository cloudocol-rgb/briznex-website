import { isPublishable, type ClaimId } from './claims.ts';

/** Single source of truth for FAQ content reused across pages (docs/04-content-strategy.md 4.19). */
export type FaqPage = 'home' | 'early-access';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  claims: readonly ClaimId[];
  pages: readonly FaqPage[];
  /** Items that need approved company details are withheld until those details exist. */
  requires?: 'contactEmail';
}

export const faq: readonly FaqItem[] = [
  {
    id: 'what',
    question: 'What is Briznex?',
    answer:
      "Business management software for trading businesses, developed by Cloudocol Technologies. We're starting with product catalogue, inventory and stock-level visibility.",
    claims: ['CL-01', 'CL-04', 'CL-05', 'CL-06', 'CL-09'],
    pages: ['home', 'early-access'],
  },
  {
    id: 'designed-for',
    question: 'Who is Briznex designed for?',
    answer:
      "Traders, wholesalers and distributors, beginning with trading businesses in Nepal. We're also learning how Briznex could serve retailers, importers and exporters.",
    claims: ['CL-02', 'CL-10'],
    pages: ['home'],
  },
  {
    id: 'available',
    question: 'Is Briznex available yet?',
    answer:
      "Not yet. Briznex is in development, and we haven't announced a launch date or pricing.",
    claims: ['CL-03'],
    pages: ['home'],
  },
  {
    id: 'capabilities',
    question: 'What capabilities are currently being developed?',
    answer:
      'Two come first. A product catalogue, to keep names, SKUs, categories, units and descriptions in one consistent record. And stock visibility, to show quantities on hand and the products running low or out of stock.',
    claims: ['CL-03', 'CL-04', 'CL-06'],
    pages: ['home'],
  },
  {
    id: 'registration-opens',
    question: 'When will early-access registration open?',
    answer:
      "Registration opens later, and we haven't set a date. Until it opens, this site doesn't collect any personal details.",
    claims: ['CL-03', 'CL-08'],
    pages: ['home'],
  },
  {
    id: 'now',
    question: 'Can I use Briznex now?',
    answer:
      'Not yet. Briznex is in development. Register for early access to receive availability updates.',
    claims: ['CL-03', 'CL-08'],
    pages: ['early-access'],
  },
  {
    id: 'who',
    question: 'Who is it for?',
    answer:
      "Traders, wholesalers, distributors and other trading businesses. We're also learning about retail, import and export.",
    claims: ['CL-02'],
    pages: ['early-access'],
  },
  {
    id: 'fit',
    question: 'Does it work for my type of business?',
    answer:
      "Trading businesses work in different ways, and we don't assume they all need the same things. Tell us about yours when you register.",
    claims: ['CL-02'],
    pages: ['early-access'],
  },
  {
    id: 'billing',
    question: 'Does Briznex include billing, invoicing or accounting?',
    answer:
      "Not in what we're building first. We'll share information about other areas only once it's confirmed.",
    claims: ['CL-03'],
    pages: ['early-access'],
  },
  {
    id: 'ird',
    question: "Is Briznex approved by Nepal's Inland Revenue Department, or connected to CBMS?",
    answer:
      "Briznex doesn't currently include billing, and we make no compliance or approval claims. We'll publish compliance information only when it's confirmed and documented.",
    claims: ['CL-03'],
    pages: ['early-access'],
  },
  {
    id: 'free-reg',
    question: 'Is registration free?',
    answer: "Yes. There's no cost and no obligation.",
    claims: ['CL-08'],
    pages: ['early-access'],
  },
  {
    id: 'free-product',
    question: 'Will Briznex be free?',
    answer: "No. Briznex will be offered as a paid subscription. Pricing hasn't been announced.",
    claims: ['CL-07'],
    pages: ['early-access'],
  },
  {
    id: 'beta',
    question: 'Will I get beta access or a discount?',
    answer:
      "We can't guarantee either. Some registered businesses may be invited to give feedback or test early versions, subject to availability.",
    claims: ['CL-08'],
    pages: ['early-access'],
  },
  {
    id: 'launch',
    question: 'When will Briznex launch?',
    answer:
      "We haven't announced a launch date. Registered businesses will receive availability updates.",
    claims: ['CL-03'],
    pages: ['early-access'],
  },
  {
    id: 'nepal',
    question: 'Is Briznex only for Nepal?',
    answer:
      "No. We're starting with businesses in Nepal and building Briznex for trading businesses internationally.",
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
  {
    id: 'behind',
    question: "Who's behind Briznex?",
    answer: 'Cloudocol Technologies. See About us.',
    claims: ['CL-09'],
    pages: ['early-access'],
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
