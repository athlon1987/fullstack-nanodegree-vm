/**
 * Round 15 (spec 7.3, 2.4 LN-1b/LN-1c, HO-6): the page type of the page on screen, on `<html>`.
 *
 * A page or layout declares its type by rendering `<PageType type="…" />` (`page-type.tsx`). That
 * does two things:
 *
 * 1. It renders a hidden marker, `<span hidden data-page-type="…">`, in the server HTML. Before
 *    JavaScript runs (and without it), `globals.css` reads the marker with `:has()`.
 * 2. Once hydrated, it claims the type here, and this module writes the winning claim to
 *    `<html data-page="…">`, and "page" once the last claim is released (the reader navigated to a
 *    page without one). From then on `globals.css` reads only that attribute. Until the first claim
 *    nothing is written: a page's own content can hydrate after the shell (a Suspense boundary), and
 *    writing "page" before it claims would hide the home page's alert strip for a moment (a shift).
 *
 * Why both: Next.js keeps up to three previous routes mounted but hidden (React `<Activity>`, which
 * sets `display: none` and runs effect clean-ups). A hidden page's marker is still in the DOM, so a
 * `:has()` rule alone would keep applying the last airport page's rules on the help page you
 * navigated to. A hidden page releases its claim (the clean-up runs), so the attribute is always the
 * visible page's type.
 *
 * Readers: the scroll padding and the header's scroll mode (`ScrollChrome` watches `data-page`), and
 * the demonstration alert strip (shown on `home` and `notices` only with `MA_DEMO_ALERT=home`).
 *
 * Client-safe; no React here, so unit tests can drive it directly.
 */

/** The page types `globals.css` and `ScrollChrome` know. Anything else is a plain page. */
export const PAGE_TYPES = ['home', 'notices', 'airport', 'corporate', 'directory'] as const;
export type PageTypeName = (typeof PAGE_TYPES)[number];

/** The value of `<html data-page>` when no page type is claimed. */
export const DEFAULT_PAGE_TYPE = 'page';
export type ActivePageType = PageTypeName | typeof DEFAULT_PAGE_TYPE;

/** The attribute on `<html>` (`data-page`), and the marker's attribute (`data-page-type`). */
export const PAGE_ATTRIBUTE = 'data-page';
export const PAGE_TYPE_MARKER = 'data-page-type';

/**
 * Page types with a sticky local nav, where the global header scrolls away and comes back when the
 * reader scrolls up (D-8): every page under `/[airport]` (`airport`; the shops directory, which adds
 * its A to Z bar, is `directory`) and every corporate page (`corporate`).
 */
export const LOCAL_NAV_PAGE_TYPES: readonly PageTypeName[] = ['airport', 'corporate', 'directory'];

/** When several are claimed at once (a layout and its page), the more specific wins. */
const PRIORITY: Record<PageTypeName, number> = { directory: 5, airport: 4, corporate: 3, notices: 2, home: 1 };

export function isPageType(value: unknown): value is PageTypeName {
  return typeof value === 'string' && (PAGE_TYPES as readonly string[]).includes(value);
}

/** The type that applies when these are claimed together. */
export function resolvePageType(claimed: readonly PageTypeName[]): ActivePageType {
  let best: PageTypeName | undefined;
  for (const type of claimed) if (!best || PRIORITY[type] > PRIORITY[best]) best = type;
  return best ?? DEFAULT_PAGE_TYPE;
}

/** True for the page types whose header scrolls away above a sticky local nav. */
export function hasLocalNav(type: string | null | undefined): boolean {
  return isPageType(type) && LOCAL_NAV_PAGE_TYPES.includes(type);
}

const claims = new Map<number, PageTypeName>();
let nextId = 0;

function write(): void {
  if (typeof document === 'undefined') return;
  const value = resolvePageType([...claims.values()]);
  if (document.documentElement.getAttribute(PAGE_ATTRIBUTE) !== value) document.documentElement.setAttribute(PAGE_ATTRIBUTE, value);
}

/**
 * Claims a page type for as long as the returned release has not been called. `PageType` calls it in
 * a layout effect, so a page hidden by `<Activity>` releases its claim before the next page claims.
 */
export function claimPageType(type: PageTypeName): () => void {
  const id = nextId++;
  claims.set(id, type);
  write();
  return () => {
    claims.delete(id);
    write();
  };
}

/** The type on screen, as written on `<html>` (`undefined` before the first claim). */
export function activePageType(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  return document.documentElement.getAttribute(PAGE_ATTRIBUTE) ?? undefined;
}

/** Tests only: forget every claim. */
export function resetPageTypeClaims(): void {
  claims.clear();
}
