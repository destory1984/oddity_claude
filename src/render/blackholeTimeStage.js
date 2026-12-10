// Does time really slow down beside a black hole? (the user, 2026-12-10: "그럼 그 포인트를 주제로
// 써보는건?", "만들어"; the captions checked twice by GPT, assets/codex/blackholeTime). Interstellar's
// hour on Miller's planet that is seven years on Earth (about 60,000 times), followed through: gravity
// slows clocks (GPS), black holes, tides that a very big hole softens, the 1.4 times of a hole that
// does not spin, Kip Thorne's nearly fastest spin for tens of thousands, and the 0.998 a real hole may
// reach (about 11 times at its closest steady orbit). No film pictures (the user, 2026-12-10: the film's
// frames are not ours); real photos: Einstein (Schmutzer, 1921; public domain), a GPS satellite (NASA;
// public domain), M87's black hole (EHT, CC BY 4.0). The rest is drawn: clocks, black holes, orbits.
//   movie:   one hour and seven years; 60,000 times.
//   gravity: deeper gravity, slower clocks; GPS 38 millionths of a second a day; 10 km.
//   hole:    the horizon; M87's shadow; Gargantua, 100 million Suns.
//   tides:   a small hole tears a person; a big one only stretches a planet.
//   spin:    no spin, 1.4 times; Thorne's spin; tens of thousands.
//   real:    0.998, about 11 times; light turned harsh; a year against eleven.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  movie: [0, 18],
  gravity: [18, 45],
  hole: [45, 72],
  tides: [72, 90],
  spin: [90, 117],
  real: [117, 144],
};
export const END = 144;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [
  [0, 0],
  [END, END],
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
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], RED = [255, 120, 110], ORANGE = [255, 150, 60], BLUE = [130, 170, 255], VIOLET = [190, 150, 255], EARTH = [90, 160, 255];

export function createBlackholeTimeStage(canvas, { maxDpr = 2 } = {}) {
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
  for (const name of ['m87', 'gps', 'einstein']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/blackholeTime/${name}.webp`;
  }

  let seed = 31;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);

  const names = document.createElement('div');
  names.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;font:600 13px system-ui,sans-serif;color:#e8ecf4;text-shadow:0 1px 4px #000, 0 0 10px rgba(0,0,0,0.8)';
  canvas.after(names);
  const pool = [];
  const used = new Set();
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
    planet: '블랙홀 곁의 행성', earth: '지구', hour1: '1시간', years7: '7년', film: '영화 인터스텔라의 설정',
    times60k: '약 6만 배', really: '정말 일어날 수 있을까?', deep: '중력이 강한 곳', shallow: '중력이 약한 곳',
    slow: '느리게', fast: '빠르게', einstein: '아인슈타인 · 1921년', relativity: '일반 상대성 이론',
    gps: 'GPS 위성 · NASA 그림', us38: '하루에 약 100만분의 38초 빨리', fixIt: '고치지 않으면', km10: '하루에 10km 넘게 어긋남',
    here: '실제 위치', shown: 'GPS가 알려 주는 위치',
    horizon: '사건의 지평선', noLight: '빛조차 빠져나오지 못한다', m87: 'M87 은하 한가운데의 블랙홀 · 2019년',
    ly55: '5,500만 광년', shadow: '블랙홀의 그림자', gargantua: '가르강튀아', sun1e8: '해보다 약 1억 배 무겁다',
    sunSize: '지구 궤도', smallHole: '작은 블랙홀', person: '사람', torn: '찢길 수 있다', bigHole: '아주 큰 블랙홀',
    stretched: '길게 늘어나도 버틴다',
    noSpin: '돌지 않는 블랙홀', closest: '가장 가까운 궤도', x14: '약 1.4배', thorne: '킵 손 · 영화의 과학 자문',
    fastest: '거의 최대 속도로 돈다', nearHorizon: '지평선에 매우 가까운 궤도', tensK: '수만 배',
    realSpin: '가스를 빨아들이는 블랙홀', almost: '최대 속도에 조금 못 미친다', x11: '약 11배',
    harsh: '세지고 푸르게 바뀐 빛', danger: '위험한 방사선이 될 수 있다',
    year1: '그곳의 1년', years11: '지구의 11년', isReal: '시간이 느려지는 것은 진짜',
  };

  function space(W, H) {
    ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = 'rgba(235, 240, 255, 0.45)';
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  function photo(im, T, from, { fx = 0.5, fy = 0.5, py = 0.5, z0 = 1, z1 = 1.06, len = 9 } = {}) {
    const W = canvas.width, H = canvas.height;
    if (!im) return;
    const z = z0 + (z1 - z0) * smooth(from, from + len, T);
    const cover = Math.max(W / im.width, H / im.height);
    const s = Math.max(cover * z, (py * H) / (fy * im.height), ((1 - py) * H) / ((1 - fy) * im.height));
    const w = im.width * s, h = im.height * s;
    const x = Math.min(0, Math.max(W - w, W / 2 - fx * w)), y = Math.min(0, Math.max(H - h, py * H - fy * h));
    ctx.drawImage(im, x, y, w, h);
    const g = ctx.createLinearGradient(0, H * 0.5, 0, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function glow(x, y, r, col, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)'); g.addColorStop(0.25, rgba(col, 0.95)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function ball(x, y, r, col, a = 1, sx = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(sx, 1 / Math.sqrt(sx));
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, rgba(col.map((c) => Math.min(255, c + 60)), 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.45), 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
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
  // A clock face whose hand has turned `turns` times.
  function clock(x, y, r, turns, col, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(10, 14, 24, 0.85)'; ctx.strokeStyle = rgba(col, 0.95); ctx.lineWidth = 2.5 * dpr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.5 * dpr;
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(t) * r * 0.82, y + Math.sin(t) * r * 0.82); ctx.lineTo(x + Math.cos(t) * r * 0.94, y + Math.sin(t) * r * 0.94); ctx.stroke();
    }
    const t = turns * Math.PI * 2 - Math.PI / 2;
    ctx.lineWidth = 3 * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(t) * r * 0.72, y + Math.sin(t) * r * 0.72); ctx.stroke();
    ctx.fillStyle = rgba(col, 1); ctx.beginPath(); ctx.arc(x, y, 3 * dpr, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // A drawn black hole as a thin disc of hot gas seen nearly edge-on, the way gravity bends its
  // light (the user, 2026-12-10: "가르강튀아.. 영화랑 좀 다르게 생겼는데?"): the disc's far half
  // behind the dark centre, the same far half's light bent up over the top and down under the
  // bottom as two glowing arcs, and the near half crossing in front. `spin` turns the streaks.
  function hole(x, y, r, T, spin = 0.2, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    glow(x, y, r * 3.2, ORANGE, 0.35);
    const disc = (from, to) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.12);
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = rgba([255, 225 - i * 30, 170 - i * 40], 0.9 - i * 0.18); ctx.lineWidth = (9 - i * 1.8) * dpr;
        ctx.beginPath(); ctx.arc(0, 0, r * (1.45 + i * 0.55), from, to); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 250, 235, 0.85)'; ctx.lineWidth = 2 * dpr;
      for (let i = 0; i < 8; i++) {
        const s0 = (T * spin * 3 + i * 0.8) % (Math.PI * 2);
        const a0 = Math.max(from, s0), a1 = Math.min(to, s0 + 0.3);
        if (a1 > a0) { ctx.beginPath(); ctx.arc(0, 0, r * 2.2, a0, a1); ctx.stroke(); }
      }
      ctx.restore();
    };
    disc(Math.PI, Math.PI * 2);
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    // The far half's light bent over the top (wide, bright) and under the bottom (thinner).
    ctx.save(); ctx.translate(x, y);
    const arc = (rx, ry, from, to, w, al) => {
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = rgba([255, 215 - i * 35, 150 - i * 45], al * (1 - i * 0.3)); ctx.lineWidth = (w - i * w * 0.3) * dpr;
        ctx.beginPath(); ctx.ellipse(0, 0, rx * (1 + i * 0.12), ry * (1 + i * 0.14), 0, from, to); ctx.stroke();
      }
    };
    arc(r * 1.55, r * 1.35, Math.PI, Math.PI * 2, 6, 0.95);
    arc(r * 1.3, r * 1.15, 0, Math.PI, 3.5, 0.8);
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.95)'; ctx.lineWidth = 1.5 * dpr;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.04, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    disc(0, Math.PI);
    ctx.restore();
  }
  function ring(x, y, r, col, a, dash = null, sy = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 2 * dpr;
    if (dash) ctx.setLineDash(dash.map((d) => d * dpr));
    ctx.beginPath(); ctx.ellipse(x, y, r, r * sy, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  // A stick figure, stretched `sy` times tall and squeezed thin.
  function person(x, y, h, sy = 1, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(1 / Math.sqrt(sy), sy);
    ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 2.5 * dpr / Math.sqrt(sy); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -h * 0.4, h * 0.1, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -h * 0.3); ctx.lineTo(0, h * 0.1); ctx.moveTo(-h * 0.18, -h * 0.15); ctx.lineTo(h * 0.18, -h * 0.15);
    ctx.moveTo(0, h * 0.1); ctx.lineTo(-h * 0.13, h * 0.42); ctx.moveTo(0, h * 0.1); ctx.lineTo(h * 0.13, h * 0.42); ctx.stroke();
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
    // (A short dip to black between lines; 2 stays on 1's clocks, 13 on 12's hole.)
    for (let n = 2; n <= 16; n++) { if (n === 2 || n === 13) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(16, Math.floor(T / 9) + 1));
    const from = L[line];
    const by = TOP, bh = low - 22 * dpr - TOP;
    const midY = by + bh / 2;
    frameAlpha = ctx.globalAlpha || 1;
    space(W, H);
    const cr = Math.min(W * 0.17, bh * 0.22);

    if (line <= 2) {
      // 1-2: the planet's clock creeping one hour while Earth's calendar runs seven years.
      const k = smooth(from + 1, from + 8, T), x1 = W * 0.28, x2 = W * 0.72, y = midY - 10 * dpr;
      clock(x1, y, cr, line === 1 ? k * 1 : 1, VIOLET);
      clock(x2, y, cr, line === 1 ? k * 7 * 4 : 28 + (T - from) * 0.8, EARTH);
      label(1, w.planet, x1, y - cr - 18 * dpr, rgba(VIOLET, 1), 12);
      label(2, w.earth, x2, y - cr - 18 * dpr, rgba(EARTH, 1), 12);
      label(3, w.hour1, x1, y + cr + 18 * dpr, '#ffffff', 15);
      label(4, line === 1 ? `${Math.round(k * 7)}${w.years7.replace(/\d+/, '')}` : w.years7, x2, y + cr + 18 * dpr, '#ffffff', 15);
      if (line === 1) label(5, w.film, W / 2, low, '#ffffff', 13, 'center', true);
      else {
        label(6, w.times60k, W / 2, low, rgba(GOLD, 1), 17, 'center', true);
        if (T > from + 4) label(7, w.really, W / 2, low + step, '#ffffff', 13, 'center', true);
      }
    } else if (line === 3) {
      // 3: Einstein.
      photo(art.einstein, T, from, { fx: 0.6, fy: 0.32, py: 0.34, z0: 1.05, z1: 1.12 });
      label(8, w.einstein, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(9, w.relativity, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 4) {
      photo(art.gps, T, from, { fx: 0.55, fy: 0.35, py: 0.32, z0: 1.05, z1: 1.12 });
      label(10, w.gps, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(11, w.us38, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 5) {
      // 5: the real spot and the place GPS would show, drifting more than 10 km apart.
      const k = smooth(from + 1.5, from + 7, T), y = midY;
      ctx.save(); ctx.strokeStyle = 'rgba(120, 140, 170, 0.25)'; ctx.lineWidth = 1 * dpr;
      for (let i = 0; i < 9; i++) { const xx = W * (0.05 + i * 0.112); ctx.beginPath(); ctx.moveTo(xx, by + bh * 0.1); ctx.lineTo(xx, by + bh * 0.9); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const yy = by + bh * (0.1 + i * 0.16); ctx.beginPath(); ctx.moveTo(W * 0.05, yy); ctx.lineTo(W * 0.95, yy); ctx.stroke(); }
      ctx.restore();
      const x0 = W * 0.25, x1 = W * 0.25 + W * 0.5 * k;
      glow(x0, y, 12 * dpr, CYAN, 1); glow(x1, y, 12 * dpr, RED, k > 0.05 ? 1 : 0);
      label(12, w.here, x0, y + 24 * dpr, rgba(CYAN, 1), 12);
      if (k > 0.5) { label(13, w.shown, x1, y + 24 * dpr, rgba(RED, 1), 12); arrow(x0 + 14 * dpr, y - 20 * dpr, x1 - 14 * dpr, y - 20 * dpr, GOLD, 1); }
      label(14, w.fixIt, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(15, w.km10, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 6) {
      // 6: a drawn black hole; light that comes too close bends in and never leaves.
      const x = W / 2, y = midY, r = Math.min(W * 0.12, bh * 0.14);
      hole(x, y, r, T);
      ring(x, y, r * 1.05, CYAN, smooth(from + 2, from + 3, T), [5, 4]);
      for (let i = 0; i < 3; i++) {
        const k = ((T - from) * 0.25 + i / 3) % 1, yy = y - r * (0.4 - i * 0.4);
        const xx = W * 0.05 + k * (x - r - W * 0.05);
        glow(xx, yy + (k > 0.8 ? (k - 0.8) * r * 2 * (i - 1) : 0), 4 * dpr, [255, 255, 220], 1 - smooth(0.85, 1, k));
      }
      label(16, w.horizon, x, y + r * 2.2, rgba(CYAN, 1), 13);
      label(17, w.noLight, W / 2, low, '#ffffff', 13, 'center', true);
    } else if (line === 7) {
      photo(art.m87, T, from, { fx: 0.5, fy: 0.5, py: 0.33, z0: 1.15, z1: 1.3 });
      label(18, w.m87, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3) label(19, w.ly55, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      label(20, w.shadow, W / 2, by + bh * 0.12, rgba(GOLD, 1), 13);
    } else if (line === 8) {
      // 8: Gargantua's horizon, about as wide as Earth's path round the Sun.
      const x = W / 2, y = midY, r = Math.min(W * 0.2, bh * 0.2);
      hole(x, y, r, T, 0.4);
      ring(x, y, r * 1.08, EARTH, smooth(from + 3, from + 4, T), [4, 4]);
      if (T > from + 3.5) label(21, w.sunSize, x + r * 1.15, y - r * 1.75, rgba(EARTH, 1), 12, 'left');
      label(22, w.gargantua, x, by + bh * 0.08, rgba(GOLD, 1), 15);
      label(23, w.sun1e8, W / 2, low, '#ffffff', 13, 'center', true);
    } else if (line === 9 || line === 10) {
      // 9: a small hole stretches a person apart; 10: a huge one only stretches a planet long.
      const k = smooth(from + 1.5, from + 7, T), y = midY;
      if (line === 9) {
        const r = Math.min(W * 0.05, bh * 0.06), x = W * 0.7;
        hole(x, y, r, T, 0.6);
        person(W * 0.32 + k * W * 0.12, y, bh * 0.22, 1 + k * 1.4);
        arrow(W * 0.32 + k * W * 0.12, y - bh * 0.22, W * 0.32 + k * W * 0.12, y - bh * 0.32, RED, k);
        arrow(W * 0.32 + k * W * 0.12, y + bh * 0.22, W * 0.32 + k * W * 0.12, y + bh * 0.32, RED, k);
        label(24, w.smallHole, x, y + r * 2.6, rgba(ORANGE, 1), 12);
        label(25, w.person, W * 0.2, by + bh * 0.1, '#ffffff', 12);
        label(26, w.torn, W / 2, low, rgba(RED, 1), 15, 'center', true);
      } else {
        const r = Math.min(W * 0.26, bh * 0.3), x = W * 0.92;
        hole(x, y, r, T, 0.2);
        ball(W * 0.3, y, Math.min(W * 0.07, bh * 0.09), EARTH, 1, 1 + 0.35 * k);
        label(27, w.bigHole, W * 0.75, by + bh * 0.08, rgba(ORANGE, 1), 12);
        label(28, w.stretched, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
      }
    } else if (line === 11) {
      // 11: no spin: the closest steady orbit sits three horizons out; its clock runs 1.4 times slow.
      const x = W / 2, y = midY, r = Math.min(W * 0.08, bh * 0.1);
      hole(x, y, r, T, 0);
      ring(x, y, r * 3, CYAN, 0.7, [5, 4], 0.4);
      const a = (T - from) * 1.2;
      ball(x + Math.cos(a) * r * 3, y + Math.sin(a) * r * 1.2, 6 * dpr, EARTH);
      label(29, w.noSpin, x, by + bh * 0.06, rgba(ORANGE, 1), 13);
      label(30, w.closest, x + r * 3, y + r * 1.6, rgba(CYAN, 1), 12, 'right');
      label(31, w.x14, W / 2, low, '#ffffff', 15, 'center', true);
    } else if (line === 12 || line === 13) {
      // 12: Thorne's hole spins at nearly the fastest; 13: the orbit closes in on the horizon.
      const x = W / 2, y = midY, r = Math.min(W * 0.08, bh * 0.1);
      hole(x, y, r, T, 2.5);
      const k = line === 13 ? smooth(from + 0.5, from + 4, T) : 0, ro = r * (3 - 1.8 * k);
      ring(x, y, ro, CYAN, 0.7, [5, 4], 0.4);
      const a = (T - from) * (1.2 + 3 * k);
      ball(x + Math.cos(a) * ro, y + Math.sin(a) * ro * 0.4, 6 * dpr, EARTH);
      for (let i = 0; i < 2; i++) { const t0 = T * 2 + i * Math.PI; arrow(x + Math.cos(t0) * r * 2.6, y + Math.sin(t0) * r * 0.7, x + Math.cos(t0 + 0.6) * r * 2.6, y + Math.sin(t0 + 0.6) * r * 0.7, GOLD, 0.8); }
      if (line === 12) {
        label(32, w.thorne, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 3) label(33, w.fastest, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      } else {
        label(34, w.nearHorizon, x, by + bh * 0.06, rgba(CYAN, 1), 12);
        label(35, w.tensK, W / 2, low, rgba(GOLD, 1), 17, 'center', true);
      }
    } else if (line === 14) {
      // 14: a hole fed by gas spins just under the fastest: about 11 times at its closest orbit.
      const x = W / 2, y = midY, r = Math.min(W * 0.08, bh * 0.1);
      hole(x, y, r, T, 1.6);
      ring(x, y, r * 1.6, CYAN, 0.7, [5, 4], 0.4);
      const a = (T - from) * 3;
      ball(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 0.64, 6 * dpr, EARTH);
      label(36, w.realSpin, x, by + bh * 0.06, rgba(ORANGE, 1), 13);
      label(37, w.almost, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(38, w.x11, W / 2, low + step, rgba(GOLD, 1), 17, 'center', true);
    } else if (line === 15) {
      // 15: starlight falling in turns harsh and blue on the planet.
      const r = Math.min(W * 0.26, bh * 0.3), x = W * 0.92, y = midY, px = W * 0.3;
      hole(x, y, r, T, 1.6);
      ball(px, y, Math.min(W * 0.06, bh * 0.08), EARTH);
      for (let i = 0; i < 5; i++) {
        const k = ((T - from) * 0.5 + i / 5) % 1, yy = by + bh * (0.15 + i * 0.17);
        const sx = W * 0.02, ex = px - 14 * dpr;
        const col = [Math.round(255 - 125 * k), Math.round(230 - 60 * k), 255];
        arrow(sx + (ex - sx) * k * 0.7, yy + (y - yy) * k * 0.7, sx + (ex - sx) * (k * 0.7 + 0.25), yy + (y - yy) * (k * 0.7 + 0.25), col, Math.sin(k * Math.PI), 1.5 + k * 3);
      }
      label(39, w.harsh, W / 2, low, rgba(BLUE, 1), 13, 'center', true);
      if (T > from + 4) label(40, w.danger, W / 2, low + step, rgba(RED, 1), 15, 'center', true);
    } else {
      // 16: a year near the hole against eleven on Earth.
      const k = smooth(from + 1, from + 7, T), x1 = W * 0.28, x2 = W * 0.72, y = midY - 10 * dpr;
      clock(x1, y, cr, k, VIOLET);
      clock(x2, y, cr, k * 11, EARTH);
      label(41, w.year1, x1, y + cr + 18 * dpr, rgba(VIOLET, 1), 14);
      label(42, w.years11, x2, y + cr + 18 * dpr, rgba(EARTH, 1), 14);
      label(43, w.isReal, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
