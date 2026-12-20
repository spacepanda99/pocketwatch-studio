"""Build ad 3 pitch previews from the two published opening MP3s in argv[1]."""
from pathlib import Path
import subprocess
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

rate = 44100
folder = Path(__file__).resolve().parents[1] / 'admin/horizontal/audio/sleep'
folder.mkdir(exist_ok=True)


def read(path, filters):
    data = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                    '-af', filters, '-ac', '2', '-ar', str(rate),
                                    '-f', 'f32le', '-'])
    return np.frombuffer(data, '<f4').reshape(-1,2)


def build(key, filename):
    path = Path(sys.argv[1])/filename
    original = read(path, 'anull')
    time = np.arange(len(original))/rate
    for name, semitones, duration in [('a', .75, .18), ('b', 1.5, .32), ('c', 2, .46)]:
        # Ease from the original pitch, keeping the volume and end cue fixed.
        ramp = np.sin(np.minimum(time/duration, 1)*np.pi/2)**2
        speed = 2**(semitones*ramp/12)
        # Compensate for variable playback speed before resampling. Pad the
        # input so the stretching filter can flush the original decay.
        slow = read(path, f'apad=pad_dur=0.3,rubberband=tempo={1/speed.mean()}:channels=together')
        high = signal.resample_poly(slow, 4, 1, axis=0)
        position = (np.cumsum(speed)-speed)*4
        assert position[-1] < len(high)-1
        mix = np.column_stack([np.interp(position, np.arange(len(high)), ch) for ch in high.T])
        mix *= np.sqrt(np.mean(original**2)/np.mean(mix**2))
        mix *= np.minimum(1, time/.006)[:,None]*np.minimum(1, time[::-1]/.018)[:,None]
        # Only soften excursions above the available peak headroom.
        mix = np.sign(mix)*(np.minimum(abs(mix),.88)+.105*np.tanh(np.maximum(0,abs(mix)-.88)/.105))
        wavfile.write(folder/f'{key}-{name}.wav', rate, np.rint(mix*32767).astype('<i2'))
        print(key, name, len(mix)/rate, 'level change dB', round(10*np.log10(np.mean(mix**2)/np.mean(original**2)),2))


build('box','musicbox-34179-p3-open.mp3')
build('tank','toilet-tank-filling-v1-to5.mp3')
