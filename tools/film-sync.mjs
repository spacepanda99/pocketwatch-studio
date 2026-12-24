// Puts a film's newest version on the site. No rendering: copies the film's own page, squeezes its sound, and writes film.json.
//   node tools/film-sync.mjs "<film folder>" <name> "<title>"      e.g. node tools/film-sync.mjs "C:/Mikes Stuff/Papercraft/the-view-film" western-hemlock "The View"
// Then: firebase deploy --only hosting. The film folder needs web/ (index.html, film.js, client/, tex/ ...), out/poster.jpg and out/mix.wav.
// music/choices.json in the film folder ([{id, file, part, name}], files in out/) puts several sounds online: the first is the one clients hear unless another
// is picked in the admin (Creative > Production > Details), and the page's ?preview=1 address shows buttons to switch between them. `part` is that music alone;
// with out/stem-voice.wav and out/stem-effects.wav it lets the player change one volume without a new file.
// voice/sentence-takes.json ({"<sentence>": {made, clear, takes: [{id, file, at, from, to, note}]}}) puts more than one recording of a sentence online, to pick from in the admin.
// Add --keep-sound to update only the page and the takes, leaving the finished sounds online as they are (no files needed in out/).
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const keep = process.argv.includes("--keep-sound"), [src, name, title] = process.argv.slice(2).filter((a) => a !== "--keep-sound");
if (!src || !/^[a-z0-9-]{4,34}$/.test(name || "") || !title) throw new Error('Use: node tools/film-sync.mjs "<film folder>" <name> "<title>"');
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "film", name), web = path.join(src, "web"), wav = path.join(src, "out", "mix.wav"), poster = path.join(src, "out", "poster.jpg");
for (const f of [path.join(web, "index.html"), path.join(web, "client", "client.json"), ...(keep ? [path.join(out, "film.json")] : [wav, poster])]) if (!fs.existsSync(f)) throw new Error("Missing: " + f);
const ff = process.env.LOCALAPPDATA + "/Microsoft/WinGet/Links/ffmpeg.exe";
fs.rmSync(path.join(out, "play"), { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
fs.cpSync(web, path.join(out, "play"), { recursive: true, filter: (f) => !path.basename(f).startsWith(".") });
const list = path.join(src, "music", "choices.json"), choices = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, "utf8")) : [], squeeze = (from, to) => execFileSync(ff, ["-v", "error", "-y", "-i", from, "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", path.join(out, to)]);
const v = Date.now().toString(36), had = keep ? JSON.parse(fs.readFileSync(path.join(out, "film.json"), "utf8")) : null;
if (!keep) {
for (const f of fs.readdirSync(out)) if (/^(sound|part)(-[a-z0-9-]+)?\.m4a$/.test(f)) fs.rmSync(path.join(out, f));
squeeze(choices.length ? path.join(src, "out", choices[0].file) : wav, "sound.m4a");
choices.slice(1).forEach((c, i) => squeeze(path.join(src, "out", c.file), `sound-${i + 2}.m4a`));
const parts = choices.length > 1 && choices.every((c) => c.id && c.part);
if (parts) { for (const k of ["voice", "effects"]) squeeze(path.join(src, "out", `stem-${k}.wav`), `part-${k}.m4a`); for (const c of choices) squeeze(path.join(src, "out", c.part), `part-${c.id}.m4a`); }
fs.copyFileSync(poster, path.join(out, "poster.jpg"));
}
const tf = path.join(src, "voice", "sentence-takes.json"), given = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, "utf8")) : {}, takes = {};
for (const f of fs.readdirSync(out)) if (/^take-\d+-\d+\.m4a$/.test(f)) fs.rmSync(path.join(out, f));
for (const [n, s] of Object.entries(given)) takes[n] = { made: s.made, clear: s.clear, list: s.takes.map(({ id, file, at, from, to, note }) => { const f = `take-${n}-${id}.m4a`; squeeze(path.join(src, "voice", file), f); return { id, name: "Take " + id, note, at, from, to, sound: f + "?v=" + v }; }) };
const all = fs.readdirSync(path.join(out, "play"), { recursive: true, withFileTypes: true }).filter((d) => d.isFile()), files = all.filter((d) => !/^LICENSE/.test(d.name)).length, more = Object.keys(takes).length ? { takes } : {};
if (keep) delete had.takes;
fs.writeFileSync(path.join(out, "film.json"), JSON.stringify(keep ? { ...had, title, ...more, files } : { title, page: "play/index.html", poster: "poster.jpg?v=" + v, sound: "sound.m4a?v=" + v, music: choices.length > 1 ? choices.map((c, i) => ({ id: c.id, name: c.name, sound: `sound${i ? "-" + (i + 1) : ""}.m4a?v=${v}`, part: parts ? `part-${c.id}.m4a?v=${v}` : undefined })) : undefined, parts: parts ? { voice: `part-voice.m4a?v=${v}`, effects: `part-effects.m4a?v=${v}` } : undefined, ...more, files }, null, 1) + "\n");
const mb = all.reduce((a, d) => a + fs.statSync(path.join(d.parentPath || d.path, d.name)).size, 0) / 2 ** 20;
console.log(`${name}: ${all.length} files, ${mb.toFixed(1)} MB, sound ${(fs.statSync(path.join(out, "sound.m4a")).size / 1024).toFixed(0)} KB`);
