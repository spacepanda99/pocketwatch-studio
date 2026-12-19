"""Prepare aligned Pocket Watch bass and percussion tracks with Demucs and FFmpeg."""
import argparse
import subprocess
import sys
import tempfile
from pathlib import Path


def encode(parts, destination, name):
    destination.mkdir(parents=True, exist_ok=True)
    for part in ('drums', 'bass'):
        subprocess.run([
            'ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', str(parts / (part + '.wav')),
            '-ar', '48000', '-ac', '2', '-b:a', '160k', '-map_metadata', '-1',
            str(destination / f'{name}-{part}.mp3')
        ], check=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('destination', type=Path)
    parser.add_argument('--name', required=True, help='Library ID, e.g. lyria-A')
    args = parser.parse_args()
    if not args.name or Path(args.name).name != args.name:
        parser.error('Use a file name without a directory for the library ID')
    with tempfile.TemporaryDirectory() as work:
        subprocess.run([sys.executable, '-m', 'demucs', '-n', 'htdemucs', '-d', 'cpu',
                        '--shifts', '0', '--float32', '--clip-mode', 'none', '-o', work,
                        str(args.source.resolve())], check=True)
        encode(Path(work) / 'htdemucs' / args.source.stem, args.destination, args.name)
