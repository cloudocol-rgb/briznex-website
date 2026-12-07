import { SegmentGlyph } from '@/components/home/SegmentGlyph';
import { PageIntro } from '@/components/layout/PageIntro';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { registration } from '@/config/registration';
import { solutionsPage } from '@/content/solutions';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'For traders, wholesalers and distributors',
  description: solutionsPage.description,
  path: '/solutions',
});

const rows = ['products', 'stock', 'start', 'learn'] as const;

/** /solutions (WP-06): one row per segment, each with its own situation and reasoning (no per-segment routes). */
export default function SolutionsPage() {
  return (
    <>
      <PageIntro id="solutions-title" title={solutionsPage.title} lede={solutionsPage.intro} />
      <Section labelledBy="segments-list-title" tone="canvas">
        <h2 id="segments-list-title" className="sr-only">
          Segments
        </h2>
        <Container>
          {solutionsPage.segments.map((segment) => (
            <article
              key={segment.id}
              id={segment.id}
              aria-labelledby={`${segment.id}-title`}
              className="grid gap-6 border-t border-line py-9 first:border-t-0 first:pt-0 last:pb-0 lg:grid-cols-12 lg:gap-x-6 lg:py-12"
            >
              <div className="lg:col-span-4">
                <SegmentGlyph id={segment.id} />
                <h3 id={`${segment.id}-title`} className="mt-4 text-heading text-balance lg:mt-0">
                  {segment.title}
                </h3>
                <p className="mt-3 text-lede text-neutral-700">{segment.situation}</p>
              </div>
              <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
                {rows.map((row) => (
                  <div key={row} className="border-t border-line pt-3">
                    <dt className="text-small font-semibold text-fg">
                      {solutionsPage.labels[row]}
                    </dt>
                    <dd className="mt-1.5 text-fg-secondary">{segment[row]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </Container>
      </Section>
      <Section labelledBy="also-title" spacing="tight">
        <Container className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-6">
          <div className="lg:col-span-7">
            <h2 id="also-title" className="text-heading">
              {solutionsPage.alsoTitle}
            </h2>
            <p className="mt-3 text-fg-secondary">{solutionsPage.also}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Button href={registration.href} size="lg">
              {registration.ctaLabel}
            </Button>
            <Button href="/features" variant="secondary" size="lg">
              Explore Briznex
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
