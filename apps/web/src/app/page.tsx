import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';

/**
 * WP-01/WP-02 foundation page. The approved eight-section homepage is built in WP-04.
 * Content here is approved copy only (claims CL-01 to CL-06).
 */
export default function HomePage() {
  return (
    <main id="main">
      <Section labelledBy="home-title">
        <Container>
          <h1 id="home-title" className="max-w-[15ch] text-display text-balance">
            Clear control of your products and stock.
          </h1>
          <p className="mt-5 max-w-[50ch] text-lede text-fg-secondary md:text-lg">
            Briznex is business management software being built to help traders, wholesalers and
            distributors manage products, organise inventory and understand stock levels in one
            place.
          </p>
        </Container>
      </Section>
    </main>
  );
}
