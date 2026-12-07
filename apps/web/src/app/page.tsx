import type { Metadata } from 'next';
import {
  AboutBriznex,
  Approach,
  BusinessChallenges,
  EarlyAccess,
  Hero,
  HomeFaq,
  ProductDirection,
  Segments,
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

/** Approved eight-section homepage (WP-04, D53). */
export default function HomePage() {
  return (
    <>
      <Hero />
      <BusinessChallenges />
      <ProductDirection />
      <Segments />
      <Approach />
      <AboutBriznex />
      <HomeFaq />
      <EarlyAccess />
    </>
  );
}
