// The Short 인터스텔라 블랙홀은 일부러 덜 정확하게 그렸다 (build/promo/lopsidedHole-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real pictures (sources in THIRD-PARTY.md): the 2019 Event
// Horizon Telescope image of M87's black hole (CC BY 4.0), and figure 15 of James, von Tunzelmann,
// Franklin & Thorne 2015, Classical and Quantum Gravity 32 065001 (CC BY 3.0): (a) the disc without
// Doppler shifts, as in the film; (b) with the colour shifts; (c) with colour and brightness shifts.
// Drawn (and marked so): bent light paths, the disc turning, the near-light-speed gas.
// Nothing but pictures under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,200,255)', RED = 'rgb(255,140,110)';
const WORDS = {
  ko: { m87: 'M87 은하의 블랙홀 · 2019년 첫 사진', eht: '사진: Event Horizon Telescope (CC BY 4.0)', brighter: '더 밝다',
    film: '영화에 쓴 방식 · 밝기 변화를 뺐다', paper: '그림: James 외 2015, Classical and Quantum Gravity (CC BY 3.0)',
    thorne: '킵 손 · 물리학자', dneg: '시각효과 팀', rays: '빛이 휘는 길을 하나하나 계산', drawn: '그림',
    speed: '빛에 가까운 속도', toward: '다가오는 쪽', away: '멀어지는 쪽', bright: '밝고 푸르게', dim: '어둡고 붉게',
    colour: '색 변화만 넣은 계산', truth: '밝기 변화까지 넣은 계산', filmShort: '영화', calc: '계산대로', cut: '이 효과를 뺐다',
    same: '다가오는 쪽이 밝다' },
  en: { m87: 'Black hole in galaxy M87 · first photo, 2019', eht: 'Photo: Event Horizon Telescope (CC BY 4.0)', brighter: 'Brighter',
    film: 'In the film · brightness change left out', paper: 'Figure: James et al. 2015, Class. Quantum Grav. (CC BY 3.0)',
    thorne: 'Kip Thorne', dneg: 'VFX team', rays: 'Light paths computed one by one', drawn: 'Drawing',
    speed: 'Nearly light speed', toward: 'Approaching', away: 'Moving away', bright: 'Brighter, bluer', dim: 'Dimmer, redder',
    colour: 'Computed with colour shift only', truth: 'Computed with brightness change too', filmShort: 'Film', calc: 'As computed', cut: 'Effect left out',
    same: 'The approaching side is brighter' },
  ja: { m87: 'M87のブラックホール · 2019年初撮影', eht: '写真：Event Horizon Telescope (CC BY 4.0)', brighter: 'より明るい',
    film: '映画で使った描き方 · 明るさの変化を外した', paper: '図：James ほか 2015, Class. Quantum Grav. (CC BY 3.0)',
    thorne: 'キップ・ソーン', dneg: '視覚効果チーム', rays: '曲がる光の道を一本ずつ計算', drawn: 'イラスト',
    speed: '光に近い速さ', toward: '近づく側', away: '遠ざかる側', bright: '明るく青く', dim: '暗く赤く',
    colour: '色の変化だけ入れた計算', truth: '明るさの変化まで入れた計算', filmShort: '映画', calc: '計算どおり', cut: 'この効果を外した',
    same: '近づく側が明るい' },
  zh: { m87: 'M87黑洞 · 2019年首张照片', eht: '照片：Event Horizon Telescope (CC BY 4.0)', brighter: '更亮',
    film: '电影采用的画法 · 去掉了亮度变化', paper: '图：James 等 2015, Class. Quantum Grav. (CC BY 3.0)',
    thorne: '基普·索恩 · 物理学家', dneg: '视觉特效团队', rays: '逐条计算弯曲的光线', drawn: '示意图',
    speed: '接近光速', toward: '靠近的一侧', away: '远离的一侧', bright: '更亮更蓝', dim: '更暗更红',
    colour: '只算颜色变化', truth: '连亮度变化也算进去', filmShort: '电影', calc: '按计算', cut: '去掉了这个效应',
    same: '靠近的一侧更亮' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5;

function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }
// A picture fitted to a box, centred; returns where it went.
function fit(im, bx, by, bw, bh, zoom = 1) {
  const s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight) * zoom;
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, bx + (bw - iw) / 2, by + (bh - ih) / 2, iw, ih);
  return { x: bx + (bw - iw) / 2, y: by + (bh - ih) / 2, w: iw, h: ih };
}
function credit(s, y) { T(s, W * 0.44, y, { size: 8.5, color: 'rgba(255,255,255,0.6)' }); }
function arrow(x0, y0, x1, y1, col, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3 * d;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  const t = Math.atan2(y1 - y0, x1 - x0), h = 12 * d;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - h * Math.cos(t - 0.45), y1 - h * Math.sin(t - 0.45)); ctx.lineTo(x1 - h * Math.cos(t + 0.45), y1 - h * Math.sin(t + 0.45)); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// The M87 photo in a square, with a ring round its brighter lower part (a: 0 → 1).
function m87(k, a = 0) {
  sky(0.6);
  const side = W * 0.8, r = fit(IMG.m87, (W * 0.85 - side) / 2, H * 0.3, side, side, 1 + 0.05 * k);
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = GOLD; ctx.lineWidth = 3 * d;
    ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.5, r.y + r.h * 0.66, r.w * 0.3, r.h * 0.13, 0, 0, 7); ctx.stroke(); ctx.restore();
  }
  return r;
}
// The black hole drawn: a dark disc, a thin ring, and a flat disc of gas round it seen nearly edge-on,
// each side's light set by lr = [left, right] brightness and colour.
function hole(cx, cy, R, k, { left = [255, 210, 160, 1], right = [255, 210, 160, 1], dots = false } = {}) {
  const ell = (rx, ry, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.stroke(); };
  for (let i = 0; i < 26; i++) {
    const f = i / 25, rx = R * (1.5 + f * 1.6), ry = rx * 0.18;
    for (let j = 0; j < 40; j++) {
      const t0 = (j / 40) * Math.PI * 2, t1 = ((j + 1) / 40) * Math.PI * 2, side = (Math.cos((t0 + t1) / 2) + 1) / 2; // 1 = right
      const c = left.map((v, n) => v + (right[n] - v) * side);
      ctx.strokeStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${0.5 * c[3] * (1 - f * 0.6)})`; ctx.lineWidth = 2.2 * d;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, t0, t1); ctx.stroke();
    }
  }
  const dot = (front) => { if (dots) for (let i = 0; i < 18; i++) {
    const t = (i / 18) * Math.PI * 2 + k * 6, rx = R * (1.7 + (i % 5) * 0.3), x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * rx * 0.18;
    if ((Math.sin(t) > 0) !== front) continue;
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x, y, 3 * d, 0, 7); ctx.fill();
  } };
  dot(false);
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  ell(R * 1.04, R * 1.04, 'rgba(255,230,200,0.7)', 1.5 * d);
  // the near half of the disc crosses in front
  for (let i = 0; i < 26; i++) {
    const f = i / 25, rx = R * (1.5 + f * 1.6), ry = rx * 0.18;
    for (let j = 0; j < 20; j++) {
      const t0 = (j / 20) * Math.PI, t1 = ((j + 1) / 20) * Math.PI, side = (Math.cos((t0 + t1) / 2) + 1) / 2;
      const c = left.map((v, n) => v + (right[n] - v) * side);
      ctx.strokeStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${0.5 * c[3] * (1 - f * 0.6)})`; ctx.lineWidth = 2.2 * d;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, t0, t1); ctx.stroke();
    }
  }
  dot(true);
}

window.PARTS = [
  // 1: M87, the first black-hole photo; the brighter lower part ringed.
  (s, film, k) => {
    photo(IMG.m87, { k, zoom: 0.08, ax: 0.5, ay: 0.5 }); shade(0.75, 0.36);
    const a = ease(clamp((k - 0.45) / 0.2));
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = GOLD; ctx.lineWidth = 4 * d; ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.6, W * 0.36, H * 0.07, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    if (k > 0.55) T(w.brighter, W * 0.44, H * 0.69, { size: 15, color: GOLD, back: true });
    T(w.m87, W * 0.44, H * 0.33, { size: 12, back: true }); credit(w.eht, H * 0.36);
  },
  // 2: the disc as the film shows it: no brightness shift (figure 15a).
  (s, film, k) => { sky(); const r = fit(IMG.holeFlat, W * 0.02, H * 0.32, W * 0.82, H * 0.3, 1 + 0.06 * k); T(w.film, W * 0.43, r.y - 20 * d, { size: 12, back: true }); credit(w.paper, r.y + r.h + 18 * d); },
  // 3: light paths bending round the hole, computed one by one (drawn).
  (s, film, k) => {
    sky(); drawnBadge();
    const cx = W * 0.44, cy = MID, R = 44 * d, n = 11, shown = Math.ceil(n * ease(clamp(k / 0.7)));
    for (let i = 0; i < shown; i++) {
      let x = W * 0.02, y = cy + (i - (n - 1) / 2) * 24 * d, vx = 1, vy = 0, gone = false;
      ctx.strokeStyle = i % 2 ? 'rgba(140,200,255,0.85)' : 'rgba(255,210,120,0.85)'; ctx.lineWidth = 2 * d;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let t = 0; t < 400 && x < W * 0.84 && x > 0; t++) {
        const dx = cx - x, dy = cy - y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2);
        if (r < R * 1.02) { gone = true; break; }
        const g = (0.55 * R * R) / r2; vx += (g * dx) / r * 0.06; vy += (g * dy) / r * 0.06;
        const v = Math.hypot(vx, vy); vx /= v; vy /= v; x += vx * 3 * d; y += vy * 3 * d; ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,200,0.6)'; ctx.lineWidth = 1.5 * d; ctx.beginPath(); ctx.arc(cx, cy, R * 1.05, 0, 7); ctx.stroke();
    T(w.thorne, W * 0.24, H * 0.66, { size: 12, color: GOLD });
    T(w.dneg, W * 0.62, H * 0.66, { size: 12, color: CYAN });
    T(w.rays, W * 0.42, H * 0.7, { size: 12, back: true });
  },
  // 4: the gas going round at nearly the speed of light (drawn).
  (s, film, k) => { sky(); drawnBadge(); hole(W * 0.42, MID, 44 * d, k, { dots: true }); T(w.speed, W * 0.42, H * 0.62, { size: 14, color: GOLD, back: true }); },
  // 5: approaching side brighter and bluer, receding side dimmer and redder (drawn), then figure 15b.
  (s, film, k) => {
    sky(); drawnBadge();
    const cx = W * 0.42, cy = MID - 10 * d, a = ease(clamp(k / 0.4));
    hole(cx, cy, 44 * d, k, { left: [255 - 115 * a, 210, 160 + 95 * a, 1 + 0.6 * a], right: [255, 210 - 70 * a, 160 - 50 * a, 1 - 0.6 * a], dots: true });
    arrow(cx - 30 * d, cy + 60 * d, cx - 110 * d, cy + 60 * d, CYAN, a);
    arrow(cx + 30 * d, cy - 60 * d, cx + 110 * d, cy - 60 * d, RED, a);
    if (a > 0.3) {
      T(w.toward, W * 0.18, H * 0.6, { size: 12, color: CYAN }); T(w.bright, W * 0.18, H * 0.63, { size: 13, color: CYAN });
      T(w.away, W * 0.68, H * 0.335, { size: 12, color: RED }); T(w.dim, W * 0.68, H * 0.365, { size: 13, color: RED });
    }
  },
  // 6: the computed disc with colour and brightness shifts: lopsided (figure 15c).
  (s, film, k) => {
    sky();
    const r = fit(IMG.holeTrue, W * 0.02, H * 0.32, W * 0.82, H * 0.3, 1 + 0.06 * k);
    T(w.truth, W * 0.43, r.y - 20 * d, { size: 12, back: true }); credit(w.paper, r.y + r.h + 18 * d);
    if (k > 0.4) { T(w.bright, r.x + r.w * 0.18, r.y + r.h * 0.85, { size: 12, color: CYAN }); T(w.dim, r.x + r.w * 0.78, r.y + r.h * 0.85, { size: 12, color: RED }); }
  },
  // 7: the film (15a) over what the sums give (15c): the effect left out.
  (s, film, k) => {
    sky();
    const bw = W * 0.8, bh = H * 0.17, x = W * 0.03;
    const a = fit(IMG.holeFlat, x, H * 0.31, bw, bh), b = fit(IMG.holeTrue, x, H * 0.52, bw, bh);
    T(w.filmShort, a.x + 8 * d, a.y + 14 * d, { size: 12, align: 'left', back: true, color: GOLD });
    T(w.calc, b.x + 8 * d, b.y + 14 * d, { size: 12, align: 'left', back: true, color: CYAN });
    if (k > 0.35) T(w.cut, W * 0.43, (a.y + a.h + b.y) / 2, { size: 13, back: true, color: GOLD });
    credit(w.paper, b.y + b.h + 16 * d);
  },
  // 8: M87 again: the brighter side is the side coming toward us.
  (s, film, k) => { const r = m87(k, 1); shade(0.7, 0.34); credit(w.eht, r.y + r.h + 18 * d); T(w.same, W * 0.44, r.y + r.h * 0.86, { size: 14, color: GOLD, back: true }); },
];
