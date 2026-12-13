/**
 * Round 15 (spec 7.3): the attributes the acceptance tests and `scripts/qa/round15-budgets.mjs`
 * read. S0 defines them; each stream applies them to its own markup. Values are empty strings unless
 * the table says otherwise. Import the names from here in tests rather than retyping them.
 *
 * | Attribute | On | Applied by |
 * |---|---|---|
 * | `data-answer` | the answer block of a section page (BU-T9: its top < 600 px at 390, < 700 px at 1440) | B (sections), C where a page has one |
 * | `data-tag` | every provenance or Demo tag and Demo line | S0: `ProvenanceTagView`, `DemoTag`, `DemoDataBanner` carry it; anything else that is a tag adds it |
 * | `data-legal` | the footer's one legal paragraph (the concept and trademark lines), the only small print the budgets exempt | A3 |
 * | `data-block="{name}"` | a named block inside `<main>`, for the budget script's groups and PG-T4's block order | every stream; S0's parts take a `block` prop |
 * | `data-page-type="{type}"` | the hidden marker `<PageType>` renders (`home`, `notices`, `airport`, `directory`, `corporate`) | B (airport layout, directory), C (corporate layout, notices), A (home) |
 * | `data-local-nav` | the airport and corporate local navs (sticky under the header, `globals.css`) | B1, C2 |
 * | `data-sections-panel` | the Sections panel and sheet | B1 (C2 for corporate) |
 * | `data-site-menu="{id}"` | each global menu button's wrapper or button (`flights`, `at-airport`, `guides`, `help`) | A1 |
 * | `data-footer-directory` | each of the footer's two directory renderings | A3 |
 * | `data-reveal-group` | a `hidden="until-found"` group a button reveals; shown with scripting off | B2 (the directory), anyone else |
 * | `data-sources` | the page's one Sources and dates disclosure | S0: `SourcesDisclosure` |
 * | `data-scroll-chrome="{state}"` | `<html>`: `top`, `hidden`, `revealed` | S0: `ScrollChrome` |
 * | `data-page="{type}"` | `<html>`: the visible page's type (`page` when none) | S0: `PageType` / `page-type-store.ts` |
 * | `data-alert-pages="{pages}"` | the alert strip: `all`, or `home` (home and notices pages only) | S0: `AlertStrip` |
 * | `data-overlay="{kind}"` | a menu, panel, sheet, phone Menu level or backdrop opened by `hidden` | A1, A2, B1 |
 * | `data-tile-grid`, `data-page-credits` | S0's `TileGrid` and `PageCredits` | S0 |
 */
export const R15_ATTRIBUTES = {
  answer: 'data-answer',
  tag: 'data-tag',
  legal: 'data-legal',
  block: 'data-block',
  pageType: 'data-page-type',
  localNav: 'data-local-nav',
  sectionsPanel: 'data-sections-panel',
  siteMenu: 'data-site-menu',
  footerDirectory: 'data-footer-directory',
  revealGroup: 'data-reveal-group',
  sources: 'data-sources',
  scrollChrome: 'data-scroll-chrome',
  page: 'data-page',
  alertPages: 'data-alert-pages',
  overlay: 'data-overlay',
  tileGrid: 'data-tile-grid',
  pageCredits: 'data-page-credits',
} as const;

export type R15Attribute = (typeof R15_ATTRIBUTES)[keyof typeof R15_ATTRIBUTES];

/** `[data-…]` selectors for the attributes above. */
export const R15_SELECTORS = Object.fromEntries(Object.entries(R15_ATTRIBUTES).map(([key, name]) => [key, `[${name}]`])) as { [K in keyof typeof R15_ATTRIBUTES]: string };

/** The kinds `data-overlay` takes (globals.css "Round 15: menus, panels and sheets"). */
export const OVERLAY_KINDS = ['menu', 'panel', 'sheet', 'level', 'backdrop'] as const;
export type OverlayKind = (typeof OVERLAY_KINDS)[number];
