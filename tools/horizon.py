"""Gera assets/horizon.webp: horizonte de um planeta com um meridiano de luz."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

W, H = 2400, 1300
rng = np.random.default_rng(7)
y, x = np.mgrid[0:H, 0:W].astype(np.float32)

# Planeta: círculo enorme cujo topo fica a 46% da altura
R = 3.1 * W
cx, cy = W * 0.5, H * 0.46 + R
d = np.hypot(x - cx, y - cy) - R          # <0 dentro do planeta
bg = np.array([15, 15, 14], np.float32) / 255

def glow(dist, width):
    return np.exp(-(dist / width) ** 2)

# Limbo: núcleo marfim, halo argila por fora, véu frio por dentro
limb_core = glow(d, 6)
outside = d > 0
limb_warm = np.where(outside, glow(d, 34), glow(d, 5))
limb_haze = np.where(outside, glow(d, 150), 0) * 0.32
limb_inner = np.where(outside, 0, glow(d, 30)) * 0.4

ivory = np.array([250, 244, 228]) / 255
clay = np.array([217, 119, 87]) / 255
kraft = np.array([212, 162, 127]) / 255
cool = np.array([120, 130, 150]) / 255

# Brilho mais forte no ponto onde o meridiano encontra o horizonte
mx = W * 0.3
sun_y = cy - np.sqrt(R**2 - (mx - cx) ** 2)
along = np.exp(-((x - mx) / (W * 0.42)) ** 2) * 0.75 + 0.25

img = bg + 0 * x[..., None]
img += limb_haze[..., None] * clay * along[..., None] * 0.7
img += limb_warm[..., None] * kraft * along[..., None]
img += limb_inner[..., None] * cool * along[..., None]
img += limb_core[..., None] * ivory * (0.35 + along[..., None])

# Meridiano: meia elipse que desce do ponto de luz pela superfície do planeta
ry, rx = H * 1.25, W * 0.11
e = np.hypot((x - mx) / rx, (y - (sun_y + ry)) / ry)
fade = np.clip(1 - (y - sun_y) / (H * 0.62), 0, 1) ** 1.6
mer = glow((e - 1) * rx, 1.5) * (y > sun_y) * (x < mx + 2) * fade
img += mer[..., None] * (ivory * 0.5 + clay * 0.3)
beam = glow(x - mx, 1.2) * np.exp(-np.abs(y - sun_y) / 90) * (y < sun_y)
img += beam[..., None] * ivory * 0.45

# Flare no cruzamento
r = np.hypot(x - mx, y - sun_y)
ang = np.arctan2(y - sun_y, x - mx)
rays = 0.6 + 0.4 * np.cos(ang * 18) ** 10
flare = np.exp(-r / 14) * 1.2 + np.exp(-r / 60) * 0.4 * rays + np.exp(-r / 260) * 0.2
img += flare[..., None] * (ivory * 0.6 + clay * 0.4)

# Grão
img += rng.normal(0, 0.022, (H, W, 1)) * (0.25 + np.clip(img.mean(-1, keepdims=True) * 2.5, 0, 1))
img = np.clip(img, 0, 1) ** (1 / 1.05)

out = Path(sys.argv[1] if len(sys.argv) > 1 else 'assets/horizon.webp')
Image.fromarray((img * 255).astype(np.uint8)).save(out, quality=82, method=6)
print(out, out.stat().st_size // 1024, 'KiB')
