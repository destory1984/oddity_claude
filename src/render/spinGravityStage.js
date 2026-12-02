// Can spinning a spaceship make gravity? (the user, 2026-12-02: "우주선을 돌리기만 하면 인공중력을 만들 수
// 있을까?", "만들어봐"; the captions checked by GPT, assets/codex/spinGravity/check-answer.md.)
// GPT paintings (wheel, inside, city, float), NASA's photo from Gemini 11 of the tethered Agena
// and NASA Ames' 1975 painting of a wheel colony (Rick Guidice), under drawn diagrams.
//   ask:    a wheel-shaped station turning; why astronauts float (falling with the station).
//   wheel:  spun, the rim's inner face becomes the floor; the body would go straight, the floor
//           keeps turning it inward; felt as weight, as a floor on Earth; outward is down; one
//           floating in the middle is not pulled down.
//   speed:  a small wheel must spin fast (100 m across: 4 turns a minute); spinning fast, a thrown
//           ball seems to curve and turning your head may make you dizzy; 2 turns a minute needs
//           a wheel about 450 m across.
//   real:   Gemini 11 and the Agena turning on a tether, 1966; the 1975 wheel city, 1.8 km
//           across, 10,000 people; none built: astronauts still float.
//   end:    yes: a turning floor holding you up; the bigger the wheel, the slower it may turn.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  ask: [0, 18],
  wheel: [18, 63],
  speed: [63, 90],
  real: [90, 117],
  end: [117, 130],
};
export const END = 130;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [9, 9],
  [18.13, 18],
  [45.13, 45],
  [54.39, 54],
  [63.49, 63],
  [73.87, 72],
  [91.87, 90],
  [101.86, 99],
  [110.86, 108],
  [122.67, 117],
  [135.67, END],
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
const ASK = { float: 9 };
const WHEEL = { straight: 27, feel: 36, down: 45, middle: 54 };
const SPEED = { curve: 72, big: 81 };
const REAL = { city: 99, still: 108 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 205, 90], SKY = [150, 190, 255], RED = [255, 120, 90], GREEN = [140, 230, 160], HULL = [200, 210, 228];
// Turns a second: 4 a minute (a wheel 100 m across), 2 a minute (450 m), the plain diagrams' own.
const FAST = (4 * 2 * Math.PI) / 60, SLOW = (2 * 2 * Math.PI) / 60, SHOW = 0.3;

export function createSpinGravityStage(canvas, { maxDpr = 2 } = {}) {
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
    wheel: 'assets/spinGravity/wheel.webp', float: 'assets/spinGravity/float.webp', inside: 'assets/spinGravity/inside.webp', city: 'assets/spinGravity/city.webp',
    gemini: 'assets/spinGravity/gemini.webp', torus: 'assets/spinGravity/torus.webp',
  };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 53;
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
    el.style.fontSize = `${size}px`;
    el.style.transform = align === 'center' ? 'translate(-50%, -50%)' : align === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)';
    el.style.background = pill ? 'rgba(4, 8, 16, 0.62)' : 'none';
    el.style.padding = pill ? '3px 10px' : '0';
    el.style.borderRadius = pill ? '999px' : '0';
    el.style.opacity = '1';
    used.add(i);
  }
  const WORDS = {
    ask: '돌리기만 하면 중력이 생길까?', float: '떠 있는 까닭: 정거장과 함께 떨어지는 중', floor: '바깥 테두리 안쪽 면 = 바닥', straight: '몸은 곧장 가려 함',
    push: '바닥이 안쪽으로 밀어 꺾어 줌', earth: '지구', ship: '도는 바퀴', holds: '바닥이 받쳐 줌', same: '발바닥에 같은 느낌', down: '바깥쪽 = 아래', up: '가운데 = 위',
    middle: '한가운데: 바닥으로 끌려가지 않음', together: '바닥에 닿아 함께 돌아야 무게', small: '지름 100m · 1분에 4바퀴', ball: '던진 공이 휘어 보임', dizzy: '고개를 돌리면 어지러울 수도',
    big: '지름 450m · 1분에 2바퀴', gemini: '1966년 · 제미니 11호와 아제나', tether: '약 30m 줄로 이어 함께 돎', weak: '아주 약한 인공중력', torus: '1975년 · 지름 1.8km, 1만 명이 사는 바퀴',
    ames: 'NASA 에임스 · 릭 귀디스 그림', still: '오늘의 우주인: 여전히 둥둥', yes: '도는 바닥이 받쳐 주면 된다', slower: '크게 만들수록 천천히 돌아도 됨',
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
  // A photo in a frame, w wide about (cx, cy).
  function framed(name, cx, cy, w, a = 1) {
    const im = art[name];
    if (!im) return;
    const h = (w * im.height) / im.width;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h);
    ctx.strokeStyle = 'rgba(230, 236, 250, 0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
  }
  function arrowHead(x, y, ang, col, a, size) {
    ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x - size * Math.cos(ang - 0.42), y - size * Math.sin(ang - 0.42));
    ctx.lineTo(x - size * Math.cos(ang + 0.42), y - size * Math.sin(ang + 0.42)); ctx.fill();
  }
  function arrow(x0, y0, x1, y1, col, a = 1, w = 3, dash = false) {
    ctx.save();
    ctx.shadowColor = rgba(col, 0.8 * a); ctx.shadowBlur = 8 * dpr;
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr; ctx.lineCap = 'round';
    if (dash) ctx.setLineDash([7 * dpr, 7 * dpr]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.setLineDash([]);
    arrowHead(x1, y1, Math.atan2(y1 - y0, x1 - x0), col, a, (8 + w * 2) * dpr);
    ctx.restore();
  }
  // The way round: an arc about (cx, cy) from angle a0 to a1 (screen angles, clockwise as they grow).
  function turn(cx, cy, r, a0, a1, col, a = 1, w = 2.5) {
    ctx.save();
    ctx.shadowColor = rgba(col, 0.8 * a); ctx.shadowBlur = 8 * dpr;
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1, a1 < a0); ctx.stroke();
    const dir = Math.sign(a1 - a0);
    arrowHead(cx + r * Math.cos(a1), cy + r * Math.sin(a1), a1 + (dir * Math.PI) / 2, col, a, (7 + w * 2) * dpr);
    ctx.restore();
  }
  // A person (head, body, legs) standing with the feet at (x, y), the head toward angle `up`.
  function person(x, y, up, size, col = [235, 238, 245], a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.translate(x, y); ctx.rotate(up + Math.PI / 2);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)'; ctx.shadowBlur = size * 0.15;
    ctx.strokeStyle = rgba(col, 1); ctx.fillStyle = rgba(col, 1); ctx.lineWidth = size * 0.13; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-size * 0.18, 0); ctx.lineTo(0, -size * 0.45); ctx.lineTo(size * 0.18, 0);
    ctx.moveTo(0, -size * 0.45); ctx.lineTo(0, -size * 0.8);
    ctx.moveTo(-size * 0.22, -size * 0.62); ctx.lineTo(size * 0.22, -size * 0.62);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -size * 0.92, size * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // The wheel about (cx, cy), rim radius R, turned by `ang`; people (angles on the rim) stand on its
  // inner face. floor > 0 lights the floor.
  function wheel(cx, cy, R, ang, { a = 1, people = [], floor = 0, size = R * 0.24 } = {}) {
    ctx.save(); ctx.globalAlpha *= a;
    const band = R * 0.11;
    ctx.strokeStyle = rgba(HULL, 0.55); ctx.lineWidth = R * 0.035;
    for (let i = 0; i < 4; i++) {
      const t = ang + (i * Math.PI) / 2;
      ctx.beginPath(); ctx.moveTo(cx + R * 0.08 * Math.cos(t), cy + R * 0.08 * Math.sin(t)); ctx.lineTo(cx + (R - band) * Math.cos(t), cy + (R - band) * Math.sin(t)); ctx.stroke();
    }
    ctx.fillStyle = rgba(HULL, 0.9); ctx.beginPath(); ctx.arc(cx, cy, R * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba(HULL, 0.85); ctx.lineWidth = band;
    ctx.beginPath(); ctx.arc(cx, cy, R - band / 2, 0, Math.PI * 2); ctx.stroke();
    // Marks on the hull, to see it turn.
    ctx.strokeStyle = 'rgba(60, 70, 90, 0.9)'; ctx.lineWidth = 2 * dpr;
    for (let i = 0; i < 16; i++) {
      const t = ang + (i * Math.PI) / 8;
      ctx.beginPath(); ctx.moveTo(cx + (R - band) * Math.cos(t), cy + (R - band) * Math.sin(t)); ctx.lineTo(cx + R * Math.cos(t), cy + R * Math.sin(t)); ctx.stroke();
    }
    if (floor > 0) {
      ctx.strokeStyle = rgba(GOLD, floor); ctx.lineWidth = 3.5 * dpr; ctx.shadowColor = rgba(GOLD, floor); ctx.shadowBlur = 10 * dpr;
      ctx.beginPath(); ctx.arc(cx, cy, R - band, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
    }
    for (const p of people) {
      const t = ang + p;
      person(cx + (R - band) * Math.cos(t), cy + (R - band) * Math.sin(t), t + Math.PI, size);
    }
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
    for (const d of [ASK.float, PARTS.wheel[0], WHEEL.feel, WHEEL.down, WHEEL.middle, PARTS.speed[0], SPEED.big, PARTS.real[0], REAL.city, REAL.still, PARTS.end[0]]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    // (The wheel and the arrows round it, R * 1.12, kept under the top names: render/clockZone.js.)
    const cx = W / 2, cy = H * 0.47, R = Math.min(S * 0.4, (cy - TOP - 16 * dpr) / 1.12);

    if (inside(PARTS.ask, T)) {
      if (T < ASK.float) {
        photo('wheel', T, 0, { zoom: 0.06 });
        label(1, w.ask, W / 2, TOP, '#ffffff', 15, 'center', true);
        turn(W / 2, H * 0.52, S * 0.46, -2.4, -1.2, SKY, 0.7 * smooth(1.5, 3.5, T), 2.5);
      } else {
        photo('float', T, ASK.float, { zoom: 0.06 });
        label(2, w.float, W / 2, TOP, '#ffffff', 13, 'center', true);
      }
    } else if (inside(PARTS.wheel, T)) {
      space(W, H, T);
      if (T < WHEEL.straight) {
        // The wheel set turning; its floor lit.
        const spin = SHOW * smooth(PARTS.wheel[0] + 1, PARTS.wheel[0] + 4, T) * (T - PARTS.wheel[0]);
        wheel(cx, cy, R, spin, { floor: smooth(PARTS.wheel[0] + 3, PARTS.wheel[0] + 5, T) });
        turn(cx, cy, R * 1.12, -2.3, -1.3, SKY, 0.8, 2.5);
        if (T > PARTS.wheel[0] + 3) label(10, w.floor, W / 2, TOP, rgba(GOLD, 1), 14, 'center', true);
      } else if (T < WHEEL.feel) {
        // One person on the floor: the way they would go straight, and the floor turning them in.
        const spin = SHOW * (T - PARTS.wheel[0]);
        const p = Math.PI / 2;
        wheel(cx, cy, R, spin, { people: [p], floor: 0.6 });
        const t = spin + p, r = R * 0.89;
        const x = cx + r * Math.cos(t), y = cy + r * Math.sin(t);
        const k = smooth(WHEEL.straight + 1, WHEEL.straight + 3, T), k2 = smooth(WHEEL.straight + 3.5, WHEEL.straight + 5.5, T);
        // (The wheel turns clockwise on the screen: straight ahead is along t + 90°.)
        arrow(x, y, x + R * 0.75 * Math.cos(t + Math.PI / 2), y + R * 0.75 * Math.sin(t + Math.PI / 2), SKY, 0.9 * k, 2.5, true);
        arrow(x, y, x - R * 0.32 * Math.cos(t), y - R * 0.32 * Math.sin(t), GOLD, 0.95 * k2, 4);
        if (k > 0.3) label(11, w.straight, W / 2, TOP, rgba(SKY, 1), 14, 'center', true);
        if (k2 > 0.3) label(12, w.push, W / 2, TOP + 30 * dpr, rgba(GOLD, 1), 14, 'center', true);
      } else if (T < WHEEL.down) {
        // A floor on Earth and the wheel's floor: the same push on the soles.
        const xs = [W * 0.27, W * 0.73], fy = H * 0.5, s = S * 0.2;
        ctx.save(); ctx.strokeStyle = rgba(GREEN, 0.9); ctx.lineWidth = 4 * dpr;
        ctx.beginPath(); ctx.moveTo(xs[0] - S * 0.2, fy); ctx.lineTo(xs[0] + S * 0.2, fy); ctx.stroke();
        ctx.strokeStyle = rgba(GOLD, 0.9);
        ctx.beginPath(); ctx.arc(xs[1], fy - S * 0.9, S * 0.9, Math.PI / 2 - 0.25, Math.PI / 2 + 0.25); ctx.stroke();
        ctx.restore();
        person(xs[0], fy, -Math.PI / 2, s);
        person(xs[1], fy, -Math.PI / 2, s);
        const k = smooth(WHEEL.feel + 1.5, WHEEL.feel + 3.5, T);
        for (const x of xs) arrow(x - s * 0.5, fy + s * 0.55, x - s * 0.5, fy + s * 0.05, GOLD, 0.95 * k, 3.5);
        label(20, w.earth, xs[0], fy + s * 1.0, rgba(GREEN, 1), 14, 'center', true);
        label(21, w.ship, xs[1], fy + s * 1.0, rgba(GOLD, 1), 14, 'center', true);
        if (k > 0.3) label(22, w.holds, W / 2, TOP, '#ffffff', 14, 'center', true);
        if (T > WHEEL.feel + 5) label(23, w.same, W / 2, TOP + 30 * dpr, rgba(GOLD, 1), 14, 'center', true);
      } else if (T < WHEEL.middle) {
        photo('inside', T, WHEEL.down, { zoom: 0.06 });
        label(30, w.down, W / 2, H * 0.68, rgba(GOLD, 1), 14, 'center', true);
        label(31, w.up, W / 2, TOP, rgba(SKY, 1), 14, 'center', true);
      } else {
        // The wheel turns; the one in the middle stays where she floats.
        const spin = SHOW * (T - WHEEL.middle);
        wheel(cx, cy, R, spin, { people: [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2], floor: 0.5 });
        const bob = Math.sin(T * 1.3) * R * 0.03;
        person(cx + R * 0.3, cy + R * 0.12 + bob, -Math.PI / 2 + 0.5 + 0.15 * Math.sin(T * 0.7), R * 0.3, SKY);
        turn(cx, cy, R * 1.12, -2.3, -1.3, SKY, 0.8, 2.5);
        label(40, w.middle, W / 2, TOP, rgba(SKY, 1), 13, 'center', true);
        if (T > WHEEL.middle + 3) label(41, w.together, W / 2, H * 0.72, rgba(GOLD, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.speed, T)) {
      space(W, H, T);
      if (T < SPEED.curve) {
        // A small wheel turning as fast as it must: 4 turns a minute.
        wheel(cx, cy, R * 0.7, FAST * (T - PARTS.speed[0]), { people: [0, Math.PI], floor: 0.5, size: R * 0.13 });
        turn(cx, cy, R * 0.85, -2.3, -1.1, RED, 0.85, 3);
        label(50, w.small, W / 2, TOP, rgba(RED, 1), 14, 'center', true);
      } else if (T < SPEED.big) {
        // Seen from inside: a ball thrown across the wheel curves aside.
        const spin = FAST * (T - PARTS.speed[0]);
        const p = Math.PI / 2;
        wheel(cx, cy, R, spin, { people: [p], floor: 0.5 });
        const t = spin + p, r = R * 0.89;
        const x0 = cx + r * Math.cos(t), y0 = cy + r * Math.sin(t) ;
        // (The path as the thrower sees it: aimed at the middle, it falls behind the turn.)
        const k = ((T - SPEED.curve) % 3) / 3;
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.7); ctx.lineWidth = 2 * dpr; ctx.setLineDash([5 * dpr, 6 * dpr]);
        ctx.beginPath();
        const pt = (u) => {
          const along = u * R * 1.5, side = u * u * R * 0.7;
          const ix = -Math.cos(t), iy = -Math.sin(t), sx = Math.cos(t - Math.PI / 2), sy = Math.sin(t - Math.PI / 2);
          return [x0 + ix * along + sx * side + ix * R * 0.2, y0 + iy * along + sy * side + iy * R * 0.2];
        };
        for (let i = 0; i <= 30; i++) { const [x, y] = pt(i / 30); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke(); ctx.restore();
        const [bx, by] = pt(k);
        ctx.fillStyle = rgba(GOLD, 1); ctx.beginPath(); ctx.arc(bx, by, 6 * dpr, 0, Math.PI * 2); ctx.fill();
        label(51, w.ball, W / 2, TOP, rgba(GOLD, 1), 14, 'center', true);
        if (T > SPEED.curve + 4) label(52, w.dizzy, W / 2, H * 0.74, '#ffffff', 13, 'center', true);
      } else {
        // The small wheel by the big one, to scale (100 m and 450 m across): fast and slow.
        const bx = W / 2, by = H * 0.47;
        const Rb = Math.min(S * 0.46, by - TOP - 18 * dpr), Rs = Rb / 4.5;
        wheel(bx, by, Rb, SLOW * (T - SPEED.big), { floor: 0.5, people: [Math.PI / 2], size: Rb * 0.08 });
        wheel(bx, by, Rs, FAST * (T - SPEED.big), { a: 0.95 });
        label(53, w.big, W / 2, TOP, rgba(GREEN, 1), 14, 'center', true);
        label(54, w.small, W / 2, by + Rs + 22 * dpr, rgba(RED, 1), 12, 'center', true);
      }
    } else if (inside(PARTS.real, T)) {
      if (T < REAL.city) {
        space(W, H, T);
        framed('gemini', W / 2, H * 0.5, S * 0.68);
        label(60, w.gemini, W / 2, TOP, '#ffffff', 14, 'center', true);
        if (T > PARTS.real[0] + 2) label(61, w.tether, W / 2, TOP + 28 * dpr, rgba(GOLD, 1), 13, 'center', true);
        if (T > PARTS.real[0] + 5) label(62, w.weak, W / 2, TOP + 54 * dpr, rgba(SKY, 1), 13, 'center', true);
      } else if (T < REAL.still) {
        photo('torus', T, REAL.city, { zoom: 0.08, fx: 0.42, fy: 0.55 });
        label(63, w.torus, W / 2, TOP, '#ffffff', 13, 'center', true);
        label(64, w.ames, W / 2, TOP + 28 * dpr, '#c8d2e6', 11, 'center', true);
      } else {
        photo('float', T, REAL.still, { zoom: 0.05, fx: 0.55 });
        label(65, w.still, W / 2, TOP, '#ffffff', 14, 'center', true);
      }
    } else if (inside(PARTS.end, T)) {
      photo('city', T, PARTS.end[0], { zoom: 0.08 });
      label(70, w.yes, W / 2, TOP, rgba(GOLD, 1), 15, 'center', true);
      if (T > PARTS.end[0] + 3) label(71, w.slower, W / 2, TOP + 30 * dpr, '#ffffff', 13, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
