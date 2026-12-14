"""Cuts the black window out of a painting (build/promo/long/window.py): the dark area joined to the picture's
point (cx, cy) becomes transparent, its edge softened by a pixel; writes window.png and window-box.json (the
cut's bounding box) next to the output. Usage: python window-cut.py painting.png out-dir [cx cy]"""
import sys, json, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1920, 1080), Image.LANCZOS)
a = np.asarray(im).astype(int)
cx = int(float(sys.argv[3]) * 1920) if len(sys.argv) > 3 else 1200
cy = int(float(sys.argv[4]) * 1080) if len(sys.argv) > 4 else 520
dark = a.max(2) < 40
lab, _ = ndimage.label(dark)
win = lab == lab[cy, cx]
win = ndimage.binary_fill_holes(ndimage.binary_closing(win, iterations=3))
win = ndimage.binary_dilation(win, iterations=2)  # eat the dark anti-aliased rim
alpha = Image.fromarray(np.where(win, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
rgba = im.copy(); rgba.putalpha(alpha)
os.makedirs(out, exist_ok=True)
rgba.save(os.path.join(out, 'window.png'))
ys, xs = np.where(win)
box = {'x': int(xs.min()), 'y': int(ys.min()), 'w': int(xs.max() - xs.min() + 1) // 2 * 2, 'h': int(ys.max() - ys.min() + 1) // 2 * 2}
json.dump(box, open(os.path.join(out, 'window-box.json'), 'w'))
print(box, f'{win.mean() * 100:.1f}% of the frame')
