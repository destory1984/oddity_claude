// The Short 블랙홀 곁의 물 (build/promo/coreWater-lines.json), drawn by build/promo/slides.cjs:
// one part to each line. Real photos from ESA/Webb weic2617 (CC BY 4.0; sources in THIRD-PARTY.md):
// the zoom into the Galactic Centre (weic2617e), Webb's wide view (weic2617a), the labelled
// close view with IRS 3 and Sgr A* (weic2617b, right panel) and the close-up (weic2617f).
// Parts 4 and 6 are drawn and marked 그림.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', RED = 'rgb(255,140,110)';
const WORDS = {
  ko: { zoom: '우리 은하 중심으로', creditZoom: '사진: ESA/Webb, NASA & CSA, NOIRLab, ESO, NASA/JPL-Caltech (CC BY 4.0)',
    credit: '사진: ESA/Webb, NASA & CSA, F. Peißker 외 (CC BY 4.0)', webb: '제임스 웹이 본 은하 중심 (적외선)',
    ly055: '0.55광년', irs3: 'IRS 3 · 늙은 별', bh: '블랙홀', drawn: '그림',
    sun: '태양', near: '가장 가까운 별', ly42: '약 4.2광년', ly055b: '0.55광년',
    old: 'IRS 3 · 삶의 끝에 이른 별', shells: '층층이 퍼진 먼지', water: '물',
    harsh: '강한 빛 · 먼지가 생기기 어려운 곳', still: '여기서도 먼지가 생긴다' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5;
// Where IRS 3 and Sgr A* are in coreLabels (fractions of the picture) and IRS 3 in coreClose.
const IRS = [0.632, 0.302], SGR = [0.505, 0.5], IRS_CLOSE = [0.633, 0.312];

function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }
function credit(s = w.credit, y = H * 0.66) { T(s, W * 0.44, y, { size: 8.5, color: 'rgba(255,255,255,0.7)' }); }
function focus(im, fx, fy, z = 1, sx = W * 0.45, sy = MID) {
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z;
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  const x = clamp(sx - fx * iw, W - iw, 0), y = clamp(sy - fy * ih, H - ih, 0);
  ctx.drawImage(im, x, y, iw, ih);
  return (px, py) => [x + px * iw, y + py * ih];
}
function ring(x, y, r, a = 1, col = GOLD) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 3 * d;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore();
}
function dashed(x0, y0, x1, y1, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = GOLD; ctx.lineWidth = 3 * d; ctx.setLineDash([8 * d, 6 * d]);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
}
function water(x, y, r, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgb(255,255,255)';
  for (const t of [-0.9, 0.9]) { ctx.beginPath(); ctx.arc(x + Math.sin(t) * r * 1.1, y + Math.cos(t) * r * 1.1, r * 0.6, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgb(110,190,255)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.restore();
}

window.PARTS = [
  // 1: from the whole Milky Way down to Webb's view of the centre (the ESA/Webb zoom collage).
  (s, film, k) => {
    sky();
    const e = ease(k);
    focus(IMG.coreZoom, 0.5, 0.1 + 0.4 * e, 1 + 0.8 * e, W * 0.5, H * 0.55); shade(0.75, 0.38);
    T(w.zoom, W * 0.44, H * 0.62, { size: 11, back: true }); credit(w.creditZoom);
  },
  // 2: Webb's wide infrared view of the centre.
  (s, film, k) => {
    focus(IMG.coreWebb, 0.45, 0.5, 1 + 0.1 * k); shade(0.7, 0.36);
    T(w.webb, W * 0.44, H * 0.62, { size: 11, back: true }); credit();
  },
  // 3: the labelled close view: Sgr A*, IRS 3 and the 0.55 light-years between them.
  (s, film, k) => {
    const m = focus(IMG.coreLabels, 0.57, 0.42, 1.05 + 0.05 * k);
    shade(0.7, 0.34);
    const [ix, iy] = m(...IRS), [bx, by] = m(...SGR), a = ease(clamp((k - 0.2) / 0.3));
    dashed(bx, by, ix, iy, a);
    ring(ix, iy, 22 * d, a);
    if (a > 0.5) T(w.ly055, (bx + ix) / 2 - 46 * d, (by + iy) / 2 + 6 * d, { size: 12, color: GOLD, back: true });
  },
  // 4: drawn: the Sun to the nearest star (about 4.2 light-years) against 0.55 light-years.
  (s, film, k) => {
    sky(0.5); drawnBadge();
    const x0 = W * 0.08, full = W * 0.74, a = ease(clamp(k / 0.35)), b = ease(clamp((k - 0.3) / 0.3));
    const bar = (y, len, col, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(x0, y - 5 * d, len, 10 * d); ctx.restore(); };
    bar(H * 0.42, full * a, CYAN, 1);
    ctx.fillStyle = 'rgb(255,220,120)'; ctx.beginPath(); ctx.arc(x0, H * 0.42, 9 * d, 0, 7); ctx.fill();
    T(w.sun, x0 + 2 * d, H * 0.385, { size: 11, align: 'left' });
    if (a > 0.9) { T(w.near, x0 + full, H * 0.385, { size: 11, align: 'right' }); T(w.ly42, x0 + full / 2, H * 0.455, { size: 12, color: CYAN }); }
    if (b > 0) {
      bar(H * 0.56, full * (0.55 / 4.24) * b, GOLD, 1);
      ctx.fillStyle = '#000'; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2 * d;
      ctx.beginPath(); ctx.arc(x0, H * 0.56, 9 * d, 0, 7); ctx.fill(); ctx.stroke();
      T(w.bh, x0 + 2 * d, H * 0.525, { size: 11, align: 'left' });
      if (b > 0.9) { T('IRS 3', x0 + full * 0.13 + 8 * d, H * 0.56, { size: 11, align: 'left', color: GOLD }); T(w.ly055b, x0 + 2 * d, H * 0.595, { size: 12, color: GOLD, align: 'left' }); }
    }
  },
  // 5: close-up on IRS 3, the old star shedding its outer layers.
  (s, film, k) => {
    const m = focus(IMG.coreClose, ...IRS_CLOSE, 1.6 + 0.4 * ease(k), W * 0.45, H * 0.47); shade(0.7, 0.34);
    const [x, y] = m(...IRS_CLOSE);
    ring(x, y, 30 * d, ease(clamp(k / 0.3)));
    if (k > 0.25) T(w.old, W * 0.44, H * 0.64, { size: 12, color: GOLD, back: true });
  },
  // 6: drawn: the star in layered shells of dust, water among them.
  (s, film, k) => {
    sky(0.5); drawnBadge();
    const cx = W * 0.44, cy = MID - 10 * d;
    for (let i = 4; i >= 1; i--) {
      const a = ease(clamp((k - (4 - i) * 0.1) / 0.3)), r = (34 + i * 26) * d;
      ctx.save(); ctx.globalAlpha = 0.45 * a; ctx.strokeStyle = `rgb(${200 - i * 18},${140 - i * 12},${100 - i * 8})`; ctx.lineWidth = 10 * d;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.restore();
    }
    const g = ctx.createRadialGradient(cx, cy, 2 * d, cx, cy, 30 * d);
    g.addColorStop(0, 'rgb(255,235,200)'); g.addColorStop(1, 'rgba(255,120,70,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 30 * d, 0, 7); ctx.fill();
    const wa = ease(clamp((k - 0.45) / 0.25));
    for (const [t, rr] of [[0.6, 72], [2.4, 98], [4.1, 64], [5.3, 112]]) water(cx + Math.cos(t + k) * rr * d, cy + Math.sin(t + k) * rr * d, 8 * d, wa);
    if (k > 0.3) T(w.shells, cx, cy + 150 * d, { size: 12, color: 'rgb(230,180,140)', back: true });
    if (wa > 0.5) T(w.water, cx, cy + 178 * d, { size: 12, color: 'rgb(110,190,255)', back: true });
  },
  // 7: the centre again, darker at the edges: a harsh place for dust.
  (s, film, k) => {
    focus(IMG.coreWebb, 0.47, 0.48, 1.4 + 0.1 * k);
    const g = ctx.createRadialGradient(W * 0.45, MID, 20 * d, W * 0.45, MID, 260 * d);
    g.addColorStop(0, `rgba(255,240,210,${0.35 * ease(clamp(k / 0.4))})`); g.addColorStop(1, 'rgba(255,240,210,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    shade(0.7, 0.36);
    if (k > 0.25) T(w.harsh, W * 0.44, H * 0.64, { size: 11.5, color: GOLD, back: true });
  },
  // 8: back to IRS 3 beside the black hole, glowing.
  (s, film, k) => {
    const m = focus(IMG.coreLabels, 0.57, 0.42, 1.1);
    shade(0.7, 0.34);
    const [ix, iy] = m(...IRS), p = 0.5 + 0.5 * Math.sin(k * Math.PI * 4);
    ring(ix, iy, (22 + 6 * p) * d, 0.6 + 0.4 * p);
    if (k > 0.2) T(w.still, W * 0.44, H * 0.64, { size: 12, color: GOLD, back: true });
    credit(w.credit, H * 0.685);
  },
];
