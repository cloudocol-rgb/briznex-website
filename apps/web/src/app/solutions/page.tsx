import { Band, Frame } from '@/components/marketing/Band';
import { PageClose, PageHeader, PageIndex } from '@/components/marketing/PageHeader';
import { Reveal } from '@/components/marketing/Reveal';
import { TradeScene, type SceneKind } from '@/components/marketing/TradeScene';
import { Button } from '@/components/ui/Button';
import { registration } from '@/config/registration';
import { solutionsPage } from '@/content/solutions';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'For importers, exporters and B2B traders',
  description: solutionsPage.description,
  path: '/solutions',
});

const rows = ['deals', 'money', 'records', 'learn'] as const;

const scenes: Record<string, { kind: SceneKind; label: string }> = {
  importers: {
    kind: 'port',
    label: 'Line drawing of a quay crane lifting a container onto a stack.',
  },
  exporters: {
    kind: 'factory',
    label: 'Line drawing of a factory with a pallet of packed cartons outside.',
  },
  distributors: {
    kind: 'distribution',
    label: 'Line drawing of a loading bay with a stacked pallet and a delivery van.',
  },
  b2b: { kind: 'wholesale', label: 'Line drawing of warehouse racking with cartons.' },
};

/**
 * /solutions: a comparison sheet. Segments sit side by side and every row (situation, deals,
 * payments, VAT and records, what we want to learn) aligns across them
 * through CSS subgrid, so differences read across a line.
 */
export default function SolutionsPage() {
  return (
    <>
      <PageHeader
        id="solutions-title"
        title={solutionsPage.title}
        lede={solutionsPage.intro}
        aside={
          <PageIndex
            label="Segments"
            items={solutionsPage.segments.map((s, i) => ({
              href: `#${s.id}`,
              key: `0${i + 1}`,
              title: s.title,
            }))}
          />
        }
      />
      <Band labelledBy="segments-title">
        <h2 id="segments-title" className="sr-only">
          Segments compared
        </h2>
        <Frame className="grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-4 xl:gap-x-0">
          {solutionsPage.segments.map((segment, index) => {
            const scene = scenes[segment.id]!;
            return (
              <article
                key={segment.id}
                id={segment.id}
                aria-labelledby={`${segment.id}-title`}
                className={`row-span-7 grid grid-rows-subgrid gap-y-0 xl:px-6 xl:first:pl-0 xl:last:pr-0 ${index ? 'xl:border-l xl:border-line' : ''}`}
              >
                <Reveal className="mk-scene-reveal">
                  <TradeScene kind={scene.kind} label={scene.label} />
                </Reveal>
                <h3
                  id={`${segment.id}-title`}
                  className="mt-6 text-[1.375rem] leading-tight font-semibold tracking-[-0.018em] text-balance"
                >
                  {segment.title}
                </h3>
                <p className="mt-3 pb-6 text-fg-secondary">{segment.situation}</p>
                {rows.map((row) => (
                  <div key={row} className="border-t border-line py-4">
                    <p className="text-small font-medium text-fg-muted">
                      {solutionsPage.labels[row]}
                    </p>
                    <p className="mt-1 text-[0.9375rem]">{segment[row]}</p>
                  </div>
                ))}
              </article>
            );
          })}
        </Frame>
        <Frame pad="none">
          <p className="border-t border-line py-4 text-caption text-fg-muted">
            Illustrations of trading environments, not Briznex customers.
          </p>
        </Frame>
      </Band>
      <PageClose id="also-title" title={solutionsPage.alsoTitle} body={solutionsPage.also}>
        <Button href={registration.href} size="lg">
          {registration.ctaLabel}
        </Button>
        <Button href="/features" variant="secondary" size="lg">
          Explore Briznex
        </Button>
      </PageClose>
    </>
  );
}
