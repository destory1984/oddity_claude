// The Short 토성 고리는 상어보다 젊을까 (build/promo/ringsYoung-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Photos: NASA/JPL/Space Science Institute (Cassini)
// and NOAA/David Burdick (the shark), public domain; sources in THIRD-PARTY.md.
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, feather, IMG, lang, GOLD } = window.LIB;
const WORDS = {
  ko: { shark: '상어', sharkAge: '4억 년도 더 전', cassini: '카시니가 찍은 토성', saturn: '토성', ringsAge: '고리', yearsSaturn: '45억 년', yearsShark: '4억 년+', yearsRings: '1억 → 4억 년?', ago: '지금으로부터', clean: '아직 얼음이 대부분', rain: '고리 비' },
  en: { cassini: 'Saturn, taken by Cassini', saturn: 'Saturn', shark: 'Sharks', ringsAge: 'Rings', yearsSaturn: '4.5 billion yrs', yearsShark: '400 million+ yrs', yearsRings: '100 → 400 million?', ago: 'years ago' },
  ja: { cassini: 'カッシーニが撮った土星', saturn: '土星', shark: 'サメ', ringsAge: '輪', yearsSaturn: '45億年', yearsShark: '4億年以上', yearsRings: '1億 → 4億年？', ago: '今から' },
  zh: { cassini: '卡西尼拍下的土星', saturn: '土星', shark: '鲨鱼', ringsAge: '土星环', yearsSaturn: '45亿年', yearsShark: '4亿多年', yearsRings: '1亿 → 4亿年？', ago: '距今' },
};
const w = WORDS[lang] ?? WORDS.ko;
const MID = H * 0.5;

window.PARTS = [
  // 1. Cassini in Saturn's shadow, the rings lit from behind (2006): full screen.
  (s, film, k) => { sky(0.5); photo(IMG.saturnShadow, { k, zoom: 0.1, box: [0, H * 0.2, W, H * 0.62], ax: 0.5, ay: 0.5 }); feather(H * 0.2, H * 0.82); shade(0.5); },
  // 2. A shark (NOAA, off Guam).
  (s, film, k) => { photo(IMG.shark, { k, zoom: 0.1, ax: 0.35, ay: 0.5 }); shade(0.75, 0.4); },
  // 3. Saturn as Cassini saw it (2009, at equinox).
  (s, film, k) => {
    sky(0.8);
    const bw = W * 0.86, bh = bw * 465 / 960;
    photo(IMG.saturnEquinox, { k, zoom: 0.06, box: [W * 0.44 - bw / 2, MID - bh / 2, bw, bh] });
    text(w.cassini, W * 0.44, MID + bh / 2 + 26 * d, { size: 13, color: 'rgba(255,255,255,0.85)' });
  },
  // 4. The rings close up: still mostly clean ice.
  (s, film, k) => {
    sky(0.6); photo(IMG.ringClose, { k, zoom: 0.12, ax: 0.3, box: [0, H * 0.3, W, H * 0.7] }); feather(H * 0.3, H * 1.0); shade(0.65);
  },
  // 5. Ages side by side: Saturn 4.5 billion years, sharks 400 million+, the rings maybe 100 to 400 million.
  (s, film, k) => {
    sky(0.7);
    const x0 = 34 * d, x1 = W - 70 * d, full = x1 - x0;
    const rows = [[w.saturn, w.yearsSaturn, 4.5, 4.5, 'rgb(230,200,140)'], [w.shark, w.yearsShark, 0.42, 0.42, 'rgb(120,180,230)'], [w.ringsAge, w.yearsRings, 0.1, 0.4, GOLD]];
    rows.forEach(([name, years, lo, hi, col], i) => {
      const a = ease((k - i * 0.18) * 3);
      const y = MID - 110 * d + i * 110 * d;
      ctx.globalAlpha = a;
      text(name, x0, y - 32 * d, { size: 18, align: 'left' });
      text(years, x1, y - 32 * d, { size: 18, align: 'right', color: col });
      // Bars grow from "now" (right) back into the past (left).
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x0, y - 11 * d, full, 22 * d);
      const len = (v) => (full * v) / 4.5;
      ctx.fillStyle = col;
      ctx.fillRect(x1 - len(lo) * a, y - 11 * d, len(lo) * a, 22 * d);
      if (hi > lo) { ctx.globalAlpha = a * 0.45; ctx.fillRect(x1 - len(hi) * a, y - 11 * d, (len(hi) - len(lo)) * a, 22 * d); }
      ctx.globalAlpha = 1;
    });
    text(w.ago, x1, MID + 175 * d, { size: 13, align: 'right', color: 'rgba(255,255,255,0.6)' });
  },
  // 6. Still argued over: the rings in Saturn's shadow again, closer.
  (s, film, k) => { sky(0.5); photo(IMG.saturnShadow, { k, zoom: 0.15, box: [0, H * 0.2, W, H * 0.62], ax: 0.35, ay: 0.5 }); feather(H * 0.2, H * 0.82); shade(0.5); },
  // 7. Ring rain: bits of the rings falling into Saturn.
  (s, film, k) => {
    sky(0.7);
    const cx = W * 0.44, cy = MID, R = 95 * d;
    const ring = (front) => {
      ctx.save(); ctx.beginPath();
      if (front) ctx.rect(0, cy, W, H); else ctx.rect(0, 0, W, cy);
      ctx.clip();
      for (const [a, b, al] of [[1.55, 1.9, 0.75], [1.95, 2.25, 0.55]]) {
        ctx.strokeStyle = `rgba(230,210,170,${al})`; ctx.lineWidth = (b - a) * R;
        ctx.beginPath(); ctx.ellipse(cx, cy, ((a + b) / 2) * R, ((a + b) / 2) * R * 0.28, -0.12, 0, 7); ctx.stroke();
      }
      ctx.restore();
    };
    ring(false);
    const gr = ctx.createLinearGradient(0, cy - R, 0, cy + R);
    gr.addColorStop(0, 'rgb(235,210,160)'); gr.addColorStop(1, 'rgb(170,140,95)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ring(true);
    // Grains from the rings drifting down along curves into the planet, north and south.
    for (let i = 0; i < 46; i++) {
      const seed = (i * 0.6180339) % 1;
      const ph = (s * 0.35 + seed) % 1;
      const side = i % 2 ? 1 : -1;
      const sx = cx + (seed - 0.5) * 3.4 * R, sy = cy + (seed - 0.5) * 0.3 * R;
      const tx = cx + (seed - 0.5) * 0.9 * R, ty = cy + side * R * 0.75;
      const x = sx + (tx - sx) * ph, y = sy + (ty - sy) * ph - side * Math.sin(ph * Math.PI) * 0.25 * R;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.95;
      ctx.fillStyle = 'rgb(200,230,255)'; ctx.beginPath(); ctx.arc(x, y, 2.6 * d, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  // 8. Back to the rings in Saturn's shadow.
  (s, film, k) => { sky(0.5); photo(IMG.saturnShadow, { k: 1 - k, zoom: 0.1, box: [0, H * 0.2, W, H * 0.62], ax: 0.5, ay: 0.5 }); feather(H * 0.2, H * 0.82); shade(0.5); },
];
