"""Retiming for the five existing Red Door music choices.

Run against a checkout with the original horizontal stems. The approved voice
and effects keep their original timing. Both the mix and isolated stem are
written so the player's volume controls use the same music as the default mix.
"""
import argparse
from importlib.util import module_from_spec, spec_from_file_location
import hashlib
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import numpy as np

HERE = Path(__file__).resolve().parent
SPEC = spec_from_file_location("vertical_timing", HERE / "red-door-vertical-music.py")
vertical_timing = module_from_spec(SPEC)
SPEC.loader.exec_module(vertical_timing)
FILM = HERE.parent / "film" / "the-red-door"
RATE = vertical_timing.RATE
TARGET_ACCENT = 29.15
FRAMES = 30 * RATE
FFMPEG = ["ffmpeg", "-v", "error", "-nostdin"]

def decode(path, filters=None):
    args = ["-af", filters] if filters else []
    pcm = subprocess.check_output(FFMPEG + [
        "-i", str(path), *args, "-ar", str(RATE), "-ac", "2", "-f", "f32le", "-"
    ])
    return np.frombuffer(pcm, dtype="<f4").reshape(-1, 2)

def encode(path, pcm):
    if np.max(np.abs(pcm)) >= 1:
        raise ValueError(f"Clipping in {path.name}")
    subprocess.run(FFMPEG + [
        "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-",
        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(path)
    ], input=pcm.astype("<f4").tobytes(), check=True)

def name(url):
    return url.split("?", 1)[0]

def rebuild(source, dest):
    manifest = json.loads((dest / "film.json").read_text())
    voice = decode(source / name(manifest["parts"]["voice"]))[:FRAMES]
    effects = decode(source / name(manifest["parts"]["effects"]))[:FRAMES]
    clock = np.arange(FRAMES) / RATE
    fade = np.cos(np.clip((clock - 29.34) / .54, 0, 1) * np.pi / 2) ** 2
    with TemporaryDirectory(dir=dest) as staging:
        staging = Path(staging)
        for track in manifest["music"]:
            tempo = vertical_timing.ACCENTS[track["id"]] / TARGET_ACCENT
            music = decode(source / name(track["part"]),
                           f"rubberband=tempo={tempo}:channels=together,apad=whole_dur=30")
            music = music[:FRAMES] * fade[:, None]
            mixed = music + voice + effects
            for key, pcm in (("part", music), ("sound", mixed)):
                target = staging / name(track[key])
                encode(target, pcm)
                digest = hashlib.sha256(target.read_bytes()).hexdigest()[:12]
                track[key] = f"{target.name}?v={digest}"
            print(f'{track["name"]}: last accent at {TARGET_ACCENT:.2f}s, peak {np.max(np.abs(mixed)):.3f}')
        for path in staging.iterdir():
            path.replace(dest / path.name)
    manifest["sound"] = manifest["music"][0]["sound"]
    (dest / "film.json").write_text(json.dumps(manifest, indent=1) + "\n")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Folder containing the original stems")
    rebuild(parser.parse_args().source, FILM)
