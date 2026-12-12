// The Short 외계 행성 사진, 다 그림이었다? (build/promo/exoCount-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real photos, the same as the 우주 상식 course
// exoCount uses (public/assets/exoCount/, sources in THIRD-PARTY.md): HR 8799 by Webb (upscaled with
// Upscayl), 51 Pegasi b as ESO drew it, Gaia's map of the sky, Pluto by Hubble, the course's four
// pages of real exoplanet photos. Parts 4 and 7 (lighthouse, dimming starlight) are drawn, marked 그림.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', RED = 'rgb(255,90,80)';
const WORDS = {
  ko: {
    hr: 'HR 8799의 행성 넷 · 웹 우주망원경', hrCredit: '사진: NASA, ESA, CSA, STScI, W. Balmer, L. Pueyo, M. Perrin',
    peg: '51 페가시 b를 그린 그림', pegCredit: '그림: ESO/M. Kornmesser (CC BY 4.0)', stamp: '상상화',
    gaiaCredit: '그림: ESA/Gaia/DPAC (CC BY-SA 3.0 IGO)', stars: '별 약 18억 개', planets: '확인된 외계 행성', unit: '개',
    drawn: '그림', star: '별', planet: '행성',
    pluto: '허블 우주망원경이 찍은 명왕성', plutoCredit: '사진: NASA, ESA, M. Buie (퍼블릭 도메인)',
    realCredit: '사진: ESO · NASA/ESA/CSA · Gemini', firstShot: '첫 사진 (2004년)', nearest: '엡실론 인디 Ab · 12광년',
    light: '별빛 밝기',
    endStars: '별 18억', endPlanets: '행성 6,000',
  },
  en: {
    hr: 'Four planets of HR 8799 · Webb', hrCredit: 'Photo: NASA, ESA, CSA, STScI, W. Balmer, L. Pueyo, M. Perrin',
    peg: "Artist's impression of 51 Pegasi b", pegCredit: 'Art: ESO/M. Kornmesser (CC BY 4.0)', stamp: 'Imagined',
    gaiaCredit: 'Map: ESA/Gaia/DPAC (CC BY-SA 3.0 IGO)', stars: 'About 1.8 billion stars', planets: 'Confirmed exoplanets', unit: '',
    drawn: 'Drawing', star: 'Star', planet: 'Planet',
    pluto: 'Pluto by the Hubble Space Telescope', plutoCredit: 'Photo: NASA, ESA, M. Buie (public domain)',
    realCredit: 'Photos: ESO · NASA/ESA/CSA · Gemini', firstShot: 'First photo (2004)', nearest: 'Epsilon Indi Ab · 12 light-years',
    light: 'Starlight', endStars: '1.8 billion stars', endPlanets: '6,000 planets',
  },
  ja: {
    hr: 'HR 8799の惑星4つ · ウェッブ宇宙望遠鏡', hrCredit: '写真：NASA, ESA, CSA, STScI, W. Balmer, L. Pueyo, M. Perrin',
    peg: 'ペガスス座51番星bの想像図', pegCredit: '絵：ESO/M. Kornmesser（CC BY 4.0）', stamp: '想像図',
    gaiaCredit: '図：ESA/Gaia/DPAC（CC BY-SA 3.0 IGO）', stars: '星 約18億個', planets: '確認された系外惑星', unit: '個',
    drawn: 'イラスト', star: '星', planet: '惑星',
    pluto: 'ハッブル宇宙望遠鏡が撮った冥王星', plutoCredit: '写真：NASA, ESA, M. Buie（パブリックドメイン）',
    realCredit: '写真：ESO · NASA/ESA/CSA · Gemini', firstShot: '最初の写真（2004年）', nearest: 'インディアン座イプシロン星Ab · 12光年',
    light: '星の明るさ', endStars: '星 18億', endPlanets: '惑星 6,000',
  },
  zh: {
    hr: 'HR 8799的四颗行星 · 韦布望远镜', hrCredit: '照片：NASA, ESA, CSA, STScI, W. Balmer, L. Pueyo, M. Perrin',
    peg: '飞马座51b的想象图', pegCredit: '图：ESO/M. Kornmesser（CC BY 4.0）', stamp: '想象图',
    gaiaCredit: '图：ESA/Gaia/DPAC（CC BY-SA 3.0 IGO）', stars: '恒星约18亿颗', planets: '已确认的系外行星', unit: '颗',
    drawn: '示意图', star: '恒星', planet: '行星',
    pluto: '哈勃太空望远镜拍的冥王星', plutoCredit: '照片：NASA, ESA, M. Buie（公有领域）',
    realCredit: '照片：ESO · NASA/ESA/CSA · Gemini', firstShot: '第一张照片（2004年）', nearest: '印第安座ε Ab · 12光年',
    light: '星光亮度', endStars: '恒星18亿', endPlanets: '行星6,000',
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
function ring(x, y, r, a, color = RED) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = 4 * d;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore();
}
function glow(x, y, r, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,250,235,${a})`); g.addColorStop(0.12, `rgba(255,235,190,${0.85 * a})`);
  g.addColorStop(0.4, `rgba(255,200,120,${0.25 * a})`); g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
// The four planets of HR 8799 in Webb's picture (fractions of the square).
const HR = [[0.126, 0.389], [0.554, 0.303], [0.55, 0.423], [0.621, 0.581]];

window.PARTS = [
  // 1: HR 8799's four planets, rings coming one by one.
  (s, film, k) => {
    sky(0.5);
    const r = fit(IMG.exoHr8799, W * 0.5, H * 0.47, W, W, 1 + 0.05 * k);
    shade(0.75, 0.36);
    HR.forEach(([fx, fy], i) => ring(r.x + fx * r.w, r.y + fy * r.h, 20 * d * (1 + 0.05 * k), ease(clamp((s - 3.2 - i * 0.45) / 0.4))));
    T(w.hr, CX, H * 0.65, { size: 10.5, back: true }); credit(w.hrCredit, H * 0.68);
  },
  // 2: 51 Pegasi b as ESO drew it, then the stamp 상상화.
  (s, film, k) => {
    sky(0.5);
    const r = fit(IMG.exoPeg51, CX, H * 0.46, W * 0.98, H * 0.36, 1 + 0.06 * k);
    T(w.peg, CX, r.y + r.h + 26 * d, { size: 11, back: true }); credit(w.pegCredit, r.y + r.h + 50 * d);
    const a = clamp((k - 0.42) / 0.08);
    if (a > 0) {
      const pop = 1 + 0.6 * (1 - ease(a));
      ctx.save(); ctx.translate(CX, H * 0.46); ctx.rotate(-0.2); ctx.scale(pop, pop); ctx.globalAlpha = a;
      ctx.strokeStyle = RED; ctx.lineWidth = 6 * d; ctx.strokeRect(-92 * d, -34 * d, 184 * d, 68 * d);
      ctx.restore();
      ctx.save(); ctx.translate(CX, H * 0.46); ctx.rotate(-0.2); ctx.scale(pop, pop); ctx.globalAlpha = a;
      T(w.stamp, 0, 0, { size: 30, color: RED });
      ctx.restore();
    }
  },
  // 3: Gaia's map; 18억 stars, the planet count running up to 6,000.
  (s, film, k) => {
    sky(0.5);
    const r = fit(IMG.exoGaia, CX, H * 0.43, W * 0.96, H * 0.26, 1 + 0.04 * k);
    credit(w.gaiaCredit, r.y + r.h + 16 * d);
    T(w.stars, CX, r.y + r.h + 48 * d, { size: 15, color: GOLD, back: true });
    if (k > 0.45) {
      const n = Math.round(6000 * ease(clamp((k - 0.45) / 0.4)));
      T(`${w.planets} ${n.toLocaleString('en-US')}${w.unit}`, CX, r.y + r.h + 84 * d, { size: 15, color: CYAN, back: true });
    }
  },
  // 4: drawn: a lighthouse glare with a firefly beside it.
  (s, film, k) => {
    sky(0.4); drawnBadge();
    const x = CX, y = H * 0.48;
    glow(x, y, 230 * d * (1 + 0.03 * Math.sin(s * 2)));
    const fx = x + 34 * d, fy = y - 12 * d, blink = 0.55 + 0.45 * Math.sin(s * 5);
    ctx.fillStyle = `rgba(200,255,140,${blink})`; ctx.beginPath(); ctx.arc(fx, fy, 2.6 * d, 0, 7); ctx.fill();
    const a = ease(clamp((k - 0.3) / 0.15));
    if (a > 0) {
      ring(fx, fy, 14 * d, a, CYAN);
      ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = CYAN; ctx.lineWidth = 2 * d; ctx.beginPath(); ctx.moveTo(fx + 12 * d, fy - 10 * d); ctx.lineTo(fx + 78 * d, fy - 70 * d); ctx.stroke();
      ctx.restore();
      T(w.planet, fx + 96 * d, fy - 80 * d, { size: 12, color: CYAN, back: true });
      T(w.star, x - 70 * d, y + 70 * d, { size: 12, color: GOLD, back: true });
    }
  },
  // 5: Pluto by Hubble.
  (s, film, k) => {
    sky(0.5);
    const r = fit(IMG.exoPluto, CX, H * 0.45, W * 0.98, H * 0.3, 1 + 0.08 * k);
    T(w.pluto, CX, r.y + r.h + 30 * d, { size: 11.5, back: true }); credit(w.plutoCredit, r.y + r.h + 56 * d);
  },
  // 6: the course's real photos: page 1 (2M1207 b, the first), then page 3 with the nearest, Epsilon Indi Ab.
  (s, film, k) => {
    sky(0.5);
    const box = W * 0.86, x0 = CX - box / 2, y0 = H * 0.47 - box / 2;
    const b = ease(clamp((k - 0.48) / 0.08));
    ctx.drawImage(IMG.exoReal1, x0, y0, box, box);
    if (b > 0) { ctx.save(); ctx.globalAlpha = b; ctx.drawImage(IMG.exoReal3, x0, y0, box, box); ctx.restore(); }
    const t = box * 400 / 806, g = box * 6 / 806;
    if (b < 1) {
      ctx.save(); ctx.globalAlpha = 1 - b; ctx.strokeStyle = GOLD; ctx.lineWidth = 4 * d; ctx.strokeRect(x0, y0, t, t); ctx.restore();
      ctx.save(); ctx.globalAlpha = 1 - b; T(w.firstShot, x0 + t / 2, y0 + 16 * d, { size: 10, color: RED, back: true }); ctx.restore();
    }
    if (b > 0) {
      const tx = x0 + t + g;
      ctx.save(); ctx.globalAlpha = b; ctx.strokeStyle = GOLD; ctx.lineWidth = 4 * d; ctx.strokeRect(tx, y0, t, t); ctx.restore();
      ctx.save(); ctx.globalAlpha = b; T(w.nearest, CX, y0 + box + 22 * d, { size: 11, color: GOLD, back: true }); ctx.restore();
    }
    credit(w.realCredit, y0 + box + 46 * d);
  },
  // 7: drawn: a planet crosses its star and the starlight dips.
  (s, film, k) => {
    sky(0.4); drawnBadge();
    const x = CX, y = H * 0.42, R = 70 * d;
    glow(x, y, R * 2.4, 0.9);
    ctx.fillStyle = 'rgb(255,236,200)'; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    const px = x - 190 * d + 380 * d * k, pr = 13 * d;
    ctx.fillStyle = '#05060c'; ctx.beginPath(); ctx.arc(px, y + 8 * d, pr, 0, 7); ctx.fill();
    const gx = W * 0.14, gw = W * 0.64, gy = H * 0.59, dip = 22 * d;
    T(w.light, gx, gy - 46 * d, { size: 10.5, align: 'left', color: 'rgba(255,255,255,0.8)' });
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5 * d; ctx.strokeRect(gx, gy - 30 * d, gw, 60 * d);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.5 * d; ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const u = i / 120; if (u > k) break;
      const over = Math.abs((x - 190 * d + 380 * d * u) - x) < R - pr * 0.3 ? 1 : 0;
      const yy = gy - 12 * d + over * dip;
      if (i === 0) ctx.moveTo(gx + u * gw, yy); else ctx.lineTo(gx + u * gw, yy);
    }
    ctx.stroke();
  },
  // 8: Gaia's map again: 18억 stars, 6,000 planets.
  (s, film, k) => {
    sky(0.5);
    const r = fit(IMG.exoGaia, CX, H * 0.44, W * 0.96, H * 0.26, 1.04 + 0.05 * k);
    credit(w.gaiaCredit, r.y + r.h + 16 * d);
    T(w.endStars, CX - 80 * d, r.y + r.h + 52 * d, { size: 15, color: GOLD, back: true });
    T(w.endPlanets, CX + 80 * d, r.y + r.h + 52 * d, { size: 15, color: CYAN, back: true });
  },
];
