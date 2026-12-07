/**
 * Registration form rules shared by the UI (and, in WP-07, mirrored by the server).
 * Any valid email address is accepted, including personal providers (D96).
 */
export const businessTypes = [
  'Trader',
  'Wholesaler',
  'Distributor',
  'Retailer',
  'Importer or exporter',
  'Other trading business',
  'Other',
] as const;

/** Codes the registration API stores (apps/registration/src/contract.ts); parity is tested there. */
export const businessTypeCodes: Record<(typeof businessTypes)[number], string> = {
  Trader: 'trader',
  Wholesaler: 'wholesaler',
  Distributor: 'distributor',
  Retailer: 'retailer',
  'Importer or exporter': 'importer_exporter',
  'Other trading business': 'other_trading',
  Other: 'other',
};

export type RegistrationField =
  'fullName' | 'email' | 'businessName' | 'businessType' | 'phone' | 'challenge' | 'privacy';

/** Order used for the error summary (matches the visual order). */
export const fieldOrder: readonly RegistrationField[] = [
  'fullName',
  'email',
  'businessName',
  'businessType',
  'phone',
  'challenge',
  'privacy',
];

export interface RegistrationValues {
  fullName: string;
  email: string;
  businessName: string;
  businessType: string;
  phone: string;
  challenge: string;
  privacy: boolean;
  /** Optional and never a condition of registration. */
  marketing: boolean;
}

export const CHALLENGE_MAX = 500;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+\d[\d\s]{6,18}$/;

export type RegistrationErrors = Partial<Record<RegistrationField, string>>;

export function validateRegistration(values: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {};
  if (values.fullName.trim().length < 2) errors.fullName = 'Enter your full name.';
  const email = values.email.trim();
  if (!email) errors.email = 'Enter your email address.';
  else if (!EMAIL.test(email))
    errors.email = 'Enter an email address in the correct format, like name@business.com.';
  if (values.businessName.trim().length < 2) errors.businessName = 'Enter your business name.';
  if (!(businessTypes as readonly string[]).includes(values.businessType))
    errors.businessType = 'Select your business type.';
  const phone = values.phone.trim();
  if (phone && !PHONE.test(phone))
    errors.phone = 'Enter a phone number with country code, like +977 98XXXXXXXX.';
  if (values.challenge.length > CHALLENGE_MAX)
    errors.challenge = `Keep your answer under ${CHALLENGE_MAX} characters.`;
  if (!values.privacy) errors.privacy = "Confirm you've read the Privacy Notice to continue.";
  return errors;
}
