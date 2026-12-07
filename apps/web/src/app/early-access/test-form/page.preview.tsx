import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TestFormHarness } from '@/components/early-access/TestFormHarness';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { env } from '@/config/env';

// Development-only registration form test page. Excluded from production builds by
// `pageExtensions` (next.config.ts); notFound() is a second safeguard. Never indexed.
export const metadata: Metadata = {
  title: 'Registration form test (internal)',
  robots: { index: false, follow: false },
};

export default function RegistrationFormTestPage() {
  if (env.siteEnv === 'production') notFound();
  return (
    <Section labelledBy="test-form-title" spacing="hero">
      <Container className="grid gap-8 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-5">
          <h1 id="test-form-title" className="text-title">
            Registration form test
          </h1>
          <p className="mt-4 text-fg-secondary">
            Internal test page for the early-access form UI. Use synthetic data only. Submissions
            are simulated in the browser, or, in local development builds, sent to the local
            registration service on this computer. Nothing reaches a live service, and this page
            doesn&apos;t exist in production builds.
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <TestFormHarness />
        </div>
      </Container>
    </Section>
  );
}
