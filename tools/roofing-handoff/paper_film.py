"""Review and export the two papercraft films from their own directories."""
import argparse
import base64
import html
import io
import json
import mimetypes
import os
import random
import subprocess
import threading
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

WEB = Path("web")
OUT = Path("out")
FPS = 24
COUNT = 30 * FPS


def review(config):
    """Make a portable viewer and an archive with index.html at its root."""
    assets = {}
    with ZipFile(OUT / "web.zip", "w", ZIP_DEFLATED) as archive:
        for path in sorted(WEB.rglob("*")):
            if not path.is_file() or any(s.startswith(".") for s in path.parts):
                continue
            key = path.relative_to(WEB).as_posix()
            archive.write(path, key)
            if path.suffix not in (".html", ".js", ".txt"):
                mime = mimetypes.guess_type(key)[0] or "application/octet-stream"
                payload = base64.b64encode(path.read_bytes()).decode()
                assets[key] = f"data:{mime};base64,{payload}"
    with ZipFile(OUT / "web.zip") as archive:
        assert not archive.testzip()
        assert {"index.html", "film.js", "client/client.json"} <= set(archive.namelist())
        assert sum(f.file_size for f in archive.infolist()) < 25_000_000

    template = Path(__file__).with_name("paper_review.html").read_text(encoding="utf8")
    viewer = (template.replace("__TITLE__", html.escape(config["title"]))
              .replace("__VERSION__", str(config["version"]))
              .replace("__ASSETS__", json.dumps(assets).replace("<", r"\u003c"))
              .replace("__FILM__", (WEB / "film.js").read_text(encoding="utf8")))
    (OUT / "Review.html").write_text(viewer, encoding="utf8")


class LocalFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def browser_session():
    with ThreadingHTTPServer(("127.0.0.1", 0), LocalFiles) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
                                    args=["--disable-gpu"])
        try:
            yield browser, f"http://127.0.0.1:{server.server_port}/"
        finally:
            browser.close()
            server.shutdown()


def hashes(page, frames):
    return page.evaluate("""async frames => {
        const result = {};
        const ctx = document.getElementById('c').getContext('2d');
        for (const n of frames) {
            renderAt(n / 24);
            const data = ctx.getImageData(0, 0, 1920, 1080).data;
            result[n] = [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))];
        }
        return result;
    }""", frames)


def check(browser, url, frames):
    errors = []
    page = browser.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url + "web/")
    assert page.evaluate("""async () => {
        if (typeof window.filmReady?.then !== 'function') return false;
        await window.filmReady;
        const c = document.getElementById('c');
        return duration === 30 && c.width === 1920 && c.height === 1080;
    }""")
    page.context.set_offline(True)
    ids = list(dict.fromkeys([0, *frames, 102, 600, 719, 720]))
    reference = hashes(page, ids)
    assert reference["0"] == reference["719"] == reference["720"]
    assert reference["102"] != reference["0"]
    random.Random(73).shuffle(ids)
    page.set_viewport_size({"width": 400, "height": 300})
    assert hashes(page, ids) == reference
    page.evaluate("""async () => {
        client.name = 'Rain or Shine Roofing & Construction';
        client.website = 'RainOrShineRoofing.example';
        client.digits = client.digits.map(t => t + .5);
        logo.src = 'data:image/svg+xml,' + encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="450" height="90">' +
          '<rect width="450" height="90" fill="#324859"/>' +
          '<text x="15" y="65" font-size="61" fill="white">Wide logo test</text></svg>');
        await logo.decode();
        renderAt(24.4);
    }""")
    page.locator("canvas").screenshot(path=OUT / "long-name.png")
    page.evaluate("client.graphics=[]; renderAt(24.4)")
    page.locator("canvas").screenshot(path=OUT / "unlettered.png")
    assert (OUT / "long-name.png").read_bytes() != (OUT / "unlettered.png").read_bytes()
    page.close()

    # A parent provides JSON from the pack. The child must never request it over HTTP.
    host = browser.new_page()
    host.goto(url + "web/client/client.json")
    host.route("**/client/client.json", lambda route: route.abort())
    host.evaluate("""async data => {
        window.filmPack = async path => path === 'client/client.json'
            ? new Blob([JSON.stringify(data)], {type:'application/json'}) : null;
        const iframe = document.createElement('iframe');
        iframe.src = '../index.html';
        await new Promise(resolve => { iframe.onload = resolve; document.body.append(iframe); });
        await iframe.contentWindow.filmReady;
    }""", json.loads((WEB / "client/client.json").read_text(encoding="utf8")))
    assert hashes(host.frames[1], [102, 600]) == {i: reference[i] for i in ("102", "600")}
    host.close()

    offline = browser.new_page()
    offline.on("pageerror", lambda e: errors.append(str(e)))
    # Use a secure loopback origin for pixel hashes, then disable networking
    # before the generated document loads any of its embedded assets.
    offline.goto(url + "review.json")
    offline.context.set_offline(True)
    offline.set_content((OUT / "Review.html").read_text(encoding="utf8"))
    offline.wait_for_function("document.getElementById('track').value === '102'", timeout=90000)
    assert hashes(offline, [102, 600]) == {i: reference[i] for i in ("102", "600")}
    offline.locator("#next").click()
    assert offline.locator("output").inner_text() == "00:04:07"
    offline.locator("#p").click()
    offline.wait_for_function("Number(document.getElementById('track').value) > 103")
    offline.keyboard.press("Space")
    assert offline.locator("#p").inner_text() == "Play"
    offline.close()
    assert not errors, errors
    print("Local, shuffled, resized, packed, offline, client and playback checks passed.")


def render(browser, url, config):
    """Write a silent H.264 master, review copy, poster, stills and contact sheet."""
    page = browser.new_page()
    page.goto(url + "web/")
    page.evaluate("async () => await window.filmReady")
    page.context.set_offline(True)
    master = OUT / "master.mp4"
    frames = OUT / "frames"
    frames.mkdir(exist_ok=True)
    sheet = Image.new("RGB", (1776, 1196), "#112d38")
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.truetype(str(WEB / "sign.ttf"), 16)
    title = ImageFont.truetype(str(WEB / "quilt.ttf"), 33)
    draw.text((26, 20), config["title"], fill="#fff0d1", font=title)
    draw.text((1748, 31), f'POCKET WATCH    /    V{config["version"]}    /    ROOFING    /    30 SECONDS    /    24 FPS',
              font=font, fill="#e9c383", anchor="ra")
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-vcodec", "mjpeg",
           "-framerate", str(FPS), "-i", "-", "-vf", "scale=in_range=full:out_range=tv,format=yuv420p",
           "-an", "-c:v", "libx264", "-threads", "2", "-preset", "veryfast",
           "-crf", "19", "-maxrate", "11M", "-bufsize", "14M", "-movflags", "+faststart", str(master)]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        for n in range(COUNT):
            # Sample the deterministic clock, independent of browser playback speed.
            jpeg = page.evaluate("""n => {
                renderAt(n / 24);
                return document.getElementById('c').toDataURL('image/jpeg', .94).split(',')[1];
            }""", n)
            data = base64.b64decode(jpeg)
            encoder.stdin.write(data)
            if n % 120 == 0:
                print(f"Frame {n} of {COUNT}", flush=True)
            if n == 102:
                with Image.open(io.BytesIO(data)) as im:
                    im.resize((1600, 900), Image.Resampling.LANCZOS).save(OUT / "poster.jpg", quality=94)
            if n in config["frames"]:
                (frames / f"{n:03d}-{n/FPS:05.2f}s.jpg").write_bytes(data)
                i = config["frames"].index(n)
                x, y = 24 + i % 4 * 436, 80 + i // 4 * 278
                with Image.open(io.BytesIO(data)) as im:
                    sheet.paste(im.resize((420, 236), Image.Resampling.LANCZOS), (x, y))
                draw.text((x, y + 241), f"00:{n//FPS:02d}:{n%FPS:02d}", font=font, fill="#ffeac9")
    if encoder.returncode:
        raise subprocess.CalledProcessError(encoder.returncode, cmd)
    page.close()
    sheet.save(OUT / "contact-sheet.jpg", quality=93)
    preview = OUT / "preview.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(master), "-vf",
                    "scale=960:540:flags=area,format=yuv420p", "-an", "-c:v", "libx264",
                    "-threads", "2", "-preset", "veryfast", "-crf", "23", "-maxrate", "970k",
                    "-bufsize", "1300k", "-movflags", "+faststart", str(preview)], check=True)
    for movie, width in [(master, 1920), (preview, 960)]:
        streams = json.loads(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(movie)]))["streams"]
        assert len(streams) == 1
        video = streams[0]
        assert (video["width"], video["height"]) == (width, width * 9 // 16)
        assert video["avg_frame_rate"] == "24/1" and int(video["nb_frames"]) == COUNT
        assert float(video["duration"]) == COUNT / FPS


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["check", "review", "render"])
    command = parser.parse_args().command
    config = json.loads(Path("review.json").read_text(encoding="utf8"))
    OUT.mkdir(exist_ok=True)
    review(config)
    if command == "review":
        return
    with browser_session() as (browser, url):
        if command == "check":
            check(browser, url, config["frames"])
        else:
            render(browser, url, config)


if __name__ == "__main__":
    main()
