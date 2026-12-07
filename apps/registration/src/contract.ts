/**
 * API contract v1: POST /api/v1/early-access/registrations (docs/15-registration-service.md §3).
 * The server validates every field itself; the website's checks are a convenience only.
 */
import { cleanEmail, EMAIL_MAX, isValidEmail } from './email.ts';

export const REGISTRATION_PATH = '/api/v1/early-access/registrations';
export const MAX_BODY_BYTES = 8192;

/** Stable codes stored in D1. The website maps its visible labels onto these. */
export const businessTypes = [
  'trader',
  'wholesaler',
  'distributor',
  'retailer',
  'importer_exporter',
  'other_trading',
  'other',
] as const;
export type BusinessType = (typeof businessTypes)[number];

export const limits = {
  fullName: { min: 2, max: 100 },
  businessName: { min: 2, max: 150 },
  phoneMax: 20,
  challengeMax: 500,
  tokenMax: 2048,
  sourcePathMax: 64,
} as const;

const ALLOWED_KEYS = new Set([
  'fullName',
  'email',
  'businessName',
  'businessType',
  'phone',
  'challenge',
  'privacyAcknowledged',
  'marketingOptIn',
  'noticeVersion',
  'formVersion',
  'sourcePath',
  'website',
  'turnstileToken',
]);

const PHONE = /^\+\d[\d ]{6,18}$/;
const SOURCE_PATH = /^\/[a-z0-9/-]*$/;
// Control characters are rejected; free text may still contain line breaks and tabs.
// eslint-disable-next-line no-control-regex -- matching control characters is the purpose
const CONTROL = /[\u0000-\u001f\u007f]/;
// eslint-disable-next-line no-control-regex -- matching control characters is the purpose
const CONTROL_EXCEPT_NEWLINE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

export type FieldCode = 'required' | 'invalid' | 'too_long' | 'outdated';
export type FieldErrors = Partial<Record<string, FieldCode>>;

export interface RegistrationInput {
  fullName: string;
  email: string;
  businessName: string;
  businessType: BusinessType;
  phone: string | null;
  challenge: string | null;
  marketingOptIn: boolean;
  noticeVersion: string;
  formVersion: string;
  sourcePath: string;
  /** Honeypot: real visitors never fill it in. */
  honeypotFilled: boolean;
  turnstileToken: string | null;
}

export type ParseResult =
  | { kind: 'ok'; input: RegistrationInput }
  | { kind: 'invalid_request' }
  | { kind: 'validation_failed'; fields: FieldErrors };

function text(value: unknown, allowNewlines = false): string | null | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') return null; // wrong type
  const trimmed = value.trim().normalize('NFC');
  return (allowNewlines ? CONTROL_EXCEPT_NEWLINE : CONTROL).test(trimmed) ? null : trimmed;
}

export function parseRegistration(
  body: unknown,
  expected: { noticeVersion: string; formVersion: string },
): ParseResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body))
    return { kind: 'invalid_request' };
  const record = body as Record<string, unknown>;
  for (const key of Object.keys(record))
    if (!ALLOWED_KEYS.has(key)) return { kind: 'invalid_request' };

  const fields: FieldErrors = {};
  const bounded = (name: string, value: string | null | undefined, min: number, max: number) => {
    if (value === undefined || value === '') fields[name] = 'required';
    else if (value === null) fields[name] = 'invalid';
    else if (value.length > max) fields[name] = 'too_long';
    else if (value.length < min) fields[name] = 'required';
    return value ?? '';
  };

  const fullName = bounded(
    'fullName',
    text(record.fullName),
    limits.fullName.min,
    limits.fullName.max,
  );
  const businessName = bounded(
    'businessName',
    text(record.businessName),
    limits.businessName.min,
    limits.businessName.max,
  );

  let email = '';
  if (record.email === undefined || record.email === null || record.email === '')
    fields.email = 'required';
  else if (typeof record.email !== 'string') fields.email = 'invalid';
  else {
    email = cleanEmail(record.email);
    if (!email) fields.email = 'required';
    else if (email.length > EMAIL_MAX) fields.email = 'too_long';
    else if (!isValidEmail(email)) fields.email = 'invalid';
  }

  const type = record.businessType;
  if (type === undefined || type === null || type === '') fields.businessType = 'required';
  else if (typeof type !== 'string' || !(businessTypes as readonly string[]).includes(type))
    fields.businessType = 'invalid';

  const phone = text(record.phone);
  if (phone === null) fields.phone = 'invalid';
  else if (phone && phone.length > limits.phoneMax) fields.phone = 'too_long';
  else if (phone && !PHONE.test(phone)) fields.phone = 'invalid';

  const challenge = text(record.challenge, true);
  if (challenge === null) fields.challenge = 'invalid';
  else if (challenge && challenge.length > limits.challengeMax) fields.challenge = 'too_long';

  if (record.privacyAcknowledged !== true) fields.privacyAcknowledged = 'required';
  // Marketing consent is optional and never a condition of registration.
  if (record.marketingOptIn !== undefined && typeof record.marketingOptIn !== 'boolean')
    fields.marketingOptIn = 'invalid';

  if (record.noticeVersion !== expected.noticeVersion) fields.noticeVersion = 'outdated';
  if (record.formVersion !== expected.formVersion) fields.formVersion = 'outdated';

  const sourcePath = record.sourcePath;
  if (
    typeof sourcePath !== 'string' ||
    sourcePath.length > limits.sourcePathMax ||
    !SOURCE_PATH.test(sourcePath)
  )
    fields.sourcePath = 'invalid';

  const website = record.website;
  if (website !== undefined && typeof website !== 'string') return { kind: 'invalid_request' };

  const token = record.turnstileToken;
  if (
    token !== undefined &&
    token !== null &&
    (typeof token !== 'string' || token.length > limits.tokenMax)
  )
    return { kind: 'invalid_request' };

  if (Object.keys(fields).length > 0) return { kind: 'validation_failed', fields };
  return {
    kind: 'ok',
    input: {
      fullName,
      email,
      businessName,
      businessType: type as BusinessType,
      phone: phone || null,
      challenge: challenge || null,
      marketingOptIn: record.marketingOptIn === true,
      noticeVersion: expected.noticeVersion,
      formVersion: expected.formVersion,
      sourcePath: sourcePath as string,
      honeypotFilled: typeof website === 'string' && website.trim() !== '',
      turnstileToken: typeof token === 'string' && token !== '' ? token : null,
    },
  };
}
