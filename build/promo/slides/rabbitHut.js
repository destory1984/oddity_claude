// The Short 달 뒷면의 신비한 오두막 (build/promo/rabbitHut-lines.json), drawn by build/promo/slides.cjs:
// one part to each line. Real photos: Yutu-2 rolling off Chang'e-4 and the first far-side panorama
// (CNSA, released by the IAU under CC BY 4.0; sources in THIRD-PARTY.md). The 'mystery hut' and the
// rabbit-shaped rock are CNSA's photos, which may not be reused (moon.bao.ac.cn), so they are DRAWN
// here, and every drawn scene of them carries the word 그림.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const GREY = 'rgb(150,150,155)', CYAN = 'rgb(140,230,255)', SUNC = 'rgb(255,200,90)';
const WORDS = {
  ko: { leaving: '2019년 1월 · 착륙선에서 내려오는 옥토끼 2호', pano: '창어 4호가 찍은 달 뒷면', credit: '사진: CNSA · IAU',
    drawn: '그림', change: '항아 → 창어 4호', yutu: '옥토끼 → 옥토끼 2호', m80: '약 80m', hut: '신비한 오두막', alien: '외계인 기지?',
    day: '낮: 조심조심 간다', night: '밤: 쉰다', weeks: '낮 약 2주 · 밤 약 2주', rock: '토끼 닮은 바위', carrot: '당근?', rover: '옥토끼 2호', named: '옥토끼 바위' },
  en: { leaving: 'January 2019 · Yutu-2 rolling off the lander', pano: "The far side, photographed by Chang'e 4", credit: 'Photos: CNSA · IAU',
    drawn: 'Drawing', change: "Chang'e → Chang'e 4", yutu: 'Jade Rabbit → Yutu-2', m80: 'about 80 m', hut: 'Mystery hut', alien: 'Alien base?',
    day: 'Day: drive with care', night: 'Night: rest', weeks: 'Day ~2 weeks · Night ~2 weeks', rock: 'Rabbit-shaped rock', carrot: 'Carrots?', rover: 'Yutu-2', named: 'Jade Rabbit rock' },
  ja: { leaving: '2019年1月・着陸機から降りる玉兎2号', pano: '嫦娥4号が撮った月の裏側', credit: '写真：CNSA・IAU',
    drawn: 'イラスト', change: '嫦娥 → 嫦娥4号', yutu: '玉兎 → 玉兎2号', m80: '約80m', hut: '謎の小屋', alien: '宇宙人の基地？',
    day: '昼：慎重に進む', night: '夜：休む', weeks: '昼 約2週間・夜 約2週間', rock: 'ウサギに似た岩', carrot: 'ニンジン？', rover: '玉兎2号', named: '玉兎の岩' },
  zh: { leaving: '2019年1月 · 驶下着陆器的玉兔二号', pano: '嫦娥四号拍摄的月球背面', credit: '图片：CNSA · IAU',
    drawn: '示意图', change: '嫦娥 → 嫦娥四号', yutu: '玉兔 → 玉兔二号', m80: '约80米', hut: '神秘小屋', alien: '外星人基地？',
    day: '白天：小心前进', night: '夜晚：休息', weeks: '白天约2周 · 夜晚约2周', rock: '像兔子的石头', carrot: '胡萝卜？', rover: '玉兔二号', named: '玉兔石' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5;

// The badge on every drawn scene of the hut and the rock.
function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }

// A seeded random, so every frame draws the same stones and craters.
function rng(seed) { let x = seed; return () => ((x = (x * 16807) % 2147483647) / 2147483647); }
const LIGHT = 1; // the low sun is on the right: faces turned right are lit

// The lunar ground from y down: a far ridge, a plain that darkens toward the viewer, craters with a
// shadowed inner wall and a lit rim, scattered stones with their shadows, and fine speckle.
function ground(y, tone = 1, seed = 3) {
  const R = rng(seed), c = (v) => Math.round(v * tone);
  ctx.fillStyle = `rgb(${c(92)},${c(92)},${c(98)})`;
  ctx.beginPath(); ctx.moveTo(0, y + 2 * d);
  for (let i = 0; i <= 24; i++) ctx.lineTo((W * i) / 24, y - 10 * d - Math.abs(Math.sin(i * 0.9 + seed)) * 14 * d);
  ctx.lineTo(W, y + 4 * d); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, `rgb(${c(168)},${c(168)},${c(172)})`); g.addColorStop(0.35, `rgb(${c(132)},${c(132)},${c(138)})`); g.addColorStop(1, `rgb(${c(58)},${c(58)},${c(64)})`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, y + 4 * d);
  for (let i = 0; i <= 30; i++) ctx.lineTo((W * i) / 30, y + Math.sin(i * 1.7 + seed) * 2 * d + Math.sin(i * 0.6) * 3 * d);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const cy = y + (0.03 + R() * 0.5) * (H - y), depth = (cy - y) / (H - y);
    const cx = R() * W, r = (6 + R() * 22) * d * (0.4 + depth * 1.4);
    ctx.fillStyle = `rgba(${c(70)},${c(70)},${c(78)},0.9)`; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.28, 0, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(${c(190)},${c(190)},${c(196)},0.9)`; ctx.beginPath(); ctx.ellipse(cx + r * 0.12, cy + r * 0.03, r * 0.86, r * 0.22, 0, -0.2, Math.PI * 0.9); ctx.fill();
    ctx.fillStyle = `rgb(${c(120)},${c(120)},${c(126)})`; ctx.beginPath(); ctx.ellipse(cx + r * 0.1, cy + r * 0.02, r * 0.78, r * 0.19, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(${c(215)},${c(215)},${c(220)},0.8)`; ctx.lineWidth = 1.2 * d; ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.02, r * 0.29, 0, -0.1, Math.PI * 1.0); ctx.stroke();
  }
  for (let i = 0; i < 70; i++) {
    const sy = y + Math.pow(R(), 0.8) * (H - y), depth = (sy - y) / (H - y), sx = R() * W, sr = (0.6 + R() * 2.4) * d * (0.3 + depth * 1.6);
    ctx.fillStyle = `rgba(20,20,26,0.45)`; ctx.beginPath(); ctx.ellipse(sx - sr * 1.3, sy + sr * 0.3, sr * 1.6, sr * 0.45, 0, 0, 7); ctx.fill();
    const v = 150 + R() * 50; ctx.fillStyle = `rgb(${c(v)},${c(v)},${c(v + 5)})`;
    ctx.beginPath(); ctx.moveTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.4, sy - sr * 0.9); ctx.lineTo(sx + sr * 0.7, sy - sr * 0.6); ctx.lineTo(sx + sr, sy); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 400; i++) ctx.fillRect(R() * W, y + R() * (H - y), 1.5 * d, 1.5 * d);
}

// The rover, three-quarter from behind-left: a gold-foil box on a rocker frame, two blue solar
// wings (one tilted up), a mast with a twin-eyed camera head, six wheels and its shadow.
function rover(x, y, s, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(15,15,22,0.5)'; ctx.beginPath(); ctx.ellipse(x - s * 0.5, y + s * 0.42, s * 1.7, s * 0.2, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8d929c'; ctx.lineWidth = s * 0.07;
  ctx.beginPath(); ctx.moveTo(x - s * 0.8, y + s * 0.3); ctx.lineTo(x - s * 0.35, y - s * 0.02); ctx.lineTo(x + s * 0.05, y + s * 0.3); ctx.moveTo(x - s * 0.35, y - s * 0.02); ctx.lineTo(x + s * 0.75, y + s * 0.3); ctx.stroke();
  for (const wx of [-0.8, 0.05, 0.75]) {
    const cx = x + wx * s, cy = y + s * 0.3, r = s * 0.2;
    ctx.fillStyle = '#2a2d35'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6b707a'; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, 0, 7); ctx.stroke();
    for (let i = 0; i < 6; i++) { const t = (i * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(t) * r * 0.8, cy + Math.sin(t) * r * 0.8); ctx.stroke(); }
  }
  const bx = x - s * 0.95, by = y - s * 0.55, bw = s * 1.8, bh = s * 0.5;
  const foil = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  foil.addColorStop(0, '#b8892c'); foil.addColorStop(0.35, '#f2d58a'); foil.addColorStop(0.55, '#c99a3a'); foil.addColorStop(1, '#8a6420');
  ctx.fillStyle = foil; ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = 'rgba(90,60,15,0.55)'; ctx.lineWidth = s * 0.02;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(bx + (bw * i) / 6, by + bh * 0.1); ctx.lineTo(bx + (bw * i) / 6 + s * 0.05, by + bh * 0.9); ctx.stroke(); }
  ctx.fillStyle = '#d7dbe3'; ctx.fillRect(bx, by - s * 0.06, bw, s * 0.08);
  const panel = (px, py, pw, ph, tilt) => {
    ctx.save(); ctx.translate(px, py); ctx.transform(1, 0, tilt, 1, 0, 0);
    ctx.fillStyle = '#1d2f6b'; ctx.fillRect(0, -ph, pw, ph);
    ctx.strokeStyle = 'rgba(140,180,255,0.6)'; ctx.lineWidth = s * 0.015;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo((pw * i) / 6, -ph); ctx.lineTo((pw * i) / 6, 0); ctx.stroke(); }
    for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, (-ph * i) / 3); ctx.lineTo(pw, (-ph * i) / 3); ctx.stroke(); }
    ctx.strokeStyle = '#c7ccd6'; ctx.lineWidth = s * 0.03; ctx.strokeRect(0, -ph, pw, ph);
    ctx.restore();
  };
  panel(bx - s * 0.05, by - s * 0.06, bw * 0.55, s * 0.16, -0.6);
  ctx.save(); ctx.translate(bx + bw * 0.52, by - s * 0.06); ctx.rotate(-0.55);
  ctx.fillStyle = '#1d2f6b'; ctx.fillRect(0, -s * 0.05, bw * 0.55, s * 0.12);
  ctx.strokeStyle = 'rgba(140,180,255,0.6)'; ctx.lineWidth = s * 0.015; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo((bw * 0.55 * i) / 6, -s * 0.05); ctx.lineTo((bw * 0.55 * i) / 6, s * 0.07); ctx.stroke(); }
  ctx.strokeStyle = '#c7ccd6'; ctx.lineWidth = s * 0.03; ctx.strokeRect(0, -s * 0.05, bw * 0.55, s * 0.12);
  ctx.restore();
  ctx.fillStyle = '#c7ccd6'; ctx.fillRect(bx + bw * 0.82, by - s * 0.9, s * 0.07, s * 0.86);
  ctx.fillStyle = '#e4e7ee'; ctx.fillRect(bx + bw * 0.7, by - s * 1.08, s * 0.46, s * 0.2);
  ctx.fillStyle = '#1a1c22'; ctx.beginPath(); ctx.arc(bx + bw * 0.78, by - s * 0.98, s * 0.05, 0, 7); ctx.arc(bx + bw * 0.9, by - s * 0.98, s * 0.05, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(140,220,255,0.8)'; ctx.beginPath(); ctx.arc(bx + bw * 0.785, by - s * 0.995, s * 0.015, 0, 7); ctx.arc(bx + bw * 0.905, by - s * 0.995, s * 0.015, 0, 7); ctx.fill();
  ctx.restore();
}

// Wheel tracks from the rover back toward the viewer.
function tracks(x0, y0, x1, y1, s) {
  ctx.save(); ctx.strokeStyle = 'rgba(70,70,78,0.55)'; ctx.lineWidth = s * 0.1;
  for (const o of [-0.45, 0.45]) { ctx.beginPath(); ctx.moveTo(x0 + o * s, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + s, (y0 + y1) / 2, x1 + o * s * 2.2, y1); ctx.stroke(); }
  ctx.restore();
}

// The 'hut': a small pale block, its top lit, its right face in light, its left in shade, with a shadow.
function hut(x, y, s) {
  ctx.fillStyle = 'rgba(15,15,22,0.5)'; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y); ctx.lineTo(x - s * 1.6, y + s * 0.15); ctx.lineTo(x - s * 1.4, y + s * 0.3); ctx.lineTo(x + s * 0.4, y + s * 0.12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgb(150,150,158)'; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y); ctx.lineTo(x - s * 0.5, y - s * 0.85); ctx.lineTo(x, y - s * 0.72); ctx.lineTo(x, y + s * 0.1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgb(232,232,236)'; ctx.beginPath(); ctx.moveTo(x, y + s * 0.1); ctx.lineTo(x, y - s * 0.72); ctx.lineTo(x + s * 0.45, y - s * 0.88); ctx.lineTo(x + s * 0.45, y - s * 0.02); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgb(205,205,212)'; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.85); ctx.lineTo(x - s * 0.05, y - s * 1.0); ctx.lineTo(x + s * 0.45, y - s * 0.88); ctx.lineTo(x, y - s * 0.72); ctx.closePath(); ctx.fill();
}

// The rock up close: a faceted boulder whose outline reads as a crouching rabbit (a long low back,
// a raised head, two slab ears), lit from the right; small long stones before it ('carrots').
function rabbitRock(x, y, s, k = 1) {
  const P = (pts) => { ctx.beginPath(); pts.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](x + px * s, y + py * s)); ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = 'rgba(12,12,18,0.55)'; P([[-1.3, 0.1], [-2.6, 0.32], [-2.4, 0.42], [1.2, 0.25], [1.25, 0.1]]);
  ctx.fillStyle = 'rgb(88,88,96)'; P([[-1.25, 0.1], [-1.3, -0.45], [-1.05, -0.85], [-0.75, -0.6], [-0.5, 0.12]]);
  ctx.fillStyle = 'rgb(122,122,130)'; P([[-0.75, -0.6], [-0.45, -0.72], [0.15, -0.8], [0.1, 0.14], [-0.5, 0.12]]);
  ctx.fillStyle = 'rgb(168,168,176)'; P([[0.15, -0.8], [0.7, -0.66], [0.75, 0.14], [0.1, 0.14]]);
  ctx.fillStyle = 'rgb(205,205,212)'; P([[0.7, -0.66], [1.15, -0.35], [1.25, 0.1], [0.75, 0.14]]);
  ctx.fillStyle = 'rgb(186,186,194)'; P([[-1.05, -0.85], [-0.7, -0.98], [0.2, -0.86], [0.15, -0.8], [-0.45, -0.72], [-0.75, -0.6]]);
  ctx.save(); ctx.globalAlpha = k;
  ctx.fillStyle = 'rgb(100,100,108)'; P([[-1.08, -0.82], [-1.2, -1.5], [-1.08, -1.56], [-0.92, -0.88]]);
  ctx.fillStyle = 'rgb(160,160,168)'; P([[-1.08, -1.56], [-0.98, -1.53], [-0.86, -0.9], [-0.92, -0.88]]);
  ctx.fillStyle = 'rgb(110,110,118)'; P([[-0.85, -0.9], [-0.8, -1.45], [-0.68, -1.45], [-0.7, -0.88]]);
  ctx.fillStyle = 'rgb(176,176,184)'; P([[-0.68, -1.45], [-0.6, -1.4], [-0.6, -0.86], [-0.7, -0.88]]);
  ctx.restore();
  ctx.strokeStyle = 'rgba(30,30,36,0.55)'; ctx.lineWidth = 1.4 * d;
  ctx.beginPath(); ctx.moveTo(x - s * 0.2, y - s * 0.78); ctx.lineTo(x - s * 0.1, y - s * 0.3); ctx.lineTo(x - s * 0.22, y + s * 0.1); ctx.moveTo(x + s * 0.45, y - s * 0.7); ctx.lineTo(x + s * 0.52, y - s * 0.25); ctx.stroke();
  ctx.fillStyle = 'rgb(25,25,30)'; ctx.beginPath(); ctx.arc(x - s * 1.08, y - s * 0.58, s * 0.045, 0, 7); ctx.fill();
  for (const [dx, len, h] of [[-1.85, 0.3, 0.09], [-2.15, 0.22, 0.07], [-1.6, 0.16, 0.06]]) {
    ctx.fillStyle = 'rgba(12,12,18,0.5)'; P([[dx - len * 0.5, 0.12], [dx - len * 0.9, 0.2], [dx + len * 0.3, 0.2], [dx + len * 0.5, 0.12]]);
    ctx.fillStyle = 'rgb(118,118,126)'; P([[dx - len * 0.5, 0.12], [dx - len * 0.35, 0.12 - h], [dx, 0.12 - h * 1.1], [dx, 0.12]]);
    ctx.fillStyle = 'rgb(182,182,190)'; P([[dx, 0.12], [dx, 0.12 - h * 1.1], [dx + len * 0.4, 0.12 - h * 0.7], [dx + len * 0.5, 0.12]]);
  }
}

// A full moon with the rabbit pounding medicine, as the old story sees its dark patches.
function storyMoon(x, y, r, k) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgb(255,248,220)'); g.addColorStop(1, 'rgb(225,205,150)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.55 * ease(clamp(k / 0.3)); ctx.fillStyle = 'rgb(150,130,90)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.15, y + r * 0.1, r * 0.32, r * 0.24, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - r * 0.42, y - r * 0.12, r * 0.15, r * 0.14, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - r * 0.48, y - r * 0.38, r * 0.05, r * 0.18, -0.3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - r * 0.36, y - r * 0.4, r * 0.05, r * 0.17, 0.2, 0, 7); ctx.fill();
  const lift = Math.abs(Math.sin(k * Math.PI * 6)) * r * 0.08;
  ctx.fillRect(x + r * 0.15, y - r * 0.2 - lift, r * 0.06, r * 0.32);
  ctx.beginPath(); ctx.moveTo(x + r * 0.05, y + r * 0.15); ctx.lineTo(x + r * 0.42, y + r * 0.15); ctx.lineTo(x + r * 0.35, y + r * 0.42); ctx.lineTo(x + r * 0.12, y + r * 0.42); ctx.closePath(); ctx.fill();
  ctx.restore();
}

window.PARTS = [
  // 1: Yutu-2 rolling off the lander (real photo, full screen).
  (s, film, k) => {
    photo(IMG.hutLeaving, { k, zoom: 0.12, ax: 0.62, ay: 0.5 }); shade(0.7, 0.4);
    T(w.leaving, W * 0.45, H * 0.62, { size: 11, back: true });
    T(w.credit, W * 0.45, H * 0.66, { size: 9, color: 'rgba(255,255,255,0.75)' });
  },
  // 2: the far-side panorama, panning slowly across a band in the middle.
  (s, film, k) => {
    sky(0.6);
    const im = IMG.hutPano, bh = H * 0.36, sc = bh / im.naturalHeight, iw = im.naturalWidth * sc;
    const x = -(iw - W) * (0.25 + 0.4 * ease(k));
    ctx.drawImage(im, x, MID - bh / 2, iw, bh);
    T(w.pano, W * 0.45, MID + bh / 2 + 26 * d, { size: 12, back: true });
    T(w.credit, W * 0.45, MID + bh / 2 + 52 * d, { size: 9, color: 'rgba(255,255,255,0.75)' });
  },
  // 3: the story moon: the rabbit pounding medicine; the names they lent the probe and the rover.
  (s, film, k) => {
    sky();
    storyMoon(W * 0.45, H * 0.45, W * 0.28, k);
    if (k > 0.3) T(w.change, W * 0.45, H * 0.6, { size: 13, color: GOLD, back: true });
    if (k > 0.55) T(w.yutu, W * 0.45, H * 0.645, { size: 13, color: CYAN, back: true });
  },
  // 4: drawn: the horizon, the rover in front, the small block about 80 m away.
  (s, film, k) => {
    sky(0.5);
    const hy = H * 0.45; ground(hy, 1, 3);
    const hx = W * 0.64;
    const a = ease(clamp((k - 0.15) / 0.25));
    ctx.save(); ctx.globalAlpha = a; hut(hx, hy + 2 * d, 7 * d); ctx.restore();
    tracks(W * 0.22, H * 0.64, W * 0.02, H * 0.72, 30 * d);
    rover(W * 0.24, H * 0.62, 34 * d);
    if (k > 0.35) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.setLineDash([6 * d, 6 * d]); ctx.lineWidth = 2 * d;
      ctx.beginPath(); ctx.moveTo(W * 0.34, H * 0.56); ctx.lineTo(hx - 6 * d, hy + 4 * d); ctx.stroke(); ctx.restore();
      T(w.m80, W * 0.5, H * 0.53, { size: 12, back: true });
    }
    if (k > 0.6) T(w.hut, hx, hy - 30 * d, { size: 13, color: GOLD, back: true });
    drawnBadge();
  },
  // 5: drawn: closer on the block; a dashed dream of a domed base flickers over it.
  (s, film, k) => {
    sky(0.5);
    const hy = H * 0.5; ground(hy, 1, 5);
    const sz = (22 + 10 * ease(k)) * d, hx = W * 0.47;
    hut(hx, hy + 6 * d, sz);
    const g = clamp((k - 0.2) / 0.25) * (0.55 + 0.45 * Math.sin(k * 20));
    if (g > 0) {
      ctx.save(); ctx.globalAlpha = g; ctx.strokeStyle = 'rgb(140,255,200)'; ctx.setLineDash([5 * d, 5 * d]); ctx.lineWidth = 2 * d;
      ctx.beginPath(); ctx.arc(hx, hy - sz * 1.1, sz * 1.5, Math.PI, 0); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx, hy - sz * 2.6); ctx.lineTo(hx, hy - sz * 3.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx, hy - sz * 3.5, 3 * d, 0, 7); ctx.stroke(); ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
      const t = clamp((k - 0.15 - i * 0.12) / 0.2);
      if (t > 0) T('?', W * (0.24 + i * 0.22), hy - (90 + (i % 2) * 24) * d - t * 10 * d, { size: 22, color: `rgba(255,210,120,${t})` });
    }
    if (k > 0.3) T(w.alien, W * 0.45, H * 0.64, { size: 14, back: true });
    drawnBadge();
  },
  // 6: closing in over about a month: by day the rover inches on, through the two-week night it rests.
  (s, film, k) => {
    sky(0.5);
    const x0 = W * 0.14, x1 = W * 0.7, y = H * 0.58;
    ground(H * 0.48, 0.9, 7);
    const cyc = k * 2, inDay = (cyc % 1) < 0.5;
    const moved = clamp(Math.floor(cyc) * 0.5 + Math.min(cyc % 1, 0.5));
    const rx = x0 + (x1 - x0) * moved;
    ctx.save(); ctx.strokeStyle = 'rgba(70,70,78,0.6)'; ctx.lineWidth = 3 * d;
    for (const o of [-5, 5]) { ctx.beginPath(); ctx.moveTo(x0 - 40 * d, y + 10 * d + o * d * 0.3); ctx.lineTo(rx, y + 10 * d + o * d * 0.3); ctx.stroke(); }
    ctx.restore();
    hut(x1 + 50 * d, y + 8 * d, 26 * d);
    rover(rx, y, 24 * d);
    if (!inDay) { ctx.fillStyle = 'rgba(0,0,25,0.6)'; ctx.fillRect(0, 0, W, H); }
    const ix = W * 0.45, iy = H * 0.37;
    if (inDay) {
      ctx.fillStyle = SUNC; ctx.beginPath(); ctx.arc(ix, iy, 15 * d, 0, 7); ctx.fill();
      ctx.strokeStyle = SUNC; ctx.lineWidth = 2.5 * d;
      for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4 + k * 3; ctx.beginPath(); ctx.moveTo(ix + Math.cos(t) * 20 * d, iy + Math.sin(t) * 20 * d); ctx.lineTo(ix + Math.cos(t) * 27 * d, iy + Math.sin(t) * 27 * d); ctx.stroke(); }
    } else { ctx.fillStyle = 'rgb(220,225,255)'; ctx.beginPath(); ctx.arc(ix, iy, 14 * d, 0, 7); ctx.fill(); ctx.fillStyle = '#04050a'; ctx.beginPath(); ctx.arc(ix + 6 * d, iy - 4 * d, 12 * d, 0, 7); ctx.fill(); T('z z', ix + 8 * d, y - 40 * d + 0, { size: 12, color: 'rgb(200,210,255)' }); }
    T(inDay ? w.day : w.night, ix, iy + 38 * d, { size: 13, color: inDay ? SUNC : 'rgb(200,210,255)' });
    T(w.weeks, W * 0.45, H * 0.67, { size: 12, back: true });
  },
  // 7: drawn: up close, a rock shaped like a crouching rabbit; its ears rise into view.
  (s, film, k) => {
    sky(0.5);
    const hy = H * 0.4; ground(hy, 1, 11);
    const ears = ease(clamp((k - 0.3) / 0.25));
    rabbitRock(W * 0.55, H * 0.57, (62 + 8 * ease(k)) * d, ears);
    if (k > 0.45) T(w.rock, W * 0.45, H * 0.655, { size: 14, color: GOLD, back: true });
    if (k > 0.7) T(w.carrot, W * 0.55 - 130 * d, H * 0.57 + 34 * d, { size: 11, color: 'rgb(255,170,90)' });
    drawnBadge();
  },
  // 8: drawn: the rover and the rock face each other; jade rabbit meets jade rabbit.
  (s, film, k) => {
    sky(0.5);
    const hy = H * 0.42; ground(hy, 1, 11);
    tracks(W * 0.2, H * 0.6, W * -0.05, H * 0.7, 24 * d);
    rover(W * 0.24, H * 0.585, 30 * d);
    rabbitRock(W * 0.72, H * 0.59, 42 * d);
    T(w.rover, W * 0.22, H * 0.64, { size: 12, color: CYAN, back: true });
    if (k > 0.35) T(w.named, W * 0.66, H * 0.64, { size: 12, color: GOLD, back: true });
    if (k > 0.2) {
      const p = Math.sin(k * Math.PI * 4) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(255,210,120,${0.4 + 0.5 * p})`;
      for (const [x, y] of [[0.47, 0.5], [0.44, 0.47], [0.5, 0.465]]) { ctx.beginPath(); ctx.arc(W * x, H * y, (3 + 2 * p) * d, 0, 7); ctx.fill(); }
    }
    drawnBadge();
  },
];
