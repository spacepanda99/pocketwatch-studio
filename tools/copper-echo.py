"""Make 4G–4I directly from the published #4 Copper WAV."""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

folder = Path(__file__).resolve().parents[1]/'admin/horizontal/audio/pipes'
rate, source = wavfile.read(folder/'copper.wav')
copper = source.astype(float)/32768
t = np.arange(len(source))/rate


def rise(seconds):
    return np.sin(np.pi/2*np.minimum(t/seconds, 1))**2


# Take down the initial 100 Hz knock separately from the 615/1320 Hz ringing.
bass = signal.sosfiltfilt(signal.butter(4, 320, fs=rate, output='sos'), copper)


def soften(cut, attack):
    return (copper - cut*bass*(1-rise(.16))) * rise(attack)


def save(name, mix):
    assert np.max(abs(mix)) < .98
    wavfile.write(folder/('copper-'+name+'.wav'), rate, np.rint(mix*32768).astype('<i2'))


# 4G is sample-identical to Copper from 160 ms onward.
save('close', soften(.77, .038))

# 4H brings the original resonant tail forward. Only the quiet strap detail
# from 4B is mixed underneath it, without introducing a second impact.
_, loose = wavfile.read(folder/'copper-loose.wav')
detail = (loose.astype(float)-source)/32768
save('chime', soften(.92, .078)*(1+.84*rise(.31)) + .16*detail)

# 4I returns only the sustained metal, never the attack. 78 ms corresponds
# to about 48 and 103 cycles of the two principal resonances.
tone = signal.sosfiltfilt(signal.butter(3, [430, 4800], btype='bandpass',
                                      fs=rate, output='sos'), copper)
tone *= rise(.175)
mix = soften(.95, .11)
for delay, level in [(.078,.65), (.156,.41), (.234,.25)]:
    n = round(delay*rate)
    mix[n:] += level*tone[:-n]
save('echo', mix*rise(.105)[::-1])
