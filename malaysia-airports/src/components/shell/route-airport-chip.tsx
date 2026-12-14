import type { Airport, Lang } from '@/content/types';

/**
 * Polish 2 (critique round 10-2, item 8; critique 10-1, item 9): the first paint of the header's
 * airport control on an airport page. The site header is prerendered once per language, so its
 * control says "Choose airport" until the browser reads the remembered airport and
 * `SyncAirportContext` sets the airport on screen; on `/en/kch/parking` it painted "Choose
 * airport", then "KCH Kuching". This style, in each airport's own static HTML, draws the airport
 * on screen in the control (its code and short name, as the chosen state does) for as long as the
 * control has no airport (`data-no-airport`), with the chosen state's quiet border, so the first
 * paint is already final. No script, no change to the shared header's HTML.
 *
 * The short name follows the header's own breakpoints for it (`NAV_AT.airportLabel` in
 * `site-header.tsx`): hidden below a 36rem header, and beside the full navigation in English from
 * 73rem to 85rem, in Malay from 84rem.
 */
/*
 * Round 15 (spec 2.3): on airport pages the header's button is a quiet "Change", and its first paint
 * comes from `src/app/styles/r15-a.css` (the airport page type marker). This chip style belongs to
 * round 14's airport band (`airport-header.tsx`, stream B), which B1's local nav replaces; once no
 * airport page renders it, integration deletes this file.
 */
export function RouteAirportChip({ airport, lang }: { airport: Airport; lang: Lang }) {
  const chip = '[data-airport-switcher="header"][data-no-airport]';
  const label = lang === 'ms' ? '@container (width>=84rem){' + chip + '::after{display:none}}' : '@container (width>=73rem){' + chip + '::after{display:none}}@container (width>=85rem){' + chip + '::after{display:inline}}';
  const css =
    `${chip}{border-color:rgb(255 255 255/.2);background-color:rgb(255 255 255/.06)}` +
    // Verification round ten: the "Choose airport" words stay the button's name until the airport
    // is set (visually hidden, not removed): with them removed the button had no name that axe can
    // read before hydration (button-name, critical, on airport pages in the e2e suite under load).
    `${chip}>svg:not(:last-child){display:none}` +
    `${chip}>span{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border-width:0}` +
    `${chip}::before{content:${JSON.stringify(airport.code)};font-family:var(--font-sans);font-variant-numeric:tabular-nums;font-size:.8125rem;line-height:1.3;letter-spacing:.04em;font-weight:700;text-transform:uppercase}` +
    `${chip}::after{content:${JSON.stringify(airport.shortName)};order:1;display:none;line-height:1.25}` +
    `${chip}>:last-child{order:2}` +
    `@container (width>=36rem){${chip}::after{display:inline}}` +
    label;
  return <style>{css}</style>;
}
