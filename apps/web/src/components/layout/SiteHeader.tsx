import { Lockup } from '@/components/brand/Lockup';
import { mainNav } from '@/config/navigation';
import { registration } from '@/config/registration';
import { getSignInLink } from '@/config/site';
import { HeaderShell } from './HeaderShell';

/** Global header: 60 px mobile / 72 px desktop, sticky with a hairline (WP-03, D83). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line-subtle bg-surface">
      <HeaderShell
        brand={<Lockup />}
        items={mainNav}
        signIn={getSignInLink()}
        cta={{
          label: registration.ctaLabel,
          compactLabel: registration.compactLabel,
          href: registration.href,
        }}
      />
    </header>
  );
}
