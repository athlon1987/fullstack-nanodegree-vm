# MAHB Advertising Tender Briefing Film: 3D edition

An 80-second, 1920×1080, 24 fps redesign of the *Malaysia Airports Advertising Tender Briefing Film*.
Every line of copy, figure, footnote and the soundtrack is kept from the original film, re-staged as real-time 3D
(Three.js) and rendered frame by frame in headless Chromium.

## Sequence

| Time | Scene | 3D treatment |
|---|---|---|
| 0:00 | 104.5m journeys / 135m by 2030 | Chrome odometer drums count up over a dusk runway; sequenced approach lights, streams of light |
| 0:07 | Connecting Malaysia to the world | Dot-matrix globe; flight arcs from KLIA to 14 cities; aircraft flying the routes; stat bar |
| 0:15 | KLIA, Terminal 1 and Terminal 2 | Procedural KLIA canopy (hyperbolic roof umbrellas on conical columns) at blue hour; glass stat cards |
| 0:21 | Beyond KLIA | Extruded glass map of Malaysia; 21 airports as bubbles sized by passengers; network arcs |
| 0:29 | Growing | Glass capacity bars extend into orange on a mirrored floor; the music riser pushes the camera in |
| 0:35 | ARRIVE | Night approach road: palms, light trails, LED gantry, roadside spectaculars, kerbside lightboxes |
| 0:42 | WAIT | The three KLIA photos float as glass cards; digital screens pop out of them in 3D; dwell-time clock |
| 0:50 | MOVE | Tracking alongside an ad-wrapped Aerotrain, then down a glass aerobridge lined with screens |
| 0:57 | One network | Curved wall of 260 screens trading creatives programmatically |
| 1:03 | Fewer, better | The wall clears to three premium screens under a wayfinding sign |
| 1:08 | Partner, not a payment | Glass monoliths with Invest / Innovate / Measure / Share icons; songket-etched wall |
| 1:14 | Build it with us | 21 light beams rise from the map; proposal date; logo with light sweep |

Malaysian touches: KLIA's canopy and control tower, the map of Malaysia, songket motifs (wall, dwell clock,
aerobridge carpet), hibiscus and *Selamat Datang* creative, palms. All ad creatives on the screens are
fictional placeholders (no real brands).

## Build

```bash
npm install
python3 -m http.server 8765 --bind 127.0.0.1          # serve this folder
node tools/shot.js <outdir> all 12.5 40 66              # review stills
node tools/render.js <framesdir> 3 24 0 80              # render all frames (3 parallel browsers)
ffmpeg -framerate 24 -i <framesdir>/f%05d.jpg -i assets/soundtrack.m4a \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4
```

Open `http://localhost:8765/index.html?play` and click to preview in real time with sound, or `?t=42` for a still.

`tools/prep-geo.mjs` regenerates `assets/globe_dots.json` and `assets/malaysia.json` from Natural Earth data
(`world-atlas`). The logo and the three venue photos were taken from the original film.
