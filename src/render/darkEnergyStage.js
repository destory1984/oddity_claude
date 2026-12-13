// Why is the universe growing faster and faster? (the user, 2026-12-13: "암흑 에너지에 대해서 우주상식
// 만들어볼까", then "1번 물음에 2번 반전으로 해", "가 제목으로 만들어"; the captions checked twice by GPT and
// Gemini, assets/codex/darkEnergy). Gravity should slow the growth; in 1998 two teams measuring far
// supernovae found it speeding up (the 2011 Nobel prize); the unknown cause is called dark energy,
// about 70% of everything. If it keeps pushing, far galaxies fade from the sky, and an astronomer
// in our merged galaxy hundreds of billions of years from now would see no other galaxy.
// Real photos (credited in THIRD-PARTY.md): the Hubble Ultra Deep Field (shared with expansion),
// SN 1994D in NGC 4526 (NASA/ESA, The Hubble Key Project Team and The High-Z Supernova Search
// Team, CC BY 4.0), DESI on the Mayall telescope (KPNO/NOIRLab/NSF/AURA/P. Marenfeld, CC BY 4.0);
// the Andromeda merger night skies (NASA/ESA/Z. Levay and R. van der Marel/T. Hallas/A. Mellinger
// illustrations, public domain).
//   expected: the question; a ball thrown up slows, galaxies pull on each other; two teams, 1990s.
//   measured: supernovae as yardsticks; old light; dimmer than expected; faster, not slower; Nobel.
//   unknown:  dark energy, ~70 / 25 / 5%; it may be changing (DESI).
//   future:   far galaxies fade out; the Milky Way and Andromeda merge; one galaxy in the sky.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  expected: [0, 27],
  measured: [27, 72],
  unknown: [72, 99],
  future: [99, 144],
};
export const END = 144;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [
  [0, 0],
  [9, 9],
  [19, 18],
  [28, 27],
  [37.94, 36],
  [48.48, 45],
  [58, 54],
  [85, 81],
  [97.77, 90],
  [108.2, 99],
  [117.2, 108],
  [128.8, 117],
  [138.35, 126],
  [148.08, 135],
  [163.08, END],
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
// Dark energy, dark matter and ordinary matter: rounded shares of the universe today.
export const SHARES = [['dark', 70], ['matter', 25], ['ordinary', 5]];

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], VIOLET = [185, 140, 255], BLUE = [100, 140, 235], WHITE = [235, 240, 255];
const SHARE_COL = { dark: VIOLET, matter: BLUE, ordinary: GOLD };

export function createDarkEnergyStage(canvas, { maxDpr = 2 } = {}) {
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
  for (const name of ['deepfield', 'sn1994d', 'desi', 'skyMerge', 'oneGalaxy']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/${name === 'deepfield' ? 'expansion' : 'darkEnergy'}/${name}.webp`;
  }

  let seed = 70;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);
  // The far galaxies of scene 13: direction, starting distance (share of the view), size, tilt.
  const far = Array.from({ length: 26 }, (_, i) => [((i * 2.399) % (Math.PI * 2)), 0.22 + rnd() * 0.6, 0.6 + rnd() * 0.6, rnd() * Math.PI]);
  // The supernovae of scene 6: how fast each moves off (0 → 1) and how far off the expected line.
  const dots = Array.from({ length: 14 }, (_, i) => { const u = 0.12 + (i / 13) * 0.82; return [u, (rnd() - 0.5) * 0.05]; });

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
    drawn: '그림',
    deepfield: '허블 울트라 딥 필드 · 은하 약 1만 개', deepCredit: '사진: NASA, ESA, H. Teplitz, M. Rafelski, A. Koekemoer, R. Windhorst, Z. Levay',
    growing: '우주는 커지고 있다', slower: '점점 느려질까?', faster: '점점 빨라질까?',
    ball: '위로 던진 공', pull: '중력이 끌어당긴다', slows: '점점 느려진다', galaxy: '은하', pullEach: '은하들도 서로 끌어당긴다', expect: '예상: 우주도 점점 느려진다',
    teams: '1990년대 · 두 연구팀', team1: '초신성 우주론 프로젝트', team2: 'High-Z 초신성 탐색팀', speed: '커지는 빠르기', time: '시간', howMuch: '얼마나 느려질까?', future: '알면 우주의 앞날을 안다',
    sn: '허블이 찍은 초신성 1994D (왼쪽 아래의 점)', snCredit: '사진: NASA/ESA, Hubble Key Project · High-Z 팀 (CC BY 4.0)', snRing: '초신성', known: '터질 때의 밝기를 안다', dimFar: '어둡게 보일수록 멀다',
    us: '우리', farSn: '먼 초신성', oldLight: '빛이 오는 데 수십억 년', past: '멀리 볼수록 오래전의 우주', history: '거리 + 멀어지는 빠르기 → 우주가 커져 온 길',
    y1998: '1998년', awayFast: '멀어지는 빠르기 →', distUp: '↑ 거리', ifSlow: '느려지는 우주라면', measured: '실제로 잰 초신성', dimmer: '예상보다 어둡다 = 더 멀다',
    bigBang: '빅뱅', now: '지금', expected: '예상: 계속 느려진다', actual: '실제: 다시 빨라진다', opposite: '예상과 정반대',
    sameAnswer: '따로 재서 같은 답', nobel: '2011년 노벨 물리학상', laureates: '솔 펄머터 · 브라이언 슈밋 · 애덤 리스',
    what: '무엇이 우주를 점점 빨리 커지게 할까?', nobody: '아직 아무도 모른다', darkEnergy: '암흑 에너지', nameOf: '정체 모를 원인에 붙인 이름',
    shareDark: '암흑 에너지 약 70%', shareMatter: '암흑 물질 약 25%', shareOrdinary: '보통 물질 5%쯤', ordinaryIs: '별 · 행성 · 우리 몸', matterIs: '보이지 않지만 끌어당긴다',
    desi: 'DESI · 키트피크 천문대 망원경에 단 장비 (미국)', desiCredit: '사진: KPNO/NOIRLab/NSF/AURA/P. Marenfeld (CC BY 4.0)', changing: '조금씩 변하고 있을지도?', notSure: '아직 확실하지 않다 · 계속 재는 중',
    keepPush: '지금처럼 계속 밀어낸다면?',
    seen: '보이는 먼 은하', edge: '빛이 닿을 수 있는 끝', neverReach: '새로 떠난 빛이 영영 닿지 못한다', fade: '하나씩 밤하늘에서 사라진다', local: '우리 은하와 이웃들',
    skyMerge: '수십억 년 뒤 · 다가온 안드로메다 (그림)', oneGalaxy: '더 먼 미래 · 합쳐진 은하 하나 (그림)', mergeCredit: '그림: NASA, ESA, Z. Levay, R. van der Marel (STScI), T. Hallas, A. Mellinger', bound: '중력으로 묶여 남는다', becomeOne: '커다란 은하 하나가 될 가능성이 크다',
    farFuture: '수천억 년 뒤의 밤하늘', ownStars: '제 은하의 별은 보이지만', noOther: '다른 은하는 사실상 보이지 않는다', onlyOne: '우주에 은하가 하나뿐인 것처럼',
    today: '지금', someday: '수천억 년 뒤', lucky: '우리는 아직 볼 수 있는 때에 산다',
  };

  function space(W, H, n = 1) {
    ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.45 * n})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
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
  function star(x, y, r, col, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)'); g.addColorStop(0.3, rgba(col, 0.9)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function ball(x, y, r, col, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, rgba(col.map((c) => Math.min(255, c + 60)), 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.45), 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // A small spiral galaxy, r across its disk, tilted by rot.
  function galaxy(x, y, r, rot, col = [200, 210, 255], a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.45);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, 'rgba(255, 248, 230, 1)'); g.addColorStop(0.25, rgba(col, 0.6)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba(col, 0.22); ctx.lineWidth = Math.max(1, r * 0.14); ctx.lineCap = 'round';
    ctx.shadowColor = rgba(col, 0.5); ctx.shadowBlur = r * 0.25;
    for (const s of [0, Math.PI]) {
      ctx.beginPath();
      for (let i = 0; i <= 30; i++) { const th = (i / 30) * 2.6, rr = r * 0.15 * Math.exp(0.5 * th); const px = Math.cos(th + s) * rr, py = Math.sin(th + s) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
    }
    ctx.restore();
  }
  function arrow(x0, y0, x1, y1, col, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.fillStyle = rgba(col, a); ctx.lineWidth = 2.2 * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    const an = Math.atan2(y1 - y0, x1 - x0), s = 8 * dpr;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(an - 0.45) * s, y1 - Math.sin(an - 0.45) * s); ctx.lineTo(x1 - Math.cos(an + 0.45) * s, y1 - Math.sin(an + 0.45) * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Axes of a graph box; f(u) drawn up to u = k (0 → 1 across, 0 → 1 up), dashed or whole.
  function axes(x, y, w, h) {
    ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; ctx.lineWidth = 1.2 * dpr;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.stroke(); ctx.restore();
  }
  function plot(x, y, w, h, f, from, k, col, dash = null) {
    if (k <= from) return;
    ctx.save(); ctx.strokeStyle = rgba(col, 0.95); ctx.lineWidth = 2.6 * dpr; ctx.lineCap = 'round';
    if (dash) ctx.setLineDash(dash.map((d) => d * dpr));
    ctx.beginPath();
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const u = from + ((k - from) * i) / n, px = x + u * w, py = y + (1 - f(u)) * h;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke(); ctx.restore();
  }
  // The speed of the growth over time: expected (still slowing) and measured (speeding up again).
  const sExp = (u) => 0.12 + 0.8 * Math.exp(-5 * u);
  const sAct = (u) => sExp(u) + 0.9 * Math.max(0, u - 0.55) ** 2;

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
    // (A short dip to black between lines; 10 stays on 9's dark-energy words, 13 on 12's field.)
    for (let n = 2; n <= 16; n++) { if (n === 10 || n === 13) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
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
    const credit = (c, i, text) => { if (c) label(i, text, c.x + c.w / 2, c.y + c.h - 10 * dpr, 'rgba(255, 255, 255, 0.7)', 9); };
    const badge = () => label(0, w.drawn, bx + 8 * dpr, by + 10 * dpr, 'rgba(255, 255, 255, 0.8)', 11, 'left', true);
    const gx = W * 0.16, gw = W * 0.74, gy = by + bh * 0.1, gh = bh * 0.7;
    space(W, H);

    if (line === 1 || line === 12) {
      // 1: the Ultra Deep Field: the universe is growing; slower, or faster?
      // 12: the same field: and if dark energy keeps pushing?
      const c = card(art.deepfield, bx, by, bw, bh, 1, line === 12 ? 1.06 - 0.06 * smooth(from, from + 9, T) : zoom);
      credit(c, 1, w.deepCredit);
      if (line === 1) {
        label(2, w.growing, W / 2, low, '#ffffff', 14, 'center', true);
        if (T > from + 3) label(3, w.slower, W * 0.3, low + step, rgba(CYAN, 1), 15, 'center', true);
        if (T > from + 4.2) label(4, w.faster, W * 0.7, low + step, rgba(GOLD, 1), 15, 'center', true);
      } else {
        label(5, w.keepPush, W / 2, low, rgba(GOLD, 1), 16, 'center', true);
      }
    } else if (line === 2) {
      // 2: a ball thrown up slows under gravity; galaxies pull on each other the same way.
      badge();
      const kB = swap(4.6);
      if (kB < 1) {
        ctx.globalAlpha = base * (1 - kB);
        const groundY = by + bh * 0.92, x0 = W * 0.5, top = bh * 0.78;
        ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(W * 0.2, groundY); ctx.lineTo(W * 0.8, groundY); ctx.stroke(); ctx.restore();
        const u = smooth(from + 0.3, from + 4.2, T) ** 0.5, hgt = top * (1 - (1 - u) ** 2), v = 1 - u;
        const y = groundY - 10 * dpr - hgt;
        ball(x0, y, 10 * dpr, [240, 140, 90]);
        if (v > 0.05) arrow(x0 + 24 * dpr, y + 4 * dpr, x0 + 24 * dpr, y + 4 * dpr - 50 * dpr * v, CYAN);
        arrow(x0 - 24 * dpr, y - 6 * dpr, x0 - 24 * dpr, y + 34 * dpr, [255, 140, 120], 0.8);
        label(6, w.ball, W / 2, groundY + 14 * dpr, '#ffffff', 12);
        label(7, w.pull, x0 - 34 * dpr, y + 16 * dpr, 'rgba(255, 170, 150, 1)', 11, 'right');
        if (T > from + 2.5) label(8, w.slows, W / 2, low, rgba(CYAN, 1), 15, 'center', true);
      }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const sep = W * (0.18 + 0.1 * (1 - Math.exp(-(T - from - 4.6) * 0.5)));
        galaxy(W / 2 - sep, midY, 34 * dpr, 0.4);
        galaxy(W / 2 + sep, midY, 30 * dpr, -0.6, [220, 200, 255]);
        arrow(W / 2 - sep + 44 * dpr, midY, W / 2 - 14 * dpr, midY, [255, 140, 120], 0.8);
        arrow(W / 2 + sep - 44 * dpr, midY, W / 2 + 14 * dpr, midY, [255, 140, 120], 0.8);
        label(9, w.pullEach, W / 2, midY - bh * 0.3, '#ffffff', 13);
        label(10, w.expect, W / 2, low, rgba(CYAN, 1), 15, 'center', true);
      }
      ctx.globalAlpha = base;
    } else if (line === 3) {
      // 3: two teams in the 1990s set out to measure how much the growth slows.
      axes(gx, gy, gw, gh);
      plot(gx, gy, gw, gh, sExp, 0, 0.55 + 0.45 * smooth(from + 0.5, from + 4, T), CYAN, [6, 6]);
      label(11, w.speed, gx + 6 * dpr, gy - 6 * dpr, '#ffffff', 11, 'left');
      label(12, w.time, gx + gw, gy + gh + 12 * dpr, '#ffffff', 11, 'right');
      if (T > from + 3.5) label(13, '?', gx + gw - 4 * dpr, gy + (1 - sExp(1)) * gh - 22 * dpr, rgba(GOLD, 1), 26);
      label(14, w.teams, W / 2, low, '#ffffff', 14, 'center', true);
      if (T > from + 1.5) { label(15, w.team1, W * 0.28, low + step, rgba(CYAN, 1), 11, 'center', true); label(16, w.team2, W * 0.72, low + step, rgba(CYAN, 1), 11, 'center', true); }
      if (T > from + 4.5) label(17, w.howMuch, W / 2, low + step * 2, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: the yardstick: a supernova whose true brightness is known (SN 1994D, lower left).
      const c = card(art.sn1994d, bx, by, bw, bh, 1, zoom, 0.25, 0.8);
      credit(c, 18, w.snCredit);
      if (c && T > from + 1.5) {
        const [sx, sy] = c.at(0.232, 0.823);
        ring(sx, sy, 16 * dpr, GOLD, 0.9 * smooth(from + 1.5, from + 2.3, T));
        label(19, w.snRing, sx + 22 * dpr, sy, rgba(GOLD, 1), 12, 'left');
      }
      label(20, w.sn, W / 2, low, '#ffffff', 12, 'center', true);
      if (T > from + 3.5) label(21, w.known, W / 2, low + step, rgba(CYAN, 1), 14, 'center', true);
      if (T > from + 5.5) label(22, w.dimFar, W / 2, low + step * 2, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 5) {
      // 5: the light of a far supernova left long ago; far away is long ago.
      badge();
      const ux = W * 0.14, sx = W * 0.84, cy = midY;
      ball(ux, cy, 12 * dpr, [90, 160, 255]);
      const flash = 0.6 + 0.4 * Math.sin((T - from) * 3);
      star(sx, cy, 7 * dpr * flash, GOLD);
      galaxy(sx, cy, 26 * dpr, 0.3, [200, 210, 255], 0.6);
      for (let i = 0; i < 8; i++) {
        const p = ((T - from) * 0.22 + i / 8) % 1, x = sx - (sx - ux - 20 * dpr) * p;
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.7 * (1 - p * 0.5)); ctx.lineWidth = 2 * dpr; ctx.beginPath();
        for (let j = 0; j <= 10; j++) { const xx = x + j * 1.6 * dpr, yy = cy + Math.sin(j * 0.9) * 4 * dpr; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.stroke(); ctx.restore();
      }
      label(23, w.us, ux, cy + 26 * dpr, '#ffffff', 12);
      label(24, w.farSn, sx, cy + 30 * dpr, rgba(GOLD, 1), 12);
      label(25, w.oldLight, W / 2, cy - 30 * dpr, '#ffffff', 12);
      label(26, w.past, W / 2, low, '#ffffff', 14, 'center', true);
      if (T > from + 4.5) label(27, w.history, W / 2, low + step, rgba(GOLD, 1), 13, 'center', true);
    } else if (line === 6) {
      // 6: 1998: far supernovae dimmer than a slowing universe allows: farther than they should be.
      axes(gx, gy, gw, gh);
      const fExp = (u) => 0.78 * u;
      plot(gx, gy, gw, gh, fExp, 0, 1, CYAN, [6, 6]);
      label(28, w.ifSlow, gx + gw * 0.98, gy + (1 - fExp(0.98)) * gh + 16 * dpr, rgba(CYAN, 1), 11, 'right');
      const k = smooth(from + 1, from + 5, T);
      dots.forEach(([u, e], i) => {
        if (i / dots.length > k) return;
        const v = fExp(u) + 0.22 * u * u + e;
        star(gx + u * gw, gy + (1 - v) * gh, 3 * dpr, GOLD);
      });
      label(29, w.distUp, gx + 6 * dpr, gy - 6 * dpr, '#ffffff', 11, 'left');
      label(30, w.awayFast, gx + gw, gy + gh + 12 * dpr, '#ffffff', 11, 'right');
      if (k > 0.5) label(31, w.measured, gx + gw * 0.45, gy + gh * 0.12, rgba(GOLD, 1), 12);
      label(32, w.y1998, W / 2, low, '#ffffff', 14, 'center', true);
      if (T > from + 5) label(33, w.dimmer, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 7) {
      // 7: the growth is speeding up, not slowing: the opposite of what was expected.
      axes(gx, gy, gw, gh);
      const k = smooth(from + 0.3, from + 4.5, T);
      plot(gx, gy, gw, gh, sExp, 0.5, Math.max(0.5, k), CYAN, [6, 6]);
      plot(gx, gy, gw, gh, sAct, 0, k, GOLD);
      label(34, w.speed, gx + 6 * dpr, gy - 6 * dpr, '#ffffff', 11, 'left');
      label(35, w.bigBang, gx, gy + gh + 12 * dpr, '#ffffff', 11, 'left');
      label(36, w.now, gx + gw, gy + gh + 12 * dpr, '#ffffff', 11, 'right');
      if (k > 0.9) {
        label(37, w.actual, gx + gw, gy + (1 - sAct(1)) * gh - 16 * dpr, rgba(GOLD, 1), 12, 'right');
        label(38, w.expected, gx + gw, gy + (1 - sExp(1)) * gh + 16 * dpr, rgba(CYAN, 1), 12, 'right');
      }
      if (T > from + 5) label(39, w.opposite, W / 2, low, rgba(GOLD, 1), 17, 'center', true);
    } else if (line === 8) {
      // 8: two teams, the same answer; the 2011 Nobel prize in physics to the three who led them.
      const kB = swap(4.2);
      if (kB < 1) {
        ctx.globalAlpha = base * (1 - kB);
        const m = smooth(from + 0.8, from + 3, T);
        label(40, w.team1, W * (0.3 + 0.2 * m), midY - 20 * dpr, rgba(CYAN, 1), 12, 'center', true);
        label(41, w.team2, W * (0.7 - 0.2 * m), midY + 20 * dpr, rgba(CYAN, 1), 12, 'center', true);
        if (m > 0.95) label(42, w.sameAnswer, W / 2, low, rgba(GOLD, 1), 16, 'center', true);
      }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const r = Math.min(W * 0.18, bh * 0.3);
        const g = ctx.createRadialGradient(W / 2 - r * 0.3, midY - r * 0.3, r * 0.1, W / 2, midY, r);
        g.addColorStop(0, 'rgba(255, 236, 170, 1)'); g.addColorStop(1, 'rgba(190, 140, 50, 1)');
        ctx.save(); ctx.globalAlpha *= 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, midY, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(120, 80, 20, 0.6)'; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(W / 2, midY, r * 0.82, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        label(43, '2011', W / 2, midY, 'rgba(90, 55, 10, 1)', 22);
        label(44, w.nobel, W / 2, low, '#ffffff', 15, 'center', true);
        if (T > from + 5.2) label(45, w.laureates, W / 2, low + step, rgba(GOLD, 1), 13, 'center', true);
      }
      ctx.globalAlpha = base;
    } else if (line === 9 || line === 10) {
      // 9: nobody knows what does it: its name is dark energy.
      // 10: about 70% of everything; dark matter 25%; ordinary matter about 5%.
      if (line === 9) {
        card(art.deepfield, bx, by, bw, bh, 0.35, zoom);
        label(46, '?', W / 2, midY, rgba(GOLD, 1), 64);
        label(47, w.what, W / 2, by + 14 * dpr, '#ffffff', 13);
        if (T > from + 2.5) label(48, w.nobody, W / 2, low, '#ffffff', 14, 'center', true);
        if (T > from + 4.5) label(49, w.darkEnergy, W / 2, low + step + 4 * dpr, rgba(VIOLET, 1), 20, 'center', true);
        if (T > from + 6) label(50, w.nameOf, W / 2, low + step * 2 + 8 * dpr, rgba(GOLD, 1), 13, 'center', true);
      } else {
        const R = Math.min(W * 0.26, bh * 0.36), cx = W / 2, cy = midY;
        const k = smooth(from + 0.3, from + 3.5, T);
        let a0 = -Math.PI / 2;
        SHARES.forEach(([kind, p]) => {
          const a1 = a0 + (p / 100) * Math.PI * 2 * k;
          ctx.save(); ctx.fillStyle = rgba(SHARE_COL[kind], 0.9); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a1); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#04050b'; ctx.lineWidth = 2 * dpr; ctx.stroke(); ctx.restore();
          a0 = a0 + (p / 100) * Math.PI * 2;
        });
        if (k > 0.95) {
          label(51, w.shareDark, W / 2, low, rgba(VIOLET.map((c) => Math.min(255, c + 30)), 1), 15, 'center', true);
          label(52, w.shareMatter, W * 0.3, low + step, rgba(BLUE.map((c) => Math.min(255, c + 60)), 1), 12, 'center', true);
          label(53, w.shareOrdinary, W * 0.72, low + step, rgba(GOLD, 1), 12, 'center', true);
        }
        if (T > from + 5) {
          label(54, w.matterIs, W * 0.3, low + step * 2, 'rgba(255, 255, 255, 0.75)', 11);
          label(55, w.ordinaryIs, W * 0.72, low + step * 2, 'rgba(255, 255, 255, 0.75)', 11);
        }
      }
    } else if (line === 11) {
      // 11: it may be changing slowly: DESI and other telescopes keep measuring.
      const c = card(art.desi, bx, by, bw, bh, 1, zoom);
      credit(c, 56, w.desiCredit);
      label(57, w.desi, W / 2, low, '#ffffff', 12, 'center', true);
      if (T > from + 3) label(58, w.changing, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      if (T > from + 5) label(59, w.notSure, W / 2, low + step * 2, 'rgba(255, 255, 255, 0.8)', 12, 'center', true);
    } else if (line === 13) {
      // 13: far galaxies run off faster and faster; past the edge their new light never reaches us.
      badge();
      const cx = W / 2, cy = midY, Rv = Math.min(W * 0.44, bh * 0.48);
      ring(cx, cy, Rv, CYAN, 0.35, [5, 6]);
      galaxy(cx, cy, 16 * dpr, 0.5, [255, 230, 190]);
      const t = Math.max(0, T - from);
      let n = 0;
      for (const [an, d0, sz, rot] of far) {
        const d = d0 * Math.exp(0.16 * t * (0.6 + d0));
        const a = 1 - smooth(0.82, 1, d);
        if (a <= 0) continue;
        n++;
        galaxy(cx + Math.cos(an) * d * Rv, cy + Math.sin(an) * d * Rv, 8 * dpr * sz, rot, [200, 210, 255], a);
      }
      label(60, w.local, cx, cy + 22 * dpr, rgba(GOLD, 1), 11);
      label(61, w.edge, cx, cy - Rv - 8 * dpr, rgba(CYAN, 1), 11);
      label(62, `${w.seen}: ${n}`, W / 2, low, '#ffffff', 14, 'center', true);
      if (T > from + 3.5) label(63, w.neverReach, W / 2, low + step, rgba(CYAN, 1), 13, 'center', true);
      if (T > from + 6) label(64, w.fade, W / 2, low + step * 2, rgba(GOLD, 1), 14, 'center', true);
    } else if (line === 14) {
      // 14: the Milky Way and Andromeda are bound and stay; they will likely merge into one galaxy.
      const kB = swap(4.6);
      if (kB < 1) {
        ctx.globalAlpha = base * (1 - kB);
        const c = card(art.skyMerge, bx, by, bw, bh, 1, zoom, 0.3);
        credit(c, 65, w.mergeCredit);
        label(66, w.skyMerge, W / 2, low, '#ffffff', 12, 'center', true);
        if (T > from + 2.5) label(67, w.bound, W / 2, low + step, rgba(GOLD, 1), 14, 'center', true);
      }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const c = card(art.oneGalaxy, bx, by, bw, bh, 1, zoom);
        credit(c, 68, w.mergeCredit);
        label(69, w.oneGalaxy, W / 2, low, '#ffffff', 12, 'center', true);
        label(70, w.becomeOne, W / 2, low + step, rgba(GOLD, 1), 14, 'center', true);
      }
      ctx.globalAlpha = base;
    } else if (line === 15) {
      // 15: hundreds of billions of years on: its own stars, and no other galaxy anywhere.
      badge();
      space(W, H, 1.6);
      galaxy(W / 2, midY, Math.min(W * 0.3, bh * 0.5), 0.2, [255, 225, 190], 0.9);
      label(71, w.farFuture, W / 2, by + 14 * dpr, '#ffffff', 13);
      label(72, w.ownStars, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 2.5) label(73, w.noOther, W / 2, low + step, rgba(GOLD, 1), 14, 'center', true);
      if (T > from + 5) label(74, w.onlyOne, W / 2, low + step * 2, rgba(CYAN, 1), 13, 'center', true);
    } else if (line === 16) {
      // 16: today's sky full of galaxies beside the far future's one: we live while we can still see.
      const half = bw / 2 - 4 * dpr;
      const c = card(art.deepfield, bx, by, half, bh, 1, zoom);
      ctx.save(); ctx.fillStyle = '#020306'; ctx.fillRect(bx + half + 8 * dpr, c ? c.y : by, half, c ? c.h : bh); ctx.restore();
      galaxy(bx + half + 8 * dpr + half / 2, c ? c.y + c.h / 2 : midY, half * 0.28, 0.2, [255, 225, 190], 0.9);
      if (c) {
        label(75, w.today, c.x + c.w / 2, c.y + c.h + 14 * dpr, '#ffffff', 12);
        label(76, w.someday, bx + half + 8 * dpr + half / 2, c.y + c.h + 14 * dpr, '#ffffff', 12);
      }
      if (T > from + 3) label(77, w.lucky, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
