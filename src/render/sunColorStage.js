// What colour is the Sun? (the user, 2026-12-06: "이거 만들자", after the channel's numbers
// showed one familiar body with a surprising answer does best; the captions checked twice by GPT,
// assets/codex/sunColor/check1-answer.md, check2-answer.md). Real photos wherever there is one
// (the user: "가급적 진짜 사진 쓰기로 한거 잊지말고"), all public domain from NASA and NOAA:
// the Sun over the Earth from the space station (STS-129, November 2009), the Sun over the Moon
// (Apollo 12, AS12-46-6739), a rainbow (NOAA), the top of the air seen from orbit (NASA Earth
// Observatory), a sunset over the sea (NOAA), the core of Omega Centauri (Hubble), and SDO's
// Sun in visible light (HMI) and in four colours given to ultraviolet light (AIA). Paintings by
// GPT only where no photo can show it (a crayon drawing, the high noon Sun, white paper in the
// sun); drawn diagrams for the light.
//   white:  we draw it yellow or red; from space it is close to white (the station's photo).
//   light:  colours mixed look white; a rainbow splits them; the air scatters blue; noon: white.
//   low:    a low Sun through a long path looks yellow or red; never look at it; white paper.
//   space:  the Moon's black sky; star colours by surface heat; the "yellow dwarf" name.
//   pics:   green, gold, purple, blue Sun pictures are colours given to unseen light; paper.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  white: [0, 18],
  light: [18, 54],
  low: [54, 81],
  space: [81, 108],
  pics: [108, 126],
};
export const END = 126;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [36, 36],
  [45.56, 45],
  [126.56, END],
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
// Each of 하린's 14 lines has its own 9 stage seconds: line n starts at L[n].
const L = Array.from({ length: 15 }, (_, i) => (i - 1) * 9);

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], BLUE = [120, 180, 255], RED = [255, 120, 90], YELLOW = [255, 215, 110], ORANGE = [235, 165, 95], WHITE = [245, 245, 250], GREEN = [140, 220, 140], VIOLET = [170, 130, 255];
const RAINBOW = [RED, ORANGE, YELLOW, GREEN, BLUE, VIOLET];

export function createSunColorStage(canvas, { maxDpr = 2 } = {}) {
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
    iss: 'assets/sunColor/iss.webp', apollo: 'assets/sunColor/apollo.webp', rainbow: 'assets/sunColor/rainbow.webp',
    air: 'assets/sunColor/air.webp', sunset: 'assets/sunColor/sunset.webp', stars: 'assets/sunColor/stars.webp',
    sdoWhite: 'assets/sunColor/sdo-white.webp', sdoGreen: 'assets/sunColor/sdo-green.webp', sdoGold: 'assets/sunColor/sdo-gold.webp',
    sdoPurple: 'assets/sunColor/sdo-purple.webp', sdoBlue: 'assets/sunColor/sdo-blue.webp',
    crayon: 'assets/sunColor/paint-crayon.webp', noon: 'assets/sunColor/paint-noon.webp', paper: 'assets/sunColor/paint-paper.webp',
  };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 47;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 220 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // Air molecules in the blue-sky diagram (x, y shares, phase).
  const molecules = Array.from({ length: 22 }, () => [0.15 + rnd() * 0.75, rnd(), rnd() * Math.PI * 2]);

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
    drawn: '그림 속 태양', fromSpace: '우주에서 본 태양',
    iss: '국제우주정거장 · 2009년 11월', whiteSun: '하얗게 빛나는 태양',
    colors: '여러 색의 빛', mixed: '함께 들어오면 흰빛',
    rainbow: '물방울이 나눈 햇빛의 색',
    airTop: '우주에서 본 지구의 공기', blueAll: '파란빛은 사방으로',
    noon: '한낮의 높은 태양: 흰색에 가깝다',
    highPath: '높은 태양: 짧은 길', lowPath: '낮은 태양: 긴 길', yellowRed: '파란빛이 더 흩어져 노랗거나 붉게',
    sunsetSea: '바다의 해넘이', noLook: '태양을 직접 보지 마세요',
    paper: '햇빛 아래 흰 종이', white: '대체로 하얗다',
    apollo: '아폴로 12호 · 1969년 11월', moonSky: '검은 하늘의 흰 태양',
    hubble: '허블이 찍은 오메가 센타우리', hot: '더 뜨거운 별: 푸른빛', cool: '덜 뜨거운 별: 붉은빛',
    dwarf: '"황색 왜성"', notYellow: '이름일 뿐, 노랗게 보인다는 뜻은 아니다', visible: '눈에 보이는 빛으로 찍은 태양 · SDO',
    unseen: '눈에 안 보이는 빛에 입힌 색', sdo: '태양 관측 위성 SDO',
    fromSun: '그 빛도 태양에서 왔다',
  };

  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#05050c'); g.addColorStop(0.5, '#0c0e1c'); g.addColorStop(1, '#06050a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.2 + 0.3 * (0.5 + 0.5 * Math.sin(T * 0.7 + ph))})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A photo over the whole screen; fx, fy: the point of it kept in view (shares of its width and
  // height) at py of the screen's height; zoom from z0 to z1 between from and from + len; dim:
  // darkened under diagrams. Returns the map from the picture's shares to the screen, or null
  // while it loads.
  function photo(name, T, from, { fx = 0.5, fy = 0.5, py = 0.5, z0 = 1, z1 = 1.05, len = 9, dim = 0 } = {}) {
    const im = art[name];
    const W = canvas.width, H = canvas.height;
    if (!im) { space(W, H, T); return null; }
    const z = z0 + (z1 - z0) * smooth(from, from + len, T);
    const cover = Math.max(W / im.width, H / im.height);
    const s = Math.max(cover * z, (py * H) / (fy * im.height), ((1 - py) * H) / ((1 - fy) * im.height));
    const w = im.width * s, h = im.height * s;
    const x = Math.min(0, Math.max(W - w, W / 2 - fx * w)), y = Math.min(0, Math.max(H - h, py * H - fy * h));
    ctx.drawImage(im, x, y, w, h);
    const g = ctx.createLinearGradient(0, H * 0.55, 0, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, 0.75)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (dim > 0) { ctx.fillStyle = `rgba(3, 4, 8, ${dim})`; ctx.fillRect(0, 0, W, H); }
    return (u, v) => [x + u * w, y + v * h];
  }
  // A picture cut to fill the box (x, y, w, h), keeping (fx, fy) of it in view; a thin frame.
  function tile(name, x, y, w, h, fx = 0.5, fy = 0.5, a = 1) {
    const im = art[name];
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#0a0a12'; ctx.fillRect(x, y, w, h);
    if (im) {
      const s = Math.max(w / im.width, h / im.height);
      const iw = im.width * s, ih = im.height * s;
      const ix = Math.min(x, Math.max(x + w - iw, x + w / 2 - fx * iw)), iy = Math.min(y, Math.max(y + h - ih, y + h / 2 - fy * ih));
      ctx.drawImage(im, ix, iy, iw, ih);
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }
  // A round picture of the Sun (an SDO image) cut to the circle (cx, cy, r); fill: how much
  // larger than the circle the whole picture is drawn, so its own disc meets the circle.
  function disc(name, cx, cy, r, fill, a = 1) {
    const im = art[name];
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.04, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#000'; ctx.fillRect(cx - r * 1.1, cy - r * 1.1, 2.2 * r, 2.2 * r);
    if (im) ctx.drawImage(im, cx - r * fill, cy - r * fill, r * 2 * fill, r * 2 * fill);
    ctx.restore();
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
  function arrow(x0, y0, x1, y1, col, a, width = 2.5) {
    if (a <= 0) return;
    const ang = Math.atan2(y1 - y0, x1 - x0), hs = 9 * dpr;
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.fillStyle = rgba(col, a); ctx.lineWidth = width * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(ang) * hs * 0.6, y1 - Math.sin(ang) * hs * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - Math.cos(ang - 0.45) * hs, y1 - Math.sin(ang - 0.45) * hs);
    ctx.lineTo(x1 - Math.cos(ang + 0.45) * hs, y1 - Math.sin(ang + 0.45) * hs);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // A glowing sun (cx, cy, r): white core, a soft halo of the given colour.
  function sun(cx, cy, r, halo = WHITE, a = 1, core = '#fffdf8') {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3.2);
    g.addColorStop(0, rgba(halo, 0.55)); g.addColorStop(1, rgba(halo, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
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
    for (const d of L.slice(2, 15)) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    // (Names stand above the caption box, which starts at 76% of the height.)
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(14, Math.floor(T / 9) + 1));
    const from = L[line];

    if (T < L[2]) {
      // 1: two tiles: the crayon Sun as we draw it above, the station's photo below (second).
      space(W, H, T);
      const gap = 10 * dpr, top = Math.max(TOP + 44 * dpr, H * 0.14), bottom = H * 0.72;
      const th = (bottom - top - gap - 30 * dpr) / 2, tw = W - gap * 2;
      const rows = [['crayon', w.drawn, YELLOW, 0.5, 0.45], ['iss', w.fromSpace, WHITE, 0.57, 0.36]];
      rows.forEach(([name, who, col, fx, fy], r) => {
        const k = r ? smooth(3.5, 4.5, T) : smooth(0, 0.8, T);
        const y = top + r * (th + gap + 30 * dpr) + 22 * dpr;
        tile(name, gap, y, tw, th, fx, fy, k);
        if (k > 0.3) label(1 + r, who, W / 2, y - 12 * dpr, rgba(col, 1), 15);
      });
    } else if (line === 2) {
      // 2: the station's photo, closing on the white Sun over the Earth's edge.
      const at = photo('iss', T, from, { fx: 0.57, fy: 0.36, py: 0.38, z0: 1, z1: 1.15 });
      if (at && T > from + 3) { const [sx, sy] = at(0.572, 0.355); ring(sx, sy, S * 0.1, WHITE, smooth(from + 3, from + 3.8, T), [6, 5]); }
      if (T > from + 0.8) label(3, w.iss, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 2.5) label(4, w.whiteSun, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 3) {
      // 3: six colours of light come in apart from the left, meet, and go on as one white beam
      // into an eye.
      space(W, H, T);
      const cy = H * 0.4, mx = W * 0.52, ex = W * 0.86;
      const k = smooth(from + 0.5, from + 2.5, T), k2 = smooth(from + 3, from + 4.5, T);
      RAINBOW.forEach((c, i) => {
        const y0 = cy + (i - 2.5) * S * 0.06;
        const x1 = W * 0.06 + (mx - W * 0.06) * k, y1 = y0 + (cy - y0) * k;
        ctx.strokeStyle = rgba(c, 0.9); ctx.lineWidth = 3 * dpr;
        ctx.beginPath(); ctx.moveTo(W * 0.06, y0); ctx.lineTo(x1, y1); ctx.stroke();
      });
      if (k2 > 0) {
        ctx.save();
        ctx.strokeStyle = rgba(WHITE, k2); ctx.lineWidth = 6 * dpr; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 12 * dpr;
        ctx.beginPath(); ctx.moveTo(mx, cy); ctx.lineTo(mx + (ex - mx - 18 * dpr) * k2, cy); ctx.stroke();
        ctx.restore();
        // The eye: an almond and its iris.
        ctx.save(); ctx.globalAlpha *= k2;
        ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 2 * dpr;
        ctx.beginPath(); ctx.moveTo(ex - 16 * dpr, cy); ctx.quadraticCurveTo(ex + 4 * dpr, cy - 16 * dpr, ex + 24 * dpr, cy); ctx.quadraticCurveTo(ex + 4 * dpr, cy + 16 * dpr, ex - 16 * dpr, cy); ctx.stroke();
        ctx.fillStyle = '#7fb0ff'; ctx.beginPath(); ctx.arc(ex + 3 * dpr, cy, 6 * dpr, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      if (T > from + 1) label(5, w.colors, W * 0.24, cy - S * 0.24, '#ffffff', 13, 'center', true);
      if (k2 > 0.4) label(6, w.mixed, W / 2, low, rgba(WHITE, 1), 15, 'center', true);
    } else if (line === 4) {
      // 4: NOAA's rainbow under a rain shaft.
      photo('rainbow', T, from, { fx: 0.7, fy: 0.85, py: 0.48, z0: 1, z1: 1.1 });
      if (T > from + 1) label(7, w.rainbow, W / 2, Math.max(TOP + 30 * dpr, H * 0.3), rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 5) {
      // 5: the top of the air seen from orbit, and blue scattered every way by the air.
      photo('air', T, from, { fx: 0.5, fy: 0.38, py: 0.36, dim: 0.15 });
      const k2 = smooth(from + 2, from + 3.5, T);
      for (const [mx, my, a0] of molecules) {
        const x = mx * W, y = H * 0.16 + my * H * 0.2;
        if (y < TOP + 30 * dpr && x < W * 0.4) continue;
        const run = ((T - from - 2) * 0.6 + a0) % 1;
        if (k2 > 0) for (let j = 0; j < 3; j++) {
          const a = a0 + (j * Math.PI * 2) / 3, d = S * 0.05 * (0.3 + run);
          ctx.fillStyle = rgba(BLUE, 0.9 * k2 * (1 - run));
          ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.2 * dpr, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (T > from + 0.8) label(8, w.airTop, W / 2, low, '#ffffff', 13, 'center', true);
      if (k2 > 0.3) label(9, w.blueAll, W / 2, low + step, rgba(BLUE, 1), 15, 'center', true);
    } else if (line === 6) {
      // 6: the painting: the high Sun at noon, white.
      photo('noon', T, from, { fx: 0.66, fy: 0.3, py: 0.3, z0: 1.08, z1: 1 });
      if (T > from + 1.5) label(10, w.noon, W / 2, low, rgba(WHITE, 1), 15, 'center', true);
    } else if (line === 7) {
      // 7: the Earth's edge and its air: a high Sun's short path from above, a low Sun's long
      // path from the side; blue falls off the long one, which reaches the eye yellow, then red.
      space(W, H, T);
      const R = W * 1.6, cx = W / 2, cy = H * 0.6 + R, band = S * 0.09;
      ctx.save();
      ctx.fillStyle = 'rgba(120, 180, 255, 0.18)';
      ctx.beginPath(); ctx.arc(cx, cy, R + band, 0, Math.PI * 2); ctx.arc(cx, cy, R, 0, Math.PI * 2, true); ctx.fill();
      ctx.fillStyle = '#0d1a2c'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      const ox = W * 0.42, oy = cy - Math.sqrt(R * R - (ox - cx) ** 2);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ox, oy, 4 * dpr, 0, Math.PI * 2); ctx.fill();
      const k1 = smooth(from + 0.5, from + 1.5, T), k2 = smooth(from + 2.5, from + 4.5, T);
      sun(ox, oy - band * 3.4, S * 0.03, WHITE, k1);
      arrow(ox, oy - band * 2.8, ox, oy - 6 * dpr, WHITE, k1);
      const x0 = W * 0.96, y0 = oy - band * 0.7;
      sun(x0, y0 - 10 * dpr, S * 0.03, ORANGE, k2, '#ffe2b8');
      const n = 7;
      for (let i = 0; i < n; i++) {
        const u = i / n, x = x0 + (ox - x0) * u, y = y0 + (oy - y0) * u;
        const shown = k2 * n - i;
        if (shown <= 0) break;
        ctx.strokeStyle = rgba(u < 0.35 ? [255, 245, 235] : u < 0.7 ? [255, 215, 130] : [255, 150, 100], 0.95);
        ctx.lineWidth = 3 * dpr;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (ox - x0) / n * Math.min(1, shown), y + (oy - y0) / n * Math.min(1, shown)); ctx.stroke();
        ctx.fillStyle = rgba(BLUE, 0.85 * Math.min(1, shown));
        ctx.beginPath(); ctx.arc(x + 4 * dpr, y - 8 * dpr - ((T * 8 + i * 3) % 6) * dpr, 2.2 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      if (k2 >= 1) { ctx.fillStyle = rgba(RED, 1); ctx.beginPath(); ctx.arc(ox, oy, 6 * dpr, 0, Math.PI * 2); ctx.fill(); }
      if (k1 > 0.3) label(11, w.highPath, ox, oy - band * 3.4 - S * 0.09, rgba(WHITE, 1), 13, 'center', true);
      if (k2 > 0.3) label(12, w.lowPath, W * 0.74, y0 - 34 * dpr, rgba(GOLD, 1), 13, 'center', true);
      if (T > from + 5) label(13, w.yellowRed, W / 2, low + step * 1.2, rgba(ORANGE, 1), 13, 'center', true);
    } else if (line === 8) {
      // 8: a sunset over the sea; a warning never to look straight at the Sun.
      photo('sunset', T, from, { fx: 0.3, fy: 0.85, py: 0.5, z0: 1, z1: 1.08 });
      if (T > from + 0.8) label(14, w.sunsetSea, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 4) label(15, w.noLook, W / 2, low + step, rgba(RED, 1), 15, 'center', true);
    } else if (line === 9) {
      // 9: the painting: white paper in the noon sun.
      photo('paper', T, from, { fx: 0.5, fy: 0.4, py: 0.38, z0: 1, z1: 1.06 });
      if (T > from + 1) label(16, w.paper, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3.5) label(17, w.white, W / 2, low + step, rgba(WHITE, 1), 15, 'center', true);
    } else if (line === 10) {
      // 10: Apollo 12's photo: the Sun in the Moon's sky, ringed.
      const at = photo('apollo', T, from, { fx: 0.62, fy: 0.255, py: 0.36, z0: 1, z1: 1.1 });
      if (at && T > from + 2.5) { const [sx, sy] = at(0.655, 0.255); ring(sx, sy, S * 0.17, WHITE, smooth(from + 2.5, from + 3.3, T), [6, 5]); }
      if (T > from + 0.8) label(18, w.apollo, W / 2, low, '#ffffff', 13, 'center', true);
      if (T > from + 3) label(19, w.moonSky, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 11) {
      // 11: Hubble's crowd of stars at the core of Omega Centauri: blue ones and red ones.
      const at = photo('stars', T, from, { fx: 0.55, fy: 0.5, py: 0.36, z0: 1, z1: 1.12, len: 9 });
      if (at) {
        const kb = smooth(from + 2.5, from + 3.3, T), kr = smooth(from + 5, from + 5.8, T);
        // (A bright blue star and a bright red one, found in the picture by their colour.)
        const [bx, by] = at(0.523, 0.746), [rx, ry] = at(0.5875, 0.3756);
        ring(bx, by, S * 0.05, BLUE, kb, [5, 4]);
        ring(rx, ry, S * 0.05, RED, kr, [5, 4]);
        if (kb > 0.3) label(21, w.hot, bx, by + S * 0.05 + 16 * dpr, rgba(BLUE, 1), 14, 'center', true);
        if (kr > 0.3) label(22, w.cool, rx, ry + S * 0.05 + 16 * dpr, rgba(RED, 1), 14, 'center', true);
      }
      if (T > from + 0.8) label(20, w.hubble, W / 2, low + step * 2, '#ffffff', 12, 'center', true);
    } else if (line === 12) {
      // 12: SDO's Sun in visible light, the "yellow dwarf" name over it.
      space(W, H, T);
      const r = Math.min(W * 0.3, H * 0.16), cy = Math.max(TOP + r + 34 * dpr, H * 0.3);
      const kd = smooth(from, from + 1, T);
      disc('sdoWhite', W / 2, cy, r, 1.08, kd);
      // (SDO's visible-light picture is grey: lifted toward white.)
      ctx.save(); ctx.globalAlpha *= 0.35 * kd; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (T > from + 0.8) label(23, w.dwarf, W / 2, cy - r - 18 * dpr, rgba(YELLOW, 1), 16);
      if (T > from + 1.5) label(24, w.visible, W / 2, cy + r + 18 * dpr, '#ffffff', 12, 'center', true);
      if (T > from + 4) label(25, w.notYellow, W / 2, cy + r + 18 * dpr + step * 1.3, rgba(WHITE, 1), 14, 'center', true);
    } else if (line === 13) {
      // 13: four SDO Suns, one after another: green, gold, purple, blue; colours given to light
      // the eye cannot see.
      space(W, H, T);
      const r = Math.min(W * 0.17, H * 0.085), top = Math.max(TOP + r + 16 * dpr, H * 0.2), cx = [W * 0.3, W * 0.7], cyy = [top, top + r * 2.3];
      const under = cyy[1] + r + 24 * dpr;
      ['sdoGreen', 'sdoGold', 'sdoPurple', 'sdoBlue'].forEach((name, i) => {
        disc(name, cx[i % 2], cyy[i >> 1], r, 1.22, smooth(from + 0.4 + i * 0.9, from + 1.2 + i * 0.9, T));
      });
      if (T > from + 4) label(26, w.unseen, W / 2, under, rgba(GOLD, 1), 15, 'center', true);
      if (T > from + 4.8) label(27, w.sdo, W / 2, under + step, '#ffffff', 12, 'center', true);
    } else {
      // 14: back to the white paper in the sun, slowly drawing away.
      photo('paper', T, from, { fx: 0.5, fy: 0.4, py: 0.38, z0: 1.12, z1: 1, len: 9 });
      if (T > from + 2) label(28, w.fromSun, W / 2, low, rgba(WHITE, 1), 15, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
