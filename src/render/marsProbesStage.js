// A history of Mars probes (the user, 2026-12-08: "두 개로 나눠서 만들어"; the captions checked
// by GPT, assets/codex/marsProbes/check1-answer.md → check3-answer.md). Opportunity was planned
// for 90 days and ran almost 15 years; no person has gone yet. Real photos (Wikimedia Commons,
// credited in THIRD-PARTY.md): Mariner 4's first close-up, Olympus Mons by Mariner 9, Viking 1's
// first pictures (black and white, then colour), Sojourner by the rock Yogi, Opportunity's
// self-portrait, the sky crane (an artist's view), Curiosity on Mount Sharp, Perseverance with
// Ingenuity, Zhurong with its lander. Drawn: the many tries and failures, the canals people
// dreamt of against the cratered ground, an orbit, Mars 3's 20 seconds of signal, Pathfinder's
// bouncing airbags, 90 days against 15 years, Mars today.
//   road:    half the tries failed; Mariner 4's first close look; no canals, a dry cratered land.
//   first:   Mariner 9 in orbit; Mars 3's 20 seconds; Viking 1's six years.
//   rovers:  Pathfinder's airbags and Sojourner; Spirit and Opportunity: 90 days → 15 years.
//   new:     the sky crane and Curiosity; Perseverance's samples; Ingenuity flies.
//   now:     Zhurong; rovers and orbiters at work, no person yet.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  road: [0, 27],
  first: [27, 54],
  rovers: [54, 90],
  new: [90, 126],
  now: [126, 144],
};
export const END = 144;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [
  [0, 0],
  [10.71, 9],
  [19.46, 18],
  [27.49, 27],
  [36.8, 36],
  [46.21, 45],
  [56.38, 54],
  [66.92, 63],
  [74.03, 72],
  [82.83, 81],
  [91.25, 90],
  [101.15, 99],
  [108.85, 108],
  [118.65, 117],
  [126.43, 126],
  [135.28, 135],
  [145.37, END],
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
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], RED = [255, 110, 100], GREEN = [120, 210, 120];
const D = Math.PI / 180;
// Mars's dark lands (lat, lon, radius in degrees), roughly where they are.
const DARK = [[10, 70, 9], [45, -25, 12], [-25, -40, 15], [-3, 0, 6], [-15, 100, 12], [-25, 140, 12], [-8, 20, 8], [-30, 60, 10], [-28, -100, 9]];
// The canals once drawn on Mars: lines from one point to another (lat, lon).
const CANALS = [[[30, -60], [-10, -10]], [[10, 20], [40, -30]], [[-20, -50], [20, 40]], [[0, -70], [-35, 10]], [[35, 10], [-5, 60]], [[15, -40], [-30, -20]], [[-15, 30], [25, 70]]];
// Where a point (lat, lon) is on a sphere seen from above (lat0, lon0): [x right, y up, z toward us].
function proj(lat, lon, lat0 = 0, lon0 = 0) {
  const la = lat * D, lo = (lon - lon0) * D, l0 = lat0 * D;
  return [Math.cos(la) * Math.sin(lo), Math.cos(l0) * Math.sin(la) - Math.sin(l0) * Math.cos(la) * Math.cos(lo), Math.sin(l0) * Math.sin(la) + Math.cos(l0) * Math.cos(la) * Math.cos(lo)];
}

export function createMarsProbesStage(canvas, { maxDpr = 2 } = {}) {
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
    mariner4: 'mariner4', mariner9: 'mariner9', vikingFirst: 'viking1firstClean', vikingColor: 'viking1color', sojourner: 'sojournerYogi',
    opportunity: 'opportunity', skyCrane: 'skyCrane', curiosity: 'curiosityNavarro', percy: 'percyIngenuity', zhurong: 'zhurong',
  };
  for (const [name, file] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/marsProbes/${file}.webp`;
  }

  let seed = 53;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);
  const craters = Array.from({ length: 90 }, () => [Math.asin(rnd() * 2 - 1) / D, rnd() * 360 - 180, 0.8 + rnd() * 3.2]);
  const woods = Array.from({ length: 9 }, () => [rnd() * 90 - 45, rnd() * 160 - 80, 5 + rnd() * 6]);
  // The tries, 1960 → 1996: how high each arc goes, and whether it got there.
  const tries = [[0.5, 0], [0.8, 0], [0.62, 1], [0.95, 0], [0.42, 0], [0.7, 1], [0.88, 0], [0.55, 1], [0.76, 0], [0.48, 1], [0.66, 0], [0.84, 1]];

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
    earth: '지구', mars: '화성', years: '1960 → 1996', halfFailed: '절반 넘게 실패',
    mariner4: '마리너 4호가 찍은 화성 · 1965년 7월', firstClose: '처음으로 가까이서 찍었다',
    dream: '꿈꾸던 화성 · 운하와 숲', real: '실제로는 구덩이 많은 메마른 땅',
    orbit: '마리너 9호 · 1971년 · 첫 궤도선', olympus: '마리너 9호가 찍은 올림푸스 화산', volcano: '거대한 화산과 협곡을 찾았다',
    mars3: '마스 3호 · 1971년 12월', signal: '신호', cut: '약 20초 만에 끊겼다',
    vikingFirst: '바이킹 1호의 첫 사진 · 1976년 7월', vikingColor: '바이킹 1호의 첫 컬러 사진', sixYears: '6년 넘게 일했다',
    pathfinder: '패스파인더 · 1997년 7월', bounce: '에어백에 싸여 통통 튀며 내렸다', rover: '소저너',
    sojourner: '소저너와 바위 요기 · 1997년', microwave: '전자레인지만 한 첫 로버',
    opportunity: '오퍼튜니티가 찍은 자기 모습 · 2004년', ninety: '쌍둥이 로버 · 목표는 90일',
    goal: '목표 90일', fifteen: '2004 → 2018 · 15년 가까이', water: '옛날 물이 있었던 흔적을 찾았다',
    skyCrane: '큐리오시티의 하늘 크레인 · 상상도', car: '2012년 · 자동차만 한 로버',
    curiosity: '큐리오시티 · 샤프 산의 비탈', climbing: '지금도 오르며 물의 흔적을 살핀다',
    percy: '퍼서비어런스 · 2021년 2월', samples: '흙과 돌을 통에 담아 모은다',
    ingenuity: '작은 헬리콥터 인저뉴어티', flight: '다른 행성에서 첫 동력 비행 · 2021년 4월',
    zhurong: '주룽과 착륙선 · 2021년 5월', second: '로버를 굴린 두 번째 나라 · 중국',
    working: '지금도 일하는 로버와 궤도선', nobody: '사람은 아직 아무도 가지 못했다',
  };

  function space(W, H) {
    ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = 'rgba(235, 240, 255, 0.45)';
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A photo fitted whole inside a box (bx, by, bw, bh), with a thin frame, slowly closing in
  // on (fx, fy).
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
  function text(str, x, y, size, col = 'rgba(255, 255, 255, 0.7)', align = 'center') {
    ctx.save(); ctx.fillStyle = col; ctx.font = `600 ${size * dpr}px system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y); ctx.restore();
  }
  // Mars seen from above (lat0, lon0): rust, lit from the upper left, dark lands, a white cap.
  // dream: canals and woods drawn on it as people once imagined; pits: how many craters show.
  function mars(cx, cy, R, { lon0 = 0, a = 1, dream = 0, pits = 0.35 } = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    g.addColorStop(0, '#e8955f'); g.addColorStop(1, '#8a3d1f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.clip();
    const blot = (lat, lon, size, fill) => {
      const [x, y, z] = proj(lat, lon, 0, lon0);
      if (z <= 0.02) return;
      const rr = R * Math.sin(size * D);
      ctx.fillStyle = fill;
      ctx.beginPath(); ctx.ellipse(cx + x * R, cy - y * R, Math.max(0.15, z) * rr, rr, Math.atan2(-y, x), 0, Math.PI * 2); ctx.fill();
    };
    for (const [lat, lon, size] of DARK) blot(lat, lon, size, 'rgba(95, 40, 22, 0.45)');
    if (pits > 0) for (const [lat, lon, size] of craters) {
      const [x, y, z] = proj(lat, lon, 0, lon0);
      if (z <= 0.05) continue;
      const rr = R * Math.sin(size * D);
      ctx.strokeStyle = `rgba(60, 25, 12, ${0.6 * pits})`; ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath(); ctx.ellipse(cx + x * R, cy - y * R, Math.max(0.15, z) * rr, rr, Math.atan2(-y, x), 0, Math.PI * 2); ctx.stroke();
    }
    if (dream > 0) {
      for (const [lat, lon, size] of woods) blot(lat, lon, size, rgba(GREEN, 0.45 * dream));
      ctx.strokeStyle = `rgba(40, 90, 60, ${0.85 * dream})`; ctx.lineWidth = 1.6 * dpr;
      for (const [[la0, lo0], [la1, lo1]] of CANALS) {
        ctx.beginPath(); let on = false;
        for (let i = 0; i <= 24; i++) {
          const u = i / 24, [x, y, z] = proj(la0 + (la1 - la0) * u, lo0 + (lo1 - lo0) * u, 0, lon0);
          if (z > 0) { on ? ctx.lineTo(cx + x * R, cy - y * R) : ctx.moveTo(cx + x * R, cy - y * R); on = true; } else on = false;
        }
        ctx.stroke();
      }
    }
    // The north cap.
    const [px, py, pz] = proj(84, 0, 0, lon0);
    if (pz > -0.2) { ctx.fillStyle = 'rgba(250, 245, 240, 0.85)'; ctx.beginPath(); ctx.ellipse(cx + px * R, cy - py * R, R * 0.2, R * 0.07, 0, 0, Math.PI * 2); ctx.fill(); }
    const e = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.5, cx, cy, R * 1.05);
    e.addColorStop(0, 'rgba(0, 0, 0, 0)'); e.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
    ctx.fillStyle = e; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
  }
  function earth(cx, cy, R) {
    const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 0, cx, cy, R);
    g.addColorStop(0, '#9fd0ff'); g.addColorStop(1, '#2456a8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  }
  function dot(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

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
    // (A short dip to black between lines; 14 stays on 13's photo.)
    for (let n = 2; n <= 16; n++) { if (n === 14) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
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
    const swap = (at) => smooth(from + at, from + at + 0.8, T);

    if (line === 1) {
      // 1: try after try from the Earth to Mars, 1960 → 1996: more than half fall short.
      space(W, H);
      const y = by + bh * 0.8, ex = W * 0.1, mx = W * 0.88, er = S * 0.05, mr = S * 0.07;
      earth(ex, y, er);
      mars(mx, y, mr);
      tries.forEach(([hgt, ok], i) => {
        const t0 = from + 0.4 + i * 0.6, k = smooth(t0, t0 + 1.4, T);
        if (k <= 0) return;
        const reach = ok ? 1 : 0.35 + 0.4 * ((i * 0.37) % 1);
        const u1 = k * reach, P = (u) => [ex + (mx - ex) * u, y - Math.sin(Math.PI * u) * bh * 0.75 * hgt];
        ctx.save(); ctx.strokeStyle = ok ? rgba(GOLD, 0.85) : rgba(RED, 0.6); ctx.lineWidth = 1.6 * dpr;
        if (!ok) ctx.setLineDash([4 * dpr, 4 * dpr]);
        ctx.beginPath(); for (let j = 0; j <= 30; j++) { const [x, yy] = P((j / 30) * u1); j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); ctx.restore();
        if (!ok && k >= 1) { const [x, yy] = P(u1); text('×', x, yy, 14, rgba(RED, 1)); }
      });
      label(1, w.years, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 6) label(2, w.halfFailed, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 2) {
      // 2: Mariner 4's first close look.
      space(W, H);
      card('mariner4', bx, by, bw, bh, 1, zoom);
      label(3, w.mariner4, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(4, w.firstClose, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 3) {
      // 3: the Mars of canals and woods people dreamt of; then the dry, cratered one.
      space(W, H);
      const R = Math.min(S * 0.26, bh * 0.42), real = swap(4.2);
      mars(W / 2, midY, R, { lon0: -10 + (T - from) * 2, dream: 1 - real, pits: real });
      label(5, real < 0.5 ? w.dream : w.real, W / 2, low, real < 0.5 ? rgba(GREEN, 1) : rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: Mariner 9 going round Mars; then its Olympus Mons.
      const kB = swap(4);
      space(W, H);
      if (kB < 1) {
        ctx.globalAlpha = base * (1 - kB);
        const R = Math.min(S * 0.2, bh * 0.32), cx = W / 2, cy = midY, ox = R * 1.5, oy = R * 0.45;
        const ang = (T - from) * 1.4;
        const px = cx + Math.cos(ang) * ox, py = cy + Math.sin(ang) * oy, behind = Math.sin(ang) < 0 && Math.abs(Math.cos(ang) * ox) < R;
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.5); ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([5 * dpr, 5 * dpr]);
        ctx.beginPath(); ctx.ellipse(cx, cy, ox, oy, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        if (behind) dot(px, py, 3.5 * dpr, rgba(GOLD, 1));
        mars(cx, cy, R, { lon0: -120 });
        if (!behind) dot(px, py, 3.5 * dpr, rgba(GOLD, 1));
      }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        card('mariner9', bx, by, bw, bh, 1, zoom);
        if (T > from + 5) label(8, w.volcano, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
      ctx.globalAlpha = base;
      label(6, kB < 0.5 ? w.orbit : w.olympus, W / 2, low, '#ffffff', 13, 'center', true);
    } else if (line === 5) {
      // 5: Mars 3 down on Mars; its signal runs for about 20 seconds, then a flat line.
      space(W, H);
      const R = Math.min(S * 0.17, bh * 0.28), cx = W / 2, cy = by + R + 4 * dpr;
      mars(cx, cy, R, { lon0: -150 });
      const [lx, ly] = proj(-45, -158, 0, -150);
      ring(cx + lx * R, cy - ly * R, 5 * dpr, GOLD, smooth(from + 0.5, from + 1.2, T));
      // The signal strip: 0 → 30 s across, a wave to 20 s, then flat.
      const sx = W * 0.1, sw = W * 0.8, sy = Math.min(by + bh - 26 * dpr, cy + R + bh * 0.28), k = smooth(from + 1.2, from + 7, T);
      ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; ctx.lineWidth = 1 * dpr;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sw, sy); ctx.stroke();
      ctx.strokeStyle = rgba(CYAN, 0.95); ctx.lineWidth = 2 * dpr; ctx.beginPath();
      for (let i = 0; i <= 200 * k; i++) {
        const u = i / 200, s = u * 30, amp = s < 20 ? 12 * dpr * (0.6 + 0.4 * Math.sin(s * 3.1)) : 0;
        const yy = sy - amp * Math.sin(s * 9);
        i ? ctx.lineTo(sx + sw * u, yy) : ctx.moveTo(sx + sw * u, yy);
      }
      ctx.stroke(); ctx.restore();
      text('0초', sx, sy + 16 * dpr, 11);
      text('20초', sx + sw * (2 / 3), sy + 16 * dpr, 11, k > 0.66 ? rgba(GOLD, 1) : 'rgba(255, 255, 255, 0.7)');
      if (k > 0.66) { ctx.fillStyle = rgba(GOLD, 0.8); ctx.fillRect(sx + sw * (2 / 3) - 0.75 * dpr, sy - 20 * dpr, 1.5 * dpr, 26 * dpr); }
      label(9, w.signal, sx, sy - 24 * dpr, rgba(CYAN, 1), 12, 'left');
      label(10, w.mars3, W / 2, low, '#ffffff', 13, 'center', true);
      if (k > 0.7) label(11, w.cut, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 6) {
      // 6: Viking 1's first picture, then its first in colour.
      const kB = swap(4);
      space(W, H);
      if (kB < 1) { ctx.globalAlpha = base * (1 - kB); card('vikingFirst', bx, by, bw, bh, 1, zoom); }
      if (kB > 0) { ctx.globalAlpha = base * kB; card('vikingColor', bx, by, bw, bh, 1, zoom); }
      ctx.globalAlpha = base;
      label(12, kB < 0.5 ? w.vikingFirst : w.vikingColor, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(13, w.sixYears, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 7) {
      // 7: Pathfinder in its airbags, bouncing to a stop; the petals open, Sojourner rolls out.
      space(W, H);
      const gy = by + bh * 0.85, r = Math.min(S * 0.07, bh * 0.1);
      ctx.fillStyle = '#7a3a1f'; ctx.fillRect(0, gy, W, by + bh - gy + 12 * dpr);
      const u = smooth(from + 0.3, from + 5, T), x = W * 0.12 + (W * 0.5 - W * 0.12) * u;
      const s = (T - from - 0.3) * 2.2, hop = T < from + 5 ? Math.abs(Math.sin(s * Math.PI)) * bh * 0.5 * Math.exp(-s * 0.45) : 0;
      const open = smooth(from + 5.2, from + 6.2, T), y = gy - r * 1.2 - hop;
      if (open < 1) {
        ctx.save(); ctx.globalAlpha *= 1 - open;
        for (const [dx, dy] of [[-0.6, 0.3], [0.6, 0.3], [0, -0.5], [-0.3, -0.1], [0.3, -0.1], [0, 0.45]]) {
          const g = ctx.createRadialGradient(x + dx * r - r * 0.2, y + dy * r - r * 0.2, 0, x + dx * r, y + dy * r, r * 0.75);
          g.addColorStop(0, '#f3efe6'); g.addColorStop(1, '#a9a196');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * 0.75, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if (open > 0) {
        ctx.save(); ctx.globalAlpha *= open; ctx.fillStyle = '#c9b98a'; ctx.strokeStyle = '#efe6c8'; ctx.lineWidth = 1.2 * dpr;
        ctx.beginPath(); ctx.moveTo(x - r * 1.6, gy); ctx.lineTo(x - r * 0.5, gy - r * 0.35); ctx.lineTo(x + r * 0.5, gy - r * 0.35); ctx.lineTo(x + r * 1.6, gy); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        const rx = x + r * 1.2 + smooth(from + 6.2, from + 8, T) * W * 0.18;
        ctx.save(); ctx.globalAlpha *= open; ctx.fillStyle = '#d7d2c4'; ctx.fillRect(rx - r * 0.35, gy - r * 0.42, r * 0.7, r * 0.22);
        ctx.fillStyle = '#2b2f3a'; ctx.fillRect(rx - r * 0.38, gy - r * 0.5, r * 0.76, r * 0.08);
        for (const dx of [-0.3, 0, 0.3]) dot(rx + dx * r, gy - r * 0.12, r * 0.12, '#888');
        ctx.restore();
        if (T > from + 6.6) label(14, w.rover, rx, gy - r * 1.1, rgba(GOLD, 1), 12);
      }
      label(15, w.pathfinder, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 2.5) label(16, w.bounce, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 8) {
      // 8: Sojourner by the rock Yogi.
      space(W, H);
      const c = card('sojourner', bx, by, bw, bh, 1, zoom, 0.35, 0.67);
      if (c && T > from + 2) { const [x, y] = c.at(0.35, 0.68); ring(x, y, Math.min(c.w * 0.12, 34 * dpr), GOLD, smooth(from + 2, from + 2.7, T), [5, 4]); }
      label(17, w.sojourner, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(18, w.microwave, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 9) {
      // 9: Opportunity's picture of itself.
      space(W, H);
      card('opportunity', bx, by, bw, bh, 1, zoom);
      label(19, w.opportunity, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(20, w.ninety, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 10) {
      // 10: 90 days against almost 15 years: the planned bit, then the bar running on to 2018.
      space(W, H);
      const x0 = W * 0.08, x1 = W * 0.92, y = by + bh * 0.62, X = (yr) => x0 + ((yr - 2004) / (2018.5 - 2004)) * (x1 - x0);
      ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'; ctx.lineWidth = 1 * dpr;
      ctx.beginPath(); ctx.moveTo(x0, y + 12 * dpr); ctx.lineTo(x1, y + 12 * dpr); ctx.stroke(); ctx.restore();
      for (const yr of [2004, 2008, 2012, 2016]) text(String(yr), X(yr), y + 26 * dpr, 11);
      const k90 = smooth(from + 0.4, from + 1.4, T), kAll = smooth(from + 2, from + 7, T);
      const end = X(2004.08 + (2018.45 - 2004.08) * kAll);
      ctx.fillStyle = rgba(GOLD, 0.35); ctx.fillRect(x0, y - 8 * dpr, Math.max(0, end - x0), 16 * dpr);
      ctx.fillStyle = rgba(GOLD, k90); ctx.fillRect(x0, y - 8 * dpr, Math.max(2 * dpr, X(2004 + 90 / 365) - x0), 16 * dpr);
      if (k90 > 0.5) label(21, w.goal, x0, y - 26 * dpr, rgba(CYAN, 1), 12, 'left', true);
      if (kAll > 0) text(`${Math.round(45.16 * kAll)} km`, x1, y - bh * 0.35, 26, rgba(GOLD, 1), 'right');
      if (kAll > 0.3) label(22, w.fifteen, W / 2, low, '#ffffff', 13, 'center', true);
      if (kAll > 0.95) label(23, w.water, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 11) {
      // 11: the sky crane lowering Curiosity (an artist's view).
      space(W, H);
      card('skyCrane', bx, by, bw, bh, 1, zoom);
      label(24, w.skyCrane, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(25, w.car, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 12) {
      // 12: Curiosity on the slopes of Mount Sharp.
      space(W, H);
      card('curiosity', bx, by, bw, bh, 1, 1.5 + 0.1 * smooth(from, from + 9, T), 0.42, 0.75);
      label(26, w.curiosity, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(27, w.climbing, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 13 || line === 14) {
      // 13: Perseverance; 14: the same picture, closing in on Ingenuity behind it.
      space(W, H);
      const z = line === 13 ? zoom : 1 + 1.2 * smooth(from, from + 3, T);
      const c = card('percy', bx, by, bw, bh, 1, z, 0, 0.3);
      if (line === 13) {
        label(28, w.percy, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 3.5) label(29, w.samples, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      } else {
        if (c && T > from + 3) { const [x, y] = c.at(0.062, 0.3); ring(x, y, 20 * dpr, GOLD, smooth(from + 3, from + 3.7, T), [5, 4]); }
        label(30, w.ingenuity, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 4) label(31, w.flight, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
    } else if (line === 15) {
      // 15: Zhurong beside its lander.
      space(W, H);
      card('zhurong', bx, by, bw, bh, 1, 1.25 + 0.06 * smooth(from, from + 9, T), 0.5, 0.6);
      label(32, w.zhurong, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(33, w.second, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else {
      // 16: Mars turning, orbiters going round, rovers at work, and no one yet.
      space(W, H);
      const R = Math.min(S * 0.26, bh * 0.36), cx = W / 2, cy = midY, lon0 = (T - from) * 8;
      const orbs = [[1.5, 0.35, 1.1, 0], [1.3, 0.6, 0.8, 2], [1.7, 0.25, 0.6, 4]];
      const at = orbs.map(([ox, oy, sp, ph]) => { const a = (T - from) * sp + ph; return [cx + Math.cos(a) * R * ox, cy + Math.sin(a) * R * oy, Math.sin(a) < 0 && Math.abs(Math.cos(a) * ox) < 1]; });
      for (const [x, y, back] of at) if (back) dot(x, y, 2.5 * dpr, rgba(CYAN, 0.9));
      mars(cx, cy, R, { lon0 });
      for (const [lat, lon] of [[-4.6, 137.4], [18.4, 77.5]]) { // (Curiosity and Perseverance, at work today.)
        const [x, y, z] = proj(lat, lon, 0, lon0);
        if (z > 0.1) dot(cx + x * R, cy - y * R, 2.4 * dpr, rgba(GOLD, 1));
      }
      for (const [x, y, back] of at) if (!back) dot(x, y, 2.5 * dpr, rgba(CYAN, 0.9));
      label(34, w.working, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(35, w.nobody, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
