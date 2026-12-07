import type { Metadata } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { env } from '@/config/env';
import { site } from '@/config/site';
import '@/styles/globals.css';

// Inter v4.1 variable (SIL OFL 1.1, see src/fonts/LICENSE-Inter.txt), self-hosted: no third-party requests.
const inter = localFont({
  src: '../fonts/InterVariable.woff2',
  variable: '--font-inter',
  display: 'swap',
  weight: '100 900',
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: `${site.name} | Business management software for trading businesses`,
    template: `%s | ${site.name}`,
  },
  description:
    'Business management software in development for traders, wholesalers and distributors, starting with products and stock. Get early access.',
  // Indexing is allowed in production only (ADR-008); every other environment is noindex.
  robots: env.indexable ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
