// Why does the Milky Way look like a band? (the user, 2026-11-30: "은하수는 우리 은하잖아. 그런데
// 왜 한쪽으로만 있어?", "우주상식에 넣고, 쇼츠로 만들자"; the captions checked by GPT,
// assets/codex/milkyBand/answer1.md). Painted skies (GPT, assets/milkyBand/*.webp) under drawn
// diagrams, as the star-distance course has them.
//   intro:  the summer Milky Way over a field: our own galaxy; then shouldn't it be all round?
//   disc:   the galaxy edge on, very flat; inside a flat pancake, along it the pancake goes on
//           whichever way, up or down it soon ends; so a band round the whole sky.
//   half:   we see half the sky at once, the rest under the ground: horizon to horizon.
//   bright: the Sun two-thirds of the way out: toward the middle (Sagittarius, summer nights)
//           thick and bright, the other way (near Orion, winter nights) faint and thin.
//   rift:   the dark rift: dust in front of the stars.
//   end:    the band is the disc seen edge on from inside; no picture of our galaxy from outside.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  intro: [0, 36],
  disc: [36, 72],
  half: [72, 90],
  bright: [90, 117],
  rift: [117, 126],
  end: [126, 144],
};
export const END = 144;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
// (Japanese line 5 runs 8.50 s: the captions after it come 0.2 s later.)
export const KNOTS = [
  [0, 0],
  [36, 36],
  [45.2, 45],
  [144.2, END],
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
const INTRO = { light: 9, ask: 18, ours: 27 };
const DISC = { pancake: 45, look: 54, ring: 63 };
const HALF = { arch: 81 };
const BRIGHT = { summer: 99, winter: 108 };
const ENDS = { outside: 135 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], SKY = [150, 190, 255], STAR = [255, 244, 220], BAND = [230, 222, 255];

export function createMilkyBandStage(canvas, { maxDpr = 2 } = {}) {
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
  for (const name of ['summer', 'winter', 'rift']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/milkyBand/${name}.webp`;
  }

  let seed = 13;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 260 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // The galaxy seen from above: two arms and a bar, in shares of its radius.
  const spiral = Array.from({ length: 2600 }, () => {
    const r = 0.04 + 0.96 * Math.pow(rnd(), 0.8);
    const arm = rnd() < 0.5 ? 0 : Math.PI;
    const bar = r < 0.14;
    const off = (rnd() - 0.5) * (0.35 + 0.35 * rnd());
    const a = bar ? arm + (rnd() - 0.5) * 0.5 : arm + Math.log(r / 0.12) * 1.7 + off + (rnd() < 0.3 ? (rnd() - 0.5) * 6 : 0);
    const rr = bar ? r * (0.3 + rnd()) : r;
    return [Math.cos(a) * rr, Math.sin(a) * rr, rnd()];
  });
  // Stars in the pancake, for the look along it and up out of it.
  const flat = Array.from({ length: 900 }, () => [rnd() * 2 - 1, (rnd() + rnd() + rnd() - 1.5) * 0.12, rnd()]);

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
    ours: '우리 은하', manyStars: '하나하나 보이지 않는 수많은 별의 빛', all: '왜 사방에 고르게 보이지 않을까?', alsoOurs: '띠 바깥의 별들도 대부분 우리 은하', across: '지름 약 10만 광년', flat: '별이 많이 모인 납작한 원반',
    you: '우리', along: '옆으로: 별이 끝없이', up: '위로: 금방 밖', ring: '하늘을 한 바퀴 두른 띠',
    seen: '보이는 하늘', ground: '땅 아래: 지구 반대편 하늘', arch: '지평선에서 지평선으로',
    sun: '태양', centre: '은하 중심', far: '2만 6천 광년', toCentre: '중심 쪽: 별이 빽빽', toEdge: '가장자리 쪽: 별이 드묾',
    summer: '여름밤 · 궁수자리 쪽', winter: '겨울밤 · 오리온 쪽', thicker: '넓고 밝음', thinner: '더 희미함',
    dust: '먼지가 별빛을 가림', edgeOn: '원반을 따라 바라본 모습', drawn: '관측으로 짐작해 그린 모습', noPhoto: '밖에서 찍은 사진: 아직 없음',
  };

  function paint(name, T, from, alpha = 1, dim = 0) {
    const img = art[name];
    const W = canvas.width, H = canvas.height;
    const z = 1 + 0.04 * smooth(from, from + 20, T);
    const s = (img ? Math.max(W / img.width, H / img.height) : 1) * z;
    const w = (img?.width ?? W) * s, h = (img?.height ?? H) * s, x = (W - w) / 2, y = (H - h) * 0.4;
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
  function space(W, H, T) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#02040b'); g.addColorStop(0.5, '#081228'); g.addColorStop(1, '#03060f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.25 + 0.35 * (0.5 + 0.5 * Math.sin(T * 0.7 + ph))})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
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
  function arrow(x0, y0, x1, y1, col, a = 1, w = 3) {
    const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0), hd = Math.min(14 * dpr, len * 0.45);
    ctx.save();
    ctx.shadowColor = rgba(col, 0.9 * a); ctx.shadowBlur = 10 * dpr;
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - hd * 0.6 * Math.cos(ang), y1 - hd * 0.6 * Math.sin(ang)); ctx.stroke();
    ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - hd * Math.cos(ang - 0.42), y1 - hd * Math.sin(ang - 0.42));
    ctx.lineTo(x1 - hd * Math.cos(ang + 0.42), y1 - hd * Math.sin(ang + 0.42)); ctx.fill();
    ctx.restore();
  }
  // The galaxy edge on: a thin bright disc with a bulge, cx, cy, half its width R.
  function edgeOn(cx, cy, R, a = 1) {
    ctx.save();
    ctx.globalAlpha *= a;
    // (Gradients made after the move, round the new origin.)
    ctx.translate(cx, cy); ctx.scale(1, 0.05);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    g.addColorStop(0, 'rgba(255, 236, 200, 0.95)'); g.addColorStop(0.15, 'rgba(250, 220, 180, 0.6)'); g.addColorStop(0.6, 'rgba(190, 195, 240, 0.3)'); g.addColorStop(1, 'rgba(150, 160, 230, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(cx, cy); ctx.scale(1, 0.6);
    const b = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.16);
    b.addColorStop(0, 'rgba(255, 240, 205, 0.95)'); b.addColorStop(1, 'rgba(255, 220, 170, 0)');
    ctx.fillStyle = b; ctx.beginPath(); ctx.arc(0, 0, R * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // A dark lane of dust along its middle.
    ctx.save(); ctx.globalAlpha *= a * 0.5;
    ctx.strokeStyle = 'rgba(20, 14, 24, 1)'; ctx.lineWidth = R * 0.012;
    ctx.beginPath(); ctx.moveTo(cx - R * 0.85, cy); ctx.lineTo(cx + R * 0.85, cy); ctx.stroke();
    ctx.restore();
  }
  // The galaxy from above (or tilted by `tilt`, 1 face on), cx, cy, radius R.
  function faceOn(cx, cy, R, a = 1, tilt = 1) {
    ctx.save();
    ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.25);
    g.addColorStop(0, 'rgba(255, 236, 200, 0.9)'); g.addColorStop(1, 'rgba(255, 220, 170, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.25, R * 0.25 * tilt, 0, 0, Math.PI * 2); ctx.fill();
    for (const [x, y, c] of spiral) {
      ctx.fillStyle = c < 0.15 ? 'rgba(255, 170, 200, 0.7)' : c < 0.5 ? 'rgba(220, 228, 255, 0.6)' : 'rgba(255, 236, 205, 0.55)';
      ctx.fillRect(cx + x * R, cy + y * R * tilt, 1.3 * dpr, 1.3 * dpr);
    }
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
    let fade = smooth(-2, -1.2, T) * (1 - smooth(END - 1.5, END, T));
    for (const d of [PARTS.disc[0], DISC.pancake, PARTS.half[0], HALF.arch, PARTS.bright[0], BRIGHT.summer, BRIGHT.winter, PARTS.rift[0], PARTS.end[0]]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;

    if (inside(PARTS.intro, T)) {
      // (Below the course's title, which stands over the top for its first 10 s, two lines on a
      // narrow screen: at 47% its subtitle and the first name met.)
      paint('summer', T, 0);
      if (T > 2 && T < INTRO.light) label(1, w.ours, W / 2, H * 0.55, rgba(GOLD, 1), 20);
      if (T >= INTRO.light + 1 && T < INTRO.ask) label(3, w.manyStars, W / 2, H * 0.55, '#ffffff', 15);
      if (T >= INTRO.ask + 1 && T < INTRO.ours) label(2, w.all, W / 2, H * 0.55, '#ffffff', 15);
      if (T >= INTRO.ours + 1) label(4, w.alsoOurs, W / 2, H * 0.55, rgba(GOLD, 1), 15);
    } else if (inside(PARTS.disc, T)) {
      space(W, H, T);
      if (T < DISC.pancake) {
        // Edge on: very wide, very thin.
        const R = W * 0.44, cy = H * 0.42;
        edgeOn(W / 2, cy, R);
        const k = smooth(PARTS.disc[0] + 1, PARTS.disc[0] + 3, T);
        line(W / 2 - R * 0.95, cy + S * 0.09, W / 2 + R * 0.95, cy + S * 0.09, GOLD, k, 1.5);
        label(10, w.across, W / 2, cy + S * 0.13, rgba(GOLD, 1), 13);
        if (T > PARTS.disc[0] + 4) label(11, w.flat, W / 2, cy - S * 0.12, rgba(SKY, 1), 13);
      } else {
        // The pancake, tilted, a small eye in it two-thirds of the way out; looks along it and
        // up out of it; then the band round the whole sky.
        const cx = W / 2, cy = H * 0.44, R = W * 0.42, tilt = 0.32;
        const ringOn = smooth(DISC.ring, DISC.ring + 2, T);
        ctx.save(); ctx.globalAlpha *= 1 - 0.5 * ringOn;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        g.addColorStop(0, 'rgba(240, 196, 120, 0.85)'); g.addColorStop(0.8, 'rgba(200, 150, 90, 0.55)'); g.addColorStop(1, 'rgba(180, 130, 80, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * tilt, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(150, 105, 60, 0.6)'; ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.03, R, R * tilt, 0, 0, Math.PI); ctx.fill();
        // (Stars in it, specks.)
        for (const [x, y] of flat) { ctx.fillStyle = 'rgba(255, 248, 225, 0.55)'; ctx.fillRect(cx + x * R * 0.92, cy + y * R * tilt * 4 * 0.9, 1.4 * dpr, 1.4 * dpr); }
        ctx.restore();
        const ex = cx - R * 0.55, ey = cy;
        glowStar(ex, ey, 3.5 * dpr, SKY, 1);
        label(12, w.you, ex, ey + 16 * dpr, rgba(SKY, 1), 12);
        const look = smooth(DISC.look, DISC.look + 1.5, T) * (1 - ringOn);
        if (look > 0) {
          arrow(ex, ey, cx + R * 0.9, ey, GOLD, look, 3);
          arrow(ex, ey, ex - R * 0.4, ey, GOLD, look, 3);
          arrow(ex, ey, ex, ey - S * 0.26, SKY, look, 2.5);
          arrow(ex, ey, ex, ey + S * 0.2, SKY, look, 2.5);
          label(13, w.along, cx + R * 0.35, ey - S * 0.05, rgba(GOLD, 1), 12);
          label(14, w.up, ex + S * 0.04, ey - S * 0.28, rgba(SKY, 1), 12, 'left');
        }
        if (ringOn > 0) {
          // The sky round the eye, a sphere, the band a great circle round it.
          const sr = S * 0.34;
          ctx.save(); ctx.globalAlpha *= ringOn;
          ctx.strokeStyle = 'rgba(150, 190, 255, 0.35)'; ctx.lineWidth = 1.5 * dpr;
          ctx.beginPath(); ctx.arc(cx, cy, sr, 0, Math.PI * 2); ctx.stroke();
          ctx.shadowColor = rgba(BAND, 0.9); ctx.shadowBlur = 18 * dpr;
          ctx.strokeStyle = rgba(BAND, 0.85); ctx.lineWidth = 10 * dpr;
          ctx.beginPath(); ctx.ellipse(cx, cy, sr, sr * 0.3, -0.25, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
          glowStar(cx, cy, 3.5 * dpr, SKY, ringOn);
          label(15, w.ring, cx, cy + sr + 20 * dpr, rgba(GOLD, 1), 14);
        }
      }
    } else if (inside(PARTS.half, T)) {
      if (T < HALF.arch) {
        // Half the sky above the ground, half under it: the ring cut by the horizon.
        space(W, H, T);
        // (No bigger than leaves its name under the corner clock.)
        const cx = W / 2, cy = H * 0.45, sr = Math.min(S * 0.36, cy - TOP - 16 * dpr);
        ctx.save();
        ctx.fillStyle = 'rgba(30, 40, 70, 0.35)'; ctx.beginPath(); ctx.arc(cx, cy, sr, Math.PI, 0); ctx.fill();
        ctx.fillStyle = 'rgba(40, 30, 20, 0.85)'; ctx.beginPath(); ctx.arc(cx, cy, sr, 0, Math.PI); ctx.fill();
        ctx.strokeStyle = 'rgba(150, 190, 255, 0.45)'; ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.arc(cx, cy, sr, 0, Math.PI * 2); ctx.stroke();
        ctx.shadowColor = rgba(BAND, 0.9); ctx.shadowBlur = 16 * dpr;
        ctx.strokeStyle = rgba(BAND, 0.85); ctx.lineWidth = 9 * dpr;
        ctx.beginPath(); ctx.ellipse(cx, cy, sr, sr * 0.3, -0.25, Math.PI, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = rgba(BAND, 0.2);
        ctx.beginPath(); ctx.ellipse(cx, cy, sr, sr * 0.3, -0.25, 0, Math.PI); ctx.stroke();
        ctx.restore();
        line(cx - sr * 1.25, cy, cx + sr * 1.25, cy, [160, 140, 110], 0.9, 2);
        glowStar(cx, cy - 4 * dpr, 3 * dpr, SKY, 1);
        label(20, w.seen, cx, cy - sr - 16 * dpr, rgba(SKY, 1), 13);
        label(21, w.ground, cx, cy + sr * 0.6, '#d9c6a8', 12);
      } else {
        paint('summer', T, HALF.arch);
        label(22, w.arch, W / 2, H * 0.24, rgba(GOLD, 1), 15);
      }
    } else if (inside(PARTS.bright, T)) {
      if (T < BRIGHT.summer) {
        // From above: the Sun two-thirds of the way out; many stars toward the middle, few
        // the other way.
        space(W, H, T);
        const cx = W / 2, cy = H * 0.44, R = W * 0.42;
        faceOn(cx, cy, R, 1, 0.95);
        const sx = cx + R * 0.6, sy = cy + R * 0.08;
        glowStar(sx, sy, 4 * dpr, GOLD, 1);
        label(30, w.sun, sx, sy + 16 * dpr, rgba(GOLD, 1), 12);
        label(31, w.centre, cx, cy - R * 0.12, '#fff4dc', 12);
        const k = smooth(PARTS.bright[0] + 1, PARTS.bright[0] + 2.5, T);
        if (k > 0) {
          line(sx, sy, cx, cy, STAR, 0.7 * k, 1.5, [5, 5]);
          label(32, w.far, cx + R * 0.25, (sy + cy) / 2 + 24 * dpr, '#dfe6f6', 12);
        }
        const d = smooth(PARTS.bright[0] + 4, PARTS.bright[0] + 5.5, T);
        if (d > 0) {
          arrow(sx - R * 0.08, sy - R * 0.25, cx + R * 0.1, cy - R * 0.25, GOLD, d, 3);
          arrow(sx + R * 0.05, sy - R * 0.25, sx + R * 0.35, sy - R * 0.25, SKY, d, 2);
          label(33, w.toCentre, cx + R * 0.25, cy - R * 0.38, rgba(GOLD, 1), 12);
          label(34, w.toEdge, sx + R * 0.15, cy + R * 0.4, rgba(SKY, 1), 12);
        }
      } else {
        const winter = T >= BRIGHT.winter;
        paint(winter ? 'winter' : 'summer', T, winter ? BRIGHT.winter : BRIGHT.summer);
        label(35, winter ? w.winter : w.summer, W / 2, H * 0.22, '#ffffff', 15);
        if (T > (winter ? BRIGHT.winter : BRIGHT.summer) + 2) label(36, winter ? w.thinner : w.thicker, W / 2, H * 0.27, rgba(GOLD, 1), 14);
      }
    } else if (inside(PARTS.rift, T)) {
      paint('rift', T, PARTS.rift[0]);
      if (T > PARTS.rift[0] + 2) label(40, w.dust, W / 2, H * 0.62, rgba(GOLD, 1), 15);
    } else if (inside(PARTS.end, T)) {
      space(W, H, T);
      if (T < ENDS.outside) {
        // Edge on again, the eye inside it, looking along: the band.
        const R = W * 0.44, cy = H * 0.42;
        edgeOn(W / 2, cy, R);
        const ex = W / 2 + R * 0.6;
        glowStar(ex, cy, 3.5 * dpr, SKY, 1);
        label(41, w.you, ex, cy + 18 * dpr, rgba(SKY, 1), 12);
        label(42, w.edgeOn, W / 2, cy - S * 0.16, rgba(GOLD, 1), 15);
      } else {
        // The spiral as drawn from inside; no picture from outside yet.
        const cx = W / 2, cy = H * 0.42, R = W * 0.4;
        faceOn(cx, cy, R, smooth(ENDS.outside, ENDS.outside + 2, T), 0.9);
        label(43, w.drawn, W / 2, cy + R * 1.0, '#dfe6f6', 13);
        label(44, w.noPhoto, W / 2, cy + R * 1.0 + 22 * dpr, rgba(GOLD, 1), 14);
      }
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
