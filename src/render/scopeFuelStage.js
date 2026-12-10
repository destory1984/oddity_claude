// Why did the telescopes' lives double? (the user, 2026-12-10: "상식에 먼저 넣자"; the captions
// checked by GPT, assets/codex/scopeFuel). Webb and Roman left for L2 with fuel for ten years of
// work; precise launches (and, for Roman, a lighter observatory) left both with fuel for more than
// twenty. Real photos (all NASA, public domain; credited in THIRD-PARTY.md): Webb's Ariane 5 on the
// pad (Bill Ingalls), Roman's Falcon Heavy lifting off (SpaceX), Webb's sunshield in the clean room
// (Chris Gunn), a drawing of Webb and one of Roman (NASA). Drawn: the Sun, the Earth and L2, a
// telescope drifting off and nudged back, sunlight pushing, a fuel gauge, the rocket's load,
// paths and the weights and fuel numbers as bars.
//   fuel:   where they work, L2; drifting off; burns every 3 or 4 weeks; sunlight's push.
//   why:    why not more fuel? the rocket's load; something else would go; parts wear out.
//   webb:   the launch; less fuel to correct the path; more than 20 years.
//   roman:  the launch; 9.8 t planned, 8.1 t real; 200 kg planned, 18 kg used.
//   beyond: 22 years of fuel, if the parts hold; built to be refuelled, no way yet to get there.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  fuel: [0, 36],
  why: [36, 72],
  webb: [72, 99],
  roman: [99, 126],
  beyond: [126, 144],
};
export const END = 144;
// The course's seconds → the stage's own: each line held for its 이본 voice + 2 s, at least 6.5 s. [course, stage]
export const KNOTS = [
  [0.0, 0],
  [7.95, 9],
  [14.47, 18],
  [24.14, 27],
  [31.77, 36],
  [41.26, 45],
  [49.38, 54],
  [58.77, 63],
  [65.91, 72],
  [75.48, 81],
  [81.98, 90],
  [90.92, 99],
  [100.2, 108],
  [111.05, 117],
  [118.92, 126],
  [127.74, 135],
  [137.51, END],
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
// Each of the 16 lines has its own 9 stage seconds: line n starts at L[n].
const L = Array.from({ length: 17 }, (_, i) => (i - 1) * 9);

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], RED = [255, 120, 110], GREEN = [130, 230, 150], SUN = [255, 200, 90], EARTH = [90, 160, 255];

export function createScopeFuelStage(canvas, { maxDpr = 2 } = {}) {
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
  for (const name of ['webbLaunch', 'romanLaunch', 'romanArt', 'webbModel', 'sunshield']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/scopeFuel/${name}.webp`;
  }

  let seed = 21;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);

  const names = document.createElement('div');
  names.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;font:600 13px system-ui,sans-serif;color:#e8ecf4;text-shadow:0 1px 4px #000, 0 0 10px rgba(0,0,0,0.8)';
  canvas.after(names);
  const pool = [];
  const used = new Set();
  // A name drawn while its scene is under half the frame's alpha (a scene fading out in a swap)
  // is left out, so two scenes' names never sit on one spot.
  let frameAlpha = 1;
  function label(i, text, x, y, color = '#e8ecf4', size = 13, align = 'center', pill = false) {
    if (ctx.globalAlpha < frameAlpha * 0.5) return;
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
    sun: '태양', earth: '지구', l2: 'L2', km150: '약 150만 km', workHere: '웹과 로먼이 일하는 곳',
    stay: '머물기 좋은 곳', drift: '가만히 두면 조금씩 벗어난다', burn: '엔진을 잠깐 켠다',
    webbEvery: '웹 · 약 3주마다', romanEvery: '로먼 · 약 4주마다', noFuel: '연료가 떨어지면 자리를 못 지킨다',
    sunlight: '햇빛', push: '햇빛이 조금씩 밀어 돌린다', unload: '쌓인 힘을 덜어 내는 데에도 연료',
    tank: '연료', yrs10: '10년 기준', mission: '5년 임무 · 10년 목표', moreFuel: '연료를 더 실으면?',
    rocket: '로켓', limit: '실어 나를 수 있는 무게는 정해져 있다', far: '150만 km까지',
    mirror: '거울', instruments: '장비', fuelBox: '연료', minus: '다른 것을 덜어야 한다', t62: '웹 · 발사 때 약 6.2톤',
    sunshield: '웹의 차양 · 시험하는 모습', wearOut: '장비가 고장 나면 관측을 멈춘다',
    webbLaunch: '2021년 12월 25일 · 아리안 5', precise: '매우 정확하게 올려놓았다',
    planned: '예상한 길 고치기', used: '실제로 쓴 연료', lessFuel: '예상보다 훨씬 적게',
    yrs20: '20년 넘게', twice: '목표의 두 배가 넘는다',
    romanLaunch: '2026년 8월 30일 · 팰컨 헤비', alsoTen: '로먼도 10년 기준',
    massPlan: '계산한 무게 9.8톤', massReal: '실제 무게 약 8.1톤', extra: '가벼워진 만큼 연료를 더',
    kg200: '예상 200kg', kg18: '실제 약 18kg', firstFix: '첫 방향 수정에 쓴 연료',
    romanArt: '로먼 우주망원경 · NASA 그림', yrs22: '22년 넘게', ifParts: '장비가 버텨 준다면',
    refuel: '로봇이 연료를 넣을 수 있게 설계', noWay: '아직 갈 수단은 없다',
  };

  function space(W, H) {
    ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = 'rgba(235, 240, 255, 0.45)';
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  function photo(im, T, from, { fx = 0.5, fy = 0.5, py = 0.5, z0 = 1, z1 = 1.06, len = 9, dim = 0 } = {}) {
    const W = canvas.width, H = canvas.height;
    if (!im) return null;
    const z = z0 + (z1 - z0) * smooth(from, from + len, T);
    const cover = Math.max(W / im.width, H / im.height);
    const s = Math.max(cover * z, (py * H) / (fy * im.height), ((1 - py) * H) / ((1 - fy) * im.height));
    const w = im.width * s, h = im.height * s;
    const x = Math.min(0, Math.max(W - w, W / 2 - fx * w)), y = Math.min(0, Math.max(H - h, py * H - fy * h));
    ctx.drawImage(im, x, y, w, h);
    const g = ctx.createLinearGradient(0, H * 0.5, 0, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (dim > 0) { ctx.fillStyle = `rgba(3, 4, 8, ${dim})`; ctx.fillRect(0, 0, W, H); }
    return (u, v) => [x + u * w, y + v * h];
  }
  function card(im, bx, by, bw, bh, k = 1, zoom = 1, fx = 0.5, fy = 0.5, frame = true) {
    if (!im || k <= 0) return null;
    const s = Math.min(bw / im.width, bh / im.height);
    const w = im.width * s, h = im.height * s, x = bx + (bw - w) / 2, y = by + (bh - h) / 2;
    const zw = w * zoom, zh = h * zoom, zx = x - (zw - w) * fx, zy = y - (zh - h) * fy;
    ctx.save(); ctx.globalAlpha *= k;
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(im, zx, zy, zw, zh);
    ctx.restore();
    if (frame) { ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(x, y, w, h); ctx.restore(); }
    return { x, y, w, h };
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
  function ball(x, y, r, col, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, rgba(col.map((c) => Math.min(255, c + 60)), 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.45), 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function glow(x, y, r, col, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)'); g.addColorStop(0.25, rgba(col, 0.95)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function arrow(x0, y0, x1, y1, col, a = 1, width = 2.2) {
    if (a <= 0) return;
    const ang = Math.atan2(y1 - y0, x1 - x0), hs = 8 * dpr;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = rgba(col, 1); ctx.fillStyle = rgba(col, 1); ctx.lineWidth = width * dpr;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(ang) * hs * 0.8, y1 - Math.sin(ang) * hs * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(ang - 0.45) * hs, y1 - Math.sin(ang - 0.45) * hs); ctx.lineTo(x1 - Math.cos(ang + 0.45) * hs, y1 - Math.sin(ang + 0.45) * hs); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // A small telescope mark: a gold hexagon on a silver kite (Webb's look, drawn plain).
  function scope(x, y, s, a = 1, turn = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(turn);
    ctx.fillStyle = 'rgba(210, 200, 230, 0.9)';
    ctx.beginPath(); ctx.moveTo(-s * 1.3, s * 0.7); ctx.lineTo(s * 1.3, s * 0.7); ctx.lineTo(s * 0.9, s * 1.05); ctx.lineTo(-s * 0.9, s * 1.05); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgba(GOLD, 1);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const t = Math.PI / 6 + (i * Math.PI) / 3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(t) * s * 0.7, Math.sin(t) * s * 0.7 - s * 0.15); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // A puff of the thruster: k 0..1 through the burn.
  function puff(x, y, dirX, dirY, k) {
    if (k <= 0 || k >= 1) return;
    const a = Math.sin(k * Math.PI);
    for (let i = 0; i < 5; i++) glow(x + dirX * (6 + i * 5) * dpr * k * 2, y + dirY * (6 + i * 5) * dpr * k * 2, (5 - i * 0.6) * dpr, [255, 230, 190], a * (1 - i * 0.15));
  }
  // A fuel gauge: a bar w wide, filled to f (0..1), with a tick at each tenth.
  function gauge(x, y, w, h, f, col = GREEN, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = rgba(col, 0.9); ctx.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 1.2 * dpr; ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }
  // A bar for a weight or an amount, w long at full, filled to k of it.
  function bar(x, y, w, h, k, col, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = rgba(col, 0.85); ctx.fillRect(x, y, w * k, h); ctx.restore();
  }
  // A plain rocket outline, h tall, its nose at the top.
  function rocket(x, y, h, a = 1) {
    if (a <= 0) return;
    const w = h * 0.16;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#d9dee8';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w * 0.6, y + h * 0.12, x + w / 2, y + h * 0.25); ctx.lineTo(x + w / 2, y + h * 0.92); ctx.lineTo(x - w / 2, y + h * 0.92); ctx.lineTo(x - w / 2, y + h * 0.25); ctx.quadraticCurveTo(x - w * 0.6, y + h * 0.12, x, y); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - w / 2, y + h * 0.7); ctx.lineTo(x - w, y + h); ctx.lineTo(x - w / 2, y + h * 0.92); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.7); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w / 2, y + h * 0.92); ctx.fill();
    ctx.restore();
  }
  // The Sun (off the left), the Earth and L2, along one line at height y; returns their x.
  function sunEarthL2(W, y, k = 1) {
    const sx = -W * 0.08, ex = W * 0.4, lx = W * 0.74;
    glow(sx, y, W * 0.32, SUN, 0.9 * k);
    ball(ex, y, 9 * dpr, EARTH, k);
    ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'; ctx.setLineDash([3 * dpr, 5 * dpr]); ctx.lineWidth = 1 * dpr;
    ctx.beginPath(); ctx.moveTo(W * 0.2, y); ctx.lineTo(W * 0.9, y); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = rgba(CYAN, 0.8); ctx.lineWidth = 1.5 * dpr;
    ctx.beginPath(); ctx.moveTo(lx - 6 * dpr, y - 6 * dpr); ctx.lineTo(lx + 6 * dpr, y + 6 * dpr); ctx.moveTo(lx + 6 * dpr, y - 6 * dpr); ctx.lineTo(lx - 6 * dpr, y + 6 * dpr); ctx.stroke(); ctx.restore();
    return { ex, lx };
  }

  function update(T, words) {
    T = stageTime(T);
    const w = { ...WORDS, ...(words ?? {}) };
    used.clear();
    const W = canvas.width, H = canvas.height;
    const TOP = topLine(W, H, dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    let fade = smooth(-2, -1.2, T) * (1 - smooth(END - 1.5, END, T));
    // (A short dip to black between lines; 2 and 3 stay on 1's Sun-Earth-L2, 11 on 10's paths.)
    for (let n = 2; n <= 16; n++) { if (n === 2 || n === 3 || n === 11) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(16, Math.floor(T / 9) + 1));
    const from = L[line];
    const bx = W * 0.05, by = TOP, bw = W * 0.9, bh = low - 22 * dpr - TOP;
    const midY = by + bh / 2;
    const zoom = 1 + 0.06 * smooth(from, from + 9, T);
    const base = ctx.globalAlpha;
    frameAlpha = base || 1;
    space(W, H);

    if (line <= 3) {
      // 1-3: the Sun, the Earth and L2; the telescope round L2, drifting off and nudged back.
      const y = midY;
      const { ex, lx } = sunEarthL2(W, y, 1);
      label(1, w.sun, W * 0.08, y + 34 * dpr, rgba(SUN, 1), 12);
      label(2, w.earth, ex, y + 22 * dpr, rgba(EARTH, 1), 12);
      label(3, w.l2, lx, y + 22 * dpr, rgba(CYAN, 1), 12);
      // The halo loop round L2, drawn as an ellipse seen slanting.
      const hr = Math.min(W * 0.1, 50 * dpr);
      ctx.save(); ctx.strokeStyle = rgba(CYAN, 0.35); ctx.lineWidth = 1.2 * dpr; ctx.setLineDash([3 * dpr, 4 * dpr]);
      ctx.beginPath(); ctx.ellipse(lx, y, hr * 0.5, hr, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      let a = (T - from) * 0.35, drift = 0;
      if (line === 2) drift = smooth(from + 2, from + 7, T);
      if (line === 3) {
        // Drift, burn, back: twice, faster.
        const c = ((T - from) % 4.5) / 4.5;
        drift = smooth(0, 0.55, c) * (1 - smooth(0.62, 0.9, c));
        const k = (c - 0.55) / 0.12;
        const px = lx + Math.cos(a) * hr * 0.5 + drift * W * 0.07, py = y + Math.sin(a) * hr + drift * H * 0.04;
        puff(px, py, 1, 0.5, k);
        if (k > 0 && k < 1) label(4, w.burn, lx, y - hr - 22 * dpr, rgba(GOLD, 1), 12);
      }
      const px = lx + Math.cos(a) * hr * 0.5 + drift * W * 0.07, py = y + Math.sin(a) * hr + drift * H * 0.04;
      scope(px, py, 9 * dpr, 1);
      if (line === 1) {
        ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'; ctx.lineWidth = 1 * dpr;
        const yy = y - 40 * dpr; ctx.beginPath(); ctx.moveTo(ex, yy); ctx.lineTo(lx, yy); ctx.moveTo(ex, yy - 5 * dpr); ctx.lineTo(ex, yy + 5 * dpr); ctx.moveTo(lx, yy - 5 * dpr); ctx.lineTo(lx, yy + 5 * dpr); ctx.stroke(); ctx.restore();
        label(5, w.km150, (ex + lx) / 2, y - 54 * dpr, '#ffffff', 12);
        label(6, w.workHere, W / 2, low, '#ffffff', 13, 'center', true);
      } else if (line === 2) {
        if (drift > 0.1) arrow(lx + hr * 0.6, y + hr * 0.4, lx + hr * 0.6 + W * 0.08 * drift, y + hr * 0.4 + H * 0.045 * drift, RED, drift);
        label(7, w.stay, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 3) label(8, w.drift, W / 2, low + step, rgba(RED, 1), 15, 'center', true);
      } else {
        label(9, w.webbEvery, W / 2, low, '#ffffff', 13, 'center', true);
        label(10, w.romanEvery, W / 2, low + step, '#ffffff', 13, 'center', true);
        if (T > from + 5) label(11, w.noFuel, W / 2, low + step * 2, rgba(GOLD, 1), 14, 'center', true);
      }
    } else if (line === 4) {
      // 4: sunlight pushing on the drawing of Webb, turning it a little; a small puff evens it out.
      const turn = 0.12 * Math.sin((T - from) * 0.8) * (1 - smooth(from + 6, from + 7.5, T));
      const s = Math.min(bw * 0.62, bh * 0.8), cx = W * 0.6, cy = midY;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(turn); ctx.translate(-cx, -cy);
      card(art.webbModel, cx - s / 2, cy - s / 2, s, s, 1, 1, 0.5, 0.5, false);
      ctx.restore();
      for (let i = 0; i < 4; i++) {
        const yy = by + bh * (0.25 + i * 0.17), k = ((T - from) * 0.6 + i * 0.27) % 1;
        arrow(W * 0.04 + k * W * 0.1, yy, W * 0.16 + k * W * 0.1, yy, SUN, 0.8 * Math.sin(k * Math.PI));
      }
      label(12, w.sunlight, W * 0.12, by + bh * 0.15, rgba(SUN, 1), 12);
      puff(cx - s * 0.2, cy + s * 0.32, -1, 0.3, (T - from - 6) / 1.2);
      label(13, w.push, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5.5) label(14, w.unload, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 5) {
      // 5: the drawing of Webb above a fuel gauge filled for ten years.
      const s = Math.min(bw * 0.5, bh * 0.6);
      card(art.webbModel, W / 2 - s / 2, by + bh * 0.05, s, s, 1, 1, 0.5, 0.5, false);
      const gx = W * 0.15, gw = W * 0.7, gy = by + bh * 0.05 + s + 18 * dpr, gh = 16 * dpr;
      gauge(gx, gy, gw, gh, smooth(from + 1, from + 3.5, T) * 0.5);
      label(15, w.tank, gx, gy - 12 * dpr, rgba(GREEN, 1), 12, 'left');
      label(16, w.yrs10, gx + gw * 0.5, gy + gh + 14 * dpr, rgba(GREEN, 1), 12);
      label(17, w.mission, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 1) label(18, w.moreFuel, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 6) {
      // 6: a rocket and what it can lift that far: a box of fixed size.
      const rh = bh * 0.8, rx = W * 0.3, ry = by + bh * 0.1;
      rocket(rx, ry, rh);
      label(19, w.rocket, rx, ry + rh + 14 * dpr, '#ffffff', 12);
      const kx = W * 0.52, kw = W * 0.38, ky = by + bh * 0.3, kh = bh * 0.32;
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 4 * dpr]); ctx.strokeRect(kx, ky, kw, kh); ctx.restore();
      bar(kx, ky, kw, kh, smooth(from + 1.5, from + 4, T), [200, 205, 220], 0.35);
      label(20, w.far, kx + kw / 2, ky - 14 * dpr, rgba(GOLD, 1), 12);
      label(21, w.limit, W / 2, low, '#ffffff', 13, 'center', true);
    } else if (line === 7) {
      // 7: the load as three blocks; fuel grows, the mirror has to shrink.
      const x = W * 0.12, wAll = W * 0.76, y = midY - 20 * dpr, h = 40 * dpr;
      const k = smooth(from + 2, from + 5, T);
      const parts = [[w.mirror, 0.3 - 0.12 * k, GOLD], [w.instruments, 0.4, [190, 200, 220]], [w.fuelBox, 0.3 + 0.12 * k, GREEN]];
      let at = x;
      parts.forEach(([name, f, col], i) => {
        bar(at, y, wAll, h, f, col, 1);
        ctx.save(); ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)'; ctx.lineWidth = 2 * dpr; ctx.strokeRect(at, y, wAll * f, h); ctx.restore();
        label(22 + i, name, at + (wAll * f) / 2, y + h / 2, '#0b0e16', 12);
        at += wAll * f;
      });
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 4 * dpr]); ctx.strokeRect(x, y - 6 * dpr, wAll, h + 12 * dpr); ctx.restore();
      if (k > 0.3) arrow(x + wAll * 0.18, y + h + 26 * dpr, x + wAll * 0.06, y + h + 26 * dpr, RED, k);
      label(25, w.minus, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(26, w.t62, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 8) {
      // 8: Webb's sunshield in the clean room.
      photo(art.sunshield, T, from, { fx: 0.55, fy: 0.45, py: 0.38, z0: 1.05, z1: 1.14 });
      label(27, w.sunshield, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(28, w.wearOut, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 9) {
      // 9: Webb's Ariane 5 on the pad.
      photo(art.webbLaunch, T, from, { fx: 0.4, fy: 0.3, py: 0.36, z0: 1.05, z1: 1.14 });
      label(29, w.webbLaunch, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(30, w.precise, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 10 || line === 11) {
      // 10: two bars, the fuel set aside to correct the path and the fuel used; 11: the gauge doubles.
      if (line === 10) {
        const x = W * 0.12, wAll = W * 0.76, h = 22 * dpr, y1 = midY - 40 * dpr, y2 = midY + 30 * dpr;
        bar(x, y1, wAll, h, smooth(from + 0.5, from + 2, T), [200, 205, 220], 1);
        bar(x, y2, wAll, h, 0.25 * smooth(from + 3, from + 4.5, T), GREEN, 1);
        label(31, w.planned, x, y1 - 14 * dpr, '#ffffff', 12, 'left');
        label(32, w.used, x, y2 - 14 * dpr, rgba(GREEN, 1), 12, 'left');
        label(33, w.lessFuel, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
      } else {
        const s = Math.min(bw * 0.42, bh * 0.5);
        card(art.webbModel, W / 2 - s / 2, by + bh * 0.04, s, s, 1, 1, 0.5, 0.5, false);
        const gx = W * 0.1, gw = W * 0.8, gy = by + bh * 0.04 + s + 22 * dpr, gh = 16 * dpr;
        const f = 0.4 + 0.45 * smooth(from + 1, from + 5, T);
        gauge(gx, gy, gw, gh, f);
        ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'; ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(gx + gw * 0.4, gy - 5 * dpr); ctx.lineTo(gx + gw * 0.4, gy + gh + 5 * dpr); ctx.stroke(); ctx.restore();
        label(34, w.yrs10, gx + gw * 0.4, gy + gh + 16 * dpr, '#ffffff', 12);
        if (T > from + 4) label(35, w.yrs20, gx + gw * 0.85, gy - 14 * dpr, rgba(GREEN, 1), 13);
        label(36, w.twice, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
      }
    } else if (line === 12) {
      // 12: Roman's Falcon Heavy lifting off.
      photo(art.romanLaunch, T, from, { fx: 0.45, fy: 0.42, py: 0.38, z0: 1.05, z1: 1.14 });
      label(37, w.romanLaunch, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(38, w.alsoTen, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 13) {
      // 13: the weight planned for and the weight it was; the gap becomes fuel.
      const x = W * 0.12, wAll = W * 0.76, h = 26 * dpr, y1 = midY - 44 * dpr, y2 = midY + 26 * dpr;
      bar(x, y1, wAll, h, smooth(from + 0.5, from + 2, T), [200, 205, 220], 1);
      const real = 8.056 / 9.8;
      bar(x, y2, wAll, h, real * smooth(from + 2.5, from + 4, T), CYAN, 1);
      const kf = smooth(from + 5, from + 6.5, T);
      if (kf > 0) { ctx.save(); ctx.globalAlpha *= kf; ctx.fillStyle = rgba(GREEN, 0.85); ctx.fillRect(x + wAll * real, y2, wAll * (1 - real) * kf, h); ctx.restore(); }
      label(39, w.massPlan, x, y1 - 14 * dpr, '#ffffff', 12, 'left');
      label(40, w.massReal, x, y2 - 14 * dpr, rgba(CYAN, 1), 12, 'left');
      if (kf > 0.5) label(41, w.tank, x + wAll * (1 + real) / 2, y2 + h + 14 * dpr, rgba(GREEN, 1), 12);
      label(42, w.extra, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 14) {
      // 14: 200 kg set aside for the first correction, 18 kg used.
      const x = W * 0.12, wAll = W * 0.76, h = 26 * dpr, y1 = midY - 44 * dpr, y2 = midY + 26 * dpr;
      bar(x, y1, wAll, h, smooth(from + 0.5, from + 2, T), [200, 205, 220], 1);
      bar(x, y2, wAll, h, (18 / 200) * smooth(from + 3, from + 4, T), GREEN, 1);
      label(43, w.kg200, x, y1 - 14 * dpr, '#ffffff', 12, 'left');
      if (T > from + 3) label(44, w.kg18, x, y2 - 14 * dpr, rgba(GREEN, 1), 12, 'left');
      label(45, w.firstFix, W / 2, low, '#ffffff', 13, 'center', true);
    } else if (line === 15) {
      // 15: Roman, drawn; the gauge past twenty-two years.
      card(art.romanArt, bx, by, bw, bh * 0.75, 1, zoom);
      const gx = W * 0.1, gw = W * 0.8, gy = by + bh * 0.82, gh = 14 * dpr;
      gauge(gx, gy, gw, gh, 0.4 + 0.5 * smooth(from + 1, from + 4, T));
      if (T > from + 3.5) label(46, w.yrs22, gx + gw * 0.9, gy - 12 * dpr, rgba(GREEN, 1), 13, 'right');
      label(47, w.romanArt, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(48, w.ifParts, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else {
      // 16: Roman far off at L2, the Earth here; a dashed way between that nobody can fly yet.
      const y = midY;
      const ex = W * 0.18, lx = W * 0.8;
      ball(ex, y, 10 * dpr, EARTH, 1);
      scope(lx, y, 10 * dpr, 1);
      ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
      ctx.beginPath(); ctx.moveTo(ex + 16 * dpr, y); ctx.lineTo(lx - 18 * dpr, y); ctx.stroke(); ctx.restore();
      label(49, w.earth, ex, y + 24 * dpr, rgba(EARTH, 1), 12);
      label(50, w.km150, (ex + lx) / 2, y - 18 * dpr, '#ffffff', 12);
      ring(lx, y, 22 * dpr, GREEN, smooth(from + 1, from + 2, T), [4, 3]);
      label(51, w.refuel, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(52, w.noWay, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
