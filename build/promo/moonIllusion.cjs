// Draws the Short of 커 보이는 저 달, 사실은 더 작다?, from the course 지평선의 달은 왜 머리 위의 달보다
// 커 보일까 (src/render/moonIllusionStage.js) frame by frame, as gold.cjs does: the stage set to each
// moment and photographed, each part as long as 하린's line over it (moonIllusion-timing.py), a short
// dip to black between parts; frames to assets/promo/<lang>/moonIllusion/ with times.json, so
// build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15% of the frame,
// where YouTube's own buttons and words lie over a Short (the user, 2026-11-29). Storyboard agreed
// with the user 2026-12-02 ("1.6%로 고치고 그대로 만들어") after GPT's fact check
// (assets/codex/moonIllusionShort/check-answer.md).
// Run: node build/promo/moonIllusion.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// Which of the course's captions (from 1) each part shows, from its start to the next caption's
// (the course's seconds, read from core/courses.js, so a voice read again moves nothing here);
// then how long it lasts in the film (set from moonIllusion-timing.json), how far (CSS pixels)
// the stage is moved down, how much smaller it is drawn, and how far it is moved left.
const SHOWS = [
  [1, 1], // the title: a huge moon rising over the town
  [2, 2], // photographed at one zoom: nearly the same size
  [3, 3], // the overhead Moon about 6,300 km nearer: 1.6% smaller across at the horizon
  [4, 4], // a fingertip covers either
  [5, 5], // the moon illusion: the size it looks, its real size
  [7, 8], // the sky felt as a flattened bowl; farther seems bigger
  [9, 9], // buildings and trees by the low Moon, empty sky round the high one
  [6, 6], // known for over 2,300 years (the scroll by the window): still unsolved
];
const PARTS = SHOWS.map(() => [0, 0, 5, 60, 0.85, 0]);
async function partsFromCourse() {
  const { COURSES } = await import(pathToFileURL(path.join(__dirname, '..', '..', 'src', 'core', 'courses.js')).href);
  const caps = COURSES.find((c) => c.id === 'moonIllusion').rail.captions.map((c) => c.at);
  SHOWS.forEach(([a, b], k) => { PARTS[k][0] = caps[a - 1]; PARTS[k][1] = caps[b] ?? caps[b - 1] + 9; });
}
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of black before the end card)
// The names over the stage, as src/main.js MOON_ILLUSION_WORDS gives them (other languages from
// src/i18n): read from the stage's own WORDS.
const WORDS = {
  ko: (() => {
    const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'render', 'moonIllusionStage.js'), 'utf8');
    const m = src.match(/const WORDS = \{([\s\S]*?)\n  \};/);
    return Object.fromEntries([...m[1].matchAll(/(\w+): '([^']*)'/g)].map((x) => [x[1], x[2]]));
  })(),
};
function wordsIn(lang) {
  if (lang === 'ko') return WORDS.ko;
  const table = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', `${lang}.json`), 'utf8'));
  const say = (v) => (typeof v === 'string' ? (v ? table[v] ?? v : v) : Array.isArray(v) ? v.map(say) : Object.fromEntries(Object.entries(v).map(([k, w]) => [k, say(w)])));
  return say(WORDS.ko);
}

(async () => {
  const lang = process.argv[2] || 'ko';
  await partsFromCourse();
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'moonIllusion');
  // Each part as long as 하린's lines over it in this language (build/promo/moonIllusion-timing.py).
  const timing = path.join(ROOT, lang, 'moonIllusion-timing.json');
  if (fs.existsSync(timing)) JSON.parse(fs.readFileSync(timing, 'utf8')).films.forEach((film, k) => { PARTS[k][2] = film; });
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 8 / 3 })).newPage();
    await p.goto(`${DEV}fonts/gaegu/400.css`);
    await p.evaluate(async ([dev, words, lang]) => {
      document.documentElement.innerHTML = '<body style="margin:0;width:100vw;height:100vh;background:#000;overflow:hidden"><canvas id="c" style="position:fixed;inset:0;width:100%;height:100%;background:#000"></canvas><div id="dip" style="position:fixed;inset:0;z-index:20;background:#000;opacity:0"></div></body>';
      // The last frame of the part before, laid over the next part's first moments and faded out
      // (a cross-fade, not a dip to black: a black screen in the first seconds is where people left
      // the red-aurora Short, 2026-12-02). Outside the body, which is moved and scaled per part.
      const prev = document.createElement('img');
      prev.id = 'prev';
      prev.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:21;opacity:0;pointer-events:none';
      document.documentElement.append(prev);
      document.documentElement.style.background = '#000';
      const m = await import(`${dev}src/render/moonIllusionStage.js`);
      window.st = m.createMoonIllusionStage(document.getElementById('c'), { maxDpr: 3 });
      // (Drawn at the screen's own pixels, not the page's: maxDpr above.)
      // (No transitions: each frame is a moment of its own.)
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
      window.W = { ...words, years: (n) => { const v = n.toLocaleString({ ko: 'ko-KR', ja: 'ja-JP', zh: 'zh-CN' }[lang] ?? 'en-US'); return lang === 'en' ? `${v} years` : lang === 'ja' || lang === 'zh' ? `${v}年` : `${v}년`; } };
    }, [DEV, wordsIn(lang), lang]);
    // The pictures and shaders first.
    // (Drawn for a while, not only stepped: the first frames came out without the bodies.)
    for (let i = 0; i < 40; i++) {
      await p.evaluate((T) => window.st.update(T, window.W), [3, 30, 50, 60, 100][i % 5] + i * 0.03);
      await p.waitForTimeout(100);
    }
    const times = [];
    let n = 0;
    for (const [k, [from, to, film, down = 0, size = 1, left = 0]] of PARTS.entries()) {
      const frames = Math.round(film * FPS);
      if (only.length && !only.includes(k + 1)) {
        for (let f = 0; f < frames; f++) times.push(n++ / FPS);
        continue;
      }
      // (Smaller: the stage drawn on a page wider by 1 / size, then that page made smaller,
      // so what lay beyond the screen's sides comes in.)
      await p.evaluate(([down, size, left]) => {
        const b = document.body.style;
        // (Wider only: the camera keeps its height of view, so a taller page would just be
        // the same picture larger. Set in the middle of the screen's height. Moved left: what
        // comes in at the right is the black under the page; there only the buttons lie.)
        b.width = `${100 / size}vw`;
        b.height = '100vh';
        b.transformOrigin = '0 0';
        b.transform = `translate(${-left}px, ${down + ((1 - size) * innerHeight) / 2}px) scale(${size})`;
        window.st.resize();
      }, [down, size, left]);
      // (A few steps into the part before the first frame, so that what it keeps is set.)
      await p.evaluate((T) => { for (let i = 3; i > 0; i--) window.st.update(T - i * 0.03, window.W); }, from);
      // (Read from disk, so a part drawn again alone still fades from the frame before it.)
      const before = path.join(out, `${String(n - 1).padStart(5, '0')}.jpg`);
      const prev = k > 0 && fs.existsSync(before) ? `data:image/jpeg;base64,${fs.readFileSync(before).toString('base64')}` : '';
      await p.evaluate(async (src) => {
        const im = document.getElementById('prev');
        im.style.opacity = '0';
        if (src) { im.src = src; await im.decode(); }
      }, prev);
      const last = k === PARTS.length - 1;
      // The course's moments in this part where the stage is fully lit: its own fade to black at
      // each caption change is skipped, the part a straight cut there (a dark screen is where
      // people leave a Short, 2026-12-02). Read from the stage's names layer, which fades with it.
      const lit = await p.evaluate(([from, to]) => {
        const names = document.getElementById('c').nextElementSibling;
        const out = [];
        for (let T = from; T <= to; T += 0.05) {
          window.st.update(T, window.W);
          if (Number(names.style.opacity || 1) > 0.97) out.push(T);
        }
        return out;
      }, [from, to]);
      const at = (s) => {
        if (lit.length < 2) return from + ((to - from) * s) / film;
        const x = Math.min(lit.length - 1, (s / film) * (lit.length - 1));
        const i = Math.floor(x);
        const j = Math.min(lit.length - 1, i + 1);
        // (Between two lit moments either side of a skipped stretch: hold the first, then cut.)
        return lit[j] - lit[i] > 0.1 ? lit[i] : lit[i] + (lit[j] - lit[i]) * (x - i);
      };
      // (The stage set back to where the part starts, as before.)
      await p.evaluate((T) => { for (let i = 3; i > 0; i--) window.st.update(T - i * 0.03, window.W); }, at(0));
      const peek = Math.floor(frames / 2);
      for (let f = process.env.PEEK ? peek : 0; f < (process.env.PEEK ? peek + 1 : frames); f++) {
        const s = f / FPS;
        const T = at(s);
        // Black only at the very end, into the end card; between parts the frame before fades out.
        const dark = last ? Math.max(0, 1 - (film - s - 1 / FPS) / DIP) : 0;
        const fade = prev ? Math.max(0, 1 - s / (2 * DIP)) : 0;
        await p.evaluate(([T, dark, fade]) => {
          window.st.update(T, window.W);
          document.getElementById('dip').style.opacity = String(dark);
          document.getElementById('prev').style.opacity = String(fade);
        }, [T, dark, fade]);
        await p.screenshot({ path: path.join(out, `${String(n).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
        times.push(n / FPS);
        n++;
      }
      console.log(`part ${from} → ${to}: ${frames} frames`);
    }
    fs.writeFileSync(path.join(out, 'times.json'), JSON.stringify(times));
    console.log(out, n, 'frames');
  } finally {
    await browser.close();
  }
})();
