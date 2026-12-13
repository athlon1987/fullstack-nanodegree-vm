/**
 * Round 15 (S0.3, spec 2.4 LN-1b, LN-T3, D-8): the header's scroll states on airport and corporate
 * pages (`local-nav` mode) and on short windows and at large text (`compact` mode, round 13's A-11).
 */
import { describe, expect, it } from 'vitest';
import { REVEAL_AFTER, SCROLL_CHROME_STATES, SCROLL_THRESHOLD, idleScrollChrome, initialTracker, nextScrollChrome, type ScrollTracker } from './scroll-chrome-state';

/** The header's natural position ends 136 px down (alert 44 + banner 32 + header 60). */
const LIMIT = 136;

/** Scrolls through the positions one frame each, from a fresh tracker at the first. */
function run(mode: 'local-nav' | 'compact', positions: number[], programmatic: boolean[] = []): ScrollTracker[] {
  let tracker = initialTracker(positions[0], LIMIT);
  const out = [tracker];
  positions.slice(1).forEach((y, index) => {
    tracker = nextScrollChrome(mode, tracker, y, LIMIT, { programmatic: programmatic[index + 1] ?? false });
    out.push(tracker);
  });
  return out;
}

describe('the three states', () => {
  it('are top, hidden and revealed', () => {
    expect(SCROLL_CHROME_STATES).toEqual(['top', 'hidden', 'revealed']);
  });

  it('start at top at the top of the page, hidden when a page opens mid-way (a fragment, the back button)', () => {
    expect(initialTracker(0, LIMIT).state).toBe('top');
    expect(initialTracker(LIMIT, LIMIT).state).toBe('top');
    expect(initialTracker(900, LIMIT).state).toBe('hidden');
  });
});

describe('local-nav mode (airport and corporate pages, LN-T3)', () => {
  it('600 px down hides the header; 100 px back up reveals it; down again hides it', () => {
    const states = run('local-nav', [0, 100, 300, 600, 550, 500, 520, 700]).map((t) => t.state);
    expect(states).toEqual(['top', 'top', 'hidden', 'hidden', 'revealed', 'revealed', 'hidden', 'hidden']);
  });

  it(`needs ${REVEAL_AFTER} px of scrolling up, counted across frames, before the header comes back`, () => {
    // 600 -> 590 -> 580 -> 570 -> 560 -> 550: 10 px a frame, 50 px in all.
    const states = run('local-nav', [0, 600, 590, 580, 570, 560, 550]).map((t) => t.state);
    expect(states).toEqual(['top', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden', 'revealed']);
    expect(run('local-nav', [0, 600, 553]).at(-1)?.state).toBe('hidden');
    expect(run('local-nav', [0, 600, 552]).at(-1)?.state).toBe('revealed');
  });

  it(`ignores jitter of ${SCROLL_THRESHOLD} px or less (no flicker)`, () => {
    const states = run('local-nav', [0, 600, 596, 600, 594, 601]).map((t) => t.state);
    expect(states.slice(1)).toEqual(['hidden', 'hidden', 'hidden', 'hidden', 'hidden']);
  });

  it('back at the top the chrome is in place whatever came before', () => {
    expect(run('local-nav', [0, 900, 800, 100]).at(-1)?.state).toBe('top');
    expect(run('local-nav', [0, 900, 120]).at(-1)?.state).toBe('top');
  });

  it('a scroll the reader did not make (focus, a same-page link) neither reveals nor hides the header', () => {
    // Hidden, then focus moves to an element 400 px up: the browser scrolls it below the local nav.
    expect(run('local-nav', [0, 900, 500], [false, false, true]).at(-1)?.state).toBe('hidden');
    // Revealed, then focus moves down the page: the header stays where the reader left it.
    expect(run('local-nav', [0, 900, 800, 1400], [false, false, false, true]).at(-1)?.state).toBe('revealed');
    // And the reader's next scroll counts from where the focus scroll ended.
    const after = nextScrollChrome('local-nav', run('local-nav', [0, 900, 500], [false, false, true]).at(-1)!, 450, LIMIT);
    expect(after.state).toBe('revealed');
  });

  it('idle changes nothing (the bottom bar stays fixed in this mode)', () => {
    const revealed = run('local-nav', [0, 900, 800]).at(-1)!;
    expect(idleScrollChrome('local-nav', revealed)).toBe(revealed);
  });
});

describe('compact mode (short windows, large text: round 13 A-11)', () => {
  it('down hides header and bar; 8 px up brings the header back; stopping brings the bar back', () => {
    const states = run('compact', [0, 300, 600, 590]).map((t) => t.state);
    expect(states).toEqual(['top', 'hidden', 'hidden', 'revealed']);
    const revealed = run('compact', [0, 600, 590]).at(-1)!;
    expect(idleScrollChrome('compact', revealed).state).toBe('top');
    const hidden = run('compact', [0, 600]).at(-1)!;
    expect(idleScrollChrome('compact', hidden).state).toBe('hidden');
  });
});
