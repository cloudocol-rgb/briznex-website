'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { SelectField, TextareaField, TextField } from '@/components/ui/Field';
import { AlertIcon, CheckIcon } from '@/components/ui/Icons';
import { Spinner } from '@/components/ui/Spinner';
import {
  CHALLENGE_MAX,
  businessTypes,
  fieldOrder,
  validateRegistration,
  type RegistrationErrors,
  type RegistrationField,
  type RegistrationValues,
} from '@/lib/registration';
import { submitRegistration, toPayload, type SubmitOutcome } from '@/lib/registration-client';

export type SimulatedOutcome = 'success' | 'duplicate' | 'failure' | 'network';

interface EarlyAccessFormProps {
  /** Synthetic result of a submission. Nothing is sent anywhere (WP-05 isolation, D111). */
  outcome: SimulatedOutcome;
  delayMs?: number;
  /**
   * WP-07A: when set, submissions go to the LOCAL registration service instead of being
   * simulated. Synthetic data only; the endpoint is a local development URL.
   */
  endpoint?: string;
  /** Supplies the spam-verification token (simulated locally; Turnstile from WP-07C). */
  tokenFor?: () => string;
}

const ids: Record<RegistrationField, string> = {
  fullName: 'ea-full-name',
  email: 'ea-email',
  businessName: 'ea-business-name',
  businessType: 'ea-business-type',
  phone: 'ea-phone',
  challenge: 'ea-challenge',
  privacy: 'ea-privacy',
};

type Status = 'idle' | 'submitting' | 'success' | 'failure' | 'network';

/**
 * Registration form UI. TEST-ONLY until WP-07: it is imported solely by a `*.preview.tsx` route, so
 * production builds never contain it. Submission is simulated in memory; no data is transmitted,
 * stored or logged.
 */
export function EarlyAccessForm({
  outcome,
  delayMs = 1200,
  endpoint,
  tokenFor,
}: EarlyAccessFormProps) {
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [confirmation, setConfirmation] = useState<{ firstName: string; email: string } | null>(
    null,
  );
  const [announcement, setAnnouncement] = useState('');
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDetailsElement>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === 'success') confirmationRef.current?.focus();
  }, [status]);

  const errorList = fieldOrder.filter((field) => errors[field]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'submitting') return; // repeat submissions are ignored
    const data = new FormData(event.currentTarget);
    const values: RegistrationValues = {
      fullName: String(data.get('fullName') ?? ''),
      email: String(data.get('email') ?? ''),
      businessName: String(data.get('businessName') ?? ''),
      businessType: String(data.get('businessType') ?? ''),
      phone: String(data.get('phone') ?? ''),
      challenge: String(data.get('challenge') ?? ''),
      privacy: data.get('privacy') === 'on',
      marketing: data.get('marketing') === 'on',
    };
    const found = validateRegistration(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      if ((found.phone || found.challenge) && moreRef.current) moreRef.current.open = true;
      setStatus('idle');
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setStatus('submitting');
    setAnnouncement('Registering…');
    let result: SubmitOutcome;
    if (endpoint) {
      result = await submitRegistration(
        endpoint,
        toPayload(values, tokenFor?.() ?? '', '/early-access/test-form'),
      );
    } else {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      result =
        outcome === 'failure'
          ? { kind: 'failure', message: '' }
          : outcome === 'network'
            ? { kind: 'network' }
            : { kind: 'accepted' };
    }
    setAnnouncement('');
    if (result.kind === 'field_errors') {
      // Server-side validation uses the same messages, summary and focus as client validation.
      setErrors(result.errors);
      if ((result.errors.phone || result.errors.challenge) && moreRef.current)
        moreRef.current.open = true;
      setStatus('idle');
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    if (result.kind === 'failure' || result.kind === 'network') {
      setBannerMessage(result.kind === 'failure' && result.message ? result.message : null);
      setStatus(result.kind);
      requestAnimationFrame(() => bannerRef.current?.focus());
      return;
    }
    // Duplicate registrations get exactly the same confirmation (D57): no enumeration.
    setConfirmation({
      firstName: values.fullName.trim().split(/\s+/)[0] ?? '',
      email: values.email.trim(),
    });
    setAnnouncement('');
    setStatus('success');
  }

  if (status === 'success' && confirmation) {
    return (
      <div className="rounded-lg border border-line bg-surface p-5 shadow-panel md:p-7">
        <span
          aria-hidden="true"
          className="mb-4 grid size-11 place-items-center rounded-full bg-success-surface text-success"
        >
          <CheckIcon className="size-[22px]" />
        </span>
        <h2
          ref={confirmationRef}
          tabIndex={-1}
          className="text-[1.375rem] leading-tight font-[640] tracking-[-0.015em] focus-visible:outline-none"
        >
          You&apos;re registered.
        </h2>
        <p className="mt-2 text-fg-secondary">
          Thank you, {confirmation.firstName}. We&apos;ve received your early-access registration
          and will send relevant updates to {confirmation.email}. Registration doesn&apos;t
          guarantee beta access, a launch date or pricing.
        </p>
      </div>
    );
  }

  const busy = status === 'submitting';
  return (
    <div className="rounded-lg border border-line bg-surface p-5 shadow-panel md:p-7">
      <form
        noValidate
        onSubmit={onSubmit}
        aria-labelledby="ea-form-title"
        aria-busy={busy}
        data-registration-form="test-only"
      >
        <h2 id="ea-form-title" className="text-[1.25rem] font-[640] tracking-[-0.015em]">
          Register for early access
        </h2>
        <p className="mt-1 mb-[18px] text-small text-fg-secondary">
          All fields are required unless marked optional.
        </p>

        {errorList.length > 0 && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            aria-labelledby="ea-error-summary-title"
            className="mb-5 rounded-md border border-error bg-error-surface px-4 py-3.5 focus-visible:outline-offset-2"
          >
            <h3
              id="ea-error-summary-title"
              className="mb-1.5 text-base font-semibold text-error-strong"
            >
              There&apos;s a problem with your registration
            </h3>
            <ul className="list-disc pl-[18px]">
              {errorList.map((field) => (
                <li key={field}>
                  <a
                    href={`#${ids[field]}`}
                    onClick={(event) => {
                      event.preventDefault();
                      if ((field === 'phone' || field === 'challenge') && moreRef.current)
                        moreRef.current.open = true;
                      document.getElementById(ids[field])?.focus();
                    }}
                    className="font-semibold text-error-strong underline underline-offset-[3px]"
                  >
                    {errors[field]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <TextField
          id={ids.fullName}
          name="fullName"
          label="Full name"
          autoComplete="name"
          maxLength={100}
          required
          error={errors.fullName}
        />
        <TextField
          id={ids.email}
          name="email"
          type="email"
          label="Email address"
          autoComplete="email"
          maxLength={254}
          hint="We'll use this to send updates about your registration."
          required
          error={errors.email}
        />
        <TextField
          id={ids.businessName}
          name="businessName"
          label="Business name"
          autoComplete="organization"
          maxLength={150}
          required
          error={errors.businessName}
        />
        <SelectField
          id={ids.businessType}
          name="businessType"
          label="Business type"
          hint="Choose the closest match."
          placeholder="Select business type"
          options={businessTypes}
          required
          error={errors.businessType}
        />

        <details ref={moreRef} className="bx-disclosure mb-[18px] rounded-md border border-line">
          <summary className="flex min-h-(--control-h-lg) cursor-pointer items-center justify-between gap-4 px-3.5 text-label font-semibold">
            Add optional business information
          </summary>
          <div className="border-t border-line-subtle px-3.5 pt-3.5">
            <TextField
              id={ids.phone}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              label="Phone number"
              hint="Include your country code, for example +977."
              optional
              error={errors.phone}
            />
            <TextareaField
              id={ids.challenge}
              name="challenge"
              label="What's your biggest challenge in managing your business today?"
              hint={`For example, keeping product information consistent or knowing your stock levels. Up to ${CHALLENGE_MAX} characters.`}
              maxLength={CHALLENGE_MAX}
              optional
              error={errors.challenge}
            />
          </div>
        </details>

        <fieldset className="mt-1 border-t border-line-subtle pt-4">
          <legend className="sr-only">Privacy and updates</legend>
          <Checkbox id={ids.privacy} name="privacy" required error={errors.privacy}>
            I&apos;ve read the Privacy Notice and understand how Cloudocol Technologies will use my
            details to manage my registration.
          </Checkbox>
          <Checkbox id="ea-marketing" name="marketing" optional>
            Also send me occasional Briznex news, such as product updates and event invitations. I
            can unsubscribe at any time.
          </Checkbox>
        </fieldset>

        {(status === 'failure' || status === 'network') && (
          <div
            ref={bannerRef}
            tabIndex={-1}
            role="alert"
            className={`mb-4 flex gap-2.5 rounded-md border px-3.5 py-3 ${status === 'failure' ? 'border-error bg-error-surface text-error-strong' : 'border-warning-line bg-warning-surface text-warning'}`}
          >
            <AlertIcon className="mt-0.5 size-[18px] flex-none" />
            <span>
              {status === 'failure'
                ? (bannerMessage ??
                  "Something went wrong on our side, and your registration wasn't saved. Please try again in a few minutes.")
                : "We couldn't send your registration. Check your connection and try again. Your details are still in the form."}
            </span>
          </div>
        )}

        <Button type="submit" size="lg" busy={busy} className="w-full">
          {busy && <Spinner />}
          {busy ? 'Registering…' : 'Register for early access'}
        </Button>
      </form>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
