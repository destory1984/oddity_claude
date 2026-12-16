// The Short 지구가 태양에 가장 가까울 때가 한겨울이다 (build/promo/perihelionWinter-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real photos (sources in THIRD-PARTY.md and
// assets/promo/perihelionWinter-img/SOURCES.md), copied to assets/promo/shortPhotos/:
// - periSnow: Tapgol Park, Seoul, after the snow of 2010-01-04, Mark & Emma Hambleton & Dolan (CC BY-SA 2.0).
// - periSun: SDO/HMI continuum, 2026-01-03 (NASA/SDO), the label row cut off.
// - periDec, periJun: DSCOVR EPIC natural colour, 2025-12-21 and 2025-06-21 at 02:52 UTC (NASA EPIC Team).
// - periBeach: Newcastle beach, NSW, Christmas Day 1954, Sam Hood / State Library of NSW (public domain),
//   upscaled 4x with Upscayl (ultrasharp-4x).
// - periSanta: buskers in Santa hats, Circular Quay, Sydney, December 2001, TwoWings (CC BY-SA 2.5).
// Part 2's bars are to scale (147.1 and 152.1 million km). Part 3 is a plain drawing of the tilt.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,225,255)';
const WORDS = {
  ko: { snow: '사진: Mark & Emma Hambleton & Dolan (CC BY-SA 2.0)', snowWhen: '서울, 2010년 1월 4일',
    sdo: '사진: NASA/SDO', epic: '사진: NASA EPIC Team (2025)', jan: '1월 초  1억 4,710만 km', jul: '7월 초  1억 5,210만 km',
    scale: '길이는 실제 비율', sun: '태양', janEarth: '1월', julEarth: '7월', north: '북', tilt: '23.4°',
    janNote: '북반구가 태양 반대로 기운다', julNote: '북반구가 태양 쪽으로 기운다', drawn: '그림',
    dec: '12월 21일', jun: '6월 21일', decNote: '남반구에 해가 높다', junNote: '북반구에 해가 높다',
    beach: '1954년 성탄절, 호주 뉴캐슬 해변', beachCredit: '사진: Sam Hood / State Library of NSW',
    santa: '2001년 12월, 호주 시드니', santaCredit: '사진: TwoWings (CC BY-SA 2.5)' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const CX = W * 0.46;
const credit = (s, y = H * 0.685) => T(s, CX, y, { size: 7.5, color: 'rgba(255,255,255,0.75)', back: true });
const black = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
const fade = (k, t, span = 0.08) => ease(clamp((k - t) / span));
const alpha = (a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; fn(); ctx.restore(); };

// A round photo (disc centre px, py and radius pr in the image) drawn at (cx, cy) with radius r.
function disc(im, px, py, pr, cx, cy, r) {
  const sc = r / pr;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  ctx.drawImage(im, cx - px * sc, cy - py * sc, im.naturalWidth * sc, im.naturalHeight * sc);
  ctx.restore();
}
const sunDisc = (cx, cy, r) => {
  const g = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.5);
  g.addColorStop(0, 'rgba(255,170,60,0.45)'); g.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 1.5, 0, 7); ctx.fill();
  disc(IMG.periSun, 1024, 1024, 967, cx, cy, r);
};
// Disc radius in each EPIC picture: 868 px on 2025-12-21, 830 px on 2025-06-21 (DSCOVR swings nearer or farther on its orbit round L1).
const earthDisc = (im, cx, cy, r) => disc(im, 1024, 1022, im === IMG.periJun ? 830 : 868, cx, cy, r);
function pointer(label, [x, y], [lx, ly], a = 1, color = '#fff') {
  alpha(a, () => {
    ctx.strokeStyle = color; ctx.lineWidth = 2 * d;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 3.5 * d, 0, 7); ctx.fill();
    T(label, lx, ly - 4 * d, { size: 9.5, color, back: true });
  });
}

// (The gold title and captions sat on white snow unread: a dark band under them at the top.)
function topDark() {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.4);
  g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.7, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.4);
}

window.PARTS = [
  // 1: Seoul in snow, slowly closer.
  (s, film, k) => {
    black();
    photo(IMG.periSnow, { k, zoom: 0.1, ax: 0.6 });
    shade(0.75); topDark();
    T(w.snowWhen, CX, H * 0.64, { size: 10, back: true });
    credit(w.snow);
  },
  // 2: the Sun at the left edge, two bars to scale: January (gold) and July (cyan), Earth at each end.
  (s, film, k) => {
    sky(0.7);
    const sx = -W * 0.2, sy = H * 0.5, sr = W * 0.36;
    sunDisc(sx, sy, sr);
    const far = W * 0.95 - sx, near = far * (147.1 / 152.1);
    const grow = ease(clamp(k / 0.35));
    const bar = (len, y, color, label, a) => alpha(a, () => {
      ctx.strokeStyle = color; ctx.lineWidth = 4 * d; ctx.beginPath(); ctx.moveTo(sx + sr, y); ctx.lineTo(sx + len * grow, y); ctx.stroke();
      ctx.fillStyle = 'rgb(90,150,255)'; ctx.beginPath(); ctx.arc(sx + len * grow, y, 7 * d, 0, 7); ctx.fill();
      T(label, W * 0.62, y - 16 * d, { size: 10, color, back: true });
    });
    bar(far, H * 0.56, CYAN, w.jul, 1);
    bar(near, H * 0.46, GOLD, w.jan, fade(k, 0.3, 0.1));
    T(w.scale, W * 0.62, H * 0.62, { size: 8, color: 'rgba(255,255,255,0.7)' });
    shade(0.7);
    credit(w.sdo);
  },
  // 3: the tilt, drawn: the Sun in the middle, Earth in January (left) and July (right), both axes
  // leaning the same way in space (23.4 degrees), so the north leans away in January and toward the Sun in July.
  (s, film, k) => {
    sky(0.7);
    const cy = H * 0.49, ex = W * 0.2, r = W * 0.085, tilt = (23.4 * Math.PI) / 180;
    sunDisc(W * 0.5, cy, W * 0.1);
    for (const [x, im, label, note, a] of [[ex, IMG.periDec, w.janEarth, w.janNote, 1], [W - ex, IMG.periJun, w.julEarth, w.julNote, fade(k, 0.45, 0.1)]]) {
      alpha(a, () => {
        earthDisc(im, x, cy, r);
        // Both axes lean up and to the LEFT: January's Earth (left of the Sun) has its north away from
        // the Sun, July's (right of it) toward it.
        const dx = -Math.sin(tilt) * r * 1.7, dy = -Math.cos(tilt) * r * 1.7;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * d;
        ctx.beginPath(); ctx.moveTo(x - dx, cy - dy); ctx.lineTo(x + dx, cy + dy); ctx.stroke();
        T(w.north, x + dx * 1.15, cy + dy * 1.15, { size: 9, back: true });
        T(label, x, cy + r + 22 * d, { size: 11, color: GOLD, back: true });
        T(note, x, cy + r + 46 * d, { size: 8, back: true });
      });
    }
    // The 23.4 degree mark on January's Earth: a dashed upright line beside the axis.
    alpha(fade(k, 0.15, 0.1), () => {
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.setLineDash([4 * d, 4 * d]); ctx.lineWidth = 2 * d;
      ctx.beginPath(); ctx.moveTo(ex, cy); ctx.lineTo(ex, cy - r * 1.9); ctx.stroke(); ctx.restore();
      T(w.tilt, ex + 4 * d, cy - r * 2.05, { size: 9, color: GOLD, back: true });
    });
    shade(0.7);
    credit(w.drawn);
  },
  // 4: the real Earth on 21 December and 21 June at the same hour, side by side.
  (s, film, k) => {
    sky(0.6);
    const r = W * 0.22 * (1 + 0.04 * k), y = H * 0.48, xl = W * 0.27, xr = W * 0.73;
    earthDisc(IMG.periDec, xl, y, r);
    T(w.dec, xl, y - r - 18 * d, { size: 11, color: GOLD, back: true });
    alpha(fade(k, 0.2, 0.1), () => {
      earthDisc(IMG.periJun, xr, y, r);
      T(w.jun, xr, y - r - 18 * d, { size: 11, color: CYAN, back: true });
    });
    alpha(fade(k, 0.35), () => T(w.decNote, xl, y + r + 22 * d, { size: 9.5, color: GOLD, back: true }));
    alpha(fade(k, 0.55), () => T(w.junNote, xr, y + r + 22 * d, { size: 9.5, color: CYAN, back: true }));
    shade(0.7);
    credit(w.epic);
  },
  // 5: Christmas Day 1954 on Newcastle beach.
  (s, film, k) => {
    black();
    photo(IMG.periBeach, { k, zoom: 0.12, ax: 0.45 });
    shade(0.75); T(w.beach, CX, H * 0.64, { size: 10, back: true }); credit(w.beachCredit);
  },
  // 6: the joke (Australia's Santa in shorts, the user's pick 2026-12-16): Santa hats in Sydney, December 2001.
  (s, film, k) => {
    black();
    photo(IMG.periSanta, { k, zoom: 0.08, ax: 0.62 });
    shade(0.75); T(w.santa, CX, H * 0.64, { size: 10, back: true }); credit(w.santaCredit);
  },
];
