"""Hair that drifts in zero gravity, for 「밤의 지구와 함께하는 사티 짐노페디」 (the user, 2026-12-14:
"머리카락이 무중력에 흩날리는 애니메이션도 넣어줘"). Takes the cut painting (art/window.png, from
window-cut.py) and its hair mask (art/hair-mask.png: the large teal areas), and writes an 8-second loop
(art/window-hair.mov, PNG frames with alpha) in which the hair is pushed by a slow, smooth wave: still at the
scalp, more toward the ends. window.py compose loops it in place of the still painting.
Usage: python window-hair.py <art dir> [cx cy]   (cx, cy: the middle of the head in pixels, 1920x1080)"""
import sys, os, subprocess, numpy as np, cv2
art = sys.argv[1]
cx, cy = (float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else (300.0, 420.0)
im = cv2.imread(os.path.join(art, 'window.png'), cv2.IMREAD_UNCHANGED)
hair = cv2.imread(os.path.join(art, 'hair-mask.png'), cv2.IMREAD_GRAYSCALE)
# Night in the room (the user, 2026-12-14: "방 안이 너무 밝다", then picked the lighter of two grades):
# darker and bluer, light from the window falling on the girl, a soft vignette.
_c = im[:, :, :3].astype(np.float32) / 255
_H, _W = _c.shape[:2]; _y, _x = np.mgrid[0:_H, 0:_W].astype(np.float32)
_light = np.clip(0.55 + 0.45 * np.exp(-((_x - 1150) / 900) ** 2 - ((_y - 520) / 700) ** 2), 0, 1)
_c = _c ** 1.25 * 0.62 * _light[..., None]
_c[..., 0] *= 1.10; _c[..., 2] *= 0.88  # BGR: bluer
_c *= (1 - 0.35 * np.clip(np.hypot((_x - _W / 2) / _W, (_y - _H / 2) / _H) * 1.6 - 0.3, 0, 1))[..., None]
im[:, :, :3] = (np.clip(_c, 0, 1) * 255).astype(np.uint8)
hair[:250] = 0  # the flowerpot's teal band
H, W = hair.shape
reg = cv2.GaussianBlur(cv2.dilate(hair, np.ones((15, 15), np.uint8)).astype(np.float32) / 255, (0, 0), 9)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.hypot(xx - cx, yy - cy)
w = reg * np.clip((r - 50) / 140, 0, 1) ** 1.3
FPS, SEC, A = 30, 8, 6.0
tmp = os.path.join(art, 'hair-frames'); os.makedirs(tmp, exist_ok=True)
for f in range(FPS * SEC):
    ph = 2 * np.pi * f / (FPS * SEC)
    dx = A * w * (np.sin(ph + 0.010 * yy + 0.006 * xx) + 0.35 * np.sin(2 * ph + 0.021 * yy + 1.1))
    dy = 0.7 * A * w * (np.sin(ph + 0.012 * xx + 2.0) + 0.3 * np.sin(2 * ph + 0.017 * xx + 0.4))
    fr = cv2.remap(im, xx - dx, yy - dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(os.path.join(tmp, f'{f:04d}.png'), fr)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(tmp, '%04d.png'),
                '-c:v', 'png', '-pix_fmt', 'rgba', os.path.join(art, 'window-hair.mov')], check=True)
for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
os.rmdir(tmp)
print(os.path.join(art, 'window-hair.mov'), FPS * SEC, 'frames')
