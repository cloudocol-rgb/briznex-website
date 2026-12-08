import { Fragment } from 'react';
import { Band, Frame, Heading, Status } from '@/components/marketing/Band';
import {
  AttentionList,
  PreviewFigure,
  RecordFields,
  Workspace,
  workspaceLabel,
} from '@/components/marketing/ProductPreview';
import { Tabs } from '@/components/marketing/Tabs';
import { TradeScene, type SceneKind } from '@/components/marketing/TradeScene';
import { Button } from '@/components/ui/Button';
import { Disclosure } from '@/components/ui/Disclosure';
import { TextLink } from '@/components/ui/TextLink';
import { registration } from '@/config/registration';
import { site } from '@/config/site';
import { faqFor } from '@/content/faq';
import {
  about,
  audience,
  capabilities,
  closing,
  faqSection,
  foundation,
  hero,
  showcase,
  statement,
  trade,
} from '@/content/home';
import { cx } from '@/lib/cx';
import { HeroIllustration } from './HeroIllustration';

/* 01 · Product understanding */
export function Hero() {
  return (
    <Band labelledBy="hero-title" tone="canvas" first>
      <Frame className="grid items-center gap-10 !pt-12 md:!pt-16 lg:grid-cols-12 lg:gap-x-10 lg:!pt-20 lg:!pb-20">
        <div className="lg:col-span-5">
          <h1
            id="hero-title"
            className="max-w-[14ch] text-[clamp(2.5rem,1.7rem+3.4vw,4rem)] leading-[1.03] font-semibold tracking-[-0.035em] text-balance"
          >
            {hero.title}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lede text-fg-secondary md:text-[1.1875rem]">
            {hero.lede}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={site.secondaryCta.href} size="lg" className="max-[29.99rem]:w-full">
              {site.secondaryCta.label}
            </Button>
            <Button
              href={registration.href}
              variant="secondary"
              size="lg"
              className="max-[29.99rem]:w-full"
            >
              {registration.ctaLabel}
            </Button>
          </div>
          <Status className="mt-6">{hero.status}</Status>
        </div>
        <div className="lg:col-span-7">
          <HeroIllustration />
        </div>
      </Frame>
    </Band>
  );
}

/* 02 · Business relevance */
export function Audience() {
  return (
    <Band labelledBy="audience-title">
      <Frame pad="none" className="grid lg:grid-cols-[3fr_9fr]">
        <div className="py-8 lg:py-9 lg:pr-8">
          <h2
            id="audience-title"
            className="max-w-[22ch] text-base leading-[1.45] font-semibold text-balance"
          >
            {audience.title}
          </h2>
          <TextLink href="/solutions" className="mt-1 text-label">
            See solutions
          </TextLink>
        </div>
        <ul className="grid border-t border-line sm:grid-cols-3 lg:-mr-(--gutter-lg) lg:border-t-0">
          {audience.items.map((item, index) => (
            <li
              key={item.id}
              className={cx(
                'grid content-center gap-1 border-line py-6 sm:py-9 sm:pr-6',
                index > 0 && 'border-t sm:border-t-0 sm:border-l sm:pl-6',
                'lg:border-l lg:pl-7',
              )}
            >
              <h3 className="text-[1.25rem] font-semibold tracking-[-0.018em]">{item.title}</h3>
              <p className="text-small text-fg-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </Frame>
    </Band>
  );
}

export function Statement() {
  return (
    <Band label="Why Briznex">
      <Frame className="!py-20 md:!py-28 lg:!py-32">
        <p className="mx-auto max-w-[31ch] text-center text-[clamp(1.625rem,1.2rem+1.8vw,2.5rem)] leading-[1.22] font-medium tracking-[-0.025em] text-balance">
          {statement.parts.map((part) =>
            part.emphasis ? (
              <span key={part.text} className="text-fg-brand">
                {part.text}
              </span>
            ) : (
              part.text
            ),
          )}
        </p>
      </Frame>
    </Band>
  );
}

/* 03 · Capability exploration */
export function Capabilities() {
  const figures = { catalogue: <RecordFields />, stock: <AttentionList /> };
  return (
    <Band labelledBy="capabilities-title">
      <Frame>
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <Heading id="capabilities-title" accent={capabilities.accent} className="lg:col-span-7">
            {capabilities.title}
          </Heading>
          <p className="max-w-[26rem] text-fg-secondary lg:col-span-5 lg:justify-self-end">
            {capabilities.intro}
          </p>
        </div>
        <div className="mt-10 grid border-t border-line lg:mt-14 lg:grid-cols-2">
          {capabilities.items.map((item, index) => (
            <article
              key={item.id}
              aria-labelledby={`cap-${item.id}`}
              className={cx(
                'pt-8 lg:pt-10',
                index === 0
                  ? 'pb-10 lg:border-r lg:border-line lg:pr-10 lg:pb-0'
                  : 'border-t border-line lg:border-t-0 lg:pl-10',
              )}
            >
              <Status>{capabilities.status}</Status>
              <h3
                id={`cap-${item.id}`}
                className="mt-3 text-[1.5rem] font-semibold tracking-[-0.02em]"
              >
                {item.title}
              </h3>
              <p className="mt-2 max-w-[30rem] text-fg-secondary">{item.body}</p>
              <PreviewFigure label={item.figure} className="mt-7">
                {figures[item.id]}
              </PreviewFigure>
            </article>
          ))}
        </div>
      </Frame>
    </Band>
  );
}

export function Showcase() {
  return (
    <Band labelledBy="showcase-title" tone="night">
      <Frame night>
        <div className="text-center">
          <Heading id="showcase-title" accent={showcase.accent} className="text-white">
            {showcase.title}
          </Heading>
          <p className="mx-auto mt-5 max-w-[36rem] text-lede text-fg-inverse-muted">
            {showcase.lede}
          </p>
        </div>
        <Tabs
          label="Product preview"
          items={showcase.tabs.map((tab) => ({
            id: tab.id,
            label: tab.label,
            panel: (
              <>
                <PreviewFigure label={workspaceLabel[tab.id]}>
                  <div className="mk-stage px-3 py-5 sm:px-8 sm:py-10 lg:px-16 lg:py-16">
                    <Workspace view={tab.id} />
                  </div>
                </PreviewFigure>
                <p className="mx-auto mt-6 max-w-[40rem] text-center text-fg-inverse-muted">
                  {tab.note}
                </p>
              </>
            ),
          }))}
        />
      </Frame>
    </Band>
  );
}

/* 04 · Business relevance, in context */
export function Trade() {
  return (
    <Band labelledBy="trade-title">
      <Frame>
        <div className="grid gap-3 lg:grid-cols-12 lg:items-end">
          <Heading id="trade-title" className="lg:col-span-7">
            {trade.title}
          </Heading>
          <p className="text-caption text-fg-muted lg:col-span-5 lg:justify-self-end">
            {trade.note}
          </p>
        </div>
        <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6 lg:mt-14">
          {trade.items.map((item) => (
            <article key={item.id} aria-labelledby={`trade-${item.id}`}>
              <TradeScene kind={item.scene as SceneKind} label={item.label} />
              <h3 id={`trade-${item.id}`} className="mt-5 text-[1.125rem] font-semibold">
                {item.title}
              </h3>
              <p className="mt-1.5 text-[0.9375rem] text-fg-secondary">{item.body}</p>
            </article>
          ))}
        </div>
      </Frame>
    </Band>
  );
}

export function Foundation() {
  const cols = ['lg:col-start-1', 'lg:col-start-3', 'lg:col-start-5'];
  return (
    <Band labelledBy="foundation-title" tone="canvas">
      <Frame>
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <Heading id="foundation-title" className="lg:col-span-7">
            {foundation.title}
          </Heading>
          <p className="max-w-[26rem] text-fg-secondary lg:col-span-5 lg:justify-self-end">
            {foundation.lede}
          </p>
        </div>
        <p className="sr-only">{foundation.label}</p>
        <div className="mt-10 grid lg:mt-14 lg:grid-cols-[1fr_3.5rem_1fr_3.5rem_1fr] lg:gap-y-6">
          {foundation.steps.map((step, i) => (
            <Fragment key={step.key}>
              <div className={cx('lg:row-start-1', cols[i])}>
                <span className="text-small font-semibold text-fg-brand tabular-nums">
                  {step.key}
                </span>
                <h3 className="mt-1 text-[1.125rem] font-semibold">{step.title}</h3>
                <p className="mt-1 text-[0.9375rem] text-fg-secondary">{step.body}</p>
              </div>
              <div
                aria-hidden="true"
                className={cx(
                  'mk-ui mt-5 self-start !text-[13px] lg:row-start-2 lg:mt-0',
                  cols[i],
                  i === 0 && 'border-indigo-600',
                )}
              >
                <div className="mk-ui-h">
                  <b>{step.node}</b>
                  {i === 0 && <span className="mk-sku">Sample</span>}
                </div>
                <dl className="mk-kv">
                  {step.rows.map(([term, value]) => (
                    <div key={term} className="contents">
                      <dt>{term}</dt>
                      <dd className={term === 'Code' ? 'mk-sku !text-[12px]' : undefined}>
                        {term === 'Status' ? (
                          <span className="mk-st mk-st-ok">{value}</span>
                        ) : (
                          value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              {i < foundation.steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cx(
                    'mk-link my-5 self-start lg:row-start-2 lg:my-0 lg:mt-[22px]',
                    i === 0 ? 'lg:col-start-2' : 'lg:col-start-4',
                  )}
                />
              )}
            </Fragment>
          ))}
        </div>
      </Frame>
    </Band>
  );
}

/* 05 · Trust */
export function AboutBriznex() {
  return (
    <Band labelledBy="about-title">
      <Frame className="grid gap-10 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-6">
          <Heading id="about-title">{about.title}</Heading>
          {about.body.map((paragraph) => (
            <p key={paragraph} className="mt-4 max-w-[34rem] text-fg-secondary first-of-type:mt-6">
              {paragraph}
            </p>
          ))}
          <TextLink href="/about" className="mt-3">
            About Briznex
          </TextLink>
        </div>
        <dl className="self-end border-t border-line lg:col-span-5 lg:col-start-8">
          {about.facts.map((fact) => (
            <div
              key={fact.term}
              className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-4 border-b border-line py-4"
            >
              <dt className="text-small text-fg-muted">{fact.term}</dt>
              <dd className="font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </Frame>
    </Band>
  );
}

/* 06 · Early access */
export function HomeFaq() {
  const items = faqFor('home', { contactEmail: site.contactEmail });
  return (
    <Band labelledBy="faq-title">
      <Frame pad="none" className="grid lg:grid-cols-12">
        <div className="pt-14 md:pt-18 lg:col-span-5 lg:py-24 lg:pr-14">
          <Heading id="faq-title">
            {faqSection.title} {faqSection.accent}
          </Heading>
          <p className="mt-4 max-w-[26rem] text-fg-secondary">{faqSection.intro}</p>
        </div>
        <div className="pt-8 pb-14 md:pb-18 lg:col-span-7 lg:border-l lg:border-line lg:py-24 lg:pl-14">
          {items.map((item) => (
            <Disclosure key={item.id} summary={item.question}>
              {item.answer}
            </Disclosure>
          ))}
        </div>
      </Frame>
    </Band>
  );
}

export function Closing() {
  return (
    <Band labelledBy="closing-title">
      <Frame className="!py-20 text-center md:!py-28 lg:!py-32">
        <Heading
          id="closing-title"
          accent={closing.accent}
          className="mx-auto max-w-[22ch] !text-[clamp(2rem,1.5rem+2.2vw,3.25rem)]"
        >
          {closing.title}
        </Heading>
        <p className="mx-auto mt-5 max-w-[34rem] text-lede text-fg-secondary">{closing.lede}</p>
        <div className="mt-8 flex justify-center">
          <Button href={registration.href} size="lg">
            {registration.ctaLabel}
          </Button>
        </div>
        <Status className="mt-5">{registration.status}</Status>
      </Frame>
    </Band>
  );
}
