// Draws the Short of 내 금반지는 별에서 왔을까?, from the course 내 금반지는 별들의 충돌에서 태어났을까
// (src/render/goldStage.js) frame by frame, as ocean.cjs does: the stage set to each moment and
// photographed, each part as long as 하린's line over it (gold-timing.py), a short dip to black
// between parts; frames to assets/promo/<lang>/gold/ with times.json, so build/promo/tour.py cuts
// the film. Nothing under the bottom 30% or the right 15% of the frame, where YouTube's own
// buttons and words lie over a Short (the user, 2026-11-29).
// Run: node build/promo/gold.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// [from, to] in the course's seconds (as core/courses.js times them; the stage maps them onto
// its own by KNOTS), how long it lasts in the film (set from gold-timing.json), how far
// (CSS pixels) the stage is moved down, how much smaller it is drawn, and how far it is moved
// left (the side view's Korea out of the buttons at the right).
const PARTS = [
  [0, 9, 6, 60, 0.85, 0], // the title: the gold ring
  [9, 18, 5, 60, 0.85, 0], // mined from the ground, made in space
  [27, 36, 5, 60, 0.85, 0], // ordinary stars cannot reach gold (the line no longer speaks of neutrons)
  [45, 54, 5, 60, 0.85, 0], // a neutron star: a city's size, heavier than the Sun
  [54, 63, 5, 60, 0.85, 0], // two of them colliding
  [63, 84, 5, 60, 0.85, 0], // 2017: seen (NASA Spitzer photo), and the light matched
  [106, 117, 5, 60, 0.85, 0], // down to the core with the iron, what we mine
  [99, 108, 5, 60, 0.85, 0], // not yet known if all gold came so
]
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of black before the end card)
// The names over the stage, as src/main.js GOLD_WORDS gives them (other languages from src/i18n).
const WORDS = {
  ko: { where: '이 금은 어디에서 왔을까?', ore: '땅에서 캐지만, 우주에서 만들어진 금', inStars: '별 속: 가벼운 원자를 붙여 무겁게', iron: '철', stops: '철에서 멈춤', gold: '금', far: '보통의 별로는 닿지 않음', neutrons: '훨씬 더 엄청난 곳이 필요', nucleus: '원자핵', neutronStar: '중성자별 · 도시만 한 크기, 태양보다 무거움', collide: '부딪히며 중성자 많은 물질이 튀어나옴', year: '2017년 · 1억 3천만 광년', ngc: '은하 NGC 4993의 빛 (NASA 스피처)', waves: '중력파가 먼저', light: '곧 빛이', matched: '빛의 색과 변화: 무거운 원자가 생겼다는 예상과 맞음', spectrum: '빛의 띠', cloud: '태양계가 태어난 구름 · 46억 년 전', older: '금은 그보다 훨씬 전에', rare: '드문 별의 폭발도 보탰을지 모름', core: '금 대부분은 녹은 철과 함께 한가운데로', surface: '우리가 캐는 금: 겉에 남은 금, 운석이 실어 온 금?', olderThanEarth: '지구보다 오래된 금' }
};
function wordsIn(lang) {
  if (lang === 'ko') return WORDS.ko;
  const table = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', `${lang}.json`), 'utf8'));
  const say = (v) => (typeof v === 'string' ? (v ? table[v] ?? v : v) : Array.isArray(v) ? v.map(say) : Object.fromEntries(Object.entries(v).map(([k, w]) => [k, say(w)])));
  return say(WORDS.ko);
}

(async () => {
  const lang = process.argv[2] || 'ko';
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'gold');
  // Each part as long as 하린's lines over it in this language (build/promo/gold-timing.py).
  const timing = path.join(ROOT, lang, 'gold-timing.json');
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
      const m = await import(`${dev}src/render/goldStage.js`);
      window.st = m.createGoldStage(document.getElementById('c'), { maxDpr: 3 });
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
      await p.evaluate((T) => window.st.update(T, window.W), [3, 40, 60, 100, 110][i % 5] + i * 0.03);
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
