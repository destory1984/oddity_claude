// Draws the Short of 달은 어떻게 태어났을까?, from the course 달의 탄생, 테이아 충돌
// (src/render/theiaStage.js, a little 3D world of its own) frame by frame, as gold.cjs does: the
// stage set to each moment and photographed, each part as long as 하린's line over it
// (theia-timing.py), a short dip to black between parts; frames to assets/promo/<lang>/theia/ with
// times.json, so build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15%
// of the frame, where YouTube's own buttons and words lie over a Short (the user, 2026-11-29).
// Run: node build/promo/theia.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// [from, to] in the course's seconds (as core/courses.js times them; the stage maps them onto
// its own by KNOTS), how long it lasts in the film (set from theia-timing.json), how far
// (CSS pixels) the stage is moved down, how much smaller it is drawn, and how far it is moved
// left (the side view's Korea out of the buttons at the right).
// (All moved down and drawn smaller: the bodies clear of the captions at the top.)
const PARTS = [
  [150, 164, 6, 260, 0.82, 0], // the title: the newborn Moon, close and large
  [38, 46, 5, 260, 0.82, 0, 1.7], // Theia drawing near (its last 8 s before the blow only, where it is already large, and lit brighter: farther off it was a small dim ball on black, where people leave a Short, 2026-12-02)
  [44, 52, 5, 260, 0.82, 0], // the glancing blow
  [52, 64, 5, 260, 0.82, 0], // rock flung out
  [64, 90, 5, 260, 0.82, 0], // the long arm; the light outer rock went out
  [90, 122, 5, 260, 0.82, 0], // the glowing disc
  [124, 150, 5, 260, 0.82, 0], // the Moon gathering
  [164, 200, 5, 260, 0.82, 0], // the Moon drawing off, the day lengthening
  [206, 236, 5, 260, 0.82, 0], // today's Earth and Moon
]
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of black before the end card)
(async () => {
  const lang = process.argv[2] || 'ko';
  // (The stage has no words: the same frames in every language.)
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'theia');
  // Each part as long as 하린's lines over it in this language (build/promo/theia-timing.py).
  const timing = path.join(ROOT, lang, 'theia-timing.json');
  if (fs.existsSync(timing)) JSON.parse(fs.readFileSync(timing, 'utf8')).films.forEach((film, k) => { PARTS[k][2] = film; });
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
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
      const m = await import(`${dev}src/render/theiaStage.js`);
      // (The stage draws at the page's own pixels, so the page is the film's full 1080 × 1920.)
      window.st = m.createTheiaStage(document.getElementById('c'));
      // (Drawn at the screen's own pixels, not the page's: maxDpr above.)
      // (No transitions: each frame is a moment of its own.)
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
      window.W = { ...words, years: (n) => { const v = n.toLocaleString({ ko: 'ko-KR', ja: 'ja-JP', zh: 'zh-CN' }[lang] ?? 'en-US'); return lang === 'en' ? `${v} years` : lang === 'ja' || lang === 'zh' ? `${v}年` : `${v}년`; } };
    }, [DEV, {}, lang]);
    // The pictures and shaders first.
    // (Drawn for a while, not only stepped: the first frames came out without the bodies.)
    for (let i = 0; i < 40; i++) {
      await p.evaluate((T) => window.st.update(T, window.W), [3, 50, 100, 150, 210][i % 5] + i * 0.03);
      await p.waitForTimeout(100);
    }
    const times = [];
    let n = 0;
    for (const [k, [from, to, film, down = 0, size = 1, left = 0, bright = 1]] of PARTS.entries()) {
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
      // (Lit brighter where the stage is dim: the whole picture, a part at a time.)
      await p.evaluate((bright) => { document.getElementById('c').style.filter = bright === 1 ? '' : `brightness(${bright})`; }, bright);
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
      const peek = Math.floor(frames / 2);
      for (let f = process.env.PEEK ? peek : 0; f < (process.env.PEEK ? peek + 1 : frames); f++) {
        const s = f / FPS;
        const T = from + ((to - from) * s) / film;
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
