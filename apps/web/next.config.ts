import type { NextConfig } from 'next';

// ADR-001: fully static export served by Cloudflare Workers Static Assets.
// No server runtime: no middleware, rewrites, headers() or ISR. Headers and
// redirects are generated into `_headers` / `_redirects` in WP-08.
const isProduction = process.env.NEXT_PUBLIC_SITE_ENV === 'production';

const nextConfig: NextConfig = {
  output: 'export',
  // `*.preview.tsx` routes (the internal design-system page) exist only outside production,
  // so they are never part of the production export.
  pageExtensions: isProduction ? ['tsx', 'ts'] : ['preview.tsx', 'tsx', 'ts'],
  trailingSlash: false,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
