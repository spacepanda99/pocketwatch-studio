// Copies the plumber ads' video and music to Cloudflare Pages (free however often it is watched), then deploys.
//   node tools/media-mirror.mjs
// The players fetch list.json from there and stream a listed file from Cloudflare; anything else (or any failure) comes
// from Google as before. Run this again after adding or replacing a clip in a shared ad template.
// Pages alone can't send part of a file, which iPhones need to stream, so media-stream-worker.js does that for /s/<name>.
// It runs on Cloudflare's free plan: past 100,000 requests a day it stops (no charge) and players use Google.
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.join(here, '..');
const pp = path.join(repo, '..', 'ProfilePilot', 'Website', 'admin', 'timeline');
const TL = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/timelines/';
const SITE = 'https://profilepilot-e9d73.web.app/';
const MEDIA = /\.(mp4|mp3|m4a|wav|webm)(\?|$)/i;
const urls = new Set([SITE + 'admin/vertical/music-shower-score.mp3', SITE + 'admin/timeline/rec/van/plumber-van-v1.mp4',
  SITE + 'admin/timeline/pete-sink.mp4', SITE + 'admin/timeline/audio/sleep/tank-static.wav']);
// the tall ads' shared music (a new track comes from Google until it is added here)
for (const m of ['1-888efe2ddd6cb19a', '2-888efe2ddd6cb19a', '3-370b6040f0c8071c', '4-888efe2ddd6cb19a']) urls.add(TL + 'shared/vertical-music/' + m + '.mp3');
// the live plumbing verticals (film/plumber-verticals/); run this again after replacing a clip
for (const c of 'drip clip2 clip3 clip4 clip6 van clip7 p20 p21 p22 p24 p30 p31 p32 p33 p34 p40 p41 p42 p43 p45'.split(' ')) urls.add(TL + 'shared/plumber-verticals/' + c + '.mp4');
for (const t of 'mix-3 music-playful music-breezy-guitar music-country-porch music-sunny-whistle music-happy-handclaps'.split(' ')) urls.add(TL + 'shared/plumber-verticals/' + t + '.m4a');
const walk = (o, base) => {
  if (typeof o === 'string') { if (MEDIA.test(o) && !o.includes('{')) urls.add(new URL(o.replace(/^TL\//, TL), base).href.split('?')[0]); }
  else if (o && typeof o === 'object') for (const v of Object.values(o)) walk(v, base);
};
for (const f of ['plumber-v1', 'plumber2-v1', 'plumber3-v1', 'plumber4-v1'])
  walk(JSON.parse(await readFile(path.join(pp, 'rec', f + '.json'), 'utf8')), SITE + 'admin/timeline/');
walk(JSON.parse(await readFile(path.join(repo, 'admin', 'music', 'ads', 'manifest.json'), 'utf8')), 'https://pocketwatch.studio/admin/music/');

const out = path.join(repo, '.media-mirror');
await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, 'm'), { recursive: true });
const list = {}, missing = [];
let bytes = 0;
for (const u of [...urls].sort()) {
  const r = await fetch(u);
  const type = r.headers.get('content-type') || '';
  if (!r.ok || /html/.test(type)) { missing.push(r.status + ' ' + u); continue; }
  const b = Buffer.from(await r.arrayBuffer());
  if (b.length > 25 * 1024 * 1024) { missing.push('too big ' + u); continue; }
  const name = 'm/' + createHash('md5').update(b).digest('hex') + path.extname(u).toLowerCase();
  await writeFile(path.join(out, name), b);
  list[u] = name; bytes += b.length;
}
await writeFile(path.join(out, 'list.json'), JSON.stringify(list));
await copyFile(path.join(here, 'media-stream-worker.js'), path.join(out, '_worker.js'));
await writeFile(path.join(out, '_routes.json'), '{"version":1,"include":["/s/*"],"exclude":[]}');
// without a 404 page Pages answers a missing file with the home page and "200 OK"
await writeFile(path.join(out, '404.html'), 'not found');
await writeFile(path.join(out, 'index.html'), '');
await writeFile(path.join(out, '_headers'), '/m/*\n  Access-Control-Allow-Origin: *\n  Cache-Control: public, max-age=31536000, immutable\n/list.json\n  Access-Control-Allow-Origin: *\n  Cache-Control: no-cache\n');
console.log(Object.keys(list).length + ' files, ' + (bytes / 1e6).toFixed(1) + ' MB' + (missing.length ? '\nskipped:\n' + missing.join('\n') : ''));
execSync('npx -y wrangler pages deploy . --project-name pocketwatch-media --branch main', { cwd: out, stdio: 'inherit', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });
