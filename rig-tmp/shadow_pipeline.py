#!/usr/bin/env python3
"""THE SHADOW FIGURE PIPELINE (owner orders 2026-12-14 16:09 CST):
the generated shadow figure, flipped to the seat's standing
presentation (staff on the right, as the seat has always stood),
measured in its own pixels (face void, mouth ember, staff sun),
matted with a REAL alpha (rembg + the house solidify road from
tools/matting/matte.py), a full radial falloff baked in so every
edge and corner is transparent, and the speaking sheets built
from the one frame — the figure stands steady while he speaks;
the mouth light does the talking.
"""
import json
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, "/home/hatch/workspace/tools/matting")
from matte import solidify, bright_union  # noqa: E402

SRC = "/home/hatch/workspace/seatgen-2026-12-14/media-generation-seat-shadow-figure-0-d517093b-5403-4242-869a-eb9a219e55d2.webp"
OUT = "/home/hatch/workspace/augixvi-sayroad/public/seat-shadow-presence"

im = Image.open(SRC).convert("RGB").transpose(Image.FLIP_LEFT_RIGHT)
W, H = im.size
rgb = np.asarray(im).astype(np.float32)
lum = rgb.max(axis=2)
R, G, B = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
print(f"asset {W}x{H}")

# ---------------- measurements (asset fractions) ----------------
# FACE VOID: the enclosed near-black mass inside the hood. Search
# the head region; the void is the large dark component that does
# not touch the region's top/left/right edges (the ground does).
y0, y1 = int(0.02 * H), int(0.34 * H)
x0, x1 = int(0.26 * W), int(0.74 * W)
region = lum[y0:y1, x0:x1]
dark = region < 10
lab, n = ndimage.label(dark)
void = None
for k in range(1, n + 1):
    comp = lab == k
    if comp.sum() < 0.004 * dark.size:
        continue
    touches = (
        comp[0, :].any() or comp[:, 0].any() or comp[:, -1].any()
    )
    if touches:
        continue
    if void is None or comp.sum() > void.sum():
        void = comp
if void is None:
    raise SystemExit("no enclosed void found")
ys, xs = np.nonzero(void)
void_cx = (xs.mean() + x0) / W
void_top = (ys.min() + y0) / H
void_bot = (ys.max() + y0) / H
void_cy = (ys.mean() + y0) / H
print(f"void: center x {void_cx:.4f}, centroid y {void_cy:.4f}, spans y {void_top:.4f}..{void_bot:.4f}")

# MOUTH EMBER: the red smolder inside the hood's shadow. The
# mouth light's seat follows the standing method of the seat's
# measures: its X is the VOID's own center (the mouth sits on
# the face's center line, not on the brightest coal — the
# hood's red lining otherwise drags the pick to one side), and
# its Y is the ember cloud's heart inside the void — the
# red-dominant cluster within the void's own box, weighted by
# redness.
ys_, xs_ = np.nonzero(void)
vx0, vx1 = int(xs_.min() + x0), int(xs_.max() + x0)
vy0, vy1 = int(ys_.min() + y0), int(ys_.max() + y0)
red = (R > 40) & (R > 1.4 * np.maximum(G, B))
mask = np.zeros_like(red)
mask[vy0 : vy1 + int(0.02 * H), vx0:vx1] = True
red = red & mask
lab, n = ndimage.label(red)
ember = None
for k in range(1, n + 1):
    comp = lab == k
    if ember is None or comp.sum() > ember.sum():
        ember = comp
eys, exs = np.nonzero(ember)
wts = (R[ember] - np.maximum(G[ember], B[ember])).astype(np.float64)
ember_y = float(np.average(eys, weights=wts)) / H
ember_x = void_cx  # the mouth sits on the void's center line
print(f"ember (mouth light seat): x {ember_x:.4f} (void center), y {ember_y:.4f} (ember heart), px {int(ember.sum())}")

# STAFF SUN: the radiant disc at the staff's top (right side
# after the flip) — the tight bright-warm cluster.
sun = (lum > 205) & (R > 170) & (G > 110) & (B < 0.8 * R)
sun[int(0.30 * H) :, :] = False
sun[:, : int(0.55 * W)] = False
sys_, xs_ = np.nonzero(sun)
wts = lum[sun].astype(np.float64)
sun_x = float(np.average(xs_, weights=wts)) / W
sun_y = float(np.average(sys_, weights=wts)) / H
print(f"sun centroid: x {sun_x:.4f}, y {sun_y:.4f}, px {int(sun.sum())}")

# ---------------- alpha (the house matting road) ----------------
try:
    from rembg import new_session, remove

    session = new_session("u2net_human_seg")
    mask = remove(im, session=session, only_mask=True)
    if isinstance(mask, list):
        mask = mask[0]
    a_model = np.asarray(mask.convert("L"), dtype=np.float32)
    print("rembg alpha: ok")
except Exception as exc:  # the seed road alone still stands
    print(f"rembg unavailable ({exc}); seed road only")
    a_model = np.zeros((H, W), dtype=np.float32)

a = solidify(a_model, rgb)
a = bright_union(a, rgb)
a = np.where(a < 10, 0, a)
a = np.where(a > 245, 255, a)

# FULL RADIAL FALLOFF, baked: solid at the figure's mass, gone at
# every edge and corner — no rectangle can survive it.
subj = a > 32
cys, cxs = np.nonzero(subj)
ccx, ccy = cxs.mean(), cys.mean()
yy, xx = np.mgrid[0:H, 0:W]
rx = (xx - ccx) / (0.60 * W)
ry = (yy - ccy) / (0.60 * H)
r = np.sqrt(rx * rx + ry * ry)
t = np.clip((1.0 - r) / 0.38, 0.0, 1.0)
fall = t * t * (3 - 2 * t)  # smoothstep
a = a * fall
# and the outermost frame lines are zero, whatever the smoke did
fx = np.minimum(xx, W - 1 - xx) / (0.045 * W)
fy = np.minimum(yy, H - 1 - yy) / (0.045 * H)
a = a * np.clip(np.minimum(fx, fy), 0.0, 1.0)

# decontaminate (composited on pure black: F = C / alpha, gain capped)
af = a / 255.0
safe = np.maximum(af, 0.30)
fg = np.clip(rgb / safe[:, :, None], 0, 255)
fg = np.where(af[:, :, None] > 0.02, fg, 0.0)
rgba = np.dstack([fg, a]).astype(np.uint8)
matted = Image.fromarray(rgba, "RGBA")

import os

os.makedirs(OUT, exist_ok=True)
im.save(f"{OUT}/figure.webp", quality=92)
matted.save(f"{OUT}/standing.webp", quality=90)

# ---------------- speaking sheets: the one frame, steady ----------------
FRAME_W, FRAME_H = 384, 768
frame = matted.resize((FRAME_W, FRAME_H), Image.LANCZOS)
sheet = Image.new("RGBA", (FRAME_W * 10, FRAME_H * 5), (0, 0, 0, 0))
for row in range(5):
    for col in range(10):
        sheet.paste(frame, (col * FRAME_W, row * FRAME_H))
for i in range(5):
    sheet.save(f"{OUT}/speaking-sheet-{i}.webp", quality=90)

# openness of the still's mouth: the ember's own glow mass in the
# mouth box of the frame, on the old profile's scale (a resting
# ember, never an open mouth) — measured, not assigned.
fa = np.asarray(frame).astype(np.float32)
fR, fG, fB = fa[:, :, 0], fa[:, :, 1], fa[:, :, 2]
mx, my = int(ember_x * FRAME_W), int(ember_y * FRAME_H)
box = (
    slice(max(0, my - int(0.035 * FRAME_H)), my + int(0.035 * FRAME_H)),
    slice(max(0, mx - int(0.07 * FRAME_W)), mx + int(0.07 * FRAME_W)),
)
glow = np.clip((fR[box] - np.maximum(fG[box], fB[box])) / 255.0, 0, 1)
openness = float(glow.mean())
print(f"mouth openness of the still frame: {openness:.4f}")

# ---------------- magenta-backer probe ----------------
mag = Image.new("RGBA", (W, H), (255, 0, 255, 255))
comp = np.asarray(Image.alpha_composite(mag, matted)).astype(int)
alpha = rgba[:, :, 3]
probe = {
    "corner_alpha": [
        int(alpha[0, 0]),
        int(alpha[0, W - 1]),
        int(alpha[H - 1, 0]),
        int(alpha[H - 1, W - 1]),
    ],
    "edge_mid_alpha": [
        int(alpha[0, W // 2]),
        int(alpha[H - 1, W // 2]),
        int(alpha[H // 2, 0]),
        int(alpha[H // 2, W - 1]),
    ],
    "center_alpha": int(alpha[int(ccy), int(ccx)]),
    "pct_alpha_zero": float((alpha == 0).mean() * 100),
    "pct_alpha_solid": float((alpha >= 250).mean() * 100),
    "corner_pixel_on_magenta": comp[2, 2, :3].tolist(),
    "void_alpha": int(alpha[int(void_cy * H), int(void_cx * W)]),
    "sun_alpha": int(alpha[int(sun_y * H), int(sun_x * W)]),
}
print(json.dumps(probe, indent=1))
print(
    json.dumps(
        {
            "void_cx": round(void_cx, 4),
            "void_cy": round(void_cy, 4),
            "ember_x": round(ember_x, 4),
            "ember_y": round(ember_y, 4),
            "sun_x": round(sun_x, 4),
            "sun_y": round(sun_y, 4),
            "openness": round(openness, 4),
        }
    )
)
