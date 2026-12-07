import type { Metadata } from 'next';
import { site } from '@/config/site';

/** Per-page metadata: unique title, description, canonical URL and Open Graph (WP-06 SEO foundations). */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      url: path,
      type: 'website',
      siteName: site.name,
      locale: 'en_GB',
    },
  };
}
