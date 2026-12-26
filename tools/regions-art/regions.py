"""The view out of the window, for each kind of country. Same depths, same horizon and the same gap in the middle (the view the tree takes away)
as outside.py, so a region is only a swap of files. Broadleaf trees are grown by tree-system (stands hardwoods, liveoaks, loblolly), flattened into cut card.
Palms, houses and fields are cut by hand. Every layer is one function returning one finished Layer, like outside.py."""
from paper import *
import outside as o
import json, os
from shapely.geometry import Polygon, box as sbox
from shapely.ops import unary_union
HERE = os.path.dirname(os.path.abspath(__file__))
def stand(n): return json.load(open(os.path.join(HERE, '..', 'tree-system', 'trees', n + '.json')))
HW, LO, LB = stand('hardwoods'), stand('liveoaks'), stand('loblolly')
_k = {'hw': 0, 'lo': 0, 'lb': 0}
def _pick(kind):
    S = {'hw': HW, 'lo': LO, 'lb': LB}[kind]; i = _k[kind]; _k[kind] += 1; return S[i % len(S)], (-1 if (i // len(S)) % 2 else 1)

def crown(x, base, h, w, rng, kind='hw', clump=.20, flat=1.0):
    """A grown broadleaf skeleton as clumps of leaves: [(depth, height 0-1, outline)], plus the trunk and the visible limbs.
    Each bough of the skeleton ends in a round clump, with a smaller one part-way along it."""
    B, flip = _pick(kind); mx = max(abs(b[1]) for b in B) or 1; my = max(b[0] + b[2] * .5 for b in B) or 1
    tr = {'hw': .36, 'lo': .30, 'lb': .70}[kind]                  # where the crown starts, up the trunk
    cs, limbs = [], []
    for at, dx, dy, dz in B:
        u = at / 100; sy = base - h * tr - h * (1 - tr) * .55 * u
        ex = x + dx * flip / mx * w * .5; ey = sy - dy / my * h * (1 - tr) * .9 * flat
        r = w * clump * rng.uniform(.85, 1.15) * (1.15 - .35 * u if kind != 'lb' else .8)
        cs.append((dz, u, circle(ex, ey, r, r * (.62 if kind == 'lb' else .82), 20)))
        mx_, my_ = x + (ex - x) * .55, sy + (ey - sy) * .55
        if kind != 'lb': cs.append((dz - 30, u, circle(mx_, my_, r * .78, r * .66, 18)))
        limbs.append(((x, sy), (ex, ey)))
    top = base - h; cs.append((0, 1, circle(x, top + w * clump * .7, w * clump * 1.1, w * clump * .85, 20)))
    return sorted(cs, key=lambda q: q[0] + q[1] * 30), limbs, base - h * tr

def _ring(g):
    if g.is_empty: return None
    if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda q: q.area)
    return np.array(g.exterior.coords)[:-1]

def far_broadleaf(L, xs, c, rng, base, lift=4, kind='hw', clump=.20, flat=1.0, glue=.7):
    """A far row: each grown tree cut from one card, a few lit clumps glued on top, bottoms run down into the row's base card."""
    for x, h, w in xs:
        cs, limbs, ct = crown(x, base, h, w, rng, kind, clump, flat)
        tk = max(1.6, w * (.07 if kind == 'lb' else .05)); trunk = Polygon([(x - tk, base + 30), (x - tk * .6, ct - 4), (x + tk * .6, ct - 4), (x + tk, base + 30)])
        g = unary_union([trunk] + [Polygon(q[2]).buffer(0) for q in cs] + ([Polygon([(x - w * .32, base + 30), (x - w * .3, ct + h * .1), (x + w * .3, ct + h * .1), (x + w * .32, base + 30)])] if kind == 'hw' else [])).buffer(.6).buffer(-.6)
        tone = rng.uniform(.93, 1.07)
        if kind == 'lb': L.piece(np.array(trunk.exterior.coords)[:-1], mul(c, .62), lift * .8, edge=.5, pillow=0)
        L.piece(_ring(g), mul(c, tone), lift, grad=(1.10, .76), gdir=(0, 1), facets=[(rect(x + w * .08, base - h - 9, x + w, base + 40), .87)], core=.4, edge=.8, bevel=1.1, pillow=.05)
        for z, u, poly in cs:
            if poly[:, 0].mean() < x + w * .1 and u > .25 and rng.random() < glue:
                L.piece(poly * .82 + poly.mean(0) * .18 + (-1, -1), mul(mix(c, '#b9dd8a', .10 + .10 * u), tone * (1.0 + .16 * u)), 1.1, grad=(1.1, .82), gdir=(0, 1), core=.34, edge=.6, bevel=.8, pillow=.08)

def near_broadleaf(L, x, base, h, w, cols, rng, kind='hw', clump=.22, flat=1.0, trunk='#5f4437', lift=None):
    """A nearer tree: trunk and limbs as strips, then every clump its own card, back ones dark, front ones lit from the top left."""
    cs, limbs, ct = crown(x, base, h, w, rng, kind, clump, flat)
    tw = w * (.055 if kind != 'lb' else .035)
    L.piece(np.array([(x - tw * 1.3, base + 3), (x - tw * .8, ct), (x + tw * .8, ct), (x + tw * 1.3, base + 3)]), trunk, 1.4, pillow=.03, facets=[(rect(x, ct - 5, x + tw * 2, base + 5), .8)])
    for (a, b) in limbs:
        if kind == 'lb': continue
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h * .02)
        L.piece(ribbon([a, m, b], tw * .9, tw * .28), mul(trunk, .95), 1.0, pillow=.02, edge=.6)
    lift = lift or (2.2 + h * .008)
    for z, u, poly in cs:
        front = z > -10; k = u * .5 + (.25 if front else 0) + rng.uniform(0, .18) - .12 * max(0, (poly[:, 0].mean() - x) / (w / 2))
        L.piece(poly, mix(cols[0], cols[1], np.clip(k, 0, 1)), lift * (1 if front else .6), grad=(1.12, .82), gdir=(.3, 1), core=.45, edge=.85, bevel=1, pillow=.14)

def palm(L, x, base, h, rng, lean=0, c='#3f8a5a', fan=True, s=1.0, trunk='#8a7258', skirt='#9b7c4e'):
    """A tall palm cut from card: a thin bending trunk strip with rings scored across it, a skirt of dry fronds, then the fronds."""
    lean = lean or rng.uniform(-.06, .06) * h
    top = (x + lean, base - h)
    cl = [(x, base + 2), (x + lean * .15, base - h * .35), (x + lean * .55, base - h * .7), top]
    rings = [(np.array([(cl[0][0] - 9 * s, base - h * t), (cl[0][0] + 9 * s, base - h * t)]) + (lean * t * t, 0), max(.5, .8 * s), .5) for t in np.linspace(.06, .9, 9)]
    L.piece(ribbon(cl, 7.5 * s, 4.8 * s), trunk, 1.4, pillow=.03, scores=rings if s > .5 else (), facets=[(ribbon([(p[0] + 2 * s, p[1]) for p in cl], 3.5 * s, 2 * s), .82)])
    tx, ty = top
    if fan:   # fan palm: a tight round head over a hanging skirt
        L.piece(np.array([(tx - 11 * s, ty + 4 * s), (tx - 13 * s, ty + 30 * s), (tx - 6 * s, ty + 38 * s), (tx + 6 * s, ty + 37 * s), (tx + 13 * s, ty + 29 * s), (tx + 11 * s, ty + 4 * s)]), skirt, 1.5, grad=(1.08, .86), gdir=(0, 1),
                scores=[(np.array([(tx + d * s, ty + 6 * s), (tx + d * 1.1 * s, ty + 34 * s)]), max(.4, .6 * s), .5) for d in (-7, -2, 3, 8)] if s > .5 else ())
        n = 13
        for i in range(n):
            a = math.radians(-200 + 220 * i / (n - 1) + rng.uniform(-5, 5)); ln = 26 * s * rng.uniform(.85, 1.1)
            d = np.array([math.cos(a), math.sin(a)]); nn = np.array([-d[1], d[0]])
            tip = np.array(top) + d * ln + (0, ln * .25 * max(0, d[1] + .3))
            poly = np.array([top + nn * 1.5 * s, top + d * ln * .5 + nn * 6 * s, tip, top + d * ln * .5 - nn * 6 * s, top - nn * 1.5 * s])
            L.piece(poly, mul(c, .82 + .3 * (1 - i / n)), 1.4, grad=(1.1, .85), core=.4, edge=.7, pillow=.05)
    else:     # feather palm: long arching fronds with notched edges
        for i in range(10):
            a = math.radians(-180 + 180 * i / 9 + rng.uniform(-8, 8)); ln = 44 * s * rng.uniform(.85, 1.1)
            pts = [top, top + np.array([math.cos(a), math.sin(a) - .35]) * ln * .5, top + np.array([math.cos(a) * 1.0, math.sin(a) + .45]) * ln]
            sp = smooth(pts, False, 8); dd = np.gradient(sp, axis=0); dd /= np.linalg.norm(dd, axis=1)[:, None] + 1e-9; nn = np.c_[-dd[:, 1], dd[:, 0]]
            wv = np.sin(np.linspace(0, np.pi, len(sp))) * 7 * s * (1 + .25 * np.sin(np.arange(len(sp)) * 2.6))
            L.piece(np.r_[sp + nn * wv[:, None], (sp - nn * wv[:, None])[::-1]], mul(c, .8 + .35 * abs(math.cos(a))), 1.4, grad=(1.1, .85), core=.4, edge=.7, pillow=.05,
                    scores=[(sp, max(.4, .6 * s), .6)] if s > .5 else ())

def palmetto(L, x, y, s, c, rng):
    """A low fan of a shrub palm, folded into pleats."""
    for j, (dx, a0, k) in enumerate(((-.7, -168, .86), (.6, -112, .9), (0, -140, 1.0))):
        cx, cy = x + dx * s * .5, y - s * .05; pts = [(cx, cy)]; fac = []
        for i in range(15):
            a = math.radians(a0 + 70 * i / 14); r = s * (1 if i % 2 == 0 else .82) * (1 - .15 * abs(i - 7) / 7)
            pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
        for i in range(0, 14, 2): fac.append((np.array([(cx, cy), pts[i + 1], pts[i + 2]]), .82))
        L.piece(np.array(pts), mul(c, k * rng.uniform(.95, 1.05)), 1.8, facets=fac, core=.5, grad=(1.08, .88), pillow=.04)

def house(L, x, base, w, h, wall, roof, rng, hip=True, s=1.0, win='#2c4f5a', trim='#f4ead6', door=None, chimney=False):
    """A neighbour's house seen across the yards: stucco or siding front, a tile or shingle roof with its courses scored in, a few windows."""
    x0, x1, y0 = x - w / 2, x + w / 2, base - h
    L.piece(rect(x0, y0, x1, base + 2), wall, 2.2, grad=(1.06, .9), core=.5, pillow=.03)
    L.piece(rect(x0 + w * .62, y0, x1, base + 2), mul(wall, .86), .6, edge=.4, pillow=0)                    # the side turned from the light
    rh = h * (.62 if hip else .8); ov = w * .06
    if hip: rf = np.array([(x0 - ov, y0 + 2), (x0 + w * .22, y0 - rh), (x1 - w * .22, y0 - rh), (x1 + ov, y0 + 2)])
    else: rf = np.array([(x0 - ov, y0 + 2), (x, y0 - rh), (x1 + ov, y0 + 2)])
    sc = [(np.array([(x0 - ov + 3, y0 - rh * t), (x1 + ov - 3, y0 - rh * t)]), max(.5, .9 * s), .6) for t in np.linspace(.18, .85, 5)] if s > .45 else ()
    if chimney: L.piece(rect(x1 - w * .3, y0 - rh * 1.05, x1 - w * .2, y0 - rh * .4), mul(roof, .8), 1.4)
    L.piece(rf, roof, 2.4, grad=(1.1, .84), gdir=(.2, 1), scores=sc, facets=[(np.array([(x, y0 - rh), (x1 - w * .22, y0 - rh), (x1 + ov, y0 + 2), (x, y0 + 2)]), .84)], core=.5, pillow=.05)
    if s > .3:
        n = max(1, int(w / (34 * s)))
        for i in range(n):
            cx = x0 + w * (i + .5) / n
            if door and i == n // 2: L.piece(rect(cx - 6 * s, base - 18 * s, cx + 6 * s, base + 1), door, 1, edge=.5); continue
            L.piece(rect(cx - 7 * s, y0 + h * .28, cx + 7 * s, y0 + h * .28 + 11 * s), trim, .8, edge=.4, pillow=0)
            L.piece(rect(cx - 5.5 * s, y0 + h * .28 + 1.5 * s, cx + 5.5 * s, y0 + h * .28 + 9.5 * s), win, .4, edge=.3, pillow=0, core=.2)

def ridges(L, specs, rng):
    """Rolling ridges, back to front: [(points, colour, lift)], each its own soft-edged card."""
    for pts, c, lift in specs:
        top = smooth(pts, False, 14); L.piece(np.r_[top, [(1660, 820), (-60, 820)]], c, lift, grad=(1.07, .9), gdir=(0, 1), core=.55, pillow=.05, wob=.006)

def fields(L, y0, y1, cols, rng, vx=880, vy=300, rows=True):
    """Fields in strips across the flat land, each a card with its crop rows pressed in towards the far point."""
    ys = list(np.cumsum([0] + [rng.uniform(.6, 1.4) for _ in cols]))
    ys = [y0 + (y1 - y0) * (v / ys[-1]) ** 1.6 for v in ys]
    for i, c in enumerate(cols):
        a, b = ys[i], ys[i + 1] + 2; wv = lambda y, ph: [(x, y + 1.6 * math.sin(x / 210 + ph)) for x in range(-40, 1650, 20)]
        top = wv(a, i)
        sc = []
        if rows and (b - a) > 6:
            for k in range(-24, 25):
                xb = vx + k * 90; ta = (a - vy) / (b - vy + 1e-6)
                sc.append((np.array([(vx + (xb - vx) * ta, a + 1), (xb, b)]), max(.4, (b - a) * .04), .5))
        L.piece(np.array(top + [(1650, b + 40), (-40, b + 40)]), c, 2 + i * .2, grad=(1.04, .94), gdir=(0, 1), scores=sc, core=.5, pillow=.03, wob=.005)

def slope(base, mid=880, k=1.0):
    return lambda x: min(1, abs(x - mid) / 560 * k)

# ======================================================================================== 1 LEAFY HILLS (Northeast, Midwest, Great Lakes)
def leafy_far(S):
    L = Layer('far', S, 113); g = random.Random(7)
    ridges(L, [([(-60, 330), (140, 300), (330, 318), (520, 284), (700, 306), (880, 262), (1060, 296), (1260, 274), (1440, 304), (1660, 288)], '#9fc6cb', 5),
               ([(-60, 362), (180, 338), (380, 356), (600, 326), (820, 350), (1000, 318), (1220, 346), (1420, 324), (1660, 352)], '#86b6bd', 5),
               ([(-60, 394), (220, 376), (460, 390), (700, 370), (900, 386), (1120, 366), (1360, 384), (1660, 372)], '#6fa6ad', 5)], g)
    return L
def leafy_mid(S):
    L = Layer('mid', S, 114); g = random.Random(23)
    ridges(L, [([(-60, 404), (160, 384), (360, 400), (560, 392), (760, 410), (900, 396), (1080, 408), (1300, 382), (1480, 398), (1660, 388)], '#6ea9ad', 6)], g)
    xs = [(x, g.uniform(18, 30), g.uniform(20, 30)) for x in np.arange(-10, 1620, 17) + g.uniform(-4, 4)]
    far_broadleaf(L, xs, '#5d9ca0', g, 412 + 0, 3, glue=.35)
    ridges(L, [([(-60, 430), (200, 418), (420, 428), (640, 424), (880, 434), (1100, 424), (1340, 418), (1660, 428)], '#4f9193', 5)], g)
    return L
def leafy_trees2(S):
    L = Layer('trees2', S, 115); g = random.Random(3)
    y = [(x, 404 + 10 * math.sin(x / 130) - 16 * (abs(x - 860) / 700) ** 2 * 2) for x in range(-30, 1640, 30)]
    L.piece(np.array(y + [(1640, 520), (-30, 520)]), '#3e8580', 5, grad=(1.04, .8), gdir=(0, 1))
    xs = []; x = -10
    while x < 1620:
        d = min(1, abs(x - 880) / 560); h = 40 + 70 * d ** 1.3 + g.uniform(-10, 14); xs.append((x, h, h * .8 + 10)); x += g.uniform(26, 40)
    g.shuffle(xs); far_broadleaf(L, xs, '#3a8279', g, 440, 4)
    return L
def leafy_trees1(S):
    L = Layer('trees1', S, 116); g = random.Random(9)
    xs = []; x = -20
    while x < 1630:
        d = min(1, abs(x - 900) / 520)
        if d > .30: h = 36 + 140 * d ** 1.25 + g.uniform(-20, 18); xs.append((x, h, h * .78 + 12))
        x += g.uniform(40, 62)
    g.shuffle(xs); far_broadleaf(L, xs, '#1d625a', g, 448, 6)
    y = [(x, 436 + 5 * math.sin(x / 90) - 10 * min(1, abs(x - 900) / 600)) for x in range(-30, 1640, 30)]
    L.piece(np.array(y + [(1640, 520), (-30, 520)]), '#1a5850', 5, grad=(1.05, .8), gdir=(0, 1))
    return L
def leafy_water(S):
    L = o.lake(S); L.name = 'water'; return L
def leafy_hills_back(S):
    L = Layer('hills_back', S, 118); g = random.Random(12)
    o.hill(L, [(-60, 470), (80, 462), (240, 474), (400, 500), (560, 522), (740, 540), (900, 560), (1060, 590), (1660, 640)], '#2f7462', 7, 2, 12)
    o.hill(L, [(-60, 640), (760, 600), (900, 566), (1030, 540), (1170, 512), (1320, 484), (1470, 470), (1660, 474)], '#327b62', 8, 2, 12)
    for x, b, h, w in ((262, 494, 96, 104), (190, 486, 80, 88), (110, 482, 108, 116), (1250, 514, 80, 88), (1330, 502, 112, 120), (1420, 494, 88, 94), (1500, 488, 104, 110)):
        near_broadleaf(L, x, b, h, w, ('#1f5f50', '#6aa964'), g)
    return L
def leafy_hills_front(S):
    L = Layer('hills_front', S, 119); g = random.Random(21)
    o.hill(L, [(-60, 540), (120, 536), (300, 552), (480, 580), (660, 606), (860, 632), (1100, 660), (1660, 720)], '#4a8d5a', 8, 2, 12)
    o.bush(L, 330, 566, 40, ('#1f6a55', '#5fa06a'), g); o.bush(L, 246, 556, 32, ('#1f6a55', '#4f9462'), g)
    o.hill(L, [(-60, 720), (820, 646), (1000, 606), (1180, 566), (1360, 536), (1500, 528), (1660, 536)], '#4e935a', 8, 2, 12)
    o.bush(L, 1296, 566, 38, ('#1f6a55', '#5fa86a'), g); o.bush(L, 1232, 582, 26, ('#23705a', '#78b072'), g)
    return L

# ======================================================================================== 2 FLAT PLAINS (Kansas, Nebraska, the Dakotas)
def plains_far(S):
    L = Layer('far', S, 213); g = random.Random(7)
    L.piece(np.array([(x, 432 + 1.5 * math.sin(x / 160)) for x in range(-40, 1650, 20)] + [(1650, 520), (-40, 520)]), '#a7cbc6', 4, grad=(1.04, .94), gdir=(0, 1))
    xs = [(x, g.uniform(7, 12), g.uniform(9, 14)) for x in sorted(g.sample(range(0, 1600), 34)) if abs(x - 880) > 120]
    far_broadleaf(L, xs, '#93bdb6', g, 436, 2, glue=0)
    return L
def plains_mid(S):
    L = Layer('mid', S, 214); g = random.Random(23)
    L.piece(np.array([(x, 438 + 1.2 * math.sin(x / 130)) for x in range(-40, 1650, 20)] + [(1650, 520), (-40, 520)]), '#8bb7a8', 4, grad=(1.04, .94), gdir=(0, 1))
    # a farmstead far off, small enough to pass for any farm: a barn, a silo, a windbreak
    bx, by = 1180, 440
    L.piece(rect(bx, by - 13, bx + 22, by + 1), '#a65b48', 2); L.piece(np.array([(bx - 2, by - 12), (bx + 11, by - 21), (bx + 24, by - 12)]), '#7d4639', 2)
    L.piece(rect(bx + 27, by - 26, bx + 34, by + 1), '#b7b9ae', 2); L.piece(circle(bx + 30.5, by - 26, 3.6, 2.4), '#9fa298', 1.5)
    xs = [(bx + 46 + i * 9 + g.uniform(-2, 2), g.uniform(12, 18), g.uniform(12, 17)) for i in range(7)] + [(bx - 20 - i * 10, g.uniform(10, 16), g.uniform(12, 16)) for i in range(4)]
    far_broadleaf(L, xs, '#5f9888', g, 442, 2, glue=.2)
    xs = [(x, g.uniform(10, 16), g.uniform(12, 18)) for x in list(range(40, 420, 12)) + [g.randrange(600, 760)]]
    far_broadleaf(L, xs, '#6aa092', g, 444, 2, glue=.2)
    return L
def plains_trees2(S):
    L = Layer('trees2', S, 215); g = random.Random(3)
    fields(L, 444, 476, ['#c9b56b', '#9dbb6a', '#d8c47a', '#86ad62', '#c2ad62'], g, vy=380)
    return L
def plains_trees1(S):
    L = Layer('trees1', S, 216); g = random.Random(9)
    # windbreak rows left and right, the middle left open
    xs = []
    for x in np.arange(-20, 1640, 30):
        d = min(1, abs(x - 900) / 520)
        if d > .42: h = 30 + 62 * d ** 1.3 + g.uniform(-10, 10); xs.append((x + g.uniform(-6, 6), h, h * .9 + 12))
    g.shuffle(xs); far_broadleaf(L, xs, '#2b6c5c', g, 470, 5)
    L.piece(np.array([(x, 466 + 2 * math.sin(x / 90)) for x in range(-30, 1640, 30)] + [(1640, 520), (-30, 520)]), '#6f9a56', 4, grad=(1.05, .9), gdir=(0, 1))
    return L
def plains_water(S):
    L = Layer('water', S, 217); g = random.Random(5)
    fields(L, 470, 600, ['#9fbe66', '#d4bf74', '#7fa85c', '#c8b366', '#93b562', '#b9a95e'], g, vy=380)
    return L
def plains_hills_back(S):
    L = Layer('hills_back', S, 218); g = random.Random(12)
    o.hill(L, [(-60, 520), (200, 516), (420, 522), (640, 534), (880, 548), (1100, 568), (1660, 610)], '#5a965c', 6, 2, 10)
    o.hill(L, [(-60, 620), (760, 584), (1000, 556), (1240, 534), (1460, 524), (1660, 522)], '#5e9c5b', 7, 2, 10)
    for x, b, h, w in ((150, 518, 104, 96), (240, 520, 78, 70), (1360, 528, 112, 104), (1460, 524, 86, 80)):
        near_broadleaf(L, x, b, h, w, ('#235e4a', '#77ad5f'), g)
    return L
def plains_hills_front(S):
    L = Layer('hills_front', S, 219); g = random.Random(21)
    o.hill(L, [(-60, 560), (160, 556), (360, 566), (560, 584), (760, 604), (980, 628), (1660, 690)], '#5a9a58', 7, 2, 11)
    o.bush(L, 330, 584, 36, ('#22694f', '#69a862'), g)
    o.hill(L, [(-60, 690), (820, 630), (1040, 596), (1260, 572), (1460, 562), (1660, 566)], '#5e9f57', 7, 2, 11)
    o.bush(L, 1290, 590, 34, ('#22694f', '#70ad62'), g)
    return L

# ======================================================================================== 4 WARM SOUTH (Southeast, Texas)
def south_far(S):
    L = Layer('far', S, 413); g = random.Random(7)
    L.piece(np.array([(x, 404 + 4 * math.sin(x / 210)) for x in range(-40, 1650, 20)] + [(1650, 520), (-40, 520)]), '#a9cfc6', 4, grad=(1.04, .94), gdir=(0, 1))
    xs = [(x, g.uniform(12, 22), g.uniform(16, 24)) for x in np.arange(-10, 1620, 15)]
    far_broadleaf(L, xs, '#9cc6bc', g, 410, 2, glue=0)
    return L
def south_mid(S):
    L = Layer('mid', S, 414); g = random.Random(23)
    xs = []; x = -10
    while x < 1620:
        d = min(1, abs(x - 880) / 560); h = 60 + 110 * d + g.uniform(-14, 18); xs.append((x, h, h * .22 + 10)); x += g.uniform(48, 80)
    g.shuffle(xs); far_broadleaf(L, xs, '#6ea79e', g, 430, 3, kind='lb', clump=.40, glue=.3)
    L.piece(np.array([(x, 418 + 3 * math.sin(x / 140)) for x in range(-40, 1650, 20)] + [(1650, 520), (-40, 520)]), '#6aa298', 4, grad=(1.04, .9), gdir=(0, 1))
    xs = [(x, g.uniform(18, 28), g.uniform(26, 36)) for x in np.arange(-10, 1620, 22)]
    far_broadleaf(L, xs, '#609a8f', g, 428, 3, glue=.3)
    return L
def south_trees2(S):
    L = Layer('trees2', S, 415); g = random.Random(3)
    y = [(x, 410 + 8 * math.sin(x / 130) - 12 * (abs(x - 860) / 700) ** 2 * 2) for x in range(-30, 1640, 30)]
    L.piece(np.array(y + [(1640, 520), (-30, 520)]), '#3e8378', 5, grad=(1.04, .8), gdir=(0, 1))
    xs = []; x = -10
    while x < 1620:
        d = min(1, abs(x - 880) / 560); h = 36 + 60 * d ** 1.3 + g.uniform(-10, 12); xs.append((x, h, h * .95 + 12)); x += g.uniform(30, 44)
    g.shuffle(xs); far_broadleaf(L, xs, '#3b7f72', g, 440, 4)
    xs = [(x, 90 + 100 * min(1, abs(x - 880) / 560) + g.uniform(-14, 14), 30) for x in np.arange(10, 1620, 70) + g.uniform(-20, 20) if abs(x - 880) > 200]
    far_broadleaf(L, xs, '#367a6c', g, 440, 4, kind='lb', clump=.5, glue=.4)
    return L
def south_trees1(S):
    L = Layer('trees1', S, 416); g = random.Random(9)
    xs = []; x = -20
    while x < 1630:
        d = min(1, abs(x - 900) / 520)
        if d > .34: h = 30 + 90 * d ** 1.25 + g.uniform(-14, 14); xs.append((x, h, h * 1.7 + 16))
        x += g.uniform(70, 96)
    g.shuffle(xs); far_broadleaf(L, xs, '#1f6157', g, 450, 6, kind='lo', clump=.17, flat=.7)
    xs = [(x, 120 + 120 * min(1, abs(x - 900) / 520) + g.uniform(-20, 20), 40) for x in (60, 190, 300, 1400, 1520, 1600)]
    far_broadleaf(L, xs, '#1d5d52', g, 450, 6, kind='lb', clump=.5, glue=.5)
    y = [(x, 438 + 5 * math.sin(x / 90) - 10 * min(1, abs(x - 900) / 600)) for x in range(-30, 1640, 30)]
    L.piece(np.array(y + [(1640, 520), (-30, 520)]), '#1c5a4e', 5, grad=(1.05, .8), gdir=(0, 1))
    return L
def south_water(S):
    """A pond in place of the lake: greener water, a wider reed edge."""
    L = Layer('water', S, 417); g = random.Random(5)
    L.piece(rect(-20, 446, 1620, 640), '#2c8a8f', 4, edge=.6, grad=(1, 1))
    for i, c in enumerate(['#35959a', '#44a2a3', '#5bb1ae', '#78c1b6', '#94cebe', '#6fbdb1', '#55aca8', '#41999d', '#348b92']):
        yy = 455 + i * 8.6 + i * i * .55; ph = g.uniform(0, 6)
        top = [(x, yy + 1.9 * math.sin(x / 41 + ph) + 1.3 * math.sin(x / 17 + ph)) for x in range(-20, 1630, 6)]
        L.piece(np.array(top + [(1630, 660), (-20, 660)]), c, 2.0, core=.65, bevel=1.1, grad=(1, .98), pillow=0)
    for i in range(12):
        yy = 457 + i * 6.1; x = 872 + g.gauss(0, 16 + i * 3); w = g.uniform(16, 34) * (1 + i * .03)
        L.piece(np.array([(x - w, yy), (x - w * .2, yy - .55), (x + w * .4, yy - .5), (x + w, yy + .1), (x + w * .3, yy + .7), (x - w * .4, yy + .65)]), '#c3e4d6', .3, edge=0, pillow=0)
    return L
def south_hills_back(S):
    L = Layer('hills_back', S, 418); g = random.Random(12)
    o.hill(L, [(-60, 480), (80, 474), (240, 482), (400, 504), (560, 524), (740, 540), (900, 560), (1060, 590), (1660, 640)], '#3a7a5c', 7, 2, 12)
    o.hill(L, [(-60, 640), (760, 600), (900, 568), (1030, 544), (1170, 518), (1320, 492), (1470, 480), (1660, 482)], '#3d815c', 8, 2, 12)
    for x, b, h, w in ((210, 492, 92, 190), (1350, 504, 96, 200)):
        near_broadleaf(L, x, b, h, w, ('#1f5a48', '#679f5c'), g, kind='lo', clump=.17, flat=.7, trunk='#5a4a3c')
    for x, b, h in ((96, 488, 190), (1480, 490, 200)):
        near_broadleaf(L, x, b, h, 78, ('#1e5847', '#5e9a58'), g, kind='lb', clump=.5, trunk='#6b5241')
    for x, y in ((300, 500), (1240, 520), (1430, 500)): palmetto(L, x, y, 18, '#3e8a5e', g)
    return L
def south_hills_front(S):
    L = Layer('hills_front', S, 419); g = random.Random(21)
    o.hill(L, [(-60, 540), (120, 536), (300, 552), (480, 580), (660, 606), (860, 632), (1100, 660), (1660, 720)], '#4f8e56', 8, 2, 12)
    palmetto(L, 330, 568, 30, '#3c8a5c', g); o.bush(L, 246, 556, 30, ('#1f6a55', '#4f9462'), g)
    o.hill(L, [(-60, 720), (820, 646), (1000, 606), (1180, 566), (1360, 536), (1500, 528), (1660, 536)], '#53945a', 8, 2, 12)
    palmetto(L, 1296, 568, 30, '#3c8a5c', g); o.bush(L, 1232, 582, 24, ('#23705a', '#78b072'), g)
    return L

# ======================================================================================== 5 DESERT AND PALMS (Arizona, Southern California, Florida, Gulf Coast)
def warm_sky(S):
    """A warm evening sky over the rooftops: the same stacked sheets as the film's sky, a step more gold and rose towards the horizon."""
    L = Layer('sky', S, 511)
    # same canvas as the film's sky (1600 x 1500 from y -760), so it sits exactly where that one does
    return L
def desert_far(S):
    L = Layer('far', S, 513); g = random.Random(7)
    sil = [(-40, 352), (120, 300), (260, 330), (420, 268), (560, 318), (700, 290), (860, 250), (990, 298), (1120, 278), (1260, 320), (1400, 286), (1520, 318), (1640, 300)]
    o.mountain_range(L, sil, 520, '#d9b69a', '#bf957f', None, None, g, [(3, 0), (6, 0), (8, 0), (10, 0)], 5, .05, spurs=2)
    return L
def desert_mid(S):
    L = Layer('mid', S, 514); g = random.Random(23)
    ridges(L, [([(-60, 384), (160, 366), (360, 380), (520, 360), (700, 378), (880, 368), (1080, 384), (1280, 360), (1460, 374), (1660, 366)], '#b99a74', 6),
               ([(-60, 408), (200, 398), (420, 408), (640, 400), (880, 412), (1100, 400), (1340, 404), (1660, 398)], '#9c9a6c', 5)], g)
    for i in range(90):   # chaparral: small dark tufts on the near ridge
        x = g.uniform(0, 1600); y = 412 + g.uniform(0, 26); r = g.uniform(3, 6)
        L.piece(circle(x, y, r, r * .7, 12), mul('#6f7d55', g.uniform(.85, 1.1)), 1.2, core=.4, pillow=.1)
    return L
def roofs(L, y, n, s, g, pal, gap=(760, 1000), palms=0, pc='#3f7f55', fan=.7, spread=1.0, hskip=None):
    """One row of neighbours' houses across the view: tile roofs and stucco, here and there a palm above them."""
    x = -40
    while x < 1660:
        w = g.uniform(70, 120) * s; h = g.uniform(24, 34) * s; wall, roof = g.choice(pal)
        if not (hskip and hskip[0] < x + w / 2 < hskip[1]): house(L, x + w / 2, y + g.uniform(-2, 2) * s, w, h, wall, roof, g, hip=g.random() < .6, s=s, chimney=g.random() < .15)
        x += w + g.uniform(8, 26) * s * spread
    for i in range(palms):
        px = g.uniform(0, 1600)
        if gap[0] < px < gap[1]: continue
        palm(L, px, y + 4 * s, g.uniform(110, 170) * s, g, c=pc, fan=g.random() < fan, s=s)
PAL = [('#efdcc2', '#c46e4c'), ('#e9d3b6', '#b8603f'), ('#f3e6cf', '#cc7a53'), ('#dcc8ad', '#a95a3e'), ('#ece1cf', '#8e7a6a'), ('#e4cfb4', '#c06a48')]
def desert_trees2(S):
    L = Layer('trees2', S, 515); g = random.Random(3)
    L.piece(np.array([(x, 418) for x in range(-40, 1650, 40)] + [(1650, 520), (-40, 520)]), '#8f9c72', 3)
    roofs(L, 420, 0, .42, g, [(mul(a, .94), mul(b, .92)) for a, b in PAL], palms=26, pc='#5b8a68')
    roofs(L, 432, 0, .52, g, [(mul(a, .96), mul(b, .95)) for a, b in PAL], palms=18, pc='#548564')
    return L
def desert_trees1(S):
    L = Layer('trees1', S, 516); g = random.Random(9)
    roofs(L, 446, 0, .7, g, PAL, palms=12, pc='#3f7f58')
    return L
def desert_water(S):
    L = Layer('water', S, 517); g = random.Random(5)
    L.piece(np.array([(x, 462) for x in range(-40, 1650, 40)] + [(1650, 640), (-40, 640)]), '#7f9c6a', 3, grad=(1.04, .92), gdir=(0, 1))
    roofs(L, 478, 0, .95, g, PAL, palms=6, pc='#3a7a55', fan=.5)
    return L
def desert_hills_back(S):
    L = Layer('hills_back', S, 518); g = random.Random(12)
    o.hill(L, [(-60, 500), (80, 494), (240, 500), (400, 514), (560, 530), (740, 544), (900, 562), (1060, 590), (1660, 640)], '#6f9a5a', 7, 2, 12)
    o.hill(L, [(-60, 640), (760, 600), (900, 568), (1030, 546), (1170, 524), (1320, 506), (1470, 498), (1660, 500)], '#729f5b', 8, 2, 12)
    for x, b, h, fan in ((140, 498, 230, True), (230, 504, 180, False), (1380, 508, 240, True), (1470, 502, 190, True)):
        palm(L, x, b, h, g, c='#3d7d55', fan=fan, s=1.0)
    for x, y in ((300, 506), (1260, 528)): o.bush(L, x, y, 24, ('#7a3a5c', '#d86a9a'), g)     # bougainvillea
    return L
def desert_hills_front(S):
    L = Layer('hills_front', S, 519); g = random.Random(21)
    o.hill(L, [(-60, 540), (120, 536), (300, 552), (480, 580), (660, 606), (860, 632), (1100, 660), (1660, 720)], '#5f9a57', 8, 2, 12)
    o.bush(L, 330, 566, 36, ('#2f6a4c', '#7aa65e'), g); o.bush(L, 246, 556, 28, ('#7a3a5c', '#d86a9a'), g)
    o.hill(L, [(-60, 720), (820, 646), (1000, 606), (1180, 566), (1360, 536), (1500, 528), (1660, 536)], '#62a058', 8, 2, 12)
    o.bush(L, 1296, 566, 34, ('#2f6a4c', '#7aa65e'), g); o.bush(L, 1232, 582, 24, ('#7a3a5c', '#e07aa6'), g)
    return L

REGIONS = {
    'leafy': [leafy_far, leafy_mid, leafy_trees2, leafy_trees1, leafy_water, leafy_hills_back, leafy_hills_front],
    'plains': [plains_far, plains_mid, plains_trees2, plains_trees1, plains_water, plains_hills_back, plains_hills_front],
    'south': [south_far, south_mid, south_trees2, south_trees1, south_water, south_hills_back, south_hills_front],
    'desert': [desert_far, desert_mid, desert_trees2, desert_trees1, desert_water, desert_hills_back, desert_hills_front],
}

# ======================================================================================== 6 COASTAL HILLS (Southern California) and 7 the same with a glimpse of the ocean
def hill_houses(L, top, y1, g, s0, s1, pal, step=(14, 30), skip=None, palms=0):
    """Houses stepping up a hillside: a row every few pixels from the crest down to y1, each smaller the higher it sits, here and there a palm or a round tree."""
    xs = np.array([p[0] for p in top]); ys = np.array([p[1] for p in top])
    y = float(ys.min()) + 6; rows = []
    while y < y1:
        rows.append(y); y += g.uniform(*step) * (s0 + (s1 - s0) * (y - ys.min()) / max(1, y1 - ys.min()))
    for y in rows:
        u = (y - ys.min()) / max(1, y1 - ys.min()); s = s0 + (s1 - s0) * u; x = -30 + g.uniform(0, 40)
        while x < 1640:
            w = g.uniform(70, 110) * s
            if np.interp(x, xs, ys) + 10 * s < y and not (skip and skip[0] < x < skip[1]):
                wall, roof = g.choice(pal); house(L, x, y, w, g.uniform(24, 32) * s, wall, roof, g, hip=g.random() < .6, s=s)
                if g.random() < .16: near_broadleaf(L, x + w * .6, y + 2 * s, 46 * s, 50 * s, ('#3c6a4a', '#7c9e5e'), g, clump=.24, lift=1.4)
            x += w + g.uniform(4, 30) * s
        for i in range(palms):
            px = g.uniform(0, 1600)
            if np.interp(px, xs, ys) + 14 * s < y and not (skip and skip[0] < px < skip[1]) and g.random() < .35: palm(L, px, y + 3 * s, g.uniform(110, 160) * s, g, c='#4a835c', fan=g.random() < .6, s=s)
CPAL = [('#efe3cf', '#c46e4c'), ('#e9dcc4', '#b8603f'), ('#f4ecdc', '#cc7a53'), ('#dfe3e0', '#8c8a86'), ('#efe6d6', '#9a7f6c'), ('#f1e7d8', '#c06a48'), ('#e2e8e6', '#6f7f86')]
GOLD = ['#c9c08a', '#b5b77c', '#9fae70', '#8fa86a']
def coast_far(S, sea=False):
    L = Layer('far', S, 613); g = random.Random(7)
    if sea:   # a strip of sea on the horizon, a headland running into it on the right
        L.piece(np.array([(x, 404) for x in range(-40, 1650, 40)] + [(1650, 520), (-40, 520)]), '#5fa9c0', 3, grad=(1.0, 1.06), gdir=(0, 1), core=.6)
        for i, c in enumerate(['#6db3c7', '#80bfcf', '#5aa3bb']):
            yy = 410 + i * 6; L.piece(np.array([(x, yy + 1.2 * math.sin(x / 60 + i)) for x in range(-40, 1650, 10)] + [(1650, 520), (-40, 520)]), c, 1, core=.6, bevel=1, pillow=0)
        ridges(L, [([(1040, 424), (1160, 386), (1300, 366), (1460, 372), (1660, 352)], '#7fa190', 4)], g)
    else:
        ridges(L, [([(-60, 352), (160, 326), (360, 342), (560, 316), (760, 334), (900, 312), (1080, 330), (1300, 306), (1480, 328), (1660, 318)], '#a6bfae', 5),
                   ([(-60, 384), (200, 362), (420, 378), (640, 356), (860, 372), (1060, 352), (1280, 370), (1480, 352), (1660, 366)], '#a4bea6', 5)], g)
    return L
def coast_mid(S, sea=False):
    L = Layer('mid', S, 614); g = random.Random(23)
    a = [(-60, 330), (120, 290), (300, 306), (480, 270), (660, 322)] + ([(800, 420), (960, 436), (1100, 414)] if sea else [(840, 300), (1010, 282)]) + [(1200, 300), (1380, 266), (1540, 290), (1660, 300)]
    ridges(L, [(a, GOLD[0], 6)], g)
    for i in range(70):   # dark oak and sage clumps on the bare upper slopes
        x = g.uniform(0, 1600); yt = float(np.interp(x, [p[0] for p in a], [p[1] for p in a])); y = yt + g.uniform(8, 60); r = g.uniform(4, 8)
        if not (sea and 760 < x < 1140): L.piece(circle(x, y, r, r * .7, 14), mul('#5f7a4f', g.uniform(.85, 1.1)), 1.4, core=.4, pillow=.12)
    hill_houses(L, [(x, y + 52) for x, y in a], 420, g, .24, .3, [(mul(w, .97), mul(r, .95)) for w, r in CPAL], step=(22, 34), skip=(740, 1140) if sea else None, palms=3)
    b = [(-60, 400), (200, 380), (420, 394), (620, 388)] + ([(740, 438), (1000, 446), (1140, 432)] if sea else [(880, 398), (1060, 384)]) + [(1300, 392), (1660, 384)]
    ridges(L, [(b, GOLD[1], 5)], g)
    hill_houses(L, [(x, y + 14) for x, y in b], 440, g, .34, .4, CPAL, step=(20, 30), skip=(720, 1160) if sea else None, palms=4)
    return L
def coast_trees2(S, sea=False):
    L = Layer('trees2', S, 615); g = random.Random(3)
    dip = (lambda x: 34 * max(0, 1 - abs(x - 930) / 190) ** .7) if sea else (lambda x: 0)
    L.piece(np.array([(x, 432 + 3 * math.sin(x / 160) + dip(x)) for x in range(-40, 1650, 10)] + [(1650, 520), (-40, 520)]), '#9aa870', 3)
    if sea: L.piece(np.array([(x, 430 + 3 * math.sin(x / 160) + dip(x) - 3) for x in range(720, 1150, 10)] + [(1150, 520), (720, 520)]), '#e6d6ae', 2, core=.6)   # a strip of beach where the hills part
    roofs(L, 436, 0, .5, g, CPAL, gap=(760, 1100), palms=12, pc='#4f8460', spread=2.4, hskip=(760, 1100) if sea else None)
    return L
def coast_trees1(S, sea=False):
    L = Layer('trees1', S, 616); g = random.Random(9)
    roofs(L, 450, 0, .7, g, CPAL, palms=10, pc='#3f7f58', spread=1.6, hskip=(800, 1060) if sea else None)
    return L
def coast_water(S, sea=False):
    L = Layer('water', S, 617); g = random.Random(5)
    dip = (lambda x: 14 * max(0, 1 - abs(x - 930) / 160)) if sea else (lambda x: 0)
    L.piece(np.array([(x, 464 + dip(x)) for x in range(-40, 1650, 10)] + [(1650, 640), (-40, 640)]), '#7fa16a', 3, grad=(1.04, .92), gdir=(0, 1))
    roofs(L, 480, 0, .95, g, CPAL, palms=6, pc='#3a7a55', fan=.5, hskip=(840, 1020) if sea else None)
    return L
REGIONS['coast'] = [coast_far, coast_mid, coast_trees2, coast_trees1, coast_water, desert_hills_back, desert_hills_front]
def _sea(f): 
    q = lambda S: f(S, True); q.__name__ = f.__name__; return q
REGIONS['ocean'] = [_sea(f) for f in (coast_far, coast_mid, coast_trees2, coast_trees1, coast_water)] + [desert_hills_back, desert_hills_front]
