import type { NextConfig } from 'next';

// ADR-001: fully static export served by Cloudflare Workers Static Assets.
// No server runtime: no middleware, rewrites, headers() or ISR. Headers and
// redirects are generated into `_headers` / `_redirects` in WP-08.
// Internal routes (`*.preview.tsx`: the design-system page and the registration test form) are
// built only for local development and internal previews. Public builds — the public staging
// preview and production — never contain them (D178).
const internalRoutes = ['development', 'preview'].includes(
  process.env.NEXT_PUBLIC_SITE_ENV ?? 'development',
);

const nextConfig: NextConfig = {
  output: 'export',
  pageExtensions: internalRoutes ? ['preview.tsx', 'tsx', 'ts'] : ['tsx', 'ts'],
  trailingSlash: false,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
