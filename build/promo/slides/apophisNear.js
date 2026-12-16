// The Short 방송 위성보다 가까이 오는 소행성 (build/promo/apophisNear-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real photos (sources in THIRD-PARTY.md and
// assets/promo/apophisNear-img/SOURCES.md), copied to assets/promo/shortPhotos/:
// - apoRadar: Goldstone - Green Bank radar images of Apophis, 8-10 March 2021 (PIA24168, labels cropped),
//   NASA/JPL-Caltech and NSF/AUI/GBO.
// - apoEarth: DSCOVR EPIC full disc (NASA); apoSat: Intelsat VI drifting off the shuttle, STS-49 (NASA).
// - apoNight: the western Mediterranean at night from the ISS, iss072e000922 (NASA).
// - apoApex: OSIRIS-APEX beside Apophis, a frame of NASA Goddard SVS 20414 (an animation).
// - apoApep: the cat of Ra cutting the serpent Apep, Deir el-Medina tomb wall, Mig Gilbert (CC BY-SA 2.0).
// Parts 2 and 3 draw the pass to scale: Earth's radius 6,371 km, the geostationary ring 42,164 km
// from Earth's centre, Apophis's path about 38,000 km from it (32,000 km above the ground).
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,225,255)';
const WORDS = {
  ko: { radar: '사진: NASA/JPL-Caltech, NSF/AUI/GBO (레이더, 2021)', nasa: '사진: NASA', anim: '그림: NASA Goddard',
    apep: '사진: Mig Gilbert (CC BY-SA 2.0)', apo: '아포피스', apoBig: '아포피스 (지름 300m 넘음)', geo: '방송 위성 (3만 6천 km)',
    gap: '3만 2천 km', earth: '지구', night: '그 시각 밤인 유럽 · 아프리카', name: '아포피스: 이집트 신화 속 혼돈의 신',
    apex: 'NASA 탐사선 OSIRIS-APEX', cat: '태양신 라의 고양이', snake: '혼돈의 뱀 아펩 (아포피스)', scale: '거리는 실제 비율' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const CX = W * 0.46;
const credit = (s, y = H * 0.685) => T(s, CX, y, { size: 7.5, color: 'rgba(255,255,255,0.75)', back: true });
const black = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
const fade = (k, t, span = 0.08) => ease(clamp((k - t) / span));
const alpha = (a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; fn(); ctx.restore(); };

// A photo drawn so that its point (px, py) sits at the canvas point (cx, cy), scale sc; returns a mapper.
function at(im, px, py, cx, cy, sc) {
  ctx.drawImage(im, cx - px * sc, cy - py * sc, im.naturalWidth * sc, im.naturalHeight * sc);
  return ([x, y]) => [cx + (x - px) * sc, cy + (y - py) * sc];
}
function pointer(label, [x, y], [lx, ly], a = 1, color = '#fff', align = 'center') {
  alpha(a, () => {
    ctx.strokeStyle = color; ctx.lineWidth = 2 * d;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 3.5 * d, 0, 7); ctx.fill();
    T(label, lx, ly - 4 * d, { size: 10, color, back: true, align });
  });
}
function ring(x, y, r, color, a = 1) {
  alpha(a, () => {
    ctx.strokeStyle = color; ctx.lineWidth = 3 * d; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  });
}

// Radar blobs in apoRadar (2400 x 871): 8, 9 and 10 March 2021.
const BLOBS = [[380, 372], [1176, 360], [1992, 364]];

// Parts 2 and 3: Earth, the geostationary ring and Apophis's path, to scale.
const E = { x: W * 0.5, y: H * 0.47, r: W * 0.048 }; // Earth's centre and radius on screen
const GEO = E.r * (42164 / 6371), PASS = E.r * (38000 / 6371);
const PATH_Y = E.y + PASS; // the path runs left to right, below Earth
// Earth in apoEarth: disc centre (1035, 1019), radius 818 px.
function earthScene(k, move) {
  sky(0.8);
  ctx.save(); ctx.beginPath(); ctx.arc(E.x, E.y, E.r, 0, 7); ctx.clip();
  at(IMG.apoEarth, 1035, 1019, E.x, E.y, E.r / 818); ctx.restore();
  // The geostationary ring: dashed, with a few satellites going round.
  ctx.save(); ctx.strokeStyle = 'rgba(140,225,255,0.7)'; ctx.lineWidth = 2.5 * d; ctx.setLineDash([5 * d, 5 * d]);
  ctx.beginPath(); ctx.arc(E.x, E.y, GEO, 0, 7); ctx.stroke(); ctx.restore();
  for (let i = 0; i < 6; i++) {
    const t = i / 6 * Math.PI * 2 + k * 0.4;
    ctx.fillStyle = CYAN; ctx.beginPath(); ctx.arc(E.x + GEO * Math.cos(t), E.y + GEO * Math.sin(t), 2.6 * d, 0, 7); ctx.fill();
  }
  T(w.geo, E.x, E.y - GEO + 26 * d, { size: 10, color: CYAN, back: true });
  // Apophis: from the left edge to past Earth (move 0 → 1 over both parts).
  const x0 = -W * 0.1, x1 = W * 1.1, ax = x0 + (x1 - x0) * move;
  const tail = ctx.createLinearGradient(ax - W * 0.5, 0, ax, 0);
  tail.addColorStop(0, 'rgba(255,214,120,0)'); tail.addColorStop(1, 'rgba(255,214,120,0.8)');
  ctx.strokeStyle = tail; ctx.lineWidth = 2.5 * d; ctx.beginPath(); ctx.moveTo(ax - W * 0.5, PATH_Y); ctx.lineTo(ax, PATH_Y); ctx.stroke();
  ctx.fillStyle = 'rgb(235,225,205)'; ctx.beginPath(); ctx.arc(ax, PATH_Y, 6 * d, 0, 7); ctx.fill();
  T(w.apoBig, clamp(ax, W * 0.3, W * 0.7), PATH_Y - 18 * d, { size: 10, color: GOLD, back: true });
  // The gap from the ground to the path, when Apophis is near Earth.
  const g = clamp(1 - Math.abs(ax - E.x) / (W * 0.45));
  alpha(g, () => {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2 * d; ctx.setLineDash([4 * d, 4 * d]);
    ctx.beginPath(); ctx.moveTo(E.x, E.y + E.r); ctx.lineTo(E.x, PATH_Y); ctx.stroke(); ctx.setLineDash([]);
    T(w.gap, E.x + 8 * d, E.y + E.r + (PATH_Y - E.y - E.r) * 0.4, { size: 10, color: GOLD, back: true, align: 'left' });
  });
  T(w.earth, E.x - E.r - 6 * d, E.y, { size: 9, back: true, align: 'right' });
}

window.PARTS = [
  // 1: the radar picture, full height, closing in on the middle blob; then all three are circled.
  (s, film, k) => {
    black();
    const im = IMG.apoRadar, sc = (W / 1000) * (1 + 0.25 * ease(k));
    const m = at(im, BLOBS[1][0], BLOBS[1][1], W * 0.5, H * 0.47, sc);
    const a = fade(k, 0.45, 0.1);
    for (const b of BLOBS) { const [x, y] = m(b); ring(x, y, 34 * d, GOLD, a); }
    const [bx, by] = m(BLOBS[1]);
    alpha(a, () => T(w.apo, bx, by + 48 * d, { size: 11, color: GOLD, back: true }));
    shade(0.8);
    credit(w.radar);
  },
  // 2: Earth and the geostationary ring, Apophis coming in from the left; Intelsat VI in a corner.
  (s, film, k) => {
    earthScene(k, 0.12 + 0.2 * ease(k));
    alpha(fade(k, 0.3, 0.12), () => {
      const r = W * 0.075, x = E.x + GEO * 0.82, y = E.y - GEO * 0.57;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
      at(IMG.apoSat, 1200, 1100, x, y, (r * 2.6) / 2400); ctx.restore();
      ring(x, y, r, CYAN);
    });
    shade(0.7);
    credit(`${w.scale} · ${w.nasa}`);
  },
  // 3: the same scene; Apophis sweeps past, inside the ring.
  (s, film, k) => {
    earthScene(k, 0.32 + 0.6 * ease(k));
    shade(0.7);
    credit(`${w.scale} · ${w.nasa}`);
  },
  // 4: the Mediterranean at night from the ISS; the name's meaning in small words.
  (s, film, k) => {
    black();
    photo(IMG.apoNight, { k, zoom: 0.1, ax: 0.45, ay: 0.55 });
    shade(0.75);
    T(w.night, CX, H * 0.6, { size: 10, color: GOLD, back: true });
    alpha(fade(k, 0.35, 0.1), () => T(w.name, CX, H * 0.645, { size: 9, back: true }));
    credit(w.nasa);
  },
  // 5: OSIRIS-APEX beside Apophis (NASA's animation).
  (s, film, k) => {
    black();
    photo(IMG.apoApex, { k, zoom: 0.1, ax: 0.32, box: [0, H * 0.29, W, H * 0.38] });
    shade(0.7);
    const im = IMG.apoApex, sc = Math.max(W / im.naturalWidth, (H * 0.38) / im.naturalHeight) * (1 + 0.1 * k);
    const ox = (W - im.naturalWidth * sc) * 0.32, oy = H * 0.29 + (H * 0.38 - im.naturalHeight * sc) * 0.5;
    pointer(w.apex, [ox + 520 * sc, oy + 670 * sc], [W * 0.3, H * 0.33], fade(k, 0.2), CYAN, 'left');
    credit(w.anim);
  },
  // 6: the joke: the tomb wall, the cat of Ra and the serpent Apep; fades to black (slides.cjs).
  (s, film, k) => {
    black();
    photo(IMG.apoApep, { k, zoom: 0.06, ax: 0.55, ay: 0.5 });
    shade(0.8);
    // (The gold caption sat on the yellow wall unread: a dark band under the caption at the top.)
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.36);
    g.addColorStop(0, 'rgba(0,0,0,0.82)'); g.addColorStop(0.7, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.36);
    credit(w.apep);
  },
];
