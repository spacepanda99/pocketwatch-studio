"""Rebuild ad 2 auditions: python3 tools/pipe-variants.py path/to/boom-clank-double-v1.mp3"""
from pathlib import Path
import subprocess
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

rate = 48000
out = Path(__file__).resolve().parents[1] / 'admin/horizontal/audio/pipes'
out.mkdir(exist_ok=True)
raw = np.frombuffer(subprocess.check_output([
    'ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ar', str(rate), '-ac', '1',
    '-f', 'f32le', '-']), dtype='<f4')
# Discard the whole second strike (220 ms) before doing any processing.
hit = raw[:int(.204 * rate)].astype(float)
hit[-2400:] *= np.cos(np.linspace(0, np.pi/2, 2400))**2
rng = np.random.default_rng(26)
t = np.arange(int(.89*rate))/rate


def band(x, low, high):
    return signal.sosfilt(signal.butter(3, (low, high), fs=rate,
                                       btype='band', output='sos'), x)


def layer(speed, low, high, decay, delay=0):
    pos = (t-delay)*speed*rate
    x = np.interp(pos, np.arange(len(hit)), hit, left=0, right=0)
    return band(x, low, high)*np.exp(-np.maximum(t-delay, 0)/decay)


def ring(x, modes, decay, bend=0):
    # Extend selected resonances of the original impact with a damped response.
    impulse = sum(g*np.sin(2*np.pi*(f*t+bend*(1-np.exp(-t*14))))
                  for f, g in modes)*np.exp(-t/decay)
    y = signal.fftconvolve(x, impulse)[:len(t)]
    return y/np.max(abs(y))


def chatter(centers, strength, low):
    # Short irregular bracket vibrations, no copies of the impact.
    x = np.zeros_like(t)
    scrape = band(hit, low, 7500)
    for at, amp in zip(centers, strength):
        start = int(at*rate)
        n = int(rate*rng.uniform(.012, .038))
        i = rng.integers(500, 5500)
        x[start:start+n] += amp*scrape[i:i+n]*np.hanning(n)
    return x/np.max(abs(x))


def render(name, y, length):
    y = y[:round(length*rate)].copy()
    y[-4320:] *= np.cos(np.linspace(0, np.pi/2, 4320))**2
    # Compare the loudest 200 ms, keeping the ring and tail dynamics intact.
    def level(x):
        w = band(x, 120, 11000)**2
        return np.sqrt(signal.fftconvolve(w, np.ones(9600)/9600, mode='valid').max())
    y *= .9*level(raw)/level(y)
    y = .94*np.tanh(y/.94)
    print(name, 'peak dB', round(20*np.log10(abs(y).max()),1),
          'weighted dB', round(20*np.log10(level(y)),1))
    wavfile.write(out/(name+'.wav'), rate, np.rint(y*32767).astype('<i2'))


knock = layer(1, 65, 5000, .13)
metal = layer(.84, 450, 6500, .10)
body = layer(.82, 50, 540, .145)
# One compact water hammer with an immediate, hollow pipe response.
render('hammer', knock + .52*ring(knock, [(224,1),(472,2),(731,3)], .098)
       + .48*metal, .48)
# A pipe rattling against its loose mounting strap.
rattle = chatter([.093,.145,.19,.226,.256,.28,.299,.328,.373,.417,.455,.49],
                 [1,.89,.7,.46,.35,.24,.22,.14,.32,.28,.14,.08], 810)
render('strap', .86*knock + .78*metal + .49*rattle
       + .28*ring(rattle, [(705,1),(1569,1),(3071,.4)], .028), .65)
# Lower, through-the-wall vibration with a downward pitch drift.
render('wall', 1.2*body + .42*layer(.73,240,2100,.14)
       + .67*ring(body, [(138,1),(205,2),(321,3)], .19, 1.7), .83)
# Brighter copper pipe with a sustained, slightly beating metallic note.
render('copper', .63*knock + 1.65*layer(1.08, 330, 8600,.095)
       + .3*ring(metal, [(615,1),(623,.7),(1320,.55),(2177,.45)], .194), .85)
# A long metallic shudder that tightens and dies away as Ross jumps.
buzz = chatter([.045,.12,.185,.24,.285,.326,.363,.397,.427,.454,.478,.5,.52,.539,.556,.571],
               [.3,.53,.71,.88,1,.88,.71,.58,.49,.37,.32,.26,.2,.16,.12,.08], 320)
render('shudder', .82*body + .74*metal + .39*buzz
       + .45*ring(buzz, [(267,1),(539,.8),(955,.5)], .061), .81)

# Copper alternates keep the rendered attack and ring intact. Add only
# short, irregular metal contacts as the pipe vibrates against a fitting.
_, copper = wavfile.read(out/'copper.wav')
contacts = np.pad(band(hit, 1100, 8200), (0, rate//5))
noise = np.random.default_rng(412)


def copper_take(name, times, gains, pitch, sustain, peak):
    rattle = np.zeros_like(copper, dtype=float)
    for ms, weight in zip(times, gains, strict=True):
        # Each contact excites a slightly different mix of pipe and bracket
        # modes. No low-frequency boom or copy of the original clunk.
        start = round(ms * rate/1000)
        u = t[:min(len(rattle)-start, round(.17*rate))]
        offset = noise.integers(200, 4900)
        tick = contacts[offset:offset+len(u)] * np.exp(-u/.0038)
        tick /= max(abs(tick))
        vibration = np.zeros_like(u)
        for hz, strength in [(615,.27), (1320,.54), (1571,.31), (2177,.34), (3920,.20)]:
            f = hz*pitch*noise.uniform(.975,1.025)
            decay = sustain * (1320/f)**.45
            vibration += noise.uniform(.6,1.3)*strength*np.sin(2*np.pi*f*u)*np.exp(-u/decay)
        contact = (.55*tick + vibration)*(1-np.exp(-u/.00028))
        rattle[start:start+len(u)] += weight*contact/max(abs(contact))
    rattle *= peak/max(abs(rattle))
    rattle[-2400:] *= np.cos(np.linspace(0,np.pi/2,2400))**2
    mix = copper.astype(float)/32767 + rattle
    assert max(abs(mix)) < .96
    wavfile.write(out/('copper-'+name+'.wav'), rate, np.rint(mix*32767).astype('<i2'))


copper_take('light', [114,151,184,210,235,255,274,289,303,319,345,368,385],
            [1,.72,.88,.64,.75,.53,.4,.37,.29,.22,.18,.13,.08], 1.16,.015,.31)
copper_take('loose', [143,209,252,294,323,351,374,395,413,447,473,496,513,528,542],
            [.8,1,.67,.91,.64,.48,.58,.35,.31,.4,.29,.22,.19,.14,.08], .94,.024,.48)
copper_take('rolling', [125,169,208,245,278,307,331,353,373,392,409,428,455,485,513,537,560,580,598,614,630,644,657,670,682,693],
            [.64,.75,1,.85,.94,.72,.61,.57,.49,.61,.45,.36,.29,.46,.51,.44,.37,.4,.31,.26,.21,.18,.15,.12,.1,.06], .72,.033,.55)

# Rattle-only auditions. Subtract Copper sample for sample to remove both
# the initial impact and its ring. Overlap short windows of the loose metal
# texture to build a continuous swell around the reaction cut (+400 ms).
def swell(name, take, source_end, speed, spacing, rise, fall, level):
    _, mix = wavfile.read(out/('copper-'+take+'.wav'))
    texture = mix.astype(float) - copper.astype(float)
    length = round(.9*rate)
    y = np.zeros(length)
    width = round(spacing*2.8*rate)
    window = np.hanning(width)
    start = 0
    while start < length:
        pos = noise.uniform(.108, source_end)*rate
        step = speed*noise.uniform(.91,1.08)
        grain = np.interp(pos + np.arange(width)*step, np.arange(len(texture)), texture)
        grain /= np.sqrt(np.mean(grain**2))
        n = min(width, length-start)
        y[start:start+n] += grain[:n]*window[:n]*noise.uniform(.8,1.1)
        start += round(rate*spacing*noise.uniform(.82,1.18))
    y = band(y, 310, 6600)
    # Tame individual transients before fading to and from true silence.
    power = signal.fftconvolve(y*y, np.ones(3840)/3840, mode='same')
    y = np.tanh(.38*y/np.sqrt(power+.12))
    time = np.arange(length)/rate
    ramp = np.minimum(time/rise, time[::-1]/fall)
    env = np.sin(np.pi/2*np.clip(ramp, 0, 1))**2
    y *= env*level
    wavfile.write(out/('copper-'+name+'.wav'), rate, np.rint(y*32767).astype('<i2'))


swell('soft', 'loose', .315, .94, .066, .42, .45, .45)
swell('flutter', 'light', .205, .89, .034, .29, .39, .53)
swell('low-roll', 'rolling', .395, .81, .088, .36, .46, .63)
