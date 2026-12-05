/**
 * Round 11: whether the visitor paused the heroes' motion, shared by the Pause/Play button
 * (`hero-motion-toggle.tsx`) and the clip (`hero-video.tsx`), and remembered for the session
 * (`sessionStorage`), so a hero paused on one page stays paused on the next. Read with
 * `useSyncExternalStore(subscribePaused, getPaused, getServerPaused)`: the static HTML is always
 * "playing" (no storage read in render); a paused session pauses on hydration.
 */
const KEY = 'ma:hero-motion';
let paused: boolean | null = null;
const listeners = new Set<() => void>();

export function subscribePaused(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPaused(): boolean {
  if (paused === null) {
    try {
      paused = sessionStorage.getItem(KEY) === 'paused';
    } catch {
      paused = false;
    }
  }
  return paused;
}

export const getServerPaused = (): boolean => false;

export function setPaused(value: boolean): void {
  paused = value;
  try {
    sessionStorage.setItem(KEY, value ? 'paused' : 'playing');
  } catch {
    // Storage blocked: the choice still holds until the page is left.
  }
  listeners.forEach((listener) => listener());
}
