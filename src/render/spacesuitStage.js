// Why are some spacesuits white and others orange? (the user, 2026-12-04: "우주복은 왜 어떤 것은
// 하얗고 어떤 것은 주황색일까?", "그대로 만들어"; the captions checked by GPT,
// assets/codex/spacesuit/check1-answer.md). Real NASA photos only (the user: "가급적 진짜 사진 쓰면
// 안 되?"; GPT paintings were made first, kept in assets/codex/spacesuit/art): the 2019 suits
// side by side, spacewalks, Apollo 14's commander, crews strapped in, a raft, the shuttle's pumpkin
// suits, Artemis II; and drawn diagrams.
//   intro:  white and orange; white outside the craft, orange going up and coming down.
//   white:  120 °C in the Sun, −160 °C in the shade; white turns sunlight away; easy to see on black;
//           red stripes for the commander from Apollo 13.
//   orange: worn inside if the air leaks; sunlight matters less there, being found matters more;
//           escape or splashdown on the sea; international orange; the shuttle's pumpkin suit.
//   now:    Artemis in orange; Soyuz white and blue, SpaceX white and black.
//   end:    white against the Sun, orange to be found on the sea.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  intro: [0, 18],
  white: [18, 54],
  orange: [54, 99],
  now: [99, 117],
  end: [117, 126],
};
export const END = 126;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [9, 9],
  [19.08, 18],
  [30.61, 27],
  [39.61, 36],
  [48.76, 45],
  [61.15, 54],
  [70.15, 63],
  [80.62, 72],
  [91.78, 81],
  [100.78, 90],
  [113.58, 99],
  [122.58, 108],
  [134.23, 117],
  [147.23, END],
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
const INTRO = { two: 9 };
const WHITE = { bounce: 27, seen: 36, stripes: 45 };
const ORANGE = { inside: 63, sea: 72, dot: 81, shuttle: 90 };
const NOW = { others: 108 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const ORANGE_C = [255, 122, 40], WHITE_C = [238, 242, 248], SKY = [150, 190, 255], HOT = [255, 140, 90], COLD = [140, 200, 255], RED = [225, 50, 50];
const SUN = [255, 215, 120];

export function createSpacesuitStage(canvas, { maxDpr = 2 } = {}) {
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
    suits: 'assets/spacesuit/suits.webp', mmu: 'assets/spacesuit/mmu.webp', raft: 'assets/spacesuit/raft.webp', seated: 'assets/spacesuit/seated.webp',
    spacewalk: 'assets/spacesuit/spacewalk.webp', shepard: 'assets/spacesuit/shepard.webp',
    shuttle: 'assets/spacesuit/shuttle.webp', artemis: 'assets/spacesuit/artemis.webp',
  };
  for (const [name, src] of Object.entries(SRC)) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}${src}`;
  }

  let seed = 41;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 200 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // Whitecaps on the sea: place, length, phase.
  const foam = Array.from({ length: 150 }, () => [rnd(), rnd(), 0.4 + rnd(), rnd() * 6]);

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
    white: '우주선 밖에서 일할 때: 하얀 우주복', orange: '발사와 귀환 때: 주황 우주복',
    hot: '햇빛 쪽: 120°C쯤', cold: '그늘: 영하 160°C쯤', bounce: '하얀색: 햇빛을 튕겨 낸다', soak: '검은색: 햇빛을 머금는다',
    seen: '까만 우주에서 잘 보이는 하얀색', shepard: '1971 · 아폴로 14호 선장 앨런 셰퍼드', stripes: '아폴로 13호부터: 선장은 빨간 줄', mate: '동료',
    leak: '공기가 새도 몸을 지키는 옷', inner: '우주선 안: 햇빛 걱정은 덜하다', found: '구조할 때 잘 보여야 한다',
    sea: '비상 탈출, 바다에 내린 뒤', intl: '국제 오렌지', shuttle: '1988 → 2011 · 우주왕복선의 호박 옷',
    artemis: '2026 · 아르테미스 2호 승무원', soyuz: '소유스', spacex: '스페이스X', artemisShort: '아르테미스',
    sun: '햇빛을 이기려고', rescue: '바다에서 찾기 쉬우려고',
  };

  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#02040b'); g.addColorStop(0.5, '#081228'); g.addColorStop(1, '#03060f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.25 + 0.35 * (0.5 + 0.5 * Math.sin(T * 0.7 + ph))})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A picture filling the screen (a photo not yet loaded or missing: the painting `or` instead).
  function photo(name, T, from, { fx = 0.5, fy = 0.45, dim = 0, len = 9, zoom = 0.05, or = null, down = 0, scale = 1, fit = false } = {}) {
    const im = art[name] ?? (or && art[or]);
    const W = canvas.width, H = canvas.height;
    if (!im) { space(W, H, T); return null; }
    const z = scale * (1 + zoom * smooth(from, from + len, T));
    // (fit: the whole width shown on dark space, the picture across the middle.)
    if (fit && im === art[name]) space(W, H, T);
    const s = (fit && im === art[name] ? Math.min(W / im.width, (H * 0.56) / im.height) : Math.max(W / im.width, H / im.height)) * z;
    const w = im.width * s, h = im.height * s;
    const x = fit && im === art[name] ? (W - w) / 2 : Math.min(0, Math.max(W - w, W / 2 - fx * w));
    const y = (fit && im === art[name] ? H * 0.47 - h / 2 : Math.min(0, Math.max(H - h, H / 2 - fy * h))) + down * H;
    // (Moved down to leave room for two names at the top: the gap above is the painting's own top colour.)
    if (down > 0) { ctx.drawImage(im, 0, 0, im.width, 4, x, 0, w, y + 2); }
    ctx.drawImage(im, x, y, w, h);
    const g = ctx.createLinearGradient(0, H * 0.6, 0, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const t = ctx.createLinearGradient(0, 0, 0, H * 0.22);
    t.addColorStop(0, 'rgba(0, 0, 0, 0.5)'); t.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = t; ctx.fillRect(0, 0, W, H * 0.22);
    if (dim > 0) { ctx.fillStyle = `rgba(3, 6, 14, ${dim})`; ctx.fillRect(0, 0, W, H); }
    return true;
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  }
  // A drawn spacesuit standing at (cx, foot y), h tall: suit colour, trim (cuffs, collar, boots),
  // red stripes (a commander), a backpack (a spacewalk suit), the visor's colour.
  function suit(cx, fy, h, { col = WHITE_C, trim = null, stripe = false, pack = false, visor = [40, 60, 90], a = 1, glow = 0 } = {}) {
    const u = h / 100;
    const shade = col.map((c) => c * 0.72);
    ctx.save(); ctx.globalAlpha *= a;
    if (glow) { ctx.shadowColor = rgba(glow, 0.9); ctx.shadowBlur = 30 * dpr; }
    const top = fy - h;
    if (pack) { ctx.fillStyle = rgba(shade, 1); rr(cx - 26 * u, top + 22 * u, 52 * u, 36 * u, 6 * u); ctx.fill(); }
    // Legs, arms, body, helmet.
    ctx.fillStyle = rgba(col, 1);
    rr(cx - 17 * u, top + 58 * u, 15 * u, 40 * u, 6 * u); ctx.fill();
    rr(cx + 2 * u, top + 58 * u, 15 * u, 40 * u, 6 * u); ctx.fill();
    rr(cx - 33 * u, top + 28 * u, 13 * u, 34 * u, 6 * u); ctx.fill();
    rr(cx + 20 * u, top + 28 * u, 13 * u, 34 * u, 6 * u); ctx.fill();
    ctx.shadowBlur = 0;
    rr(cx - 21 * u, top + 24 * u, 42 * u, 40 * u, 9 * u); ctx.fill();
    ctx.fillStyle = rgba(shade, 1);
    rr(cx - 21 * u, top + 54 * u, 42 * u, 6 * u, 2 * u); ctx.fill();
    if (trim) {
      ctx.fillStyle = rgba(trim, 1);
      rr(cx - 33 * u, top + 56 * u, 13 * u, 6 * u, 2 * u); ctx.fill();
      rr(cx + 20 * u, top + 56 * u, 13 * u, 6 * u, 2 * u); ctx.fill();
      rr(cx - 17 * u, top + 90 * u, 15 * u, 8 * u, 3 * u); ctx.fill();
      rr(cx + 2 * u, top + 90 * u, 15 * u, 8 * u, 3 * u); ctx.fill();
      rr(cx - 12 * u, top + 24 * u, 24 * u, 5 * u, 2 * u); ctx.fill();
    }
    if (stripe) {
      ctx.fillStyle = rgba(RED, 1);
      for (const x of [cx - 33 * u, cx + 20 * u]) { rr(x, top + 36 * u, 13 * u, 5 * u, 1 * u); ctx.fill(); }
      for (const x of [cx - 17 * u, cx + 2 * u]) { rr(x, top + 68 * u, 15 * u, 5 * u, 1 * u); ctx.fill(); }
    }
    ctx.fillStyle = rgba(col, 1);
    ctx.beginPath(); ctx.arc(cx, top + 13 * u, 14 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba(visor, 1);
    ctx.beginPath(); ctx.ellipse(cx, top + 14 * u, 9.5 * u, 7.5 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath(); ctx.ellipse(cx - 4 * u, top + 11 * u, 3 * u, 2 * u, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function sun(x, y, r, T) {
    ctx.save();
    ctx.shadowColor = rgba(SUN, 1); ctx.shadowBlur = 40 * dpr;
    ctx.fillStyle = rgba(SUN, 1); ctx.beginPath(); ctx.arc(x, y, r * (1 + 0.03 * Math.sin(T * 3)), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // An arrow of light from (x0, y0) to (x1, y1), drawn up to share k of its way.
  function ray(x0, y0, x1, y1, k, col = SUN, a = 0.9) {
    if (k <= 0) return;
    const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 2.4 * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
    const ang = Math.atan2(y1 - y0, x1 - x0), L = 9 * dpr;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L * Math.cos(ang - 0.45), y - L * Math.sin(ang - 0.45));
    ctx.moveTo(x, y); ctx.lineTo(x - L * Math.cos(ang + 0.45), y - L * Math.sin(ang + 0.45)); ctx.stroke();
    ctx.restore();
  }
  // The sea seen from high above; returns nothing. Whitecaps drift slowly.
  function sea(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b3a78'); g.addColorStop(1, '#06214a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.lineCap = 'round';
    for (const [x, y, l, ph] of foam) {
      const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(T * 0.9 + ph));
      const px = ((x + T * 0.004) % 1) * W, py = y * H;
      ctx.strokeStyle = `rgba(225, 240, 255, ${a})`; ctx.lineWidth = 1.6 * dpr;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + l * 7 * dpr, py - 2 * dpr, px + l * 14 * dpr, py); ctx.stroke();
    }
    ctx.restore();
  }

  function update(T, words) {
    T = stageTime(T);
    const w = { ...WORDS, ...(words ?? {}) };
    used.clear();
    const W = canvas.width, H = canvas.height, S = Math.min(W, H * 0.62);
    // Across the screen as on a phone: a share f of the phone's width, centred (S = W there).
    const X = (f) => W / 2 + S * (f - 0.5);
    // Top names start under the corner clock (render/clockZone.js).
    const TOP = topLine(W, H, dpr);
    const LINE2 = TOP + 30 * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    let fade = smooth(-2, -1.2, T) * (1 - smooth(END - 1.5, END, T));
    for (const d of [PARTS.white[0], WHITE.bounce, WHITE.seen, WHITE.stripes, PARTS.orange[0], ORANGE.inside, ORANGE.sea, ORANGE.dot, ORANGE.shuttle, PARTS.now[0], NOW.others, PARTS.end[0]]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);

    if (inside(PARTS.intro, T)) {
      photo('suits', T, 0, { len: 18, zoom: 0.06, or: 'pair', down: art.suits ? 0 : 0.07, fit: true });
      if (T >= INTRO.two) {
        label(1, w.white, W / 2, TOP, rgba(WHITE_C, 1), 14, 'center', true);
        if (T > INTRO.two + 1.5) label(2, w.orange, W / 2, LINE2, rgba(ORANGE_C, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.white, T)) {
      if (T < WHITE.bounce) {
        // A spacewalk in full sunlight: hot on the lit side, cold in the shade.
        photo('spacewalk', T, PARTS.white[0], { zoom: 0.06, or: 'eva', fx: art.spacewalk ? 0.56 : 0.5 });
        label(10, w.hot, W / 2, TOP, rgba(HOT, 1), 14, 'center', true);
        if (T > PARTS.white[0] + 2.5) label(11, w.cold, W / 2, LINE2, rgba(COLD, 1), 14, 'center', true);
      } else if (T < WHITE.seen) {
        // Sunlight on a white suit and on a black one.
        space(W, H, T);
        const sx = X(0.5), sy = H * 0.27;
        sun(sx, sy, S * 0.06, T);
        const fy = H * 0.7, h = S * 0.5, xa = X(0.25), xb = X(0.75);
        const k = smooth(WHITE.bounce + 0.5, WHITE.bounce + 2, T);
        const heat = smooth(WHITE.bounce + 2, WHITE.bounce + 5, T);
        suit(xa, fy, h, { pack: true });
        suit(xb, fy, h, { col: [38, 40, 46], pack: true, visor: [20, 24, 30], glow: heat > 0.05 ? HOT : 0, a: 1 });
        if (heat > 0) {
          ctx.save(); ctx.globalAlpha *= 0.35 * heat; ctx.fillStyle = rgba(HOT, 1);
          ctx.beginPath(); ctx.ellipse(xb, fy - h * 0.55, h * 0.32, h * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        for (const dx of [-0.12, 0, 0.12]) {
          ray(sx, sy + S * 0.07, xa + S * dx * 0.5, fy - h * 0.72, k);
          ray(sx, sy + S * 0.07, xb + S * dx * 0.5, fy - h * 0.72, k);
          // Turned back off the white suit.
          ray(xa + S * dx * 0.5, fy - h * 0.72, xa + S * dx * 1.6 - S * 0.1, fy - h * 1.05, smooth(WHITE.bounce + 2, WHITE.bounce + 3.5, T), SUN, 0.7);
        }
        if (T > WHITE.bounce + 2) label(12, w.bounce, W / 2, TOP, rgba(WHITE_C, 1), 14, 'center', true);
        if (T > WHITE.bounce + 4) label(13, w.soak, W / 2, LINE2, rgba(HOT, 1), 14, 'center', true);
      } else if (T < WHITE.stripes) {
        photo('mmu', T, WHITE.seen, { zoom: 0.07, or: 'eva', fx: 0.55, fy: 0.12 });
        label(14, w.seen, W / 2, TOP, rgba(WHITE_C, 1), 14, 'center', true);
      } else if (T < WHITE.stripes + 4.5 && (art.shepard)) {
        photo('shepard', T, WHITE.stripes, { len: 4.5, zoom: 0.08, fx: 0.52, fy: 0.5 });
        label(15, w.shepard, W / 2, TOP, '#ffffff', 14, 'center', true);
      } else {
        // Two white suits side by side: the commander's has red stripes.
        space(W, H, T);
        const fy = H * 0.68, h = S * 0.52;
        suit(X(0.3), fy, h, { pack: true, stripe: true, visor: [200, 160, 60] });
        suit(X(0.7), fy, h, { pack: true, visor: [200, 160, 60] });
        label(16, w.stripes, W / 2, TOP, rgba(RED.map((c) => Math.min(255, c + 40)), 1), 14, 'center', true);
        label(17, w.mate, X(0.7), fy + 18 * dpr, '#ffffff', 13);
      }
    } else if (inside(PARTS.orange, T)) {
      if (T < ORANGE.inside) {
        photo('seated', T, PARTS.orange[0], { zoom: 0.06, or: 'seats', fx: art.seated ? 0.45 : 0.5 });
        label(20, w.leak, W / 2, TOP, rgba(ORANGE_C, 1), 14, 'center', true);
      } else if (T < ORANGE.sea) {
        // Inside the capsule: the sunlight stops at its wall.
        space(W, H, T);
        const sx = X(0.12), sy = H * 0.3;
        sun(sx, sy, S * 0.05, T);
        const cx = X(0.6), cy = H * 0.5, cw = S * 0.5, ch = S * 0.42;
        ctx.save();
        ctx.fillStyle = '#c9ced8'; ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'; ctx.lineWidth = 2 * dpr;
        ctx.beginPath(); ctx.moveTo(cx - cw * 0.22, cy - ch * 0.5); ctx.lineTo(cx + cw * 0.22, cy - ch * 0.5); ctx.lineTo(cx + cw * 0.5, cy + ch * 0.5); ctx.lineTo(cx - cw * 0.5, cy + ch * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1a2436';
        ctx.beginPath(); ctx.moveTo(cx - cw * 0.17, cy - ch * 0.4); ctx.lineTo(cx + cw * 0.17, cy - ch * 0.4); ctx.lineTo(cx + cw * 0.4, cy + ch * 0.42); ctx.lineTo(cx - cw * 0.4, cy + ch * 0.42); ctx.closePath(); ctx.fill();
        ctx.restore();
        suit(cx, cy + ch * 0.38, ch * 0.62, { col: ORANGE_C, visor: [60, 80, 110] });
        const k = smooth(ORANGE.inside + 0.5, ORANGE.inside + 2.5, T);
        for (const dy of [-0.14, 0, 0.14]) ray(sx + S * 0.06, sy, cx - cw * 0.36, cy + ch * dy * 1.8, k);
        label(21, w.inner, W / 2, TOP, rgba(SUN, 1), 14, 'center', true);
        if (T > ORANGE.inside + 4) label(22, w.found, W / 2, LINE2, rgba(ORANGE_C, 1), 14, 'center', true);
      } else if (T < ORANGE.dot) {
        photo('raft', T, ORANGE.sea, { zoom: 0.08, or: 'sea' });
        label(23, w.sea, W / 2, TOP, '#ffffff', 14, 'center', true);
      } else if (T < ORANGE.shuttle) {
        // The sea from a helicopter: a white suit lost among the whitecaps, an orange one plain.
        sea(W, H, T);
        const h = S * 0.075;
        const bob = Math.sin(T * 1.3) * 2 * dpr;
        suit(X(0.3), H * 0.52 + bob, h, { pack: true });
        suit(X(0.7), H * 0.52 - bob, h, { col: ORANGE_C });
        const k = smooth(ORANGE.dot + 3, ORANGE.dot + 4, T);
        if (k > 0) {
          ctx.save(); ctx.strokeStyle = rgba(ORANGE_C, 0.9 * k); ctx.lineWidth = 2.5 * dpr;
          const r = h * (0.9 + 0.15 * Math.sin(T * 4));
          ctx.beginPath(); ctx.arc(X(0.7), H * 0.52 - h * 0.5, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          label(24, w.intl, W / 2, TOP, rgba(ORANGE_C, 1), 15, 'center', true);
        }
      } else {
        photo('shuttle', T, ORANGE.shuttle, { zoom: 0.05, or: 'walkout' });
        label(25, w.shuttle, W / 2, TOP, rgba(ORANGE_C, 1), 14, 'center', true);
      }
    } else if (inside(PARTS.now, T)) {
      if (T < NOW.others) {
        photo('artemis', T, PARTS.now[0], { zoom: 0.05, or: 'walkout', fx: art.artemis ? 0.6 : 0.5 });
        label(30, w.artemis, W / 2, TOP, rgba(ORANGE_C, 1), 14, 'center', true);
      } else {
        // Three launch suits of today: Soyuz, SpaceX, Artemis.
        space(W, H, T);
        const fy = H * 0.66, h = S * 0.4;
        const list = [
          [0.2, w.soyuz, { col: WHITE_C, trim: [60, 110, 220] }],
          [0.5, w.spacex, { col: WHITE_C, trim: [30, 32, 38], visor: [20, 22, 28] }],
          [0.8, w.artemisShort, { col: ORANGE_C }],
        ];
        list.forEach(([fx, text, opts], i) => {
          const a = smooth(NOW.others + 0.4 + i * 0.9, NOW.others + 1.2 + i * 0.9, T);
          suit(X(fx), fy, h, { ...opts, a });
          if (a > 0.5) label(31 + i, text, X(fx), fy + 18 * dpr, i === 2 ? rgba(ORANGE_C, 1) : '#ffffff', 13);
        });
      }
    } else if (inside(PARTS.end, T)) {
      photo('suits', T, PARTS.end[0], { zoom: 0.05, or: 'pair', down: art.suits ? 0 : 0.07, fit: true });
      label(40, w.sun, W / 2, TOP, rgba(WHITE_C, 1), 14, 'center', true);
      if (T > PARTS.end[0] + 2) label(41, w.rescue, W / 2, LINE2, rgba(ORANGE_C, 1), 14, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
