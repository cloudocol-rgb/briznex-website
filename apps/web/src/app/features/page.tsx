import { Band, Frame, Status } from '@/components/marketing/Band';
import { PageClose, PageHeader, PageIndex } from '@/components/marketing/PageHeader';
import { Button } from '@/components/ui/Button';
import { registration } from '@/config/registration';
import { featuresPage } from '@/content/features';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Trade operations, payments and VAT records',
  description: featuresPage.description,
  path: '/features',
});

/**
 * /features: a specification sheet of the four approved pillars (D184). Each is one ruled row:
 * the question it answers, what we're building and what it covers. Intent wording only.
 */
export default function FeaturesPage() {
  return (
    <>
      <PageHeader
        id="features-title"
        title={featuresPage.title}
        lede={featuresPage.intro}
        aside={
          <PageIndex
            label="On this page"
            items={featuresPage.modules.map((m) => ({
              href: `#${m.id}`,
              key: m.key,
              title: m.title,
            }))}
          />
        }
      />
      <Band labelledBy="modules-title">
        <h2 id="modules-title" className="sr-only">
          The four areas
        </h2>
        <Frame pad="none">
          {featuresPage.modules.map((module, index) => (
            <article
              key={module.id}
              id={module.id}
              aria-labelledby={`${module.id}-title`}
              className={`grid gap-6 py-12 md:py-16 lg:grid-cols-12 lg:gap-x-10 lg:py-20 ${index ? 'border-t border-line' : ''}`}
            >
              <div className="lg:col-span-4">
                <p className="text-[clamp(3rem,2.4rem+2.4vw,4.5rem)] leading-none font-medium tracking-[-0.04em] text-fg-brand tabular-nums">
                  {module.key}
                </p>
                <p className="mt-4 text-lede font-medium text-fg-secondary">{module.question}</p>
              </div>
              <div className="lg:col-span-5">
                <Status>In development</Status>
                <h3
                  id={`${module.id}-title`}
                  className="mt-3 text-[clamp(1.5rem,1.3rem+0.9vw,2rem)] leading-[1.15] font-semibold tracking-[-0.022em]"
                >
                  {module.title}
                </h3>
                <p className="mt-4 text-fg-secondary">{module.why}</p>
                <p className="mt-3">{module.intent}</p>
              </div>
              <div className="lg:col-span-3">
                <h4 className="text-small font-medium text-fg-muted">Scope</h4>
                <ul className="mt-3 border-t border-line text-[0.9375rem]">
                  {module.covers.map((item) => (
                    <li key={item} className="border-b border-line py-3">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </Frame>
      </Band>
      <Band labelledBy="exploring-title" tone="night">
        <Frame night className="grid gap-10 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-4">
            <h2
              id="exploring-title"
              className="text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.028em] text-balance text-white"
            >
              {featuresPage.exploringTitle}
            </h2>
            <p className="mt-4 text-fg-inverse-muted">{featuresPage.exploringNote}</p>
          </div>
          <ol className="grid border-t border-line-night sm:grid-cols-2 lg:col-span-8">
            {featuresPage.exploring.map((question, i) => (
              <li
                key={question}
                className="grid grid-cols-[2rem_minmax(0,1fr)] border-b border-line-night py-6 text-[1.0625rem] sm:pr-6 sm:odd:border-r sm:even:pl-6"
              >
                <span className="text-small text-indigo-300 tabular-nums">0{i + 1}</span>
                <span>{question}</span>
              </li>
            ))}
          </ol>
        </Frame>
      </Band>
      <Band labelledBy="roadmap-title">
        <Frame className="grid gap-10 md:grid-cols-2 md:gap-x-10">
          <div>
            <h2 id="roadmap-title" className="text-[1.375rem] font-semibold tracking-[-0.018em]">
              {featuresPage.roadmapTitle}
            </h2>
            <p className="mt-3 max-w-[34rem] text-fg-secondary">{featuresPage.roadmap}</p>
          </div>
          <div className="md:border-l md:border-line md:pl-10">
            <h2 className="text-[1.375rem] font-semibold tracking-[-0.018em]">
              {featuresPage.notClaimedTitle}
            </h2>
            {featuresPage.notClaimed.map((sentence) => (
              <p key={sentence} className="mt-3 max-w-[34rem] text-fg-secondary">
                {sentence}
              </p>
            ))}
          </div>
        </Frame>
      </Band>
      <PageClose id="features-close" title="See how Briznex fits your trading business.">
        <Button href="/solutions" size="lg">
          Explore solutions
        </Button>
        <Button href={registration.href} variant="secondary" size="lg">
          {registration.ctaLabel}
        </Button>
      </PageClose>
    </>
  );
}
