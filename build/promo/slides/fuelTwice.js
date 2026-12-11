// The Short NASA 망원경, 연료가 2배로 남은 이유? (build/promo/fuelTwice-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. From the space fact scopeFuel
// (src/render/scopeFuelStage.js). Photos (all NASA, public domain; sources in THIRD-PARTY.md):
// Roman's Falcon Heavy lifting off (SpaceX), Webb's Ariane 5 on the pad (Bill Ingalls), drawings
// of Webb and of Roman (NASA). Drawn: the Sun, the Earth and L2, a rocket's load, fuel gauges, bars.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)', GREEN = 'rgb(130,230,150)', RED = 'rgb(255,120,110)', SUNC = [255, 200, 90], EARTH = 'rgb(90,160,255)';
const WORDS = {
  ko: { sun: '태양', earth: '지구', l2: 'L2', km: '150만 km', webb: '웹 · 약 3주마다', roman: '로먼 · 약 4주마다', burn: '엔진을 켠다',
    load: '로켓이 실을 수 있는 무게', mirror: '거울', instr: '장비', fuel: '연료', yrs10: '10년', yrs20: '20년 넘게', yrs22: '22년 넘게',
    ariane: '2021년 12월 25일 · 아리안 5', falcon: '2026년 8월 30일 · 팰컨 헤비', plan: '계산한 무게 9.8톤', real: '실제 무게 8.1톤',
    kg200: '예상 200kg', kg18: '실제 18kg', romanArt: '로먼 우주망원경 · NASA 그림' },
  en: { sun: 'Sun', earth: 'Earth', l2: 'L2', km: '1.5 million km', webb: 'Webb · every ~3 weeks', roman: 'Roman · every ~4 weeks', burn: 'a thruster burn',
    load: 'What the rocket can carry', mirror: 'Mirror', instr: 'Instruments', fuel: 'Fuel', yrs10: '10 years', yrs20: '20+ years', yrs22: '22+ years',
    ariane: 'Dec 25, 2021 · Ariane 5', falcon: 'Aug 30, 2026 · Falcon Heavy', plan: 'Planned 9.8 t', real: 'Actual 8.1 t',
    kg200: 'Expected 200 kg', kg18: 'Used 18 kg', romanArt: 'Roman Space Telescope · NASA illustration' },
  ja: { sun: '太陽', earth: '地球', l2: 'L2', km: '150万km', webb: 'ウェッブ・約3週間ごと', roman: 'ローマン・約4週間ごと', burn: 'スラスター噴射',
    load: 'ロケットが運べる重さ', mirror: '鏡', instr: '機器', fuel: '燃料', yrs10: '10年', yrs20: '20年以上', yrs22: '22年以上',
    ariane: '2021年12月25日・アリアン5', falcon: '2026年8月30日・ファルコン・ヘビー', plan: '見込み 9.8トン', real: '実際 8.1トン',
    kg200: '見込み 200kg', kg18: '実際 18kg', romanArt: 'ローマン宇宙望遠鏡・NASAのイラスト' },
  zh: { sun: '太阳', earth: '地球', l2: 'L2', km: '150万公里', webb: '韦布 · 约每3周', roman: '罗曼 · 约每4周', burn: '推进器修正',
    load: '火箭能运的重量', mirror: '镜面', instr: '仪器', fuel: '燃料', yrs10: '10年', yrs20: '20多年', yrs22: '22年以上',
    ariane: '2021年12月25日 · 阿丽亚娜5号', falcon: '2026年8月30日 · 猎鹰重型', plan: '估计 9.8吨', real: '实际 8.1吨',
    kg200: '预计 200公斤', kg18: '实际 18公斤', romanArt: '罗曼太空望远镜 · NASA示意图' },
};
const w = WORDS[lang] ?? WORDS.ko;
// Names a third bigger than the library's, to read on a phone.
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5; // the middle of the drawings (captions above, YouTube's buttons below 70%)

function glow(x, y, r, [cr, cg, cb], a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.25, `rgba(${cr},${cg},${cb},${0.95 * a})`); g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function ball(x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function bar(x, y, len, h, k, color, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(x, y, len * k, h); ctx.restore(); }
function frame(x, y, len, h) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2 * d; ctx.strokeRect(x, y, len, h); ctx.restore(); }
function gauge(x, y, len, h, f) {
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x, y, len, h);
  bar(x, y, len, h, clamp(f), GREEN);
  frame(x, y, len, h);
}
function scopeMark(x, y, s) {
  ctx.fillStyle = 'rgba(210,200,230,0.9)';
  ctx.beginPath(); ctx.moveTo(x - s * 1.3, y + s * 0.7); ctx.lineTo(x + s * 1.3, y + s * 0.7); ctx.lineTo(x + s * 0.9, y + s * 1.05); ctx.lineTo(x - s * 0.9, y + s * 1.05); ctx.closePath(); ctx.fill();
  ctx.fillStyle = GOLD; ctx.beginPath();
  for (let i = 0; i < 6; i++) { const t = Math.PI / 6 + (i * Math.PI) / 3; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * s * 0.7, y + Math.sin(t) * s * 0.7 - s * 0.15); }
  ctx.closePath(); ctx.fill();
}
function rocket(x, y, h) {
  const rw = h * 0.16;
  ctx.fillStyle = '#d9dee8';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + rw * 0.6, y + h * 0.12, x + rw / 2, y + h * 0.25); ctx.lineTo(x + rw / 2, y + h * 0.92); ctx.lineTo(x - rw / 2, y + h * 0.92); ctx.lineTo(x - rw / 2, y + h * 0.25); ctx.quadraticCurveTo(x - rw * 0.6, y + h * 0.12, x, y); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - rw / 2, y + h * 0.7); ctx.lineTo(x - rw, y + h); ctx.lineTo(x - rw / 2, y + h * 0.92); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + rw / 2, y + h * 0.7); ctx.lineTo(x + rw, y + h); ctx.lineTo(x + rw / 2, y + h * 0.92); ctx.fill();
}
// A picture fitted inside a box (no cropping), on the dark sky.
function fit(im, bx, by, bw, bh, zoom = 1) {
  const s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight) * zoom;
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, bx + (bw - iw) / 2, by + (bh - ih) / 2, iw, ih);
  return { x: bx + (bw - iw) / 2, y: by + (bh - ih) / 2, w: iw, h: ih };
}

window.PARTS = [
  // 1: Roman's Falcon Heavy lifting off, full screen.
  (s, film, k) => { photo(IMG.fuelFalcon, { k, zoom: 0.1, ax: 0.5, ay: 0.4 }); shade(0.7, 0.4); T(w.falcon, W * 0.45, H * 0.66, { size: 12, back: true }); },
  // 2: the Sun, the Earth and L2; the telescope drifts off and a burn brings it back, twice.
  (s, film, k) => {
    sky();
    const y = MID, ex = W * 0.36, lx = W * 0.7;
    glow(-W * 0.1, y, W * 0.38, SUNC);
    ball(ex, y, 12 * d, EARTH);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.setLineDash([4 * d, 6 * d]); ctx.lineWidth = 1.5 * d; ctx.beginPath(); ctx.moveTo(W * 0.15, y); ctx.lineTo(W * 0.82, y); ctx.stroke(); ctx.restore();
    T(w.sun, W * 0.07, y + 34 * d, { size: 12, color: 'rgb(255,200,90)' });
    T(w.earth, ex, y + 28 * d, { size: 12, color: EARTH });
    T(w.l2, lx, y + 28 * d, { size: 12, color: CYAN });
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5 * d; const yy = y - 46 * d;
    ctx.beginPath(); ctx.moveTo(ex, yy); ctx.lineTo(lx, yy); ctx.stroke(); ctx.restore();
    T(w.km, (ex + lx) / 2, yy - 16 * d, { size: 12 });
    const c = (s % (film / 2)) / (film / 2);
    const drift = ease(clamp(c / 0.55)) * (1 - ease(clamp((c - 0.62) / 0.28)));
    const px = lx + drift * W * 0.09, py = y - 10 * d + drift * 40 * d;
    if (c > 0.55 && c < 0.7) { for (let i = 0; i < 5; i++) glow(px + (10 + i * 8) * d, py + (6 + i * 4) * d, (8 - i) * d, [255, 230, 190], Math.sin(((c - 0.55) / 0.15) * Math.PI)); T(w.burn, lx, y - 80 * d, { size: 12, color: GOLD }); }
    scopeMark(px, py, 14 * d);
    T(w.webb, W / 2, H * 0.6, { size: 13, back: true });
    T(w.roman, W / 2, H * 0.64, { size: 13, back: true });
  },
  // 3: a rocket and its load: mirror, instruments and fuel in a box of fixed size; fuel for 10 years.
  (s, film, k) => {
    sky();
    rocket(W * 0.18, H * 0.36, H * 0.3);
    const x = W * 0.32, len = W * 0.5, y = MID - 30 * d, h = 60 * d;
    const parts = [[w.mirror, 0.3, GOLD], [w.instr, 0.4, 'rgb(190,200,220)'], [w.fuel, 0.3, GREEN]];
    let at = x;
    parts.forEach(([name, f, col], i) => {
      bar(at, y, len, h, f * ease(clamp((k - i * 0.12) / 0.2)), col);
      T(name, at + (len * f) / 2, y + h / 2, { size: 11, color: '#0b0e16' });
      at += len * f;
    });
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3 * d; ctx.setLineDash([8 * d, 6 * d]); ctx.strokeRect(x, y - 8 * d, len, h + 16 * d); ctx.restore();
    T(w.load, x + len / 2, y - 26 * d, { size: 12, color: GOLD });
    if (k > 0.5) T(w.yrs10, x + len * 0.85, y + h + 32 * d, { size: 14, color: GREEN });
  },
  // 4: Webb's Ariane 5 on the pad.
  (s, film, k) => { photo(IMG.fuelAriane, { k, zoom: 0.1, ax: 0.4, ay: 0.3 }); shade(0.7, 0.4); T(w.ariane, W * 0.45, H * 0.66, { size: 12, back: true }); },
  // 5: Webb, drawn; the gauge fills from ten years past twenty.
  (s, film, k) => {
    sky();
    fit(IMG.fuelWebb, W * 0.12, H * 0.29, W * 0.66, H * 0.25);
    const x = W * 0.1, len = W * 0.7, y = H * 0.56, h = 22 * d;
    gauge(x, y, len, h, 0.4 + 0.5 * ease(clamp((k - 0.1) / 0.6)));
    ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * d; ctx.beginPath(); ctx.moveTo(x + len * 0.4, y - 8 * d); ctx.lineTo(x + len * 0.4, y + h + 8 * d); ctx.stroke(); ctx.restore();
    T(w.yrs10, x + len * 0.4, y + h + 24 * d, { size: 12 });
    if (k > 0.55) T(w.yrs20, x + len * 0.85, y - 22 * d, { size: 15, color: GREEN });
  },
  // 6: the weight planned for and the weight it was; the gap filled with fuel.
  (s, film, k) => {
    sky();
    const x = W * 0.1, len = W * 0.72, h = 54 * d, y1 = MID - 100 * d, y2 = MID + 30 * d, real = 8.056 / 9.8;
    bar(x, y1, len, h, ease(clamp(k / 0.2)), 'rgb(200,205,220)');
    bar(x, y2, len, h, real * ease(clamp((k - 0.25) / 0.2)), CYAN);
    const kf = ease(clamp((k - 0.6) / 0.2));
    if (kf > 0) bar(x + len * real, y2, len * (1 - real) * kf, h, 1, GREEN);
    T(w.plan, x, y1 - 20 * d, { size: 13, align: 'left' });
    if (k > 0.25) T(w.real, x, y2 - 20 * d, { size: 13, align: 'left', color: CYAN });
    if (kf > 0.5) T(w.fuel, x + len * (1 + real) / 2, y2 + h + 24 * d, { size: 13, color: GREEN });
  },
  // 7: 200 kg set aside for the first correction, 18 kg used.
  (s, film, k) => {
    sky();
    const x = W * 0.1, len = W * 0.72, h = 54 * d, y1 = MID - 100 * d, y2 = MID + 30 * d;
    bar(x, y1, len, h, ease(clamp(k / 0.2)), 'rgb(200,205,220)');
    bar(x, y2, len, h, (18 / 200) * ease(clamp((k - 0.4) / 0.15)), GREEN);
    T(w.kg200, x, y1 - 20 * d, { size: 13, align: 'left' });
    if (k > 0.4) T(w.kg18, x, y2 - 20 * d, { size: 13, align: 'left', color: GREEN });
  },
  // 8: Roman, drawn; the gauge past twenty-two years.
  (s, film, k) => {
    sky();
    const r = fit(IMG.fuelRoman, W * 0.05, H * 0.3, W * 0.78, H * 0.24, 1 + 0.06 * k);
    T(w.romanArt, W * 0.44, r.y - 18 * d, { size: 11, color: 'rgba(255,255,255,0.75)' });
    const x = W * 0.1, len = W * 0.7, y = H * 0.6, h = 22 * d;
    gauge(x, y, len, h, 0.4 + 0.5 * ease(clamp((k - 0.1) / 0.5)));
    if (k > 0.5) T(w.yrs22, x + len * 0.85, y - 22 * d, { size: 15, color: GREEN });
  },
];
