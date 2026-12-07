'use client';

import { useState } from 'react';
import { EarlyAccessForm, type SimulatedOutcome } from './EarlyAccessForm';

const outcomes: { value: SimulatedOutcome; label: string }[] = [
  { value: 'success', label: 'Successful registration' },
  { value: 'duplicate', label: 'Duplicate registration (same confirmation)' },
  { value: 'failure', label: 'Submission failure' },
  { value: 'network', label: 'Network failure' },
];

/** Development-only controls for exercising the form states with synthetic data. */
export function TestFormHarness() {
  const [outcome, setOutcome] = useState<SimulatedOutcome>('success');
  const [run, setRun] = useState(0);
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end gap-3 rounded-md border border-dashed border-line-input bg-canvas p-4">
        <label htmlFor="sim-outcome" className="grid gap-1 text-small font-semibold">
          Simulated outcome
          <select
            id="sim-outcome"
            value={outcome}
            onChange={(event) => {
              setOutcome(event.target.value as SimulatedOutcome);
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
      <EarlyAccessForm key={`${outcome}-${run}`} outcome={outcome} />
    </div>
  );
}
