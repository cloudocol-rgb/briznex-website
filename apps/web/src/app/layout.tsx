import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SkipLink } from '@/components/layout/SkipLink';
import { env } from '@/config/env';
import { site } from '@/config/site';
import '@/styles/globals.css';

// Inter v4.1 variable (SIL OFL 1.1, see src/fonts/LICENSE-Inter.txt), self-hosted: no third-party requests.
const inter = localFont({
  src: '../fonts/InterVariable-latin.woff2',
  variable: '--font-inter',
  display: 'swap',
  weight: '100 900',
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: `${site.name} | Trade operations software for import, export and B2B trade`,
    template: `%s | ${site.name}`,
  },
  description:
    'Trade operations software for importers, exporters and B2B traders: proforma invoices, deliveries, payments, bank matching and VAT records in one workspace.',
  // Indexing is allowed in production only (ADR-008); every other environment is noindex.
  robots: env.indexable ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: 'website', siteName: site.name, locale: 'en_GB' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={inter.variable} suppressHydrationWarning>
      <body>
        <SkipLink />
        <SiteHeader />
        {/* tabIndex lets the skip link move focus here; main itself is not interactive. */}
        <main id="main" tabIndex={-1} className="focus-visible:outline-none">
          {children}
        </main>
        <SiteFooter />
        <Script src="/theme-init.js" strategy="beforeInteractive" />
      </body>
    </html>
  );
}
