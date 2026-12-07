import { ConceptFigure } from '@/components/home/ConceptBoard';
import { KeyChip } from '@/components/home/KeyChip';
import { PageIntro } from '@/components/layout/PageIntro';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { registration } from '@/config/registration';
import { featuresPage } from '@/content/features';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Products, inventory and stock',
  description: featuresPage.description,
  path: '/features',
});

/** /features (WP-06): what is being built first, with intent wording and labelled concept cards. */
export default function FeaturesPage() {
  return (
    <>
      <PageIntro id="features-title" title={featuresPage.title} lede={featuresPage.intro} />
      <Section labelledBy="modules-title" tone="canvas">
        <h2 id="modules-title" className="sr-only">
          The three foundations
        </h2>
        <Container>
          {featuresPage.modules.map((module, index) => (
            <article
              key={module.id}
              id={module.id}
              aria-labelledby={`${module.id}-title`}
              className="grid grid-cols-[minmax(0,1fr)] gap-6 border-t border-line py-10 first:border-t-0 first:pt-0 last:pb-0 lg:grid-cols-12 lg:items-center lg:gap-x-6 lg:py-14"
            >
              <div
                className={index % 2 ? 'lg:order-2 lg:col-span-5 lg:col-start-8' : 'lg:col-span-5'}
              >
                <p className="flex items-center gap-2.5 text-small font-semibold text-fg-secondary">
                  <KeyChip>{module.key}</KeyChip>
                  {module.question}
                </p>
                <h3 id={`${module.id}-title`} className="mt-3 text-heading text-balance">
                  {module.title}
                </h3>
                <p className="mt-4 text-fg-secondary">{module.why}</p>
                <p className="mt-3 text-neutral-700">{module.intent}</p>
              </div>
              <div
                className={index % 2 ? 'lg:order-1 lg:col-span-6' : 'lg:col-span-6 lg:col-start-7'}
              >
                <ConceptFigure kind={module.key} />
              </div>
            </article>
          ))}
        </Container>
      </Section>
      <Section labelledBy="exploring-title">
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-6">
            <h2 id="exploring-title" className="text-heading text-balance">
              {featuresPage.exploringTitle}
            </h2>
            <ul className="mt-5 grid gap-3 text-neutral-700">
              {featuresPage.exploring.map((question) => (
                <li key={question} className="border-t border-line pt-3">
                  {question}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-fg-secondary">{featuresPage.exploringNote}</p>
          </div>
          <div className="grid content-start gap-8 lg:col-span-5 lg:col-start-8">
            <div>
              <h2 className="text-subheading lg:text-[1.25rem]">{featuresPage.visionTitle}</h2>
              <p className="mt-2 text-fg-secondary">{featuresPage.vision}</p>
            </div>
            <div>
              <h2 className="text-subheading lg:text-[1.25rem]">{featuresPage.notIncludedTitle}</h2>
              <p className="mt-2 text-fg-secondary">{featuresPage.notIncluded}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href={registration.href} size="lg">
                {registration.ctaLabel}
              </Button>
              <Button href="/solutions" variant="secondary" size="lg">
                See who it&apos;s for
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
