import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { legacyMappings, legacyRedirects } from './legacy-redirects';
import { REDIRECT_SOURCES, ROUND15_REDIRECTS, round15Redirects } from './round15-redirects';
import { AIRPORT_SHORTCUTS, SHORTCUTS, shortcutRedirects } from './shortcut-redirects';
import { sitemapPaths } from './site-routes';

const require = createRequire(import.meta.url);
const { match, compile } = require('next/dist/compiled/path-to-regexp') as {
  match: (pattern: string, options?: object) => (path: string) => false | { params: Record<string, string | string[]> };
  compile: (pattern: string, options?: object) => (params: object) => string;
};

/** Follow the rules in `next.config.ts` order (round 15 first): the first matching source wins. */
function follow(path: string): { to: string; permanent: boolean } | null {
  for (const rule of [...round15Redirects(), ...legacyRedirects(), ...shortcutRedirects()]) {
    const found = match(rule.source, { decode: decodeURIComponent })(path);
    if (!found) continue;
    const [beforeHash, hash] = rule.destination.split('#');
    const [pathPattern, query] = beforeHash.split('?');
    return { to: compile(pathPattern, { encode: encodeURIComponent })(found.params) + (query ? `?${query}` : '') + (hash ? `#${hash}` : ''), permanent: rule.permanent };
  }
  return null;
}

/** True when the path (without locale, query and fragment) is a page folder of this site. */
const isPageFolder = (path: string) => existsSync(join(process.cwd(), 'src/app/[lang]', ...path.split(/[?#]/)[0].split('/').filter(Boolean), 'page.tsx'));

/** CM-T4 and spec 2.10: the four moves. */
describe('round 15 redirects (spec 2.10, CM-T4)', () => {
  it('are permanent (308) with the exact Location, fragment included, in both locales', () => {
    for (const lang of ['en', 'ms']) {
      expect(follow(`/${lang}/help/about-this-site`)).toEqual({ to: `/${lang}/about-this-prototype`, permanent: true });
      expect(follow(`/${lang}/help/privacy`)).toEqual({ to: `/${lang}/privacy`, permanent: true });
      expect(follow(`/${lang}/help/accessibility`)).toEqual({ to: `/${lang}/accessibility`, permanent: true });
      expect(follow(`/${lang}/corporate/contact`)).toEqual({ to: `/${lang}/help/contact#corporate-office`, permanent: true });
    }
    expect(round15Redirects()).toHaveLength(4);
    expect(round15Redirects().every((rule) => rule.permanent)).toBe(true);
  });

  it('land on pages that exist, and leave every other address alone', () => {
    for (const { to } of ROUND15_REDIRECTS) expect(isPageFolder(to) || to.startsWith('/help/contact'), to).toBe(true);
    for (const path of ['/en/help', '/en/help/contact', '/en/help/baggage', '/en/privacy', '/en/accessibility', '/en/corporate', '/en/corporate/about']) expect(follow(path), path).toBeNull();
  });

  it('make no chains: no legacy or shortcut destination is a redirect source, and no source is matched by another list first', () => {
    const sources = new Set(REDIRECT_SOURCES);
    for (const mapping of legacyMappings()) expect(sources.has(mapping.to.split(/[?#]/)[0]), mapping.from).toBe(false);
    for (const { to } of SHORTCUTS) expect(sources.has(to.split(/[?#]/)[0]), to).toBe(false);
    for (const { to } of AIRPORT_SHORTCUTS) expect(to.startsWith('help') || to.startsWith('corporate')).toBe(false);
    for (const { to } of ROUND15_REDIRECTS) expect(sources.has(to.split('#')[0]), to).toBe(false);
    // Legacy and shortcut rules never match a round-15 source (whatever the order).
    for (const source of REDIRECT_SOURCES) {
      for (const rule of [...legacyRedirects(), ...shortcutRedirects()]) expect(match(rule.source)(`/en${source}`), `${rule.source} ${source}`).toBe(false);
    }
  });

  it('keeps the sources out of the sitemap', () => {
    const paths = new Set(sitemapPaths());
    for (const source of REDIRECT_SOURCES) expect(paths.has(source), source).toBe(false);
  });
});
