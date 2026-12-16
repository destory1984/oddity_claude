"""The window glass layer (art/glass.png) for build/promo/long/window.py compose: a dark rim just inside the
window's edge, fading over about 60 px, and a faint cool sheen over the glass. Made from the cut painting's
alpha (art/window.png, from window-cut.py), like the glass of the earlier window videos.
Usage: python window-glass.py <art dir>"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

art = sys.argv[1]
a = np.asarray(Image.open(os.path.join(art, 'window.png')))[..., 3]
win = a < 128
d = ndimage.distance_transform_edt(win)  # px from the window's edge, inside
rim = np.clip(1 - d / 62, 0, 1) ** 1.6 * 187
out = np.zeros(a.shape + (4,), np.uint8)
out[..., 0], out[..., 1], out[..., 2] = 10, 15, 30
sheen = win & (rim < 2)
out[..., 3] = np.where(win, rim, 0).astype(np.uint8)
out[sheen, 0], out[sheen, 1], out[sheen, 2], out[sheen, 3] = 220, 235, 255, 2
Image.fromarray(out).save(os.path.join(art, 'glass.png'))
print('glass.png', f'{win.mean() * 100:.1f}% window')
