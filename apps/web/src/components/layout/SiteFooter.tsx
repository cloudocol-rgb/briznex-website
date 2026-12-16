import Link from 'next/link';
import { Lockup } from '@/components/brand/Lockup';
import { OutlineWordmark } from '@/components/marketing/OutlineWordmark';
import { footerGroups } from '@/config/navigation';
import { getSignInLink, site } from '@/config/site';
import { ThemeLink } from './ThemeLink';

const frame =
  'mx-auto w-full max-w-content px-(--gutter) md:px-(--gutter-md) lg:px-(--gutter-lg) min-[77rem]:border-x min-[77rem]:border-line';

/**
 * Global footer (V3). Unresolved details are suppressed, never shown as placeholders: the
 * copyright line needs the verified legal name (B-01) and the Legal group needs counsel-approved
 * documents (B-03).
 */
export function SiteFooter() {
  return (
    <footer className="overflow-hidden border-t border-line bg-surface">
      <div className={frame}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 pt-12 pb-10 md:grid-cols-[minmax(0,6fr)_minmax(0,3fr)_minmax(0,3fr)] lg:pt-14">
          <div className="col-span-full md:col-span-1">
            <Lockup />
            <p className="mt-3 font-medium">{site.tagline}</p>
            <p className="mt-1 max-w-[22rem] text-small text-fg-secondary">
              Trade operations management software for importers, exporters and B2B trading
              businesses.
            </p>
          </div>
          {footerGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-small font-medium text-fg-muted">{group.title}</h2>
              <ul className="mt-2">
                {group.items.map((item) => {
                  const signIn = item.href === site.signIn.href;
                  const ItemLink = signIn ? ThemeLink : Link;
                  return (
                    <li key={item.href}>
                      <ItemLink
                        href={signIn ? getSignInLink().href : item.href}
                        className="inline-flex min-h-(--control-h) items-center font-medium text-fg no-underline hover:text-fg-link hover:underline"
                      >
                        {item.label}
                      </ItemLink>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="mk-columns flex justify-center border-t border-line pt-6 pb-2"
        >
          <OutlineWordmark className="text-[clamp(4.5rem,19vw,15rem)]" />
        </div>
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1.5 border-t border-line py-5 text-small text-fg-muted">
          <p>Briznex is a product of {site.parentCompany}.</p>
          {site.legalName && (
            <p>
              © {new Date().getFullYear()} {site.legalName}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
