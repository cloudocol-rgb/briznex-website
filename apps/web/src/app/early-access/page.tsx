import { OfferList } from '@/components/early-access/OfferList';
import { RegistrationStatus } from '@/components/early-access/RegistrationStatus';
import { PageIntro } from '@/components/layout/PageIntro';
import { Container } from '@/components/ui/Container';
import { Disclosure } from '@/components/ui/Disclosure';
import { Section } from '@/components/ui/Section';
import { TextLink } from '@/components/ui/TextLink';
import { site } from '@/config/site';
import { earlyAccessPage } from '@/content/early-access';
import { faqFor } from '@/content/faq';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Early access',
  description: earlyAccessPage.description,
  path: '/early-access',
});

/**
 * /early-access (WP-05). While registration is closed this page explains early access and shows
 * the closed panel; the form UI exists only in the development-only test route (D111).
 */
export default function EarlyAccessPage() {
  const faq = faqFor('early-access', { contactEmail: site.contactEmail });
  return (
    <>
      <PageIntro
        id="early-access-title"
        title={earlyAccessPage.title}
        lede={earlyAccessPage.lede}
      />
      <Section labelledBy="meaning-title" tone="canvas">
        <Container className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-6">
          <div className="lg:col-span-5">
            <h2 id="meaning-title" className="text-heading text-balance">
              {earlyAccessPage.meaningTitle}
            </h2>
            <OfferList />
            <h2 className="mt-9 text-subheading lg:text-[1.25rem]">
              {earlyAccessPage.audienceTitle}
            </h2>
            <p className="mt-2 text-fg-secondary">{earlyAccessPage.audience}</p>
            <p className="mt-1">
              <TextLink href="/solutions">See who Briznex is for</TextLink>
            </p>
          </div>
          <RegistrationStatus
            id="register"
            headingLevel="h2"
            className="lg:col-span-6 lg:col-start-7"
          />
        </Container>
      </Section>
      <Section id="faq" labelledBy="faq-title">
        <Container className="grid gap-4 lg:grid-cols-12 lg:gap-x-6">
          <h2
            id="faq-title"
            className="text-heading text-balance lg:sticky lg:top-24 lg:col-span-4 lg:self-start"
          >
            {earlyAccessPage.faqTitle}
          </h2>
          <div className="lg:col-span-8">
            {faq.map((item) => (
              <Disclosure key={item.id} summary={item.question}>
                {item.answer}
              </Disclosure>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
