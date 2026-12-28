"""Rebuild Red Door or Saturday's Back from the clean Red Door music tracks.

Pass --saturdays-back for the 29-second vertical.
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


def render(track, out=OUT, duration=30, lead=0, gain=5):
    stem = track["part"].split("?")[0]
    source = FILMS / "the-red-door" / stem
    target = duration - .85  # 190 ms before the picture fades
    tempo = ACCENTS[track["id"]] / (target - lead)
    # Preserve pitch and stereo alignment. Keep the opening audible.
    pcm = subprocess.check_output(FFMPEG + [
        "-i", str(source), "-af", f"rubberband=tempo={tempo}:channels=together",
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
    parser.add_argument("--saturdays-back", action="store_true")
    if parser.parse_args().saturdays_back:
        # This cut uses the same Playful recording with a 360 ms lead-in.
        folder = FILMS / "saturdays-back-vertical"
        film = json.loads((folder / "film.json").read_text())
        render({"id": "playful", "part": "part-playful.m4a", "sound": film["sound"]},
               out=folder, duration=film["seconds"], lead=.36, gain=4.7)
    else:
        for choice in json.loads((OUT / "film.json").read_text())["music"]:
            render(choice)
