// Where did the Sun's sibling stars go? (the user, 2026-12-08: "상식으로 만들어봐"; the captions
// checked three times by GPT, assets/codex/sunSiblings). The Sun is thought to have been born with
// other stars 4.6 billion years ago; the cluster came apart and the siblings spread through the
// galaxy; no sibling is confirmed yet. Real photos (credited in THIRD-PARTY.md): the Orion Nebula
// (NASA/ESA, public domain), the Pleiades (NASA, ESA, AURA/Caltech, public domain), the Allende
// meteorite (CC BY 2.0), Gaia's map of the Milky Way (ESA/Gaia/DPAC, CC BY-SA 3.0 IGO), M67 by
// GALEX (NASA, public domain), Sidney Hall's Hercules (public domain) and the Gaia spacecraft
// (ESA/ATG medialab, ESO/S. Brunier, CC BY 4.0). Drawn: the birth cloud, a heavy star nearby, the
// siblings spreading round the galaxy, matching starlight, paths traced back, a star map of
// Hercules and the candidates crossed out.
//   born:       born with others? Orion's cloud; the Pleiades; the Sun in its cluster.
//   spread:     the meteorite's traces; a heavy star nearby?; the cluster comes apart, 20 laps; Gaia's sky.
//   clues:      the same make-up; the same age and nearby paths; M67, not the home.
//   candidates: HD 162826 (2014), its motion makes it very unlikely (2016); HD 186302 (2018), its orbit does not fit (2020).
//   now:        none confirmed, Gaia's data; the small siblings may still shine.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  born: [0, 36],
  spread: [36, 72],
  clues: [72, 99],
  candidates: [99, 126],
  now: [126, 144],
};
export const END = 144;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [
  [0, 0],
  [8.27, 9],
  [16.5, 18],
  [24.08, 27],
  [30.58, 36],
  [38.52, 45],
  [48.33, 54],
  [57.37, 63],
  [66.58, 72],
  [75.01, 81],
  [83.26, 90],
  [92.86, 99],
  [103.24, 108],
  [111.74, 117],
  [122.83, 126],
  [132.92, 135],
  [143.36, END],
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
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], RED = [255, 120, 110];
// Hercules' keystone and its neighbours, Vega and HD 162826, as [right ascension in hours,
// declination in degrees]; drawn with east on the left, as the sky is seen.
const HER = { pi: [17.25, 36.8], eta: [16.71, 38.9], zeta: [16.69, 31.6], eps: [17.0, 30.9], iota: [17.66, 46.0], theta: [17.94, 37.25], vega: [18.62, 38.8], hd: [17.854, 40.07] };
const KEYSTONE = [['pi', 'eta'], ['eta', 'zeta'], ['zeta', 'eps'], ['eps', 'pi'], ['pi', 'theta'], ['theta', 'iota']];

export function createSunSiblingsStage(canvas, { maxDpr = 2 } = {}) {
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
  const SRC = { orion: 'orion', pleiades: 'pleiades', allende: 'allende', gaiaSky: 'gaiaSky', m67: 'm67', hercules: 'hercules', gaiaCraft: 'gaiaCraft' };
  for (const [name, file] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/sunSiblings/${file}.webp`;
  }

  let seed = 46;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);
  const armDots = Array.from({ length: 700 }, () => [rnd(), rnd(), rnd()]);
  // The birth cluster: offset from its middle (gaussian-ish), size, colour, twinkle phase.
  const cluster = Array.from({ length: 90 }, () => {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(-2 * Math.log(rnd() * 0.98 + 0.02)) * 0.35;
    return [Math.cos(a) * r, Math.sin(a) * r, 0.5 + rnd() * rnd() * 2.2, rnd(), rnd() * 6.28];
  });
  // Where each sibling ends up round the galaxy: angle ahead or behind the Sun, radius shift.
  const scatter = cluster.map(() => [(rnd() - 0.5) * Math.PI * 2, (rnd() - 0.5) * 0.35]);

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
    sun: '태양', alone: '혼자 태어났을까?', together: '46억 년 전, 다른 별들과 함께',
    orion: '오리온 성운 · 지금도 별이 태어나는 곳', groups: '별은 무리 지어 태어난다',
    pleiades: '플레이아데스 별무리', stillTogether: '함께 태어나 아직 모여 있는 별들',
    siblings: '형제 별들', manySiblings: '많은 형제 별과 함께 태어났을 것',
    allende: '아옌데 운석 · 1969년 멕시코에 떨어짐', traces: '태양계가 갓 태어날 무렵의 흔적',
    heavy: '가까운 무거운 별?', oneView: '그런 해석도 있다', crowded: '태양 둘레는 다른 별들로 붐볐다?',
    centre: '은하 중심', apart: '별무리는 시간이 지나며 풀어진다', laps: '태양은 은하를 약 20바퀴',
    gaiaSky: '가이아가 그린 우리 은하의 별들', where: '수천억 개 별 사이에서 어떻게 찾을까?',
    sunLight: '태양의 빛', sibLight: '형제 후보의 빛', makeup: '첫째 단서: 성분', alike: '원소 비율이 비슷할 수 있다',
    age: '나이', age46: '46억 살쯤', paths: '지나온 길', meet: '태양 곁에서 만나야 한다',
    m67: 'M67 별무리 · 나이와 성분이 비슷', notHome: '2012년 연구: 고향일 가능성 낮다',
    hercules: '헤라클레스자리', vega: '직녀성', hd1: 'HD 162826 · 약 110광년', hd1Year: '2014년 · 형제 후보로 발표',
    binoculars: '쌍안경으로 보이는 별', itsPath: '이 별이 지나온 길', sunPath: '태양이 지나온 길', noFit: '2016년 연구: 형제일 가능성 아주 낮다',
    cand1: 'HD 162826 · 2014년 · 헤라클레스자리', cand2: 'HD 186302 · 2018년 · 공작자리', fails1: '가능성 아주 낮음 · 2016년 연구', fails2: '조건에 맞지 않음 · 2020년 연구', both: '두 별 모두 형제로 보기 어렵다',
    gaiaCraft: '가이아 위성 · 2025년 관측을 마침', none: '확정된 형제: 아직 없음', search: '별 수십억 개의 자료로 계속 찾는다',
    bigGone: '무거운 형제 별은 먼저 죽었다', smallShine: '작은 형제 별은 지금도 어딘가에서?',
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
  // A glowing star: r its core radius, col its colour.
  function star(x, y, r, col, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)'); g.addColorStop(0.3, rgba(col, 0.9)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // A soft gas cloud round (cx, cy), R across.
  function cloud(cx, cy, R, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    for (const [dx, dy, s, c] of [[0, 0, 1, [120, 70, 140]], [-0.35, 0.15, 0.7, [170, 80, 110]], [0.4, -0.1, 0.65, [90, 80, 160]], [0.1, 0.35, 0.6, [150, 90, 120]]]) {
      const g = ctx.createRadialGradient(cx + dx * R, cy + dy * R, 0, cx + dx * R, cy + dy * R, R * s);
      g.addColorStop(0, rgba(c, 0.45)); g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + dx * R, cy + dy * R, R * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // The cluster round (cx, cy), R across; k how many of its stars are lit; the Sun in gold.
  function birth(cx, cy, R, T, k = 1, sunRing = 0) {
    cluster.forEach(([dx, dy, s, hue, ph], i) => {
      const show = Math.min(1, Math.max(0, k * cluster.length - i));
      if (show <= 0) return;
      const col = hue < 0.2 ? [170, 200, 255] : hue < 0.75 ? [255, 245, 230] : [255, 190, 140];
      star(cx + dx * R, cy + dy * R, s * dpr * (0.9 + 0.15 * Math.sin(T * 2 + ph)), col, show);
    });
    star(cx, cy, 3.2 * dpr, GOLD, 1);
    ring(cx, cy, 13 * dpr, GOLD, sunRing, [4, 3]);
  }
  // A spiral galaxy seen from above, R across.
  function galaxy(cx, cy, R, { a = 1, turn = 0, squash = 0.9 } = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.35);
    g.addColorStop(0, 'rgba(255, 235, 200, 0.95)'); g.addColorStop(1, 'rgba(255, 220, 170, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.35, R * 0.35 * squash, 0, 0, Math.PI * 2); ctx.fill();
    const d = Math.max(1, R / 40);
    for (const [u, v, s] of armDots) {
      const arm = v < 0.5 ? 0 : Math.PI, r = 0.12 + u * 0.88, ang = arm + r * 4.2 + turn + (s - 0.5) * 0.5;
      ctx.fillStyle = `rgba(${200 + 55 * s}, ${215 + 30 * s}, 255, ${0.2 + 0.35 * (1 - u)})`;
      ctx.fillRect(Math.cos(ang) * r * R, Math.sin(ang) * r * R * squash, d, d);
    }
    ctx.restore();
  }
  // A band of starlight with dark lines at the given places (0..1) across it.
  function lightBar(x, y, w, h, lines, k = 1) {
    ctx.save(); ctx.globalAlpha *= k;
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    [[0, '#6a3cff'], [0.18, '#3c7bff'], [0.36, '#35d0ff'], [0.52, '#5dff7a'], [0.68, '#fff04a'], [0.84, '#ff9a3c'], [1, '#ff3c3c']].forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    for (const [u, t] of lines) ctx.fillRect(x + u * w - t * dpr / 2, y, t * dpr, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = 1 * dpr; ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }
  function cross(x, y, r, a) {
    if (a <= 0) return;
    ctx.save(); ctx.strokeStyle = rgba(RED, a); ctx.lineWidth = 3 * dpr; ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'; ctx.shadowBlur = 4 * dpr;
    ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke();
    ctx.restore();
  }
  // Binoculars, w wide.
  function binoculars(x, y, w, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#d8dde8'; ctx.strokeStyle = '#d8dde8'; ctx.lineWidth = 2 * dpr;
    const r = w * 0.2;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * w * 0.27, y, r, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x + s * w * 0.27 - r * 0.7, y - r * 2.1, r * 1.4, r * 1.6); }
    ctx.fillRect(x - w * 0.1, y - r * 1.4, w * 0.2, r * 0.8);
    ctx.fillStyle = '#20263a';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * w * 0.27, y, r * 0.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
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
    // (A short dip to black between lines; 4 stays on 1's cloud, 13 on 12's map, 14 on 13's.)
    for (let n = 2; n <= 16; n++) { if (n === 4 || n === 13 || n === 14) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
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
      // 1: the Sun alone, then the cloud and its other stars light up round it.
      const cx = W / 2, cy = midY, R = Math.min(W * 0.4, bh * 0.45), k = smooth(from + 3, from + 7, T);
      cloud(cx, cy, R * 1.1, k);
      birth(cx, cy, R, T, k, 1 - k);
      label(1, w.sun, cx, cy + 24 * dpr, rgba(GOLD, 1), 12);
      label(2, w.alone, W / 2, low, '#ffffff', 14, 'center', true);
      if (T > from + 4.5) label(3, w.together, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 2) {
      // 2: the Orion Nebula, where stars are being born now.
      photo(art.orion, T, from, { fx: 0.5, fy: 0.45, py: 0.4, z0: 1.05, z1: 1.15 });
      label(4, w.orion, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(5, w.groups, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 3) {
      // 3: the Pleiades, born together and still together.
      photo(art.pleiades, T, from, { fx: 0.5, fy: 0.45, py: 0.4, z0: 1.05, z1: 1.15 });
      label(6, w.pleiades, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(7, w.stillTogether, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: the Sun in its own cluster, ringed, its siblings round it.
      const cx = W / 2, cy = midY, R = Math.min(W * 0.4, bh * 0.45), k = smooth(from - 0.5, from + 1, T);
      cloud(cx, cy, R * 1.1, k);
      birth(cx, cy, R, T, 1, smooth(from + 1, from + 2, T));
      label(8, w.sun, cx, cy + 24 * dpr, rgba(GOLD, 1), 12);
      if (T > from + 2.5) label(9, w.siblings, cx + R * 0.55, cy - R * 0.62, '#ffffff', 12);
      label(10, w.manySiblings, W / 2, low, '#ffffff', 13, 'center', true);
    } else if (line === 5) {
      // 5: the Allende meteorite.
      card(art.allende, bx, by, bw, bh, 1, zoom);
      label(11, w.allende, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(12, w.traces, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 6) {
      // 6: a heavy blue star near the young Sun, flaring; one way to read the traces.
      const cx = W * 0.4, cy = midY + bh * 0.05, R = Math.min(W * 0.32, bh * 0.38);
      cloud(cx, cy, R * 1.1, 0.8);
      birth(cx, cy, R, T, 1, 0.8);
      const hx = W * 0.78, hy = by + bh * 0.25, f = smooth(from + 2, from + 3, T) * (1 - 0.6 * smooth(from + 4, from + 7, T));
      star(hx, hy, 6 * dpr, [150, 190, 255], 1);
      if (f > 0) { ring(hx, hy, (10 + 60 * smooth(from + 2, from + 5, T)) * dpr, [180, 210, 255], f * 0.8); star(hx, hy, 14 * dpr * f, [200, 220, 255], f); }
      label(13, w.heavy, Math.min(hx, W - 70 * dpr), hy + 30 * dpr, rgba(CYAN, 1), 12);
      label(14, w.sun, cx, cy + 24 * dpr, rgba(GOLD, 1), 12);
      label(15, w.oneView, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(16, w.crowded, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 7) {
      // 7: the galaxy from above; the cluster spreads along the Sun's path as it laps round.
      const cx = W / 2, cy = midY, R = Math.min(W * 0.45, bh * 0.48), orb = R * 0.62;
      const k = smooth(from + 1, from + 8, T), sunA = -Math.PI / 2 + k * Math.PI * 2 * 1.5;
      galaxy(cx, cy, R, { turn: k * 0.6, squash: 0.9 });
      ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.35); ctx.lineWidth = 1.2 * dpr; ctx.setLineDash([3 * dpr, 4 * dpr]);
      ctx.beginPath(); ctx.ellipse(cx, cy, orb, orb * 0.9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      scatter.forEach(([da, dr], i) => {
        const a = sunA + da * k + cluster[i][0] * 0.06 * (1 - k), r = orb * (1 + dr * k + cluster[i][1] * 0.06 * (1 - k));
        star(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, cluster[i][2] * 0.6 * dpr, [255, 240, 220], 0.9);
      });
      const sx = cx + Math.cos(sunA) * orb, sy = cy + Math.sin(sunA) * orb * 0.9;
      star(sx, sy, 3 * dpr, GOLD, 1);
      label(17, w.sun, sx, sy + 18 * dpr, rgba(GOLD, 1), 12);
      if (Math.abs(sy + 18 * dpr - (cy + 16 * dpr)) > 22 * dpr || Math.abs(sx - cx) > 110 * dpr) label(18, w.centre, cx, cy + 16 * dpr, 'rgba(255, 255, 255, 0.75)', 11);
      label(19, w.apart, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(20, w.laps, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 8) {
      // 8: Gaia's map of the Milky Way's stars.
      card(art.gaiaSky, bx, by, bw, bh, 1, zoom);
      label(21, w.gaiaSky, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(22, w.where, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 9) {
      // 9: the Sun's light and a candidate's, their dark lines in the same places.
      const x = W * 0.1, bw2 = W * 0.8, h = Math.min(34 * dpr, bh * 0.12), y1 = by + bh * 0.25, y2 = by + bh * 0.62;
      const lines = [[0.12, 2], [0.2, 1.5], [0.33, 3], [0.41, 1.5], [0.58, 2.5], [0.63, 1.5], [0.77, 2], [0.9, 3]];
      lightBar(x, y1, bw2, h, lines, smooth(from + 0.3, from + 1, T));
      lightBar(x, y2, bw2, h, lines.map(([u, t], i) => [u + (i % 3 === 1 ? 0.004 : 0), t]), smooth(from + 2, from + 2.7, T));
      label(23, w.sunLight, x, y1 - 14 * dpr, rgba(GOLD, 1), 12, 'left');
      if (T > from + 2) label(24, w.sibLight, x, y2 - 14 * dpr, rgba(CYAN, 1), 12, 'left');
      if (T > from + 3.5) {
        ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'; ctx.lineWidth = 1 * dpr; ctx.setLineDash([3 * dpr, 3 * dpr]);
        for (const [u] of lines) { ctx.beginPath(); ctx.moveTo(x + u * bw2, y1 + h); ctx.lineTo(x + u * bw2, y2); ctx.stroke(); }
        ctx.restore();
      }
      label(25, w.makeup, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4.5) label(26, w.alike, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 10) {
      // 10: the age first, then paths traced back to meet near the Sun.
      const kB = swap(3.5);
      if (kB < 1) {
        ctx.globalAlpha = base * (1 - kB);
        star(W / 2, midY - bh * 0.08, 10 * dpr, GOLD, 1);
        label(27, w.age, W / 2, midY + bh * 0.12, '#ffffff', 13);
        label(28, w.age46, W / 2, midY + bh * 0.12 + 24 * dpr, rgba(GOLD, 1), 16);
      }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const mx = W / 2, my = by + bh * 0.3, k = smooth(from + 4, from + 7.5, T);
        const ends = [[0.12, 0.92], [0.88, 0.88], [0.3, 0.98], [0.75, 0.6], [0.1, 0.55]];
        ctx.save(); ctx.strokeStyle = rgba(CYAN, 0.85); ctx.lineWidth = 1.8 * dpr; ctx.setLineDash([5 * dpr, 4 * dpr]);
        for (const [u, v] of ends) {
          const sx = bx + u * bw, sy = by + v * bh, ex = sx + (mx - sx) * k, ey = sy + (my - sy) * k;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + mx) / 2, sy, ex, ey); ctx.stroke();
          star(sx, sy, 2 * dpr, [255, 240, 220], 1);
        }
        ctx.restore();
        star(mx, my, 3 * dpr, GOLD, 1);
        ring(mx, my, 16 * dpr, GOLD, smooth(from + 7, from + 7.6, T), [4, 3]);
        label(29, w.paths, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 6) label(30, w.meet, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
      ctx.globalAlpha = base;
    } else if (line === 11) {
      // 11: M67, once taken for the Sun's home.
      const c = card(art.m67, bx, by, bw, bh, 1, zoom);
      if (c) cross(c.x + c.w * 0.85, c.y + c.h * 0.15, 14 * dpr, smooth(from + 5, from + 5.6, T));
      label(31, w.m67, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(32, w.notHome, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 12) {
      // 12: Sidney Hall's Hercules, then the stars of Hercules with HD 162826 ringed.
      const kB = swap(3);
      if (kB < 1) { ctx.globalAlpha = base * (1 - kB); card(art.hercules, bx, by, bw, bh, 1, zoom); label(33, w.hercules, W / 2, low, '#ffffff', 13, 'center', true); }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const ra0 = 16.45, ra1 = 18.85, de0 = 29, de1 = 48;
        const sc = Math.min(bw / ((ra1 - ra0) * 15 * Math.cos(0.68)), bh / (de1 - de0));
        const cxm = bx + bw / 2, cym = by + bh / 2;
        const P = ([ra, de]) => [cxm - ((ra - (ra0 + ra1) / 2) * 15 * Math.cos(0.68)) * sc, cym - (de - (de0 + de1) / 2) * sc];
        ctx.save(); ctx.strokeStyle = 'rgba(160, 190, 255, 0.45)'; ctx.lineWidth = 1.4 * dpr;
        for (const [a, b] of KEYSTONE) { const [x0, y0] = P(HER[a]), [x1, y1] = P(HER[b]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
        ctx.restore();
        for (const k of ['pi', 'eta', 'zeta', 'eps', 'iota', 'theta']) { const [x, y] = P(HER[k]); star(x, y, 2.2 * dpr, [230, 235, 255], 1); }
        const [vx, vy] = P(HER.vega); star(vx, vy, 4 * dpr, [200, 220, 255], 1);
        const [hx, hy] = P(HER.hd); star(hx, hy, 1.4 * dpr, [255, 235, 200], 1);
        ring(hx, hy, 14 * dpr, GOLD, smooth(from + 4, from + 4.6, T), [4, 3]);
        label(34, w.hercules, P(HER.zeta)[0], P(HER.zeta)[1] + 18 * dpr, 'rgba(200, 215, 255, 0.9)', 12);
        label(35, w.vega, vx, vy + 18 * dpr, 'rgba(200, 215, 255, 0.9)', 12);
        if (T > from + 4.5) label(36, w.hd1, hx, hy - 26 * dpr, rgba(GOLD, 1), 12);
        label(37, w.hd1Year, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 6) { label(38, w.binoculars, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true); binoculars(hx + 34 * dpr, hy + 22 * dpr, 30 * dpr, smooth(from + 6, from + 6.6, T)); }
      }
      ctx.globalAlpha = base;
    } else if (line === 13) {
      // 13: the Sun's path and the candidate's traced back: they do not come together.
      const k = smooth(from + 0.5, from + 5, T), x0 = W * 0.85, x1 = W * 0.12;
      const sunY = (u) => midY - bh * 0.1 + Math.sin(u * 3) * bh * 0.08, hdY = (u) => midY + bh * 0.02 - u * bh * 0.32 + Math.sin(u * 2.4 + 1) * bh * 0.05;
      const trace = (fy, col) => {
        ctx.save(); ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 4 * dpr]); ctx.beginPath();
        for (let i = 0; i <= 60 * k; i++) { const u = i / 60, x = x0 + (x1 - x0) * u, y = fy(u); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke(); ctx.restore();
      };
      trace(sunY, GOLD);
      trace(hdY, CYAN);
      star(x0, sunY(0), 3 * dpr, GOLD, 1);
      star(x0, hdY(0), 2.2 * dpr, [255, 235, 200], 1);
      label(39, w.sunPath, x0, sunY(0) - 18 * dpr, rgba(GOLD, 1), 12, 'right');
      label(40, w.itsPath, x0, hdY(0) + 18 * dpr, rgba(CYAN, 1), 12, 'right');
      if (k > 0.95) cross((x1 + W * 0.3) / 2, (sunY(0.85) + hdY(0.85)) / 2, 12 * dpr, smooth(from + 5, from + 5.6, T));
      label(41, w.noFit, W / 2, low, '#ffffff', 13, 'center', true);
    } else if (line === 14) {
      // 14: the two candidates, one under the other, crossed out: HD 162826 by a 2016 study, HD 186302 by a 2020 one.
      const rows = [[w.cand1, 0.5], [w.cand2, 1.5]], y0 = by + bh * 0.28, gap = Math.min(bh * 0.32, 70 * dpr);
      rows.forEach(([name, at], i) => {
        const y = y0 + i * gap, kf = smooth(from + 3 + i * 0.6, from + 3.6 + i * 0.6, T);
        label(42 + i * 2, name, W / 2, y, i ? rgba(CYAN, 1) : '#ffffff', 13);
        if (smooth(from + at, from + at + 0.5, T) > 0 && kf > 0) {
          ctx.save(); ctx.strokeStyle = rgba(RED, kf * 0.75); ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(W * 0.12, y); ctx.lineTo(W * 0.12 + W * 0.76 * kf, y); ctx.stroke(); ctx.restore();
          label(43 + i * 2, i ? w.fails2 : w.fails1, W / 2, y + 22 * dpr, rgba(RED, 1), 12);
        }
      });
      label(46, w.both, W / 2, low, '#ffffff', 13, 'center', true);
    } else if (line === 15) {
      // 15: the Gaia spacecraft.
      photo(art.gaiaCraft, T, from, { fx: 0.62, fy: 0.62, py: 0.4, z0: 1.05, z1: 1.15 });
      label(47, w.gaiaCraft, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 2.5) label(48, w.none, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      if (T > from + 5) label(49, w.search, W / 2, low + step * 2, '#ffffff', 13, 'center', true);
    } else {
      // 16: the galaxy with the siblings scattered round it; the big ones go out, the small shine on.
      const cx = W / 2, cy = midY, R = Math.min(W * 0.45, bh * 0.48), orb = R * 0.62, kd = smooth(from + 1.5, from + 4, T);
      galaxy(cx, cy, R, { turn: 0.9 + (T - from) * 0.03, squash: 0.9 });
      scatter.forEach(([da, dr], i) => {
        const big = cluster[i][3] < 0.2 || cluster[i][2] > 1.9, a = -Math.PI / 2 + Math.PI * 3 + da, r = orb * (1 + dr);
        const alpha = big ? 1 - kd : 0.55 + 0.45 * Math.sin(T * 2.5 + cluster[i][4]);
        star(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, (big ? 1.3 : 1.1) * Math.max(0.9, cluster[i][2]) * dpr, big ? [170, 200, 255] : [255, 225, 170], alpha);
      });
      label(50, w.bigGone, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(51, w.smallShine, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
