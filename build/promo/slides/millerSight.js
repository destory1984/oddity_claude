// The Short 인터스텔라 밀러 행성, 우주선에서 보면? (build/promo/millerSight-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. The question of the course holeSight itself (the user,
// 2026-12-13: "포인트가 달라졌네", "이것도 만들고 저것도 만들자"): seen from the ship, the people on
// Miller's planet are no round planet, only a thin streak at the shadow's edge, nearly its own colour,
// 17 hours to each of their seconds, tens of thousands of times dimmer, their 3 hours leaking out over
// 23 years. Real photo: the M87 black hole by the Event Horizon Telescope (m87.jpg, CC BY 4.0, in
// THIRD-PARTY.md). Parts 2 to 7 are drawn, marked 그림. Rewritten after GPT and Gemini found the
// first script implied the people could be seen (the user: "거의 안 보이는거 아니었음?"): no person drawn.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', RED = 'rgb(255,90,80)', ARC = [235, 240, 255];
const WORDS = {
  ko: {
    m87: 'M87 블랙홀 · 실제 사진', m87Credit: '사진: EHT Collaboration (CC BY 4.0)',
    drawn: '그림', hour: '행성의 1시간', years: '지구의 7년',
    ship: '우주선', planet: '밀러 행성',
    streak: '그림자 가장자리의 빛줄기', wound: '여러 바퀴 감고 나온 빛',
    reddened: '붉게 변한 빛?', same: '색은 거의 그대로',
    second: '행성의 1초', hours17: '우주선에는 17시간',
    dim: '수만 배 어둡게',
    stay: '행성의 3시간 남짓', leak: '23년에 걸쳐', yearUnit: '년',
    answer: '행성 전체가 희미한 빛줄기 하나',
  },
  en: { m87: 'M87 black hole · real photo', m87Credit: 'Photo: EHT Collaboration (CC BY 4.0)', drawn: 'Drawing', hour: '1 hour on the planet', years: '7 years on Earth', ship: 'Ship', planet: "Miller's planet", streak: "A streak at the shadow's edge", wound: 'Light wound round several times', reddened: 'Turned red?', same: 'Colour almost the same', second: '1 second on the planet', hours17: '17 hours on the ship', dim: 'Tens of thousands of times dimmer', stay: 'Just over 3 hours on the planet', leak: 'over 23 years', yearUnit: ' yr', answer: 'The whole planet: one faint streak' },
  ja: { m87: 'M87ブラックホール・本物の写真', m87Credit: '写真：EHT Collaboration（CC BY 4.0）', drawn: 'イラスト', hour: '惑星の1時間', years: '地球の7年', ship: '宇宙船', planet: 'ミラーの惑星', streak: '影のふちの光の筋', wound: '何周も回って出た光', reddened: '赤くなった光？', same: '色はほとんどそのまま', second: '惑星の1秒', hours17: '宇宙船では17時間', dim: '数万分の1の明るさ', stay: '惑星の3時間あまり', leak: '23年かけて', yearUnit: '年', answer: '惑星全体がかすかな光の筋ひとつ' },
  zh: { m87: 'M87黑洞 · 真实照片', m87Credit: '照片：EHT Collaboration（CC BY 4.0）', drawn: '示意图', hour: '行星上的1小时', years: '地球上的7年', ship: '飞船', planet: '米勒星球', streak: '阴影边缘的细光', wound: '绕了好几圈的光', reddened: '变红的光？', same: '颜色几乎不变', second: '行星上的1秒', hours17: '飞船上的17小时', dim: '暗了几万倍', stay: '行星上3个多小时', leak: '分23年到达', yearUnit: '年', answer: '整颗行星只是一道微弱的光' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const CX = W * 0.46;

function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }
function credit(s, y = H * 0.67) { T(s, CX, y, { size: 7.5, color: 'rgba(255,255,255,0.7)' }); }
function fit(im, cx, cy, bw, bh, z = 1) {
  const s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight) * z, iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, cx - iw / 2, cy - ih / 2, iw, ih);
  return { x: cx - iw / 2, y: cy - ih / 2, w: iw, h: ih };
}
function glow(x, y, r, a = 1, c = [255, 250, 235]) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.15, `rgba(${c},${0.8 * a})`);
  g.addColorStop(0.45, `rgba(${c},${0.22 * a})`); g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
// A drawn black hole: a glow, a flat bright ring, the shadow.
function hole(x, y, r, ring = 1) {
  glow(x, y, r * 2.4, 0.6 * ring, [255, 170, 90]);
  ctx.strokeStyle = `rgba(255,220,160,${0.9 * ring})`; ctx.lineWidth = r * 0.16;
  ctx.beginPath(); ctx.ellipse(x, y, r * 2.5, r * 0.3, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, r * 2.5, r * 0.3, 0, 0, Math.PI); ctx.stroke();
}
function planet(x, y, r, tint = [90, 150, 210]) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, `rgb(${tint.map((v) => Math.min(255, v + 90))})`); g.addColorStop(1, `rgb(${tint.map((v) => v * 0.35)})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
// The thin streak: an arc hugging the shadow's edge, a = brightness.
function streak(x, y, r, a = 1, from = -2.4, to = -0.7, col = ARC) {
  ctx.save(); ctx.lineCap = 'round';
  for (const [wd, al] of [[14, 0.15], [7, 0.35], [3, 1]]) {
    ctx.strokeStyle = `rgba(${col},${al * a})`; ctx.lineWidth = wd * d;
    ctx.beginPath(); ctx.arc(x, y, r * 1.06, from, to); ctx.stroke();
  }
  ctx.restore();
}
function clock(x, y, r, turns, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 4 * d;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  const a = -Math.PI / 2 + turns * Math.PI * 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.stroke();
}
// The ship: a ring of modules seen at a slant.
function ship(x, y, r) {
  ctx.strokeStyle = 'rgb(200,205,215)'; ctx.lineWidth = 3 * d;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.35, -0.2, 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgb(220,225,232)';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    ctx.save(); ctx.translate(x + Math.cos(a) * r * Math.cos(-0.2) - Math.sin(a) * r * 0.35 * Math.sin(-0.2), y + Math.cos(a) * r * Math.sin(-0.2) + Math.sin(a) * r * 0.35 * Math.cos(-0.2));
    ctx.fillRect(-3 * d, -2 * d, 6 * d, 4 * d); ctx.restore();
  }
}
const STARS = Array.from({ length: 140 }, (_, i) => [((i * 7919) % 1000) / 1000, ((i * 104729) % 997) / 997, 0.6 + ((i * 31) % 10) / 10]);
function stars(a = 0.5) {
  for (const [fx, fy, m] of STARS) { ctx.fillStyle = `rgba(230,235,255,${a * m})`; ctx.beginPath(); ctx.arc(fx * W * 0.86, H * 0.3 + fy * H * 0.4, m * 1.1 * d, 0, 7); ctx.fill(); }
}

window.PARTS = [
  // 1: the M87 black hole, full width, slowly closer; then the film's 1 hour = 7 years.
  (s, film, k) => {
    sky(0.5);
    fit(IMG.m87, W * 0.5, H * 0.47, W * 1.05, W * 1.05, 1 + 0.08 * k);
    shade(0.75, 0.36);
    T(w.m87, CX, H * 0.64, { size: 11, back: true }); credit(w.m87Credit, H * 0.675);
  },
  // 2: drawn: the ship far off, looking at the planet beside the hole, a dashed line of sight.
  (s, film, k) => {
    sky(0.4); stars(0.4); drawnBadge();
    const hx = CX - 40 * d, hy = H * 0.47, r = 34 * d;
    hole(hx, hy, r);
    const a = s * 1.1, px = hx + Math.cos(a) * r * 2.1, py = hy + Math.sin(a) * r * 0.5;
    planet(px, py, 8 * d);
    const sx = W * 0.72, sy = H * 0.36;
    ship(sx, sy, 26 * d);
    const look = ease(clamp(k / 0.4));
    ctx.save(); ctx.setLineDash([6 * d, 6 * d]); ctx.strokeStyle = `rgba(255,255,255,${0.6 * look})`; ctx.lineWidth = 2 * d;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (px - sx) * look, sy + (py - sy) * look); ctx.stroke(); ctx.restore();
    T(w.ship, sx, sy + 30 * d, { size: 10, back: true });
    T(w.planet, hx, hy + 60 * d, { size: 10, color: CYAN, back: true });
    if (k > 0.45) T('?', (sx + px) / 2, (sy + py) / 2 - 22 * d, { size: 26, color: GOLD });
  },
  // 3: drawn: the planet's light winds round the hole and comes out as a thin streak at the edge.
  (s, film, k) => {
    sky(0.3); stars(0.35); drawnBadge();
    const x = CX, y = H * 0.47, r = 58 * d;
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    glow(x, y, r * 1.6, 0.25, [255, 170, 90]);
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    // A spiral drawn in from outside, closer each turn, then out along the edge.
    const wind = ease(clamp(k / 0.55)), n = 220;
    ctx.save(); ctx.strokeStyle = 'rgba(255,230,170,0.75)'; ctx.lineWidth = 2 * d; ctx.beginPath();
    for (let i = 0; i <= n * wind; i++) {
      const t = i / n, ang = -Math.PI * 0.9 + t * Math.PI * 2 * 2.6, rr = r * (1.9 - 0.82 * Math.min(1, t * 1.3));
      const X = x + Math.cos(ang) * rr, Y = y + Math.sin(ang) * rr;
      i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
    }
    ctx.stroke(); ctx.restore();
    const b = ease(clamp((k - 0.45) / 0.25));
    if (b > 0) streak(x, y, r, b);
    if (k > 0.2 && k < 0.6) T(w.wound, x, y + r * 2.1, { size: 10.5, color: 'rgb(255,230,170)', back: true });
    if (b > 0.3) T(w.streak, x, y + r * 2.1, { size: 12, color: CYAN, back: true });
  },
  // 4: drawn: not a reddened streak (crossed out), but a streak of nearly its own colour.
  (s, film, k) => {
    sky(0.3); drawnBadge();
    const lx = CX - 85 * d, rx = CX + 85 * d, y = H * 0.5;
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(lx, y + 10 * d, 42 * d, 0, 7); ctx.fill();
    streak(lx, y + 10 * d, 42 * d, 1, -2.6, -0.5, [255, 80, 60]);
    T(w.reddened, lx, y + 62 * d, { size: 10, color: RED, back: true });
    const no = ease(clamp((k - 0.25) / 0.2));
    if (no > 0) {
      ctx.strokeStyle = `rgba(255,255,255,${0.9 * no})`; ctx.lineWidth = 5 * d; ctx.lineCap = 'round';
      const q = 40 * d;
      ctx.beginPath(); ctx.moveTo(lx - q, y - q); ctx.lineTo(lx + q, y + q); ctx.moveTo(lx + q, y - q); ctx.lineTo(lx - q, y + q); ctx.stroke();
    }
    const yes = ease(clamp((k - 0.4) / 0.25));
    if (yes > 0) {
      ctx.save(); ctx.globalAlpha = yes;
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(rx, y + 10 * d, 42 * d, 0, 7); ctx.fill();
      streak(rx, y + 10 * d, 42 * d, 1, -2.6, -0.5);
      ctx.restore();
      T(w.same, rx, y + 62 * d, { size: 11, color: CYAN, back: true });
    }
  },
  // 5: drawn: two clocks: the planet's runs one second while the ship's runs 17 hours.
  (s, film, k) => {
    sky(0.3); drawnBadge();
    const lx = CX - 80 * d, rx = CX + 80 * d, cy = H * 0.46, f = ease(clamp(k / 0.9));
    clock(lx, cy, 32 * d, f / 60, CYAN);
    clock(rx, cy, 32 * d, f * 17, GOLD);
    T(w.second, lx, cy + 56 * d, { size: 10.5, color: CYAN, back: true });
    if (k > 0.3) T(w.hours17, rx, cy + 56 * d, { size: 11, color: GOLD, back: true });
  },
  // 6: drawn: the streak growing dimmer and dimmer.
  (s, film, k) => {
    sky(0.3); stars(0.3); drawnBadge();
    const x = CX, y = H * 0.47, r = 58 * d;
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    streak(x, y, r, 1 - 0.85 * ease(clamp((k - 0.15) / 0.6)));
    if (k > 0.35) T(w.dim, x, y + r * 2.0, { size: 14, color: 'rgb(170,180,210)', back: true });
  },
  // 7: drawn: an hourglass of the planet's 3 hours, the years counting up to 23.
  (s, film, k) => {
    sky(0.3); drawnBadge();
    const x = CX - 75 * d, y = H * 0.47, hh = 70 * d, hw = 34 * d, f = ease(clamp(k / 0.9));
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3 * d;
    ctx.beginPath(); ctx.moveTo(x - hw, y - hh); ctx.lineTo(x + hw, y - hh); ctx.lineTo(x, y); ctx.lineTo(x + hw, y + hh); ctx.lineTo(x - hw, y + hh); ctx.lineTo(x, y); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = 'rgb(140,200,240)';
    const top = (1 - f) * 0.9;
    if (top > 0) { ctx.beginPath(); ctx.moveTo(x - hw * top, y - hh * top); ctx.lineTo(x + hw * top, y - hh * top); ctx.lineTo(x, y); ctx.fill(); }
    const bot = (1 - Math.sqrt(1 - f * 0.81)), yl = y + hh - hh * bot, wl = hw * (yl - y) / hh;
    if (bot > 0) { ctx.beginPath(); ctx.moveTo(x - wl, yl); ctx.lineTo(x + wl, yl); ctx.lineTo(x + hw, y + hh); ctx.lineTo(x - hw, y + hh); ctx.closePath(); ctx.fill(); }
    if (f < 1) { ctx.fillRect(x - 1 * d, y, 2 * d, hh); }
    T(w.stay, x, y + hh + 26 * d, { size: 10.5, color: CYAN, back: true });
    const yr = Math.min(23, Math.floor(23 * ease(clamp((k - 0.1) / 0.75))));
    T(`${yr}${w.yearUnit}`, CX + 85 * d, y, { size: 30, color: GOLD, back: true });
    T(w.leak, CX + 85 * d, y + hh + 26 * d, { size: 10.5, color: GOLD, back: true });
  },
  // 8: back to the M87 photo; a faint streak at the shadow's edge, the answer.
  (s, film, k) => {
    sky(0.5);
    const z = 1.08 - 0.04 * k;
    fit(IMG.m87, W * 0.5, H * 0.47, W * 1.05, W * 1.05, z);
    shade(0.75, 0.36);
    // (The photo's shadow edge is about 80 of its 1280 pixels from the middle.)
    const f = ease(clamp((k - 0.1) / 0.4));
    if (f > 0) streak(W * 0.5 - W * 1.05 * z * 8 / 1280, H * 0.47, W * 1.05 * z * 75 / 1280, 0.9 * f, -2.6, -1.0);
    if (k > 0.3) T(w.answer, CX, H * 0.64, { size: 13, color: CYAN, back: true });
    credit(w.m87Credit, H * 0.675);
  },
];
