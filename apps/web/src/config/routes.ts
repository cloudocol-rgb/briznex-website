/** Public, indexable pages in this build (sitemap, navigation tests and link checks). */
export const publicRoutes = ['/', '/features', '/solutions', '/about', '/early-access'] as const;
export type PublicRoute = (typeof publicRoutes)[number];

/** Development-only routes (`*.preview.tsx`), never exported in production. */
export const previewRoutes = ['/design-system', '/early-access/test-form'] as const;
