# The Listing Photo

A 30-second Pocket Watch roofing commercial. The homeowner tries cropping the worn roof out of the listing photo. The camera pulls back to frame the house and sign, then stays fixed for the final six seconds. The truck parks and the board turns over to SOLD. The last photograph includes the new roof.

## Review

See the [30-second timeline](Timeline.jpg) and [final instant print](Instant-print.jpg). The review movie `Timing-review.mp4` shows all 30 seconds with an elapsed clock and a timeline below the picture. Each row of `Timeline.jpg` spans six seconds. The bottom row covers the whole ending. The clean exports have no timing strip.

Open `The-Listing-Photo.html` in a modern browser for the self-contained review copy. Play or pause with the space bar, drag the slider to seek and use the left and right arrows to step one frame at a time. The controls sit outside the film. The MP4 is the reference for uninterrupted 24 fps playback. All versions are silent for the studio soundtrack.

| Seconds | Direction |
| --- | --- |
| 0–4.58 | The hook appears in the shaded area above the crop. The guide slides down to exclude the weathered roof. |
| 4.58–5 | The camera moves in and the roofers arrive as the company read begins. |
| 5–7.25 | Move in on both roofers stripping the roof. |
| 7.25–9.75 | A gloved hand lifts a weathered shingle by its curled corner. |
| 9.75–12.25 | Follow the roofer on the right finishing the lower courses. |
| 12.25–14.625 | Look down as a roll of underlayment crosses the bare decking. |
| 14.625–17.5 | Return to the same roof as the crew lays new blue shingles. |
| 17.5–20.5 | A fresh shingle slides into the gap. Two hammer strikes set a nail. The next course covers it. |
| 20.5–24 | The crew finishes the ridge as the camera eases back to the full house. |
| 24–26.16 | Hold the framing. The truck pulls up alongside the sign. |
| 26.16–28 | The board turns from FOR SALE to SOLD once, then settles. |
| 28–29 | A flash reveals a physical instant print of the same view on dark teal paper. |
| 29–30 | Fade the photograph to black. |

## Edit

The `web/` folder is the studio build. Serve the extracted project with a local HTTP server and open `web/?play` to run it, `web/?t=28.85` for a still or `web/?play&clean` without the client truck. The bare page waits at black. The host awaits `window.filmReady` and calls `window.renderAt(seconds)` against the audio clock. The canvas is 1920 × 1080. The preview mode caps its width at 1280.

Replace the sample Maple & Main details and referenced logo in `web/client/`. The twelve opening words, line times, word starts, contact cues and truck timing are in `client.json`. Keep the opening layout matched to the read. Recheck the fixed camera timing after any change to the voice track. The studio supplies the company narration and music.

- `viewfinder.js` draws the opening words and crop guides.
- `photo.js` draws both faces of the hinged sign, the hanging wires, flash and instant print.
- `work.js` schedules each shingle and both roofers. Their positions depend on the film clock, so the work advances through each cut.
- `details.js` draws three close-ups and controls their cut times.
- `film.js` moves the camera and combines the set, sign and truck. The camera settles at `closeStart` in `lens()`. A single exposure time holds the entire scene still during the fade.

## Reproduce

Run from the extracted project root with Python, Pillow, NumPy, Playwright, Chromium at /usr/bin/chromium, DejaVu Sans and FFmpeg. Generated files go in `out/v4/`. Regenerate the standalone HTML after editing the browser source.

```sh
python inspect_film.py check
python inspect_film.py play
python inspect_film.py film
python review.py
python timing.py
python inspect_film.py 1.14 2.39 4.21 5.34 8.6 10.25 13.5 15.8 18.1 18.96 21.1 23.25 24.5 26.16 27.75 28.85
python make_viewer.py --check
```

The tests cover text clearance over the crop guide, insert durations, the locked ending, final photo registration, roofers’ framing, shingle timing, SOLD reveal, truck lettering, shuffled seeks, retiming, replacement client data and offline review controls. Tested in desktop Chromium, including a phone-sized viewport. The offline check loads the complete HTML into a browser page with networking disabled. Final audio sync and physical phone playback remain untested.
