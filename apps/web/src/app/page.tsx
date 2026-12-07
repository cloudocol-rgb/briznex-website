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

export const metadata: Metadata = {
  alternates: { canonical: '/' },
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
