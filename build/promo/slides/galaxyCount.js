// The Short 우주에 은하는 몇 개일까 (build/promo/galaxyCount-lines.json), drawn by build/promo/slides.cjs:
// one part to each line. Real photos, the same as the 우주 상식 course galaxyCount uses
// (public/assets/galaxyCount/, sources in THIRD-PARTY.md): the Hubble Deep Field, the ESO Milky Way
// panorama, Andromeda, Hubble's portrait and his 1923 "VAR!" plate, Webb's First Deep Field.
// Only part 6 (the rising count) is drawn, marked 그림.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)';
const WORDS = {
  ko: { hdf: '허블 딥 필드 (1995)', hdfCredit: '사진: R. Williams (STScI), Hubble Deep Field Team, NASA',
    milky: '은하수 · 우리 은하', milkyCredit: '사진: ESO/S. Brunier (CC BY 4.0)',
    andromeda: '안드로메다', andromedaCredit: '사진: NASA/JPL-Caltech',
    hubble: '에드윈 허블', hubbleCredit: '사진: Johan Hagemeyer',
    plate: '1923년, 허블이 「VAR!」라고 적은 사진판', plateCredit: '사진: Carnegie Observatories, NASA, ESA, Z. Levay (STScI)',
    drawn: '그림', y1: '1920년 무렵', y2: '1930년대', y3: '1980년 무렵', n1: '1개?', n2: '1억 개', n3: '1,000억 개',
    found: '1995 · 은하 약 3,000개', guess: '2016 · 어림 2조 개',
    webb: '제임스 웹의 첫 딥 필드 (2022)', webbCredit: '사진: NASA, ESA, CSA, STScI' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5;

function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }
function credit(s, y = H * 0.66) { T(s, W * 0.44, y, { size: 8.5, color: 'rgba(255,255,255,0.7)' }); }
function focus(im, fx, fy, z = 1, sx = W * 0.45, sy = MID) {
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z;
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  const x = clamp(sx - fx * iw, W - iw, 0), y = clamp(sy - fy * ih, H - ih, 0);
  ctx.drawImage(im, x, y, iw, ih);
}
// A picture fitted inside a box, centred, with a thin frame.
function fit(im, cx, cy, bw, bh, z = 1) {
  const s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight) * z, iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, cx - iw / 2, cy - ih / 2, iw, ih);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2 * d; ctx.strokeRect(cx - iw / 2, cy - ih / 2, iw, ih);
  return { x: cx - iw / 2, y: cy - ih / 2, w: iw, h: ih };
}

window.PARTS = [
  // 1: the Hubble Deep Field, full screen.
  (s, film, k) => {
    focus(IMG.gcHdf, 0.5, 0.5, 1 + 0.12 * k); shade(0.7, 0.36);
    T(w.hdf, W * 0.44, H * 0.62, { size: 11, back: true }); credit(w.hdfCredit);
  },
  // 2: the Milky Way panorama, panning in a band.
  (s, film, k) => {
    sky(0.6);
    const im = IMG.gcMilkyway, bh = H * 0.36, sc = bh / im.naturalHeight, iw = im.naturalWidth * sc;
    ctx.drawImage(im, -(iw - W) * (0.2 + 0.6 * ease(k)), MID - bh / 2, iw, bh);
    T(w.milky, W * 0.44, MID + bh / 2 + 26 * d, { size: 12, back: true });
    credit(w.milkyCredit, MID + bh / 2 + 52 * d);
  },
  // 3: Andromeda.
  (s, film, k) => {
    focus(IMG.gcAndromeda, 0.5, 0.5, 1.1 + 0.1 * k); shade(0.7, 0.36);
    T(w.andromeda, W * 0.44, H * 0.64, { size: 12, color: GOLD, back: true }); credit(w.andromedaCredit, H * 0.68);
  },
  // 4: Edwin Hubble.
  (s, film, k) => {
    sky(0.6);
    const r = fit(IMG.gcHubblePortrait, W * 0.44, H * 0.47, W * 0.72, H * 0.36, 1 + 0.04 * k);
    T(w.hubble, W * 0.44, r.y + r.h + 26 * d, { size: 12, color: GOLD, back: true });
    credit(w.hubbleCredit, r.y + r.h + 52 * d);
  },
  // 5: the 1923 plate with "VAR!".
  (s, film, k) => {
    sky(0.6);
    const r = fit(IMG.gcVarPlate, W * 0.44, H * 0.47, W * 0.78, H * 0.36, 1 + 0.06 * k);
    T(w.plate, W * 0.44, r.y + r.h + 26 * d, { size: 11, back: true });
    credit(w.plateCredit, r.y + r.h + 52 * d);
  },
  // 6: drawn: the count rising, 1 → 100 million → 100 billion.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    [[w.y1, w.n1, 0], [w.y2, w.n2, 0.25], [w.y3, w.n3, 0.55]].forEach(([y, n, at], i) => {
      const a = ease(clamp((k - at) / 0.15));
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a;
      T(y, W * 0.12, H * (0.4 + i * 0.09), { size: 12, align: 'left', color: 'rgba(255,255,255,0.75)' });
      T(n, W * 0.78, H * (0.4 + i * 0.09), { size: 14 + i * 3, align: 'right', color: i === 2 ? GOLD : CYAN });
      ctx.restore();
    });
  },
  // 7: the Deep Field growing out of a speck of sky.
  (s, film, k) => {
    sky();
    const g = ease(clamp(k / 0.45)), side = W * (0.04 + 0.62 * g);
    ctx.drawImage(IMG.gcHdf, W * 0.44 - side / 2, H * 0.45 - side / 2, side, side);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2 * d; ctx.strokeRect(W * 0.44 - side / 2, H * 0.45 - side / 2, side, side);
    if (k > 0.35) T(w.found, W * 0.44, H * 0.45 + W * 0.33 + 22 * d, { size: 12, color: GOLD, back: true });
    if (k > 0.6) T(w.guess, W * 0.44, H * 0.45 + W * 0.33 + 50 * d, { size: 12, color: CYAN, back: true });
  },
  // 8: Webb's First Deep Field.
  (s, film, k) => {
    focus(IMG.gcWebbDeep, 0.5, 0.5, 1 + 0.12 * k); shade(0.7, 0.36);
    T(w.webb, W * 0.44, H * 0.62, { size: 11, back: true }); credit(w.webbCredit);
  },
];
