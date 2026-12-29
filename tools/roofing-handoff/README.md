# Roofing films for Claude Code

Use the two revised 30-second horizontal films here as the starting point. The first commit of this PR holds the earlier cuts for comparison. Both films run from their own web folders. Each has sample Maple & Main Roofing branding, an English opening and provisional cues. The studio supplies the company narration and music separately.

## Watch locally

From the repository root run `node tools/serve.mjs 8080`. Open either preview link below. The bare page waits on black for the studio player. Use `?play` to start a standalone preview or `?t=18.8` to inspect a specific second. Reload to replay.

| Film | Story | Review |
| --- | --- | --- |
| [When I Was Six](when-i-was-six/) | A child grows up as a roof ages. The crew returns to replace it, working across the roof one shingle at a time. | [Play locally](http://localhost:8080/tools/roofing-handoff/when-i-was-six/web/?play) or [see 16 frames](when-i-was-six/contact-sheet.jpg) |
| [The Crying Elephant](the-crying-elephant/) | A ceiling stain drips on a sleeping child. One roofer fixes one shingle. A nursery mobile carries the scene into daylight. | [Play locally](http://localhost:8080/tools/roofing-handoff/the-crying-elephant/web/?play) or [see 16 frames](the-crying-elephant/contact-sheet.jpg) |

## Keep the two jobs distinct

- **When I Was Six** uses a fast crew and staggered shingles for a full replacement. Check the leaf transition at 11 seconds and the adult reveal at 18 seconds.
- **The Crying Elephant** uses an overhead view, a soft stain and a tilt with the drop. Keep the repair at a natural pace. At 18.8 seconds the child holds the stuffed elephant. At 21.55 seconds the paper cloud covers the frame, allowing the same sun to emerge on the country road. Keep the truck out of the nighttime bedroom scene.
- In both films the complete name, phone and website travel with the vehicle throughout entry and exit. Preserve the legibility of those details when changing the client.

## Edit and integrate

Read the [illustrated production guide](guide/README.md) or [seven-page PDF](guide/pocket-watch-video-guide.pdf). It includes a research process, a six-line pitch brief and checks for the final picture. The repository copies omit private Drive links.

Each film includes its own README, poster, contact sheet, opening read, source notes, local artwork, fonts and tests. The word and contact timing lives in `web/client/client.json`. Replace the sample fields and referenced logo together. Fit the opening to the recorded read. Use the supplied business script for the rest, then align graphics, digits and website with the actual recording. Check the camera beats again after retiming.

The browser interface is `window.filmReady`, `window.renderAt(seconds)` and `window.duration`. Each film can load local files or use the parent player's `filmPack` function. For production, package the film using the current studio pipeline and test with the approved soundtrack in the composite player. This handoff lives under `tools/`, which Firebase hosting excludes. It leaves the live catalog, player and hosting configuration unchanged.

## Reproduce the checks and exports

From either film directory, use Python with Playwright, Pillow and NumPy, Chromium at `/usr/bin/chromium`, DejaVu Sans and FFmpeg on PATH. Run the checks and render in this order.

```sh
python inspect_film.py check
python inspect_film.py play
python inspect_film.py film
python review.py
```

The render generates a 1920 × 1080 master and a 1280 × 720 preview at 24 fps. Review files go to `v2/` for When I Was Six and `out/` for The Crying Elephant. From either film folder run `zip -qr web.zip web` to package the editable browser build. Video exports and duplicate archives stay out of Git.
