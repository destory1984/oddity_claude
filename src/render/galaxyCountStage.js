// How many galaxies are there? (the user, 2026-12-08: "은하 몇 개일까도 만들어"; the captions
// checked three times by GPT, assets/codex/galaxyCount). A hundred years ago many astronomers took
// our galaxy for the whole universe; now there are at least hundreds of billions. Real photos
// (credited in THIRD-PARTY.md): the Milky Way's band (ESO/S. Brunier, CC BY 4.0), Andromeda
// (NASA/JPL-Caltech), Edwin Hubble (Johan Hagemeyer, public domain), Hubble's 1923 plate with
// "VAR!" (Carnegie Observatories via NASA/ESA, CC BY 4.0), the Hubble Deep Field (NASA), Webb's
// First Deep Field (NASA, ESA, CSA, STScI) and a Webb picture of the month (ESA/Webb, CC BY 4.0).
// Drawn: one galaxy or many, inside or outside, the 1920 debate as two figures (no free
// portraits), a pulsing star and its clock, the distance to Andromeda, the count of estimates
// (1 → 1억 → 1,000억 → 2조) and a little patch of sky spread over the whole.
//   once:    the Milky Way, thought the whole; one galaxy or many?
//   clouds:  spiral clouds, Andromeda; inside or outside; Shapley and Curtis, 1920.
//   hubble:  1923, the star that changes; its beat gives its brightness; far outside; countless.
//   count:   1934 1억; 1980 1,000억; 1995 the Deep Field; 2016 2조; Webb from 2022.
//   now:     the count depends on how faint and how a patch is spread; at least hundreds of billions.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  once: [0, 18],
  clouds: [18, 45],
  hubble: [45, 81],
  count: [81, 126],
  now: [126, 144],
};
export const END = 144;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [
  [0, 0],
  [10.08, 9],
  [19.37, 18],
  [27.77, 27],
  [37.15, 36],
  [47.54, 45],
  [56.64, 54],
  [65.15, 63],
  [74.47, 72],
  [81.44, 81],
  [89.99, 90],
  [99.22, 99],
  [110.47, 108],
  [119.25, 117],
  [128.75, 126],
  [138.19, 135],
  [150.1, END],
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
const GOLD = [255, 210, 120], CYAN = [140, 230, 255];
// The estimates on the count's line: year, how it is written, in which line it arrives.
// [year, WORDS key of the tick (its big count is the key + 'Big'), line it arrives on]
const MARKS = [[1920, 'n1', 1], [1934, 'n1e8', 10], [1980, 'n1e11', 11], [2016, 'n2e12', 13]];

export function createGalaxyCountStage(canvas, { maxDpr = 2 } = {}) {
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
  const SRC = { milky: 'milkyway', andromeda: 'andromeda', hubble: 'hubblePortrait', plate: 'varPlate', hdf: 'hdf', webbDeep: 'webbDeep', webbLens: 'webbLens' };
  for (const [name, file] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/galaxyCount/${file}.webp`;
  }

  let seed = 89;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);
  const armDots = Array.from({ length: 700 }, () => [rnd(), rnd(), rnd()]);
  // Far galaxies scattered about: x, y, size, tilt, hue.
  const field = Array.from({ length: 160 }, () => [rnd(), rnd(), 0.4 + rnd() * rnd() * 1.6, rnd() * Math.PI, rnd()]);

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
    n1: '1', n1e8: '1억', n1e11: '1,000억', n2e12: '2조',
    n1Big: '1개', n1e8Big: '1억 개', n1e11Big: '1,000억 개', n2e12Big: '2조 개',
    milky: '은하수 · 우리 은하를 안에서 본 모습', whole: '100년 전: 이것이 우주의 전부?',
    onlyOne: '우리 은하 하나뿐?', others: '다른 은하도 있을까?', debate: '천문학자들의 다툼',
    andromeda: '안드로메다', clouds: '소용돌이 모양의 흐릿한 구름',
    ourGalaxy: '우리 은하', inside: '안에?', outside: '훨씬 먼 바깥에?', where: '이 구름은 어디에 있을까?',
    shapley: '섀플리', curtis: '커티스', saysIn: '우리 은하 안', saysOut: '다른 은하', year1920: '1920년 · 공개 토론', noAnswer: '결론은 나지 않았다',
    hubble: '에드윈 허블', plate: '1923년 허블의 사진판 · "VAR!"', varStar: '밝기가 규칙적으로 바뀌는 별',
    period: '바뀌는 주기', trueBright: '주기로 진짜 밝기를 안다', distance: '그래서 거리를 잴 수 있다',
    farOut: '우리 은하보다 훨씬 멀다', another: '바깥에 있는 또 하나의 은하',
    oneOfMany: '우리 은하는 그중 하나', countless: '셀 수 없이 많은 은하',
    y1934: '1934년 · 망원경이 닿는 우주', y1980: '1980년 무렵 · 망원경이 좋아질수록',
    hdf: '허블 딥 필드 · 1995년 · 열흘 동안', hdfCount: '은하 약 3,000개',
    y2016: '2016년 · 너무 흐린 작은 은하까지 셈한 어림',
    webb: '제임스 웹의 첫 딥 필드 · 2022년 7월', fainter: '더 멀고 더 흐린 은하들',
    patch: '좁은 하늘 한 점', spread: '온 하늘로 넓혀 셈한다', depends: '어디까지 세느냐에 따라 다르다',
    then: '100년 전: 하나뿐인가?', now: '지금: 적어도 수천억 개',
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
  function card(im, bx, by, bw, bh, k = 1, zoom = 1, fx = 0.5, fy = 0.5) {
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
  function text(str, x, y, size, col = 'rgba(255, 255, 255, 0.75)', align = 'center') {
    ctx.save(); ctx.fillStyle = col; ctx.font = `700 ${size * dpr}px system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'; ctx.shadowBlur = 6 * dpr;
    ctx.fillText(str, x, y); ctx.restore();
  }
  // A spiral galaxy, R across, tilted (squash 1 face-on → small edge-on).
  function galaxy(cx, cy, R, { a = 1, turn = 0, squash = 0.9, tilt = 0 } = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.rotate(tilt);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.35);
    g.addColorStop(0, 'rgba(255, 235, 200, 0.95)'); g.addColorStop(1, 'rgba(255, 220, 170, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.35, R * 0.35 * Math.max(0.3, squash), 0, 0, Math.PI * 2); ctx.fill();
    const d = Math.max(1, R / 40);
    for (const [u, v, s] of armDots) {
      const arm = v < 0.5 ? 0 : Math.PI, r = 0.12 + u * 0.88, ang = arm + r * 4.2 + turn + (s - 0.5) * 0.5;
      ctx.fillStyle = `rgba(${200 + 55 * s}, ${215 + 30 * s}, 255, ${0.25 + 0.45 * (1 - u)})`;
      ctx.fillRect(Math.cos(ang) * r * R, Math.sin(ang) * r * R * squash, d, d);
    }
    ctx.restore();
  }
  // A far galaxy as a small glowing smudge.
  function blob(x, y, r, tilt, hue, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(1, 0.55);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    const c = hue < 0.5 ? [255, 225, 170] : [190, 210, 255];
    g.addColorStop(0, rgba(c, 0.95)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // A plain figure from behind a lectern: head, shoulders, lectern.
  function speaker(x, y, s, face) {
    ctx.save();
    ctx.fillStyle = '#c9cfdb';
    ctx.beginPath(); ctx.arc(x, y - s * 1.05, s * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - s * 0.5, y); ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.7, x, y - s * 0.72); ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.7, x + s * 0.5, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - s * 0.45 + face * s * 0.25, y - s * 0.35, s * 0.9, s * 0.75);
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
    // (A short dip to black between lines; 11 stays on 10's count.)
    for (let n = 2; n <= 16; n++) { if (n === 11) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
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
    const swap = (at) => smooth(from + at, from + at + 0.8, T);
    space(W, H);

    if (line === 1) {
      // 1: the Milky Way's band across the sky.
      photo(art.milky, T, from, { fx: 0.5, fy: 0.5, py: 0.45, z0: 1.05, z1: 1.15 });
      label(1, w.milky, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(2, w.whole, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 2) {
      // 2: one galaxy alone, or many?
      const R = Math.min(W * 0.17, bh * 0.3), lx = W * 0.27, rx = W * 0.73, cy = midY - bh * 0.05;
      galaxy(lx, cy, R, { turn: (T - from) * 0.05, a: smooth(from + 0.3, from + 1.2, T) });
      const kr = smooth(from + 2.5, from + 3.5, T);
      galaxy(rx, cy, R * 0.55, { turn: (T - from) * 0.05, a: kr });
      field.slice(0, 18).forEach(([u, v, s, tl, hue]) => blob(rx + (u - 0.5) * R * 2.4, cy + (v - 0.5) * R * 2.2, s * 3 * dpr, tl, hue, kr));
      text('?', W / 2, cy, 28, rgba(GOLD, 0.9));
      label(3, w.onlyOne, lx, cy + R * 1.25, '#ffffff', 12);
      if (kr > 0.3) label(4, w.others, rx, cy + R * 1.25, rgba(CYAN, 1), 12);
      if (T > from + 4.5) label(5, w.debate, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 3) {
      // 3: Andromeda, one of the spiral clouds.
      card(art.andromeda, bx, by, bw, bh, 1, 1.3 + 0.08 * smooth(from, from + 9, T), 0.42, 0.5);
      label(6, w.andromeda, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3) label(7, w.clouds, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: inside our galaxy, or far outside? The cloud tried in both places.
      const gx = W * 0.3, gy = midY, R = Math.min(W * 0.22, bh * 0.4);
      galaxy(gx, gy, R, { squash: 0.28, turn: 0.5 });
      const inX = gx + R * 0.45, inY = gy - R * 0.05, outX = W * 0.86, outY = gy - bh * 0.22;
      const which = Math.floor((T - from) / 1.5) % 2;
      ring(inX, inY, 12 * dpr, CYAN, 0.8, [4, 4]);
      ring(outX, outY, 12 * dpr, GOLD, 0.8, [4, 4]);
      blob(which ? outX : inX, which ? outY : inY, 11 * dpr, 0.6, 0.8, smooth(from + 0.5, from + 1, T));
      label(8, w.ourGalaxy, gx, gy + R * 0.5, '#ffffff', 12);
      label(9, w.inside, inX, inY - 26 * dpr, rgba(CYAN, 1), 12);
      label(10, w.outside, Math.min(outX, W - 50 * dpr), outY - 26 * dpr, rgba(GOLD, 1), 12);
      if (T > from + 3) label(11, w.where, W / 2, low, '#ffffff', 14, 'center', true);
    } else if (line === 5) {
      // 5: 1920: Shapley and Curtis, each at a lectern, saying their side.
      const y = by + bh * 0.78, s = Math.min(W * 0.16, bh * 0.36), lx = W * 0.27, rx = W * 0.73;
      speaker(lx, y, s, 1);
      speaker(rx, y, s, -1);
      label(12, w.shapley, lx, y + s * 0.4 + 14 * dpr, '#ffffff', 13);
      label(13, w.curtis, rx, y + s * 0.4 + 14 * dpr, '#ffffff', 13);
      if (T > from + 1.5) label(14, w.saysIn, lx, y - s * 1.75, rgba(CYAN, 1), 12, 'center', true);
      if (T > from + 3) label(15, w.saysOut, rx, y - s * 1.75, rgba(GOLD, 1), 12, 'center', true);
      label(16, w.year1920, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(17, w.noAnswer, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 6) {
      // 6: Edwin Hubble; then his 1923 plate of Andromeda with "VAR!".
      const kB = swap(3);
      if (kB < 1) { ctx.globalAlpha = base * (1 - kB); card(art.hubble, bx, by, bw, bh, 1, zoom); }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const c = card(art.plate, bx, by, bw, bh, 1, zoom, 0.79, 0.17);
        if (c && T > from + 4.5) { const [x, y] = c.at(0.79, 0.17); ring(x, y, Math.min(c.w * 0.14, 30 * dpr), GOLD, smooth(from + 4.5, from + 5.2, T), [5, 4]); }
      }
      ctx.globalAlpha = base;
      label(18, kB < 0.5 ? w.hubble : w.plate, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(19, w.varStar, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 7) {
      // 7: a star swelling and fading on a beat; its brightness drawn; the beat gives its true
      // brightness, which gives its distance.
      const sx = W / 2, sy = by + bh * 0.25, ph = ((T - from) / 1.6) % 1, k = 0.55 + 0.45 * Math.max(0, Math.sin(ph * Math.PI * 2) * 0.5 + 0.5 - ph * 0.3);
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 26 * dpr * k);
      g.addColorStop(0, 'rgba(255, 240, 210, 1)'); g.addColorStop(0.4, `rgba(255, 210, 140, ${0.6 * k})`); g.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 26 * dpr * k, 0, Math.PI * 2); ctx.fill();
      const gx = W * 0.1, gw = W * 0.8, gy = by + bh * 0.85, gh = bh * 0.3, kc = smooth(from + 0.5, from + 5, T);
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2 * dpr; ctx.beginPath();
      for (let i = 0; i <= 160 * kc; i++) {
        const u = i / 160, p = (u * 4) % 1, v = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
        const y = gy - gh * (0.15 + 0.8 * v);
        i ? ctx.lineTo(gx + gw * u, y) : ctx.moveTo(gx + gw * u, y);
      }
      ctx.stroke();
      if (kc > 0.3) {
        ctx.strokeStyle = rgba(CYAN, 0.9); ctx.lineWidth = 1.5 * dpr;
        const a = gx + gw * 0.05, b = gx + gw * 0.3;
        ctx.beginPath(); ctx.moveTo(a, gy + 8 * dpr); ctx.lineTo(b, gy + 8 * dpr); ctx.moveTo(a, gy + 4 * dpr); ctx.lineTo(a, gy + 12 * dpr); ctx.moveTo(b, gy + 4 * dpr); ctx.lineTo(b, gy + 12 * dpr); ctx.stroke();
        label(20, w.period, (a + b) / 2 + gw * 0.3, gy + 9 * dpr, rgba(CYAN, 1), 12, 'left');
      }
      ctx.restore();
      label(21, w.trueBright, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(22, w.distance, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 8) {
      // 8: our galaxy small on the left, Andromeda far off on the right, a long arrow between.
      const y = midY, gx = W * 0.14, R = W * 0.09, ax = W * 0.86, k = smooth(from + 1, from + 4, T);
      galaxy(gx, y, R, { squash: 0.35, turn: 0.3 });
      galaxy(ax, y, R * 0.9, { squash: 0.4, turn: 1.2, tilt: -0.6, a: smooth(from + 3.5, from + 4.3, T) });
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 5 * dpr]);
      const x0 = gx + R * 1.2, x1 = x0 + (ax - R * 1.2 - x0) * k;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore();
      label(23, w.ourGalaxy, gx, y + R * 0.9, '#ffffff', 12);
      if (k > 0.9) label(24, w.andromeda, ax, y + R * 0.9, rgba(GOLD, 1), 12);
      if (k > 0.9) label(25, w.farOut, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5.5) label(26, w.another, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 9) {
      // 9: our galaxy shrinking as more and more appear round it.
      const k = smooth(from + 0.5, from + 7, T), R = Math.min(W * 0.3, bh * 0.45) * (1 - 0.8 * k), cx = W / 2, cy = midY;
      const n = Math.floor(field.length * k);
      ctx.save(); ctx.beginPath(); ctx.rect(0, by - 10 * dpr, W, bh + 20 * dpr); ctx.clip();
      for (let i = 0; i < n; i++) { const [u, v, s, tl, hue] = field[i]; blob(u * W, by + v * bh, s * 3.5 * dpr * (1 - 0.4 * k), tl, hue, Math.min(1, (k * field.length - i) / 10)); }
      ctx.restore();
      galaxy(cx, cy, R, { turn: (T - from) * 0.05 });
      if (k > 0.5) ring(cx, cy, R * 1.3 + 6 * dpr, GOLD, 0.8, [4, 4]);
      label(27, w.oneOfMany, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(28, w.countless, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 10 || line === 11 || line === 13) {
      // 10, 11, 13: the count: a line of years with each estimate, the newest written large.
      const x0 = W * 0.08, x1 = W * 0.92, y = by + bh * 0.85, X = (yr) => x0 + ((yr - 1915) / (2025 - 1915)) * (x1 - x0);
      ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore();
      for (const yr of [1920, 1960, 2000]) text(String(yr), X(yr), y + 16 * dpr, 10, 'rgba(255, 255, 255, 0.6)');
      let shown = MARKS[0];
      MARKS.forEach((m, i) => {
        const [yr, s, at] = m, arrive = at === line ? from + 1 : L[at] + 1;
        if (at > line || T < arrive) return;
        shown = m;
        const k = smooth(arrive, arrive + 0.6, T);
        ctx.fillStyle = rgba(GOLD, k); ctx.beginPath(); ctx.arc(X(yr), y, 4 * dpr, 0, Math.PI * 2); ctx.fill();
        text(w[s], X(yr), y - (i % 2 ? 30 : 16) * dpr, 11, rgba(GOLD, k));
      });
      text(w[shown[1] + 'Big'], W / 2, by + bh * 0.35, 44, rgba(GOLD, 1));
      if (line === 10) label(29, w.y1934, W / 2, low, '#ffffff', 13, 'center', true);
      else if (line === 11) label(30, w.y1980, W / 2, low, '#ffffff', 13, 'center', true);
      else label(31, w.y2016, W / 2, low, '#ffffff', 13, 'center', true);
    } else if (line === 12) {
      // 12: the Hubble Deep Field.
      card(art.hdf, bx, by, bw, bh, 1, zoom);
      label(32, w.hdf, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(33, w.hdfCount, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 14) {
      // 14: Webb's First Deep Field.
      card(art.webbDeep, bx, by, bw, bh, 1, zoom);
      label(34, w.webb, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(35, w.fainter, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 15) {
      // 15: one little patch counted, then laid out over the whole sky.
      const cols = 9, rows = 5, cw = (W * 0.9) / cols, ch = Math.min(cw, bh / rows), gx = W * 0.05, gy = midY - (rows * ch) / 2;
      const k = smooth(from + 2.5, from + 6.5, T);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c, mid = r === 2 && c === 4;
        const show = mid ? smooth(from + 0.3, from + 1, T) : smooth(from + 2.5 + (i / (rows * cols)) * 4, from + 2.8 + (i / (rows * cols)) * 4, T);
        if (show <= 0) continue;
        const x = gx + c * cw, y = gy + r * ch;
        ctx.save(); ctx.globalAlpha *= show;
        if (art.hdf) ctx.drawImage(art.hdf, x + 1 * dpr, y + 1 * dpr, cw - 2 * dpr, ch - 2 * dpr);
        ctx.strokeStyle = mid ? rgba(GOLD, 1) : 'rgba(255, 255, 255, 0.25)'; ctx.lineWidth = (mid ? 2 : 1) * dpr; ctx.strokeRect(x + 1 * dpr, y + 1 * dpr, cw - 2 * dpr, ch - 2 * dpr);
        ctx.restore();
      }
      label(36, k > 0.2 ? w.spread : w.patch, W / 2, low, k > 0.2 ? '#ffffff' : rgba(GOLD, 1), 13, 'center', true);
      if (T > from + 6) label(37, w.depends, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else {
      // 16: then one? now at least hundreds of billions (Webb's lensed field behind).
      photo(art.webbLens, T, from, { fx: 0.45, fy: 0.45, py: 0.4, z0: 1.05, z1: 1.15, dim: 0.25 });
      label(38, w.then, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3) label(39, w.now, W / 2, low + step, rgba(GOLD, 1), 16, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
