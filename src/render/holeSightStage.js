// How do things look at Miller's planet? (the user, 2026-12-13: "블랙홀 밖에서 블랙홀 안에 있는
// 사람을 보면 어떨까?", "그럼 인터스텔라의 그 별 정도로 바꾸면?", "우주상식으로 만들자", "밀러 행성에서
// 어떻게 보이는지만 궁금한거임"; the lines checked by GPT and Gemini, assets/codex/holeSight).
// In the film an hour on Miller's planet is seven years outside, about 60,000 times slower. Seen from
// the ship, the lander slows, reddens and vanishes: its light arrives with a wavelength 60,000 times
// longer (radio), and 60,000 times sparser. Seen from the planet, the outside runs 60,000 times fast
// and its light comes in as X-rays. All drawn; no film stills (the user: game gets drawings only).
//   ship:  the film's numbers; the lander slows, reddens, vanishes; 3 hours spread over 23 years; back again.
//   light: light is a wave, wavelength, colours, the spectrum; the ticking wave stretched; radio, sparse
//          and weak; the planet itself a black shadow.
//   world: from the planet, fast-forward; X-rays; the song played fast; the cosmic background; radiation.
//   both:  dark shadow one way, fast radiation the other.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  ship: [0, 90],
  world: [90, 144],
  both: [144, 153],
};
export const END = 153;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [[0, 0], [END, END]];
export const COURSE_END = KNOTS.at(-1)[0];
function stageTime(t) {
  if (t <= 0) return t;
  for (let i = 1; i < KNOTS.length; i++) {
    const [c0, s0] = KNOTS[i - 1], [c1, s1] = KNOTS[i];
    if (t <= c1) return s0 + ((t - c0) * (s1 - s0)) / (c1 - c0);
  }
  return END + (t - COURSE_END);
}
const LINES = 17;
// Spoken line → scene (2026-12-13 06:32, "응 장면 다시 짜"): 4 shows 105 then 106.
// Draft 14 (2026-12-13 06:42, "응 장면 다시 그려"): 4 shows 105 then 106, 10 shows 5 then 8.
const SCENE = [0, 4, 1, 2, 0, 201, 202, 203, 204, 7, 0, 205, 16, 10, 17, 19, 20, 21];
const L = Array.from({ length: LINES + 2 }, (_, i) => (i - 1) * 9);

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const rgba = ([r, g, b], a) => `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a})`;
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], RED = [255, 90, 70], VIOLET = [170, 120, 255], WHITE = [235, 240, 255];
const SEA = [70, 150, 210], XRAY = [190, 170, 255];
// The spectrum, long waves to short: [word key, colour].
const BANDS = [['radio', [120, 120, 140]], ['infrared', [150, 60, 50]], ['visible', null], ['ultraviolet', [140, 90, 220]], ['xray', [120, 140, 255]], ['gamma', [200, 220, 255]]];

export function createHoleSightStage(canvas, { maxDpr = 2 } = {}) {
  const ctx = canvas.getContext('2d');
  let dpr = 1;
  function resize() {
    dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    canvas.width = Math.round((canvas.clientWidth || innerWidth) * dpr);
    canvas.height = Math.round((canvas.clientHeight || innerHeight) * dpr);
  }
  resize();

  let seed = 61;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);
  const rain = Array.from({ length: 70 }, () => [rnd(), rnd(), 0.5 + rnd()]);

  const names = document.createElement('div');
  names.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;font:600 13px system-ui,sans-serif;color:#e8ecf4;text-shadow:0 1px 4px #000, 0 0 10px rgba(0,0,0,0.8)';
  canvas.after(names);
  const pool = [];
  const used = new Set();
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
    if (i < 193 || i > 195) el.style.textShadow = '';
    used.add(i);
  }
  const WORDS = {
    drawn: '그림', ship: '우주선', planet: '밀러 행성', hole: '블랙홀',
    shipYears: '우주선: 23년', planetHours: '행성: 3시간 남짓',
    hour: '그곳의 1시간', sevenYears: '지구의 7년', times: '약 6만 배',
    stronger: '중력이 센 곳일수록 시간이 느리다', extreme: '6만 배는 영화가 고른 극단적인 값',
    fromShip: '우주선에서 보면?', fromPlanet: '행성에서 보면?',
    slower: '내려갈수록 점점 느려진다', gone: '빛줄기 속으로 녹아든다',
    oneSec: '손을 드는 1초 = 17시간', unseen: '보인다 해도 사진과 같다',
    threeHours: '행성의 3시간 남짓', spread: '우주선에서는 23년에 걸쳐',
    back: '23년쯤 지나 다시 나타난다', why: '왜 붉어지고 사라질까?',
    wave: '빛은 물결', wavelength: '파장', redLong: '빨강: 파장이 조금 길다', violetShort: '보라: 파장이 조금 짧다',
    radio: '전파', infrared: '적외선', visible: '눈에 보이는 빛', ultraviolet: '자외선', xray: '엑스선', gamma: '감마선',
    longer: '파장이 길다', shorter: '파장이 짧다', sameLight: '모두 같은 빛, 파장만 다르다',
    tick: '출렁임 하나 = 째깍 하나', stretched: '파장 6만 배',
    toRadio: '눈에 보이는 빛 → 전파', dark: '망원경으로 봐도 캄캄',
    normal: '보통', sparse: '6만 배 띄엄띄엄, 하나하나도 약하게',
    shadow: '검은 그림자에 가깝다', notBlue: '영화 속 푸른 행성과 다르다',
    shipMinute: '행성의 1분 동안 그 점 너머로는', months: '몇 달', fastForward: '엄청나게 빨리 감기',
    toXray: '눈에 보이는 빛 → 엑스선', shorter60k: '그 한 점에서 파장이 수만 배 넘게 짧게',
    fast: '빨리 틀면: 초음파', slow: '느리게 틀면: 너무 낮은 소리', song: '노래',
    cmb: '우주 배경 복사', paper: '2016년 논문 · arXiv:1601.02897', cmbCold: '아주 희미한 빛', cmbHot: '한 점으로 몰려 세진 빛', sunFace: '행성 표면 900도 가까이 (2016년 논문 계산)',
    hard: '얕은 바다는 끓어 없어진다', notShown: '영화는 그리지 않았다',
    inside: '블랙홀 안: 빛조차 못 나온다', noLight: '아예 보이지 않는다', outside: '밀러 행성은 블랙홀 바깥', escapes: '빛이 빠져나올 수 있다',
    shipSide: '우주선에서 본 행성', planetSide: '행성에서 본 바깥', darkShadow: '희미한 빛줄기', fastRays: '빨리 감기 + 방사선',
    opposite: '같은 블랙홀 곁, 정반대의 풍경',
    spinHole: '거의 한계까지 도는 블랙홀', halfLight: '빛의 절반쯤 되는 빠르기로 돈다',
    streakName: '밀러 행성의 빛', wound: '블랙홀 둘레를 여러 바퀴 감고 나온다',
    emitted: '행성에서 나온 빛', arrived: '우주선에 닿은 빛', sameColour: '거의 제 색', thrown: '빠르게 돌며 빛을 앞으로 던진다',
    planetSec: '행성의 1초', shipHours: '우주선의 17시간', dimmer: '평균하면 수만 배 어둡다',
    planetSky: '행성에서 본 하늘', halfShadow: '절반쯤은 블랙홀 그림자', onePoint: '한 점에 빛이 몰린다', plain: '나머지는 뜻밖에 평범',
  };

  function space(W, H, a = 1) {
    ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.45 * a})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A black hole: the shadow and a glowing ring with a flat disk across it.
  function hole(x, y, r, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 2.2);
    g.addColorStop(0, 'rgba(255, 200, 130, 0.95)'); g.addColorStop(0.25, 'rgba(255, 150, 70, 0.45)'); g.addColorStop(1, 'rgba(255, 140, 60, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.9)'; ctx.lineWidth = r * 0.16;
    ctx.beginPath(); ctx.ellipse(x, y, r * 2.6, r * 0.32, 0, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 225, 170, 0.95)'; ctx.lineWidth = r * 0.16;
    ctx.beginPath(); ctx.ellipse(x, y, r * 2.6, r * 0.32, 0, 0, Math.PI); ctx.stroke();
    ctx.restore();
  }
  // Miller's planet as a ball of shallow sea; dark = 0 → 1 turns it into a black shadow.
  function planet(x, y, r, dark = 0, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    const col = mix(SEA, [8, 8, 12], dark), hi = mix([170, 225, 255], [20, 20, 26], dark);
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, rgba(hi, 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.5), 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // The ship: a ring of modules, seen at a slant.
  function ship(x, y, s, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(220, 225, 235, 0.9)'; ctx.lineWidth = 3 * dpr * s;
    ctx.beginPath(); ctx.ellipse(0, 0, 26 * dpr * s, 9 * dpr * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(235, 238, 245, 1)';
    for (let i = 0; i < 12; i++) { const an = (i / 12) * Math.PI * 2; ctx.fillRect(Math.cos(an) * 26 * dpr * s - 2.5 * dpr * s, Math.sin(an) * 9 * dpr * s - 2.5 * dpr * s, 5 * dpr * s, 5 * dpr * s); }
    ctx.restore();
  }
  // The lander: a small wedge; col its colour.
  function lander(x, y, s, col, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.fillStyle = rgba(col, 1);
    ctx.beginPath(); ctx.moveTo(-10 * dpr * s, 4 * dpr * s); ctx.lineTo(10 * dpr * s, 4 * dpr * s); ctx.lineTo(4 * dpr * s, -6 * dpr * s); ctx.lineTo(-4 * dpr * s, -6 * dpr * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // A plain person: head, body, arms (one raised by `raise` 0 → 1), legs.
  function person(x, y, s, col, raise = 0, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = rgba(col, 1); ctx.fillStyle = rgba(col, 1); ctx.lineWidth = 3 * dpr * s; ctx.lineCap = 'round';
    const u = 10 * dpr * s;
    ctx.beginPath(); ctx.arc(x, y - u * 3.2, u * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y - u * 2.5); ctx.lineTo(x, y - u * 0.8);
    ctx.moveTo(x, y - u * 0.8); ctx.lineTo(x - u * 0.7, y + u * 0.6); ctx.moveTo(x, y - u * 0.8); ctx.lineTo(x + u * 0.7, y + u * 0.6);
    ctx.moveTo(x, y - u * 2.2); ctx.lineTo(x - u * 1.0, y - u * 1.2);
    const an = -0.6 - raise * 1.9;
    ctx.moveTo(x, y - u * 2.2); ctx.lineTo(x + Math.cos(an) * u * 1.4, y - u * 2.2 + Math.sin(an) * -u * 1.4 * -1);
    ctx.stroke(); ctx.restore();
  }
  // A clock face; turns = how far its hand has gone round.
  function clock(x, y, r, turns, col = WHITE, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = 2.5 * dpr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) { const an = (i / 12) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r * 0.82, y + Math.sin(an) * r * 0.82); ctx.lineTo(x + Math.cos(an) * r * 0.95, y + Math.sin(an) * r * 0.95); ctx.stroke(); }
    const an = turns * Math.PI * 2 - Math.PI / 2;
    ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * r * 0.75, y + Math.sin(an) * r * 0.75); ctx.stroke();
    ctx.restore();
  }
  // A wave from x0 to x1 on y: amp high, lam its wavelength, moving with phase.
  function wave(x0, x1, y, amp, lam, col, phase = 0, a = 1, lamTo = lam) {
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = rgba(col, 1); ctx.lineWidth = 2.6 * dpr; ctx.beginPath();
    let ph = phase;
    for (let x = x0; x <= x1; x += 1.5 * dpr) {
      const k = (x - x0) / Math.max(1, x1 - x0), l = lam + (lamTo - lam) * k;
      ph += (1.5 * dpr) / l * Math.PI * 2;
      const py = y + Math.sin(ph) * amp;
      x === x0 ? ctx.moveTo(x, py) : ctx.lineTo(x, py);
    }
    ctx.stroke(); ctx.restore();
  }
  function arrow(x0, y0, x1, y1, col, a = 1, both = false) {
    if (a <= 0) return;
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.fillStyle = rgba(col, a); ctx.lineWidth = 2.2 * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    const head = (xa, ya, xb, yb) => {
      const an = Math.atan2(yb - ya, xb - xa), s = 8 * dpr;
      ctx.beginPath(); ctx.moveTo(xb, yb); ctx.lineTo(xb - Math.cos(an - 0.45) * s, yb - Math.sin(an - 0.45) * s); ctx.lineTo(xb - Math.cos(an + 0.45) * s, yb - Math.sin(an + 0.45) * s); ctx.closePath(); ctx.fill();
    };
    head(x0, y0, x1, y1); if (both) head(x1, y1, x0, y0);
    ctx.restore();
  }
  // The spectrum as six boxes from radio to gamma; mark (0 → 5) a glowing pointer.
  function spectrum(x, y, w, h, w_, mark = -1, markCol = GOLD) {
    const bw = w / BANDS.length;
    BANDS.forEach(([key, col], i) => {
      const bx = x + i * bw;
      if (col) { ctx.fillStyle = rgba(col, 0.55); ctx.fillRect(bx + 1, y, bw - 2, h); }
      else {
        const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
        ['#ff3030', '#ff9a30', '#f6f040', '#40d060', '#3080ff', '#9040ff'].forEach((c, j) => g.addColorStop(j / 5, c));
        ctx.fillStyle = g; ctx.fillRect(bx + 1, y, bw - 2, h);
      }
      label(300 + i, w_[key], bx + bw / 2, y + h + 12 * dpr, 'rgba(255, 255, 255, 0.85)', 10);
    });
    if (mark >= 0) {
      const mx = x + (mark + 0.5) * bw;
      ctx.save(); ctx.strokeStyle = rgba(markCol, 1); ctx.lineWidth = 3 * dpr;
      ctx.strokeRect(mx - bw / 2, y - 3 * dpr, bw, h + 6 * dpr); ctx.restore();
      arrow(mx, y - 26 * dpr, mx, y - 6 * dpr, markCol);
    }
  }

  // Miller's planet's light, wound round the hole and leaking out at the shadow's edge: a thin bright arc.
  function streak(x, y, r, a = 1, t = 0) {
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createLinearGradient(x - r, y - r * 1.2, x - r, y + r * 1.2);
    g.addColorStop(0, 'rgba(140, 220, 255, 0)'); g.addColorStop(0.5, 'rgba(170, 235, 255, 1)'); g.addColorStop(1, 'rgba(140, 220, 255, 0)');
    ctx.strokeStyle = g; ctx.lineWidth = Math.max(2 * dpr, r * 0.09); ctx.shadowColor = 'rgba(140, 220, 255, 0.9)'; ctx.shadowBlur = 8 * dpr;
    ctx.beginPath(); ctx.arc(x, y, r * 1.04, Math.PI * 0.78, Math.PI * 1.22); ctx.stroke();
    ctx.restore();
  }
  // The planet's sky: a black half (the hole's shadow), ordinary stars, one blazing point.
  function skyView(x, y, w_, h_, t) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w_, h_); ctx.clip();
    ctx.fillStyle = '#0b1020'; ctx.fillRect(x, y, w_, h_);
    for (const [sx, sy, sr] of stars) { ctx.fillStyle = 'rgba(235, 240, 255, 0.6)'; ctx.beginPath(); ctx.arc(x + sx * w_, y + sy * h_, sr * dpr * 0.8, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x + w_ * 0.12, y + h_ * 0.55, w_ * 0.62, h_ * 0.95, 0, 0, Math.PI * 2); ctx.fill();
    const px = x + w_ * 0.78, py = y + h_ * 0.35, pr = Math.min(w_, h_) * (0.05 + 0.012 * Math.sin(t * 6));
    const g = ctx.createRadialGradient(px, py, 0, px, py, pr * 5);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)'); g.addColorStop(0.2, rgba(XRAY, 0.9)); g.addColorStop(1, rgba(XRAY, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, pr * 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(x, y, w_, h_); ctx.restore();
    return [px, py];
  }

  function update(T, words) {
    T = stageTime(T);
    const w = { ...WORDS, ...(words ?? {}) };
    used.clear();
    const W = canvas.width, H = canvas.height;
    const TOP = topLine(W, H, dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    let fade = smooth(-2, -1.2, T) * (1 - smooth(END - 1.5, END, T));
    // (A short dip to black between lines, except where a line carries on its scene.)
    for (let n = 2; n <= LINES; n++) { if (false) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    const low = H * 0.6, step = 28 * dpr;
    const raw = Math.max(1, Math.min(LINES, Math.floor(T / 9) + 1));
    // The scene drawn for each spoken line (draft 12, 18 lines; scene numbers are the drawing branches below).
    const line = raw === 4 ? (T - L[4] < 4.5 ? 105 : 106) : raw === 10 ? (T - L[10] < 5 ? 5 : 8) : SCENE[raw];
    const from = L[raw];
    const u = Math.min(1, Math.max(0, (T - from) / 9));
    const bx = W * 0.05, by = TOP, bw = W * 0.9, bh = low - 22 * dpr - TOP;
    const cx = W / 2, midY = by + bh / 2;
    const base = ctx.globalAlpha;
    frameAlpha = base || 1;
    const S = Math.min(bw, bh) / 230; // drawing scale
    const badge = () => label(1, w.drawn, bx + 8 * dpr, by + 10 * dpr, 'rgba(255, 255, 255, 0.8)', 11, 'left', true);
    space(W, H);

    // The black hole high, the planet near it, the ship far off: lines 1-5, 7-8.
    const HX = cx + bw * 0.12, HY = by + bh * 0.3, HR = 34 * S;
    const PX = HX - HR * 3.1, PY = HY + HR * 1.2, PR = 13 * S;
    const SX = cx - bw * 0.32, SY = by + bh * 0.82;

    if (line === 105 || line === 106) {
      // 105: inside the hole nothing gets out. 106: the planet is outside; its light climbs out, slowly.
      badge();
      hole(cx, midY - bh * 0.05, HR * 1.5);
      if (line === 105) {
        // A light ray inside the shadow, curling back in.
        ctx.save(); ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2.4 * dpr; ctx.beginPath();
        const k = smooth(from + 1, from + 4, T);
        for (let i = 0; i <= 40 * k; i++) { const an = i / 40 * Math.PI * 1.6, rr = HR * 0.9 * (1 - i / 80); ctx.lineTo(cx + Math.cos(an - 1.4) * rr * 0.6, midY - bh * 0.05 + Math.sin(an - 1.4) * rr * 0.6); }
        ctx.stroke(); ctx.restore();
        label(170, w.inside, cx, low, '#ffffff', 14, 'center', true);
        if (u > 0.22) label(171, w.noLight, cx, low + step, rgba(GOLD, 1), 14, 'center', true);
      } else {
        const px = cx - HR * 3.4, py = midY + HR * 0.9;
        planet(px, py, 13 * S);
        ctx.save(); ctx.translate(px - 6 * S, py - 18 * S); ctx.rotate(-Math.PI * 0.62);
        wave(0, bh * 0.4 * smooth(from + 1, from + 5, T) + 1, 0, 7 * S, 8 * S, CYAN, -(T - from) * 3, 1, 30 * S);
        ctx.restore();
        label(172, w.outside, cx, low, rgba(CYAN, 1), 14, 'center', true);
        if (u > 0.45) label(173, w.escapes, cx, low + step, '#ffffff', 14, 'center', true);
      }
    } else if (line === 1 || line === 4) {
      badge();
      hole(HX, HY, HR); planet(PX, PY, PR); ship(SX, SY, S * 0.9);
      label(10, w.hole, HX, HY - HR * 2.3, 'rgba(255, 220, 170, 0.9)', 11);
      label(11, w.planet, PX - PR * 1.8, PY + PR + 12 * dpr, rgba(CYAN, 1), 12);
      label(12, w.ship, SX, SY + 24 * dpr, '#ffffff', 12);
      if (line === 1) {
        if (u > 0.25) label(13, w.planetHours, cx, low, rgba(CYAN, 1), 14, 'center', true);
        if (u > 0.5) label(14, w.shipYears, cx, low + step, rgba(GOLD, 1), 16, 'center', true);
      } else {
        arrow(SX + 20 * dpr, SY - 16 * dpr, PX - PR * 1.2, PY + PR * 1.2, GOLD, smooth(from + 0.5, from + 1.5, T));
        if (raw !== 1) arrow(PX - PR * 0.6, PY + PR * 1.6, SX + 30 * dpr, SY - 4 * dpr, CYAN, smooth(from + 4, from + 5, T));
        if (u > 0.1) label(15, w.fromShip, cx, low, rgba(GOLD, 1), 15, 'center', true);
        if (u > 0.5 && raw !== 1) label(16, w.fromPlanet, cx, low + step, rgba(CYAN, 1), 15, 'center', true);
      }
    } else if (line === 2) {
      // Two clocks: one hour there, seven years here.
      const r = 46 * S;
      clock(cx - bw * 0.22, midY, r, u * 0.002, CYAN);
      clock(cx + bw * 0.22, midY, r, u * 6, GOLD);
      label(20, w.hour, cx - bw * 0.22, midY + r + 18 * dpr, rgba(CYAN, 1), 13);
      label(21, w.sevenYears, cx + bw * 0.22, midY + r + 18 * dpr, rgba(GOLD, 1), 13);
      label(22, '=', cx, midY, '#ffffff', 22);
      if (u > 0.4) label(23, w.times, cx, low, rgba(GOLD, 1), 18, 'center', true);
    } else if (line === 3) {
      badge();
      hole(cx, midY, HR * 1.2);
      // Clocks slower nearer the hole.
      [[2.6, 1], [4.2, 0.35], [6.2, 0.12]].forEach(([d, sp], i) => {
        const x = cx - HR * d * 1.2 + (i === 0 ? 0 : 0), y = midY + HR * 2.6;
        clock(cx + (i - 1) * bw * 0.28, y, 16 * S, (T - from) * sp * 0.25, i === 0 ? RED : i === 1 ? GOLD : CYAN);
      });
      label(30, w.stronger, cx, low, '#ffffff', 13, 'center', true);
      if (u > 0.45) label(31, w.extreme, cx, low + step, rgba(GOLD, 1), 13, 'center', true);
    } else if (line === 5 || line === 8) {
      // 5: the lander slows, reddens and fades on its way down. 8: twenty-three years on, it climbs back.
      badge();
      hole(HX, HY, HR * 0.8, 0.9); planet(PX, PY + HR * 0.8, PR * 1.6); ship(SX, SY, S * 0.9);
      const p0 = [SX + 8 * dpr, SY - 14 * dpr], p1 = [PX - PR * 0.3, PY + HR * 0.8 - PR * 1.9];
      let k, red, alpha;
      if (line === 5) { k = 1 - Math.pow(1 - Math.min(1, u * 1.25), 3); red = smooth(0.15, 0.7, u); alpha = 1 - smooth(0.6, 0.85, u); }
      else { const v = smooth(0.15, 1, u); k = 1 - v * v; red = 1 - smooth(0.15, 0.6, u); alpha = smooth(0.08, 0.25, u); }
      const x = p0[0] + (p1[0] - p0[0]) * k, y = p0[1] + (p1[1] - p0[1]) * k;
      lander(x, y, S * 0.9, WHITE, alpha * (1 - red * 0.5));
      if (line === 5) {
        if (u > 0.15) label(40, w.slower, cx, low, '#ffffff', 14, 'center', true);
        if (u > 0.7) label(41, w.gone, cx, low + step, '#ffffff', 15, 'center', true);
      } else label(42, w.back, cx, low, rgba(GOLD, 1), 14, 'center', true);
    } else if (line === 6) {
      // Two people on the shallow sea, frozen; then grey: not even seen.
      badge();
      const sea = midY + bh * 0.18;
      ctx.fillStyle = rgba(SEA, 0.5); ctx.fillRect(bx, sea, bw, by + bh - sea);
      const g = smooth(0.62, 0.8, u), col = mix([235, 240, 245], [40, 42, 50], g);
      person(cx - 30 * dpr, sea, S * 1.3, col, u * 0.004);
      person(cx + 30 * dpr, sea, S * 1.3, col, 0);
      label(50, w.oneSec, cx, low, rgba(GOLD, 1), 15, 'center', true);
      if (u > 0.65) label(51, w.unseen, cx, low + step, '#ffffff', 14, 'center', true);
    } else if (line === 7) {
      // Two bars: the planet's three hours, the ship's 23 years.
      const y1 = midY - 30 * dpr, y2 = midY + 30 * dpr, x0 = bx + bw * 0.08, wd = bw * 0.84;
      const k = smooth(0.05, 0.95, u);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'; ctx.fillRect(x0, y1 - 8 * dpr, wd, 16 * dpr); ctx.fillRect(x0, y2 - 8 * dpr, wd, 16 * dpr);
      ctx.fillStyle = rgba(CYAN, 0.9); ctx.fillRect(x0, y1 - 8 * dpr, wd * k, 16 * dpr);
      ctx.fillStyle = rgba(GOLD, 0.9); ctx.fillRect(x0, y2 - 8 * dpr, wd * k, 16 * dpr);
      label(60, w.threeHours, x0, y1 - 22 * dpr, rgba(CYAN, 1), 12, 'left');
      label(61, w.spread, x0, y2 + 24 * dpr, rgba(GOLD, 1), 12, 'left');
    } else if (line === 9) {
      planet(cx, midY, 40 * S, 0.75 * smooth(0.2, 0.7, u));
      label(70, w.why, cx, low, '#ffffff', 16, 'center', true);
    } else if (line === 10) {
      // A wave, its wavelength marked; red long, violet short.
      const x0 = bx + bw * 0.05, x1 = bx + bw * 0.95, ph = -(T - from) * 3;
      wave(x0, x1, midY - bh * 0.18, 18 * S, 70 * S, WHITE, ph);
      const lam = 70 * S, crest = x0 + lam * 0.25;
      arrow(crest, midY - bh * 0.18 - 30 * S, crest + lam, midY - bh * 0.18 - 30 * S, GOLD, smooth(from + 1, from + 2, T), true);
      label(80, w.wavelength, crest + lam / 2, midY - bh * 0.18 - 44 * S, rgba(GOLD, 1), 13);
      label(81, w.wave, cx, by + 14 * dpr, '#ffffff', 13);
      if (u > 0.45) {
        wave(x0, x1, midY + bh * 0.08, 14 * S, 52 * S, [255, 70, 60], ph);
        wave(x0, x1, midY + bh * 0.3, 14 * S, 30 * S, [170, 90, 255], ph);
        label(82, w.redLong, cx, midY + bh * 0.08 + 26 * S, 'rgb(255, 140, 120)', 12);
        label(83, w.violetShort, cx, midY + bh * 0.3 + 26 * S, 'rgb(200, 160, 255)', 12);
      }
    } else if (line === 11 || line === 13 || line === 17 || line === 18) {
      // The spectrum; 13 moves the pointer to radio, 17 to X-rays.
      const sy = midY + bh * 0.12, sh = 26 * dpr;
      const ph = -(T - from) * 3;
      const lam = line === 11 ? 70 * S : 40 * S;
      if (line === 11) {
        wave(bx, bx + bw, midY - bh * 0.2, 16 * S, 120 * S, WHITE, ph, 1, 8 * S);
        label(90, w.longer, bx, midY - bh * 0.34, 'rgba(255, 255, 255, 0.8)', 11, 'left');
        label(91, w.shorter, bx + bw, midY - bh * 0.34, 'rgba(255, 255, 255, 0.8)', 11, 'right');
        spectrum(bx, sy, bw, sh, w, -1);
        if (u > 0.5) label(92, w.sameLight, cx, low, rgba(GOLD, 1), 13, 'center', true);
      } else if (line === 13) {
        const m = 2 - 2 * smooth(from + 1, from + 4, T);
        wave(bx, bx + bw, midY - bh * 0.2, 16 * S, 40 * S + 120 * S * smooth(from + 1, from + 4, T), mix([120, 220, 120], [120, 120, 140], smooth(from + 1, from + 4, T)), ph);
        spectrum(bx, sy, bw, sh, w, m, RED);
        label(100, w.toRadio, cx, low, rgba(RED, 1), 14, 'center', true);
        if (u > 0.5) label(101, w.dark, cx, low + step, '#ffffff', 14, 'center', true);
      } else if (line === 17) {
        const k = smooth(from + 1, from + 4, T), m = 2 + 2 * k;
        wave(bx, bx + bw, midY - bh * 0.2, 16 * S, 40 * S - 32 * S * k, mix([120, 220, 120], XRAY, k), ph);
        spectrum(bx, sy, bw, sh, w, m, XRAY);
        label(110, w.toXray, cx, low, rgba(XRAY, 1), 14, 'center', true);
        if (u > 0.4) label(111, w.shorter60k, cx, low + step, '#ffffff', 13, 'center', true);
      } else {
        // 18: the song played fast and slow.
        label(120, w.song, cx, by + 14 * dpr, '#ffffff', 13);
        wave(bx, bx + bw, midY - bh * 0.25, 12 * S, 30 * S, GOLD, ph);
        wave(bx, bx + bw, midY - bh * 0.02, 12 * S, 6 * S, XRAY, ph * 4);
        wave(bx, bx + bw, midY + bh * 0.21, 12 * S, 140 * S, [120, 120, 140], ph / 4);
        label(121, w.fast, cx, midY - bh * 0.02 + 22 * S, rgba(XRAY, 1), 12);
        label(122, w.slow, cx, midY + bh * 0.21 + 26 * S, 'rgba(200, 200, 215, 1)', 12);
        if (u > 0.5) label(123, `${w.xray} ↔ ${w.radio}`, cx, low, rgba(GOLD, 1), 14, 'center', true);
      }
    } else if (line === 12) {
      // The ticking wave climbing out, stretched on its way up.
      badge();
      planet(cx, by + bh * 0.88, 30 * S);
      ctx.save(); ctx.translate(cx, by + bh * 0.8); ctx.rotate(-Math.PI / 2);
      wave(0, bh * 0.72, 0, 12 * S, 10 * S, CYAN, -(T - from) * 4, 1, 10 * S + 70 * S * smooth(from + 2, from + 6, T));
      ctx.restore();
      label(130, w.tick, cx, low, '#ffffff', 13, 'center', true);
      if (u > 0.5) label(131, w.stretched, cx, low + step, rgba(RED, 1), 14, 'center', true);
    } else if (line === 14) {
      // Light grains: a steady stream above, a sparse weak one below.
      const y1 = midY - bh * 0.18, y2 = midY + bh * 0.18;
      for (let i = 0; i < 40; i++) { const x = bx + (((T - from) * 0.25 + i / 40) % 1) * bw; ctx.fillStyle = rgba(GOLD, 0.95); ctx.beginPath(); ctx.arc(x, y1, 4 * dpr, 0, Math.PI * 2); ctx.fill(); }
      for (let i = 0; i < 3; i++) { const x = bx + (((T - from) * 0.25 + i / 3) % 1) * bw; ctx.fillStyle = rgba(RED, 0.35); ctx.beginPath(); ctx.arc(x, y2, 2.5 * dpr, 0, Math.PI * 2); ctx.fill(); }
      label(140, w.normal, bx, y1 - 22 * dpr, rgba(GOLD, 1), 12, 'left');
      label(141, w.sparse, bx, y2 - 22 * dpr, rgba(RED, 1), 12, 'left');
    } else if (line === 15) {
      // The planet as a black shadow against the hole's glow.
      badge();
      hole(cx + bw * 0.1, midY - bh * 0.05, HR * 1.4);
      const d = smooth(from + 0.5, from + 3.5, T);
      planet(cx - bw * 0.12, midY + bh * 0.05, 30 * S, d);
      if (u > 0.35) label(150, w.shadow, cx, low, '#ffffff', 14, 'center', true);
      if (u > 0.6) label(151, w.notBlue, cx, low + step, rgba(CYAN, 1), 13, 'center', true);
    } else if (line === 16) {
      // Fast-forward: the ship's clock and its calendar racing.
      const r = 50 * S;
      clock(cx, midY - 10 * dpr, r, (T - from) * 3, GOLD);
      label(160, w.shipMinute, cx, midY - r - 26 * dpr, '#ffffff', 13);
      if (u > 0.3) label(161, w.months, cx, midY + r + 22 * dpr, rgba(GOLD, 1), 18);
      if (u > 0.75) label(162, w.fastForward, cx, low, rgba(GOLD, 1), 15, 'center', true);
    } else if (line === 19) {
      // The cosmic background, faint, made 60,000 times stronger: about 800 C on the ground (ray-traced in build/physics/miller-sky.py: 1,065 K; Opatrny et al. 2016 got about 890 C).
      const k = smooth(from + 1, from + 6, T);
      const g = ctx.createRadialGradient(cx, midY, 0, cx, midY, bh * 0.7);
      g.addColorStop(0, rgba(mix([40, 30, 30], [230, 220, 255], k), 0.9)); g.addColorStop(1, rgba(mix([20, 15, 15], [120, 100, 220], k), 0.25));
      ctx.fillStyle = g; ctx.fillRect(bx, by, bw, bh);
      label(190, w.cmb, cx, by + 14 * dpr, '#ffffff', 13, 'center', true);
      label(191, k < 0.5 ? w.cmbCold : w.cmbHot, cx, midY - bh * 0.12, k < 0.5 ? 'rgba(220, 200, 200, 1)' : rgba(VIOLET, 1), 18, 'center', true);
      if (u > 0.7) label(192, w.sunFace, cx, low, rgba(GOLD, 1), 14, 'center', true);
      // The paper, shown as a drawn title card (its PDF is arXiv's plain licence, so no picture of it).
      const pk = smooth(from + 4.5, from + 5.3, T);
      if (pk > 0) {
        const pw = bw * 0.78, ph = 92 * dpr, px = cx - pw / 2, py = by + bh - ph - 6 * dpr;
        ctx.save(); ctx.globalAlpha *= pk; ctx.fillStyle = 'rgba(250, 248, 240, 0.97)'; ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)'; ctx.lineWidth = 1 * dpr;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(px + 14 * dpr, py + ph - (14 + i * 9) * dpr); ctx.lineTo(px + pw - 14 * dpr, py + ph - (14 + i * 9) * dpr); ctx.stroke(); }
        ctx.restore();
        if (pk > 0.5) {
          label(193, 'Life under a black sun', cx, py + 18 * dpr, '#1a1a1a', 15);
          label(194, 'T. Opatrný, L. Richterek, P. Bakala', cx, py + 38 * dpr, '#444444', 10);
          label(195, w.paper, cx, py + 54 * dpr, '#666666', 10);
          for (const i of [193, 194, 195]) pool[i].style.textShadow = 'none';
        }
      }
    } else if (line === 20) {
      // On the planet: shallow sea, a big wave, the hole in the sky, rays raining down.
      badge();
      const sea = by + bh * 0.72;
      hole(cx + bw * 0.15, by + bh * 0.25, HR * 1.1);
      ctx.fillStyle = rgba(SEA, 0.55); ctx.fillRect(bx, sea, bw, by + bh - sea);
      ctx.fillStyle = rgba(SEA, 0.75); ctx.beginPath(); ctx.moveTo(bx, sea);
      for (let x = 0; x <= bw; x += 4 * dpr) ctx.lineTo(bx + x, sea - Math.exp(-(((x / bw) - 0.25) ** 2) / 0.01) * bh * 0.32);
      ctx.lineTo(bx + bw, sea); ctx.closePath(); ctx.fill();
      for (const [rx, ry, rs] of rain) {
        const y = by + (((ry + (T - from) * rs * 0.6) % 1) * (sea - by));
        ctx.strokeStyle = rgba(XRAY, 0.6); ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); ctx.moveTo(bx + rx * bw, y); ctx.lineTo(bx + rx * bw - 4 * dpr, y + 18 * dpr); ctx.stroke();
      }
      label(200, w.hard, cx, low, rgba(XRAY, 1), 14, 'center', true);
      if (u > 0.5) label(201, w.notShown, cx, low + step, '#ffffff', 13, 'center', true);
    } else if (line === 201) {
      // 5: the hole spins near its limit; the planet whirls round it at about half light speed.
      badge();
      const hy = midY - bh * 0.02, R = HR * 1.5;
      hole(cx, hy, R);
      ctx.save(); ctx.strokeStyle = 'rgba(255, 220, 160, 0.5)'; ctx.lineWidth = 2 * dpr;
      for (let i = 0; i < 3; i++) { const a0 = (T - from) * 2.2 + i * 2.1; ctx.beginPath(); ctx.arc(cx, hy, R * 1.25, a0, a0 + 0.9); ctx.stroke(); }
      ctx.restore();
      const an = (T - from) * 3.2, px = cx + Math.cos(an) * R * 1.55, py = hy + Math.sin(an) * R * 0.5;
      ctx.save(); ctx.strokeStyle = rgba(CYAN, 0.35); ctx.setLineDash([3 * dpr, 4 * dpr]); ctx.lineWidth = 1.2 * dpr; ctx.beginPath(); ctx.ellipse(cx, hy, R * 1.55, R * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      planet(px, py, 9 * S);
      label(220, w.spinHole, cx, low, 'rgba(255, 220, 170, 1)', 14, 'center', true);
      if (u > 0.4) label(221, w.halfLight, cx, low + step, rgba(CYAN, 1), 14, 'center', true);
    } else if (line === 202) {
      // 6: a thin bright arc at the shadow's edge; a light path winding round the hole before leaving.
      badge();
      const hy = midY - bh * 0.02, R = HR * 1.7;
      hole(cx, hy, R);
      const k = smooth(from + 0.5, from + 5, T);
      ctx.save(); ctx.strokeStyle = rgba(CYAN, 0.8); ctx.lineWidth = 1.8 * dpr; ctx.beginPath();
      const n = Math.floor(260 * k);
      for (let i = 0; i <= n; i++) { const tt = i / 260, an = -tt * Math.PI * 6, rr = R * (1.06 + tt * tt * 1.1); const x = cx + Math.cos(an) * rr, y = hy + Math.sin(an) * rr * 0.55; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.restore();
      streak(cx, hy, R, smooth(from + 3.5, from + 5, T));
      if (u > 0.55) label(222, w.streakName, cx - R * 2.75, hy + R * 0.9, rgba(CYAN, 1), 12, 'left');
      label(223, w.wound, cx, low, '#ffffff', 14, 'center', true);
    } else if (line === 203) {
      // 7: the colour leaving the planet and the colour arriving: nearly the same.
      badge();
      const y = midY - bh * 0.05, x0 = bx + bw * 0.2, x1 = bx + bw * 0.8, r = 26 * S;
      planet(x0, y, r);
      ship(x1, y, S * 1.1);
      wave(x0 + r * 1.3, x1 - 34 * dpr, y, 9 * S, 16 * S, SEA.map((c) => Math.min(255, c + 60)), -(T - from) * 4);
      ctx.save(); ctx.fillStyle = rgba(SEA, 1); ctx.fillRect(x0 - 14 * dpr, y + r + 18 * dpr, 28 * dpr, 14 * dpr); ctx.fillRect(x1 - 14 * dpr, y + r + 18 * dpr, 28 * dpr, 14 * dpr); ctx.restore();
      label(224, w.emitted, x0, y + r + 46 * dpr, '#ffffff', 11);
      label(225, w.arrived, x1, y + r + 46 * dpr, '#ffffff', 11);
      label(226, w.sameColour, cx, low, rgba(CYAN, 1), 15, 'center', true);
      if (u > 0.45) label(227, w.thrown, cx, low + step, '#ffffff', 13, 'center', true);
    } else if (line === 204) {
      // 8: one planet second spread over 17 ship hours, and dim.
      const r = 42 * S;
      clock(cx - bw * 0.22, midY, r, u * 0.02, CYAN);
      clock(cx + bw * 0.22, midY, r, u * 2, GOLD);
      label(228, w.planetSec, cx - bw * 0.22, midY + r + 18 * dpr, rgba(CYAN, 1), 13);
      label(229, w.shipHours, cx + bw * 0.22, midY + r + 18 * dpr, rgba(GOLD, 1), 13);
      label(230, '=', cx, midY, '#ffffff', 22);
      if (u > 0.5) label(231, w.dimmer, cx, low, '#ffffff', 14, 'center', true);
    } else if (line === 205) {
      // 11: the sky from the planet.
      const [px, py] = skyView(bx + bw * 0.06, by + bh * 0.06, bw * 0.88, bh * 0.82, T - from);
      label(232, w.planetSky, cx, by + bh * 0.06 + 14 * dpr, '#ffffff', 12, 'center', true);
      if (u > 0.2) label(233, w.halfShadow, bx + bw * 0.3, midY + bh * 0.1, 'rgba(200, 200, 210, 1)', 12);
      if (u > 0.5) label(234, w.onePoint, px, py + 34 * dpr, rgba(XRAY, 1), 13);
      if (u > 0.35) label(235, w.plain, cx, low, '#ffffff', 13, 'center', true);
    } else if (line === 21) {
      // Both sides at once: a dark shadow, a fast bright sky.
      const lx = cx - bw * 0.24, rx = cx + bw * 0.24;
      hole(lx, midY - 10 * S, 20 * S, 0.9); streak(lx, midY - 10 * S, 20 * S, 0.9);
      skyView(cx + 6 * dpr, by + bh * 0.22, bw * 0.45, bh * 0.56, T - from);
      label(210, w.shipSide, lx, by + bh * 0.16, '#ffffff', 12);
      label(211, w.planetSide, rx, by + bh * 0.16, '#ffffff', 12);
      label(212, w.darkShadow, lx, midY + 46 * S, 'rgba(200, 200, 210, 1)', 12);
      label(213, w.fastRays, rx, midY + 46 * S, rgba(XRAY, 1), 12);
      if (u > 0.4) label(214, w.opposite, cx, low, rgba(GOLD, 1), 16, 'center', true);
    }
    ctx.globalAlpha = base;
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
