# Roofing films for Claude Code

These 30-second films run from their own web folders. PR #9 holds the earlier cuts of When I Was Six and The Crying Elephant. Each has sample Maple & Main Roofing branding, an English opening and provisional cues. The studio supplies the company narration and music separately.

## Watch locally

From the repository root run `node tools/serve.mjs 8080`. Open a preview link below. The bare page waits on black for the studio player. Use `?play` to start a standalone preview or `?t=18.8` to inspect a specific second. Reload to replay.

| Film | Story | Review |
| --- | --- | --- |
| [When I Was Six](when-i-was-six/) | A child grows up as a roof ages. The crew returns to replace it, working across the roof one shingle at a time. | [Play locally](http://localhost:8080/tools/roofing-handoff/when-i-was-six/web/?play) or [see 16 frames](when-i-was-six/contact-sheet.jpg) |
| [The Crying Elephant](the-crying-elephant/) | A ceiling stain drips on a sleeping child. One roofer fixes one shingle. A nursery mobile carries the scene into daylight. | [Play locally](http://localhost:8080/tools/roofing-handoff/the-crying-elephant/web/?play) or [see 16 frames](the-crying-elephant/contact-sheet.jpg) |
| [The Listing Photo](the-listing-photo/) | A seller tries to crop out a worn roof. After the replacement, the truck arrives, the sign flips to SOLD, and a flash reveals an instant print. | [Play locally](http://localhost:8080/tools/roofing-handoff/the-listing-photo/web/?play) or [see the full timeline](the-listing-photo/Timeline.jpg) |
| [The Patchwork Roof · v4](the-patchwork-roof/) | The quilt and worn roof flutter together. After replacement only the quilt moves. | [Play locally](http://localhost:8080/tools/roofing-handoff/the-patchwork-roof/web/?play) or [see 16 frames](the-patchwork-roof/contact-sheet.jpg) |
| [Sweeping Up the Roof · v3](sweeping-up-the-roof/) | Grit keeps washing out of the downspout. After the job the broom stays on its hook. | [Play locally](http://localhost:8080/tools/roofing-handoff/sweeping-up-the-roof/web/?play) or [see 16 frames](sweeping-up-the-roof/contact-sheet.jpg) |

## Keep the roofing stories distinct

- **When I Was Six** uses a fast crew and staggered shingles for a full replacement. Check the leaf transition at 11 seconds and the adult reveal at 18 seconds.
- **The Crying Elephant** uses an overhead view, a soft stain and a tilt with the drop. Keep the repair at a natural pace. At 18.8 seconds the child holds the stuffed elephant. At 21.55 seconds the paper cloud covers the frame, allowing the same sun to emerge on the country road. Keep the truck out of the nighttime bedroom scene.
- **The Listing Photo** uses close-ups of shingle removal, underlayment and nailing. The camera locks at 24 seconds. The print appears at 28 seconds and the fade begins at 29 seconds.
- **The Patchwork Roof** pairs a bright quilt with visibly worn, mismatched shingles. Compare the clothesline at 4.25 and 19.25 seconds. Keep the pieced letters, the hand-drawn final words and the side entrance of the truck.
- **Sweeping Up the Roof** stays on the boot planter and dustpan until the last word clears at 4.79 seconds. Check the cuts between the workers, the single circle wipe back to the path and the clear runoff around 19 seconds.
- In all five films the complete name, phone and website travel with the vehicle throughout entry and exit. Preserve the legibility of those details when changing the client.

### Earlier films and pitches

The five handoff folders above plus [The Other Roof](https://github.com/spacepanda99/pocketwatch-studio/pull/5) and [The Shingle Storm](https://github.com/spacepanda99/pocketwatch-studio/pull/7) account for seven produced roofing stories, including review cuts. Check the two storm stories before pitching wind damage or a doghouse. Versions of an existing film count as one story.

**Stars at Noon** is a proposal awaiting approval. “We could see stars in our attic. At noon.” A planet lamp switches off, but pinpoints of sunlight remain. Show daylight through a damaged part of the roof deck away from the vents. A roofer inspects and repairs that section. Repeat the lamp test in daylight and let a golden planet become the sun over the truck. There is no film package for this pitch.

**Other early pitches.** The Welcome Mat depended on a reunion at the front door. Find a payoff that works with the faces covered. The Sun Spot centered on a fogged skylight. Reserve that story for a contractor who offers that service.

## Edit and integrate

Read the [illustrated production guide](guide/README.md) for the current direction on pacing. The [seven-page PDF](guide/pocket-watch-video-guide.pdf) is the earlier print edition. It includes a research process, a six-line pitch brief and checks for the final picture. The repository copies omit private Drive links.

Each film includes its own README, review stills, opening read, source notes, local artwork, fonts and tests. The word and contact timing lives in `web/client/client.json`. Replace the sample fields and referenced logo together. Fit the opening to the recorded read. Use the supplied business script for the rest, then align graphics, digits and website with the actual recording. Check the camera beats again after retiming.

The browser interface is `window.filmReady`, `window.renderAt(seconds)` and `window.duration`. Each film can load local files or use the parent player's `filmPack` function. For production, package the film using the current studio pipeline and test with the approved soundtrack in the composite player. This handoff lives under `tools/`, which Firebase hosting excludes. It leaves the live catalog, player and hosting configuration unchanged.

## Reproduce the checks and exports

### The Patchwork Roof and Sweeping Up the Roof

Use Python 3 with Pillow and Playwright, Chromium and FFmpeg with libx264 and ffprobe. Set `CHROME` to the browser executable if it differs from `/usr/bin/chromium`. Run these commands inside either new film directory.

```sh
python ../paper_film.py review
python ../paper_film.py check
python ../paper_film.py render
```

Each command creates `out/web.zip` and the self-contained `out/Review.html`. The viewer starts paused at frame 102. Press Play to start at zero. Space pauses and the arrow keys step one frame. The checks cover shuffled seeks, phone size, alternate branding, a packed client and offline playback.

Rendering writes the silent 1080p master, a 960 × 540 preview, poster, contact sheet and 16 timed JPEGs under `out/`. Keep the film folders independent so either web package can be used alone. The checked-in posters and contact sheets represent the reviewed versions. Regenerate them after changing the art. Add the approved voice and music in the studio before running the production sync.

### When I Was Six, The Crying Elephant and The Listing Photo

From a film directory, use Python with Playwright, Pillow and NumPy, Chromium at `/usr/bin/chromium`, DejaVu Sans and FFmpeg on PATH. Run the checks and render in this order.

```sh
python inspect_film.py check
python inspect_film.py play
python inspect_film.py film
python review.py
```

The render generates a 1920 × 1080 master and a 1280 × 720 preview at 24 fps. Review files go to `v2/` for When I Was Six, `out/` for The Crying Elephant and `out/v4/` for The Listing Photo. From the film folder run `zip -qr web.zip web` to package the editable browser build. Video exports and duplicate archives stay out of Git.
