/**
 * Email normalisation policy (D135, supersedes the case-folding part of D123).
 *
 * The duplicate key is the address trimmed and Unicode-normalised (NFC, so the same visible
 * characters typed differently compare equal), with:
 *  - the DOMAIN lower-cased and converted to its ASCII (IDNA/punycode) form, because domain
 *    names are case-insensitive by definition and have exactly one ASCII form;
 *  - the LOCAL PART kept exactly as entered. RFC 5321 allows mailbox names to be
 *    case-sensitive, so "Alex@" and "alex@" are not assumed to be the same person.
 *
 * Deliberately NOT done: lower-casing the local part, NFKC compatibility folding, removing dots
 * or "+tag" suffixes, or any provider-specific alias rule. The cost of not merging is at most a
 * second registration from the same person; the cost of a wrong merge is hiding someone's
 * registration behind another person's.
 */
export const EMAIL_MAX = 254;
const LOCAL_MAX = 64;
const SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// eslint-disable-next-line no-control-regex -- matching control characters is the purpose
const CONTROL = /[\u0000-\u001f\u007f]/;

export function cleanEmail(input: string): string {
  return input.trim().normalize('NFC');
}

/** Domain names are case-insensitive and have one ASCII (IDNA) form, so they are safe to fold. */
function asciiDomain(domain: string): string {
  const lower = domain.toLowerCase();
  try {
    return new URL(`http://${lower}`).hostname || lower;
  } catch {
    return lower;
  }
}

export function normaliseEmail(input: string): string {
  const email = cleanEmail(input);
  const at = email.lastIndexOf('@');
  if (at < 1) return email;
  return `${email.slice(0, at)}@${asciiDomain(email.slice(at + 1))}`;
}

export function isValidEmail(email: string): boolean {
  if (email.length > EMAIL_MAX || CONTROL.test(email) || !SHAPE.test(email)) return false;
  const local = email.slice(0, email.lastIndexOf('@'));
  return local.length <= LOCAL_MAX;
}
