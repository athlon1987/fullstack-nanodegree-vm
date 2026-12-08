# Logo pipeline (round 14, spec 8.2)

Airline and shop marks from Wikimedia Commons, PD-textlogo or PD-shape only, as static files the
app imports (`src/assets/logos/**`, served by Next.js from `/_next/static/media/` with an immutable
cache). Every mark is a trademark of its owner; the credits are on `/[lang]/credits`.

| Step | File | What it does |
|---|---|---|
| 1 | `sources.json` | The marks: id, kind, IATA code, Commons file title (exact, curly quotes included), owner |
| 2 | `fetch.mjs` | Re-checks each file page through the Commons API (licence template, no uploader licence, no deletion flag, `License: pd`), records the trademark template, downloads the original to `raw/` (git-ignored) and checks its SHA-1; writes `fetched.json` |
| 3 | `build.mjs` | Sanitises (reject list), trims the viewBox to the drawn pixels in Chromium, optimises with SVGO 4.1.0, writes `src/assets/logos/{airlines,brands}/*.svg` and `src/content/logos.generated.ts` |
| 4 | `src/content/logos.ts` | Authored facts (display name, wordmark only, current, one ink, hover colour), plate names, the joined manifest |
| 5 | `src/content/brand-marks.ts` | Directory place names to brand ids |
| 6 | `src/content/logos.test.ts` | Files, sizes, viewBox ratio, sanitisation, licence, credits, coverage, plate names |
| — | `contact-sheet.mjs` | Every mark in its board plates and directory tile at real size, light and dark (for the by-eye check) |
| — | `plate-widths.mjs` | Measures the airline plate names in Inter 12/600 and regenerates `src/lib/logos/inter-advances.ts` |

```sh
# 2. Fetch (behind the session proxy Node's fetch needs NODE_USE_ENV_PROXY=1). Commons rate-limits
#    shared addresses hard: the script waits out 429s; --reuse-checks skips the API on a rerun.
NODE_USE_ENV_PROXY=1 node scripts/logos/fetch.mjs [--reuse-checks] [--deadline-minutes=120]
# 3. Build (svgo@4.1.0 from the app, or a scratch install on NODE_PATH until it is in package.json)
NODE_PATH=<dir>/node_modules node scripts/logos/build.mjs
# Check by eye, then test
node --import ./scripts/logos/register-ts.mjs scripts/logos/contact-sheet.mjs <out-dir>
npx vitest run src/content/logos.test.ts src/lib/logos
```

To add a mark: find a PD-textlogo or PD-shape file on Commons (never one an uploader licensed
under CC0 or CC BY-SA), add it to `sources.json` and `AUTHORED` in `src/content/logos.ts`, map its
directory names in `brand-marks.ts`, run steps 2 and 3, look at the contact sheet, run the tests.
Re-run `fetch.mjs` before each release: Commons files can be deleted or replaced (spec R-2).
