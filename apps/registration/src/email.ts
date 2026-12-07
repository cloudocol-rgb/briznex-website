/**
 * Email normalisation policy (D123).
 *
 * The duplicate key is the address trimmed, Unicode-normalised (NFC) and lower-cased.
 * Lower-casing the local part treats Alex@ and alex@ as one person: RFC 5321 allows
 * case-sensitive local parts, but no mainstream provider uses them.
 *
 * Deliberately NOT done: removing dots, "+tag" suffixes or other provider-specific aliases.
 * Those rules differ between providers, and guessing would merge different people's addresses.
 */
export const EMAIL_MAX = 254;
const LOCAL_MAX = 64;
const SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// eslint-disable-next-line no-control-regex -- matching control characters is the purpose
const CONTROL = /[\u0000-\u001f\u007f]/;

export function cleanEmail(input: string): string {
  return input.trim().normalize('NFC');
}

export function normaliseEmail(input: string): string {
  return cleanEmail(input).toLowerCase();
}

export function isValidEmail(email: string): boolean {
  if (email.length > EMAIL_MAX || CONTROL.test(email) || !SHAPE.test(email)) return false;
  const local = email.slice(0, email.lastIndexOf('@'));
  return local.length <= LOCAL_MAX;
}
