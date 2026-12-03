// Why was Pluto taken off the list of planets? (the user, 2026-12-03: "다음 주제는 명왕성은 왜 행성
// 자리에서 내려왔을까?", "그대로 만들어"; the captions checked by GPT, assets/codex/pluto/check1-answer.md).
// GPT paintings (Tombaugh at the blink comparator, the icy belt, the 2006 vote), the game's own
// photos of the Earth, the Moon, Pluto, Charon, Eris, Ceres and New Horizons, under drawn diagrams.
//   find:   1930, Clyde Tombaugh finds a moving dot; the ninth planet for 76 years.
//   weigh:  first guessed as heavy as the Earth, then lighter and lighter; Charon gives its weight:
//           about 1/500 of the Earth's, smaller than our Moon.
//   orbit:  a long orbit, 1979 → 1999 nearer the Sun than Neptune.
//   crowd:  from 1992 icy bodies beyond Neptune; 2005 Eris, Pluto's size and heavier.
//   rule:   2006, the IAU's three conditions; Pluto meets two, not the third.
//   dwarf:  a dwarf planet with Eris and Ceres: a line was drawn, Pluto did not change.
//   visit:  2015, New Horizons: the heart, ice plains and mountains, a world that changes.
//   end:    Tombaugh's ashes on board: the finder went past at last.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  find: [0, 18],
  weigh: [18, 36],
  orbit: [36, 45],
  crowd: [45, 63],
  rule: [63, 90],
  dwarf: [90, 99],
  visit: [99, 117],
  end: [117, 130],
};
export const END = 130;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [10.02, 9],
  [19.02, 18],
  [28.49, 27],
  [39.08, 36],
  [49.57, 45],
  [58.57, 54],
  [68.75, 63],
  [77.78, 72],
  [90.09, 81],
  [99.09, 90],
  [109.01, 99],
  [119.23, 108],
  [141.23, END],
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
// Within the parts: when each thing comes (one caption each).
const FIND = { nine: 9 };
const WEIGH = { size: 27 };
const CROWD = { eris: 54 };
const RULE = { three: 72, fail: 81 };
const VISIT = { alive: 108 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 205, 90], SKY = [150, 190, 255], RED = [255, 120, 90], GREEN = [140, 230, 160], ICE = [200, 220, 240];
// The eight planets and Pluto: orbit radius (not to scale: evenly spread), size, colour, days a lap (Earth 1).
const PLANETS = [
  [0.17, 0.011, [190, 180, 170], 0.24], [0.25, 0.016, [235, 210, 160], 0.62], [0.33, 0.017, [90, 150, 235], 1], [0.41, 0.013, [215, 110, 80], 1.9],
  [0.53, 0.032, [220, 185, 140], 11.9], [0.64, 0.028, [230, 210, 160], 29.5], [0.74, 0.021, [160, 220, 230], 84], [0.84, 0.02, [90, 120, 230], 165],
];

export function createPlutoStage(canvas, { maxDpr = 2 } = {}) {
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
    tombaugh: 'assets/pluto/tombaugh.webp', kuiper: 'assets/pluto/kuiper.webp', vote: 'assets/pluto/vote.webp',
    earth: 'assets/objectPhotos/earth.webp', moon: 'assets/objectPhotos/moon.webp', pluto: 'assets/objectPhotos/pluto.webp',
    charon: 'assets/objectPhotos/charon.webp', ceres: 'assets/objectPhotos/ceres.webp',
    craft: 'assets/craftPhotos/newHorizons-craft.webp',
  };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 93;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 240 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  const phase0 = PLANETS.map(() => rnd() * Math.PI * 2);
  // Icy bodies along Pluto's way: angle, distance off its path (−1 → 1), size.
  const icy = Array.from({ length: 70 }, () => [rnd() * Math.PI * 2, rnd() * 2 - 1, 0.5 + rnd()]);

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
    tombaugh: '1930 · 클라이드 톰보 (24살)', ninth: '명왕성: 아홉 번째 행성', years: '1930 → 2006: 76년',
    guess: '처음 추정: 지구만큼 무거울까?', lighter: '잴수록 더 가볍다', earth: '지구', moon: '달', pluto: '명왕성', charon: '카론', weight: '무게: 지구의 약 500분의 1',
    neptune: '해왕성', inner: '1979 → 1999: 해왕성보다 안쪽', belt: '1992 → 해왕성 너머 얼음 천체들', eris: '에리스 (2005)', heavier: '에리스가 조금 더 무겁다',
    vote: '2006 · 국제천문연맹', rule1: '① 태양을 돈다', rule2: '② 스스로 당기는 힘으로 둥글다', rule3: '③ 제 길에서 가장 힘센 천체', icy: '제 길의 얼음 천체들',
    dwarf: '왜소행성', ceres: '세레스', line: '작아서가 아니라, 기준이 생겨서', nh: '2015 · 뉴호라이즌스호', heart: '하트 무늬 (톰보 지역)', alive: '얼음이 흐르고 바뀌는 세계',
    ashes: '뉴호라이즌스호 · 톰보의 유골 일부', past: '명왕성을 찾은 사람, 명왕성 곁으로',
  };

  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#02040b'); g.addColorStop(0.5, '#081228'); g.addColorStop(1, '#03060f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.25 + 0.35 * (0.5 + 0.5 * Math.sin(T * 0.7 + ph))})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  function photo(name, T, from, { fx = 0.5, fy = 0.45, dim = 0, len = 9, zoom = 0.05, scale = 1 } = {}) {
    const im = art[name];
    const W = canvas.width, H = canvas.height;
    if (!im) { space(W, H, T); return null; }
    const z = scale * (1 + zoom * smooth(from, from + len, T));
    const s = Math.max(W / im.width, H / im.height) * z;
    const w = im.width * s, h = im.height * s;
    const x = Math.min(0, Math.max(W - w, W / 2 - fx * w)), y = Math.min(0, Math.max(H - h, H / 2 - fy * h));
    ctx.drawImage(im, x, y, w, h);
    const g = ctx.createLinearGradient(0, H * 0.6, 0, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (dim > 0) { ctx.fillStyle = `rgba(3, 6, 14, ${dim})`; ctx.fillRect(0, 0, W, H); }
    return (u, v) => [x + u * w, y + v * h];
  }
  // A photo in a frame (round: a body's disc); zoom > 1 looks closer at (zx, zy) of it.
  function framed(name, cx, cy, w, { a = 1, zoom = 1, zx = 0.5, zy = 0.5, round = false } = {}) {
    const im = art[name];
    if (!im) return null;
    const h = (w * im.height) / im.width;
    const sw = im.width / zoom, sh = im.height / zoom;
    const sx = Math.min(im.width - sw, Math.max(0, zx * im.width - sw / 2)), sy = Math.min(im.height - sh, Math.max(0, zy * im.height - sh / 2));
    ctx.save(); ctx.globalAlpha *= a;
    if (round) { ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, Math.PI * 2); ctx.clip(); }
    ctx.drawImage(im, sx, sy, sw, sh, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
    if (!round) {
      ctx.save(); ctx.globalAlpha *= a;
      ctx.strokeStyle = 'rgba(230, 236, 250, 0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
      ctx.restore();
    }
    return true;
  }
  // A body's photo as a disc of radius r (the photos are the body on black, filling about 92% of the frame).
  const body = (name, x, y, r, a = 1) => {
    // (Eris: no photo shows more than a dot, so a plain pale ball is drawn.)
    if (name === 'eris') { ball(x, y, r, [205, 200, 195], a); return true; }
    return framed(name, x, y, r * 2 * 1.08, { a, round: true });
  };
  function ball(x, y, r, col, a = 1, glow = 0) {
    ctx.save(); ctx.globalAlpha *= a;
    if (glow) { ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = glow; }
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, rgba(col.map((c) => Math.min(255, c + 60)), 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.55), 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Pluto's orbit about the Sun at (cx, cy): an ellipse (semi-axis A, eccentricity 0.25, a little
  // tilted), its near end inside Neptune's circle. Returns the point at angle t from the near end.
  const plutoAt = (cx, cy, A, t, rot = -0.5) => {
    const e = 0.25, b = A * Math.sqrt(1 - e * e);
    const x = A * Math.cos(t) - A * e, y = b * Math.sin(t);
    return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy - (x * Math.sin(rot) + y * Math.cos(rot))];
  };
  function plutoPath(cx, cy, A, col, a, rot) {
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([5 * dpr, 5 * dpr]);
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) { const [x, y] = plutoAt(cx, cy, A, (i / 80) * Math.PI * 2, rot); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
  }
  // The Solar System from above about (cx, cy), radius R, with Pluto's long orbit round the outside.
  function system(T, cx, cy, R, a = 1, glowPluto = 0) {
    ctx.save(); ctx.globalAlpha *= a;
    for (const [r] of PLANETS) {
      ctx.strokeStyle = 'rgba(170, 190, 230, 0.28)'; ctx.lineWidth = 1 * dpr;
      ctx.beginPath(); ctx.arc(cx, cy, r * R, 0, Math.PI * 2); ctx.stroke();
    }
    ball(cx, cy, R * 0.06, [255, 200, 90], 1, 26 * dpr);
    PLANETS.forEach(([r, s, col, yr], i) => {
      const ang = phase0[i] + (T * 1.6) / Math.sqrt(yr * 6);
      ball(cx + r * R * Math.cos(ang), cy - r * R * Math.sin(ang), Math.max(2.2 * dpr, s * R * 1.4), col, 1);
    });
    plutoPath(cx, cy, R * 0.86, GOLD, 0.35 + 0.4 * glowPluto, -0.5);
    const p = plutoAt(cx, cy, R * 0.86, 2.2 + T * 0.03, -0.5);
    ball(p[0], p[1], 3.2 * dpr, [235, 210, 180], 1, glowPluto ? 18 * dpr : 0);
    ctx.restore();
    return p;
  }
  function ring(x, y, r, col, a, dash = false) {
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 1.6 * dpr;
    if (dash) ctx.setLineDash([5 * dpr, 5 * dpr]);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }

  function update(T, words) {
    T = stageTime(T);
    const w = { ...WORDS, ...(words ?? {}) };
    used.clear();
    const W = canvas.width, H = canvas.height, S = Math.min(W, H * 0.62);
    // Across the screen as on a phone: a share f of the phone's width, centred (S = W there).
    const X = (f) => W / 2 + S * (f - 0.5);
    // Top names start under the corner clock (render/clockZone.js).
    const TOP = topLine(W, H, dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    let fade = smooth(-2, -1.2, T) * (1 - smooth(END - 1.5, END, T));
    for (const d of [FIND.nine, PARTS.weigh[0], WEIGH.size, PARTS.orbit[0], PARTS.crowd[0], CROWD.eris, PARTS.rule[0], RULE.three, PARTS.dwarf[0], PARTS.visit[0], PARTS.end[0]]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);

    if (inside(PARTS.find, T)) {
      if (T < FIND.nine) {
        photo('tombaugh', T, PARTS.find[0], { zoom: 0.06 });
        label(1, w.tombaugh, W / 2, TOP, '#ffffff', 14, 'center', true);
      } else {
        space(W, H, T);
        const p = system(T, W / 2, H * 0.45, S * 0.5, 1, 1);
        label(2, w.ninth, W / 2, TOP, rgba(GOLD, 1), 14, 'center', true);
        if (T > FIND.nine + 2.5) label(3, w.years, W / 2, H * 0.74, '#ffffff', 14, 'center', true);
        ring(p[0], p[1], 12 * dpr, GOLD, 0.8);
      }
    } else if (inside(PARTS.weigh, T)) {
      space(W, H, T);
      if (T < WEIGH.size) {
        // The guess shrinking: rings smaller and smaller, then Pluto itself, small.
        const cx = W / 2, cy = H * 0.45, R0 = S * 0.36;
        const k = smooth(PARTS.weigh[0] + 1.5, WEIGH.size - 1.5, T);
        body('earth', cx, cy, R0, 0.5 * (1 - smooth(0.05, 0.3, k)));
        for (let i = 0; i < 4; i++) {
          const ki = smooth(i * 0.22, i * 0.22 + 0.2, k);
          if (ki > 0) ring(cx, cy, R0 * (1 - 0.23 * (i + 1) * ki), ICE, 0.25 + 0.4 * ki, true);
        }
        body('pluto', cx, cy, R0 * 0.08 + R0 * 0.1 * (1 - k), smooth(0.75, 1, k));
        label(10, k < 0.3 ? w.guess : w.lighter, W / 2, TOP, k < 0.3 ? '#ffffff' : rgba(GOLD, 1), 14, 'center', true);
      } else {
        // True sizes: the Earth, the Moon, Pluto (with Charon going round it).
        const y = H * 0.42, rE = S * 0.23, rM = (rE * 3474) / 12742, rP = (rE * 2377) / 12742, rC = (rE * 1212) / 12742;
        const xE = X(0.3), xM = X(0.66), xP = X(0.84);
        body('earth', xE, y, rE);
        body('moon', xM, y, rM);
        body('pluto', xP, y, rP);
        const ca = (T - WEIGH.size) * 0.7;
        body('charon', xP + Math.cos(ca) * rP * 2.6, y - Math.sin(ca) * rP * 1.0, rC);
        label(11, w.earth, xE, y + rE + 18 * dpr, '#ffffff', 13);
        label(12, w.moon, xM, y + rE * 0.42, '#ffffff', 13);
        label(13, w.pluto, xP, y + rE * 0.42 + 20 * dpr, rgba(GOLD, 1), 13);
        if (T > WEIGH.size + 1.5) label(14, w.charon, xP, y - rP * 2.4, rgba(ICE, 1), 12);
        if (T > WEIGH.size + 3) label(15, w.weight, W / 2, TOP, rgba(GOLD, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.orbit, T)) {
      space(W, H, T);
      const cx = W / 2, cy = H * 0.45, RN = S * 0.34, A = S * 0.4, rot = -0.5;
      ball(cx, cy, S * 0.035, [255, 200, 90], 1, 26 * dpr);
      ring(cx, cy, RN, SKY, 0.6);
      plutoPath(cx, cy, A, GOLD, 0.7, rot);
      // The stretch inside Neptune's circle, lit.
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.95 * smooth(PARTS.orbit[0] + 3, PARTS.orbit[0] + 4.5, T)); ctx.lineWidth = 4 * dpr; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let t = -0.62, i = 0; t <= 0.62; t += 0.04, i++) { const [x, y] = plutoAt(cx, cy, A, t, rot); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke(); ctx.restore();
      const n = (T - PARTS.orbit[0]) / 9;
      const nep = 2.7 + n * 0.7;
      ball(cx + RN * Math.cos(nep), cy - RN * Math.sin(nep), 6 * dpr, [90, 120, 230]);
      const p = plutoAt(cx, cy, A, -1.1 + n * 2.4, rot);
      ball(p[0], p[1], 4.5 * dpr, [235, 210, 180], 1, 14 * dpr);
      label(20, w.neptune, cx + RN * Math.cos(nep), cy - RN * Math.sin(nep) - 16 * dpr, rgba(SKY, 1), 12);
      label(21, w.pluto, p[0], p[1] + 18 * dpr, rgba(GOLD, 1), 12);
      if (T > PARTS.orbit[0] + 4) label(22, w.inner, W / 2, TOP, rgba(GOLD, 1), 14, 'center', true);
    } else if (inside(PARTS.crowd, T)) {
      if (T < CROWD.eris) {
        photo('kuiper', T, PARTS.crowd[0], { zoom: 0.08 });
        label(30, w.belt, W / 2, TOP, '#ffffff', 14, 'center', true);
      } else {
        space(W, H, T);
        const y = H * 0.42, r = S * 0.17;
        body('pluto', X(0.3), y, r);
        body('eris', X(0.7), y, (r * 2326) / 2377);
        label(31, w.pluto, X(0.3), y + r + 18 * dpr, '#ffffff', 13);
        label(32, w.eris, X(0.7), y + r + 18 * dpr, rgba(ICE, 1), 13);
        if (T > CROWD.eris + 4) label(33, w.heavier, W / 2, TOP, rgba(GOLD, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.rule, T)) {
      if (T < RULE.three) {
        photo('vote', T, PARTS.rule[0], { zoom: 0.06 });
        label(40, w.vote, W / 2, TOP, '#ffffff', 14, 'center', true);
      } else {
        space(W, H, T);
        body('pluto', W / 2, TOP + S * 0.14, S * 0.08);
        const x0 = W / 2 - S * 0.38, ys = [H * 0.38, H * 0.45, H * 0.52];
        const marks = T >= RULE.fail;
        [w.rule1, w.rule2, w.rule3].forEach((text, i) => {
          if (T < RULE.three + 1 + i * 1.6) return;
          const bad = marks && i === 2, good = marks && i < 2;
          label(41 + i, text, x0 + 30 * dpr, ys[i], bad ? rgba(RED, 1) : good ? rgba(GREEN, 1) : '#ffffff', 14, 'left', true);
          if (marks && T > RULE.fail + 0.8 + i * 0.6) label(44 + i, bad ? '✗' : '✓', x0, ys[i], bad ? rgba(RED, 1) : rgba(GREEN, 1), 20, 'center');
        });
        if (marks) {
          // Pluto's way, crowded with icy bodies it cannot sway.
          const k = smooth(RULE.fail + 2, RULE.fail + 4, T);
          const R = S * 0.62, cx = W / 2, cy = H * 0.66 + R;
          ctx.save(); ctx.globalAlpha *= k;
          ctx.strokeStyle = rgba(GOLD, 0.6); ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([5 * dpr, 5 * dpr]);
          ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.setLineDash([]);
          for (const [a, off, s] of icy) {
            const t = Math.PI * 1.15 + (a / (Math.PI * 2)) * Math.PI * 0.7;
            const rr = R + off * 22 * dpr;
            ball(cx + rr * Math.cos(t), cy + rr * Math.sin(t), s * 1.8 * dpr, ICE, 0.8);
          }
          const tp = Math.PI * 1.5 + Math.sin(T * 0.3) * 0.05;
          ball(cx + R * Math.cos(tp), cy + R * Math.sin(tp), 5 * dpr, [235, 210, 180], 1, 14 * dpr);
          ctx.restore();
          if (k > 0.5) label(47, w.icy, W / 2, cy - R - 30 * dpr, rgba(ICE, 1), 12);
        }
      }
    } else if (inside(PARTS.dwarf, T)) {
      space(W, H, T);
      const y = H * 0.42, r = S * 0.12;
      [['pluto', w.pluto, 0.22], ['eris', w.eris.replace(/\s*\(.*\)/, ''), 0.5], ['ceres', w.ceres, 0.78]].forEach(([name, text, fx], i) => {
        const a = smooth(PARTS.dwarf[0] + 0.5 + i * 0.8, PARTS.dwarf[0] + 1.3 + i * 0.8, T);
        body(name, X(fx), y, r, a);
        if (a > 0.5) label(50 + i, text, X(fx), y + r + 18 * dpr, '#ffffff', 13);
      });
      label(53, w.dwarf, W / 2, TOP, rgba(GOLD, 1), 15, 'center', true);
      if (T > PARTS.dwarf[0] + 4) label(54, w.line, W / 2, H * 0.62, rgba(GOLD, 1), 14, 'center', true);
    } else if (inside(PARTS.visit, T)) {
      // New Horizons' Pluto, closer and closer on its heart.
      space(W, H, T);
      const k = smooth(PARTS.visit[0], VISIT.alive + 6, T);
      const r = S * (0.36 + 0.4 * k);
      const cx = W / 2 - r * 0.11 * k, cy = H * 0.45 - r * 0.43 * k;
      body('pluto', cx, cy, r);
      label(60, w.nh, W / 2, TOP, '#ffffff', 14, 'center', true);
      if (T < VISIT.alive && T > PARTS.visit[0] + 3) label(61, w.heart, W / 2, H * 0.68, rgba(GOLD, 1), 14, 'center', true);
      if (T >= VISIT.alive + 1) label(62, w.alive, W / 2, H * 0.68, rgba(ICE, 1), 14, 'center', true);
    } else if (inside(PARTS.end, T)) {
      space(W, H, T);
      framed('craft', W / 2, H * 0.44, S * 0.84);
      label(70, w.ashes, W / 2, TOP, '#ffffff', 14, 'center', true);
      if (T > PARTS.end[0] + 4) label(71, w.past, W / 2, H * 0.66, rgba(GOLD, 1), 14, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
