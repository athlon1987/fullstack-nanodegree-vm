/**
 * Interface copy for the round-15 help centre, help topics and the one contact page (spec 3.14 to 3.16). Read by Server Components; ask stream A (owner of src/lib/i18n/index.ts) to add it to `SCOPED_NAMESPACES` once it holds copy.
 *
 * Round 15 (spec 7.2, 7.3): owned by stream C. S0 created it empty and wired it into the main
 * dictionaries (`helpPages` in en.ts and ms.ts), which are frozen after S0, so stream C adds keys
 * here without touching them. `helpPagesMs` must have exactly the same keys as `helpPagesEn` (TypeScript
 * enforces it). The Malay copy is a draft pending review by a native-speaking editor.
 */
export const helpPagesEn = {};

export const helpPagesMs: typeof helpPagesEn = {};
