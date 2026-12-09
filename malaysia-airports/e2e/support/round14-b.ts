/**
 * Shared helpers for Stream B's round-14 specs (`round14-board`, `round14-directory`,
 * `round14-logos`; docs/design/round14-spec.md section 10).
 */
import type { Page, TestInfo } from '@playwright/test';

/** The suite's instant: a busy morning at KLIA (spec F-T5). */
export const MORNING = new Date('2026-11-18T09:40:00+08:00');

/**
 * A client address for this test alone, sent in the header the e2e server trusts, so its page and
 * feed requests never use up the rate limits of the worker's shared address (as A-03 does).
 */
export async function ownClientAddress(page: Page, testInfo: TestInfo, block = 214): Promise<void> {
  const key = `${testInfo.project.name}|${testInfo.titlePath.join('|')}|${testInfo.repeatEachIndex}|${testInfo.retry}`;
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  await page.setExtraHTTPHeaders({ 'x-e2e-client-ip': `10.${block}.${(hash >>> 8) % 250}.${(hash % 250) + 1}` });
}

/** The site's display settings, as the Display settings panel stores them. */
export async function preferences(page: Page, { textSize = 100, theme = 'light', reducedMotion = true }: { textSize?: 100 | 112 | 125; theme?: 'light' | 'dark'; reducedMotion?: boolean } = {}): Promise<void> {
  await page.addInitScript(
    ([size, mode, reduce]) => {
      try {
        localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: mode, textSize: size, highContrast: false, reducedMotion: reduce }));
      } catch {
        // Storage blocked: the defaults apply.
      }
    },
    [textSize, theme, reducedMotion] as const,
  );
}

/** One board row as the geometry checks see it. */
export interface RowFacts {
  id: string;
  height: number;
  /** The place link: its text, and whether the text is cut (`scrollWidth > clientWidth`). */
  city: string;
  cityCut: boolean;
  /** The row link's accessible name (its `aria-label`). */
  name: string;
  plate: { width: number; height: number; kind: string; code: string; nameCut: boolean; img: { src: string; alt: string | null; loaded: boolean; width: number; height: number } | null };
  /** Pairs of the row's parts that overlap (time, place, code, plate, flight, status, gate, save): none expected. */
  overlaps: string[];
  /** Parts drawn outside the row's box. */
  outside: string[];
}

/** Every rendered board row in `main`, measured. */
export function boardRows(page: Page): Promise<RowFacts[]> {
  return page.locator('main [data-flight-row]').evaluateAll((rows) =>
    rows.map((row) => {
      const link = row.querySelector<HTMLAnchorElement>('a[href*="/flights/"]')!;
      const plate = row.querySelector<HTMLElement>('[data-airline-plate]')!;
      const plateBox = plate.getBoundingClientRect();
      const name = plate.querySelector<HTMLElement>('[data-plate-name]');
      const img = plate.querySelector<HTMLImageElement>('img');
      const imgShown = img && img.getClientRects().length > 0 ? img : null;
      const parts: [string, Element | null][] = [
        ['time', row.querySelector('[data-row-time]')],
        ['place', link],
        ['code', row.querySelector('[data-row-code]')],
        ['plate', plate],
        ['flight', row.querySelector('[data-row-flight]')],
        ['status', row.querySelector('[data-status]')],
        ['stand', row.querySelector('[data-row-stand]')],
        ['save', row.querySelector('button')],
      ];
      const boxes = parts.flatMap(([part, element]) => {
        const box = element?.getBoundingClientRect();
        return box && box.width > 0 && box.height > 0 ? [[part, box] as const] : [];
      });
      const overlaps: string[] = [];
      for (let i = 0; i < boxes.length; i += 1)
        for (let j = i + 1; j < boxes.length; j += 1) {
          const [a, p] = boxes[i];
          const [b, q] = boxes[j];
          const w = Math.min(p.right, q.right) - Math.max(p.left, q.left);
          const h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
          if (w > 1 && h > 1) overlaps.push(`${a}/${b}`);
        }
      const rowBox = row.getBoundingClientRect();
      // The save button's 44 px target may reach into the row's padding, not past its edge.
      const outside = boxes.filter(([, box]) => box.left < rowBox.left - 0.5 || box.right > rowBox.right + 0.5).map(([part]) => part);
      return {
        overlaps,
        outside,
        id: (row as HTMLElement).dataset.flightId ?? '',
        height: row.getBoundingClientRect().height,
        city: link.textContent ?? '',
        cityCut: link.scrollWidth > link.clientWidth + 0.5,
        name: link.getAttribute('aria-label') ?? '',
        plate: {
          width: plateBox.width,
          height: plateBox.height,
          kind: plate.dataset.plateKind ?? '',
          code: plate.dataset.airlinePlate ?? '',
          nameCut: Boolean(name && name.getClientRects().length > 0 && name.scrollWidth > name.clientWidth + 0.5),
          img: imgShown
            ? {
                src: new URL(imgShown.currentSrc || imgShown.src).pathname,
                alt: imgShown.getAttribute('alt'),
                loaded: imgShown.complete && imgShown.naturalWidth > 0,
                width: imgShown.getBoundingClientRect().width,
                height: imgShown.getBoundingClientRect().height,
              }
            : null,
        },
      };
    }),
  );
}

/** The night instant of `scripts/qa/night-clock.cjs` (its default `E2E_NIGHT`): a quiet board. */
export const NIGHT = new Date('2026-11-18T23:30:00+08:00');

/**
 * Record layout shifts from the start of the page (spec F-T7): the sum of `layout-shift` entries
 * without recent input, as the CLS metric counts them, read with `layoutShift(page)`.
 */
export async function watchLayoutShift(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __shifts: { value: number; at: number; sources: string[] }[] };
    w.__shifts = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean; sources?: { node?: Node | null }[] })[]) {
        if (entry.hadRecentInput) continue;
        const sources = (entry.sources ?? []).map((source) => {
          const node = source.node;
          if (!(node instanceof Element)) return node?.nodeName ?? '?';
          return `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ''}${node.getAttribute('data-flight-id') ? `[${node.getAttribute('data-flight-id')}]` : ''}.${[...node.classList].slice(0, 3).join('.')}`;
        });
        w.__shifts.push({ value: entry.value, at: Math.round(entry.startTime), sources });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
}

/** The layout shift recorded so far (`watchLayoutShift`): the total and the entries. */
export function layoutShift(page: Page): Promise<{ total: number; entries: { value: number; at: number; sources: string[] }[] }> {
  return page.evaluate(() => {
    const entries = (window as unknown as { __shifts: { value: number; at: number; sources: string[] }[] }).__shifts ?? [];
    return { total: entries.reduce((sum, entry) => sum + entry.value, 0), entries };
  });
}

/** The ids of the rendered board rows, in order. */
export function rowIds(page: Page): Promise<string[]> {
  return page.locator('main [data-board-list] [data-flight-row]').evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.flightId ?? ''));
}

/**
 * Scroll down the page the way a reader does, half a screen at a time with a quarter-second pause
 * (about 1,700 px a second on a desktop, a brisk skim), until `done` is true or the page ends.
 * Returns how many steps it took.
 */
export async function scrollDown(page: Page, done: () => Promise<boolean>, { step = 0.5, pause = 250, maxSteps = 600 } = {}): Promise<number> {
  for (let steps = 0; steps < maxSteps; steps += 1) {
    if (await done()) return steps;
    const moved = await page.evaluate((fraction) => {
      const before = window.scrollY;
      window.scrollBy(0, Math.round(window.innerHeight * fraction));
      return window.scrollY !== before;
    }, step);
    await page.waitForTimeout(pause);
    if (!moved && (await done())) return steps;
    if (!moved) {
      // At the bottom: give a page that is still being added a moment, then stop if nothing grew.
      await page.waitForTimeout(1_500);
      const grew = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight > window.scrollY + 2);
      if (!grew) return steps;
    }
  }
  return maxSteps;
}

/** One-off animations running on board rows or reveals (a boarding status's live ring repeats for ever, by design, and is left out). */
export function runningAnimations(page: Page, scope = '[data-flight-row], [data-reveal]'): Promise<number> {
  return page.evaluate(
    (selector) =>
      document.getAnimations().filter(
        (animation) =>
          animation.playState === 'running' &&
          animation.effect instanceof KeyframeEffect &&
          animation.effect.target instanceof Element &&
          Boolean(animation.effect.target.closest(selector)) &&
          Number.isFinite(animation.effect.getComputedTiming().iterations ?? 1),
      ).length,
    scope,
  );
}
