import 'server-only';

/**
 * When this build was made, as epoch milliseconds: a constant inlined from `next.config.ts`
 * (`MA_BUILD_TIME`), never the clock, so Server Components can leave out what had ended before the
 * build and every page stays prerendered (docs/engineering/next16-notes.md, section 2).
 *
 * `NaN` when the variable is unset (unit tests, a build without it): callers then keep everything.
 * Polish 1 (critique round 10) introduced it for the home's notices; round 14 (spec 3.7) shares it
 * with the alert strip instead of parsing the variable twice.
 */
export const BUILD_TIME = Date.parse(process.env.MA_BUILD_TIME ?? '');
