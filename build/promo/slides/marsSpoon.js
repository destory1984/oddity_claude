// The Short 화성의 숟가락 (build/promo/marsSpoon-lines.json), drawn by build/promo/slides.cjs: one part
// to each line. Real photos, all NASA/JPL-Caltech/MSSS (public domain; sources in THIRD-PARTY.md):
// Curiosity's left Mastcam frame of sol 1089 (2015-08-30, 1089ML0048420010500151E01, upscaled 4x with
// Upscayl) as spoonFull, its corner round the 'spoon' as spoonClose (810 x 1440, so it covers the
// canvas at exactly 4/3), and the Buckskin selfie of August 2015 (PIA19807) cut as spoonSelfie.
// The size (about 3 m away, 10 → 20 cm long) was worked out from the frame's PDS camera model
// (assets/codex/marsSpoon); no drawn-scene badge (the user, 2026-12-14: "이제 이런거 넣지마").
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', SAND = 'rgb(235,200,150)';
const WORDS = {
  ko: { credit: '사진: NASA/JPL-Caltech/MSSS', sol: '2015년 8월 30일 · 큐리오시티', handle: '손잡이', head: '머리', shadow: '그림자',
    spoon: '숟가락', full: '같은 사진 전체', camera: '카메라', selfie: '2015년 8월 큐리오시티 셀카', away: '숟가락까지 약 3m',
    cm: 'cm', pencil: '연필 (약 17cm)', thin: '손잡이 굵기 약 3mm', soft: '무른 바위', hard: '단단한 얇은 층', wind: '모래 바람' },
  en: { credit: 'Photo: NASA/JPL-Caltech/MSSS', sol: '30 August 2015 · Curiosity', handle: 'Handle', head: 'Bowl', shadow: 'Shadow',
    spoon: 'Spoon', full: 'The whole photo', camera: 'Camera', selfie: 'Curiosity selfie, August 2015', away: 'About 3 m to the spoon',
    cm: 'cm', pencil: 'Pencil (about 17 cm)', thin: 'Handle about 3 mm thick', soft: 'Soft rock', hard: 'Hard thin layer', wind: 'Sandy wind' },
  ja: { credit: '写真：NASA/JPL-Caltech/MSSS', sol: '2015年8月30日・キュリオシティ', handle: '柄', head: '先', shadow: '影',
    spoon: 'スプーン', full: '同じ写真の全体', camera: 'カメラ', selfie: '2015年8月 キュリオシティの自撮り', away: 'スプーンまで約3m',
    cm: 'cm', pencil: '鉛筆（約17cm）', thin: '柄の太さ 約3mm', soft: 'やわらかい岩', hard: '硬く薄い層', wind: '砂まじりの風' },
  zh: { credit: '图片：NASA/JPL-Caltech/MSSS', sol: '2015年8月30日 · 好奇号', handle: '勺柄', head: '勺头', shadow: '影子',
    spoon: '勺子', full: '同一张照片的全貌', camera: '相机', selfie: '2015年8月 好奇号自拍', away: '到勺子约3米',
    cm: '厘米', pencil: '铅笔（约17厘米）', thin: '勺柄粗约3毫米', soft: '较软的岩石', hard: '坚硬的薄层', wind: '带沙的风' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const CX = W * 0.46;
function credit(y = H * 0.685, s = w.credit) { T(s, CX, y, { size: 7.5, color: 'rgba(255,255,255,0.75)' }); }

// The spoon in spoonClose drawn to cover the canvas (4/3 a pixel): its bowl end and the end on the rock.
const BOWL = [120, 1267], TOP = [813, 661];
const SPOON_C = [(BOWL[0] + TOP[0]) / 2, (BOWL[1] + TOP[1]) / 2];
// spoonClose covering the canvas, z times closer about the canvas point (fx, fy); returns a mapper.
function close(z = 1, fx = SPOON_C[0], fy = SPOON_C[1], dim = 0) {
  // Drawn from spoonFull (the whole 4x frame, spoonClose cut from it at (40, 3335)), so a
  // pulled-back view still covers the canvas.
  const im = IMG.spoonFull, sc = (W / 810) * z;
  const ox = fx - fx * z - 40 * sc, oy = fy - fy * z - 3335 * sc;
  ctx.drawImage(im, ox, oy, im.naturalWidth * sc, im.naturalHeight * sc);
  if (dim) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(0, 0, W, H); }
  const cx = 40 * sc + ox, cy = 3335 * sc + oy; // where spoonClose's corner lands
  return ([x, y]) => [cx + x * z, cy + y * z];
}
function pointer(label, [x, y], [lx, ly], a = 1, color = '#fff') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = color; ctx.lineWidth = 2 * d;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 3.5 * d, 0, 7); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a; T(label, lx, ly - 4 * d, { size: 11, color, back: true }); ctx.restore();
}
function topShade() {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.34);
  g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.34);
}

window.PARTS = [
  // 1: the spoon, full screen, slowly closer.
  (s, film, k) => {
    close(1 + 0.12 * ease(k)); topShade();
    T(w.sol, CX, H * 0.665, { size: 10, back: true }); credit(H * 0.695);
  },
  // 2: the same, its handle, bowl and shadow pointed out one by one.
  (s, film, k) => {
    const m = close(1.12); topShade();
    const a = (t) => ease(clamp((k - t) / 0.08));
    // (Measured on the 4x frame: the wide end against the rock is the 'bowl', the thin rod the
    // handle, and the dark patch under the bowl, on the sand, its shadow.)
    pointer(w.handle, m([453, 947]), [W * 0.26, H * 0.42], a(0.05));
    pointer(w.head, m([747, 707]), [W * 0.7, H * 0.31], a(0.3));
    pointer(w.shadow, m([733, 760]), [W * 0.7, H * 0.52], a(0.55), CYAN);
    credit();
  },
  // 3: darker, a big question mark beside the spoon.
  (s, film, k) => {
    close(1.12 + 0.04 * k, SPOON_C[0], SPOON_C[1], 0.25 + 0.2 * ease(clamp(k / 0.3))); topShade();
    const a = ease(clamp((k - 0.4) / 0.15));
    ctx.save(); ctx.globalAlpha = a; T('?', W * 0.66, H * 0.56, { size: 70, color: GOLD }); ctx.restore();
    credit();
  },
  // 4: pull back from the spoon to the whole frame, then ring the spoon.
  (s, film, k) => {
    sky(1);
    const im = IMG.spoonFull, fit = W / im.naturalWidth; // whole width
    const top = (H - im.naturalHeight * fit) / 2;
    // The spoon's centre in spoonFull (4x of the raw frame's (98, 1014)).
    const sx = 98 * 4, sy = 1014 * 4;
    const t = ease(clamp((k - 0.05) / 0.6));
    const z = Math.exp(Math.log(4 / 3 * 4 * 1.12 / 4 / fit) * (1 - t)); // from spoonClose's scale to the fit
    const sc = fit * z;
    // Keep the spoon where it was on screen at the start, sliding to its place in the fitted frame.
    const startX = SPOON_C[0], startY = SPOON_C[1];
    const endX = sx * fit, endY = top + sy * fit;
    const px = startX + (endX - startX) * t, py = startY + (endY - startY) * t;
    ctx.drawImage(im, px - sx * sc, py - sy * sc, im.naturalWidth * sc, im.naturalHeight * sc);
    topShade();
    const ring = ease(clamp((k - 0.7) / 0.1));
    if (ring > 0) {
      ctx.save(); ctx.globalAlpha = ring; ctx.strokeStyle = GOLD; ctx.lineWidth = 3 * d;
      ctx.beginPath(); ctx.arc(endX + 4 * d, endY, 26 * d, 0, 7); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha = ring; T(w.spoon, endX + 60 * d, endY - 40 * d, { size: 11, color: GOLD, back: true }); ctx.restore();
    }
    const below = top + im.naturalHeight * fit;
    if (t > 0.9) T(w.full, CX, top + 80 * d, { size: 10, back: true });
    credit(Math.min(H * 0.695, below - 10 * d));
  },
  // 5: the Buckskin selfie: the camera on the mast, and the distance.
  (s, film, k) => {
    sky(1);
    const im = IMG.spoonSelfie, bw = W, sc = bw / im.naturalWidth, bh = im.naturalHeight * sc, by = H * 0.3;
    const z = 1 + 0.05 * k;
    ctx.save(); ctx.beginPath(); ctx.rect(0, by, bw, bh); ctx.clip();
    ctx.drawImage(im, (bw - bw * z) / 2, by + (bh - bh * z) / 2, bw * z, bh * z); ctx.restore();
    const cam = [(992 * sc - bw / 2) * z + bw / 2, by + (312 * sc - bh / 2) * z + bh / 2];
    pointer(w.camera, cam, [W * 0.2, by - 18 * d + 0], ease(clamp((k - 0.15) / 0.1)), GOLD);
    T(w.selfie, CX, by + bh + 14 * d, { size: 8, color: 'rgba(255,255,255,0.75)' });
    credit(by + bh + 30 * d);
    if (k > 0.5) T(w.away, CX, by + bh * 0.82, { size: 15, color: GOLD, back: true });
  },
  // 6: back on the spoon: a ruler along it in cm, then a pencil beside it; the handle is thinner.
  (s, film, k) => {
    const m = close(0.85, 0, H * 0.93, 0.15); topShade(); // (pulled back about the lower left, where the frame ends)
    const [b, t] = [m(BOWL), m(TOP)];
    const len = Math.hypot(t[0] - b[0], t[1] - b[1]), ux = (t[0] - b[0]) / len, uy = (t[1] - b[1]) / len;
    const nx = -uy, ny = ux; // to the upper left of the spoon
    const perCm = len / 15; // the spoon as about 15 cm, the middle of 10 → 20
    const ra = ease(clamp((k - 0.03) / 0.12));
    if (ra > 0) {
      ctx.save(); ctx.globalAlpha = ra;
      const off = -40 * d, x0 = b[0] + nx * off, y0 = b[1] + ny * off;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * d;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + ux * perCm * 20, y0 + uy * perCm * 20); ctx.stroke();
      for (let c = 0; c <= 20; c++) {
        const tl = (c % 5 === 0 ? 9 : 4.5) * d, x = x0 + ux * perCm * c, y = y0 + uy * perCm * c;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + nx * tl, y + ny * tl); ctx.stroke();
        if (c % 5 === 0 && c > 0) T(`${c}`, x + nx * 22 * d, y + ny * 22 * d, { size: 10, back: true });
      }
      T(w.cm, x0 + ux * perCm * 21.5 + nx * 10 * d, y0 + uy * perCm * 21.5 + ny * 10 * d, { size: 10, back: true });
      ctx.restore();
    }
    const pa = ease(clamp((k - 0.45) / 0.12));
    if (pa > 0) {
      // A pencil (about 17 cm, 7 mm thick) laid alongside, below right of the spoon.
      ctx.save(); ctx.globalAlpha = pa;
      const off = 62 * d, x0 = b[0] + nx * off + ux * perCm * 3, y0 = b[1] + ny * off + uy * perCm * 3;
      ctx.translate(x0, y0); ctx.rotate(Math.atan2(uy, ux));
      const L = perCm * 17, th = perCm * 0.7;
      ctx.fillStyle = 'rgb(240,190,60)'; ctx.fillRect(0, -th / 2, L * 0.88, th);
      ctx.fillStyle = 'rgb(200,150,40)'; ctx.fillRect(0, -th / 2, L * 0.88, th * 0.3);
      ctx.fillStyle = 'rgb(240,210,170)'; ctx.beginPath(); ctx.moveTo(L * 0.88, -th / 2); ctx.lineTo(L, 0); ctx.lineTo(L * 0.88, th / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(L * 0.965, -th * 0.15); ctx.lineTo(L, 0); ctx.lineTo(L * 0.965, th * 0.15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgb(230,120,140)'; ctx.fillRect(-th * 0.9, -th / 2, th * 0.9, th);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = pa;
      T(w.pencil, x0 + ux * perCm * 8.5 + nx * 30 * d, y0 + uy * perCm * 8.5 + ny * 30 * d, { size: 10, back: true });
      ctx.restore();
    }
    if (k > 0.72) T(w.thin, CX, H * 0.315, { size: 12, color: GOLD, back: true });
  },
  // 7: drawn: sandy wind wears the soft rock away; a hard thin layer is left sticking out, with a shadow under it.
  (s, film, k) => {
    sky(1);
    const gy = H * 0.6, x0 = W * 0.1, x1 = W * 0.8, top = gy - H * 0.2, ly = gy - H * 0.07;
    { const g = ctx.createLinearGradient(0, gy, 0, H); g.addColorStop(0, 'rgb(150,100,70)'); g.addColorStop(1, 'rgb(70,45,32)'); ctx.fillStyle = g; ctx.fillRect(0, gy, W, H - gy); }
    const wear = ease(clamp((k - 0.08) / 0.6)); // how far the soft rock has been worn back
    const rockL = x0 + (x1 - x0) * 0.7 * wear;
    const lx0 = x0 + 10 * d; // the hard layer's free end
    // The shadow under the free part of the layer.
    const free = rockL - lx0;
    if (free > 0) {
      ctx.fillStyle = 'rgba(40,20,10,0.55)';
      ctx.beginPath(); ctx.ellipse(lx0 + free / 2 + 24 * d, gy + 5 * d, free / 2, 5 * d, 0, 0, 7); ctx.fill();
    }
    // The hard thin layer, its free end a little wider (the 'bowl').
    ctx.fillStyle = 'rgb(245,225,190)';
    ctx.fillRect(lx0, ly - 5 * d, x1 - lx0, 10 * d);
    ctx.beginPath(); ctx.ellipse(lx0 + 8 * d, ly, 18 * d, 11 * d, 0, 0, 7); ctx.fill();
    // The soft rock over the rest, its worn face ragged; the layer shows faintly through it.
    ctx.fillStyle = 'rgb(190,130,90)';
    ctx.beginPath(); ctx.moveTo(x1, gy); ctx.lineTo(x1, top);
    for (let i = 0; i <= 12; i++) ctx.lineTo(Math.min(x1, Math.max(x0 - 20 * d, rockL - 20 * d) + Math.sin(i * 2.3) * 5 * d), top + ((gy - top) * i) / 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(245,225,190,0.25)'; ctx.fillRect(Math.max(rockL - 20 * d, x0), ly - 3.5 * d, x1 - Math.max(rockL - 20 * d, x0), 7 * d);
    // Wind and sand from the left.
    for (let i = 0; i < 40; i++) {
      const p = ((s * 0.6 + i * 0.137) % 1), y = top + (((i * 53) % 100) / 100) * (gy - top);
      ctx.fillStyle = `rgba(255,230,190,${0.7 * (1 - p)})`; ctx.beginPath(); ctx.arc(p * Math.max(rockL, x0), y, 2.2 * d, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2 * d;
    for (let i = 0; i < 3; i++) { const y = top + 20 * d + i * 40 * d, x = (s * 120 * d + i * 80 * d) % (W * 0.3); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50 * d, y); ctx.lineTo(x + 42 * d, y - 6 * d); ctx.stroke(); }
    T(w.wind, W * 0.18, top - 24 * d, { size: 11, back: true });
    T(w.soft, (Math.max(rockL, x0) + x1) / 2, top + 30 * d, { size: 10.5, back: true });
    if (free > 60 * d) T(w.hard, lx0 + free / 2, ly - 30 * d, { size: 10.5, color: GOLD, back: true });
  },
  // 8: back to the spoon photo, slowly closer; fades to black (slides.cjs).
  (s, film, k) => {
    close(1 + 0.1 * ease(k)); topShade();
    credit();
  },
];
