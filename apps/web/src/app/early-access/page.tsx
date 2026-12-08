import { OfferList } from '@/components/early-access/OfferList';
import { RegistrationStatus } from '@/components/early-access/RegistrationStatus';
import { Band, Frame } from '@/components/marketing/Band';
import { PageHeader } from '@/components/marketing/PageHeader';
import { Disclosure } from '@/components/ui/Disclosure';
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
 * /early-access (V3). Registration is closed: the header carries the status panel; the page
 * explains what registration will mean. The form UI exists only in the development-only test
 * route (D111).
 */
export default function EarlyAccessPage() {
  const faq = faqFor('early-access', { contactEmail: site.contactEmail });
  return (
    <>
      <PageHeader
        id="early-access-title"
        title={earlyAccessPage.title}
        lede={earlyAccessPage.lede}
        aside={<RegistrationStatus id="register" headingLevel="h2" />}
      />
      <Band labelledBy="meaning-title">
        <Frame className="grid gap-12 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-7">
            <h2
              id="meaning-title"
              className="text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.028em]"
            >
              {earlyAccessPage.meaningTitle}
            </h2>
            <OfferList />
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <h2 className="text-[1.25rem] font-semibold tracking-[-0.015em]">
              {earlyAccessPage.audienceTitle}
            </h2>
            <p className="mt-2 text-fg-secondary">{earlyAccessPage.audience}</p>
            <TextLink href="/solutions" className="mt-1">
              See who Briznex is for
            </TextLink>
          </div>
        </Frame>
      </Band>
      <Band id="faq" labelledBy="faq-title" tone="canvas">
        <Frame pad="none" className="grid lg:grid-cols-12">
          <div className="pt-14 md:pt-18 lg:col-span-4 lg:py-24 lg:pr-10">
            <h2
              id="faq-title"
              className="text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.028em] lg:sticky lg:top-24"
            >
              {earlyAccessPage.faqTitle}
            </h2>
          </div>
          <div className="pt-8 pb-14 md:pb-18 lg:col-span-8 lg:border-l lg:border-line lg:py-24 lg:pl-12">
            {faq.map((item) => (
              <Disclosure key={item.id} summary={item.question}>
                {item.answer}
              </Disclosure>
            ))}
          </div>
        </Frame>
      </Band>
    </>
  );
}
