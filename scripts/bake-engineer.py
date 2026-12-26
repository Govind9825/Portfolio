"""Sculpts the hero figure, an engineer seen from behind, as signed distance fields and samples the surface.

usage: python scripts/bake-engineer.py public/portrait [preview.png]
Units are metres on a 1.77 m person who faces -z; the camera is behind him at +z.
Writes engineer.bin, 10 bytes per point: x y z (int16, 1 unit = 16000), nx ny nz (int8), material (uint8).
Materials: 0 skin, 1 hair, 2 jacket, 3 headphones.
"""
import json, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np

V = lambda *a: np.array(a, float)
length = lambda p: np.sqrt((p * p).sum(-1))
MX = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)
def ell(p, c, r):
    q = (p - c) / r; k0 = length(q); k1 = length(q / r)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cap(p, a, b, r0, r1=None):
    r1 = r0 if r1 is None else r1
    ba = b - a; h = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1)
    return length(p - a - h[..., None] * ba) - (r0 + (r1 - r0) * h)
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)

SHOULDER, ELBOW, WRIST = V(.192, 1.402, .004), V(.318, 1.190, -.095), V(.300, 1.372, -.330)
# (elbow, wrist) per side: his right hand reaches up to a screen, his left swipes low.
RIGHT, LEFT = (V(.312, 1.212, -.120), V(.262, 1.428, -.345)), (V(.330, 1.158, -.085), V(.372, 1.268, -.335))

def turned(p):
    """Head turned a little to his right and tipped down, pivoting at the neck."""
    q = p - V(0, 1.54, 0); a, b = .24, .07
    x = q[..., 0] * np.cos(a) - q[..., 2] * np.sin(a); z = q[..., 0] * np.sin(a) + q[..., 2] * np.cos(a)
    y = q[..., 1] * np.cos(b) + z * np.sin(b); z = z * np.cos(b) - q[..., 1] * np.sin(b)
    w = np.clip((p[..., 1] - 1.50) / .08, 0, 1)[..., None]
    return p * (1 - w) + (np.stack([x, y, z], -1) + V(0, 1.54, 0)) * w

def jacket(p):
    m = MX(p); x, y, z = m[..., 0], p[..., 1], p[..., 2]
    d = ell(p, V(0, 1.300, -.006), V(.168, .185, .112))                        # ribcage
    d = smin(d, ell(p, V(0, 1.080, -.002), V(.146, .180, .100)), .06)          # waist
    d = smin(d, cap(m, V(.045, 1.492, .008), V(.176, 1.430, .008), .046, .050), .045)  # trapezius
    d = smin(d, ell(m, V(.198, 1.396, .002), V(.062, .074, .064)), .035)       # shoulder
    d = smin(d, ell(m, V(.092, 1.350, .070), V(.058, .090, .030)), .085)       # shoulder blade
    d = d + .010 * np.exp(-(x / .016) ** 2) * np.clip((1.46 - y) * 6, 0, 1) * (z > 0)  # spine
    for sign, (elbow, wrist) in ((1, RIGHT), (-1, LEFT)):
        q = p * V(sign, 1, 1); axis = (wrist - elbow) / np.linalg.norm(wrist - elbow)
        arm = smin(cap(q, SHOULDER, elbow, .057, .047), cap(q, elbow, wrist, .047, .034), .03)
        folds = np.sin(q[..., 1] * 95 + q[..., 2] * 60 + q[..., 0] * 20) * np.exp(-(length(q - elbow) / .085) ** 2) * .0042
        d = smin(d, arm - folds, .028)
        cuff = np.abs(length(np.cross(q - wrist, axis)) - .034) - .005
        d = np.minimum(d, np.maximum(cuff, np.abs((q - wrist) @ axis) - .013))
    ring = np.sqrt((x / 1.02) ** 2 + ((z - .006) / 1.0) ** 2)                      # stand-up collar
    collar = np.maximum(np.abs(ring - (.078 - .22 * (y - 1.49))) - .009, np.abs(y - 1.518) - .036)
    d = smin(d, collar, .014)
    drape = .0022 * np.sin(x * 70 + y * 34) * np.clip((1.30 - y) * 5, 0, 1) + .0018 * np.sin(y * 78 - x * 62)
    yoke = .0030 * np.exp(-((y - (1.405 - .10 * x)) / .0030) ** 2) * (z > 0)       # back seam
    return d + drape + yoke

def skin(p):
    hands = np.where(p[..., :1] > 0, p - (RIGHT[1] - WRIST), p * V(-1, 1, 1) - (LEFT[1] - WRIST)); away = np.abs(p[..., 0]) < .15
    p = turned(p); m = MX(p)
    d = cap(p, V(0, 1.515, .000), V(0, 1.590, -.002), .055, .054)
    d = smin(d, ell(p, V(0, 1.655, -.002), V(.075, .098, .097)), .03)
    d = smin(d, ell(p, V(0, 1.597, -.040), V(.057, .068, .060)), .03)             # jaw
    d = smin(d, ell(m, V(.022, 1.560, .036), V(.013, .040, .014)), .02)              # neck tendons
    m = hands
    palm = ell(m, V(.297, 1.424, -.352), V(.036, .047, .017))
    palm = smin(palm, cap(m, WRIST, V(.298, 1.405, -.345), .026, .024), .018)
    for (bx, by, bz), (kx, ky, kz), (tx, ty, tz), r in [
        ((.268, 1.455, -.357), (.262, 1.490, -.372), (.260, 1.514, -.394), .0084),  # index, reaching for the glass
        ((.287, 1.463, -.356), (.285, 1.500, -.368), (.284, 1.527, -.387), .0088),
        ((.306, 1.460, -.354), (.309, 1.493, -.362), (.311, 1.517, -.376), .0084),
        ((.324, 1.448, -.351), (.331, 1.473, -.356), (.336, 1.491, -.365), .0074),
        ((.274, 1.415, -.358), (.250, 1.432, -.376), (.243, 1.452, -.392), .0098)]:  # thumb
        palm = smin(palm, np.minimum(cap(m, V(bx, by, bz), V(kx, ky, kz), r, r * .95), cap(m, V(kx, ky, kz), V(tx, ty, tz), r * .95, r * .8)), .006)
    return np.minimum(d, np.where(away, 1.0, palm))

def hair(p):
    p = turned(p)
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    d = ell(p, V(0, 1.668, .004), V(.0835, .100, .1045))
    d = smin(d, ell(p, V(-.008, 1.742, -.040), V(.066, .036, .062)), .03)          # volume on top, swept across
    d = smin(d, ell(p, V(.018, 1.752, .010), V(.058, .030, .060)), .025)
    # Short back and sides: it fades into the neck instead of stopping at a line.
    fade = np.clip((1.640 - y) / .055, 0, 1); d = d + fade ** 2 * .0125
    d = np.maximum(d, 1.578 - y + np.clip(-z - .02, 0, 1) * 1.4)
    ang = np.arctan2(x, z); top = np.clip((y - 1.66) * 12, 0, 1)
    clump = np.sin(ang * 13 + y * 60 + 2.2 * np.sin(y * 45 + ang * 3)) * .5 + np.sin(ang * 23 - y * 95 + 1.7 * np.sin(ang * 5)) * .3 + np.sin(x * 210 + z * 160) * .2
    return d - clump * (.0016 + .0060 * top)

def phones(p):
    p = turned(p)
    m = MX(p); x, y, z = p[..., 0], p[..., 1], p[..., 2]
    r = np.sqrt((x / .0955) ** 2 + ((y - 1.655) / .1240) ** 2)
    band = np.maximum(np.maximum(np.abs(r - 1) * .105 - .0055, np.abs(z + .004) - .0135), 1.668 - y)
    cup = np.maximum(ell(m, V(.0945, 1.645, -.006), V(.027, .046, .040)), .078 - m[..., 0])
    ring = np.sqrt((length(np.stack([(y - 1.645) / 1.15, z + .006], -1)) - .027) ** 2 + (m[..., 0] - .1175) ** 2) - .0028
    arm = cap(m, V(.1005, 1.690, -.004), V(.0985, 1.655, -.005), .0065)
    return np.minimum(np.minimum(smin(band, arm, .006), cup), ring)

PARTS = [(skin, 0, .0034), (hair, 1, .0032), (jacket, 2, .0043), (phones, 3, .0026)]
BOX = {0: ((-.46, 1.25, -.46), (.42, 1.78, .12)), 1: ((-.13, 1.55, -.15), (.13, 1.80, .14)), 2: ((-.44, 1.00, -.40), (.42, 1.56, .14)), 3: ((-.15, 1.57, -.10), (.15, 1.81, .08))}

def grad(f, p, e=6e-4):
    g = np.stack([f(p + e * np.eye(3)[i]) - f(p - e * np.eye(3)[i]) for i in range(3)], -1)
    return g / np.maximum(length(g), 1e-9)[..., None]

def build(job):
    f, mat, gap = PARTS[job]; rng = np.random.default_rng(7 + job)
    lo, hi = map(np.array, BOX[mat]); pts, need = [], int(6.5e-5 / gap ** 2 * 26000)
    while sum(map(len, pts)) < need and len(pts) < 60:
        p = lo + rng.random((90000, 3)) * (hi - lo); d = f(p); p = p[np.abs(d) < .016]
        for _ in range(3): p = p - f(p)[:, None] * grad(f, p)
        pts.append(p[np.abs(f(p)) < 6e-4])
    p = np.concatenate(pts)
    others = [g for g, m2, _ in PARTS if m2 != mat]
    keep = np.all([g(p) > -.0004 for g in others], 0) & (p[:, 1] > 1.02); p = p[keep]
    n = grad(f, p); p = p[n[:, 2] > -.55]                          # the camera never sees his front
    rng.shuffle(p); grid, chosen, q = {}, [], (p / gap).astype(int).tolist(); P = p.tolist(); g2 = gap * gap
    near = [(a, b, c) for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1)]
    for i, (a, b, c) in enumerate(q):
        x, y, z = P[i]; ok = True
        for da, db, dc in near:
            for j in grid.get((a + da, b + db, c + dc), ()):
                u, v, w = P[j]
                if (u - x) ** 2 + (v - y) ** 2 + (w - z) ** 2 < g2: ok = False; break
            if not ok: break
        if ok: grid.setdefault((a, b, c), []).append(i); chosen.append(i)
    p = p[chosen]; print(f.__name__, len(p), flush=True)
    return p, grad(f, p), np.full(len(p), mat, np.uint8)

if __name__ == "__main__":
    with ProcessPoolExecutor(3) as ex: out = list(ex.map(build, range(4)))
    P, N, M = (np.concatenate([o[k] for o in out]) for k in range(3))
    W = np.stack([P[:, 0], P[:, 1] - 1.595, P[:, 2]], -1) * 1.75     # metres to scene units
    rec = np.zeros(len(P), dtype=[("p", "<i2", 3), ("n", "i1", 3), ("m", "u1")])
    rec["p"] = np.round(W * 16000); rec["n"] = np.round(N * 127); rec["m"] = M
    dest = sys.argv[1]; rec.tofile(f"{dest}/engineer.bin")
    json.dump({"count": len(P), "stride": rec.itemsize}, open(f"{dest}/engineer.json", "w")); print(len(P), rec.nbytes)
    if len(sys.argv) > 2:
        from PIL import Image
        im = np.zeros((900, 1500))
        for k, a in enumerate((0, .55)):
            c, s = np.cos(a), np.sin(a); R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); q, n = W @ R.T, N @ R.T
            o = np.argsort(q[:, 2]); o = o[n[o, 2] > 0]
            rim = np.clip(1 - n[:, 2], 0, 1) ** 2.2; key = np.clip(n @ V(-.5, .6, .62), 0, 1)
            lit = key * np.array([.62, .22, .30, .5])[M] + rim * .8 + .03
            for i in o:
                X, Y = int(375 + 750 * k + q[i, 0] * 560), int(330 - q[i, 1] * 560); 
                if 1 < Y < 897 and 1 < X < 1497: im[Y - 1:Y + 2, X - 1:X + 2] = lit[i]
        Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(sys.argv[2])
