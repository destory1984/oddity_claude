// Draws the Short of 우리 은하는 블랙홀을 돌까 frame by frame, as orbits.cjs does for 태양계는
// 어떻게 도는가: that course's own stage (src/render/orbitStage.js) set to each moment and
// photographed, each part as long as 하린's line over it (galaxyHold-timing.py); a short dip to
// black between parts, none between parts that follow on in the course (the stretch where it
// asks whether the Sun goes round the black hole, ORBITS.hold). Frames go to
// assets/promo/<lang>/galaxyHold/ with times.json, so build/promo/tour.py cuts the film.
// Everything is kept out of the bottom 30% and the right 15% of the frame, where YouTube's own
// buttons and words lie over a Short (the user, 2026-11-29).
// Run: node build/promo/galaxyHold.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// [from, to] in the course's seconds, how long it lasts in the film, and how far (CSS
// pixels) the stage is moved down, so what it shows is not under the captions at the top,
// and how much smaller it is drawn (the Earth's year is wider than a phone held upright:
// the user, 2026-11-25, of its sides: "이쪽이 잘리네").
// [from, to] in the course's seconds, how long it lasts in the film (set from
// galaxyHold-timing.json), how far (CSS pixels) the stage is moved down, and how much smaller
// it is drawn (the galaxy clear of the captions at the top and the buttons at the bottom).
const PARTS = [
  [304.5, 318, 6, 70, 0.8], // the title; down into the galaxy's middle, the black hole
  [425, 437, 5, 70, 0.8], // drawing back to the whole galaxy, the Sun's lap drawn
  [343, 351, 5, 70, 0.8], // does the Sun go round it? a dashed line to it
  [351, 358, 5, 70, 0.8], // all spread through the galaxy lit gold
  [358, 366, 5, 70, 0.8], // the pull as 25,000 dots, the black hole's share one
  [366, 373, 5, 70, 0.8], // the black hole gone, the Sun going on
  [373, 379.6, 5, 70, 0.8], // the dark matter round it all
  [450, 462, 5, 70, 0.8], // the Sun coming round to where it was when dinosaurs were young
]
const DIP = 0.25; // seconds of black at each end of a part
// The names over the stage, as src/main.js ORBIT_WORDS gives them.
const WORDS = {
  ko: { heldIn: '은하의 모든 별 · 기체 · 암흑물질', dots: ['태양을 당기는 힘 = 점 25,000개', '블랙홀의 몫 = 점 1개'], noHole: '블랙홀이 없다면', same: '그래도 계속 돈다', darkMatter: '암흑물질', sun: '태양', earth: '지구', moon: '달', ghost: '스스로 돌지 않는다면', here: '태양계', sgr: ['궁수자리 A*', '질량은 태양의 400만 배 · 2만 6천 광년'], mercury: '수성', venus: '금성', mars: '화성', jupiter: '목성', saturn: '토성', uranus: '천왕성', neptune: '해왕성', firstDino: '첫 공룡', dinoGone: '공룡이 사라짐', hood: { sun: ['태양계', ''], alpha: ['알파 센타우리', '4.4광년 · 해가 셋'], trappist: ['트라피스트-1', '40광년 · 지구만 한 행성 일곱'], kepler16: ['케플러-16', '245광년 · 해가 둘인 행성'], kepler452: ['케플러-452', '1,800광년 · 지구의 사촌'] } },
};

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
  const out = path.join(ROOT, lang, 'galaxyHold');
  // Each part as long as 하린's line over it in this language (build/promo/galaxyHold-timing.py).
  const timing = path.join(ROOT, lang, 'galaxyHold-timing.json');
  if (fs.existsSync(timing)) JSON.parse(fs.readFileSync(timing, 'utf8')).films.forEach((film, k) => { PARTS[k][2] = film; });
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 8 / 3 })).newPage();
    await p.goto(`${DEV}fonts/gaegu/400.css`);
    await p.evaluate(async ([dev, words, lang]) => {
      document.documentElement.innerHTML = '<body style="margin:0;width:100vw;height:100vh;background:#000;overflow:hidden"><canvas id="c" style="position:fixed;inset:0;width:100%;height:100%;background:#000"></canvas><div id="dip" style="position:fixed;inset:0;z-index:20;background:#000;opacity:0"></div></body>';
      const B = await import(`${dev}src/render/babylon.js`);
      const m = await import(`${dev}src/render/orbitStage.js`);
      window.st = m.createOrbitStage(document.getElementById('c'));
      // (Drawn at the screen's own pixels, not the page's: the stage places its names by
      // the ratio of the two.)
      const engine = (B.EngineStore ?? B.Engine).Instances.at(-1);
      engine.setHardwareScalingLevel(1 / devicePixelRatio);
      window.st.resize();
      // (No transitions: each frame is a moment of its own.)
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
      // How long ago, as src/main.js yearsAgo writes it.
      const ago = (my) => {
        if (my <= 0) return { ko: '오늘', en: 'Today', ja: '今日', zh: '今天' }[lang];
        if (lang === 'en') return `${my} million years ago`;
        const [eok, man, back, gap] = { ko: ['억', '만', ' 년 전', ' '], ja: ['億', '万', '年前', ''], zh: ['亿', '万', '年前', ''] }[lang];
        const big = Math.floor(my / 100), rest = (my % 100) * 100;
        return (big ? `${big}${eok}` : '') + (big && rest ? gap : '') + (rest ? `${rest}${man}` : '') + back;
      };
      window.W = { ...words, ago };
    }, [DEV, wordsIn(lang), lang]);
    // The pictures and shaders first.
    await p.evaluate(() => { for (let i = 0; i < 5; i++) window.st.update(20 + i * 0.03, window.W); });
    await p.waitForTimeout(4000);
    const times = [];
    let n = 0;
    for (const [k, [from, to, film, down = 0, size = 1]] of PARTS.entries()) {
      // (No dip where the part goes on from the one before, or into the one after, in the course.)
      const joinedIn = k > 0 && Math.abs(PARTS[k - 1][1] - from) < 0.01;
      const joinedOut = k + 1 < PARTS.length && Math.abs(PARTS[k + 1][0] - to) < 0.01;
      const frames = Math.round(film * FPS);
      if (only.length && !only.includes(k + 1)) {
        for (let f = 0; f < frames; f++) times.push(n++ / FPS);
        continue;
      }
      // (Smaller: the stage drawn on a page wider by 1 / size, then that page made smaller,
      // so what lay beyond the screen's sides comes in.)
      await p.evaluate(([down, size]) => {
        const b = document.body.style;
        // (Wider only: the camera keeps its height of view, so a taller page would just be
        // the same picture larger. Set in the middle of the screen's height.)
        b.width = `${100 / size}vw`;
        b.height = '100vh';
        b.transformOrigin = '0 0';
        b.transform = `translateY(${down + ((1 - size) * innerHeight) / 2}px) scale(${size})`;
        window.st.resize();
      }, [down, size]);
      // (A few steps into the part before the first frame, so that what it keeps is set.)
      await p.evaluate((T) => { for (let i = 3; i > 0; i--) window.st.update(T - i * 0.03, window.W); }, from);
      const peek = Math.floor(frames / 2);
      for (let f = process.env.PEEK ? peek : 0; f < (process.env.PEEK ? peek + 1 : frames); f++) {
        const s = f / FPS;
        const T = from + ((to - from) * s) / film;
        const dark = Math.max(0, 1 - Math.min(joinedIn ? Infinity : s, joinedOut ? Infinity : film - s - 1 / FPS) / DIP);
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
