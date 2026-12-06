# Photography

The photo library for the visual redesign: what it should contain, the licence rules, how the photos are chosen and processed, and how to replace them with Malaysia Airports' own photography later.

Code: `src/content/images.ts` (the library and its helpers), `src/content/images.test.ts` (the checks), `public/images/` (the files), `/[lang]/credits` (`src/app/[lang]/credits/page.tsx`, copy in `src/lib/i18n/features/credits.ts`).

## Status: 47 photographs (round 13, 6 December 2026)

**Round 13 (6 December 2026, `docs/qa/fixes/round13.md`, "First screens and polish") added one photograph and re-encoded ten.** The client asked for the home's motion to be "KLIA and rimba": KLIA's landing clip followed by a slow cross-fade into a Malaysian rainforest canopy photograph, as one loop ("the airport in the forest, the forest in the airport"). Commons has no video of KLIA's terminals or of Malaysian rainforest, so the forest is a photograph, `endau-rompin-canopy` (below, "Round 13: the rainforest canopy"), and the home's clip is `klia-rimba` ("Video", "Round 13"). To keep `public/images` under its 14 MiB test, ten of the largest files were re-encoded from their own JPEGs at mozjpeg quality 76 (same size and crop; 39.6 to 44.4 dB PSNR against the files they replace; 367,698 bytes saved): `klia-t1-aerial`, `klia-t1-canopy`, `kuching-waterfront`, `penang-bridge`, `lgk-terminal`, `petronas-skybridge`, `klia-tower`, `mount-kinabalu`, `langkawi-sky-bridge`, `aircraft-malaysia-airlines`. `public/images` (photographs): 47 files, **14,668,129 bytes**, 11,935 bytes under the limit.


**Round 11 (5 and 6 December 2026) added no photograph and re-encoded none.** It added two kinds of media outside this library: **three video clips** from Wikimedia Commons for the key pages' moving heroes, with their posters (`public/video/`, "Video (round 11)" below), and **28 leadership portraits**, Malaysia Airports' own published photographs used as client material (`public/images/corporate/`, "Leadership portraits" below). Measured in verification round eleven (`docs/qa/verification.md`, R11-3 and R11-6): `public/images` photographs 46 files, 14,648,617 bytes (unchanged, 31 KB under the 14 MiB test); `public/images/corporate` 28 files, 158,171 bytes; `public/video` 15 files, 9,043,205 bytes. The server HTML of 844 pages references 77 image files (46 photographs, 28 portraits, 3 clip posters) through 1,344 distinct image URLs, each answering 200 as AVIF; `/en/credits` and `/ms/credits` credit all 46 photographs, the 3 clips and the 28 portraits.


The library holds **46 photographs from Wikimedia Commons by 33 photographers**. Round ten added 16 to the 30 below, for the coming-soon pages (client request 4): 14 regional photographs in polish 0 and two shore photographs in polish 3, each with its author, licence and reason in the two sections of those names further down. The 16 are by 16 photographers, one of whom (Angah hfz) already had a photograph in the first 30, so the round brought 15 new names.

| Licence | All 46 | Of the 16 added in round 10 |
|---|---|---|
| CC BY-SA 4.0 | 23 | 6 |
| CC BY-SA 3.0 | 11 | 3 |
| CC BY-SA 2.0 | 3 | 2 |
| CC BY 4.0 | 3 | 1 |
| CC BY 2.0 | 3 | 3 |
| CC0 1.0 | 3 | 1 |

Measured in verification round ten (`docs/qa/verification.md`, R10-6): `public/images` holds 46 files, **14,648,617 bytes**, 31 KB under the 14 MiB (14,680,064 bytes) limit in `images.test.ts`; `/en/credits` and `/ms/credits` each show 46 thumbnails with complete credits. The next photograph (a licensed one of Labuan is the first wanted) needs a file out or a smaller export first. How the coming-soon and network pages choose among them: `docs/design/design-system.md`, section 8.1.

### The first 30 (22 to 23 November 2026), colour-graded as one set (redesign 1c)

The library held **30 photographs from Wikimedia Commons**, every one looked at before it was chosen, its licence and author read from its file page, and processed as in "Procedure". On 23 November (redesign 1c, `docs/qa/fixes/redesign1c.md`) every file was re-exported from the downloaded Commons file with one subtle colour grade (see "Colour grade"), and each credit now says "colour-graded". `public/images` was then **11.45 MB** (12,004,275 bytes; limit 14 MiB). `images.test.ts` passed (7 of 7), including "at least 24 photos and every use covered" and the check that every credit records the grade.

How the photos are used (all ids and lists in `src/content/images.ts`; this section follows the code):

- **Home hero** (`HOME_HERO_IMAGES`, the first is shown): `mount-kinabalu`, then `klia-t1-aerial`, `klia-t1-roof`. Chosen in redesign 1c by judging six library photographs in place, behind the real headline and search, at 1,440 × 900 and 390 × 844: the roof canopies (overcast, gloomy under the veil), the 2026 aerial and the roofline across the airfield (grey texture under the scrims), Mount Kinabalu at sunset (warm, the summit fills the phone band under the header), the Petronas Towers (stood behind the headline) and the apron at night (an airline's aircraft as the subject). Framing per breakpoint: `HOME_HERO_FRAMING` in `src/components/home/hero-backdrop.tsx`.
- **Airport heroes** (`AIRPORT_HERO_IMAGES`, the airport's own photographs first; the first is shown): KLIA `klia-t1-aerial`, `klia-t1-airfield`, `klia-t1-canopy` (redesign 1c: the aerial, judged in place against the roofline, the roof canopies, the ceiling and the jets taxiing past Terminal 1); Penang `pen-terminal`, `penang-bridge`; Kota Kinabalu `bki-terminal`, `mount-kinabalu`; Langkawi `lgk-terminal`, `langkawi-beach`; Kuching `kch-terminal`, `kuching-waterfront`. Framing and the strength of the cinematic shade per photograph: `HERO_FRAMING` in `src/components/airport/airport-backdrop.tsx` (see "Text over the photos").
- **Every other airport** (Subang, Ipoh, Tawau and the rest) gets `FALLBACK_HERO` = `wing-window`: a wing above islands on a flight from Kuching to Kuala Lumpur. It shows no airport, and its alt text does not claim the islands are Malaysian (the file does not say).
- **Home place cards** (`placePhoto` in `src/components/home/destination-card.tsx`): the place's photographs in credits order, the ones in `PLACE_PREFERENCE` first, never the home hero: KLIA Terminal 1 `klia-t1-aerial`, KLIA Terminal 2 `klia2-terminal`, Penang `penang-bridge`, Kota Kinabalu `bki-airfield` (Mount Kinabalu is the hero), Langkawi `langkawi-beach`, Kuching `kuching-waterfront`.
- **Destination cards** (`DESTINATION_IMAGES`, also the style guide's pool): `kl-petronas`, `penang-bridge`, `mount-kinabalu`, `langkawi-beach`, `kuching-waterfront`, `langkawi-sky-bridge`, `george-town-blue-mansion`.
- **Discover** (`DISCOVER_IMAGES`; the home's shop and dine strip takes its food photographs and `george-town-street`): `klia-t1-roof`, `nasi-lemak`, `klia-ekspres`, `satay`, `petronas-skybridge`, `khoo-kongsi`, `langkawi-eagle-square`, `george-town-street`, `langkawi-paddy`, `apron-night`, `aircraft-malaysia-airlines`, `klia-t1-aerial`.
- **Airports directory** (`/airports`; `DIRECTORY_IMAGES`, else the airport's first hero): KLIA `klia-t1-aerial`, Penang `pen-terminal`, Kota Kinabalu `bki-airfield`, Langkawi `langkawi-beach`, Kuching `kch-terminal`. Redesign 1c: these five (the international group) open the page as a mosaic of large photo cards above the search and the filters.
- **Explore cards on an airport overview** (`EXPLORE_IMAGES`): KLIA Flights `apron-night`, Terminal map `klia-tower` (redesign 1c: the aerial is now the hero), Shops and food `nasi-lemak`, Lounges `klia-t1-canopy`; Penang Flights `pen-terminal`, Shops and food `george-town-street`; Kota Kinabalu Flights `bki-airfield`; Kuching Flights `kch-terminal`.
- In the library and credited but in no list at the time: `aircraft-terminal-1` (two airlines' liveries are the subject; keep it for a flights page or drop it). Round 10 uses it as the Flights network page's hero and as KLIA's card on the coming-soon and network pages of every section except flights.

### Colour grade (redesign 1c)

One grade for the whole set, so the Wikimedia photographs (18 photographers, 2010 to 2026, overcast and sunny) read as one brand. It is subtle by design: nothing a visitor would call a filter. Script: `grade.mjs` (session scratch folder of the redesign 1c log), run on the downloaded Commons files with the same crops, sizes and JPEG settings as the original export; the grade sits between the resize and the encode, on 8-bit sRGB:

1. **Levels, adaptive but limited**: the 0.5th and 99.5th luminance percentiles move half way towards 4/255 and 246/255, each by at most 12/255. Hazy files gain depth (`klia-t1-aerial` black point 24 → 14, `klia-t1-airfield` and `bki-airfield` 35 → 23, `wing-window` 35 → 23); files that already reach black and white are left almost alone.
2. **Consistent contrast**: the spread of luminance is pulled a third of the way towards a standard deviation of 0.215, limited to ×0.94 to ×1.10, around the photograph's own mid-grey (flat files such as the aerial, the tower, the bridge and the skybridge ×1.10; contrasty ones such as the roof canopies and Mount Kinabalu ×0.94).
3. **Controlled highlights**: above 0.72 the tone curve rolls off smoothly so that white maps to 0.96: skies, clouds and white roofs keep their detail and nothing clips.
4. **Slight warmth**: red ×1.018 (+1/255), blue ×0.968, weighted by lightness, so the light tones warm a little and the shadows stay neutral.
5. **Vibrance +6 %**: more for muted colours than for saturated ones.

Every credit's `modified` is now "resized and colour-graded" or "cropped, resized and colour-graded", the credits page says "Resized, colour-graded and compressed" (Malay "Saiz diubah, warna dilaraskan dan dimampatkan"), and its note on changes describes the grade. The licences are unchanged; ShareAlike files are shared under the same licence as before.

### Chosen

Licence, author and date are as the Commons file page states them (author without markup; "CEphoto, Uwe Aranas" is that photographer's requested credit line). Dual-licensed files (GFDL and CC BY-SA) are used under their CC BY-SA licence.

| Id | What it shows (alt text, English) | Photographer, licence, date taken | File |
|---|---|---|---|
| `klia-t1-canopy` | White branching columns under the timber-lined roof above the C gates at KLIA Terminal 1, Sepang | Eugene Ormandy, CC0 1.0, 9 May 2024 | 2560×1229, 573 KB, cropped |
| `klia-t1-aerial` | KLIA Terminal 1 from the air: the main terminal roof and the gate building, with aircraft parked alongside, Sepang | Yu Chu Chin, CC BY-SA 4.0, 15 January 2026 | 2560×1707, 580 KB |
| `klia-t1-roof` | Curved roof canopies on tapered columns along the outside of the KLIA Terminal 1 main building, Sepang | Descon7, CC BY-SA 3.0, November 2010 | 1920×1440, 184 KB |
| `klia-t1-airfield` | The roofline of KLIA Terminal 1 seen across the airfield, with forested hills behind, Sepang | Pangalau, CC BY-SA 4.0, 26 March 2023 | 2560×1348, 275 KB, cropped (re-derived from the 3,840 px bucket in polish 3 of round 10; was 1920×1011, 182 KB) |
| `klia-tower` | The KLIA air traffic control tower beside the airport hotel, seen from the air, Sepang | Yu Chu Chin, CC BY-SA 4.0, 15 January 2026 | 1920×1280, 419 KB |
| `klia2-terminal` | An AirAsia aircraft at a gate of KLIA Terminal 2, with the control tower behind, Sepang | Pangalau, CC BY-SA 4.0, 26 March 2023 | 1920×1280, 168 KB |
| `aircraft-malaysia-airlines` | A Malaysia Airlines Airbus A330 in a Malaysian flag livery at KLIA, Sepang | Bahnfrend, CC BY-SA 4.0, 23 February 2025 | 2560×1441, 318 KB |
| `apron-night` | An AirAsia Airbus A320neo at a passenger bridge on the apron at KLIA at night, Sepang | Bahnfrend, CC BY-SA 4.0, 18 August 2024 | 1920×1279, 227 KB |
| `aircraft-terminal-1` | Malaysia Airlines and Batik Air jets on the taxiway in front of KLIA Terminal 1, Sepang | Bahnfrend, CC BY-SA 4.0, 23 February 2025 | 1920×1069, 252 KB |
| `klia-ekspres` | A KLIA Ekspres train, the non-stop rail service between KL Sentral and KLIA | Wei Kakurai, CC BY-SA 4.0, 20 August 2022 | 1920×1200, 359 KB |
| `penang-bridge` | The Penang Bridge across the Penang Strait on a misty morning | HundenvonPenang, CC BY-SA 4.0, 23 December 2024 | 2560×1920, 551 KB |
| `pen-terminal` | Penang International Airport across the airfield, with Bayan Lepas and the hills of Penang Island behind | HundenvonPenang, CC BY-SA 4.0, 8 December 2024 | 2560×1689, 637 KB, cropped |
| `george-town-blue-mansion` | Louvred windows on the indigo walls of the Cheong Fatt Tze Mansion, the Blue Mansion, George Town, Penang | CEphoto, Uwe Aranas, CC BY-SA 3.0, 8 January 2014 | 1920×1280, 314 KB |
| `george-town-street` | A bicycle stall selling coconuts on Lebuh Penang, George Town, Penang | CEphoto, Uwe Aranas, CC BY-SA 3.0, 8 January 2014 | 1920×1280, 475 KB |
| `khoo-kongsi` | Carved and gilded roof beams inside the Khoo Kongsi clan house, George Town, Penang | Supanut Arunoprayote, CC BY 4.0, 15 January 2020 | 1920×1280, 583 KB |
| `mount-kinabalu` | Mount Kinabalu in the evening light above forested hills, Sabah | Angah hfz, CC BY-SA 4.0, 2 March 2019 | 2560×1707, 455 KB |
| `bki-terminal` | The entrance of Kota Kinabalu International Airport, with flowering shrubs in front | CEphoto, Uwe Aranas, CC BY-SA 3.0, 19 April 2015 | 2560×1585, 643 KB |
| `bki-airfield` | Terminal 1 of Kota Kinabalu International Airport across the airfield, with mountains behind | Jahurz93, CC BY 4.0, 27 January 2025 | 1920×1080, 348 KB |
| `langkawi-beach` | Rocks, palms and white sand at Pantai Cenang, Langkawi | NickLubushko, CC BY-SA 4.0, 1 March 2015 | 1920×1080, 305 KB |
| `lgk-terminal` | The departures entrance of Langkawi International Airport, signed Perlepasan and Departure | CEphoto, Uwe Aranas, CC BY-SA 3.0, 13 January 2014 | 2560×1327, 363 KB |
| `langkawi-sky-bridge` | The curved Langkawi Sky Bridge hanging from a single pylon above the rainforest of Gunung Mat Cincang | Engin Akyurt, CC0 1.0, 18 November 2016 | 1920×1281, 385 KB |
| `langkawi-eagle-square` | The eagle statue at Dataran Helang (Eagle Square), Kuah, Langkawi, framed by white gateways | CEphoto, Uwe Aranas, CC BY-SA 3.0, 12 January 2014 | 1920×1280, 230 KB |
| `langkawi-paddy` | Green rice paddies and a scarecrow below forested hills on Langkawi | CEphoto, Uwe Aranas, CC BY-SA 3.0, 12 January 2014 | 1920×1280, 538 KB |
| `kuching-waterfront` | The Sarawak State Legislative Assembly building across the Sarawak River from the Kuching Waterfront, with a river boat | CEphoto, Uwe Aranas, CC BY-SA 4.0, 16 July 2017 | 2560×1707, 526 KB |
| `kch-terminal` | The curved roof canopies of the terminal at Kuching International Airport | Medelam, CC BY-SA 4.0, 28 July 2024 | 1920×1533, 511 KB |
| `kl-petronas` | The Petronas Twin Towers and Menara Kuala Lumpur rising above the trees of Kuala Lumpur | CEphoto, Uwe Aranas, CC BY-SA 3.0, 8 August 2012 | 1920×1280, 344 KB |
| `petronas-skybridge` | The skybridge between the two Petronas Twin Towers, seen from below, Kuala Lumpur | Marcin Konsek, CC BY-SA 4.0, 6 March 2016 | 1920×1280, 358 KB |
| `nasi-lemak` | A plate of nasi lemak with fried chicken, a fried egg, sambal, cucumber and peanuts, and a young coconut to drink | مانفی, CC BY-SA 4.0, 5 September 2015 | 1920×1289, 266 KB |
| `satay` | Skewers of satay with peanut sauce, nasi impit rice cakes and cucumber | LoneCK88, CC BY-SA 4.0, 2 December 2018 | 1920×1440, 350 KB |
| `wing-window` | An aircraft wing above islands and scattered cloud, seen from a window seat on a flight from Kuching to Kuala Lumpur | Marufish from Alor Setar, Malaysia, CC BY-SA 2.0, 16 May 2015 | 2560×1920, 279 KB, cropped |

Crops (also in each entry's `credit.crop`): `klia-t1-canopy` keeps the upper 64 percent (roof and columns; leaves out the walkway, passengers and construction hoardings); `klia-t1-airfield` keeps the upper 79 percent (leaves out the tail of a parked aircraft); `pen-terminal` keeps the upper 88 percent (leaves out foreground rooftops); `wing-window` keeps the upper-left 86 percent (leaves out the edge of the cabin window).

Dates worth knowing: `klia-t1-roof` (2010), `kl-petronas` (2012), the CEphoto photos of George Town, Langkawi and Kota Kinabalu (2014 to 2015) and `langkawi-beach` (2015) are older, but each shows something that has not changed (the KLIA roof, the towers, heritage buildings, a beach, the airport buildings). The 2009 Kuala Lumpur skyline was rejected for that reason (see "Rejected"). Recheck `lgk-terminal` and `bki-terminal` against the airports today before a public launch.

Quality and size: JPEG quality 80 (mozjpeg, progressive, sRGB, metadata stripped); 76 for `pen-terminal` and `bki-terminal` and 74 for `khoo-kongsi`, the three most detailed files. Heroes are saved at 2,560 px on the long edge, cards at 1,920 px. Four photos are 1,920 px because that is the largest version this environment could download (see "Access"): `klia-ekspres`, `langkawi-beach`, `kch-terminal` and `kl-petronas`; `kch-terminal` is an airport hero at 1,920 px and is sharp at that size. Since redesign 1c the home hero (`mount-kinabalu`) and KLIA's hero (`klia-t1-aerial`) are 2,560 px files; `klia-t1-roof` and `klia-t1-airfield`, heroes until then, stay 1,920 px (their originals are 3,840 px if either leads again). The sizes in the table are after the colour grade.

### Text over the photos

How the words stay legible over a photograph (code: `src/app/globals.css`, `src/components/airport/airport-backdrop.tsx`, `src/components/home/hero-backdrop.tsx`):

- **Airport heroes from 1,024 px (redesign 1c)**: one cinematic shade over the whole photograph (`hero-shade`), not a panel behind the words. Left to right it is dark under the words' column (`min(56rem, 60vw)` from the page's text edge) and falls with an eased curve over the rest of the width, so the right of the picture keeps almost all its light; a bottom gradient sinks the photograph into the band's midnight under the search, and a light top veil meets the header. Per photograph, `HERO_FRAMING` sets the wide-screen framing (the subject in the open right half) and the shade's strength (`shade`, default 0.66 where the fall starts; 0.7 for the bright skies of `klia-t1-airfield` and `wing-window`). High contrast raises it to 0.86. Below 1,024 px the words keep their feathered scrim; on phones the photograph is a band above the words.
- **Home hero**: the veil under the header, a feathered scrim behind the headline and a bottom third behind the glass tiles; the search, the mode switch, the tiles and "Departing now" are panels of their own.
- **Cards** (destinations, discover, directory, Explore): a scrim only under the words, fading out 3rem above them.

Measured on the redesign 1c production build (`docs/qa/fixes/redesign1c.md`, item 1; the integrate, polish and verification method: every visible text run over a photograph, the brightest 1 % of the pixels behind it, large text held to 4.5:1 as well): **3,559 runs on 120 page loads, 0 under 4.5:1**, lowest 5.36:1 (the home's gold line "rancang perjalanan anda." at 1,440 px). Pages: the home, the six airport heroes (KLIA, Penang, Kota Kinabalu, Langkawi, Kuching, and Subang for the fallback), the directory and the credits page; 390, 1,280, 1,440 and 1,920 px; light, dark, high-contrast light and dark; English and Malay. Over the airport heroes: every `h1` 7.01 or more, "All airports" 6.29 or more, "Find a flight at …" 9.47 or more. axe: 0 violations on all 120 loads.

Known weakness: Langkawi's photograph (`lgk-terminal`) has "Perlepasan / Departure" across its top third, which sits behind the words on wide screens (legible, 6.29:1 or more, but busy). Its beach (`langkawi-beach`, the directory's card) would make a calmer hero; or replace the file with Malaysia Airports' own photograph.

### Access and request counts (22 to 23 November)

All requests used the agreed User-Agent `MAHBConceptPrototype/1.0 (https://github.com/athlon1987/fullstack-nanodegree-vm) image-research`, no cookies or referrer, at least one second apart (later 2 to 20 s after refusals), with a counter on disk and a hard stop at 500.

| | Requests | Refused (HTTP 429) |
|---|---|---|
| Category pages (`/wiki/Category:…`, 49 categories) | 49 | 0 |
| Candidate previews at 1,280 px (117 files; 6 of the requests through `Special:FilePath`) | 128 | 10 |
| File pages for licence and author (`/wiki/File:…`, 34 files) | 36 | 2 |
| Commons API (one batched `titles=` request) | 1 | 1 (so no further API use) |
| Chosen files: 3,840 px bucket (25) | 27 | 2 |
| Chosen files: through `Special:FilePath?width=2560` (1) | 13 | 12 |
| Chosen files: originals on upload.wikimedia.org | 2 | 2 |
| Chosen files: 1,920 px bucket (4) | 4 | 0 |
| A direct 2,560 px thumbnail (HTTP 400, see below) | 1 | 0 |
| **Total requests sent** | **261** | **29** |

Counting every redirect hop as a request (a `Special:FilePath` request is three), the total is **299 of the 500 allowed**.

What works from this environment (for the next pass): category and file pages on commons.wikimedia.org; thumbnails from **thumb.wikimedia.org** at the standard widths (1,280, 1,920 and 3,840; `/wikipedia/commons/thumb/<a>/<ab>/<name>/<width>px-<name>`, one request with no redirect). Thumbnails there are refused (429) after bursts of about ten, so pace them at 6 s or more. A non-standard width (2,560) is refused with HTTP 400, and `Special:FilePath?width=2560` redirects to the 3,840 bucket, so the 3,840 bucket was the source for every chosen file wider than 3,840 px (resized here to 2,560 or 1,920). Originals on upload.wikimedia.org and `Special:FilePath` for files no wider than 3,840 px were refused, so those four files come from the 1,920 bucket. The Commons API refused its one request, as this morning. Thumbnails on upload.wikimedia.org were refused for uncached sizes.

## Polish 0 (round 10): 14 regional photographs for the coming-soon pages

The critique of round ten (`docs/design/critique-round10-0.md`, blocker 1) found one photograph, `wing-window`, opening 221 of 269 coming-soon pages. The library now holds **44 photographs**: 14 new ones of places in each airport's own region, chosen, checked and processed as in "Procedure" (looked at full size, licence and author read from the file page, one colour grade, alt text in both languages). They are `place: 'my'` and `subject: 'destination'` (never an airport, so no page can pass one for its own terminal) and carry `region` (`peninsular`, `sabah`, `sarawak`) and, where it applies, `near` (the airport they are closest to).

| id | Where | Author, licence | Near |
|---|---|---|---|
| `mulu-pinnacles` | The Pinnacles, Gunung Mulu National Park | Nur Nafis Naim, CC BY-SA 4.0 (2019) | MZV |
| `mulu-cave` | A show cave at Mulu (upper 92 % kept: leaves out the photographer's signature) | Eric Lanning, CC BY 2.0 (2016) | MZV |
| `niah-cave` | The main entrance to the Niah Caves at sunset | Starlightchild, CC BY-SA 3.0 (2009) | MYY |
| `bario-rice-fields` | Rice fields at Bario | Labang Longhouse Lodge (as the file credits), CC BY-SA 3.0 (2014) | BBN |
| `bario-morning-mist` | Morning mist at Bario | Intrepid Navigator, CC0 1.0 (2014) | BBN |
| `kapit-wharf` | Speedboats and longboats at Kapit wharf | Michael Goodine, CC BY 2.0 (2009) | KPI |
| `mataking-island` | Mataking island, off Semporna | Angah hfz, CC BY-SA 4.0 (2018) | SMM |
| `danum-valley` | Morning fog over Danum Valley | Christopher Michel, CC BY 2.0 (2018) | LDU |
| `tip-of-borneo` | The Tip of Borneo, Kudat | Pavel Kirillov, CC BY-SA 2.0 (2015) | KUD |
| `sandakan-dusk` | Sandakan at dusk | V. Epiney, CC BY-SA 2.0 (2013) | SDK |
| `cameron-highlands` | A tea plantation in the Cameron Highlands | DerYang2004, CC BY-SA 4.0 (2019) | (none) |
| `melaka-river` | The Melaka River | Philip Nalangan, CC BY 4.0 (2006) | MKZ |
| `redang-beach` | White sand at Pulau Redang | Azreey, CC BY-SA 4.0 (2018) | RDN |
| `perhentian-coral-bay` | Coral Bay, Perhentian Kecil | DTravel AU, CC BY-SA 3.0 (2013) | (none) |

- **Assignment** (`NETWORK_CHOICE` in `src/components/coming-soon/coming-soon-model.ts`): deterministic, airport by airport in network order, the coming-soon sections first; an unused photograph near the airport first, then the least used in its region (Labuan counts as Sabah); shops and food keep the two dishes, alternating. Result in English: 276 coming-soon pages, no photograph on more than 19 (6.9 %); `coming-soon-model.test.ts` now asserts at most 10 % per photograph and a regional photograph only in its own region.
- **Caption**: a regional photograph says so: "Illustrative photograph of the region, not of the airport: {alt}." (`comingSoonPages.photoNoteRegional`, Malay "Gambar hiasan kawasan ini, bukan lapangan terbangnya").
- **Files**: 1,600 px wide at mozjpeg quality 68, the four heaviest at 1,440 px and quality 66 (`mulu-pinnacles`, `kapit-wharf`, `cameron-highlands`, `melaka-river`), 2.52 MB together; `public/images` is 14,525,408 bytes, under the test's 14 MiB limit (about 155 KB to spare: the next photograph needs one out, or a smaller export).
- **Requests**: about 90 to commons.wikimedia.org and upload.wikimedia.org (category and file pages, 330 px previews, then the 1,920 px thumbnails), paced at six seconds or more, with a generic client name; two answered 429 and were retried after a pause. The API was not used.
- **Rejected**: the Crystal Mosque at golden hour (watermark) and against blue sky (date stamp in the corner); a Rajang River sunset and a Perhentian afternoon (too small); Semporna and Labuan views in portrait.
- **Hub heroes** (`HUBS` in `section-hub.tsx`): flights now opens on `aircraft-terminal-1` (no longer unused), terminal maps on `klia-tower` (from the air) and parking on `klia-t1-aerial` (its car parks in the foreground) instead of `penang-bridge`.

## Polish 3 (round 10): two shore photographs, a setting per place, a sharper airfield

The critique after polish 2 (`docs/design/critique-round10-3.md`, issues 4 and 5) found Kuantan opening on Redang (225 km away, another state), Tioman and Labuan on `wing-window` on every page, Pangkor (an island) on tea hills, and the transport hub's `klia-t1-airfield` soft at 1440. The library now holds **46 photographs**.

| id | Where | Author, licence | Near | File |
|---|---|---|---|---|
| `kuantan-teluk-cempedak` | Boulders on the beach at Teluk Cempedak, Kuantan, below a forested headland | Dominic Nelson, CC BY-SA 4.0 (May 2024) | KUA | 1600×1067, quality 78, 247 KB |
| `tioman-beach` | Coconut palms on a sandy beach on Pulau Tioman, with a small rocky islet offshore | Matthias Bethke, CC BY-SA 4.0 | TOD | 1440×1080, quality 76, 334 KB |

- **Setting** (`setting` in `src/content/images.ts`: `island`, `coast`, `highland`, `city`, `river`, `forest`, `rural`) on every regional photograph. `nearbyPhotos` (`coming-soon-model.ts`) now keeps an island or coast airport (Langkawi, Penang, Pangkor, Redang, Tioman, Labuan; Kuantan, Kuala Terengganu, Kota Bharu) to photographs of a suitable setting, unless the photograph is of the airport's own place. Pangkor, with no island or coast photograph on its side within 250 km, now opens on the aviation photograph; Alor Setar opens on `langkawi-paddy` (Kedah rice country, now `place: 'my'`, `region: 'peninsular'`, `setting: 'rural'`).
- **Labuan** still opens on the aviation photograph: the one usable candidate found (a beach on Labuan, CC BY 2.0) would have taken the folder over the 14 MiB test limit, and nothing else in the library could shrink further without visible loss. It is the next photograph to add, with one heavy file out.
- **Room for the two new files**: `khoo-kongsi` (quality 74), `george-town-street` (`penang/lebuh-penang.jpg`, quality 78) and `langkawi-paddy` (quality 78) are now 1,600 px wide (card, strip and regional photographs; the regional set has been 1,600 px since polish 0); 400, 307 and 335 KB.
- **`klia-t1-airfield`** re-derived from the 3,840 px bucket: the same crop (upper 79 percent), 2,560×1348 at quality 80 (was 1,920×1011): the roof ribs and the tree line are sharp at 1440. See the table above.
- **Requests**: commons.wikimedia.org category and file pages and thumb.wikimedia.org thumbnails, paced, with a generic client name; the API answered 429 and was not used again.
- **Folder**: `public/images` is 14,648,617 bytes, under the 14 MiB (14,680,064) test limit.

## Round 11 (page defects): card photographs in turn, the Sarawak interior spread

No file was added or changed; the choices are in `src/components/coming-soon/coming-soon-model.ts` and tested in `coming-soon-photos.test.ts`. Counts are of the 271 airport-section pairs without content (the coming-soon pages, plus Penang's and Kota Kinabalu's "no map yet" pages), per language.

- **"Where this page is ready" cards** (`elsewhereCardImage`, `CARD_TURNS`): each ready airport's card takes that airport's own photographs in turn across the pages, chosen once in network order, so every build gives the same pages, and a page never shows one photograph twice (its hero and up to three cards). KLIA: `aircraft-terminal-1`, `klia-t1-canopy`, `klia-t1-aerial`, `klia-t1-airfield`, `klia-t1-roof`, `klia2-terminal`, `aircraft-malaysia-airlines`, `klia-tower`, and `klia-ekspres` on transport and parking only (`apron-night` is left out: the card frames are the bright ones). Penang: `penang-bridge`, `pen-terminal`, `khoo-kongsi`, `george-town-blue-mansion`, and `george-town-street` (the coconut stall) on shops and food only, as polish 3 decided. Kota Kinabalu: `mount-kinabalu`, `bki-terminal`, `bki-airfield` (it is the nearest ready airport for most of Borneo, about 170 pages, so it needs all three). Langkawi and Kuching: their four and two photographs. Before: `aircraft-terminal-1` on 251 pages (92.6 %), `mount-kinabalu` on 169 (62.4 %). After: the most used card photograph is on 57 pages (21.0 %); KLIA's most used is on 32 (11.8 %). The network pages keep their curated frames (`cardImageFor`).
- **Sarawak interior heroes** (`sarawakTurns`): an airport in Sarawak whose only near place is another airport's own place now takes it in turn with the nearest other place within 250 km on its side, else with the aviation photograph. Mukah alternates the Kapit wharf with the Niah Caves; Sibu alternates it with `wing-window`; Kapit keeps its own wharf. `kapit-wharf` opens 21 pages (7.7 %, was 27, 10.0 %); Sibu shows it on 3 of 7 pages (was 6). `wing-window` opens 17 (6.3 %, was 14), `niah-cave` 17 (was 14).
- **Pangkor and Labuan** still open on the aviation photograph. Freeing room in the 14 MiB folder means re-encoding shared hero photographs while the same round adds the leadership portraits and moving heroes to the site's media; no photograph was re-encoded or added in this pass. They remain the next two photographs to add, each with its own licence, credit and alt in both languages as above.
- **Polish 0 (critique 11-0, issue 6): section-aware turns** (`CARD_TURNS.only`, `cardTurns`). KLIA's shops-and-food cards turn through the terminal buildings (canopy, roof, aerial), its parking and transport cards through `klia-ekspres`, the kerbside roof and the aerial view; Penang's parking and transport cards through the bridge road and the terminal, its shops and food through the street stall and the Blue Mansion. `coming-soon-photos.test.ts` keeps every card photograph under 25 % of the pages and checks that it fits the section.
- **Measured at the end of the round** (verification R11-11, the 269 English coming-soon pages): the most used card photograph is `khoo-kongsi` on 60 pages (22.3 %), then the Blue Mansion 58, Mount Kinabalu 57, the Kota Kinabalu terminal and airfield 56 each; KLIA's most used is `klia-t1-aerial` on 55 (20.4 %); 0 pages repeat a photograph; `kapit-wharf` opens 21 pages (7.8 %); `wing-window` opens Pangkor's 8, Labuan's 6 and Sibu's 3 pages.
- **Still wanted** (critique 11-1, issue 7): licensed photographs of Labuan's waterfront and Pangkor's jetty; a photograph of KLIA's shops or restaurants, for KLIA's shops-and-food cards; Penang's map, lounges and facilities cards on terminal photographs rather than heritage ones. Each needs room in the folder first: re-encoding two library photographs would free about 300 KB (critique's estimate, not measured).

## Contract for pages that show photos

- **Every lookup can be empty.** `heroForAirport()` returns `SiteImage | undefined`; the lists can be empty. Each photo slot needs a designed treatment without a photo (a deep solid or gradient panel of the same size), which is also what pages show today.
- **Reserve the space**: pass `width` and `height`, or use `fill` inside a box with a fixed aspect ratio. Never let a photo change the layout when it loads.
- **Text over a photo** must reach 4.5:1 against the darkest and the lightest part it can cover: use a scrim (a gradient from `rgb(0 0 0 / 0.65)`) or a solid or glass panel behind the text. Check it at both breakpoints, because `object-fit: cover` crops differently.
- **Crop with the focal point**: `style={{ objectPosition: objectPosition(image) }}`.
- **Alt text**: `image.alt[lang]`. Use `alt=""` only where the same words are visible next to the photo (as on the credits page) or the photo is purely decorative behind a heading that says the same.
- **Loading**: the largest above-the-fold photo gets `preload` (Next 16 replaces `priority`), everything else stays lazy. Give `sizes` that match the layout.
- **Motion**: no Ken Burns pans or zooms except the key pages' hero drift (round 11, `docs/design/design-system.md` 7.8), which never runs under `prefers-reduced-motion` or the site's own motion setting, pauses out of view and always has a Pause button. A clip's poster is a frame of the clip, not a library photograph.
- **Import from Server Components** and pass the one `SiteImage` to a Client Component as a prop: the blur placeholders make the module about 1 KB per photo.
- AVIF: `next/image` serves WebP only by default; `images: { formats: ['image/avif', 'image/webp'], qualities: IMAGE_QUALITIES }` in `next.config.ts` adds AVIF. The qualities (50, 55, 60, 65, 75) live in `src/components/ui/image-config.ts`: heroes 65 (55 on a phone), cards and the place band 60 (the band's phone strip 50), 75 the default.

## Licence rules

Accepted (`ALLOWED_LICENCES`): **CC0 1.0, public domain, CC BY 2.0, 2.5, 3.0, 4.0, CC BY-SA 2.0, 2.5, 3.0, 4.0.** Never NC (non-commercial), ND (no derivatives: we resize and crop), GFDL-only, fair use, "all rights reserved", or anything unclear.

For each file, read `prop=imageinfo&iiprop=url|size|extmetadata` and check:

- `LicenseShortName` is in the accepted set (a dual-licensed file qualifies if one of its licences does; record that one). `UsageTerms` agrees with it.
- `Artist` (or `Credit` when there is no artist) gives the author. Store it as the file credits it, without markup. If the file asks for a specific attribution line, use it.
- `Restrictions`: "personality" rights rule out photos where a person is identifiable; "trademarked" is acceptable when the mark is incidental (an airline livery on an aircraft at the gate), never when the photo would imply endorsement.
- No open deletion request on the file page and no doubt about the uploader being the author.
- `DateTimeOriginal`: prefer recent photos, because terminals change (signage, retail, the KLIA Aerotrain); an older photo must still show the place as it is.

Credits, as required by CC BY and CC BY-SA: the author, the licence with a link to the deed, a link to the original, and what was changed ("resized" or "cropped and resized", with the crop described). The credits page shows all four for every photo and explains reuse and ShareAlike.

## Shot list

The plan the research followed. What was actually chosen, and where the plan changed (no lounge or departure-board photo was looked for in the time and request budget; the KLIA tower is an aerial; Terminal 2 has one photo; KLIA Ekspres is the only rail photo), is in "Status".

About 30 photos, the best rather than the most. Heroes at least 2,400 px wide, cards at least 1,600 px, landscape. Saved at 2,560 px on the long edge (or the original if smaller), JPEG quality 80 (mozjpeg), sRGB, metadata stripped; the folder must stay under 14 MB (about 450 KB a photo; save cards at 1,920 px if needed, and record it).

| Group | Suggested id and file | Place | Subject | Use |
|---|---|---|---|---|
| klia | `klia-t1-canopy`, `klia/terminal-1-canopy` | kul | terminal | Home hero, KLIA hero: the main terminal's roof canopy over the departure hall, wide |
| klia | `klia-t1-departure-hall`, `klia/terminal-1-departure-hall` | kul | terminal | KLIA hero, discover |
| klia | `klia-t1-dusk`, `klia/terminal-1-dusk` | kul | terminal | Home hero candidate: the main terminal from outside at dusk |
| klia | `klia-satellite-forest`, `klia/satellite-rainforest` | kul | terminal | Discover: the rainforest garden in the satellite building |
| klia | `klia-satellite-concourse`, `klia/satellite-concourse` | kul | terminal | Section background |
| klia | `klia-tower`, `klia/control-tower` | kul | airside | Flights section background |
| klia2 | `klia2-concourse`, `klia2/concourse` | kul | terminal | KLIA Terminal 2 hero |
| klia2 | `klia2-exterior`, `klia2/exterior` | kul | terminal | Terminal 2 card |
| aircraft | `aircraft-malaysia-airlines`, `aircraft/malaysia-airlines-klia` | kul | aircraft | Flights hero |
| aircraft | `aircraft-airasia`, `aircraft/airasia-klia2` | kul | aircraft | Flights card |
| aircraft | `apron-dusk`, `aircraft/apron-dusk` | kul | airside | Section background |
| rail | `klia-ekspres`, `rail/klia-ekspres` | kul | rail | Getting there hero |
| penang | `pen-terminal`, `penang/airport-terminal` | pen | terminal | Penang hero, only if a good licensed photo exists |
| penang | `penang-bridge`, `penang/penang-bridge` | pen | destination | Destination card, Penang hero fallback |
| penang | `george-town`, `penang/george-town-shophouses` | pen | destination | Destination or discover card |
| sabah | `bki-terminal`, `sabah/kota-kinabalu-terminal` | bki | terminal | Kota Kinabalu hero, if one exists |
| sabah | `mount-kinabalu`, `sabah/mount-kinabalu` | bki | destination | Destination card, Kota Kinabalu hero fallback |
| langkawi | `lgk-terminal`, `langkawi/airport-terminal` | lgk | terminal | Langkawi hero, if one exists |
| langkawi | `langkawi-sky-bridge`, `langkawi/sky-bridge` | lgk | destination | Destination card |
| langkawi | `langkawi-beach`, `langkawi/pantai-cenang` | lgk | destination | Destination card, Langkawi hero fallback |
| kuching | `kch-terminal`, `kuching/airport-terminal` | kch | terminal | Kuching hero, if one exists |
| kuching | `kuching-waterfront`, `kuching/waterfront` | kch | destination | Destination card, Kuching hero fallback |
| kualaLumpur | `petronas-towers`, `kuala-lumpur/petronas-towers-dusk` | kul | destination | Home hero candidate, destination card |
| kualaLumpur | `kl-skyline`, `kuala-lumpur/skyline` | kul | destination | Destination card |
| food | `nasi-lemak`, `food/nasi-lemak` | my | food | Shops and food, discover |
| food | `satay`, `food/satay` | my | food | Discover |
| food | `roti-canai`, `food/roti-canai` | my | food | Discover |
| klia | `klia-lounge-or-retail`, `klia/lounge` | kul | interior | Only if a properly licensed photo exists with no identifiable people |
| travel | `wing-sunset`, `travel/wing-sunset` | my | atmosphere | `FALLBACK_HERO`: a wing at sunset, described as over Malaysia only if the file says so |
| travel | `departure-board`, `travel/departure-board` | my | atmosphere | Flight pages background |

Rules the tests enforce: an airport's hero list holds only photos whose `place` is that airport; `FALLBACK_HERO` has `place: 'my'` and is not a terminal or interior, so Subang, Ipoh, Tawau and the rest never show another airport's terminal under their name. Kuala Lumpur photos are tagged `kul` (the city KLIA serves), so they are never used for Subang.

Search queries (CirrusSearch, File namespace, `filetype:bitmap`, 40 results each with `extmetadata`): "Kuala Lumpur International Airport terminal interior", "KLIA main terminal building exterior", "KLIA satellite building", "KLIA satellite jungle boardwalk rainforest", "KLIA control tower", "klia2 terminal", "Malaysia Airlines Kuala Lumpur International Airport", "AirAsia klia2", "KLIA Ekspres train", "Penang International Airport", "Penang Bridge", "George Town Penang heritage", "Kota Kinabalu International Airport", "Mount Kinabalu", "Langkawi International Airport", "Langkawi Sky Bridge", "Langkawi beach", "Kuching International Airport", "Kuching waterfront", "Petronas Towers Kuala Lumpur skyline", "nasi lemak", "satay Malaysia", "roti canai", "airport lounge Malaysia", "airplane wing sunset Malaysia".

## How a photo is chosen

Look at every candidate at 1,280 px before choosing (contact sheets for the first pass, then each shortlisted photo on its own). Choose for:

- **The brief**: deep, rich colour and cinematic light (dusk, blue hour, sun through the canopy), clean composition with room for a headline, sharp at full size.
- **Truth**: it shows exactly the place the alt text names, as it is now. No composites, no heavy filters, no misleading crops (a crop that removes another airline's aircraft is fine; one that makes a terminal look like another is not).
- **People**: crowds at a distance are fine and make terminals feel alive; no close-ups of identifiable people.
- **No** watermarks, burned-in text, heavy noise, blown highlights or crooked verticals that a crop cannot fix.
- **Text over it**: a calm area (sky, roof, floor) where a headline and scrim can sit.

Record each rejection with its reason in the table below (file, reason), so the next pass does not look at it again. Typical reasons: licence (NC, ND, GFDL-only), too small, portrait, soft or noisy, watermark, identifiable people, outdated (old signage, closed areas), poor composition, misrepresents the place.

### Rejected

117 candidates were looked at (1,280 px previews, contact sheets of six, then the shortlist one by one); 30 were chosen. The rest, so the next pass does not look at them again (file names as on Commons):

| File | Reason |
|---|---|
| KLIA 05.jpg | Service road, signs and parked vehicles; poor composition |
| KLIA 06.jpg | Hazy; empty road in the foreground |
| KLIA 07.jpg, KLIA 08.jpg | Overcast and flat, half the frame is grass; the aircraft are small |
| KLIA Terminal 1 05112025 07.jpg, 08.jpg | Direction signs fill the frame |
| KLIA Terminal 1 05112025 10.jpg | Check-in hall dressed with ASEAN 2025 event banners (will date); crowded |
| KLIA, Malaysia, May 2024 (1).jpg, (2).jpg | Taken through glass (reflections); (2) is mostly sky |
| KLIA Interior, Malaysia, May 2024 (1).jpg | Retail clutter and "coming soon" hoardings |
| KLIA Interior, Malaysia, May 2024 (2).jpg | Corridor dominated by fashion advertising with a model's face |
| Kuala Lumpur International Airport Interior, Malaysia, May 2024 (1).jpg | Good but plainer than the chosen canopy; passengers in mid-distance |
| KLIA Jungle Boardwalk, May 2024.jpg | A luxury boutique and a poster face dominate the foreground |
| Rain Forest in KLIA.jpg | Watermark ("©ReneVel"); no-smoking sign in the foreground |
| Terminal 1 of Kuala Lumpur International Airport, January 2023.jpg | Plain corridor with one passenger in the centre |
| Interior of main terminal building, KLIA, 2023 (01).jpg | Busy retail; children recognisable |
| KL International Airport, 2026 (01).jpg | A large name sign fills the frame (burned-in text) |
| Inside KUL Airport Satellite Terminal, July 2014 (1).jpg | Dated (2014 shop fronts); busy |
| KLIA-2.jpg | Fisheye distortion; bank advertising |
| KLIA control tower 2 2016 October.jpg | Fisheye distortion |
| KLIA2 2016 October.jpg | Night view dominated by roads and cars; 2016 |
| KLIA2 Airport at night.jpg | Dark and noisy |
| KLIA2 at the early dawn 1.jpg | Motion blur |
| Kuala Lumpur International Airport 2 2023 01.jpg | Same view as the chosen 2023 05, without its aircraft |
| View Over KLIA2.jpg | Hazy, low-contrast aerial |
| KLIA2 international departure hall 2016 September 1.jpg | 2016; crowd with close, recognisable passengers |
| AirAsia X Airbus A330 9M-XXU Kuala Lumpur 2024 (01).jpg | Cargo clutter in the foreground; the A320neo night shot is stronger |
| Aerial photograph of Malaysia on 15 January 2026 - 01.jpg | Hazy; the airport is a thin strip |
| Aerial photograph of Malaysia on 15 January 2026 - 03.jpg | Same subject as 04, less clean |
| KLIA ERL Station platform (211128) 01.jpg | Recognisable passengers; pandemic-era signs |
| Airliners Kuala Lumpur 2025 (02).jpg, (14).jpg | Another airline's aircraft dominates |
| Airliners Kuala Lumpur 2025 (11).jpg | Apron clutter; (08) shows the terminal better |
| Malaysia Airlines Airbus A330 9M-MTH Kuala Lumpur 2024 (01).jpg | Near-duplicate of the chosen 9M-MTA, flatter light |
| Malaysia Airlines Boeing 737 9M-MLM Kuala Lumpur 2025 (04).jpg | Aircraft small in a busy frame |
| KLIA Ekspres Siemens Desiro @ Bangsar 20230710 (53332466670).jpg | Road, cars and viaduct dominate; the train is small |
| Klia express 1.jpg | Wide-angle distortion; platform clutter |
| Penang Airport 2023.jpg | Another airline's cargo aircraft is the subject |
| Penang International Airport 2023 01.jpg | The terminal is tiny under a hill |
| Penang International Airport 2023 03.jpg | Cargo sheds, not the passenger terminal |
| Penang International Airport at night.jpg | Traffic and street-light glare |
| Penang International Airport, George Town 2023.jpg | Overcast drone view over housing |
| Penang Bridge Mar2025.jpg, Penang Bridge 20250222.jpg | Hazy, low contrast |
| Penang Bridge and Penang Strait viewed from Light Promenade, Gelugor (261108).jpg | The bridge is a thin line; railing in the corner |
| Penang Bridge main span and Pulau Gazumbo from The Light Waterfront (261108).jpg | The bridge is small |
| 20111022 Sunrise - Penang Bridge.jpg | Heavy HDR processing (halos); 1,880 px |
| Penang Malaysia- House-in-Leith-Street-01.jpg | Business signs dominate |
| KotaKinabalu Sabah KKIA-01.jpg | Car park in the foreground |
| KotaKinabalu Sabah KKIA Terminal 2-01.jpg | The Terminal 2 building on an empty apron, not the main passenger terminal |
| KKIA Exterior, Malaysia, May 2024.jpg | Colour cast, washed out |
| KotaKinabalu Sabah KKIA-Runway-01.jpg | Dry grass; no terminal |
| Morning view of Mount Kinabalu in Malaysia, with its peak clearly visible.jpg | The file page names no author (attribution unclear) |
| Gunung Kinabalu Sabah.jpg, Kinabalu Sabah Borneo Kampong Kundasang 2.jpg | Good, but flatter light than the chosen sunset |
| Mount Kinabalu from Kundasang Town.jpg | Car park and market roofs in the foreground |
| Gunung Kinabalu bj.jpg | The summit is in cloud |
| Langkawi Malaysia Lankawi-International-Airport-04.jpg | Waiting passengers recognisable |
| Langkawi Malaysia Lankawi-International-Airport-05.jpg, 07.jpg, 08.jpg | Recognisable passengers and police at the baggage screening |
| MY-Langkawi-sky-bridge-2.jpg, MY-Langkawi-sky-bridge-3.jpg | Fog; railing across the foreground |
| Pantai Cenang 1.jpg | A large "Pantai Chenang" sign fills the frame |
| Pantai Cenang, Langkawi 01.jpg | Crowded beach with vehicles |
| Landscape of Pantai Chenang.jpg | Vehicles on the sand; soft |
| Kuching International Airport 2024 03.jpg | Parked cars in the foreground |
| Kuching International Airport 20250822.jpg | Cars across the bottom; tilted |
| Kuching International Airport Concourse (2-6-26).jpg | Dim; recognisable passengers |
| Kuching Waterfront at night (15834807985).jpg | Dark and noisy |
| Kuching - Sarawak River Sunset Cruise (17158529403).jpg | Soft; the assembly building photo is far stronger |
| Kuching Waterfront (15811151426).jpg | Cluttered rooftop view |
| Kuching, Sarawak, Malaysia 02.jpg | Faded film scan |
| Kuala Lumpur Malaysia Skyline-01.jpg | 2009: the skyline has changed (no Merdeka 118 or Exchange 106) |
| Kuala Lumpur Malaysia Petronas-Twin-Towers-01.jpg | Overcast; cranes |
| 2016 Kuala Lumpur, Kuala Lumpur City Centre (01).jpg | Construction cranes, grey sky |
| Kuala Lumpur Malaysia City-view-from-Imperial-Sheraton-Hotel-01.jpg | Cluttered; no landmark |
| 2016 Kuala Lumpur, Park KLCC, Fontanna na jeziorze Symphony (08).jpg | Cranes and construction |
| A quintessential Malaysian breakfast.jpg | Flash lighting, dull |
| Rendang Kerang bersama Nasi Lemak.jpg | Soft, cluttered |
| Satay in Melaka March 2023.jpg | A diner in the background; restaurant clutter |
| Satay Putera Kajang (220709).jpg | Shop front, not the food |
| Birdeye view flight from Kuching to KLIA (17591559888).jpg | Hazy; no subject |
| Birdeye view flight from Kuching to KLIA (17591819258).jpg, (17593340899).jpg | The wing fills the frame, or no wing at all |
| Birdeye view flight from Kuching to KLIA (17776765372).jpg | Glare through the window |
| Air Asia flight from Alor Setar to KLIA (6061146046).jpg | Overcast, 2011 |

All 87 rejected previews are covered above (some rows name more than one file). None was rejected for its licence: licences were read only for the shortlist (34 file pages, after the visual review), and all 34 carried an accepted licence; one of them, the Mount Kinabalu morning view, names no author and was dropped for that.

## Procedure

Throwaway scripts outside the repository (Node, `curl` so the session proxy applies, `sharp` from the project's `node_modules`). This is how the 22 to 23 November pass ran; the API-based steps written before it could not be used:

1. **Rate limiter**: at least one second between requests (6 s or more for thumbnails), a request counter on disk that counts every redirect hop, a hard stop at 500, on HTTP 429 or an error page a 60 s pause and a doubled gap (capped at 20 s), and a stop after four refusals in a row. User-Agent exactly as agreed (see "Access"). No cookies, no referrer, nothing about the people or the project.
2. **Find candidates** on ordinary wiki pages, not the API (it refuses this environment): category pages (`/wiki/Category:<name>`) list each file with its pixel size, so keep JPEG landscapes at least 1,600 px wide. Useful starting points: the airport categories and their "Interior of …", "Aircraft at …", "by year" and "Aerial photographs of …" subcategories, "Quality images of <state>", "Featured pictures of Malaysia", and the place and food categories ("Penang Bridge", "Remote views of Mount Kinabalu", "Cenang Beach", "Kuching Waterfront", "Nasi lemak", "Satay in Malaysia", "Desiro ET 425 M" for the KLIA Ekspres trains). Web search engines index Commons file pages poorly; they did not help.
3. **Previews**: the 1,280 px thumbnail from `https://thumb.wikimedia.org/wikipedia/commons/thumb/<a>/<ab>/<name>/1280px-<name>` (`<a>/<ab>` from the MD5 of the file name with underscores); contact sheets of six; then each shortlisted photo on its own, and 100 percent crops of the processed file to check sharpness.
4. **Licence and author** from each shortlisted file page (`/wiki/File:<name>`): the elements with class `licensetpl_short`, `licensetpl_link`, `licensetpl_attr` and `licensetpl_attr_req`, and the `fileinfotpl_aut`, `fileinfotpl_src` and `fileinfotpl_date` rows (the page writes the underscore in these names as `&#95;`; decode it first). Check the rules in "Licence rules"; look for deletion notices and personality-rights or trademark templates.
5. **Download the chosen files** from the same host at the 3,840 px bucket when the original is wider than 3,840 px, otherwise at the 1,920 px bucket (a 2,560 px request is refused with HTTP 400, and originals were refused). Then `sharp(file).rotate()`, optional `extract()` crop (fractions of the downloaded file, recorded in words), `resize({ width: <2560 for heroes, 1920 for cards>, height: same, fit: 'inside', withoutEnlargement: true })`, `toColorspace('srgb')`, the colour grade ("Colour grade"; since redesign 1c), `jpeg({ quality: 80, mozjpeg: true, progressive: true })` (lower for very detailed files to keep the folder under 14 MB). Metadata is dropped by default. Blur placeholder: the graded result resized to 16 px wide, JPEG quality 50, as a base64 data URL. Record `modified` as "resized and colour-graded" or "cropped, resized and colour-graded".
6. **Write `images.ts`** from the chosen list: id, file, group, place, subject, focal point, alt text in both languages, uses (home, destination, discover), `heroFor` airports and the fallback. Licence names are normalised to `ALLOWED_LICENCES` ("CC0" to "CC0 1.0", "CC BY-SA 4.0 international" to "CC BY-SA 4.0"); licence URLs use `https` and end in `/`; the author has markup removed. Update the STATUS line.
7. `npx vitest run src/content/images.test.ts`, then look at the credits page and every page that shows a photo, at 1,440 x 900 and 390 x 844, light and dark, English and Malay.

### Alt text

Say what and where, plainly, in a sentence: "The roof canopy over the departure hall of KLIA Terminal 1, Sepang", "Kanopi bumbung di atas dewan berlepas KLIA Terminal 1, Sepang". Name the airline only when its aircraft is the subject. The Malay is written for a Malay reader (natural word order and place names: Pulau Pinang, Lapangan Terbang Antarabangsa Kuching), not translated word for word, and like the rest of the Malay copy is a draft for a native-speaking editor.

## Replacing with Malaysia Airports photography

The ids are the contract: pages ask for `heroForAirport('pen')` or `imageFor('klia-t1-canopy')`, never for a file. To replace a photo:

1. Put the new file at the same path (or a new one) in `public/images/<group>/`, processed as in step 4.
2. Update its entry: `width`, `height`, `blurDataURL`, `focal`, alt text, and the credit.
3. For Malaysia Airports' own photos, add a licence value for them to `ALLOWED_LICENCES` (for example `'Malaysia Airports, all rights reserved'`), let `licenceUrl` point at the terms that cover it and `sourceUrl` at the media library or be optional, and adjust the two licence assertions in `images.test.ts` to accept it. The credits page then credits Malaysia Airports, and its "not Malaysia Airports' own photographs" note should be removed for those photos.
4. Run the tests. Nothing else changes: no page refers to a file name.

Photos for airports without one (Subang, Ipoh, Tawau and the rest) are added the same way, with `place` set to the airport and the airport added to `AIRPORT_HERO_IMAGES`.

## Notes for the team

- **Every page with a photo slot**: keep the no-photo state: a photo can be withdrawn, and the lists are typed to allow it.
- **Crop notes**: each cropped photo's `credit.crop` describes the crop in English; the credits page shows only "Cropped, resized, colour-graded and compressed" (enough for the licences). Showing the description would need a Malay version.
- **A new or replaced photograph** goes through the same grade, so the set stays one look; check the text over it with the pixel contrast script and tune its `HERO_FRAMING` entry if it is an airport hero.
- **Unused photo**: none since Polish 0 (`aircraft-terminal-1` opens the flights hub).
- **Platform**: AVIF is on (`images.formats` in `next.config.ts`); every `quality` a `Photo` or `<Image>` uses must be in `images.qualities` (50, 55, 60, 65, 75, from `image-config.ts`).
- **Before a public launch** (verification SA5 item 7): compare the Langkawi departures entrance (2014) and the Kota Kinabalu terminal front (2015) with the airports today, and tell the client these are Wikimedia Commons photographs under CC licences, credited on `/credits`, until Malaysia Airports' own photography replaces them.

## Video (round 11)

Client request 2 of round eleven: "The homepage, main image need to be a motion rather than a still frame. In fact do
so for all key sites pages". Decision: the key pages' heroes become muted, looping, licensed clips, or, where no
suitable licensed footage exists, a slow drift of their photograph (`docs/design/design-system.md` 7.8). The clips and
the list of key pages are in `src/content/videos.ts`; the log is `docs/qa/fixes/round11.md`, "Hero motion".

### Search (5 December 2026)

The Commons API answered HTTP 429 from the first request (this environment shares its address), so, as in
"Procedure", the search used ordinary pages: `Special:Search` with `filetype:video` (34 queries: KLIA, Kuala Lumpur
airport, Malaysia Airlines and AirAsia landings, Penang, Penang Bridge, George Town, Kota Kinabalu, Kinabalu, Sabah,
Kuching, Sarawak, Sarawak River, Langkawi, Borneo rainforest, Malaysia drone, aerial, timelapse, sunset, island, beach,
clouds, aircraft window, KLIA Ekspres, Putrajaya, Melaka River and others) and the categories "Videos from Malaysia",
"Drone videos from Malaysia" and "Videos of transport in Malaysia", at least 2.5 s between requests, the agreed
User-Agent and nothing else. Files were downloaded from upload.wikimedia.org as Commons' own transcodes (originals
answer 429, "use thumbnail sizes"); after about 115 MB the host answered 429 for about 25 minutes.

| File | Licence, author | Verdict |
|---|---|---|
| Air-Asia-X-Airbus-A330-300-Smooth-Landing-at-Kuala-Lumpur-Airport.ogv | CC BY-SA 4.0, Meandkancil2020 (own work, 2020) | **Chosen** (`klia-approach`): from a passenger window, sunny, calm, over plantations, a solar farm and a river. Only the 854 px transcode could be downloaded (the 720p original answered 429), so the desktop rendition is upscaled and soft |
| DJI Phantom 3 Pro - Langkawi ,Malaysia.webm | CC BY 3.0, Tommy Creation (YouTube, licence confirmed by YouTubeReviewBot on 5 December 2019) | **Chosen twice** (`langkawi-coast`, `langkawi-cenang`): steady gimbal drone shots, 1080p. Titles and a logo at its start and end, and cuts between shots: both clips are taken from inside single shots (cuts found by scene detection) |
| Malaysia-Airlines- Negaraku -MH89-A350-941-Landing-Kuala-Lumpur- KLIA -from-Tokyo- Narita - ZAM.ogv | CC BY-SA 4.0, Meandkancil2020 | Rejected: overcast, rain on the window for the landing and the taxi past the KLIA tower |
| Maswings-ATR-72-takeoff-at-Lahad-Datu- -Landing-in-Kota-Kinabalu.ogv | CC BY-SA 4.0, Meandkancil2020 | Rejected: a turning propeller (rolling-shutter distortion) in every frame, titles over the take-off and the landing, the Kota Kinabalu landing overcast. So Kota Kinabalu drifts |
| Google Timelapse- Kuala Lumpur, Malaysia.webm; Segamat District, Malaysia.webm | CC BY 3.0, Google Earth | Rejected: satellite time-lapses with a year counter; nothing an airport page should open on |
| Discovering Tenggol- Aerial Views and Submerged Delights in 4K.webm | CC BY 3.0, Steven Lee | Not used: a 30-minute, 3.3 GB dive film; no key page is about Pulau Tenggol |
| Thunderstorm Kuala Lumpur skyline.webm | CC BY-SA 4.0, Pradana Aumars | Rejected: a storm, not a calm opening for an airport operator |
| Prai Swing Bridge 1.webm; Kwasa Damansara Station; Driverless Metro Train (LRT); KL Monorail; KTM Train | various | Rejected: trains that do not serve the airports (no KLIA Ekspres footage exists on Commons); the LRT film is 360p |
| Sunset in Pantai Kukup.webm | CC BY 4.0, Joaquim Baeta | Rejected: its own description points at litter on the beach |
| Clouds from Airplane Window 1 2016-08-29.webm; Up in the Clouds - May 2019.webm; Aerial view of clouds from airplane window (V21).webm | CC BY-SA 4.0 | Not needed: generic clouds, one filmed on a Philippine Airlines flight, one uploaded the same day |
| Kuala Lumpur Tower light show.webm; Tambunan Sabah Batu-Gong-01.webm; Y2mate.com - RB Link Travel guide to Kuching ….ogv | various | Rejected: portrait 7 s night clip; a deletion notice; a downloaded YouTube travel guide with titles |

No usable footage was found for Penang, Kuching, Kota Kinabalu, KLIA's terminals, car parks or the KLIA Ekspres: those
key pages drift their photograph.

### The clips

| Clip | Original, author and licence | Part of the original | Used on |
|---|---|---|---|
| `klia-rimba` (round 13): the approach to KLIA, then the Endau-Rompin rainforest canopy, cross-faded both ways | The `klia-approach` loop ("Air-Asia-X-…ogv", Meandkancil2020, CC BY-SA 4.0) and the photograph `endau-rompin-canopy` (Toni Wöhrl, CC BY-SA 4.0) | 0:32 to 0:41 of the film (all 8 s of the round-12 loop), 2 s cross-fade, 3.9 s of canopy, 2 s cross-fade back: 11.9 s | Home |
| `langkawi-coast`: the bay at Kuah, its beach, the town and the hills, from a drone | "DJI Phantom 3 Pro - Langkawi ,Malaysia.webm", Tommy Creation, CC BY 3.0 | 1:39.85 to 1:41.88 (round 12: re-cut from the original, re-timed to an even drift and played forward and back with 1.6 s eased turns, 7.3 s loop; polish 0: 1:38.5 to 1:42, 8.1 s; round 11: 1:34 to 1:43, cross-faded) | None since round 13 (the home until round 12); files and credit kept for a Langkawi page |
| `langkawi-cenang`: Pantai Cenang, the beach beside the airport's runway, and its resorts | The same film, Tommy Creation, CC BY 3.0 | 2:06.7 to 2:09.7 (polish 0: forward and back, 7.1 s loop; was 2:04 to 2:11, cross-faded) | Langkawi overview |
| `klia-approach`: plantations, a solar farm and a river below the wing and engine on the approach to KLIA | "Air-Asia-X-Airbus-A330-300-Smooth-Landing-at-Kuala-Lumpur-Airport.ogv", Meandkancil2020, CC BY-SA 4.0 (own work, 2020) | 0:32 to 0:41 (8 s loop; round 12: the top 8 % cut away, so the airline's winglet tip stays out of the 1440 and 1920 px heroes) | KLIA overview, Flights network page (as "Illustrative video"; phones get the 640 px whole-frame `band` rendition) |

Both licences are in the accepted set ("Licence rules"); `videos.test.ts` fails a clip whose credit is incomplete or whose licence is not. Under CC BY-SA 4.0 an edited `klia-approach` must be shared under the same licence; the credits page's reuse note ("Under a ShareAlike licence, share your version under the same licence") sits with the photographs, and the Video section names each clip's licence and links its deed. Each hero carries "Video: author, licence"; the "Video" section of `/credits` gives the author ("Filmed by"), the licence and its deed, the Commons page, the part used ("… of the original, looped", or "played forward and back" for the two drone loops) and the changes ("Trimmed, colour-graded and re-encoded", or "Trimmed, cropped, …"), with the poster.

Processing (ffmpeg 6.1, script in the session scratch folder): trim one second longer than the loop; that last second
is cross-faded into the first, so the loop has no jump (the frame difference across the seam is at or under the clip's
median); the photo library's grade, approximated with ffmpeg filters (highlight roll-off to 0.96, a little warmth, +4 %
contrast, +7 % saturation); the Langkawi film's letterbox removed and the frame cut to 16:9; 1280 × 720 for screens from
768 px, and a 720 × 540 crop around the clip's focal point for phones; each as VP9 WebM (two-pass, constant quality) and
H.264 MP4 (High profile, `faststart`), no audio track. Poster: the loop's first frame through the photo library's export
settings (sharp, mozjpeg quality 80, progressive, sRGB, no metadata) and its 16 px blur placeholder. Sizes as first
delivered: 0.81 to 1.74 MB per desktop file, 0.42 to 0.78 MB per phone file, posters 71 to 135 KB; `public/video` 10.99 MB
in all (budget 15 MB, checked by `videos.test.ts`). Polish 0 replaced the drone loops and every phone rendition (below);
the figures that stand are under "Files at the end of round 11".

**Polish 0 (critique 11-0, issues 2, 3 and 5).**
- *Seams.* The cross-fade blended two viewpoints about 60 degrees apart, so the two Langkawi loops showed the bay and
  the town at once 0.15 to 0.55 s into every loop. They are now boomerangs: a clean stretch of one slow, single-direction
  move (3.5 s and 3.0 s, taken after the old cross-fade) played forward and then back, the speed easing to a stop over
  0.6 s at each turn (trapezoid velocity; each output frame blends the two nearest source frames, 1/30 s apart, so
  nothing ghosts). Seam check (luma at 25 % scale, last frame against first, against the clip's median frame step):
  `langkawi-coast` 0.29 x (was 0.59 x, with the double exposure inside the loop), `langkawi-cenang` 0.33 x (was 1.08 x);
  phone renditions 0.57 x and 0.67 x. Re-encoded from the round-11 1280 px files (the originals were not kept), so
  re-cut them from the Commons originals when the clips are next touched. `videos.ts` marks them `loop: 'boomerang'`;
  the credits page says "played forward and back".
- *Phone renditions:* 480 x 360 (4:3, cut at the poster's own object position, `focal.x` x 320 px, so clip and poster
  coincide), VP9 two-pass at 340 kbps and H.264 at 380 kbps: 0.29 to 0.35 MB each (were 0.42 to 0.78 MB). The home moves
  1.00 MB on a Lighthouse phone run (was 1.44 MB). A phone on 3G keeps the poster (`videoBlocked`), which drifts.
- *KLIA:* the phone band is zoomed 1.25 from its bottom-left corner (`phoneZoom`, poster and clip together), so the
  airline's winglet logo in the top 90 px of the frame stays out of it; a layer whose clip plays no longer drifts (it
  rests at the drift's first frame, 103 %), so the 1280 px footage is not pushed to 110 %. Still to do: re-encode from the
  720p original when Commons serves it, and ask Malaysia Airports for its own KLIA, Penang, Kuching and Kota Kinabalu
  footage (airline-neutral, and sharper).

**Round 12 (critique 11-1, issues 2, 5 and 10; log: `docs/qa/fixes/round12.md`, "Hero clips and motion control").**
- *`langkawi-coast` re-cut from the original* (the 1080p Commons transcode, 1920 x 1080, 200.8 s; crop 1451 x 816 at
  258, 132, found by matching the round-11 master). Measured in the original (global travel by phase correlation at
  640 px): the drone pans at 4 to 5 px a frame until 1:39.0, slows to about 1 px a frame from 1:39.8, jolts at 1:42.0 and
  yaws (4 to 6 px a frame) from 1:42.6 to 1:43.4; the old loop's turn at 1:38.5 sat in the fast pan. The new loop takes
  the steady drift, 1:39.85 to 1:41.88 (2.03 s), graded, re-timed so the travel is even (a cubic fit of the measured
  travel, 58 px at 640 px), and played back then forward with raised-cosine eases of 1.6 s at each turn; each output
  frame is a Gaussian blend in time (sigma 0.6 source frames) around its position, so every frame carries the same slight
  motion blur (two-frame blending alternated sharp and soft frames, which showed as uneven steps). 218 frames, 7.27 s.
  Encoded with the polish-0 recipe (desktop VP9 CRF 37 two-pass and x264 CRF 25; phone 960 x 720 at 192 px to 480 x 360,
  VP9 340 kbps and x264 380 kbps); poster its first frame (1:41.88), mozjpeg 80.
- *Frame steps* (mean absolute luma difference of consecutive frames at 320 x 180, as the critique measured; largest
  step within 1 s of each turn against the clip's median): desktop WebM 1.15x and 1.13x, MP4 1.15x and 1.49x, phone WebM
  1.09x and 1.16x, phone MP4 1.12x and 1.22x (was 2.90x at the old 4.0 s turn). The fastest frames of the whole loop are
  1.9x the median: the steady middle of the drift, against a median lowered by the long eases; no spike.
- *`klia-approach`* re-cut from the 854 x 480 Commons transcode (the 720p original still not downloaded): crop 786 x 442
  at 0, 38 (the top 8 %, 16:9), one lanczos upscale to 1280 x 720 with a light luma unsharp (0.3), the grade, the same
  cross-faded 0:32 to 0:41 loop. The winglet's red tip (saturated red pixels in the part of the frame the KLIA hero shows,
  every frame): 0 at 1440 x 900 (was in 185 of 240 frames) and 0 at 1920 x 1080; at 1280 x 720 it still shows in 108 of
  240 frames (was 240), at the very top. Detail (mean absolute Laplacian, lower half): 3.67, was 3.75. Desktop VP9 at CRF
  38 (was 36) to stay within the old file's bytes; poster at mozjpeg 78 (was 80) for the same reason.
- *Band rendition* for the network pages' phone band (`HeroClip phoneCrop={false}`): the whole frame, 640 x 360, VP9
  300 kbps two-pass and x264 320 kbps: 299,249 and 283,109 bytes. A phone on `/en/flights` now downloads 299 KB, was
  809 KB (the desktop file).

**Files at the end of round 11** (verification R11-11, ffprobe): 12 video files, one video stream each (VP9 or H.264),
no audio stream, the MP4s `faststart`; with the three posters `public/video` holds 15 files, **9,043,205 bytes**, under the
15 MB budget.

| Clip | Desktop WebM / MP4 (1280 × 720) | Phone WebM / MP4 (480 × 360) | Poster (JPEG) |
|---|---|---|---|
| `langkawi-coast` | 1,446,307 / 1,416,351 bytes | 343,109 / 350,054 | 126,660 |
| `langkawi-cenang` | 881,971 / 1,039,040 | 299,669 / 291,987 | 95,633 |
| `klia-approach` | 808,627 / 1,196,431 | 339,836 / 336,605 | 70,925 |

**Files after round 12** (`public/video`, 17 files, **8,927,763 bytes**, was 9,043,205; no file larger than before):

| Clip | Desktop WebM / MP4 (1280 × 720) | Phone WebM / MP4 (480 × 360) | Band WebM / MP4 (640 × 360) | Poster (JPEG) |
|---|---|---|---|---|
| `langkawi-coast` | 1,101,682 / 1,222,727 | 300,087 / 301,301 | none | 112,052 |
| `langkawi-cenang` | 881,971 / 1,039,040 (unchanged) | 299,669 / 291,987 | none | 95,633 |
| `klia-approach` | 785,140 / 1,173,827 | 339,311 / 330,321 | 299,249 / 283,109 | 70,657 |

The page loads one of the four files, after `load` (design system 7.8): Lighthouse's phone run of the home moves 982 KiB,
343 KB of it the phone clip. The posters are served through the image optimizer like the photographs (750 px AVIF, 9 to
15 KB at Lighthouse's phone size).

**Open** (critique 11-1, issues 2, 5 and 10): the home clip accelerates into a yaw just before its turn and visibly
rewinds every 8 s (the critique measured the largest frame step 3.0 times the median; it proposes the stretch from 98.5 to
100.8 s of the original, or a slower or longer turn, accepting at most 1.5 times the median within 1 s of a turn);
`klia-approach` is soft at 1440 px and shows the winglet's tip on a desktop until it is re-encoded from the 720p original;
the Flights network page's phone band plays the 808 KB desktop file (`HeroMedia phoneBand` has no phone crop of its own).

To replace a clip with Malaysia Airports' own footage, process it the same way, keep the id or add one, and update its
entry and `HERO_MOTION`; to give a drifting key page a clip, add the clip and point its `HERO_MOTION` key at it.

**Round 13: "KLIA and rimba" (`klia-rimba`, the home's clip; client request).**
- *The photograph.* Searched on Commons (`Special:Search` "rainforest canopy Malaysia", the category "Rainforests in
  Malaysia"; 3 search and category pages, 12 previews at 1,280 px 6.5 s apart, 2 file pages, 1 download at the 3,840 px
  bucket; 3 requests answered 429; nothing else fetched). Twelve candidates on one contact sheet; rejected: a canopy
  walkway pole in frame ("Rainforest canopy layer top view"), looking up into the canopy (Taman Negara "Tree Canopy",
  "Primary tropical rainforest"), silhouettes against cloud ("Malaysia Natural Canopy"), mountains and sky (Taman Negara
  panorama, Royal Belum), a bicycle on a trail ("Tropical Rainforest in Malaysia"), mist ("Borneo rainforest"), dead
  trunks in a swamp (Beluran), a black-and-white canopy-shyness study. **Chosen:** "20170414T110308 Lat 2 25 54.97543221
  N Long 103 14 56.19904762 E.jpg", *Vegetation (treetops) at Endau-Rompin National Park*, Toni Wöhrl, own work, CC BY-SA
  4.0, 14 April 2017 (Wiki Loves Earth 2019, Malaysia; 5,184 x 3,456; no deletion, personality or trademark notice):
  sunlit tall trees and dense treetops, no people, no structure. No sharp licensed photograph of KLIA's satellite
  rainforest was found (the round-10 search rejected the two candidates: a watermark, a boutique in front).
- *Processing.* The photo library's grade (this file, "Colour grade"), re-implemented in Python (numpy) from the five
  steps; library file 1,440 x 960 (resized, no crop), mozjpeg 72, 387,210 bytes (`public/images/peninsula/endau-rompin-canopy.jpg`; no
  `region`, so the coming-soon pages never choose it). The clip uses the same grade at 2,880 px.
- *The loop* (356 frames at 29.97 fps, 11.9 s): the round-12 `klia-approach` MP4 (all 240 frames, decoded) from 2 s in;
  a 2 s smoothstep cross-fade into the canopy; the canopy drifts 40 x 30 px (rendered at 2x with bicubic resampling,
  then halved, so the slow movement does not shimmer; 0.5 px Gaussian softening against codec noise); a 2 s cross-fade
  back into the landing's first 2 s; the loop restarts where it began. Seam (last frame to first, mean luma difference at
  320 x 180): 1.99, against a median step of 2.42 in the landing part (0.82x). Largest step anywhere: 4.57, inside the
  KLIA film's own blended seam (unchanged from `klia-approach`). Re-encoded from the round-12 files, so the KLIA part
  has one more generation of loss; re-cut from the 720p original when Commons serves it.
- *Files* (bitrate-capped: a moving canopy at the round-12 constant quality was 9 to 10 MB): desktop 1280 x 720, VP9
  two-pass 1 Mbps **1,539,406** bytes and H.264 two-pass 1.15 Mbps **1,750,485**; phone 480 x 360 (cut at `focal.x` x
  320 = 96 px, as the poster is framed), VP9 340 kbps **514,523** and H.264 380 kbps **583,454**; poster (its first frame,
  mozjpeg 78) **66,889**. SSIM of the desktop WebM against the master: 0.960 overall, 0.967 in the canopy. Frame steps
  (all four files) within 1.7x of the median at the seam. `phoneZoom` as `klia-approach`, so the airline's winglet logo
  stays out of the phone band. `public/video`: 22 files, **13,382,520 bytes** (budget 15 MB).
- *Credits.* The hero line reads "Video: Meandkancil2020, CC BY-SA 4.0 · Photo: Toni Wöhrl, CC BY-SA 4.0" ("Foto" in
  Malay); `/credits` lists the clip with a "Photograph in the loop" row and the photograph with the other photographs.

## Leadership portraits (round 11, client request 1)

**Client-supplied material, not Creative Commons.** The 28 portraits on `/corporate/leadership` (and the Chairman's and Managing Director's on `/corporate` and `/corporate/about`) are Malaysia Airports' own photographs as published on its corporate website, used in this private prototype with a source line, a retrieval date and a credit, like the logo, at the client's request (round 11, request 1: "take from mahb corporate site for details about the leadership team"). Any use beyond this private presentation needs Malaysia Airports' written approval. They are outside the Commons library above: they are not in `src/content/images.ts`, carry no CC licence, are not colour-graded, and never appear as page heroes.

- **Source**: the Board of Directors and Management Team pages of `corporate.malaysiaairports.com.my`, read on **5 December 2026**. Each portrait's published image address is in `src/content/leadership.ts` (`portrait.sourceUrl`, on `mahbseadrmprodsa.blob.core.windows.net`) and on `/credits` ("Leadership portraits").
- **Credit**: "Photograph: Malaysia Airports Holdings Berhad" (Malay "Gambar: Malaysia Airports Holdings Berhad"), in each biography and on `/credits` with the published image link and the retrieval date.
- **Files**: `public/images/corporate/<name>.avif`, 360 × 360 px (the published files are square, 362 to 3,375 px), centre crop, AVIF quality 52 with `sharp` from the project's `node_modules` (`flatten` on white for the one PNG with transparency). 28 files, 158,171 bytes in all (4.3 to 8.4 KB each). The Managing Director appears in both groups with one file (his Board portrait); the Management Team page publishes a different photograph of him (`Dato Izani_new_2025.jpg`), so his management card shows the Board page's photograph, not the one its own page shows (verification R11-11).
- **Budget**: the photographs' 14 MiB budget (`images.test.ts`) does not count `public/images/corporate`; that folder has its own list and budget in `leadership.test.ts` (only the listed AVIF files, each under 12 KB, under 256 KB in all). Reason: the photograph folder had about 31 KB of headroom, and these files are client material with different rules.
- **Shown** as plain `<img>` (not through the image optimizer: each file is already AVIF at about its display size) in a 3:4 frame since Polish 0: 180 × 240 CSS px on the lead cards and on every card from 640 px, 96 × 128 on a phone (`LeaderCard`, `object-cover` at 50 % 30 %, the studio white blended into a light frame; `docs/design/design-system.md` section 19); lazy, with width and height, so no layout shift; alt "Portrait of <name>, <title>" (Malay "Potret <nama>, <jawatan>"); decorative (`alt=""`) only inside a link whose text already names the person (the corporate home).
- **Checked** (verification R11-6 and R11-11): every file in `public/images/corporate` belongs to a credited portrait and none is missing; 28 of 29 cards show the image their page publishes (the Managing Director's management card as above).
- **If a portrait is withdrawn**: remove `portrait` from the person's entry; `LeaderCard` shows a monogram instead, and the test asks for the file list to match.
