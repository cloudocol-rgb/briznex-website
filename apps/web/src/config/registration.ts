import { site, type RegistrationAvailability } from './site.ts';

/**
 * Single source for registration availability (D109). Every early-access CTA, status line and
 * panel reads from here, so the header, menu, hero, homepage section, /early-access and footer
 * always agree. Opening registration requires WP-07 to be built and verified.
 */
export const registrationStates = {
  closed: {
    ctaLabel: 'Learn about early access',
    compactLabel: 'Early access',
    href: '/early-access',
    status: 'Early-access registration opens later.',
  },
  open: {
    ctaLabel: 'Get Early Access',
    compactLabel: 'Early access',
    href: '/early-access#register',
    status: 'Free to register. No obligation.',
  },
} as const satisfies Record<
  RegistrationAvailability,
  { ctaLabel: string; compactLabel: string; href: string; status: string }
>;

export const registration = registrationStates[site.registrationAvailability];
export const registrationIsOpen = site.registrationAvailability === 'open';
