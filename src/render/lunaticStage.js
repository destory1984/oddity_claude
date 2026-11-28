// Does the full Moon make people strange? (the user, 2026-11-29: "루나 얘기 .. 만들자",
// "그대로 만들어"; the captions checked by GPT): a flat stage on a 2D canvas, as the aurora's is.
//   intro:  a full Moon over the hills; LUNATIC, its LUNA lit (Latin for the Moon); a wolf howls.
//   tide:   the Moon pulls the near side of the Earth harder than the far side, and the seas
//           bulge (the Earth is 12,700 km across); a body 2 m tall feels almost no difference,
//           less than from a book 3 m over its head; the Moon pulls as hard when it is new.
//   claims: emergency visits and births in each of the Moon's eight shapes, all alike; 37
//           studies along a flat line.
//   memory: a month of small events: only the full Moon's night is remembered.
//   sleep:  bedtime later a few days before the full Moon (Casiraghi et al., 2021), more so
//           where there is no electric light; not every study found it.
// Course seconds (core/courses.js keeps its captions to these).
export const PARTS = {
  intro: [0, 40],
  tide: [40, 82],
  claims: [82, 116],
  memory: [116, 124],
  sleep: [124, 164],
};
export const END = 164;
// Within the parts: when each picture comes.
const TIDE = { pull: 48, body: 56, book: 64, orbit: 72 };
const CLAIMS = { er: 90, studies: 98, births: 106 };
const SLEEP = { graph: 132, village: 140, other: 145, end: 148 };
// Everything is drawn above this share of the screen's height: the captions stand below.
const LOW = 0.7;

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const inside = ([a, b], T) => T >= a && T < b;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], MOON = [240, 236, 220], SEA = [90, 160, 255], RED = [255, 110, 110];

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

  // The Moon's face, made once from its map (the near side at the middle).
  let moonDisc = null;
  {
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
          const lat = Math.asin(y), lon = Math.atan2(x, z);
          const u = Math.min(mw - 1, Math.floor((0.5 + lon / (2 * Math.PI)) * mw));
          const v = Math.min(mh - 1, Math.floor((0.5 - lat / Math.PI) * mh));
          const k = (v * mw + u) * 4, o = (j * size + i) * 4;
          const lit = 0.75 + 0.35 * z;
          out.data[o] = Math.min(255, from[k] * lit); out.data[o + 1] = Math.min(255, from[k + 1] * lit); out.data[o + 2] = Math.min(255, from[k + 2] * lit);
          out.data[o + 3] = 255 * Math.min(1, (1 - Math.sqrt(r2)) * 200);
        }
      }
      d.putImageData(out, 0, 0);
      moonDisc = c;
    };
    img.src = `${base}assets/planets/moon.webp`;
  }

  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 200 }, () => [rnd(), rnd(), 0.4 + rnd() * 0.9, rnd() * 6]);
  // The emergency visits and births in the eight shapes: alike, but not quite equal.
  const er = Array.from({ length: 8 }, () => 0.9 + rnd() * 0.06);
  const born = Array.from({ length: 8 }, () => 0.9 + rnd() * 0.06);
  // 37 studies: where each lies about "no effect".
  const studies = Array.from({ length: 37 }, () => ({ x: rnd(), y: (rnd() + rnd() + rnd() - 1.5) * 0.5 }));
  // A month of small events: which days (0..29) had one.
  const events = Array.from({ length: 30 }, (_, d) => d === 14 || rnd() < 0.45);

  // Names on the screen.
  const names = document.createElement('div');
  names.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;font:600 13px system-ui,sans-serif;color:#e8ecf4;text-shadow:0 1px 4px #000';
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

  // The Moon at a shape: 0 new, 0.5 full (waxing: lit on the right).
  function moonAt(cx, cy, R, p, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    if (moonDisc) ctx.drawImage(moonDisc, cx - R, cy - R, 2 * R, 2 * R);
    else { ctx.fillStyle = rgba(MOON, 1); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); }
    const k = Math.cos(2 * Math.PI * p);
    const flip = p > 0.5 ? -1 : 1;
    if (Math.abs(p - 0.5) > 0.004) {
      ctx.fillStyle = 'rgba(6, 8, 14, 0.9)';
      ctx.beginPath();
      // The dark limb, then back along the line between day and night.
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
    ctx.restore();
  }
  function sky(W, H, T, a = 1, ground = true) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#03050b'); g.addColorStop(1, '#0b1326');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${(0.3 + 0.3 * Math.sin(T * 0.8 + ph)) * a})`;
      ctx.fillRect(x * W, y * H * 0.7, r * dpr, r * dpr);
    }
    if (!ground) return;
    ctx.fillStyle = '#05070c';
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let i = 0; i <= 40; i++) ctx.lineTo((i / 40) * W, H * (LOW - 0.03) - (Math.sin(i * 0.6) * 0.02 + Math.sin(i * 0.21 + 1) * 0.03) * H);
    ctx.lineTo(W, H); ctx.fill();
  }
  function arrow(x0, y0, x1, y1, col, w = 3) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.min(12 * dpr, Math.hypot(x1 - x0, y1 - y0) * 0.5);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w * dpr;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - h * 0.6 * Math.cos(a), y1 - h * 0.6 * Math.sin(a)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - h * Math.cos(a - 0.45), y1 - h * Math.sin(a - 0.45));
    ctx.lineTo(x1 - h * Math.cos(a + 0.45), y1 - h * Math.sin(a + 0.45)); ctx.fill();
  }
  // A person standing: feet at (x, y), this tall.
  function person(x, y, tall, col = 'rgba(220, 228, 245, 0.9)') {
    const head = tall * 0.12;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(2, tall * 0.05); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - tall + head, head, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y - tall + head * 2); ctx.lineTo(x, y - tall * 0.45);
    ctx.moveTo(x, y - tall * 0.45); ctx.lineTo(x - tall * 0.12, y); ctx.moveTo(x, y - tall * 0.45); ctx.lineTo(x + tall * 0.12, y);
    ctx.moveTo(x - tall * 0.2, y - tall * 0.62); ctx.lineTo(x, y - tall * 0.72); ctx.lineTo(x + tall * 0.2, y - tall * 0.62);
    ctx.stroke(); ctx.lineCap = 'butt';
  }
  // A bar chart over the eight shapes, the full Moon's bar marked.
  function shapes(W, H, vals, k, col, top, bottom) {
    const x0 = W * 0.12, x1 = W * 0.9, step = (x1 - x0) / 8, bw = step * 0.62;
    ctx.strokeStyle = 'rgba(220, 230, 255, 0.4)'; ctx.lineWidth = 1 * dpr;
    ctx.beginPath(); ctx.moveTo(x0 - step * 0.2, bottom); ctx.lineTo(x1, bottom); ctx.stroke();
    vals.forEach((v, i) => {
      const x = x0 + step * (i + 0.5), h = (bottom - top) * v * smooth(i * 0.06, i * 0.06 + 0.5, k);
      ctx.fillStyle = i === 4 ? rgba(GOLD, 0.85) : rgba(col, 0.6);
      ctx.fillRect(x - bw / 2, bottom - h, bw, h);
      moonAt(x, bottom + bw * 0.55 + 4 * dpr, bw * 0.38, i / 8);
    });
    return x0 + step * 4.5;
  }

  function update(T, words) {
    const w = { ...WORDS, ...(words ?? {}) };
    used.clear();
    const W = canvas.width, H = canvas.height, S = Math.min(W, H * 0.62);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // Dips to black between the parts.
    let fade = smooth(-1, 0.6, T) * (1 - smooth(END - 1.5, END, T));
    for (const d of [PARTS.tide[0], TIDE.body, TIDE.orbit, PARTS.claims[0], PARTS.memory[0], PARTS.sleep[0], SLEEP.graph, SLEEP.end]) fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T));
    ctx.globalAlpha = fade;

    if (inside(PARTS.intro, T)) {
      sky(W, H, T);
      const R = S * 0.2, cx = W / 2, cy = H * 0.26;
      // (Redder and brighter while the old belief is told.)
      const dread = smooth(16, 18, T) * (1 - smooth(31, 33, T));
      const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 2.4);
      halo.addColorStop(0, `rgba(${255}, ${230 - 90 * dread}, ${200 - 120 * dread}, ${0.35 + 0.25 * dread})`); halo.addColorStop(1, 'rgba(255, 200, 150, 0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 2.4, 0, Math.PI * 2); ctx.fill();
      moonAt(cx, cy, R, 0.5);
      // LUNATIC, then its LUNA lit.
      const word = smooth(1.5, 3, T) * (1 - smooth(15, 17, T));
      if (word > 0) {
        const fs = Math.round(S * 0.13);
        ctx.font = `700 ${fs}px Georgia, 'Times New Roman', serif`;
        ctx.textBaseline = 'middle';
        const full = ctx.measureText('LUNATIC').width, luna = ctx.measureText('LUNA').width;
        const x0 = cx - full / 2, y = H * 0.5;
        const lit = smooth(8.5, 10, T);
        ctx.globalAlpha = fade * word;
        ctx.fillStyle = `rgba(${235 + 20 * lit}, ${235 - 25 * lit}, ${235 - 115 * lit}, 1)`;
        ctx.fillText('LUNA', x0, y);
        ctx.fillStyle = `rgba(235, 235, 235, ${1 - 0.65 * lit})`;
        ctx.fillText('TIC', x0 + luna, y);
        ctx.globalAlpha = fade;
        if (lit > 0.5) label(1, w.luna, x0 + luna / 2, y + fs * 0.75, rgba(GOLD, 1), 13);
      }
      if (dread > 0.4) label(2, w.belief, cx, cy + R + 22 * dpr, '#ffb8a0', 13);
      // The wolf on the hill, howling.
      const wolf = smooth(24, 26, T) * (1 - smooth(39, 40, T));
      if (wolf > 0) {
        const fx = W * 0.74, fy = H * (LOW - 0.055), s = S * 0.0028;
        ctx.save(); ctx.globalAlpha = fade * wolf; ctx.fillStyle = '#020306';
        ctx.translate(fx, fy); ctx.scale(s, s);
        ctx.beginPath();
        // (A sitting wolf, its head up, drawn in a 100-wide box, feet at 0.)
        const P = [[-38, 0], [-34, -22], [-30, -38], [-22, -52], [-14, -62], [-10, -78], [-4, -92], [2, -100], [10, -112], [14, -108], [12, -100], [22, -96], [18, -88], [6, -84], [8, -70], [10, -50], [16, -30], [20, -12], [26, 0]];
        P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.lineTo(42, 0); ctx.lineTo(50, -6); ctx.lineTo(38, -4); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      if (T > 32.5) label(3, w.really, cx, H * 0.52, rgba(GOLD, 1), 18);
    } else if (inside(PARTS.tide, T)) {
      sky(W, H, T, 0.6, false);
      if (T < TIDE.body) {
        // The Earth and its seas, the Moon at the right.
        const ex = W * 0.36, ey = H * 0.36, R = S * 0.2;
        const mx = W * 0.88, mR = S * 0.055;
        const bulge = smooth(42, 47, T);
        ctx.fillStyle = rgba(SEA, 0.35);
        ctx.beginPath(); ctx.ellipse(ex, ey, R * (1 + 0.22 * bulge), R * (1 - 0.05 * bulge), 0, 0, Math.PI * 2); ctx.fill();
        const g = ctx.createRadialGradient(ex - R * 0.3, ey - R * 0.3, R * 0.1, ex, ey, R);
        g.addColorStop(0, '#3d7a4a'); g.addColorStop(0.6, '#1f4f7a'); g.addColorStop(1, '#0c2440');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, R, 0, Math.PI * 2); ctx.fill();
        moonAt(mx, ey, mR, 0.5);
        label(10, w.earth, ex, ey + R * 1.3, '#cfe0ff');
        label(11, w.moon, mx, ey + mR + 16 * dpr, '#e8e4d8');
        // The pull on the near side, the middle and the far side.
        const pull = smooth(TIDE.pull, TIDE.pull + 1.5, T);
        if (pull > 0) {
          ctx.globalAlpha = fade * pull;
          arrow(ex + R * 1.05, ey - R * 1.35, ex + R * 1.05 + R * 0.95, ey - R * 1.35, rgba(GOLD, 1), 3);
          arrow(ex - R * 0.1, ey - R * 1.35, ex - R * 0.1 + R * 0.7, ey - R * 1.35, rgba(GOLD, 0.8), 3);
          arrow(ex - R * 1.2, ey - R * 1.35, ex - R * 1.2 + R * 0.5, ey - R * 1.35, rgba(GOLD, 0.6), 3);
          ctx.globalAlpha = fade;
          label(12, w.near, ex + R * 1.5, ey - R * 1.65, rgba(GOLD, 1), 11);
          label(13, w.far, ex - R * 0.95, ey - R * 1.65, rgba(GOLD, 0.8), 11);
          ctx.strokeStyle = 'rgba(220, 230, 255, 0.5)'; ctx.lineWidth = 1 * dpr; ctx.setLineDash([4 * dpr, 4 * dpr]);
          ctx.beginPath(); ctx.moveTo(ex - R, ey + R * 1.6); ctx.lineTo(ex + R, ey + R * 1.6); ctx.stroke(); ctx.setLineDash([]);
          label(14, w.across, ex, ey + R * 1.8, '#cfe0ff', 11);
        }
      } else if (T < TIDE.orbit) {
        // A body: its head and feet pulled alike; then a book over its head.
        const fx = W * 0.36, fy = H * 0.56, tall = H * 0.28;
        ctx.fillStyle = 'rgba(40, 50, 70, 0.6)'; ctx.fillRect(0, fy, W, 2 * dpr);
        person(fx, fy, tall);
        label(20, w.body, fx - S * 0.13, fy - tall / 2, '#cfe0ff', 11, 'right');
        const mx = W * 0.9, my = H * 0.3;
        moonAt(mx, my, S * 0.04, 0.5);
        const L = S * 0.25;
        arrow(fx + S * 0.08, fy - tall * 0.9, fx + S * 0.08 + L, fy - tall * 0.9, rgba(GOLD, 0.9), 3);
        arrow(fx + S * 0.08, fy - tall * 0.08, fx + S * 0.08 + L * 0.999, fy - tall * 0.08, rgba(GOLD, 0.9), 3);
        label(21, w.same, fx + S * 0.08 + L / 2, fy - tall * 0.5, rgba(GOLD, 1), 12);
        const book = smooth(TIDE.book, TIDE.book + 1.5, T);
        if (book > 0) {
          ctx.globalAlpha = fade * book;
          // The book, high over the head.
          const by = fy - tall - H * 0.09;
          ctx.fillStyle = '#b5523b'; ctx.fillRect(fx - S * 0.05, by - S * 0.025, S * 0.1, S * 0.05);
          ctx.fillStyle = '#f2e6c8'; ctx.fillRect(fx - S * 0.045, by + S * 0.012, S * 0.09, S * 0.008);
          label(22, w.book, fx, by - S * 0.06, '#f2d0b0', 11);
          // How hard each stretches the body: the Moon's bar, the book's thirty times longer.
          const bx = W * 0.3, unit = W * 0.018, y1 = H * 0.615, y2 = H * 0.665;
          const grow = smooth(TIDE.book + 1, TIDE.book + 3.5, T);
          ctx.fillStyle = rgba(MOON, 0.9); ctx.fillRect(bx, y1 - 5 * dpr, Math.max(2 * dpr, unit * 1), 10 * dpr);
          ctx.fillStyle = '#e07a5f'; ctx.fillRect(bx, y2 - 5 * dpr, Math.min(W * 0.5, unit * 30) * grow, 10 * dpr);
          label(23, w.moonBar, bx - 8 * dpr, y1, '#e8e4d8', 12, 'right');
          label(24, w.bookBar, bx - 8 * dpr, y2, '#f2d0b0', 12, 'right');
          if (grow > 0.9) label(25, w.times, bx + Math.min(W * 0.5, unit * 30) + 8 * dpr, y2, '#f2d0b0', 11, 'left');
          ctx.globalAlpha = fade;
        }
      } else {
        // The Moon round the Earth, the Sun's light from the left: full and new, the same pull.
        const ex = W / 2, ey = H * 0.36, r = S * 0.34, R = S * 0.07;
        ctx.strokeStyle = 'rgba(220, 230, 255, 0.25)'; ctx.lineWidth = 1 * dpr;
        ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 9; i++) {
          const y = ey - r * 1.1 + (i / 8) * r * 2.2;
          arrow(W * 0.02, y, W * 0.1, y, 'rgba(255, 230, 160, 0.35)', 1.5);
        }
        const g = ctx.createRadialGradient(ex - R * 0.4, ey, R * 0.1, ex, ey, R);
        g.addColorStop(0, '#3d7a4a'); g.addColorStop(0.7, '#1f4f7a'); g.addColorStop(1, '#0c2440');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, R, 0, Math.PI * 2); ctx.fill();
        label(30, w.earth, ex, ey + R + 14 * dpr, '#cfe0ff', 11);
        const a = Math.PI + ((T - TIDE.orbit) / 10) * Math.PI * 2;
        const mx = ex + r * Math.cos(a), my = ey + r * Math.sin(a);
        // (Seen from the Earth: full on the far side from the Sun, unseen between.)
        const p = (((a / (2 * Math.PI)) % 1) + 1) % 1;
        moonAt(mx, my, S * 0.04, (p + 0.5) % 1);
        arrow(ex + (R + 4 * dpr) * Math.cos(a), ey + (R + 4 * dpr) * Math.sin(a), mx - S * 0.05 * Math.cos(a), my - S * 0.05 * Math.sin(a), rgba(GOLD, 0.9), 2.5);
        label(31, w.full, ex + r + S * 0.02, ey + S * 0.08, rgba(GOLD, 1), 11, 'left');
        label(32, w.newMoon, ex - r + 8 * dpr, ey + S * 0.08, '#9aa6bd', 11, 'left');
        label(33, w.samePull, ex, ey - r - 18 * dpr, rgba(GOLD, 1), 13);
      }
    } else if (inside(PARTS.claims, T)) {
      sky(W, H, T, 0.5, false);
      if (T < CLAIMS.er) {
        // The emergency room and crime: two signs.
        const y = H * 0.32, s = S * 0.12;
        ctx.fillStyle = '#f4f6fa'; ctx.fillRect(W * 0.32 - s, y - s, 2 * s, 2 * s);
        ctx.fillStyle = '#e0453a'; ctx.fillRect(W * 0.32 - s * 0.2, y - s * 0.7, s * 0.4, s * 1.4); ctx.fillRect(W * 0.32 - s * 0.7, y - s * 0.2, s * 1.4, s * 0.4);
        const blink = Math.sin(T * 6) > 0;
        ctx.fillStyle = blink ? '#e0453a' : '#3a6fe0';
        ctx.beginPath(); ctx.arc(W * 0.68, y + s * 0.3, s * 0.8, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#c9ced8'; ctx.fillRect(W * 0.68 - s, y + s * 0.3, 2 * s, s * 0.35);
        label(40, w.er, W * 0.32, y + s + 18 * dpr, '#e8ecf4');
        label(41, w.crime, W * 0.68, y + s + 18 * dpr, '#e8ecf4');
        moonAt(W / 2, H * 0.12, S * 0.05, 0.5);
      } else if (T < CLAIMS.studies) {
        const k = smooth(CLAIMS.er, CLAIMS.er + 3, T);
        const fx = shapes(W, H, er, k, [130, 170, 230], H * 0.2, H * 0.52);
        label(42, w.erChart, W / 2, H * 0.13, '#e8ecf4', 13);
        if (k > 0.9) label(43, w.full, fx, H * 0.62, rgba(GOLD, 1), 11);
      } else if (T < CLAIMS.births) {
        // 37 studies, scattered both sides of nothing.
        const x0 = W * 0.1, x1 = W * 0.9, my = H * 0.38, span = H * 0.16;
        const k = smooth(CLAIMS.studies, CLAIMS.studies + 3, T);
        studies.forEach((s, i) => {
          if (i / 37 > k) return;
          ctx.fillStyle = 'rgba(150, 190, 255, 0.85)';
          ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * s.x, my - span * s.y, 3.5 * dpr, 0, Math.PI * 2); ctx.fill();
        });
        const line = smooth(CLAIMS.studies + 3, CLAIMS.studies + 4.5, T);
        ctx.strokeStyle = rgba(GOLD, 0.9 * line); ctx.lineWidth = 2.5 * dpr;
        ctx.beginPath(); ctx.moveTo(x0, my); ctx.lineTo(x0 + (x1 - x0) * line, my); ctx.stroke();
        label(44, w.studies, W / 2, H * 0.14, '#e8ecf4', 13);
        if (line > 0.9) label(45, w.none, W / 2, my + span + 24 * dpr, rgba(GOLD, 1), 13);
      } else {
        const k = smooth(CLAIMS.births + 1.5, CLAIMS.births + 4.5, T);
        const fx = shapes(W, H, born, k, [240, 170, 200], H * 0.2, H * 0.52);
        label(46, w.births, W / 2, H * 0.13, '#e8ecf4', 12);
        if (k > 0.9) label(47, w.full, fx, H * 0.62, rgba(GOLD, 1), 11);
      }
    } else if (inside(PARTS.memory, T)) {
      sky(W, H, T, 0.4, false);
      // A month: each day a box; small events here and there; only the full Moon's stays.
      const cols = 7, rows = 5, x0 = W * 0.08, y0 = H * 0.19, cw = (W * 0.84) / cols, ch = H * 0.09;
      const forget = smooth(119, 122, T);
      for (let d = 0; d < 30; d++) {
        const x = x0 + (d % cols) * cw, y = y0 + Math.floor(d / cols) * ch;
        ctx.strokeStyle = 'rgba(200, 210, 230, 0.35)'; ctx.lineWidth = 1 * dpr;
        ctx.strokeRect(x + 2 * dpr, y + 2 * dpr, cw - 4 * dpr, ch - 4 * dpr);
        if (d === 14) moonAt(x + cw * 0.3, y + ch * 0.32, ch * 0.14, 0.5);
        if (!events[d]) continue;
        const keep = d === 14 ? 1 : 1 - forget;
        ctx.fillStyle = d === 14 ? rgba(RED, keep) : `rgba(255, 140, 120, ${0.8 * keep})`;
        ctx.beginPath(); ctx.arc(x + cw * 0.62, y + ch * 0.62, (d === 14 ? 7 : 5) * dpr, 0, Math.PI * 2); ctx.fill();
        if (d === 14) {
          ctx.strokeStyle = rgba(GOLD, 0.6 + 0.4 * forget); ctx.lineWidth = 2.5 * dpr;
          ctx.beginPath(); ctx.ellipse(x + cw / 2, y + ch / 2, cw * 0.55, ch * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      if (forget > 0.5) {
        label(50, w.remembered, x0 + (14 % cols) * cw + cw / 2, y0 + 2 * ch - 10 * dpr, rgba(GOLD, 1), 12);
        label(51, w.forgotten, W / 2, y0 + rows * ch + 18 * dpr, '#9aa6bd', 12);
      }
    } else if (inside(PARTS.sleep, T)) {
      sky(W, H, T, 0.5, false);
      if (T < SLEEP.graph) {
        // Asleep under a window with the Moon in it.
        const wx = W * 0.62, wy = H * 0.2, ww = S * 0.3, wh = S * 0.36;
        ctx.fillStyle = '#0d1a33'; ctx.fillRect(wx, wy, ww, wh);
        moonAt(wx + ww * 0.55, wy + wh * 0.35, ww * 0.18, 0.5);
        ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 4 * dpr; ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
        // The bed and someone in it, moonlight across.
        const by = H * 0.58;
        ctx.fillStyle = 'rgba(230, 236, 255, 0.06)';
        ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(W * 0.55, by); ctx.lineTo(W * 0.08, by); ctx.fill();
        ctx.fillStyle = '#3a4a6a'; ctx.fillRect(W * 0.1, by - S * 0.06, W * 0.5, S * 0.06);
        ctx.fillStyle = '#e8ecf4'; ctx.beginPath(); ctx.ellipse(W * 0.16, by - S * 0.08, S * 0.045, S * 0.03, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dbc9b0'; ctx.beginPath(); ctx.arc(W * 0.2, by - S * 0.095, S * 0.03, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6a7fb0'; ctx.fillRect(W * 0.22, by - S * 0.085, W * 0.36, S * 0.04);
        for (let i = 0; i < 3; i++) {
          const k = ((T * 0.5 + i / 3) % 1);
          ctx.fillStyle = `rgba(220, 230, 255, ${0.8 * (1 - k)})`;
          ctx.font = `600 ${Math.round((12 + 8 * k) * dpr)}px system-ui, sans-serif`;
          ctx.fillText('z', W * 0.24 + k * S * 0.12, by - S * 0.14 - k * S * 0.2);
        }
      } else {
        // Bedtime across the Moon's month: later a few days before the full Moon.
        const x0 = W * 0.1, x1 = W * 0.92, top = H * 0.18, bot = H * 0.52, mid = (top + bot) / 2;
        const day = (d) => x0 + ((d + 15) / 30) * (x1 - x0);
        ctx.strokeStyle = 'rgba(220, 230, 255, 0.35)'; ctx.lineWidth = 1 * dpr;
        ctx.beginPath(); ctx.moveTo(x0, mid); ctx.lineTo(x1, mid); ctx.stroke();
        for (const [d, p] of [[-15, 0], [-7.5, 0.25], [0, 0.5], [7.5, 0.75], [15, 0]]) moonAt(day(d), bot + 24 * dpr, S * 0.03, p);

        const curve = (amp, k, col) => {
          ctx.strokeStyle = col; ctx.lineWidth = 3 * dpr; ctx.beginPath();
          for (let i = 0; i <= 120 * k; i++) {
            const d = -15 + (i / 120) * 30;
            const y = mid - amp * (bot - top) * 0.45 * Math.cos(((d + 4) / 29.5) * Math.PI * 2);
            i ? ctx.lineTo(day(d), y) : ctx.moveTo(day(d), y);
          }
          ctx.stroke();
        };
        const k = smooth(SLEEP.graph + 0.5, SLEEP.graph + 4, T);
        if (T < SLEEP.end) {
          label(60, w.later, x0, top - 12 * dpr, '#cfe0ff', 11, 'left');
          label(61, w.earlier, x0, bot + 2 * dpr, '#9aa6bd', 11, 'left');
        }
        const village = smooth(SLEEP.village, SLEEP.village + 2, T);
        curve(0.45, k, rgba([150, 190, 255], 1 - 0.4 * village));
        if (village > 0) curve(1, village, rgba(GOLD, 0.95));
        const before = T < SLEEP.end;
        if (k > 0.9 && before) {
          ctx.strokeStyle = rgba(GOLD, 0.6); ctx.setLineDash([4 * dpr, 4 * dpr]);
          ctx.beginPath(); ctx.moveTo(day(-4), top); ctx.lineTo(day(-4), bot); ctx.stroke(); ctx.setLineDash([]);
          label(62, w.daysBefore, day(-4), top - 12 * dpr, rgba(GOLD, 1), 11);
          label(63, w.full, day(0), bot + 46 * dpr, rgba(GOLD, 1), 11);
        }
        if (village > 0.5 && before) {
          label(64, w.village, day(-4) - 6 * dpr, top + (bot - top) * 0.08, rgba(GOLD, 1), 11, 'right');
          label(65, w.city, day(8), mid - (bot - top) * 0.05, '#9fbcf0', 11, 'left');
        }
        if (T > SLEEP.other && before) label(66, w.other, W / 2, H * 0.12, '#c8cede', 11);
        if (T >= SLEEP.end) {
          // (The end: the two answers.)
          const e = smooth(SLEEP.end, SLEEP.end + 1, T);
          ctx.fillStyle = `rgba(3, 5, 11, ${0.97 * e})`; ctx.fillRect(0, 0, W, H * LOW);
          if (e > 0.5) {
            moonAt(W / 2, H * 0.24, S * 0.15, 0.5);
            label(67, w.mad, W / 2, H * 0.46, '#ffb3b3', 14);
            label(68, w.sleep, W / 2, H * 0.53, rgba(GOLD, 1), 14);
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
