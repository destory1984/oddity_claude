// The Short 베들레헴의 별, 2020년에 다시 떴다? (build/promo/christmasStar-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real pictures: the 2020 great conjunction over
// Maunakea (International Gemini Observatory/NOIRLab, iotw2052a, CC BY 4.0) in parts 1 and 6; the
// paintings of Giotto, Sassetta and Burne-Jones (public domain) in part 3; a Kepler engraving (public
// domain) in part 4; Jupiter and Saturn through a telescope (G. Donatiello, CC0) in part 7; the pair
// over a lake (NASA/Bill Ingalls, public domain) in part 9. Parts 2, 5 and 8 and the second half of
// 4 are drawn and marked 그림. Nothing but photos under the bottom 30% or right of 85%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)';
const WORDS = {
  ko: { gemini: '2020년 12월, 하와이 마우나케아 하늘의 목성과 토성', geminiCredit: '사진: International Gemini Observatory/NOIRLab/NSF/AURA (CC BY 4.0)',
    drawn: '그림', book: '마태복음 2장', bright: '밝기', shape: '생김새', move: '앞서 가다 멈춤', none: '없음', yes: '있음',
    giotto: '조토 (1305년쯤) · 꼬리 달린 혜성', sassetta: '사세타 (1435년쯤) · 금빛 별', burne: '번존스 (1890년쯤) · 천사가 든 별', paintCredit: '퍼블릭 도메인',
    kepler: '요하네스 케플러 (1571 → 1630)', pisces: '기원전 7년, 물고기자리', jup: '목성', sat: '토성', times: ['1번', '2번', '3번'],
    magi: '박사들이 본 별?', scope: '망원경으로 본 목성과 토성 (2020년 12월 21일)', scopeCredit: '사진: Giuseppe Donatiello (CC0)',
    earth: '지구', far: '7억 km 넘게', sameWay: '같은 방향', lake: '2020년 12월, 미국 버지니아의 목성과 토성', lakeCredit: '사진: NASA/Bill Ingalls (퍼블릭 도메인)', pair: '목성과 토성' },
  en: { gemini: 'Dec 2020: Jupiter and Saturn over Maunakea', geminiCredit: 'Photo: International Gemini Observatory/NOIRLab/NSF/AURA (CC BY 4.0)',
    drawn: 'Drawing', book: 'Matthew 2', bright: 'Brightness', shape: 'Shape', move: 'Went ahead, stopped', none: 'none', yes: 'yes',
    giotto: 'Giotto (c. 1305) · a comet with a tail', sassetta: 'Sassetta (c. 1435) · a golden star', burne: 'Burne-Jones (c. 1890) · held by an angel', paintCredit: 'Public domain',
    kepler: 'Johannes Kepler (1571 → 1630)', pisces: '7 BC, in Pisces', jup: 'Jupiter', sat: 'Saturn', times: ['1st', '2nd', '3rd'],
    magi: 'The wise men\'s star?', scope: 'Jupiter and Saturn by telescope (Dec 21, 2020)', scopeCredit: 'Photo: Giuseppe Donatiello (CC0)',
    earth: 'Earth', far: 'over 700 million km', sameWay: 'Same direction', lake: 'Dec 2020: Jupiter and Saturn over Virginia', lakeCredit: 'Photo: NASA/Bill Ingalls (public domain)', pair: 'Jupiter and Saturn' },
  ja: { gemini: '2020年12月、ハワイ・マウナケアの空の木星と土星', geminiCredit: '写真：International Gemini Observatory/NOIRLab/NSF/AURA (CC BY 4.0)',
    drawn: 'イラスト', book: 'マタイによる福音書 2章', bright: '明るさ', shape: '姿', move: '先に進み、止まった', none: 'なし', yes: 'あり',
    giotto: 'ジョット（1305年ごろ）· 尾のある彗星', sassetta: 'サセッタ（1435年ごろ）· 金色の星', burne: 'バーン＝ジョーンズ（1890年ごろ）· 天使が持つ星', paintCredit: 'パブリックドメイン',
    kepler: 'ヨハネス・ケプラー（1571 → 1630）', pisces: '紀元前7年、うお座', jup: '木星', sat: '土星', times: ['1回目', '2回目', '3回目'],
    magi: '東方の博士たちが見た星？', scope: '望遠鏡で見た木星と土星（2020年12月21日）', scopeCredit: '写真：Giuseppe Donatiello (CC0)',
    earth: '地球', far: '7億km以上', sameWay: '同じ方向', lake: '2020年12月、アメリカ・バージニアの木星と土星', lakeCredit: '写真：NASA/Bill Ingalls（パブリックドメイン）', pair: '木星と土星' },
  zh: { gemini: '2020年12月，夏威夷莫纳克亚山上空的木星和土星', geminiCredit: '照片：International Gemini Observatory/NOIRLab/NSF/AURA (CC BY 4.0)',
    drawn: '示意图', book: '马太福音 第2章', bright: '亮度', shape: '样子', move: '在前领路、停住', none: '没写', yes: '有写',
    giotto: '乔托（约1305年）· 拖着尾巴的彗星', sassetta: '萨塞塔（约1435年）· 金色的星', burne: '伯恩-琼斯（约1890年）· 天使手中的星', paintCredit: '公有领域',
    kepler: '约翰内斯·开普勒（1571 → 1630）', pisces: '公元前7年，双鱼座', jup: '木星', sat: '土星', times: ['第1次', '第2次', '第3次'],
    magi: '东方博士看到的星？', scope: '望远镜里的木星和土星（2020年12月21日）', scopeCredit: '照片：Giuseppe Donatiello (CC0)',
    earth: '地球', far: '超过7亿公里', sameWay: '同一方向', lake: '2020年12月，美国弗吉尼亚州上空的木星和土星', lakeCredit: '照片：NASA/Bill Ingalls（公有领域）', pair: '木星和土星' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5;
function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }
// (Size 7: at 8 the Gemini credit ran off the left edge.)
function credit(s, y = H * 0.66) { T(s, W * 0.44, y, { size: 7, color: 'rgba(255,255,255,0.7)' }); }
function focus(im, fx, fy, z = 1, sx = W * 0.45, sy = MID) {
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z;
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, clamp(sx - fx * iw, W - iw, 0), clamp(sy - fy * ih, H - ih, 0), iw, ih);
}
function dot(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function glow(x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
// A ringed dot for Saturn, a banded one for Jupiter.
function jupiter(x, y, r) { dot(x, y, r, 'rgb(235,215,180)'); ctx.fillStyle = 'rgba(170,120,80,0.8)'; ctx.fillRect(x - r * 0.95, y - r * 0.25, r * 1.9, r * 0.18); ctx.fillRect(x - r * 0.9, y + r * 0.15, r * 1.8, r * 0.15); }
function saturn(x, y, r) { dot(x, y, r, 'rgb(230,205,150)'); ctx.strokeStyle = 'rgb(220,200,150)'; ctx.lineWidth = r * 0.25; ctx.beginPath(); ctx.ellipse(x, y, r * 2, r * 0.6, -0.3, 0, 7); ctx.stroke(); }
// The telescope photo's own background colour, read once from its corner.
let scopeBg = null;
function SCOPE_BG() {
  if (scopeBg) return scopeBg;
  const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d');
  g.drawImage(IMG.csScope, 0, 0, 40, 40, 0, 0, 4, 4); const p = g.getImageData(1, 1, 1, 1).data;
  return (scopeBg = `rgb(${p[0]},${p[1]},${p[2]})`);
}
const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
function stars(n, seed, a = 0.8) { for (let i = 0; i < n; i++) dot(rnd(seed + i) * W, rnd(seed + i + 500) * H, (0.6 + rnd(seed + i + 900)) * d, `rgba(255,250,235,${a * (0.4 + 0.6 * rnd(seed + i + 70))})`); }

window.PARTS = [
  // 1: the 2020 conjunction over Maunakea, closing in on the bright "star".
  (s, film, k) => { sky(); focus(IMG.csGemini, 0.605, 0.38, 1 + 0.12 * k); shade(0.7, 0.36); T(w.gemini, W * 0.44, H * 0.62, { size: 10.5, back: true }); credit(w.geminiCredit); },
  // 2: drawn: what Matthew 2 says about the star.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    const x = W * 0.12, y = H * 0.36, bw = W * 0.64, bh = H * 0.27;
    ctx.fillStyle = 'rgb(236,222,190)'; ctx.fillRect(x, y, bw, bh);
    ctx.fillStyle = 'rgb(200,180,140)'; ctx.fillRect(x - 6 * d, y - 6 * d, bw + 12 * d, 10 * d); ctx.fillRect(x - 6 * d, y + bh - 4 * d, bw + 12 * d, 10 * d);
    T(w.book, W * 0.44, y + 30 * d, { size: 13, color: 'rgb(90,60,30)' });
    const rows = [[w.bright, w.none, false], [w.shape, w.none, false], [w.move, w.yes, true]];
    rows.forEach(([a, b, ok], i) => {
      if (k < 0.15 + i * 0.25) return;
      const ry = y + 70 * d + i * 38 * d;
      T(a, x + 24 * d, ry, { size: 12, color: 'rgb(60,40,20)', align: 'left' });
      T((ok ? '○ ' : '✕ ') + b, x + bw - 24 * d, ry, { size: 12, color: ok ? 'rgb(30,110,60)' : 'rgb(170,40,40)', align: 'right' });
    });
  },
  // 3: three painters, three stars: three panels coming in one by one, each cropped on its star.
  (s, film, k) => {
    sky(0.5);
    const panels = [[IMG.csGiotto, 0.55, 0.08, w.giotto], [IMG.csSassetta, 0.73, 0.66, w.sassetta], [IMG.csBurne, 0.45, 0.13, w.burne]];
    const pw = W * 0.8, ph = H * 0.105, x = W * 0.04;
    panels.forEach(([im, fx, fy, label], i) => {
      const a = clamp((k - i * 0.22) * 4); if (a <= 0) return;
      const y = H * 0.315 + i * (ph + 28 * d);
      ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.rect(x, y, pw, ph); ctx.clip();
      const sc = Math.max(pw / im.naturalWidth, ph / im.naturalHeight) * 1.25, iw = im.naturalWidth * sc, ih = im.naturalHeight * sc;
      ctx.drawImage(im, clamp(x + pw / 2 - fx * iw, x + pw - iw, x), clamp(y + ph / 2 - fy * ih, y + ph - ih, y), iw, ih);
      ctx.restore(); ctx.globalAlpha = 1;
      T(label, x + pw / 2, y + ph + 13 * d, { size: 10, color: GOLD });
    });
    credit(w.paintCredit, H * 0.295);
  },
  // 4: Kepler, then drawn: Jupiter and Saturn pass each other three times in Pisces in 7 BC.
  (s, film, k) => {
    if (k < 0.35) { sky(); focus(IMG.csKepler, 0.5, 0.35, 1); shade(0.7, 0.36); T(w.kepler, W * 0.44, H * 0.62, { size: 11, back: true }); credit(w.paintCredit); return; }
    sky(0.5); drawnBadge(); stars(60, 3, 0.6);
    const kk = clamp((k - 0.35) / 0.6), y0 = H * 0.47, x0 = W * 0.22, x1 = W * 0.66;
    // Jupiter drifts east, loops back west, then east again; Saturn the same, slower, just above.
    const loop = (u, amp) => u + amp * Math.sin(u * Math.PI * 2) * 0.35;
    const jx = x0 + (x1 - x0) * loop(kk, 1), sx = x0 + 30 * d + (x1 - x0 - 60 * d) * loop(kk, 0.7);
    jupiter(jx, y0 + 6 * d, 10 * d); saturn(sx, y0 - 14 * d, 7 * d);
    T(w.jup, jx, y0 + 34 * d, { size: 10.5, color: GOLD }); T(w.sat, sx, y0 - 30 * d, { size: 10.5, color: CYAN });
    T(w.pisces, W * 0.44, H * 0.62, { size: 12.5, color: 'rgba(255,255,255,0.92)', back: true });
    const n = kk < 0.3 ? 1 : kk < 0.7 ? 2 : 3;
    T(w.times[n - 1], W * 0.44, H * 0.38, { size: 15, color: GOLD, back: true });
  },
  // 6: back to the 2020 photo, wide.
  (s, film, k) => { sky(); focus(IMG.csGemini, 0.55, 0.5, 1.02 + 0.06 * k); shade(0.7, 0.36); T(w.gemini, W * 0.44, H * 0.62, { size: 10.5, back: true }); credit(w.geminiCredit); },
  // 7: the same pair through a telescope: the whole frame, letterboxed on black.
  (s, film, k) => {
    ctx.fillStyle = SCOPE_BG(); ctx.fillRect(0, 0, W, H);
    const im = IMG.csScope, sc = W / im.naturalWidth * (1 + 0.05 * k), iw = im.naturalWidth * sc, ih = im.naturalHeight * sc;
    ctx.drawImage(im, (W - iw) / 2, H * 0.47 - ih / 2, iw, ih);
    const ox = (W - iw) / 2, oy = H * 0.47 - ih / 2;
    T(w.jup, ox + iw * 0.31, oy + ih * 0.7 + 24 * d, { size: 11, color: GOLD });
    T(w.sat, ox + iw * 0.86, oy + ih * 0.1 + 22 * d, { size: 11, color: CYAN });
    T(w.scope, W * 0.44, H * 0.62, { size: 10.5, back: true }); credit(w.scopeCredit);
  },
  // 8: drawn: one line of sight from Earth, Jupiter near, Saturn far behind.
  (s, film, k) => {
    sky(0.5); drawnBadge(); stars(50, 21, 0.5);
    const y = H * 0.48, ex = W * 0.1, jx = W * 0.32, sx = W * 0.8;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([5 * d, 5 * d]); ctx.lineWidth = 1.5 * d;
    ctx.beginPath(); ctx.moveTo(ex, y); ctx.lineTo(ex + (sx - ex) * ease(clamp(k * 1.6)), y); ctx.stroke(); ctx.setLineDash([]);
    dot(ex, y, 8 * d, 'rgb(90,160,255)'); T(w.earth, ex, y + 26 * d, { size: 10.5, color: CYAN });
    jupiter(jx, y, 11 * d); T(w.jup, jx, y + 30 * d, { size: 10.5, color: GOLD });
    if (k > 0.3) { saturn(sx, y, 8 * d); T(w.sat, sx, y + 30 * d, { size: 10.5, color: GOLD }); }
    if (k > 0.5) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2 * d; ctx.beginPath(); ctx.moveTo(jx, y - 40 * d); ctx.lineTo(sx, y - 40 * d); ctx.stroke();
      T(w.far, (jx + sx) / 2, y - 58 * d, { size: 13, color: GOLD, back: true });
    }
    T(w.sameWay, W * 0.44, H * 0.62, { size: 11.5, color: 'rgba(255,255,255,0.9)', back: true });
  },
  // 9: the pair over a lake in Virginia, ringed.
  (s, film, k) => {
    sky(); const im = IMG.csLake, z = 1.6 + 0.08 * k;
    focus(im, 0.214, 0.255, z, W * 0.42, H * 0.44); shade(0.7, 0.36);
    // Where the pair lands on screen, after focus() clamps the picture to the frame.
    const sc = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z, iw = im.naturalWidth * sc, ih = im.naturalHeight * sc;
    const px = clamp(W * 0.42 - 0.214 * iw, W - iw, 0) + 0.214 * iw, py = clamp(H * 0.44 - 0.255 * ih, H - ih, 0) + 0.255 * ih;
    ctx.strokeStyle = 'rgba(255,220,140,0.9)'; ctx.lineWidth = 2 * d; ctx.beginPath(); ctx.arc(px, py, 22 * d, 0, 7); ctx.stroke();
    T(w.pair, px, py - 36 * d, { size: 11, color: GOLD, back: true });
    T(w.lake, W * 0.44, H * 0.62, { size: 10.5, back: true }); credit(w.lakeCredit);
  },
];
