// Why do stars twinkle? (the user, 2026-12-08: "이거 만들자", "검수 끝나면 바로 만들어"; the
// captions checked three times by GPT, assets/codex/twinkle/check1-answer.md → check3-answer.md).
// Real photos wherever there is one (Wikimedia Commons): a starry night over the Earth's limb from
// the space station (NASA, Expedition 47, 2016, public domain); Hubble let go from Discovery's arm
// (NASA, STS-31, 1990, public domain); the VLT's four lasers (ESO/Gregory Lambert, CC BY 4.0); a
// laser under the Milky Way (ESO/A. Ghizzi Panizza, CC BY 4.0); Neptune with and without adaptive
// optics (ESO/P. Weilbacher (AIP), CC BY 4.0); a road mirage (1Matvey, CC BY-SA 3.0). Drawn
// diagrams for the light's path, the mixing air, a star against a planet and the long slant path.
//   sky:     a star twinkles; its light leaves it steadily; the air between is what does it.
//   air:     warm and cold air mixing; light bent a little at each; at many heights; the flicker.
//   where:   a point against a disc; low stars; high winds.
//   beyond:  above the air no twinkle; Hubble; the laser star and the bending mirror; tonight.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  sky: [0, 27],
  air: [27, 63],
  where: [63, 99],
  beyond: [99, 144],
};
export const END = 144;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [6.61, 9],
  [15.59, 18],
  [22.46, 27],
  [30.54, 36],
  [40.72, 45],
  [49.82, 54],
  [58.68, 63],
  [66.85, 72],
  [77.49, 81],
  [85.61, 90],
  [92.86, 99],
  [99.36, 108],
  [107.95, 117],
  [118.06, 126],
  [126.17, 135],
  [137.01, END],
];
export const COURSE_END = KNOTS.at(-1)[0];
function stageTime(t) {
  if (t <= 0) return t;
  for (let i = 1; i < KNOTS.length; i++) {
    const [c0, s0] = KNOTS[i - 1], [c1, s1] = KNOTS[i];
    if (t <= c1) return s0 + ((t - c0) * (s1 - s0)) / (c1 - c0);
  }
  return END + (t - COURSE_END);
}
// Each of 하린's 16 lines has its own 9 stage seconds: line n starts at L[n].
const L = Array.from({ length: 17 }, (_, i) => (i - 1) * 9);

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], BLUE = [120, 180, 255], WHITE = [245, 245, 250], CYAN = [140, 230, 255], WARM = [255, 150, 90], COLD = [100, 160, 255], GREEN = [150, 235, 160];
// A star's flicker, 0 → 1, quick and uneven (three sines at odd rates); ph sets it apart.
const flick = (T, ph) => 0.5 + 0.5 * (0.5 * Math.sin(T * 13.1 + ph) + 0.3 * Math.sin(T * 23.7 + ph * 2.1) + 0.2 * Math.sin(T * 41.3 + ph * 3.7));
// The colours a twinkling star flashes for a moment.
const FLASH = [[255, 120, 120], [140, 190, 255], [170, 255, 190], [255, 255, 255]];

export function createTwinkleStage(canvas, { maxDpr = 2, haze = false } = {}) {
  // haze: line 5 shows heat haze over embers (the Short twinkleAir) in place of the road mirage.
  const ctx = canvas.getContext('2d');
  const base = import.meta.env?.BASE_URL ?? './';
  let dpr = 1;
  function resize() {
    dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    canvas.width = Math.round((canvas.clientWidth || innerWidth) * dpr);
    canvas.height = Math.round((canvas.clientHeight || innerHeight) * dpr);
  }
  resize();

  const art = {};
  const SRC = {
    iss: 'assets/twinkle/issStars.webp', hubble: 'assets/twinkle/hubble.webp', laser4: 'assets/twinkle/laser4.webp',
    laserMilky: 'assets/twinkle/laserMilky.webp', mirage: 'assets/twinkle/mirage.webp', haze: 'assets/twinkle/haze.webp',
    nepOn: 'assets/twinkle/neptuneOn.webp', nepOff: 'assets/twinkle/neptuneOff.webp',
  };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 47;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // Faint background stars (x, y, size, phase) and the few bright ones that twinkle hard.
  const stars = Array.from({ length: 200 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0, rnd() * 6]);
  const bright = Array.from({ length: 9 }, () => [0.08 + rnd() * 0.84, 0.12 + rnd() * 0.4, 1.4 + rnd() * 1.4, rnd() * 6]);
  // Warm and cold parcels of air (x, y, size, warm?, drift phase).
  const blobs = Array.from({ length: 22 }, (_, i) => [rnd(), rnd(), 0.07 + rnd() * 0.08, i % 2, rnd() * 6]);
  // The points across a planet's little disc (u, v inside the unit circle, phase).
  const disc = [];
  while (disc.length < 48) { const u = rnd() * 2 - 1, v = rnd() * 2 - 1; if (u * u + v * v <= 1) disc.push([u, v, rnd() * 6]); }
  // Wind streaks high up (row, phase, length).
  const wind = Array.from({ length: 26 }, () => [rnd(), rnd(), 0.08 + rnd() * 0.14]);

  const names = document.createElement('div');
  names.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;font:600 13px system-ui,sans-serif;color:#e8ecf4;text-shadow:0 1px 4px #000, 0 0 10px rgba(0,0,0,0.8)';
  canvas.after(names);
  const pool = [];
  const used = new Set();
  function label(i, text, x, y, color = '#e8ecf4', size = 13, align = 'center', pill = false) {
    let el = pool[i];
    if (!el) {
      el = document.createElement('div');
      el.style.cssText = 'position:absolute;white-space:nowrap';
      names.append(el);
      pool[i] = el;
    }
    if (el.textContent !== text) el.textContent = text;
    el.style.left = `${x / dpr}px`;
    el.style.top = `${y / dpr}px`;
    el.style.color = color;
    el.style.fontSize = `${size}px`;
    el.style.transform = align === 'center' ? 'translate(-50%, -50%)' : align === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)';
    el.style.background = pill ? 'rgba(4, 8, 16, 0.62)' : 'none';
    el.style.padding = pill ? '3px 10px' : '0';
    el.style.borderRadius = pill ? '999px' : '0';
    el.style.opacity = '1';
    used.add(i);
  }
  const WORDS = {
    twinkle: '반짝반짝', why: '왜 반짝일까?',
    star: '별', steady: '별빛은 대체로 꾸준하다', brightness: '밝기',
    air: '지구의 공기', eye: '우리 눈', notStar: '반짝임은 여기서 생긴다',
    warm: '따뜻한 공기', cold: '찬 공기', mixing: '쉬지 않고 뒤섞인다',
    bent: '지날 때마다 조금씩 꺾인다', mirage: '뜨거운 도로 위의 아지랑이', same: '비슷한 일',
    ground: '땅 가까이', jet: '하늘 높이 · 10km쯤', many: '높이마다 흔들리는 공기',
    flicker: '밝아졌다 어두워졌다', colors: '색도 잠깐씩 바뀐다',
    point: '너무 멀어 한 점', shows: '조금만 흔들려도 티가 난다',
    starPoint: '별 · 한 점', planetDisc: '행성 · 작은 원반', fill: '흔들림이 서로를 메운다',
    overhead: '머리 위: 짧은 길', horizon: '지평선 쪽: 길고 비스듬한 길', more: '더 반짝인다',
    highWind: '하늘 높이 부는 센 바람',
    iss: '우주정거장에서 본 별밤 · 2016년', noTwinkle: '공기가 만드는 반짝임이 없다',
    hubble: '허블 우주망원경 · 1990년 4월 우주로', aboveAir: '공기 위에서 보려고',
    laser: '칠레의 큰 망원경이 쏜 레이저 · ESO', fakeStar: '90km쯤 높이에 가짜 별',
    before: '바로잡기 전', after: '바로잡은 뒤', neptune: '해왕성 · ESO 망원경', perSecond: '1초에 1,000번쯤 재어 거울을 바꾼다',
    madeByAir: '반짝임은 공기가 만든다',
  };

  function night(W, H, T, glowTop = '#060a18', glowLow = '#14213d') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, glowTop); g.addColorStop(0.7, '#0b1224'); g.addColorStop(1, glowLow);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.25 + 0.3 * flick(T * 0.3, ph)})`;
      ctx.beginPath(); ctx.arc(x * W, y * H * 0.8, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  function space(W, H, T) {
    ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = 'rgba(235, 240, 255, 0.45)';
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Dark hills along the bottom of a night sky.
  function hills(W, H) {
    ctx.fillStyle = '#03050a';
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let i = 0; i <= 24; i++) { const x = (i / 24) * W; ctx.lineTo(x, H * 0.86 - Math.sin(i * 0.9) * H * 0.025 - Math.sin(i * 0.37 + 1) * H * 0.03); }
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }
  // A star: a dot with a glow and, when bright, four short spikes. k: brightness 0 → 1.
  function starDot(x, y, r, k, col = WHITE) {
    if (k <= 0) return;
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
    g.addColorStop(0, rgba(col, 0.9 * k)); g.addColorStop(0.25, rgba(col, 0.35 * k)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba(col, 0.6 * k); ctx.lineWidth = Math.max(1, r * 0.35);
    const s = r * 5 * k;
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r * (0.6 + 0.4 * k), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // A twinkling star: brightness from flick, now and then a colour flash.
  function twinkler(x, y, r, T, ph, amt = 1) {
    const f = flick(T, ph);
    const k = 1 - amt * 0.75 * (1 - f);
    const c = Math.floor((T * 6 + ph * 3) % FLASH.length);
    const col = amt > 0.5 && f > 0.82 ? FLASH[c] : WHITE;
    starDot(x, y, r, k, col);
  }
  function photo(name, T, from, { fx = 0.5, fy = 0.5, py = 0.5, z0 = 1, z1 = 1.05, len = 9, dim = 0 } = {}) {
    const im = art[name];
    const W = canvas.width, H = canvas.height;
    if (!im) { space(W, H, T); return null; }
    const z = z0 + (z1 - z0) * smooth(from, from + len, T);
    const cover = Math.max(W / im.width, H / im.height);
    const s = Math.max(cover * z, (py * H) / (fy * im.height), ((1 - py) * H) / ((1 - fy) * im.height));
    const w = im.width * s, h = im.height * s;
    const x = Math.min(0, Math.max(W - w, W / 2 - fx * w)), y = Math.min(0, Math.max(H - h, py * H - fy * h));
    ctx.drawImage(im, x, y, w, h);
    const g = ctx.createLinearGradient(0, H * 0.55, 0, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, 0.75)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (dim > 0) { ctx.fillStyle = `rgba(3, 4, 8, ${dim})`; ctx.fillRect(0, 0, W, H); }
    return (u, v) => [x + u * w, y + v * h];
  }
  function ring(x, y, r, col, a, dash = null) {
    if (a <= 0) return;
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 2.2 * dpr;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'; ctx.shadowBlur = 4 * dpr;
    if (dash) ctx.setLineDash(dash.map((d) => d * dpr));
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Warm and cold air parcels drifting inside the box (x0, y0, w, h).
  function airBox(x0, y0, w, h, T, a, speed = 1) {
    if (a <= 0) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    for (const [bx, by, r, warm, ph] of blobs) {
      const x = x0 + (((bx + T * 0.025 * speed * (warm ? 1 : -0.7)) % 1 + 1) % 1) * w;
      const y = y0 + (by + 0.08 * Math.sin(T * 0.6 * speed + ph)) * h;
      const R = r * Math.min(w, h * 2) * 1.2;
      const g = ctx.createRadialGradient(x, y, 0, x, y, R);
      const col = warm ? WARM : COLD;
      g.addColorStop(0, rgba(col, 0.32 * a)); g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // A ray of light from (x, y0) down to y1, straight above yBend, then wandering by up to amp,
  // the wander changing with T.
  function ray(x, y0, y1, yBend, amp, T, a, col = GOLD, width = 2.4) {
    if (a <= 0) return [x, y1];
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = width * dpr; ctx.lineCap = 'round';
    ctx.shadowColor = rgba(col, 0.8); ctx.shadowBlur = 8 * dpr;
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, yBend);
    let px = x;
    const n = 12;
    for (let i = 1; i <= n; i++) {
      const y = yBend + ((y1 - yBend) * i) / n;
      px += amp * (Math.sin(T * 1.7 + i * 1.9) * 0.6 + Math.sin(T * 2.9 + i * 3.1) * 0.4) / n * 2.2;
      ctx.lineTo(px, y);
    }
    ctx.stroke();
    ctx.restore();
    return [px, y1];
  }
  function eye(x, y, r, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 2 * dpr; ctx.fillStyle = '#e8ecf4';
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y - r * 0.9, x + r, y); ctx.quadraticCurveTo(x, y + r * 0.9, x - r, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function update(T, words) {
    T = stageTime(T);
    const w = { ...WORDS, ...(words ?? {}) };
    used.clear();
    const W = canvas.width, H = canvas.height, S = Math.min(W, H * 0.62);
    const TOP = topLine(W, H, dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    let fade = smooth(-2, -1.2, T) * (1 - smooth(END - 1.5, END, T));
    // (A short dip to black between lines that change the picture.)
    for (const n of [2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]) { const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    // (Names stand above the caption box, which starts at 76% of the height.)
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(16, Math.floor(T / 9) + 1));
    const from = L[line];

    if (line === 1 || line === 16) {
      // 1 and 16: a night sky over dark hills, a few bright stars twinkling hard.
      night(W, H, T);
      for (const [x, y, r, ph] of bright) twinkler(x * W, Math.max(TOP + 20 * dpr, y * H), r * dpr * 1.6, T, ph);
      hills(W, H);
      if (line === 1) {
        if (T > 1) label(1, w.twinkle, W / 2, low, rgba(GOLD, 1), 16, 'center', true);
        if (T > 4.5) label(2, w.why, W / 2, low + step, '#ffffff', 15, 'center', true);
      } else if (T > from + 3) label(3, w.madeByAir, W / 2, low, rgba(GOLD, 1), 16, 'center', true);
    } else if (line === 2) {
      // 2: out in space a star sends out its light: rings spread evenly; a flat brightness line.
      space(W, H, T);
      const sx = W * 0.2, sy = Math.max(TOP + S * 0.25, H * 0.3);
      for (let i = 0; i < 6; i++) {
        const k = ((T - from) * 0.25 + i / 6) % 1;
        ring(sx, sy, S * 0.06 + k * W * 0.9, GOLD, 0.45 * (1 - k));
      }
      starDot(sx, sy, 5 * dpr, 1, [255, 240, 200]);
      label(4, w.star, sx, sy + S * 0.09, rgba(GOLD, 1), 13);
      // The brightness over time: a level line, drawn as time goes.
      const gx = W * 0.12, gw = W * 0.76, gy = Math.max(sy + S * 0.3, H * 0.48), k = smooth(from + 2, from + 6, T);
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1 * dpr;
      ctx.beginPath(); ctx.moveTo(gx, gy + 20 * dpr); ctx.lineTo(gx + gw, gy + 20 * dpr); ctx.stroke();
      ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2.4 * dpr;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw * k, gy); ctx.stroke(); ctx.restore();
      if (k > 0) label(5, w.brightness, gx, gy - 14 * dpr, '#ffffff', 12, 'left');
      if (T > from + 5) label(6, w.steady, W / 2, low + step * 0.5, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 3) {
      // 3: from the star down to an eye: straight across space, wandering only in the air.
      space(W, H, T);
      const x = W / 2, sy = Math.max(TOP + 24 * dpr, H * 0.1), a0 = H * 0.38, a1 = H * 0.66;
      const ka = smooth(from + 1.5, from + 2.5, T);
      ctx.fillStyle = rgba(BLUE, 0.16 * ka); ctx.fillRect(0, a0, W, a1 - a0);
      airBox(0, a0, W, a1 - a0, T, ka);
      const k = smooth(from + 0.3, from + 2, T);
      ray(x, sy, sy + (a1 + 10 * dpr - sy) * k, Math.min(a0, sy + (a1 - sy) * k), S * 0.12 * ka, T, 1);
      starDot(x, sy, 4 * dpr, 1);
      label(7, w.star, x + 18 * dpr, sy, rgba(GOLD, 1), 13, 'left');
      eye(x, a1 + 26 * dpr, 16 * dpr, k);
      if (k > 0.9) label(8, w.eye, x + 26 * dpr, a1 + 26 * dpr, '#ffffff', 12, 'left');
      if (ka > 0.3) label(9, w.air, W * 0.06, a0 + 16 * dpr, rgba(CYAN, 1), 13, 'left', true);
      if (T > from + 4) label(10, w.notStar, W / 2, (a0 + a1) / 2, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: warm and cold air drifting through each other.
      night(W, H, T, '#05070f', '#0c1426');
      const y0 = Math.max(TOP + 20 * dpr, H * 0.1), y1 = H * 0.7;
      airBox(0, y0, W, y1 - y0, T, smooth(from, from + 1.2, T) * 1.6, 2.5);
      if (T > from + 1) label(11, w.warm, W * 0.28, y0 + (y1 - y0) * 0.3, rgba(WARM, 1), 14, 'center', true);
      if (T > from + 2) label(12, w.cold, W * 0.7, y0 + (y1 - y0) * 0.55, rgba(COLD, 1), 14, 'center', true);
      if (T > from + 4) label(13, w.mixing, W / 2, low + step * 0.6, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 5) {
      // 5: a ray bent at each parcel (first part), then the road mirage.
      const kp = smooth(from + 4.4, from + 5.2, T), base = ctx.globalAlpha;
      if (kp < 1) {
        ctx.globalAlpha = base * (1 - kp);
        night(W, H, T, '#05070f', '#0c1426');
        const y0 = Math.max(TOP + 20 * dpr, H * 0.1), y1 = H * 0.66;
        airBox(0, y0, W, y1 - y0, T, 1.4, 2);
        // The ray: straight lines from parcel to parcel, each a little turned.
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.95); ctx.lineWidth = 2.6 * dpr; ctx.shadowColor = rgba(GOLD, 0.8); ctx.shadowBlur = 8 * dpr;
        ctx.beginPath();
        let x = W * 0.5, y = y0;
        ctx.moveTo(x, y);
        const n = 7, k = smooth(from + 0.3, from + 3.5, T);
        for (let i = 1; i <= n * k; i++) {
          x += Math.sin(i * 2.3 + T * 1.3) * W * 0.035; y = y0 + ((y1 - y0) * i) / n;
          ctx.lineTo(x, y);
          ctx.fillStyle = rgba(GOLD, 0.9);
        }
        ctx.stroke(); ctx.restore();
        if (k > 0.3 && kp < 0.5) label(14, w.bent, W / 2, low + step * 0.6, rgba(GOLD, 1), 15, 'center', true);
      }
      if (kp > 0) {
        ctx.globalAlpha = base * kp;
        const at = haze
          ? photo('haze', T, from + 4.4, { fx: 0.45, fy: 0.35, py: 0.4, z0: 1.1, z1: 1.25, len: 5 })
          : photo('mirage', T, from + 4.4, { fx: 0.55, fy: 0.45, py: 0.4, z0: 1.15, z1: 1.3, len: 5 });
        if (at && !haze && T > from + 5.6) { const [mx, my] = at(0.57, 0.47); ring(mx, my, S * 0.14, GOLD, smooth(from + 5.6, from + 6.3, T), [6, 5]); }
        if (kp > 0.5) label(15, w.mirage, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 6.5) label(16, w.same, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
      ctx.globalAlpha = base;
    } else if (line === 6) {
      // 6: the column of air from the ground up, two shaking layers (near the ground and some
      // 10 km up, the jet stream's height), the ray wandering through both.
      space(W, H, T);
      const gy = H * 0.7, top = Math.max(TOP + 30 * dpr, H * 0.1);
      const g = ctx.createLinearGradient(0, top, 0, gy);
      g.addColorStop(0, 'rgba(60, 110, 200, 0)'); g.addColorStop(1, 'rgba(60, 110, 200, 0.35)');
      ctx.fillStyle = g; ctx.fillRect(0, top, W, gy - top);
      ctx.fillStyle = '#05080e'; ctx.fillRect(0, gy, W, H - gy);
      const jy = top + (gy - top) * 0.35, ny = gy - (gy - top) * 0.12;
      const kl = smooth(from + 1, from + 2.2, T);
      airBox(0, jy - (gy - top) * 0.09, W, (gy - top) * 0.18, T, kl * 1.5, 3);
      airBox(0, ny - (gy - top) * 0.1, W, (gy - top) * 0.2, T + 7, kl * 1.5, 3);
      ray(W * 0.62, top - 20 * dpr, gy, jy - (gy - top) * 0.09, S * 0.22 * kl, T * 1.6, 1);
      if (kl > 0.3) {
        label(17, w.jet, W * 0.06, jy, rgba(CYAN, 1), 13, 'left', true);
        label(18, w.ground, W * 0.06, ny, rgba(CYAN, 1), 13, 'left', true);
      }
      if (T > from + 4.5) label(19, w.many, W / 2, Math.max(TOP + 20 * dpr, top - 4 * dpr) + step * 0.6, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 7) {
      // 7: one star seen through the air: brighter, dimmer, a flash of colour; its brightness
      // drawn as a jagged line below.
      night(W, H, T);
      const sx = W / 2, sy = Math.max(TOP + S * 0.25, H * 0.3);
      twinkler(sx, sy, 7 * dpr, T, 1.3);
      const gx = W * 0.1, gw = W * 0.8, gy = Math.max(sy + S * 0.3, H * 0.5), gh = S * 0.1;
      const k = smooth(from + 0.5, from + 6, T);
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2 * dpr; ctx.beginPath();
      for (let i = 0; i <= 120 * k; i++) { const u = i / 120, tt = from + u * 5.5; const y = gy - gh * (1 - 0.75 * (1 - flick(tt, 1.3))); i ? ctx.lineTo(gx + gw * u, y) : ctx.moveTo(gx + gw * u, y); }
      ctx.stroke(); ctx.restore();
      if (k > 0.1) label(20, w.flicker, gx, gy - gh - 14 * dpr, '#ffffff', 12, 'left');
      if (T > from + 4.5) label(21, w.colors, W / 2, low + step * 0.6, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 8) {
      // 8: a single point, jittering: a ring stays still round where it should be.
      night(W, H, T);
      const cx = W / 2, cy = Math.max(TOP + S * 0.3, H * 0.34);
      const jx = Math.sin(T * 11.3) * 3 * dpr + Math.sin(T * 17.9) * 2 * dpr, jy = Math.sin(T * 13.7 + 1) * 3 * dpr;
      twinkler(cx + jx, cy + jy, 6 * dpr, T, 2.2);
      ring(cx, cy, S * 0.08, GOLD, smooth(from + 1.5, from + 2.3, T), [5, 5]);
      if (T > from + 1) label(22, w.point, cx, cy + S * 0.14, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(23, w.shows, W / 2, low + step * 0.4, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 9) {
      // 9: side by side: the star's one point jumping and flickering; the planet's disc of many
      // points each jumping on its own, the disc as a whole steady.
      night(W, H, T);
      const cy = Math.max(TOP + S * 0.32, H * 0.36), lx = W * 0.27, rx = W * 0.73, R = S * 0.09;
      twinkler(lx + Math.sin(T * 11.3) * 3 * dpr, cy + Math.sin(T * 13.7) * 3 * dpr, 6 * dpr, T, 2.2);
      const kd = smooth(from + 1.5, from + 2.5, T);
      ctx.save(); ctx.globalAlpha *= kd;
      const g = ctx.createRadialGradient(rx, cy, 0, rx, cy, R * 2.2);
      g.addColorStop(0, 'rgba(255, 225, 170, 0.35)'); g.addColorStop(1, 'rgba(255, 225, 170, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(rx, cy, R * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 230, 185, 0.85)'; ctx.beginPath(); ctx.arc(rx, cy, R, 0, Math.PI * 2); ctx.fill();
      for (const [u, v, ph] of disc) {
        const f = flick(T, ph);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.25 + 0.6 * f})`;
        ctx.beginPath(); ctx.arc(rx + u * R * 0.9 + Math.sin(T * 12 + ph) * 2 * dpr, cy + v * R * 0.9 + Math.sin(T * 14 + ph * 2) * 2 * dpr, 1.6 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      label(24, w.starPoint, lx, cy + R * 1.9, '#ffffff', 13);
      if (kd > 0.3) label(25, w.planetDisc, rx, cy + R * 1.9, rgba(GOLD, 1), 13);
      if (T > from + 5) label(26, w.fill, W / 2, low + step * 0.4, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 10) {
      // 10: the curved ground and its shell of air; a watcher; straight up the path through the
      // air is short, toward the horizon long and slanting; the low star twinkles harder.
      space(W, H, T);
      const R = W * 1.6, cx = W * 0.5, cy = H * 0.6 + R, shell = S * 0.22;
      ctx.fillStyle = 'rgba(80, 140, 230, 0.22)'; ctx.beginPath(); ctx.arc(cx, cy, R + shell, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0a1422'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      const ox = W * 0.42, oy = cy - Math.sqrt(R * R - (ox - cx) ** 2);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ox, oy, 4 * dpr, 0, Math.PI * 2); ctx.fill();
      const k1 = smooth(from + 0.5, from + 2, T), k2 = smooth(from + 2.5, from + 4.5, T);
      ctx.save(); ctx.lineWidth = 3 * dpr; ctx.lineCap = 'round';
      // Straight up: inside the shell bright, beyond it faint.
      const upTop = oy - shell * 1.05;
      ctx.strokeStyle = rgba(GOLD, 0.95 * k1); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy - (oy - upTop) * k1); ctx.stroke();
      // Toward the low star: a slant that runs a long way inside the shell.
      const ang = -0.13, len = W * 0.5;
      ctx.strokeStyle = rgba(CYAN, 0.95 * k2); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(ang) * len * k2, oy + Math.sin(ang) * len * k2); ctx.stroke();
      ctx.restore();
      starDot(ox, Math.max(TOP + 16 * dpr, upTop - S * 0.2), 4 * dpr, k1);
      if (k2 > 0.9) twinkler(ox + Math.cos(ang) * len * 1.08, oy + Math.sin(ang) * len * 1.08, 5 * dpr, T, 0.7);
      if (k1 > 0.4) label(27, w.overhead, ox + 10 * dpr, oy - shell * 1.25, rgba(GOLD, 1), 13, 'left', true);
      if (k2 > 0.4) label(28, w.horizon, W / 2, oy + 24 * dpr, rgba(CYAN, 1), 13, 'center', true);
      if (T > from + 5.5) label(29, w.more, ox + Math.cos(ang) * len * 1.08, oy + Math.sin(ang) * len * 1.08 - 30 * dpr, rgba(GOLD, 1), 15, 'right', true);
    } else if (line === 11) {
      // 11: fast wind streaks high up, stars above twinkling under them.
      night(W, H, T);
      const y0 = Math.max(TOP + S * 0.35, H * 0.34), h = S * 0.3;
      for (const [x, y, r, ph] of bright.slice(0, 5)) twinkler(x * W, Math.max(TOP + 16 * dpr, y0 - S * 0.1 - y * S * 0.4), r * dpr * 1.4, T, ph);
      const kw = smooth(from + 0.5, from + 1.5, T);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 2 * dpr;
      for (const [row, ph, len] of wind) {
        const y = y0 + row * h + Math.sin(T * 2 + ph * 6) * 6 * dpr;
        const x = ((ph + T * 0.35) % 1) * (W * 1.3) - W * 0.15;
        const g = ctx.createLinearGradient(x - len * W, y, x, y);
        g.addColorStop(0, rgba(CYAN, 0)); g.addColorStop(1, rgba(CYAN, 0.7 * kw));
        ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(x - len * W, y); ctx.lineTo(x, y); ctx.stroke();
      }
      ctx.restore();
      airBox(0, y0, W, h, T * 3, kw, 4);
      hills(W, H);
      if (kw > 0.3) label(30, w.highWind, W / 2, y0 + h + 24 * dpr, rgba(CYAN, 1), 15, 'center', true);
    } else if (line === 12) {
      // 12: stars over the Earth's limb from the space station.
      photo('iss', T, from, { fx: 0.5, fy: 0.45, py: 0.42, z0: 1, z1: 1.12 });
      if (T > from + 0.8) label(31, w.iss, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(32, w.noTwinkle, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 13) {
      // 13: Hubble above the shuttle's bay.
      photo('hubble', T, from, { fx: 0.55, fy: 0.4, py: 0.38, z0: 1, z1: 1.1 });
      if (T > from + 0.8) label(33, w.hubble, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(34, w.aboveAir, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 14) {
      // 14: the VLT's lasers; a ring where the beams end, the fake star.
      const at = photo('laser4', T, from, { fx: 0.33, fy: 0.5, py: 0.45, z0: 1, z1: 1.1 });
      if (T > from + 0.8) label(35, w.laser, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(36, w.fakeStar, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else {
      // 15: Neptune through the same telescope, before and after the mirror is set right.
      space(W, H, T);
      const pw = W * 0.44, ph = pw * 0.68, py = Math.max(TOP + 40 * dpr, H * 0.42 - ph / 2);
      const kA = smooth(from + 0.4, from + 1.2, T), kB = smooth(from + 3, from + 3.8, T);
      const show = (im, x, k) => {
        if (!im || k <= 0) return;
        ctx.save(); ctx.globalAlpha *= k;
        ctx.drawImage(im, x, py, pw, ph);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(x, py, pw, ph);
        ctx.restore();
      };
      // (The blurred one shivers a little, as the air would make it.)
      show(art.nepOff, W * 0.04 + Math.sin(T * 9) * 1.5 * dpr, kA);
      show(art.nepOn, W * 0.52, kB);
      if (kA > 0.3) label(37, w.before, W * 0.04 + pw / 2, py + ph + 16 * dpr, '#ffffff', 13);
      if (kB > 0.3) label(38, w.after, W * 0.52 + pw / 2, py + ph + 16 * dpr, rgba(GOLD, 1), 13);
      if (kA > 0.3) label(39, w.neptune, W / 2, py - 18 * dpr, '#ffffff', 12, 'center', true);
      if (T > from + 4.5) label(40, w.perSecond, W / 2, py + ph + 16 * dpr + step * 1.3, rgba(GOLD, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
