// Are the colours in space photos real? (the user, 2026-12-08: "1번 색은 진짜일까 만들어"; the
// captions checked by GPT, assets/codex/spaceColor/check1-answer.md → check2-answer.md). Webb sees
// in infrared, which no eye sees, so its pictures are given colours: the farther infrared red, the
// nearer blue, in the rainbow's order. The heart is the Cat's Head in the Carina Nebula seen three
// ways in October 2026 (Hubble in visible light, Webb NIRCam, Webb MIRI; ESA/Webb, CC BY 4.0).
// Also Webb's October 2026 picture of the month (ESA/Webb, CC BY 4.0) and the whole Carina Nebula
// (ESO, CC BY 4.0). Drawn: the eye and Webb on a band of light, a rainbow with the infrared beyond
// red, the infrared → colour key, a size ladder (pillar 7, Carina 300, Milky Way 100,000
// light-years; the galaxy shrunk to the Earth makes the pillar about 900 m, nine football pitches)
// and the faint smudge a naked eye sees.
//   question: Webb's bright picture: would the eye see these colours? Webb sees infrared.
//   infrared: beyond the rainbow's red; no colour of its own; the colour key; not decoration.
//   cat:      the Cat's Head three ways; 7,500 light-years off; 7 light-years long; the ladder.
//   compare:  Hubble's brown dust; its colours are chosen too; infrared through the dust.
//   eye:      a faint smudge to the eye; colours carried over from light we cannot see.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  question: [0, 18],
  infrared: [18, 54],
  cat: [54, 99],
  compare: [99, 126],
  eye: [126, 144],
};
export const END = 144;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [
  [0, 0],
  [8.74, 9],
  [15.24, 18],
  [23.81, 27],
  [32.18, 36],
  [40.55, 45],
  [48.21, 54],
  [57.45, 63],
  [65.65, 72],
  [73.47, 81],
  [80.4, 90],
  [88.34, 99],
  [95.62, 108],
  [102.51, 117],
  [112.05, 126],
  [119.77, 135],
  [129.18, END],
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
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], IR = [150, 40, 40];
// The rainbow, outside in.
const BOW = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#32ade6', '#3a5bff', '#8e44ad'];
// The three panels of catThree.webp (Hubble, NIRCam, MIRI): x and width in its pixels.
const PANELS = [[4, 528], [535, 528], [1068, 528]];

export function createSpaceColorStage(canvas, { maxDpr = 2 } = {}) {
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
  const SRC = { three: 'catThree', hubble: 'catHubble', nircam: 'catNircam', brewing: 'brewing', carina: 'carina' };
  for (const [name, file] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => {
      art[name] = img;
      // A grey copy of NIRCam's picture (the light before colour is given) and a tiny copy of
      // Carina that, drawn large, is the eye's blur: made by hand, as not every phone's canvas
      // has filters.
      if (name === 'nircam') {
        const c = document.createElement('canvas'), s = Math.min(1, 900 / img.height);
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
        const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
        for (let i = 0; i < p.length; i += 4) { const y = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]; p[i] = p[i + 1] = p[i + 2] = y; }
        g.putImageData(d, 0, 0);
        art.nircamGrey = c;
      }
      if (name === 'carina') {
        const c = document.createElement('canvas'); c.width = 14; c.height = 14;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0, 14, 14);
        const d = g.getImageData(0, 0, 14, 14), p = d.data;
        for (let i = 0; i < p.length; i += 4) { const y = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]; p[i] = p[i + 1] = p[i + 2] = y; }
        g.putImageData(d, 0, 0);
        art.smudge = c;
      }
    };
    img.src = `${base}assets/spaceColor/${file}.webp`;
  }

  let seed = 71;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);
  const armDots = Array.from({ length: 900 }, () => [rnd(), rnd(), rnd()]);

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
    years: '{}년째',
    webbPhoto: '제임스 웹의 사진 · 2026년 10월', sameColor: '눈으로 보아도 이런 색일까?',
    eye: '사람 눈', webb: '웹', visible: '보이는 빛', infrared: '적외선', unseen: '사람 눈에 안 보이는 빛', webbIr: '웹은 적외선으로 본다',
    beyondRed: '빨강 바깥', rainbowIr: '무지개의 빨강 바깥에 있는 빛', thermometer: '이마 체온계도 적외선으로 잰다',
    noColor: '찍은 그대로는 눈에 보이는 색이 없다', painted: '과학자들이 색을 입힌다',
    nearIr: '덜 먼 적외선', farIr: '더 먼 적외선', key: '덜 먼 것은 파랗게, 더 먼 것은 빨갛게', bowOrder: '무지개 순서 그대로',
    notDeco: '꾸며 낸 장식이 아니다', carried: '보이지 않는 빛을 읽기 쉽게 옮긴 것',
    hubble: '허블', nircam: '웹 근적외선', miri: '웹 중적외선', samePlace: '용골자리 성운의 같은 곳 · 2026년 10월', catHead: '고양이 머리라 불리는 먼지 기둥',
    far: '지구에서 약 7,500광년', cat: '고개를 돌린 고양이 같은 기둥',
    sevenLy: '약 7광년', pillarLong: '기둥 길이 약 7광년', lightSeven: '빛도 끝에서 끝까지 약 7년',
    carina: '용골자리 성운 · 약 300광년', milkyWay: '우리 은하 · 약 10만 광년', dot: '용골자리 성운은 그 안의 작은 점',
    shrink: '우리 은하를 지구만 하게 줄이면', m900: '약 900m', pitches: '기둥은 축구장 아홉 개쯤',
    hubbleNear: '허블 · 사람 눈에 가까운 빛', brown: '짙은 갈색 먼지 덩어리',
    oxygen: '산소', hydrogen: '수소', sulfur: '황', chosen: '내는 빛을 골라 색으로 나타냈다',
    through: '적외선은 먼지를 더 잘 지나온다', inside: '기둥 속 모양과 가려졌던 별들',
    nakedEye: '맨눈으로 보면', smudge: '희미한 얼룩일 뿐',
    carriedColor: '보이지 않는 빛을 옮긴 색', seeUnseen: '눈으로 못 보는 우주를 본다',
  };

  function space(W, H) {
    ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = 'rgba(235, 240, 255, 0.45)';
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A picture covering the whole screen, slowly closing in; sx, sw: a strip of it (catThree's panels).
  function photo(im, T, from, { fx = 0.5, fy = 0.5, py = 0.5, z0 = 1, z1 = 1.06, len = 9, sx = 0, sw = 0, clipX = 0 } = {}) {
    const W = canvas.width, H = canvas.height;
    if (!im) return null;
    const iw = sw || im.width, ih = im.height;
    const z = z0 + (z1 - z0) * smooth(from, from + len, T);
    const cover = Math.max(W / iw, H / ih);
    const s = Math.max(cover * z, (py * H) / (fy * ih), ((1 - py) * H) / ((1 - fy) * ih));
    const w = iw * s, h = ih * s;
    const x = Math.min(0, Math.max(W - w, W / 2 - fx * w)), y = Math.min(0, Math.max(H - h, py * H - fy * h));
    ctx.save();
    if (clipX) { ctx.beginPath(); ctx.rect(clipX, 0, W - clipX, H); ctx.clip(); }
    ctx.drawImage(im, sx, 0, iw, ih, x, y, w, h);
    ctx.restore();
    return (u, v) => [x + u * w, y + v * h];
  }
  // The dark at the bottom that keeps names and captions readable over a photo.
  function shade(W, H) {
    const g = ctx.createLinearGradient(0, H * 0.5, 0, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // A picture fitted whole inside a box (bx, by, bw, bh), with a thin frame.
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
  function text(str, x, y, size, col = 'rgba(255, 255, 255, 0.75)', align = 'center') {
    ctx.save(); ctx.fillStyle = col; ctx.font = `600 ${size * dpr}px system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y); ctx.restore();
  }
  function eye(x, y, r, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 2 * dpr; ctx.fillStyle = '#e8ecf4';
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y - r * 0.9, x + r, y); ctx.quadraticCurveTo(x, y + r * 0.9, x - r, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Webb's gold mirror: seven hexagons (the middle and its ring; the real one has 18).
  function mirror(x, y, r, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    const hex = (cx, cy) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const ang = Math.PI / 6 + (i * Math.PI) / 3; ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(ang) * r * 0.95, cy + Math.sin(ang) * r * 0.95); } ctx.closePath(); ctx.fill(); };
    ctx.fillStyle = '#d9a93c';
    hex(x, y);
    for (let i = 0; i < 6; i++) { const ang = (i * Math.PI) / 3; hex(x + Math.cos(ang) * r * 1.73, y + Math.sin(ang) * r * 1.73); }
    ctx.fillStyle = '#04050b'; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // A spiral galaxy seen from above, two arms of dots.
  function galaxy(cx, cy, R, a = 1, turn = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.35);
    g.addColorStop(0, 'rgba(255, 235, 200, 0.9)'); g.addColorStop(1, 'rgba(255, 220, 170, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 0.35, 0, Math.PI * 2); ctx.fill();
    for (const [u, v, s] of armDots) {
      const arm = v < 0.5 ? 0 : Math.PI, r = 0.12 + u * 0.88, ang = arm + r * 4.2 + turn + (s - 0.5) * 0.5;
      const x = cx + Math.cos(ang) * r * R, y = cy + Math.sin(ang) * r * R * 0.9;
      ctx.fillStyle = `rgba(${200 + 55 * s}, ${215 + 30 * s}, 255, ${0.25 + 0.45 * (1 - u)})`;
      ctx.fillRect(x, y, 1.6 * dpr, 1.6 * dpr);
    }
    ctx.restore();
  }
  function earth(cx, cy, R, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 0, cx, cy, R);
    g.addColorStop(0, '#9fd0ff'); g.addColorStop(1, '#2456a8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(80, 160, 90, 0.7)';
    ctx.beginPath(); ctx.ellipse(cx - R * 0.25, cy - R * 0.1, R * 0.3, R * 0.45, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + R * 0.35, cy + R * 0.25, R * 0.25, R * 0.3, -0.3, 0, Math.PI * 2); ctx.fill();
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
    // (A short dip to black between lines; 9 stays on 8's pillar, 13 on 12's.)
    for (let n = 2; n <= 16; n++) { if (n === 9 || n === 13) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    // (Names stand above the caption box, which starts at 76% of the height.)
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

    if (line === 1 || line === 6) {
      // 1: Webb's bright picture: would an eye see it so? 6: the same: not decoration.
      photo(art.brewing, T, from, line === 1 ? { fx: 0.5, fy: 0.5, z0: 1, z1: 1.1 } : { fx: 0.25, fy: 0.45, z0: 1.15, z1: 1.25 });
      shade(W, H);
      if (line === 1) {
        label(1, w.webbPhoto, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 4) label(2, w.sameColor, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      } else {
        label(3, w.notDeco, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 3.5) label(4, w.carried, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
    } else if (line === 2) {
      // 2: a band of light: the eye sees the rainbow part, Webb the infrared beyond it.
      const x0 = W * 0.06, x1 = W * 0.94, y = midY + bh * 0.15, hgt = 18 * dpr, xv = x0 + (x1 - x0) * 0.38;
      const g = ctx.createLinearGradient(x0, 0, xv, 0);
      ['#8e44ad', '#3a5bff', '#32ade6', '#34c759', '#ffd60a', '#ff9500', '#ff3b30'].forEach((c, i) => g.addColorStop(i / 6, c));
      ctx.fillStyle = g; ctx.fillRect(x0, y, xv - x0, hgt);
      const ki = smooth(from + 2, from + 3, T);
      const gi = ctx.createLinearGradient(xv, 0, x1, 0);
      gi.addColorStop(0, rgba(IR, 0.7 * ki)); gi.addColorStop(1, rgba(IR, 0.15 * ki));
      ctx.fillStyle = gi; ctx.fillRect(xv, y, x1 - xv, hgt);
      ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.lineWidth = 1 * dpr; ctx.strokeRect(xv, y, x1 - xv, hgt); ctx.restore();
      eye((x0 + xv) / 2, y - bh * 0.3, 18 * dpr, smooth(from + 0.5, from + 1.3, T));
      mirror((xv + x1) / 2, y - bh * 0.3, 9 * dpr, ki);
      label(5, w.visible, (x0 + xv) / 2, y + hgt + 14 * dpr, '#ffffff', 12);
      if (ki > 0.3) label(6, w.infrared, (xv + x1) / 2, y + hgt + 14 * dpr, rgba([255, 140, 120], 1), 12);
      label(7, w.eye, (x0 + xv) / 2, y - bh * 0.3 - 30 * dpr, '#ffffff', 12);
      if (ki > 0.3) label(8, w.webb, (xv + x1) / 2, y - bh * 0.3 - 36 * dpr, rgba(GOLD, 1), 12);
      label(9, w.unseen, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(10, w.webbIr, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 3) {
      // 3: a rainbow, and outside its red a band no eye sees; a forehead thermometer reads it.
      const cx = W * 0.42, cy = by + bh * 0.95, R = Math.min(W * 0.36, bh * 0.75), band = R * 0.05, k = smooth(from + 0.3, from + 2, T);
      ctx.save(); ctx.lineWidth = band;
      BOW.forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = base * 0.85; ctx.beginPath(); ctx.arc(cx, cy, R - i * band, Math.PI, Math.PI + Math.PI * k); ctx.stroke(); });
      const ki = smooth(from + 2.2, from + 3.2, T);
      ctx.strokeStyle = rgba(IR, 0.6 * ki); ctx.lineWidth = band * 1.6; ctx.setLineDash([6 * dpr, 6 * dpr]);
      ctx.beginPath(); ctx.arc(cx, cy, R + band * 1.4, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (ki > 0.3) label(11, w.beyondRed, cx, cy - R - band * 3.6, rgba([255, 140, 120], 1), 12, 'center', true);
      // The thermometer, right, sending its unseen light to a forehead (a line).
      const kt = smooth(from + 4.5, from + 5.3, T), tx = W * 0.86, ty = by + bh * 0.62;
      if (kt > 0) {
        ctx.save(); ctx.globalAlpha *= kt; ctx.fillStyle = '#e8ecf4';
        ctx.beginPath(); ctx.roundRect(tx - 10 * dpr, ty - 8 * dpr, 30 * dpr, 16 * dpr, 4 * dpr); ctx.fill();
        ctx.fillRect(tx + 8 * dpr, ty + 4 * dpr, 9 * dpr, 22 * dpr);
        ctx.fillStyle = rgba(IR, 1); ctx.beginPath(); ctx.arc(tx - 10 * dpr, ty, 4 * dpr, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      label(12, w.rainbowIr, W / 2, low, '#ffffff', 13, 'center', true);
      if (kt > 0.5) label(13, w.thermometer, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: Webb's picture as it was taken, no colours; then given colours.
      photo(art.nircamGrey, T, from, { fx: 0.5, fy: 0.3, py: 0.4 });
      const kc = smooth(from + 4.4, from + 5.6, T);
      if (kc > 0) { ctx.globalAlpha = base * kc; photo(art.nircam, T, from, { fx: 0.5, fy: 0.3, py: 0.4 }); ctx.globalAlpha = base; }
      shade(W, H);
      label(14, kc < 0.5 ? w.noColor : w.painted, W / 2, low, kc < 0.5 ? '#ffffff' : rgba(GOLD, 1), kc < 0.5 ? 13 : 15, 'center', true);
    } else if (line === 5) {
      // 5: the key: the infrared, nearer to farther, onto blue → red.
      const x0 = W * 0.1, x1 = W * 0.9, y1 = by + bh * 0.3, y2 = by + bh * 0.78, hgt = 16 * dpr;
      const g1 = ctx.createLinearGradient(x0, 0, x1, 0);
      g1.addColorStop(0, '#5a5a5e'); g1.addColorStop(1, '#2a2a2e');
      ctx.fillStyle = g1; ctx.fillRect(x0, y1, x1 - x0, hgt);
      const k = smooth(from + 1, from + 4, T);
      const g2 = ctx.createLinearGradient(x0, 0, x1, 0);
      g2.addColorStop(0, '#3a5bff'); g2.addColorStop(0.5, '#34c759'); g2.addColorStop(1, '#ff3b30');
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y2, (x1 - x0) * k, hgt); ctx.clip(); ctx.fillStyle = g2; ctx.fillRect(x0, y2, x1 - x0, hgt); ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'; ctx.lineWidth = 1.5 * dpr;
      for (const u of [0.1, 0.5, 0.9]) {
        if (k < u) continue;
        const x = x0 + (x1 - x0) * u;
        ctx.beginPath(); ctx.moveTo(x, y1 + hgt + 4 * dpr); ctx.lineTo(x, y2 - 6 * dpr); ctx.lineTo(x - 4 * dpr, y2 - 11 * dpr); ctx.moveTo(x, y2 - 6 * dpr); ctx.lineTo(x + 4 * dpr, y2 - 11 * dpr); ctx.stroke();
      }
      ctx.restore();
      label(15, w.nearIr, x0, y1 - 14 * dpr, rgba(CYAN, 1), 12, 'left');
      label(16, w.farIr, x1, y1 - 14 * dpr, rgba([255, 140, 120], 1), 12, 'right');
      label(17, w.key, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(18, w.bowOrder, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 7 || line === 16) {
      // 7 and 16: the Cat's Head three ways, side by side.
      const c = card(art.three, bx, by, bw, bh, 1, zoom);
      if (c && line === 7 && T > from + 1.5) [w.hubble, w.nircam, w.miri].forEach((s, i) => label(19 + i, s, c.x + c.w * (i + 0.5) / 3, c.y + 14 * dpr, '#ffffff', 11, 'center', true));
      if (line === 7) {
        label(22, w.samePlace, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 4) label(23, w.catHead, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      } else {
        label(24, w.carriedColor, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 3) label(25, w.seeUnseen, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
    } else if (line === 8 || line === 9) {
      // 8: the pillar in Hubble's picture: 7,500 light-years off, a cat looking aside. 9: a rule
      // along it, 7 light-years, and a spark of light climbing it in 7 years.
      const at = photo(art.hubble, T, L[8], { fx: 0.5, fy: 0.42, py: 0.42, z0: 1, z1: 1.12, len: 18 });
      shade(W, H);
      if (line === 8) {
        label(26, w.far, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 3.5) label(27, w.cat, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      } else if (at) {
        const [, yTop] = at(0.5, 0.1), [, yBot] = at(0.5, 0.95);
        const y0 = Math.max(TOP, yTop), y1 = Math.min(low - 30 * dpr, yBot), x = W * 0.86, k = smooth(from + 0.5, from + 1.5, T);
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.95 * k); ctx.lineWidth = 2 * dpr;
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y1 - (y1 - y0) * k); ctx.moveTo(x - 6 * dpr, y1); ctx.lineTo(x + 6 * dpr, y1);
        if (k >= 1) { ctx.moveTo(x - 6 * dpr, y0); ctx.lineTo(x + 6 * dpr, y0); }
        ctx.stroke(); ctx.restore();
        if (k >= 1) label(28, w.sevenLy, x - 10 * dpr, (y0 + y1) / 2, rgba(GOLD, 1), 13, 'right', true);
        const kl = smooth(from + 2.5, from + 7.5, T);
        if (kl > 0) {
          const ly = y1 - (y1 - y0) * kl;
          const g = ctx.createRadialGradient(x, ly, 0, x, ly, 10 * dpr);
          g.addColorStop(0, 'rgba(255, 255, 255, 1)'); g.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, ly, 10 * dpr, 0, Math.PI * 2); ctx.fill();
          text(w.years.replace(/{0?}/, Math.min(7, Math.floor(kl * 7 + 0.001))), x + 12 * dpr, ly, 13, '#ffffff', 'left');
        }
        label(29, w.pillarLong, W / 2, low, '#ffffff', 13, 'center', true);
        if (kl >= 1) label(30, w.lightSeven, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      }
    } else if (line === 10) {
      // 10: the Carina Nebula (about 300 light-years), then the Milky Way (about 100,000).
      const kB = swap(4.4);
      if (kB < 1) { ctx.globalAlpha = base * (1 - kB); card(art.carina, bx, by, bw, bh, 1, zoom); }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const R = Math.min(W * 0.42, bh * 0.52), cx = W / 2, cy = midY;
        galaxy(cx, cy, R, 1, (T - from) * 0.03);
        const px = cx - R * 0.1, py = cy + R * 0.48;
        ring(px, py, 6 * dpr, GOLD, smooth(from + 5.4, from + 6, T));
      }
      ctx.globalAlpha = base;
      label(31, kB < 0.5 ? w.carina : w.milkyWay, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 6) label(32, w.dot, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 11) {
      // 11: the galaxy shrunk to the Earth's size: the pillar, about 900 m: nine pitches.
      const kB = swap(4);
      if (kB < 1) {
        ctx.globalAlpha = base * (1 - kB);
        const R = Math.min(W * 0.36, bh * 0.42), k = smooth(from + 0.5, from + 3, T);
        galaxy(W / 2, midY, R * (1 - 0.6 * k), 1 - k);
        earth(W / 2, midY, R * 0.4, k);
      }
      if (kB > 0) {
        ctx.globalAlpha = base * kB;
        const n = 9, pw = (W * 0.9) / n, ph = pw * 0.65, x0 = W * 0.05, y = midY + bh * 0.08;
        ctx.fillStyle = '#1d3f21'; ctx.fillRect(x0 - 4 * dpr, y - 6 * dpr, W * 0.9 + 8 * dpr, ph + 12 * dpr);
        for (let i = 0; i < n; i++) {
          if (T < from + 4.6 + i * 0.25) continue;
          const x = x0 + i * pw;
          const gx = x + 2 * dpr, gw = pw - 4 * dpr;
          ctx.fillStyle = '#4a9850'; ctx.fillRect(gx, y, gw, ph);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 1 * dpr; ctx.strokeRect(gx + 1 * dpr, y + 1 * dpr, gw - 2 * dpr, ph - 2 * dpr);
          ctx.lineWidth = 0.6 * dpr; ctx.beginPath(); ctx.moveTo(gx + gw / 2, y + 1 * dpr); ctx.lineTo(gx + gw / 2, y + ph - 1 * dpr); ctx.stroke();
          ctx.beginPath(); ctx.arc(gx + gw / 2, y + ph / 2, ph * 0.18, 0, Math.PI * 2); ctx.stroke();
        }
        const kb = smooth(from + 7, from + 7.6, T);
        if (kb > 0) {
          ctx.save(); ctx.strokeStyle = rgba(GOLD, kb); ctx.lineWidth = 2 * dpr;
          ctx.beginPath(); ctx.moveTo(x0, y - 16 * dpr); ctx.lineTo(x0, y - 24 * dpr); ctx.lineTo(x0 + W * 0.9, y - 24 * dpr); ctx.lineTo(x0 + W * 0.9, y - 16 * dpr); ctx.stroke(); ctx.restore();
          label(34, w.m900, W / 2, y - 40 * dpr, rgba(GOLD, 1), 14, 'center', true);
        }
      }
      ctx.globalAlpha = base;
      label(33, kB < 0.5 ? w.shrink : w.pitches, W / 2, low, kB < 0.5 ? '#ffffff' : rgba(GOLD, 1), kB < 0.5 ? 13 : 15, 'center', true);
    } else if (line === 12 || line === 13) {
      // 12: Hubble's view: brown dust. 13: its colours chosen too, from oxygen, hydrogen, sulphur.
      photo(art.hubble, T, L[12], { fx: 0.5, fy: 0.5, py: 0.45, z0: 1.05, z1: 1.18, len: 18 });
      shade(W, H);
      if (line === 12) {
        label(36, w.hubbleNear, W / 2, low, '#ffffff', 13, 'center', true);
        if (T > from + 3.5) label(37, w.brown, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      } else {
        [w.oxygen, w.hydrogen, w.sulfur].forEach((s, i) => { if (T > from + 0.8 + i * 0.8) label(38 + i, s, W * (0.25 + i * 0.25), low - 44 * dpr, '#ffffff', 13, 'center', true); });
        if (T > from + 3.5) label(41, w.chosen, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
      }
    } else if (line === 14) {
      // 14: Hubble's panel, wiped right to left into Webb's near infrared: more inside, more stars.
      const opt = { fx: 0.5, fy: 0.42, py: 0.42, z0: 1, z1: 1.04 };
      photo(art.three, T, from, { ...opt, sx: PANELS[0][0], sw: PANELS[0][1] });
      const k = smooth(from + 1, from + 6, T), cut = W * (1 - k);
      photo(art.three, T, from, { ...opt, sx: PANELS[1][0], sw: PANELS[1][1], clipX: Math.max(1, cut) });
      if (k > 0 && k < 1) { ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'; ctx.fillRect(cut - 1 * dpr, 0, 2 * dpr, H); }
      shade(W, H);
      if (k < 0.85) label(42, w.hubble, W * 0.06, TOP + 10 * dpr, '#ffffff', 12, 'left', true);
      if (k > 0.15) label(43, w.nircam, W * 0.94, TOP + 10 * dpr, rgba(GOLD, 1), 12, 'right', true);
      label(44, w.through, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(45, w.inside, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 15) {
      // 15: the same place to the naked eye: the picture blurs and greys into a faint smudge.
      ctx.fillStyle = '#03050c'; ctx.fillRect(0, 0, W, H);
      space(W, H);
      ctx.fillStyle = '#02030a';
      ctx.beginPath(); ctx.moveTo(0, H); for (let i = 0; i <= 24; i++) { const x = (i / 24) * W; ctx.lineTo(x, low - 40 * dpr - Math.sin(i * 0.9) * H * 0.02 - Math.sin(i * 0.37 + 1) * H * 0.025); } ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      const k = smooth(from + 1, from + 4.5, T), size = S * (0.6 - 0.35 * k), cx = W * 0.55, cy = midY - bh * 0.1;
      if (art.carina && k < 1) { ctx.save(); ctx.globalAlpha *= 1 - k; ctx.drawImage(art.carina, cx - size / 2, cy - size / 2, size, size); ctx.restore(); }
      if (art.smudge && k > 0) {
        ctx.save(); ctx.globalAlpha *= 0.35 * k; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.beginPath(); ctx.arc(cx, cy, size / 2, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(art.smudge, cx - size / 2, cy - size / 2, size, size); ctx.restore();
      }
      if (k > 0.9) ring(cx, cy, size * 0.62, GOLD, smooth(from + 4.5, from + 5.2, T), [5, 5]);
      label(46, w.nakedEye, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 5) label(47, w.smudge, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
