// Why was a small rocket enough to leave the Moon? (the user, 2026-12-01: "지구를 떠나는 로켓은
// 어마어마하게 큰 데, 아폴로11호가 달을 떠나는데에는 아주 작은 로켓만 있었잖아. 그게 어떻게
// 가능해?", "쇼츠로 만들자", "나" (a space fact first, then its Short), "그대로 만들어").
// NASA's own photos where there are some (assets/tours/pad.webp, assets/liftoff/eagle-moon,
// eagle-orbit, launch, capsule), GPT paintings where there are none (assets/liftoff/earthmoon,
// eaglepad, ascent, reentry), diagrams drawn over them (the user: "설마 그래픽을 저렇게 올릴건
// 아니지?", "가 + 나").
//   intro:   Saturn V, 110 m, 2,900 t; Eagle's top half, about 3 m, 5 t; side by side.
//   gravity: the Moon pulls a sixth as hard; 7.8 km/s round the Earth, 1.7 round the Moon;
//            through the air and against the pull, more than 9 on Earth.
//   fuel:    a rocket lifts its own fuel; fuel to lift that fuel: it snowballs; Saturn V about
//            85% fuel, three stages dropped one by one.
//   air:     no air on the Moon: no streamlined skin, no strong frame; Eagle tips over at once
//            and flies sideways.
//   load:    only up to Columbia in Moon orbit, two people and 22 kg of rocks; the way home
//            Columbia's engine, and the air the brake.
//   end:     side by side again, 2,900 t against 5 t.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  intro: [0, 27],
  gravity: [27, 54],
  fuel: [54, 81],
  air: [81, 99],
  load: [99, 117],
  end: [117, 130],
};
export const END = 130;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
// (하린's line 12 runs 8.70 s: the captions after it come 0.4 s later.)
export const KNOTS = [
  [0, 0],
  [10.8, 9],
  [21.53, 18],
  [39.53, 36],
  [48.63, 45],
  [59.89, 54],
  [68.89, 63],
  [78.44, 72],
  [87.79, 81],
  [105.79, 99],
  [116.46, 108],
  [126.38, 117],
  [139.38, END],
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
const INTRO = { eagle: 9, side: 18 };
const GRAV = { speed: 36, loss: 45 };
const FUEL = { snow: 63, saturn: 72 };
const AIR = { tilt: 90 };
const LOAD = { home: 108 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], SKY = [150, 190, 255], FIRE = [255, 150, 80], FUELC = [255, 170, 90], ROCK = [200, 196, 188];

export function createLiftoffStage(canvas, { maxDpr = 2 } = {}) {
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
  const SRC = { pad: 'assets/tours/pad.webp', eagleMoon: 'assets/liftoff/eagle-moon.webp', eagleOrbit: 'assets/liftoff/eagle-orbit.webp', launch: 'assets/liftoff/launch.webp', capsule: 'assets/liftoff/capsule.webp', earthmoon: 'assets/liftoff/earthmoon.webp', eaglepad: 'assets/liftoff/eaglepad.webp', ascent: 'assets/liftoff/ascent.webp', reentry: 'assets/liftoff/reentry.webp' };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 29;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 240 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  const craters = Array.from({ length: 26 }, () => [rnd(), rnd(), 0.01 + rnd() * 0.05]);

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
    saturn: '새턴 5호', saturnSize: '높이 110m · 약 2,900톤', eagle: '이글의 윗부분', eagleSize: '높이 약 3.8m · 약 5톤', zoom: '크게 본 모습',
    why: '600배 가벼운데 어떻게?', earth: '지구', moon: '달', pull: '당기는 힘', sixth: '지구의 6분의 1',
    orbitEarth: '지구 궤도: 초속 약 7.8km', orbitMoon: '달 궤도: 초속 약 1.7km', loss: '공기와 중력에 잃는 몫', over9: '초속 9km 넘게',
    payload: '짐', fuel: '연료', fuelForFuel: '연료를 들어 올릴 연료', moonNeeds: '달에서 떠날 때', earthNeeds: '지구에서 떠날 때',
    share: '무게의 약 90%가 연료', stage1: '1단', stage2: '2단', stage3: '3단', crew: '세 사람이 탄 곳',
    noAir: '공기가 없음', smooth: '공기를 가르는 매끈한 몸', boxy: '각진 몸 그대로', path: '잠깐 오른 뒤 옆으로',
    columbia: '컬럼비아', load: '두 사람 + 월석 약 22kg', meet: '달 궤도에서 만남', brake: '공기가 브레이크', homeEngine: '돌아오는 엔진: 컬럼비아의 기계선',
    tons: '2,900톤', fiveTons: '5톤',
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
  // A photo or painting over the whole screen, slowly nearer; fx, fy: the point of it kept in
  // view (shares of its width and height); dim: darkened under diagrams. Returns the map from
  // the picture's shares to the screen, or null while it loads (then plain space).
  function photo(name, T, from, { fx = 0.5, fy = 0.4, dim = 0, len = 9 } = {}) {
    const im = art[name];
    const W = canvas.width, H = canvas.height;
    if (!im) { space(W, H, T); return null; }
    const z = 1 + 0.05 * smooth(from, from + len, T);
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
  function arrow(x0, y0, x1, y1, col, a = 1, w = 3) {
    const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0), hd = Math.min((8 + w * 2) * dpr, len * 0.45);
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
  function ball(x, y, r, inner, outer, glow = null) {
    ctx.save();
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = r * 0.35; }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, inner); g.addColorStop(1, outer);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function earthBall(x, y, r, air = 0) {
    if (air > 0) {
      const g = ctx.createRadialGradient(x, y, r * 0.95, x, y, r * 1.18);
      g.addColorStop(0, `rgba(120, 180, 255, ${0.55 * air})`); g.addColorStop(1, 'rgba(120, 180, 255, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.18, 0, Math.PI * 2); ctx.fill();
    }
    ball(x, y, r, '#7fb2ff', '#123a7a', 'rgba(110, 170, 255, 0.6)');
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(90, 150, 90, 0.75)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.1, r * 0.35, r * 0.22, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.35, y + r * 0.3, r * 0.25, r * 0.16, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath(); ctx.ellipse(x + r * 0.1, y - r * 0.45, r * 0.45, r * 0.07, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function moonBall(x, y, r) {
    ball(x, y, r, '#d9d6cf', '#5d5a55');
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    for (const [u, v, s] of craters) {
      ctx.fillStyle = 'rgba(80, 78, 74, 0.35)';
      ctx.beginPath(); ctx.arc(x + (u - 0.5) * r * 1.8, y + (v - 0.5) * r * 1.8, s * r * 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // Saturn V standing on (x, y), h tall. `fuel`: how much of each stage is shown as fuel (0..1).
  // `drop`: stages already dropped (0..3), the rest still there.
  function saturnV(x, y, h, a = 1, fuel = 0) {
    const u = h / 110; // pixels per metre
    const r = 5 * u;
    ctx.save(); ctx.globalAlpha *= a;
    const parts = [
      [0, 42, '1'], [42, 67, '2'], [67, 85, '3'],
    ];
    for (const [a0, a1] of parts) {
      ctx.fillStyle = '#f2f2ee';
      ctx.fillRect(x - r, y - a1 * u, r * 2, (a1 - a0) * u);
      if (fuel > 0) {
        // (Fuel: the tanks inside, most of each stage.)
        const f0 = a0 + (a1 - a0) * 0.08, f1 = a0 + (a1 - a0) * 0.92;
        ctx.fillStyle = rgba(FUELC, 0.85 * fuel);
        ctx.fillRect(x - r * 0.8, y - f1 * u, r * 1.6, (f1 - f0) * u);
      }
      ctx.fillStyle = '#1b1b1b';
      ctx.fillRect(x - r, y - (a0 + 3) * u, r * 2, 1.6 * u);
      ctx.fillRect(x - r, y - a1 * u, r * 2, 0.8 * u);
    }
    // (The narrower top: the instrument ring, the lander's shroud, the cabin, the escape tower.)
    ctx.fillStyle = '#f2f2ee';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.66, y - 85 * u); ctx.lineTo(x + r * 0.66, y - 85 * u);
    ctx.lineTo(x + r * 0.66, y - 92 * u); ctx.lineTo(x + r * 0.4, y - 99 * u);
    ctx.lineTo(x - r * 0.4, y - 99 * u); ctx.lineTo(x - r * 0.66, y - 92 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9c9c4';
    ctx.beginPath(); ctx.moveTo(x - r * 0.4, y - 99 * u); ctx.lineTo(x + r * 0.4, y - 99 * u); ctx.lineTo(x, y - 103 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d33'; ctx.lineWidth = Math.max(1, 0.6 * u);
    ctx.beginPath(); ctx.moveTo(x, y - 103 * u); ctx.lineTo(x, y - 110 * u); ctx.stroke();
    // (Fins and engine bells.)
    ctx.fillStyle = '#ddd';
    ctx.beginPath(); ctx.moveTo(x - r, y - 8 * u); ctx.lineTo(x - r * 1.5, y); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + r, y - 8 * u); ctx.lineTo(x + r * 1.5, y); ctx.lineTo(x + r, y); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Eagle's top half (the ascent stage) standing on (x, y), h tall: a faceted box, two
  // triangular windows, the dish; `legs` draws the gold lower half under it.
  function ascent(x, y, h, a = 1, legs = 0, flame = 0) {
    const u = h / 2.8;
    ctx.save(); ctx.globalAlpha *= a;
    if (legs > 0) {
      ctx.save(); ctx.globalAlpha *= legs;
      ctx.fillStyle = '#c99a3a';
      ctx.fillRect(x - 2.1 * u, y, 4.2 * u, 1.6 * u);
      ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = Math.max(1, 0.18 * u);
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(x + s * 2.1 * u, y + 0.6 * u); ctx.lineTo(x + s * 4.0 * u, y + 3.2 * u); ctx.stroke();
        ctx.fillStyle = '#b8b0a0'; ctx.beginPath(); ctx.ellipse(x + s * 4.0 * u, y + 3.3 * u, 0.5 * u, 0.15 * u, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (flame > 0) {
      const g = ctx.createLinearGradient(x, y, x, y + 3.5 * u * flame);
      g.addColorStop(0, rgba(FIRE, 0.9)); g.addColorStop(1, rgba(FIRE, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x - 0.5 * u, y); ctx.lineTo(x + 0.5 * u, y); ctx.lineTo(x, y + 3.5 * u * flame); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#b9bcc2';
    ctx.beginPath();
    ctx.moveTo(x - 2.1 * u, y); ctx.lineTo(x + 2.1 * u, y);
    ctx.lineTo(x + 2.1 * u, y - 1.4 * u); ctx.lineTo(x + 1.4 * u, y - 2.4 * u);
    ctx.lineTo(x - 0.6 * u, y - 2.8 * u); ctx.lineTo(x - 1.7 * u, y - 2.2 * u); ctx.lineTo(x - 2.1 * u, y - 1.3 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8f939b';
    ctx.fillRect(x - 2.1 * u, y - 0.9 * u, 4.2 * u, 0.9 * u);
    ctx.fillStyle = '#20242c';
    ctx.beginPath(); ctx.moveTo(x - 1.4 * u, y - 1.3 * u); ctx.lineTo(x - 0.6 * u, y - 1.3 * u); ctx.lineTo(x - 1.0 * u, y - 2.0 * u); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 0.6 * u, y - 1.3 * u); ctx.lineTo(x + 1.4 * u, y - 1.3 * u); ctx.lineTo(x + 1.0 * u, y - 2.0 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = Math.max(1, 0.1 * u);
    ctx.beginPath(); ctx.moveTo(x + 1.2 * u, y - 2.4 * u); ctx.lineTo(x + 1.8 * u, y - 3.1 * u); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 1.9 * u, y - 3.25 * u, 0.3 * u, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Columbia (the cabin and its service part), nose toward `ang`, length L.
  function columbia(x, y, L, ang = 0, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = '#d8d8d4'; ctx.fillRect(-L * 0.5, -L * 0.18, L * 0.62, L * 0.36);
    ctx.fillStyle = '#c0a060';
    ctx.beginPath(); ctx.moveTo(L * 0.12, -L * 0.18); ctx.lineTo(L * 0.5, -L * 0.04); ctx.lineTo(L * 0.5, L * 0.04); ctx.lineTo(L * 0.12, L * 0.18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#555'; ctx.beginPath(); ctx.moveTo(-L * 0.5, -L * 0.1); ctx.lineTo(-L * 0.66, -L * 0.16); ctx.lineTo(-L * 0.66, L * 0.16); ctx.lineTo(-L * 0.5, L * 0.1); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function moonGround(W, H, y) {
    const g = ctx.createLinearGradient(0, y, 0, H);
    g.addColorStop(0, '#8d8a84'); g.addColorStop(1, '#3a3936');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, y + H * 0.02);
    for (let i = 0; i <= 20; i++) ctx.lineTo((W * i) / 20, y + Math.sin(i * 1.7) * H * 0.006);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  }
  function bar(x, y, w, h, col, k = 1) {
    ctx.fillStyle = rgba(col, 0.9);
    ctx.fillRect(x, y, w * k, h);
  }
  // Fuel blocks under a payload box: n blocks, block size b, growing in one by one with k.
  function stack(cx, by, n, b, k, payloadCol) {
    const shown = Math.ceil(n * k - 1e-6);
    const cols = Math.min(n, 6);
    for (let i = 0; i < shown; i++) {
      const c = i % cols, row = Math.floor(i / cols);
      const x = cx - (cols * b) / 2 + c * b, y = by - (row + 1) * b;
      const last = i === shown - 1 ? Math.min(1, n * k - i) : 1;
      ctx.fillStyle = rgba(FUELC, 0.85 * last);
      ctx.fillRect(x + b * 0.06, y + b * 0.06, b * 0.88, b * 0.88);
    }
    const rows = Math.ceil(shown / cols);
    ctx.fillStyle = payloadCol;
    ctx.fillRect(cx - b * 0.5, by - rows * b - b, b, b * 0.9);
    return by - rows * b - b;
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
    for (const d of [LOAD.home + 6, INTRO.eagle, INTRO.side, PARTS.gravity[0], GRAV.speed, PARTS.fuel[0], FUEL.saturn, PARTS.air[0], AIR.tilt, PARTS.load[0], LOAD.home, PARTS.end[0]]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    // (The names fade with the picture: between scenes they stood alone on black.)
    names.style.opacity = String(fade);

    if (inside(PARTS.intro, T)) {
      if (T < INTRO.eagle) {
        // The real photo of Apollo 11 on its pad.
        photo('pad', T, 0, { fx: 0.58 });
        if (T > 2) {
          label(1, w.saturn, W / 2, H * 0.6, rgba(GOLD, 1), 19, 'center', true);
          label(2, w.saturnSize, W / 2, H * 0.6 + 30 * dpr, '#ffffff', 13, 'center', true);
        }
      } else if (T < INTRO.side) {
        // On the Moon: Eagle as Aldrin photographed it; its top half picked out.
        const at = photo('eagleMoon', T, INTRO.eagle, { fx: 0.46, fy: 0.35 });
        if (at && T > INTRO.eagle + 2) {
          const [x0, y0] = at(0.27, 0.08), [x1, y1] = at(0.74, 0.3);
          ctx.save(); ctx.strokeStyle = rgba(GOLD, smooth(INTRO.eagle + 2, INTRO.eagle + 3, T)); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 5 * dpr]);
          ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.restore();
          label(3, w.eagle, W / 2, H * 0.6, rgba(GOLD, 1), 17, 'center', true);
          label(4, w.eagleSize, W / 2, H * 0.6 + 28 * dpr, '#ffffff', 13, 'center', true);
        }
      } else {
        // Side by side, the same scale: Eagle's top half a speck by Saturn V's foot; a circle
        // shows it larger.
        space(W, H, T);
        const gy = H * 0.62, h = H * 0.4;
        line(W * 0.08, gy, W * 0.92, gy, [140, 140, 150], 0.7, 1.5);
        saturnV(W * 0.34, gy, h);
        const ex = W * 0.62, eh = (h * 3.0) / 110; // (Its body drawn 3.0 m: with the dish on top, about 3.8 m.)
        ascent(ex, gy, eh);
        const k = smooth(INTRO.side + 2, INTRO.side + 3.5, T);
        if (k > 0) {
          const zx = W * 0.72, zy = gy - h * 0.55, zr = S * 0.15;
          ctx.save(); ctx.globalAlpha *= k;
          line(ex, gy - eh, zx - zr * 0.7, zy + zr * 0.7, GOLD, 0.7, 1.2, [4, 4]);
          ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2 * dpr;
          ctx.beginPath(); ctx.arc(zx, zy, zr, 0, Math.PI * 2); ctx.stroke();
          ascent(zx, zy + zr * 0.45, zr * 0.9);
          ctx.restore();
          label(5, w.zoom, zx, zy + zr + 14 * dpr, rgba(GOLD, 1), 12);
        }
        label(6, w.saturn, W * 0.34, gy + 18 * dpr, '#ffffff', 13);
        label(7, w.eagle, W * 0.62, gy + 18 * dpr, '#ffffff', 13);
        if (T > INTRO.side + 4) label(8, w.why, W / 2, gy + 48 * dpr, rgba(GOLD, 1), 16);
      }
    } else if (inside(PARTS.gravity, T)) {
      if (T < GRAV.speed) {
        // The Earth and the Moon side by side (sizes true to each other), the pull arrows.
        const at = photo('earthmoon', T, PARTS.gravity[0]);
        const re = S * 0.24;
        const [ex, cy] = at ? at(0.3, 0.45) : [W * 0.34, H * 0.46];
        const [mx] = at ? at(0.8, 0.45) : [W * 0.8];
        if (!at) { earthBall(ex, cy, re); moonBall(mx, cy, re * 0.273); }
        label(10, w.earth, ex, cy + re + 16 * dpr, '#ffffff', 14);
        label(11, w.moon, mx, cy + re + 16 * dpr, '#ffffff', 14);
        const k = smooth(PARTS.gravity[0] + 2, PARTS.gravity[0] + 4, T);
        if (k > 0) {
          // (The arrows shortened where their names would reach the corner clock.)
          const aTop = Math.max(cy - re - S * 0.2, TOP + S * 0.04);
          arrow(ex, aTop, ex, cy - re - 6 * dpr, SKY, k, 9);
          arrow(mx, aTop, mx, cy - re - 6 * dpr, SKY, k, 1.5);
          label(12, w.pull, ex, aTop - S * 0.04, rgba(SKY, 1), 13);
          label(13, w.sixth, mx, aTop - S * 0.04, rgba(GOLD, 1), 13);
        }
      } else {
        // Speed bars: to go round the Earth, round the Moon; then what is lost on the way up.
        photo('earthmoon', T, PARTS.gravity[0], { dim: 0.72, len: 27 });
        const x0 = W * 0.12, bw = W * 0.76, bh = S * 0.06, unit = bw / 10;
        const y1 = H * 0.42, y2 = H * 0.58;
        const k = smooth(GRAV.speed + 0.5, GRAV.speed + 3, T);
        earthBall(x0 - S * 0.0, y1 - bh * 1.4, S * 0.025);
        moonBall(x0 - S * 0.0, y2 - bh * 1.4, S * 0.02);
        bar(x0, y1, unit * 7.8, bh, SKY, k);
        bar(x0, y2, unit * 1.7, bh, GOLD, k);
        label(14, w.orbitEarth, x0 + S * 0.05, y1 - bh * 1.4, '#ffffff', 13, 'left');
        label(15, w.orbitMoon, x0 + S * 0.05, y2 - bh * 1.4, '#ffffff', 13, 'left');
        const l = smooth(GRAV.loss + 0.5, GRAV.loss + 3, T);
        if (l > 0) {
          ctx.fillStyle = rgba(FIRE, 0.85);
          ctx.fillRect(x0 + unit * 7.8, y1, unit * 1.6 * l, bh);
          label(16, w.loss, x0 + unit * 9.4, y1 + bh * 2.2, rgba(FIRE, 1), 12, 'right');
          label(17, w.over9, x0 + unit * 9.4, y1 + bh * 3.6, rgba(GOLD, 1), 13, 'right');
        }
      }
    } else if (inside(PARTS.fuel, T)) {
      if (T < FUEL.saturn) {
        photo('launch', T, PARTS.fuel[0], { fx: 0.5, fy: 0.45, dim: 0.62, len: 18 });
        // Payload on fuel blocks: for the Moon a couple; for the Earth they snowball.
        const b = S * 0.05, by = H * 0.64;
        if (T < FUEL.snow) {
          const k = smooth(PARTS.fuel[0] + 1, PARTS.fuel[0] + 4, T);
          const top = stack(W / 2, by, 4, b * 2.4, k, '#e8ecf4');
          label(20, w.payload, W / 2 + b * 2, top + b * 1.1, '#ffffff', 14, 'left');
          label(21, w.fuel, W / 2 + b * 5.4, by - b * 1.2, rgba(FUELC, 1), 14, 'left');
          const l = smooth(PARTS.fuel[0] + 5, PARTS.fuel[0] + 7, T);
          if (l > 0) arrow(W / 2 - b * 4.5, by, W / 2 - b * 4.5, top, SKY, l, 3);
        } else {
          // (The fuel for a speed: blocks grow as e^(v / 3 km/s) - 1, about 1 for the Moon,
          // about 22 for the Earth, 1 block a payload's weight.)
          const k = smooth(FUEL.snow + 0.5, FUEL.snow + 6, T);
          const mx = W * 0.25, ex = W * 0.66;
          stack(mx, by, 1, b, Math.min(1, k * 4), '#e8ecf4');
          const top = stack(ex, by, 22, b, k, '#e8ecf4');
          label(22, w.moonNeeds, mx, by + 18 * dpr, rgba(GOLD, 1), 13);
          label(23, w.earthNeeds, ex, by + 18 * dpr, rgba(SKY, 1), 13);
          if (k > 0.5) label(24, w.fuelForFuel, ex, top - 16 * dpr, rgba(FUELC, 1), 13);
        }
      } else {
        // Saturn V, its fuel coloured in: most of it.
        space(W, H, T);
        // (No taller than leaves the crew's name under the corner clock.)
        const gy = H * 0.66, h = Math.min(H * 0.5, (gy - TOP) * 1.02);
        const k = smooth(FUEL.saturn + 1, FUEL.saturn + 3, T);
        saturnV(W * 0.4, gy, h, 1, k);
        const u = h / 110;
        label(25, w.stage1, W * 0.4 + 9 * u, gy - 21 * u, '#ffffff', 12, 'left');
        label(26, w.stage2, W * 0.4 + 9 * u, gy - 54 * u, '#ffffff', 12, 'left');
        label(27, w.stage3, W * 0.4 + 9 * u, gy - 76 * u, '#ffffff', 12, 'left');
        label(28, w.crew, W * 0.4 + 9 * u, gy - 99 * u, '#ffffff', 12, 'left');
        if (k > 0.5) label(29, w.share, W * 0.4, gy + 20 * dpr, rgba(FUELC, 1), 15);
      }
    } else if (inside(PARTS.air, T)) {
      if (T < AIR.tilt) {
        // Eagle, boxy, under a black sky with no air.
        photo('eaglepad', T, PARTS.air[0]);
        if (T > PARTS.air[0] + 1.5) label(32, w.noAir, W / 2, H * 0.33, '#ffffff', 15);
        if (T > PARTS.air[0] + 3) label(31, w.boxy, W / 2, H * 0.37 + 6 * dpr, rgba(GOLD, 1), 14);
      } else {
        // Eagle's top half lifting off and tipping over, as it did.
        photo('ascent', T, AIR.tilt);
        if (T > AIR.tilt + 2) label(33, w.path, W / 2, Math.max(H * 0.24, TOP), rgba(GOLD, 1), 16);
      }
    } else if (inside(PARTS.load, T)) {
      if (T < LOAD.home) {
        // Eagle's top half rising to Columbia, photographed from Columbia; the Earth beyond.
        photo('eagleOrbit', T, PARTS.load[0], { fx: 0.42, fy: 0.45 });
        label(41, w.meet, W / 2, H * 0.33, rgba(GOLD, 1), 15);
        if (T > PARTS.load[0] + 3) label(42, w.load, W / 2, H * 0.37 + 6 * dpr, '#ffffff', 14);
      } else {
        // Home: the air slows the capsule; then the capsule out of the sea.
        const out = T > LOAD.home + 6;
        photo(out ? 'capsule' : 'reentry', T, out ? LOAD.home + 6 : LOAD.home, { fx: 0.55, fy: 0.45, len: 6 });
        if (!out) label(43, w.homeEngine, W / 2, Math.max(H * 0.22, TOP), '#ffffff', 13);
        if (!out && T > LOAD.home + 2) label(44, w.brake, W / 2, H * 0.26 + 6 * dpr, rgba(FIRE, 1), 15);
      }
    } else if (inside(PARTS.end, T)) {
      // Side by side again, with their weights.
      space(W, H, T);
      const gy = H * 0.62, h = H * 0.4;
      line(W * 0.08, gy, W * 0.92, gy, [140, 140, 150], 0.7, 1.5);
      saturnV(W * 0.34, gy, h);
      const ex = W * 0.66;
      ascent(ex, gy, S * 0.12);
      label(50, w.tons, W * 0.34, gy + 20 * dpr, rgba(SKY, 1), 18);
      label(51, w.fiveTons, ex, gy + 20 * dpr, rgba(GOLD, 1), 18);
      label(52, w.saturn, W * 0.34, gy + 42 * dpr, '#ffffff', 12);
      label(53, w.eagle, ex, gy + 42 * dpr, '#ffffff', 12);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
