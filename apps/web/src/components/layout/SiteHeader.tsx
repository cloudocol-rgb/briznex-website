import Link from 'next/link';
import { Lockup } from '@/components/brand/Lockup';
import { Button } from '@/components/ui/Button';
import { mainNav } from '@/config/navigation';
import { site } from '@/config/site';
import { HeaderShell } from './HeaderShell';

/** Global header: 60 px mobile / 72 px desktop, sticky with a hairline (WP-03, D83). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line-subtle bg-surface">
      <HeaderShell
        brand={<Lockup />}
        desktopNav={
          <nav aria-label="Main" className="ml-12 hidden gap-8 lg:flex">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-(--control-h) items-center text-[15px] font-medium text-neutral-700 no-underline hover:text-fg"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        }
        cta={
          <Button href={site.primaryCta.href} size="header">
            <span className="lg:hidden">Early access</span>
            <span className="hidden lg:inline">{site.primaryCta.label}</span>
          </Button>
        }
        mobileItems={mainNav}
        mobileCta={
          <Button href={site.primaryCta.href} size="lg" className="w-full">
            {site.primaryCta.label}
          </Button>
        }
      />
    </header>
  );
}
