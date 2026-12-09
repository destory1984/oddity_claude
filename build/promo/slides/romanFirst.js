// The Short 로먼 우주망원경의 첫 사진 (build/promo/romanFirst-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Roman's billion-pixel Carina Nebula image
// (NASA, STScI, Caltech/IPAC), zoomed from the whole down to its full resolution at the small
// dusty ridge NASA names as the Cosmic Cliffs, which Webb photographed in 2022 (NASA, ESA, CSA,
// STScI). Both public domain; sources in THIRD-PARTY.md.
// The zoom draws the whole picture and over it three windows cut from the deep-zoom tiles at
// finer levels (assets/codex/roman/zoom/tiles.py); each window fades in once it covers the view.
const { ctx, W, H, d, clamp, ease, text, IMG, lang, GOLD } = window.LIB;
const WORDS = {
  ko: { webb: '제임스 웹, 2022', roman: '로먼, 2026', here: '제임스 웹이 찍은 곳', full: '원본 크기 그대로', other: '다른 망원경', month: '한 달 넘게', roman9: '로먼', hours: '9시간' },
  en: { webb: 'James Webb, 2022', roman: 'Roman, 2026', here: 'where Webb looked', full: 'at full resolution', other: 'other telescopes', month: 'over a month', roman9: 'Roman', hours: '9 hours' },
  ja: { webb: 'ジェームズ・ウェッブ、2022年', roman: 'ローマン、2026年', here: 'ウェッブが撮った場所', full: '元の解像度のまま', other: 'ほかの望遠鏡', month: '1か月以上', roman9: 'ローマン', hours: '9時間' },
  zh: { webb: '詹姆斯·韦布，2022年', roman: '罗曼，2026年', here: '韦布拍的地方', full: '原始分辨率', other: '其他望远镜', month: '一个多月', roman9: '罗曼', hours: '9小时' },
};
const w = WORDS[lang] ?? WORDS.ko;
// The picture in its own pixels (45,680 x 28,406) and the windows cut from it.
const FW = 45680, FH = 28406;
const LAYERS = [
  [IMG.romanFull, 0, 0, FW, FH],
  [IMG.romanZ14, 18000, 12572, 8640, 15360],
  [IMG.romanZ15, 20162, 16412, 4320, 7680],
  [IMG.romanZ16, 21243, 18333, 2160, 3840],
  [IMG.romanCluster, 33728, 20407, 2160, 3840],
];
const CLIFF = [22324, 20253]; // the Cosmic Cliffs (found by matching NASA's own close-up)
const CLIFF_BOX = [3650, 2050];
const START = [22383, FH / 2];
const CLUSTER = [34808, 22327];
// Draw the view centred at (cx, cy) in the picture's pixels, vh of them tall, into the box.
function view(cx, cy, vh, box = [0, 0, W, H]) {
  const [bx, by, bw, bh] = box;
  const s = bh / vh, vw = bw / s;
  const x0 = cx - vw / 2, y0 = cy - vh / 2;
  ctx.save();
  ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
  ctx.fillStyle = '#000'; ctx.fillRect(bx, by, bw, bh);
  for (const [im, lx, ly, lw, lh] of LAYERS) {
    const a = im === IMG.romanFull ? 1 : clamp((lh / vh - 1.02) / 0.3) * clamp((lw / vw - 1.02) / 0.3);
    const inside = cx - vw / 2 >= lx - 1 && cx + vw / 2 <= lx + lw + 1 && cy - vh / 2 >= ly - 1 && cy + vh / 2 <= ly + lh + 1;
    if (a <= 0 || (im !== IMG.romanFull && !inside)) continue;
    ctx.globalAlpha = a;
    ctx.drawImage(im, bx + (lx - x0) * s, by + (ly - y0) * s, lw * s, lh * s);
  }
  ctx.restore();
  return ([px, py]) => [bx + (px - x0) * s, by + (py - y0) * s, s];
}
// Darker at the top, under the captions.
function shadeTop() {
  const gr = ctx.createLinearGradient(0, 0, 0, H * 0.36);
  gr.addColorStop(0, 'rgba(0,0,0,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H * 0.36);
}
const lerp = (a, b, t) => a + (b - a) * t;
const glerp = (a, b, t) => a * Math.pow(b / a, t); // even zoom speed
const VH0 = FH, VH1 = 23000;

window.PARTS = [
  // 1: the whole first picture, slowly closing in.
  (s, film, k) => { view(START[0], START[1], glerp(VH0, VH1, ease(k))); shadeTop(); },
  // 2: a ring round one small speck, then in towards it.
  (s, film, k) => {
    const z = ease(clamp((k - 0.25) / 0.75));
    const c = [lerp(START[0], CLIFF[0], z), lerp(START[1], CLIFF[1], z)];
    const at = view(c[0], c[1], glerp(VH1, 7000, z));
    const [x, y, sc] = at(CLIFF);
    const r = Math.max(46 * d, CLIFF_BOX[0] * 0.55 * sc);
    ctx.globalAlpha = clamp(k / 0.15) * (1 - clamp((z - 0.6) / 0.3));
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4 * d; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8 * d;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    shadeTop();
  },
  // 3: all the way in, to the picture's own pixels.
  (s, film, k) => {
    view(CLIFF[0], CLIFF[1], glerp(7000, 1920, ease(clamp(k / 0.8))));
    shadeTop();
    text(w.full, W / 2, H * 0.68, { size: 12, weight: 600, color: 'rgba(255,255,255,0.85)', back: true });
  },
  // 4: Webb's Cosmic Cliffs above, Roman's same ridge below.
  (s, film, k) => {
    ctx.fillStyle = '#04050a'; ctx.fillRect(0, 0, W, H);
    const top = [0, H * 0.29, W, H * 0.335], low = [0, H * 0.635, W, H * 0.335];
    const im = IMG.webbCliffs, sc = Math.max(top[2] / im.naturalWidth, top[3] / im.naturalHeight) * (1 + 0.04 * k);
    ctx.save(); ctx.beginPath(); ctx.rect(...top); ctx.clip();
    ctx.drawImage(im, (W - im.naturalWidth * sc) / 2, top[1] + (top[3] - im.naturalHeight * sc) / 2, im.naturalWidth * sc, im.naturalHeight * sc);
    ctx.restore();
    view(CLIFF[0], CLIFF[1] - 150, CLIFF_BOX[1] * 1.15 * (1 - 0.04 * k), low);
    text(w.webb, 18 * d, top[1] + top[3] - 16 * d, { size: 11, weight: 700, align: 'left', back: true });
    text(w.roman, 18 * d, low[1] + 18 * d, { size: 11, weight: 700, align: 'left', back: true });
    shadeTop();
  },
  // 5: back out to the whole picture; Webb's whole scene is the small gold box.
  (s, film, k) => {
    const z = ease(clamp(k / 0.75));
    const c = [lerp(CLIFF[0], START[0], z), lerp(CLIFF[1], START[1], z)];
    const at = view(c[0], c[1], glerp(1920, VH0, z));
    const [x, y, sc] = at(CLIFF);
    const bw = CLIFF_BOX[0] * sc, bh = CLIFF_BOX[1] * sc;
    ctx.globalAlpha = clamp((z - 0.25) / 0.25);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3 * d; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8 * d;
    ctx.strokeRect(x - bw / 2, y - bh / 2, bw, bh);
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    ctx.globalAlpha = clamp((z - 0.7) / 0.3);
    text(w.here, x, y + bh / 2 + 22 * d, { size: 12, weight: 700, color: GOLD, back: true });
    ctx.globalAlpha = 1;
    shadeTop();
  },
  // 6: a crowd of stars at the picture's own pixels.
  (s, film, k) => {
    view(CLUSTER[0], CLUSTER[1], glerp(3700, 2000, ease(k)));
    shadeTop();
    text(w.full, W / 2, H * 0.68, { size: 12, weight: 600, color: 'rgba(255,255,255,0.85)', back: true });
  },
  // 7: the whole again; a month and more against nine hours.
  (s, film, k) => {
    view(START[0], START[1], glerp(VH1, VH0, ease(k)));
    shadeTop();
    const y = H * 0.58, x0 = 40 * d, full = W - 80 * d;
    const grow = ease(clamp((k - 0.1) / 0.5));
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(x0 - 12 * d, y - 30 * d, full + 24 * d, 102 * d, 10 * d); ctx.fill();
    text(`${w.other}  ·  ${w.month}`, x0, y - 12 * d, { size: 12, weight: 600, align: 'left', color: 'rgba(255,255,255,0.85)' });
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x0, y, full * grow, 12 * d);
    text(`${w.roman9}  ·  ${w.hours}`, x0, y + 38 * d, { size: 12, weight: 700, align: 'left', color: GOLD });
    ctx.fillStyle = GOLD; ctx.fillRect(x0, y + 50 * d, full * grow * (9 / (24 * 31)), 12 * d);
  },
  // 8: further out, the whole mosaic small in the dark.
  (s, film, k) => { view(FW / 2, FH / 2, glerp(VH0, FW * H / W * 1.15, ease(clamp(k / 0.8)))); shadeTop(); },
];
