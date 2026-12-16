// The Short 4년 뒤의 디모르포스 (build/promo/heraCrater-lines.json), drawn by build/promo/slides.cjs: one
// part to each line. Real photos only (sources in THIRD-PARTY.md):
// - ESA's Hera Asteroid Framing Camera, released 2026-11-25 and 2026-12-14 (credit "ESA"): heraShadow
//   (Dimorphos's shadow on Didymos, frame 6 of shadowdimorphos.gif), heraFull (hera-afc-dimorphos-crater
//   -261107), both 1020 px upscaled 4x with Upscayl; heraDimo (Dimorphos cut from heraFull's source,
//   about 60 px across, upscaled 4x); heraOrbit00 → 43 (every 5th frame of the 2026-11-13 orbit gif,
//   its time stamp row cut off); heraBoulders (Hyperscout H long exposure, hundreds of boulders).
// - NASA/Johns Hopkins APL (public domain): dartWhole (the final 10 full-frame DRACO images, north up),
//   dartLast (the last complete image, 2 s before impact, upscaled 4x then halved).
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)';
const WORDS = {
  ko: { esa: '사진: ESA', nasa: '사진: NASA/Johns Hopkins APL', didy: '디디모스 (730m)', dimo: '디모르포스 (151m)', shadow: '디모르포스의 그림자',
    last: '충돌 2초 전, 마지막 사진', before: '2022년 충돌 전 · DART', after: '2026년 · 헤라', flat: '납작해진 면',
    boulders: '둘레의 바위들 (점과 줄)', orbit: '2026년 11월 13일 · 헤라', period: '성공 기준 73초 → 실제 30분 넘게', dart: 'DART' },
  en: { esa: 'Image: ESA', nasa: 'Image: NASA/Johns Hopkins APL', didy: 'Didymos (730 m)', dimo: 'Dimorphos (151 m)', shadow: "Dimorphos's shadow",
    last: 'Last image, 2 s before impact', before: '2022, before impact · DART', after: '2026 · Hera', flat: 'Flattened side',
    boulders: 'Boulders around it (dots and streaks)', orbit: 'Nov 13, 2026 · Hera', period: '', dart: 'DART' },
  ja: { esa: '写真：ESA', nasa: '写真：NASA/Johns Hopkins APL', didy: 'ディディモス (730m)', dimo: 'ディモルフォス (151m)', shadow: 'ディモルフォスの影',
    last: '衝突2秒前、最後の写真', before: '2022年 衝突前 · DART', after: '2026年 · ヘラ', flat: '平らになった面',
    boulders: '周りの岩 (点と線)', orbit: '2026年11月13日 · ヘラ', period: '', dart: 'DART' },
  zh: { esa: '图片：ESA', nasa: '图片：NASA/Johns Hopkins APL', didy: '迪迪莫斯 (730米)', dimo: '迪莫弗斯 (151米)', shadow: '迪莫弗斯的影子',
    last: '撞击前2秒，最后一张照片', before: '2022年 撞击前 · DART', after: '2026年 · 赫拉', flat: '被削平的一面',
    boulders: '周围的岩石（点和线）', orbit: '2026年11月13日 · 赫拉', period: '', dart: 'DART' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const CX = W * 0.46;
const credit = (s = w.esa, y = H * 0.685) => T(s, CX, y, { size: 7.5, color: 'rgba(255,255,255,0.75)' });

// A square photo of side S drawn so that its point (px, py) sits at the canvas point (cx, cy), scale sc.
function at(im, px, py, cx, cy, sc) {
  ctx.drawImage(im, cx - px * sc, cy - py * sc, im.naturalWidth * sc, im.naturalHeight * sc);
  return ([x, y]) => [cx + (x - px) * sc, cy + (y - py) * sc];
}
function pointer(label, [x, y], [lx, ly], a = 1, color = '#fff') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = color; ctx.lineWidth = 2 * d;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 3.5 * d, 0, 7); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a; T(label, lx, ly - 4 * d, { size: 10, color, back: true }); ctx.restore();
}
// A near-black band under the caption, over DART's bright rocks (the caption was hard to read there).
function topBand() {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.4);
  g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(0.62, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.4);
}
const black = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
const fade = (k, t, span = 0.08) => ease(clamp((k - t) / span));

// heraShadow points (2400 px): Dimorphos, the middle of Didymos, the shadow on it.
const SH_DIMO = [1361, 726], SH_DIDY = [1170, 1159], SH_SHADOW = [1358, 1137];

window.PARTS = [
  // 1: Dimorphos's shadow on Didymos, full screen, closing in on Dimorphos; names come in late.
  (s, film, k) => {
    black();
    const z = ease(k), sc = (W / 1400) * (1 + 0.5 * z);
    const cx = W * 0.5, cy = H * 0.5;
    const fx = (SH_DIDY[0] + SH_DIMO[0]) / 2, fy = (SH_DIDY[1] + SH_DIMO[1]) / 2;
    const m = at(IMG.heraShadow, fx, fy, cx, cy, sc);
    shade();
    pointer(w.dimo, m(SH_DIMO), [W * 0.74, H * 0.42], fade(k, 0.55), GOLD);
    pointer(w.shadow, m(SH_SHADOW), [W * 0.74, H * 0.6], fade(k, 0.7), CYAN);
    credit();
  },
  // 2: DART's view of Dimorphos closing in, then its last full image, then a white flash.
  (s, film, k) => {
    black();
    if (k < 0.55) {
      const t = k / 0.55, im = IMG.dartWhole;
      const sc = (W / 1100) * (1 + 1.4 * t * t);
      at(im, 975, 886, W * 0.5, H * 0.47, sc);
      topBand(); T(w.dart, CX, H * 0.665, { size: 10, back: true });
    } else {
      const t = (k - 0.55) / 0.45, im = IMG.dartLast;
      photo(im, { k: t, zoom: 0.35, box: [0, 0, W, H] });
      const a = ease(clamp((0.55 + 0.06 - k) / 0.06)); // dartWhole fading out over it
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; at(IMG.dartWhole, 975, 886, W * 0.5, H * 0.47, (W / 1100) * 2.4); ctx.restore(); }
      topBand(); T(w.last, CX, H * 0.665, { size: 10, back: true });
      const flash = clamp((k - 0.95) / 0.03);
      if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${0.75 * flash})`; ctx.fillRect(0, 0, W, H); }
    }
    credit(w.nasa);
  },
  // 3: before and after, the same width: DART's Dimorphos above, Hera's below; the flattened face marked.
  (s, film, k) => {
    black();
    const span = W * 0.42 * (1 + 0.03 * k); // Dimorphos's width on screen
    const clip = (y0, y1, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip(); fn(); ctx.restore(); };
    clip(H * 0.29, H * 0.485, () => at(IMG.dartWhole, 1005, 858, W * 0.5, H * 0.39, span / 1810));
    T(w.before, CX, H * 0.3, { size: 9, back: true });
    const a = fade(k, 0.12, 0.1);
    let m = null;
    ctx.save(); ctx.globalAlpha = a;
    clip(H * 0.5, H * 0.69, () => { m = at(IMG.heraDimo, 280, 246, W * 0.5, H * 0.6, span / 240); });
    ctx.restore();
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; T(w.after, CX, H * 0.505, { size: 9, back: true }); ctx.restore(); }
    // The flattened face (top left, as ESA's caption says): a gold dashed line along it.
    const f = fade(k, 0.4, 0.1);
    if (f > 0) {
      ctx.save(); ctx.globalAlpha = f; ctx.strokeStyle = GOLD; ctx.lineWidth = 3.5 * d; ctx.setLineDash([7 * d, 5 * d]);
      const pts = [[152, 250], [176, 174], [245, 156]].map(m);
      ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.stroke();
      ctx.restore();
      const [lx, ly] = m([150, 200]);
      ctx.save(); ctx.globalAlpha = f; T(w.flat, lx - 8 * d, ly, { size: 10, color: GOLD, back: true, align: 'right' }); ctx.restore();
    }
    credit(`${w.nasa} · ESA`, H * 0.695);
  },
  // 4: Hera's time-lapse of Dimorphos going round Didymos, then the boulders' long exposure.
  (s, film, k) => {
    black();
    if (k < 0.6) {
      const n = Math.min(43, Math.floor((k / 0.6) * 44));
      photo(IMG[`heraOrbit${String(n).padStart(2, '0')}`], { box: [0, H * 0.24, W, W * 0.95], contain: true });
      shade(); T(w.orbit, CX, H * 0.665, { size: 9, back: true });
    } else {
      const t = (k - 0.6) / 0.4;
      photo(IMG.heraBoulders, { k: t, zoom: 0.12, box: [0, H * 0.3, W, H * 0.36] });
      shade(); T(w.boulders, CX, H * 0.665, { size: 10, back: true });
    }
    credit();
  },
  // 5: the pair (heraFull): a dashed orbit round Didymos, Dimorphos riding it; 12 h → 33 min shorter.
  (s, film, k) => {
    black();
    const sc = W / 1250, m = at(IMG.heraFull, 900, 800, W * 0.5, H * 0.55, sc * (1 + 0.06 * k));
    pointer(w.dimo, m([611, 450]), [W * 0.66, H * 0.44], fade(k, 0.1), GOLD);
    pointer(w.didy, m([1180, 1125]), [W * 0.25, H * 0.7], fade(k, 0.2));
    shade();
    credit(w.esa, H * 0.35);
  },
  // 6: the joke: Hera's Dimorphos alone, slowly closer; fades to black (slides.cjs).
  (s, film, k) => {
    black();
    at(IMG.heraDimo, 279, 246, W * 0.5, H * 0.47, (W / 330) * (1 + 0.1 * ease(k)));
    shade(); credit();
  },
];
