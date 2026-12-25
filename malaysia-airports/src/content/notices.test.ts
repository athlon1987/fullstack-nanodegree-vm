import { afterEach, describe, expect, it, vi } from 'vitest';
import { NoticeSchema, STRIP_TEXT_MAX, STRIP_TEXT_SHORT_MAX, type Notice } from './types';
import { lt } from './values';
import { DEMO_ALERTS, DEMO_ALERT_MODE, NETWORK_NOTICES, SHOW_DEMO_ALERT, demoAlertMode, sortNotices, stripAlerts } from './notices';
import { getNotices, validateAllContent } from './index';

/**
 * Round 14 (spec 3.1 to 3.3, A-T8): which notices reach the alert strip, the schema rules for a
 * critical notice, and the demonstration alert that nothing but the strip and the notices page's
 * example panel can see.
 */

const BUILD = Date.parse('2026-12-08T09:00:00+08:00');

function notice(id: string, extra: Partial<Notice> = {}): Notice {
  return {
    id,
    severity: 'critical',
    title: lt(`Title ${id}`, `Tajuk ${id}`),
    body: lt(`Body ${id}`, `Isi ${id}`),
    stripText: lt(`Strip ${id}`, `Jalur ${id}`),
    updatedAt: '2026-12-08T08:00:00+08:00',
    provenance: 'official',
    sources: ['prototype-method'],
    ...extra,
  };
}

describe('stripAlerts', () => {
  it('keeps only critical notices', () => {
    const list = [notice('a'), notice('b', { severity: 'warning' }), notice('c', { severity: 'advisory' }), notice('d', { severity: 'info' })];
    expect(stripAlerts(list, BUILD).map((item) => item.id)).toEqual(['a']);
  });

  it('drops a critical notice that ended before the build and keeps one ending later or never', () => {
    const list = [
      notice('ended', { validTo: '2026-12-08T08:59:00+08:00' }),
      notice('ends-later', { validTo: '2026-12-08T18:00:00+08:00' }),
      notice('open-ended'),
    ];
    expect(stripAlerts(list, BUILD).map((item) => item.id).sort()).toEqual(['ends-later', 'open-ended']);
  });

  it('keeps a critical notice whatever its start: tomorrow, next week (Revised 3.2: no 24 h horizon)', () => {
    const list = [
      notice('tomorrow', { validFrom: '2026-12-09T06:00:00+08:00', validTo: '2026-12-09T18:00:00+08:00' }),
      notice('next-week', { validFrom: '2026-12-15T06:00:00+08:00' }),
    ];
    expect(stripAlerts(list, BUILD)).toHaveLength(2);
  });

  it('keeps every critical notice when the build time is unknown (NaN), as liveAtBuild does', () => {
    const list = [notice('ended', { validTo: '2020-01-01T00:00:00+08:00' }), notice('open')];
    expect(stripAlerts(list, Number.NaN).map((item) => item.id).sort()).toEqual(['ended', 'open']);
  });

  it('orders by the most recent updatedAt, then as sortNotices does; a notice without one (the demo) comes last', () => {
    const list = [
      notice('older', { updatedAt: '2026-12-08T07:00:00+08:00' }),
      notice('demo', { updatedAt: undefined, provenance: 'demo' }),
      notice('newest', { updatedAt: '2026-12-08T08:30:00+08:00' }),
      // Same updatedAt as `older`: sortNotices decides (soonest start first).
      notice('older-tie-late', { updatedAt: '2026-12-08T07:00:00+08:00', validFrom: '2026-12-10T00:00:00+08:00' }),
      notice('older-tie-early', { updatedAt: '2026-12-08T07:00:00+08:00', validFrom: '2026-12-09T00:00:00+08:00' }),
    ];
    expect(stripAlerts(list, BUILD).map((item) => item.id)).toEqual(['newest', 'older', 'older-tie-early', 'older-tie-late', 'demo']);
    // The tie-break really is sortNotices' order.
    const ties = list.filter((item) => item.updatedAt === '2026-12-08T07:00:00+08:00');
    expect(sortNotices(ties).map((item) => item.id)).toEqual(['older', 'older-tie-early', 'older-tie-late']);
  });

  it('takes network, airport and terminal notices alike', () => {
    const list = [notice('network'), notice('airport', { airport: 'pen' }), notice('terminal', { airport: 'kul', terminal: 'T1' })];
    expect(stripAlerts(list, BUILD)).toHaveLength(3);
  });

  it('returns a new array and leaves the input alone', () => {
    const list = [notice('b', { updatedAt: '2026-12-08T07:00:00+08:00' }), notice('a')];
    const before = list.map((item) => item.id);
    const result = stripAlerts(list, BUILD);
    expect(result).not.toBe(list);
    expect(list.map((item) => item.id)).toEqual(before);
  });
});

describe('NoticeSchema: a critical notice (spec 3.2)', () => {
  const issues = (value: Notice) => {
    const result = NoticeSchema.safeParse(value);
    return result.success ? [] : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  };

  it('accepts a complete critical notice', () => {
    expect(issues(notice('ok'))).toEqual([]);
  });

  it('rejects a critical notice without stripText, or without its Malay line', () => {
    expect(issues(notice('none', { stripText: undefined }))).toEqual(expect.arrayContaining([expect.stringMatching(/^stripText\.en: /), expect.stringMatching(/^stripText\.ms: /)]));
    expect(issues(notice('en-only', { stripText: { en: 'Terminal 1 closed' } }))).toEqual([expect.stringMatching(/^stripText\.ms: .*stripText\.ms/)]);
  });

  it(`rejects a strip line over ${STRIP_TEXT_MAX} characters in either language, and accepts exactly ${STRIP_TEXT_MAX}`, () => {
    const exact = 'x'.repeat(STRIP_TEXT_MAX);
    expect(issues(notice('exact', { stripText: lt(exact, exact) }))).toEqual([]);
    expect(issues(notice('long-en', { stripText: lt(`${exact}y`, exact) }))).toEqual([`stripText.en: stripText.en is ${STRIP_TEXT_MAX + 1} characters; at most ${STRIP_TEXT_MAX}`]);
    expect(issues(notice('long-ms', { stripText: lt(exact, `${exact}y`) }))).toEqual([`stripText.ms: stripText.ms is ${STRIP_TEXT_MAX + 1} characters; at most ${STRIP_TEXT_MAX}`]);
  });

  it(`round 15 (HO-6): only a demonstration may have a phone line (stripTextShort), at most ${STRIP_TEXT_SHORT_MAX} characters`, () => {
    const short = lt('Critical alerts show here.', 'Amaran kritikal di sini.');
    expect(issues(notice('demo-short', { provenance: 'demo', updatedAt: undefined, stripTextShort: short }))).toEqual([]);
    expect(issues(notice('real-short', { stripTextShort: short }))).toEqual([expect.stringMatching(/^stripTextShort: Only a demonstration/)]);
    const long = 'x'.repeat(STRIP_TEXT_SHORT_MAX + 1);
    expect(issues(notice('demo-long', { provenance: 'demo', updatedAt: undefined, stripTextShort: lt(long, 'ok') }))).toEqual([`stripTextShort.en: stripTextShort.en is ${STRIP_TEXT_SHORT_MAX + 1} characters; at most ${STRIP_TEXT_SHORT_MAX}`]);
  });

  it('needs updatedAt unless the notice is a demonstration', () => {
    expect(issues(notice('real', { updatedAt: undefined }))).toEqual([expect.stringMatching(/^updatedAt: /)]);
    expect(issues(notice('demo', { updatedAt: undefined, provenance: 'demo' }))).toEqual([]);
  });

  it('needs at least one source (as every notice does)', () => {
    expect(issues(notice('no-source', { sources: [] }))).toEqual([expect.stringMatching(/^sources: /)]);
  });

  it('asks nothing new of a notice that is not critical', () => {
    expect(issues(notice('warning', { severity: 'warning', stripText: undefined, updatedAt: undefined }))).toEqual([]);
  });

  it('every real notice in the content passes, and so does the demonstration alert', () => {
    expect(validateAllContent()).toEqual([]);
    for (const item of [...getNotices(), ...DEMO_ALERTS]) expect(issues(item), item.id).toEqual([]);
  });
});

describe('the demonstration alert (spec 3.3, decision D-1)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('round 16: the mode is off by default; home and on as written; anything else is off', () => {
    // The test run sets MA_DEMO_ALERT=home (vitest.config.ts), so the module's mode is home here.
    expect(DEMO_ALERT_MODE).toBe('home');
    expect([undefined, '', 'home', 'on', 'off', 'yes', 'ON'].map(demoAlertMode)).toEqual(['off', 'off', 'home', 'on', 'off', 'off', 'off']);
  });

  it('is on by default: one critical demo notice, "Example only" first in both languages, no dates, and its phone line', () => {
    expect(SHOW_DEMO_ALERT).toBe(true);
    expect(DEMO_ALERTS[0].stripTextShort).toEqual({ en: 'Critical alerts show here.', ms: 'Amaran kritikal di sini.' });
    expect(DEMO_ALERTS).toHaveLength(1);
    const [alert] = DEMO_ALERTS;
    expect(alert).toMatchObject({ id: 'demo-critical-alert', severity: 'critical', provenance: 'demo', sources: ['prototype-method'] });
    expect(alert.stripText?.en).toMatch(/^Example only: /);
    expect(alert.stripText?.ms).toMatch(/^Contoh sahaja: /);
    expect(alert.title).toEqual({ en: 'Example of a critical alert', ms: 'Contoh amaran kritikal' });
    expect(alert.validFrom ?? alert.validTo).toBeUndefined();
  });

  it('is not reachable from getNotices() or NETWORK_NOTICES, so the concierge, search and airport pages never see it (A-T8)', () => {
    const ids = new Set([...getNotices(), ...NETWORK_NOTICES].map((item) => item.id));
    expect(ids.has('demo-critical-alert')).toBe(false);
    for (const airport of ['kul', 'pen', 'bki', 'lgk']) expect(getNotices(airport).some((item) => item.id === 'demo-critical-alert')).toBe(false);
    // The strip finds it only because it is handed DEMO_ALERTS as well.
    expect(stripAlerts([...getNotices(), ...DEMO_ALERTS], Number.NaN).map((item) => item.id)).toContain('demo-critical-alert');
  });

  it("is gone with MA_DEMO_ALERT=off (A-T3); any other value keeps it", async () => {
    vi.stubEnv('MA_DEMO_ALERT', 'off');
    vi.resetModules();
    const off = await import('./notices');
    expect(off.SHOW_DEMO_ALERT).toBe(false);
    expect(off.DEMO_ALERTS).toEqual([]);

    vi.stubEnv('MA_DEMO_ALERT', 'on');
    vi.resetModules();
    expect((await import('./notices')).DEMO_ALERTS).toHaveLength(1);
    expect((await import('./notices')).DEMO_ALERT_MODE).toBe('on');

    vi.stubEnv('MA_DEMO_ALERT', 'home');
    vi.resetModules();
    expect((await import('./notices')).DEMO_ALERTS).toHaveLength(1);
    expect((await import('./notices')).DEMO_ALERT_MODE).toBe('home');
  });

  it('the real content has no critical notice today, so the strip shows only the demonstration', () => {
    expect(stripAlerts(getNotices(), Number.NaN)).toEqual([]);
  });
});
