import type { Metadata } from 'next';
import {
  AboutBriznex,
  Audience,
  Capabilities,
  Closing,
  Foundation,
  Hero,
  HomeFaq,
  Showcase,
  Statement,
  Trade,
} from '@/components/home/HomeSections';
import { site } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    title: `${site.name} | Business management software for trading businesses`,
    description:
      'Business management software in development for traders, wholesalers and distributors, starting with products and stock.',
    url: '/',
    type: 'website',
    siteName: site.name,
    locale: 'en_GB',
  },
};

/**
 * V3 homepage (approved 2026-12-08): product understanding → business relevance → capability
 * exploration → trust → early access.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Audience />
      <Statement />
      <Capabilities />
      <Showcase />
      <Trade />
      <Foundation />
      <AboutBriznex />
      <HomeFaq />
      <Closing />
    </>
  );
}
