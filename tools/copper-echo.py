"""Make 4G–4M directly from the published #4 Copper WAV."""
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

# Stack full Copper takes. The decreasing gaps suggest a vibrating pipe.
# Offsets near whole cycles of both metallic partials keep them from cancelling.
def stack(name, layers, *, gentle=False):
    mix = np.zeros(round(.91*rate))
    for delay_ms, gain in layers:
        start = round(delay_ms*rate/1000)
        # Keep a little body on the first hit but avoid piling up the bass.
        if gentle:
            layer = soften(.96, .042 if not start else .024)
        else:
            layer = soften(.62 if not start else .87, .023 if not start else .009)
        n = min(len(layer), len(mix)-start)
        mix[start:start+n] += gain*layer[:n]
    # Let the shared ring decay into silence before the first spoken word.
    mix[-len(t):] *= rise(.115)[::-1]
    mix *= (.51 if gentle else .89)/np.max(abs(mix))
    save(name, mix)


stack('tight', [(0,1), (34.10,.85), (65.13,.67)])
stack('shake', [(0,.89), (63.60,1), (112.13,.84), (154.52,.63)])
stutter = [(0,.86), (92.46,1), (169,.89), (230.98,.7)]
stack('stutter', stutter)
# Continue 4L's accelerating rhythm through the reaction cut.
stack('double', stutter + [(287.85,.64), (334.87,.54), (377.27,.42), (411.37,.3)],
      gentle=True)
