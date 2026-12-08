/**
 * Browser stand-ins for unit tests that run in jsdom (round 14: the motion library). jsdom has no
 * `matchMedia` and no `IntersectionObserver`; these fakes let a test set a media query's answer and
 * deliver observer reports by hand. Not used by application code.
 */

export interface FakeMatchMedia {
  /** Change the answer and fire `change` on every listener. */
  set(matches: boolean): void;
  /** Every query string asked for. */
  queries: string[];
  listenerCount(): number;
  /** Remove `window.matchMedia` again. */
  uninstall(): void;
}

/** Installs `window.matchMedia`; every query answers `matches` (one shared answer is enough here). */
export function installMatchMedia(initial: boolean): FakeMatchMedia {
  let matches = initial;
  const listeners = new Set<(event: { matches: boolean }) => void>();
  const queries: string[] = [];
  const fake = (query: string) => {
    queries.push(query);
    return {
      media: query,
      get matches() {
        return matches;
      },
      addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => listeners.add(listener),
      removeEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => listeners.delete(listener),
    };
  };
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: fake });
  return {
    set(next) {
      matches = next;
      for (const listener of [...listeners]) listener({ matches });
    },
    queries,
    listenerCount: () => listeners.size,
    uninstall() {
      Reflect.deleteProperty(window, 'matchMedia');
    },
  };
}

export interface ReportInit {
  top: number;
  height?: number;
  isIntersecting?: boolean;
  intersectionRatio?: number;
}

/** A hand-driven `IntersectionObserver`: `FakeIntersectionObserver.instances` lists every one made. */
export class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  readonly targets = new Set<Element>();
  readonly root = null;
  readonly rootMargin: string;
  readonly thresholds: number[];

  constructor(
    private readonly callback: (entries: IntersectionObserverEntry[], observer: FakeIntersectionObserver) => void,
    options: IntersectionObserverInit = {},
  ) {
    this.rootMargin = options.rootMargin ?? '0px';
    this.thresholds = Array.isArray(options.threshold) ? options.threshold : [options.threshold ?? 0];
    FakeIntersectionObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.targets.add(target);
  }

  unobserve(target: Element): void {
    this.targets.delete(target);
  }

  disconnect(): void {
    this.targets.clear();
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  /** Delivers one report for `target`, as the browser would after a frame. Ignored if it is not observed. */
  report(target: Element, { top, height = 200, isIntersecting = false, intersectionRatio = 0 }: ReportInit): void {
    if (!this.targets.has(target)) return;
    const rect = { top, bottom: top + height, height, left: 0, right: 800, width: 800, x: 0, y: top, toJSON: () => ({}) } as DOMRectReadOnly;
    const entry = {
      target,
      boundingClientRect: rect,
      intersectionRect: { ...rect, height: intersectionRatio * height },
      rootBounds: null,
      isIntersecting,
      intersectionRatio,
      time: 0,
    } as unknown as IntersectionObserverEntry;
    this.callback([entry], this);
  }

  static install(): void {
    FakeIntersectionObserver.instances = [];
    Object.defineProperty(window, 'IntersectionObserver', { configurable: true, writable: true, value: FakeIntersectionObserver });
    Object.defineProperty(globalThis, 'IntersectionObserver', { configurable: true, writable: true, value: FakeIntersectionObserver });
  }

  static uninstall(): void {
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');
    FakeIntersectionObserver.instances = [];
  }
}
