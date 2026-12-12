import { Fragment, type CSSProperties } from 'react';
import { Band, Frame, Heading, Status } from '@/components/marketing/Band';
import { FactList } from '@/components/marketing/PageHeader';
import {
  DealComposition,
  PreviewFigure,
  RoleMatrix,
  Workspace,
  workspaceLabel,
  type View,
} from '@/components/marketing/ProductPreview';
import { Reveal } from '@/components/marketing/Reveal';
import { Tabs } from '@/components/marketing/Tabs';
import { Button } from '@/components/ui/Button';
import { Disclosure } from '@/components/ui/Disclosure';
import { TextLink } from '@/components/ui/TextLink';
import { registration } from '@/config/registration';
import { site } from '@/config/site';
import { faqFor } from '@/content/faq';
import {
  about,
  audience,
  closing,
  control,
  faqSection,
  hero,
  pillars,
  showcase,
  statement,
  workflow,
} from '@/content/home';
import { cx } from '@/lib/cx';

/* 01 · What Briznex is */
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
        </div>
        <div className="lg:col-span-7">
          <PreviewFigure label={hero.figure} caption="Sample data for illustration.">
            <DealComposition />
          </PreviewFigure>
        </div>
      </Frame>
    </Band>
  );
}

/* 02 · Who it is for */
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
        <ul className="grid border-t border-line sm:grid-cols-2 lg:-mr-(--gutter-lg) lg:grid-cols-4 lg:border-t-0">
          {audience.items.map((item, index) => (
            <li
              key={item.id}
              className={cx(
                'grid content-center gap-1 border-line py-6 sm:py-8 sm:pr-6',
                index > 0 && 'border-t',
                index === 1 && 'sm:border-t-0 sm:border-l sm:pl-6',
                index === 3 && 'sm:border-l sm:pl-6',
                'lg:border-t-0 lg:border-l lg:pl-6',
              )}
            >
              <h3 className="text-[1.125rem] font-semibold tracking-[-0.015em] text-balance">
                {item.title}
              </h3>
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
        <p className="mx-auto max-w-[34ch] text-center text-[clamp(1.625rem,1.2rem+1.8vw,2.5rem)] leading-[1.22] font-medium tracking-[-0.025em] text-balance">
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

/* 03 · What it covers: four pillars, grouped by business value */
export function Pillars() {
  return (
    <Band labelledBy="pillars-title">
      <Frame>
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <Heading id="pillars-title" className="lg:col-span-7">
            {pillars.title} {pillars.accent}
          </Heading>
          <p className="max-w-[26rem] text-fg-secondary lg:col-span-5 lg:justify-self-end">
            {pillars.intro}
          </p>
        </div>
        <div className="mt-10 grid border-t border-line md:grid-cols-2 lg:mt-14">
          {pillars.items.map((item, i) => (
            <article
              key={item.id}
              aria-labelledby={`pillar-${item.id}`}
              className={cx(
                'border-line py-8 lg:py-10',
                i > 0 && 'border-t',
                i === 1 && 'md:border-t-0',
                i % 2 === 0 ? 'md:pr-8 lg:pr-10' : 'md:border-l md:pl-8 lg:pl-10',
              )}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3
                  id={`pillar-${item.id}`}
                  className="text-[1.375rem] font-semibold tracking-[-0.02em]"
                >
                  {item.title}
                </h3>
              </div>
              <p className="mt-2 text-lede font-medium text-fg-brand">{item.outcome}</p>
              <p className="mt-2 max-w-[32rem] text-fg-secondary">{item.body}</p>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-small">
                {item.scope.map((s) => (
                  <li key={s} className="flex items-center gap-2">
                    <span aria-hidden="true" className="size-[5px] rounded-[1px] bg-neutral-400" />
                    {s}
                  </li>
                ))}
              </ul>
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
          <p className="mx-auto mt-5 max-w-[38rem] text-lede text-fg-inverse-muted">
            {showcase.lede}
          </p>
        </div>
        <Reveal className="mk-rise">
          <Tabs
            label="Product preview"
            items={showcase.tabs.map((tab) => ({
              id: tab.id,
              label: tab.label,
              panel: (
                <>
                  <PreviewFigure label={workspaceLabel[tab.id as View]}>
                    <div className="mk-stage px-3 py-5 sm:px-8 sm:py-10 lg:px-14 lg:py-14">
                      <Workspace view={tab.id as View} />
                    </div>
                  </PreviewFigure>
                  <p className="mx-auto mt-6 max-w-[40rem] text-center text-fg-inverse-muted">
                    {tab.note}
                  </p>
                </>
              ),
            }))}
          />
        </Reveal>
      </Frame>
    </Band>
  );
}

/* 04 · How it works */
export function Workflow() {
  const cols = ['lg:col-start-1', 'lg:col-start-3', 'lg:col-start-5'];
  return (
    <Band labelledBy="workflow-title" tone="canvas">
      <Frame>
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <Heading id="workflow-title" className="lg:col-span-7">
            {workflow.title}
          </Heading>
          <p className="max-w-[26rem] text-fg-secondary lg:col-span-5 lg:justify-self-end">
            {workflow.lede}
          </p>
        </div>
        <p className="sr-only">{workflow.label}</p>
        <Reveal className="mk-flow mt-10 grid lg:mt-14 lg:grid-cols-[1fr_3.5rem_1fr_3.5rem_1fr] lg:gap-y-6">
          {workflow.steps.map((step, i) => (
            <Fragment key={step.key}>
              <div
                className={cx('mk-flow-step lg:row-start-1', cols[i])}
                style={{ '--i': i } as CSSProperties}
              >
                <span className="text-small font-semibold text-fg-brand tabular-nums">
                  {step.key}
                </span>
                <h3 className="mt-1 text-[1.125rem] font-semibold text-balance">{step.title}</h3>
                <p className="mt-1 text-[0.9375rem] text-fg-secondary">{step.body}</p>
              </div>
              <div
                aria-hidden="true"
                className={cx(
                  'mk-ui mk-flow-card mt-5 self-start !text-[13px] lg:row-start-2 lg:mt-0',
                  cols[i],
                  i === 0 && 'border-indigo-600',
                )}
                style={{ '--i': i } as CSSProperties}
              >
                <div className="mk-ui-h">
                  <b className={i === 0 ? 'mk-sku !text-[12.5px] !text-fg' : undefined}>
                    {step.node}
                  </b>
                  <span>Sample</span>
                </div>
                <dl className="mk-kv">
                  {step.rows.map(([term, value]) => (
                    <div key={term} className="contents">
                      <dt>{term}</dt>
                      <dd>
                        {value === 'Matched' || value === 'Recorded' ? (
                          <span className="mk-st mk-st-ok">{value}</span>
                        ) : (
                          value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              {i < workflow.steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cx(
                    'mk-link my-5 self-start lg:row-start-2 lg:my-0 lg:mt-[22px]',
                    i === 0 ? 'lg:col-start-2' : 'lg:col-start-4',
                  )}
                  style={{ '--i': i } as CSSProperties}
                />
              )}
            </Fragment>
          ))}
        </Reveal>
      </Frame>
    </Band>
  );
}

/* 05 · Trust: who sees what, and who builds it */
export function Control() {
  return (
    <Band labelledBy="control-title">
      <Frame className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-x-10">
        <div className="lg:col-span-5">
          <Heading id="control-title" accent={control.accent}>
            {control.title}
          </Heading>
          <p className="mt-5 max-w-[30rem] text-fg-secondary">{control.lede}</p>
          <dl className="mt-6 border-t border-line">
            {control.points.map((p) => (
              <div key={p.title} className="border-b border-line py-4">
                <dt className="font-semibold">{p.title}</dt>
                <dd className="mt-1 text-[0.9375rem] text-fg-secondary">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <PreviewFigure
          label={control.label}
          caption="Sample access settings."
          className="lg:col-span-6 lg:col-start-7"
        >
          <Reveal className="mk-zoom mk-matrix-reveal rounded-sm border border-line bg-canvas p-4 md:p-7">
            <RoleMatrix roles={control.roles} areas={control.areas} />
          </Reveal>
        </PreviewFigure>
      </Frame>
    </Band>
  );
}

export function AboutBriznex() {
  return (
    <Band labelledBy="about-title" tone="canvas">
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
        <FactList items={about.facts} className="self-end lg:col-span-5 lg:col-start-8" />
      </Frame>
    </Band>
  );
}

/* 06 · Questions and early access */
export function HomeFaq() {
  const items = faqFor('home', { contactEmail: site.contactEmail });
  return (
    <Band labelledBy="faq-title">
      <Frame pad="none" className="grid lg:grid-cols-12">
        <div className="pt-14 md:pt-18 lg:col-span-5 lg:py-24 lg:pr-14">
          <Heading id="faq-title">{faqSection.title}</Heading>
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
          className="mx-auto max-w-[24ch] !text-[clamp(2rem,1.5rem+2.2vw,3.25rem)]"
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
