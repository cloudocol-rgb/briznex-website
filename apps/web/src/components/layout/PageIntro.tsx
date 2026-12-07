import type { ReactNode } from 'react';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';

/** Opening block for inner pages: H1 (title scale 32→46) and a lede. */
export function PageIntro({
  id,
  title,
  lede,
  children,
}: {
  id: string;
  title: string;
  lede: string;
  children?: ReactNode;
}) {
  return (
    <Section labelledBy={id} spacing="hero" className="!pb-10 md:!pb-12">
      <Container>
        <h1 id={id} className="max-w-[20ch] text-title text-balance">
          {title}
        </h1>
        <p className="mt-5 max-w-[60ch] text-lede text-neutral-700 md:text-[1.125rem]">{lede}</p>
        {children}
      </Container>
    </Section>
  );
}
