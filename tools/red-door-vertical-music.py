"""Rebuild vertical landscaping mixes from the clean project music tracks.

Use --saturdays-back for the 29-second vertical, or --film for the other stories.
Use Python 3, NumPy and FFmpeg with the rubberband filter, then update
the audio cache keys in the vertical's film.json when the files change.
"""

import argparse
import json
from pathlib import Path
import subprocess

import numpy as np

FILMS = Path(__file__).resolve().parents[1] / "film"
OUT = FILMS / "the-red-door-vertical"
RATE = 48000
# Times of the closing accents in the original stems, before retiming.
ACCENTS = {
    "playful": 27.07,
    "breezy-guitar": 29.08,
    "country-porch": 26.84,
    "sunny-whistle": 28.22,
    "happy-handclaps": 26.84,
}
FFMPEG = ["ffmpeg", "-v", "error", "-nostdin"]


# Each of these cuts shares its horizontal film's own music.
STORIES = {"whole-family": 29.15, "the-grand-opening": 27.64, "other-side": 29.54}


def render(track, out=OUT, duration=30, lead=0, gain=5, film="the-red-door"):
    stem = track["part"].split("?")[0]
    source = FILMS / film / stem
    target = duration - .85  # 190 ms before the picture fades
    accent = STORIES[film] if film in STORIES else ACCENTS[track["id"]]
    tempo = accent / (target - lead)
    filters = [] if tempo == 1 else ["-af", f"rubberband=tempo={tempo}:channels=together"]
    # Speeding up the Fence mix brings its final hit ahead of the fade.
    # Pad the trailing silence to keep the player clock at 30 seconds.
    if tempo > 1:
        filters[-1] += f",apad=whole_dur={duration}"
    # Preserve pitch and stereo alignment. Keep the opening audible.
    pcm = subprocess.check_output(FFMPEG + [
        "-i", str(source), *filters,
        "-ac", "2", "-ar", str(RATE), "-f", "f32le", "-",
    ])
    start = round(lead * RATE)
    music = np.zeros((duration * RATE, 2), dtype="<f4")
    samples = np.frombuffer(pcm, dtype="<f4").reshape(-1, 2)
    if len(samples) < len(music) - start:
        raise ValueError(f"Short music track: {source}")
    music[start:] = samples[:len(music) - start]
    # Match the vertical's original level and soft limiter.
    audio = .95 * np.tanh(music * (gain / .95))
    fade = np.clip((np.arange(len(audio)) / RATE - (duration - .66)) / .54, 0, 1)
    audio *= (np.cos(fade * np.pi / 2) ** 2)[:, None]
    # With silent voice and effects, both player paths use the same mix.
    result = out / track["sound"].split("?")[0]
    subprocess.run(FFMPEG + [
        "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-",
        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(result),
    ], input=audio.astype("<f4").tobytes(), check=True)
    if out == OUT:
        (out / stem).write_bytes(result.read_bytes())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    choice = parser.add_mutually_exclusive_group()
    choice.add_argument("--saturdays-back", action="store_true")
    choice.add_argument("--film", choices=STORIES)
    args = parser.parse_args()
    if args.film:
        folder = FILMS / (args.film + "-vertical")
        source = json.loads((FILMS / args.film / "film.json").read_text())
        render({**source["music"][0], "sound": "sound.m4a"}, out=folder, gain=4.7, film=args.film)
    elif args.saturdays_back:
        # This cut uses the same Playful recording with a 360 ms lead-in.
        folder = FILMS / "saturdays-back-vertical"
        film = json.loads((folder / "film.json").read_text())
        render({"id": "playful", "part": "part-playful.m4a", "sound": film["sound"]},
               out=folder, duration=film["seconds"], lead=.36, gain=4.7)
    else:
        for choice in json.loads((OUT / "film.json").read_text())["music"]:
            render(choice)
