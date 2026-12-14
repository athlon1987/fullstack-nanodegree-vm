// @vitest-environment jsdom
/**
 * Round 15 (spec 3.17, HC-NO4, HO-4): the notices page's list. Server markup only (renderToStaticMarkup,
 * so the clock has not been read and each row shows where it stood at the build).
 */
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getNotices, type Lang, type Notice } from '@/content';
import { getDictionary } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { NOTICE_FILTER_THRESHOLD, NoticesBrowser, type NoticesBrowserGroup } from './notices-browser';
import { toNoticeViews } from './notice-views.server';

const wrap = (lang: Lang, node: ReactNode) => (
  <I18nProvider lang={lang} dictionary={getDictionary(lang)}>
    {node}
  </I18nProvider>
);
const dom = (lang: Lang, node: ReactNode) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(wrap(lang, node));
  return host;
};

const travel = (): Notice[] => getNotices().filter((notice) => notice.id !== 'prototype-demo-data');

function groupsOf(notices: readonly Notice[], lang: Lang = 'en'): NoticesBrowserGroup[] {
  const views = toNoticeViews(notices, lang).map((view) => ({ ...view, stateAtBuild: 'active' as const }));
  const places = [...new Set(views.map((view) => view.airport ?? 'network'))];
  return places.map((place) => ({ place, name: place.toUpperCase(), notices: views.filter((view) => (view.airport ?? 'network') === place) }));
}

describe('the notices list (spec 3.17)', () => {
  it('groups under h2s with ids, rows as native disclosures, no filters and no live count while there are 10 or fewer', () => {
    const host = dom('en', <NoticesBrowser groups={groupsOf(travel())} />);
    expect([...host.querySelectorAll('h2')].map((heading) => heading.id)).toEqual(['notices-kul', 'notices-pen', 'notices-bki', 'notices-kch']);
    expect(host.querySelectorAll('li[data-notice-id] > article > details')).toHaveLength(travel().length);
    expect(host.querySelector('form')).toBeNull();
    expect(host.querySelector('[role="status"]')).toBeNull();
  });

  it('above 10 notices the filters come back by themselves, with a polite count', () => {
    const many: Notice[] = Array.from({ length: NOTICE_FILTER_THRESHOLD + 1 }, (_, index) => ({ ...travel()[index % travel().length], id: `copy-${index}` }));
    const host = dom('en', <NoticesBrowser groups={groupsOf(many)} />);
    expect(host.querySelector('form')).not.toBeNull();
    expect(host.querySelectorAll('[role="status"]').length).toBeGreaterThan(0);
  });

  it('keeps each date whole, gives each row at most one tag, and lists no per-row sources (they are in Sources and dates)', () => {
    for (const lang of ['en', 'ms'] as const) {
      const host = dom(lang, <NoticesBrowser groups={groupsOf(travel(), lang)} />);
      const fare = host.querySelector('li[data-notice-id="kul-klia-ekspres-fare-rise-2027"]')!;
      const dates = [...fare.querySelectorAll('.notice-when .whitespace-nowrap')].map((element) => element.textContent);
      expect(dates).toEqual(lang === 'en' ? ['1 Oct 2026', '31 Jan 2027'] : ['1 Okt 2026', '31 Jan 2027']);
      for (const row of host.querySelectorAll('li[data-notice-id]')) expect(row.querySelectorAll('[data-tag]').length).toBeLessThanOrEqual(1);
      expect(host.querySelectorAll('li[data-notice-id] details details')).toHaveLength(0);
      expect(host.textContent).not.toMatch(/\d+ sources|\d+ sumber/);
    }
  });

  it('names the severity for screen readers; the server HTML states the build-time state', () => {
    const host = dom('en', <NoticesBrowser groups={groupsOf(travel())} />);
    const pen = host.querySelector('li[data-notice-id="pen-terminal-expansion-works"]')!;
    expect(pen.querySelector('h3 .sr-only')?.textContent).toBe('Information: ');
    expect(pen.querySelector('[data-notice-state]')?.textContent).toBe('In effect now');
  });
});
