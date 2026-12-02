// Why does the Moon look bigger at the horizon? (the user, 2026-12-02: "지평선의 달은 왜 머리 위의
// 달보다 커 보일까? 실제 크기와 달 착시의 차이", "그대로 만들어"; the captions checked by GPT,
// assets/codex/moonIllusion/check-answer.md.) GPT paintings in anime style (rise, high, finger,
// scroll, tube) and the game's own Moon photo, under drawn diagrams.
//   ask:    a huge moon rising over a town; measured in photos, the two are the same size, the
//           horizon one even a little smaller.
//   why:    overhead, the Moon is about 6,300 km nearer (about 1.6% smaller at the horizon); a fingertip at arm's
//           length covers either; so the size is in our heads: the moon illusion.
//   old:    known for over 2,300 years (Aristotle, then Ptolemy).
//   sky:    the sky felt as a flattened bowl, the horizon farther; the same size seen farther
//           is taken as bigger.
//   compare: houses and trees by the low Moon, empty sky round the high one; circles ringed by
//           small or big circles; a paper tube hiding the land lessens it.
//   end:    no explanation settles it yet; the low Sun and constellations too; photograph both
//           and compare.
import { topLine } from './clockZone.js';

// Course seconds (core/courses.js keeps its captions to these).
export const PARTS = {
  ask: [0, 18],
  why: [18, 45],
  old: [45, 54],
  sky: [54, 72],
  compare: [72, 99],
  end: [99, 130],
};
export const END = 130;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [9.61, 9],
  [19.29, 18],
  [32.69, 27],
  [50.69, 45],
  [60.98, 54],
  [71.71, 63],
  [80.71, 72],
  [90.34, 81],
  [139.34, END],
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
const ASK = { measure: 9 };
const WHY = { finger: 27, illusion: 36 };
const SKY = { far: 63 };
const COMPARE = { rings: 81, tube: 90 };
const END_AT = { sun: 108, photo: 117 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 205, 90], BLUE = [150, 190, 255], GREEN = [140, 230, 160], RED = [255, 130, 110];

export function createMoonIllusionStage(canvas, { maxDpr = 2, labelScale = 1 } = {}) {
  const ctx = canvas.getContext('2d');
  const base = import.meta.env?.BASE_URL ?? './';
  const LS = labelScale;
  let dpr = 1;
  function resize() {
    dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    canvas.width = Math.round((canvas.clientWidth || innerWidth) * dpr);
    canvas.height = Math.round((canvas.clientHeight || innerHeight) * dpr);
  }
  resize();

  const art = {};
  const SRC = {
    rise: 'assets/moonIllusion/rise.webp', high: 'assets/moonIllusion/high.webp', finger: 'assets/moonIllusion/finger.webp',
    scroll: 'assets/moonIllusion/scroll.webp', tube: 'assets/moonIllusion/tube.webp', moon: 'assets/objectPhotos/moon.webp',
  };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 29;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 240 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);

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
    el.style.fontSize = `${size * LS}px`;
    el.style.transform = align === 'center' ? 'translate(-50%, -50%)' : align === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)';
    el.style.background = pill ? 'rgba(4, 8, 16, 0.62)' : 'none';
    el.style.padding = pill ? `${3 * LS}px ${10 * LS}px` : '0';
    el.style.borderRadius = pill ? '999px' : '0';
    el.style.opacity = '1';
    used.add(i);
  }
  const WORDS = {
    ask: '달이 정말 커진 걸까?', same: '사진으로 재면 거의 같은 크기', smaller: '지평선의 달, 겉보기 지름은 오히려 약 1.6% 작음', low: '지평선의 달', high: '머리 위의 달',
    nearer: '머리 위의 달이 약 6,300km 가까움', under2: '약 1.6% 차이, 눈으로는 알기 어려움', earth: '지구', you: '나', finger: '새끼손가락 끝 하나로 가려짐',
    illusion: '달 착시', looks: '보이는 크기', real: '실제 크기', old: '2,300년도 더 된 수수께끼', people: '아리스토텔레스 · 프톨레마이오스',
    dome: '둥근 지붕?', bowl: '우리가 느끼는 하늘: 납작한 그릇', farther: '지평선 쪽이 더 멀게 느껴짐', sameAngle: '눈에 같은 크기로 비침', feltFar: '더 멀다고 느끼면 더 크게',
    things: '견줄 것: 건물, 나무', empty: '둘레는 텅 빈 하늘', rings: '가운데 원은 둘 다 같은 크기', tube: '대롱으로 달만 보면', less: '착시가 줄어들기도',
    unsolved: '아직 다투는 중', sun: '지평선의 태양', stars: '지평선 가까운 별자리', also: '같은 착시', photo: '같은 배율로 찍어 견주기', almost: '크기는 거의 같음',
  };

  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#040a1c'); g.addColorStop(0.6, '#0b1a3c'); g.addColorStop(1, '#050b18');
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
  // The Moon (the game's photo, cut round) about (x, y), radius r.
  function moon(x, y, r, a = 1, glow = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    if (glow) { ctx.shadowColor = `rgba(220, 230, 255, ${0.6 * glow})`; ctx.shadowBlur = r * 0.6; }
    ctx.fillStyle = '#d8dce6'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    const im = art.moon;
    if (im) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
      const s = (2 * r * 1.06) / Math.min(im.width, im.height);
      ctx.drawImage(im, x - (im.width * s) / 2, y - (im.height * s) / 2, im.width * s, im.height * s);
    }
    ctx.restore();
  }
  function arrowHead(x, y, ang, col, a, size) {
    ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x - size * Math.cos(ang - 0.42), y - size * Math.sin(ang - 0.42));
    ctx.lineTo(x - size * Math.cos(ang + 0.42), y - size * Math.sin(ang + 0.42)); ctx.fill();
  }
  function line(x0, y0, x1, y1, col, a = 1, w = 2, dash = false, head = false) {
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr; ctx.lineCap = 'round';
    if (dash) ctx.setLineDash([6 * dpr, 6 * dpr]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.setLineDash([]);
    if (head) arrowHead(x1, y1, Math.atan2(y1 - y0, x1 - x0), col, a, (7 + w * 2) * dpr);
    ctx.restore();
  }
  // A measuring bar under a disc (x ± r), ticks at both ends.
  function ruler(x, y, r, col, a = 1) {
    line(x - r, y, x + r, y, col, a, 2);
    line(x - r, y - 6 * dpr, x - r, y + 6 * dpr, col, a, 2);
    line(x + r, y - 6 * dpr, x + r, y + 6 * dpr, col, a, 2);
  }
  // A low skyline of houses and trees along y (the horizon), across the width.
  function town(W, y, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#0a1226';
    let x = 0, s = 7;
    while (x < W) {
      s = (s * 9301 + 49297) % 233280;
      const k = s / 233280, w = W * (0.04 + 0.05 * k), h = W * (0.03 + 0.05 * ((s * 7) % 100) / 100);
      if (k < 0.3) { ctx.beginPath(); ctx.arc(x + w / 2, y - h * 0.8, w * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x + w * 0.45, y - h * 0.5, w * 0.1, h * 0.5); }
      else { ctx.fillRect(x, y - h, w, h); ctx.beginPath(); ctx.moveTo(x - w * 0.05, y - h); ctx.lineTo(x + w / 2, y - h - w * 0.4); ctx.lineTo(x + w * 1.05, y - h); ctx.fill(); }
      x += w * 1.05;
    }
    ctx.fillRect(0, y, W, canvas.height - y);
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
    for (const d of [ASK.measure, PARTS.why[0], WHY.finger, WHY.illusion, PARTS.old[0], PARTS.sky[0], SKY.far, PARTS.compare[0], COMPARE.rings, COMPARE.tube, PARTS.end[0], END_AT.sun, END_AT.photo]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    const r = S * 0.13;

    if (inside(PARTS.ask, T)) {
      if (T < ASK.measure) {
        photo('rise', T, 0, { zoom: 0.07, fy: 0.55 });
        label(1, w.ask, W / 2, TOP, '#ffffff', 15, 'center', true);
      } else {
        // The two moons side by side, the same bar under each; the low one a hair smaller.
        space(W, H, T);
        town(W, H * 0.68, 0.9);
        // (The high moon's name kept clear of the two top lines.)
        const xh = W * 0.7, yh = Math.max(H * 0.37, TOP + (30 * LS + 40) * dpr + r);
        const xl = W * 0.3, yl = Math.max(H * 0.58, yh + r * 1.5);
        moon(xl, yl, r * 0.983); moon(xh, yh, r);
        const k = smooth(ASK.measure + 1, ASK.measure + 3, T);
        ruler(xl, yl + r + 14 * dpr, r * 0.983, GOLD, k); ruler(xh, yh + r + 14 * dpr, r, GOLD, k);
        label(2, w.low, xl, yl - r - 16 * dpr, '#ffffff', 12, 'center', true);
        label(3, w.high, xh, yh - r - 16 * dpr, '#ffffff', 12, 'center', true);
        if (k > 0.3) label(4, w.same, W / 2, TOP, rgba(GOLD, 1), 14, 'center', true);
        if (T > ASK.measure + 4) label(5, w.smaller, W / 2, TOP + 30 * dpr * LS, rgba(BLUE, 1), 13, 'center', true);
      }
    } else if (inside(PARTS.why, T)) {
      if (T < WHY.finger) {
        // The Earth, the watcher on top, and the Moon two ways: overhead (nearer) and on the
        // horizon (farther). The Earth drawn large next to the Moon's orbit (not to scale).
        space(W, H, T);
        const ex = W / 2, ey = H * 0.62, er = S * 0.2;
        ctx.save(); ctx.fillStyle = 'rgba(70, 130, 220, 0.9)'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        const px = ex, py = ey - er;
        ctx.save(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 4 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        // (The overhead moon kept under the two top lines: a shorter reach on a short screen.)
        const D = Math.min(S * 0.55, ey - TOP - (30 * LS + 34) * dpr - r * 0.35);
        // (The Moon's distance from the Earth's middle is the same both times.)
        const mx1 = ex, my1 = ey - D, mx2 = ex + Math.sqrt(D * D - er * er) * 0.98, my2 = py - 2 * dpr;
        const k = smooth(PARTS.why[0] + 1, PARTS.why[0] + 3, T);
        moon(mx1, my1, r * 0.35, 1, 0.5);
        moon(Math.min(mx2, W - r * 0.4), my2, r * 0.35, k, 0.5);
        line(px, py, mx1, my1 + r * 0.38, GOLD, 0.9, 2.5, false, true);
        line(px, py, Math.min(mx2, W - r * 0.4) - r * 0.38, my2, BLUE, 0.9 * k, 2.5, true, true);
        label(10, w.earth, ex, ey + er * 0.2, '#ffffff', 13, 'center', false);
        label(11, w.you, px - 18 * dpr, py - 10 * dpr, '#ffffff', 12, 'center', false);
        label(12, w.nearer, W / 2, TOP, rgba(GOLD, 1), 13, 'center', true);
        if (T > PARTS.why[0] + 4) label(13, w.under2, W / 2, TOP + 30 * dpr * LS, '#ffffff', 13, 'center', true);
      } else if (T < WHY.illusion) {
        photo('finger', T, WHY.finger, { zoom: 0.06 });
        label(14, w.finger, W / 2, TOP, '#ffffff', 14, 'center', true);
      } else {
        // What we see and what is there: a big, glowing low moon beside the same-sized real one.
        space(W, H, T);
        town(W, H * 0.66, 0.9);
        const k = smooth(WHY.illusion + 1, WHY.illusion + 4, T);
        moon(W * 0.3, H * 0.5, r * (1 + 0.5 * (1 - k)), 1, 1);
        moon(W * 0.72, H * 0.5, r, 1, 0.5);
        label(15, w.looks, W * 0.3, H * 0.5 + r * 1.6 + 10 * dpr, rgba(BLUE, 1), 12, 'center', true);
        label(16, w.real, W * 0.72, H * 0.5 + r + 24 * dpr, rgba(GREEN, 1), 12, 'center', true);
        label(17, w.illusion, W / 2, TOP, rgba(GOLD, 1), 17, 'center', true);
      }
    } else if (inside(PARTS.old, T)) {
      photo('scroll', T, PARTS.old[0], { zoom: 0.06 });
      label(20, w.old, W / 2, TOP, '#ffffff', 14, 'center', true);
      if (T > PARTS.old[0] + 3) label(21, w.people, W / 2, TOP + 30 * dpr * LS, rgba(GOLD, 1), 12, 'center', true);
    } else if (inside(PARTS.sky, T)) {
      space(W, H, T);
      const gx = W / 2, gy = H * 0.62, R = S * 0.44;
      ctx.save(); ctx.fillStyle = '#0a1226'; ctx.fillRect(0, gy, W, H - gy); ctx.restore();
      ctx.save(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(gx, gy - 4 * dpr, 5 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (T < SKY.far) {
        // The true dome (dashed) and the bowl we feel (flat on top, far at the sides).
        ctx.save(); ctx.strokeStyle = 'rgba(200, 210, 240, 0.45)'; ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
        ctx.beginPath(); ctx.arc(gx, gy, R * 0.75, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.restore();
        const k = smooth(PARTS.sky[0] + 2, PARTS.sky[0] + 4, T);
        ctx.save(); ctx.strokeStyle = rgba(BLUE, 0.9 * k); ctx.lineWidth = 3 * dpr;
        ctx.beginPath(); ctx.ellipse(gx, gy, R * 1.05, R * 0.42, 0, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.restore();
        label(30, w.dome, gx, gy - R * 0.75 - 16 * dpr, '#c8d2e6', 12, 'center', false);
        if (k > 0.3) {
          label(31, w.bowl, W / 2, TOP, rgba(BLUE, 1), 13, 'center', true);
          line(gx + R * 0.15, gy - 14 * dpr, gx + R * 0.95, gy - 14 * dpr, GOLD, 0.9 * k, 2.5, false, true);
          label(32, w.farther, W / 2, gy + 28 * dpr, rgba(GOLD, 1), 13, 'center', true);
        }
      } else {
        // The same angle from the eye: a disc near and a disc far fill it; the far one is bigger.
        const ang = 0.13, nearD = R * 0.45, farD = R * 1.15, ey = gy - 4 * dpr;
        const k = smooth(SKY.far + 1, SKY.far + 3, T);
        ctx.save(); ctx.strokeStyle = 'rgba(200, 210, 240, 0.55)'; ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); ctx.moveTo(gx, ey); ctx.lineTo(gx + farD, ey - farD * Math.tan(ang)); ctx.moveTo(gx, ey); ctx.lineTo(gx + farD, ey + farD * Math.tan(ang)); ctx.stroke(); ctx.restore();
        // (The cone runs right along the ground, as the horizon lies.)
        moon(gx + nearD, ey, nearD * Math.tan(ang), 1, 0.4);
        moon(gx + farD, ey, farD * Math.tan(ang), k, 0.6);
        label(33, w.sameAngle, W / 2, TOP, '#ffffff', 13, 'center', true);
        if (k > 0.3) label(34, w.feltFar, W / 2, TOP + 30 * dpr * LS, rgba(GOLD, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.compare, T)) {
      if (T < COMPARE.rings) {
        const half = PARTS.compare[0] + 4.5;
        if (T < half) {
          photo('rise', T, PARTS.compare[0], { zoom: 0.04, fy: 0.55 });
          label(40, w.things, W / 2, TOP, '#ffffff', 14, 'center', true);
        } else {
          photo('high', T, half, { zoom: 0.04 });
          label(41, w.empty, W / 2, TOP, '#ffffff', 14, 'center', true);
        }
      } else if (T < COMPARE.tube) {
        // Two same circles: one ringed by small ones, one by big ones.
        space(W, H, T);
        const c = r * 0.55, ys = H * 0.45, xs = [W * 0.28, W * 0.72];
        const k = smooth(COMPARE.rings + 1, COMPARE.rings + 3, T);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgba(150, 190, 255, 0.8)';
          ctx.beginPath(); ctx.arc(xs[0] + Math.cos(a) * c * 1.8, ys + Math.sin(a) * c * 1.8, c * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgba(150, 190, 255, 0.8)';
          ctx.beginPath(); ctx.arc(xs[1] + Math.cos(a) * c * 2.7, ys + Math.sin(a) * c * 2.7, c * 1.3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        for (const x of xs) { ctx.save(); ctx.fillStyle = rgba(GOLD, 1); ctx.beginPath(); ctx.arc(x, ys, c, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        label(42, w.rings, W / 2, H * 0.68, rgba(GOLD, 1), 13, 'center', true);
      } else {
        photo('tube', T, COMPARE.tube, { zoom: 0.06 });
        label(43, w.tube, W / 2, TOP, '#ffffff', 14, 'center', true);
        if (T > COMPARE.tube + 3) label(44, w.less, W / 2, TOP + 30 * dpr * LS, rgba(GOLD, 1), 13, 'center', true);
      }
    } else if (inside(PARTS.end, T)) {
      space(W, H, T);
      if (T < END_AT.sun) {
        moon(W / 2, H * 0.44, r, 1, 0.8);
        for (let i = 0; i < 3; i++) {
          const a = T * 0.6 + (i * Math.PI * 2) / 3;
          label(50 + i, '?', W / 2 + Math.cos(a) * r * 1.8, H * 0.44 + Math.sin(a) * r * 1.3, rgba(BLUE, 1), 22, 'center', false);
        }
        label(53, w.unsolved, W / 2, TOP, '#ffffff', 15, 'center', true);
      } else if (T < END_AT.photo) {
        // A big low Sun on one side, Orion low on the other.
        const hy = H * 0.62;
        const g = ctx.createLinearGradient(0, H * 0.3, 0, hy);
        g.addColorStop(0, 'rgba(60, 90, 170, 0)'); g.addColorStop(1, 'rgba(255, 150, 140, 0.35)');
        ctx.fillStyle = g; ctx.fillRect(0, H * 0.3, W * 0.5, hy - H * 0.3);
        ctx.save(); ctx.shadowColor = 'rgba(255, 170, 120, 0.9)'; ctx.shadowBlur = r * 0.8; ctx.fillStyle = '#ffd2b0';
        ctx.beginPath(); ctx.arc(W * 0.27, hy - r * 0.6, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        town(W, hy, 1);
        const O = [[0, 0], [0.5, 0.1], [0.12, 0.55], [0.22, 0.58], [0.32, 0.6], [0.05, 1.05], [0.45, 1.1]];
        const ox = W * 0.62, oy = hy - S * 0.42, os = S * 0.3;
        for (const [u, v] of O) { ctx.save(); ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#bcd0ff'; ctx.shadowBlur = 6 * dpr; ctx.beginPath(); ctx.arc(ox + u * os, oy + v * os * 0.9, 3 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        label(54, w.sun, W * 0.27, hy + 24 * dpr, rgba(RED, 1), 12, 'center', true);
        label(55, w.stars, W * 0.7, hy + 24 * dpr, rgba(BLUE, 1), 12, 'center', true);
        label(56, w.also, W / 2, TOP, rgba(GOLD, 1), 15, 'center', true);
      } else {
        // Two photos, low and high, slid onto each other: the discs match.
        const k = smooth(END_AT.photo + 1, END_AT.photo + 5, T);
        const xa = W * (0.28 + 0.22 * k), xb = W * (0.72 - 0.22 * k), y = H * 0.44;
        moon(xa, y, r * 1.2 * 0.983, 0.85, 0.5);
        moon(xb, y, r * 1.2, 0.6, 0.5);
        label(57, w.photo, W / 2, TOP, '#ffffff', 14, 'center', true);
        if (k > 0.9) label(58, w.almost, W / 2, y + r * 1.5 + 14 * dpr, rgba(GOLD, 1), 15, 'center', true);
      }
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
