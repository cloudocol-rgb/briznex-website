/**
 * Client for the LOCAL registration service (WP-07A test page only). Maps API contract v1
 * responses (apps/registration, docs/15 §3) onto the form's states and approved messages.
 * Imported only by the development-only test form, so production builds never contain it.
 */
import {
  businessTypeCodes,
  type RegistrationErrors,
  type RegistrationValues,
} from './registration.ts';

export type SubmitOutcome =
  | { kind: 'accepted' }
  | { kind: 'field_errors'; errors: RegistrationErrors }
  | { kind: 'failure'; message: string }
  | { kind: 'network' };

export const NOTICE_VERSION = 'draft-unapproved';
export const FORM_VERSION = 'ea-1';

const messages = {
  fullName: 'Enter your full name.',
  emailRequired: 'Enter your email address.',
  emailFormat: 'Enter an email address in the correct format, like name@business.com.',
  businessName: 'Enter your business name.',
  businessType: 'Select your business type.',
  phone: 'Enter a phone number with country code, like +977 98XXXXXXXX.',
  challenge: 'Keep your answer under 500 characters.',
  privacy: "Confirm you've read the Privacy Notice to continue.",
  server:
    "Something went wrong on our side, and your registration wasn't saved. Please try again in a few minutes.",
  verification: "We couldn't confirm this registration came from a person. Please try again.",
  rateLimited: 'Too many attempts. Please wait a few minutes and try again.',
  closed: "Registration isn't open yet, so your details weren't saved.",
  outdated: 'This form is out of date. Reload the page and try again.',
};

export function toPayload(values: RegistrationValues, turnstileToken: string, sourcePath: string) {
  return {
    fullName: values.fullName,
    email: values.email,
    businessName: values.businessName,
    businessType:
      businessTypeCodes[values.businessType as keyof typeof businessTypeCodes] ??
      values.businessType,
    phone: values.phone,
    challenge: values.challenge,
    privacyAcknowledged: values.privacy,
    marketingOptIn: values.marketing,
    noticeVersion: NOTICE_VERSION,
    formVersion: FORM_VERSION,
    sourcePath,
    website: '',
    turnstileToken,
  };
}

export function mapResponse(status: number, body: unknown): SubmitOutcome {
  const data = (typeof body === 'object' && body !== null ? body : {}) as {
    error?: string;
    fields?: Record<string, string>;
  };
  if (status === 202) return { kind: 'accepted' };
  if (status === 400 && data.error === 'validation_failed' && data.fields) {
    const f = data.fields;
    if (f.noticeVersion || f.formVersion || f.sourcePath)
      return { kind: 'failure', message: messages.outdated };
    const errors: RegistrationErrors = {};
    if (f.fullName) errors.fullName = messages.fullName;
    if (f.email)
      errors.email = f.email === 'required' ? messages.emailRequired : messages.emailFormat;
    if (f.businessName) errors.businessName = messages.businessName;
    if (f.businessType) errors.businessType = messages.businessType;
    if (f.phone) errors.phone = messages.phone;
    if (f.challenge) errors.challenge = messages.challenge;
    if (f.privacyAcknowledged) errors.privacy = messages.privacy;
    if (Object.keys(errors).length) return { kind: 'field_errors', errors };
  }
  if (status === 403 && data.error === 'verification_failed')
    return { kind: 'failure', message: messages.verification };
  if (status === 403 && data.error === 'registration_closed')
    return { kind: 'failure', message: messages.closed };
  if (status === 429) return { kind: 'failure', message: messages.rateLimited };
  return { kind: 'failure', message: messages.server };
}

export async function submitRegistration(
  endpoint: string,
  payload: ReturnType<typeof toPayload>,
  fetchImpl: typeof fetch = fetch,
): Promise<SubmitOutcome> {
  let response: Response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'omit',
    });
  } catch {
    return { kind: 'network' };
  }
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return mapResponse(response.status, body);
}
