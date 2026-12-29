# The Crying Elephant · The mobile

A 30-second Pocket Watch roofing spot in layered paper. This revision opens on the ceiling and ends on a sunny country road. The studio supplies the soundtrack. Maple & Main Roofing is the sample client.

## Picture timing

| Time | Direction |
|---|---|
| 0–3.05 s | Look up past a hanging mobile. A patch of moisture has a loose, trunk-like shape on one side. A drop swells as the second sentence begins. |
| 3.05–4.23 s | Tilt with the drop. It lands on the sleeping girl's forehead at 3.79 seconds as water fills the letters of CRIED. Pull back through the window. |
| 4.23–7.38 s | Rain gives way to daylight. One roofer is on the ladder by five seconds. Follow him over the eaves. |
| 7.38–14.5 s | The roofer kneels, lifts one worn shingle, slips the replacement in, taps it twice and takes the old one down the ladder. |
| 14.5–19.24 s | Another rainy night. Return through the window, see the clean ceiling and tilt down to the stuffed elephant in the child's arms. |
| 19.24–22.42 s | Rise to the mobile and approach its sun. A paper cloud fills the frame, hiding the change of scenery at 21.55 seconds. |
| 22.42–30 s | The same sun hangs over rolling hills. The truck crosses a daylight landscape. The name, phone and website stay on the truck from entry through exit. |

## Preview and edit

Serve this directory with a static HTTP server. Open `web/?play` for a continuous preview, `web/?t=3.76` for a still or `web/?play&clean` to hide the client graphics. The bare page waits at black. The studio player awaits `window.filmReady` and calls `window.renderAt(seconds)` against its audio clock. The canvas is 1920 × 1080. Standalone playback caps the width at 1280. Use the 24 fps movie to judge timing independently of browser speed.

Replace the sample logo and data in `web/client/client.json` before client use. The opening layout expects the approved eleven words. Set line times and `wordStarts` to the final read. Check the drop against the fixed camera tilt before exporting. Use `digits` and `urlTimes` to match the contact emphasis to the client read. The sample uses one end card.

- `web/stain.js` generates the soft watercolor edges. The drawing of the stuffed elephant lives separately in `web/room.js`.
- `web/mobile.js` draws the mobile, including the sun and cloud shared with `web/country.js`.
- `web/opening.js` draws the animated words.
- `web/film.js` controls the camera, weather and truck.
- `web/repair.js` controls the solitary roofer, ladder and shingle.
- `web/load.js` loads local assets and supports the studio player's filmPack function.

## Review

The web folder needs no build step. To reproduce the checks, use Python with Playwright, Pillow, NumPy, Chromium at /usr/bin/chromium and FFmpeg on PATH. From the extracted directory run

```sh
python inspect_film.py check
python inspect_film.py play
python inspect_film.py film
python review.py
python inspect_film.py 2.14 3.11 3.62 3.76 4.51 5.35 7.94 10.23 13.36 16.98 18.8 20.46 21.04 22.23 22.92 25.05
```

Review files go into `out/`. Checks cover the wipe, roof actions, lettering throughout the drive, shuffled seeks, cue edits, sample client swap and live resizing in desktop Chromium. The voice timing is provisional.
