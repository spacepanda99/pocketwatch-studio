# Sweeping Up the Roof

Pocket Watch roofing film, version 3.0. English, horizontal, 30 seconds at 24 fps, 1920 × 1080. Silent artwork for studio narration and music.

[Poster](poster.jpg) · [16 frames](contact-sheet.jpg) · [Timing](cues.csv) · [Production notes](facts.md)

Run `node tools/serve.mjs 8080` from the repository root, then [play the film](http://localhost:8080/tools/roofing-handoff/sweeping-up-the-roof/web/?play) or [inspect the hook](http://localhost:8080/tools/roofing-handoff/sweeping-up-the-roof/web/?t=4.25).

## Opening read

“After every rain, I swept up more of my roof.”

Allow a beat after “rain” and a second beat before “more.” Finish around 4.18 seconds. Leave the remaining read to the business. Word and contact cues in web/client/client.json are provisional. See cues.csv.

## Picture

The opening holds for 4.875 seconds. A ladybug walks across a rain boot planted with daisies. A straw broom sweeps the grit into a red dustpan and settles beside the boot. More granules fall. Keep “I swept up more of my roof.” visible together until the lettering fades. Leave a short clean view before the cut to the roofer inspecting the surface.

Cut on changes of action. Start with the glove and worn shingle, then show the crew lifting courses. A short camera move follows the underlayment roll. Cut back wide and then from the blue-shirted installer setting a shingle to the rust-shirted roofer driving a nail. Show the tool in the main shot. Let the completed roof settle. One circle wipe returns to the opening composition in another shower. This time the broom and pan hang on their hooks. The truck arrives from the left. Keep the curb still while it stops.

## Studio integration

Keep the opening and its word count. The letter placement is specific to this read. Set the sample name, ten-digit phone number, website, logo and recorded cues in [client.json](web/client/client.json). Put the logo beside that file. Set `graphics` to an empty array to inspect the unlettered truck.

The truck settles at 22.10 seconds. The first spoken digit is provisionally at 23.10. Recheck the hold, phone groups and website sweep after recording. The website is read last. The film has no audio track.

From this directory run `python ../paper_film.py check` for the tests and offline viewer or `python ../paper_film.py render` for the master and small MP4. See the [handoff instructions](../README.md#reproduce-the-checks-and-exports) for dependencies and packaging.
