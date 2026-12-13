// We have already shouted into space (the user, 2026-12-14: "삼체가 다음달에 시즌2 발표한데... 여기에서
// 우주상식 만들어볼거 찾아보자", "암흑의 숲 이론을 쇼츠로 만드는건", "근데 전파가 너무 약해서 들을 수 있을까?",
// "응 대본 써"; the captions checked twice by GPT and Gemini, assets/codex/darkForest). The novel's dark
// forest says a civilization should hide; in 1974 the Arecibo telescope beamed a picture of us toward
// M13, about 25,000 light years away. Strong enough to be caught far off by a very large receiver, but
// sent once, for under three minutes, on one channel, in one narrow direction: whoever hears it must be
// listening at that moment. A reply from M13 would take about 50,000 years.
// Real photos (credited in THIRD-PARTY.md): the Arecibo telescope (Jeff Hitchcock and Jon Evans, Flickr,
// CC BY 2.0; from the air, H. Schweiker/WIYN and NOAO/AURA/NSF, CC BY 4.0), the middle of M13 (NASA, STScI, WikiSky, public domain). The message itself is drawn
// here from its 1,679 bits (23 columns by 73 rows), the colours this stage's own.
//   forest:  the dark forest of the novel; hide, never tell where you are.
//   shout:   Arecibo 1974; a narrow, strong beam; the picture; Earth raised; the target M13.
//   listen:  who could hear it; under three minutes; one channel; M13 moves; leaking TV is too weak.
//   after:   a show for the rebuilt telescope; the 2008 snack advert; one short shout; 50,000 years.
// Course seconds (core/courses.js keeps its captions to these).
import { topLine } from './clockZone.js';
export const PARTS = {
  forest: [0, 18],
  shout: [18, 63],
  listen: [63, 108],
  after: [108, 144],
};
export const END = 144;
// The course's seconds → the stage's own (one line every 9 s until 하린 reads them). [course, stage]
export const KNOTS = [
  [0, 0],
  [10.79, 9],
  [28.79, 27],
  [38.65, 36],
  [51.95, 45],
  [69.95, 63],
  [80.32, 72],
  [91.01, 81],
  [100.01, 90],
  [109.03, 99],
  [127.03, 117],
  [137.1, 126],
  [146.65, 135],
  [161.65, END],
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
// The Arecibo message, 23 columns by 73 rows, top row first (1,679 bits, 397 of them set).
// a: numbers and the rest in white, b: elements and the telescope, c: the DNA's building blocks,
// d: the double helix, e: a person, f: the solar system (Earth raised one row).
export const MESSAGE = [
  '......a.a.a.a..........',
  '..a.a.....a.a.......a..',
  'a...a...a...a..a.aa..a.',
  'a.a.a.a.a.a.a.a..a..a..',
  '.......................',
  '............bb.........',
  '..........bb.b.........',
  '..........bb.b.........',
  '.........b.b.b.........',
  '.........bbbbb.........',
  '.......................',
  'cc....ccc...cc....cc...',
  'c.............cc..c....',
  'cc.c...cc...cc....cc.c.',
  'ccccc.ccccc.ccccc.ccccc',
  '.......................',
  '...c.................c.',
  '.......................',
  '....c.................c',
  'ccccc.............ccccc',
  '.......................',
  'cc....cc....ccc...cc...',
  'c.......c.........c....',
  'cc.c....cc...ccc..cc.c.',
  'ccccc.ccccc.ccccc.ccccc',
  '.......................',
  '...c......aa.........c.',
  '..........aa...........',
  '....c.....aa..........c',
  'ccccc.....aa......ccccc',
  '..........aa...........',
  '..d........a........d..',
  '...d......aa.......d...',
  '....dd....aa......d....',
  '......dd...a....dd.....',
  '..........aa..dd.......',
  '......dd...a....dd.....',
  '....dd....aa......d....',
  '...d......a........d...',
  '..d.......aa........d..',
  '.d........aa........d..',
  '.d.........a.......d...',
  '..d.......a.......d....',
  '...d............dd.....',
  '....dd........dd.......',
  '..d...ddd.e.dd.........',
  '..d.......e............',
  '..d.....eeeee..........',
  '..d....e.eee.e..a.aa.aa',
  '......e..eee..e..aaaaaa',
  'a.aaa....eee.....aa.aaa',
  '.........e.e.....aaa.aa',
  '..d......e.e.....aaaaaa',
  '..d......e.e.....aa....',
  '..d.....ee.ee..........',
  '.......................',
  '..fff.....f............',
  '..fff.f.f...f.f.f.f.f.f',
  '..fff.........f.f.f.f..',
  '..............f.f......',
  '........bbbbb..........',
  '......bbbbbbbbb........',
  '....bbb.......bbb......',
  '...bb...........bb.....',
  '..bb.b.........b.bb....',
  '.bb..bb.......bb..bb...',
  '.b...b.b.....b.b...b...',
  '.b...b..b...b..b...b...',
  '.....b...b.b...b.......',
  '.....b....b....b.......',
  '.....b.........b.......',
  '.......a..a.a..........',
  '.dddd..aaaaa.a..dddd...'

];
const KIND = { a: [235, 240, 255], b: [190, 140, 255], c: [110, 220, 140], d: [100, 160, 255], e: [255, 120, 110], f: [255, 215, 110] };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const GOLD = [255, 210, 120], CYAN = [140, 230, 255], RED = [255, 130, 110], WHITE = [235, 240, 255];

export function createDarkForestStage(canvas, { maxDpr = 2 } = {}) {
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
  for (const name of ['arecibo', 'arecibo2', 'arecibo3', 'm13']) {
    const img = new Image();
    img.onload = () => { art[name] = img; };
    img.src = `${base}assets/darkForest/${name}.webp`;
  }

  let seed = 74;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 180 }, () => [rnd(), rnd(), 0.4 + rnd() * 1.0]);
  // The forest: trees (x, height share, width share) and hidden eyes (x, y share, blink phase).
  const trees = Array.from({ length: 22 }, (_, i) => [(i + rnd() * 0.6) / 21, 0.45 + rnd() * 0.5, 0.05 + rnd() * 0.05]);
  const eyes = Array.from({ length: 9 }, () => [0.08 + rnd() * 0.84, 0.35 + rnd() * 0.5, rnd() * 6]);
  // The radio dial of scene 10: the channel the message used among many.
  const dial = Array.from({ length: 41 }, (_, i) => i);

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
    used.add(i);
  }
  const WORDS = {
    novel: '소설 「삼체」 · 암흑의 숲', forestIs: '우주 = 어두운 숲', hunters: '문명 = 서로를 경계하는 사냥꾼', found: '위치를 들키면 공격받을 수 있다',
    hide: '숨을 죽여라', dontTell: '어디 있는지 절대 알리지 마라', onlyNovel: '소설 속 이야기 · 정말인지는 아무도 모른다',
    arecibo: '아레시보 전파 망원경 · 푸에르토리코', areciboCredit: '사진: Jeff Hitchcock (CC BY 2.0)', y1974: '1974년', shouted: '인류는 이미 소리쳤다',
    dish: '지름 305m 접시', beam: '전파를 한 방향으로 좁게 모았다', strong: '일부러 보낸 메시지 가운데 손꼽히게 강했다',
    bits: '0과 1, 1,679개 = 가로 23 × 세로 73칸', numbers: '숫자 1 → 10', elements: '생명을 이루는 원소', dna: 'DNA의 재료', helix: 'DNA 이중 나선', person: '사람', solar: '태양계', telescope: '이 망원경',
    sun: '태양', earth: '지구', raised: '지구만 한 칸 위로', here: '우리는 여기 산다',
    m13: '허블이 찍은 M13의 한가운데', m13Credit: '사진: NASA, STScI, WikiSky', target: '과녁: 헤라클레스자리의 별 무리 M13', m13Stars: '별 수십만 개 · 약 2만 5천 광년',
    us: '지구', bigEar: '아주 큰 전파 망원경', ifAimed: '때와 방향을 맞춰 듣는다면', farEnough: '수만 광년 밖에서도 잡을 만큼 강했다',
    once: '단 한 번 · 3분이 채 안 되게', passing: '지나가는 그 순간에', mustListen: '마침 지구 쪽을 향해 귀를 대고 있어야',
    oneChannel: '채널도 하나뿐', tuned: '마침 그 채널을 맞춰야 들린다',
    moves: 'M13도 은하를 돌며 움직인다', aimed: '처음 겨냥한 곳', later: '2만 5천 년 뒤', shifted: '자리가 조금 달라져 있다',
    leak: 'TV · 라디오 전파는 사방으로 샌다', weaker: '퍼질수록 약해진다', hardFar: '멀리서는 아주 큰 망원경으로도 잡기 어렵다',
    arecibo2: '아레시보 망원경', arecibo2Credit: '사진: Jon Evans (CC BY 2.0)', arecibo3Credit: '사진: H. Schweiker/WIYN, NOAO/AURA/NSF (CC BY 4.0)', ceremony: '성능을 크게 높인 망원경의 기념식', notReply: '답장을 받으려던 것이 아니었다',
    y2008: '2008년 · 과자 광고 한 편', radar: '노르웨이 스발바르의 레이더', dipper: '큰곰자리', farStar: '약 46광년 떨어진 별',
    shortShout: '3분도 안 되게 · 한 채널 · 좁은 한 방향', inForest: '어두운 숲에서 몇 번 외친 셈',
    chance: '들었을 가능성: 아주 작다', go: '가는 데 2만 5천 년', back: '돌아오는 데 2만 5천 년', reply: 'M13에서 답장이 온다면: 약 5만 년 뒤',
  };

  function space(W, H, n = 1) {
    ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) {
      ctx.fillStyle = `rgba(235, 240, 255, ${0.45 * n})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r * dpr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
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
    return { x, y, w, h, at: (u, v) => [zx + u * zw, zy + v * zh] };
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
  function star(x, y, r, col, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)'); g.addColorStop(0.3, rgba(col, 0.9)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function ball(x, y, r, col, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, rgba(col.map((c) => Math.min(255, c + 60)), 1)); g.addColorStop(1, rgba(col.map((c) => c * 0.45), 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function arrow(x0, y0, x1, y1, col, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.fillStyle = rgba(col, a); ctx.lineWidth = 2.2 * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    const an = Math.atan2(y1 - y0, x1 - x0), s = 8 * dpr;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(an - 0.45) * s, y1 - Math.sin(an - 0.45) * s); ctx.lineTo(x1 - Math.cos(an + 0.45) * s, y1 - Math.sin(an + 0.45) * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // The dark forest: black trees against a faint starry sky, a few eyes blinking in the dark.
  function forest(W, top, bottom, t, eyesOn = 1) {
    const h = bottom - top;
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, 'rgba(30, 48, 90, 0)'); g.addColorStop(0.45, 'rgba(34, 54, 96, 0.55)'); g.addColorStop(1, 'rgba(6, 10, 18, 1)');
    ctx.fillStyle = g; ctx.fillRect(0, top, W, h);
    for (const [x, th, tw] of trees) {
      const cx = x * W, hh = h * th, ww = W * tw;
      ctx.fillStyle = '#020407';
      ctx.beginPath(); ctx.moveTo(cx, bottom - hh); ctx.lineTo(cx + ww, bottom); ctx.lineTo(cx - ww, bottom); ctx.closePath(); ctx.fill();
    }
    for (const [x, y, ph] of eyes) {
      const blink = Math.sin(t * 1.3 + ph) > -0.7 ? 1 : 0;
      const a = eyesOn * blink * (0.55 + 0.45 * Math.sin(t * 0.7 + ph * 2));
      if (a <= 0) continue;
      const ex = x * W, ey = top + y * h;
      for (const dx of [-3.5, 3.5]) star(ex + dx * dpr, ey, 1.3 * dpr, [255, 200, 120], a);
    }
  }
  // The message as a grid, bits shown up to share k (row by row), each cell s wide.
  function message(x, y, s, k = 1, focus = null) {
    const n = Math.floor(MESSAGE.length * k);
    for (let r = 0; r < MESSAGE.length; r++) {
      const row = MESSAGE[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        const px = x + c * s, py = y + r * s;
        if (ch === '.' || r >= n) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'; ctx.fillRect(px + s * 0.1, py + s * 0.1, s * 0.8, s * 0.8);
          continue;
        }
        const dim = focus && !focus(r, c) ? 0.25 : 1;
        ctx.fillStyle = rgba(KIND[ch], dim); ctx.fillRect(px + s * 0.06, py + s * 0.06, s * 0.88, s * 0.88);
      }
    }
  }
  // A dish seen from the side: a bowl at (x, y), w wide, opening up (rot 0) or tilted.
  function dish(x, y, w, rot = 0, col = [200, 210, 225]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = rgba(col, 0.95); ctx.lineWidth = 3 * dpr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, 0, w / 2, w * 0.22, 0, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -w * 0.35); ctx.lineTo(0, w * 0.05); ctx.stroke();
    ctx.restore();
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
    // (A short dip to black between lines; 2 stays in 1's forest, 6 on 5's message, 10 and 11 run on.)
    for (let n = 2; n <= 16; n++) { if (n === 2 || n === 6 || n === 10) continue; const d = L[n]; fade *= 1 - smooth(d - 0.8, d, T) * (1 - smooth(d, d + 1, T)); }
    ctx.globalAlpha = fade;
    names.style.opacity = String(fade);
    const low = H * 0.6, step = 28 * dpr;
    const line = Math.max(1, Math.min(16, Math.floor(T / 9) + 1));
    const from = L[line];
    const t = T - from;
    const bx = W * 0.05, by = TOP, bw = W * 0.9, bh = low - 22 * dpr - TOP;
    const midY = by + bh / 2;
    const zoom = 1 + 0.06 * smooth(from, from + 9, T);
    const base = ctx.globalAlpha;
    frameAlpha = base || 1;
    const credit = (c, i, text) => { if (c) label(i, text, c.x + c.w / 2, c.y + c.h - 10 * dpr, 'rgba(255, 255, 255, 0.7)', 9); };
    space(W, H);

    if (line === 1 || line === 2) {
      // 1: the novel's dark forest: civilizations are hunters who watch each other; found means attacked.
      // 2: so hold your breath and never tell where you are; only a novel, nobody knows.
      forest(W, by + bh * 0.15, by + bh, T, line === 1 ? 1 : 1 - 0.7 * smooth(from + 1, from + 4, T));
      if (line === 2) {
        // A small light in the forest that goes out.
        const k = 1 - smooth(from + 1, from + 3.5, T);
        star(W * 0.5, by + bh * 0.8, 4 * dpr, GOLD, k);
      }
      label(1, w.novel, W / 2, by + 14 * dpr, '#ffffff', 13);
      if (line === 1) {
        label(2, w.forestIs, W / 2, low, '#ffffff', 14, 'center', true);
        if (t > 2.5) label(3, w.hunters, W / 2, low + step, rgba(GOLD, 1), 13, 'center', true);
        if (t > 5) label(4, w.found, W / 2, low + step * 2, rgba(RED, 1), 14, 'center', true);
      } else {
        label(5, w.hide, W / 2, low, '#ffffff', 15, 'center', true);
        if (t > 2) label(6, w.dontTell, W / 2, low + step, rgba(GOLD, 1), 13, 'center', true);
        if (t > 5) label(7, w.onlyNovel, W / 2, low + step * 2, 'rgba(255, 255, 255, 0.8)', 12, 'center', true);
      }
    } else if (line === 3) {
      // 3: but in 1974 humanity shouted: the Arecibo radio telescope in Puerto Rico.
      const c = card(art.arecibo, bx, by, bw, bh, 1, zoom);
      credit(c, 8, w.areciboCredit);
      label(9, w.arecibo, W / 2, low, '#ffffff', 13, 'center', true);
      if (t > 2) label(10, w.y1974, W / 2, low + step, rgba(GOLD, 1), 15, 'center', true);
      if (t > 3.5) label(11, w.shouted, W / 2, low + step * 2, rgba(RED, 1), 16, 'center', true);
    } else if (line === 4) {
      // 4: a dish over 300 m across gathered the waves into one narrow beam; among the strongest sent.
      // The dish from the air (H. Schweiker/WIYN and NOAO/AURA/NSF, CC BY 4.0, upscaled 4x;
      // the user, 2026-12-14: "그림은 3번"), the beam drawn rising from its middle.
      const c = card(art.arecibo3, bx, by, bw, bh, 1, zoom, 0.48, 0.5);
      credit(c, 62, w.arecibo3Credit);
      if (c) {
        const [gx, gy] = c.at(0.48, 0.5);
        const k = smooth(from + 1, from + 5, T);
        // Out of the photo and on up into the sky above it.
        const reach = (gy - Math.max(by * 0.5, c.y - 70 * dpr)) * k;
        const half = c.w * 0.025;
        ctx.save();
        const g = ctx.createLinearGradient(0, gy, 0, gy - reach);
        g.addColorStop(0, rgba(CYAN, 0.6)); g.addColorStop(1, rgba(CYAN, 0.12));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(gx - half, gy); ctx.lineTo(gx + half, gy); ctx.lineTo(gx + half * 0.4, gy - reach); ctx.lineTo(gx - half * 0.4, gy - reach); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 5; i++) {
          const p = ((t * 0.4 + i / 5) % 1) * k;
          const yy = gy - reach * p;
          ctx.strokeStyle = rgba(CYAN, 0.85 * (1 - p)); ctx.lineWidth = 2 * dpr;
          ctx.beginPath(); ctx.moveTo(gx - 12 * dpr, yy); ctx.quadraticCurveTo(gx, yy - 6 * dpr, gx + 12 * dpr, yy); ctx.stroke();
        }
        ctx.restore();
        const [lx, ly] = c.at(0.24, 0.72);
        label(12, w.dish, lx, ly, '#ffffff', 12, 'center', true);
      }
      label(13, w.beam, W / 2, low, rgba(CYAN, 1), 14, 'center', true);
      if (t > 4.5) label(14, w.strong, W / 2, low + step, rgba(GOLD, 1), 13, 'center', true);
    } else if (line === 5 || line === 6) {
      // 5: the message: 1,679 bits drawn as a picture: numbers, elements, DNA, a person, the solar system, the telescope.
      // 6: in the solar system row Earth alone is raised: we live here.
      const s = Math.min(bh / 73, (W * 0.34) / 23);
      const mx = W * 0.3 - (23 * s) / 2, my = midY - (73 * s) / 2;
      const focusSolar = line === 6 ? (r) => r >= 56 && r <= 59 : null;
      message(mx, my, s, line === 5 ? smooth(from + 0.3, from + 4, T) : 1, focusSolar);
      const rx = mx + 23 * s + 14 * dpr;
      const part = (i, text, r0, col, at) => { if (line === 5 && t > at) label(i, text, rx, my + r0 * s, rgba(col, 1), 11, 'left'); };
      part(15, w.numbers, 1.5, KIND.a, 1);
      part(16, w.elements, 7.5, KIND.b, 1.6);
      part(17, w.dna, 18, KIND.c, 2.2);
      part(18, w.helix, 37, KIND.d, 2.8);
      part(19, w.person, 50, KIND.e, 3.4);
      part(20, w.solar, 58, KIND.f, 4);
      part(21, w.telescope, 65, KIND.b, 4.6);
      if (line === 5) {
        label(22, w.bits, W / 2, low, '#ffffff', 12, 'center', true);
      } else {
        const ex = mx + 10.5 * s, ey = my + 56.5 * s;
        ring(ex, ey, 2.4 * s + 4 * dpr, GOLD, 0.95 * smooth(from + 1, from + 2, T));
        label(23, w.sun, mx + 3.5 * s, my + 60 * s + 8 * dpr, rgba(KIND.f, 1), 10);
        label(24, w.raised, rx, ey, rgba(GOLD, 1), 13, 'left');
        if (t > 4) label(25, w.here, W / 2, low, rgba(GOLD, 1), 16, 'center', true);
      }
    } else if (line === 7) {
      // 7: the target: the star cluster M13 in Hercules, hundreds of thousands of stars, 25,000 light years.
      const c = card(art.m13, bx, by, bw, bh, 1, zoom);
      credit(c, 26, w.m13Credit);
      label(27, w.m13, W / 2, by + 14 * dpr, 'rgba(255, 255, 255, 0.85)', 11);
      label(28, w.target, W / 2, low, '#ffffff', 13, 'center', true);
      if (t > 3.5) label(29, w.m13Stars, W / 2, low + step, rgba(GOLD, 1), 14, 'center', true);
    } else if (line === 8) {
      // 8: with a very large dish, listening at the right time and place, it could be caught far off.
      const ex = W * 0.15, mx = W * 0.85, y = midY;
      ball(ex, y, 10 * dpr, [90, 160, 255]);
      star(mx, y, 5 * dpr, [255, 235, 200]);
      for (let i = 0; i < 12; i++) star(mx + Math.cos(i * 2.4) * 9 * dpr * (i % 3 + 1) / 2, y + Math.sin(i * 2.4) * 9 * dpr * (i % 3 + 1) / 2, 1.5 * dpr, [255, 235, 200], 0.7);
      const p = smooth(from + 0.5, from + 5, T);
      const px = ex + (mx - ex - 30 * dpr) * p;
      ctx.save(); ctx.strokeStyle = rgba(CYAN, 0.35); ctx.setLineDash([4 * dpr, 6 * dpr]); ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); ctx.moveTo(ex + 14 * dpr, y); ctx.lineTo(mx - 20 * dpr, y); ctx.stroke(); ctx.restore();
      star(px, y, 3 * dpr, CYAN);
      dish(mx - 6 * dpr, y + 34 * dpr, 46 * dpr, -Math.PI / 2 + 0.2, CYAN);
      label(30, w.us, ex, y + 22 * dpr, '#ffffff', 12);
      label(31, 'M13', mx, y - 22 * dpr, rgba(GOLD, 1), 12);
      label(32, w.bigEar, mx - 10 * dpr, y + 66 * dpr, rgba(CYAN, 1), 11, 'right');
      label(33, w.ifAimed, W / 2, low, '#ffffff', 13, 'center', true);
      if (t > 4) label(34, w.farEnough, W / 2, low + step, rgba(GOLD, 1), 14, 'center', true);
    } else if (line === 9) {
      // 9: sent once, for under three minutes: the listener must face Earth just as it passes.
      const x0 = W * 0.08, x1 = W * 0.92, y = midY;
      ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'; ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore();
      // The short shell of the message running along the path.
      const p = (t / 9) % 1, px = x0 + (x1 - x0) * p, len = 10 * dpr;
      ctx.save(); ctx.fillStyle = rgba(CYAN, 0.9); ctx.shadowColor = rgba(CYAN, 0.8); ctx.shadowBlur = 10 * dpr; ctx.fillRect(px - len / 2, y - 18 * dpr, len, 36 * dpr); ctx.restore();
      // A listener whose dish turns around slowly: lit only while it faces the pulse as it passes.
      const lx = W * 0.62, ly = y + 52 * dpr, rot = Math.sin(t * 0.9) * 1.2 - Math.PI / 2;
      const facing = Math.abs(rot + Math.PI / 2 + 0.6) < 0.35 && Math.abs(px - lx) < 40 * dpr;
      dish(lx, ly, 40 * dpr, rot, facing ? GOLD : [160, 170, 190]);
      label(35, w.once, W / 2, by + 14 * dpr, '#ffffff', 13);
      label(36, w.passing, W / 2, low, '#ffffff', 13, 'center', true);
      if (t > 3) label(37, w.mustListen, W / 2, low + step, rgba(GOLD, 1), 14, 'center', true);
    } else if (line === 10) {
      // 10: one channel only: tuned to it, or nothing.
      const x0 = W * 0.1, x1 = W * 0.9, y = midY;
      const lit = 27;
      dial.forEach((i) => {
        const x = x0 + ((x1 - x0) * i) / (dial.length - 1), tall = i % 5 === 0 ? 22 : 12;
        ctx.save(); ctx.strokeStyle = i === lit ? rgba(GOLD, 1) : 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = (i === lit ? 3 : 1.5) * dpr;
        ctx.beginPath(); ctx.moveTo(x, y - tall * dpr); ctx.lineTo(x, y + tall * dpr); ctx.stroke(); ctx.restore();
      });
      const sweep = x0 + (x1 - x0) * (0.5 + 0.45 * Math.sin(t * 0.6));
      ctx.save(); ctx.strokeStyle = rgba(RED, 0.9); ctx.lineWidth = 2.5 * dpr; ctx.beginPath(); ctx.moveTo(sweep, y - 34 * dpr); ctx.lineTo(sweep, y + 34 * dpr); ctx.stroke(); ctx.restore();
      const litX = x0 + ((x1 - x0) * lit) / (dial.length - 1);
      if (Math.abs(sweep - litX) < 6 * dpr) star(litX, y - 44 * dpr, 4 * dpr, GOLD);
      label(38, w.oneChannel, W / 2, low, '#ffffff', 15, 'center', true);
      if (t > 3) label(39, w.tuned, W / 2, low + step, rgba(GOLD, 1), 14, 'center', true);
    } else if (line === 11) {
      // 11: M13 moves around the galaxy too: in 25,000 years it sits a little off the first aim.
      const cx = W * 0.55, cy = midY;
      ring(cx, cy, 6 * dpr, CYAN, 0.9, [3, 3]);
      label(40, w.aimed, cx, cy - 18 * dpr, rgba(CYAN, 1), 11);
      const k = smooth(from + 1, from + 6, T);
      const mx = cx + W * 0.12 * k, my = cy + bh * 0.08 * k;
      for (let i = 0; i < 24; i++) star(mx + Math.cos(i * 2.4) * 12 * dpr * ((i % 4) + 1) / 3, my + Math.sin(i * 2.4) * 12 * dpr * ((i % 4) + 1) / 3, 1.4 * dpr, [255, 235, 200], 0.8);
      star(mx, my, 5 * dpr, [255, 235, 200]);
      if (k > 0.05) arrow(cx + 8 * dpr, cy + 4 * dpr, mx - 14 * dpr, my - 6 * dpr, GOLD, 0.8);
      label(41, 'M13', mx, my + 30 * dpr, rgba(GOLD, 1), 12);
      label(42, w.moves, W / 2, low, '#ffffff', 13, 'center', true);
      if (t > 4) label(43, `${w.later}: ${w.shifted}`, W / 2, low + step, rgba(GOLD, 1), 13, 'center', true);
    } else if (line === 12) {
      // 12: leaking TV and radio spread every way and weaken: hard to catch from far off.
      const cx = W / 2, cy = midY, R = Math.min(W * 0.45, bh * 0.5);
      ball(cx, cy, 12 * dpr, [90, 160, 255]);
      for (let i = 0; i < 6; i++) {
        const p = ((t * 0.18 + i / 6) % 1);
        ring(cx, cy, 14 * dpr + R * p, CYAN, 0.7 * (1 - p) ** 2);
      }
      label(44, w.leak, W / 2, low, '#ffffff', 13, 'center', true);
      if (t > 2.5) label(45, w.weaker, W / 2, low + step, rgba(CYAN, 1), 13, 'center', true);
      if (t > 5) label(46, w.hardFar, W / 2, low + step * 2, rgba(GOLD, 1), 12, 'center', true);
    } else if (line === 13) {
      // 13: it was never meant to get an answer: a show for the rebuilt telescope.
      const c = card(art.arecibo2, bx, by, bw, bh, 1, zoom);
      credit(c, 47, w.arecibo2Credit);
      label(48, w.ceremony, W / 2, low, '#ffffff', 13, 'center', true);
      if (t > 3) label(49, w.notReply, W / 2, low + step, rgba(GOLD, 1), 14, 'center', true);
    } else if (line === 14) {
      // 14: in 2008 a snack advert, from a radar in Svalbard, Norway, to a star in Ursa Major, about 46 light years off.
      // The Big Dipper (its seven bright stars, roughly as seen), the target beside it.
      const dip = [[0.18, 0.3], [0.3, 0.28], [0.4, 0.36], [0.5, 0.42], [0.55, 0.6], [0.72, 0.6], [0.74, 0.42]];
      const ox = W * 0.12, oy = by + bh * 0.02, sx = W * 0.78, sy = bh * 0.75;
      ctx.save(); ctx.strokeStyle = 'rgba(200, 210, 255, 0.3)'; ctx.lineWidth = 1.2 * dpr; ctx.beginPath();
      dip.forEach(([u, v], i) => { const x = ox + u * sx, y = oy + v * sy; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.lineTo(ox + dip[3][0] * sx, oy + dip[3][1] * sy); ctx.stroke(); ctx.restore();
      dip.forEach(([u, v]) => star(ox + u * sx, oy + v * sy, 2.6 * dpr, [220, 230, 255]));
      const tx = ox + 0.62 * sx, ty = oy + 0.2 * sy;
      star(tx, ty, 2.2 * dpr, GOLD);
      ring(tx, ty, 12 * dpr, GOLD, 0.8 * smooth(from + 4, from + 5, T));
      label(50, w.dipper, ox + 0.45 * sx, oy + 0.74 * sy, 'rgba(200, 210, 255, 0.8)', 11);
      if (t > 4) label(51, w.farStar, tx + 18 * dpr, ty, rgba(GOLD, 1), 11, 'left');
      const rx = W * 0.2, ry = by + bh * 0.95;
      dish(rx, ry - 14 * dpr, 40 * dpr, 0.5);
      const p = smooth(from + 1.5, from + 4.5, T);
      if (p > 0 && p < 1) star(rx + (tx - rx) * p, ry - 30 * dpr + (ty - ry + 30 * dpr) * p, 3 * dpr, CYAN);
      label(52, w.radar, rx, ry + 8 * dpr, '#ffffff', 10);
      label(53, w.y2008, W / 2, low, '#ffffff', 14, 'center', true);
    } else if (line === 15) {
      // 15: a few shouts in the dark forest; even Arecibo's: under three minutes, one channel, one narrow way.
      forest(W, by + bh * 0.15, by + bh, T);
      const k = smooth(from + 1, from + 1.6, T) * (1 - smooth(from + 2.6, from + 3.2, T));
      if (k > 0) {
        ctx.save(); ctx.fillStyle = rgba(CYAN, 0.45 * k);
        ctx.beginPath(); ctx.moveTo(W * 0.48, by + bh); ctx.lineTo(W * 0.52, by + bh); ctx.lineTo(W * 0.505, by); ctx.lineTo(W * 0.495, by); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      label(54, w.inForest, W / 2, low, '#ffffff', 14, 'center', true);
      if (t > 3.5) label(55, w.shortShout, W / 2, low + step, rgba(GOLD, 1), 13, 'center', true);
    } else if (line === 16) {
      // 16: hardly anyone heard; a reply from M13 would take about 50,000 years.
      const ex = W * 0.14, mx = W * 0.86, y = midY;
      ball(ex, y, 10 * dpr, [90, 160, 255]);
      star(mx, y, 5 * dpr, [255, 235, 200]);
      const go = smooth(from + 0.5, from + 3.5, T), back = smooth(from + 3.5, from + 6.5, T);
      arrow(ex + 14 * dpr, y - 12 * dpr, ex + 14 * dpr + (mx - ex - 34 * dpr) * Math.max(0.02, go), y - 12 * dpr, CYAN, 0.9);
      if (back > 0) arrow(mx - 14 * dpr, y + 12 * dpr, mx - 14 * dpr - (mx - ex - 34 * dpr) * Math.max(0.02, back), y + 12 * dpr, GOLD, 0.9);
      label(56, w.go, W / 2, y - 30 * dpr, rgba(CYAN, 1), 11);
      if (back > 0.3) label(57, w.back, W / 2, y + 30 * dpr, rgba(GOLD, 1), 11);
      label(58, w.us, ex, y + 22 * dpr, '#ffffff', 11);
      label(59, 'M13', mx, y + 22 * dpr, rgba(GOLD, 1), 11);
      label(60, w.chance, W / 2, low, '#ffffff', 14, 'center', true);
      if (t > 5) label(61, w.reply, W / 2, low + step, rgba(GOLD, 1), 14, 'center', true);
    }
    for (let i = 0; i < pool.length; i++) if (pool[i] && !used.has(i)) pool[i].style.opacity = '0';
  }

  return { update, resize, dispose: () => names.remove() };
}
