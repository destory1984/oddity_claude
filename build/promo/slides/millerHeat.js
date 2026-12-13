// The Short 인터스텔라 밀러 행성, 실제라면 900도? (build/promo/millerHeat-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real photos: the M87 black hole by the Event Horizon
// Telescope (m87.jpg, CC BY 4.0) and WMAP's map of the cosmic background (wmap.jpg, NASA, public
// domain); sources in THIRD-PARTY.md. The paper card shows Opatrny, Richterek, Bakala (2016),
// arXiv:1601.02897. Parts 2, 4, 5 and 7 are drawn, marked 그림.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', RED = 'rgb(255,90,80)', HOT = 'rgb(255,150,70)';
const WORDS = {
  ko: {
    m87: 'M87 블랙홀 · 실제 사진', m87Credit: '사진: EHT Collaboration (CC BY 4.0)',
    drawn: '그림', hour: '행성의 1시간', years: '지구의 7년',
    cmb: '우주 배경 복사', cold: '영하 270도쯤', wmapCredit: '그림: NASA/WMAP Science Team (저작권 없음)',
    shadow: '블랙홀 그림자', point: '바깥의 빛이 한 점에',
    coldLight: '차가운 빛', strong: '엄청나게 강하게',
    paper: '2016년 논문 · arXiv:1601.02897', heat: '약 890도',
    ocean: '바다', boil: '끓어 없어진다',
    fire: '차가운 빛 → 불',
  },
  en: {
    m87: 'M87 black hole · real photo', m87Credit: 'Photo: EHT Collaboration (CC BY 4.0)',
    drawn: 'Drawing', hour: "The planet's 1 hour", years: "Earth's 7 years",
    cmb: 'Cosmic microwave background', cold: 'About −270 °C', wmapCredit: 'Map: NASA/WMAP Science Team (public domain)',
    shadow: "The black hole's shadow", point: 'Outside light in one point',
    coldLight: 'Cold light', strong: 'Enormously strong',
    paper: '2016 paper · arXiv:1601.02897', heat: 'About 890 °C',
    ocean: 'Ocean', boil: 'Boils away',
    fire: 'Cold light → fire',
  },
  ja: {
    m87: 'M87ブラックホール · 本物の写真', m87Credit: '写真：EHT Collaboration（CC BY 4.0）',
    drawn: 'イラスト', hour: '惑星の1時間', years: '地球の7年',
    cmb: '宇宙マイクロ波背景放射', cold: 'マイナス270度ほど', wmapCredit: '図：NASA/WMAP Science Team（パブリックドメイン）',
    shadow: 'ブラックホールの影', point: '外の光が一点に',
    coldLight: '冷たい光', strong: 'とてつもなく強く',
    paper: '2016年の論文 · arXiv:1601.02897', heat: '約890度',
    ocean: '海', boil: '沸騰して消える',
    fire: '冷たい光 → 炎',
  },
  zh: {
    m87: 'M87黑洞 · 真实照片', m87Credit: '照片：EHT Collaboration（CC BY 4.0）',
    drawn: '示意图', hour: '行星的1小时', years: '地球的7年',
    cmb: '宇宙微波背景辐射', cold: '零下270度左右', wmapCredit: '图：NASA/WMAP Science Team（公有领域）',
    shadow: '黑洞的阴影', point: '外面的光挤进一点',
    coldLight: '冰冷的光', strong: '极其强烈',
    paper: '2016年的论文 · arXiv:1601.02897', heat: '约890度',
    ocean: '海洋', boil: '沸腾蒸发',
    fire: '冰冷的光 → 火',
  },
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
function hole(x, y, r) {
  glow(x, y, r * 2.4, 0.6, [255, 170, 90]);
  ctx.strokeStyle = 'rgba(255,220,160,0.9)'; ctx.lineWidth = r * 0.16;
  ctx.beginPath(); ctx.ellipse(x, y, r * 2.5, r * 0.3, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, r * 2.5, r * 0.3, 0, 0, Math.PI); ctx.stroke();
}
function planet(x, y, r, tint = [90, 150, 210]) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, `rgb(${tint.map((v) => Math.min(255, v + 90))})`); g.addColorStop(1, `rgb(${tint.map((v) => v * 0.35)})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function clock(x, y, r, turns, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 4 * d;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  const a = -Math.PI / 2 + turns * Math.PI * 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.stroke();
}
// Stars fixed by a seed.
const STARS = Array.from({ length: 140 }, (_, i) => [((i * 7919) % 1000) / 1000, ((i * 104729) % 997) / 997, 0.6 + ((i * 31) % 10) / 10]);

window.PARTS = [
  // 1: the M87 black hole, full width, slowly closer.
  (s, film, k) => {
    sky(0.5);
    fit(IMG.m87, W * 0.5, H * 0.47, W * 1.05, W * 1.05, 1 + 0.08 * k);
    shade(0.75, 0.36);
    T(w.m87, CX, H * 0.64, { size: 11, back: true }); credit(w.m87Credit, H * 0.675);
  },
  // 2: drawn: the planet circling the hole; its 1 hour against Earth's 7 years.
  (s, film, k) => {
    sky(0.5); drawnBadge();
    const x = CX, y = H * 0.43, r = 40 * d;
    hole(x, y, r);
    const a = s * 1.3;
    planet(x + Math.cos(a) * r * 2.1, y + Math.sin(a) * r * 0.5, 9 * d);
    const cy = H * 0.58, show = ease(clamp((k - 0.25) / 0.15));
    if (show > 0) {
      ctx.save(); ctx.globalAlpha = show;
      clock(CX - 80 * d, cy, 26 * d, s * 0.02, CYAN); clock(CX + 80 * d, cy, 26 * d, s * 1.4, GOLD);
      ctx.restore();
      T(w.hour, CX - 80 * d, cy + 46 * d, { size: 10.5, color: CYAN, back: true });
      T('=', CX, cy, { size: 18 });
      T(w.years, CX + 80 * d, cy + 46 * d, { size: 10.5, color: GOLD, back: true });
    }
  },
  // 3: WMAP's map of the cosmic background: a cold glow filling the sky.
  (s, film, k) => {
    sky(0.5);
    const r = fit(IMG.wmap, CX, H * 0.45, W * 0.96, H * 0.3, 1 + 0.04 * k);
    credit(w.wmapCredit, r.y + r.h + 16 * d);
    T(w.cmb, CX, r.y + r.h + 46 * d, { size: 14, color: CYAN, back: true });
    if (k > 0.4) T(w.cold, CX, r.y + r.h + 80 * d, { size: 15, color: 'rgb(170,210,255)', back: true });
  },
  // 4: drawn: the planet's sky, half of it the shadow, the outside light in one point.
  (s, film, k) => {
    sky(0.3); drawnBadge();
    const x0 = W * 0.06, y0 = H * 0.34, bw = W * 0.8, bh = H * 0.3;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, bw, bh); ctx.clip();
    ctx.fillStyle = '#05060d'; ctx.fillRect(x0, y0, bw, bh);
    for (const [fx, fy, m] of STARS) { ctx.fillStyle = `rgba(230,235,255,${0.5 * m})`; ctx.beginPath(); ctx.arc(x0 + fx * bw, y0 + fy * bh, m * 1.2 * d, 0, 7); ctx.fill(); }
    const sx = x0 + bw * 0.08, cover = ease(clamp(k / 0.3));
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(sx - bw * 0.45 * (1 - cover), y0 + bh / 2, bw * 0.55, 0, 7); ctx.fill();
    const px = x0 + bw * 0.66, py = y0 + bh * 0.42, b = ease(clamp((k - 0.45) / 0.2));
    if (b > 0) glow(px, py, 70 * d * b, 1, [235, 225, 255]);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5 * d; ctx.strokeRect(x0, y0, bw, bh);
    T(w.shadow, x0 + bw * 0.22, y0 + bh * 0.5, { size: 10.5, back: true });
    if (b > 0) T(w.point, px, y0 + bh + 26 * d, { size: 11, color: GOLD, back: true });
  },
  // 5: drawn: faint cold specks from all round pour into the point, which grows white and strong.
  (s, film, k) => {
    sky(0.3); drawnBadge();
    const px = CX, py = H * 0.47;
    for (let i = 0; i < 60; i++) {
      const ang = i * 2.399, t = ((s * 0.35 + i / 60) % 1), rr = (1 - t) * W * 0.5;
      ctx.fillStyle = `rgba(150,200,255,${0.25 + 0.6 * t})`;
      ctx.beginPath(); ctx.arc(px + Math.cos(ang) * rr, py + Math.sin(ang) * rr * 0.9, (1 + 2 * t) * d, 0, 7); ctx.fill();
    }
    const g = ease(clamp(k / 0.8));
    glow(px, py, (30 + 110 * g) * d, 0.5 + 0.5 * g, [255, 255 - 40 * g, 255 - 120 * g]);
    T(w.coldLight, px - 95 * d, H * 0.35, { size: 11, color: 'rgb(170,210,255)', back: true });
    if (k > 0.45) T(w.strong, px, H * 0.62, { size: 15, color: GOLD, back: true });
  },
  // 6: the paper's title card, then its number.
  (s, film, k) => {
    sky(0.5);
    const cw = W * 0.78, ch = H * 0.16, x0 = CX - cw / 2, y0 = H * 0.36;
    ctx.fillStyle = 'rgb(250,248,240)'; ctx.fillRect(x0, y0, cw, ch);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 5; i++) ctx.fillRect(x0 + cw * 0.1, y0 + ch * (0.62 + i * 0.07), cw * 0.8, 1.5 * d);
    T('Life under a black sun', CX, y0 + ch * 0.22, { size: 13, color: 'rgb(20,20,30)' });
    T('T. Opatrný, L. Richterek, P. Bakala', CX, y0 + ch * 0.42, { size: 8.5, color: 'rgb(60,60,70)' });
    T(w.paper, CX, y0 + ch + 22 * d, { size: 9.5, color: 'rgba(255,255,255,0.85)', back: true });
    const a = ease(clamp((k - 0.5) / 0.15));
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; T(w.heat, CX, H * 0.62, { size: 30 * (1 + 0.3 * (1 - a)), color: HOT, back: true }); ctx.restore(); }
  },
  // 7: drawn: a sea under a glaring sky boils, steam rising away.
  (s, film, k) => {
    sky(0.3); drawnBadge();
    const top = H * 0.5, x0 = W * 0.04, x1 = W * 0.86;
    glow(CX + 60 * d, H * 0.36, 90 * d, 0.9, [255, 240, 220]);
    const sea = 1 - 0.7 * ease(clamp((k - 0.2) / 0.7)), ty = top + (1 - sea) * H * 0.12;
    const hot = 1 - sea;
    ctx.fillStyle = `rgb(${30 + 40 * hot},${80 + 30 * hot},${140 + 30 * hot})`;
    ctx.beginPath(); ctx.moveTo(x0, H * 0.66);
    for (let x = x0; x <= x1; x += 6 * d) ctx.lineTo(x, ty + Math.sin(x * 0.05 / d + s * 6) * (3 + 5 * hot) * d);
    ctx.lineTo(x1, H * 0.66); ctx.closePath(); ctx.fill();
    // Bubbles at the top of the water, then soft steam rising away.
    for (let i = 0; i < 40; i++) {
      const x = x0 + ((i * 53) % 100) / 100 * (x1 - x0), ph = (s * 2 + i * 0.37) % 1;
      ctx.strokeStyle = `rgba(220,240,255,${0.7 * hot * (1 - ph)})`; ctx.lineWidth = 1.5 * d;
      ctx.beginPath(); ctx.arc(x, ty + 8 * d - ph * 6 * d, (2 + 4 * ph) * d, 0, 7); ctx.stroke();
    }
    for (let i = 0; i < 18; i++) {
      const t = (s * 0.3 + i / 18) % 1, x = x0 + ((i * 37) % 100) / 100 * (x1 - x0) + Math.sin(t * 5 + i) * 10 * d;
      const y = ty - t * H * 0.16, r = (14 + 30 * t) * d, g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(240,240,245,${0.28 * (1 - t) * (0.2 + hot)})`); g.addColorStop(1, 'rgba(240,240,245,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    T(w.ocean, W * 0.16, H * 0.63, { size: 11, back: true });
    if (k > 0.4) T(w.boil, CX, H * 0.43, { size: 15, color: HOT, back: true });
  },
  // 8: back to the M87 photo; one point in it flares white-hot.
  (s, film, k) => {
    sky(0.5);
    fit(IMG.m87, W * 0.5, H * 0.47, W * 1.05, W * 1.05, 1.08 - 0.04 * k);
    shade(0.75, 0.36);
    const f = ease(clamp((k - 0.15) / 0.4));
    glow(W * 0.62, H * 0.42, (10 + 60 * f) * d, f, [255, 245, 225]);
    if (k > 0.35) T(w.fire, CX, H * 0.64, { size: 15, color: HOT, back: true });
    credit(w.m87Credit, H * 0.675);
  },
];
