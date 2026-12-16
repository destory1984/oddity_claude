// The Short 은하 중심엔 밤이 없다? (build/promo/coreNight-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Part 1 is a real photo, Webb's view of the
// Galactic Centre (ESA/Webb weic2617a, CC BY 4.0; in THIRD-PARTY.md since the coreWater Short);
// parts 2 to 6 and the first half of 7 are drawn and marked 그림; 7 ends on a real photo of the
// Milky Way over ESO's Paranal (P. Horálek/ESO, potw2128a, CC BY 4.0).
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)';
const WORDS = {
  ko: { webb: '제임스 웹이 본 은하 중심 블랙홀 가까이 (적외선)', credit: '사진: ESA/Webb, NASA & CSA, F. Peißker 외 (CC BY 4.0)',
    drawn: '그림', here: '태양 둘레', core: '은하 중심', times: '별이 약 천만 배 빽빽',
    hereGap: '태양 둘레 · 가장 가까운 별 4.2광년', coreGap: '은하 중심 · 별 사이 약 0.03광년',
    half: '반달만큼 밝은 이웃 별', venus: '금성보다 밝은 별 수천 개',
    earthNight: '지구의 밤', coreNight: '은하 중심의 밤', moons: '보름달 수십 개보다 밝다',
    hole: '궁수자리 A* (블랙홀)', s2: 'S2 · 약 16년에 한 바퀴', fast: '가장 가까울 때 빛의 거의 3%', s2size: 'S2: 태양보다 약 14배 무겁고, 1만 배 넘게 밝은 젊은 별',
    centre: '은하 중심 · 북적이는 곳', sunHere: '태양 · 한적한 시골', paranal: '칠레 파라날에서 본 우리 은하수', paranalCredit: '사진: ESO/P. Horálek (CC BY 4.0)' },
  en: { webb: 'The galactic center near the black hole, seen by James Webb (infrared)', credit: 'Images: ESA/Webb, NASA & CSA, F. Peißker et al. (CC BY 4.0)', drawn: 'Illustration', here: 'Near the Sun', core: 'Galactic center', times: 'About 10 million times denser', hereGap: 'Near the Sun · nearest star: 4.2 light-years', coreGap: 'Galactic center · about 0.03 light-years apart', half: 'A neighbor star as bright as a half-moon', venus: 'Thousands of stars brighter than Venus', earthNight: 'Earth at night', coreNight: 'Night at the galactic center', moons: 'Brighter than dozens of full moons', hole: 'Sagittarius A* (black hole)', s2: 'S2 · one orbit about every 16 years', fast: 'Almost 3% of light speed at closest approach', s2size: 'S2: a young star, about 14 times the Sun\'s mass and over 10,000 times brighter', centre: 'Galactic center · a crowded place', sunHere: 'The Sun · quiet country', paranal: 'The Milky Way over Paranal, Chile', paranalCredit: 'Images: ESO/P. Horálek (CC BY 4.0)' },
  ja: { webb: 'ジェームズ・ウェッブが見た銀河中心のブラックホール付近（赤外線）', credit: '写真：ESA/Webb, NASA & CSA, F. Peißker ほか (CC BY 4.0)', drawn: 'イラスト', here: '太陽の近く', core: '銀河中心', times: '星の密度は約1000万倍', hereGap: '太陽の近く・最も近い星まで4.2光年', coreGap: '銀河中心・星の間は約0.03光年', half: '半月ほど明るい隣の星', venus: '金星より明るい星が数千', earthNight: '地球の夜', coreNight: '銀河中心の夜', moons: '満月数十個より明るい', hole: 'いて座A*（ブラックホール）', s2: 'S2・約16年で1周', fast: '最接近時は光速の約3％', s2size: 'S2：太陽の約14倍の質量、1万倍以上明るい若い星', centre: '銀河中心・にぎやかな場所', sunHere: '太陽・静かな田舎', paranal: 'チリのパラナルから見た天の川', paranalCredit: '写真：ESO/P. Horálek (CC BY 4.0)' },
  zh: { webb: '詹姆斯·韦布拍摄的银河系中心黑洞附近（红外线）', credit: '照片：ESA/Webb, NASA & CSA, F. Peißker 等 (CC BY 4.0)', drawn: '示意图', here: '太阳附近', core: '银河系中心', times: '恒星密集约1000万倍', hereGap: '太阳附近·最近的恒星有4.2光年远', coreGap: '银河系中心·恒星间约0.03光年', half: '亮如半月的邻近恒星', venus: '数千颗恒星比金星亮', earthNight: '地球的夜晚', coreNight: '银河系中心的夜晚', moons: '比几十个满月还亮', hole: '人马座A*（黑洞）', s2: 'S2·约16年绕行一周', fast: '最近时速度接近光速的3%', s2size: 'S2：质量约为太阳14倍、亮度超过1万倍的年轻恒星', centre: '银河系中心·拥挤地带', sunHere: '太阳·安静的乡下', paranal: '从智利帕拉纳尔看到的银河', paranalCredit: '照片：ESO/P. Horálek (CC BY 4.0)' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5;

function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }
function credit(s, y = H * 0.66) { T(s, W * 0.44, y, { size: 8, color: 'rgba(255,255,255,0.7)' }); }
function focus(im, fx, fy, z = 1, sx = W * 0.45, sy = MID) {
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z;
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, clamp(sx - fx * iw, W - iw, 0), clamp(sy - fy * ih, H - ih, 0), iw, ih);
}
// A steady random field: [x, y, size] in 0..1, the same every frame.
const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
function dot(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function glow(x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
// A box of stars: n of them, filling in over k.
function field(x, y, bw, bh, n, k, seed) {
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5 * d; ctx.strokeRect(x, y, bw, bh);
  const m = Math.round(n * clamp(k));
  for (let i = 0; i < m; i++) dot(x + rnd(seed + i) * bw, y + rnd(seed + i + 500) * bh, (1 + 1.6 * rnd(seed + i + 900)) * d, 'rgba(255,240,215,0.95)');
}
// A night sky over a dark hill line, from dark (b = 0) to bright (b = 1).
function nightSky(x, y, bw, bh, b, stars, seed) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, bw, bh); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + bh);
  g.addColorStop(0, `rgb(${Math.round(8 + 40 * b)},${Math.round(10 + 70 * b)},${Math.round(30 + 120 * b)})`);
  g.addColorStop(1, `rgb(${Math.round(20 + 110 * b)},${Math.round(20 + 100 * b)},${Math.round(45 + 120 * b)})`);
  ctx.fillStyle = g; ctx.fillRect(x, y, bw, bh);
  for (let i = 0; i < stars; i++) dot(x + rnd(seed + i) * bw, y + rnd(seed + i + 300) * bh * 0.75, (0.8 + 1.4 * rnd(seed + i + 700)) * d, 'rgba(255,245,225,0.95)');
  ctx.fillStyle = 'rgb(6,8,14)'; ctx.beginPath(); ctx.moveTo(x, y + bh);
  for (let i = 0; i <= 20; i++) ctx.lineTo(x + bw * i / 20, y + bh * (0.86 - 0.06 * Math.sin(i * 0.9 + seed)));
  ctx.lineTo(x + bw, y + bh); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5 * d; ctx.strokeRect(x, y, bw, bh);
}

window.PARTS = [
  // 1: Webb's view of the Galactic Centre, full screen.
  (s, film, k) => {
    sky(); focus(IMG.coreWebb, 0.45, 0.5, 1 + 0.1 * k); shade(0.7, 0.36);
    T(w.webb, W * 0.44, H * 0.62, { size: 11, back: true }); credit(w.credit);
  },
  // 2: drawn: the stars round the Sun against the stars in the centre.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    const bw = W * 0.34, bh = W * 0.34, y = H * 0.38;
    field(W * 0.08, y, bw, bh, 3, 1, 11);
    field(W * 0.48, y, bw, bh, 420, ease(clamp(k * 1.6)), 77);
    T(w.here, W * 0.08 + bw / 2, y + bh + 22 * d, { size: 11.5, color: CYAN });
    T(w.core, W * 0.48 + bw / 2, y + bh + 22 * d, { size: 11.5, color: GOLD });
    if (k > 0.5) T(w.times, W * 0.44, y + bh + 56 * d, { size: 14, color: GOLD, back: true });
  },
  // 3: drawn: the gap to the nearest star here against the gap in the centre.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    const x0 = W * 0.1, full = W * 0.68, y1 = H * 0.42, y2 = H * 0.53;
    ctx.lineCap = 'round'; ctx.lineWidth = 8 * d;
    ctx.strokeStyle = CYAN; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0 + full * ease(clamp(k * 2)), y1); ctx.stroke();
    T(w.hereGap, W * 0.44, y1 - 22 * d, { size: 11, color: CYAN });
    if (k > 0.4) {
      ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.moveTo(x0, y2); ctx.lineTo(x0 + full / 140, y2); ctx.stroke();
      T(w.coreGap, W * 0.44, y2 - 22 * d, { size: 11, color: GOLD });
    }
  },
  // 4: drawn: the night sky on a planet there: one neighbour as bright as a half moon, many brighter than Venus.
  (s, film, k) => {
    sky(0.4); drawnBadge();
    const x = W * 0.08, y = H * 0.35, bw = W * 0.74, bh = H * 0.3;
    nightSky(x, y, bw, bh, 0.12, 220, 5);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, bw, bh); ctx.clip();
    const tw = 0.85 + 0.15 * Math.sin(s * 3);
    for (let i = 0; i < 26; i++) glow(x + rnd(i + 40) * bw, y + rnd(i + 90) * bh * 0.7, (6 + 6 * rnd(i + 150)) * d * tw, 'rgba(255,250,235,0.95)');
    glow(x + bw * 0.62, y + bh * 0.28, 30 * d, 'rgba(255,252,240,1)'); dot(x + bw * 0.62, y + bh * 0.28, 5 * d, '#fff');
    ctx.restore();
    T(w.half, W * 0.44, y + bh + 22 * d, { size: 12, color: GOLD, back: true });
    if (k > 0.45) T(w.venus, W * 0.44, y + bh + 50 * d, { size: 12, color: CYAN, back: true });
  },
  // 5: drawn: a night on Earth against a night there.
  (s, film, k) => {
    sky(0.5); drawnBadge();
    const y = H * 0.37, bw = W * 0.36, bh = H * 0.24;
    nightSky(W * 0.06, y, bw, bh, 0, 40, 2);
    nightSky(W * 0.46, y, bw, bh, 0.15 + 0.6 * ease(clamp(k * 1.5)), 160, 9);
    T(w.earthNight, W * 0.06 + bw / 2, y + bh + 22 * d, { size: 11.5, color: 'rgba(255,255,255,0.8)' });
    T(w.coreNight, W * 0.46 + bw / 2, y + bh + 22 * d, { size: 11.5, color: GOLD });
    if (k > 0.5) T(w.moons, W * 0.44, y + bh + 54 * d, { size: 13, color: GOLD, back: true });
  },
  // 6: drawn: S2 round the black hole, fastest where it passes closest.
  (s, film, k) => {
    sky(0.5); drawnBadge();
    const cx = W * 0.44, cy = H * 0.48, a = 120 * d, b = 52 * d, e = 0.88, fx = cx + a * e;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([5 * d, 5 * d]); ctx.lineWidth = 1.5 * d;
    ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    glow(fx, cy, 16 * d, 'rgba(255,170,90,0.7)'); dot(fx, cy, 7 * d, '#000');
    ctx.strokeStyle = 'rgba(255,170,90,0.9)'; ctx.lineWidth = 1.5 * d; ctx.beginPath(); ctx.arc(fx, cy, 7 * d, 0, 7); ctx.stroke();
    // Kepler's equation by a few steps: mean anomaly from time, the star's place from that.
    const M = (s * 0.9) % (Math.PI * 2); let E = M;
    for (let i = 0; i < 8; i++) E = M + e * Math.sin(E);
    const px = cx + a * Math.cos(E), py = cy + b * Math.sin(E);
    glow(px, py, 12 * d, 'rgba(160,220,255,0.9)'); dot(px, py, 4 * d, '#fff');
    T(w.hole, fx, cy + 30 * d, { size: 10.5, color: 'rgba(255,200,150,0.95)' });
    T(w.s2, W * 0.44, H * 0.62, { size: 12, color: CYAN, back: true });
    if (k > 0.45) T(w.fast, W * 0.44, H * 0.655, { size: 12, color: GOLD, back: true });
    T(w.s2size, W * 0.44, H * 0.36, { size: 10, color: 'rgba(255,255,255,0.9)', back: true });
  },
  // 7: drawn, then real: the Galaxy seen from above, the crowded centre and the Sun far out in the
  // quiet part; then our own Milky Way over Paranal (ESO potw2128a).
  (s, film, k) => {
    if (k < 0.45) {
      sky(0.4); drawnBadge();
      const cx = W * 0.44, cy = H * 0.47;
      for (let i = 0; i < 900; i++) {
        const r = Math.pow(rnd(i + 3000), 1.8) * 150 * d, arm = (i % 2) * Math.PI, a = arm + r / (38 * d) + (rnd(i + 4000) - 0.5) * 0.9;
        dot(cx + Math.cos(a + s * 0.05) * r, cy + Math.sin(a + s * 0.05) * r * 0.85, (0.7 + rnd(i + 5000)) * d, `rgba(255,235,200,${0.35 + 0.6 * (1 - r / (150 * d))})`);
      }
      glow(cx, cy, 40 * d, 'rgba(255,220,160,0.8)');
      const sx = cx + 105 * d, sy = cy + 22 * d;
      ctx.strokeStyle = CYAN; ctx.lineWidth = 2 * d; ctx.beginPath(); ctx.arc(sx, sy, 9 * d, 0, 7); ctx.stroke();
      T(w.centre, cx, cy - 70 * d, { size: 11, color: GOLD, back: true });
      T(w.sunHere, sx - 20 * d, sy + 30 * d, { size: 11.5, color: CYAN, back: true });
    } else {
      sky(); focus(IMG.cnParanal, 0.5, 0.45, 1 + 0.08 * (k - 0.45)); shade(0.7, 0.36);
      T(w.paranal, W * 0.44, H * 0.62, { size: 11, back: true }); credit(w.paranalCredit);
    }
  },
];
