import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * Round 10, polish 1: the home's first screen leaves out notices that had ended before the build
 * (`MA_BUILD_TIME`, inlined from next.config.ts), so its HTML never opens on a notice the browser
 * then swaps away. The module reads the constant once, so each case loads it afresh.
 */
async function load(buildTime: string | undefined) {
  vi.resetModules();
  vi.stubEnv('MA_BUILD_TIME', buildTime ?? '');
  return import('./notice-views.server');
}

const NOTICES = [
  { id: 'ended', validTo: '2026-12-01T05:00:00+08:00' },
  { id: 'open-ended' },
  { id: 'later', validTo: '2027-01-01T00:00:00+08:00' },
];

describe('liveAtBuild', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('drops the notices that ended before the build and keeps the rest in order', async () => {
    const { liveAtBuild } = await load('2026-12-05T02:00:00.000Z');
    expect(liveAtBuild(NOTICES).map((notice) => notice.id)).toEqual(['open-ended', 'later']);
  });

  it('keeps a notice that ends after the build (the browser drops it when it ends)', async () => {
    const { liveAtBuild } = await load('2026-11-30T00:00:00.000Z');
    expect(liveAtBuild(NOTICES).map((notice) => notice.id)).toEqual(['ended', 'open-ended', 'later']);
  });

  it('keeps every notice when no build time is known', async () => {
    const { liveAtBuild } = await load(undefined);
    expect(liveAtBuild(NOTICES)).toHaveLength(3);
  });
});

/**
 * Round 15 (spec 3.17): the notices page groups the travel notices by place (the whole network
 * first, then the main airports in order), leaves out the site disclaimer ("Flight information on
 * this site is simulated") and puts the notices that had ended at the build under "Past notices".
 */
describe('noticesByPlace', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('groups by place in order, without the site disclaimer, with what had ended under Past notices', async () => {
    const { noticesByPlace, toNoticeViews, SITE_NOTICE_IDS } = await load('2026-12-14T02:00:00.000Z');
    const { getNotices } = await import('@/content');
    const views = toNoticeViews(getNotices(), 'en');
    const { current, past } = noticesByPlace(views, 'en', 'Whole network');
    expect(current.map((group) => [group.place, group.name])).toEqual([
      ['kul', 'KLIA'],
      ['pen', 'Penang'],
      ['bki', 'Kota Kinabalu'],
      ['kch', 'Kuching'],
    ]);
    const listed = [...current.flatMap((group) => group.notices), ...past].map((notice) => notice.id);
    for (const id of SITE_NOTICE_IDS) expect(listed).not.toContain(id);
    expect(past.map((notice) => notice.id)).toEqual(['kul-aerotrain-software-update-nov-2026']);
    expect(current.find((group) => group.place === 'kul')?.notices.map((notice) => notice.id)).toEqual(['kul-klia-ekspres-fare-rise-2027']);
    // Every travel notice is on the page once: listed now or under Past notices.
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed.length).toBe(views.length - SITE_NOTICE_IDS.length);
  });

  it('states each notice where it stood at the build, so the server HTML already says "Announced"', async () => {
    const { toNoticeViews } = await load('2026-12-14T02:00:00.000Z');
    const { getNotices } = await import('@/content');
    const fare = toNoticeViews(getNotices(), 'en').find((notice) => notice.id === 'kul-klia-ekspres-fare-rise-2027');
    expect(fare?.stateAtBuild).toBe('announced');
  });

  it('with no build time nothing is past and no state is claimed', async () => {
    const { noticesByPlace, toNoticeViews } = await load(undefined);
    const { getNotices } = await import('@/content');
    const views = toNoticeViews(getNotices(), 'ms');
    expect(views.every((view) => view.stateAtBuild === undefined)).toBe(true);
    const { current, past } = noticesByPlace(views, 'ms', 'Seluruh rangkaian');
    expect(past).toEqual([]);
    expect(current.map((group) => group.place)).toEqual(['kul', 'pen', 'bki', 'kch']);
  });
});
