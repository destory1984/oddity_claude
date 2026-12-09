// The Short 달과 해, 너무 딱 맞는 개기일식 (build/promo/eclipseLuck-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Photos: NASA/Aubrey Gemignani (CC BY 2.0), the
// Moon by Gregory H. Revera (CC BY-SA 3.0), the annular eclipse by Michael Arrighi (CC BY 2.0);
// sources in THIRD-PARTY.md.
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, feather, IMG, lang, GOLD } = window.LIB;
const WORDS = {
  ko: { sun: '해', moon: '달', earth: '지구', wide: '지름 약 400배', far: '거리 약 400배', same: '하늘에서는 거의 같은 크기', moonPhoto: '달', annular: '금환일식', farMoon: '달이 멀 때', perYear: '해마다 약 3.8cm', future: '6억 년쯤 뒤', noTotal: '다 가리지 못한다' },
  en: { sun: 'Sun', moon: 'Moon', earth: 'Earth', wide: 'about 400× the size', far: 'about 400× farther', same: 'about the same size in the sky', annular: 'ring of fire', farMoon: 'Moon farther away', perYear: 'about 3.8 cm a year', noTotal: "can't cover it all" },
  ja: { sun: '太陽', moon: '月', earth: '地球', wide: '直径 約400倍', far: '距離 約400倍', same: '空ではほぼ同じ大きさ', annular: '金環日食', farMoon: '月が遠いとき', perYear: '毎年 約3.8センチ', noTotal: '隠しきれない' },
  zh: { sun: '太阳', moon: '月亮', earth: '地球', wide: '直径约400倍', far: '距离约400倍', same: '在天上几乎一样大', annular: '日环食', farMoon: '月亮远的时候', perYear: '每年约3.8厘米', noTotal: '遮不住整个太阳' },
};
const w = WORDS[lang] ?? WORDS.ko;
const MID = H * 0.5;
const SUN = 'rgb(255,214,120)';

function disc(x, y, r, color, glow = 0) {
  if (glow) {
    const gr = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * (1 + glow));
    gr.addColorStop(0, 'rgba(255,230,170,0.55)'); gr.addColorStop(1, 'rgba(255,230,170,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r * (1 + glow), 0, 7); ctx.fill();
  }
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
// The Moon as a grey disc with a few seas.
function moonDisc(x, y, r) {
  disc(x, y, r, 'rgb(200,200,195)');
  ctx.fillStyle = 'rgba(120,120,118,0.6)';
  for (const [a, b, c] of [[-0.3, -0.25, 0.28], [0.2, -0.1, 0.22], [0.05, 0.3, 0.18], [-0.35, 0.2, 0.14]]) { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, c * r, 0, 7); ctx.fill(); }
}

window.PARTS = [
  // 1. The 2017 total eclipse over Oregon (NASA/Aubrey Gemignani), across the frame (its bright corona
  // kept below the captions).
  (s, film, k) => { sky(0.5); photo(IMG.corona, { k, zoom: 0.1, box: [-W * 0.3, H * 0.15, W * 1.6, H * 0.75] }); feather(H * 0.15, H * 0.9); shade(0.5); },
  // 2. The Sun about 400 times wider than the Moon, and about 400 times farther.
  (s, film, k) => {
    sky(0.7);
    const a = ease(k * 2.5), b = ease((k - 0.45) * 2.5);
    // Sizes: the Sun as a big arc entering from the right, the Moon a dot.
    const sy = MID - 70 * d;
    ctx.save(); ctx.beginPath(); ctx.rect(0, H * 0.3, W * 0.85, MID - H * 0.3 + 30 * d); ctx.clip();
    disc(W * 0.85 + 70 * d, sy, 170 * d, SUN, 0.06);
    ctx.restore();
    moonDisc(W * 0.12, sy, 3 * d);
    text(w.moon, W * 0.12, sy - 26 * d, { size: 14 });
    text(w.sun, W * 0.74, sy, { size: 16, color: '#3a2a00' });
    ctx.globalAlpha = a; text(w.wide, W * 0.36, sy, { size: 18, color: GOLD, back: true }); ctx.globalAlpha = 1;
    // Distances: Earth, the Moon close by, the Sun far off.
    const y = MID + 130 * d, x0 = W * 0.08, x1 = W * 0.8;
    ctx.globalAlpha = b;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3 * d; ctx.setLineDash([6 * d, 6 * d]);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
    disc(x0, y, 7 * d, 'rgb(90,150,255)'); text(w.earth, x0, y + 26 * d, { size: 12 });
    moonDisc(x0 + 14 * d, y, 3 * d); text(w.moon, x0 + 22 * d, y - 22 * d, { size: 12 });
    disc(x1, y, 9 * d, SUN); text(w.sun, x1, y + 26 * d, { size: 12 });
    text(w.far, (x0 + x1) / 2, y - 40 * d, { size: 18, color: GOLD, back: true });
    ctx.globalAlpha = 1;
  },
  // 3. In the sky the two look the same size: the Moon slides over the Sun.
  (s, film, k) => {
    sky(0.7);
    const r = 85 * d, cx = W * 0.44, cy = MID;
    const m = ease(k * 1.4);
    const cover = 1 - clamp(Math.abs(m - 1) * 4);
    if (cover > 0.9) {
      const gr = ctx.createRadialGradient(cx, cy, r, cx, cy, r * 2.2);
      gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.2, 'rgba(220,230,255,0.35)'); gr.addColorStop(1, 'rgba(200,210,255,0)');
      ctx.globalAlpha = (cover - 0.9) * 10; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, r * 2.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    disc(cx, cy, r, SUN, 0.15 * (1 - cover));
    disc(cx - 2.6 * r * (1 - m), cy - 0.3 * r * (1 - m), r * 1.005, '#05060a');
    text(w.same, cx, cy + r + 50 * d, { size: 16, color: '#fff' });
  },
  // 4. The Moon (Gregory H. Revera), not made but there by chance.
  (s, film, k) => {
    sky(0.8);
    const r = 125 * d;
    ctx.save(); ctx.beginPath(); ctx.arc(W * 0.44, MID, r, 0, 7); ctx.clip();
    photo(IMG.moon, { k, zoom: 0.05, box: [W * 0.44 - r, MID - r, 2 * r, 2 * r] });
    ctx.restore();
  },
  // 5. The Moon far away: a ring of the Sun left round it (2012).
  (s, film, k) => {
    sky(0.5);
    const S = 300 * d;
    photo(IMG.annular, { k, zoom: 0.12, box: [W * 0.44 - S / 2, MID - S / 2, S, S] });
    text(w.farMoon, W * 0.44, MID + S / 2 + 26 * d, { size: 15 });
    text(w.annular, W * 0.44, MID + S / 2 + 54 * d, { size: 18, color: GOLD });
  },
  // 6. The Moon drawing away, about 3.8 cm a year.
  (s, film, k) => {
    sky(0.7);
    const ex = W * 0.14, y = MID;
    disc(ex, y, 34 * d, 'rgb(70,130,230)');
    text(w.earth, ex, y + 54 * d, { size: 13 });
    const mx = W * 0.46 + W * 0.22 * ease(k);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2 * d; ctx.setLineDash([6 * d, 6 * d]);
    ctx.beginPath(); ctx.moveTo(ex + 40 * d, y); ctx.lineTo(mx - 16 * d, y); ctx.stroke(); ctx.setLineDash([]);
    moonDisc(mx, y, 11 * d);
    text(w.moon, mx, y + 30 * d, { size: 13 });
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(mx + 26 * d, y); ctx.lineTo(mx + 16 * d, y - 7 * d); ctx.lineTo(mx + 16 * d, y + 7 * d); ctx.fill();
    text(w.perYear, W * 0.42, y - 60 * d, { size: 18, color: GOLD, back: true });
  },
  // 7. Far in the future the Moon looks smaller: it can no longer cover the whole Sun.
  (s, film, k) => {
    sky(0.7);
    const r = 85 * d, cx = W * 0.44, cy = MID;
    const shrink = 1 - 0.18 * ease(k * 1.5);
    disc(cx, cy, r, SUN, 0.12);
    disc(cx, cy, r * shrink, '#05060a');
    text(w.noTotal, cx, cy + r + 46 * d, { size: 16 });
  },
  // 8. Back to 2017's eclipse.
  (s, film, k) => { sky(0.5); photo(IMG.corona, { k: 1 - k, zoom: 0.1, box: [-W * 0.3, H * 0.15, W * 1.6, H * 0.75] }); feather(H * 0.15, H * 0.9); shade(0.5); },
];
