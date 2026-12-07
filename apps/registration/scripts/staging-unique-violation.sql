-- Expected to FAIL with "UNIQUE constraint failed: registrations.email_normalised"
-- (doc 17 §5 step 7b). It proves a plain duplicate insert is rejected by the database itself.
-- Run only after staging-constraint-check.sql has been run once (it uses its own synthetic row
-- and removes it in the follow-up command in doc 17).
INSERT INTO registrations (id, email_normalised, email, full_name, business_name, business_type,
  privacy_notice_version, marketing_consent, form_version, source_path, created_at, updated_at)
VALUES ('synthetic-check-u1', 'synthetic.unique@example.invalid', 'synthetic.unique@example.invalid',
  'Synthetic Unique', 'Synthetic Business', 'trader', 'draft-unapproved', 0, 'ea-1', '/', 'x', 'x'),
  ('synthetic-check-u2', 'synthetic.unique@example.invalid', 'synthetic.unique@example.invalid',
  'Synthetic Unique', 'Synthetic Business', 'trader', 'draft-unapproved', 0, 'ea-1', '/', 'x', 'x');
