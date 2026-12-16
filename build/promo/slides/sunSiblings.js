// The Short 태양의 형제 별은 어디로 갔을까 (build/promo/sunSiblings-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real photos, the same as the 우주 상식 course
// sunSiblings uses (public/assets/sunSiblings/, sources in THIRD-PARTY.md): the Orion Nebula, the
// Pleiades, the Allende meteorite, Gaia's map of the sky, Hercules in Urania's Mirror (1824), the
// Gaia spacecraft. Only part 4 (the siblings drifting apart) is drawn, marked 그림.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', RED = 'rgb(255,110,90)';
const WORDS = {
  ko: { orion: '오리온 성운 · 지금도 별이 태어나는 곳', orionCredit: '사진: NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury Project Team',
    pleiades: '플레이아데스 별무리', pleiadesCredit: '사진: NASA, ESA, AURA/Caltech, Palomar Observatory',
    allende: '아옌데 운석 · 태양계가 갓 생길 때의 돌', allendeCredit: '사진: Shiny Things (CC BY 2.0)',
    drawn: '그림', sun: '태양', laps: '약 20바퀴',
    gaia: '가이아가 그린 우리 은하의 별 지도', gaiaCredit: '그림: ESA/Gaia/DPAC (CC BY-SA 3.0 IGO)',
    hercules: '헤라클레스자리 · HD 162826', herculesCredit: '그림: Sidney Hall, 「Urania\'s Mirror」(1824)',
    no: '형제의 조건에 맞지 않았다', craft: '가이아 위성 (그림)', craftCredit: '그림: ESA/ATG medialab; 배경: ESO/S. Brunier (CC BY 4.0)' },
  en: { orion: 'Orion Nebula · where stars are still being born', orionCredit: 'Images: NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury Project Team', pleiades: 'The Pleiades star cluster', pleiadesCredit: 'Images: NASA, ESA, AURA/Caltech, Palomar Observatory', allende: 'Allende meteorite · a rock from the young Solar System', allendeCredit: 'Images: Shiny Things (CC BY 2.0)', drawn: 'Illustration', sun: 'Sun', laps: 'About 20 orbits', gaia: 'Gaia\'s map of stars in our galaxy', gaiaCredit: 'Illustration: ESA/Gaia/DPAC (CC BY-SA 3.0 IGO)', hercules: 'Hercules · HD 162826', herculesCredit: 'Illustration: Sidney Hall, “Urania\'s Mirror” (1824)', no: 'Did not meet the sibling criteria', craft: 'Gaia spacecraft (illustration)', craftCredit: 'Illustration: ESA/ATG medialab; background: ESO/S. Brunier (CC BY 4.0)' },
  ja: { orion: 'オリオン星雲・今も星が生まれる場所', orionCredit: '写真：NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury Project Team', pleiades: 'プレアデス星団', pleiadesCredit: '写真：NASA, ESA, AURA/Caltech, Palomar Observatory', allende: 'アジェンデ隕石・太陽系誕生直後の石', allendeCredit: '写真：Shiny Things (CC BY 2.0)', drawn: 'イラスト', sun: '太陽', laps: '約20周', gaia: 'ガイアが描いた天の川銀河の星図', gaiaCredit: 'イラスト：ESA/Gaia/DPAC (CC BY-SA 3.0 IGO)', hercules: 'ヘルクレス座・HD 162826', herculesCredit: 'イラスト：Sidney Hall、『Urania\'s Mirror』（1824）', no: '兄弟星の条件に合わなかった', craft: 'ガイア探査機（イラスト）', craftCredit: 'イラスト：ESA/ATG medialab、背景：ESO/S. Brunier (CC BY 4.0)' },
  zh: { orion: '猎户座星云·恒星仍在诞生', orionCredit: '照片：NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury Project Team', pleiades: '昴星团', pleiadesCredit: '照片：NASA, ESA, AURA/Caltech, Palomar Observatory', allende: '阿连德陨石·太阳系刚形成时留下的岩石', allendeCredit: '照片：Shiny Things (CC BY 2.0)', drawn: '示意图', sun: '太阳', laps: '约20圈', gaia: '盖亚绘制的银河系恒星图', gaiaCredit: '示意图：ESA/Gaia/DPAC (CC BY-SA 3.0 IGO)', hercules: '武仙座·HD 162826', herculesCredit: '示意图：Sidney Hall，《Urania\'s Mirror》（1824）', no: '不符合兄弟星的条件', craft: '盖亚卫星（示意图）', craftCredit: '示意图：ESA/ATG medialab；背景：ESO/S. Brunier (CC BY 4.0)' },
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
function fit(im, cx, cy, bw, bh, z = 1) {
  const s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight) * z, iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, cx - iw / 2, cy - ih / 2, iw, ih);
  return { x: cx - iw / 2, y: cy - ih / 2, w: iw, h: ih };
}
// Twelve siblings born beside the Sun, each on its own slightly different orbit.
const SIBS = Array.from({ length: 12 }, (_, i) => [(i * 0.37) % 1 - 0.5, ((i * 0.61) % 1 - 0.5)]);

window.PARTS = [
  // 1: the Orion Nebula, full screen.
  (s, film, k) => {
    sky(); focus(IMG.ssOrion, 0.5, 0.45, 1 + 0.1 * k); shade(0.7, 0.36);
    T(w.orion, W * 0.44, H * 0.62, { size: 11, back: true }); credit(w.orionCredit);
  },
  // 2: the Pleiades.
  (s, film, k) => {
    sky(); focus(IMG.ssPleiades, 0.5, 0.5, 1.05 + 0.08 * k); shade(0.7, 0.36);
    T(w.pleiades, W * 0.44, H * 0.62, { size: 11.5, back: true }); credit(w.pleiadesCredit);
  },
  // 3: drawn: the Sun goes round the Galaxy and its siblings spread along the way.
  (s, film, k) => {
    sky(0.4); drawnBadge();
    const cx = W * 0.44, cy = H * 0.47, R = 120 * d;
    for (let i = 0; i < 260; i++) {
      const t = i * 0.13, r = 8 * d + (i / 260) * 150 * d, a = t + (i % 2) * Math.PI;
      ctx.fillStyle = `rgba(220,210,255,${0.15 + 0.25 * (1 - i / 260)})`; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55, 1.6 * d, 0, 7); ctx.fill();
    }
    ctx.save(); ctx.strokeStyle = 'rgba(255,210,120,0.35)'; ctx.setLineDash([5 * d, 6 * d]); ctx.lineWidth = 2 * d;
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.55, 0, 0, 7); ctx.stroke(); ctx.restore();
    const lap = ease(k) * 2.2, sa = lap * Math.PI * 2;
    SIBS.forEach(([dr, dv]) => {
      const a = sa * (1 + dv * 0.25 * ease(k)) + dr * 0.08, r = R * (1 + dr * 0.25 * ease(k));
      ctx.fillStyle = 'rgba(255,230,180,0.85)'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55, 3.5 * d, 0, 7); ctx.fill();
    });
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx + Math.cos(sa) * R, cy + Math.sin(sa) * R * 0.55, 7 * d, 0, 7); ctx.fill();
    T(w.sun, cx + Math.cos(sa) * R, cy + Math.sin(sa) * R * 0.55 - 18 * d, { size: 10.5, color: GOLD });
    if (k > 0.4) T(w.laps, cx, H * 0.64, { size: 13, color: GOLD, back: true });
  },
  // 4: Gaia's map of the sky, in a band.
  (s, film, k) => {
    sky(0.6);
    const r = fit(IMG.ssGaiaSky, W * 0.44, H * 0.46, W * 0.84, H * 0.3, 1);
    T(w.gaia, W * 0.44, r.y + r.h + 26 * d, { size: 11.5, back: true }); credit(w.gaiaCredit, r.y + r.h + 52 * d);
  },
  // 5: Hercules in Urania's Mirror.
  (s, film, k) => {
    sky(0.6);
    const r = fit(IMG.ssHercules, W * 0.44, H * 0.46, W * 0.84, H * 0.32, 1 + 0.04 * k);
    T(w.hercules, W * 0.44, r.y + r.h + 26 * d, { size: 11.5, color: GOLD, back: true }); credit(w.herculesCredit, r.y + r.h + 52 * d);
  },
  // 6: the same, struck out.
  (s, film, k) => {
    sky(0.6);
    const r = fit(IMG.ssHercules, W * 0.44, H * 0.46, W * 0.84, H * 0.32, 1.04);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(r.x, r.y, r.w, r.h);
    const a = ease(clamp(k / 0.3)), cx = W * 0.44, cy = H * 0.46, h = 70 * d * a;
    ctx.strokeStyle = RED; ctx.lineWidth = 8 * d; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - h, cy - h); ctx.lineTo(cx + h, cy + h); ctx.moveTo(cx + h, cy - h); ctx.lineTo(cx - h, cy + h); ctx.stroke();
    if (k > 0.3) T(w.no, W * 0.44, r.y + r.h + 26 * d, { size: 12, color: RED, back: true });
  },
  // 7: the Gaia spacecraft.
  (s, film, k) => {
    sky(0.6);
    const r = fit(IMG.ssGaiaCraft, W * 0.44, H * 0.46, W * 0.84, H * 0.32, 1 + 0.05 * k);
    T(w.craft, W * 0.44, r.y + r.h + 26 * d, { size: 11.5, back: true }); credit(w.craftCredit, r.y + r.h + 52 * d);
  },
];
