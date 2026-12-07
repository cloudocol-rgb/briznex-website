import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Disclosure } from '@/components/ui/Disclosure';
import { CheckIcon, InfoIcon } from '@/components/ui/Icons';
import { Section } from '@/components/ui/Section';
import { site } from '@/config/site';
import { faqFor } from '@/content/faq';
import {
  about,
  approach,
  challenges,
  earlyAccess,
  faqSection,
  hero,
  productDirection,
  segments,
} from '@/content/home';
import { ConceptBoard } from './ConceptBoard';
import { HeroIllustration } from './HeroIllustration';
import { KeyChip } from './KeyChip';
import { SegmentGlyph } from './SegmentGlyph';

const marker =
  'relative border-t pt-[18px] before:absolute before:-top-0.5 before:left-0 before:h-[3px] before:w-7 before:rounded-sm';
const h3 = 'text-subheading lg:text-[1.25rem]';

export function Hero() {
  return (
    <Section labelledBy="hero-title" spacing="hero">
      <Container className="grid gap-9 lg:grid-cols-12 lg:items-center lg:gap-x-6">
        <div className="lg:col-span-6">
          <h1 id="hero-title" className="max-w-[15ch] text-display text-balance">
            {hero.title}
          </h1>
          <p className="mt-5 max-w-[50ch] text-lede text-neutral-700 md:text-[1.125rem]">
            {hero.lede}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href={site.primaryCta.href} size="lg" className="max-[29.99rem]:w-full">
              {site.primaryCta.label}
            </Button>
            <Button
              href={site.secondaryCta.href}
              variant="secondary"
              size="lg"
              className="max-[29.99rem]:w-full"
            >
              {site.secondaryCta.label}
            </Button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-small text-fg-secondary">
            <span aria-hidden="true" className="size-2 flex-none rounded-full bg-indigo-600" />
            {hero.status}
          </p>
        </div>
        <div className="lg:col-span-6">
          <HeroIllustration />
        </div>
      </Container>
    </Section>
  );
}

export function BusinessChallenges() {
  return (
    <Section labelledBy="challenges-title" divider>
      <Container>
        <h2 id="challenges-title" className="max-w-[21ch] text-heading text-balance">
          {challenges.title}
        </h2>
        <ul className="mt-6 grid gap-[22px] md:mt-8 md:grid-cols-3 md:gap-8">
          {challenges.items.map((item) => (
            <li key={item.title} className={`${marker} border-line before:bg-indigo-600`}>
              <h3 className={h3}>{item.title}</h3>
              <p className="mt-2 text-fg-secondary">{item.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export function ProductDirection() {
  return (
    <Section id="product" labelledBy="product-title" tone="canvas">
      <Container className="grid gap-7 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-5">
          <h2 id="product-title" className="text-heading text-balance">
            {productDirection.title}
          </h2>
          <p className="mt-3.5 text-fg-secondary">{productDirection.intro}</p>
          <ul className="mt-5">
            {productDirection.items.map((item) => (
              <li
                key={item.key}
                className="grid grid-cols-[24px_minmax(0,1fr)] gap-3.5 border-t border-line py-4 last:border-b"
              >
                <KeyChip className="mt-0.5 size-6 text-caption">{item.key}</KeyChip>
                <div>
                  <h3 className={h3}>{item.title}</h3>
                  <p className="mt-2 text-fg-secondary">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
          <ConceptBoard />
        </div>
      </Container>
    </Section>
  );
}

export function Segments() {
  return (
    <Section id="solutions" labelledBy="segments-title">
      <Container>
        <div className="grid gap-2.5 lg:grid-cols-2 lg:items-end lg:gap-x-6">
          <h2 id="segments-title" className="text-heading text-balance">
            {segments.title}
          </h2>
          <p className="text-fg-secondary">{segments.intro}</p>
        </div>
        <ul className="mt-7 grid border-line max-lg:border-b sm:grid-cols-2 sm:gap-x-7 lg:mt-9 lg:grid-cols-4 lg:gap-x-0 lg:border-t">
          {segments.items.map((item) => (
            <li
              key={item.id}
              className="grid grid-cols-[40px_minmax(0,1fr)] gap-3.5 border-t border-line py-[18px] lg:block lg:border-t-0 lg:border-l lg:px-6 lg:pt-6 lg:pb-1 lg:first:border-l-0 lg:first:pl-0"
            >
              <SegmentGlyph id={item.id} />
              <div>
                <h3 className={h3}>{item.title}</h3>
                <p className="mt-2 text-fg-secondary">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export function Approach() {
  return (
    <Section labelledBy="approach-title" tone="dark">
      <Container>
        <h2 id="approach-title" className="text-heading text-balance">
          {approach.title}
        </h2>
        <ul className="mt-6 grid gap-[22px] md:mt-8 md:grid-cols-3 md:gap-8">
          {approach.items.map((item) => (
            <li key={item.title} className={`${marker} border-line-inverse before:bg-indigo-300`}>
              <h3 className={h3}>{item.title}</h3>
              <p className="mt-2 text-fg-inverse-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export function AboutBriznex() {
  return (
    <Section id="about" labelledBy="about-title" spacing="tight">
      <Container className="grid gap-4 lg:grid-cols-12 lg:gap-x-6">
        <h2 id="about-title" className="text-heading text-balance lg:col-span-4">
          {about.title}
        </h2>
        <div className="lg:col-span-8">
          <p className="text-lede text-neutral-700 md:text-[1.125rem]">
            {about.attribution}
            {/* The approved company description is added only once it exists (B-01). */}
            {site.companyDescription && ` ${site.companyDescription}`}
          </p>
          <p className="mt-3 text-fg-secondary">{about.body}</p>
        </div>
      </Container>
    </Section>
  );
}

export function HomeFaq() {
  const items = faqFor('home', { contactEmail: site.contactEmail });
  return (
    <Section id="faq" labelledBy="faq-title" divider>
      <Container className="grid gap-4 lg:grid-cols-12 lg:gap-x-6">
        <h2
          id="faq-title"
          className="text-heading text-balance lg:sticky lg:top-24 lg:col-span-4 lg:self-start"
        >
          {faqSection.title}
        </h2>
        <div className="lg:col-span-8">
          {items.map((item) => (
            <Disclosure key={item.id} summary={item.question}>
              {item.answer}
            </Disclosure>
          ))}
        </div>
      </Container>
    </Section>
  );
}

export function EarlyAccess() {
  return (
    <Section id="early-access" labelledBy="early-access-title" tone="canvas">
      <Container className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-6">
        <div className="lg:col-span-5">
          <h2 id="early-access-title" className="text-heading text-balance">
            {earlyAccess.title}
          </h2>
          <p className="mt-3.5 text-fg-secondary">{earlyAccess.intro}</p>
          <ul className="mt-5 grid gap-3.5">
            {earlyAccess.offer.map((item) => (
              <li
                key={item.text}
                className="grid grid-cols-[22px_minmax(0,1fr)] gap-2.5 text-neutral-700"
              >
                {item.icon === 'check' ? (
                  <CheckIcon className="mt-[3px] size-5" />
                ) : (
                  <InfoIcon className="mt-[3px] size-5" />
                )}
                <span>
                  {item.strong && <strong className="font-semibold text-fg">{item.strong}</strong>}
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {/* Registration is closed until WP-07 is verified (D77): no form, no button, no data collection. */}
        <div className="rounded-lg border border-line bg-surface p-5 shadow-panel md:p-7 lg:col-span-6 lg:col-start-7">
          <span
            aria-hidden="true"
            className="mb-4 grid size-11 place-items-center rounded-full bg-neutral-100 text-neutral-700"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-[22px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5V12l3 2" />
            </svg>
          </span>
          <h3 className="text-[1.375rem] leading-tight font-[640] tracking-[-0.015em]">
            {earlyAccess.closed.title}
          </h3>
          <p className="mt-2 text-neutral-700">{earlyAccess.closed.body}</p>
          <p className="mt-2 text-neutral-700">{earlyAccess.closed.next}</p>
        </div>
      </Container>
    </Section>
  );
}
