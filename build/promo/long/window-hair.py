"""Hair that drifts in zero gravity, for 「밤의 지구와 함께하는 사티 짐노페디」 (the user, 2026-12-14:
"머리카락이 무중력에 흩날리는 애니메이션도 넣어줘"). Takes the cut painting (art/window.png, from
window-cut.py) and its hair mask (art/hair-mask.png: the teal hair, its dark underside included), and writes an 8-second loop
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
w = reg * np.clip((r - 80) / 170, 0, 1) ** 1.5  # still near the head, the headphones and the face
# The hair layer takes the hair's dark outline with it (the mask is only the teal fill): grown by 3 px.
ha = cv2.GaussianBlur(cv2.dilate((hair > 0).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 1.2)
FPS, SEC, A = 30, 8, 11.0  # 6 -> 11 px (the user, 2026-12-15: "머리카락이 좀 더 많이 움직이게 하고")
# HAIR=0: 하린 stays still and only the notebook floats (the user: "월광은 하린이 움직이지않는걸로 해서 만들자").
if os.environ.get('HAIR') == '0': A = 0.0
BOOKMOVE = os.environ.get('BOOK') != '0'  # BOOK=0: the notebook stays on the wall too (the user: "아니. 공책도 그대로 둬")
OUT = os.environ.get('OUT', os.path.join(art, 'window-hair.mov'))
# The notebook on the wall floats (the user: "위에 있는 책도 좀 둥둥 떠다니는 느낌 나게 해"): it is cut out along
# its outline, the wall behind it is filled in (inpaint), and each frame it is laid back a few pixels off,
# slowly bobbing and tilting.
BOOK = np.array([(352, 199), (456, 232), (500, 337), (392, 323)], np.int32)
bm = np.zeros((H, W), np.uint8); cv2.fillPoly(bm, [BOOK], 255)
bm = cv2.dilate(bm, np.ones((17, 17), np.uint8))  # with its outline and shadow, or they stay behind
base = im.copy()
# The hair is also taken out of the still painting (filled in from the wall around it), so the moving hair is
# laid over a room with no hair in it, not over its own still copy (the user, 2026-12-15: "머리가 이중이
# 되었잖아.. 애가 없는 판에다 애를 덧씌웠어야지").
hm = cv2.dilate((hair > 0).astype(np.uint8) * 255, np.ones((11, 11), np.uint8))
base[:, :, :3] = cv2.inpaint(im[:, :, :3], cv2.bitwise_or(bm, hm), 9, cv2.INPAINT_TELEA)
ba = cv2.GaussianBlur(bm.astype(np.float32) / 255, (0, 0), 1.0)
bcx, bcy = BOOK[:, 0].mean(), BOOK[:, 1].mean()
tmp = os.path.join(art, 'hair-frames'); os.makedirs(tmp, exist_ok=True)
for f in range(FPS * SEC):
    ph = 2 * np.pi * f / (FPS * SEC)
    dx = A * w * (np.sin(ph + 0.010 * yy + 0.006 * xx) + 0.35 * np.sin(2 * ph + 0.021 * yy + 1.1))
    dy = 0.7 * A * w * (np.sin(ph + 0.012 * xx + 2.0) + 0.3 * np.sin(2 * ph + 0.017 * xx + 0.4))
    # Only the hair moves: the warped hair (with its own warped mask) is laid over the still painting, so the
    # wall, face and headphones beside it stay put (the user, 2026-12-15: "머리카락을 흩날리라고 했더니, 공간을
    # 비틀었네": warping the whole region around the hair bent the room).
    mx, my = xx - dx, yy - dy
    wh = cv2.remap(im, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    wa = cv2.remap(ha, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)[..., None]
    M = cv2.getRotationMatrix2D((bcx, bcy), 2.2 * np.sin(ph + 0.6) * BOOKMOVE, 1.0)
    M[0, 2] += 3.0 * np.sin(ph + 1.3) * BOOKMOVE; M[1, 2] += 6.0 * np.sin(ph) * BOOKMOVE
    bk = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LINEAR).astype(np.float32)
    bka = cv2.warpAffine(ba, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
    fr = base.astype(np.float32) * (1 - wa) + wh * wa
    fr = (fr * (1 - bka) + bk * bka).astype(np.uint8)
    cv2.imwrite(os.path.join(tmp, f'{f:04d}.png'), fr)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(tmp, '%04d.png'),
                '-c:v', 'png', '-pix_fmt', 'rgba', OUT], check=True)
for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
os.rmdir(tmp)
print(OUT, FPS * SEC, 'frames')
