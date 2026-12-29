# When I Was Six · revision 2

A 30-second Pocket Watch roofing film in layered paper. The preview is silent and uses the Maple & Main sample from the roofing series. The final studio soundtrack remains separate.

## The cut

| Time | Direction |
|---|---|
| 0–5.1 s | Ease back from the father and son as the crew races up the roof. A second paper gable frames the line, with tabs above “a new roof.” The boy points as “six” lands. |
| 5.1–10.2 s | Follow the roofline right. The ladder retracts, the tree grows, leaves fall and snow recedes from curling shingles. |
| 10.2–11.4 s | A leaf crosses the lens as the camera moves into the same roof. It hides the crew change. |
| 11.4–17.5 s | The crew crosses the roof in five alternating passes. Old shingles tumble away separately. Thirty underlayment panels cover the wood, then individual shingles land from the eaves to the ridge. |
| 17.5–21.7 s | Pull back to the yard. The red cap and double stripe now belong to the adult. His son repeats the pointing gesture. |
| 21.7–30 s | The name and contact information travel with the truck from entry to departure. Phone digits lift individually and the website follows. Drive off into black. |

## Playback and edits

Serve this directory with a static server. Open `web/?play` to preview or `web/?t=20.5` to inspect a specific time. The bare page waits at black. The player awaits `window.filmReady`, then calls `window.renderAt(seconds)` using its own audio clock. Duration is 30 seconds. The master canvas is 1920 × 1080. The standalone play mode limits the canvas to 1280 pixels wide to reduce the load.

Replace the sample data in `web/client/client.json` and the logo named there. The opening layout expects the approved 14 words. Adjust `wordStarts` for the read, `digits` for the ten number cues and `urlTimes` for the website. The sample uses only the truck graphic. Check any optional extra graphics against the scene before using them. The project contains no finished client pitch or audio.

The source lives in the web folder. Shingle addresses, animation cues and worker paths live in `work.js`. The camera, leaf and truck cues live in `film.js`. Character pieces and gestures are in `family.js`. The tree renderer reads `oak.json`. The set, crew and drawing tools are in `sets.js`, `cast.js`, `garden.js` and `base.js`.

## Review

The MP4 is the fixed-rate reference for timing. Live playback depends on browser performance. Tested in headless desktop Chromium with shuffled seeks, shifted cues, a long name and a wide logo. No physical phone or final audio synchronization test.

To repeat the checks, use Python with Playwright, Pillow, NumPy, Chromium at /usr/bin/chromium and FFmpeg on PATH. Run `python inspect_film.py check` for motion, truck lettering, seek and swap checks, `python inspect_film.py film` to render 720 frames, and `python review.py` to inspect the encoded movie. The scripts write their outputs to `v2/`. The artwork itself needs no build step.
