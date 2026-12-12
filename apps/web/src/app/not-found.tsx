import type { Metadata } from 'next';
import Link from 'next/link';
import { Band, Frame } from '@/components/marketing/Band';
import { Button } from '@/components/ui/Button';
import { mainNav } from '@/config/navigation';
import { registration } from '@/config/registration';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

/**
 * Custom 404 (V3). Exported as 404.html and served with status 404 by Workers Static Assets.
 * The outlined numeral echoes the footer wordmark; it is decorative (the H1 carries the meaning).
 */
export default function NotFound() {
  const links = [...mainNav, { label: 'Early access', href: registration.href }];
  return (
    <Band labelledBy="not-found-title" tone="canvas" first>
      <Frame className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-x-10 lg:!py-28">
        <p
          aria-hidden="true"
          className="mk-outline text-[clamp(7rem,4rem+16vw,15rem)] leading-none lg:col-span-6"
        >
          404
        </p>
        <div className="lg:col-span-5 lg:col-start-8">
          <h1
            id="not-found-title"
            className="text-[clamp(2rem,1.6rem+1.6vw,2.75rem)] leading-[1.08] font-semibold tracking-[-0.03em]"
          >
            Page not found
          </h1>
          <p className="mt-4 text-lede text-fg-secondary">
            We couldn&apos;t find that page. It may have moved, or the address may be mistyped.
          </p>
          <div className="mt-7">
            <Button href="/" size="lg">
              Go to the homepage
            </Button>
          </div>
          <nav aria-labelledby="not-found-more" className="mt-10">
            <h2 id="not-found-more" className="text-small font-medium text-fg-muted">
              Or go to
            </h2>
            <ul className="mt-2 border-t border-line">
              {links.map((link) => (
                <li key={link.href} className="border-b border-line">
                  <Link
                    href={link.href}
                    className="bx-arrow flex min-h-12 items-center justify-between font-medium text-fg no-underline hover:text-fg-link"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Frame>
    </Band>
  );
}
