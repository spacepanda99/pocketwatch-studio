// Puts a film's newest version on the site. No rendering: copies the film's own page, squeezes its sound, and writes film.json.
//   node tools/film-sync.mjs "<film folder>" <name> "<title>"      e.g. node tools/film-sync.mjs "C:/Mikes Stuff/Papercraft/the-view-film" western-hemlock "The View"
// Then: firebase deploy --only hosting. The film folder needs web/ (index.html, film.js, client/, tex/ ...), out/poster.jpg and out/mix.wav.
// music/choices.json in the film folder ([{id, file, part, name}], files in out/) puts several sounds online: the first is the one clients hear unless another
// is picked in the admin (Creative > Production > Details), and the page's ?preview=1 address shows buttons to switch between them. `part` is that music alone;
// with out/stem-voice.wav and out/stem-effects.wav it lets the player change one volume without a new file.
// voice/sentence-takes.json ({"<sentence>": {made, clear, takes: [{id, file, at, from, to, note}]}}) puts more than one recording of a sentence online, to pick from in the admin.
// The page goes in p/<fingerprint of its files>/, so phones may keep it for good (firebase.json) and a new version has a new address. pack.bin in there holds the pictures,
// letters and lists as ONE download (4 bytes: length of the list; the list [{n: name, t: type, z: 1 if gzipped, o: start, l: length}]; the files); player.js hands them to the page (engine.js "held").
// Add --keep-sound to update only the page and the takes, leaving the finished sounds online as they are (no files needed in out/).
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { createHash } from "node:crypto"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const keep = process.argv.includes("--keep-sound"), [src, name, title] = process.argv.slice(2).filter((a) => a !== "--keep-sound");
if (!src || !/^[a-z0-9-]{4,34}$/.test(name || "") || !title) throw new Error('Use: node tools/film-sync.mjs "<film folder>" <name> "<title>"');
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "film", name), web = path.join(src, "web"), wav = path.join(src, "out", "mix.wav"), poster = path.join(src, "out", "poster.jpg");
for (const f of [path.join(web, "index.html"), path.join(web, "client", "client.json"), ...(keep ? [path.join(out, "film.json")] : [wav, poster])]) if (!fs.existsSync(f)) throw new Error("Missing: " + f);
const ff = process.env.LOCALAPPDATA + "/Microsoft/WinGet/Links/ffmpeg.exe";
for (const d of ["play", "p"]) fs.rmSync(path.join(out, d), { recursive: true, force: true });
const walk = (d) => fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && !e.name.startsWith(".")).map((e) => path.relative(d, path.join(e.parentPath || e.path, e.name)).replaceAll("\\", "/")).sort();
const names = walk(web), print = createHash("sha256"); for (const n of names) print.update(n + "\0").update(fs.readFileSync(path.join(web, n)));
const at = "p/" + print.digest("hex").slice(0, 12), page = path.join(out, at); fs.mkdirSync(page, { recursive: true });
for (const n of names) { fs.mkdirSync(path.dirname(path.join(page, n)), { recursive: true }); fs.copyFileSync(path.join(web, n), path.join(page, n)); }
// one download for everything that isn't code
const KIND = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2" }, held = []; let o = 0;
for (const n of names) { const t = KIND[path.extname(n)]; if (!t) continue; let d = fs.readFileSync(path.join(web, n)); const z = t.endsWith("json") ? 1 : 0; if (z) d = zlib.gzipSync(d, { level: 9 }); held.push({ e: { n, t, z, o, l: d.length }, d }); o += d.length; }
const head = Buffer.from(JSON.stringify(held.map((h) => h.e))), len = Buffer.alloc(4); len.writeUInt32LE(head.length); fs.writeFileSync(path.join(page, "pack.bin"), Buffer.concat([len, head, ...held.map((h) => h.d)]));
// the code files are asked for all at once instead of one after another
const ih = path.join(page, "index.html"), html = fs.readFileSync(ih, "utf8"); fs.writeFileSync(ih, html.replace("</title>", () => "</title>" + names.filter((n) => /^[^/]+\.js$/.test(n)).map((n) => `<link rel="modulepreload" href="${n}">`).join("")));
const pack = { url: at + "/pack.bin", bytes: 4 + head.length + o };
const list = path.join(src, "music", "choices.json"), choices = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, "utf8")) : [], squeeze = (from, to) => execFileSync(ff, ["-v", "error", "-y", "-i", from, "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", path.join(out, to)]);
const v = Date.now().toString(36), had = keep ? JSON.parse(fs.readFileSync(path.join(out, "film.json"), "utf8")) : null;
const parts = choices.length > 1 && choices.every((c) => c.id && c.part);
if (!keep) {
for (const f of fs.readdirSync(out)) if (/^(sound|part)(-[a-z0-9-]+)?\.m4a$/.test(f)) fs.rmSync(path.join(out, f));
squeeze(choices.length ? path.join(src, "out", choices[0].file) : wav, "sound.m4a");
choices.slice(1).forEach((c, i) => squeeze(path.join(src, "out", c.file), `sound-${i + 2}.m4a`));
if (parts) { for (const k of ["voice", "effects"]) squeeze(path.join(src, "out", `stem-${k}.wav`), `part-${k}.m4a`); for (const c of choices) squeeze(path.join(src, "out", c.part), `part-${c.id}.m4a`); }
fs.copyFileSync(poster, path.join(out, "poster.jpg"));
}
const tf = path.join(src, "voice", "sentence-takes.json"), given = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, "utf8")) : {}, takes = {};
for (const f of fs.readdirSync(out)) if (/^take-\d+-\d+\.m4a$/.test(f)) fs.rmSync(path.join(out, f));
for (const [n, s] of Object.entries(given)) takes[n] = { made: s.made, clear: s.clear, list: s.takes.map(({ id, file, at, from, to, note }) => { const f = `take-${n}-${id}.m4a`; squeeze(path.join(src, "voice", file), f); return { id, name: "Take " + id, note, at, from, to, sound: f + "?v=" + v }; }) };
const more = Object.keys(takes).length ? { takes } : {};
// the views out of the window (film.json "regions", pictures in film/regions/) are set by hand: carry them over to the new film.json
const before = fs.existsSync(path.join(out, "film.json")) ? JSON.parse(fs.readFileSync(path.join(out, "film.json"), "utf8")) : null; if (before?.regions && !keep) more.regions = before.regions;
if (keep) { delete had.takes; delete had.files; }
fs.writeFileSync(path.join(out, "film.json"), JSON.stringify(keep ? { ...had, title, page: at + "/index.html", pack, ...more } : { title, page: at + "/index.html", pack, poster: "poster.jpg?v=" + v, sound: "sound.m4a?v=" + v, music: choices.length > 1 ? choices.map((c, i) => ({ id: c.id, name: c.name, sound: `sound${i ? "-" + (i + 1) : ""}.m4a?v=${v}`, part: parts ? `part-${c.id}.m4a?v=${v}` : undefined })) : undefined, parts: parts ? { voice: `part-voice.m4a?v=${v}`, effects: `part-effects.m4a?v=${v}` } : undefined, ...more }, null, 1) + "\n");
console.log(`${name}: ${names.length} files, pack ${(pack.bytes / 2 ** 20).toFixed(1)} MB, sound ${(fs.statSync(path.join(out, "sound.m4a")).size / 1024).toFixed(0)} KB`);
