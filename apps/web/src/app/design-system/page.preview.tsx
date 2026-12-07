import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BrandSymbol, Lockup } from '@/components/brand/Lockup';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Container } from '@/components/ui/Container';
import { Disclosure } from '@/components/ui/Disclosure';
import { SelectField, TextareaField, TextField } from '@/components/ui/Field';
import { Section } from '@/components/ui/Section';
import { Spinner } from '@/components/ui/Spinner';
import { TextLink } from '@/components/ui/TextLink';
import { env } from '@/config/env';
import { site } from '@/config/site';
import { faqFor } from '@/content/faq';

// WP-02 component preview. Excluded from production builds by `pageExtensions` (next.config.ts);
// notFound() below is a second safeguard. noindex in every environment.
export const metadata: Metadata = {
  title: 'Design system preview',
  robots: { index: false, follow: false },
};

const businessTypes = [
  'Trader',
  'Wholesaler',
  'Distributor',
  'Retailer',
  'Importer or exporter',
  'Other trading business',
  'Other',
] as const;

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-line py-8">
      <h2 className="mb-5 text-subheading">{title}</h2>
      {children}
    </div>
  );
}

export default function DesignSystemPage() {
  if (env.siteEnv === 'production') notFound();

  return (
    <main id="main">
      <Section labelledBy="ds-title" tight>
        <Container>
          <h1 id="ds-title" className="text-title">
            Design system preview
          </h1>
          <p className="mt-3 max-w-[60ch] text-fg-secondary">
            WP-02 foundation components rendered with the Precision Indigo tokens. Internal only.
          </p>

          <Group title="Brand">
            <div className="flex flex-wrap items-center gap-8">
              <Lockup />
              <BrandSymbol className="size-12" />
            </div>
          </Group>

          <Group title="Type scale">
            <p className="text-display">Display 34→56</p>
            <p className="text-title">Title 32→46</p>
            <p className="text-heading">Heading 26→36</p>
            <p className="text-subheading">Subheading 18</p>
            <p className="text-lede">Lede 17 (18 from md in sections)</p>
            <p className="text-body">Body 16</p>
            <p className="text-small text-fg-secondary">Small 14, secondary</p>
            <p className="text-caption text-fg-muted">Caption 13, muted</p>
          </Group>

          <Group title="Buttons and links">
            <div className="flex flex-wrap items-center gap-3">
              <Button href="#ds-title" size="lg">
                Get Early Access
              </Button>
              <Button href="#ds-title" variant="secondary" size="lg">
                Explore Briznex
              </Button>
              <Button size="header">Header size</Button>
              <Button disabled>Disabled</Button>
              <Button busy>
                <Spinner />
                Registering…
              </Button>
              <TextLink href="#ds-title">Explore Briznex</TextLink>
              <p>
                Inline{' '}
                <TextLink href="#ds-title" variant="inline">
                  Privacy Notice
                </TextLink>{' '}
                link.
              </p>
            </div>
          </Group>

          <Group title="Fields">
            <div className="grid max-w-xl gap-2">
              <TextField id="ds-name" name="name" label="Full name" autoComplete="name" required />
              <TextField
                id="ds-email"
                name="email"
                type="email"
                label="Email address"
                autoComplete="email"
                hint="We'll use this to send updates about your registration."
                required
              />
              <TextField
                id="ds-email-err"
                name="email2"
                type="email"
                label="Email address"
                autoComplete="email"
                error="Enter an email address in the correct format, like name@business.com."
                defaultValue="alex@example"
                required
              />
              <SelectField
                id="ds-type"
                name="type"
                label="Business type"
                hint="Choose the closest match."
                placeholder="Select business type"
                options={businessTypes}
                required
              />
              <Disclosure variant="card" summary="Add optional business information">
                <TextField
                  id="ds-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  label="Phone number"
                  hint="Include your country code, for example +977."
                  optional
                />
                <TextareaField
                  id="ds-note"
                  name="note"
                  label="What's your biggest challenge in managing your business today?"
                  maxLength={500}
                  optional
                />
              </Disclosure>
            </div>
          </Group>

          <Group title="Checkboxes">
            <div className="grid max-w-xl">
              <Checkbox id="ds-cb1" name="cb1">
                Unchecked
              </Checkbox>
              <Checkbox id="ds-cb2" name="cb2" defaultChecked>
                Checked
              </Checkbox>
              <Checkbox id="ds-cb3" name="cb3" disabled>
                Disabled
              </Checkbox>
              <Checkbox id="ds-cb4" name="cb4" disabled defaultChecked>
                Disabled, checked
              </Checkbox>
              <Checkbox
                id="ds-cb5"
                name="cb5"
                required
                error="Confirm you've read the Privacy Notice to continue."
              >
                Error
              </Checkbox>
              <Checkbox id="ds-cb6" name="cb6" optional>
                Marketing consent example (unchecked by default)
              </Checkbox>
            </div>
          </Group>

          <Group title="FAQ (single source, home subset)">
            <div className="max-w-3xl">
              {faqFor('home', { contactEmail: site.contactEmail }).map((item) => (
                <Disclosure key={item.id} summary={item.question}>
                  {item.answer}
                </Disclosure>
              ))}
            </div>
          </Group>
        </Container>
      </Section>

      <Section labelledBy="ds-dark" tone="dark">
        <Container>
          <h2 id="ds-dark" className="text-heading">
            Dark surface
          </h2>
          <p className="mt-3 text-fg-inverse-muted">
            Body text on the dark surface, with a{' '}
            <TextLink href="#ds-dark" variant="inline">
              link in Indigo 300
            </TextLink>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="#ds-dark" variant="inverse">
              Inverse button
            </Button>
            <Lockup inverse />
          </div>
        </Container>
      </Section>
    </main>
  );
}
