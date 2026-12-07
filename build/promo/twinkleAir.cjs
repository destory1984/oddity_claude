// Draws the Short 별은 반짝이지 않는다? frame by frame, as twinkleAir.cjs does: parts of the course
// 별은 왜 반짝일까 (src/render/twinkleStage.js), each as long as 하린's line over it
// (twinkleAir-timing.py), cross-fades between parts; frames to assets/promo/<lang>/twinkleAir/ with
// times.json, so build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15%
// of the frame. Asked by the user 2026-12-08 ("쇼츠도 만들어") after GPT's fact check
// (assets/codex/twinkleShort/check1-answer.md).
// Run: node build/promo/twinkleAir.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only (PEEK=0.95: near each part's end). (the dev server running)
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of black before the end card)
// The parts, one to each line: the course from caption a to caption b (from 1). down: how far
// (CSS pixels) the stage is moved down, 60 unless given. film: seconds, from twinkleAir-timing.json.
const PARTS = [
  { a: 1, b: 1, a2: 2, b2: 2, cut: 0.45, down: 20 }, // stars twinkling over the hills (the title's promise), then a star's steady light
  { a: 3, b: 3, down: 20 }, // from the star to an eye: wandering only in the air
  { a: 5, b: 5, hi: 0.45, down: 20 }, // a ray bent at each parcel
  { a: 5, b: 5, lo: 0.5, down: 20 }, // the road mirage: heat haze, the same kind of bending (the user, 2026-12-08: "아지랑이 얘기 넣고")
  { a: 7, b: 7, down: 20 }, // one star flickering, its brightness as a jagged line
  { a: 9, b: 9, down: 20 }, // a star's one point against a planet's disc
  { a: 12, b: 12, down: 20 }, // stars over the Earth's limb from the space station: the last line
  // (the laser guide stars were cut, the user: "큰 망원경 레이저 얘기는 빼")
].map((p) => ({ kind: 'stage', film: 6, ...p }));
async function partsFromCourse() {
  const { COURSES } = await import(pathToFileURL(path.join(__dirname, '..', '..', 'src', 'core', 'courses.js')).href);
  const caps = COURSES.find((c) => c.id === 'twinkle').rail.captions.map((c) => c.at);
  const span = (a, b) => [caps[a - 1], caps[b] ?? caps[b - 1] + 9];
  for (const p of PARTS) {
    if (p.a) [p.from, p.to] = span(p.a, p.b);
    if (p.a2) [p.from2, p.to2] = span(p.a2, p.b2);
    // lo / hi: only that share of the span (one line's scene split between two parts).
    if (p.lo || p.hi) {
      const [f, t] = [p.from, p.to];
      [p.from, p.to] = [f + (t - f) * (p.lo ?? 0), f + (t - f) * (p.hi ?? 1)];
    }
  }
}
// The names over the stage, as src/main.js TWINKLE_WORDS gives them (other languages from src/i18n).
const WORDS = {
  ko: (() => {
    const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'render', 'twinkleStage.js'), 'utf8');
    const m = src.match(/const WORDS = \{([\s\S]*?)\n  \};/);
    return Object.fromEntries([...m[1].matchAll(/(\w+): '([^']*)'/g)].map((x) => [x[1], x[2]]));
  })(),
};
function wordsIn(lang) {
  if (lang === 'ko') return WORDS.ko;
  const table = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', `${lang}.json`), 'utf8'));
  return Object.fromEntries(Object.entries(WORDS.ko).map(([k, v]) => [k, table[v] ?? v]));
}

(async () => {
  const lang = process.argv[2] || 'ko';
  await partsFromCourse();
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'twinkleAir');
  const timing = path.join(ROOT, lang, 'twinkleAir-timing.json');
  if (fs.existsSync(timing)) JSON.parse(fs.readFileSync(timing, 'utf8')).films.forEach((film, k) => { PARTS[k].film = film; });
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const font = { ja: "'BIZ UDPGothic', 'Yu Gothic', sans-serif", zh: "'Microsoft YaHei', 'DengXian', sans-serif" }[lang] ?? "'Pretendard Variable', Pretendard, sans-serif";
  // The heat haze photo's name, and "the same" under it (the Short's own; the course keeps the road mirage).
  const HAZE = { ko: '불 위로 일렁이는 아지랑이', en: 'Heat haze over a fire', ja: '火の上にゆらめくかげろう', zh: '火堆上方晃动的热气' };
  const SAME = { ko: '같은 원리', en: 'The same bending', ja: '同じしくみ', zh: '同样的原理' };
  const words = { ...wordsIn(lang), mirage: HAZE[lang], same: SAME[lang] };
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 8 / 3 })).newPage();
    await p.goto(`${DEV}fonts/gaegu/400.css`);
    await p.evaluate(async ([dev, words]) => {
      document.documentElement.innerHTML = `<head><link rel="stylesheet" href="${dev}fonts/pretendard/pretendardvariable-dynamic-subset.css"></head><body style="margin:0;width:100vw;height:100vh;background:#000;overflow:hidden"><canvas id="c" style="position:fixed;inset:0;width:100%;height:100%;background:#000"></canvas><div id="dip" style="position:fixed;inset:0;z-index:20;background:#000;opacity:0"></div></body>`;
      const prev = document.createElement('img');
      prev.id = 'prev';
      prev.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:21;opacity:0;pointer-events:none';
      document.documentElement.append(prev);
      // The photos' canvas: over the stage, not moved with it.
      const g = document.createElement('canvas');
      g.id = 'g';
      g.width = 1080; g.height = 1920;
      g.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:19;opacity:0;pointer-events:none';
      document.documentElement.append(g);
      document.documentElement.style.background = '#000';
      window.DEV = dev;
      const m = await import(`${dev}src/render/twinkleStage.js`);
      window.st = m.createTwinkleStage(document.getElementById('c'), { maxDpr: 3, haze: true });
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
      window.W = words;
      await document.fonts.load("600 11px 'Pretendard Variable'").catch(() => {});
    }, [DEV, words]);
    for (let i = 0; i < 40; i++) {
      await p.evaluate((T) => window.st.update(T, window.W), [3, 20, 60, 80, 100][i % 5] + i * 0.03);
      await p.waitForTimeout(100);
    }
    const times = [];
    let n = 0;
    for (const [k, part] of PARTS.entries()) {
      const { kind, from, to, film } = part;
      const frames = Math.round(film * FPS);
      if (only.length && !only.includes(k + 1)) {
        for (let f = 0; f < frames; f++) times.push(n++ / FPS);
        continue;
      }
      // The stage as in sameWay.cjs: moved down (60 px) and drawn at 0.85, clear of the words above.
      await p.evaluate(([down, size]) => {
        const b = document.body.style;
        b.width = `${100 / size}vw`;
        b.height = '100vh';
        b.transformOrigin = '0 0';
        b.transform = `translate(0px, ${down + ((1 - size) * innerHeight) / 2}px) scale(${size})`;
        window.st.resize();
      }, [part.down ?? 60, 0.85]);
      const before = path.join(out, `${String(n - 1).padStart(5, '0')}.jpg`);
      const prev = k > 0 && fs.existsSync(before) ? `data:image/jpeg;base64,${fs.readFileSync(before).toString('base64')}` : '';
      await p.evaluate(async (src) => {
        const im = document.getElementById('prev');
        im.style.opacity = '0';
        if (src) { im.src = src; await im.decode(); }
      }, prev);
      const last = k === PARTS.length - 1;
      // The stage's lit moments (its own fades skipped), as sameWay.cjs.
      // The stage's lit moments (its own fades skipped), as sameWay.cjs; a part that cuts takes
      // the first span up to `cut` of its film, the second after.
      const litOf = (a, b) => p.evaluate(([from, to]) => {
        const names = document.getElementById('c').nextElementSibling;
        const out = [];
        for (let T = from; T <= to; T += 0.05) {
          window.st.update(T, window.W);
          if (Number(names.style.opacity || 1) > 0.97) out.push(T);
        }
        return out;
      }, [a, b]);
      const lit = from != null ? await litOf(from, to) : [];
      const lit2 = part.from2 != null ? await litOf(part.from2, part.to2) : [];
      const cutS = part.from2 != null ? film * part.cut : film;
      const along = (L, a, b, s, len) => {
        if (L.length < 2) return a + ((b - a) * s) / len;
        const x = Math.min(L.length - 1, (s / len) * (L.length - 1));
        const i = Math.floor(x);
        const j = Math.min(L.length - 1, i + 1);
        return L[j] - L[i] > 0.1 ? L[i] : L[i] + (L[j] - L[i]) * (x - i);
      };
      const at = (s) => (s < cutS ? along(lit, from, to, s, cutS) : along(lit2, part.from2, part.to2, s - cutS, film - cutS));
      if (from != null) await p.evaluate((T) => { for (let i = 3; i > 0; i--) window.st.update(T - i * 0.03, window.W); }, at(0));
      const peek = Math.min(frames - 1, Math.floor(frames * (Number(process.env.PEEK) < 1 ? Number(process.env.PEEK) : 0.5)));
      for (let f = process.env.PEEK ? peek : 0; f < (process.env.PEEK ? peek + 1 : frames); f++) {
        const s = f / FPS;
        let dark = last ? Math.max(0, 1 - (film - s - 1 / FPS) / DIP) : 0;
        // (The cut inside a part: a short dip to black.)
        if (part.from2 != null) dark = Math.max(dark, 1 - Math.min(1, Math.abs(s - cutS) / DIP));
        const fade = prev ? Math.max(0, 1 - s / (2 * DIP)) : 0;
        // What this frame shows: the stage at T, or the photos side by side over it.
        const T = kind === 'stage' ? at(s) : null;
        const over = 0;
        await p.evaluate(([T, over, k, words, font, t, dark, fade]) => {
          if (T != null) window.st.update(T, window.W);
          document.getElementById('g').style.opacity = String(over);
          document.getElementById('dip').style.opacity = String(dark);
          document.getElementById('prev').style.opacity = String(fade);
        }, [T, over, s / film, words, font, n / FPS, dark, fade]);
        await p.screenshot({ path: path.join(out, `${String(n).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
        times.push(n / FPS);
        n++;
      }
      console.log(`part ${k + 1} (${kind}): ${frames} frames`);
    }
    fs.writeFileSync(path.join(out, 'times.json'), JSON.stringify(times));
    console.log(out, n, 'frames');
  } finally {
    await browser.close();
  }
})();
