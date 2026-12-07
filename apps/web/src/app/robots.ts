import type { MetadataRoute } from 'next';
import { env } from '@/config/env';

export const dynamic = 'force-static';

/**
 * robots.txt controls crawling, not indexing (ADR-008). Outside production, pages carry noindex
 * meta and crawling stays allowed so crawlers can see it; staging is additionally behind Access.
 */
export default function robots(): MetadataRoute.Robots {
  return env.indexable
    ? {
        rules: { userAgent: '*', allow: '/' },
        sitemap: new URL('/sitemap.xml', env.siteUrl).toString(),
      }
    : { rules: { userAgent: '*', allow: '/' } };
}
