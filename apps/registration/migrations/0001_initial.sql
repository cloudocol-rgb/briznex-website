-- Migration 0001: early-access registration schema (WP-07A, D122–D126).
-- Stores only the approved registration fields, consent records and notification state.
-- No IP addresses, user agents, tokens, analytics or duplicate-submission logs are stored.

CREATE TABLE registrations (
  id                       TEXT PRIMARY KEY,               -- random UUID; the public reference
  email_normalised         TEXT NOT NULL UNIQUE,           -- duplicate key (D123); see docs/15
  email                    TEXT NOT NULL,                  -- as entered, trimmed
  full_name                TEXT NOT NULL CHECK (length(full_name) BETWEEN 2 AND 100),
  business_name            TEXT NOT NULL CHECK (length(business_name) BETWEEN 2 AND 150),
  business_type            TEXT NOT NULL CHECK (business_type IN
                             ('trader', 'wholesaler', 'distributor', 'retailer',
                              'importer_exporter', 'other_trading', 'other')),
  phone                    TEXT CHECK (phone IS NULL OR length(phone) <= 20),
  challenge                TEXT CHECK (challenge IS NULL OR length(challenge) <= 500),
  privacy_notice_version   TEXT NOT NULL,
  marketing_consent        INTEGER NOT NULL CHECK (marketing_consent IN (0, 1)),
  form_version             TEXT NOT NULL,
  source_path              TEXT NOT NULL,
  created_at               TEXT NOT NULL,                  -- ISO 8601 UTC
  updated_at               TEXT NOT NULL
);

CREATE INDEX registrations_created_at ON registrations (created_at);

-- Append-only consent record: what was acknowledged or agreed, under which notice and wording.
CREATE TABLE consent_events (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  registration_id          TEXT NOT NULL REFERENCES registrations (id) ON DELETE CASCADE,
  kind                     TEXT NOT NULL CHECK (kind IN
                             ('privacy_acknowledged', 'marketing_opt_in', 'marketing_withdrawn')),
  notice_version           TEXT NOT NULL,
  wording_version          TEXT NOT NULL,
  occurred_at              TEXT NOT NULL
);

CREATE INDEX consent_events_registration ON consent_events (registration_id);

-- Transactional outbox: one internal notification per new registration (D125).
CREATE TABLE notification_outbox (
  id                       TEXT PRIMARY KEY,               -- also the provider idempotency key
  registration_id          TEXT NOT NULL UNIQUE REFERENCES registrations (id) ON DELETE CASCADE,
  status                   TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'sent', 'failed')),
  attempts                 INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  next_attempt_at          TEXT NOT NULL,
  claim_id                 TEXT,                           -- set while a processor holds the lease
  lease_until              TEXT,
  last_error               TEXT,                           -- short error code only; never personal data
  created_at               TEXT NOT NULL,
  updated_at               TEXT NOT NULL,
  sent_at                  TEXT
);

CREATE INDEX notification_outbox_due ON notification_outbox (status, next_attempt_at);
