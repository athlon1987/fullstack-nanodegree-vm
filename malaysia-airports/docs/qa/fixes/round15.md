# Round 15: owner's lead fixes, redone (11 December 2026)

The earlier session's "lead fixes" step was never saved, so this round redoes it from `0aa0fb5` (round 14 I2).

## Done

1. **Virtual tour link** (map page, KLIA T1 only): links Malaysia Airlines' own KLIA Terminal 1 virtual tour
   (`src/content/virtual-tours.ts`, source `mh-klia-t1-virtual-tour`). Linked, not rebuilt.
2. **Each shop name once**: a tile with no mark shows its name in a taller typographic plate (`LogoPlate tall`,
   height = 3:2 of the tile's width + `mt-3` + two `type-title-sm` lines) and no name line under it; the tile's link
   covers the tile and carries the name as screen-reader text. Tiles with a mark are as before.
3. **Category and place on their own lines**: category, then "T1 · After security" with the link's icon, each `slot-1`
   and never clamped.
4. **Airline marks**: board plate `k` 1.15 / 0.95 → 0.97 / 0.86 (wider marks carry 455 / 959 px² against a disc's
   325 / 788, was 640 / 1,170). Emirates shows its name on the phone plate (`NAME_ON_PHONE_PLATE`).
5. **Stylesheet**: 32 tokens that no rule reads through `var()` moved from `@theme static` to a plain `@theme` block
   (utilities and the `xs:` variant unchanged; verified by diffing the built CSS). Main stylesheet gzip -9:
   41,917 B → 41,706 B (−211 B).

## Checked here

- `next typegen`, `tsc --noEmit`, `eslint src`: clean. `vitest run`: 70 files, 1,055 tests pass.
- `next build`: passes.

## Not done here, and why

- **Playwright (e2e)**: this workspace cannot download browsers (`PLAYWRIGHT_DOWNLOAD_HOST` is disabled and
  `/opt/pw-browsers` is empty). Run before merging, at least: `round14-directory` (S-T1 equal tile heights, S-T10,
  link names), `commerce`, `round14-logos`, `round14-board`, `services-redesign2`, and the map spec for the tour link.
  Watch S-T1: a category or place line that wraps in Malay at 320 px would make one letter group's tiles taller.
- **36 missing logos**: `scripts/logos/build.mjs` launches Chromium to trim each file, so it needs the same browser.
  Run: `NODE_USE_ENV_PROXY=1 node scripts/logos/fetch.mjs --reuse-checks`, `node scripts/logos/build.mjs`, the
  contact sheet, `npx vitest run src/content/logos.test.ts`.
- **Speed, rest**: M-T9 still needs about 790 B more out of first-load CSS (41,706 + 349 against 41,267), and the
  Lighthouse first-paint boundary needs the main stylesheet about 245 B smaller again. The board's long tasks (F-T12) and
  the shop-dine hydration change need a browser to measure.
