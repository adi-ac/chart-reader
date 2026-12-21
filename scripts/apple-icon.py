"""apple-icon.png, 180 x 180, from Adi's 1024px app icon (design/brand/app-icon.png, 2026-12-21).

The app icon has transparent rounded corners, and iOS rounds a touch icon itself and paints
transparency black. So the corners are filled with the tile's own color at each height: the
gradient is read from the tile's plain left and right sides, clear of the mark, its shadows and
the lit rim, fitted, and carried to the top and bottom. The result is opaque RGB.

    python3 scripts/apple-icon.py      (needs Pillow and numpy)
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "design/brand/app-icon.png"
OUT = ROOT / "src/app/apple-icon.png"
SIZE = 180

icon = Image.open(SOURCE).convert("RGBA")
w, h = icon.size
px = np.asarray(icon).astype(float)

# The tile's plain color down its sides, as shares of the icon's size.
sides = np.r_[int(0.13 * w) : int(0.17 * w), int(0.84 * w) : int(0.87 * w)]
rows = np.arange(int(0.08 * h), int(0.92 * h))
band = px[rows][:, sides]
assert band[..., 3].min() == 255, "the sampled sides should be opaque"
plain = np.median(band[..., :3], axis=1)

# A quadratic per channel; clamped to the sampled range past its ends, so it can't run off.
y = np.arange(h)
at = np.clip(y, rows[0], rows[-1])
fill = np.stack([np.polyval(np.polyfit(rows, plain[:, c], 2), at) for c in range(3)], axis=1)
under = np.broadcast_to(np.clip(fill, 0, 255).round()[:, None, :], (h, w, 3)).astype(np.uint8)

square = Image.fromarray(under, "RGB").convert("RGBA")
square.alpha_composite(icon)
square.convert("RGB").resize((SIZE, SIZE), Image.LANCZOS).save(OUT, optimize=True)
print(f"{OUT.relative_to(ROOT)}: {SIZE}px, from {SOURCE.relative_to(ROOT)}; fill {fill[0].round()} to {fill[-1].round()}")
