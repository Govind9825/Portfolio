"""Bakes a portrait photo + depth map + matte into the glyph cloud used by the hero.

usage: python scripts/bake-portrait.py <src.png> <depth.png> <matte.png> <out dir>
Writes portrait.bin (8 bytes per glyph: x, y, z as uint16, tone, glyph | size << 5 | accent << 6) and
portrait.webp (the still used before WebGL loads and with reduced motion).
"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

src, dep, mat, out = sys.argv[1:5]
RAMP = ".:-=+ic*xoe#%8@"
EDGE = "-/|\\"          # by edge direction, 0 / 45 / 90 / 135 degrees
GLYPHS = RAMP + EDGE

def arr(im): return np.asarray(im, np.float32) / 255
def blur(a, r): return arr(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)))

rgb = arr(Image.open(src).convert("RGB")); H, W, _ = rgb.shape
d = arr(Image.open(dep).convert("L").resize((W, H)))
m = arr(Image.open(mat).convert("RGBA"))[..., 3]
# Subject = near in depth, or matted as hair.
near = blur((d > 0.30).astype(np.float32), 1.5)
mask = (near > 0.5) & ((m > 0.25) | (np.arange(H)[:, None] > H * 0.55) | (near > 0.95))
mask &= ~((np.arange(H)[:, None] < H * 0.27) & (m < 0.35))
maskf = blur(mask.astype(np.float32), 2)

L = rgb @ np.array([.30, .59, .11], np.float32)
def norm_blur(a, r):
    w = blur(mask.astype(np.float32), r) + 1e-3
    return blur(a * mask, r) / w
# Local contrast: keeps the eyes and mouth crisp and pulls hair and jacket out of black.
base = norm_blur(L, 42)
detail = L - norm_blur(L, 7)
fine = L - norm_blur(L, 2.2)
tone = 0.60 * np.power(np.clip(L, 0, 1), 0.80) + 0.40 * np.clip(0.42 + (L - base) * 1.35, 0, 1) * np.clip(0.35 + base, 0, 1)
tone = tone + detail * 1.15 + fine * 2.2
rim = np.clip(1 - blur(mask.astype(np.float32), 9), 0, 1) * 2
# S-curve on skin: deeper shadows, brighter planes.
f = blur(np.clip((L - 0.16) / 0.62, 0, 1), 0.6); f = 0.4 * f * f * (3 - 2 * f) + 0.6 * f ** 0.85
skin = blur((mask & (rgb[..., 0] - rgb[..., 2] > .07) & (np.arange(H)[:, None] < H * .72) & (np.arange(H)[:, None] > H * .2)).astype(np.float32), 6)
tone = tone * (1 - skin) + skin * np.clip(0.08 + 0.80 * f + detail * 0.95 + fine * 2.4, 0, 1)
# Lips are mid-toned, not black. Without this the smile's corners turn into a frown.
Yn, Xn = np.mgrid[0:H, 0:W]
lips = np.exp(-(((Xn / W - .457) / .085) ** 4 + ((Yn / H - .447) / .040) ** 4)).astype(np.float32)
soft = np.clip(0.30 + 0.62 * np.clip((L - 0.16) / 0.62, 0, 1) ** 0.8 + detail * 0.55 + fine * 1.2, 0, 1)
tone = tone * (1 - lips) + soft * lips
tone = np.clip(tone + np.clip(rim, 0, 1) * 0.10 * (L < 0.35), 0.0, 1) * mask

gs = blur(np.clip(L, 0, 1), 1.4)
gy, gx = np.gradient(gs); mag = np.hypot(gx, gy) * (blur(mask.astype(np.float32), 3) > 0.9)
ang = (np.degrees(np.arctan2(gy, gx)) + 90) % 180

hsv = np.asarray(Image.open(src).convert("HSV"), np.float32)
yy, xx = np.mgrid[0:H, 0:W]
accent = ((hsv[..., 0] > 232) | (hsv[..., 0] < 8)) & (hsv[..., 1] > 105) & (hsv[..., 2] > 90) & (yy > H * .75) & (xx > W * .58) & (xx < W * .78)

# Relief: compressed overall depth, exaggerated features, sides rolled back.
# Float maths and 16-bit output: 8-bit depth leaves visible contour lines on the skin.
def smooth(a, r):
    k = np.exp(-0.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum()
    for ax in (0, 1): a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 3 * r, mode="edge"), k, "valid"), ax, a)
    return a
fm = mask.astype(np.float64)
def inside(a, r): return smooth(a * fm, r) / (smooth(fm, r) + 1e-4)
ds = inside(d, 4)
low = inside(d, 38)
z = 0.42 * (low - 0.5) + 1.9 * (ds - low) + 0.55 * smooth(fm, 46)
lo, hi = np.percentile(z[mask], [0.5, 99.5]); z = np.clip((z - lo) / (hi - lo), 0, 1)

# Quadtree: small glyphs where the photo has detail, larger ones where it is calm.
cells = []
# Skin above the collar is always sampled at the finest size, so the face reads as one surface.
face = (blur((mask & (rgb[..., 0] - rgb[..., 2] > .07) & (yy < H * .72)).astype(np.float32), 5) > .35) & (yy > H * .2) & (yy < H * .72)
def visit(x, y, s):
    sl = np.s_[y:y + s, x:x + s]
    cov = mask[sl].mean() if mask[sl].size else 0
    if cov == 0: return
    if s > 3:
        t = tone[sl]; limit = 0 if face[sl].any() else 0.07
        if s > 6 or cov < 0.9 or t.std() > limit or accent[sl].any():
            h = s // 2
            for ox, oy in ((0, 0), (h, 0), (0, h), (h, h)): visit(x + ox, y + oy, h)
            return
    if cov < 0.5 or y + s > H or x + s > W: return
    cells.append((x + s / 2, y + s / 2, s, float(tone[sl].mean()), float(z[sl].mean()), float(mag[sl].max()),
                  float(ang[sl].flat[mag[sl].argmax()]), bool(accent[sl].mean() > .5)))
for y in range(0, H, 12):
    for x in range(0, W, 12): visit(x, y, 12)

rec = bytearray(); N = len(RAMP); draw = []
for cx, cy, s, t, zz, g, a, ac in cells:
    if t < 0.045: continue
    if g > (0.085 if s == 3 else 0.05) and 0.12 < t < 0.8: gi = N + int(((a + 22.5) % 180) // 45)
    else: gi = min(N - 1, int(t * N))
    size = 0 if s <= 3 else 1
    X, Y = int(cx / W * 65535), int(cy / H * 65535)
    rec += X.to_bytes(2, "little") + Y.to_bytes(2, "little") + int(zz * 65535).to_bytes(2, "little") + bytes([int(t * 255), gi | size << 5 | (64 if ac else 0)])
    draw.append((cx, cy, s, t, gi, ac))
open(f"{out}/portrait.bin", "wb").write(rec)
json.dump({"count": len(draw), "aspect": W / H, "glyphs": GLYPHS, "cell": 3 / W}, open(f"{out}/portrait.json", "w"))

K = 3; im = Image.new("RGBA", (W * K, H * K), (0, 0, 0, 0)); p = ImageDraw.Draw(im)
fonts = {s: ImageFont.truetype("C:/Windows/Fonts/consolab.ttf", int(s * K * 1.75)) for s in (3, 6)}
for cx, cy, s, t, gi, ac in draw:
    v = min(1, 0.12 + t * 1.15); c = (255, 107, 134) if ac else (245, 245, 247)
    q = s * K / 2; p.rectangle((cx * K - q, cy * K - q, cx * K + q - 1, cy * K + q - 1), fill=(*c, int(255 * 0.34 * t)))
    p.text((cx * K, cy * K), GLYPHS[gi], font=fonts[s], fill=(*c, int(255 * v)), anchor="mm")
im.resize((W, H), Image.LANCZOS).save(f"{out}/portrait.webp", quality=60, alpha_quality=50, method=6)
print(len(draw), "glyphs", len(rec), "bytes")
