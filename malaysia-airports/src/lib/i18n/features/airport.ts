/**
 * Interface copy for the round-15 airport pages (spec 3.3 to 3.12): local nav, Sections panel, hub templates, Good to know, meeting page, pickers. The Sections panel is a Client Component, so the namespace is not scoped unless stream B moves its client strings to props (then ask stream A to scope it).
 *
 * Round 15 (spec 7.2, 7.3): owned by stream B. S0 created it empty and wired it into the main
 * dictionaries (`airportPages` in en.ts and ms.ts), which are frozen after S0, so stream B adds keys
 * here without touching them. `airportPagesMs` must have exactly the same keys as `airportPagesEn` (TypeScript
 * enforces it). The Malay copy is a draft pending review by a native-speaking editor.
 */
export const airportPagesEn = {};

export const airportPagesMs: typeof airportPagesEn = {};
