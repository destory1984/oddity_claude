// Why did the Face on Mars go away? (the user, 2026-12-05: "화성의 사람 얼굴은 조명이 바뀌자
// 달라졌다 — 시도니아의 얼굴 모양은 지형·그림자·낮은 해상도가 만든 인상이었다", "가급적 실제
// 사진으로 써", "만들어"; the captions checked twice by GPT, assets/codex/cydonia/answer1.md, 2.md).
// Real photos only, drawn diagrams where there are none: Viking 1's frame 35A72 of 25 July 1976
// (NASA/JPL, PIA01141), a wider Viking frame of Cydonia (NASA/JPL-Caltech), Mars Global
// Surveyor's look of 1998 (NASA/JPL, PIA01237), HiRISE's of 2007 (NASA/JPL/Univ. of Arizona,
// PIA09654), the full Moon already in the game (objectPhotos/moon.webp).
//   intro:   the photo; a hill about 2 km with eyes, nose and mouth; NASA said shadows; then
//            the talk of a carved face.
//   shadow:  the Sun 10° up, long shadows; the hollows dark, the black dots of lost data;
//            one dot about 50 m, the hill only some tens of dots long.
//   sharper: 1998, ten times sharper, another light; 2001 and 2007, a rough slope.
//   hills:   Cydonia full of such worn, flat-topped hills.
//   brain:   two dots and a line, set like eyes and a mouth: a face; sockets, the Moon.
//   end:     the 1976 face beside the 2007 hill.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  intro: [0, 36],
  shadow: [36, 63],
  sharper: [63, 90],
  hills: [90, 99],
  brain: [99, 117],
  end: [117, 126],
};
export const END = 126;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
// (하린's line 9 runs 9.71 s: the captions after it come 2.4 s later.)
export const KNOTS = [
  [0, 0],
  [9.29, 9],
  [18.65, 18],
  [36.66, 36],
  [47.66, 45],
  [56.66, 54],
  [68.59, 63],
  [78.13, 72],
  [89.33, 81],
  [98.33, 90],
  [109.17, 99],
  [119.77, 108],
  [128.77, 117],
  [138.5, END],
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
// Within the parts: when each thing comes (one caption each).
const INTRO = { face: 9, nasa: 18, alien: 27 };
const SHADOW = { dots: 45, blur: 54 };
const SHARP = { y2001: 72, y2007: 81 };
const BRAIN = { other: 108 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], RUST = [235, 130, 80], SKY = [150, 190, 255], SUN = [255, 215, 120];
// The face in the Viking frame (shares of its width and height): its middle, the dark blob of
// the eye and the dot in the nostril (both partly lost data), its size about 2 km.
const FACE = { u: 0.531, v: 0.297, eye: [0.527, 0.256], nose: [0.53, 0.313], size: 0.075 };
const MGS_FACE = { u: 0.48, v: 0.42 };
const HI_FACE = { u: 0.55, v: 0.5 };

export function createCydoniaStage(canvas, { maxDpr = 2 } = {}) {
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
  const SRC = { viking: 'assets/cydonia/viking.webp', wide: 'assets/cydonia/viking-wide.webp', mgs: 'assets/cydonia/mgs1998.webp', hirise: 'assets/cydonia/hirise.webp', moon: 'assets/objectPhotos/moon.webp' };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 41;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 220 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);

  const names = document.createElement('div');
  names.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;font:600 13px system-ui,sans-serif;color:#e8ecf4;text-shadow:0 1px 4px #000, 0 0 10px rgba(0,0,0,0.8)';
  canvas.after(names);
  const pool = [];
  const used = new Set();
  function label(i, text, x, y, color = '#e8ecf4', size = 13, align = 'center', pill = false) {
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
    viking: '1976 · 바이킹 1호 궤도선', cydonia: '화성 북쪽 · 시도니아', face: '크기 약 2km', looks: '사람 얼굴?',
    nasa: 'NASA: 그림자가 만든 눈, 코, 입', alien: '외계 문명의 조각?', sun10: '해 높이 약 10도', longShadow: '긴 그림자',
    hollow: '움푹한 곳은 까맣게', dots: '사진을 보내다 생긴 검은 점', pixel: '한 점 ≈ 50m', blurry: '자잘한 생김새는 뭉개짐',
    mgs: '1998 · 마스 글로벌 서베이어', sharper: '약 10배 더 선명하게', otherLight: '해가 비추는 방향도 달랐다',
    rough: '울퉁불퉁한 비탈', y2001: '2001 → 한 점 약 2m', hirise: '2007 · 화성 정찰 궤도선', plain: '평범한 언덕',
    hills: '꼭대기가 평평한 언덕들', worn: '깎이고 무너지며 남은 언덕', dotsLine: '점 두 개 + 선 하나', faceSeen: '눈과 입처럼 놓이면 얼굴로',
    pareidolia: '파레이돌리아', socket: '콘센트', moon: '달의 무늬', y1976: '1976', y2007: '2007',
    maker: '빛과 그림자 · 흐린 사진 · 우리 눈',
  };

  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#05040a'); g.addColorStop(0.5, '#1a0e0a'); g.addColorStop(1, '#06040a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.2 + 0.3 * (0.5 + 0.5 * Math.sin(T * 0.7 + ph))})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A photo over the whole screen; fx, fy: the point of it kept in view (shares of its width and
  // height); zoom: how much nearer than "cover" (from z0 to z1 between from and from + len);
  // dim: darkened under diagrams. Black and white photos are tinted a little toward Mars.
  // Returns the map from the picture's shares to the screen, or null while it loads.
  function photo(name, T, from, { fx = 0.5, fy = 0.5, py = 0.5, z0 = 1, z1 = 1.05, len = 9, dim = 0, tint = true, sharp = false } = {}) {
    const im = art[name];
    const W = canvas.width, H = canvas.height;
    if (!im) { space(W, H, T); return null; }
    const z = z0 + (z1 - z0) * smooth(from, from + len, T);
    // (py: where on the screen the kept point stands, as a share of its height; the photo is
    // made large enough that it can stand there without a black edge.)
    const cover = Math.max(W / im.width, H / im.height);
    const s = Math.max(cover * z, (py * H) / (fy * im.height), ((1 - py) * H) / ((1 - fy) * im.height));
    const w = im.width * s, h = im.height * s;
    const x = Math.min(0, Math.max(W - w, W / 2 - fx * w)), y = Math.min(0, Math.max(H - h, py * H - fy * h));
    ctx.save();
    ctx.imageSmoothingEnabled = !sharp;
    ctx.drawImage(im, x, y, w, h);
    ctx.restore();
    if (tint) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255, 196, 160, 1)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const g = ctx.createLinearGradient(0, H * 0.6, 0, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (dim > 0) { ctx.fillStyle = `rgba(3, 4, 8, ${dim})`; ctx.fillRect(0, 0, W, H); }
    return (u, v) => [x + u * w, y + v * h];
  }
  // A picture drawn into a box (cx, cy, size), cropped around (u, v) with the given share of
  // its width; smoothing off shows its dots.
  function tile(name, cx, cy, bw, bh, u, v, share, { sharp = false, tint = true, frame = GOLD } = {}) {
    const im = art[name];
    ctx.save();
    ctx.beginPath(); ctx.rect(cx - bw / 2, cy - bh / 2, bw, bh); ctx.clip();
    ctx.fillStyle = '#000'; ctx.fillRect(cx - bw / 2, cy - bh / 2, bw, bh);
    if (im) {
      const sw = im.width * share, sh = (sw * bh) / bw;
      ctx.imageSmoothingEnabled = !sharp;
      ctx.drawImage(im, u * im.width - sw / 2, v * im.height - sh / 2, sw, sh, cx - bw / 2, cy - bh / 2, bw, bh);
      if (tint) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255, 196, 160, 1)'; ctx.fillRect(cx - bw / 2, cy - bh / 2, bw, bh); }
    }
    ctx.restore();
    if (frame) { ctx.strokeStyle = rgba(frame, 0.85); ctx.lineWidth = 2 * dpr; ctx.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh); }
  }
  function ring(x, y, r, col, a, dash = null) {
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 2.2 * dpr;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'; ctx.shadowBlur = 4 * dpr;
    if (dash) ctx.setLineDash(dash.map((d) => d * dpr));
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // The low Sun over a flat-topped hill, seen from the side: rays 10° up, the shadow on the far side.
  function lowSun(W, H, T, from) {
    space(W, H, T);
    const gy = H * 0.58, cx = W * 0.45, hw = Math.min(W, H) * 0.3, hh = hw * 0.42;
    const ang = (10 * Math.PI) / 180;
    // Ground.
    const g = ctx.createLinearGradient(0, gy, 0, H);
    g.addColorStop(0, '#8a5236'); g.addColorStop(1, '#2a160e');
    ctx.fillStyle = g; ctx.fillRect(0, gy, W, H - gy);
    // The shadow: from the hill's top edge down along the rays to the ground.
    const k = smooth(from + 1.5, from + 4.5, T);
    const topR = [cx + hw * 0.62, gy - hh];
    const reach = hh / Math.tan(ang);
    ctx.fillStyle = `rgba(10, 6, 4, ${0.85 * k})`;
    ctx.beginPath(); ctx.moveTo(topR[0], topR[1]); ctx.lineTo(cx + hw, gy); ctx.lineTo(Math.min(W, topR[0] + reach * k), gy); ctx.closePath(); ctx.fill();
    // The hill: a worn table, a little uneven on top.
    ctx.fillStyle = '#b06c45';
    ctx.beginPath(); ctx.moveTo(cx - hw, gy);
    ctx.lineTo(cx - hw * 0.62, gy - hh); ctx.lineTo(cx - hw * 0.2, gy - hh * 1.08); ctx.lineTo(cx + hw * 0.1, gy - hh * 0.92); ctx.lineTo(cx + hw * 0.35, gy - hh * 1.05); ctx.lineTo(topR[0], topR[1]);
    ctx.lineTo(cx + hw, gy); ctx.closePath(); ctx.fill();
    // The far slope in shade.
    ctx.fillStyle = 'rgba(30, 14, 8, 0.75)';
    ctx.beginPath(); ctx.moveTo(topR[0], topR[1]); ctx.lineTo(cx + hw, gy); ctx.lineTo(cx + hw * 0.5, gy); ctx.closePath(); ctx.fill();
    // The Sun low on the left, its rays skimming the hill.
    const sx = W * 0.06, sy = gy - (cx - W * 0.06) * Math.tan(ang) - hh;
    ctx.save(); ctx.shadowColor = rgba(SUN, 0.9); ctx.shadowBlur = 30 * dpr;
    ctx.fillStyle = rgba(SUN, 1); ctx.beginPath(); ctx.arc(sx, sy, Math.min(W, H) * 0.035, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    for (let i = -2; i <= 2; i++) {
      const y0 = sy + i * hh * 0.35;
      ctx.strokeStyle = rgba(SUN, 0.35); ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
      ctx.beginPath(); ctx.moveTo(sx, y0); ctx.lineTo(W, y0 + (W - sx) * Math.tan(ang)); ctx.stroke(); ctx.setLineDash([]);
    }
    // The 10° angle at the Sun's foot on the ground.
    const ax = cx - hw * 1.1;
    ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 1.5 * dpr;
    ctx.beginPath(); ctx.moveTo(ax - hw * 0.9, gy); ctx.lineTo(ax, gy); ctx.stroke();
    ctx.beginPath(); ctx.arc(ax, gy, hw * 0.55, Math.PI, Math.PI + ang); ctx.stroke();
    return { gy, cx, hw, hh, reach, k, ax };
  }
  // Two dots and a line; then the face round them.
  function dotsFace(cx, cy, r, T, from) {
    const a = smooth(from + 0.5, from + 1.5, T), b = smooth(from + 2, from + 3, T), c = smooth(from + 4, from + 5.5, T);
    ctx.save();
    ctx.fillStyle = rgba([240, 240, 245], a);
    ctx.beginPath(); ctx.arc(cx - r * 0.35, cy - r * 0.2, r * 0.09, 0, Math.PI * 2); ctx.arc(cx + r * 0.35, cy - r * 0.2, r * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba([240, 240, 245], b); ctx.lineWidth = r * 0.06; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - r * 0.3, cy + r * 0.35); ctx.lineTo(cx + r * 0.3, cy + r * 0.35); ctx.stroke();
    ctx.strokeStyle = rgba(GOLD, 0.8 * c); ctx.lineWidth = 2.5 * dpr; ctx.setLineDash([7 * dpr, 6 * dpr]);
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.85, r, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    return c;
  }
  // A wall socket: a plate, two round holes for eyes and the round earth pin's hollow below.
  function socket(cx, cy, s) {
    ctx.save();
    ctx.fillStyle = '#ece8df'; ctx.strokeStyle = '#b9b3a6'; ctx.lineWidth = 2 * dpr;
    const r = s * 0.12;
    ctx.beginPath(); ctx.roundRect(cx - s / 2, cy - s / 2, s, s, r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d9d4c9'; ctx.beginPath(); ctx.arc(cx, cy, s * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2824';
    ctx.beginPath(); ctx.arc(cx - s * 0.13, cy - s * 0.06, s * 0.05, 0, Math.PI * 2); ctx.arc(cx + s * 0.13, cy - s * 0.06, s * 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.16, s * 0.1, s * 0.035, 0, 0, Math.PI); ctx.fill();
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
    for (const d of [INTRO.alien, PARTS.shadow[0], SHADOW.dots, SHADOW.blur, PARTS.sharper[0], SHARP.y2001, PARTS.hills[0], PARTS.brain[0], BRAIN.other, PARTS.end[0]]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    // (Names stand above the caption box, which starts at 76% of the height.)
    const low = H * 0.6, step = 28 * dpr;

    if (inside(PARTS.intro, T)) {
      if (T < INTRO.alien) {
        // The photo of 25 July 1976: wide at first, then nearer the face.
        // (While the course's title stands in the upper middle, the face is kept under it.)
        const near = smooth(INTRO.face, INTRO.face + 4, T);
        const at = photo('viking', T, 0, { fx: FACE.u, fy: FACE.v, py: 0.64 - 0.14 * near, z0: 1 + 1.6 * near, z1: 1.05 + 1.6 * near, len: 9 });
        if (T < INTRO.face) {
          // (No names under the title: the caption says when and where.)
        } else if (at) {
          const [fx, fy] = at(FACE.u, FACE.v);
          const [ex] = at(FACE.u + FACE.size / 2, FACE.v);
          const r = (ex - fx) * 1.25;
          ring(fx, fy, r, GOLD, smooth(INTRO.face + 3, INTRO.face + 4.5, T), [7, 6]);
          if (T > INTRO.face + 4.5 && T < INTRO.nasa) label(3, w.face, fx, fy + r + 16 * dpr, rgba(GOLD, 1), 14, 'center', true);
          if (T > INTRO.face + 6 && T < INTRO.nasa) label(4, w.looks, fx, fy - r - 16 * dpr, '#ffffff', 15, 'center', true);
          if (T >= INTRO.nasa && T > INTRO.nasa + 1.5) label(5, w.nasa, W / 2, low, '#ffffff', 14, 'center', true);
        }
      } else {
        // The face alone, close, darkened at the edges: the talk of a carved face.
        const at = photo('viking', T, INTRO.alien, { fx: FACE.u, fy: FACE.v, z0: 2.7, z1: 3.0, len: 9 });
        const vg = ctx.createRadialGradient(W / 2, H / 2, S * 0.2, W / 2, H / 2, Math.max(W, H) * 0.7);
        vg.addColorStop(0, 'rgba(0, 0, 0, 0)'); vg.addColorStop(1, 'rgba(0, 0, 0, 0.75)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
        if (at && T > INTRO.alien + 1.5) label(6, w.alien, W / 2, low, rgba(RUST, 1), 18, 'center', true);
      }
    } else if (inside(PARTS.shadow, T)) {
      if (T < SHADOW.dots) {
        // The low Sun, drawn from the side.
        const g = lowSun(W, H, T, PARTS.shadow[0]);
        label(10, w.sun10, Math.max(g.ax - g.hw * 0.3, 12 * dpr), g.gy - g.hw * 0.25, rgba(GOLD, 1), 13, 'left');
        if (g.k > 0.6) label(11, w.longShadow, Math.min(W - 52 * dpr, g.cx + g.hw + g.reach * 0.35), g.gy + 22 * dpr, '#ffffff', 13);
      } else if (T < SHADOW.blur) {
        // The face close up: the hollows dark; two black dots of lost data circled.
        const at = photo('viking', T, SHADOW.dots, { fx: FACE.u, fy: FACE.v, z0: 3.2, z1: 3.3, len: 9 });
        if (at) {
          const [fx, fy] = at(FACE.u, FACE.v);
          const [ex] = at(FACE.u + FACE.size / 2, FACE.v);
          if (T > SHADOW.dots + 1) label(12, w.hollow, W / 2, Math.max(TOP + 14 * dpr, fy - (ex - fx) * 2), '#ffffff', 14, 'center', true);
          const k = smooth(SHADOW.dots + 3, SHADOW.dots + 4, T);
          if (k > 0) {
            for (const [u, v] of [FACE.eye, FACE.nose]) { const [x, y] = at(u, v); ring(x, y, (ex - fx) * 0.22, RUST, k); }
            label(13, w.dots, W / 2, low, rgba(RUST, 1), 14, 'center', true);
          }
        }
      } else {
        // The dots of the photo: the face drawn with its own 50 m dots, large.
        space(W, H, T);
        const bw = Math.min(W * 0.8, H * 0.42), cy = H * 0.44;
        tile('viking', W / 2, cy, bw, bw, FACE.u, FACE.v, 0.11, { sharp: true });
        // One dot marked.
        const dot = bw / (640 * 0.11);
        const k = smooth(SHADOW.blur + 1.5, SHADOW.blur + 3, T);
        ctx.strokeStyle = rgba(GOLD, k); ctx.lineWidth = 2 * dpr;
        ctx.strokeRect(W / 2 + bw * 0.3, cy + bw * 0.3, dot, dot);
        if (k > 0) label(14, w.pixel, W / 2 + bw * 0.3 + dot / 2, cy + bw / 2 + 18 * dpr, rgba(GOLD, 1), 14);
        if (T > SHADOW.blur + 4) label(15, w.blurry, W / 2, cy + bw / 2 + 18 * dpr + step, '#ffffff', 14);
      }
    } else if (inside(PARTS.sharper, T)) {
      if (T < SHARP.y2001) {
        // 1998: Mars Global Surveyor, ten times sharper, another light.
        photo('mgs', T, PARTS.sharper[0], { fx: MGS_FACE.u, fy: MGS_FACE.v });
        if (T > PARTS.sharper[0] + 1) label(20, w.mgs, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
        if (T > PARTS.sharper[0] + 3) label(21, w.sharper, W / 2, low + step, '#ffffff', 13, 'center', true);
        if (T > PARTS.sharper[0] + 6) label(22, w.otherLight, W / 2, low + 2 * step, '#ffffff', 13, 'center', true);
      } else {
        // 2001 and 2007: much sharper; first close on the slopes, then the whole hill.
        const far = smooth(SHARP.y2007, SHARP.y2007 + 4, T);
        photo('hirise', T, SHARP.y2001, { fx: HI_FACE.u, fy: HI_FACE.v, z0: 1.9 - 0.8 * far, z1: 2.0 - 0.9 * far, len: 18 });
        if (T < SHARP.y2007) {
          if (T > SHARP.y2001 + 1) label(23, w.y2001, W / 2, low, '#ffffff', 14, 'center', true);
          if (T > SHARP.y2001 + 4) label(24, w.rough, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
        } else {
          if (T > SHARP.y2007 + 1) label(25, w.hirise, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
          if (T > SHARP.y2007 + 4) label(26, w.plain, W / 2, low + step, '#ffffff', 15, 'center', true);
        }
      }
    } else if (inside(PARTS.hills, T)) {
      // Cydonia wide: many worn, flat-topped hills.
      photo('wide', T, PARTS.hills[0], { fx: 0.4, fy: 0.45 });
      if (T > PARTS.hills[0] + 1) label(30, w.hills, W / 2, low, rgba(GOLD, 1), 15, 'center', true);
      if (T > PARTS.hills[0] + 3) label(31, w.worn, W / 2, low + step, '#ffffff', 13, 'center', true);
    } else if (inside(PARTS.brain, T)) {
      space(W, H, T);
      if (T < BRAIN.other) {
        // Two dots and a line, then the face round them.
        const r = S * 0.28, cy = H * 0.44;
        const c = dotsFace(W / 2, cy, r, T, PARTS.brain[0]);
        if (T > PARTS.brain[0] + 2) label(40, w.dotsLine, W / 2, cy + r + 24 * dpr, '#ffffff', 15);
        if (c > 0.5) label(41, w.faceSeen, W / 2, cy + r + 52 * dpr, rgba(GOLD, 1), 15);
      } else {
        // Faces where there are none: a socket and the Moon.
        const s = Math.min(W * 0.38, H * 0.24), cy = H * 0.42;
        const x1 = W * 0.28, x2 = W * 0.72;
        socket(x1, cy, s * 0.9);
        const k = smooth(BRAIN.other + 2, BRAIN.other + 3, T);
        ctx.save(); ctx.globalAlpha *= k;
        tile('moon', x2, cy, s, s, 0.5, 0.5, 1.02, { tint: false, frame: null });
        ctx.restore();
        label(42, w.socket, x1, cy + s * 0.5 + 18 * dpr, '#ffffff', 13);
        if (k > 0.3) label(43, w.moon, x2, cy + s * 0.5 + 18 * dpr, '#ffffff', 13);
        if (T > BRAIN.other + 4) label(44, w.pareidolia, W / 2, cy + s * 0.5 + 56 * dpr, rgba(GOLD, 1), 18);
      }
    } else if (inside(PARTS.end, T)) {
      // The face of 1976 beside the hill of 2007.
      space(W, H, T);
      const bw = Math.min(W * 0.42, H * 0.3), cy = H * 0.42, x1 = W / 2 - bw * 0.56, x2 = W / 2 + bw * 0.56;
      tile('viking', x1, cy, bw, bw, FACE.u, FACE.v, 0.16);
      tile('hirise', x2, cy, bw, bw, HI_FACE.u, HI_FACE.v, 0.55);
      label(50, w.y1976, x1, cy + bw / 2 + 18 * dpr, rgba(GOLD, 1), 15);
      label(51, w.y2007, x2, cy + bw / 2 + 18 * dpr, rgba(GOLD, 1), 15);
      if (T > PARTS.end[0] + 2) label(52, w.maker, W / 2, cy + bw / 2 + 56 * dpr, '#ffffff', 14);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
