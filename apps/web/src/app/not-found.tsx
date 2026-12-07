import type { Metadata } from 'next';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { TextLink } from '@/components/ui/TextLink';
import { mainNav } from '@/config/navigation';
import { registration } from '@/config/registration';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

/** Custom 404 (WP-06). Exported as 404.html and served with status 404 by Workers Static Assets. */
export default function NotFound() {
  const links = [...mainNav, { label: 'Early access', href: registration.href }];
  return (
    <Section labelledBy="not-found-title" spacing="hero">
      <Container size="prose">
        <h1 id="not-found-title" className="text-title">
          Page not found
        </h1>
        <p className="mt-4 text-lede text-neutral-700">
          We couldn&apos;t find that page. It may have moved, or the address may be mistyped.
        </p>
        <div className="mt-7">
          <Button href="/" size="lg">
            Go to the homepage
          </Button>
        </div>
        <h2 className="mt-10 text-subheading">Or go to</h2>
        <ul className="mt-2">
          {links.map((link) => (
            <li key={link.href}>
              <TextLink href={link.href}>{link.label}</TextLink>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
