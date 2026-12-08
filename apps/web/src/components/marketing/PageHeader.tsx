import type { ReactNode } from 'react';
import { Band, Frame } from './Band';

/** Inner-page opening: H1 and lede on the left, a page-specific aside on the right. */
export function PageHeader({
  id,
  title,
  lede,
  aside,
  children,
}: {
  id: string;
  title: string;
  lede: string;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Band labelledBy={id} tone="canvas" first>
      <Frame className="grid gap-10 !pt-12 md:!pt-16 lg:grid-cols-12 lg:gap-x-10 lg:!pt-20 lg:!pb-20">
        <div className="lg:col-span-7">
          <h1
            id={id}
            className="max-w-[18ch] text-[clamp(2.25rem,1.6rem+2.8vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.034em] text-balance"
          >
            {title}
          </h1>
          <p className="mt-6 max-w-[40rem] text-lede text-fg-secondary md:text-[1.125rem]">
            {lede}
          </p>
          {children}
        </div>
        {aside && <div className="self-end lg:col-span-4 lg:col-start-9">{aside}</div>}
      </Frame>
    </Band>
  );
}

/** A ruled index of in-page sections, used as the header aside. */
export function PageIndex({
  label,
  items,
}: {
  label: string;
  items: readonly { href: string; key: string; title: string }[];
}) {
  return (
    <nav aria-label={label}>
      <h2 className="text-small font-medium text-fg-muted">{label}</h2>
      <ol className="mt-3 border-t border-line">
        {items.map((item) => (
          <li key={item.href} className="border-b border-line">
            <a
              href={item.href}
              className="group flex min-h-12 items-center gap-4 font-medium text-fg no-underline"
            >
              <span className="w-6 text-small text-fg-brand tabular-nums">{item.key}</span>
              <span className="group-hover:text-fg-link group-hover:underline">{item.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Ruled fact list (term / value), e.g. company facts. */
export function FactList({
  items,
  className,
}: {
  items: readonly { term: string; value: string }[];
  className?: string;
}) {
  return (
    <dl className={`border-t border-line ${className ?? ''}`}>
      {items.map((fact) => (
        <div
          key={fact.term}
          className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-4 border-b border-line py-4"
        >
          <dt className="text-small text-fg-muted">{fact.term}</dt>
          <dd className="font-medium">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Closing call to action shared by inner pages: one line, one action. */
export function PageClose({
  id,
  title,
  body,
  children,
}: {
  id: string;
  title: string;
  body?: string;
  children: ReactNode;
}) {
  return (
    <Band labelledBy={id}>
      <Frame className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-x-10">
        <div className="lg:col-span-7">
          <h2
            id={id}
            className="text-[clamp(1.625rem,1.3rem+1.3vw,2.25rem)] leading-[1.15] font-medium tracking-[-0.025em] text-balance"
          >
            {title}
          </h2>
          {body && <p className="mt-3 max-w-[40rem] text-fg-secondary">{body}</p>}
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">{children}</div>
      </Frame>
    </Band>
  );
}
