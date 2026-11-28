// Draws the Short of 한국 하늘의 붉은 오로라 frame by frame, as figures.cjs does for "달에는
// 누가 살까": the course 오로라는 왜 초록빛일까's own stage (src/render/auroraColorsStage.js) set
// to each moment and photographed, each part sped or slowed to 하린's lines over it
// (redAurora-timing.py), a short dip to black between parts; the frames go to
// assets/promo/<lang>/redAurora/ with times.json, so build/promo/tour.py cuts the film.
// Everything is kept out of the bottom 30% and the right 15% of the frame, where YouTube's own
// buttons and words lie over a Short (the user, 2026-11-29).
// Run: node build/promo/redAurora.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// [from, to] in the course's seconds (as core/courses.js times them; the stage maps them onto
// its own by KNOTS), how long it lasts in the film (set from redAurora-timing.json), how far
// (CSS pixels) the stage is moved down, how much smaller it is drawn, and how far it is moved
// left (the side view's Korea out of the buttons at the right).
const PARTS = [
  [247.5, 255.5, 5, 90, 0.76, 0], // the title, then a red-topped curtain over the hills
  [195.5, 200, 8, 85, 0.66, 0], // the Earth from over the north, Korea on it
  [200, 209, 7, 85, 0.66, 0], // the oval round the pole, spreading south
  [143.5, 151.2, 6, 85, 0.7, 0], // one curtain: red over green over violet
  [214.5, 222.5, 8, -25, 1.0, 40], // the side view: from Korea only the high red top shows
];
const DIP = 0.25; // seconds of black at each end of a part
// The names over the stage, as src/main.js AURORA_WORDS gives them (only those these parts show).
const WORDS = {
  ko: { oval: '오로라 고리', korea: '한국', north: '북쪽', horizon: '지평선', seen: '높은 곳이 먼저 보임', red: '빨강', green: '초록', violet: '보라 · 분홍' },
};
// The opening curtain redder than the game's (the Short is of a red aurora).
const SKY = { red: 1, green: 0.85, violet: 0.6 };

// In another language, each Korean word as the game's own translation gives it.
function wordsIn(lang) {
  if (lang === 'ko') return WORDS.ko;
  const table = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', `${lang}.json`), 'utf8'));
  const say = (v) => (typeof v === 'string' ? (v ? table[v] ?? v : v) : Array.isArray(v) ? v.map(say) : Object.fromEntries(Object.entries(v).map(([k, w]) => [k, say(w)])));
  return say(WORDS.ko);
}

(async () => {
  const lang = process.argv[2] || 'ko';
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'redAurora');
  // Each part as long as 하린's lines over it in this language (build/promo/redAurora-timing.py).
  const timing = path.join(ROOT, lang, 'redAurora-timing.json');
  if (fs.existsSync(timing)) JSON.parse(fs.readFileSync(timing, 'utf8')).films.forEach((film, k) => { PARTS[k][2] = film; });
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 8 / 3 })).newPage();
    await p.goto(`${DEV}fonts/gaegu/400.css`);
    await p.evaluate(async ([dev, words, lang, sky]) => {
      document.documentElement.innerHTML = '<body style="margin:0;width:100vw;height:100vh;background:#000;overflow:hidden"><canvas id="c" style="position:fixed;inset:0;width:100%;height:100%;background:#000"></canvas><div id="dip" style="position:fixed;inset:0;z-index:20;background:#000;opacity:0"></div></body>';
      document.documentElement.style.background = '#000';
      const m = await import(`${dev}src/render/auroraColorsStage.js`);
      window.st = m.createAuroraColorsStage(document.getElementById('c'), { maxDpr: 3, skyMix: sky });
      // (Drawn at the screen's own pixels, not the page's: maxDpr above.)
      // (No transitions: each frame is a moment of its own.)
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
      window.W = words;
    }, [DEV, wordsIn(lang), lang, SKY]);
    // The pictures and shaders first.
    // (Drawn for a while, not only stepped: the first frames came out without the bodies.)
    for (let i = 0; i < 40; i++) {
      await p.evaluate((T) => window.st.update(T, window.W), [3, 145, 200, 210, 250][i % 5] + i * 0.03);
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
      const peek = Math.floor(frames / 2);
      for (let f = process.env.PEEK ? peek : 0; f < (process.env.PEEK ? peek + 1 : frames); f++) {
        const s = f / FPS;
        const T = from + ((to - from) * s) / film;
        const dark = Math.max(0, 1 - Math.min(s, film - s - 1 / FPS) / DIP);
        await p.evaluate(([T, dark]) => {
          window.st.update(T, window.W);
          document.getElementById('dip').style.opacity = String(dark);
        }, [T, dark]);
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
