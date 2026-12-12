'use client';

import { useCallback, useRef, useState } from 'react';
import { EarlyAccessForm, type SimulatedOutcome } from './EarlyAccessForm';
import { resetTurnstile, TurnstileWidget } from './TurnstileWidget';

type Mode = SimulatedOutcome | 'local-service';

// Set only for local development builds (`NEXT_PUBLIC_REGISTRATION_API_URL`); production builds
// fail if it is set (scripts/check-output.ts), and this page is never compiled in production.
const localEndpoint = process.env.NEXT_PUBLIC_REGISTRATION_API_URL;
// Staging builds set the public Turnstile site key; without it (local development) the service
// runs simulated verification and the harness sends simulated tokens.
const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const outcomes: { value: Mode; label: string }[] = [
  { value: 'success', label: 'Successful registration' },
  { value: 'duplicate', label: 'Duplicate registration (same confirmation)' },
  { value: 'failure', label: 'Submission failure' },
  { value: 'network', label: 'Network failure' },
  ...(localEndpoint
    ? [
        {
          value: 'local-service' as const,
          label: 'Registration service: local or protected staging (synthetic data)',
        },
      ]
    : []),
];

/** Development-only controls for exercising the form states with synthetic data. */
export function TestFormHarness() {
  const [outcome, setOutcome] = useState<Mode>(localEndpoint ? 'local-service' : 'success');
  const live = outcome === 'local-service' && localEndpoint;
  const [run, setRun] = useState(0);
  const token = useRef<string | null>(null);
  const onToken = useCallback((value: string | null) => {
    token.current = value;
  }, []);
  const takeToken = () => {
    if (!turnstileSiteKey) return `sim-pass:${crypto.randomUUID()}`;
    const value = token.current ?? '';
    token.current = null;
    resetTurnstile();
    return value;
  };
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end gap-3 rounded-md border border-dashed border-line-input bg-canvas p-4">
        <label htmlFor="sim-outcome" className="grid gap-1 text-small font-semibold">
          Simulated outcome
          <select
            id="sim-outcome"
            value={outcome}
            onChange={(event) => {
              setOutcome(event.target.value as Mode);
              setRun((n) => n + 1);
            }}
            className="min-h-(--control-h) rounded-md border border-line-input bg-surface px-3 text-base font-normal"
          >
            {outcomes.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="min-h-(--control-h) rounded-md border border-line-input bg-surface px-4 font-semibold"
        >
          Reset form
        </button>
      </div>
      {live && turnstileSiteKey && <TurnstileWidget siteKey={turnstileSiteKey} onToken={onToken} />}
      {live && (
        <p className="rounded-md border border-dashed border-line-input bg-canvas p-4 text-small text-fg-secondary">
          Submitting to the <strong>registration service</strong> at {localEndpoint} (local
          development or access-protected staging). This isn&apos;t live registration: use synthetic
          data only.
        </p>
      )}
      <EarlyAccessForm
        key={`${outcome}-${run}`}
        outcome={outcome === 'local-service' ? 'success' : outcome}
        {...(live ? { endpoint: localEndpoint, tokenFor: takeToken } : {})}
      />
    </div>
  );
}
