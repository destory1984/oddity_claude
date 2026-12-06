// How big is a shooting star? (the user, 2026-12-07: "2번", "만들어"; the captions checked twice
// by GPT, assets/codex/meteor/check1-answer.md, check2-answer.md). Real photos wherever there is
// one (Wikimedia Commons): the Perseids over Spruce Knob, West Virginia, 2015 and 2021 (NASA,
// Bill Ingalls, public domain); a Perseid seen from the space station (NASA, Ron Garan, 2011,
// public domain); Perseids under the airglow from the station (NASA, Scott Kelly, 2015, public
// domain); comet NEOWISE (NASA, Bill Ingalls, 2020, public domain); the Earth's air at sunset from
// the station (NASA, Expedition 23, public domain); a fireball over Kitt Peak (Spacewatch/Arizona
// Board of Regents/KPNO/NOIRLab/NSF/AURA, CC BY 4.0); cosmic spherules under a microscope (Shaw
// Street, CC BY-SA 3.0). Drawn diagrams for sizes, the dust trail, speeds and heights.
//   wish:   a shooting star, a wish; how big was the thing that made the light?
//   dust:   a grain of sand; a comet's or an asteroid's crumb; the comet's dust; the trail; Perseids.
//   speed:  fast: 11 to 72 km a second; about 100 km up; the gas and air glow; seen far away.
//   fall:   fireballs; tens of tonnes a day; grains found in a city's roof gutters; the wish.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  wish: [0, 18],
  dust: [18, 63],
  speed: [63, 108],
  fall: [108, 144],
};
export const END = 144;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [6.5, 9],
  [13, 18],
  [19.8, 27],
  [28.63, 36],
  [39.59, 45],
  [49.41, 54],
  [57.12, 63],
  [63.67, 72],
  [71.49, 81],
  [77.99, 90],
  [86.15, 99],
  [96.13, 108],
  [103.74, 117],
  [112.43, 126],
  [120.41, 135],
  [129.97, END],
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
const GOLD = [255, 210, 120], BLUE = [120, 180, 255], WHITE = [245, 245, 250], CYAN = [140, 230, 255], ORANGE = [255, 170, 100], GREEN = [150, 235, 160], SAND = [222, 190, 140];

export function createMeteorStage(canvas, { maxDpr = 2 } = {}) {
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
    p2015: 'assets/meteor/perseid2015.webp', p2021: 'assets/meteor/perseid2021.webp', garan: 'assets/meteor/issGaran.webp',
    kelly: 'assets/meteor/issKelly.webp', neowise: 'assets/meteor/neowise.webp', limb: 'assets/meteor/issLimb.webp',
    fireball: 'assets/meteor/fireball.webp', spherules: 'assets/meteor/spherules.webp', composite: 'assets/meteor/perseidsComposite.webp',
  };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 61;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 220 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // Grains along the comet's dust trail (place along it, spread across it, size).
  const trail = Array.from({ length: 160 }, () => [rnd(), (rnd() - 0.5) * 2, 0.6 + rnd() * 1.2]);
  // Falling dust over the station's photo (x share, phase, speed).
  const fall = Array.from({ length: 60 }, () => [rnd(), rnd(), 0.6 + rnd() * 0.8]);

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
    perseids15: '페르세우스 유성우 · 2015년 8월', wish: '소원을 비는 순간', howBig: '이 빛을 낸 알갱이는?',
    sand: '모래알 · 약 1mm', pebble: '작은 자갈 · 약 1cm', finger: '손가락 끝', alsoMeteor: '이만 해도 별똥별이 된다',
    garan: '우주정거장에서 내려다본 별똥별 · 2011년 8월', notStar: '별이 아니라 우주의 부스러기',
    neowise: '네오와이즈 혜성 · 2020년 7월', dustTail: '먼지 꼬리', sun: '태양', comet: '혜성',
    dustTrail: '혜성이 남긴 먼지 길', earthOrbit: '지구가 도는 길', shower: '여기를 지날 때 유성우',
    composite: '페르세우스 유성우 · 여러 장을 겹친 사진', perseids21: '페르세우스 유성우 · 2021년 8월', swiftTuttle: '스위프트-터틀 혜성이 남긴 먼지',
    fast: '아주 빠르다', bullet: '총알 · 초속 약 1km', meteorSlow: '별똥별 · 초속 11km', meteorFast: '별똥별 · 초속 72km',
    times: '10배 → 70배',
    everest: '에베레스트 · 9km', plane: '여객기 · 10km', glowBand: '별똥별이 빛나는 곳 · 100km쯤', iss: '우주정거장 · 약 400km', ground: '땅',
    grain: '알갱이', hotGas: '알갱이에서 나온 뜨거운 기체', air: '둘레의 공기도 함께 빛난다',
    far: '수백 km 떨어진 곳에서도 보인다',
    fireball: '화구(fireball) · 미국 애리조나 키트피크 천문대', brighter: '드물게는 보름달보다 밝다',
    kelly: '우주정거장에서 본 별똥별 · 2015년 8월', tons: '날마다 수십 톤',
    spherules: '녹았다 굳은 미세 운석 · 현미경 사진', tiny: '0.3mm', gutter: '도시 지붕의 빗물받이에서도',
    maybe: '어쩌면 모래알 하나',
  };

  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#05050c'); g.addColorStop(0.5, '#0c0e1c'); g.addColorStop(1, '#06050a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.2 + 0.3 * (0.5 + 0.5 * Math.sin(T * 0.7 + ph))})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A photo over the whole screen (see render/sunColorStage.js photo()).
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
  // A streak of light from (x0, y0) toward (x1, y1), drawn to share k of its length: a bright
  // head, a fading tail; glow: the width of the halo.
  function streak(x0, y0, x1, y1, k, a = 1, glow = 1, col = WHITE) {
    if (a <= 0 || k <= 0) return;
    const hx = x0 + (x1 - x0) * k, hy = y0 + (y1 - y0) * k;
    const tx = x0 + (x1 - x0) * Math.max(0, k - 0.55), ty = y0 + (y1 - y0) * Math.max(0, k - 0.55);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.lineCap = 'round';
    const g = ctx.createLinearGradient(tx, ty, hx, hy);
    g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.95));
    ctx.strokeStyle = g;
    ctx.shadowColor = rgba(CYAN, 0.9); ctx.shadowBlur = 14 * dpr * glow;
    ctx.lineWidth = 3 * dpr * glow;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx, hy, 2.6 * dpr * glow, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function bar(x, y, w, h, col, a) {
    if (a <= 0 || w <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = rgba(col, 0.9);
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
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
    for (const n of [3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16]) { const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    // (Names stand above the caption box, which starts at 76% of the height.)
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(16, Math.floor(T / 9) + 1));
    const from = L[line];

    if (T < L[3]) {
      // 1 → 2: the Perseids of 2015; the camera closes on the long streak; a ring, a question.
      const at = photo('p2015', T, 0, { fx: 0.45, fy: 0.16, py: 0.34, z0: 1, z1: 1.35, len: 18 });
      if (at && T > 9.5) { const [sx, sy] = at(0.445, 0.14); ring(sx, sy, S * 0.16, GOLD, smooth(9.5, 10.3, T), [6, 5]); }
      if (T > 0.8) label(1, w.perseids15, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > 3 && T < 9) label(2, w.wish, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      if (T > 11) label(3, w.howBig, W / 2, low + step, rgba(GOLD, 1), 16, 'center', true);
    } else if (line === 3) {
      // 3: true sizes side by side, magnified alike: a grain of sand, a small pebble, a fingertip.
      space(W, H, T);
      const cy = Math.max(TOP + S * 0.3, H * 0.36), mm = S * 0.02;
      const k1 = smooth(from + 0.3, from + 1.2, T), k2 = smooth(from + 3.5, from + 4.4, T), kf = smooth(from + 0.8, from + 1.8, T);
      // The fingertip: a rounded tip of skin, 15 mm wide, on the right.
      ctx.save(); ctx.globalAlpha *= kf;
      ctx.fillStyle = '#d9a98a'; ctx.strokeStyle = 'rgba(120, 70, 50, 0.8)'; ctx.lineWidth = 2 * dpr;
      const fx = W * 0.8, fw = mm * 15;
      ctx.beginPath(); ctx.moveTo(fx - fw / 2, cy + fw); ctx.lineTo(fx - fw / 2, cy); ctx.arc(fx, cy, fw / 2, Math.PI, 0); ctx.lineTo(fx + fw / 2, cy + fw); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 240, 230, 0.55)'; ctx.beginPath(); ctx.ellipse(fx, cy - fw * 0.12, fw * 0.3, fw * 0.36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (kf > 0.3) label(4, w.finger, fx, cy - fw / 2 - 16 * dpr, '#ffffff', 13);
      // The grain (1 mm) and the pebble (10 mm), glowing faintly as if about to burn.
      const gx = W * 0.16, px = W * 0.45;
      ctx.save(); ctx.globalAlpha *= k1; ctx.fillStyle = rgba(SAND, 1);
      ctx.beginPath(); ctx.arc(gx, cy + fw * 0.2, mm * 0.5 + dpr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ring(gx, cy + fw * 0.2, S * 0.05, GOLD, k1, [4, 4]);
      if (k1 > 0.3) label(5, w.sand, gx, cy + fw * 0.2 + S * 0.05 + 16 * dpr, rgba(GOLD, 1), 13);
      ctx.save(); ctx.globalAlpha *= k2; ctx.fillStyle = '#8f8a84';
      ctx.beginPath(); ctx.ellipse(px, cy + fw * 0.2, mm * 5, mm * 4.2, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(px - mm * 1.5, cy + fw * 0.2 - mm * 1.5, mm * 1.6, mm * 1, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (k2 > 0.3) label(6, w.pebble, px, cy + fw * 0.2 + mm * 5 + 18 * dpr, '#ffffff', 13);
      if (T > from + 5.5) label(7, w.alsoMeteor, W / 2, Math.max(low, cy + fw * 1.2), rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: Ron Garan's Perseid under the station, ringed.
      const at = photo('garan', T, from, { fx: 0.555, fy: 0.48, py: 0.38, z0: 1, z1: 1.18 });
      if (at && T > from + 2) { const [sx, sy] = at(0.555, 0.481); ring(sx, sy, S * 0.09, GOLD, smooth(from + 2, from + 2.8, T), [6, 5]); }
      if (T > from + 0.8) label(8, w.garan, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(9, w.notStar, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 5) {
      // 5: comet NEOWISE and its dust tail.
      const at = photo('neowise', T, from, { fx: 0.495, fy: 0.8, py: 0.4, z0: 1, z1: 1.12 });
      if (at && T > from + 2.5) { const [sx, sy] = at(0.497, 0.8); ring(sx, sy, S * 0.12, GOLD, smooth(from + 2.5, from + 3.3, T), [6, 5]); }
      if (T > from + 0.8) label(10, w.neowise, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3) label(11, w.dustTail, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 6) {
      // 6: from above: the Sun, a comet's long orbit with its dust strung along it, and the
      // Earth's round path crossing it; the Earth comes round to the crossing and sparks fly;
      // then a photo of a shower (many frames laid together) takes over.
      const kp = smooth(from + 5.2, from + 6, T), base = ctx.globalAlpha;
      ctx.globalAlpha = base * (1 - kp);
      if (kp < 1) {
      space(W, H, T);
      const cx = W * 0.5, cy = Math.max(TOP + S * 0.4, H * 0.4), R = S * 0.3;
      ctx.save();
      ctx.fillStyle = '#fff3c8'; ctx.shadowColor = 'rgba(255, 220, 120, 0.9)'; ctx.shadowBlur = 24 * dpr;
      ctx.beginPath(); ctx.arc(cx, cy, S * 0.035, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (kp < 0.5) label(12, w.sun, cx, cy + S * 0.035 + 14 * dpr, rgba(GOLD, 1), 12);
      ctx.strokeStyle = 'rgba(140, 200, 255, 0.55)'; ctx.lineWidth = 1.6 * dpr; ctx.setLineDash([5 * dpr, 6 * dpr]);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      // The dust left along the comet's path: a long curved band from the upper right, across
      // the Earth's path at the crossing, in toward the Sun.
      const hit = -0.75, qx = cx + R * Math.cos(hit), qy = cy + R * Math.sin(hit);
      const ax = W * 1.02, ay = Math.max(TOP, cy - R * 1.6), zx = cx - R * 0.35, zy = cy + R * 0.3;
      const kd = smooth(from + 0.3, from + 2, T);
      const along = (u) => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; const mx = 2 * qx - (ax + zx) / 2, my = 2 * qy - (ay + zy) / 2; return [a * ax + b * mx + c * zx, a * ay + b * my + c * zy]; };
      for (const [u, v, r] of trail) {
        const [x, y] = along(u);
        ctx.fillStyle = rgba(SAND, 0.75 * kd); ctx.beginPath(); ctx.arc(x + v * S * 0.012, y - v * S * 0.012, r * dpr, 0, Math.PI * 2); ctx.fill();
      }
      if (kd > 0.4 && kp < 0.5) { const [lx, ly] = along(0.18); label(13, w.dustTrail, Math.min(lx, W * 0.7), ly - 22 * dpr, rgba(SAND, 1), 13, 'center', true); }
      if (kp < 0.5) label(14, w.earthOrbit, cx - R * 0.72, cy - R * 0.72 - 14 * dpr, rgba(BLUE, 1), 12, 'center', true);
      const ka = smooth(from + 0.8, from + 3.8, T), ang = hit - 1.6 + 1.6 * ka;
      const ox = cx + R * Math.cos(ang), oy = cy + R * Math.sin(ang);
      ctx.fillStyle = '#5aa0ff'; ctx.beginPath(); ctx.arc(ox, oy, S * 0.025, 0, Math.PI * 2); ctx.fill();
      if (ka > 0.95) {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + T * 2, d = S * (0.04 + ((T * 0.8 + i * 0.13) % 1) * 0.05);
          streak(ox + Math.cos(a) * d * 1.8, oy + Math.sin(a) * d * 1.8, ox + Math.cos(a) * d, oy + Math.sin(a) * d, 1, 0.8, 0.5);
        }
        if (kp < 0.5) label(15, w.shower, W / 2, low + step * 0.6, rgba(GOLD, 1), 15, 'center', true);
      }
      }
      if (kp > 0) {
        ctx.globalAlpha = base * kp;
        photo('composite', T, from + 5.2, { fx: 0.5, fy: 0.5, py: 0.5, z0: 1, z1: 1.04, len: 4 });
        if (kp > 0.5) label(39, w.composite, W / 2, low, '#ffffff', 13, 'center', true);
      }
      ctx.globalAlpha = base;
    } else if (line === 7) {
      // 7: the Perseids of 2021 over the trees.
      const at = photo('p2021', T, from, { fx: 0.62, fy: 0.27, py: 0.34, z0: 1, z1: 1.2 });
      if (at && T > from + 2) { const [sx, sy] = at(0.625, 0.27); ring(sx, sy, S * 0.13, GOLD, smooth(from + 2, from + 2.8, T), [6, 5]); }
      if (T > from + 0.8) label(16, w.perseids21, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3) label(17, w.swiftTuttle, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 8 || line === 9) {
      // 8 → 9: a grain racing in (8), then the speeds as bars: a fast bullet, a slow meteor, a
      // fast one (9).
      space(W, H, T);
      const t8 = T - L[8];
      if (line === 8) {
        for (let i = 0; i < 3; i++) {
          const k = ((t8 * 0.45 + i * 0.37) % 1);
          const x0 = W * (0.9 - i * 0.2), y0 = H * (0.12 + i * 0.08);
          streak(x0, y0, x0 - W * 0.7, y0 + H * 0.4, k, 1 - smooth(0.85, 1, k), 1.2);
        }
        if (T > from + 2) label(18, w.fast, W / 2, low, rgba(GOLD, 1), 16, 'center', true);
      } else {
        const x = W * 0.08, full = W * 0.84, y0 = Math.max(TOP + 50 * dpr, H * 0.2), gap = S * 0.17, bh = 12 * dpr;
        const rows = [[1, w.bullet, WHITE], [11, w.meteorSlow, CYAN], [72, w.meteorFast, GOLD]];
        rows.forEach(([v, name, col], i) => {
          const k = smooth(from + 0.4 + i * 1.3, from + 1.6 + i * 1.3, T);
          const y = y0 + i * gap;
          if (k > 0.05) label(19 + i, name, x, y - 14 * dpr, rgba(col, 1), 13, 'left');
          bar(x, y, Math.max(bh, (full * v) / 72) * k, bh, col, k);
          // (A small mover on each bar, at its own pace.)
          if (k >= 1) { const p = ((T * v) / 30) % 1; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + ((full * v) / 72) * p, y + bh / 2, 3 * dpr, 0, Math.PI * 2); ctx.fill(); }
        });
        if (T > from + 4.5) label(22, w.times, W / 2, y0 + gap * 2.8, rgba(GOLD, 1), 18, 'center', true);
      }
    } else if (line === 10) {
      // 10: a height scale over the station's photo of the air's thin blue edge: Everest, an
      // airliner, the glowing band about 100 km up, the station far above.
      photo('limb', T, from, { fx: 0.5, fy: 0.55, py: 0.58, z0: 1.1, z1: 1.18, dim: 0.35 });
      const gy = H * 0.7, top = Math.max(TOP + 30 * dpr, H * 0.12), per = (gy - top) / 130;
      const x = W * 0.16;
      const k = smooth(from + 0.3, from + 1.5, T);
      ctx.save(); ctx.globalAlpha *= k;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, top); ctx.stroke();
      ctx.restore();
      const kb = smooth(from + 2.5, from + 3.5, T);
      ctx.save(); ctx.globalAlpha *= kb;
      const b0 = gy - 120 * per, b1 = gy - 80 * per;
      const g = ctx.createLinearGradient(0, b0, 0, b1);
      g.addColorStop(0, 'rgba(140, 230, 255, 0)'); g.addColorStop(0.5, 'rgba(140, 230, 255, 0.3)'); g.addColorStop(1, 'rgba(140, 230, 255, 0)');
      ctx.fillStyle = g; ctx.fillRect(x, b0, W - x, b1 - b0);
      ctx.restore();
      if (kb > 0) for (let i = 0; i < 3; i++) {
        const kk = ((T - from) * 0.5 + i * 0.33) % 1, sx = W * (0.45 + i * 0.18);
        streak(sx, gy - 125 * per, sx - W * 0.12, gy - 85 * per, kk, kb * (1 - smooth(0.8, 1, kk)), 0.8);
      }
      if (k > 0.3) {
        label(23, w.ground, x + 8 * dpr, gy, '#ffffff', 12, 'left');
        label(24, w.everest, x + 8 * dpr, gy - 9 * per - 8 * dpr, '#ffffff', 11, 'left');
        label(25, w.plane, x + 8 * dpr, gy - 10 * per - 24 * dpr, '#ffffff', 11, 'left');
        arrow(x, top + 30 * dpr, x, top, WHITE, 1);
        label(26, w.iss, x + 8 * dpr, top + 4 * dpr, '#ffffff', 12, 'left');
      }
      if (kb > 0.3) label(27, w.glowBand, W / 2 + W * 0.08, gy - 100 * per, rgba(CYAN, 1), 14, 'center', true);
    } else if (line === 11) {
      // 11: the grain, magnified, and the glow round it: hot gas boiled off it and the air it
      // tears through, far larger than the grain itself.
      space(W, H, T);
      const cy = Math.max(TOP + S * 0.32, H * 0.36), hx = W * 0.32;
      const kg = smooth(from + 2, from + 4, T);
      ctx.save();
      const len = W * 0.6;
      const g = ctx.createLinearGradient(hx, cy, hx + len, cy - len * 0.35);
      g.addColorStop(0, rgba(CYAN, 0.75 * kg)); g.addColorStop(0.4, rgba(GREEN, 0.35 * kg)); g.addColorStop(1, rgba(GREEN, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(hx - S * 0.05, cy);
      ctx.quadraticCurveTo(hx, cy - S * 0.08, hx + len, cy - len * 0.35 - S * 0.12);
      ctx.lineTo(hx + len, cy - len * 0.35 + S * 0.12);
      ctx.quadraticCurveTo(hx, cy + S * 0.08, hx - S * 0.05, cy);
      ctx.fill();
      const halo = ctx.createRadialGradient(hx, cy, 0, hx, cy, S * 0.12);
      halo.addColorStop(0, rgba(WHITE, 0.9 * kg)); halo.addColorStop(1, rgba(CYAN, 0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(hx, cy, S * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = rgba(ORANGE, 1); ctx.beginPath(); ctx.arc(hx, cy, S * 0.012, 0, Math.PI * 2); ctx.fill();
      arrow(hx - S * 0.18, cy + S * 0.16, hx - S * 0.02, cy + S * 0.02, SAND, smooth(from + 0.5, from + 1.3, T), 2);
      if (T > from + 0.8) label(28, w.grain, hx - S * 0.2, cy + S * 0.2, rgba(SAND, 1), 13);
      if (kg > 0.4) label(29, w.hotGas, W * 0.62, cy - S * 0.3, rgba(CYAN, 1), 13, 'center', true);
      if (T > from + 5) label(30, w.air, W / 2, low, rgba(GREEN, 1), 15, 'center', true);
    } else if (line === 12) {
      // 12: a long streak about 100 km up over the curve of the ground; sight lines from two
      // far-apart watchers meet it.
      space(W, H, T);
      const R = W * 2.4, cx = W / 2, cy = H * 0.68 + R;
      ctx.fillStyle = '#0d1a2c'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(120, 180, 255, 0.12)'; ctx.beginPath(); ctx.arc(cx, cy, R + S * 0.14, 0, Math.PI * 2); ctx.arc(cx, cy, R, 0, Math.PI * 2, true); ctx.fill();
      const sy = H * 0.68 - S * 0.12, k = smooth(from + 0.3, from + 2.5, T);
      streak(W * 0.62, sy - S * 0.02, W * 0.4, sy + S * 0.02, k, 1, 1.3);
      const mx = W * 0.5, my = sy;
      const ks = smooth(from + 3, from + 4.5, T);
      for (const px of [W * 0.1, W * 0.9]) {
        const py = cy - Math.sqrt(R * R - (px - cx) ** 2);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 3.5 * dpr, 0, Math.PI * 2); ctx.fill();
        if (ks > 0) { ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.8 * ks); ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (mx - px) * ks, py + (my - py) * ks); ctx.stroke(); ctx.restore(); }
      }
      if (ks > 0.5) label(31, w.far, W / 2, Math.max(TOP + 40 * dpr, H * 0.3), rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 13) {
      // 13: the fireball over Kitt Peak.
      photo('fireball', T, from, { fx: 0.33, fy: 0.55, py: 0.4, z0: 1.05, z1: 1.2 });
      if (T > from + 0.8) label(32, w.fireball, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(33, w.brighter, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 14) {
      // 14: Scott Kelly's Perseids under the airglow; dust drifting down; a ring on the streaks.
      const at = photo('kelly', T, from, { fx: 0.4, fy: 0.15, py: 0.3, z0: 1.1, z1: 1.3 });
      if (at && T > from + 1.5) { const [sx, sy] = at(0.405, 0.12); ring(sx, sy, S * 0.1, GOLD, smooth(from + 1.5, from + 2.3, T), [6, 5]); }
      const kd = smooth(from + 3, from + 4, T);
      if (kd > 0) for (const [fx, ph, sp] of fall) {
        const y = (((T - from) * 0.08 * sp + ph) % 1) * H * 0.7;
        ctx.fillStyle = rgba(SAND, 0.6 * kd); ctx.beginPath(); ctx.arc(fx * W, y, 1.4 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      if (T > from + 0.8) label(34, w.kelly, W / 2, low, '#ffffff', 13, 'center', true);
      if (kd > 0.3) label(35, w.tons, W / 2, low + step, rgba(GOLD, 1), 16, 'center', true);
    } else if (line === 15) {
      // 15: melted and frozen grains of cosmic dust under a microscope.
      space(W, H, T);
      const im = art.spherules;
      if (im) {
        const bw = W * 0.92, bh = (bw * im.height) / im.width, bx = (W - bw) / 2, by = Math.max(TOP + 40 * dpr, H * 0.42 - bh / 2);
        const k = smooth(from, from + 1, T), z = 1 + 0.08 * smooth(from, from + 9, T);
        ctx.save(); ctx.globalAlpha *= k;
        ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
        ctx.drawImage(im, bx - (bw * (z - 1)) / 2, by - (bh * (z - 1)) / 2, bw * z, bh * z);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(bx, by, bw, bh);
        if (T > from + 1) label(36, w.spherules, W / 2, by + bh + 20 * dpr, '#ffffff', 13, 'center', true);
        if (T > from + 3.5) label(37, w.gutter, W / 2, by + bh + 20 * dpr + step * 1.2, rgba(GOLD, 1), 15, 'center', true);
      }
    } else {
      // 16: back to the 2015 streak, drawing slowly away.
      const at = photo('p2015', T, from, { fx: 0.45, fy: 0.16, py: 0.34, z0: 1.35, z1: 1, len: 9 });
      if (at && T > from + 2 && T < from + 7) { const [sx, sy] = at(0.445, 0.14); ring(sx, sy, S * 0.12, GOLD, smooth(from + 2, from + 2.8, T) * (1 - smooth(from + 6, from + 7, T)), [6, 5]); }
      if (T > from + 2.5) label(38, w.maybe, W / 2, low, rgba(GOLD, 1), 16, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
