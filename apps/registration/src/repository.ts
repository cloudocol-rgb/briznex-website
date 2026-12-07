/**
 * Registration persistence. A new registration, its consent records and its notification outbox
 * entry are written in one D1 batch (one transaction). Duplicate protection is the UNIQUE
 * constraint on email_normalised with ON CONFLICT DO NOTHING, so concurrent requests cannot
 * create a second row, and a repeat submission never overwrites anything (D57).
 */
import type { RegistrationInput } from './contract.ts';
import type { Db } from './db.ts';
import { normaliseEmail } from './email.ts';

export interface StoreContext {
  registrationId: string;
  outboxId: string;
  now: string;
  consentWordingVersion: string;
}

export async function storeRegistration(
  db: Db,
  input: RegistrationInput,
  ctx: StoreContext,
): Promise<'created' | 'existing'> {
  const insertRegistration = db
    .prepare(
      `INSERT INTO registrations (id, email_normalised, email, full_name, business_name, business_type,
         phone, challenge, privacy_notice_version, marketing_consent, form_version, source_path,
         created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?13)
       ON CONFLICT (email_normalised) DO NOTHING`,
    )
    .bind(
      ctx.registrationId,
      normaliseEmail(input.email),
      input.email,
      input.fullName,
      input.businessName,
      input.businessType,
      input.phone,
      input.challenge,
      input.noticeVersion,
      input.marketingOptIn ? 1 : 0,
      input.formVersion,
      input.sourcePath,
      ctx.now,
    );
  // The follow-up inserts select the row by the id generated for THIS request, so they write
  // nothing when the registration insert was skipped as a duplicate.
  const privacyEvent = db
    .prepare(
      `INSERT INTO consent_events (registration_id, kind, notice_version, wording_version, occurred_at)
       SELECT id, 'privacy_acknowledged', ?2, ?3, ?4 FROM registrations WHERE id = ?1`,
    )
    .bind(ctx.registrationId, input.noticeVersion, ctx.consentWordingVersion, ctx.now);
  const marketingEvent = db
    .prepare(
      `INSERT INTO consent_events (registration_id, kind, notice_version, wording_version, occurred_at)
       SELECT id, 'marketing_opt_in', ?2, ?3, ?4 FROM registrations WHERE id = ?1 AND marketing_consent = 1`,
    )
    .bind(ctx.registrationId, input.noticeVersion, ctx.consentWordingVersion, ctx.now);
  const outbox = db
    .prepare(
      `INSERT INTO notification_outbox (id, registration_id, status, attempts, next_attempt_at, created_at, updated_at)
       SELECT ?2, id, 'pending', 0, ?3, ?3, ?3 FROM registrations WHERE id = ?1`,
    )
    .bind(ctx.registrationId, ctx.outboxId, ctx.now);

  const [result] = await db.batch([insertRegistration, privacyEvent, marketingEvent, outbox]);
  return result && result.meta.changes === 1 ? 'created' : 'existing';
}
