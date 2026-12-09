import type { Block } from './home.ts';

/** Early-access offer and status copy, shared by the homepage section and /early-access (D30, D88, D109). */
export const offer = [
  { icon: 'check', strong: 'Free to register,', text: ' with no obligation to buy.' },
  {
    icon: 'check',
    strong: '',
    text: 'Updates on availability. We may contact you to learn how your business works, or invite you to give feedback or test early versions, subject to availability.',
  },
  {
    icon: 'info',
    strong: '',
    text: "Briznex will be a paid subscription. Registering doesn't guarantee beta access, a launch date, a discount, specific features or pricing.",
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
    'Early-access registration for Briznex opens later. Free to register, no obligation to buy, and updates on availability for your trading business.',
  lede: 'Briznex is being built to help importers, exporters and B2B trading businesses manage proforma invoices, track deliveries, monitor payments and organise financial records from one connected workspace. Early access is how we will invite businesses to follow that work and help shape it.',
  meaningTitle: 'What registration will mean',
  audienceTitle: "Who it's for",
  audience:
    "Importers, exporters, wholesalers, distributors and other B2B trading businesses, starting in Nepal. We're also learning how Briznex could serve retailers and manufacturers that sell to trade.",
  faqTitle: 'Frequently asked questions',
} as const satisfies Block & Record<string, unknown>;
