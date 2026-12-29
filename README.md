# Pocket Watch Studio

The website for Pocket Watch Studio (short commercials for local businesses). A plain static site:
`index.html`, `styles.css`, `main.js`, `privacy.html`, `terms.html`, `404.html`, `assets/logo.svg`.
No build step, no framework, system fonts only, so it loads fast on phones.

**Purpose:** prospects arrive from cold emails and calls, not Google. The page has to look solid and
trustworthy and show sample work. **No pricing on the home page**: outreach videos come from templates,
pricing is only for custom work and is handled one to one.

## Preview locally

```
node tools/serve.mjs 8080
```
then open http://localhost:8080.

## Hosting

Firebase Hosting since 2026-12-02 (site `pocketwatch-studio` in ProfilePilot's project `skillsprouts-f2787`), because GitHub Pages
took up to ~12 minutes to show a change (build + a 10-minute cache). Deploy from this folder: `firebase deploy --only hosting`.
Changes show within seconds: html/js/css are served `no-cache` (see firebase.json). Still commit and push to GitHub as the backup.
Test address: https://pocketwatch-studio.web.app. Domain https://pocketwatch.studio/ (Namecheap) points at Firebase once its DNS
is switched (custom domain added under Firebase console, Hosting, pocketwatch-studio). Readable client pages (/<business>) work
the same way as before: Firebase serves 404.html for them.

Old setup (GitHub Pages, `main` branch, repo `spacepanda99/pocketwatch-studio`), kept for reference below.

## Domain setup (done 2026-11-27; kept for reference)

Do NOT add the custom domain before the domain is owned and its DNS is set, or the github.io address
starts redirecting to a domain that doesn't work yet.

1. **DNS at Namecheap** (Domain List → Manage → Advanced DNS), remove the default parking records, then add:
   - `A` record, host `@`, value `185.199.108.153`
   - `A` record, host `@`, value `185.199.109.153`
   - `A` record, host `@`, value `185.199.110.153`
   - `A` record, host `@`, value `185.199.111.153`
   - `CNAME` record, host `www`, value `spacepanda99.github.io.`
2. **GitHub:** repo → Settings → Pages → Custom domain → `pocketwatch.studio` → Save. This adds a `CNAME`
   file to the repo. When the check passes (minutes to a few hours), tick **Enforce HTTPS**.
3. Optional but recommended: Settings → Pages → verify the domain for the account, which stops anyone
   else from claiming it on GitHub Pages.

## Email (later)

The domain needs proper email authentication (SPF, DKIM, DMARC) before any cold email goes out, and
cold outreach is best sent from a separate domain so spam complaints can't hurt this one. Every outreach
email needs a real mailing address and an unsubscribe link (CAN-SPAM).

## Contact form

`main.js` posts to the `pwContact` function (ProfilePilot's `functions/pw-admin.js`), which saves the message, shows it
in the admin panel under Messages and emails it to the admin (30 a day at most). A hidden `website` field catches bots.

## Admin panel (admin/)

https://pocketwatch.studio/admin/ : prospecting, the commercial factory, client pages, outreach, orders, messages and
settings. Sign in with a ProfilePilot admin account. The page is public code with no keys or data in it; everything
goes through the admin-only `pwAdmin` function. The factory itself runs on the PC: ProfilePilot's
`video-editor/pw-worker.mjs` (Windows task "Pocket Watch Worker") takes the jobs the panel queues.
Bump `?v=` on `admin.css` / `admin.js` when they change.

## Admin: Communication › Today, Campaigns, Replies, Health (2026-12-29)
`admin/outreach.js` and `outreach.css`, all through the admin-only `pwOutreach` function (ProfilePilot `functions/pw-outreach.js`).
It is in test mode: the only email it can send is a test to the admin's own address. Every email comes from the business's ad campaign:
four in a row, each with its own subject and message. Only email 1 has two subjects, and new businesses take turns between them.
Campaigns shows the results per subject, the four emails, and which business got which. Editing is still `openCampaign` in `admin.js`.
While links are off (a switch in Health), the link in a campaign email goes out as a line asking for a reply. The saved campaign stays as it is.
The older pages moved one row down: One at a time (Outreach) is under Today, Inbox, Website form and Contacts are under Replies,
Pitches is under Campaigns, and the price campaigns are at the bottom of Campaigns.

## Admin: Communication › Email, Contacts, Pitches (2026-12-20)

Email is the Workspace Gmail mailbox itself, read live through Google's Gmail API by ProfilePilot's `functions/pw-mail.js`
(callable `pwMail`): search, folders, labels, stars, archive, trash, attachments, reply, reply all, forward and attachments
on new mail. "Only Pocket Watch mail" (on by default) limits it to mail to, from or cc pocketwatch.studio. Nothing is
copied into Firestore. It replaced an IMAP version the same day (that one sent fine but showed no incoming mail).
Access: domain-wide delegation with no key file. The functions' runtime account (672662248930-compute@) signs a JWT for the
service account `pw-gmail@skillsprouts-f2787.iam.gserviceaccount.com`, which Google Admin allows to act as the mailbox with
the one scope `https://www.googleapis.com/auth/gmail.modify`. One-time setup (the user's): Gmail API and IAM Service Account
Credentials API on; create pw-gmail; grant the runtime account Service Account Token Creator on it; add its Unique ID in
Google Admin › Security › API controls › Domain-wide delegation with that scope. Settings › Pocket Watch email lists these
with the values and has Check the Gmail connection.
Sending goes through the Gmail API as the Pocket Watch address (a Gmail Send mail as alias), so it stays in the Gmail
conversation; until the API is set up it falls back to Gmail SMTP with the App Password. Send a test goes to the Pocket
Watch address itself. Sending to others stays off until switched on in Settings.
Firestore: `pwContacts`, `pwPitches`, `config/pocketwatchMail`. Pitches add the mailing address from Settings › Pitch email
and an unsubscribe line; an "unsubscribe" reply, once opened, goes into `pwSuppressed`.

## Adding sample videos

In `index.html`, section `#work`: copy a `<figure class="sample">`, remove the `soon` class, and replace the
placeholder `<span>` with
`<video src="videos/name.mp4" poster="videos/name.jpg" controls playsinline preload="none"></video>`.
Keep files small (H.264 MP4, a few MB). Bump `?v=` on `styles.css` / `main.js` when they change.

## Prospect pages (watch/)

Each prospect gets a private page: `/watch/?id=<token>`: 4 widescreen (16:9) and 4 vertical (9:16) commercials,
a price on each, the package (all of them), and the 20%-off countdown. Try it: `/watch/?id=demo`
(`node tools/seed-demo.cjs` rewrites the demo).

**Data and checkout run on ProfilePilot's Firebase + live Stripe account** (the user's choice, 2026-11-27), in
`C:\Mikes Stuff\ProfilePilot\Website\functions\pocketwatch.js`: `pwGetOffer` (page data) and `pwCheckout` (Stripe Checkout, Stripe's embedded form, already showing in the `#checkout` section at the bottom of the page: the full set).
Each prospect is a Firestore doc `pwOffers/<token>`: `{ business, logo, email, offerStart "YYYY-MM-DD", offerDays,
videos: [{ id, title, shape "wide"|"tall", composite }] }`. Use long random tokens for real prospects.

**Previews are composites, not MP4s** (the user's rule): `watch/player.js` plays the editor's layers (picture, voice,
music, motion graphics) like ProfilePilot's `/ad` page. Publish a commercial with ProfilePilot's
`node video-editor/share.mjs <projectId>` and put the token it prints (after `?c=`) in the video's `composite` field.
A video without one shows a "Preview coming soon" placeholder.

**After payment** the order is saved in Firestore `pwOrders/<stripe session id>`, the videos are rendered to MP4 in the
cloud and the buyer is emailed a link to their download page (ProfilePilot's `functions/pw-render.js`). Nothing downloads
from the watch page itself. Vertical videos can't be rendered yet and are held for the admin.

**Download page (downloads/):** `/<business-name>/downloads#k=<private key>`, loaded by `404.html`; the key is required.

**Offer:** 20% off for the 14 days of the email campaign (first email day 0, follow-ups days 3, 7 and 13;
the day-13 email is "last chance"). Prices are set on the server (`PRICES` in pocketwatch.js; a prospect doc's
`prices` can override them), so the page can't be tricked into a lower price:
Only the full set is sold (per-video prices removed 2026-12-03, the user's choice):
- during the offer: $279.20 for the package
- after it: $349 for the package

The offer ends at midnight Hawaii time at the end of day 13, the latest U.S. time zone, so nobody is charged more than the page showed.
Pages where a video was bought one by one before 2026-12-03 offer nothing more to buy.

## Legal pages

`privacy.html` and `terms.html` are plain-English starting drafts, not legal advice. Have them checked before launch.

## Local area (built 2026-12-03; replaces the TV-market plan)

Each business gets a **local area**: its county, except that a county of more than 400,000 people is split into the Census's
PUMAs (areas of about 100k-200k people). That makes about 4,300 areas (~2,960 whole counties, ~1,380 parts of the 185 biggest;
Los Angeles County is 71). TV markets (DMAs) were dropped because there are only about 210.

- Code: ProfilePilot `maps-leads/area.mjs` (`SPLIT_OVER`), with Census 2024 county populations in `maps-leads/county-pop.json`.
  It uses the free Census geocoder (no key, no cost). Try it with `node maps-leads/area.mjs <lat> <lng>`.
- Where the business is: its most-reviewed Maps listing (`lat`/`lng` columns in `sites.db`, filled when pulls are loaded).
- Worked out **once per client page** when the factory makes the page (`video-editor/client-page.mjs`), saved as
  `pwOffers/<slug>.area` = `{ id, name, county, countyFips, state, split }`. The id is `c<county FIPS>` or `p<PUMA GEOID>`.
  The order copies it (`pwOrders/<session>.area`). If the area can't be found (no listing, a business outside the U.S., or the
  geocoder is down), it's left out and the next ad for that client tries again.
- The old county-to-DMA list is still at `data-dma/dma.csv` if TV markets are ever needed again.

Above the payment form the buyer confirms the website and phone number in the video; a correction remakes it before it is sent
(ProfilePilot `video-editor/ad-factory/apply-fix.mjs`).

## Admin: Creative › Music (2026-12-19)

`admin/music/` is a small music-production page for the ads' audio: recorded audio (waveforms) and MIDI parts
(piano rolls) on one timeline with the tempo grid and markers (hit points), per-layer mute, solo, volume, pan, start,
trim, repeat, fades and transpose, an attributes panel, Export mix (WAV) and Download arrangement (.json).
It runs in the browser only (no pwAdmin calls); sessions and added files are kept in that browser's IndexedDB.
MIDI parts play through a rough preview synth; real instruments are rendered by the cloud music system.

Both Lyria songs load from publicly hosted MP3 files. Use local originals
to override them with FLAC files saved in IndexedDB in this browser. All four ads use the same two
recordings with separate arrangements. The ad manifest supplies the video,
shot times and markers. Clip boundaries use the source tempo, independent
of the editable grid. Changing tempo does not stretch audio.

Audition a section, click the ruler and add it. Select the incoming clip
and crossfade to pair it with the previous clip by start time. Draw MIDI
on an audio lane to add notes to a shared melody. Tap a note to erase it.
Export renders the mix locally with the preview instruments.

## Stem separation

Use Load stem pack once to import Pocket-Watch.pwstems into IndexedDB.
Choose a Part to audition or add one stem. Split all clips replaces the
session's Lyria mixes with editable orchestra, bass and percussion lanes.
For a single clip, select its waveform and use Split this clip into stems.
Restore original clip discards edits to that group after confirmation.
Duplicates are independent. Track solo applies across the entire session.

Separation happens offline for the two library songs. To prepare another
source, install FFmpeg and Python demucs 4.1.0 with CPU PyTorch and torchaudio
2.6.0. Run the following with the same master used to generate the mix.

    python tools/split-music.py song.flac output --name lyria-C

Register new songs and their beat maps in studio.js and update the pack
duration checks. The stem pack is a JSON object keyed by lyria-A-bass,
lyria-A-drums, lyria-B-bass and lyria-B-drums, each containing the
base64-encoded MP3. Keep this pack outside the public hosting directory.
The editor subtracts the two decoded stems from the mix for the orchestra
lane so all three sum to the original. Separation is approximate. The
model can put an instrument into more than one part. Local FLAC overrides
must be the same performance with identical timing.

## Owl Tower: Quick review

`admin/tower-review.js` shows one business at a time, contact-form businesses
first. Its four pictures are the real ad player held at one moment
(`hold=end|corner|phone` on the wide player, `hold=end` in music/vertical.html),
so they are always the ad that would be sent. No image files are made. The
name, number, website and spoken name are read from the ads and compared with
the client's record; a difference is named above the pictures. The voice row
plays only the sentence with the name and number.

- Looks good and Remake call the same server actions as the Tower's own
  buttons (approveVideos, queueJob). Undo calls unapproveVideos.
- Looks good stays off until every picture and the details are on the screen,
  and ignores taps for 0.7 s after a new business appears.
- A business with a missing picture can only be approved from Full ads.
- The button appears once listTower sends `ads` with each business
  (ProfilePilot, functions/pw-forms.js), so deploy ProfilePilot first.

## Quest: Quick review

`admin/quest-review.js` shows the Problematic and Approved lists one business
at a time. The full-screen frame, Undo and Back are in `admin/review-shell.js`,
which the Owl Tower's review uses too.

- `admin/quest-actions.js` holds what Approve, Reject and Make ad do. The
  client panel and the quick review both use it, so they always do the same.
  `node --test tools/quest-actions.test.mjs` checks the order of the calls.
- Nothing here spends money. An approved business waits in the Cauldron until
  Abracadabra is pressed, and Undo works until then.
- The next business shows at once and the save runs behind it. If a save fails,
  that business comes back to the front with the reason.
- Taps in the first 0.7 s of a new business are ignored. The time is taken from
  the tap itself and counts from when the business is drawn (`seen()` in
  review-shell.js), so a slow phone can't decide one nobody has seen.
- After a Reject, "Why not X?" offers four reasons. Answering is optional.

## What the manager learns from both reviews

- Each answer is kept in `pwDecisions` (ProfilePilot, functions/pw-admin.js),
  with the reason if one was given. It is a record only: nothing acts on it.
- Remake on the Owl Tower tells the manager that it had passed that ad, so it
  can write the rule that would have caught the mistake.
- `admin/learned.js` shows "The manager learned: ..." on the Quest and the Owl
  Tower for 14 days, or until Keep is pressed on that device. Undo removes the
  rule for every later ad.
- The manager can't approve, reject or pitch by itself.
