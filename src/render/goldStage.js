// Was the gold in my ring born in a collision of stars? (the user, 2026-12-01: "내 금반지는 별들의
// 충돌에서 태어났을까?", "그대로 만들어"; the captions checked by GPT, assets/codex/gold/check-answer.md).
// NASA's Spitzer view of GW170817 in NGC 4993 (assets/gold/afterglow.webp) and GPT paintings (ring,
// ore, neutron, merger, cloud, supernova, core) under drawn diagrams.
//   ask:    the ring; gold dug from the ground but made in space.
//   star:   stars join light atoms into heavier ones, up to iron and no further; most gold by
//           neutrons poured in very fast.
//   merger: a neutron star; two of them colliding throw out matter full of neutrons; 2017,
//           130 million light-years away, gravitational waves first, then light whose colour
//           matched heavy atoms being made.
//   home:   gold made long before the Solar System, in the cloud it was born of; maybe rare
//           exploding stars too; most of the Earth's gold sank with the iron to the core.
//   end:    the ring again: older than the Earth.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  ask: [0, 18],
  star: [18, 45],
  merger: [45, 90],
  home: [90, 117],
  end: [117, 130],
};
export const END = 130;
// The course's seconds → the stage's own, fitted to 하린's lines. [course, stage]
// (하린's line 13 runs 8.79 s: the last caption comes 0.5 s later.)
export const KNOTS = [
  [0, 0],
  [54, 54],
  [64.21, 63],
  [91.21, 90],
  [101.89, 99],
  [110.98, 108],
  [123.95, 117],
  [136.95, END],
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
const ASK = { ore: 9 };
const STAR = { iron: 27, neutrons: 36 };
const MERGE = { pair: 54, photo: 63, waves: 72, light: 81 };
const HOME = { rare: 99, core: 108 };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 205, 90], SKY = [150, 190, 255], RED = [255, 120, 90], NEUT = [170, 200, 255], GREY = [190, 195, 205];

export function createGoldStage(canvas, { maxDpr = 2 } = {}) {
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
  for (const name of ['ring', 'ore', 'neutron', 'merger', 'cloud', 'supernova', 'core', 'afterglow']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/gold/${name}.webp`;
  }

  let seed = 67;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 240 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.1, rnd() * 6]);
  const rain = Array.from({ length: 40 }, () => [rnd() * Math.PI * 2, rnd()]);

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
    where: '이 금은 어디에서 왔을까?', ore: '땅에서 캐지만, 우주에서 만들어진 금', inStars: '별 속: 가벼운 원자를 붙여 무겁게', iron: '철', stops: '철에서 멈춤', gold: '금', far: '보통의 별로는 닿지 않음',
    neutrons: '훨씬 더 엄청난 곳이 필요', nucleus: '원자핵', neutronStar: '중성자별 · 도시만 한 크기, 태양보다 무거움', collide: '부딪히며 중성자 많은 물질이 튀어나옴',
    year: '2017년 · 1억 3천만 광년', ngc: '은하 NGC 4993의 빛 (NASA 스피처)', waves: '중력파가 먼저', light: '곧 빛이', matched: '빛의 색과 변화: 무거운 원자가 생겼다는 예상과 맞음', spectrum: '빛의 띠',
    cloud: '태양계가 태어난 구름 · 46억 년 전', older: '금은 그보다 훨씬 전에', rare: '드문 별의 폭발도 보탰을지 모름', core: '금 대부분은 녹은 철과 함께 한가운데로', surface: '우리가 캐는 금: 겉에 남은 금, 운석이 실어 온 금?', olderThanEarth: '지구보다 오래된 금',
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
  function framed(name, cx, cy, w, a = 1) {
    const im = art[name];
    if (!im) return;
    const h = (w * im.height) / im.width;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h);
    ctx.strokeStyle = 'rgba(230, 236, 250, 0.35)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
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
  function ball(x, y, r, col, a = 1, glow = 0) {
    ctx.save(); ctx.globalAlpha *= a;
    if (glow) { ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = glow; }
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, rgba(col.map((c) => Math.min(255, c + 60)), 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.55), 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // The ladder of atoms a star builds: H He C O … Fe, then a gap up to Au.
  const RUNGS = ['H', 'He', 'C', 'O', 'Ne', 'Si', 'Fe'];
  function ladder(T, W, H, S, showGold) {
    const x0 = W * 0.16, x1 = W * 0.84, y = H * 0.44;
    const step = (x1 - x0) / (RUNGS.length + 1);
    RUNGS.forEach((el, i) => {
      const k = smooth(PARTS.star[0] + 0.6 * i, PARTS.star[0] + 0.6 * i + 1, T);
      const x = x0 + step * i, r = S * (0.02 + 0.004 * i);
      ball(x, y, r, el === 'Fe' ? [190, 120, 90] : [150, 175, 230], k);
      label(10 + i, el === 'Fe' ? '' : el, x, y, '#ffffff', 11);
      if (i && k > 0.5) arrow(x0 + step * (i - 1) + r * 0.9, y, x - r * 1.1, y, SKY, 0.6, 1.5);
    });
    if (showGold) {
      const gx = x1, k = smooth(STAR.iron + 1, STAR.iron + 2.5, T);
      ball(gx, y, S * 0.06, GOLD, k, 18 * dpr);
      line(x0 + step * 6 + S * 0.08, y, gx - S * 0.1, y, RED, 0.8 * k, 2, [5, 5]);
      return [x0 + step * 6, gx, y];
    }
    return [x0 + step * 6, x1, y];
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
    for (const d of [ASK.ore, PARTS.star[0], STAR.neutrons, PARTS.merger[0], MERGE.pair, MERGE.photo, MERGE.waves, MERGE.light, PARTS.home[0], HOME.rare, HOME.core, PARTS.end[0]]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);

    if (inside(PARTS.ask, T)) {
      if (T < ASK.ore) {
        photo('ring', T, 0);
        if (T > 2) label(1, w.where, W / 2, Math.max(H * 0.24, TOP), rgba(GOLD, 1), 16, 'center', true);
      } else {
        photo('ore', T, ASK.ore);
        label(2, w.ore, W / 2, Math.max(H * 0.24, TOP), '#ffffff', 14, 'center', true);
      }
    } else if (inside(PARTS.star, T)) {
      space(W, H, T);
      if (T < STAR.neutrons) {
        const [fx, gx, y] = ladder(T, W, H, S, T >= STAR.iron);
        label(20, w.inStars, W / 2, Math.max(H * 0.22, TOP), rgba(SKY, 1), 14, 'center', true);
        label(21, w.iron, fx, y + S * 0.12, '#e8c8b8', 12);
        if (T >= STAR.iron) {
          label(22, w.stops, fx, y - S * 0.13, rgba(RED, 1), 13);
          label(23, w.gold, gx, y + S * 0.15, rgba(GOLD, 1), 13);
          label(24, w.far, W / 2, H * 0.62, '#ffffff', 13, 'center', true);
        }
      } else {
        // A nucleus; neutrons raining in very fast; it turns gold.
        const cx = W / 2, cy = H * 0.44, R = S * 0.12;
        const k = smooth(STAR.neutrons + 1, PARTS.star[1] - 1, T);
        ball(cx, cy, R * (1 + 0.4 * k), [GOLD[0], GOLD[1] * (0.6 + 0.4 * k), GOLD[2] * (0.4 + 0.6 * k)].map((c, i) => (i === 2 ? c : c)), 1, 20 * dpr * k);
        for (const [a, p] of rain) {
          const ph = (T * 0.9 + p) % 1, r = R * 1.5 + (1 - ph) * S * 0.4;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          ball(x, y, S * 0.012, NEUT, 0.9);
          arrow(x + Math.cos(a) * S * 0.04, y + Math.sin(a) * S * 0.04, x + Math.cos(a) * S * 0.015, y + Math.sin(a) * S * 0.015, NEUT, 0.5, 1);
        }
        label(25, w.neutrons, cx, Math.max(H * 0.22, TOP), rgba(NEUT, 1), 14, 'center', true);
        label(26, k > 0.6 ? w.gold : w.nucleus, cx, cy + R * 1.6 + 16 * dpr, k > 0.6 ? rgba(GOLD, 1) : '#ffffff', 13);
      }
    } else if (inside(PARTS.merger, T)) {
      if (T < MERGE.pair) {
        photo('neutron', T, PARTS.merger[0]);
        label(30, w.neutronStar, W / 2, Math.max(H * 0.22, TOP), '#ffffff', 13, 'center', true);
      } else if (T < MERGE.photo) {
        photo('merger', T, MERGE.pair, { zoom: 0.1 });
        if (T > MERGE.pair + 2) label(31, w.collide, W / 2, Math.max(H * 0.22, TOP), rgba(RED, 1), 13, 'center', true);
      } else if (T < MERGE.waves) {
        // The real light: NGC 4993 seen by Spitzer, the merger's glow marked.
        space(W, H, T);
        framed('afterglow', W / 2, H * 0.44, S * 0.66);
        label(32, w.year, W / 2, TOP, rgba(GOLD, 1), 15, 'center', true);
        label(33, w.ngc, W / 2, H * 0.62, '#dfe6f6', 12, 'center', true);
      } else if (T < MERGE.light) {
        // Ripples spread from the pair; the waves reach us first, the light a little after.
        space(W, H, T);
        const cx = W * 0.3, cy = H * 0.42;
        for (let i = 0; i < 6; i++) {
          const r = ((T - MERGE.waves) * S * 0.12 + i * S * 0.12) % (S * 0.9);
          ctx.save(); ctx.strokeStyle = rgba(SKY, 0.5 * (1 - r / (S * 0.9))); ctx.lineWidth = 2 * dpr;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        ball(cx - S * 0.02, cy, S * 0.02, NEUT, 1, 10 * dpr); ball(cx + S * 0.02, cy, S * 0.02, NEUT, 1, 10 * dpr);
        const ex = W * 0.86;
        ball(ex, cy, S * 0.035, [80, 140, 230], 1);
        const lk = smooth(MERGE.waves + 3, MERGE.waves + 7, T);
        arrow(cx + S * 0.1, cy - S * 0.08, ex - S * 0.06, cy - S * 0.08, SKY, 0.9, 2.5);
        label(34, w.waves, (cx + ex) / 2, cy - S * 0.15, rgba(SKY, 1), 13, 'center', true);
        if (lk > 0) {
          arrow(cx + S * 0.1, cy + S * 0.08, cx + S * 0.1 + (ex - cx - S * 0.16) * lk, cy + S * 0.08, GOLD, 0.9, 2.5);
          label(35, w.light, (cx + ex) / 2, cy + S * 0.16, rgba(GOLD, 1), 13, 'center', true);
        }
      } else {
        // The light spread into a band: colours that match heavy atoms being made.
        space(W, H, T);
        const x0 = W * 0.1, x1 = W * 0.9, y = H * 0.42, h = S * 0.12;
        const g = ctx.createLinearGradient(x0, 0, x1, 0);
        ['#5a3cff', '#3c7dff', '#3cd6ff', '#5cff8a', '#fff05a', '#ffa03c', '#ff4b3c', '#a01e1e'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
        ctx.fillStyle = g; ctx.fillRect(x0, y - h / 2, x1 - x0, h);
        const k = smooth(MERGE.light + 1, MERGE.light + 3, T);
        ctx.fillStyle = `rgba(0, 0, 0, ${0.55 * k})`; ctx.fillRect(x0, y - h / 2, (x1 - x0) * 0.45, h);
        ctx.strokeStyle = rgba(GOLD, k); ctx.lineWidth = 2 * dpr; ctx.strokeRect(x0 + (x1 - x0) * 0.55, y - h / 2 - 4 * dpr, (x1 - x0) * 0.45, h + 8 * dpr);
        label(36, w.spectrum, W / 2, y - h, '#ffffff', 13);
        if (k > 0.3) label(37, w.matched, W / 2, H * 0.6, rgba(GOLD, 1), 12, 'center', true);
      }
    } else if (inside(PARTS.home, T)) {
      if (T < HOME.rare) {
        photo('cloud', T, PARTS.home[0]);
        label(40, w.cloud, W / 2, Math.max(H * 0.22, TOP), '#ffffff', 13, 'center', true);
        if (T > PARTS.home[0] + 2) label(41, w.older, W / 2, Math.max(H * 0.22, TOP) + 28 * dpr, rgba(GOLD, 1), 13, 'center', true);
      } else if (T < HOME.core) {
        photo('supernova', T, HOME.rare);
        label(42, w.rare, W / 2, Math.max(H * 0.22, TOP), '#ffffff', 13, 'center', true);
      } else {
        photo('core', T, HOME.core);
        label(43, w.core, W / 2, TOP, rgba(GOLD, 1), 13, 'center', true);
        if (T > HOME.core + 2) label(44, w.surface, W / 2, TOP + 28 * dpr, '#ffffff', 11, 'center', true);
      }
    } else if (inside(PARTS.end, T)) {
      photo('ring', T, PARTS.end[0], { zoom: 0.08, len: 13 });
      if (T > PARTS.end[0] + 2) label(50, w.olderThanEarth, W / 2, Math.max(H * 0.24, TOP), rgba(GOLD, 1), 16, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
