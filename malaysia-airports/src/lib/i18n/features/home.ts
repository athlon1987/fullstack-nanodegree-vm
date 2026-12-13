/**
 * Interface copy for the round-15 home page (spec 3.2): hero, Explore, departures preview, Choose your airport. Read by Server Components; stream A may add the namespace to `SCOPED_NAMESPACES` (src/lib/i18n/index.ts, A's file).
 *
 * Round 15 (spec 7.2, 7.3): owned by stream A. S0 created it empty and wired it into the main
 * dictionaries (`homePages` in en.ts and ms.ts), which are frozen after S0, so stream A adds keys
 * here without touching them. `homePagesMs` must have exactly the same keys as `homePagesEn` (TypeScript
 * enforces it). The Malay copy is a draft pending review by a native-speaking editor.
 */
export const homePagesEn = {};

export const homePagesMs: typeof homePagesEn = {};
