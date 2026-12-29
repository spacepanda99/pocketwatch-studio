# The Crying Elephant

A 30-second Pocket Watch roofing spot in layered paper. The English opening reads “We called the stain the elephant. Then one night, it cried.” The studio supplies the soundtrack. Maple & Main Roofing is the sample client.

## Direction

| Time | Picture |
|---|---|
| 0–3.51 s | The elephant appears over the bed. The quilt colors repeat inside ELEPHANT. A drop gathers at its eye as the words change. |
| 3.51–5.13 s | Blue paper waves fill CRIED. The tear lands at about 3.84 seconds. The camera backs through the bedroom window and rises past the eaves as the rain clears. Two roofers are at work by five seconds. |
| 5.13–15.68 s | Follow six worn shingles above the window. The crew lifts them one by one, patches the exposed area and fits the replacements. |
| 15.68–18.53 s | Rain returns. Follow the same window back to the clean ceiling. |
| 18.53–21 s | Tilt down to the child holding an elephant with the same curled trunk. |
| 21–30 s | Pull back to the street. The complete lettering travels with the truck. The digits and website lift in sequence before it drives away. |

## Playing and editing

Serve the extracted directory with a static HTTP server. Open `web/?play` for a continuous preview, `web/?t=3.82` for a still or `web/?play&clean` to view without the contact graphics. The bare page waits at black. The studio player awaits `window.filmReady` and calls `window.renderAt(seconds)` against its audio clock. The canvas is 1920 × 1080. Standalone playback caps the width at 1280. Use the 24 fps MP4 to judge timing independently of browser speed.

Replace the sample logo and data in `web/client/client.json` before client use. The opening layout expects these eleven words. Set the line times and `wordStarts` to the recorded read, then check that the drop still lands before the window clears. The camera follows fixed picture times. Use `digits` and `urlTimes` for contact emphasis. The sample has one end card.

- `web/opening.js` draws the animated typography.
- `web/room.js` draws the bedroom, tear, child and both versions of the elephant using a shared outline.
- `web/film.js` moves the camera, lines up the window, changes the weather and carries the truck lettering.
- `web/repair.js` controls the six shingles and both workers.
- `web/load.js` loads local assets and supports the studio player's filmPack function.

## Review

The web folder needs no build step. To repeat the checks, use Python with Playwright, Pillow, NumPy, Chromium at /usr/bin/chromium and FFmpeg on PATH. Run the following from the extracted folder.

```sh
python inspect_film.py check
python inspect_film.py play
python inspect_film.py film
python review.py
python inspect_film.py 1.08 2.14 3.22 3.82 4.11 4.77 5.15 7.4 9.67 12.43 15.82 17.28 18.45 20.78 22.88 24.23
```

These scripts check the truck lettering, repair timing, shuffled seeks, cue edits, sample client swap and live resizing. They write movies and review stills to `out/`. Playback was tested in desktop Chromium. Final voice sync awaits the studio read.
