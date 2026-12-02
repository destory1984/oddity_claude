// Why do all the planets go round the same way? (the user, 2026-12-01: "왜 태양계의 모든 행성은 같은
// 방향으로 공전하는가?", "그대로 만들어"; the captions checked by GPT, assets/codex/sameWay/check-answer.md).
// GPT paintings (cloud, collapse, skater, disc, clump), ALMA's HL Tauri (assets/sameWay/hltau.webp)
// and the game's own Venus and Uranus photos, under drawn diagrams.
//   ask:    the Solar System from above: all eight anticlockwise; seen edge-on, nearly one plane.
//   cloud:  a cold cloud turning very slowly; drawn in on itself, it turns faster, as a skater
//           pulling her arms in.
//   disc:   spinning, it shrank less sideways and its gas and dust, colliding, settled into a
//           flat disc; the middle became the Sun.
//   born:   grains grew into planets (Jupiter and Saturn pulling in much gas too), all going
//           the disc's way.
//   real:   such a disc seen today: HL Tauri, about 450 light-years away, its dark gaps.
//   odd:    Venus and Uranus spin backwards, Uranus on its side; both still go round the same way.
//   end:    the Solar System from above again: the mark of one cloud.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  ask: [0, 18],
  cloud: [18, 45],
  disc: [45, 63],
  born: [63, 81],
  real: [81, 99],
  odd: [99, 117],
  end: [117, 130],
};
export const END = 130;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [9.77, 9],
  [72.77, 72],
  [82.56, 81],
  [93.41, 90],
  [102.41, 99],
  [112.12, 108],
  [121.81, 117],
  [134.81, END],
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
const ASK = { plane: 9 };
const CLOUD = { collapse: 27, skater: 36 };
const DISC = { sun: 54 };
const BORN = { together: 72 };
const REAL = { gaps: 90 };
const ODD = { why: 108 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 205, 90], SKY = [150, 190, 255], RED = [255, 120, 90], GREEN = [140, 230, 160];
// The eight planets: orbit radius (not to scale: evenly spread), size, colour, days a lap (Earth 1).
const PLANETS = [
  [0.2, 0.011, [190, 180, 170], 0.24], [0.29, 0.016, [235, 210, 160], 0.62], [0.38, 0.017, [90, 150, 235], 1], [0.47, 0.013, [215, 110, 80], 1.9],
  [0.6, 0.032, [220, 185, 140], 11.9], [0.72, 0.028, [230, 210, 160], 29.5], [0.83, 0.021, [160, 220, 230], 84], [0.93, 0.02, [90, 120, 230], 165],
];

export function createSameWayStage(canvas, { maxDpr = 2 } = {}) {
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
    cloud: 'assets/sameWay/cloud.webp', collapse: 'assets/sameWay/collapse.webp', skater: 'assets/sameWay/skater.webp', disc: 'assets/sameWay/disc.webp',
    clump: 'assets/sameWay/clump.webp', hltau: 'assets/sameWay/hltau.webp', venus: 'assets/objectPhotos/venus.webp', uranus: 'assets/objectPhotos/uranus.webp',
  };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 71;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 240 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // Grains of the puffy cloud: angle, distance out, height (−1 → 1), size.
  const grains = Array.from({ length: 420 }, () => [rnd() * Math.PI * 2, Math.sqrt(rnd()), rnd() * 2 - 1, 0.6 + rnd()]);
  const phase0 = PLANETS.map(() => rnd() * Math.PI * 2);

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
    above: '북쪽 위에서 본 태양계', anti: '모두 시계 반대 방향', side: '옆에서 보면', plane: '거의 한 평면', cloud: '46억 년 전 · 천천히 도는 구름',
    collapse: '오그라들수록 빨리 돎', skater: '팔을 붙이면 더 빨리', flat: '옆으로는 덜 줄고, 부딪히며 납작하게', disc: '납작한 원반', sun: '가운데: 태양',
    clump: '알갱이 → 덩어리 → 행성', gas: '목성 · 토성: 가스도 끌어모음', oneWay: '한 원반에서, 한 방향으로', hltau: 'HL 타우리 · 약 450광년', alma: 'ALMA (ESO/NAOJ/NRAO)', gaps: '어두운 틈: 행성이 지나간 자리?',
    venus: '금성: 거꾸로 자전', uranus: '천왕성: 거꾸로, 누운 채 자전', orbit: '공전 방향은 같음', why: '까닭: 큰 충돌? 두꺼운 대기? 아직 모름', mark: '모두 한 구름에서 태어난 흔적',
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
  function photo(name, T, from, { fx = 0.5, fy = 0.45, dim = 0, len = 9, zoom = 0.05 } = {}) {
    const im = art[name];
    const W = canvas.width, H = canvas.height;
    if (!im) { space(W, H, T); return null; }
    const z = 1 + zoom * smooth(from, from + len, T);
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
  // A photo in a frame; zoom > 1 looks closer at (zx, zy) of it. Returns where (u, v) of it lies.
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
    return (u, v) => [cx - w / 2 + ((u * im.width - sx) / sw) * w, cy - h / 2 + ((v * im.height - sy) / sh) * h];
  }
  function arrowHead(x, y, ang, col, a, size) {
    ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x - size * Math.cos(ang - 0.42), y - size * Math.sin(ang - 0.42));
    ctx.lineTo(x - size * Math.cos(ang + 0.42), y - size * Math.sin(ang + 0.42)); ctx.fill();
  }
  // An arc of an ellipse (rx, ry about cx, cy) from angle a0 to a1 with a head at a1: the way round.
  // (Angles grow anticlockwise on the screen: y is drawn upward.)
  function turn(cx, cy, rx, ry, a0, a1, col, a = 1, w = 2.5) {
    ctx.save();
    ctx.shadowColor = rgba(col, 0.8 * a); ctx.shadowBlur = 8 * dpr;
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr; ctx.lineCap = 'round';
    ctx.beginPath();
    const n = 40;
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n;
      const x = cx + rx * Math.cos(t), y = cy - ry * Math.sin(t);
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();
    const t1 = a1, dir = Math.sign(a1 - a0);
    const x1 = cx + rx * Math.cos(t1), y1 = cy - ry * Math.sin(t1);
    const ang = Math.atan2(-ry * Math.cos(t1) * dir, -rx * Math.sin(t1) * dir);
    arrowHead(x1, y1, ang, col, a, (7 + w * 2) * dpr);
    ctx.restore();
  }
  function ball(x, y, r, col, a = 1, glow = 0) {
    ctx.save(); ctx.globalAlpha *= a;
    if (glow) { ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = glow; }
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, rgba(col.map((c) => Math.min(255, c + 60)), 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.55), 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // The Solar System about (cx, cy), radius R; tilt 0 = from above, 1 = edge-on (squashed to 4%).
  // The planets go anticlockwise as seen from above; their arrows follow.
  function system(T, cx, cy, R, tilt, a = 1, arrows = 1) {
    const sq = 1 - 0.96 * tilt;
    ctx.save(); ctx.globalAlpha *= a;
    for (const [r] of PLANETS) {
      ctx.strokeStyle = 'rgba(170, 190, 230, 0.28)'; ctx.lineWidth = 1 * dpr;
      ctx.beginPath(); ctx.ellipse(cx, cy, r * R, r * R * sq, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ball(cx, cy, R * 0.06, [255, 200, 90], 1, 26 * dpr);
    PLANETS.forEach(([r, s, col, yr], i) => {
      const ang = phase0[i] + (T * 1.6) / Math.sqrt(yr * 6);
      ball(cx + r * R * Math.cos(ang), cy - r * R * sq * Math.sin(ang), Math.max(2.2 * dpr, s * R * 1.4), col, 1);
      if (arrows > 0 && i % 2 === 0) turn(cx, cy, r * R, r * R * sq, ang + 0.25, ang + 0.85, GREEN, 0.75 * arrows, 2);
    });
    ctx.restore();
  }

  function update(T, words) {
    T = stageTime(T);
    const w = { ...WORDS, ...(words ?? {}) };
    used.clear();
    const W = canvas.width, H = canvas.height, S = Math.min(W, H * 0.62);
    // Top names start under the corner clock (render/clockZone.js).
    const TOP = topLine(W, H, dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    let fade = smooth(-2, -1.2, T) * (1 - smooth(END - 1.5, END, T));
    for (const d of [PARTS.cloud[0], CLOUD.collapse, CLOUD.skater, PARTS.disc[0], DISC.sun, PARTS.born[0], BORN.together, PARTS.real[0], PARTS.odd[0], PARTS.end[0]]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);

    if (inside(PARTS.ask, T)) {
      // From above, then turned to its edge.
      space(W, H, T);
      const tilt = smooth(ASK.plane + 0.5, ASK.plane + 4, T);
      system(T, W / 2, H * 0.44, S * 0.46, tilt, 1, 1 - tilt);
      if (T < ASK.plane) {
        label(1, w.above, W / 2, TOP, '#ffffff', 14, 'center', true);
        if (T > 2.5) label(2, w.anti, W / 2, H * 0.7, rgba(GREEN, 1), 14, 'center', true);
      } else {
        label(3, w.side, W / 2, TOP, '#ffffff', 14, 'center', true);
        if (tilt > 0.7) label(4, w.plane, W / 2, H * 0.56, rgba(GOLD, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.cloud, T)) {
      if (T < CLOUD.collapse) {
        photo('cloud', T, PARTS.cloud[0], { zoom: 0.06 });
        label(10, w.cloud, W / 2, Math.max(H * 0.22, TOP), '#ffffff', 14, 'center', true);
        turn(W / 2, H * 0.5, S * 0.42, S * 0.12, 0.3, 1.5, SKY, 0.6 * smooth(PARTS.cloud[0] + 2, PARTS.cloud[0] + 4, T), 2);
      } else if (T < CLOUD.skater) {
        photo('collapse', T, CLOUD.collapse, { zoom: 0.12 });
        label(11, w.collapse, W / 2, Math.max(H * 0.22, TOP), rgba(GOLD, 1), 14, 'center', true);
        // Arrows drawn in, the turning arrow quickening.
        const k = smooth(CLOUD.collapse + 1, CLOUD.skater - 1, T);
        const spin = (T - CLOUD.collapse) * (0.4 + 2.2 * k);
        turn(W / 2, H * 0.5, S * (0.38 - 0.12 * k), S * (0.11 - 0.03 * k), spin, spin + 1.1, SKY, 0.75, 2.5);
      } else {
        photo('skater', T, CLOUD.skater, { zoom: 0.05 });
        label(12, w.skater, W / 2, Math.max(H * 0.22, TOP), rgba(SKY, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.disc, T)) {
      if (T < DISC.sun) {
        // The puffy cloud of grains settles into a thin disc as it spins.
        space(W, H, T);
        const k = smooth(PARTS.disc[0] + 1, DISC.sun - 2, T);
        const cx = W / 2, cy = H * 0.45, R = S * 0.44;
        const rot = (T - PARTS.disc[0]) * 0.5;
        for (const [ang, d, h, s] of grains) {
          const a2 = ang + rot / (0.3 + d);
          const x = cx + Math.cos(a2) * d * R * (0.75 + 0.25 * k);
          const yy = cy - Math.sin(a2) * d * R * 0.3 + h * R * (1 - d * 0.5) * 0.55 * (1 - k * 0.92);
          ctx.fillStyle = `rgba(255, ${170 + 60 * (1 - d)}, ${120 + 80 * (1 - d)}, ${0.35 + 0.4 * (1 - d)})`;
          ctx.beginPath(); ctx.arc(x, yy, s * dpr * 1.2, 0, Math.PI * 2); ctx.fill();
        }
        ball(cx, cy, S * 0.035, [255, 190, 110], 0.5 + 0.5 * k, 20 * dpr * k);
        // Down from above and below: the cloud settles into its middle plane.
        const ak = 0.8 * smooth(PARTS.disc[0] + 2, PARTS.disc[0] + 4, T) * (1 - smooth(DISC.sun - 2, DISC.sun - 1, T));
        for (const sgn of [-1, 1]) {
          ctx.save(); ctx.strokeStyle = rgba(SKY, ak); ctx.lineWidth = 2.5 * dpr; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(cx, cy + sgn * R * 0.55); ctx.lineTo(cx, cy + sgn * R * 0.2); ctx.stroke();
          arrowHead(cx, cy + sgn * R * 0.16, sgn > 0 ? -Math.PI / 2 : Math.PI / 2, SKY, ak, 13 * dpr);
          ctx.restore();
        }
        label(20, w.flat, W / 2, TOP, '#ffffff', 13, 'center', true);
        if (k > 0.8) label(21, w.disc, W / 2, H * 0.62, rgba(GOLD, 1), 14, 'center', true);
      } else {
        photo('disc', T, DISC.sun, { zoom: 0.06 });
        label(22, w.disc, W / 2, TOP, '#ffffff', 14, 'center', true);
        label(23, w.sun, W / 2, TOP + 30 * dpr, rgba(GOLD, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.born, T)) {
      if (T < BORN.together) {
        photo('clump', T, PARTS.born[0], { zoom: 0.08 });
        label(30, w.clump, W / 2, Math.max(H * 0.22, TOP), '#ffffff', 14, 'center', true);
        if (T > PARTS.born[0] + 3) label(32, w.gas, W / 2, Math.max(H * 0.22, TOP) + 30 * dpr, rgba(GOLD, 1), 13, 'center', true);
      } else {
        // The disc's way round becomes the planets' way round: the disc fades into the orbits.
        space(W, H, T);
        const k = smooth(BORN.together + 1, BORN.together + 5, T);
        const cx = W / 2, cy = H * 0.45, R = S * 0.46;
        ctx.save(); ctx.globalAlpha *= 1 - k;
        const g = ctx.createRadialGradient(cx, cy, R * 0.05, cx, cy, R);
        g.addColorStop(0, 'rgba(255, 200, 130, 0.55)'); g.addColorStop(1, 'rgba(255, 140, 80, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.35, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        system(T, cx, cy, R, 0.65 * (1 - k), 1, 1);
        label(31, w.oneWay, W / 2, TOP, rgba(GREEN, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.real, T)) {
      // The real thing: HL Tauri's disc, then closer on its gaps.
      space(W, H, T);
      const zk = smooth(REAL.gaps + 0.5, REAL.gaps + 4, T);
      const at = framed('hltau', W / 2, H * 0.44, S * 0.82, { zoom: 1 + 0.6 * zk });
      label(40, w.hltau, W / 2, TOP, '#ffffff', 14, 'center', true);
      label(41, w.alma, W / 2, H * 0.7, '#c8d2e6', 11, 'center', true);
      if (T >= REAL.gaps && at) {
        const gk = smooth(REAL.gaps + 3, REAL.gaps + 5, T);
        // (The bright rings and dark gaps lie round the middle: a ring of dashes over one gap.)
        const [x0, y0] = at(0.5, 0.5), [x1] = at(0.62, 0.5);
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.85 * gk); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
        ctx.beginPath(); ctx.ellipse(x0, y0, Math.abs(x1 - x0), Math.abs(x1 - x0) * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        if (gk > 0.3) label(42, w.gaps, W / 2, H * 0.62, rgba(GOLD, 1), 13, 'center', true);
      }
    } else if (inside(PARTS.odd, T)) {
      space(W, H, T);
      const cy = H * 0.42, r = S * 0.2;
      const xs = [W * 0.28, W * 0.72];
      framed('venus', xs[0], cy, r * 2, { round: true, zoom: 1.06 });
      framed('uranus', xs[1], cy, r * 2, { round: true, zoom: 1.3 });
      const spin = (T - PARTS.odd[0]) * 0.8;
      // Venus turning the other way (clockwise from above); Uranus rolling on its side.
      turn(xs[0], cy + r * 1.05, r * 0.9, r * 0.22, -spin, -spin - 1.2, RED, 0.85, 2.5);
      ctx.save(); ctx.translate(xs[1], cy); ctx.rotate(-Math.PI / 2 + 0.17);
      turn(0, r * 1.05, r * 0.9, r * 0.22, spin, spin + 1.2, RED, 0.85, 2.5);
      ctx.restore();
      // (The two names give way to the "why" line at the top, which met them on small phones.)
      if (T <= ODD.why + 3) {
        label(50, w.venus, xs[0], cy - r - 22 * dpr, '#ffffff', 13, 'center', true);
        label(51, w.uranus, xs[1], cy - r - 22 * dpr, '#ffffff', 13, 'center', true);
      }
      if (T >= ODD.why) {
        const k = smooth(ODD.why + 0.5, ODD.why + 2, T);
        // Both going round the Sun the same way: one long arrow under them.
        turn(W / 2, cy + r * 1.9, W * 0.38, S * 0.06, Math.PI + 0.3, 2 * Math.PI - 0.3, GREEN, 0.85 * k, 3);
        label(52, w.orbit, W / 2, cy + r * 2.25, rgba(GREEN, 1), 14, 'center', true);
        if (T > ODD.why + 3) label(53, w.why, W / 2, TOP, '#ffffff', 12, 'center', true);
      }
    } else if (inside(PARTS.end, T)) {
      space(W, H, T);
      system(T, W / 2, H * 0.44, S * 0.46, 0.15, 1, 1);
      if (T > PARTS.end[0] + 1.5) label(60, w.mark, W / 2, TOP, rgba(GOLD, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
