-- Synthetic constraint check for a freshly migrated registration database (doc 17 §5 step 7).
-- Synthetic data only (example.invalid). Leaves no rows behind. Safe to run more than once.
-- Expected final result row: registrations_for_email = 1, consent_rows = 1, outbox_rows = 1,
-- then remaining_after_cleanup = 0 for every table.

DELETE FROM registrations WHERE id LIKE 'synthetic-check-%';

INSERT INTO registrations (id, email_normalised, email, full_name, business_name, business_type,
  phone, challenge, privacy_notice_version, marketing_consent, form_version, source_path, created_at, updated_at)
VALUES ('synthetic-check-1', 'synthetic.check@example.invalid', 'synthetic.check@example.invalid',
  'Synthetic Check', 'Synthetic Business', 'trader', NULL, NULL, 'draft-unapproved', 0, 'ea-1',
  '/early-access/test-form', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z');

-- Same normalised email: must be ignored by the UNIQUE constraint (the path the API uses).
INSERT INTO registrations (id, email_normalised, email, full_name, business_name, business_type,
  phone, challenge, privacy_notice_version, marketing_consent, form_version, source_path, created_at, updated_at)
VALUES ('synthetic-check-2', 'synthetic.check@example.invalid', 'synthetic.check@example.invalid',
  'Overwrite Attempt', 'Other Business', 'retailer', NULL, NULL, 'draft-unapproved', 1, 'ea-1',
  '/early-access/test-form', '2026-01-01T00:00:01.000Z', '2026-01-01T00:00:01.000Z')
ON CONFLICT (email_normalised) DO NOTHING;

INSERT INTO consent_events (registration_id, kind, notice_version, wording_version, occurred_at)
SELECT id, 'privacy_acknowledged', 'draft-unapproved', 'draft-unapproved', '2026-01-01T00:00:00.000Z'
FROM registrations WHERE id = 'synthetic-check-1';

INSERT INTO notification_outbox (id, registration_id, status, attempts, next_attempt_at, created_at, updated_at)
SELECT 'synthetic-check-outbox-1', id, 'pending', 0, '2026-01-01T00:00:00.000Z',
  '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z'
FROM registrations WHERE id = 'synthetic-check-1';

SELECT
  (SELECT count(*) FROM registrations WHERE email_normalised = 'synthetic.check@example.invalid') AS registrations_for_email,
  (SELECT full_name FROM registrations WHERE email_normalised = 'synthetic.check@example.invalid') AS stored_name,
  (SELECT count(*) FROM consent_events WHERE registration_id = 'synthetic-check-1') AS consent_rows,
  (SELECT count(*) FROM notification_outbox WHERE registration_id = 'synthetic-check-1') AS outbox_rows;

-- Deleting the registration must cascade to its consent events and outbox row.
DELETE FROM registrations WHERE id LIKE 'synthetic-check-%';

SELECT
  (SELECT count(*) FROM registrations WHERE id LIKE 'synthetic-check-%') AS registrations_remaining,
  (SELECT count(*) FROM consent_events WHERE registration_id LIKE 'synthetic-check-%') AS consent_remaining,
  (SELECT count(*) FROM notification_outbox WHERE id LIKE 'synthetic-check-%') AS outbox_remaining;
