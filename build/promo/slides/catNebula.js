// The Short 고양이 머리 성운 (build/promo/catNebula-lines.json), drawn by build/promo/slides.cjs:
// one part to each line. Real photos: the Cat's Head Nebula in Carina seen by Hubble (visible),
// Webb NIRCam (near-infrared) and Webb MIRI (mid-infrared), the three panels of ESA/Webb weic2622a
// (CC BY 4.0; sources in THIRD-PARTY.md). Only part 5 (light through dust) is drawn, marked 그림.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', RED = 'rgb(255,140,110)';
const WORDS = {
  ko: { name: '고양이 머리 성운 · 허블 (가시광선)', credit: '사진: NASA, ESA, STScI, J. DePasquale (CC BY 4.0)', eye: '붉은 눈',
    pillar: '빛을 막는 먼지 기둥', hubble: '허블', webb: '제임스 웹', drawn: '그림', dust: '먼지',
    visible: '가시광선: 막힌다', infra: '적외선: 더 잘 지나간다', nir: '제임스 웹 (근적외선)', hidden: '숨어 있던 별과 먼 은하',
    mir: '제임스 웹 (중적외선) · 따뜻한 먼지', nirShort: '웹 근적외선', mirShort: '웹 중적외선' },
  en: { name: "Cat's Head Nebula · Hubble (visible light)", credit: 'Images: NASA, ESA, STScI, J. DePasquale (CC BY 4.0)', eye: 'Red eye',
    pillar: 'A dust pillar that blocks light', hubble: 'Hubble', webb: 'James Webb', drawn: 'Drawing', dust: 'Dust',
    visible: 'Visible light: blocked', infra: 'Infrared: gets through better', nir: 'James Webb (near-infrared)', hidden: 'Hidden stars and distant galaxies',
    mir: 'James Webb (mid-infrared) · warm dust', nirShort: 'Webb near-IR', mirShort: 'Webb mid-IR' },
  ja: { name: '猫の頭星雲 · ハッブル（可視光）', credit: '写真：NASA, ESA, STScI, J. DePasquale (CC BY 4.0)', eye: '赤い目',
    pillar: '光をさえぎるちりの柱', hubble: 'ハッブル', webb: 'ジェームズ・ウェッブ', drawn: 'イラスト', dust: 'ちり',
    visible: '可視光：さえぎられる', infra: '赤外線：よく通り抜ける', nir: 'ジェームズ・ウェッブ（近赤外線）', hidden: '隠れていた星と遠い銀河',
    mir: 'ジェームズ・ウェッブ（中間赤外線）· 温かいちり', nirShort: 'ウェッブ近赤外線', mirShort: 'ウェッブ中間赤外線' },
  zh: { name: '猫头星云 · 哈勃（可见光）', credit: '照片：NASA, ESA, STScI, J. DePasquale (CC BY 4.0)', eye: '红眼睛',
    pillar: '挡住光的尘埃柱', hubble: '哈勃', webb: '詹姆斯·韦布', drawn: '示意图', dust: '尘埃',
    visible: '可见光：被挡住', infra: '红外线：更容易穿过', nir: '詹姆斯·韦布（近红外）', hidden: '藏着的星星和遥远星系',
    mir: '詹姆斯·韦布（中红外）· 温暖的尘埃', nirShort: '韦布近红外', mirShort: '韦布中红外' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5;

function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }
function credit(y = H * 0.66) { T(w.credit, W * 0.44, y, { size: 8.5, color: 'rgba(255,255,255,0.7)' }); }
// A photo covering the frame, zoomed by z, with the point (fx, fy) of the picture put at (sx, sy)
// as far as the picture still covers the frame. Returns a function mapping picture → screen.
function focus(im, fx, fy, z = 1, sx = W * 0.45, sy = MID, alpha = 1) {
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z;
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  const x = clamp(sx - fx * iw, W - iw, 0), y = clamp(sy - fy * ih, H - ih, 0);
  ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(im, x, y, iw, ih); ctx.restore();
  return (px, py) => [x + px * iw, y + py * ih, s];
}
function ring(x, y, rx, ry, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = GOLD; ctx.lineWidth = 3 * d;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.stroke(); ctx.restore();
}
// A wave from x0 to x1 at y (wavelength lw), fading out after xStop when blocked.
function wave(x0, x1, y, lw, amp, col, xStop = Infinity) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3 * d; ctx.beginPath();
  for (let x = x0; x <= x1; x += 2) {
    const yy = y + Math.sin(((x - x0) / lw) * Math.PI * 2) * amp;
    if (x > xStop) { ctx.stroke(); ctx.globalAlpha = Math.max(0, 1 - (x - xStop) / (30 * d)); ctx.beginPath(); ctx.moveTo(x, yy); if (ctx.globalAlpha <= 0) break; }
    x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
  }
  ctx.stroke(); ctx.restore();
}

window.PARTS = [
  // 1: Hubble's Cat's Head, full screen, slowly closing in.
  (s, film, k) => {
    focus(IMG.catHubble, 0.5, 0.4, 1 + 0.08 * k); shade(0.7, 0.4);
    T(w.name, W * 0.44, H * 0.62, { size: 11, back: true }); credit();
  },
  // 2: closing in on the red eye at the top of the head.
  (s, film, k) => {
    const z = 2.2 + 0.4 * ease(k), m = focus(IMG.catHubble, 0.56, 0.07, z, W * 0.45, H * 0.45);
    shade(0.7, 0.36);
    const [ex, ey] = m(0.578, 0.088);
    ring(ex, ey, 48 * d, 40 * d, ease(clamp(k / 0.3)));
    if (k > 0.25) T(w.eye, ex, ey + 62 * d, { size: 12, color: GOLD, back: true });
  },
  // 3: the dark body of the pillar.
  (s, film, k) => {
    focus(IMG.catHubble, 0.48, 0.5, 1.35 + 0.1 * k); shade(0.7, 0.36);
    if (k > 0.2) T(w.pillar, W * 0.44, H * 0.64, { size: 12, color: GOLD, back: true });
  },
  // 4: Hubble wiped away to Webb's view of the same place.
  (s, film, k) => {
    const z = 1.05;
    focus(IMG.catHubble, 0.5, 0.45, z);
    const xw = W * (1 - ease(clamp((k - 0.15) / 0.45)));
    ctx.save(); ctx.beginPath(); ctx.rect(xw, 0, W - xw, H); ctx.clip(); focus(IMG.catWebb, 0.5, 0.45, z); ctx.restore();
    if (xw > 2 && xw < W - 2) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(xw - 1.5 * d, H * 0.3, 3 * d, H * 0.7); }
    shade(0.7, 0.36);
    T(k < 0.45 ? w.hubble : w.webb, W * 0.44, H * 0.64, { size: 12, color: k < 0.45 ? CYAN : GOLD, back: true });
  },
  // 5: drawn: visible light stopped in a dust cloud, infrared getting through.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    const cx = W * 0.44, cy = MID;
    const gr = ctx.createRadialGradient(cx, cy, 10 * d, cx, cy, 95 * d);
    gr.addColorStop(0, 'rgba(120,80,60,0.95)'); gr.addColorStop(1, 'rgba(120,80,60,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, 95 * d, 0, 7); ctx.fill();
    T(w.dust, cx, cy, { size: 12, color: 'rgba(255,230,200,0.9)' });
    const run = W * 0.05 + (W * 0.8) * ease(clamp(k / 0.6));
    wave(W * 0.04, Math.min(run, W * 0.82), H * 0.42, 14 * d, 8 * d, CYAN, cx - 40 * d);
    wave(W * 0.04, Math.min(run, W * 0.82), H * 0.58, 46 * d, 10 * d, RED);
    if (k > 0.3) T(w.visible, W * 0.44, H * 0.36, { size: 11.5, color: CYAN, back: true });
    if (k > 0.45) T(w.infra, W * 0.44, H * 0.64, { size: 11.5, color: RED, back: true });
  },
  // 6: Webb's near-infrared view, closing in on the stars round the pillar.
  (s, film, k) => {
    focus(IMG.catWebb, 0.42, 0.42, 1.25 + 0.35 * ease(k)); shade(0.7, 0.36);
    T(w.nir, W * 0.44, H * 0.62, { size: 11, back: true });
    if (k > 0.3) T(w.hidden, W * 0.44, H * 0.66, { size: 12, color: GOLD, back: true });
  },
  // 7: Webb's mid-infrared view: warm dust drawing the cat.
  (s, film, k) => {
    focus(IMG.catMiri, 0.5, 0.42, 1.05 + 0.08 * k); shade(0.7, 0.36);
    T(w.mir, W * 0.44, H * 0.64, { size: 11, back: true });
  },
  // 8: the three views side by side.
  (s, film, k) => {
    sky(0.5);
    const pw = W * 0.255, gap = W * 0.02, x0 = W * 0.045, y0 = H * 0.34;
    [[IMG.catHubble, w.hubble, CYAN], [IMG.catWebb, w.nirShort, GOLD], [IMG.catMiri, w.mirShort, 'rgb(230,230,240)']].forEach(([im, label, col], i) => {
      const a = ease(clamp((k - i * 0.12) / 0.25)), x = x0 + i * (pw + gap), ph = pw * im.naturalHeight / im.naturalWidth;
      ctx.save(); ctx.globalAlpha = a; ctx.drawImage(im, x, y0, pw, ph); ctx.restore();
      if (a > 0.5) T(label, x + pw / 2, y0 + ph + 18 * d, { size: 10.5, color: col });
    });
    credit(H * 0.66 + 16 * d);
  },
];
