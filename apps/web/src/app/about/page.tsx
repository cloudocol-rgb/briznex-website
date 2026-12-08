import { Band, Frame, Status } from '@/components/marketing/Band';
import { FactList, PageClose, PageHeader } from '@/components/marketing/PageHeader';
import { Button } from '@/components/ui/Button';
import { registration } from '@/config/registration';
import { site } from '@/config/site';
import { aboutPage } from '@/content/about';
import { approach } from '@/content/home';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'About us',
  description: aboutPage.description,
  path: '/about',
});

/**
 * /about (V3): an editorial page. The story's three questions are the pull quote; principles and
 * status are ruled lists. Only approved facts: no company description, address, contact or team
 * (B-01, B-02).
 */
export default function AboutPage() {
  const [first, ...rest] = aboutPage.story;
  return (
    <>
      <PageHeader
        id="about-title"
        title={aboutPage.title}
        lede={first ?? ''}
        aside={<FactList items={aboutPage.facts} />}
      />
      <Band labelledBy="story-title">
        <Frame className="grid gap-10 lg:grid-cols-12 lg:gap-x-10">
          <h2 id="story-title" className="sr-only">
            {aboutPage.whoTitle}
          </h2>
          <blockquote className="lg:col-span-6">
            <p className="text-[clamp(1.75rem,1.3rem+1.9vw,2.75rem)] leading-[1.15] font-medium tracking-[-0.028em]">
              {aboutPage.questions.map((q, i) => (
                <span key={q} className={i === 2 ? 'block text-fg-brand' : 'block'}>
                  {q}
                </span>
              ))}
            </p>
          </blockquote>
          <div className="grid content-start gap-4 lg:col-span-5 lg:col-start-8">
            {rest.map((paragraph) => (
              <p key={paragraph} className="text-fg-secondary">
                {paragraph}
              </p>
            ))}
            <p className="font-medium">
              {aboutPage.who}
              {site.companyDescription && ` ${site.companyDescription}`}
            </p>
          </div>
        </Frame>
      </Band>
      <Band labelledBy="principles-title" tone="canvas">
        <Frame>
          <h2
            id="principles-title"
            className="text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.028em]"
          >
            {aboutPage.principlesTitle}
          </h2>
          <ol className="mt-10 grid border-t border-line md:grid-cols-3">
            {approach.items.map((item, i) => (
              <li
                key={item.title}
                className="border-b border-line py-7 md:border-b-0 md:px-7 md:first:pl-0 md:[&+li]:border-l md:[&+li]:border-line"
              >
                <span className="text-small font-semibold text-fg-brand tabular-nums">
                  0{i + 1}
                </span>
                <h3 className="mt-3 text-[1.25rem] font-semibold tracking-[-0.015em]">
                  {item.title}
                </h3>
                <p className="mt-2 text-fg-secondary">{item.body}</p>
              </li>
            ))}
          </ol>
        </Frame>
      </Band>
      <Band labelledBy="now-title">
        <Frame className="grid gap-10 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-6">
            <h2 id="now-title" className="text-[1.375rem] font-semibold tracking-[-0.018em]">
              {aboutPage.nowTitle}
            </h2>
            <ul className="mt-4 border-t border-line">
              {aboutPage.now.map((line) => (
                <li key={line} className="border-b border-line py-3.5">
                  <Status className="!text-base !font-normal !text-fg">{line}</Status>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <h2 className="text-[1.375rem] font-semibold tracking-[-0.018em]">
              {aboutPage.startingTitle}
            </h2>
            <p className="mt-4 text-fg-secondary">{aboutPage.starting}</p>
          </div>
        </Frame>
      </Band>
      <PageClose id="about-close" title="Follow what we're building.">
        <Button href="/features" size="lg">
          Explore Briznex
        </Button>
        <Button href={registration.href} variant="secondary" size="lg">
          {registration.ctaLabel}
        </Button>
      </PageClose>
    </>
  );
}
