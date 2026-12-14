// The Short 달 착륙은 세트장이었을까 (build/promo/moonLanding-lines.json), drawn by build/promo/slides.cjs:
// one part to each line. Real photos (sources in THIRD-PARTY.md), all public domain unless noted:
// Aldrin saluting the flag (AS11-40-5875) as mlFlag, Aldrin's bootprint (AS11-40-5878) as mlBoot,
// LRO in testing at Goddard as mlLro, LROC pictures of the Apollo 17 descent stage (upscaled 4x
// with Upscayl, its caption strip cut off) as mlA17, of the Apollo 17 site with its labels as
// mlA17map, and of the Apollo 16 flag and its shadow (M175179080L, upscaled 4x) as mlA16, all
// NASA/GSFC/Arizona State University; and the full Moon of Gregory H. Revera (moon.jpg, CC BY-SA 3.0).
// Chandrayaan-2's pictures are ISRO's (not free), so line 7 marks the sites on the Moon instead.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', SAFFRON = 'rgb(255,170,80)';
const WORDS = {
  ko: { apollo: 'NASA · 아폴로 11호 · 1969년', boot: 'NASA · 아폴로 11호 발자국', lroc: '사진: NASA/GSFC/Arizona State University',
    nasa: '사진: NASA', revera: '사진: Gregory H. Revera (CC BY-SA 3.0)', site11: '아폴로 11호', site12: '아폴로 12호', lro: '달 정찰 궤도선 (LRO)',
    lroSub: '2009년부터 달을 돌며 촬영', lm: '착륙선 아랫부분', tracks: '걸어 다닌 흔적', rover: '월면차 바퀴 자국',
    flag: '성조기 그림자', lrv: '월면차', a17: '아폴로 17호 착륙 자리', a16: '아폴로 16호 착륙 자리', india: '찬드라얀 2호 (인도)',
    year: '2021년 촬영', still: '50여 년째 그대로' },
  en: { apollo: 'NASA · Apollo 11 · 1969', boot: 'NASA · Apollo 11 bootprint', lroc: 'Photo: NASA/GSFC/Arizona State University',
    nasa: 'Photo: NASA', revera: 'Photo: Gregory H. Revera (CC BY-SA 3.0)', site11: 'Apollo 11', site12: 'Apollo 12', lro: 'Lunar Reconnaissance Orbiter',
    lroSub: 'Photographing the Moon since 2009', lm: 'Lower half of the lander', tracks: 'Footpaths', rover: 'Lunar rover tracks',
    flag: 'Flag shadow', lrv: 'Rover', a17: 'Apollo 17 landing site', a16: 'Apollo 16 landing site', india: 'Chandrayaan-2 (India)',
    year: 'Photographed in 2021', still: 'Untouched for 50+ years' },
  ja: { apollo: 'NASA・アポロ11号・1969年', boot: 'NASA・アポロ11号の足跡', lroc: '写真：NASA/GSFC/Arizona State University',
    nasa: '写真：NASA', revera: '写真：Gregory H. Revera（CC BY-SA 3.0）', site11: 'アポロ11号', site12: 'アポロ12号', lro: '月探査機 LRO',
    lroSub: '2009年から月を回って撮影', lm: '着陸船の下の部分', tracks: '歩いた跡', rover: '月面車のわだち',
    flag: '星条旗の影', lrv: '月面車', a17: 'アポロ17号の着陸地点', a16: 'アポロ16号の着陸地点', india: 'チャンドラヤーン2号（インド）',
    year: '2021年に撮影', still: '50年以上そのまま' },
  zh: { apollo: 'NASA · 阿波罗11号 · 1969年', boot: 'NASA · 阿波罗11号的脚印', lroc: '图片：NASA/GSFC/Arizona State University',
    nasa: '图片：NASA', revera: '图片：Gregory H. Revera（CC BY-SA 3.0）', site11: '阿波罗11号', site12: '阿波罗12号', lro: '月球勘测轨道飞行器',
    lroSub: '2009年起绕月拍摄', lm: '登月舱的下半部', tracks: '走过的痕迹', rover: '月球车的车辙',
    flag: '国旗的影子', lrv: '月球车', a17: '阿波罗17号着陆点', a16: '阿波罗16号着陆点', india: '月船二号（印度）',
    year: '2021年拍摄', still: '五十多年原封不动' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const CX = W * 0.46;
function credit(s, y = H * 0.685) { T(s, CX, y, { size: 7.5, color: 'rgba(255,255,255,0.75)' }); }
function topShade(a = 0.7) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.34);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.34);
}
// A label with a line to the point (x, y), fading in by a.
function pointer(label, [x, y], [lx, ly], a = 1, color = '#fff', size = 11) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = color; ctx.lineWidth = 2 * d;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 3.5 * d, 0, 7); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a; T(label, lx, ly - 4 * d, { size, color, back: true }); ctx.restore();
}
function ring(x, y, r, a, color = GOLD) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = 3 * d;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore();
}

// The Moon's disc in moon.jpg (960 x 912): centre and radius in its pixels, and two landing sites
// on it (Apollo 11 at 0.7 N 23.5 E, Apollo 12 at 3.0 S 23.4 W, from the disc's centre).
const MC = [480.5, 465], MR = 398;
const SITE11 = [MC[0] + MR * Math.sin(23.47 * Math.PI / 180), MC[1] - MR * Math.sin(0.67 * Math.PI / 180)];
const SITE12 = [MC[0] - MR * Math.sin(23.4 * Math.PI / 180), MC[1] + MR * Math.sin(3.0 * Math.PI / 180)];
const MY = H * 0.5;
// The Moon photo with its disc of radius r centred at (x, y); returns a mapper from photo pixels.
function moon(x, y, r) {
  const im = IMG.moon, sc = r / MR;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * 1.01, 0, 7); ctx.clip();
  ctx.drawImage(im, x - MC[0] * sc, y - MC[1] * sc, im.naturalWidth * sc, im.naturalHeight * sc);
  ctx.restore();
  return ([px, py]) => [x + (px - MC[0]) * sc, y + (py - MC[1]) * sc];
}

// mlA16 (the whole LROC picture, square) drawn in a box across the screen.
const A16_BOX = [0, H * 0.3, W, W];
// mlA17 covering the canvas: its descent stage at (0.5, 0.545) of the photo.
const A17_LM = [0.5, 0.545];

window.PARTS = [
  // 1: Aldrin and the flag, slowly closer.
  (s, film, k) => {
    photo(IMG.mlFlag, { k, zoom: 0.1, ax: 0.45, ay: 0.5 }); topShade();
    credit(w.apollo);
  },
  // 2: the Moon, the Apollo 11 site marked, a question over it.
  (s, film, k) => {
    sky(1); const r = W * 0.4 * (1 + 0.05 * ease(k));
    const m = moon(W / 2, MY, r); shade(0.6);
    const p = m(SITE11), a = ease(clamp((k - 0.15) / 0.2));
    ring(p[0], p[1], (14 + 6 * Math.sin(k * 12)) * d, a);
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; T('?', p[0] + 30 * d, p[1] - 34 * d, { size: 34, color: GOLD }); ctx.restore(); }
    pointer(w.site11, p, [p[0] - 10 * d, H * 0.33], a, GOLD);
    credit(w.revera);
  },
  // 3: the orbiter itself, before launch.
  (s, film, k) => {
    photo(IMG.mlLro, { k, zoom: 0.08, ax: 0.5, ay: 0.35 }); topShade();
    const a = ease(clamp((k - 0.1) / 0.2));
    ctx.save(); ctx.globalAlpha = a;
    T(w.lro, CX, H * 0.58, { size: 13, color: CYAN, back: true });
    T(w.lroSub, CX, H * 0.62, { size: 10, back: true });
    ctx.restore();
    credit(w.nasa);
  },
  // 4: the Apollo 17 descent stage from orbit, its tracks round it.
  (s, film, k) => {
    const z = 0.12;
    photo(IMG.mlA17, { k, zoom: z, ax: A17_LM[0], ay: A17_LM[1] }); topShade(0.6);
    const im = IMG.mlA17, sc = Math.max(W / im.naturalWidth, H / im.naturalHeight) * (1 + z * k);
    const ox = (W - im.naturalWidth * sc) * A17_LM[0], oy = (H - im.naturalHeight * sc) * A17_LM[1];
    const lm = [ox + A17_LM[0] * im.naturalWidth * sc, oy + A17_LM[1] * im.naturalHeight * sc];
    const a1 = ease(clamp((k - 0.1) / 0.15)), a2 = ease(clamp((k - 0.45) / 0.15));
    ring(lm[0], lm[1], 46 * d, a1);
    pointer(w.lm, [lm[0], lm[1] - 48 * d], [lm[0], H * 0.34], a1, GOLD);
    pointer(w.tracks, [lm[0] + 120 * d, lm[1] + 26 * d], [lm[0] + 60 * d, H * 0.6], a2, CYAN);
    credit(w.lroc);
  },
  // 5: the Apollo 17 site with LROC's own labels, the rover's long tracks.
  (s, film, k) => {
    sky(1); shade(0.6);
    const bw = W, bh = W * 0.75, by = H * 0.33;
    photo(IMG.mlA17map, { k, zoom: 0.1, box: [0, by, bw, bh], ax: 0.55, ay: 0.45 });
    const a = ease(clamp((k - 0.15) / 0.2));
    ctx.save(); ctx.globalAlpha = a; T(w.rover, CX, by + bh + 34 * d, { size: 13, color: GOLD, back: true }); ctx.restore();
    T(w.a17, CX, by - 22 * d, { size: 10, back: true });
    credit(w.lroc, by + bh + 70 * d);
  },
  // 6: the Apollo 16 flag still standing: its shadow.
  (s, film, k) => {
    sky(1); shade(0.6);
    const [bx, by, bw, bh] = A16_BOX;
    photo(IMG.mlA16, { k, zoom: 0.06, box: A16_BOX, ax: 0.3, ay: 0.25 });
    // The flag in the photo at (0.255, 0.215), moved by the slow zoom about (0.3, 0.25).
    const z = 1 + 0.06 * k, fx = bx + (bw - bw * z) * 0.3 + 0.255 * bw * z, fy = by + (bh - bh * z) * 0.25 + 0.215 * bh * z;
    const a = ease(clamp((k - 0.15) / 0.2));
    ring(fx, fy, (16 + 4 * Math.sin(k * 10)) * d, a);
    pointer(w.flag, [fx, fy - 18 * d], [fx + 40 * d, H * 0.335], a, GOLD);
    credit(w.lroc, by + bh + 22 * d);
  },
  // 7: India's orbiter photographed the Apollo 11 and 12 sites too.
  (s, film, k) => {
    sky(1); const r = W * 0.4;
    const m = moon(W / 2, MY, r); shade(0.6);
    // Chandrayaan-2 going round, drawn.
    const t = -Math.PI / 2 + k * Math.PI * 1.6, orx = r * 1.18, ory = r * 0.42;
    const ox = W / 2 + orx * Math.cos(t), oy = MY + ory * Math.sin(t);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2 * d; ctx.setLineDash([7 * d, 7 * d]);
    ctx.beginPath(); ctx.ellipse(W / 2, MY, orx, ory, 0, 0, 7); ctx.stroke(); ctx.restore();
    ctx.fillStyle = SAFFRON; ctx.beginPath(); ctx.arc(ox, oy, 7 * d, 0, 7); ctx.fill();
    const a = ease(clamp((k - 0.1) / 0.15)), b = ease(clamp((k - 0.4) / 0.15));
    const p11 = m(SITE11), p12 = m(SITE12);
    ring(p11[0], p11[1], 12 * d, b); ring(p12[0], p12[1], 12 * d, b);
    pointer(w.site11, p11, [p11[0] + 20 * d, MY + 90 * d], b, GOLD, 10);
    pointer(w.site12, p12, [p12[0] - 20 * d, MY + 90 * d], b, GOLD, 10);
    ctx.save(); ctx.globalAlpha = a;
    T(w.india, CX, H * 0.33, { size: 12, color: SAFFRON, back: true });
    T(w.year, CX, H * 0.36, { size: 9, back: true });
    ctx.restore();
    credit(w.revera);
  },
  // 8: Aldrin's bootprint, slowly closer.
  (s, film, k) => {
    photo(IMG.mlBoot, { k, zoom: 0.1, ax: 0.5, ay: 0.6 }); topShade();
    const a = ease(clamp((k - 0.2) / 0.2));
    ctx.save(); ctx.globalAlpha = a; T(w.still, CX, H * 0.62, { size: 12, color: GOLD, back: true }); ctx.restore();
    credit(w.boot);
  },
];
