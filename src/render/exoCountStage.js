// Why have we found only about 6,000 planets round other stars? (the user, 2026-12-13: "외계 행성
// 6000여 개 이야기.. 상식으로 만들어보자", then "항성은 몇 억개, 행성은 몇 천개. 적게 찾았다는게
// 포인트야"; the captions checked by GPT, assets/codex/exoCount). Gaia holds about 1.8 billion stars,
// yet only about 6,000 planets are confirmed: planets are hard to find, not rare. Counts from the
// NASA Exoplanet Archive on 2026-12-13 (6,477 confirmed: 4,800 by transit, 1,206 by wobble, 99 by
// imaging; by discovery year in YEARS). Real photos (credited in THIRD-PARTY.md): Gaia's star map
// (ESA/Gaia/DPAC, CC BY-SA 3.0 IGO, shared with sunSiblings), Hubble's Pluto (NASA/ESA/M. Buie,
// public domain), the first photo of an exoplanet, 2M1207b (ESO, CC BY 4.0), Webb's HIP 65426 b
// (NASA/ESA/CSA, A Carter, CC BY 4.0), Kepler's launch (NASA, public domain); TRAPPIST-1's seven
// planets (NASA/JPL-Caltech illustration, public domain).
//   few:    Gaia's 1.8 billion stars; 6,477 planets, one per 280,000 stars; a planet for every star, so why?
//   unseen: planets do not shine, 10 billion times; a firefly by a lighthouse; Hubble's Pluto, only
//           this; Planet Nine, not found either; the planets in science magazines and the news are artists' pictures; under 100 by photo: sixteen real photos, four to a page (public/assets/exoCount/real1-4.webp),
//           from 2M1207b (2004) on; the starlight covered, Webb.
//   stars:  the wobble, 1995; 12 m/s for Jupiter, 9 cm/s for Earth; colour shifts, big close ones
//           first; the dip; Earth's 1/12,000; lined up, 1 in 200; once a year, years of watching;
//           Kepler, 4 years; three in four.
//   now:    388 in 2026 and TRAPPIST-1; not few, hard to find.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  few: [0, 27],
  unseen: [27, 99],
  stars: [99, 180],
  now: [180, 198],
};
// Light-years to the sixteen photographed planets in scene 9 (NASA Exoplanet Archive, sy_dist × 3.26).
const REAL_LY = [210, 135, 135, 64, 64, 97, 355, 281, 309, 12, 369, 493, 58, 111, 131, 440];
export const END = 198;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [
  [0, 0],
  [9, 9],
  [18.57, 18],
  [27.57, 27],
  [39.17, 36],
  [49.39, 45],
  [62.78, 54],
  [72.32, 63],
  [90.32, 81],
  [100.97, 90],
  [113.09, 99],
  [125.45, 108],
  [161.45, 144],
  [172.49, 153],
  [181.92, 162],
  [192.38, 171],
  [201.38, 180],
  [213.54, 189],
  [223.94, END],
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
// Each of the 22 lines has its own 9 stage seconds: line n starts at L[n].
const L = Array.from({ length: 23 }, (_, i) => (i - 1) * 9);

// Confirmed planets by the year they were found (NASA Exoplanet Archive, 2026-12-13).
export const YEARS = [[1992, 2], [1994, 1], [1995, 1], [1996, 6], [1997, 1], [1998, 6], [1999, 13], [2000, 16], [2001, 12], [2002, 29], [2003, 22], [2004, 27], [2005, 36], [2006, 32], [2007, 52], [2008, 62], [2009, 87], [2010, 93], [2011, 141], [2012, 144], [2013, 128], [2014, 872], [2015, 155], [2016, 1503], [2017, 152], [2018, 308], [2019, 194], [2020, 234], [2021, 564], [2022, 367], [2023, 323], [2024, 260], [2025, 246], [2026, 388]];
// How they were found: [kind, count]. The grid draws one dot for every planet.
export const METHODS = [['dim', 4800], ['wobble', 1206], ['other', 372], ['seen', 99]];

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], RED = [255, 120, 110], BLUE = [110, 160, 255], PLANET = [120, 200, 255];
const KIND_COL = { dim: GOLD, wobble: CYAN, other: [120, 125, 140], seen: RED };

export function createExoCountStage(canvas, { maxDpr = 2 } = {}) {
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
  for (const name of ['real1', 'real2', 'real3', 'real4', 'peg51', 'keplerLaunch', 'trappist', 'webbHip', 'plutoHubble', 'gaiaSky']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/${name === 'gaiaSky' ? 'sunSiblings' : 'exoCount'}/${name}.webp`;
  }

  let seed = 51;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);
  // Every planet's place in the grid, shuffled so the kinds are mixed until they sort.
  const TOTAL = METHODS.reduce((s, [, n]) => s + n, 0);
  const kinds = [];
  for (const [k, n] of METHODS) for (let i = 0; i < n; i++) kinds.push(k);
  const order = kinds.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }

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
    gaiaSky: '가이아가 그린 우리 은하의 별 지도', gaiaCredit: 'ESA/Gaia/DPAC (CC BY-SA 3.0 IGO)', stars18: '별 약 18억 개',
    found: '확인된 외계 행성', zero1990: '1990년까지: 0개', oneIn: '별 28만 개에 하나꼴',
    sun: '태양', planet: '행성', star: '별', perStar: '별마다 행성이 하나 넘게?', why: '왜 이렇게 조금 찾았을까?',
    earth: '지구', firstWhy: '첫째: 행성은 스스로 빛나지 않는다', tenBillion: '눈에 보이는 빛으로 약 100억 배',
    secondWhy: '둘째: 너무 붙어 있다', firefly: '등대 불빛 옆의 반딧불이',
    pluto: '허블 우주망원경이 찍은 명왕성 (2002 → 2003년)', plutoCredit: '사진: NASA, ESA, M. Buie (퍼블릭 도메인)', onlyThis: '고작 이 정도', plutoName: '명왕성', nine: '제9 행성 (가설)?', nineMaybe: '있을지도 모르는 행성 (2016년 제안)', notFound: '우리 태양계 안인데도 아직 못 찾았다', farther: '외계 행성은 이보다 수천 배 넘게 멀다',
    pegCredit: '그림: ESO/M. Kornmesser (CC BY 4.0)', cg: '상상화', news: '과학 잡지와 뉴스 속 외계 행성', mostCg: '대부분 사람이 그린 상상화',
    real1: '2M1207 b', real2: 'HR 8799 c, d, e', real3: 'HR 8799 b, c, d, e', real4: '베타 픽토리스 b', real5: '베타 픽토리스 b, d', real6: '51 에리다니 b', real7: 'HIP 65426 b', real8: 'HD 95086 b', real9: 'YSES 1 b, c', real10: '엡실론 인디 Ab', real11: 'PDS 70 b', real12: 'GQ 루피 b', real13: '14 헤르쿨레스 c', real14: 'TWA 7 b', real15: 'HIP 99770 b', real16: 'WISPIT 2 b',
    lyUnit: '광년', firstShot: '첫 사진 (2004년)',
    realCredit: '사진: ESO · NASA/ESA/CSA · Gemini',
    cover: '별빛을 가린다', youngHot: '갓 태어나 뜨거운 큰 행성', covered: '별빛을 가리고 찍는다',
    webb: '2022년 · 웹 우주망원경이 찍은 HIP 65426 b', webbCredit: '사진: NASA/ESA/CSA, A Carter (CC BY 4.0)', webbHow: '별(★)을 가린 자리 옆의 행성',
    lookStar: '그래서 별을 본다', wobble: '행성이 당기면 별이 흔들린다', first1995: '1995년 · 태양 같은 별의 첫 행성',
    jupiter: '목성', speedJ: '목성 때문에: 초속 약 12m', speedE: '지구 때문에: 초속 약 9cm',
    toward: '다가오면 조금 파랗게', away: '멀어지면 조금 붉게', bigFirst: '크고 별에 붙은 행성이 먼저', byWobble: '흔들림으로 찾은 행성: 1,200개쯤',
    brightness: '별빛 밝기', dims: '별 앞을 지나면 조금 어두워진다', time: '시간', farAway: '멀리서 본 태양 앞의 지구', dip: '약 1만 2천분의 1',
    us: '우리', lined: '일직선일 때만 보인다', in200: '지구 같은 궤도: 약 200분의 1',
    yearUnit: '년', onceYear: '지구 같은 행성은 1년에 한 번', years: '몇 년을 지켜봐야 한다',
    kepler: '2009년 3월 · 케플러 우주망원경 발사', keplerCredit: '사진: NASA (퍼블릭 도메인)', watched: '별 15만여 개를 4년 동안', keplerFound: '케플러로 확인한 행성: 약 2,600개',
    byDim: '별빛이 어두워져서', byWobbleShort: '별이 흔들려서', byOther: '그 밖의 방법', byPhoto: '사진으로 찍어서', threeFour: '넷 중 셋은 별빛이 어두워져서',
    perYear: '해마다 확인된 외계 행성', y2026: '2026년: 388개',
    trappist: '트라피스트-1 · 약 40광년 (상상화)', trappistCredit: '그림: NASA/JPL-Caltech', seven: '지구와 크기가 비슷한 행성 일곱',
    planets6000: '확인한 외계 행성: 6,000개 남짓', hard: '적은 것이 아니라, 찾기 어려운 것',
  };

  function space(W, H) {
    ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = 'rgba(235, 240, 255, 0.45)';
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
  // A glowing star: r its core radius, col its colour.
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
  // A star's disk, r across, lit from inside (for planets crossing it).
  function disk(x, y, r, col = [255, 220, 150], a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255, 250, 235, 1)'); g.addColorStop(0.75, rgba(col, 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.7), 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    const h = ctx.createRadialGradient(x, y, r, x, y, r * 1.5);
    h.addColorStop(0, rgba(col, 0.35)); h.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = h; ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function orbit(cx, cy, rx, ry, col = [255, 255, 255], a = 0.3) {
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 1.2 * dpr; ctx.setLineDash([3 * dpr, 4 * dpr]);
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  function arrow(x0, y0, x1, y1, col, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.fillStyle = rgba(col, a); ctx.lineWidth = 2.2 * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    const an = Math.atan2(y1 - y0, x1 - x0), s = 8 * dpr;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(an - 0.45) * s, y1 - Math.sin(an - 0.45) * s); ctx.lineTo(x1 - Math.cos(an + 0.45) * s, y1 - Math.sin(an + 0.45) * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // A brightness graph in the box: the line follows f(u) (1 = full light) up to u = k.
  function curve(x, y, w, h, f, k, col = GOLD) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'; ctx.lineWidth = 1 * dpr;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.stroke();
    ctx.strokeStyle = rgba(col, 0.95); ctx.lineWidth = 2.2 * dpr; ctx.beginPath();
    const n = Math.max(1, Math.round(120 * k));
    for (let i = 0; i <= n; i++) { const u = i / 120, px = x + u * w, py = y + (1 - f(u)) * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke(); ctx.restore();
  }
  // The grid of every planet: sorted by kind as k goes 0 → 1; light[kind] how bright each kind is.
  function grid(bx, by, bw, bh, k, light) {
    const cols = Math.round(Math.sqrt((TOTAL * bw) / bh)), rows = Math.ceil(TOTAL / cols);
    const cell = Math.min(bw / cols, bh / rows), gx = bx + (bw - cols * cell) / 2, gy = by + (bh - rows * cell) / 2;
    const d = Math.max(1, cell * 0.8);
    const byKind = {};
    for (let i = 0; i < TOTAL; i++) {
      const kind = kinds[i], col = KIND_COL[kind], a = light[kind] ?? 1;
      if (a <= 0) continue;
      const slot = Math.round(order[i] + (i - order[i]) * k);
      ctx.fillStyle = rgba(col, a);
      ctx.fillRect(gx + (slot % cols) * cell, gy + Math.floor(slot / cols) * cell, d, d);
      (byKind[kind] ??= []).push(slot);
    }
    // Where each kind's block sits once sorted: [first row, last row] as y.
    const where = {};
    let at = 0;
    for (const [kind, n] of METHODS) { where[kind] = [gy + Math.floor(at / cols) * cell, gy + Math.floor((at + n - 1) / cols) * cell + cell]; at += n; }
    return { gx, gy, gw: cols * cell, gh: rows * cell, where, cols, cell, d };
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
    // (A short dip to black between lines; 10 stays on 9's photos, 13 on 12's star, 16 on 15's.)
    for (let n = 2; n <= 22; n++) { if (n === 10 || n === 13 || n === 16) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(22, Math.floor(T / 9) + 1));
    const from = L[line];
    const bx = W * 0.05, by = TOP, bw = W * 0.9, bh = low - 22 * dpr - TOP;
    const midY = by + bh / 2;
    const zoom = 1 + 0.06 * smooth(from, from + 9, T);
    const base = ctx.globalAlpha;
    frameAlpha = base || 1;
    const swap = (at) => smooth(from + at, from + at + 0.8, T);
    const credit = (c, i, text) => { if (c) label(i, text, c.x + c.w / 2, c.y + c.h - 10 * dpr, 'rgba(255, 255, 255, 0.7)', 9); };
    const glare = (cx, cy, gl, a = 1) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, gl * 1.6);
      g.addColorStop(0, 'rgba(255, 255, 240, 1)'); g.addColorStop(0.15, 'rgba(255, 240, 200, 0.9)'); g.addColorStop(0.5, 'rgba(255, 220, 160, 0.25)'); g.addColorStop(1, 'rgba(255, 220, 160, 0)');
      ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, gl * 1.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    };
    space(W, H);

    if (line === 1 || line === 22) {
      // 1: Gaia's map of the Milky Way's stars: about 1.8 billion of them.
      // 22: the same map, the stars against the 6,000 planets: hard to find, not few.
      const c = card(art.gaiaSky, bx, by, bw, bh, 1, zoom);
      credit(c, 1, w.gaiaCredit);
      if (line === 1) {
        label(2, w.gaiaSky, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 3) label(3, w.stars18, W / 2, low + step, rgba(GOLD, 1), 17, 'center', true);
      } else {
        label(4, w.stars18, W / 2, low, '#ffffff', 14, 'center', true);
        if (T > from + 2) label(5, w.planets6000, W / 2, low + step, rgba(PLANET, 1), 14, 'center', true);
        if (T > from + 4.5) label(6, w.hard, W / 2, low + step * 2, rgba(GOLD, 1), 16, 'center', true);
      }
    } else if (line === 2) {
      // 2: the count runs up to 6,477; one dot for every planet.
      const k = smooth(from + 1.2, from + 5, T), n = Math.round(6477 * k);
      const g = grid(bx, by + 66 * dpr, bw, bh - 66 * dpr, 0, { dim: 0, wobble: 0, other: 0, seen: 0 });
      ctx.fillStyle = rgba(PLANET, 0.85);
      for (let i = 0; i < n; i++) { const s = order[i]; ctx.fillRect(g.gx + (s % g.cols) * g.cell, g.gy + Math.floor(s / g.cols) * g.cell, g.d, g.d); }
      label(7, w.found, W / 2, by + 12 * dpr, '#ffffff', 13);
      label(8, n.toLocaleString('en-US'), W / 2, by + 40 * dpr, rgba(GOLD, 1), 26);
      if (T < from + 1.2) label(91, w.zero1990, W / 2, low, '#ffffff', 14, 'center', true);
      if (T > from + 5) label(9, w.oneIn, W / 2, low, rgba(GOLD, 1), 16, 'center', true);
    } else if (line === 3) {
      // 3: the Sun with its planet, other stars with theirs: a planet for every star, so why so few?
      const r = Math.min(W * 0.2, bh * 0.28), cy = midY;
      [[0.28, 0, GOLD, 0.9, r], [0.72, 1.5, [255, 190, 150], 1.3, r * 0.8], [0.5, 3, [190, 210, 255], 1.1, r * 0.6]].forEach(([u, at, col, sp, rr], i) => {
        const x = W * u, y = cy + (i === 2 ? -bh * 0.3 : bh * 0.05), a = smooth(from + at * 0.6, from + at * 0.6 + 0.8, T);
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha *= a;
        orbit(x, y, rr, rr * 0.4, col, 0.4);
        star(x, y, 6 * dpr, col, 1);
        const an = (T - from) * sp + i * 2;
        ball(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.4, 4 * dpr, i ? PLANET : [90, 160, 255]);
        ctx.restore();
        if (i === 0) label(10, w.sun, x, y + rr * 0.4 + 18 * dpr, rgba(GOLD, 1), 12);
      });
      label(11, w.perStar, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(12, w.why, W / 2, low + step, rgba(GOLD, 1), 16, 'center', true);
    } else if (line === 4) {
      // 4: first, planets do not shine: the Sun beside a speck of Earth.
      const cx = W * 0.4, cy = midY, R = Math.min(W * 0.22, bh * 0.3);
      disk(cx, cy, R);
      const ex = cx + R * 2.1, ey = cy - R * 0.2;
      ball(ex, ey, 2 * dpr, [90, 160, 255]);
      ring(ex, ey, 12 * dpr, CYAN, smooth(from + 1, from + 1.6, T), [3, 3]);
      label(13, w.earth, ex, ey + 22 * dpr, rgba(CYAN, 1), 12);
      label(14, w.sun, cx, cy + R + 16 * dpr, rgba(GOLD, 1), 12);
      label(15, w.firstWhy, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(16, w.tenBillion, W / 2, low + step, rgba(GOLD, 1), 16, 'center', true);
    } else if (line === 5) {
      // 5: second, they sit too close: a lighthouse's glare with a firefly at its edge.
      const cx = W / 2, cy = midY, gl = Math.min(W * 0.3, bh * 0.36);
      glare(cx, cy, gl);
      const fa = (T - from) * 1.1, fx = cx + Math.cos(fa) * gl * 0.45, fy = cy + Math.sin(fa) * gl * 0.18;
      star(fx, fy, 1.6 * dpr, [200, 255, 140], 0.6 + 0.4 * Math.sin((T - from) * 9));
      ring(fx, fy, 12 * dpr, [200, 255, 140], smooth(from + 2, from + 2.6, T), [3, 3]);
      label(17, w.planet, fx, fy + 22 * dpr, 'rgba(210, 255, 160, 1)', 12);
      label(18, w.secondWhy, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(19, w.firefly, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 6) {
      // 6: Hubble's most detailed Pluto, in our own solar system: only this (the user, 2026-12-13:
      // "허블이 찍은 가장 잘 나온 명왕성 사진이 고작 요정도다").
      const c = card(art.plutoHubble, bx, by, bw, bh, 1, zoom);
      credit(c, 20, w.plutoCredit);
      label(21, w.pluto, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3) label(22, w.onlyThis, W / 2, low + step, rgba(GOLD, 1), 17, 'center', true);
      if (T > from + 5.5) label(23, w.farther, W / 2, low + step * 2, '#ffffff', 13, 'center', true);
    } else if (line === 7) {
      // 7: even Planet Nine, a planet some think lies far past Pluto in our own solar system, has
      // not been found (the user, 2026-12-13: "명왕성 이후의 제 9 행성도 아직 못 찾고 있다는거 추가").
      const cx = W * 0.3, cy = midY, R = Math.min(W * 0.62, bh * 0.9);
      star(cx, cy, 5 * dpr, GOLD, 1);
      [0.012, 0.02, 0.03, 0.045, 0.08, 0.13, 0.2, 0.26].forEach((o) => orbit(cx, cy, R * o, R * o * 0.4, [255, 255, 255], 0.35));
      orbit(cx, cy, R * 0.3, R * 0.14, [200, 180, 160], 0.4);
      const pa = (T - from) * 0.25 + 1, plx = cx + Math.cos(pa) * R * 0.3, ply = cy + Math.sin(pa) * R * 0.14;
      ball(plx, ply, 2.5 * dpr, [200, 180, 160]);
      label(86, w.plutoName, plx, ply + 14 * dpr, 'rgba(220, 200, 180, 1)', 11);
      const k9 = smooth(from + 2, from + 4, T);
      ctx.save(); ctx.globalAlpha *= k9; ctx.strokeStyle = rgba(CYAN, 0.8); ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([5 * dpr, 5 * dpr]);
      ctx.beginPath(); ctx.ellipse(cx + R * 0.45, cy, R * 0.85, R * 0.32, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      if (k9 > 0.5) label(87, w.nine, cx + R * 0.45, cy - R * 0.32 - 16 * dpr, rgba(CYAN, 1), 16);
      label(88, w.sun, cx, cy + 16 * dpr, rgba(GOLD, 1), 11);
      label(89, w.nineMaybe, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4.5) label(90, w.notFound, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 8) {
      // 8: the close-up views in the news of a planet found are artists' pictures (the user,
      // 2026-12-13: "옆동네 있는 것처럼 보여주는 것도 있었다.. 그런데 그건 다 CG였다").
      const c = card(art.peg51, bx, by, bw, bh, 1, zoom);
      credit(c, 82, w.pegCredit);
      if (c && T > from + 3.5) {
        const k = smooth(from + 3.5, from + 4, T);
        ctx.save(); ctx.globalAlpha *= k; ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.rotate(-0.12);
        ctx.strokeStyle = rgba(RED, 0.95); ctx.lineWidth = 3 * dpr; const sw = Math.min(c.w * 0.7, 230 * dpr), sh = 46 * dpr;
        ctx.strokeRect(-sw / 2, -sh / 2, sw, sh); ctx.restore();
        label(83, w.cg, c.x + c.w / 2, c.y + c.h / 2, rgba(RED, 1), 18);
      }
      label(84, w.news, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4.5) label(85, w.mostCg, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 9 || line === 10) {
      // 9, 10: under 100 found by photo: sixteen of the real photos, four to a page, each planet
      // circled and its distance below (the user, 2026-12-13: "괜찮은 사진들만 모으고, 몇 광년
      // 떨어져있는지도 붙여줘", "행성에 표시도 해줘", "16개를 4장씩 한화면에 소개해"). Page 1 opens
      // on the first one, 2M1207b (2004). Distances from the NASA Exoplanet Archive (sy_dist).
      // Two pages a line, 4.5 s each (the user, 2026-12-13: "행성 사진.. 너무 빨리 지나간다").
      const from9 = L[9], page = Math.max(0, Math.min(3, Math.floor((T - from9) / 4.5)));
      // Each photo gets its own square with its name and distance underneath, clear of the picture.
      const lab = 30 * dpr, gap = 8 * dpr;
      // The grid takes the label rows too (the caption already says "under 100"), so the photos
      // stay big enough to see the planets on a small phone.
      const gh = low + step * 2.6 - by;
      const ts = Math.min((bw - gap) / 2, (gh - 2 * lab - gap - 14 * dpr) / 2);
      const gx = W / 2 - ts - gap / 2, gy = by + (gh - (2 * ts + 2 * lab + gap + 14 * dpr)) / 2;
      for (let pg = Math.max(0, page - 1); pg <= page; pg++) {
        const im = art[`real${pg + 1}`];
        if (!im) continue;
        const k = pg < page || pg === 0 ? 1 : smooth(from9 + pg * 4.5 - 0.2, from9 + pg * 4.5 + 0.3, T);
        if (k <= 0) continue;
        for (let q = 0; q < 4; q++) {
          const tx = gx + (q % 2) * (ts + gap), ty = gy + Math.floor(q / 2) * (ts + lab + gap);
          ctx.save(); ctx.globalAlpha *= k;
          ctx.fillStyle = '#000'; ctx.fillRect(tx, ty, ts, ts + lab);
          ctx.drawImage(im, (q % 2) * 406, Math.floor(q / 2) * 406, 400, 400, tx, ty, ts, ts);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(tx, ty, ts, ts);
          ctx.restore();
          if (pg !== page) continue;
          const n = pg * 4 + q;
          label(100 + q * 2, w[`real${n + 1}`], tx + ts / 2, ty + ts + 9 * dpr, '#ffffff', 10);
          label(101 + q * 2, `${REAL_LY[n].toLocaleString('en-US')}${w.lyUnit}`, tx + ts / 2, ty + ts + 22 * dpr, rgba(GOLD, 1), 10);
          if (n === 0) label(94, w.firstShot, tx + ts / 2, ty + 12 * dpr, rgba(RED, 1), 10, 'center', true);
        }
      }
      label(92, w.realCredit, W / 2, gy + 2 * ts + 2 * lab + gap + 6 * dpr, 'rgba(255, 255, 255, 0.6)', 9);
    } else if (line === 11) {
      // 11: the starlight covered (a black disk slides over the glare), a young hot planet shows;
      // then Webb's photo of HIP 65426 b.
      const kB = swap(4);
      if (kB < 1) {
        ctx.globalAlpha = base * (1 - kB);
        const cx = W / 2, cy = midY, gl = Math.min(W * 0.3, bh * 0.36), kc = smooth(from + 0.5, from + 2, T);
        glare(cx, cy, gl, 1 - 0.85 * kc);
        const dx = cx - (1 - kc) * W * 0.6;
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(dx, cy, gl * 0.4, 0, Math.PI * 2); ctx.fill();
        const px = cx + gl * 0.95, py = cy - gl * 0.35, kp = smooth(from + 2, from + 2.8, T);
        star(px, py, 4 * dpr, [255, 140, 90], kp);
        label(27, w.cover, cx, cy + gl * 0.4 + 18 * dpr, 'rgba(255, 255, 255, 0.8)', 12);
        if (kp > 0.5) label(28, w.youngHot, px, py - 22 * dpr, 'rgba(255, 170, 130, 1)', 12);
        label(29, w.covered, W / 2, low, '#ffffff', 13, 'center', true);
      }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const zk = smooth(from + 5.5, from + 8.5, T);
        const c = card(art.webbHip, bx, by, bw, bh, 1, 1 + 2.2 * zk, 0.92, 0.9);
        credit(c, 30, w.webbCredit);
        label(31, w.webb, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 6) label(32, w.webbHow, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
      ctx.globalAlpha = base;
    } else if (line === 12 || line === 13) {
      // 12: a star and its planet going round their shared middle: the star wobbles.
      // 13: the Sun with Jupiter, then with Earth: 12 m/s against 9 cm/s.
      const cx = W / 2, cy = midY, R = Math.min(W * 0.38, bh * 0.42), ten = line === 13, earth = ten && T > from + 4.5;
      const a = (T - L[12]) * 0.8, pr = earth ? R * 0.5 : R, sr = R * (ten ? (earth ? 0.012 : 0.07) : 0.09);
      const px = cx + Math.cos(a) * pr, py = cy + Math.sin(a) * pr * 0.5, sx = cx - Math.cos(a) * sr, sy = cy - Math.sin(a) * sr * 0.5;
      orbit(cx, cy, pr, pr * 0.5);
      orbit(cx, cy, sr, sr * 0.5, GOLD, 0.8);
      disk(sx, sy, (ten ? 14 : 12) * dpr, [255, 215, 140]);
      ball(px, py, (ten ? (earth ? 4 : 8) : 6) * dpr, ten ? (earth ? [90, 160, 255] : [215, 175, 130]) : PLANET);
      if (ten) {
        label(33, w.sun, sx, sy + 28 * dpr, rgba(GOLD, 1), 12);
        label(34, earth ? w.earth : w.jupiter, px, py + (earth ? -16 : 18) * dpr, earth ? rgba(CYAN, 1) : 'rgba(230, 200, 160, 1)', 12);
        label(35, w.speedJ, W / 2, low, '#ffffff', 14, 'center', true);
        if (earth) label(36, w.speedE, W / 2, low + step, rgba(CYAN, 1), 15, 'center', true);
      } else {
        label(37, w.star, sx, sy + 26 * dpr, rgba(GOLD, 1), 12);
        label(38, w.planet, px, py + 18 * dpr, rgba(PLANET, 1), 12);
        label(39, w.lookStar, W / 2, low, '#ffffff', 14, 'center', true);
        if (T > from + 2.5) label(40, w.wobble, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
        if (T > from + 5.5) label(41, w.first1995, W / 2, low + step * 2, '#ffffff', 13, 'center', true);
      }
    } else if (line === 14) {
      // 14: the star comes toward us, its light a little bluer; goes away, a little redder.
      const s = Math.sin((T - from) * 1.2), cx = W / 2 + s * W * 0.18, cy = midY - bh * 0.1;
      const col = s > 0 ? [255 - 70 * s, 230 - 20 * s, 200 + 55 * s] : [255, 230 + 30 * s, 200 + 120 * s];
      disk(cx, cy, 16 * dpr, col.map((c) => Math.round(c)));
      ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'; ctx.lineWidth = 1 * dpr; ctx.setLineDash([3 * dpr, 4 * dpr]);
      ctx.beginPath(); ctx.moveTo(W * 0.28, cy); ctx.lineTo(W * 0.72, cy); ctx.stroke(); ctx.restore();
      label(42, w.toward, W * 0.08, by + bh * 0.72, rgba(BLUE, 1), 13, 'left');
      label(43, w.away, W * 0.92, by + bh * 0.72, rgba(RED, 1), 13, 'right');
      arrow(W * 0.38, by + bh * 0.85, W * 0.2, by + bh * 0.85, BLUE, s > 0 ? 1 : 0.3);
      arrow(W * 0.62, by + bh * 0.85, W * 0.8, by + bh * 0.85, RED, s < 0 ? 1 : 0.3);
      label(44, w.bigFirst, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4.5) label(45, w.byWobble, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 15 || line === 16) {
      // 15: a planet crosses its star; the graph below dips while it does.
      // 16: the same for the Sun and Earth seen from far away: a dip too small to see.
      const thirteen = line === 16, cx = W / 2, cy = by + bh * 0.3, R = Math.min(W * 0.22, bh * 0.22);
      const kk = smooth(from + 0.5, from + 7.5, T), pr = thirteen ? R * 0.054 : R * 0.22;
      const px = cx - R * 1.6 + kk * R * 3.2;
      disk(cx, cy, R);
      ball(px, cy + R * 0.1, Math.max(pr, thirteen ? 1.6 * dpr : 0), thirteen ? [90, 160, 255] : [30, 30, 40]);
      const gx = W * 0.12, gw = W * 0.76, gy = by + bh * 0.66, gh = bh * 0.26;
      const depth = thirteen ? 0.04 : 0.35;
      const f = (u) => { const x = (u - 0.5) * 3.2 * R; const o = Math.abs(x) < R ? 1 : Math.abs(x) < R + pr ? 0.5 : 0; return 1 - depth * o; };
      curve(gx, gy, gw, gh, f, kk, thirteen ? CYAN : GOLD);
      label(46, w.brightness, gx, gy - 12 * dpr, 'rgba(255, 255, 255, 0.7)', 11, 'left');
      label(47, w.time, gx + gw, gy + gh + 12 * dpr, 'rgba(255, 255, 255, 0.7)', 11, 'right');
      if (thirteen) {
        ring(px, cy + R * 0.1, 10 * dpr, CYAN, smooth(from + 1, from + 1.6, T), [3, 3]);
        label(48, w.earth, px, cy + R * 0.1 + 22 * dpr, rgba(CYAN, 1), 12);
        label(49, w.farAway, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 3) label(50, w.dip, W / 2, low + step, rgba(GOLD, 1), 16, 'center', true);
      } else {
        label(51, w.dims, W / 2, low, '#ffffff', 13, 'center', true);
      }
    } else if (line === 17) {
      // 17: the planet's path must cross between us and the star: of many tilted orbits, only the
      // one seen edge-on passes in front.
      const sx = W * 0.68, sy = midY, R = Math.min(W * 0.24, bh * 0.36), ux = W * 0.1;
      star(sx, sy, 7 * dpr, GOLD, 1);
      const tilts = [0.62, 0.35, -0.5, 0.18, 0];
      tilts.forEach((t, i) => {
        const on = t === 0, a = smooth(from + i * 0.7, from + i * 0.7 + 0.6, T);
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha *= a; ctx.translate(sx, sy); ctx.rotate(t);
        ctx.strokeStyle = on ? rgba(GOLD, 0.95) : 'rgba(255, 255, 255, 0.3)'; ctx.lineWidth = (on ? 2 : 1.2) * dpr;
        ctx.beginPath(); ctx.ellipse(0, 0, R * 0.25, R, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      });
      // The eye's line of sight.
      ctx.save(); ctx.strokeStyle = rgba(CYAN, 0.7); ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([5 * dpr, 4 * dpr]);
      ctx.beginPath(); ctx.moveTo(ux + 14 * dpr, sy); ctx.lineTo(sx, sy); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.strokeStyle = rgba(CYAN, 1); ctx.lineWidth = 2 * dpr;
      ctx.beginPath(); ctx.ellipse(ux, sy, 10 * dpr, 6 * dpr, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = rgba(CYAN, 1); ctx.beginPath(); ctx.arc(ux, sy, 2.5 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      label(52, w.us, ux, sy + 22 * dpr, rgba(CYAN, 1), 12);
      label(53, w.lined, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4.5) label(54, w.in200, W / 2, low + step, rgba(GOLD, 1), 16, 'center', true);
    } else if (line === 18) {
      // 18: a brightness line over several years with one small dip each year.
      const gx = W * 0.1, gw = W * 0.8, gy = by + bh * 0.3, gh = bh * 0.35, kk = smooth(from + 0.5, from + 6.5, T);
      const f = (u) => { const y = u * 4; const d = Math.abs(y - Math.round(y) - 0) < 0.02 && Math.round(y) > 0 && Math.round(y) <= 4 ? 1 : 0; return 1 - 0.3 * d; };
      curve(gx, gy, gw, gh, f, kk, GOLD);
      for (let y = 1; y <= 3; y++) { if (kk > y / 4) label(55 + y, `${y}${w.yearUnit}`, gx + (gw * y) / 4, gy + gh + 14 * dpr, 'rgba(255, 255, 255, 0.7)', 11); }
      label(59, w.brightness, gx, gy - 12 * dpr, 'rgba(255, 255, 255, 0.7)', 11, 'left');
      label(60, w.onceYear, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4.5) label(61, w.years, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 19) {
      // 19: Kepler's launch.
      const c = card(art.keplerLaunch, bx, by, bw, bh, 1, zoom, 0.5, 0.3);
      credit(c, 62, w.keplerCredit);
      label(63, w.kepler, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 2.5) label(64, w.watched, W / 2, low + step, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(65, w.keplerFound, W / 2, low + step * 2, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 20) {
      // 20: every planet as a dot, sorted by how it was found: three in four by dimming.
      const k = smooth(from + 0.5, from + 4, T);
      const g = grid(bx, by + bh * 0.04, bw * 0.62, bh * 0.92, k, {});
      const lx = g.gx + g.gw + 10 * dpr;
      const rows = [['dim', w.byDim, '4,800'], ['wobble', w.byWobbleShort, '1,206'], ['other', w.byOther, '372'], ['seen', w.byPhoto, '99']];
      if (k > 0.95) rows.forEach(([kind, name, n], i) => {
        const yy = g.gy + g.gh * (0.12 + i * 0.25), col = KIND_COL[kind];
        ctx.fillStyle = rgba(col, 1); ctx.fillRect(lx, yy - 14 * dpr, 8 * dpr, 8 * dpr);
        label(66 + i * 2, name, lx + 12 * dpr, yy - 10 * dpr, rgba(col.map((c) => Math.min(255, c + 40)), 1), 11, 'left');
        label(67 + i * 2, n, lx + 12 * dpr, yy + 8 * dpr, rgba(col.map((c) => Math.min(255, c + 40)), 1), 14, 'left');
      });
      if (T > from + 4.5) label(74, w.threeFour, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 21) {
      // 21: the planets confirmed each year, 1992 → 2026; then TRAPPIST-1's seven planets.
      const kB = swap(4.5);
      if (kB < 1) {
        ctx.globalAlpha = base * (1 - kB);
        const gx = W * 0.1, gw = W * 0.8, gy = by + bh * 0.12, gh = bh * 0.78, max = 1503, n = YEARS.length, bwid = gw / n;
        const k = smooth(from + 0.3, from + 3, T);
        YEARS.forEach(([y, c], i) => {
          const show = Math.min(1, Math.max(0, k * n - i));
          if (show <= 0) return;
          const h = (Math.sqrt(c) / Math.sqrt(max)) * gh * show;
          ctx.fillStyle = y === 2026 ? rgba(GOLD, 1) : rgba(PLANET, 0.75);
          ctx.fillRect(gx + i * bwid + bwid * 0.15, gy + gh - h, bwid * 0.7, h);
        });
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; ctx.lineWidth = 1 * dpr; ctx.beginPath(); ctx.moveTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
        label(75, '1992', gx, gy + gh + 12 * dpr, 'rgba(255, 255, 255, 0.7)', 11, 'left');
        label(76, '2026', gx + gw, gy + gh + 12 * dpr, rgba(GOLD, 1), 11, 'right');
        label(77, w.perYear, W / 2, by + bh * 0.03, '#ffffff', 13);
        if (k > 0.98) label(78, w.y2026, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
      }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const c = card(art.trappist, bx, by, bw, bh, 1, zoom, 0.6, 0.5);
        credit(c, 79, w.trappistCredit);
        label(80, w.trappist, W / 2, low, '#ffffff', 13, 'center', true);
        label(81, w.seven, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
      ctx.globalAlpha = base;
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
