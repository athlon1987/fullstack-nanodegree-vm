# Round 14, Stream A fix log

Spec: `docs/design/round14-spec.md` (binding; "Revised:" paragraphs win). Stream A owns type, ornaments, the alert
strip, the motion foundation, site-wide motion and proportion (spec 9.1). Owner decisions D-1 to D-16: every default
accepted (task brief).

## A0: baselines and packages

Build of HEAD `d5ccf48` (the spec commit; the code is `4d794e4`'s): `NEXT_DIST_DIR=.next-r14a0 next build`, served by
`next start -p 3660` (`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`), 8 December 2026. The build
route table is kept as the A-T12 reference (every route's marker; A1's table is identical).

### Baselines

**First-load JavaScript** is the round-14 code map's measurement of `4d794e4` (not re-measured, as agreed;
`scripts/qa/first-load-js.mjs`, gzip -9, file `r14/codemap/first-load-js.json` in the session scratch folder):
shared 128.7 KB; home `/[lang]` 199.6; journey 224.7; map 209.8; airport overview 200.1; board 204.7; shop-dine
202.0; notices 174.1; content pages 166 to 171; 27 of 50 page routes over the 170 KB E-03 content budget.

**CSS** (first load, the same on every route; two files, node zlib gzip -9 like `first-load-js.mjs`):

| File | Raw | Gzip |
|---|---|---|
| main stylesheet | 264,768 B | 40,749 B |
| second stylesheet | 1,552 B | 595 B |
| **Total** | 266,320 B | **41,344 B (40.4 KB)** |

The code map measured 41,272 B on `4d794e4`. The 72 B difference is the spec itself: Tailwind's automatic source
detection scans `docs/**`, so class names quoted in `round14-spec.md` (`after:bg-gold`, `scroll-mt-28`, ...) were
generated as CSS. A1 stops that (`@source not '../../docs'`).

**Fonts per page** (Chromium, every font response's body; 19 listed pages of spec 10, 390 x 844 and 1440 x 900,
light theme, reduced motion):

| Pages | Files | Bytes |
|---|---|---|
| 13 of 19 at 390 and 18 of 19 at 1440 | Hanken Grotesk (preloaded) + Geist Mono | 34,704 + 14,416 = 49,120 |
| `/en/help`, `/en/corporate/leadership`, `/en/guides`, `/en/credits` at 390 | Hanken only | 34,704 |
| `/en/kul/shop-dine/charlotte-tilbury` at 1440 | Hanken + Geist Mono + Fraunces (the outlet monogram) | 116,424 |

One preload on every page: `hanken_grotesk_latin_wght_normal-s.p.3241148m1u9do.woff2`.

**Layout shift** (`scripts/qa/layout-shift.mjs http://localhost:3660 3`, `/en` and `/ms` on 390 x 844, Pixel 7 and
1440 x 900, 3 runs each):

| Run | Worst CLS |
|---|---|
| normal CPU | 0 on all 18 loads |
| `CPU=4` | 0.0106 (`/ms` desktop, one run of three: 0.0106 / 0 / 0.0004); every other load 0 |

**Type sizes** (`scripts/qa/type-sizes.mjs`, 310 pages: the sitemap plus My journey and a flight page, MH 2626 saved,
clock 18 November 09:40). A-14 (at most 8 sizes) was already failing at HEAD:

| Width | Distribution (sizes: pages) | Pages over 8 |
|---|---|---|
| 390 | 4: 2, 5: 2, 6: 92, 7: 125, 8: 85, **9: 4** | `/en/pen`, `/ms/pen`, `/en/bki`, `/ms/bki` (12 13 14 16 18 20 22 26 38) |
| 1440 | 4: 2, 6: 48, 7: 132, 8: 58, **9: 70** | 70: the hubs (`/en/facilities`, `/en/flights`, `/en/help`, ...), all guides, `/en/kul/map`, `/en/kul/transport`, `/en/kul/parking`, `/en/kul/transit`, every outlet page, `/en/corporate/about`, `/en/corporate/business` (typically 12 13 14 16 18 21 22 28 56) |

**axe** (`@axe-core/playwright` 4.14, the tags of `e2e/support/axe.ts`: WCAG 2.0/2.1/2.2 A and AA), the 19 listed
pages of spec 10 (`/en`, `/ms`, `/en/kul`, `/en/pen`, `/en/kul/flights`, `/ms/kul/flights`, `/en/kul/shop-dine`,
`/ms/kul/shop-dine`, `/en/kul/shop-dine/charlotte-tilbury`, `/en/kul/lounges`, `/en/kul/facilities`,
`/en/kul/parking`, `/en/kul/transit`, `/en/help`, `/en/corporate/leadership`, `/en/guides`, `/en/notices`,
`/en/credits`, `/en/about-this-prototype`) at 390 and 1440, light, reduced motion, after scrolling to the end:
**0 violations on all 38 scans**.

**Lighthouse**: round 13's reports in `docs/qa/lighthouse-round13/` are the reference (not re-run here).

**T-T8 reference** (font responses held 3 s, CLS summed to 5.5 s, 2 runs, method in A1): `/en/kul/flights` 0 at
390 and 0.00314 at 1440. The 0.00314 is not the font: it is the board's header row (`span.max-sm:sr-only`,
`div.contents`) settling about 0.5 s after load, with or without the delay.

### Packages

`npm install --save-exact motion@14.14.0` and `npm install --save-dev --save-exact svgo@4.1.0`. `npm ls motion svgo`:
`motion@14.14.0` (with `framer-motion@14.14.0`, `motion-dom@14.14.0`, `motion-utils@14.7.0`) and `svgo@4.1.0`.
`package.json` pins both exactly. `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities (the two
development-only advisories, `cross-spawn` and `minimatch`, were already in the lockfile).
