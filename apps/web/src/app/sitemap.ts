import type { MetadataRoute } from 'next';
import { env } from '@/config/env';
import { publicRoutes } from '@/config/routes';

export const dynamic = 'force-static';

/** Public pages only; development-only routes are never listed (WP-06; formal SEO in WP-08). */
export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((path) => ({ url: new URL(path, env.siteUrl).toString() }));
}
