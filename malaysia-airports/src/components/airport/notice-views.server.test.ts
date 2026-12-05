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
