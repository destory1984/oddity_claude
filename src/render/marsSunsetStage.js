// Why are sunsets on Mars blue? (the user, 2026-12-06: "1번으로 만들어"; the captions checked
// twice by GPT, assets/codex/marsSunset/check1-answer.md, check2-answer.md). Real photos (public
// domain, Wikimedia Commons): Curiosity's sunset at Gale crater (15 April 2015, NASA/JPL-Caltech/
// MSSS/Texas A&M), Spirit's at Gusev (19 May 2005, NASA/JPL/Texas A&M/Cornell), InSight's
// (25 April 2019, NASA/JPL-Caltech), Pathfinder's sky at noon (1997, NASA/JPL), a sunset over the
// sea (NOAA); Mars already in the game (objectPhotos). Paintings by GPT where there is no photo
// (paint-*.webp); drawn diagrams for the light.
//   swap:    Earth's blue day and red sunset, Mars's orange day and blue sunset; Curiosity's photo.
//   earth:   air scatters blue every way: a blue day; at sunset the long path leaves the red.
//   dust:    thin air; fine rust-coloured dust; yellow and red spread over the sky.
//   blue:    blue keeps closer to its way: a blue glow round the Sun (Spirit); a smaller Sun.
//   evening: twilight up to two hours; sunset photos tell how high the dust is; someone, one day.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  swap: [0, 18],
  earth: [18, 45],
  dust: [45, 72],
  blue: [72, 99],
  evening: [99, 126],
};
export const END = 126;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [11.69, 9],
  [20.79, 18],
  [31.37, 27],
  [40.37, 36],
  [50.93, 45],
  [131.93, END],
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

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], BLUE = [120, 180, 255], RED = [255, 120, 90], YELLOW = [255, 215, 110], ORANGE = [235, 165, 95], WHITE = [245, 245, 250];

export function createMarsSunsetStage(canvas, { maxDpr = 2 } = {}) {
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
    curiosity: 'assets/marsSunset/curiosity.webp', spirit: 'assets/marsSunset/spirit.webp', insight: 'assets/marsSunset/insight.webp',
    noon: 'assets/marsSunset/noon.webp', earthSunset: 'assets/marsSunset/earthsunset.webp',
    blueDay: 'assets/marsSunset/paint-blueday.webp', dust: 'assets/marsSunset/paint-dust.webp',
    twilight: 'assets/marsSunset/paint-twilight.webp', watcher: 'assets/marsSunset/paint-watcher.webp',
    mars: 'assets/objectPhotos/mars.webp',
  };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 31;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 220 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // Dust motes drifting over the dusty scenes (x, y shares, size, phase).
  const motes = Array.from({ length: 90 }, () => [rnd(), rnd(), 0.5 + rnd() * 1.2, rnd() * 6]);
  // Air molecules in the Earth diagram, and the directions blue goes from each.
  const molecules = Array.from({ length: 26 }, () => [0.25 + rnd() * 0.7, rnd(), rnd() * Math.PI * 2]);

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
    earth: '지구', mars: '화성', day: '낮', sunset: '노을',
    curiosity: '큐리오시티 · 2015년 4월', gale: '게일 크레이터의 해 질 녘',
    sunlight: '햇빛 = 여러 색이 섞인 빛', air: '공기', blueAll: '파란빛은 사방으로',
    blueSky: '맑은 낮의 파란 하늘',
    noonPath: '한낮: 짧은 길', duskPath: '해 질 녘: 긴 길', redLeft: '파란빛은 흩어지고 붉은빛이 남는다',
    pressure: '땅의 기압', earthBar: '지구 1', marsBar: '화성 · 100분의 1도 안 된다',
    fineDust: '밀가루처럼 고운 먼지', rust: '녹슨 쇠 빛깔',
    pathfinder: '패스파인더가 본 한낮 (1997)', orangeSky: '누런 주황빛 낮 하늘', spread: '노란빛 · 붉은빛은 하늘 곳곳으로',
    grain: '먼지 알갱이', wide: '노랑 · 빨강: 넓게', narrow: '파랑: 가던 쪽에 가깝게',
    spirit: '스피릿 · 2005년', glow: '해 둘레의 파란 빛무리',
    sunEarth: '지구에서 본 해', sunMars: '화성에서 본 해', twoThirds: '지름 3분의 2쯤',
    twilight: '해 진 뒤, 길게는 2시간',
    insight: '인사이트 · 2019년', howHigh: '노을로 먼지의 높이를 잰다',
    someday: '언젠가, 화성의 파란 노을',
  };

  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#05050c'); g.addColorStop(0.5, '#100c1c'); g.addColorStop(1, '#06050a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.2 + 0.3 * (0.5 + 0.5 * Math.sin(T * 0.7 + ph))})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A photo over the whole screen; fx, fy: the point of it kept in view (shares of its width and
  // height) at py of the screen's height; zoom from z0 to z1 between from and from + len; dim:
  // darkened under diagrams. Returns the map from the picture's shares to the screen, or null
  // while it loads.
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
  // A picture cut to fill the box (x, y, w, h), keeping (fx, fy) of it in view; a thin frame.
  function tile(name, x, y, w, h, fx = 0.5, fy = 0.5, a = 1) {
    const im = art[name];
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#0a0a12'; ctx.fillRect(x, y, w, h);
    if (im) {
      const s = Math.max(w / im.width, h / im.height);
      const iw = im.width * s, ih = im.height * s;
      const ix = Math.min(x, Math.max(x + w - iw, x + w / 2 - fx * iw)), iy = Math.min(y, Math.max(y + h - ih, y + h / 2 - fy * ih));
      ctx.drawImage(im, ix, iy, iw, ih);
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }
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
  // A glowing sun (cx, cy, r): white core, a soft halo of the given colour.
  function sun(cx, cy, r, halo = WHITE, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3.2);
    g.addColorStop(0, rgba(halo, 0.55)); g.addColorStop(1, rgba(halo, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Dust drifting across the screen, rust-coloured.
  function dustMotes(W, H, T, a = 1) {
    for (const [x, y, r, ph] of motes) {
      const px = ((x + T * 0.012 * (0.5 + r * 0.3)) % 1) * W, py = (y + 0.02 * Math.sin(T * 0.5 + ph)) * H;
      ctx.fillStyle = rgba([225, 150, 100], a * (0.25 + 0.25 * Math.sin(T + ph) ** 2));
      ctx.beginPath(); ctx.arc(px, py, r * dpr, 0, Math.PI * 2); ctx.fill();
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
    for (const d of L.slice(2, 15)) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    // (Names stand above the caption box, which starts at 76% of the height.)
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(14, Math.floor(T / 9) + 1));
    const from = L[line];

    if (T < L[2]) {
      // 1: four tiles: Earth's blue day and red sunset above, Mars's orange day and blue sunset
      // below; the Mars row comes in second.
      space(W, H, T);
      const gap = 10 * dpr, top = Math.max(TOP + 44 * dpr, H * 0.14), bottom = H * 0.7;
      const tw = (W - gap * 3) / 2, th = (bottom - top - gap - 30 * dpr) / 2;
      const rows = [[w.earth, 'blueDay', 'earthSunset', 0.5, 0.45], [w.mars, 'noon', 'curiosity', 0.5, 0.55]];
      rows.forEach(([who, a, b], r) => {
        const k = r ? smooth(3, 4, T) : smooth(0, 0.8, T);
        const y = top + r * (th + gap + 30 * dpr) + 22 * dpr;
        tile(a, gap, y, tw, th, 0.5, r ? 0.45 : 0.3, k);
        tile(b, gap * 2 + tw, y, tw, th, r ? 0.36 : 0.5, r ? 0.45 : 0.5, k);
        if (k > 0.3) {
          label(1 + r * 3, who, W / 2, y - 12 * dpr, rgba(GOLD, 1), 15);
          label(2 + r * 3, w.day, gap + tw / 2, y + th - 14 * dpr, '#ffffff', 13, 'center', true);
          label(3 + r * 3, w.sunset, gap * 2 + tw * 1.5, y + th - 14 * dpr, rgba(r ? BLUE : RED, 1), 13, 'center', true);
        }
      });
    } else if (line === 2) {
      // 2: Curiosity's photo, closing on the Sun and its blue glow.
      const at = photo('curiosity', T, from, { fx: 0.35, fy: 0.55, py: 0.45, z0: 1, z1: 1.18, len: 9 });
      if (at && T > from + 3) { const [sx, sy] = at(0.345, 0.585); ring(sx, sy, S * 0.12, BLUE, smooth(from + 3, from + 3.8, T), [6, 5]); }
      if (T > from + 0.8) label(8, w.curiosity, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
      if (T > from + 2) label(9, w.gale, W / 2, low + step, '#ffffff', 13, 'center', true);
    } else if (line === 3) {
      // 3: Earth's air: white sunlight from the left, made of colours; blue scattered every way
      // by the air, the rest going on.
      space(W, H, T);
      const sy = H * 0.42, sx = W * 0.1;
      sun(sx, sy, S * 0.06);
      const k = smooth(from + 0.5, from + 2, T);
      const cols = [RED, ORANGE, YELLOW, [140, 220, 140], BLUE, [170, 130, 255]];
      cols.forEach((c, i) => {
        const dy = (i - 2.5) * 4 * dpr;
        ctx.strokeStyle = rgba(c, 0.8 * k); ctx.lineWidth = 2.5 * dpr;
        ctx.beginPath(); ctx.moveTo(sx + S * 0.08, sy + dy); ctx.lineTo(sx + S * 0.08 + (W * 0.9 - sx) * k, sy + dy); ctx.stroke();
      });
      const k2 = smooth(from + 3, from + 4, T);
      for (const [mx, my, a0] of molecules) {
        const x = mx * W, y = H * 0.25 + my * H * 0.35;
        ctx.fillStyle = rgba(WHITE, 0.5 * k2); ctx.beginPath(); ctx.arc(x, y, 2.5 * dpr, 0, Math.PI * 2); ctx.fill();
        const run = ((T - from - 3) * 0.6 + a0) % 1;
        if (k2 > 0) for (let j = 0; j < 3; j++) {
          const a = a0 + (j * Math.PI * 2) / 3, d = S * 0.05 * (0.3 + run);
          ctx.fillStyle = rgba(BLUE, 0.8 * k2 * (1 - run));
          ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 * dpr, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (T > from + 1) label(10, w.sunlight, W / 2, Math.max(TOP + 24 * dpr, sy - S * 0.2), '#ffffff', 13, 'center', true);
      if (k2 > 0.3) label(11, w.air, W * 0.62, H * 0.66, rgba(WHITE, 1), 13);
      if (T > from + 4.5) label(12, w.blueAll, W / 2, H * 0.66 + step, rgba(BLUE, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: the painting: a clear blue day.
      photo('blueDay', T, from, { fx: 0.5, fy: 0.3, py: 0.3 });
      if (T > from + 1.5) label(13, w.blueSky, W / 2, low, rgba(BLUE, 1), 15, 'center', true);
    } else if (line === 5) {
      // 5: a sunset over the sea, darkened; over it the Earth's edge and its air, the short path
      // at noon and the long one at sunset, where the blue falls away and the red goes on.
      photo('earthSunset', T, from, { fx: 0.5, fy: 0.55, py: 0.45, dim: 0.45 });
      const R = W * 1.6, cx = W / 2, cy = H * 0.55 + R, band = S * 0.09;
      ctx.save();
      ctx.fillStyle = 'rgba(120, 180, 255, 0.16)';
      ctx.beginPath(); ctx.arc(cx, cy, R + band, 0, Math.PI * 2); ctx.arc(cx, cy, R, 0, Math.PI * 2, true); ctx.fill();
      ctx.strokeStyle = 'rgba(120, 180, 255, 0.5)'; ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); ctx.arc(cx, cy, R + band, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
      ctx.restore();
      const ox = W * 0.42, oy = cy - Math.sqrt(R * R - (ox - cx) ** 2);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ox, oy, 4 * dpr, 0, Math.PI * 2); ctx.fill();
      const k1 = smooth(from + 0.5, from + 1.5, T), k2 = smooth(from + 2.5, from + 4, T);
      arrow(ox, oy - band * 2.2, ox, oy - 6 * dpr, BLUE, k1);
      // The sunset ray: in from the right, nearly flat, a long way through the air; blue dots
      // fall off it along the way and it reaches the eye red.
      const x0 = W * 0.96, y0 = oy - band * 0.7;
      const n = 7;
      for (let i = 0; i < n; i++) {
        const u = i / n, x = x0 + (ox - x0) * u, y = y0 + (oy - y0) * u;
        const shown = k2 * n - i;
        if (shown <= 0) break;
        ctx.strokeStyle = rgba(u < 0.5 ? [255, 240, 230] : [255, 180 - u * 100, 120 - u * 60], 0.9);
        ctx.lineWidth = 3 * dpr;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (ox - x0) / n * Math.min(1, shown), y + (oy - y0) / n * Math.min(1, shown)); ctx.stroke();
        ctx.fillStyle = rgba(BLUE, 0.8 * Math.min(1, shown));
        ctx.beginPath(); ctx.arc(x + 4 * dpr, y - 8 * dpr - ((T * 8 + i * 3) % 6) * dpr, 2.2 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      if (k2 >= 1) { ctx.fillStyle = rgba(RED, 1); ctx.beginPath(); ctx.arc(ox, oy, 6 * dpr, 0, Math.PI * 2); ctx.fill(); }
      if (k1 > 0.3) label(14, w.noonPath, ox, oy - band * 2.2 - 14 * dpr, rgba(BLUE, 1), 13, 'center', true);
      if (k2 > 0.3) label(15, w.duskPath, W * 0.76, y0 - 22 * dpr, rgba(GOLD, 1), 13, 'center', true);
      if (T > from + 5) label(16, w.redLeft, W / 2, low + step, '#ffffff', 13, 'center', true);
    } else if (line === 6) {
      // 6: Mars and its thin air: the ground pressure beside Earth's, under 1/100.
      space(W, H, T);
      const r = Math.min(W * 0.22, H * 0.12), cy = Math.max(TOP + r + 24 * dpr, H * 0.28);
      disc('mars', W / 2, cy, r, 1.19);
      const bx = W * 0.18, bw = W * 0.64, bh = 14 * dpr, by = cy + r + 44 * dpr;
      const k = smooth(from + 2, from + 3.5, T);
      label(17, w.pressure, W / 2, by - 24 * dpr, rgba(GOLD, 1), 14);
      ctx.fillStyle = rgba(BLUE, 0.85); ctx.fillRect(bx, by, bw * k, bh);
      ctx.fillStyle = rgba(ORANGE, 0.95); ctx.fillRect(bx, by + bh * 2.6, Math.max(2 * dpr, bw * 0.006 * k), bh);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = dpr; ctx.strokeRect(bx, by + bh * 2.6, bw, bh);
      if (k > 0.2) {
        label(18, w.earthBar, bx, by + bh / 2 - 0 * dpr, '#ffffff', 12, 'right');
        label(19, w.marsBar, bx + 8 * dpr, by + bh * 3.1 + 20 * dpr, rgba(ORANGE, 1), 13, 'left');
      }
    } else if (line === 7) {
      // 7: the painting: Mars at noon in fine dust; dust drifting over it.
      photo('dust', T, from, { fx: 0.5, fy: 0.35, py: 0.35, z0: 1.05, z1: 1.12 });
      dustMotes(W, H, T, smooth(from, from + 1.5, T));
      if (T > from + 1) label(20, w.fineDust, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
      if (T > from + 4) label(21, w.rust, W / 2, low + step, rgba(ORANGE, 1), 13, 'center', true);
    } else if (line === 8) {
      // 8: yellow and red spread over the sky: the dust painting dimmed, Pathfinder's noon strip
      // over it, yellow and red arrows fanning out.
      photo('dust', T, from, { fx: 0.5, fy: 0.35, py: 0.35, z0: 1.12, z1: 1.15, dim: 0.35 });
      dustMotes(W, H, T, 0.6);
      const im = art.noon;
      const sw = W * 0.92, sh = im ? (sw * im.height) / im.width : sw * 0.24, sx = (W - sw) / 2, sy = H * 0.42;
      tile('noon', sx, sy, sw, sh, 0.5, 0.5, smooth(from + 0.5, from + 1.5, T));
      const k = smooth(from + 3, from + 4.5, T);
      const cx = W / 2, cy = sy - S * 0.15;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9;
        arrow(cx, cy, cx + Math.cos(a) * S * 0.2 * k, cy + Math.sin(a) * S * 0.14 * k, i % 2 ? RED : YELLOW, 0.85 * k, 2);
      }
      if (k > 0) { ctx.fillStyle = rgba([210, 140, 95], 1); ctx.beginPath(); ctx.arc(cx, cy, 5 * dpr, 0, Math.PI * 2); ctx.fill(); }
      if (T > from + 1) label(22, w.pathfinder, W / 2, sy + sh + 16 * dpr, '#ffffff', 12, 'center', true);
      if (T > from + 3) label(23, w.spread, W / 2, low + step * 0.6, rgba(YELLOW, 1), 13, 'center', true);
      if (T > from + 5) label(24, w.orangeSky, W / 2, low + step * 1.6, rgba(ORANGE, 1), 15, 'center', true);
    } else if (line === 9) {
      // 9: one dust grain, light in from the left; yellow and red leave it in a wide fan, blue in
      // a narrow one, close to its way.
      space(W, H, T);
      const cx = W * 0.4, cy = H * 0.4, gr = S * 0.05;
      const k0 = smooth(from + 0.3, from + 1.3, T);
      arrow(W * 0.04, cy, cx - gr * 1.4, cy, WHITE, k0, 3);
      const g = ctx.createRadialGradient(cx - gr * 0.3, cy - gr * 0.3, gr * 0.1, cx, cy, gr);
      g.addColorStop(0, '#e9a476'); g.addColorStop(1, '#8a4a2c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, gr, 0, Math.PI * 2); ctx.fill();
      const k1 = smooth(from + 2, from + 3.5, T), k2 = smooth(from + 4.5, from + 6, T);
      for (let i = 0; i < 7; i++) {
        const a = (i / 6 - 0.5) * Math.PI * 1.2;
        arrow(cx + Math.cos(a) * gr * 1.3, cy + Math.sin(a) * gr * 1.3, cx + Math.cos(a) * S * 0.36, cy + Math.sin(a) * S * 0.36, i % 2 ? RED : YELLOW, 0.8 * k1, 2);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 3 - 0.5) * Math.PI * 0.22;
        arrow(cx + Math.cos(a) * gr * 1.3, cy + Math.sin(a) * gr * 1.3, cx + Math.cos(a) * S * 0.5, cy + Math.sin(a) * S * 0.5, BLUE, k2, 3);
      }
      label(25, w.grain, cx, cy + gr + 16 * dpr, '#ffffff', 12);
      if (k1 > 0.3) label(26, w.wide, W / 2, low, rgba(YELLOW, 1), 14, 'center', true);
      if (k2 > 0.3) label(27, w.narrow, W / 2, low + step, rgba(BLUE, 1), 15, 'center', true);
    } else if (line === 10) {
      // 10: Spirit's sunset: the blue glow round the Sun, ringed.
      const at = photo('spirit', T, from, { fx: 0.57, fy: 0.62, py: 0.45, z0: 1, z1: 1.12 });
      if (at && T > from + 2) { const [sx, sy] = at(0.57, 0.58); ring(sx, sy, S * 0.26, BLUE, smooth(from + 2, from + 2.8, T), [6, 5]); }
      if (T > from + 0.8) label(28, w.spirit, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 2) label(29, w.glow, W / 2, low + step, rgba(BLUE, 1), 15, 'center', true);
    } else if (line === 11) {
      // 11: the Sun from Earth and from Mars: two thirds of the width across.
      space(W, H, T);
      const r = Math.min(W * 0.14, H * 0.09), cy = Math.max(TOP + r * 2.6, H * 0.36);
      sun(W * 0.28, cy, r, YELLOW);
      const k = smooth(from + 2, from + 3, T);
      sun(W * 0.72, cy, r * (2 / 3), BLUE, k);
      label(30, w.sunEarth, W * 0.28, cy + r * 1.9, '#ffffff', 13);
      if (k > 0.3) label(31, w.sunMars, W * 0.72, cy + r * 1.9, '#ffffff', 13);
      if (T > from + 4) label(32, w.twoThirds, W / 2, cy + r * 1.9 + step * 1.6, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 12) {
      // 12: the painting: long after sunset, a faint blue still over the hills.
      photo('twilight', T, from, { fx: 0.5, fy: 0.35, py: 0.35 });
      if (T > from + 1.5) label(33, w.twilight, W / 2, low, rgba(BLUE, 1), 15, 'center', true);
    } else if (line === 13) {
      // 13: InSight's sunset; how high the dust stands, read from such pictures.
      const at = photo('insight', T, from, { fx: 0.55, fy: 0.2, py: 0.3, z0: 1.05, z1: 1.1 });
      if (at && T > from + 3) {
        const [hx, hy] = at(0.32, 0.2), k = smooth(from + 3, from + 4, T);
        arrow(hx, hy, hx, hy - S * 0.22 * k, GOLD, k, 2);
      }
      if (T > from + 0.8) label(34, w.insight, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3) label(35, w.howHigh, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else {
      // 14: the painting: someone in a spacesuit watching a blue sunset.
      photo('watcher', T, from, { fx: 0.5, fy: 0.35, py: 0.35, z0: 1.12, z1: 1, len: 9 });
      if (T > from + 2) label(36, w.someday, W / 2, low, rgba(BLUE, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
