/**
 * Internal notification delivery from the D1 outbox (D125).
 *
 * - A registration and its outbox row are committed together (repository.ts), so delivery
 *   problems can never lose a registration.
 * - A processor claims due rows with one atomic UPDATE … RETURNING and a lease, so two
 *   processors (the request's waitUntil and the Cron Trigger) never send the same row at once.
 * - Failures are retried with capped exponential backoff and jitter; after the configured
 *   number of attempts a row becomes `failed` for operational recovery (docs/16 runbook).
 * - Leases prevent CONCURRENT processing of a row; they do not make external delivery
 *   exactly-once. If the provider accepts a message and the Worker fails before recording it,
 *   the row is retried after its lease expires and the recipient may get a second copy. The
 *   stable outbox id is sent as the provider idempotency key, which suppresses that duplicate
 *   only where the provider supports idempotency keys and only within its window.
 *
 * Message content is minimal: reference, first name, business name, business type and time.
 * No email address, phone number, free text or consent details.
 */
import type { Config } from './config.ts';
import type { Db } from './db.ts';
import { log } from './log.ts';

export interface NotificationMessage {
  idempotencyKey: string;
  to: string;
  subject: string;
  text: string;
}

export type SendResult = { ok: true } | { ok: false; retryable: boolean; code: string };

export interface NotificationProvider {
  send(message: NotificationMessage): Promise<SendResult>;
}

const typeLabels: Record<string, string> = {
  trader: 'Trader',
  wholesaler: 'Wholesaler',
  distributor: 'Distributor',
  retailer: 'Retailer',
  importer_exporter: 'Importer or exporter',
  other_trading: 'Other trading business',
  other: 'Other',
};

/** Simulated provider: records messages in memory and sends nothing anywhere. */
export function simulatedProvider(options: {
  simulateFailure: 'none' | 'always';
  sink?: NotificationMessage[];
}): NotificationProvider {
  return {
    async send(message) {
      if (options.simulateFailure === 'always')
        return { ok: false, retryable: true, code: 'simulated_failure' };
      options.sink?.push(message);
      log('notification_simulated', { reference: message.idempotencyKey });
      return { ok: true };
    },
  };
}

export function buildMessage(
  row: {
    outboxId: string;
    registrationId: string;
    fullName: string;
    businessName: string;
    businessType: string;
    createdAt: string;
  },
  recipient: string,
): NotificationMessage {
  const firstName = row.fullName.trim().split(/\s+/)[0] ?? '';
  return {
    idempotencyKey: row.outboxId,
    to: recipient,
    subject: 'New Briznex early-access registration',
    text: [
      `Reference: ${row.registrationId}`,
      `First name: ${firstName}`,
      `Business: ${row.businessName}`,
      `Business type: ${typeLabels[row.businessType] ?? 'Other'}`,
      `Received: ${row.createdAt}`,
    ].join('\n'),
  };
}

export function backoffSeconds(
  attempts: number,
  cfg: Config['notify'],
  random: () => number,
): number {
  const exponential = cfg.backoffBaseSeconds * 2 ** Math.max(0, attempts - 1);
  const capped = Math.min(exponential, cfg.backoffMaxSeconds);
  return Math.round(capped * (1 + 0.2 * random())); // up to 20% jitter spreads retries
}

export interface ProcessDeps {
  now: () => Date;
  randomId: () => string;
  random: () => number;
}

export interface ProcessSummary {
  claimed: number;
  sent: number;
  retrying: number;
  failed: number;
  /** Sends whose outcome could not be written back (retried after the lease expires). */
  unrecorded: number;
}

export async function processOutbox(
  db: Db,
  provider: NotificationProvider,
  cfg: Config['notify'],
  deps: ProcessDeps,
  onlyOutboxId?: string,
): Promise<ProcessSummary> {
  const summary: ProcessSummary = { claimed: 0, sent: 0, retrying: 0, failed: 0, unrecorded: 0 };
  const now = deps.now();
  const nowIso = now.toISOString();
  const claimId = deps.randomId();
  const leaseUntil = new Date(now.getTime() + cfg.leaseSeconds * 1000).toISOString();

  // Rows whose lease expired after the final attempt are given up on.
  await db
    .prepare(
      `UPDATE notification_outbox SET status = 'failed', claim_id = NULL, lease_until = NULL,
         last_error = COALESCE(last_error, 'lease_expired'), updated_at = ?1
       WHERE status = 'processing' AND lease_until <= ?1 AND attempts >= ?2`,
    )
    .bind(nowIso, cfg.maxAttempts)
    .run();

  const claimed = await db
    .prepare(
      `UPDATE notification_outbox
         SET status = 'processing', claim_id = ?1, lease_until = ?2, attempts = attempts + 1, updated_at = ?3
       WHERE id IN (
         SELECT id FROM notification_outbox
         WHERE ((status = 'pending' AND next_attempt_at <= ?3)
             OR (status = 'processing' AND lease_until <= ?3 AND attempts < ?5))
           AND (?6 IS NULL OR id = ?6)
         ORDER BY next_attempt_at
         LIMIT ?4)
       RETURNING id, registration_id, attempts`,
    )
    .bind(claimId, leaseUntil, nowIso, cfg.batchSize, cfg.maxAttempts, onlyOutboxId ?? null)
    .all<{ id: string; registration_id: string; attempts: number }>();

  for (const row of claimed.results ?? []) {
    summary.claimed += 1;
    const registration = await db
      .prepare(
        'SELECT full_name, business_name, business_type, created_at FROM registrations WHERE id = ?1',
      )
      .bind(row.registration_id)
      .first<{
        full_name: string;
        business_name: string;
        business_type: string;
        created_at: string;
      }>();
    let result: SendResult;
    if (!registration) result = { ok: false, retryable: false, code: 'registration_missing' };
    else {
      const message = buildMessage(
        {
          outboxId: row.id,
          registrationId: row.registration_id,
          fullName: registration.full_name,
          businessName: registration.business_name,
          businessType: registration.business_type,
          createdAt: registration.created_at,
        },
        cfg.recipient,
      );
      try {
        result = await provider.send(message);
      } catch {
        result = { ok: false, retryable: true, code: 'provider_exception' };
      }
    }

    const finishedAt = deps.now().toISOString();
    try {
      if (result.ok) {
        const done = await db
          .prepare(
            `UPDATE notification_outbox SET status = 'sent', sent_at = ?3, claim_id = NULL, lease_until = NULL,
               last_error = NULL, updated_at = ?3
             WHERE id = ?1 AND claim_id = ?2`,
          )
          .bind(row.id, claimId, finishedAt)
          .run();
        if (done.meta.changes === 1) summary.sent += 1;
        else log('notification_lease_lost', { reference: row.id });
        continue;
      }

      const giveUp = !result.retryable || row.attempts >= cfg.maxAttempts;
      const nextAttempt = new Date(
        deps.now().getTime() + backoffSeconds(row.attempts, cfg, deps.random) * 1000,
      ).toISOString();
      await db
        .prepare(
          `UPDATE notification_outbox SET status = ?3, next_attempt_at = ?4, last_error = ?5,
             claim_id = NULL, lease_until = NULL, updated_at = ?6
           WHERE id = ?1 AND claim_id = ?2`,
        )
        .bind(row.id, claimId, giveUp ? 'failed' : 'pending', nextAttempt, result.code, finishedAt)
        .run();
      if (giveUp) summary.failed += 1;
      else summary.retrying += 1;
      log(giveUp ? 'notification_failed' : 'notification_retry_scheduled', {
        reference: row.id,
        attempts: row.attempts,
        code: result.code,
      });
    } catch {
      // The outcome could not be recorded (for example, the provider accepted the message and the
      // database then failed). The row stays `processing` until its lease expires and is then
      // retried with the same idempotency key: delivery is at-least-once, not exactly-once.
      summary.unrecorded += 1;
      log('notification_record_failed', { reference: row.id, delivered: result.ok });
    }
  }
  return summary;
}
