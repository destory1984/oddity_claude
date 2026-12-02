// Into what is the universe expanding? (the user, 2026-12-01: "다음 우주 상식 주제 우주는 무엇
// 속으로 팽창하는 걸까?", "보통 풍선으로 설명하더라", "2차원 세상이라고 하면 되잖음",
// "그대로 만들어"). NASA's Hubble Ultra Deep Field (assets/expansion/deepfield.webp) and GPT
// paintings (telescope, balloon, flatland, coin) under drawn diagrams.
//   ask:     the deep field: growing into what? Hubble, 1929: the farther, the faster away.
//   boom:    not galaxies flying out of one point into empty space.
//   balloon: dots on a balloon: blown up, every dot moves away from every other; the dots stay,
//            the rubber between them stretches; from any dot the farther go faster; no centre.
//   flat:    the balloon's skin as a flat two-dimensional world: no end, no edge, going on you
//            come back; the inside and outside are a direction that world does not have.
//   bound:   but the stars inside a galaxy do not move apart, as a coin on the balloon does not
//            grow: gravity holds them; nor do near galaxies: Andromeda is coming closer (the
//            user: "은하간 거리는 멀어지지만, 같은 은하 내 별 간의 거리는 멀어지지않잖아").
//   end:     the part we can see, 93 billion light-years across, and beyond it nobody knows
//            yet; into nothing.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  ask: [0, 18],
  boom: [18, 27],
  balloon: [27, 63],
  flat: [63, 90],
  bound: [90, 117],
  end: [117, 135],
};
export const END = 135;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
// (하린's line 12 runs 8.70 s: the captions after it come 0.4 s later.)
export const KNOTS = [
  [0, 0],
  [63, 63],
  [72.81, 72],
  [81.81, 81],
  [92.69, 90],
  [101.69, 99],
  [112.54, 108],
  [121.54, 117],
  [132.58, 126],
  [141.58, END],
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
const ASK = { hubble: 9 };
const BAL = { stretch: 36, far: 45, centre: 54 };
const FLAT = { edge: 72, out: 81 };
const BOUND = { held: 99, andromeda: 108 };
const ENDS = { nothing: 126 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], SKY = [150, 190, 255], RED = [255, 110, 100], RUB = [160, 205, 255];

export function createExpansionStage(canvas, { maxDpr = 2 } = {}) {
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
  for (const name of ['deepfield', 'telescope', 'balloon', 'flatland', 'coin']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/expansion/${name}.webp`;
  }

  let seed = 41;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 240 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // Galaxies flying out of a point, for the wrong picture.
  const shards = Array.from({ length: 26 }, () => [rnd() * Math.PI * 2, 0.4 + rnd() * 0.6]);
  // Dots on the balloon's skin: a loose grid, a little shaken.
  const dots = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) dots.push([i + (rnd() - 0.5) * 0.35, j + (rnd() - 0.5) * 0.35]);
  // One galaxy's stars, round its middle (angle, share of its radius).
  const cluster = Array.from({ length: 22 }, () => [rnd() * Math.PI * 2, Math.sqrt(rnd())]);
  // A spiral galaxy seen from above: two arms, in shares of its radius.
  const arms = Array.from({ length: 700 }, () => {
    const r = 0.06 + 0.94 * Math.pow(rnd(), 0.8);
    const a = (rnd() < 0.5 ? 0 : Math.PI) + Math.log(r / 0.1) * 1.6 + (rnd() - 0.5) * 0.6;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });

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
    growing: '우주가 커진다면, 무엇 속으로?', deepfield: '허블 울트라 딥 필드 · 은하 약 1만 개', hubble: '1929년 · 허블', farther: '멀수록 더 빨리 멀어짐',
    empty: '빈 곳?', notThis: '이렇게 퍼지는 것이 아닙니다',
    blowUp: '풍선을 불면', dotsStay: '점은 제자리, 사이의 고무가 늘어남', fartherFaster: '멀수록 더 빨리 멀어짐', anyDot: '어느 점에서 보아도 같음', noCentre: '중심이 없음',
    flat: '2차원 세상: 앞뒤와 좌우만', noEdge: '끝도 가장자리도 없음', back: '계속 가면 제자리로', notThere: '안과 밖: 그 세상에 없는 방향', skin: '겉면만이 세상',
    galaxy: '은하', oneGalaxy: '점 하나 = 은하 하나',
    coin: '동전은 커지지 않음', starsStay: '은하 안의 별들 사이도 그대로', inGalaxy: '은하 안의 별들', gravityHolds: '중력이 붙잡아 떨어지지 않음', solarBody: '태양계도, 우리 몸도 그대로',
    milkyWay: '우리 은하', andromeda: '안드로메다 은하', closer: '오히려 다가오는 중', andromedaFar: '약 250만 광년',
    us: '우리', seen: '볼 수 있는 우주', across: '지름 약 930억 광년', unknown: '그 너머: 아직 아무도 모름', nothing: '무엇 속으로도 아니다',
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
  // A photo or painting over the whole screen, slowly nearer (as the Moon liftoff course's).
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
  function line(x0, y0, x1, y1, col, a, w = 1.5, dash = null) {
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr;
    if (dash) ctx.setLineDash(dash.map((d) => d * dpr));
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.restore();
  }
  function arrow(x0, y0, x1, y1, col, a = 1, w = 2.5) {
    const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0), hd = Math.min((7 + w * 2) * dpr, len * 0.45);
    if (len < 2) return;
    ctx.save();
    ctx.shadowColor = rgba(col, 0.8 * a); ctx.shadowBlur = 8 * dpr;
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - hd * 0.6 * Math.cos(ang), y1 - hd * 0.6 * Math.sin(ang)); ctx.stroke();
    ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - hd * Math.cos(ang - 0.42), y1 - hd * Math.sin(ang - 0.42));
    ctx.lineTo(x1 - hd * Math.cos(ang + 0.42), y1 - hd * Math.sin(ang + 0.42)); ctx.fill();
    ctx.restore();
  }
  function dot(x, y, r, col, a = 1) {
    ctx.save();
    ctx.shadowColor = rgba(col, 0.9 * a); ctx.shadowBlur = r * 2;
    ctx.fillStyle = rgba(col, a); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // The stretching sheet of rubber: a grid of lines through the dots, all spread by `s`.
  function sheet(cx, cy, unit, s, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = rgba(RUB, 0.28); ctx.lineWidth = 1 * dpr;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(cx + i * unit * s, cy - 3 * unit * s); ctx.lineTo(cx + i * unit * s, cy + 3 * unit * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 3 * unit * s, cy + i * unit * s); ctx.lineTo(cx + 3 * unit * s, cy + i * unit * s); ctx.stroke();
    }
    ctx.restore();
  }

  // A spiral galaxy at (cx, cy), radius R, squashed to `tilt`, turned by `turn`.
  function spiral(cx, cy, R, tilt, turn) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.3);
    g.addColorStop(0, 'rgba(255, 236, 200, 0.95)'); g.addColorStop(1, 'rgba(255, 220, 170, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.3, R * 0.3 * tilt, turn, 0, Math.PI * 2); ctx.fill();
    const c = Math.cos(turn), s = Math.sin(turn);
    ctx.fillStyle = 'rgba(225, 230, 255, 0.6)';
    for (const [x, y] of arms) {
      const u = x * R, v = y * R * tilt;
      ctx.fillRect(cx + u * c - v * s, cy + u * s + v * c, 1.3 * dpr, 1.3 * dpr);
    }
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
    for (const d of [ASK.hubble, PARTS.boom[0], PARTS.balloon[0], BAL.stretch, PARTS.flat[0], FLAT.edge, FLAT.out, PARTS.bound[0], BOUND.held, BOUND.andromeda, PARTS.end[0], ENDS.nothing]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);

    if (inside(PARTS.ask, T)) {
      if (T < ASK.hubble) {
        photo('deepfield', T, 0, { len: 9, zoom: 0.08 });
        if (T > 2) label(1, w.growing, W / 2, H * 0.55, rgba(GOLD, 1), 17, 'center', true);
        label(2, w.deepfield, W / 2, H * 0.68, '#dfe6f6', 12, 'center', true);
      } else {
        photo('telescope', T, ASK.hubble);
        label(3, w.hubble, W / 2, Math.max(H * 0.24, TOP), rgba(GOLD, 1), 16, 'center', true);
        if (T > ASK.hubble + 2) label(4, w.farther, W / 2, Math.max(H * 0.24, TOP) + 30 * dpr, '#ffffff', 13, 'center', true);
      }
    } else if (inside(PARTS.boom, T)) {
      // The wrong picture: galaxies thrown out of one point into an empty room; then crossed out.
      space(W, H, T);
      const cx = W / 2, cy = H * 0.4, R = S * 0.36;
      const k = smooth(PARTS.boom[0] + 0.5, PARTS.boom[0] + 4, T);
      ctx.save(); ctx.strokeStyle = 'rgba(200, 210, 230, 0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
      ctx.strokeRect(cx - R * 1.05, cy - R * 1.05, R * 2.1, R * 2.1); ctx.restore();
      label(10, w.empty, cx + R * 0.85, cy - R * 0.95, '#c8d2e6', 13);
      dot(cx, cy, 5 * dpr, GOLD, 1 - k * 0.5);
      for (const [ang, sp] of shards) {
        const r = R * 0.9 * sp * k;
        const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
        arrow(cx + Math.cos(ang) * r * 0.55, cy + Math.sin(ang) * r * 0.55, x, y, SKY, 0.5 * k, 1.5);
        dot(x, y, 3 * dpr, [230, 235, 255], k);
      }
      const x = smooth(PARTS.boom[0] + 4.5, PARTS.boom[0] + 5.5, T);
      if (x > 0) {
        line(cx - R * 0.7, cy - R * 0.7, cx + R * 0.7, cy + R * 0.7, RED, x, 7);
        line(cx + R * 0.7, cy - R * 0.7, cx - R * 0.7, cy + R * 0.7, RED, x, 7);
        label(11, w.notThis, cx, cy + R * 1.2, rgba(RED, 1), 15);
      }
    } else if (inside(PARTS.balloon, T)) {
      if (T < BAL.stretch) {
        // The painted balloon, blown up: it grows.
        photo('balloon', T, PARTS.balloon[0], { zoom: 0.3, fy: 0.42 });
        label(20, w.blowUp, W / 2, Math.max(H * 0.22, TOP), rgba(GOLD, 1), 16, 'center', true);
      } else {
        // The dots on the rubber, drawn flat: the sheet stretches, the dots ride on it.
        space(W, H, T);
        const cx = W / 2, cy = H * 0.4, unit = S * 0.1;
        // (Each caption's stretch starts again from small: the sheet stays on the screen.)
        const from = T < BAL.far ? BAL.stretch : T < BAL.centre ? BAL.far : BAL.centre;
        const s = 0.8 + 0.55 * smooth(from + 0.5, from + 8.5, T);
        sheet(cx, cy, unit, s);
        const at = ([i, j]) => [cx + i * unit * s, cy + j * unit * s];
        for (const d of dots) { const [x, y] = at(d); dot(x, y, 3.2 * dpr, GOLD, 1); }
        label(25, w.oneGalaxy, cx, TOP, rgba(GOLD, 1), 13, 'center', true);
        if (T < BAL.far) {
          // (Two dots named: each is a galaxy.)
          for (const [k, n] of [[26, 6], [27, 18]]) { const [x, y] = at(dots[n]); label(k, w.galaxy, x, y - 14 * dpr, rgba(GOLD, 1), 11); }
          // Two neighbours and the rubber between them.
          const [ax, ay] = at(dots[12]), [bx, by] = at(dots[13]);
          line(ax, ay, bx, by, [255, 255, 255], 0.8, 2);
          label(21, w.dotsStay, cx, cy + unit * 3.4 * Math.min(s, 1.2) + 22 * dpr, '#ffffff', 13, 'center', true);
        } else {
          // Arrows from one dot (all of them, by turns, once the centre is the point): the
          // farther, the longer.
          const pick = T < BAL.centre ? 12 : [6, 18, 12, 8][Math.floor((T - BAL.centre) / 2.2) % 4];
          const [ox, oy] = at(dots[pick]);
          dot(ox, oy, 5.5 * dpr, SKY, 1);
          for (let n = 0; n < dots.length; n++) {
            if (n === pick) continue;
            const [x, y] = at(dots[n]);
            const dx = x - ox, dy = y - oy;
            arrow(x, y, x + dx * 0.22, y + dy * 0.22, SKY, 0.85, 1.6);
          }
          if (T < BAL.centre) label(22, w.fartherFaster, cx, H * 0.66, rgba(SKY, 1), 14, 'center', true);
          else {
            label(23, w.anyDot, cx, H * 0.62, '#ffffff', 13, 'center', true);
            label(24, w.noCentre, cx, H * 0.62 + 28 * dpr, rgba(GOLD, 1), 15, 'center', true);
          }
        }
      }
    } else if (inside(PARTS.flat, T)) {
      if (T < FLAT.edge) {
        photo('flatland', T, PARTS.flat[0]);
        if (T > PARTS.flat[0] + 1.5) label(30, w.flat, W / 2, Math.max(H * 0.24, TOP), rgba(GOLD, 1), 15, 'center', true);
      } else {
        // The balloon's skin as a ring: the inside and the outside dimmed, the skin bright.
        space(W, H, T);
        // (A little lower and, on a short screen, smaller: its name stays under the corner clock.)
        const cx = W / 2, cy = H * 0.44;
        const R = Math.min(S * (0.3 + 0.05 * smooth(FLAT.out, PARTS.flat[1], T)), cy - TOP - 26 * dpr);
        const out = smooth(FLAT.out + 0.5, FLAT.out + 2.5, T);
        if (out > 0) {
          ctx.save(); ctx.globalAlpha *= out;
          ctx.fillStyle = 'rgba(60, 70, 100, 0.35)'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = 'rgba(30, 36, 56, 0.85)'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.94, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.save(); ctx.shadowColor = rgba(RUB, 0.9); ctx.shadowBlur = 14 * dpr;
        ctx.strokeStyle = rgba(RUB, 0.95); ctx.lineWidth = 6 * dpr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3; dot(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 3 * dpr, GOLD, 1); }
        if (T < FLAT.out) {
          // A walker on the skin goes round and comes back.
          const p = smooth(FLAT.edge + 1, FLAT.out - 1, T);
          const a = -Math.PI / 2 + p * Math.PI * 2;
          ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.8); ctx.lineWidth = 3 * dpr;
          ctx.beginPath(); ctx.arc(cx, cy, R + 14 * dpr, -Math.PI / 2, a); ctx.stroke(); ctx.restore();
          dot(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 6 * dpr, [255, 255, 255], 1);
          label(31, w.noEdge, cx, cy + R + 40 * dpr, rgba(GOLD, 1), 15, 'center', true);
          if (p > 0.9) label(32, w.back, cx, cy, '#ffffff', 13);
        } else {
          label(33, w.skin, cx, cy - R - 26 * dpr, rgba(RUB, 1), 14, 'center', true);
          label(34, w.notThere, cx, cy, '#c8d2e6', 13, 'center', true);
        }
      }
    } else if (inside(PARTS.bound, T)) {
      if (T < BOUND.held) {
        // The coin on the balloon does not grow.
        photo('coin', T, PARTS.bound[0]);
        label(45, w.coin, W / 2, TOP, rgba(GOLD, 1), 15, 'center', true);
        if (T > PARTS.bound[0] + 2) label(46, w.starsStay, W / 2, TOP + 30 * dpr, '#ffffff', 13, 'center', true);
      } else if (T < BOUND.andromeda) {
        // The sheet stretches, the other galaxies ride away; one galaxy's stars keep their
        // places round its middle.
        space(W, H, T);
        const cx = W / 2, cy = H * 0.4, unit = S * 0.1;
        const s = 0.8 + 0.55 * smooth(BOUND.held + 0.5, BOUND.held + 8.5, T);
        sheet(cx, cy, unit, s);
        for (let n = 0; n < dots.length; n++) {
          if (n === 12) continue;
          const [i, j] = dots[n];
          dot(cx + i * unit * s, cy + j * unit * s, 3.2 * dpr, GOLD, 1);
        }
        const [gi, gj] = dots[12], gx = cx + gi * unit * s, gy = cy + gj * unit * s;
        ctx.save(); ctx.strokeStyle = rgba(SKY, 0.6); ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([4 * dpr, 4 * dpr]);
        ctx.beginPath(); ctx.arc(gx, gy, unit * 0.62, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        for (const [a, r] of cluster) dot(gx + Math.cos(a) * r * unit * 0.5, gy + Math.sin(a) * r * unit * 0.5, 1.8 * dpr, [255, 245, 220], 1);
        label(47, w.inGalaxy, gx, gy - unit * 0.62 - 16 * dpr, rgba(SKY, 1), 12, 'center', true);
        label(48, w.gravityHolds, cx, H * 0.62, '#ffffff', 13, 'center', true);
        label(49, w.solarBody, cx, H * 0.62 + 28 * dpr, rgba(GOLD, 1), 13, 'center', true);
      } else {
        // The Milky Way and Andromeda drawing together.
        space(W, H, T);
        const k = smooth(BOUND.andromeda + 0.5, PARTS.bound[1] - 0.5, T);
        const cy = H * 0.46, gap = S * (0.62 - 0.14 * k), R = S * 0.16;
        const ax = W / 2 - gap / 2, bx = W / 2 + gap / 2;
        spiral(ax, cy, R, 0.55, 0.3);
        spiral(bx, cy - S * 0.04, R * 1.2, 0.35, -0.5);
        arrow(ax + R * 0.9, cy, ax + R * 1.6, cy, GOLD, 0.9, 2.5);
        arrow(bx - R * 1.1, cy - S * 0.04, bx - R * 1.8, cy - S * 0.04, GOLD, 0.9, 2.5);
        label(55, w.milkyWay, ax, cy + R + 18 * dpr, '#ffffff', 13);
        label(56, w.andromeda, bx, cy + R * 1.2 + 18 * dpr, '#ffffff', 13);
        label(57, w.closer, W / 2, Math.max(H * 0.24, TOP), rgba(GOLD, 1), 15, 'center', true);
        label(58, w.andromedaFar, W / 2, Math.max(H * 0.24, TOP) + 28 * dpr, '#dfe6f6', 12, 'center', true);
      }
    } else if (inside(PARTS.end, T)) {
      if (T < ENDS.nothing) {
        // The sphere we can see round us; beyond it, nobody knows.
        space(W, H, T);
        // (Lower, and no bigger than leaves its two names under the corner clock.)
        const cx = W / 2, cy = H * 0.44, R = Math.min(S * 0.32 * (0.6 + 0.4 * smooth(PARTS.end[0], PARTS.end[0] + 3, T)), cy - TOP - 34 * dpr);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        g.addColorStop(0, 'rgba(120, 150, 230, 0.35)'); g.addColorStop(0.85, 'rgba(90, 120, 210, 0.25)'); g.addColorStop(1, 'rgba(90, 120, 210, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.strokeStyle = rgba(SKY, 0.7); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 5 * dpr]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        dot(cx, cy, 5 * dpr, GOLD, 1);
        label(41, w.us, cx, cy + 18 * dpr, rgba(GOLD, 1), 12);
        label(42, w.seen, cx, cy - R - 34 * dpr, '#ffffff', 14, 'center', true);
        label(43, w.across, cx, cy - R - 10 * dpr, rgba(SKY, 1), 13);
        if (T > PARTS.end[0] + 3) label(44, w.unknown, cx, cy + R + 24 * dpr, '#c8d2e6', 13, 'center', true);
      } else {
        photo('deepfield', T, ENDS.nothing, { len: 9, zoom: 0.1, fx: 0.6, fy: 0.4 });
        if (T > ENDS.nothing + 2) label(50, w.nothing, W / 2, H * 0.55, rgba(GOLD, 1), 18, 'center', true);
      }
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
