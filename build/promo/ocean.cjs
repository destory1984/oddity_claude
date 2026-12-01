// Draws the Short of 바다는 처음부터 지구에 있었을까? frame by frame, as expansion.cjs does: the
// course 지구의 바닷물은 처음부터 있었을까's own stage (src/render/oceanStage.js) set to each moment and
// photographed, each part as long as 하린's line over it (ocean-timing.py), a short dip to black
// between parts; frames to assets/promo/<lang>/ocean/ with times.json, so build/promo/tour.py cuts
// the film. Nothing under the bottom 30% or the right 15% of the frame, where YouTube's own
// buttons and words lie over a Short (the user, 2026-11-29).
// Run: node build/promo/ocean.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// [from, to] in the course's seconds (as core/courses.js times them; the stage maps them onto
// its own by KNOTS), how long it lasts in the film (set from ocean-timing.json), how far
// (CSS pixels) the stage is moved down, how much smaller it is drawn, and how far it is moved
// left (the side view's Korea out of the buttons at the right).
const PARTS = [
  [1, 17, 6, 60, 0.85, 0], // the title: the Earth today, then molten
  [28, 35, 5, 60, 0.85, 0], // no sea could be there
  [37, 44, 5, 60, 0.85, 0], // water in the rocks
  [46, 53, 5, 100, 1, 0], // volcanic steam turned to rain
  [55, 62, 5, 100, 1, 0], // asteroids and comets bringing it
  [64, 71, 5, 60, 0.85, 0], // a little heavy water: the fingerprint
  [91, 98, 5, 105, 0.72, 0], // the comet unlike the sea, some meteorites like it (moved down: the photo clear of the captions)
  [100, 107, 5, 60, 0.85, 0], // two roads into the sea, still argued
]
const DIP = 0.25; // seconds of black at each end of a part
// The names over the stage, as src/main.js OCEAN_WORDS gives them.
const WORDS = {
  ko: { sea70: '지구 겉면의 70%가 바다', earthPhoto: '지구 · NASA 블루 마블', magma: '46억 년 전 · 녹은 바위의 지구', theia: '테이아와의 충돌', noSea: '바다가 있을 수 없음', where: '물은 어디에서 왔을까?', inRocks: '첫째 생각: 바위 속의 물', water: '물', hydrogen: '물을 만드는 재료', steam: '화산의 김이 비가 되어', fromSpace: '둘째 생각: 소행성과 혜성이 날라 옴', whileGrowing: '지구가 자라는 동안이나 그 뒤에', fingerprint: '물의 "지문"', light: '보통 물', heavy: '조금 무거운 물', share: '무거운 물의 비율', sea: '지구 바다', comet: '혜성 67P', cometNote: '2014년 로제타 · 그 뒤 다시 잰 값은 엇갈림', bennu: '소행성 베누의 돌 · 2023년 지구로', meteorite: '탄소 품은 소행성의 운석', close: '바다와 비슷함', times3: '약 3배', rocks: '지구가 모은 바위 덩어리', asteroids: '소행성 · 혜성', howMuch: '얼마씩 보탰는지는 아직 논쟁 중', zircon: '44억 년 전의 돌 알갱이', zirconNote: '물과 바위가 만난 흔적', open: '아직 다 풀리지 않은 물음' },
};

// In another language, each Korean word as the game's own translation gives it.
const SHORT_WORDS = {};
function wordsIn(lang) {
  if (lang === 'ko') return WORDS.ko;
  if (SHORT_WORDS[lang]) return SHORT_WORDS[lang];
  const table = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', `${lang}.json`), 'utf8'));
  const say = (v) => (typeof v === 'string' ? (v ? table[v] ?? v : v) : Array.isArray(v) ? v.map(say) : Object.fromEntries(Object.entries(v).map(([k, w]) => [k, say(w)])));
  return say(WORDS.ko);
}

(async () => {
  const lang = process.argv[2] || 'ko';
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'ocean');
  // Each part as long as 하린's lines over it in this language (build/promo/ocean-timing.py).
  const timing = path.join(ROOT, lang, 'ocean-timing.json');
  if (fs.existsSync(timing)) JSON.parse(fs.readFileSync(timing, 'utf8')).films.forEach((film, k) => { PARTS[k][2] = film; });
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 8 / 3 })).newPage();
    await p.goto(`${DEV}fonts/gaegu/400.css`);
    await p.evaluate(async ([dev, words, lang]) => {
      document.documentElement.innerHTML = '<body style="margin:0;width:100vw;height:100vh;background:#000;overflow:hidden"><canvas id="c" style="position:fixed;inset:0;width:100%;height:100%;background:#000"></canvas><div id="dip" style="position:fixed;inset:0;z-index:20;background:#000;opacity:0"></div></body>';
      document.documentElement.style.background = '#000';
      const m = await import(`${dev}src/render/oceanStage.js`);
      window.st = m.createOceanStage(document.getElementById('c'), { maxDpr: 3 });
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
