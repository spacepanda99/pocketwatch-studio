"""python3 bake_regions.py <out dir> <scale> <region> [layer ...]   bakes one region's view into <out dir>/<region>/ (webp + index.json)."""
import sys, os, json, random, math, numpy as np
import common, regions as R
from paper import *
out, S, reg = sys.argv[1], float(sys.argv[2]), sys.argv[3]; want = sys.argv[4:]
d = os.path.join(out, reg); os.makedirs(d, exist_ok=True); common.TEX = d; common.IDX = os.path.join(d, 'index.json')
for f in R.REGIONS[reg]:
    name = f.__name__.split('_', 1)[1]
    if want and name not in want: continue
    common.bake(f(S), name)
if reg == 'desert' and (not want or 'sky' in want):
    L = common.canvas('sky', 1 if S >= 1 else S, 1600, 1500, 11); D = 760
    L.piece(rect(-20, -20, 1620, 1520), '#22708a', 0, edge=0, grad=(1, 1))
    for i, c in enumerate(['#2a7d92', '#33899a', '#3f95a0']):
        y = 200 + i * 190; ph = i * 1.9
        L.piece(np.array([(x, y + 26 * math.sin(x / 300 + ph) + 12 * math.sin(x / 120 + ph * 2)) for x in range(-30, 1640, 14)] + [(1640, 1520), (-30, 1520)]), c, 5, grad=(1.02, .99), core=.35, pillow=.03, wob=.006)
    for i, c in enumerate(['#62a9ac', '#93bdb2', '#d8c6a6', '#f0c79a', '#f6b37f', '#f8d59a']):
        y = D + 78 + i * 40; q = random.Random(40 + i); ph = q.uniform(0, 6)
        top = [(x, y + 16 * math.sin(x / 250 + ph) + 8 * math.sin(x / 97 + ph * 2) - 26 * math.exp(-((x - 880) / 420) ** 2)) for x in range(-30, 1640, 14)]
        L.piece(np.array(top + [(1640, 1520), (-30, 1520)]), c, 5, grad=(1.03, .99), core=.45, pillow=.03, wob=.006)
    common.bake(L, 'sky', oy=-D)
