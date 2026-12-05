// Where does the space station's oxygen come from? (the user, 2026-12-05: "우주정거장의 산소는
// 어디서 만들어질까?", "만들어"; the captions checked twice by GPT, assets/codex/o2/check1-answer.md,
// check2-answer.md). Real NASA photos where there are some (public domain, Wikimedia Commons):
// the station after STS-132 undocked (2010), Stephen Bowen at the US oxygen generator's rack
// (iss069e008416), the Russian Elektron's parts (8 July 2011), Jessica Watkins at the water
// recovery racks (ISS-67), the ISS-19 crew drinking recycled water (2009); the Moon and Mars
// already in the game (objectPhotos). Drawn diagrams where there are none.
//   station: about seven people, no window to open; oxygen is mostly made on board.
//   split:   water split by electricity; the panels' power, the US and Russian generators.
//   water:   used water made good again: breath and sweat from the air, urine; about 98%.
//   loop:    the water drunk and split: some oxygen comes from sweat and urine.
//   guard:   carbon dioxide taken out; the oxygen candle for emergencies.
//   end:     the Moon and Mars; everything used again as far as it can be.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  station: [0, 18],
  split: [18, 36],
  water: [36, 72],
  loop: [72, 90],
  guard: [90, 108],
  end: [108, 126],
};
export const END = 126;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [9.14, 9],
  [126.14, END],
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
// Each of 하린's 14 lines has its own 9 stage seconds: line n starts at L[n].
const L = Array.from({ length: 15 }, (_, i) => (i - 1) * 9);
// Line 4's three looks: the panels, the US generator, the Russian one.
const GEN = { us: L[4] + 3, ru: L[4] + 6 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], SKY = [150, 200, 255], WATER = [90, 170, 255], O2 = [140, 235, 200], H2 = [255, 190, 150], GREY = [150, 150, 160];

export function createIssOxygenStage(canvas, { maxDpr = 2 } = {}) {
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
  const SRC = { earth: 'assets/objectPhotos/earth.webp', iss: 'assets/issOxygen/iss.webp', ogs: 'assets/issOxygen/ogs.webp', elektron: 'assets/issOxygen/elektron.webp', wrs: 'assets/issOxygen/wrs.webp', drink: 'assets/issOxygen/drink.webp', moon: 'assets/objectPhotos/moon.webp', mars: 'assets/objectPhotos/mars.webp' };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 23;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 220 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // Bubbles and dots that drift (x share, phase, size).
  const bubbles = Array.from({ length: 40 }, () => [rnd(), rnd(), 0.6 + rnd() * 0.8]);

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
    iss: '국제우주정거장', seven: '보통 약 7명', noWindow: '창문을 열 수 없는 곳',
    brought: '지구에서 실어 온 산소', spare: '모자랄 때를 위한 몫', made: '정거장에서 직접 만든 산소', mostly: '대부분은 이쪽',
    water: '물', oxygen: '산소', hydrogen: '수소', power: '전기', electrolysis: '물 전기 분해',
    panels: '태양 전지판 → 전기', us: '미국 쪽 · 산소 발생 장치', ru: '러시아 쪽 · 엘렉트론',
    shipped: '지구에서 실어 오는 물', heavy: '무겁고 귀하다', used: '쓴 물', again: '되살린 물',
    breath: '내쉰 숨', sweat: '땀', damp: '공기 속 습기를 모으는 장치',
    wrs: '물 회수 장치', steps: '증발 → 여러 번 거르기 → 마실 물',
    pct: '98%', pctOf: '2023 · 미국 쪽에서 모은 물', pctMade: '되살린 물',
    drink: '되살린 물로 건배 (2009)', toDrink: '마시는 물', toO2: '산소를 만드는 물',
    loopSweat: '땀 · 오줌', loopWater: '되찾은 물', loopO2: '산소', loopBreath: '숨',
    co2: '이산화탄소', co2Piles: '닫힌 방에는 쌓인다', co2Out: '빼내는 장치',
    candle: '산소 양초', candleHow: '불꽃이 아니라 화학 반응으로', backup: '고장 날 때를 위한 비상 산소',
    moon: '달', mars: '화성', reuse: '물과 공기를 되살리는 기술',
    last: '할 수 있는 만큼 되살려 쓴다', twist: '땀과 오줌에서 온 산소',
  };

  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#03060e'); g.addColorStop(0.5, '#0a1426'); g.addColorStop(1, '#04060c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.2 + 0.3 * (0.5 + 0.5 * Math.sin(T * 0.7 + ph))})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A photo over the whole screen; fx, fy: the point of it kept in view (shares of its width and
  // height); zoom from z0 to z1 between from and from + len; dim: darkened under diagrams.
  // Returns the map from the picture's shares to the screen, or null while it loads.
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
  // A picture drawn into a round window (cx, cy, r).
  function disc(name, cx, cy, r, fill = 1.02) {
    const im = art[name];
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#000'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    if (im) ctx.drawImage(im, cx - r * fill, cy - r * fill, r * 2 * fill, r * 2 * fill);
    ctx.restore();
  }
  function ring(x, y, r, col, a, dash = null) {
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 2.2 * dpr;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'; ctx.shadowBlur = 4 * dpr;
    if (dash) ctx.setLineDash(dash.map((d) => d * dpr));
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function arrow(x0, y0, x1, y1, col, a, width = 2.5) {
    if (a <= 0) return;
    const ang = Math.atan2(y1 - y0, x1 - x0), hs = 9 * dpr;
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.fillStyle = rgba(col, a); ctx.lineWidth = width * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(ang) * hs * 0.6, y1 - Math.sin(ang) * hs * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - Math.cos(ang - 0.45) * hs, y1 - Math.sin(ang - 0.45) * hs);
    ctx.lineTo(x1 - Math.cos(ang + 0.45) * hs, y1 - Math.sin(ang + 0.45) * hs);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drop(x, y, r, col, a) {
    ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.moveTo(x, y - r * 1.6);
    ctx.bezierCurveTo(x + r * 0.9, y - r * 0.5, x + r, y + r, x, y + r);
    ctx.bezierCurveTo(x - r, y + r, x - r * 0.9, y - r * 0.5, x, y - r * 1.6);
    ctx.fill();
  }
  // A gas tank, upright.
  function tank(cx, cy, w, h, col) {
    ctx.save();
    const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    g.addColorStop(0, rgba(col.map((c) => c * 0.5), 1)); g.addColorStop(0.4, rgba(col, 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.4), 1));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, w / 2); ctx.fill();
    ctx.fillStyle = '#9aa0aa'; ctx.fillRect(cx - w * 0.12, cy - h / 2 - w * 0.25, w * 0.24, w * 0.28);
    ctx.restore();
  }
  // Water split by electricity: a tank of water, two rods, bubbles rising from each: twice as
  // much hydrogen as oxygen; the wire from a battery above.
  function electrolysis(W, H, T, from) {
    space(W, H, T);
    const bw = Math.min(W * 0.72, H * 0.4), bh = bw * 0.8, cx = W / 2, cy = H * 0.42;
    const x0 = cx - bw / 2, y0 = cy - bh / 2 + bh * 0.15;
    // The water.
    ctx.fillStyle = rgba(WATER, 0.35); ctx.fillRect(x0, y0 + bh * 0.12, bw, bh * 0.88);
    ctx.strokeStyle = 'rgba(220, 235, 255, 0.8)'; ctx.lineWidth = 2.5 * dpr;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + bh); ctx.lineTo(x0 + bw, y0 + bh); ctx.lineTo(x0 + bw, y0); ctx.stroke();
    // The rods and the wire.
    const rl = cx - bw * 0.25, rr = cx + bw * 0.25, top = y0 - bh * 0.32;
    ctx.fillStyle = '#c9ccd4';
    for (const x of [rl, rr]) ctx.fillRect(x - 4 * dpr, y0 - bh * 0.05, 8 * dpr, bh * 0.8);
    const on = smooth(from + 1.5, from + 2.5, T);
    ctx.strokeStyle = rgba(GOLD, 0.4 + 0.6 * on); ctx.lineWidth = 2.5 * dpr;
    ctx.beginPath(); ctx.moveTo(rl, y0 - bh * 0.05); ctx.lineTo(rl, top); ctx.lineTo(cx - bw * 0.08, top); ctx.moveTo(cx + bw * 0.08, top); ctx.lineTo(rr, top); ctx.lineTo(rr, y0 - bh * 0.05); ctx.stroke();
    // The battery: a long and a short plate.
    ctx.fillStyle = rgba(GOLD, 1);
    ctx.fillRect(cx - bw * 0.08 - 2 * dpr, top - 14 * dpr, 4 * dpr, 28 * dpr);
    ctx.fillRect(cx + bw * 0.08 - 2 * dpr, top - 8 * dpr, 4 * dpr, 16 * dpr);
    // Bubbles: oxygen on the left rod, hydrogen (twice as many) on the right.
    if (on > 0) {
      const run = T - from - 2;
      for (let i = 0; i < bubbles.length; i++) {
        const [u, ph, sz] = bubbles[i];
        const isH = i % 3 !== 0;
        const x = (isH ? rr : rl) + (u - 0.5) * 14 * dpr;
        const k = ((run * 0.35 + ph) % 1 + 1) % 1;
        const y = y0 + bh * 0.72 - k * bh * 0.6;
        ctx.strokeStyle = rgba(isH ? H2 : O2, 0.9 * on * (1 - smooth(0.8, 1, k)));
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); ctx.arc(x, y, sz * 3.2 * dpr, 0, Math.PI * 2); ctx.stroke();
      }
    }
    return { cx, cy, bw, bh, rl, rr, y0, top, on };
  }
  // Nodes on a circle, each lit in turn, arrows between them round the loop.
  function loop(cx, cy, r, T, from, n, every = 1.6, start = -Math.PI / 2) {
    const pts = Array.from({ length: n }, (_, i) => {
      const a = start + (i * 2 * Math.PI) / n;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a), smooth(from + 0.6 + i * every, from + 1.4 + i * every, T)];
    });
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pts[i], [x1, y1, k1] = pts[(i + 1) % n];
      const a0 = Math.atan2(y0 - cy, x0 - cx), a1 = Math.atan2(y1 - cy, x1 - cx);
      let a1b = a1; while (a1b <= a0) a1b += Math.PI * 2;
      const pad = 0.42;
      if (k1 <= 0) continue;
      ctx.save();
      ctx.strokeStyle = rgba(GOLD, 0.8 * k1); ctx.lineWidth = 2.5 * dpr;
      ctx.beginPath(); ctx.arc(cx, cy, r, a0 + pad, a1b - pad); ctx.stroke();
      const e = a1b - pad, hx = cx + r * Math.cos(e), hy = cy + r * Math.sin(e);
      const tx = -Math.sin(e), ty = Math.cos(e), hs = 10 * dpr;
      ctx.fillStyle = rgba(GOLD, 0.8 * k1);
      ctx.beginPath(); ctx.moveTo(hx + tx * hs * 0.6, hy + ty * hs * 0.6);
      ctx.lineTo(hx - tx * hs * 0.5 + Math.cos(e) * hs * 0.6, hy - ty * hs * 0.5 + Math.sin(e) * hs * 0.6);
      ctx.lineTo(hx - tx * hs * 0.5 - Math.cos(e) * hs * 0.6, hy - ty * hs * 0.5 - Math.sin(e) * hs * 0.6);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    return pts;
  }
  // A crew member in profile facing right (head, hair, nose, neck, the blue shirt of the
  // station's crew); returns the mouth.
  function person(cx, cy, r) {
    ctx.save();
    ctx.fillStyle = '#2f5d9e';
    ctx.beginPath(); ctx.ellipse(cx - r * 0.15, cy + r * 1.75, r * 1.25, r * 0.8, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e9bf9b';
    ctx.fillRect(cx - r * 0.35, cy + r * 0.6, r * 0.45, r * 0.45);
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.78, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + r * 0.7, cy - r * 0.15); ctx.lineTo(cx + r * 0.98, cy + r * 0.2); ctx.lineTo(cx + r * 0.72, cy + r * 0.28); ctx.fill();
    ctx.fillStyle = '#3b2a22';
    ctx.beginPath(); ctx.ellipse(cx - r * 0.12, cy - r * 0.42, r * 0.78, r * 0.62, -0.25, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - r * 0.5, cy - r * 0.1, r * 0.32, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e9bf9b'; ctx.beginPath(); ctx.ellipse(cx - r * 0.1, cy + r * 0.05, r * 0.13, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#20242c'; ctx.beginPath(); ctx.arc(cx + r * 0.42, cy - r * 0.12, r * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9a5a48'; ctx.lineWidth = Math.max(1, r * 0.05); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + r * 0.5, cy + r * 0.5); ctx.lineTo(cx + r * 0.68, cy + r * 0.47); ctx.stroke();
    ctx.restore();
    return [cx + r * 0.75, cy + r * 0.48];
  }
  // Breath puffs from the mouth toward (tx, ty), each fading as it arrives.
  function puffs(mx, my, tx, ty, r, T, from, n = 4, col = [220, 235, 255]) {
    for (let i = 0; i < n; i++) {
      const k = (((T - from) * 0.28 + i / n) % 1 + 1) % 1;
      ctx.fillStyle = rgba(col, 0.4 * (1 - k * k));
      ctx.beginPath(); ctx.arc(mx + (tx - mx) * k, my + (ty - my) * k + Math.sin(k * 6 + i) * r * 0.1, r * (0.12 + k * 0.22), 0, Math.PI * 2); ctx.fill();
    }
  }
  // A water pouch as the crew's water is shipped and drunk: white bag, blue water, a straw.
  function pouch(cx, cy, s) {
    ctx.save();
    ctx.fillStyle = '#e8edf3';
    ctx.beginPath(); ctx.roundRect(cx - s * 0.32, cy - s * 0.45, s * 0.64, s * 0.9, s * 0.08); ctx.fill();
    ctx.fillStyle = rgba(WATER, 0.85);
    ctx.beginPath(); ctx.roundRect(cx - s * 0.27, cy - s * 0.05, s * 0.54, s * 0.45, s * 0.05); ctx.fill();
    ctx.fillStyle = '#9aa4b2'; ctx.fillRect(cx - s * 0.05, cy - s * 0.62, s * 0.1, s * 0.18);
    ctx.restore();
  }
  // The four signs of the loop: sweat and urine, water, oxygen, breath.
  function sign(kind, x, y, s, T) {
    if (kind === 0) { drop(x - s * 0.28, y + s * 0.05, s * 0.26, SKY, 1); drop(x + s * 0.3, y + s * 0.1, s * 0.22, [240, 215, 110], 1); }
    else if (kind === 1) drop(x, y + s * 0.15, s * 0.42, WATER, 1);
    else if (kind === 2) {
      ctx.strokeStyle = rgba(O2, 1); ctx.lineWidth = 2.2 * dpr;
      for (const [dx, dy, rr] of [[-0.25, 0.15, 0.3], [0.28, 0.05, 0.22], [0.02, -0.32, 0.18]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, rr * s, 0, Math.PI * 2); ctx.stroke(); }
    } else {
      const [mx, my] = person(x - s * 0.25, y - s * 0.05, s * 0.38);
      puffs(mx, my, mx + s * 0.6, my - s * 0.2, s * 0.5, T, 0, 3);
    }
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
    for (const d of [...L.slice(2, 15), GEN.us, GEN.ru]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    // (Names stand above the caption box, which starts at 76% of the height.)
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(14, Math.floor(T / 9) + 1));
    const from = L[line];

    if (T < L[2]) {
      // 1: the station over the Earth; about seven people; no window to open.
      photo('iss', T, 0, { fx: 0.5, fy: 0.45, py: 0.62, z0: 1, z1: 1.12, len: 9 });
      if (T > 3) label(1, w.seven, W / 2, low, rgba(GOLD, 1), 16, 'center', true);
      if (T > 5.5) label(2, w.noWindow, W / 2, low + step, '#ffffff', 13, 'center', true);
    } else if (line === 2) {
      // 2: oxygen brought from Earth is the spare (a small tank); most is made on board (a large
      // cloud of oxygen beside it, from the start: the sizes say "most").
      space(W, H, T);
      const cy = H * 0.4, xl = W * 0.22, xr = W * 0.64;
      const th = Math.min(H * 0.12, W * 0.24);
      tank(xl, cy + th * 0.3, th * 0.42, th, [200, 205, 215]);
      const R = Math.min(W * 0.3, H * 0.19) * (1 + 0.03 * Math.sin(T * 1.5));
      const g = ctx.createRadialGradient(xr, cy, 0, xr, cy, R);
      g.addColorStop(0, rgba(O2, 0.5)); g.addColorStop(0.7, rgba(O2, 0.18)); g.addColorStop(1, rgba(O2, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(xr, cy, R, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 22; i++) {
        const [u, ph, sz] = bubbles[i];
        const a = ph * Math.PI * 2 + T * 0.25 * (i % 2 ? 1 : -1), d = R * 0.8 * Math.sqrt(u);
        ctx.strokeStyle = rgba(O2, 0.85); ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath(); ctx.arc(xr + Math.cos(a) * d, cy + Math.sin(a) * d, sz * 5 * dpr, 0, Math.PI * 2); ctx.stroke();
      }
      const ly = cy + R + 18 * dpr;
      if (T > from + 0.8) label(3, w.brought, xl, ly, '#ffffff', 13);
      if (T > from + 1.8) label(4, w.spare, xl, ly + 24 * dpr, rgba(SKY, 1), 13);
      if (T > from + 3.5) label(5, w.made, xr, ly, rgba(O2, 1), 14);
      if (T > from + 5) label(6, w.mostly, xr, ly + 24 * dpr, rgba(GOLD, 1), 14);
    } else if (line === 3) {
      // 3: water split by electricity.
      const e = electrolysis(W, H, T, from);
      label(7, w.water, e.cx, e.y0 + e.bh * 0.85, rgba(WATER, 1), 14);
      if (e.on > 0.5) label(8, w.power, e.cx, Math.max(TOP + 12 * dpr, e.top - 26 * dpr), rgba(GOLD, 1), 13);
      if (T > from + 3) {
        label(9, w.oxygen, e.rl - e.bw * 0.22, e.y0 + e.bh * 0.12 - 14 * dpr, rgba(O2, 1), 14);
        label(10, w.hydrogen, e.rr + e.bw * 0.22, e.y0 + e.bh * 0.12 - 14 * dpr, rgba(H2, 1), 14);
      }
      if (T > from + 5) label(11, w.electrolysis, W / 2, low + step, '#ffffff', 13, 'center', true);
    } else if (line === 4) {
      if (T < GEN.us) {
        // The power: the station's solar panels.
        const at = photo('iss', T, from, { fx: 0.2, fy: 0.4, z0: 1.15, z1: 1.2, len: 3 });
        if (at && T > from + 0.8) label(12, w.panels, W / 2, low, rgba(GOLD, 1), 14, 'center', true);
      } else if (T < GEN.ru) {
        photo('ogs', T, GEN.us, { fx: 0.62, fy: 0.45, z0: 1, z1: 1.05, len: 3 });
        if (T > GEN.us + 0.6) label(13, w.us, W / 2, low, '#ffffff', 14, 'center', true);
      } else {
        photo('elektron', T, GEN.ru, { fx: 0.72, fy: 0.45, z0: 1, z1: 1.05, len: 3 });
        if (T > GEN.ru + 0.6) label(14, w.ru, W / 2, low, '#ffffff', 14, 'center', true);
      }
    } else if (line === 5) {
      // 5: water comes from Earth too (the Earth, a dashed way, a pouch), but it is heavy: the
      // used water made good again (the loop below).
      space(W, H, T);
      const ry = H * 0.27, er = Math.min(W * 0.09, H * 0.055);
      disc('earth', W * 0.24, ry, er, 1.12);
      const go = smooth(from + 0.3, from + 2, T);
      ctx.save(); ctx.setLineDash([6 * dpr, 6 * dpr]); ctx.strokeStyle = rgba(SKY, 0.7); ctx.lineWidth = 2 * dpr;
      ctx.beginPath(); ctx.moveTo(W * 0.24 + er * 1.3, ry); ctx.lineTo(W * 0.24 + er * 1.3 + (W * 0.42 - er * 1.3) * go, ry); ctx.stroke(); ctx.restore();
      if (go > 0.9) pouch(W * 0.74, ry, er * 1.6);
      label(15, w.shipped, W / 2, ry + er + 22 * dpr, rgba(SKY, 1), 13);
      if (T > from + 2) label(16, w.heavy, W / 2, ry + er + 46 * dpr, '#ffffff', 13);
      const cy = H * 0.56, r = S * 0.2;
      const pts = loop(W / 2, cy, r, T, from + 3, 2, 1.4, Math.PI);
      const [[x0, y0, k0], [x1, y1, k1]] = pts;
      drop(x0, y0, r * 0.18, GREY, k0); drop(x1, y1, r * 0.18, WATER, k1);
      if (k0 > 0) label(17, w.used, x0, y0 + r * 0.4, '#ffffff', 13);
      if (k1 > 0) label(18, w.again, x1, y1 + r * 0.4, rgba(WATER, 1), 13);
    } else if (line === 6) {
      // 6: breath and sweat from the air: the puffs and a lifted drop of sweat drift to a cold box
      // whose fins gather them as water, dripping into a pouch.
      space(W, H, T);
      const r = S * 0.13, cx = W * 0.24, cy = H * 0.36;
      const [mx, my] = person(cx, cy, r);
      const bx = W * 0.74, by = H * 0.36, bw = S * 0.3, bh = S * 0.24;
      puffs(mx, my, bx - bw / 2, by, r, T, from, 5);
      // Sweat: drops leave the brow and drift over to the box.
      for (let i = 0; i < 2; i++) {
        const q = (((T - from - 1.5) * 0.22 + i / 2) % 1 + 1) % 1;
        const a = smooth(from + 1.5, from + 2.5, T);
        const sx = cx + r * 0.25, sy = cy - r * 0.6;
        drop(sx + (bx - bw / 2 - sx) * q, sy + (by - sy) * q - Math.sin(q * Math.PI) * r * 0.6, r * 0.09, WATER, a * (1 - q * q));
      }
      // The cold box: fins frosted blue, water beading on them.
      ctx.fillStyle = '#4c5668'; ctx.beginPath(); ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, 6 * dpr); ctx.fill();
      for (let i = 0; i < 5; i++) {
        const fy = by - bh / 2 + bh * (0.18 + i * 0.16);
        ctx.fillStyle = 'rgba(170, 210, 255, 0.75)'; ctx.fillRect(bx - bw * 0.4, fy, bw * 0.8, 3 * dpr);
        const bead = smooth(from + 2 + i * 0.5, from + 3 + i * 0.5, T);
        drop(bx - bw * 0.25 + (i % 3) * bw * 0.25, fy + 7 * dpr, 3.2 * dpr, WATER, bead);
      }
      // Dripping into a pouch below.
      const py = by + bh / 2 + S * 0.16;
      pouch(bx, py, S * 0.15);
      if (T > from + 3) for (let i = 0; i < 2; i++) {
        const q = (((T - from) * 0.7 + i / 2) % 1 + 1) % 1;
        drop(bx, by + bh / 2 + 6 * dpr + q * (py - by - bh / 2 - S * 0.09), 3.5 * dpr, WATER, 1 - q * 0.5);
      }
      label(19, w.breath, (mx + bx - bw / 2) / 2, cy - r * 0.6, '#ffffff', 13);
      if (T > from + 2) label(20, w.sweat, cx, cy - r * 1.4, rgba(WATER, 1), 13);
      if (T > from + 3) label(21, w.damp, W / 2, py + S * 0.13, rgba(GOLD, 1), 13, 'center', true);
    } else if (line === 7) {
      // 7: water from urine: the water recovery racks.
      photo('wrs', T, from, { fx: 0.38, fy: 0.45 });
      if (T > from + 1) label(22, w.wrs, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
      if (T > from + 3) label(23, w.steps, W / 2, low + step, '#ffffff', 13, 'center', true);
    } else if (line === 8) {
      // 8: about 98% of the water gathered on the US side, as of 2023: a hundred drops, 98 blue.
      space(W, H, T);
      const n = 10, cell = Math.min(W * 0.07, H * 0.03), gx = W / 2 - (n * cell) / 2 + cell / 2, gy = H * 0.3;
      const k = smooth(from + 1, from + 5, T);
      for (let i = 0; i < 100; i++) {
        const x = gx + (i % n) * cell, y = gy + Math.floor(i / n) * cell * 1.15;
        drop(x, y, cell * 0.3, i < 98 && i < k * 100 ? WATER : GREY, i < 98 && i < k * 100 ? 1 : 0.5);
      }
      label(24, w.pct, W / 2, Math.max(TOP + 20 * dpr, gy - cell * 0.6 - 26 * dpr), rgba(WATER, 1), 34);
      label(25, w.pctOf, W / 2, gy + n * cell * 1.15 + 6 * dpr, '#ffffff', 13);
      if (k > 0.9) label(26, w.pctMade, W / 2, gy + n * cell * 1.15 + 6 * dpr + step, rgba(GOLD, 1), 13);
    } else if (line === 9) {
      // 9: the water made good is drunk and split for oxygen.
      photo('drink', T, from, { fx: 0.45, fy: 0.45 });
      if (T > from + 0.8) label(27, w.drink, W / 2, low - step, '#ffffff', 12, 'center', true);
      if (T > from + 3) label(28, w.toDrink, W * 0.3, low + step * 0.4, rgba(WATER, 1), 14, 'center', true);
      if (T > from + 5) label(29, w.toO2, W * 0.7, low + step * 0.4, rgba(O2, 1), 14, 'center', true);
    } else if (line === 10) {
      // 10: the loop: sweat and urine → water → oxygen → breath → sweat and urine; each stop with
      // its sign; once it closes, the oxygen glows and the twist is named in the middle.
      space(W, H, T);
      const r = S * 0.29, cy = H * 0.44, nr = 32 * dpr;
      const pts = loop(W / 2, cy, r, T, from - 0.2, 4, 1.1);
      const cols = [SKY, WATER, O2, [235, 240, 255]];
      const names4 = [w.loopSweat, w.loopWater, w.loopO2, w.loopBreath];
      const glow = smooth(from + 5, from + 6, T);
      pts.forEach(([x, y, k], i) => {
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= k;
        const big = i === 2 ? 1 + 0.25 * glow : 1;
        if (i === 2 && glow > 0) {
          const g = ctx.createRadialGradient(x, y, 0, x, y, nr * 2.4);
          g.addColorStop(0, rgba(O2, 0.45 * glow)); g.addColorStop(1, rgba(O2, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, nr * 2.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(8, 14, 28, 0.9)'; ctx.strokeStyle = rgba(cols[i], 0.9); ctx.lineWidth = 2 * dpr;
        ctx.beginPath(); ctx.arc(x, y, nr * big, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        sign(i, x, y, nr * 0.95 * big, T);
        ctx.restore();
        label(30 + i, names4[i], x, y + nr * big + 14 * dpr, rgba(cols[i], 1), 14);
      });
      if (glow > 0) label(34, w.twist, W / 2, cy, rgba(GOLD, 1), 15);
    } else if (line === 11) {
      // 11: carbon dioxide breathed out piles up in a closed room; a machine takes it out.
      space(W, H, T);
      const bw = Math.min(W * 0.84, H * 0.47), bh = bw * 0.66, cx = W / 2, cy = H * 0.42;
      ctx.strokeStyle = 'rgba(220, 235, 255, 0.7)'; ctx.lineWidth = 2.5 * dpr;
      ctx.beginPath(); ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 14 * dpr); ctx.stroke();
      const [mx, my] = person(cx - bw * 0.32, cy, bh * 0.15);
      const pile = smooth(from + 0.3, from + 4.5, T), out = smooth(from + 5, from + 8.5, T);
      const dx = cx + bw / 2 - bw * 0.12, dy = cy;
      for (let i = 0; i < 36; i++) {
        const [u, ph] = bubbles[i];
        const born = Math.min(1, Math.max(0, pile * 40 - i));
        if (born <= 0) continue;
        const sx = cx - bw * 0.15 + u * bw * 0.42, sy = cy - bh / 2 + bh * 0.12 + ph * bh * 0.76;
        const ax = mx + (sx - mx) * smooth(0, 1, born), ay = my + (sy - my) * smooth(0, 1, born);
        const q = Math.min(1, Math.max(0, out * 1.4 - (1 - u) * 0.4));
        const x = ax + (dx - ax) * q + Math.sin(T * 0.8 + ph * 9) * 3 * dpr, y = ay + (dy - ay) * q;
        ctx.fillStyle = rgba(GREY, 0.9 * (1 - smooth(0.85, 1, q)));
        ctx.beginPath(); ctx.arc(x, y, 4 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      // The machine on the far wall: a box with a fan, turning once it starts.
      const on = smooth(from + 4.5, from + 5.2, T);
      ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * on;
      ctx.fillStyle = '#4c5668'; ctx.beginPath(); ctx.roundRect(dx - bw * 0.07, dy - bh * 0.24, bw * 0.14, bh * 0.48, 5 * dpr); ctx.fill();
      const fr = bw * 0.045, spin = (T - from) * 6 * on;
      ctx.strokeStyle = '#c9d4e4'; ctx.lineWidth = 2 * dpr;
      ctx.beginPath(); ctx.arc(dx, dy, fr, 0, Math.PI * 2); ctx.stroke();
      for (let b = 0; b < 3; b++) { const a = spin + (b * 2 * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + Math.cos(a) * fr, dy + Math.sin(a) * fr); ctx.stroke(); }
      ctx.restore();
      label(35, w.co2, cx - bw * 0.1, cy - bh / 2 - 18 * dpr, rgba(GREY.map((c) => c + 60), 1), 14);
      if (pile > 0.6) label(36, w.co2Piles, cx, cy + bh / 2 + 20 * dpr, '#ffffff', 13);
      if (on > 0) label(37, w.co2Out, dx, cy + bh / 2 + 20 * dpr + step, rgba(GOLD, 1), 13, 'right');
    } else if (line === 12) {
      // 12: the oxygen candle: a canister with a pull ring on its cap; the chemical inside turns
      // warm from the top down (no flame: it is shut in metal), and oxygen leaves by a pipe.
      space(W, H, T);
      const cx = W * 0.42, cy = H * 0.45, cw = S * 0.22, ch = S * 0.46;
      label(38, w.backup, W / 2, cy + ch / 2 + 22 * dpr + 2 * step, rgba(SKY, 1), 13);
      const k = smooth(from + 2, from + 3, T);
      const g = ctx.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
      g.addColorStop(0, '#55606e'); g.addColorStop(0.4, '#aab4c2'); g.addColorStop(1, '#4a5260');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 8 * dpr); ctx.fill();
      // The cap, its pull ring.
      ctx.fillStyle = '#7d8796'; ctx.fillRect(cx - cw * 0.3, cy - ch / 2 - cw * 0.18, cw * 0.6, cw * 0.2);
      ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2.5 * dpr;
      const pull = smooth(from + 1, from + 2, T);
      const ringY = cy - ch / 2 - cw * 0.34 - pull * cw * 0.12;
      ctx.beginPath(); ctx.moveTo(cx - cw * 0.05, cy - ch / 2 - cw * 0.18); ctx.lineTo(cx - cw * 0.05, ringY + cw * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx - cw * 0.05, ringY, cw * 0.1, 0, Math.PI * 2); ctx.stroke();
      // The warm band inside, moving down; seen through the metal as a dull amber.
      if (k > 0) {
        const done = smooth(from + 2, from + 9, T);
        ctx.save(); ctx.beginPath(); ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 8 * dpr); ctx.clip();
        const yb = cy - ch / 2 + ch * (0.05 + 0.55 * done);
        ctx.fillStyle = `rgba(150, 80, 40, ${0.28 * k})`; ctx.fillRect(cx - cw / 2, cy - ch / 2, cw, yb - (cy - ch / 2));
        const band = ctx.createLinearGradient(0, yb - ch * 0.06, 0, yb + ch * 0.06);
        band.addColorStop(0, 'rgba(255, 150, 70, 0)'); band.addColorStop(0.5, `rgba(255, 150, 70, ${0.55 * k})`); band.addColorStop(1, 'rgba(255, 150, 70, 0)');
        ctx.fillStyle = band; ctx.fillRect(cx - cw / 2, yb - ch * 0.06, cw, ch * 0.12);
        ctx.restore();
      }
      // The pipe from the upper side, oxygen bubbles leaving its end.
      const px0 = cx + cw / 2, py0 = cy - ch * 0.3, px1 = cx + cw / 2 + S * 0.2;
      ctx.strokeStyle = '#9aa4b2'; ctx.lineWidth = 5 * dpr; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px1, py0); ctx.lineTo(px1, py0 - S * 0.05); ctx.stroke();
      if (k > 0) {
        for (let i = 0; i < 10; i++) {
          const [u, ph, sz] = bubbles[i];
          const q = (((T - from) * 0.35 + ph) % 1 + 1) % 1;
          ctx.strokeStyle = rgba(O2, k * (1 - q)); ctx.lineWidth = 1.6 * dpr;
          ctx.beginPath(); ctx.arc(px1 + (u - 0.5) * S * 0.12 + q * S * 0.05, py0 - S * 0.07 - q * S * 0.22, sz * 4.5 * dpr, 0, Math.PI * 2); ctx.stroke();
        }
        label(39, w.oxygen, px1 + S * 0.1, py0 - S * 0.16, rgba(O2, 1), 14, 'left');
      }
      label(40, w.candle, W / 2, cy + ch / 2 + 22 * dpr, rgba(GOLD, 1), 15);
      if (T > from + 3.5) label(41, w.candleHow, W / 2, cy + ch / 2 + 22 * dpr + step, '#ffffff', 13);
    } else if (line === 13) {
      // 13: living long on the Moon or Mars needs it.
      space(W, H, T);
      const r = Math.min(W * 0.18, H * 0.12), cy = H * 0.4;
      disc('moon', W * 0.27, cy, r, 1.18);
      const k = smooth(from + 1.5, from + 2.5, T);
      ctx.save(); ctx.globalAlpha *= k; disc('mars', W * 0.73, cy, r, 1.19); ctx.restore();
      label(42, w.moon, W * 0.27, cy + r + 18 * dpr, '#ffffff', 13);
      if (k > 0.3) label(43, w.mars, W * 0.73, cy + r + 18 * dpr, '#ffffff', 13);
      if (T > from + 3.5) label(44, w.reuse, W / 2, cy + r + 56 * dpr, rgba(GOLD, 1), 14);
    } else {
      // 14: the station again, further off.
      photo('iss', T, from, { fx: 0.5, fy: 0.45, py: 0.45, z0: 1.15, z1: 1, len: 9 });
      if (T > from + 2) label(45, w.last, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
