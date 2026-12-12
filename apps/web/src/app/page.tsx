import type { Metadata } from 'next';
import {
  AboutBriznex,
  Audience,
  Closing,
  Control,
  Hero,
  HomeFaq,
  Pillars,
  Showcase,
  Statement,
  Workflow,
} from '@/components/home/HomeSections';
import { site } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    title: `${site.name} | Trade operations software for import, export and B2B trade`,
    description:
      'Trade operations software for importers, exporters and B2B traders: proforma invoices, deliveries, payments, bank matching and VAT records in one workspace.',
    url: '/',
    type: 'website',
    siteName: site.name,
    locale: 'en_GB',
  },
};

/**
 * Homepage (V3 design, content alignment 2026-12-09): what Briznex is → who it is for → what it
 * covers → how it works → who sees what → who builds it → questions → early access.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Audience />
      <Statement />
      <Pillars />
      <Showcase />
      <Workflow />
      <Control />
      <AboutBriznex />
      <HomeFaq />
      <Closing />
    </>
  );
}
