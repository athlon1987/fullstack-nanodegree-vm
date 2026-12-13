// @vitest-environment jsdom
/**
 * Round 14 (spec 3, A-T2, A-T3, A-T7, A-T8, A-T10, A-T11): the alert strip's markup, its words for
 * the period, the client leaf that swaps in the ended line at the same height, the home strip's
 * de-duplication and the notices page's inputs.
 */
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getNotices, lt, type Lang, type Notice } from '@/content';
import { getDictionary } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { pickHeadlineNotice } from '@/components/airport/notice-utils';
import { toNoticeViews } from '@/components/airport/notice-views.server';
import { NoticeList } from '@/components/airport/notice-list';
import { alertPeriod, alertWhen, noticesPageInputs, stripPlan, toStripView } from './alert-data.server';
import { AlertStrip, AlertStripView, GlobalAlertStrip } from './alert-strip';
import { AlertTimeState } from './alert-time-state';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const wrap = (lang: Lang, node: ReactNode) => (
  <I18nProvider lang={lang} dictionary={getDictionary(lang)}>
    {node}
  </I18nProvider>
);
const html = (lang: Lang, node: ReactNode) => renderToStaticMarkup(wrap(lang, node));
const dom = (markup: string) => {
  const host = document.createElement('div');
  host.innerHTML = markup;
  return host;
};

function critical(id: string, extra: Partial<Notice> = {}): Notice {
  return {
    id,
    severity: 'critical',
    title: lt('Terminal 1 closed', 'Terminal 1 ditutup'),
    body: lt('Body', 'Isi'),
    stripText: lt('Terminal 1 is closed; use Terminal 2.', 'Terminal 1 ditutup; gunakan Terminal 2.'),
    updatedAt: '2026-12-08T08:00:00+08:00',
    provenance: 'official',
    sources: ['prototype-method'],
    ...extra,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('AlertStrip (the root layout strip)', () => {
  it('renders the demonstration as a labelled region: no severity word, the phone line and the full line, the Demo tag, Details (HO-6)', () => {
    for (const [lang, label, word, short, example, details] of [
      ['en', 'Critical alerts', 'Alert', 'Critical alerts show here.', 'Example only: a critical disruption would be announced here.', 'Details: Example of a critical alert'],
      ['ms', 'Amaran kritikal', 'Amaran', 'Amaran kritikal di sini.', 'Contoh sahaja: gangguan kritikal akan diumumkan di sini.', 'Butiran: Contoh amaran kritikal'],
    ] as const) {
      const host = dom(html(lang, <AlertStrip lang={lang} />));
      const strip = host.querySelector('section[data-alert-strip]');
      expect(strip?.getAttribute('aria-label')).toBe(label);
      // Round 15 (spec HO-6, D-1): the default mode shows it on the home and notices pages only.
      expect(strip?.getAttribute('data-alert-pages')).toBe('home');
      const line = strip?.querySelector('p');
      // No severity word for the demonstration: the line starts with its words.
      expect(line?.querySelector('.text-critical-fg.font-semibold:not(a)')).toBeNull();
      expect(line?.textContent?.trimStart().startsWith(short)).toBe(true);
      expect(line?.querySelector('span')?.textContent).not.toBe(word);
      // Below 48 rem the phone line, from 48 rem the full example text: both in the HTML, CSS picks one.
      expect(line?.querySelector('.md\\:hidden')?.textContent).toBe(short);
      expect(line?.querySelector('.max-md\\:hidden')?.textContent).toBe(example);
      const text = strip?.textContent ?? '';
      expect(text.indexOf(example)).toBeLessThan(text.indexOf('Demo'));
      expect(strip?.querySelector('[data-provenance="demo"]')?.textContent).toBe('Demo');
      const link = strip?.querySelector('a');
      expect(link?.getAttribute('href')).toBe(`/${lang}/notices#demo-critical-alert`);
      expect(link?.getAttribute('aria-label')).toBe(details);
      // One alert: no "+n more"; no scope for a network alert; no period (no dates); no client leaf.
      expect(strip?.querySelectorAll('a')).toHaveLength(1);
      expect(strip?.querySelector('[data-alert-time-state]')).toBeNull();
    }
  });

  it('with MA_DEMO_ALERT=on the demonstration is a strip for every page (round 14)', async () => {
    vi.stubEnv('MA_DEMO_ALERT', 'on');
    vi.resetModules();
    const fresh = await import('./alert-strip');
    const { I18nProvider: Provider } = await import('@/lib/i18n/client');
    const strip = dom(
      renderToStaticMarkup(
        <Provider lang="en" dictionary={getDictionary('en')}>
          <fresh.AlertStrip lang="en" />
        </Provider>,
      ),
    ).querySelector('[data-alert-strip]');
    expect(strip?.getAttribute('data-alert-pages')).toBe('all');
    expect(strip?.textContent).toContain('Critical alerts show here.');
  });

  it('has no live region, alert or status role, on itself or inside (A-T2), and no heading (spec 3.6)', () => {
    const strip = dom(html('en', <AlertStrip lang="en" />)).querySelector('[data-alert-strip]')!;
    for (const element of [strip, ...strip.querySelectorAll('*')]) {
      expect(['alert', 'status']).not.toContain(element.getAttribute('role'));
      expect(element.hasAttribute('aria-live')).toBe(false);
    }
    expect(strip.querySelector('h1, h2, h3, h4, h5, h6')).toBeNull();
  });

  it('never clamps or cuts the text (A-T6)', () => {
    const markup = html('en', <AlertStrip lang="en" />);
    expect(markup).not.toMatch(/line-clamp|clamp-\d|truncate|text-ellipsis|overflow-hidden/);
  });

  it('renders nothing with MA_DEMO_ALERT=off and no real critical notice (A-T3)', async () => {
    vi.stubEnv('MA_DEMO_ALERT', 'off');
    vi.resetModules();
    const fresh = await import('./alert-strip');
    const { I18nProvider: Provider } = await import('@/lib/i18n/client');
    const markup = renderToStaticMarkup(
      <Provider lang="en" dictionary={getDictionary('en')}>
        <fresh.AlertStrip lang="en" />
        <fresh.GlobalAlertStrip />
      </Provider>,
    );
    expect(markup).toBe('');
  });

  it('the global 404 has no strip in the default mode: it is neither the home nor the notices page (HO-T7)', () => {
    expect(renderToStaticMarkup(<GlobalAlertStrip />)).toBe('');
  });

  it('with MA_DEMO_ALERT=on the global 404 strip speaks both languages, each Details to its own notices page', async () => {
    vi.stubEnv('MA_DEMO_ALERT', 'on');
    vi.resetModules();
    const fresh = await import('./alert-strip');
    const strip = dom(renderToStaticMarkup(<fresh.GlobalAlertStrip />)).querySelector('section[data-alert-strip]')!;
    expect(strip.getAttribute('aria-label')).toBe('Critical alerts · Amaran kritikal');
    expect(strip.textContent).toContain('Example only: a critical disruption would be announced here.');
    const malay = strip.querySelector('[lang="ms"]');
    expect(malay?.textContent).toContain('Contoh sahaja: gangguan kritikal akan diumumkan di sini.');
    expect([...strip.querySelectorAll('a')].map((link) => link.getAttribute('href'))).toEqual(['/en/notices#demo-critical-alert', '/ms/notices#demo-critical-alert']);
  });
});

describe('the strip line for a real alert', () => {
  it('names an airport or terminal scope, the period in words with the zone once, and "+n more"', () => {
    const view = toStripView(
      [critical('t1', { airport: 'kul', terminal: 'T1', validFrom: '2026-12-13T06:00:00+08:00', validTo: '2026-12-13T18:00:00+08:00' }), critical('other')],
      'en',
    )!;
    expect(view).toMatchObject({ scope: 'KLIA Terminal 1', more: 1, href: '/notices#t1', demo: false, validTo: Date.parse('2026-12-13T18:00:00+08:00') });
    expect(view.period).toBe('From Sun 13 Dec, 06:00 until 18:00 (Malaysia time)');
    expect(view.ended).toBe('Ended Sun 13 Dec, 18:00. See notices.');
    const strip = dom(html('en', <AlertStripView lang="en" alert={view} />)).querySelector('[data-alert-strip]')!;
    expect(strip.textContent).toContain('KLIA Terminal 1:');
    // Both lines are there (the ended one hidden), each with Details and "+1 more".
    const links = [...strip.querySelectorAll('a')].map((link) => `${link.getAttribute('href')} ${link.textContent}`);
    expect(links).toEqual(['/en/notices#t1 Details', '/en/notices +1 more', '/en/notices#t1 Details', '/en/notices +1 more']);
    expect(strip.querySelector('a[href="/en/notices"]')?.getAttribute('aria-label')).toBe('+1 more critical alert');
    // The ended line replaces the words and the period; the scope, the links and the height stay.
    const [active, ended] = [...strip.querySelector('[data-alert-time-state]')!.children];
    expect(active.textContent).toContain('Terminal 1 is closed; use Terminal 2. · From Sun 13 Dec, 06:00 until 18:00 (Malaysia time)');
    expect(ended.textContent).toContain('KLIA Terminal 1: Ended Sun 13 Dec, 18:00. See notices.');
    expect(ended.textContent).not.toContain('From Sun');
  });

  it('says the period in fixed words in both languages (spec 3.2)', () => {
    expect(alertWhen('2026-12-13T06:00:00+08:00', 'en')).toBe('Sun 13 Dec, 06:00');
    expect(alertWhen('2026-12-13T06:00:00+08:00', 'ms')).toBe('Ahd 13 Dis, 06:00');
    expect(alertPeriod({ validFrom: '2026-12-13T06:00:00+08:00' }, 'en')).toBe('From Sun 13 Dec, 06:00 (Malaysia time)');
    expect(alertPeriod({ validFrom: '2026-12-13T06:00:00+08:00' }, 'ms')).toBe('Dari Ahd 13 Dis, 06:00 (waktu Malaysia)');
    expect(alertPeriod({ validTo: '2026-12-13T18:00:00+08:00' }, 'ms')).toBe('Hingga Ahd 13 Dis, 18:00 (waktu Malaysia)');
    expect(alertPeriod({ validFrom: '2026-12-13T06:00:00+08:00', validTo: '2026-12-14T06:00:00+08:00' }, 'en')).toBe('From Sun 13 Dec, 06:00 until Mon 14 Dec, 06:00 (Malaysia time)');
    // The instant is read in Malaysia time whatever offset it was written with.
    expect(alertWhen('2026-12-12T22:30:00Z', 'en')).toBe('Sun 13 Dec, 06:30');
    expect(alertPeriod({}, 'en')).toBeUndefined();
  });

  it('a network alert names no scope (spec 3.4)', () => {
    expect(toStripView([critical('net')], 'en')?.scope).toBeUndefined();
    expect(toStripView([], 'en')).toBeUndefined();
  });
});

describe('AlertTimeState (A-T7)', () => {
  const VALID_TO = Date.parse('2026-12-13T18:00:00+08:00');
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.useRealTimers();
  });

  const mount = async (now: string) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse(now));
    await act(async () => root.render(<AlertTimeState validTo={VALID_TO} active={<p>Terminal 1 is closed</p>} ended={<p>Ended 18:00. See notices.</p>} />));
    const cell = host.querySelector('[data-alert-time-state]')!;
    const [active, ended] = [...cell.children] as HTMLElement[];
    return { cell, active, ended };
  };

  it('shows the alert while it is in force; the ended line waits hidden in the same grid cell', async () => {
    const { cell, active, ended } = await mount('2026-12-13T17:59:00+08:00');
    expect(cell.getAttribute('data-alert-time-state')).toBe('active');
    expect(cell.className).toContain('grid');
    for (const layer of [active, ended]) expect(layer.className).toContain('[grid-area:1/1]');
    expect(active.className).not.toContain('invisible');
    expect(active.hasAttribute('aria-hidden')).toBe(false);
    expect(ended.className).toContain('invisible');
    expect(ended.getAttribute('aria-hidden')).toBe('true');
  });

  it('once validTo has passed, the text becomes "Ended …"; both lines stay in the DOM, the inactive one hidden', async () => {
    const { cell, active, ended } = await mount('2026-12-13T18:01:00+08:00');
    expect(cell.getAttribute('data-alert-time-state')).toBe('ended');
    expect(cell.textContent).toContain('Terminal 1 is closed');
    expect(cell.textContent).toContain('Ended 18:00. See notices.');
    expect(active.className).toContain('invisible');
    expect(active.getAttribute('aria-hidden')).toBe('true');
    expect(ended.className).not.toContain('invisible');
    expect(ended.hasAttribute('aria-hidden')).toBe(false);
  });

  it('server HTML (no clock yet) shows the alert line', () => {
    const markup = renderToStaticMarkup(<AlertTimeState validTo={VALID_TO} active={<p>A</p>} ended={<p>E</p>} />);
    const cell = dom(markup).querySelector('[data-alert-time-state]')!;
    expect(cell.getAttribute('data-alert-time-state')).toBe('active');
    expect((cell.children[1] as HTMLElement).getAttribute('aria-hidden')).toBe('true');
  });
});

describe('the home hero strip skips the alert the strip shows (A-T10)', () => {
  it('returns another notice, or none, when the headline would be the strip alert', () => {
    const views = toNoticeViews([critical('in-strip'), critical('second', { updatedAt: '2026-12-08T07:00:00+08:00' })], 'en', 'compact');
    expect(pickHeadlineNotice(views, null)?.id).toBe('in-strip');
    expect(pickHeadlineNotice(views, null, undefined, 'in-strip')?.id).toBe('second');
    expect(pickHeadlineNotice(views.slice(0, 1), null, undefined, 'in-strip')).toBeUndefined();
  });
});

describe('the notices page (A-T4, A-T11)', () => {
  it('a critical notice renders open in the server HTML, with "Alert", "Updated" and the target ring', () => {
    const views = toNoticeViews([critical('closure', { airport: 'kul', terminal: 'T1' })], 'en');
    const host = dom(html('en', <NoticeList notices={views} show="all" headingLevel={2} emptyText="None" compact periodInSummary />));
    const item = host.querySelector('li#closure')!;
    expect(item.querySelector('details')?.hasAttribute('open')).toBe(true);
    expect(item.textContent).toContain('Alert');
    expect(item.textContent).toContain('Updated 8 Dec, 08:00');
    expect(item.className).toMatch(/target:ring-2/);
    expect(item.className).toContain('scroll-mt-[calc(var(--spacing-sticky)+1rem)]');
  });

  it('a demonstration notice shows its Demo tag on the closed line; other severities stay closed', () => {
    const views = toNoticeViews(getNotices().filter((item) => item.id === 'prototype-demo-data'), 'en');
    const item = dom(html('en', <NoticeList notices={views} show="all" emptyText="None" compact periodInSummary />)).querySelector('li#prototype-demo-data')!;
    expect(item.querySelector('details')?.hasAttribute('open')).toBe(false);
    expect(item.querySelector('summary [data-provenance="demo"]')).not.toBeNull();
  });

  it('the list, status card and filters get the same notices with the demonstration alert on or off; only the example panel differs', async () => {
    const on = noticesPageInputs('en');
    expect(on.example?.id).toBe('demo-critical-alert');
    expect(on.notices.some((item) => item.id === 'demo-critical-alert')).toBe(false);

    vi.stubEnv('MA_DEMO_ALERT', 'off');
    vi.resetModules();
    const off = (await import('./alert-data.server')).noticesPageInputs('en');
    expect(off.example).toBeUndefined();
    expect(off.notices).toEqual(on.notices);
    const severities = (list: typeof on.notices) => list.map((item) => item.severity).sort();
    expect(severities(off.notices)).toEqual(severities(on.notices));
  });
});

describe('where the strip shows (HO-T7, spec HO-6, D-1)', () => {
  const real = critical('t1-closed');

  it('MA_DEMO_ALERT unset or home: the demonstration on the home and notices pages only', () => {
    for (const mode of [undefined, 'home'] as const) {
      const plan = stripPlan({ mode, real: [] });
      expect(plan?.pages).toBe('home');
      expect(plan?.alerts.map((alert) => alert.id)).toEqual(['demo-critical-alert']);
    }
  });

  it('on: the demonstration on every page; off: no strip at all', () => {
    expect(stripPlan({ mode: 'on', real: [] })).toMatchObject({ pages: 'all', alerts: [{ id: 'demo-critical-alert' }] });
    expect(stripPlan({ mode: 'off', real: [] })).toBeUndefined();
  });

  it('a real critical alert shows on every page in every mode, first, and is never shortened', () => {
    for (const mode of ['home', 'on', 'off'] as const) {
      const plan = stripPlan({ mode, real: [real] })!;
      expect(plan.pages, mode).toBe('all');
      expect(plan.alerts[0].id, mode).toBe('t1-closed');
      const view = toStripView(plan.alerts, 'en')!;
      expect(view.shortText, mode).toBeUndefined();
      expect(view.text).toBe('Terminal 1 is closed; use Terminal 2.');
    }
    // With `on` the demonstration joins it behind "+1 more" (round 14); with `home` it steps aside.
    expect(stripPlan({ mode: 'on', real: [real] })!.alerts.map((alert) => alert.id)).toEqual(['t1-closed', 'demo-critical-alert']);
    expect(stripPlan({ mode: 'home', real: [real] })!.alerts.map((alert) => alert.id)).toEqual(['t1-closed']);
  });

  it('a real alert renders as a strip for every page with its severity word and full text at every width', () => {
    const strip = dom(html('en', <AlertStripView lang="en" alert={toStripView([real], 'en')!} />)).querySelector('[data-alert-strip]')!;
    expect(strip.getAttribute('data-alert-pages')).toBe('all');
    expect(strip.textContent?.trimStart().startsWith('Alert')).toBe(true);
    expect(strip.querySelector('.md\\:hidden, .max-md\\:hidden')).toBeNull();
  });

  it('the short line exists only on the demonstration, at most 32 characters, in both languages', () => {
    const demo = toStripView(stripPlan({ mode: 'home', real: [] })!.alerts, 'ms')!;
    expect(demo.shortText).toBe('Amaran kritikal di sini.');
    expect(toStripView(stripPlan({ mode: 'home', real: [] })!.alerts, 'en')!.shortText).toBe('Critical alerts show here.');
  });
});
