import { expect, test } from '@playwright/test';

/**
 * Round 15, stream S0 (spec 2.10, CM-T4, SU-T6): the four moved pages and the sitemap built from
 * the site tree. Owned by S0 (CM-T4 is a completeness check; integration may fold it into
 * `round15-completeness.spec.ts`). It replaces two old assertions that visited
 * `/{lang}/corporate/contact` as a page (`corporate.spec.ts:31`, `round14-type.spec.ts:341`):
 * that address now answers one 308 to the one contact page. "The landing page shows the target in
 * view" (the `#corporate-office` id) is stream C's (C1) and is checked from integration.
 */
const MOVES = [
  { from: '/help/about-this-site', to: '/about-this-prototype' },
  { from: '/help/privacy', to: '/privacy' },
  { from: '/help/accessibility', to: '/accessibility' },
  { from: '/corporate/contact', to: '/help/contact#corporate-office' },
] as const;

test.describe('round 15 redirects (CM-T4)', () => {
  test('each move answers one 308 with the exact Location, fragment included, and lands on a page that answers 200', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'HTTP only: one project is enough');
    for (const lang of ['en', 'ms']) {
      for (const { from, to } of MOVES) {
        const response = await request.get(`/${lang}${from}`, { maxRedirects: 0 });
        expect(response.status(), `${lang}${from}`).toBe(308);
        expect(response.headers()['location']).toMatch(new RegExp(`/${lang}${to.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
        const landing = await request.get(`/${lang}${to.split('#')[0]}`, { maxRedirects: 0 });
        expect(landing.status(), `${lang}${to}`).toBe(200);
      }
    }
  });

  test('a moved help topic keeps its query string and is never in the sitemap', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'HTTP only: one project is enough');
    const response = await request.get('/en/help/privacy?from=old', { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()['location']).toMatch(/\/en\/privacy\?from=old$/);
    const sitemap = await (await request.get('/sitemap.xml')).text();
    for (const { from } of MOVES) for (const lang of ['en', 'ms']) expect(sitemap, `${lang}${from}`).not.toContain(`/${lang}${from}</loc>`);
    // The sitemap follows the site tree (spec 2.5, 2.10): not-offered pages and the one-airport picker are out.
    for (const path of ['/en/pen/transit', '/en/lgk/transit', '/en/szb/transit', '/en/shop-dine']) expect(sitemap, path).not.toContain(`${path}</loc>`);
    for (const path of ['/en/kch/transit', '/en/bki/transit', '/en/kul/shop-dine', '/en/map']) expect(sitemap, path).toContain(`${path}</loc>`);
  });
});
