"""Sculpts the hero character as a signed distance field and samples its surface.

usage: python scripts/bake-avatar.py public/portrait
Writes avatar.bin, 10 bytes per point: x y z (int16, 1 unit = 16000), nx ny nz (int8), material (uint8).
Materials: 0 skin, 1 hair, 2 hoodie, 3 white detail, 4 accent.
"""
import json, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np

rng = np.random.default_rng(7)
V = lambda *a: np.array(a, float)
length = lambda p: np.sqrt((p * p).sum(-1))
def ell(p, c, r):
    q = (p - c) / r; k0 = length(q); k1 = length(q / r)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cap(p, a, b, r0, r1=None):
    r1 = r0 if r1 is None else r1
    ba = b - a; h = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1)
    return length(p - a - h[..., None] * ba) - (r0 + (r1 - r0) * h)
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)

MX = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)

def skin(p):
    m = MX(p)
    d = ell(p, V(0, .36, -.02), V(.335, .37, .36))               # skull
    d = smin(d, ell(p, V(0, .13, .055), V(.255, .27, .27)), .13)  # jaw
    d = smin(d, ell(p, V(0, -.045, .155), V(.12, .09, .12)), .09) # chin
    d = smin(d, ell(m, V(.165, .17, .20), V(.10, .09, .09)), .08) # cheeks
    d = smin(d, cap(p, V(0, .30, .325), V(0, .185, .385), .030, .046), .035)  # nose
    d = smin(d, ell(m, V(.028, .172, .365), V(.03, .024, .03)), .02)
    d = smin(d, cap(m, V(.07, .385, .322), V(.19, .372, .275), .022), .05)    # brow ridge
    d = smin(d, ell(p, V(0, .062, .285), V(.085, .018, .05)), .03)            # lips
    d = smin(d, ell(m, V(.345, .235, -.03), V(.035, .085, .058)), .02)        # ears
    return smin(d, cap(p, V(0, -.02, -.05), V(0, -.42, -.06), .145, .165), .07)

LOCKS = []
def lock(a, b, c, r0, r1, n=7):
    a, b, c = map(np.array, (a, b, c)); t = np.linspace(0, 1, n)[:, None]
    pts = (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c
    LOCKS.extend((pts[i], pts[i + 1], r0 + (r1 - r0) * i / (n - 1), r0 + (r1 - r0) * (i + 1) / (n - 1)) for i in range(n - 1))
# Fringe swept from the parting on his left across to the right.
for i, u in enumerate(np.linspace(0, 1, 9)):
    lock((.17 - .10 * u, .735 - .02 * u, .02 + .10 * u), (.20 - .42 * u, .80 - .05 * u, .27 + .04 * np.sin(3 * u)),
         (.265 - .575 * u, .545 - .035 * np.sin(u * 9) - .07 * u * u, .285 - .13 * abs(u - .42) ** 1.2 * 2), .062, .020)
for u in np.linspace(0, 1, 7):                                    # crown, swept back
    x = -.27 + .54 * u
    lock((x * .6, .73, .12), (x, .82 - .2 * abs(u - .5), -.12), (x * 1.12, .55, -.33), .07, .05)
for s in (-1, 1):                                                 # sides
    lock((s * .27, .62, .12), (s * .37, .50, .08), (s * .338, .30, .085), .045, .016)
    lock((s * .28, .62, -.05), (s * .385, .48, -.08), (s * .335, .27, -.12), .055, .03)
def hair(p):
    d = np.maximum(ell(p, V(0, .405, -.055), V(.362, .385, .362)), -(p[..., 1] - .40 + np.clip(p[..., 2] + .10, -1, 1) * -0.75))
    for a, b, r0, r1 in LOCKS: d = smin(d, cap(p, a, b, r0, r1), .022)
    ang = np.arctan2(p[..., 0], p[..., 2]); return d + .0045 * np.sin(ang * 46 + p[..., 1] * 22)

def hoodie(p):
    m = MX(p)
    d = ell(p, V(0, -.98, -.06), V(.66, .52, .33))
    d = smin(d, cap(m, V(.34, -.62, -.07), V(.66, -.98, -.03), .19, .2), .14)
    q = p - V(0, -.40, -.055); q = np.stack([q[..., 0], q[..., 1] * .93 + q[..., 2] * .36, q[..., 2] * .93 - q[..., 1] * .36], -1)
    ring = np.sqrt((length(q[..., [0, 2]]) - .265) ** 2 + (q[..., 1] * .72) ** 2) - .088   # hood collar
    d = smin(d, ring, .055)
    d = smin(d, ell(p, V(0, -.44, -.30), V(.30, .20, .13)), .08)                               # hood down the back
    return d + .005 * np.sin(p[..., 1] * 30 + np.abs(p[..., 0]) * 24) * np.clip(np.abs(p[..., 0]) - .25, 0, .3) * 3

def white(p):
    m = MX(p)
    buds = np.minimum(ell(m, V(.372, .225, .035), V(.034, .036, .040)), cap(m, V(.380, .215, .058), V(.366, .085, .088), .0165))
    cords = np.minimum(cap(m, V(.085, -.50, .235), V(.098, -.62, .272), .013), cap(m, V(.098, -.62, .272), V(.088, -.80, .29), .013))
    return np.minimum(buds, cords)

parts = [(skin, 0, .0118), (hair, 1, .0118), (hoodie, 2, .0165), (white, 3, .0075)]
box = {0: ((-.5, -.45, -.5), (.5, .8, .5)), 1: ((-.5, .1, -.5), (.5, .95, .5)), 2: ((-1, -1.02, -.6), (1, -.1, .5)), 3: ((-.45, -.85, -.1), (.45, .35, .4))}

def grad(f, p, e=1.5e-3):
    g = np.stack([f(p + e * V(*(i == j for j in range(3)))) - f(p - e * V(*(i == j for j in range(3)))) for i in range(3)], -1)
    return g / np.maximum(length(g), 1e-9)[..., None]

def build(job):
    f, mat, gap = parts[job]; rng = np.random.default_rng(7 + job)
    lo, hi = map(np.array, box[mat]); pts = []
    for _ in range(5 if mat != 3 else 8):
        p = lo + rng.random((60000, 3)) * (hi - lo); d = f(p); p = p[np.abs(d) < .05]
        for _ in range(3): p = p - f(p)[:, None] * grad(f, p)
        pts.append(p[np.abs(f(p)) < 2.5e-3])
    p = np.concatenate(pts)
    others = [g for g, m2, _ in parts if m2 != mat]
    keep = np.all([g(p) > (-.0005 if mat != 3 else -.03) for g in others], 0) & (p[:, 1] > -1)
    p = p[keep]; rng.shuffle(p)
    grid, chosen = {}, []                                         # dart throwing: even spacing, no clumps
    for i, q in enumerate(p):
        k = tuple((q // gap).astype(int))
        if any(((p[j] - q) ** 2).sum() < gap * gap for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1) for j in grid.get((k[0] + a, k[1] + b, k[2] + c), ())): continue
        grid.setdefault(k, []).append(i); chosen.append(i)
    p = p[chosen]; n = grad(f, p); m = np.full(len(p), mat, np.uint8)
    if mat == 0:   # mouth line and brows read as drawn marks
        x, y = p[:, 0], p[:, 1]; front = p[:, 2] > .15
        smile = np.abs(y - (.060 + 1.5 * x * x)) < .0065; brow = np.abs(y - (.418 - .9 * (np.abs(x) - .145) ** 2 * 2)) < .013
        m[front & ((smile & (np.abs(x) < .095)) | (brow & (np.abs(np.abs(x) - .145) < .075)))] = 1
    if mat == 2:   # cursor emblem on the chest
        u, v = (p[:, 0] - .20) / .062, (p[:, 1] + .80) / .062
        inside = (v < 1 - .0) & (v > -1.1) & (u > -1) & (u < 1) & (v - 1 < -.45 * (u + 1)) & (v - 1 > -2.6 * (u + 1)) & ((v > .25 - .35 * u) | (v > 1 - 2.0 * (u + 1) - .0) & (u < .1))
        m[inside & (p[:, 2] > 0)] = 4
    print(f.__name__, len(p), flush=True); return p, n, m

if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex: out = list(ex.map(build, range(4)))
    P = np.concatenate([o[0] for o in out]); N = np.concatenate([o[1] for o in out]); M = np.concatenate([o[2] for o in out])
    rec = np.zeros(len(P), dtype=[("p", "<i2", 3), ("n", "i1", 3), ("m", "u1")])
    rec["p"] = np.round(P * 16000); rec["n"] = np.round(N * 127); rec["m"] = M
    dest = sys.argv[1]; rec.tofile(f"{dest}/avatar.bin"); json.dump({"count": len(P), "stride": rec.itemsize}, open(f"{dest}/avatar.json", "w")); print(len(P), rec.nbytes)
    if len(sys.argv) > 2:  # quick preview
        from PIL import Image
        im = np.zeros((900, 1500))
        for k, a in enumerate((0, .6, 2.4)):
            c, s = np.cos(a), np.sin(a); R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); q, n = P @ R.T, N @ R.T
            o = np.argsort(q[:, 2]); o = o[n[o, 2] > 0]
            lit = np.clip(n @ (V(-.45, .55, .7) / 1.0), 0, 1) * np.array([.95, .45, .6, 1.2, 1])[M] + .5 * np.clip(1 - n[:, 2], 0, 1) ** 3 + .05
            for i in o:
                X, Y = int(250 + 500 * k + q[i, 0] * 330), int(430 - q[i, 1] * 330); im[Y - 2:Y + 3, X - 2:X + 3] = lit[i]
        Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(sys.argv[2])

