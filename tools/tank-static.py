"""Add a high, airy static layer to ad 3's existing C tank preview."""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

folder = Path(__file__).resolve().parents[1]/'admin/horizontal/audio/sleep'
rate, pcm = wavfile.read(folder/'tank-c.wav')
tank = pcm.astype(float)/32768
t = np.arange(len(tank))/rate


def ease(x):
    return np.sin(np.clip(x, 0, 1)*np.pi/2)**2


# Move the hiss up with C's two-semitone pitch glide over the first 460 ms.
position = np.cumsum(2**(ease(t/.46)*2/12))
noise = np.random.default_rng(313).normal(size=int(position[-1])+2)
air = signal.sosfilt(signal.butter(3, [4350, 11300], fs=rate, btype='band',
                                   output='sos'), noise)
air = np.interp(position, np.arange(len(air)), air)
air /= np.sqrt(np.mean(air**2))
# Follow the underlying water pressure and ease back as the announcer enters.
power = signal.fftconvolve(np.mean(tank**2, axis=1), np.ones(2205)/2205, mode='same')
level = np.sqrt(np.maximum(power, 0)) * .55 * ease(t/.055) * ease(t[::-1]/.12)
level *= 1 - .42*ease((t-.38)/.2)
# Rebalance the two layers independently while retaining the voiceover duck.
water = tank * 10**(-10/20)
hiss = air * level * 10**(4/20)
mix = water + hiss[:, None]
mix = np.sign(mix)*(np.minimum(abs(mix),.93)+.06*np.tanh(np.maximum(0,abs(mix)-.93)/.06))
wavfile.write(folder/'tank-static.wav', rate, np.rint(mix*32767).astype('<i2'))
