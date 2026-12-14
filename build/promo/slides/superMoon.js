// The Short 슈퍼문, 맨눈으로 구별될까 (build/promo/superMoon-lines.json), drawn by build/promo/slides.cjs:
// one part to each line. Real photos (sources in THIRD-PARTY.md): the full Moon of Gregory H. Revera
// (moon.jpg, CC BY-SA 3.0) and NASA's perigee/apogee picture made from Galileo images
// (superMoonGalileo.jpg, public domain). The orbit is drawn, its oval much exaggerated.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)';
const WORDS = {
  ko: { credit: '사진: Gregory H. Revera (CC BY-SA 3.0)', galileo: '그림: NASA (갈릴레오 탐사선 사진)', earth: '지구', near: '가장 가까울 때',
    far: '가장 멀 때', nearKm: '약 36만 km', farKm: '약 40만 km', exag: '궤도의 찌그러짐은 과장해 그렸습니다', nearMoon: '가장 가까운 보름달', farMoon: '가장 먼 보름달',
    avg: '보통 보름달', sup: '슈퍼문', bright: '밝기 약 +15%', one: '하늘에는 달이 하나', same: '같은 크기로 그렸습니다' },
  en: { credit: 'Photo: Gregory H. Revera (CC BY-SA 3.0)', galileo: 'Image: NASA (from Galileo photos)', earth: 'Earth', near: 'Closest',
    far: 'Farthest', nearKm: 'about 360,000 km', farKm: 'about 400,000 km', exag: 'The oval is exaggerated', nearMoon: 'Closest full Moon', farMoon: 'Farthest full Moon',
    avg: 'Average full Moon', sup: 'Supermoon', bright: 'About 15% brighter', one: 'Only one Moon in the sky', same: 'Drawn at the same scale' },
  ja: { credit: '写真：Gregory H. Revera（CC BY-SA 3.0）', galileo: '画像：NASA（探査機ガリレオの写真）', earth: '地球', near: 'いちばん近いとき',
    far: 'いちばん遠いとき', nearKm: '約36万km', farKm: '約40万km', exag: '軌道のゆがみは大げさに描いています', nearMoon: 'いちばん近い満月', farMoon: 'いちばん遠い満月',
    avg: 'ふつうの満月', sup: 'スーパームーン', bright: '明るさ 約+15%', one: '空に月はひとつ', same: '同じ縮尺で描いています' },
  zh: { credit: '照片：Gregory H. Revera（CC BY-SA 3.0）', galileo: '图片：NASA（伽利略号照片）', earth: '地球', near: '最近的时候',
    far: '最远的时候', nearKm: '约36万公里', farKm: '约40万公里', exag: '轨道的椭圆程度有夸大', nearMoon: '最近的满月', farMoon: '最远的满月',
    avg: '平常的满月', sup: '超级月亮', bright: '亮度约+15%', one: '天上只有一个月亮', same: '按同一比例画' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const CX = W * 0.46;
function credit(s = w.credit, y = H * 0.685) { T(s, CX, y, { size: 7.5, color: 'rgba(255,255,255,0.75)' }); }

// The Moon's disc in moon.jpg (960 x 912): centre and radius in its pixels.
const MC = [480.5, 465], MR = 398;
// The Moon photo with its disc of radius r (canvas px) centred at (x, y).
function moon(x, y, r, alpha = 1, dim = 0) {
  const im = IMG.moon, sc = r / MR;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.arc(x, y, r * 1.01, 0, 7); ctx.clip();
  ctx.drawImage(im, x - MC[0] * sc, y - MC[1] * sc, im.naturalWidth * sc, im.naturalHeight * sc);
  if (dim) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  ctx.restore();
}
function glow(x, y, r, a = 0.35) {
  const g = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 1.6);
  g.addColorStop(0, `rgba(220,230,255,${a})`); g.addColorStop(1, 'rgba(220,230,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 2 * r, y - 2 * r, 4 * r, 4 * r);
}
const MY = H * 0.5; // where the big Moon sits

// NASA's Galileo picture fitted across the screen; returns the box it was drawn in.
function galileo(alpha = 1) {
  const im = IMG.superMoonGalileo, bw = W * 0.96, sc = bw / im.naturalWidth, bh = im.naturalHeight * sc;
  const bx = (W - bw) / 2, by = H * 0.36;
  ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(im, bx, by, bw, bh); ctx.restore();
  return { bx, by, bw, bh, sc };
}

window.PARTS = [
  // 1: the full Moon, slowly closer.
  (s, film, k) => {
    sky(1); const r = W * 0.36 * (1 + 0.08 * ease(k));
    glow(W / 2, MY, r); moon(W / 2, MY, r); shade(0.6);
    credit();
  },
  // 2: the orbit, drawn: an oval round the Earth, the Moon going round to its nearest point.
  (s, film, k) => {
    sky(1); shade(0.6);
    const cx = W / 2, cy = H * 0.5, a = W * 0.36, b = W * 0.3, c = W * 0.1; // Earth at a focus, offset c
    const ex = cx - c, ey = cy;
    const show = ease(clamp(k / 0.15));
    ctx.save(); ctx.globalAlpha = show; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5 * d; ctx.setLineDash([8 * d, 8 * d]);
    ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, 7); ctx.stroke(); ctx.restore();
    // The Earth.
    ctx.save(); ctx.globalAlpha = show;
    const eg = ctx.createRadialGradient(ex - 8 * d, ey - 8 * d, 2 * d, ex, ey, 26 * d);
    eg.addColorStop(0, 'rgb(120,190,255)'); eg.addColorStop(1, 'rgb(30,80,170)');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 24 * d, 0, 7); ctx.fill(); ctx.restore();
    if (show > 0.5) T(w.earth, ex, ey + 44 * d, { size: 10 });
    // Nearest point on the left (the Earth's side), farthest on the right.
    const near = [cx - a, cy], far = [cx + a, cy];
    const la = ease(clamp((k - 0.2) / 0.1)), lb = ease(clamp((k - 0.3) / 0.1));
    ctx.save(); ctx.globalAlpha = la; T(w.near, near[0] + 6 * d, near[1] - 60 * d, { size: 10, color: GOLD, back: true }); T(w.nearKm, near[0] + 6 * d, near[1] + 50 * d, { size: 9, back: true }); ctx.restore();
    ctx.save(); ctx.globalAlpha = lb; T(w.far, far[0] - 30 * d, far[1] - 60 * d, { size: 10, color: CYAN, back: true }); T(w.farKm, far[0] - 30 * d, far[1] + 50 * d, { size: 9, back: true }); ctx.restore();
    // The Moon going round, from the far side to the near side, where it ends full.
    const t = Math.PI * (1 - ease(clamp((k - 0.35) / 0.5))) ; // angle from the left point
    const mx = cx - a * Math.cos(t), my = cy - b * Math.sin(t);
    glow(mx, my, 14 * d, 0.5 * ease(clamp((k - 0.8) / 0.15))); moon(mx, my, 14 * d);
    T(w.exag, CX, H * 0.69, { size: 7.5, color: 'rgba(255,255,255,0.7)' });
  },
  // 3: the Moon darker, a question mark beside it.
  (s, film, k) => {
    sky(1); const r = W * 0.36 * 1.08;
    moon(W / 2, MY, r, 1, 0.25 + 0.2 * ease(clamp(k / 0.3))); shade(0.6);
    const a = ease(clamp((k - 0.3) / 0.15));
    ctx.save(); ctx.globalAlpha = a; T('?', W * 0.5, MY, { size: 80, color: GOLD }); ctx.restore();
    credit();
  },
  // 4: NASA's picture from Galileo images: the closest and the farthest full Moons side by side.
  (s, film, k) => {
    sky(1); shade(0.6);
    const g = galileo(ease(clamp(k / 0.12)));
    const la = ease(clamp((k - 0.2) / 0.1));
    ctx.save(); ctx.globalAlpha = la;
    T(w.nearMoon, g.bx + 185 * g.sc, g.by + g.bh + 22 * d, { size: 9, color: GOLD, back: true });
    T(w.farMoon, g.bx + 545 * g.sc, g.by + g.bh + 22 * d, { size: 9, color: CYAN, back: true });
    ctx.restore();
    const pa = ease(clamp((k - 0.45) / 0.12));
    if (pa > 0) { ctx.save(); ctx.globalAlpha = pa; T('+14%', g.bx + 185 * g.sc, g.by - 24 * d, { size: 20, color: GOLD }); ctx.restore(); }
    T(w.galileo, CX, g.by + g.bh + 52 * d, { size: 7.5, color: 'rgba(255,255,255,0.75)' });
  },
  // 5: an average full Moon (dashed ring) and the supermoon in it, 7% wider; then +15% brightness.
  (s, film, k) => {
    sky(1); shade(0.6);
    const y = H * 0.46, r = W * 0.3, grow = 1 + 0.07 * ease(clamp((k - 0.15) / 0.25));
    const br = 1 + 0.15 * ease(clamp((k - 0.55) / 0.2));
    glow(W / 2, y, r * grow, 0.3 * br);
    moon(W / 2, y, r * grow);
    if (br > 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (br - 1) * 1.6; moon(W / 2, y, r * grow); ctx.restore(); }
    ctx.save(); ctx.strokeStyle = CYAN; ctx.lineWidth = 3 * d; ctx.setLineDash([10 * d, 8 * d]);
    ctx.beginPath(); ctx.arc(W / 2, y, r, 0, 7); ctx.stroke(); ctx.restore();
    T(w.avg, CX, y + r + 34 * d, { size: 10, color: CYAN, back: true });
    if (k > 0.3) T(`${w.sup} +7%`, CX, y + r * 0.5, { size: 11, color: GOLD, back: true });
    if (k > 0.6) T(w.bright, CX, y + r * 0.78, { size: 10, back: true });
    credit(w.credit, y + r + 64 * d);
  },
  // 6: a night sky with one Moon over dark hills: nothing to compare it with.
  (s, film, k) => {
    sky(1); shade(0.5);
    const r = 26 * d, x = W * 0.62, y = H * 0.42 - 20 * d * ease(k);
    glow(x, y, r, 0.45); moon(x, y, r);
    const hg = ctx.createLinearGradient(0, H * 0.5, 0, H * 0.62); hg.addColorStop(0, 'rgba(60,80,130,0)'); hg.addColorStop(1, 'rgba(60,80,130,0.35)');
    ctx.fillStyle = hg; ctx.fillRect(0, H * 0.5, W, H * 0.12);
    ctx.fillStyle = '#0b0e16'; ctx.beginPath(); ctx.moveTo(0, H * 0.62);
    for (let i = 0; i <= 20; i++) ctx.lineTo(W * i / 20, H * 0.6 + Math.sin(i * 1.3) * 14 * d + Math.sin(i * 0.4) * 22 * d);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    const a = ease(clamp((k - 0.2) / 0.12));
    ctx.save(); ctx.globalAlpha = a; T(w.one, CX, H * 0.52, { size: 11, back: true }); ctx.restore();
  },
  // 7: the two Moons of NASA's picture again, side by side.
  (s, film, k) => {
    sky(1); shade(0.6);
    const g = galileo(1);
    T(w.nearMoon, g.bx + 185 * g.sc, g.by + g.bh + 22 * d, { size: 9, color: GOLD, back: true });
    T(w.farMoon, g.bx + 545 * g.sc, g.by + g.bh + 22 * d, { size: 9, color: CYAN, back: true });
    T(w.galileo, CX, g.by + g.bh + 52 * d, { size: 7.5, color: 'rgba(255,255,255,0.75)' });
  },
  // 8: the full Moon alone, slowly closer (the joke).
  (s, film, k) => {
    sky(1); const r = W * 0.34 * (1 + 0.05 * ease(k));
    glow(W / 2, MY, r); moon(W / 2, MY, r); shade(0.6);
    credit();
  },
];
