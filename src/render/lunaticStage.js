// Does the full Moon make people strange? (the user, 2026-11-29: "루나 얘기 .. 만들자",
// "그대로 만들어"; the captions checked by GPT). Painted backgrounds (GPT, assets/lunatic/*.webp)
// under the words and the charts, after the first, flat drawing was found poor ("너무 저렴하게
// 그리지마", "최악이네", "다시 그려라").
//   intro:  a full Moon over the hills; LUNATIC, its LUNA lit (Latin for the Moon); an old town
//           under a red Moon; a wolf on the hill.
//   tide:   the Moon pulls the near side of the Earth harder than the far side, and the seas
//           bulge (the Earth is 12,700 km across); in a library, a body 2 m tall feels almost no
//           difference, less than from a book 3 m over its head; the Moon pulls as hard when new.
//   claims: emergency visits and births in each of the Moon's eight shapes, all alike; 37
//           studies along a flat line.
//   memory: a month of small events: only the full Moon's night is remembered.
//   sleep:  bedtime later a few days before the full Moon (Casiraghi et al., 2021), more so
//           where there is no electric light; not every study found it.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  intro: [0, 40],
  tide: [40, 82],
  claims: [82, 116],
  memory: [116, 124],
  sleep: [124, 164],
};
export const END = 164;
// The course's seconds → the stage's own: the captions moved later where 하린's lines needed more
// room, the stage kept as drawn and stretched between them (as the aurora's). [course, stage] pairs.
export const KNOTS = [
  [0, 0],
  [48, 48],
  [59.88, 56],
  [67.88, 64],
  [76.51, 72],
  [94.51, 90],
  [103.69, 98],
  [111.96, 106],
  [123.87, 116],
  [134, 124],
  [142, 132],
  [150.71, 140],
  [161.47, 148],
  [177.47, 164],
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
// Within the parts: when each picture comes.
const INTRO = { town: 16, wolf: 24, ask: 32 };
const TIDE = { pull: 48, body: 56, book: 64, orbit: 72 };
const CLAIMS = { er: 90, studies: 98, births: 106 };
const SLEEP = { graph: 132, village: 140, other: 145, end: 148 };
// Everything is drawn above this share of the screen's height: the captions stand below.
const LOW = 0.7;
// (The game's clock and date stand at the upper left, down to 17% of the height: the paintings
// keep it dark and the cards start below it.)

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], MOON = [240, 236, 220], SEA = [110, 175, 255], ROSE = [255, 150, 170], SKY = [150, 190, 255];

export function createLunaticStage(canvas, { maxDpr = 2 } = {}) {
  const ctx = canvas.getContext('2d');
  const base = import.meta.env?.BASE_URL ?? './';
  let dpr = 1;
  function resize() {
    dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    canvas.width = Math.round((canvas.clientWidth || innerWidth) * dpr);
    canvas.height = Math.round((canvas.clientHeight || innerHeight) * dpr);
  }
  resize();

  // The painted backgrounds.
  const art = {};
  for (const name of ['hills', 'town', 'library', 'hospital', 'nursery', 'desk', 'bedroom', 'village']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/lunatic/${name}.webp`;
  }
  // A sphere made once from a map (the near side at the middle), lit from the left when lit.
  const discs = {};
  function disc(key, file, lit) {
    const img = new Image();
    img.onload = () => {
      const mw = 1024, mh = 512, size = 512;
      const src = document.createElement('canvas');
      src.width = mw; src.height = mh;
      const s = src.getContext('2d', { willReadFrequently: true });
      s.drawImage(img, 0, 0, mw, mh);
      const from = s.getImageData(0, 0, mw, mh).data;
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const d = c.getContext('2d');
      const out = d.createImageData(size, size);
      for (let j = 0; j < size; j++) {
        const y = 1 - ((j + 0.5) / size) * 2;
        for (let i = 0; i < size; i++) {
          const x = ((i + 0.5) / size) * 2 - 1;
          const r2 = x * x + y * y;
          if (r2 >= 1) continue;
          const z = Math.sqrt(1 - r2);
          // (The Earth turned to show the Pacific and Asia.)
          const lon = Math.atan2(x, z) + (key === 'earth' ? 2.3 : 0), lat = Math.asin(y);
          const u = Math.min(mw - 1, Math.floor((((0.5 + lon / (2 * Math.PI)) % 1) + 1) % 1 * mw));
          const v = Math.min(mh - 1, Math.floor((0.5 - lat / Math.PI) * mh));
          const k = (v * mw + u) * 4, o = (j * size + i) * 4;
          const light = lit(x, y, z);
          out.data[o] = Math.min(255, from[k] * light); out.data[o + 1] = Math.min(255, from[k + 1] * light); out.data[o + 2] = Math.min(255, from[k + 2] * light);
          out.data[o + 3] = 255 * Math.min(1, (1 - Math.sqrt(r2)) * 200);
        }
      }
      d.putImageData(out, 0, 0);
      discs[key] = c;
    };
    img.src = `${base}assets/${file}`;
  }
  disc('moon', 'planets/moon.webp', (x, y, z) => 0.78 + 0.35 * z);
  disc('earth', 'earth-day.webp', (x, y, z) => Math.max(0.12, Math.min(1.3, 0.35 + 1.1 * (-x * 0.6 + z * 0.8))));

  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 260 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // The emergency visits and births in the eight shapes: alike, but not quite equal.
  const er = Array.from({ length: 8 }, () => 0.86 + rnd() * 0.07);
  const born = Array.from({ length: 8 }, () => 0.86 + rnd() * 0.07);
  // 37 studies: where each lies about "no effect".
  const studies = Array.from({ length: 37 }, () => ({ x: rnd(), y: (rnd() + rnd() + rnd() - 1.5) * 0.5 }));
  // A month of small events: which days (0..29) had one.
  const events = Array.from({ length: 30 }, (_, d) => d === 14 || rnd() < 0.45);

  // Names on the screen.
  const names = document.createElement('div');
  names.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;font:600 13px system-ui,sans-serif;color:#e8ecf4;text-shadow:0 1px 4px #000, 0 0 10px rgba(0,0,0,0.8)';
  canvas.after(names);
  const pool = [];
  const used = new Set();
  function label(i, text, x, y, color = '#e8ecf4', size = 13, align = 'center') {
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
    el.style.opacity = '1';
    used.add(i);
  }
  const WORDS = {
    luna: '라틴어 루나 = 달', belief: '옛 믿음', really: '정말일까?',
    earth: '지구', moon: '달', across: '지름 1만 3천 km', near: '가까운 쪽: 세게', far: '먼 쪽: 약하게',
    body: '키 2m 남짓', same: '머리와 발: 거의 같은 당김', book: '책 한 권 (3m 위)', moonBar: '달', bookBar: '책 한 권', times: '달의 30배쯤',
    full: '보름달', newMoon: '보이지 않는 달', samePull: '당기는 힘은 같음',
    er: '응급실', crime: '범죄', erChart: '한 응급실 4년 · 약 15만 명', studies: '연구 37편', none: '뚜렷한 관계 없음', births: '출생 약 56만 건 (미국 노스캐롤라이나)',
    remembered: '기억에 남는 날', forgotten: '잊히는 날들',
    later: '늦게 잠듦', earlier: '일찍 잠듦', daysBefore: '보름달 3 → 5일 전', village: '전깃불 없는 마을', city: '도시',
    other: '같은 결과가 안 나온 연구도 있음', mad: '사람을 미치게 함: 근거 없음', sleep: '잠을 조금 늦춤: 그럴 수 있음',
  };

  // A painting over the whole screen, cut to fill it, slowly coming closer.
  function paint(name, T, from, alpha = 1, dim = 0) {
    const img = art[name];
    const W = canvas.width, H = canvas.height;
    const z = 1 + 0.04 * smooth(from, from + 20, T);
    const s = (img ? Math.max(W / img.width, H / img.height) : 1) * z;
    const w = (img?.width ?? W) * s, h = (img?.height ?? H) * s, x = (W - w) / 2, y = (H - h) * 0.4;
    // (Still loading: the stars meanwhile, not a black screen.)
    if (!img) space(W, H, T);
    else {
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.drawImage(img, x, y, w, h);
      if (dim > 0) { ctx.fillStyle = `rgba(4, 7, 16, ${dim})`; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
    }
    // (Where a point of the painting, as shares of its width and height, lies on the screen.)
    return (u, v) => [x + u * w, y + v * h];
  }
  // A night of stars for the drawn parts, a faint glow of the Milky Way across it.
  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#02040b'); g.addColorStop(0.5, '#081228'); g.addColorStop(1, '#03060f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const band = ctx.createLinearGradient(0, H * 0.75, W, H * 0.05);
    band.addColorStop(0.3, 'rgba(120, 140, 200, 0)'); band.addColorStop(0.5, 'rgba(140, 150, 210, 0.08)'); band.addColorStop(0.7, 'rgba(120, 140, 200, 0)');
    ctx.fillStyle = band; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.25 + 0.35 * (0.5 + 0.5 * Math.sin(T * 0.7 + ph))})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // The Moon at a shape: 0 new, 0.5 full (waxing: lit on the right).
  function moonAt(cx, cy, R, p, glow = 0) {
    if (glow > 0) {
      const h = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * (1.6 + glow));
      h.addColorStop(0, `rgba(255, 245, 220, ${0.35 * glow})`); h.addColorStop(1, 'rgba(255, 245, 220, 0)');
      ctx.fillStyle = h; ctx.beginPath(); ctx.arc(cx, cy, R * (1.6 + glow), 0, Math.PI * 2); ctx.fill();
    }
    if (discs.moon) ctx.drawImage(discs.moon, cx - R, cy - R, 2 * R, 2 * R);
    else { ctx.fillStyle = rgba(MOON, 1); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); }
    const k = Math.cos(2 * Math.PI * p);
    const flip = p > 0.5 ? -1 : 1;
    if (Math.abs(p - 0.5) > 0.004) {
      ctx.fillStyle = 'rgba(8, 10, 18, 0.88)';
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = -Math.PI / 2 - (i / 40) * Math.PI;
        ctx.lineTo(cx + flip * R * Math.cos(t), cy + R * Math.sin(t));
      }
      for (let i = 0; i <= 40; i++) {
        const t = Math.PI / 2 - (i / 40) * Math.PI;
        ctx.lineTo(cx + flip * R * k * Math.cos(t), cy + R * Math.sin(t));
      }
      ctx.fill();
    }
  }
  function earthAt(cx, cy, R) {
    const h = ctx.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.25);
    h.addColorStop(0, 'rgba(120, 180, 255, 0.45)'); h.addColorStop(1, 'rgba(120, 180, 255, 0)');
    ctx.fillStyle = h; ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.fill();
    if (discs.earth) ctx.drawImage(discs.earth, cx - R, cy - R, 2 * R, 2 * R);
    else { ctx.fillStyle = '#1f4f7a'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); }
  }
  // A glowing arrow.
  function arrow(x0, y0, x1, y1, col, a = 1, w = 3) {
    const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0), hd = Math.min(14 * dpr, len * 0.45);
    ctx.save();
    ctx.shadowColor = rgba(col, 0.9 * a); ctx.shadowBlur = 10 * dpr;
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, rgba(col, 0.15 * a)); g.addColorStop(1, rgba(col, a));
    ctx.strokeStyle = g; ctx.lineWidth = w * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - hd * 0.6 * Math.cos(ang), y1 - hd * 0.6 * Math.sin(ang)); ctx.stroke();
    ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - hd * Math.cos(ang - 0.42), y1 - hd * Math.sin(ang - 0.42));
    ctx.lineTo(x1 - hd * 0.7 * Math.cos(ang), y1 - hd * 0.7 * Math.sin(ang));
    ctx.lineTo(x1 - hd * Math.cos(ang + 0.42), y1 - hd * Math.sin(ang + 0.42)); ctx.fill();
    ctx.restore();
  }
  function round(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // A dark glass card for a chart.
  function card(x, y, w, h, a = 1) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)'; ctx.shadowBlur = 24 * dpr;
    round(x, y, w, h, 16 * dpr);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, `rgba(18, 26, 52, ${0.82 * a})`); g.addColorStop(1, `rgba(8, 12, 28, ${0.88 * a})`);
    ctx.fillStyle = g; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.14 * a})`; ctx.lineWidth = 1 * dpr; ctx.stroke();
    ctx.restore();
  }
  // A bar chart over the eight shapes inside a card, the full Moon's bar in gold, a dashed
  // line at their average.
  function shapes(W, H, vals, k, col, title, y0, titleI, fullI, w) {
    const cx0 = W * 0.06, cw = W * 0.88, ch = H * 0.43;
    card(cx0, y0, cw, ch);
    label(titleI, title, W / 2, y0 + 22 * dpr, '#eef2fa', 13);
    const x0 = cx0 + cw * 0.06, x1 = cx0 + cw * 0.94, top = y0 + ch * 0.2, bottom = y0 + ch * 0.76;
    const step = (x1 - x0) / 8, bw = step * 0.56;
    ctx.strokeStyle = 'rgba(220, 230, 255, 0.08)'; ctx.lineWidth = 1 * dpr;
    for (let i = 0; i <= 4; i++) { const y = bottom - ((bottom - top) * i) / 4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
    vals.forEach((v, i) => {
      const x = x0 + step * (i + 0.5), h = (bottom - top) * v * smooth(i * 0.06, i * 0.06 + 0.5, k);
      if (h <= 1) return;
      const c = i === 4 ? GOLD : col;
      const g = ctx.createLinearGradient(0, bottom - h, 0, bottom);
      g.addColorStop(0, rgba(c, 0.95)); g.addColorStop(1, rgba(c, 0.25));
      ctx.save();
      ctx.shadowColor = rgba(c, 0.55); ctx.shadowBlur = 12 * dpr;
      round(x - bw / 2, bottom - h, bw, h, Math.min(bw / 2, 6 * dpr));
      ctx.fillStyle = g; ctx.fill();
      ctx.restore();
    });
    // The average.
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const ay = bottom - (bottom - top) * avg;
    const line = smooth(0.85, 1, k);
    if (line > 0) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 * line})`; ctx.setLineDash([5 * dpr, 5 * dpr]); ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath(); ctx.moveTo(x0, ay); ctx.lineTo(x1, ay); ctx.stroke(); ctx.setLineDash([]);
    }
    for (let i = 0; i < 8; i++) moonAt(x0 + step * (i + 0.5), bottom + bw * 0.62 + 6 * dpr, bw * 0.36, i / 8);
    if (k > 0.9) label(fullI, w.full, x0 + step * 4.5, bottom + bw * 1.35 + 14 * dpr, rgba(GOLD, 1), 11);
  }
  // A person standing, drawn as a soft silhouette: feet at (x, y), this tall.
  function person(x, y, tall, col) {
    const u = tall / 100;
    ctx.save();
    ctx.translate(x, y); ctx.scale(u, u);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, -91, 6.5, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-3, -83); ctx.lineTo(3, -83); ctx.lineTo(4, -80);
    ctx.quadraticCurveTo(13, -78, 13, -70); ctx.lineTo(14, -44); ctx.quadraticCurveTo(14, -41, 11, -41); ctx.lineTo(10, -60);
    ctx.lineTo(9, -46); ctx.lineTo(8, -2); ctx.quadraticCurveTo(8, 0, 4, 0); ctx.lineTo(2, -38); ctx.lineTo(-2, -38); ctx.lineTo(-4, 0);
    ctx.quadraticCurveTo(-8, 0, -8, -2); ctx.lineTo(-9, -46); ctx.lineTo(-10, -60); ctx.lineTo(-11, -41); ctx.quadraticCurveTo(-14, -41, -14, -44);
    ctx.lineTo(-13, -70); ctx.quadraticCurveTo(-13, -78, -4, -80); ctx.closePath(); ctx.fill();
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
    // Dips to black between the parts.
    // (Lit from the moment the stage comes up, 2 s before the course's start: a late fade-in
    // left the start black, the user, 2026-11-29: "앞부분에 검은 화면이 나온다".)
    let fade = smooth(-2, -1.2, T) * (1 - smooth(END - 1.5, END, T));
    for (const d of [PARTS.tide[0], TIDE.body, TIDE.orbit, PARTS.claims[0], PARTS.memory[0], PARTS.sleep[0], SLEEP.graph, SLEEP.end]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;

    if (inside(PARTS.intro, T)) {
      // The hills, the old town crossing in while the belief is told, then the hills again.
      paint('hills', T, 0);
      const town = smooth(INTRO.town - 1, INTRO.town + 1, T) * (1 - smooth(INTRO.wolf - 1, INTRO.wolf + 1, T));
      if (town > 0) paint('town', T, INTRO.town - 1, town);
      // LUNATIC, then its LUNA lit.
      const word = smooth(1.5, 3, T) * (1 - smooth(INTRO.town - 1.5, INTRO.town - 0.5, T));
      if (word > 0) {
        const fs = Math.round(S * 0.14), y = H * 0.48;
        ctx.save();
        ctx.font = `700 ${fs}px Georgia, 'Times New Roman', serif`;
        ctx.textBaseline = 'middle';
        const full = ctx.measureText('LUNATIC').width, luna = ctx.measureText('LUNA').width;
        const x0 = W / 2 - full / 2;
        const lit = smooth(8.5, 10, T);
        ctx.globalAlpha = fade * word;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'; ctx.shadowBlur = 18 * dpr;
        const g = ctx.createLinearGradient(0, y - fs / 2, 0, y + fs / 2);
        g.addColorStop(0, `rgb(${250}, ${248 - 20 * lit}, ${240 - 110 * lit})`); g.addColorStop(1, `rgb(${225 + 30 * lit}, ${220 - 40 * lit}, ${210 - 130 * lit})`);
        ctx.fillStyle = g; ctx.fillText('LUNA', x0, y);
        if (lit > 0) { ctx.shadowColor = rgba(GOLD, 0.8 * lit); ctx.shadowBlur = 26 * dpr; ctx.fillText('LUNA', x0, y); ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'; ctx.shadowBlur = 18 * dpr; }
        ctx.fillStyle = `rgba(235, 235, 240, ${1 - 0.65 * lit})`;
        ctx.fillText('TIC', x0 + luna, y);
        ctx.restore();
        if (lit > 0.5) label(1, w.luna, x0 + luna / 2, y + fs * 0.72, rgba(GOLD, 1), 14);
      }
      if (town > 0.5) label(2, w.belief, W / 2, H * 0.33, '#ffc9a8', 15);
      if (T > INTRO.ask + 0.5) label(3, w.really, W / 2, H * 0.47, rgba(GOLD, 1), 22);
    } else if (inside(PARTS.tide, T)) {
      if (T < TIDE.body) {
        space(W, H, T);
        // The Earth and its seas, the Moon at the right.
        const ex = W * 0.4, ey = H * 0.42, R = S * 0.2;
        const mx = W * 0.88, mR = S * 0.06;
        const bulge = smooth(42, 47, T), pulse = 0.5 + 0.5 * Math.sin(T * 1.6);
        const sea = ctx.createRadialGradient(ex, ey, R * 0.8, ex, ey, R * 1.35);
        sea.addColorStop(0, rgba(SEA, 0.55)); sea.addColorStop(1, rgba(SEA, 0));
        ctx.save(); ctx.translate(ex, ey); ctx.scale(1 + 0.3 * bulge, 1 - 0.03 * bulge);
        ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(0, 0, R * (1.12 + 0.02 * pulse), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        earthAt(ex, ey, R);
        moonAt(mx, ey, mR, 0.5, 0.6);
        label(10, w.earth, ex, ey + R * 1.45, '#cfe0ff');
        label(11, w.moon, mx, ey + mR + 18 * dpr, '#e8e4d8');
        // The pull on the near side, the middle and the far side.
        const pull = smooth(TIDE.pull, TIDE.pull + 1.5, T);
        if (pull > 0) {
          const ay = Math.max(ey - R * 1.55, TOP + 20 * dpr);
          arrow(ex + R * 0.95, ay, ex + R * 0.95 + R * 0.95 * pull, ay, GOLD, pull, 4);
          arrow(ex - R * 0.15, ay, ex - R * 0.15 + R * 0.65 * pull, ay, GOLD, 0.8 * pull, 3.2);
          arrow(ex - R * 1.25, ay, ex - R * 1.25 + R * 0.4 * pull, ay, GOLD, 0.6 * pull, 2.4);
          label(12, w.near, ex + R * 1.45, ay - 20 * dpr, rgba(GOLD, 1), 12);
          label(13, w.far, ex - R * 1.05, ay - 20 * dpr, rgba(GOLD, 0.85), 12);
          ctx.strokeStyle = `rgba(220, 230, 255, ${0.5 * pull})`; ctx.lineWidth = 1 * dpr; ctx.setLineDash([4 * dpr, 4 * dpr]);
          ctx.beginPath(); ctx.moveTo(ex - R, ey + R * 1.2); ctx.lineTo(ex + R, ey + R * 1.2); ctx.stroke(); ctx.setLineDash([]);
          label(14, w.across, ex, ey + R * 1.75, '#cfe0ff', 12);
        }
      } else if (T < TIDE.orbit) {
        // In the library: the body pulled alike at head and feet; then the book over its head.
        const at = paint('library', T, TIDE.body, 1, 0.15);
        // (The reader in the painting: head at 34% of its height, feet at 60.5%, the book on
        // the top shelf at 38%, 15%.)
        const head = at(0.32, 0.34)[1], foot = at(0.32, 0.605)[1];
        const L = S * 0.3, x0 = at(0.44, 0)[0];
        const on = smooth(TIDE.body + 0.5, TIDE.body + 2, T);
        arrow(x0, head + H * 0.02, x0 + L * on, head + H * 0.02, GOLD, on, 4);
        arrow(x0, foot - H * 0.03, x0 + L * on * 0.998, foot - H * 0.03, GOLD, on, 4);
        if (on > 0.5) {
          label(20, w.body, x0 + L / 2, (head + foot) / 2 + 14 * dpr, '#dfe8ff', 12);
          label(21, w.same, x0 + L / 2, (head + foot) / 2 - 8 * dpr, rgba(GOLD, 1), 13);
        }
        const book = smooth(TIDE.book, TIDE.book + 1.5, T);
        if (book > 0) {
          // The book on the top shelf, ringed in gold.
          const [bx0, by] = at(0.383, 0.15);
          ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.9 * book); ctx.lineWidth = 2.5 * dpr; ctx.shadowColor = rgba(GOLD, 0.9); ctx.shadowBlur = 14 * dpr;
          ctx.beginPath(); ctx.ellipse(bx0, by, S * 0.06, S * 0.075, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          label(22, w.book, bx0 + S * 0.13, by, '#ffe2b0', 12, 'left');
          // How hard each stretches the body: the Moon's bar, the book's thirty times longer.
          const cy0 = H * 0.585, cw = W * 0.88, cx0 = W * 0.06;
          card(cx0, cy0, cw, H * 0.105, book);
          const bx = cx0 + W * 0.2, unit = (cw - W * 0.36) / 30, y1 = cy0 + H * 0.033, y2 = cy0 + H * 0.072;
          const grow = smooth(TIDE.book + 1, TIDE.book + 3.5, T);
          ctx.fillStyle = rgba(MOON, 0.95); round(bx, y1 - 5 * dpr, Math.max(3 * dpr, unit), 10 * dpr, 3 * dpr); ctx.fill();
          ctx.save(); ctx.shadowColor = 'rgba(255, 150, 110, 0.7)'; ctx.shadowBlur = 10 * dpr;
          const g = ctx.createLinearGradient(bx, 0, bx + unit * 30, 0);
          g.addColorStop(0, '#ff9a6e'); g.addColorStop(1, '#ffcf8a');
          ctx.fillStyle = g; round(bx, y2 - 5 * dpr, Math.max(3 * dpr, unit * 30 * grow), 10 * dpr, 5 * dpr); ctx.fill(); ctx.restore();
          label(23, w.moonBar, bx - 10 * dpr, y1, '#e8e4d8', 12, 'right');
          label(24, w.bookBar, bx - 10 * dpr, y2, '#ffd9b8', 12, 'right');
          if (grow > 0.9) label(25, w.times, bx + unit * 30 + 8 * dpr, y2, '#ffd9b8', 12, 'left');
        }
      } else {
        // The Moon round the Earth, the Sun's light from the left: full and new, the same pull.
        space(W, H, T);
        // (No bigger than leaves its name under the corner clock.)
        const ex = W / 2, ey = H * 0.42, r = Math.min(S * 0.34, ey - TOP - 22 * dpr), R = S * 0.075;
        const sun = ctx.createRadialGradient(-W * 0.2, ey, 0, -W * 0.2, ey, W * 0.6);
        sun.addColorStop(0, 'rgba(255, 220, 150, 0.35)'); sun.addColorStop(1, 'rgba(255, 220, 150, 0)');
        ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(220, 230, 255, 0.22)'; ctx.lineWidth = 1.2 * dpr; ctx.setLineDash([3 * dpr, 6 * dpr]);
        ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        earthAt(ex, ey, R);
        label(30, w.earth, ex, ey + R + 16 * dpr, '#cfe0ff', 12);
        const a = Math.PI + ((T - TIDE.orbit) / 10) * Math.PI * 2;
        const mx = ex + r * Math.cos(a), my = ey + r * Math.sin(a);
        const p = (((a / (2 * Math.PI)) % 1) + 1) % 1;
        moonAt(mx, my, S * 0.045, (p + 0.5) % 1, 0.3);
        arrow(ex + (R + 6 * dpr) * Math.cos(a), ey + (R + 6 * dpr) * Math.sin(a), mx - S * 0.06 * Math.cos(a), my - S * 0.06 * Math.sin(a), GOLD, 0.95, 3);
        // (Under the Earth's name where the orbit is drawn small.)
        const nameY = ey + Math.max(S * 0.085, R + 38 * dpr);
        label(31, w.full, ex + r + S * 0.02, nameY, rgba(GOLD, 1), 12, 'left');
        label(32, w.newMoon, ex - r + 8 * dpr, nameY, '#aab6cc', 12, 'left');
        label(33, w.samePull, ex, ey - r - 22 * dpr, rgba(GOLD, 1), 14);
      }
    } else if (inside(PARTS.claims, T)) {
      if (T < CLAIMS.er) {
        paint('hospital', T, PARTS.claims[0]);
        label(40, `${w.er} · ${w.crime}`, W / 2, TOP, '#ffffff', 16);
      } else if (T < CLAIMS.studies) {
        paint('hospital', T, PARTS.claims[0], 1, 0.35);
        shapes(W, H, er, smooth(CLAIMS.er, CLAIMS.er + 3, T), SKY, w.erChart, H * 0.2, 42, 43, w);
      } else if (T < CLAIMS.births) {
        paint('hospital', T, PARTS.claims[0], 1, 0.35);
        // 37 studies, scattered both sides of nothing.
        const cx0 = W * 0.06, cw = W * 0.88, y0 = H * 0.2, ch = H * 0.43;
        card(cx0, y0, cw, ch);
        label(44, w.studies, W / 2, y0 + 22 * dpr, '#eef2fa', 13);
        const x0 = cx0 + cw * 0.08, x1 = cx0 + cw * 0.92, my = y0 + ch * 0.52, span = ch * 0.3;
        const k = smooth(CLAIMS.studies, CLAIMS.studies + 3, T);
        studies.forEach((s, i) => {
          if (i / 37 > k) return;
          const x = x0 + (x1 - x0) * s.x, y = my - span * s.y;
          ctx.save(); ctx.shadowColor = rgba(SKY, 0.8); ctx.shadowBlur = 8 * dpr;
          ctx.fillStyle = rgba(SKY, 0.95); ctx.beginPath(); ctx.arc(x, y, 4 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        });
        const line = smooth(CLAIMS.studies + 3, CLAIMS.studies + 4.5, T);
        ctx.save(); ctx.shadowColor = rgba(GOLD, 0.8); ctx.shadowBlur = 10 * dpr;
        ctx.strokeStyle = rgba(GOLD, 0.95 * line); ctx.lineWidth = 3 * dpr;
        ctx.beginPath(); ctx.moveTo(x0, my); ctx.lineTo(x0 + (x1 - x0) * line, my); ctx.stroke(); ctx.restore();
        if (line > 0.9) label(45, w.none, W / 2, y0 + ch - 24 * dpr, rgba(GOLD, 1), 14);
      } else {
        paint('nursery', T, CLAIMS.births, 1, 0.35);
        shapes(W, H, born, smooth(CLAIMS.births + 1.5, CLAIMS.births + 4.5, T), ROSE, w.births, H * 0.2, 46, 47, w);
      }
    } else if (inside(PARTS.memory, T)) {
      paint('desk', T, PARTS.memory[0], 1, 0.2);
      // A month on a paper card: small events here and there; only the full Moon's stays.
      const cols = 7, rows = 5, cx0 = W * 0.08, y0 = H * 0.2, cw = W * 0.84, ch = H * 0.42;
      ctx.save(); ctx.shadowColor = 'rgba(0, 0, 0, 0.6)'; ctx.shadowBlur = 20 * dpr;
      round(cx0, y0, cw, ch, 10 * dpr); ctx.fillStyle = 'rgba(244, 236, 218, 0.94)'; ctx.fill(); ctx.restore();
      const gx = cx0 + cw * 0.04, gy = y0 + ch * 0.06, cellW = (cw * 0.92) / cols, cellH = (ch * 0.88) / rows;
      const forget = smooth(119, 122, T);
      for (let d = 0; d < 30; d++) {
        const x = gx + (d % cols) * cellW, y = gy + Math.floor(d / cols) * cellH;
        ctx.strokeStyle = 'rgba(90, 70, 50, 0.25)'; ctx.lineWidth = 1 * dpr; ctx.strokeRect(x, y, cellW, cellH);
        ctx.fillStyle = 'rgba(90, 70, 50, 0.55)'; ctx.font = `600 ${Math.round(9 * dpr)}px system-ui, sans-serif`; ctx.textBaseline = 'top';
        ctx.fillText(String(d + 1), x + 3 * dpr, y + 3 * dpr);
        if (d === 14) moonAt(x + cellW * 0.62, y + cellH * 0.32, cellH * 0.16, 0.5);
        if (!events[d]) continue;
        const keep = d === 14 ? 1 : 1 - forget;
        ctx.fillStyle = d === 14 ? `rgba(200, 60, 50, ${keep})` : `rgba(200, 80, 60, ${0.75 * keep})`;
        ctx.beginPath(); ctx.arc(x + cellW * 0.5, y + cellH * 0.66, (d === 14 ? 6 : 4.5) * dpr, 0, Math.PI * 2); ctx.fill();
        if (d === 14) {
          ctx.save(); ctx.strokeStyle = `rgba(210, 60, 40, ${0.7 + 0.3 * forget})`; ctx.lineWidth = 2.5 * dpr;
          ctx.beginPath(); ctx.ellipse(x + cellW / 2, y + cellH / 2, cellW * 0.6, cellH * 0.6, -0.1, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
      }
      if (forget > 0.5) {
        label(50, w.remembered, W * 0.3, y0 + ch + 20 * dpr, '#ffb49a', 12);
        label(51, w.forgotten, W * 0.7, y0 + ch + 20 * dpr, '#cfd6e6', 12);
      }
    } else if (inside(PARTS.sleep, T)) {
      if (T < SLEEP.graph) {
        paint('bedroom', T, PARTS.sleep[0]);
        // Moonlight breathing over the bed, and the z's rising.
        const glow = 0.06 + 0.04 * Math.sin(T * 0.9);
        const g = ctx.createRadialGradient(W * 0.55, H * 0.5, 0, W * 0.55, H * 0.5, W * 0.6);
        g.addColorStop(0, `rgba(200, 215, 255, ${glow})`); g.addColorStop(1, 'rgba(200, 215, 255, 0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 3; i++) {
          const k = (T * 0.4 + i / 3) % 1;
          ctx.fillStyle = `rgba(230, 236, 255, ${0.85 * Math.sin(Math.PI * k)})`;
          ctx.font = `italic 600 ${Math.round((13 + 10 * k) * dpr)}px Georgia, serif`;
          ctx.fillText('z', W * 0.3 + k * S * 0.14, H * 0.42 - k * S * 0.22);
        }
      } else {
        paint('village', T, SLEEP.graph, 1, 0.45);
        // Bedtime across the Moon's month: later a few days before the full Moon.
        const cx0 = W * 0.06, cw = W * 0.88, y0 = H * 0.2, ch = H * 0.43;
        const before = T < SLEEP.end;
        if (before) {
          card(cx0, y0, cw, ch);
          const x0 = cx0 + cw * 0.08, x1 = cx0 + cw * 0.94, top = y0 + ch * 0.2, bot = y0 + ch * 0.7, mid = (top + bot) / 2;
          const day = (d) => x0 + ((d + 15) / 30) * (x1 - x0);
          ctx.strokeStyle = 'rgba(220, 230, 255, 0.25)'; ctx.lineWidth = 1 * dpr;
          ctx.beginPath(); ctx.moveTo(x0, mid); ctx.lineTo(x1, mid); ctx.stroke();
          for (const [d, p] of [[-15, 0], [-7.5, 0.25], [0, 0.5], [7.5, 0.75], [15, 0]]) moonAt(day(d), bot + ch * 0.1, ch * 0.035, p, d === 0 ? 0.3 : 0);
          label(60, w.later, x0, top - 12 * dpr, '#cfe0ff', 11, 'left');
          label(61, w.earlier, x0, bot - 2 * dpr, '#9aa6bd', 11, 'left');
          const curve = (amp, k, col, width) => {
            ctx.save(); ctx.shadowColor = rgba(col, 0.7); ctx.shadowBlur = 10 * dpr;
            ctx.strokeStyle = rgba(col, 0.95); ctx.lineWidth = width * dpr; ctx.lineCap = 'round'; ctx.beginPath();
            for (let i = 0; i <= 120 * k; i++) {
              const d = -15 + (i / 120) * 30;
              const y = mid - amp * (bot - top) * 0.45 * Math.cos(((d + 4) / 29.5) * Math.PI * 2);
              i ? ctx.lineTo(day(d), y) : ctx.moveTo(day(d), y);
            }
            ctx.stroke(); ctx.restore();
          };
          const k = smooth(SLEEP.graph + 0.5, SLEEP.graph + 4, T);
          const village = smooth(SLEEP.village, SLEEP.village + 2, T);
          curve(0.45, k, SKY, 3);
          if (village > 0) curve(1, village, GOLD, 3.5);
          if (k > 0.9) {
            ctx.strokeStyle = rgba(GOLD, 0.5); ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.lineWidth = 1 * dpr;
            ctx.beginPath(); ctx.moveTo(day(-4), top); ctx.lineTo(day(-4), bot); ctx.stroke(); ctx.setLineDash([]);
            label(62, w.daysBefore, day(-4), y0 + 22 * dpr, rgba(GOLD, 1), 12);
            label(63, w.full, day(0), bot + ch * 0.2, rgba(GOLD, 1), 11);
          }
          if (village > 0.5) {
            label(64, w.village, day(-4) - 8 * dpr, top + (bot - top) * 0.05, rgba(GOLD, 1), 11, 'right');
            label(65, w.city, day(9), mid - (bot - top) * 0.12, '#b8cdf5', 11, 'left');
          }
          if (T > SLEEP.other) label(66, w.other, W / 2, y0 + ch + 18 * dpr, '#dfe4ee', 12);
        } else {
          // (The end: the hills again, the two answers.)
          paint('hills', T, SLEEP.end, smooth(SLEEP.end, SLEEP.end + 1, T));
          if (T > SLEEP.end + 1) {
            const pill = (i, text, y, col) => {
              ctx.save(); ctx.font = `600 ${Math.round(14 * dpr)}px system-ui, sans-serif`;
              const tw = ctx.measureText(text).width + 32 * dpr; ctx.restore();
              card(W / 2 - tw / 2, y - 17 * dpr, tw, 34 * dpr);
              label(i, text, W / 2, y, col, 14);
            };
            pill(67, w.mad, H * 0.5, '#ffb8b8');
            pill(68, w.sleep, H * 0.57, rgba(GOLD, 1));
          }
        }
      }
    }
    ctx.globalAlpha = 1;
    pool.forEach((el, i) => { if (el && !used.has(i)) el.style.opacity = '0'; });
    names.style.opacity = String(fade);
  }
  return { update, resize, dispose: () => names.remove() };
}
