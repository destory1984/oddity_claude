// A history of Moon probes (the user, 2026-12-08: "두 개로 나눠서 만들어"; the captions checked
// by GPT, assets/codex/moonProbes/check1-answer.md → check3-answer.md). The first probe to touch
// the Moon did so by crashing into it. Real photos wherever there is one (Wikimedia Commons,
// credited in THIRD-PARTY.md): Luna 1 and 2's sphere (NASA/NSSDCA), Luna 3's far side, Luna 9's
// first picture from the ground and a museum model, Surveyor 3 with an Apollo 12 astronaut,
// Apollo 11's lander, a museum Lunokhod, LRO over the Apollo 11 site, Chang'e 4 seen by its rover,
// Chandrayaan-3 seen by Pragyan. Drawn: the Moon with paths and landing spots, the soft-ground
// worry, the twelve who walked, a timeline, the relay for the far side, Danuri (no free photo),
// the south pole's shadowed craters.
//   first:   Luna 1 misses, Luna 2 hits, Luna 3 sees the far side.
//   landing: Luna 9 lands softly; the ground holds; Surveyor scouts for Apollo.
//   people:  Apollo 11; twelve walkers to 1972; Lunokhod.
//   again:   the quiet years and the 1990s; LRO sees Apollo's traces; Chang'e 4; Danuri.
//   south:   Chandrayaan-3 at 69° south; ice in shadowed craters; people again.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  first: [0, 27],
  landing: [27, 54],
  people: [54, 81],
  again: [81, 117],
  south: [117, 144],
};
export const END = 144;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [
  [0, 0],
  [10.8, 9],
  [20.89, 18],
  [29.08, 27],
  [37.7, 36],
  [47.17, 45],
  [54.35, 54],
  [63.26, 63],
  [71.06, 72],
  [81.18, 81],
  [92.13, 90],
  [103.11, 99],
  [114.35, 108],
  [122.52, 117],
  [131.92, 126],
  [140.37, 135],
  [148.81, END],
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
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], RED = [255, 110, 100], BLUE = [110, 170, 255];
const D = Math.PI / 180;
// The near side's dark seas (lat, lon, radius in degrees), roughly where they are.
const MARIA = [[33, -16, 17], [28, 17, 10], [8, 31, 11], [17, 59, 7], [-8, 51, 9], [-21, -17, 10], [20, -55, 18], [0, -48, 14], [-15, 35, 6], [-24, -39, 6], [57, 0, 7], [55, -25, 6], [55, 25, 5]];
// The six Apollo landings (lat, lon).
const APOLLO = [[0.67, 23.47], [-3.01, -23.42], [-3.65, -17.47], [26.13, 3.63], [-8.97, 15.5], [20.19, 30.77]];
// Where on the sphere a point (lat, lon) is seen from above (lat0, lon0): [x right, y up, z toward us].
function proj(lat, lon, lat0 = 0, lon0 = 0) {
  const la = lat * D, lo = (lon - lon0) * D, l0 = lat0 * D;
  return [Math.cos(la) * Math.sin(lo), Math.cos(l0) * Math.sin(la) - Math.sin(l0) * Math.cos(la) * Math.cos(lo), Math.sin(l0) * Math.sin(la) + Math.cos(l0) * Math.cos(la) * Math.cos(lo)];
}

export function createMoonProbesStage(canvas, { maxDpr = 2 } = {}) {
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
    luna12: 'luna12', luna3: 'luna3far', luna9photo: 'luna9photo', luna9model: 'luna9model', surveyor: 'surveyor3',
    apollo: 'apollo11lm', lunokhod: 'lunokhod', lro: 'lroApollo11', change4: 'change4', chandrayaan: 'chandrayaan3',
  };
  for (const [name, file] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/moonProbes/${file}.webp`;
  }

  let seed = 31;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);
  const craters = Array.from({ length: 60 }, () => [Math.asin(rnd() * 2 - 1) / D, rnd() * 360 - 180, 1 + rnd() * 3.5]);
  const dust = Array.from({ length: 140 }, () => [rnd(), rnd()]);

  const names = document.createElement('div');
  names.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;font:600 13px system-ui,sans-serif;color:#e8ecf4;text-shadow:0 1px 4px #000, 0 0 10px rgba(0,0,0,0.8)';
  canvas.after(names);
  const pool = [];
  const used = new Set();
  // The frame's own alpha: a name drawn while its scene is under half of it (a scene fading
  // out in a swap) is left out, so two scenes' names never sit on one spot.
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
    luna1: '루나 1호 · 1959년 1월', missed: '달을 빗나가 곁을 지나갔다',
    luna2: '루나 2호 · 1959년 9월', hit: '다른 천체에 처음 닿은 물건',
    luna3: '루나 3호가 찍은 달 뒷면 · 1959년 10월', farSide: '지구에서는 볼 수 없는 쪽',
    luna9model: '루나 9호 · 박물관 모형', luna9photo: '달 땅에서 찍은 첫 사진 · 1966년 2월', softLanding: '처음으로 무사히 내렸다',
    sink: '먼지에 푹 빠질까?', firm: '착륙선을 받칠 만큼 단단했다',
    surveyor: '서베이어 3호와 아폴로 12호 우주인', scout: '아폴로가 내릴 땅을 미리 살폈다',
    apollo11: '아폴로 11호 착륙선 · 1969년 7월', firstStep: '처음으로 달에 발을 디뎠다',
    sixSites: '1969 → 1972 · 여섯 번 내렸다', twelve: '달 위를 걸은 사람 · 열두 명',
    lunokhod: '루노호트 1호 · 박물관의 같은 모델', firstRover: '1970년 · 지구에서 조종한 첫 로버',
    quiet: '한동안 뜸했다', back: '1990년대 · 일본과 미국이 다시',
    lro: '아폴로 11호 자리 · 달 정찰 궤도선', traces: '착륙선 아랫부분과 발자국 길',
    change4: '창어 4호 · 달 뒷면 · 2019년 1월', firstFar: '처음으로 뒷면에 내렸다',
    earth: '지구', relay: '중계 위성', noEarth: '뒷면에서는 지구가 안 보인다', relayFirst: '중계 위성을 먼저 띄웠다',
    danuri: '다누리 · 2022년 달 궤도에', koreaFirst: '한국의 첫 달 궤도선',
    chandrayaan: '찬드라얀 3호 착륙선 · 2023년 8월', southPole: '남극', site: '착륙한 곳', south69: '남위 69도쯤', southmost: '그때까지 가장 남쪽',
    sun: '햇빛', shadow: '늘 그늘진 구덩이', ice: '얼음이 있을 수 있다', base: '앞으로 기지를 세울 후보',
    step1: '1959 · 부딪히다', step2: '1966 · 내려앉다', step3: '1969 · 사람이 걷다', step4: '이제 · 다시 사람을',
  };

  function space(W, H) {
    ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = 'rgba(235, 240, 255, 0.45)';
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A photo fitted whole inside a box (bx, by, bw, bh), with a thin frame, slowly closing in.
  function card(name, bx, by, bw, bh, k = 1, zoom = 1, fx = 0.5, fy = 0.5) {
    const im = art[name];
    if (!im || k <= 0) return null;
    const s = Math.min(bw / im.width, bh / im.height);
    const w = im.width * s, h = im.height * s, x = bx + (bw - w) / 2, y = by + (bh - h) / 2;
    const zw = w * zoom, zh = h * zoom, zx = x - (zw - w) * fx, zy = y - (zh - h) * fy;
    ctx.save(); ctx.globalAlpha *= k;
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(im, zx, zy, zw, zh);
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(x, y, w, h); ctx.restore();
    return { x, y, w, h, at: (u, v) => [zx + u * zw, zy + v * zh] };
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
  // The Moon seen from above (lat0, lon0): grey, lit from the upper left, seas and craters.
  function moon(cx, cy, R, { lat0 = 0, lon0 = 0, a = 1, grid = false } = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    g.addColorStop(0, '#dedbd4'); g.addColorStop(1, '#77736e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.clip();
    const blot = (lat, lon, size, fill) => {
      const [x, y, z] = proj(lat, lon, lat0, lon0);
      if (z <= 0.02) return;
      const rr = R * Math.sin(size * D);
      ctx.fillStyle = fill;
      ctx.beginPath(); ctx.ellipse(cx + x * R, cy - y * R, Math.max(0.15, z) * rr, rr, Math.atan2(-y, x), 0, Math.PI * 2); ctx.fill();
    };
    for (const [lat, lon, size] of MARIA) blot(lat, lon, size, 'rgba(70, 70, 76, 0.5)');
    for (const [lat, lon, size] of craters) blot(lat, lon, size, 'rgba(90, 88, 86, 0.35)');
    if (grid) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)'; ctx.lineWidth = 1 * dpr;
      for (let lat = -80; lat <= 80; lat += 20) {
        ctx.beginPath(); let on = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const [x, y, z] = proj(lat, lon, lat0, lon0);
          if (z > 0) { on ? ctx.lineTo(cx + x * R, cy - y * R) : ctx.moveTo(cx + x * R, cy - y * R); on = true; } else on = false;
        }
        ctx.stroke();
      }
    }
    const e = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.5, cx, cy, R * 1.05);
    e.addColorStop(0, 'rgba(0, 0, 0, 0)'); e.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
    ctx.fillStyle = e; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
  }
  // A Luna-like probe: a ball with four whiskers.
  function probe(x, y, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = '#cfd6e0'; ctx.lineWidth = 1.2 * dpr;
    for (const ang of [-2.3, -1.9, -1.2, -0.8]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * r * 3, y + Math.sin(ang) * r * 3); ctx.stroke(); }
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8a929e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // A lander: a body on three legs, standing at (x, y) (the feet's line), s wide.
  function lander(x, y, s, { a = 1, ghost = false } = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = ghost ? 'rgba(255, 255, 255, 0.8)' : '#d8dde6'; ctx.lineWidth = 2 * dpr;
    if (ghost) ctx.setLineDash([5 * dpr, 4 * dpr]);
    ctx.fillStyle = ghost ? 'rgba(255, 255, 255, 0.08)' : '#b9a46a';
    ctx.beginPath(); ctx.rect(x - s * 0.28, y - s * 0.75, s * 0.56, s * 0.38); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.2, y - s * 0.37); ctx.lineTo(x - s * 0.5, y);
    ctx.moveTo(x + s * 0.2, y - s * 0.37); ctx.lineTo(x + s * 0.5, y);
    ctx.moveTo(x, y - s * 0.37); ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.58, y); ctx.lineTo(x - s * 0.42, y); ctx.moveTo(x + s * 0.42, y); ctx.lineTo(x + s * 0.58, y); ctx.moveTo(x - s * 0.08, y); ctx.lineTo(x + s * 0.08, y); ctx.stroke();
    ctx.restore();
  }
  // Danuri drawn: a box, a solar panel to one side, a dish on top.
  function orbiter(x, y, s, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = '#d9b45a'; ctx.fillRect(x - s * 0.3, y - s * 0.3, s * 0.6, s * 0.6);
    ctx.fillStyle = '#3d5fa8'; ctx.strokeStyle = '#9fb4e0'; ctx.lineWidth = 1 * dpr;
    ctx.fillRect(x + s * 0.4, y - s * 0.22, s * 1.1, s * 0.44); ctx.strokeRect(x + s * 0.4, y - s * 0.22, s * 1.1, s * 0.44);
    ctx.strokeStyle = '#d9b45a'; ctx.beginPath(); ctx.moveTo(x + s * 0.3, y); ctx.lineTo(x + s * 0.4, y); ctx.stroke();
    ctx.fillStyle = '#e8ecf4'; ctx.beginPath(); ctx.ellipse(x, y - s * 0.45, s * 0.32, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // A small walker for the twelve.
  function walker(x, y, s, col) {
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.8 * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - s * 0.85, s * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.65); ctx.lineTo(x, y - s * 0.3); ctx.lineTo(x - s * 0.22, y); ctx.moveTo(x, y - s * 0.3); ctx.lineTo(x + s * 0.22, y);
    ctx.moveTo(x - s * 0.25, y - s * 0.5); ctx.lineTo(x + s * 0.25, y - s * 0.5); ctx.stroke();
    ctx.restore();
  }
  function text(str, x, y, size, col = 'rgba(255, 255, 255, 0.7)') {
    ctx.save(); ctx.fillStyle = col; ctx.font = `600 ${size * dpr}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y); ctx.restore();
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
    // (A short dip to black between lines.)
    for (let n = 2; n <= 16; n++) { const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    // (Names stand above the caption box, which starts at 76% of the height.)
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(16, Math.floor(T / 9) + 1));
    const from = L[line];
    // The box for pictures and drawings: under the clock, above the names.
    const bx = W * 0.05, by = TOP, bw = W * 0.9, bh = low - 22 * dpr - TOP;
    const midY = by + bh / 2;
    const zoom = 1 + 0.06 * smooth(from, from + 9, T);
    const base = ctx.globalAlpha;
    frameAlpha = base || 1;
    // Two pictures in one line: the first until `at`, the second after.
    const swap = (at) => smooth(from + at, from + at + 0.8, T);

    if (line === 1) {
      // 1: Luna 1 flies at the Moon and goes past it.
      space(W, H);
      const R = Math.min(S * 0.17, bh * 0.3), cx = W * 0.6, cy = midY;
      moon(cx, cy, R);
      const k = smooth(from + 0.5, from + 6.5, T);
      // (A path that bends round below and right of the Moon, never across it.)
      const p = (u) => { const P = [[W * 0.03, by + bh * 0.55], [cx - R * 0.6, cy + R * 2.4], [cx + R * 2.2, cy + R * 1.2], [W * 0.97, by + bh * 0.02]]; const v = 1 - u; return [0, 1].map((j) => v ** 3 * P[0][j] + 3 * v * v * u * P[1][j] + 3 * v * u * u * P[2][j] + u ** 3 * P[3][j]); };
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.8); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
      ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = p((i / 40) * k); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
      const [px, py] = p(k);
      probe(px, py, 4 * dpr);
      label(1, w.luna1, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(2, w.missed, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 2) {
      // 2: Luna 2's sphere, then its fall straight into the Moon: the flash where it hit.
      const kB = swap(3.6);
      if (kB < 1) { ctx.globalAlpha = base * (1 - kB); space(W, H); card('luna12', bx, by, bw, bh, 1, zoom); }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        space(W, H);
        const R = Math.min(S * 0.24, bh * 0.36), cx = W * 0.55, cy = midY + bh * 0.08;
        moon(cx, cy, R);
        const hitX = cx - R * 0.6, hitY = cy - R * 0.8, k = smooth(from + 4.4, from + 6.2, T);
        const sx = W * 0.04, sy = by + 4 * dpr;
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.8); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (hitX - sx) * k, sy + (hitY - sy) * k); ctx.stroke(); ctx.restore();
        if (k < 1) probe(sx + (hitX - sx) * k, sy + (hitY - sy) * k, 4 * dpr);
        else {
          const f = T - (from + 6.2);
          ring(hitX, hitY, 6 * dpr + f * 30 * dpr, GOLD, Math.max(0, 1 - f / 1.5));
          ctx.fillStyle = rgba(GOLD, 1); ctx.beginPath(); ctx.arc(hitX, hitY, 3.5 * dpr, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = base;
      label(3, w.luna2, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 6.4) label(4, w.hit, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 3) {
      // 3: Luna 3's picture of the far side.
      space(W, H);
      card('luna3', bx, by, bw, bh, 1, zoom);
      label(5, w.luna3, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(6, w.farSide, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: Luna 9 (a museum model), then the first picture taken on the Moon's ground.
      const kB = swap(4);
      space(W, H);
      if (kB < 1) { ctx.globalAlpha = base * (1 - kB); card('luna9model', bx, by, bw, bh, 1, zoom); }
      if (kB > 0) { ctx.globalAlpha = base * kB; card('luna9photo', bx, by, bw, bh, 1, zoom); }
      label(7, kB < 0.5 ? w.luna9model : w.luna9photo, W / 2, low, '#ffffff', 13, 'center', true);
      ctx.globalAlpha = base;
      if (T > from + 5.5) label(9, w.softLanding, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 5) {
      // 5: the worry: a lander sinking into deep dust; then the ground holds it.
      space(W, H);
      const gy = by + bh * 0.72, s = Math.min(S * 0.32, bh * 0.5), x = W / 2, firm = smooth(from + 4.4, from + 5.4, T);
      ctx.fillStyle = '#5d5a55'; ctx.fillRect(0, gy, W, by + bh - gy + 10 * dpr);
      // The soft dust, deep at first, gone once the ground is found firm.
      ctx.save(); ctx.globalAlpha *= 1 - firm;
      ctx.fillStyle = 'rgba(190, 185, 175, 0.55)'; ctx.fillRect(0, gy - s * 0.02, W, by + bh - gy);
      for (const [u, v] of dust) { ctx.fillStyle = 'rgba(230, 225, 215, 0.5)'; ctx.fillRect(u * W, gy + v * (by + bh - gy), 1.5 * dpr, 1.5 * dpr); }
      const sinkK = smooth(from + 1, from + 4, T);
      lander(x, gy + s * 0.55 * sinkK, s, { ghost: true });
      ctx.restore();
      ctx.fillStyle = '#04050b'; ctx.fillRect(0, by + bh, W, 10 * dpr);
      if (firm > 0) lander(x, gy, s, { a: firm });
      if (firm < 0.5) label(10, w.sink, W / 2, low, '#ffffff', 14, 'center', true);
      else label(11, w.firm, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 6) {
      // 6: Surveyor 3, visited by Apollo 12's crew two years after it landed.
      space(W, H);
      card('surveyor', bx, by, bw, bh, 1, zoom, 0.4, 0.6);
      label(12, w.surveyor, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(13, w.scout, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 7) {
      // 7: Apollo 11's lander over the Moon, the Earth above.
      space(W, H);
      card('apollo', bx, by, bw, bh, 1, zoom, 0.4, 0.6);
      label(14, w.apollo11, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(15, w.firstStep, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 8) {
      // 8: the six Apollo landing spots light up, two walkers for each.
      space(W, H);
      const R = Math.min(S * 0.22, bh * 0.36), cx = W / 2, cy = by + R + 4 * dpr;
      moon(cx, cy, R);
      const n = Math.max(0, Math.min(6, Math.floor((T - from - 0.8) / 0.9) + 1));
      for (let i = 0; i < n; i++) {
        const [x, y] = proj(APOLLO[i][0], APOLLO[i][1]);
        const k = smooth(from + 0.8 + i * 0.9, from + 1.3 + i * 0.9, T);
        ring(cx + x * R, cy - y * R, 4 * dpr + (1 - k) * 12 * dpr, GOLD, k);
        ctx.fillStyle = rgba(GOLD, k); ctx.beginPath(); ctx.arc(cx + x * R, cy - y * R, 2.2 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      const ws = 16 * dpr, gap = Math.min(18 * dpr, (W * 0.9) / 12), wy = Math.min(by + bh, cy + R + 14 * dpr + ws);
      for (let i = 0; i < n * 2; i++) walker(W / 2 + (i - 5.5) * gap, wy, ws, rgba(GOLD, 1));
      label(16, w.sixSites, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 6) label(17, w.twelve, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 9) {
      // 9: Lunokhod (its twin in a museum).
      space(W, H);
      card('lunokhod', bx, by, bw, bh, 1, zoom);
      label(18, w.lunokhod, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(19, w.firstRover, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 10) {
      // 10: a timeline of Moon probes: busy to 1976, a long quiet, then Japan (1990) and the US (1994, 1998).
      space(W, H);
      const x0 = W * 0.08, x1 = W * 0.92, y = by + bh * 0.62, y0 = 1957, y1 = 2001;
      const X = (yr) => x0 + ((yr - y0) / (y1 - y0)) * (x1 - x0);
      const k = smooth(from + 0.3, from + 5, T);
      ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'; ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore();
      for (const yr of [1960, 1970, 1980, 1990, 2000]) { ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'; ctx.fillRect(X(yr) - 0.5 * dpr, y - 4 * dpr, 1 * dpr, 8 * dpr); text(String(yr), X(yr), y + 16 * dpr, 11); }
      const YEARS = [1959, 1959, 1959, 1964, 1965, 1965, 1966, 1966, 1966, 1966, 1967, 1967, 1967, 1968, 1968, 1969, 1969, 1969, 1970, 1970, 1971, 1971, 1972, 1972, 1973, 1974, 1976, 1990, 1994, 1998];
      const count = {};
      for (const yr of YEARS) {
        const i = (count[yr] = (count[yr] ?? -1) + 1);
        const show = smooth(from + 0.3 + ((yr - y0) / (y1 - y0)) * 4.7, from + 0.6 + ((yr - y0) / (y1 - y0)) * 4.7, T);
        if (show <= 0) continue;
        ctx.fillStyle = yr >= 1990 ? rgba(GOLD, show) : `rgba(225, 230, 240, ${show})`;
        ctx.beginPath(); ctx.arc(X(yr), y - 10 * dpr - i * 9 * dpr, 3.2 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      const gq = smooth(from + 3, from + 3.8, T);
      if (gq > 0) {
        ctx.fillStyle = rgba(BLUE, 0.16 * gq); ctx.fillRect(X(1977), y - bh * 0.4, X(1989.5) - X(1977), bh * 0.4);
        label(20, w.quiet, (X(1977) + X(1989.5)) / 2, y - bh * 0.4 - 12 * dpr, rgba(CYAN, 1), 13, 'center', true);
      }
      if (T > from + 5) label(21, w.back, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 11) {
      // 11: LRO looking down on the Apollo 11 site: the lander's lower half and the trodden path.
      space(W, H);
      const c = card('lro', bx, by, bw, bh, 1, zoom, 0.46, 0.5);
      if (c && T > from + 2.5) { const [x, y] = c.at(0.46, 0.5); ring(x, y, 12 * dpr, GOLD, smooth(from + 2.5, from + 3.2, T), [5, 4]); }
      label(22, w.lro, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(23, w.traces, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 12) {
      // 12: Chang'e 4 on the far side; then why it needed a relay: no straight line to the Earth.
      const kB = swap(4.6);
      space(W, H);
      if (kB < 1) {
        ctx.globalAlpha = base * (1 - kB);
        card('change4', bx, by, bw, bh, 1, zoom);
        label(24, w.change4, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 2.5) label(25, w.firstFar, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const R = Math.min(S * 0.12, bh * 0.2), mx = W * 0.5, my = midY + bh * 0.1, ex = W * 0.12, er = R * 0.75;
        const g = ctx.createRadialGradient(ex - er * 0.3, my - er * 0.3, 0, ex, my, er);
        g.addColorStop(0, '#9fd0ff'); g.addColorStop(1, '#2456a8');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, my, er, 0, Math.PI * 2); ctx.fill();
        moon(mx, my, R);
        const lx = mx + R * 0.97, ly = my + R * 0.2, rx = W * 0.84, ry = my - bh * 0.32;
        // The straight way, blocked by the Moon.
        ctx.save(); ctx.strokeStyle = rgba(RED, 0.8); ctx.lineWidth = 2 * dpr; ctx.setLineDash([4 * dpr, 5 * dpr]);
        ctx.beginPath(); ctx.moveTo(ex + er, my); ctx.lineTo(mx - R, my); ctx.stroke(); ctx.restore();
        text('×', mx - R - 10 * dpr, my - 12 * dpr, 18, rgba(RED, 1));
        const k = smooth(from + 5.6, from + 7, T);
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2 * dpr;
        ctx.beginPath(); ctx.moveTo(ex + er * 0.7, my - er * 0.7); ctx.lineTo(rx, ry); ctx.lineTo(lx, ly); ctx.globalAlpha *= k; ctx.stroke(); ctx.restore();
        ctx.fillStyle = rgba(GOLD, 1); ctx.beginPath(); ctx.arc(lx, ly, 3 * dpr, 0, Math.PI * 2); ctx.fill();
        orbiter(rx, ry, 9 * dpr);
        label(26, w.earth, ex, my + er + 14 * dpr, rgba(CYAN, 1), 12);
        label(27, w.relay, rx, ry + 22 * dpr, rgba(GOLD, 1), 12);
        label(28, w.noEarth, W / 2, low, '#ffffff', 13, 'center', true);
        if (k > 0.5) label(29, w.relayFirst, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
      ctx.globalAlpha = base;
    } else if (line === 13) {
      // 13: Danuri going round the Moon over its poles.
      space(W, H);
      const R = Math.min(S * 0.2, bh * 0.32), cx = W / 2, cy = midY, ox = R * 0.42, oy = R * 1.4;
      const ang = (T - from) * 0.9 + 1;
      const px = cx + Math.cos(ang) * ox, py = cy + Math.sin(ang) * oy, behind = Math.cos(ang) < 0 && Math.abs(Math.sin(ang) * oy) < R;
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.45); ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([5 * dpr, 5 * dpr]);
      ctx.beginPath(); ctx.ellipse(cx, cy, ox, oy, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      if (behind) orbiter(px, py, 9 * dpr);
      moon(cx, cy, R);
      if (!behind) orbiter(px, py, 9 * dpr);
      label(30, w.danuri, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3) label(31, w.koreaFirst, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 14) {
      // 14: Chandrayaan-3's lander (seen by its rover); then where: about 69° south.
      const kB = swap(4.4);
      space(W, H);
      if (kB < 1) { ctx.globalAlpha = base * (1 - kB); card('chandrayaan', bx, by, bw, bh, 1, zoom); label(32, w.chandrayaan, W / 2, low, '#ffffff', 13, 'center', true); }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const R = Math.min(S * 0.24, bh * 0.4), cx = W / 2, cy = midY - bh * 0.04, lat0 = -38;
        moon(cx, cy, R, { lat0, grid: true });
        // The 69° south circle, dashed.
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.6); ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.beginPath(); let on = false;
        for (let lon = -180; lon <= 180; lon += 4) { const [x, y, z] = proj(-69.4, lon, lat0); if (z > 0) { on ? ctx.lineTo(cx + x * R, cy - y * R) : ctx.moveTo(cx + x * R, cy - y * R); on = true; } else on = false; }
        ctx.stroke(); ctx.restore();
        const [px, py] = proj(-90, 0, lat0), [sx, sy] = proj(-69.4, 32.3, lat0);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx + px * R, cy - py * R, 2.5 * dpr, 0, Math.PI * 2); ctx.fill();
        ring(cx + sx * R, cy - sy * R, 6 * dpr, GOLD, 1);
        label(33, w.southPole, cx + px * R - 8 * dpr, cy - py * R, '#ffffff', 12, 'right');
        label(34, w.site, cx + sx * R + 12 * dpr, cy - sy * R, rgba(GOLD, 1), 12, 'left');
        label(35, w.south69, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 6) label(36, w.southmost, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
      ctx.globalAlpha = base;
    } else if (line === 15) {
      // 15: a crater near the pole: the Sun skims the ground, its floor never lit; ice may lie there.
      space(W, H);
      const gy = by + bh * 0.45, cw = W * 0.5, cx = W * 0.56, depth = bh * 0.38;
      ctx.fillStyle = '#56534e';
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(cx - cw / 2, gy);
      ctx.quadraticCurveTo(cx, gy + depth * 2, cx + cw / 2, gy); ctx.lineTo(W, gy); ctx.lineTo(W, by + bh); ctx.lineTo(0, by + bh); ctx.closePath(); ctx.fill();
      // The floor in shadow, blue-dark, with a few glints of ice.
      ctx.save(); ctx.beginPath(); ctx.moveTo(cx - cw / 2, gy); ctx.quadraticCurveTo(cx, gy + depth * 2, cx + cw / 2, gy); ctx.closePath(); ctx.clip();
      ctx.fillStyle = 'rgba(10, 18, 40, 0.92)'; ctx.fillRect(cx - cw / 2, gy, cw, depth * 1.2);
      const ki = smooth(from + 3, from + 4, T);
      for (let i = 0; i < 14; i++) { const u = (i * 0.618) % 1, v = (i * 0.37) % 1; ctx.fillStyle = rgba(CYAN, ki * (0.4 + 0.5 * Math.abs(Math.sin(T * 2 + i)))); ctx.fillRect(cx - cw * 0.3 + u * cw * 0.6, gy + depth * (0.55 + v * 0.35), 2 * dpr, 2 * dpr); }
      ctx.restore();
      // The low Sun on the left, its light passing over the hole.
      const sunY = gy - bh * 0.12;
      const sg = ctx.createRadialGradient(W * 0.06, sunY, 0, W * 0.06, sunY, 18 * dpr);
      sg.addColorStop(0, 'rgba(255, 240, 200, 1)'); sg.addColorStop(1, 'rgba(255, 220, 150, 0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(W * 0.06, sunY, 18 * dpr, 0, Math.PI * 2); ctx.fill();
      const kr = smooth(from + 0.5, from + 2, T);
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.7 * kr); ctx.lineWidth = 1.5 * dpr;
      for (let i = 0; i < 4; i++) { const yy = sunY + i * 5 * dpr; ctx.beginPath(); ctx.moveTo(W * 0.1, yy); ctx.lineTo(W * 0.1 + (W * 0.88) * kr, yy + (gy - sunY) * 0.9 * kr); ctx.stroke(); }
      ctx.restore();
      if (kr > 0.5) label(37, w.sun, W * 0.06, sunY - 22 * dpr, rgba(GOLD, 1), 12, 'left');
      if (ki > 0.3) label(38, w.ice, cx, gy + depth * 1.15, rgba(CYAN, 1), 12, 'center', true);
      label(39, w.shadow, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(40, w.base, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else {
      // 16: the Moon, and the way from a crash to people again.
      space(W, H);
      const R = Math.min(S * 0.42, bh * 0.62);
      moon(W / 2, midY, R, { a: 0.35 });
      const rows = [w.step1, w.step2, w.step3, w.step4], gapY = Math.min(36 * dpr, bh / 4.2);
      rows.forEach((s, i) => { if (T > from + 0.5 + i * 1.1) label(41 + i, s, W / 2, by + gapY * (i + 0.6), i === 3 ? rgba(GOLD, 1) : '#ffffff', i === 3 ? 15 : 13, 'center', true); });
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
