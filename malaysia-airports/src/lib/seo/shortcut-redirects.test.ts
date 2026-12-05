import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { airportSlugs, helpTopicSlugs } from '@/content';
import { legacyRedirects } from './legacy-redirects';
import { AIRPORT_SHORTCUTS, SHORTCUTS, shortcutRedirects } from './shortcut-redirects';

const require = createRequire(import.meta.url);
const { match, compile } = require('next/dist/compiled/path-to-regexp') as {
  match: (pattern: string, options?: object) => (path: string) => false | { params: Record<string, string | string[]> };
  compile: (pattern: string, options?: object) => (params: object) => string;
};

/** Follow the rules as `next.config.ts` lists them (legacy first): the first matching source wins. */
function follow(path: string): string | null {
  for (const rule of [...legacyRedirects(), ...shortcutRedirects()]) {
    const found = match(rule.source, { decode: decodeURIComponent })(path);
    if (!found) continue;
    const [pathPattern, query] = rule.destination.split('?');
    return compile(pathPattern, { encode: encodeURIComponent })(found.params) + (query ? `?${query}` : '');
  }
  return null;
}

/** True when the path (without locale and query) is a page of this site. */
function isPage(path: string): boolean {
  const [first, second] = path.split('?')[0].split('/').filter(Boolean);
  if (first === 'help' && second) return helpTopicSlugs().includes(second);
  if (airportSlugs().includes(first)) return !second || existsSync(join(process.cwd(), 'src/app/[lang]/[airport]', second, 'page.tsx'));
  return existsSync(join(process.cwd(), 'src/app/[lang]', ...path.split('?')[0].split('/').filter(Boolean), 'page.tsx'));
}

describe('typed-address shortcuts (round 10)', () => {
  it('lead every typed address to a page, in both languages, as a temporary redirect', () => {
    for (const lang of ['en', 'ms']) {
      for (const { from, to } of SHORTCUTS) {
        expect(follow(`/${lang}${from}`), from).toBe(`/${lang}${to}`);
        expect(isPage(to), to).toBe(true);
      }
    }
    expect(shortcutRedirects().every((rule) => rule.permanent === false)).toBe(true);
  });

  it('lead airport shortcuts to the section at that airport', () => {
    expect(follow('/en/kul/arrivals')).toBe('/en/kul/flights?dir=a');
    expect(follow('/ms/kch/car-park')).toBe('/ms/kch/parking');
    for (const { to } of AIRPORT_SHORTCUTS) expect(isPage(`/kul/${to}`), to).toBe(true);
  });

  it('never shadow a real page or a legacy rule', () => {
    for (const { from } of SHORTCUTS) expect(isPage(from), from).toBe(false);
    expect(follow('/en/klia2')).toBe('/en/kul?t=T2');
    expect(follow('/en/kul/parking')).toBeNull();
  });
});
