// Was the Earth's sea water there from the start? (the user, 2026-12-01: "지구의 바닷물은 처음부터
// 지구에 있었을까?는 어때", "gpt 검토 받아", "그대로 만들어"; the captions checked by GPT,
// assets/codex/ocean/check-answer.md). NASA's photos (assets/ocean/earth: Blue Marble 2012;
// bennu: the OSIRIS-REx sample of asteroid Bennu) and GPT paintings (magma, rain, bombard, comet,
// zircon, sea) under drawn diagrams.
//   ask:    the sea, 70% of the surface; the newborn Earth a ball of molten rock; Theia; no sea
//           could be there: where did the water come from?
//   ideas:  water (or what makes it) in the rocks the Earth was made of, out as volcanic steam and
//           rain; water-rich asteroids and comets bringing it, while the Earth grew or after.
//   print:  water's "fingerprint": a little heavy water mixed in, its share different by birth
//           place; comet 67P about three times the sea's in 2014, later measurements mixed; some
//           meteorites from carbon-rich asteroids close to the sea's.
//   now:    rocky stuff the Earth gathered as it grew, an important source; how much from what,
//           still argued; traces of water with rock 4.4 billion years ago; not all answered.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  ask: [0, 36],
  ideas: [36, 63],
  print: [63, 99],
  now: [99, 130],
};
export const END = 130;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
export const KNOTS = [
  [0, 0],
  [54, 54],
  [63.23, 63],
  [81.23, 81],
  [91.79, 90],
  [100.79, 99],
  [112.15, 108],
  [134.15, END],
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
const ASK = { magma: 9, theia: 18, where: 27 };
const IDEAS = { rain: 45, bombard: 54 };
const PRINT = { ratio: 72, comet: 81, bennu: 90 };
const NOW = { zircon: 108, sea: 117 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], SKY = [150, 190, 255], WATER = [110, 180, 255], HEAVY = [255, 150, 110], LAVA = [255, 120, 60];

export function createOceanStage(canvas, { maxDpr = 2 } = {}) {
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
  for (const name of ['earth', 'bennu', 'magma', 'rain', 'bombard', 'comet', 'zircon', 'sea']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/ocean/${name}.webp`;
  }

  let seed = 53;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 240 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  // Rock grains, some with water in them (x, y in shares, size, wet).
  const grains = Array.from({ length: 34 }, () => [rnd(), rnd(), 0.5 + rnd(), rnd() < 0.55]);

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
    sea70: '지구 겉면의 70%가 바다', earthPhoto: '지구 · NASA 블루 마블', magma: '46억 년 전 · 녹은 바위의 지구', theia: '테이아와의 충돌', noSea: '바다가 있을 수 없음', where: '물은 어디에서 왔을까?',
    inRocks: '첫째 생각: 바위 속의 물', water: '물', hydrogen: '물을 만드는 재료', steam: '화산의 김이 비가 되어', fromSpace: '둘째 생각: 소행성과 혜성이 날라 옴', whileGrowing: '지구가 자라는 동안이나 그 뒤에',
    fingerprint: '물의 "지문"', light: '보통 물', heavy: '조금 무거운 물', share: '무거운 물의 비율', sea: '지구 바다', comet: '혜성 67P', cometNote: '2014년 로제타 · 그 뒤 다시 잰 값은 엇갈림', bennu: '소행성 베누의 돌 · 2023년 지구로', meteorite: '탄소 품은 소행성의 운석', close: '바다와 비슷함', times3: '약 3배',
    rocks: '지구가 모은 바위 덩어리', asteroids: '소행성 · 혜성', howMuch: '얼마씩 보탰는지는 아직 논쟁 중', zircon: '44억 년 전의 돌 알갱이', zirconNote: '물과 바위가 만난 흔적', open: '아직 다 풀리지 않은 물음',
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
  // A photo or painting over the whole screen, slowly nearer (as the Moon liftoff course's).
  function photo(name, T, from, { fx = 0.5, fy = 0.45, dim = 0, len = 9, zoom = 0.05 } = {}) {
    const im = art[name];
    const W = canvas.width, H = canvas.height;
    if (!im) { space(W, H, T); return null; }
    const z = 1 + zoom * smooth(from, from + len, T);
    const s = Math.max(W / im.width, H / im.height) * z;
    const w = im.width * s, h = im.height * s;
    const x = Math.min(0, Math.max(W - w, W / 2 - fx * w)), y = Math.min(0, Math.max(H - h, H / 2 - fy * h));
    ctx.drawImage(im, x, y, w, h);
    const g = ctx.createLinearGradient(0, H * 0.6, 0, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (dim > 0) { ctx.fillStyle = `rgba(3, 6, 14, ${dim})`; ctx.fillRect(0, 0, W, H); }
    return (u, v) => [x + u * w, y + v * h];
  }
  // A photo shown whole in a frame (the Earth from space, the Bennu sample), at (cx, cy), width w.
  function framed(name, cx, cy, w, a = 1, edge = true) {
    const im = art[name];
    if (!im) return;
    const h = (w * im.height) / im.width;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h);
    if (edge) { ctx.strokeStyle = 'rgba(230, 236, 250, 0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(cx - w / 2, cy - h / 2, w, h); }
    ctx.restore();
  }
  function line(x0, y0, x1, y1, col, a, w = 1.5, dash = null) {
    ctx.save();
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr;
    if (dash) ctx.setLineDash(dash.map((d) => d * dpr));
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.restore();
  }
  function arrow(x0, y0, x1, y1, col, a = 1, w = 2.5) {
    const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0), hd = Math.min((7 + w * 2) * dpr, len * 0.45);
    if (len < 2) return;
    ctx.save();
    ctx.shadowColor = rgba(col, 0.8 * a); ctx.shadowBlur = 8 * dpr;
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - hd * 0.6 * Math.cos(ang), y1 - hd * 0.6 * Math.sin(ang)); ctx.stroke();
    ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - hd * Math.cos(ang - 0.42), y1 - hd * Math.sin(ang - 0.42));
    ctx.lineTo(x1 - hd * Math.cos(ang + 0.42), y1 - hd * Math.sin(ang + 0.42)); ctx.fill();
    ctx.restore();
  }
  // A water drop at (x, y), r its radius; `heavy` dots of heavy water in it.
  function drop(x, y, r, heavy = 0, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.1, r * 0.1, x, y + r * 0.2, r * 1.2);
    g.addColorStop(0, 'rgba(190, 225, 255, 0.95)'); g.addColorStop(1, 'rgba(60, 130, 230, 0.85)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x, y - r * 1.6);
    ctx.bezierCurveTo(x + r * 0.9, y - r * 0.5, x + r, y + r * 0.3, x, y + r);
    ctx.bezierCurveTo(x - r, y + r * 0.3, x - r * 0.9, y - r * 0.5, x, y - r * 1.6); ctx.fill();
    for (let i = 0; i < heavy; i++) {
      const a2 = i * 2.4, rr = r * 0.45 * Math.sqrt((i + 1) / (heavy + 1));
      ctx.fillStyle = rgba(HEAVY, 1); ctx.beginPath(); ctx.arc(x + Math.cos(a2) * rr, y + r * 0.1 + Math.sin(a2) * rr, r * 0.09, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // A bar of the heavy water's share: `v` times the sea's, at (x, y), unit width u.
  function bar(x, y, h, v, u, col, k = 1) {
    ctx.fillStyle = rgba(col, 0.9); ctx.fillRect(x, y - h / 2, v * u * k, h);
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
    for (const d of [ASK.magma, ASK.theia, PARTS.ideas[0], IDEAS.rain, IDEAS.bombard, PARTS.print[0], PRINT.ratio, PRINT.comet, PRINT.bennu, PARTS.now[0], NOW.zircon, NOW.sea]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);

    if (inside(PARTS.ask, T)) {
      if (T < ASK.magma) {
        // The Earth from space, today: blue.
        space(W, H, T);
        // (The photo's black sky cut away round the globe.)
        ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H * 0.42, S * 0.78 * 0.455, 0, Math.PI * 2); ctx.clip();
        framed('earth', W / 2, H * 0.42, S * 0.78, 1, false);
        ctx.restore();
        if (T > 2) label(1, w.sea70, W / 2, H * 0.66, rgba(SKY, 1), 15, 'center', true);
      } else if (T < ASK.theia) {
        photo('magma', T, ASK.magma);
        if (T > ASK.magma + 1.5) label(2, w.magma, W / 2, Math.max(H * 0.22, TOP), rgba(LAVA, 1), 15, 'center', true);
      } else if (T < ASK.where) {
        // Theia comes in from the side and strikes: a flash over the molten Earth.
        const at = photo('magma', T, ASK.theia, { zoom: 0.02 });
        const [ex, ey] = at ? at(0.5, 0.48) : [W / 2, H * 0.46];
        const k = smooth(ASK.theia + 0.5, ASK.theia + 4, T);
        const tx = W * 1.1 - (W * 1.1 - ex - S * 0.3) * k, ty = H * 0.12 + (ey - S * 0.12 - H * 0.12) * k;
        if (k < 1) {
          const g = ctx.createRadialGradient(tx, ty, 0, tx, ty, S * 0.14);
          g.addColorStop(0, 'rgba(210, 190, 170, 1)'); g.addColorStop(0.7, 'rgba(140, 120, 110, 1)'); g.addColorStop(1, 'rgba(90, 80, 75, 0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tx, ty, S * 0.14, 0, Math.PI * 2); ctx.fill();
        }
        const f = smooth(ASK.theia + 3.6, ASK.theia + 4.2, T) * (1 - smooth(ASK.theia + 4.5, ASK.theia + 8, T));
        if (f > 0) {
          const g = ctx.createRadialGradient(ex + S * 0.28, ey - S * 0.1, 0, ex + S * 0.28, ey - S * 0.1, S * 0.6);
          g.addColorStop(0, `rgba(255, 250, 220, ${f})`); g.addColorStop(0.4, `rgba(255, 170, 80, ${0.7 * f})`); g.addColorStop(1, 'rgba(255, 120, 40, 0)');
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
        label(3, w.theia, W / 2, Math.max(H * 0.22, TOP), rgba(GOLD, 1), 15, 'center', true);
      } else {
        photo('magma', T, ASK.where, { dim: 0.35, zoom: 0.03 });
        label(4, w.noSea, W / 2, Math.max(H * 0.22, TOP), rgba(LAVA, 1), 14, 'center', true);
        if (T > ASK.where + 2) label(5, w.where, W / 2, H * 0.62, '#ffffff', 17, 'center', true);
      }
    } else if (inside(PARTS.ideas, T)) {
      if (T < IDEAS.rain) {
        // Rock grains, water (or hydrogen to make it) locked inside some.
        space(W, H, T);
        const cx = W / 2, cy = H * 0.42, R = S * 0.36;
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
        const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
        g.addColorStop(0, '#6d6259'); g.addColorStop(1, '#2c2622');
        ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        const k = smooth(PARTS.ideas[0] + 1, PARTS.ideas[0] + 3, T);
        for (const [x, y, s, wet] of grains) {
          const gx = cx - R + x * R * 2, gy = cy - R + y * R * 2, gr = s * R * 0.09;
          ctx.fillStyle = 'rgba(140, 125, 110, 0.9)'; ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
          if (wet && k > 0) { ctx.fillStyle = rgba(WATER, 0.9 * k); ctx.beginPath(); ctx.arc(gx, gy, gr * 0.45, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(200, 190, 175, 0.5)'; ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        label(10, w.inRocks, cx, TOP, rgba(GOLD, 1), 15, 'center', true);
        if (T > PARTS.ideas[0] + 3) {
          label(11, w.water, cx + R * 0.72, Math.max(cy - R * 0.86, TOP + 30 * dpr), rgba(WATER, 1), 13, 'center', true);
          label(12, w.hydrogen, cx, cy + R + 22 * dpr, '#dfe6f6', 13, 'center', true);
        }
      } else if (T < IDEAS.bombard) {
        photo('rain', T, IDEAS.rain);
        if (T > IDEAS.rain + 1.5) label(13, w.steam, W / 2, Math.max(H * 0.22, TOP), '#ffffff', 15, 'center', true);
      } else {
        photo('bombard', T, IDEAS.bombard, { fy: 0.5 });
        label(14, w.fromSpace, W / 2, TOP, rgba(GOLD, 1), 14, 'center', true);
        if (T > IDEAS.bombard + 2) label(15, w.whileGrowing, W / 2, TOP + 28 * dpr, '#dfe6f6', 12, 'center', true);
      }
    } else if (inside(PARTS.print, T)) {
      if (T < PRINT.ratio) {
        // Two drops side by side: water's fingerprint.
        space(W, H, T);
        const cy = H * 0.42, r = S * 0.12;
        drop(W * 0.32, cy, r, 0);
        drop(W * 0.68, cy, r, 4, smooth(PARTS.print[0] + 1.5, PARTS.print[0] + 3, T));
        label(20, w.fingerprint, W / 2, TOP, rgba(GOLD, 1), 16, 'center', true);
        label(21, w.light, W * 0.32, cy + r * 1.5, rgba(WATER, 1), 13);
        if (T > PARTS.print[0] + 3) label(22, w.heavy, W * 0.68, cy + r * 1.5, rgba(HEAVY, 1), 13);
      } else {
        // The heavy water's share: the sea, comet 67P, the Bennu sample; a painting or photo
        // above, the bars below.
        const comet = T >= PRINT.comet && T < PRINT.bennu, bennu = T >= PRINT.bennu;
        space(W, H, T);
        if (comet) framed('comet', W / 2, H * 0.27, S * 0.62);
        if (bennu) framed('bennu', W / 2, H * 0.27, S * 0.72);
        if (!comet && !bennu) {
          drop(W / 2 - S * 0.18, H * 0.28, S * 0.07, 0);
          drop(W / 2 + S * 0.18, H * 0.28, S * 0.07, 3);
          label(23, w.share, W / 2, TOP, '#ffffff', 14, 'center', true);
        }
        const x0 = W * 0.1, u = W * 0.22, bh = S * 0.05;
        const rows = [[w.sea, 1, WATER, 0.48, true], [w.comet, 3, HEAVY, 0.56, T >= PRINT.comet], [bennu ? w.meteorite : '', 1.05, GOLD, 0.64, bennu]];
        for (const [name, v, col, yy, on] of rows) {
          if (!on) continue;
          const y = H * yy;
          const k = name === w.sea ? smooth(PRINT.ratio + 0.5, PRINT.ratio + 2.5, T) : smooth((col === HEAVY ? PRINT.comet : PRINT.bennu) + 1, (col === HEAVY ? PRINT.comet : PRINT.bennu) + 3, T);
          bar(x0, y, bh, v, u, col, k);
          label(24 + rows.findIndex((r) => r[0] === name), name, x0, y - bh * 1.1, '#ffffff', 12, 'left');
        }
        line(x0 + u, H * 0.44, x0 + u, H * 0.67, [200, 210, 230], 0.5, 1, [4, 4]);
        if (comet) {
          label(28, w.times3, x0 + u * 3 * smooth(PRINT.comet + 1, PRINT.comet + 3, T) + 8 * dpr, H * 0.56, rgba(HEAVY, 1), 13, 'left');
          if (T > PRINT.comet + 3) label(29, w.cometNote, W / 2, H * 0.36 + 6 * dpr, '#dfe6f6', 11, 'center', true);
        }
        if (bennu) {
          label(30, w.close, x0 + u * 1.05 + 10 * dpr, H * 0.64, rgba(GOLD, 1), 13, 'left');
          label(31, w.bennu, W / 2, H * 0.4, '#dfe6f6', 11, 'center', true);
        }
      }
    } else if (inside(PARTS.now, T)) {
      if (T < NOW.zircon) {
        // Two roads into the sea: rocks the Earth gathered, asteroids and comets; how much each,
        // still argued.
        space(W, H, T);
        const sx = W / 2, sy = H * 0.56;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, S * 0.2);
        g.addColorStop(0, 'rgba(110, 180, 255, 0.95)'); g.addColorStop(1, 'rgba(40, 110, 220, 0.2)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, sy, S * 0.22, S * 0.1, 0, 0, Math.PI * 2); ctx.fill();
        label(40, w.sea, sx, sy, '#ffffff', 13);
        const k = smooth(PARTS.now[0] + 0.5, PARTS.now[0] + 3, T);
        arrow(W * 0.2, H * 0.24, sx - S * 0.1, sy - S * 0.1, [200, 175, 150], k, 6);
        arrow(W * 0.8, H * 0.24, sx + S * 0.1, sy - S * 0.1, GOLD, k, 3);
        label(41, w.rocks, W * 0.24, TOP, '#e8d8c8', 12, 'center', true);
        label(42, w.asteroids, W * 0.76, H * 0.2, rgba(GOLD, 1), 12, 'center', true);
        if (T > PARTS.now[0] + 3) label(43, w.howMuch, W / 2, H * 0.66, '#ffffff', 13, 'center', true);
      } else if (T < NOW.sea) {
        photo('zircon', T, NOW.zircon);
        label(44, w.zircon, W / 2, Math.max(H * 0.22, TOP), rgba(GOLD, 1), 15, 'center', true);
        if (T > NOW.zircon + 2) label(45, w.zirconNote, W / 2, Math.max(H * 0.22, TOP) + 30 * dpr, '#ffffff', 13, 'center', true);
      } else {
        photo('sea', T, NOW.sea, { len: 13 });
        if (T > NOW.sea + 2) label(46, w.open, W / 2, H * 0.3, rgba(GOLD, 1), 15, 'center', true);
      }
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
