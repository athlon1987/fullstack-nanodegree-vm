/**
 * The store directory's inline script (round 14, polish F2), as a plain string, in a module of its
 * own: `src/lib/inline-scripts.ts` is imported by the site's shell, so a string there ships in the
 * chunk every route loads (this one added 0.25 KB gzip to all of them, as the map's scripts did,
 * `inline-scripts-map.ts`). Here it reaches only the directory's route. Pure module with NO imports:
 * `next.config.ts` hashes the string for the report-only CSP (docs/engineering/security.md, section 3).
 */

/**
 * Polish F2 (round14.md open item 4): a link to the store directory with filters in it
 * (`/en/kul/shop-dine?kind=dine`). The page is static, so its HTML lists every place; until React
 * has read the link's filters the reader saw the whole directory, which then changed under them.
 * This marks `<html>` with `data-directory-filtered` while the page parses (before the list) and adds
 * the two rules that hold the list's place, one window high and not rendered, with a note in its
 * stead; `OutletDirectory` removes the mark once the filtered list is in, and the script itself after
 * 8 s (a failed or very slow start then shows the whole list, as before). Only the filters that
 * change the list count (a `sort` of name or "suggested" does not).
 */
export const DIRECTORY_FILTER_FLAG_SCRIPT = `(function(){try{if(!/[?&](?:(?:q|kind|cat|cuisine|t|level|area|halal|open|near|price|gate|filters)=|sort=(?:terminal|gate)(?:&|$))/.test(location.search))return;var h=document.documentElement,s=document.createElement('style');h.setAttribute('data-directory-filtered','');s.textContent='html[data-directory-filtered] [data-directory-results]{content-visibility:hidden;contain-intrinsic-block-size:100svh}html[data-directory-filtered] [data-directory-pending]{display:block}';document.head.appendChild(s);setTimeout(function(){h.removeAttribute('data-directory-filtered')},8000)}catch(e){}})()`;

/** The attribute `DIRECTORY_FILTER_FLAG_SCRIPT` sets on `<html>`. */
export const DIRECTORY_FILTERED_ATTRIBUTE = 'data-directory-filtered';
