// How was the distance to a star measured? (the user, 2026-11-30: "센타우리가 4광년 거리에 있다는건
// 어떻게 알았어?", "만들어", "그대로 만들어"; the captions checked by GPT,
// assets/codex/parallax/answer1.md). Painted backgrounds (GPT, assets/parallax/*.webp) under
// drawn diagrams, as the full Moon's course has them.
//   intro:   a child on a hill under the stars: how far are they?
//   finger:  a finger held up before a far valley, seen with one eye and then the other: it jumps;
//            held closer, it jumps more; the two eyes' gap and the jump give its distance.
//   orbit:   from above, the Earth round the Sun; half a year apart it stands 300 million km
//            across; a near star seen from both shifts against the far ones (a small window of
//            the sky as seen from the Earth); the shift as small as a coin's thickness 200 m off.
//   history: Königsberg, 1838: Bessel, 61 Cygni; the Cape, Henderson, Alpha Centauri.
//   far:     the thin triangle to Alpha Centauri, 4.37 light-years; Proxima beside it, 4.24; at
//            Voyager 1's speed, about 77,000 years; the shift coming back each year (the Earth goes
//            round); Gaia and more than a billion stars.
//   cepheid: further off, stars whose light rises and falls (the user, 2026-11-30: "더 먼거리는
//            변광성을 이용하지않나?", "넣어"): Leavitt, 1912, the slower the brighter; their true
//            brightness against how bright they look (candles), the scale set today by near ones
//            measured by their shift; Hubble, by those in Andromeda, another galaxy (told 1925).
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  intro: [0, 9],
  finger: [9, 36],
  orbit: [36, 72],
  history: [72, 99],
  far: [99, 144],
  cepheid: [144, 180],
  end: [180, 189],
};
export const END = 189;
// The course's seconds → the stage's own, fitted to 하린's lines (as the full Moon's). [course, stage]
// (Each gap at least the longest of the four languages' lines + 0.7 s: lines 9, 10, 12, 17, 18
// and 20, read longest in Japanese or Chinese, push what follows them later.)
export const KNOTS = [
  [0, 0],
  [72, 72],
  [82.59, 81],
  [91.66, 90],
  [100.66, 99],
  [111.82, 108],
  [120.82, 116.99],
  [129.82, 125.99],
  [138.82, 134.98],
  [147.82, 143.98],
  [157.11, 152.97],
  [167.25, 161.97],
  [176.25, 170.96],
  [185.32, 179.96],
  [194.37, 189],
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
// Within the parts: when each thing comes (stage seconds, one caption each).
const FINGER = { jump: 18, eyes: 27 };
const ORBIT = { across: 45, shift: 54, coin: 63 };
const HISTORY = { bessel: 81, cape: 90 };
const FAR = { proxima: 108, voyager: 117, yearly: 126, gaia: 135 };
const CEPH = { leavitt: 153, ruler: 162, andromeda: 171 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], SKY = [150, 190, 255], ROSE = [255, 150, 170], STAR = [255, 244, 220], RED = [255, 130, 110];

export function createParallaxStage(canvas, { maxDpr = 2 } = {}) {
  const ctx = canvas.getContext('2d');
  const base = import.meta.env?.BASE_URL ?? './';
  let dpr = 1;
  function resize() {
    dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    canvas.width = Math.round((canvas.clientWidth || innerWidth) * dpr);
    canvas.height = Math.round((canvas.clientHeight || innerHeight) * dpr);
  }
  resize();

  // The painted backgrounds, and the hand (its own picture, the rest clear).
  const art = {};
  for (const name of ['hills', 'valley', 'hand', 'konigsberg', 'cape', 'gaia']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/parallax/${name}.webp`;
  }

  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 260 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // The far stars in the window of the sky seen from the Earth.
  const farStars = Array.from({ length: 46 }, () => [rnd(), rnd(), 0.5 + rnd() * 1.2]);
  // The stars Gaia measured, filling in.
  const gaiaStars = Array.from({ length: 2600 }, () => {
    // (Thicker along a band: the Milky Way.)
    const u = rnd(), band = (rnd() + rnd() + rnd() - 1.5) * 0.35;
    return [u, 0.5 + band + (u - 0.5) * 0.25, 0.3 + rnd() * 0.9, rnd()];
  });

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
    far: '얼마나 멀까?', leftEye: '왼눈으로', rightEye: '오른눈으로', closer: '가까이 댈수록 크게 뜀', gap: '두 눈의 간격', jumpBy: '옮겨 보이는 정도',
    sun: '태양', earth: '지구', now: '지금', half: '반년 뒤', across: '약 3억 km', sky: '지구에서 본 하늘', near: '가까운 별', farStars: '먼 별들',
    coin: '200m 밖 동전의 두께', coinNote: '알파 센타우리가 옮겨 보이는 정도',
    bessel: ['1838년 · 베셀', '백조자리 61번 별'], henderson: ['1839년 · 헨더슨', '알파 센타우리'],
    alpha: '알파 센타우리', dist: '빛으로 4.37년 · 41조 km', proxima: '프록시마 · 4.24광년', voyager: '보이저 1호의 빠르기로', years: (n) => `${n.toLocaleString('ko-KR')}년`,
    yearly: '해마다 같은 길을 되풀이', gaia: '가이아 · 별 10억 개 넘게', same: '실제 밝기가 같은 촛불', dim: '멀수록 어둡게 보임',
    cepheid: '세페이드', lightCurve: '밝기가 오르내림', leavitt: '1912년 · 헨리에타 리빗', slow: ['천천히 오르내림', '실제로 더 밝음'], fast: ['빨리 오르내림', '실제로 더 어두움'],
    ruler: '눈금: 가까운 세페이드의 시차', hubble: '허블 · 1925년', andromeda: '안드로메다 · 약 250만 광년', other: '우리 은하 밖의 다른 은하',
  };

  // A painting over the whole screen, cut to fill it, slowly coming closer.
  function paint(name, T, from, alpha = 1, dim = 0, shift = 0) {
    const img = art[name];
    const W = canvas.width, H = canvas.height;
    const z = 1 + 0.04 * smooth(from, from + 20, T);
    const s = (img ? Math.max(W / img.width, H / img.height) : 1) * z;
    const w = (img?.width ?? W) * s, h = (img?.height ?? H) * s, x = (W - w) / 2 + shift, y = (H - h) * 0.4;
    // (Still loading: the stars meanwhile, not a black screen.)
    if (!img) space(W, H, T);
    else {
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.drawImage(img, x, y, w, h);
      if (dim > 0) { ctx.fillStyle = `rgba(4, 7, 16, ${dim})`; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
    }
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
  // A glowing star.
  function glowStar(x, y, r, col, a = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(0.25, rgba(col, 0.55 * a)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 255, 255, ${a})`; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, Math.PI * 2); ctx.fill();
  }
  function line(x0, y0, x1, y1, col, a, w = 1.5, dash = null) {
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr;
    if (dash) ctx.setLineDash(dash.map((d) => d * dpr));
    ctx.shadowColor = rgba(col, 0.6 * a); ctx.shadowBlur = 6 * dpr;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.restore();
  }
  function round(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // A dark glass card.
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
  // An eye, open or shut.
  function eye(x, y, r, open, col) {
    ctx.save();
    ctx.strokeStyle = rgba(col, 0.95); ctx.lineWidth = 2 * dpr; ctx.lineCap = 'round';
    if (open) {
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y - r * 0.9, x + r, y); ctx.quadraticCurveTo(x, y + r * 0.9, x - r, y); ctx.stroke();
      ctx.fillStyle = rgba(col, 0.95); ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + r * 0.6, x + r, y); ctx.stroke();
    }
    ctx.restore();
  }
  // Which eye looks at T: left, then right, each for a beat; e from -1 (left) to 1 (right).
  const eyeAt = (T, beat = 1.4) => {
    const k = (T / beat) % 2;
    return -1 + 2 * smooth(0.82, 1, k) * (1 - smooth(1.82, 2, k));
  };

  // The Sun, the Earth's round and a near star from above; returns where things are.
  function orbitView(W, H, T, S, { cy = H * 0.5, R = S * 0.27, shiftOn = 1, labels = true, starY = H * 0.17 } = {}) {
    const cx = W / 2;
    // The round.
    ctx.strokeStyle = 'rgba(150, 190, 255, 0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.42, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    // The Sun.
    const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * 0.08);
    sg.addColorStop(0, 'rgba(255, 240, 200, 1)'); sg.addColorStop(0.3, 'rgba(255, 200, 110, 0.9)'); sg.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, S * 0.08, 0, Math.PI * 2); ctx.fill();
    // The Earth, going round once in 8 s (left at the start).
    const a = Math.PI + (2 * Math.PI * T) / 8;
    const ex = cx + R * Math.cos(a), ey = cy + R * 0.42 * Math.sin(a);
    const L = [cx - R, cy], Rt = [cx + R, cy];
    const sx = cx, sy = starY;
    // The two sight lines, from half a year apart.
    if (shiftOn > 0) {
      line(L[0], L[1], sx, sy, SKY, 0.55 * shiftOn, 1.2, [5, 5]);
      line(Rt[0], Rt[1], sx, sy, ROSE, 0.55 * shiftOn, 1.2, [5, 5]);
      for (const [p, c] of [[L, SKY], [Rt, ROSE]]) { ctx.fillStyle = rgba(c, 0.5 * shiftOn); ctx.beginPath(); ctx.arc(p[0], p[1], 5 * dpr, 0, Math.PI * 2); ctx.fill(); }
    }
    // The Earth.
    const eg = ctx.createRadialGradient(ex - 2 * dpr, ey - 2 * dpr, 0, ex, ey, 9 * dpr);
    eg.addColorStop(0, '#9fd0ff'); eg.addColorStop(0.6, '#2f6fb8'); eg.addColorStop(1, '#173a66');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 8 * dpr, 0, Math.PI * 2); ctx.fill();
    // The near star.
    glowStar(sx, sy, 4 * dpr, STAR, 1);
    if (labels) {
      label(10, w_.sun, cx, cy + S * 0.11, '#ffe2a6', 12);
      // (Its name only until the two places are marked: it passes over their names.)
      if (shiftOn < 0.5) label(11, w_.earth, ex, ey + 18 * dpr, '#cfe0ff', 12);
      if (labels !== 'noStar') label(12, w_.near, sx, sy - 22 * dpr, '#fff4dc', 12);
      if (shiftOn > 0.5) {
        label(13, w_.now, L[0], L[1] + 20 * dpr, rgba(SKY, 1), 12);
        label(14, w_.half, Rt[0], Rt[1] + 20 * dpr, rgba(ROSE, 1), 12);
      }
    }
    // Where the near star seems to be against the far ones: -1 seen from the left, 1 from the right.
    return { seen: -Math.cos(a) };
  }
  // The window of the sky seen from the Earth: the far stars fixed, the near one shifting.
  function skyWindow(W, H, S, seen, y0, a = 1, trail = 0) {
    const x0 = W * 0.1, cw = W * 0.8, ch = S * 0.26;
    card(x0, y0, cw, ch, a);
    ctx.save();
    round(x0, y0, cw, ch, 16 * dpr); ctx.clip();
    for (const [u, v, r] of farStars) {
      ctx.fillStyle = `rgba(220, 228, 255, ${0.55 * a})`;
      ctx.beginPath(); ctx.arc(x0 + u * cw, y0 + 0.14 * ch + v * ch * 0.72, r * dpr, 0, Math.PI * 2); ctx.fill();
    }
    const mx = x0 + cw / 2, my = y0 + ch * 0.55, span = cw * 0.16;
    if (trail > 0) {
      ctx.strokeStyle = rgba(GOLD, 0.45 * trail * a); ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); ctx.ellipse(mx, my, span, span * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
    }
    glowStar(mx + span * seen, my, 3.5 * dpr, STAR, a);
    ctx.restore();
    label(15, w_.sky, W / 2, y0 + 14 * dpr, '#dfe6f6', 12);
    return { x0, cw, ch };
  }
  // A Cepheid's light at T, 0 to 1: a quick rise and a slow fall, once in `period` s.
  const pulse = (T, period) => {
    const k = (((T / period) % 1) + 1) % 1;
    return k < 0.25 ? smooth(0, 0.25, k) : 1 - smooth(0.25, 1, k);
  };
  // A candle with its flame, this tall, its light this bright.
  function candle(x, y, h, light) {
    const wv = h * 0.2;
    ctx.fillStyle = 'rgba(235, 225, 205, 0.9)';
    round(x - wv / 2, y - h, wv, h, wv * 0.25); ctx.fill();
    const fy = y - h - h * 0.16;
    const g = ctx.createRadialGradient(x, fy, 0, x, fy, h * 1.6);
    g.addColorStop(0, `rgba(255, 210, 130, ${0.55 * light})`); g.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, fy, h * 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 240, 200, ${0.6 + 0.4 * light})`;
    ctx.beginPath(); ctx.ellipse(x, fy, h * 0.07, h * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  }

  let w_ = WORDS;
  function update(T, words) {
    T = stageTime(T);
    const w = { ...WORDS, ...(words ?? {}) };
    w_ = w;
    used.clear();
    const W = canvas.width, H = canvas.height, S = Math.min(W, H * 0.62);
    // Top names start under the corner clock (render/clockZone.js).
    const TOP = topLine(W, H, dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // Dips to black between the scenes; lit 2 s before the course's start (no black start).
    let fade = smooth(-2, -1.2, T) * (1 - smooth(END - 1.5, END, T));
    for (const d of [PARTS.finger[0], PARTS.orbit[0], PARTS.history[0], HISTORY.cape, PARTS.far[0], FAR.yearly, FAR.gaia, PARTS.cepheid[0], CEPH.ruler, CEPH.andromeda, PARTS.end[0]]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;

    if (inside(PARTS.intro, T)) {
      paint('hills', T, 0);
      // (Below the course's title, which stands over the top of the screen for its first 10 s:
      // at 30% the two met, the user, 2026-11-30: "겹친다".)
      if (T > 3) label(1, w.far, W / 2, H * 0.47, rgba(GOLD, 1), 22);
    } else if (inside(PARTS.finger, T) || inside(PARTS.end, T)) {
      // A finger before a far valley, one eye and then the other.
      const endPart = inside(PARTS.end, T);
      const e = eyeAt(T);
      const closer = endPart ? 0 : smooth(FINGER.jump + 1, FINGER.jump + 3, T);
      const jumpPx = S * (0.07 + 0.09 * closer);
      paint('valley', T, endPart ? PARTS.end[0] : PARTS.finger[0], 1, 0, -e * S * 0.004);
      // The hand.
      const img = art.hand;
      const hh = H * (0.36 + 0.1 * closer), hw = img ? (hh * img.width) / img.height : hh * 0.57;
      const hx = W / 2 + e * jumpPx - hw / 2, hy = H * 0.72 - hh;
      if (img) ctx.drawImage(img, hx, hy, hw, hh);
      // The two eyes and which looks.
      const ey = H * 0.2;
      eye(W / 2 - S * 0.09, ey, S * 0.035, e < 0, GOLD);
      eye(W / 2 + S * 0.09, ey, S * 0.035, e >= 0, GOLD);
      label(20, e < 0 ? w.leftEye : w.rightEye, W / 2, ey + S * 0.07, rgba(GOLD, 1), 13);
      if (closer > 0.5 && T < FINGER.eyes) label(21, w.closer, W / 2, H * 0.27, '#ffffff', 14);
      // The two eyes' gap and the lines to the fingertip.
      if (!endPart && T >= FINGER.eyes) {
        const k = smooth(FINGER.eyes, FINGER.eyes + 2, T);
        const tip = [W / 2 + e * jumpPx, hy + hh * 0.01];
        const lx = W / 2 - S * 0.09, rx = W / 2 + S * 0.09, by = H * 0.69;
        line(lx, by, tip[0], tip[1], SKY, 0.8 * k, 2);
        line(rx, by, tip[0], tip[1], ROSE, 0.8 * k, 2);
        line(lx, by, rx, by, GOLD, k, 2.5);
        label(22, w.gap, W / 2, by + 16 * dpr, rgba(GOLD, 1), 12);
        // Where the fingertip seems against the valley from each eye.
        const far = H * 0.36;
        for (const [s, c] of [[-1, SKY], [1, ROSE]]) { ctx.fillStyle = rgba(c, 0.9 * k); ctx.beginPath(); ctx.arc(W / 2 + s * jumpPx * 1.6, far, 5 * dpr, 0, Math.PI * 2); ctx.fill(); }
        line(W / 2 - jumpPx * 1.6, far, W / 2 + jumpPx * 1.6, far, STAR, 0.9 * k, 2, [4, 4]);
        label(23, w.jumpBy, W / 2, far - 16 * dpr, '#fff4dc', 12);
      }
    } else if (inside(PARTS.orbit, T)) {
      space(W, H, T);
      const shiftOn = smooth(ORBIT.shift - 1, ORBIT.shift + 1, T);
      const coin = smooth(ORBIT.coin, ORBIT.coin + 1.5, T);
      // (The window of the sky below the game's clock: render/clockZone.js.)
      const { seen } = orbitView(W, H, T, S, { cy: H * 0.55, starY: H * 0.39, shiftOn, labels: coin > 0 ? 'noStar' : true });
      // Half a year apart: 300 million km across.
      const ac = smooth(ORBIT.across, ORBIT.across + 1.5, T) * (1 - coin);
      if (ac > 0) {
        const R = S * 0.27, cy = H * 0.55, y = cy + R * 0.42 + 26 * dpr;
        line(W / 2 - R, y, W / 2 + R, y, GOLD, ac, 2);
        line(W / 2 - R, y - 6 * dpr, W / 2 - R, y + 6 * dpr, GOLD, ac, 2);
        line(W / 2 + R, y - 6 * dpr, W / 2 + R, y + 6 * dpr, GOLD, ac, 2);
        label(16, w.across, W / 2, y + 16 * dpr, rgba(GOLD, 1), 13);
      }
      // The sky from the Earth, at the top: the near star shifting as the Earth goes round.
      if (shiftOn > 0 && coin < 1) skyWindow(W, H, S, seen, Math.max(H * 0.18, TOP - 10 * dpr), shiftOn * (1 - coin));
      // As small as a coin's thickness 200 m off.
      if (coin > 0) {
        const y0 = H * 0.2, ch = S * 0.36;
        card(W * 0.06, y0, W * 0.88, ch, coin);
        const ex = W * 0.14, ey = y0 + ch * 0.6, cx2 = W * 0.86;
        eye(ex, ey, S * 0.03, true, GOLD);
        line(ex + S * 0.04, ey, cx2 - 8 * dpr, ey, STAR, 0.7 * coin, 1.5, [6, 6]);
        // The coin, edge on: a thin bright line.
        ctx.fillStyle = rgba(GOLD, coin); ctx.fillRect(cx2 - 1 * dpr, ey - 9 * dpr, 2.5 * dpr, 18 * dpr);
        label(17, w.coin, W / 2, y0 + ch * 0.28, '#ffffff', 15);
        label(18, w.coinNote, W / 2, y0 + ch * 0.85, rgba(GOLD, 1), 12);
        label(19, '200m', (ex + cx2) / 2, ey - 14 * dpr, '#dfe6f6', 12);
      }
    } else if (inside(PARTS.history, T)) {
      const cape = T >= HISTORY.cape;
      paint(cape ? 'cape' : 'konigsberg', T, cape ? HISTORY.cape : PARTS.history[0], 1, 0.1);
      const who = cape ? w.henderson : T >= HISTORY.bessel ? w.bessel : null;
      if (who) {
        const k = smooth(cape ? HISTORY.cape + 0.5 : HISTORY.bessel, (cape ? HISTORY.cape + 0.5 : HISTORY.bessel) + 1.5, T);
        ctx.save(); ctx.globalAlpha *= k;
        card(W * 0.14, H * 0.2, W * 0.72, S * 0.2, 1);
        ctx.restore();
        if (k > 0.3) {
          label(30, who[0], W / 2, TOP + S * 0.065, rgba(GOLD, 1), 18);
          label(31, who[1], W / 2, TOP + S * 0.14, '#dfe6f6', 14);
        }
      }
    } else if (inside(PARTS.far, T)) {
      if (T < FAR.yearly) {
        // The thin triangle to Alpha Centauri; Proxima; Voyager crawling.
        space(W, H, T);
        const by = H * 0.62, R = S * 0.11, top = Math.max(H * 0.17, TOP + 24 * dpr), cx = W / 2;
        const k = smooth(PARTS.far[0] + 0.5, PARTS.far[0] + 3, T);
        ctx.strokeStyle = 'rgba(150, 190, 255, 0.35)'; ctx.lineWidth = 1.2 * dpr;
        ctx.beginPath(); ctx.ellipse(cx, by, R, R * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
        const sg = ctx.createRadialGradient(cx, by, 0, cx, by, S * 0.04);
        sg.addColorStop(0, 'rgba(255, 240, 200, 1)'); sg.addColorStop(1, 'rgba(255, 170, 80, 0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, by, S * 0.04, 0, Math.PI * 2); ctx.fill();
        const ty = top + (by - top) * (1 - k);
        line(cx - R, by, cx, ty, SKY, 0.85, 1.6);
        line(cx + R, by, cx, ty, ROSE, 0.85, 1.6);
        line(cx - R, by, cx + R, by, GOLD, 0.9, 2);
        glowStar(cx, top, 5 * dpr, STAR, k);
        glowStar(cx + 7 * dpr, top + 3 * dpr, 3.5 * dpr, [255, 220, 170], k);
        label(40, w.alpha, cx, top - 24 * dpr, '#fff4dc', 14);
        if (k > 0.9) label(41, w.dist, cx + S * 0.03, (top + by) / 2, rgba(GOLD, 1), 13, 'left');
        label(42, w.sun, cx, by + S * 0.07, '#ffe2a6', 12);
        const px = smooth(FAR.proxima, FAR.proxima + 1.5, T);
        if (px > 0) {
          const qx = cx - S * 0.12, qy = top + S * 0.06;
          glowStar(qx, qy, 2.5 * dpr, RED, px);
          label(43, w.proxima, qx - 8 * dpr, qy + 16 * dpr, '#ffb4a6', 12, 'right');
        }
        const vg = smooth(FAR.voyager, FAR.voyager + 1, T);
        if (vg > 0) {
          // A probe creeping up from the Sun; the years counting.
          const run = smooth(FAR.voyager + 0.5, FAR.yearly - 1.5, T);
          const vy = by - (by - top) * 0.04 * run, vx = cx - S * 0.02;
          ctx.fillStyle = rgba([220, 230, 255], vg); ctx.beginPath(); ctx.arc(vx, vy - S * 0.06, 3 * dpr, 0, Math.PI * 2); ctx.fill();
          const ty2 = (top + by) / 2 + 46 * dpr;
          label(45, w.years(Math.round((77000 * run) / 100) * 100), cx + S * 0.03, ty2, rgba(GOLD, 1), 22, 'left');
          label(44, w.voyager, cx + S * 0.03, ty2 + 22 * dpr, '#dfe6f6', 12, 'left');
        }
      } else if (T < FAR.gaia) {
        // The shift comes back each year: the Earth goes round.
        space(W, H, T);
        const { seen } = orbitView(W, H, T, S, { cy: H * 0.55, starY: H * 0.39, shiftOn: 1 });
        skyWindow(W, H, S, seen, Math.max(H * 0.18, TOP - 10 * dpr), 1, smooth(FAR.yearly + 1, FAR.yearly + 3, T));
        label(46, w.yearly, W / 2, H * 0.68, rgba(GOLD, 1), 13);
      } else {
        // Gaia, then the stars it measured filling a map.
        paint('gaia', T, FAR.gaia, 1, 0.05);
        // (Over the sky round it, no card: the stars it measured coming in, thicker along the
        // Milky Way.)
        const map = smooth(FAR.gaia + 3, FAR.gaia + 4, T);
        if (map > 0) {
          const n = Math.floor(gaiaStars.length * smooth(FAR.gaia + 3.5, PARTS.far[1] - 1, T));
          for (let i = 0; i < n; i++) {
            const [u, v, r, c] = gaiaStars[i];
            const y = H * 0.05 + v * H * 0.6;
            ctx.fillStyle = c < 0.2 ? `rgba(255, 210, 150, ${0.85 * map})` : `rgba(255, 236, 190, ${0.7 * map})`;
            ctx.fillRect(W * u, y, r * dpr * 1.2, r * dpr * 1.2);
          }
          label(47, w.gaia, W / 2, H * 0.66, rgba(GOLD, 1), 15);
        }
      }
    } else if (inside(PARTS.cepheid, T)) {
      space(W, H, T);
      if (T < CEPH.ruler) {
        // A star whose light rises and falls, and its light over time; then two, the slow one
        // the brighter (Leavitt).
        const two = smooth(CEPH.leavitt, CEPH.leavitt + 1.5, T);
        const one = 1 - two;
        if (one > 0) {
          const p = pulse(T, 2.4);
          glowStar(W / 2, H * 0.36, S * (0.012 + 0.012 * p), [255, 226, 160], one);
          label(50, w.cepheid, W / 2, H * 0.36 + S * 0.12, rgba(GOLD, one), 15);
          // Its light curve in a card, the last 7 s of it.
          const y0 = H * 0.5, ch = S * 0.2, x0 = W * 0.1, cw = W * 0.8;
          ctx.save(); ctx.globalAlpha *= one; card(x0, y0, cw, ch); ctx.restore();
          ctx.save();
          ctx.strokeStyle = rgba(GOLD, 0.9 * one); ctx.lineWidth = 2 * dpr; ctx.shadowColor = rgba(GOLD, 0.6); ctx.shadowBlur = 6 * dpr;
          ctx.beginPath();
          for (let k = 0; k <= 120; k++) {
            const t = T - 7 + (7 * k) / 120;
            const x = x0 + cw * 0.05 + cw * 0.9 * (k / 120), y = y0 + ch * 0.8 - ch * 0.6 * pulse(t, 2.4);
            if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          }
          ctx.stroke(); ctx.restore();
          label(51, w.lightCurve, W / 2, y0 + ch + 16 * dpr, '#dfe6f6', 12);
        }
        if (two > 0) {
          const slow = pulse(T, 3.4), fast = pulse(T, 1.1);
          glowStar(W * 0.3, H * 0.42, S * (0.02 + 0.014 * slow), [255, 226, 160], two);
          glowStar(W * 0.72, H * 0.42, S * (0.006 + 0.004 * fast), [255, 226, 160], two);
          label(52, w.leavitt, W / 2, H * 0.24, rgba(GOLD, two), 17);
          label(53, w.slow[0], W * 0.3, H * 0.42 + S * 0.14, '#fff4dc', 13);
          label(54, w.slow[1], W * 0.3, H * 0.42 + S * 0.14 + 18 * dpr, rgba(GOLD, two), 12);
          label(55, w.fast[0], W * 0.72, H * 0.42 + S * 0.14, '#fff4dc', 13);
          label(56, w.fast[1], W * 0.72, H * 0.42 + S * 0.14 + 18 * dpr, '#aab6cc', 12);
        }
      } else if (T < CEPH.andromeda) {
        // True brightness against how bright it looks: candles alike, the far one dimmer; the
        // scale set by near ones measured by their shift.
        const k = smooth(CEPH.ruler + 0.5, CEPH.ruler + 2, T);
        const gy = H * 0.6;
        ctx.strokeStyle = 'rgba(150, 170, 210, 0.25)'; ctx.lineWidth = 1 * dpr;
        ctx.beginPath(); ctx.moveTo(W * 0.08, gy); ctx.lineTo(W * 0.92, gy - H * 0.12); ctx.stroke();
        candle(W * 0.24, gy - H * 0.02, S * 0.2, 1);
        candle(W * 0.72, gy - H * 0.1, S * 0.07, 0.25 + 0.75 * (1 - k));
        label(48, w.same, W / 2, H * 0.24, '#ffffff', 15);
        if (k > 0.5) label(49, w.dim, W * 0.72, gy - H * 0.1 + 18 * dpr, rgba(GOLD, 1), 12);
        if (T > CEPH.ruler + 4) label(57, w.ruler, W / 2, H * 0.3, rgba(GOLD, 1), 13);
      } else {
        // Andromeda, a pulsing star in it: another galaxy.
        const cx = W / 2, cy = H * 0.42, R = S * 0.42;
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(-0.6); ctx.scale(1, 0.34);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
        g.addColorStop(0, 'rgba(255, 236, 200, 0.95)'); g.addColorStop(0.12, 'rgba(250, 215, 170, 0.6)'); g.addColorStop(0.5, 'rgba(170, 180, 230, 0.22)'); g.addColorStop(1, 'rgba(120, 140, 210, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(30, 22, 30, 0.3)'; ctx.lineWidth = R * 0.035;
        for (const r of [0.3, 0.46]) { ctx.beginPath(); ctx.arc(0, 0, R * r, Math.PI * 1.0, Math.PI * 1.85); ctx.stroke(); }
        ctx.restore();
        const sx = cx + R * 0.36, sy = cy - R * 0.08;
        const p = pulse(T, 2.4);
        glowStar(sx, sy, S * (0.004 + 0.004 * p), [255, 226, 160], 1);
        ctx.strokeStyle = rgba(GOLD, 0.7); ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); ctx.arc(sx, sy, S * 0.04, 0, Math.PI * 2); ctx.stroke();
        label(58, w.hubble, W / 2, TOP, rgba(GOLD, 1), 17);
        label(59, w.andromeda, W / 2, H * 0.62, '#dfe6f6', 14);
        if (T > CEPH.andromeda + 4) label(60, w.other, W / 2, H * 0.62 + 22 * dpr, rgba(GOLD, 1), 13);
      }
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
