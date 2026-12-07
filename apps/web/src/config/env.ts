/**
 * Build-time public configuration (docs/02-technical-architecture.md, section 2.5).
 * Every value here is embedded in the static output; never read secrets in this module.
 */
export const SITE_ENVS = ['development', 'preview', 'staging', 'production'] as const;
export type SiteEnv = (typeof SITE_ENVS)[number];

export interface PublicEnv {
  siteEnv: SiteEnv;
  siteUrl: string;
  /** Search indexing is only ever allowed in production. */
  indexable: boolean;
}

export function parsePublicEnv(source: Record<string, string | undefined>): PublicEnv {
  const rawEnv = source.NEXT_PUBLIC_SITE_ENV ?? 'development';
  if (!(SITE_ENVS as readonly string[]).includes(rawEnv)) {
    throw new Error(
      `NEXT_PUBLIC_SITE_ENV must be one of ${SITE_ENVS.join(', ')}; got "${rawEnv}".`,
    );
  }
  const siteEnv = rawEnv as SiteEnv;

  const rawUrl = source.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL must be an absolute URL; got "${rawUrl}".`);
  }
  if (siteEnv === 'production' && url.origin !== 'https://briznex.com') {
    throw new Error('Production builds must use NEXT_PUBLIC_SITE_URL=https://briznex.com.');
  }

  return { siteEnv, siteUrl: url.origin, indexable: siteEnv === 'production' };
}

export const env: PublicEnv = parsePublicEnv({
  NEXT_PUBLIC_SITE_ENV: process.env.NEXT_PUBLIC_SITE_ENV,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});
