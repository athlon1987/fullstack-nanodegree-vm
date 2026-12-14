import { AIRPORTS } from '@/content/airports';
import type { Lang } from '@/content/types';
import { airportName } from '@/lib/nav/site-tree';

/**
 * The page facts the first paint needs before the page's own markers have streamed in (round 15
 * verify: V4-03, L-9, V4-08). The root layout is shared by every page and prerendered without the
 * path, and a page's `[data-page-type]` marker arrives far below the header in the HTML (byte 39,016
 * of the home against 6,828 for the alert strip), so a browser that paints early painted the
 * header and the strip from the wrong state and corrected them a moment later (a 44 px shift of the
 * banner and the header; "Choose airport" turning into "Change" or "KLIA"). This inline head script
 * reads the address and storage once, before the body is parsed, and writes to `<html>`:
 *
 * - `data-page="home"` or `"notices"` on those two pages (the value `PageType` writes after
 *   hydration), so the demonstration strip (`MA_DEMO_ALERT=home`) is in the first paint there;
 * - `data-airport-path` on every page under `/[airport]`, so the header's airport button is the quiet
 *   "Change" from the first paint (L-9);
 * - `data-chosen-airport` and `--chosen-airport-label` when an airport is remembered (off airport
 *   pages the button then shows its name, "KLIA" or "KLIA · T1", from the first paint; V4-08).
 *
 * The airport button removes the last three once it has rendered its real state
 * (`AirportSwitcherButton`), so a later client navigation never reads a stale one. Without
 * JavaScript nothing is written and `globals.css` reads the markers with `:has()`, as before.
 */
export function firstPaintScript(lang: Lang): string {
  const names: Record<string, string> = {};
  for (const airport of AIRPORTS) names[airport.slug] = airportName(airport.slug, lang);
  return `(function(){try{var d=document.documentElement,A=${JSON.stringify(names)},m=/^\\/(en|ms)(\\/[^?#]*)?$/.exec(location.pathname);if(!m)return;var r=(m[2]||"/").replace(/\\/+$/,"")||"/",s=r.split("/")[1];if(r==="/")d.setAttribute("data-page","home");else if(r==="/notices")d.setAttribute("data-page","notices");if(s&&Object.prototype.hasOwnProperty.call(A,s))d.setAttribute("data-airport-path","");var c=null;try{c=JSON.parse(localStorage.getItem("ma:airport:v1")||"null")}catch(e){}if(c&&typeof c.airport==="string"&&Object.prototype.hasOwnProperty.call(A,c.airport)){var n=A[c.airport];if(typeof c.terminal==="string"&&/^[A-Za-z0-9 ]{1,12}$/.test(c.terminal))n=n+" \\u00b7 "+c.terminal;d.setAttribute("data-chosen-airport",c.airport);d.style.setProperty("--chosen-airport-label",JSON.stringify(n))}}catch(e){}})();`;
}
