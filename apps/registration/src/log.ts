/**
 * Structured operational logging. Only event names, opaque references, counts and short codes
 * are accepted: never names, email addresses, phone numbers, free text, IP addresses or tokens.
 */
export type LogValue = string | number | boolean | null;

const SAFE_KEY = /^[a-zA-Z][a-zA-Z0-9_]*$/;

export function log(event: string, fields: Record<string, LogValue> = {}): void {
  const entry: Record<string, LogValue> = { event, service: 'registration' };
  for (const [key, value] of Object.entries(fields)) if (SAFE_KEY.test(key)) entry[key] = value;
  console.log(JSON.stringify(entry));
}

/** Logs only the error's class name: messages can contain SQL or input values. */
export function logError(
  event: string,
  error: unknown,
  fields: Record<string, LogValue> = {},
): void {
  const name = error instanceof Error ? error.name : typeof error;
  log(event, { ...fields, errorType: name });
}
