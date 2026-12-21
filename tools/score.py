"""Render the original Home sound bank. Run from repo root with numpy, scipy and ffmpeg."""
import json
import subprocess
import numpy as np
from scipy import signal

SR = 44100
rng = np.random.default_rng(812)
bank, regions = [], {}
tau = np.pi * 2
hz = lambda midi: 440 * 2 ** ((midi - 69)/12)

def begin(duration):
    global mix, t
    t = np.arange(round(duration * SR))/SR
    mix = np.zeros((len(t), 2))

def add(at, sound, pan=0):
    start = round(at * SR)
    part = mix[start:start + len(sound)]
    part += sound[:len(part), None] * np.sqrt([1-pan, 1+pan])

def noise(lo, hi, n):
    band = signal.butter(2, [lo, hi], fs=SR, output='sos', btype='bandpass')
    y = signal.sosfilt(band, rng.normal(size=n))
    return y / np.std(y)

def wind(at, dur, gain, lo, hi, pan=0):
    u = t[:int(SR*dur)]
    add(at, gain * noise(lo, hi, len(u)) * np.sin(np.pi*u/dur)**2, pan)

def modal(at, freq, gain, decay, partials, pan=0, attack=.002, bend=0):
    # Bend in cycles at the attack. Each higher mode damps independently.
    phase = tau * (freq*t + bend*(1-np.exp(-t/.023)))
    y = sum(a * np.sin(phase*r) * np.exp(-t*r**.53/decay) for r,a in partials)
    add(at, gain*y*(1-np.exp(-t/attack)), pan)

wood = [(1,1),(1.52,.38),(2.78,.42),(4.2,.11)]
glass = [(1,1),(2.004,.36),(2.72,.13),(4.13,.14),(5.41,.058)]
bronze = [(1,.55),(1.5,.27),(2,1),(2.763,.14),(4.09,.19),(5.32,.12),(6.22,.08)]

def strike(at, f, vol):
    modal(at, f, vol, .052, wood, attack=.0009, bend=.65)
    add(at, noise(480,4100,len(t)) * vol * .52 * np.exp(-t/.011) * (1-np.exp(-t/.0006)))

def harp(at, midi, vol, pan=0):
    f = hz(midi)
    # Plucked courses, slightly detuned, with a short finger scrape.
    for ratio, side in [(1,-.12),(1.003,.12)]:
        modal(at, f*ratio, vol*.49, .24, [(k*(1+.00013*k*k), np.sin(k*.67)/k**1.25)
              for k in range(1,10)], pan+side, attack=.001, bend=.026)
    wind(at, .019, .028*vol, 1200, 4600, pan)

def crystal(at, midi, vol, pan=0):
    modal(at, hz(midi), vol, .21, glass, pan, attack=.004)
    modal(at+.014, hz(midi)*1.006, vol*.34, .26, glass, -pan, attack=.012)

def drop(at, f, vol, pan=0):
    phase = tau*f*(t-.019*(1-np.exp(-t/.034)))
    add(at, vol*(np.sin(phase)+.17*np.sin(phase*2))*np.exp(-t/.035)*(1-np.exp(-t/.003)), pan)

def swell(at, notes, vol, dur):
    u = t[:round(dur*SR)]
    for i,n in enumerate(notes):
        for cents in [-5, 5]:
            p = tau*hz(n)*2**(cents/1200)*u + .06*np.sin(tau*5*u)
            tone = sum(np.sin(k*p)/k**1.4 for k in range(1,8))
            add(at, tone * vol * np.sin(np.pi*u/dur)**1.8, cents*.09)

def finish(name, loudness, wet=.28):
    # Early wall reflections and a short, decorrelated stone-room tail.
    room = mix.copy()
    for delay, amp in [(.029,.13),(.051,.10),(.086,.075)]:
        n = round(delay*SR)
        room[n:] += mix[:-n,::-1]*amp
    u = t[:int(SR*.74)]
    for c in range(2):
        ir = noise(190,5400,len(u))*np.exp(-u/.141)*(1-np.exp(-u/.035))
        room[:,c] += wet*signal.fftconvolve(mix.mean(axis=1),ir/np.linalg.norm(ir))[:len(t)]
    room = signal.sosfilt(signal.butter(2, 90, fs=SR, btype='highpass', output='sos'), room, axis=0)
    room[-4000:] *= np.linspace(1,0,4000)[:,None]**2
    power = np.max(np.mean(room[:len(room)//441*441].reshape(-1,441,2)**2,axis=(1,2))**.5)
    room = .78*np.tanh(room*loudness/power)
    regions[name] = [round(sum(map(len,bank))/SR,3),round(len(t)/SR,3)]
    bank.extend([room,np.zeros((4410,2))])

# Leather map case, paper and a brass clasp.
begin(.68)
strike(0,265,.44)
for offset in [0,.021,.046,.079,.121]:
    wind(offset,.115,.035,480,3600,offset*7-.45)
wind(.05,.23,.052,130,630)
strike(.173,165,.64)
modal(.178,583,.14,.082,bronze)
finish('atlas',.266,.12)

# Four skills in D, each with its own material and rhythm.
begin(1.18)
harp(0,57,.63,-.2)
harp(.055,64,.49,.15)
harp(.134,69,.36,.24)
crystal(.163,73,.105)
finish('charisma',.28)

begin(1.28)
strike(0,138,.6)
modal(.012,220,.21,.21,bronze)
modal(.113,293.665,.29,.18,bronze)
swell(.014,[50,57],.063,.51)
crystal(.128,81,.078,.28)
finish('persuasion',.31)

begin(1.53)
wind(0,.32,.036,450,1600)
wind(.05,.34,.018,2900,7600)
swell(0,[57,64,69],.029,.6)
for i,n in enumerate([74,81,88,90,97]):
    crystal(.046+i*.055,n,.19*.72**i,(-1)**i*.39)
drop(.024,740,.16)
finish('magic',.265,.46)

begin(1.07)
strike(0,440,.46)
wind(0,.185,.03,700,1300)
harp(.052,66,.54,-.23)
crystal(.119,78,.117,.27)
finish('insight',.235)

begin(.73)
strike(0,280,.41)
drop(.052,710,.20)
finish('scout',.18)

# Each landmark adds a different acoustic signature.
begin(1.04)
for i, f in enumerate([705,940,1410]):
    drop(.087*i,f,.33*.76**i,(i-1)*.29)
crystal(.17,81,.062)
finish('spring',.23,.31)

begin(1.07)
for i, f in enumerate([174,261,348]):
    strike(i*.076,f,.34)
    harp(i*.076,[50,57,62][i],.44)
wind(.03,.27,.03,220,830)
finish('mill',.265)

begin(1.46)
strike(0,156,.44)
for i, n in enumerate([62,69,76]):
    modal(.018+.087*i,hz(n),.19*.77**i,.24,bronze,(i-1)*.33)
wind(.032,.29,.021,390,2200)
finish('bridge',.26,.43)

begin(1.56)
strike(0,124,.63)
wind(.03,.34,.045,660,3600)
swell(0,[50,57,62,66],.064,.73)
modal(.16,293.665,.2,.23,bronze)
crystal(.29,81,.09)
finish('forge',.30)

begin(2.42)
strike(0,118,.66)
swell(.03,[50,57,64],.044,.62)
swell(.39,[50,57,62,66,69],.042,1.34)
for i,n in enumerate([62,69,76,78,81,86]):
    harp(.075*i,n,.63,(-1)**i*.31)
    crystal(.075*i,n+12,.055)
modal(.39,293.665,.24,.34,bronze)
crystal(.61,90,.057)
finish('citadel',.34,.36)

# Quest opens on a rising harp figure, with a glass overtone on the final D.
# Append so the other clips retain their timings and deterministic noise.
begin(.98)
wind(0,.22,.025,340,1750)
harp(0,62,.57,-.17)
harp(.058,69,.42,.12)
harp(.141,74,.38,.08)
crystal(.141,86,.085,.24)
swell(.012,[50,57],.016,.36)
finish('quest',.235,.34)

# Character answers the map's rising D-A-D with a lower, descending cadence.
begin(.96)
wind(0,.19,.017,350,1380)
harp(0,74,.42,.14)
crystal(.006,81,.054,.10)
harp(.075,69,.45,-.16)
harp(.164,62,.62,-.05)
harp(.168,66,.19,.16)
swell(.028,[50,57],.016,.37)
finish('character',.225,.31)

# Draw the blade, then open out into the map theme on strings and brass.
begin(1.62)
wind(0,.21,.055,190,1020,-.18)
wind(.048,.16,.024,1800,6400,.29)
modal(.01,hz(50),.4,.13,wood,attack=.003,bend=.54)
for i, n in enumerate([50,57,62,69,74]):
    harp(.012+i*.052,n,.53,(-1)**i*.27)
modal(.211,hz(57),.20,.32,bronze,attack=.005)
crystal(.222,86,.116,.19)
crystal(.33,81,.056,-.22)
swell(.065,[50,57,62,66],.052,.67)
swell(.24,[57,62,69],.023,.79)
finish('resume',.29,.37)

# Spellbound: a quick swirl and two notes lifted from the longer Magic cue.
begin(.94)
wind(0,.26,.043,610,2500)
drop(.006,555,.18,-.18)
crystal(.046,76,.116,.18)
crystal(.135,83,.077,-.22)
finish('spellbound',.192,.37)

# Sunstones: two facets catching the light in quick succession.
begin(.91)
harp(0,69,.45,-.1)
crystal(.006,81,.107,-.18)
modal(.092,hz(74),.132,.17,bronze,.19,attack=.003)
crystal(.094,86,.072,.18)
finish('sunstones',.197,.27)

subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-',
                '-b:a','160k','admin/sounds/atlas.mp3'],input=np.vstack(bank).astype('<f4').tobytes(),check=True)
print(json.dumps(regions))
