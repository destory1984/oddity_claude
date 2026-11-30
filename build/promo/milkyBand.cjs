// Draws the Short of 은하수는 우리 은하인데, 왜 한쪽에만 보일까 frame by frame, as milkyBand.cjs
// does: the course 은하수는 왜 띠로 보일까's own stage (src/render/milkyBandStage.js) set to each
// moment and photographed, each part as long as 하린's line over it (milkyBand-timing.py), a short
// dip to black between parts; frames to assets/promo/<lang>/milkyBand/ with times.json, so
// build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15% of the frame,
// where YouTube's own buttons and words lie over a Short (the user, 2026-11-29).
// Run: node build/promo/milkyBand.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// [from, to] in the course's seconds (as core/courses.js times them; the stage maps them onto
// its own by KNOTS), how long it lasts in the film (set from milkyBand-timing.json), how far
// (CSS pixels) the stage is moved down, how much smaller it is drawn, and how far it is moved
// left (the side view's Korea out of the buttons at the right).
const PARTS = [
  [1.5, 8.5, 6, 100, 1, 0], // the title; the summer Milky Way over a field (moved down: its names clear of the captions)
  [36.5, 44.5, 5, 60, 0.85, 0], // the galaxy edge on: flat like a pancake
  [91.5, 98.5, 5, 60, 0.85, 0], // from above: the Sun inside it, away from the middle
  [54.5, 58.5, 5, 60, 0.85, 0], // in the pancake: along it, the stars pile up
  [58.5, 62.5, 5, 60, 0.85, 0], // in the pancake: up and down, few stars
  [73, 80.5, 5, 60, 0.85, 0], // half the band under the ground
  [100, 107.5, 5, 100, 1, 0], // summer: towards the denser middle, wide and bright
  [109, 116.5, 5, 100, 1, 0], // winter: towards the edge, fainter
]
const DIP = 0.25; // seconds of black at each end of a part
// The names over the stage, as src/main.js MILKY_BAND_WORDS gives them.
const WORDS = {
  ko: { ours: '우리 은하', manyStars: '하나하나 보이지 않는 수많은 별의 빛', all: '왜 사방에 고르게 보이지 않을까?', alsoOurs: '띠 바깥의 별들도 대부분 우리 은하', across: '지름 약 10만 광년', flat: '별이 많이 모인 납작한 원반', you: '우리', along: '옆으로: 별이 겹겹이', up: '위아래: 별이 적다', ring: '하늘을 한 바퀴 두른 띠', seen: '보이는 하늘', ground: '땅 아래: 지구 반대편 하늘', arch: '지평선에서 지평선으로', sun: '태양', centre: '은하 중심', far: '2만 6천 광년', toCentre: '중심 쪽: 별이 빽빽', toEdge: '가장자리 쪽: 별이 드묾', summer: '여름밤 · 궁수자리 쪽', winter: '겨울밤 · 오리온 쪽', thicker: '넓고 밝음', thinner: '더 희미함', dust: '먼지가 별빛을 가림', edgeOn: '원반을 따라 바라본 모습', drawn: '관측으로 짐작해 그린 모습', noPhoto: '밖에서 찍은 사진: 아직 없음' },
};

// In another language, each Korean word as the game's own translation gives it.
// The two names the Short words its own way (its simpler script, 2026-11-30): not in the game's tables.
const SHORT_WORDS = {
  en: { along: 'Along it: stars pile up', up: 'Up and down: few stars' },
  ja: { along: '横：星が重なる', up: '上下：星が少ない' },
  zh: { along: '顺着看：星星层层叠叠', up: '上下：星星很少' },
};
function wordsIn(lang) {
  if (lang === 'ko') return WORDS.ko;
  return { ...wordsInGame(lang), ...SHORT_WORDS[lang] };
}
function wordsInGame(lang) {
  const table = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', `${lang}.json`), 'utf8'));
  const say = (v) => (typeof v === 'string' ? (v ? table[v] ?? v : v) : Array.isArray(v) ? v.map(say) : Object.fromEntries(Object.entries(v).map(([k, w]) => [k, say(w)])));
  return say(WORDS.ko);
}

(async () => {
  const lang = process.argv[2] || 'ko';
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'milkyBand');
  // Each part as long as 하린's lines over it in this language (build/promo/milkyBand-timing.py).
  const timing = path.join(ROOT, lang, 'milkyBand-timing.json');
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
      const m = await import(`${dev}src/render/milkyBandStage.js`);
      window.st = m.createMilkyBandStage(document.getElementById('c'), { maxDpr: 3 });
      // (Drawn at the screen's own pixels, not the page's: maxDpr above.)
      // (No transitions: each frame is a moment of its own.)
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
      window.W = words;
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
