/**
 * Retention and deletion (D129). Periods come from configuration and are PROVISIONAL until the
 * privacy review approves them. Deleting a registration cascades to its consent events and
 * notification outbox row (foreign keys with ON DELETE CASCADE).
 */
import type { Db } from './db.ts';
import { normaliseEmail } from './email.ts';

const DAY_MS = 86_400_000;

export async function purgeExpired(
  db: Db,
  now: Date,
  days: { registrationDays: number; notificationDays: number },
): Promise<{ registrations: number; notifications: number }> {
  const registrationCutoff = new Date(now.getTime() - days.registrationDays * DAY_MS).toISOString();
  const notificationCutoff = new Date(now.getTime() - days.notificationDays * DAY_MS).toISOString();
  const [registrations, notifications] = await db.batch([
    db.prepare('DELETE FROM registrations WHERE created_at < ?1').bind(registrationCutoff),
    db
      .prepare("DELETE FROM notification_outbox WHERE status = 'sent' AND sent_at < ?1")
      .bind(notificationCutoff),
  ]);
  return {
    registrations: registrations?.meta.changes ?? 0,
    notifications: notifications?.meta.changes ?? 0,
  };
}

/** Erasure request (docs/16 runbook): removes the registration and everything linked to it. */
export async function deleteRegistrationByEmail(db: Db, email: string): Promise<boolean> {
  const result = await db
    .prepare('DELETE FROM registrations WHERE email_normalised = ?1')
    .bind(normaliseEmail(email))
    .run();
  return result.meta.changes > 0;
}
