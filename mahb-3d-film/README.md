# MAHB Advertising Tender Briefing Film: 3D edition

A 117.5-second, 1920×1080, 24 fps redesign of the *Malaysia Airports Advertising Tender Briefing Film*.
Every figure is kept from the original film (source footnotes are no longer shown on screen), re-staged as real-time 3D (Three.js) and rendered frame
by frame in headless Chromium with motion blur. The soundtrack is an original futuristic cinematic score
(sequencer bass, FM-bell arpeggios, braams, half-time hybrid drums at 128 BPM), synthesised in code
(`tools/music.py`); its sections are spliced into the film's order and the film's cuts land on its bar lines.

## Sequence

| Time | Scene | 3D treatment |
|---|---|---|
| 0:00 | 104.5m journeys / 135m by 2030 | Chrome odometer drums roll up over a runway at sunset; both figures shown at equal size |
| 0:07 | Connecting Malaysia to the World | Dot-matrix globe; flight arcs from KLIA to 14 cities; aircraft flying the routes; ice-blue figures |
| 0:15 | KLIA, Terminal 1 and Terminal 2 | Procedural KLIA canopy (hyperbolic roof umbrellas on conical columns) at blue hour; glass stat cards; hard cut on the drop |
| 0:20.5 | KERBSIDE | Night approach road and kerbside: palms, light trails, LED gantry, roadside spectaculars, kerbside lightboxes |
| 0:28 | CHECK-IN HALL | A business traveller walks into the KLIA check-in hall; an anamorphic 3D LED display above the islands launches a fragrance out of its screen; digital fascias, kiosks, queues |
| 0:35.5 | DWELL ZONES | Departure hall, gate lounges and baggage reclaim photos float as glass cards in front of a songket-etched clock ring; digital screens pop out of each photo |
| 0:43 | CONTACT PIER | Timber-slat pier, granite floor, glass wall onto the gates; the traveller rides the travelator past a continuous wall-length LED screen (synchronised digital corridor) showing a tropical-beach holiday campaign with rolling surf, its headline keeping pace with him; level 16:9 digital banners hang from the ceiling on cables |
| 0:50.5 | AEROTRAIN | Tracking alongside an ad-wrapped Aerotrain past digital tunnel panels, then inside the car with the traveller and fellow passengers: in-car screens, an end-wall screen and the next-stop sign |
| 0:58 | SATELLITE BUILDING | Rainforest atrium: an immersive LED halo over the trees (electric-supercar launch, airline and fragrance creatives), a 3D display launching an aircraft, an LED fascia ribbon; the traveller checks the content on his phone |
| 1:05.5 | AEROBRIDGE | Exterior of the bridge docked to the aircraft at night with its full-length wrap, then over the traveller's shoulder down the bridge past digital panels; then the aircraft takes off at dusk and the camera cranes up until it looks straight down on the runway |
| 1:13 | Beyond KLIA | The runway dissolves into a flat, top-down dot-matrix map of Malaysia, opening on KLIA where the aircraft was; 21 airports as glowing pins; network arcs |
| 1:20.5 | Growing capacity | Glass capacity bars extend into orange; the music riser pushes the camera in; c. RM10bn |
| 1:28 | Penang terminal expansion | Centralised check-in hall with a curved "Welcome to Penang" LED ribbon; terminal capacity 6.5m → 12m passengers a year; 19,788 m² commercial area · 13,641 m² passenger-facing; 2024–2028; media positions light up |
| 1:35.5 | ONE NETWORK | Curved wall of 260 screens trading creatives programmatically; 21 airports on one platform, sold by audience in real time |
| 1:41 | FEWER, BETTER: a more vibrant terminal that earns more | The wall clears to three premium screens under a wayfinding sign |
| 1:46 | We want a long-term partner | Glass monoliths with Invest / Innovate / Measure / Share icons; songket-etched wall |
| 1:52 | Build it with us | Flat map with glowing airports; 21 airports · 3 packages; proposals due 26 February 2027; logo with light sweep |

Malaysian touches: KLIA's canopy and control tower, the map of Malaysia, songket-etched partner wall,
the Satellite Building's rainforest atrium, hibiscus and *Selamat Datang* creative, palms. All ad creatives on the screens are
fictional placeholders (no real brands).

**In place today vs artist's impression.** Each journey scene labels its ad formats with small pins. A solid orange dot
marks a format already installed at KLIA; a hollow orange ring marks an artist's impression of a proposed format. A small
key in the bottom-right corner explains the two marks. The classification lives in `FORMAT_STATUS` in `src/ui.js`, so one
edit there updates every pin.

## Build

```bash
npm install
python3 -m http.server 8765 --bind 127.0.0.1          # serve this folder
node tools/shot.js <outdir> all 12.5 40 66              # review stills
pip install numpy scipy && python3 tools/music.py soundtrack.wav   # regenerate the music
node tools/render.js <framesdir> 3 24 0 117.5            # render all frames (3 parallel browsers)
ffmpeg -framerate 24 -i <framesdir>/f%05d.jpg -i soundtrack.wav \
  -c:v libx264 -preset slow -crf 20 -maxrate 14M -bufsize 28M -pix_fmt yuv420p \
  -c:a aac -b:a 256k -t 117.5 -movflags +faststart out.mp4
```

Open `http://localhost:8765/index.html?play` and click to preview in real time with sound, or `?t=42` for a still
(film time). `SYNC` in `src/main.js` maps film time onto the music's bar lines; `?mb=1` turns motion blur off.

`tools/prep-geo.mjs` regenerates `assets/globe_dots.json` and `assets/malaysia.json` from Natural Earth data
(`world-atlas`). Travellers (`src/people.js`) are motion-captured 3D people from the
[Microsoft Rocketbox avatar library](https://github.com/microsoft/Microsoft-Rocketbox) (MIT licence, © Microsoft):
a mixed crowd of business, casual and sporty travellers plus flight crew, with real walk, idle, phone and seated
animations stored in `assets/people/` (textures reduced to 1024/512 px). The hibiscus in the ads is painted procedurally
(`hibiscusSprite` in `src/ads.js`). The 3D displays
(`src/formats.js`) use interior mapping so the screen has real depth from any viewpoint. The logo and the three venue photos were taken from the original film.
