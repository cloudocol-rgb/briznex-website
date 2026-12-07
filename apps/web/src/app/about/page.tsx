import { PageIntro } from '@/components/layout/PageIntro';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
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

/** /about (WP-06). Only approved facts: no company description, address, contact or team (B-01, B-02). */
export default function AboutPage() {
  const [first, ...rest] = aboutPage.story;
  return (
    <>
      <PageIntro id="about-title" title={aboutPage.title} lede={first ?? ''} />
      <Section labelledBy="story-title" divider spacing="tight">
        <Container className="grid gap-6 lg:grid-cols-12 lg:gap-x-6">
          <h2 id="story-title" className="text-heading lg:col-span-4">
            {aboutPage.whoTitle}
          </h2>
          <div className="grid gap-4 text-neutral-700 lg:col-span-7 lg:col-start-6">
            {rest.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className="font-semibold text-fg">
              {aboutPage.who}
              {site.companyDescription && ` ${site.companyDescription}`}
            </p>
          </div>
        </Container>
      </Section>
      <Section labelledBy="principles-title" tone="dark">
        <Container>
          <h2 id="principles-title" className="text-heading">
            {aboutPage.principlesTitle}
          </h2>
          <ul className="mt-6 grid gap-[22px] md:mt-8 md:grid-cols-3 md:gap-8">
            {approach.items.map((item) => (
              <li
                key={item.title}
                className="relative border-t border-line-inverse pt-[18px] before:absolute before:-top-0.5 before:left-0 before:h-[3px] before:w-7 before:rounded-sm before:bg-indigo-300"
              >
                <h3 className="text-subheading lg:text-[1.25rem]">{item.title}</h3>
                <p className="mt-2 text-fg-inverse-muted">{item.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <Section labelledBy="now-title">
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-6">
            <h2 id="now-title" className="text-heading">
              {aboutPage.nowTitle}
            </h2>
            <ul className="mt-5 grid gap-3 text-neutral-700">
              {aboutPage.now.map((line) => (
                <li key={line} className="border-t border-line pt-3">
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <h2 className="text-heading">{aboutPage.startingTitle}</h2>
            <p className="mt-4 text-fg-secondary">{aboutPage.starting}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={registration.href} size="lg">
                {registration.ctaLabel}
              </Button>
              <Button href="/features" variant="secondary" size="lg">
                Explore Briznex
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
