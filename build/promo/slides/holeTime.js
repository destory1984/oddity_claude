// The Short 블랙홀 곁의 1시간이 지구의 7년? (build/promo/holeTime-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real photos, the same as the 우주 상식 course
// blackholeTime uses (sources in THIRD-PARTY.md): the EHT image of M87, Einstein in 1921, NASA's
// GPS satellite. Parts 2, 5, 6 and 7 are drawn and marked 그림.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', RED = 'rgb(255,140,110)';
const WORDS = {
  ko: { m87: '실제 블랙홀 · M87 (2019)', ehtCredit: '사진: Event Horizon Telescope (CC BY 4.0)', drawn: '그림',
    planet: '블랙홀 곁 행성', earth: '지구', hour: '1시간', years: '7년',
    einstein: '아인슈타인 (1921)', einsteinCredit: '사진: F. Schmutzer',
    gps: 'GPS 위성 · 하루 100만분의 38초 빨라진다', gpsCredit: '그림: NASA',
    still: '돌지 않는 블랙홀', x14: '약 1.4배', spin: '아주 빨리 도는 블랙홀', xMany: '수만 배',
    film: '영화 설정', x60k: '약 6만 배', real: '가스를 빨아들이는 블랙홀', x11: '약 11배', trueTime: '느려지는 시간은 진짜' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5;

function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }
function credit(s, y = H * 0.66) { T(s, W * 0.44, y, { size: 8.5, color: 'rgba(255,255,255,0.7)' }); }
function focus(im, fx, fy, z = 1, sx = W * 0.45, sy = MID) {
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z;
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, clamp(sx - fx * iw, W - iw, 0), clamp(sy - fy * ih, H - ih, 0), iw, ih);
}
function fit(im, cx, cy, bw, bh, z = 1) {
  const s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight) * z, iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, cx - iw / 2, cy - ih / 2, iw, ih);
  return { x: cx - iw / 2, y: cy - ih / 2, w: iw, h: ih };
}
function clock(cx, cy, r, turns, col) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3 * d;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85); ctx.lineTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95); ctx.stroke(); }
  const a = turns * Math.PI * 2 - Math.PI / 2;
  ctx.lineWidth = 4 * d; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75); ctx.stroke();
  ctx.restore();
}
// A black hole with a planet on a circular orbit of radius ro; spin draws swirls round it.
function holeOrbit(cx, cy, rh, ro, k, spin) {
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([6 * d, 6 * d]); ctx.lineWidth = 2 * d;
  ctx.beginPath(); ctx.arc(cx, cy, ro, 0, 7); ctx.stroke(); ctx.restore();
  const g = ctx.createRadialGradient(cx, cy, rh, cx, cy, rh * 1.6);
  g.addColorStop(0, 'rgba(255,190,120,0.7)'); g.addColorStop(1, 'rgba(255,190,120,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rh * 1.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, rh, 0, 7); ctx.fill();
  if (spin) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,210,150,0.8)'; ctx.lineWidth = 2.5 * d;
    for (let i = 0; i < 3; i++) { const a0 = k * Math.PI * 8 + i * 2.1; ctx.beginPath(); ctx.arc(cx, cy, rh * 1.25, a0, a0 + 1.2); ctx.stroke(); }
    ctx.restore();
  }
  const a = k * Math.PI * 2 * (spin ? 3 : 1.2);
  ctx.fillStyle = 'rgb(120,190,255)'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * ro, cy + Math.sin(a) * ro, 8 * d, 0, 7); ctx.fill();
}

window.PARTS = [
  // 1: the real black hole in M87, full screen.
  (s, film, k) => {
    sky(); focus(IMG.m87, 0.5, 0.5, 1.05 + 0.08 * k); shade(0.7, 0.36);
    T(w.m87, W * 0.44, H * 0.64, { size: 11, back: true }); credit(w.ehtCredit, H * 0.68);
  },
  // 2: drawn: an hour on the planet against seven years on Earth.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    clock(W * 0.24, H * 0.46, 62 * d, k * 0.08, CYAN);
    clock(W * 0.64, H * 0.46, 62 * d, k * 40, GOLD);
    T(w.planet, W * 0.24, H * 0.55, { size: 11.5, color: CYAN }); T(w.hour, W * 0.24, H * 0.585, { size: 14, color: CYAN });
    T(w.earth, W * 0.64, H * 0.55, { size: 11.5, color: GOLD }); T(w.years, W * 0.64, H * 0.585, { size: 14, color: GOLD });
  },
  // 3: Einstein.
  (s, film, k) => {
    sky(0.6);
    const r = fit(IMG.htEinstein, W * 0.44, H * 0.47, W * 0.7, H * 0.34, 1 + 0.04 * k);
    T(w.einstein, W * 0.44, r.y + r.h + 26 * d, { size: 12, color: GOLD, back: true }); credit(w.einsteinCredit, r.y + r.h + 52 * d);
  },
  // 4: a GPS satellite.
  (s, film, k) => {
    sky(0.8);
    const r = fit(IMG.htGps, W * 0.44, H * 0.46, W * 0.8, H * 0.3, 1 + 0.05 * k);
    T(w.gps, W * 0.44, r.y + r.h + 26 * d, { size: 11, back: true }); credit(w.gpsCredit, r.y + r.h + 52 * d);
  },
  // 5: drawn: a black hole that does not spin; the closest steady orbit is well out.
  (s, film, k) => {
    sky(0.5); drawnBadge();
    holeOrbit(W * 0.44, H * 0.47, 30 * d, 92 * d, k, false);
    T(w.still, W * 0.44, H * 0.6, { size: 12, back: true });
    if (k > 0.35) T(w.x14, W * 0.44, H * 0.64, { size: 14, color: CYAN, back: true });
  },
  // 6: drawn: a black hole spinning almost as fast as it can; the orbit hugs it.
  (s, film, k) => {
    sky(0.5); drawnBadge();
    holeOrbit(W * 0.44, H * 0.47, 30 * d, 40 * d, k, true);
    T(w.spin, W * 0.44, H * 0.6, { size: 12, back: true });
    if (k > 0.45) T(w.xMany, W * 0.44, H * 0.64, { size: 14, color: GOLD, back: true });
  },
  // 7: drawn: the film's 60,000 times against about 11 times.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    const b = ease(clamp((k - 0.3) / 0.25));
    T(w.film, W * 0.44, H * 0.4, { size: 11.5, color: 'rgba(255,255,255,0.75)' });
    T(w.x60k, W * 0.44, H * 0.445, { size: 20, color: b > 0.5 ? 'rgba(255,210,120,0.35)' : GOLD });
    if (b > 0.5) { ctx.strokeStyle = RED; ctx.lineWidth = 3 * d; ctx.beginPath(); ctx.moveTo(W * 0.24, H * 0.445); ctx.lineTo(W * 0.64, H * 0.445); ctx.stroke(); }
    if (b > 0) {
      ctx.save(); ctx.globalAlpha = b;
      T(w.real, W * 0.44, H * 0.53, { size: 11.5, color: 'rgba(255,255,255,0.75)' });
      T(w.x11, W * 0.44, H * 0.575, { size: 20, color: CYAN });
      ctx.restore();
    }
  },
  // 8: M87 again.
  (s, film, k) => {
    sky(); focus(IMG.m87, 0.5, 0.55, 1.2 + 0.1 * k); shade(0.7, 0.36);
    if (k > 0.2) T(w.trueTime, W * 0.44, H * 0.64, { size: 12, color: GOLD, back: true });
    credit(w.ehtCredit, H * 0.68);
  },
];
