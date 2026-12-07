// WP-08A local QA audit (docs/14, docs/19). Development-only; not part of the website build.
// Usage: node qa/wp08a-audit.mjs <production-base-url> <staging-base-url> <output-dir>
// Both URLs must serve the static exports through `wrangler dev` (so `_headers` applies).
// Needs Playwright (Chromium) and axe-core 4.14.1; set PLAYWRIGHT_PATH / AXE_PATH if they are
// not resolvable from this directory. Writes results.json and readable screenshots.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? 'playwright');
const axeSource = readFileSync(
  process.env.AXE_PATH ?? require.resolve('axe-core/axe.min.js'),
  'utf8',
);
const [PROD, STG, OUT] = process.argv.slice(2);
mkdirSync(`${OUT}/screenshots`, { recursive: true });

const PAGES = ['/', '/features', '/solutions', '/about', '/early-access', '/no-such-page'];
const WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const R = { pages: {}, headers: {}, form: {}, notes: [] };

async function axe(page, include) {
  // Injected through DevTools evaluation, so the site's CSP stays active (it blocks inline tags).
  await page.evaluate(axeSource);
  return page.evaluate(
    async ({ tags, include }) => {
      const run = async (opts) => await window.axe.run(include ?? document, opts);
      const wcag = await run({ runOnly: { type: 'tag', values: tags } });
      const bp = await run({ runOnly: { type: 'tag', values: ['best-practice'] } });
      const pick = (r) =>
        r.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.length,
          target: v.nodes[0]?.target.join(' '),
        }));
      return {
        violations: pick(wcag),
        bestPractice: pick(bp),
        passes: wcag.passes.length,
        incomplete: wcag.incomplete.map((v) => v.id),
      };
    },
    { tags: TAGS, include },
  );
}

const overflow = (page) =>
  page.evaluate(
    () =>
      [...document.querySelectorAll('body *')].filter(
        (e) =>
          e.offsetParent !== null &&
          e.getBoundingClientRect().right > document.documentElement.clientWidth + 1,
      ).length,
  );

const b = await chromium.launch();

// 1. Public pages × widths: axe, overflow, CSP violations, failed requests.
for (const path of PAGES) {
  R.pages[path] = {};
  for (const width of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    const csp = [],
      failed = [],
      external = [];
    page.on('console', (m) => {
      if (/Content Security Policy|Refused to/i.test(m.text())) csp.push(m.text().slice(0, 160));
    });
    page.on('requestfailed', (r) => failed.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400 && !r.url().endsWith(path)) failed.push(`${r.status()} ${r.url()}`);
    });
    page.on('request', (r) => {
      if (!r.url().startsWith(PROD)) external.push(r.url());
    });
    const res = await page.goto(PROD + path, { waitUntil: 'networkidle' });
    const entry = { status: res.status(), overflow: await overflow(page), csp, failed, external };
    if (width === 390 || width === 1280) {
      if (width < 1024) {
        await page.click('button[aria-controls]');
        entry.menuAxe = (await axe(page)).violations;
        await page.keyboard.press('Escape');
      }
      const a = await axe(page);
      Object.assign(entry, {
        axe: a.violations,
        bestPractice: a.bestPractice,
        axePasses: a.passes,
        incomplete: a.incomplete,
      });
    }
    R.pages[path][width] = entry;
    await ctx.close();
  }
}

// 2. Readable screenshots (desktop 1280 at DPR 1, mobile 390 at DPR 2), viewport slices.
for (const [label, opts, vh] of [
  ['desktop', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }, 900],
  ['mobile', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }, 844],
]) {
  const ctx = await b.newContext(opts);
  const page = await ctx.newPage();
  for (const path of PAGES) {
    await page.goto(PROD + path, { waitUntil: 'networkidle' });
    const name = path === '/' ? 'home' : path.slice(1);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    let i = 0;
    for (let y = 0; y < height; y += vh - 80) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(120);
      await page.screenshot({
        path: `${OUT}/screenshots/${name}-${label}-${String(++i).padStart(2, '0')}.png`,
      });
      if (y + vh >= height) break;
    }
  }
  await ctx.close();
}

// 3. Response headers as served locally (wrangler dev applies _headers).
for (const path of ['/', '/features', '/no-such-page', '/_next/static/media/', '/favicon.ico']) {
  const r = await fetch(PROD + path, { redirect: 'manual' });
  R.headers[path] = Object.fromEntries(
    [
      'content-security-policy',
      'x-content-type-options',
      'referrer-policy',
      'permissions-policy',
      'x-frame-options',
      'cross-origin-opener-policy',
      'x-robots-tag',
      'cache-control',
    ].map((h) => [h, r.headers.get(h)?.slice(0, 80) ?? null]),
  );
  R.headers[path].status = r.status;
}
const asset = (await (await fetch(PROD + '/')).text()).match(
  /\/_next\/static\/chunks\/[^"]+\.js/,
)?.[0];
if (asset)
  R.headers.asset = {
    path: asset,
    cacheControl: (await fetch(PROD + asset)).headers.get('cache-control'),
  };
R.headers.underscoreHeaders = (await fetch(PROD + '/_headers')).status;

// 4. Client-side navigation under the CSP.
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const csp = [];
  page.on('console', (m) => {
    if (/Content Security Policy|Refused to/i.test(m.text())) csp.push(m.text().slice(0, 160));
  });
  await page.goto(PROD + '/', { waitUntil: 'networkidle' });
  for (const href of ['/features', '/solutions', '/about', '/early-access', '/']) {
    await page.click(`header a[href="${href}"]`);
    await page.waitForURL(`**${href === '/' ? '/' : href}`);
  }
  await page.goto(PROD + '/early-access', { waitUntil: 'networkidle' });
  const summary = page.locator('#faq summary').first();
  await summary.click();
  R.clientNavigation = {
    csp,
    faqOpen: await page.evaluate(() => document.querySelector('#faq details').open),
  };
  await ctx.close();
}

// 5. Isolated test form (staging export, staging CSP): axe in each state.
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 } });
  const page = await ctx.newPage();
  const csp = [];
  page.on('console', (m) => {
    if (/Content Security Policy|Refused to/i.test(m.text())) csp.push(m.text().slice(0, 160));
  });
  const T = `${STG}/early-access/test-form`;
  const fill = async () => {
    await page.fill('#ea-full-name', 'Alex Example');
    await page.fill('#ea-email', 'alex.example@gmail.com');
    await page.fill('#ea-business-name', 'Example Traders');
    await page.selectOption('#ea-business-type', { index: 2 });
    await page.check('#ea-privacy');
  };
  const state = async (name) => {
    const a = await axe(page);
    R.form[name] = {
      axe: a.violations,
      bestPractice: a.bestPractice,
      focus: await page.evaluate(
        () =>
          document.activeElement?.id ||
          document.activeElement?.getAttribute('role') ||
          document.activeElement?.tagName,
      ),
    };
  };
  await page.goto(T, { waitUntil: 'networkidle' });
  await state('default');
  await page.click('button[type=submit]');
  await page.waitForTimeout(200);
  await state('errors');
  await page.goto(T, { waitUntil: 'networkidle' });
  await fill();
  await page.evaluate(() => {
    document.querySelector('form details').open = true;
  });
  await page.fill('#ea-phone', '98');
  await page.click('button[type=submit]');
  await page.waitForTimeout(200);
  await state('optional-field-error');
  await page.goto(T, { waitUntil: 'networkidle' });
  await fill();
  await page.click('button[type=submit]');
  await page.waitForTimeout(100);
  await state('submitting');
  await page.waitForTimeout(1500);
  await state('success');
  for (const outcome of ['failure', 'network']) {
    await page.goto(T, { waitUntil: 'networkidle' });
    await page.selectOption('#sim-outcome', outcome);
    await fill();
    await page.click('button[type=submit]');
    await page.waitForTimeout(1500);
    await state(outcome);
  }
  R.form.csp = csp;
  R.form.robots = (await (await fetch(T)).headers.get('x-robots-tag')) ?? null;
  await ctx.close();
}

await b.close();
writeFileSync(`${OUT}/results.json`, JSON.stringify(R, null, 1));
console.log(`wp08a-audit: results written to ${OUT}/results.json`);
