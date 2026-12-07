import Link from 'next/link';
import { Lockup } from '@/components/brand/Lockup';
import { Container } from '@/components/ui/Container';
import { footerGroups } from '@/config/navigation';
import { site } from '@/config/site';

/**
 * Global footer. Unresolved details are suppressed, never shown as placeholders:
 * the copyright line needs the verified legal name (B-01) and the Legal group needs
 * counsel-approved documents (B-03).
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-line-subtle bg-surface pt-10 pb-7 lg:pt-12 lg:pb-8">
      <Container>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 min-[22.5rem]:grid-cols-3 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-full lg:col-span-1">
            <Lockup />
            <p className="mt-3.5 mb-1 text-[15px] font-semibold tracking-[-0.01em]">
              {site.tagline}
            </p>
            <p className="text-small text-fg-secondary">
              Briznex is a product of {site.parentCompany}.
            </p>
          </div>
          {footerGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="mb-1.5 text-small font-semibold text-fg-secondary">{group.title}</h2>
              <ul>
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-(--control-h) items-center text-[15px] text-neutral-800 no-underline hover:text-fg hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-7 grid gap-1.5 border-t border-line-subtle pt-[18px] text-small text-fg-secondary lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <p>
            Briznex is in development. Descriptions on this site set out what we&apos;re building
            and may change.
          </p>
          {site.legalName && (
            <p>
              © {new Date().getFullYear()} {site.legalName}
            </p>
          )}
        </div>
      </Container>
    </footer>
  );
}
