import type { Block } from './home.ts';

/** Early-access offer and status copy, shared by the homepage section and /early-access (D30, D88, D109). */
export const offer = [
  { icon: 'check', strong: 'Free to register,', text: ' with no obligation to buy.' },
  {
    icon: 'check',
    strong: '',
    text: 'Updates from the Briznex team. We may contact you to learn how your business works.',
  },
  {
    icon: 'info',
    strong: '',
    text: "Briznex is a paid subscription. Registering doesn't guarantee a discount, specific features or pricing.",
  },
] as const;

export const closedPanel = {
  title: "Registration isn't open yet.",
  body: "Early-access registration opens later. Until it opens, this site doesn't collect any personal details.",
  next: 'Please check back later.',
} as const;

export const earlyAccessPage = {
  claims: ['CL-01', 'CL-02', 'CL-03', 'CL-07', 'CL-08', 'CL-10', 'CL-13', 'CL-14', 'CL-15'],
  title: 'Early access to Briznex',
  description:
    'Early-access registration for Briznex opens later. Free to register, no obligation to buy, and updates from the Briznex team.',
  lede: 'Briznex helps importers, exporters and B2B trading businesses manage proforma invoices, track deliveries, monitor payments and organise financial records from one connected workspace. Early-access registration is how trading businesses will be able to get started.',
  meaningTitle: 'What registration will mean',
  audienceTitle: "Who it's for",
  audience:
    'Importers, exporters, wholesalers, distributors and other B2B trading businesses, starting in Nepal. Retailers and manufacturers that sell to trade are welcome too.',
  faqTitle: 'Frequently asked questions',
} as const satisfies Block & Record<string, unknown>;
