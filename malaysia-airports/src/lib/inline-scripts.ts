/**
 * The inline scripts that run during HTML parsing, as plain strings (round 2, the E-09 hand-off).
 * Pure module with NO imports: `next.config.ts` hashes each string for the report-only CSP, so
 * our own scripts never show up as violations and the reports list only the framework's inline
 * scripts (docs/engineering/security.md, section 3). Change a string and its hash follows.
 */

/** Header switcher, search and menu taps made before hydration (A-09); see `global-overlays.tsx`. */
export const EARLY_TAP_SCRIPT = `(function(){try{document.addEventListener('click',function(e){if(window.__maHydrated)return;var t=e.target&&e.target.closest?e.target.closest('[data-early-overlay]'):null;if(t)window.__maEarlyOverlay=t.getAttribute('data-early-overlay')},true)}catch(e){}})()`;

/**
 * Marks `<html>` when this device has a saved flight, so My journey's Saved flights block reserves
 * its room before paint (round 15, spec 3.20; round 13's A-08 used it for the home's saved-flight
 * slot, which left the home). Rendered by `src/app/[lang]/journey/page.tsx`.
 */
export const SAVED_FLIGHT_FLAG_SCRIPT = `(function(){try{var j=JSON.parse(localStorage.getItem('ma:journey:v1')||'null');var f=j&&j.flights;if(f&&f.length)document.documentElement.setAttribute('data-saved-flight','')}catch(e){}})()`;

/**
 * Round 15 (B6, hashed at I1): a parking link carrying dates (`?from=…`) opens "Other dates" while
 * the HTML parses, so nothing moves (`parking-answer.tsx`).
 */
export const PARKING_OTHER_DATES_SCRIPT = `(function(){try{if(!/[?&]from=/.test(location.search))return;var s=document.currentScript,w=s&&s.parentElement;if(!w)return;var i=w.querySelector('input[data-switch-option="4"]');if(i)i.checked=true;var d=w.querySelector('[data-other-dates]');if(d)d.removeAttribute('hidden');var b=w.querySelector('[data-other-dates-button]');if(b)b.setAttribute('aria-expanded','true')}catch(e){}})()`;

/** Round 15 (B4, hashed at I1): a route in the address opens the map's Directions while the HTML parses (`map-explorer.tsx`). */
export const MAP_DIRECTIONS_OPEN_SCRIPT = `(function(){try{var s=document.currentScript,w=s&&s.parentElement;if(!w)return;var q=new URLSearchParams(location.search);if(['from','to','poi'].some(function(k){return (q.get(k)||'').trim()}))w.setAttribute('data-open','true')}catch(e){}})()`;

/** Round 15 (B5, hashed at I1): All 39 airports opens its map on wide screens while the HTML parses (`airport-directory.tsx`). */
export const AIRPORTS_MAP_OPEN_SCRIPT = "(function(){try{var d=document.querySelector('[data-airports-map]');if(d&&matchMedia('(min-width: 64rem)').matches)d.open=true}catch(e){}})()";
