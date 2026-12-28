"""Rebuild the music-only Red Door vertical from the matching clean project tracks.

Run with Python 3, NumPy and FFmpeg with the rubberband filter, then update
the audio cache keys in the vertical's film.json when the files change.
"""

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
TARGET = 29.15  # picture fades from 29.34 to 29.88
FFMPEG = ["ffmpeg", "-v", "error", "-nostdin"]


def render(track):
    stem = track["part"].split("?")[0]
    source = FILMS / "the-red-door" / stem
    tempo = ACCENTS[track["id"]] / TARGET
    # Preserve pitch and stereo alignment. Keep the opening audible.
    pcm = subprocess.check_output(FFMPEG + [
        "-i", str(source), "-af", f"rubberband=tempo={tempo}:channels=together",
        "-ac", "2", "-ar", str(RATE), "-f", "f32le", "-",
    ])
    music = np.frombuffer(pcm, dtype="<f4").reshape(-1, 2)[:30 * RATE]
    if len(music) != 30 * RATE:
        raise ValueError(f"Short music track: {source}")
    # Match the vertical's original level and soft limiter.
    audio = .95 * np.tanh(music * (5 / .95))
    fade = np.clip((np.arange(len(audio)) / RATE - 29.34) / .54, 0, 1)
    audio *= (np.cos(fade * np.pi / 2) ** 2)[:, None]
    # With silent voice and effects, both player paths use the same mix.
    result = OUT / track["sound"].split("?")[0]
    subprocess.run(FFMPEG + [
        "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-",
        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(result),
    ], input=audio.astype("<f4").tobytes(), check=True)
    (OUT / stem).write_bytes(result.read_bytes())


if __name__ == "__main__":
    for choice in json.loads((OUT / "film.json").read_text())["music"]:
        render(choice)
