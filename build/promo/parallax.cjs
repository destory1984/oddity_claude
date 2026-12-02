// Draws the Short of 줄자도 없는데, 4광년은 어떻게 쟀을까 frame by frame, as milkyBand.cjs
// does: the course 별까지의 거리는 어떻게 쟀을까's own stage (src/render/parallaxStage.js) set to each
// moment and photographed, each part as long as 하린's line over it (parallax-timing.py), a short
// dip to black between parts; frames to assets/promo/<lang>/parallax/ with times.json, so
// build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15% of the frame,
// where YouTube's own buttons and words lie over a Short (the user, 2026-11-29).
// Run: node build/promo/parallax.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// [from, to] in the course's seconds (as core/courses.js times them; the stage maps them onto
// its own by KNOTS), how long it lasts in the film (set from parallax-timing.json), how far
// (CSS pixels) the stage is moved down, how much smaller it is drawn, and how far it is moved
// left (the side view's Korea out of the buttons at the right).
const PARTS = [
  [1, 8, 6, 60, 0.85, 0, 'assets/codex/parallaxHand/gpt-hand.png'], // the title: how far is a star? Over it a painting of an arm held out, the thumb beside a bright star (GPT, 2026-12-03: the Short's promise on screen from the first frame; the course's own opening was a child seen from behind)
  [10, 17, 5, 60, 0.85, 0], // a finger held up, one eye and then the other
  [19, 26, 5, 60, 0.85, 0], // the finger jumps, more when nearer
  [46, 53, 5, 60, 0.85, 0], // the Earth half a year apart round the Sun
  [55, 62, 5, 60, 0.85, 0], // the near star shifts among the far ones
  [64, 71, 5, 60, 0.85, 0], // as small as a coin 200 m away
  [83.5, 90.5, 5, 60, 0.85, 0], // 1838, Bessel
  [101.5, 110.5, 5, 150, 0.85, 0], // Alpha Centauri: 4.37 light-years (moved down: its name clear of the captions)
]
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of black before the end card)
// The names over the stage, as src/main.js MILKY_BAND_WORDS gives them.
// The names over the stage, as src/main.js PARALLAX_WORDS gives them (years: a function, set in the page).
const WORDS = {
  ko: { far: '얼마나 멀까?', leftEye: '왼눈으로', rightEye: '오른눈으로', closer: '가까이 댈수록 크게 뜀', gap: '두 눈의 간격', jumpBy: '옮겨 보이는 정도', sun: '해', earth: '지구', now: '지금', half: '반년 뒤', across: '약 3억 km', sky: '지구에서 본 하늘', near: '가까운 별', farStars: '먼 별들', coin: '200m 밖 동전의 두께', coinNote: '알파 센타우리가 옮겨 보이는 정도', bessel: ['1838년 · 베셀', '백조자리 61번 별'], henderson: ['1839년 · 헨더슨', '알파 센타우리'], alpha: '알파 센타우리', dist: '빛으로 4.37년 · 41조 km', proxima: '프록시마 · 4.24광년', voyager: '보이저 1호의 빠르기로', yearly: '해마다 같은 길을 되풀이', gaia: '가이아 · 별 10억 개 넘게', same: '실제 밝기가 같은 촛불', dim: '멀수록 어둡게 보임', cepheid: '세페이드', lightCurve: '밝기가 오르내림', leavitt: '1912년 · 헨리에타 리빗', slow: ['천천히 오르내림', '실제로 더 밝음'], fast: ['빨리 오르내림', '실제로 더 어두움'], ruler: '눈금: 가까운 세페이드의 시차', hubble: '허블 · 1925년', andromeda: '안드로메다 · 약 250만 광년', other: '우리 은하 밖의 다른 은하' },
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
  const out = path.join(ROOT, lang, 'parallax');
  // Each part as long as 하린's lines over it in this language (build/promo/parallax-timing.py).
  const timing = path.join(ROOT, lang, 'parallax-timing.json');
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
      const still = document.createElement('img');
      still.id = 'still';
      still.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:19;opacity:0;pointer-events:none;object-fit:cover';
      document.documentElement.append(still);
      document.documentElement.style.background = '#000';
      const m = await import(`${dev}src/render/parallaxStage.js`);
      window.st = m.createParallaxStage(document.getElementById('c'), { maxDpr: 3 });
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
    for (const [k, [from, to, film, down = 0, size = 1, left = 0, picture]] of PARTS.entries()) {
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
      // A painting laid over the whole frame for this part, drawn slowly nearer.
      const still = picture ? `data:image/png;base64,${fs.readFileSync(path.join(__dirname, '..', '..', picture)).toString('base64')}` : '';
      await p.evaluate(async (src) => {
        const im = document.getElementById('still');
        im.style.opacity = src ? '1' : '0';
        if (src) { im.src = src; await im.decode(); }
      }, still);
      const peek = Math.floor(frames / 2);
      for (let f = process.env.PEEK ? peek : 0; f < (process.env.PEEK ? peek + 1 : frames); f++) {
        const s = f / FPS;
        const T = from + ((to - from) * s) / film;
        // Black only at the very end, into the end card; between parts the frame before fades out.
        const dark = last ? Math.max(0, 1 - (film - s - 1 / FPS) / DIP) : 0;
        const fade = prev ? Math.max(0, 1 - s / (2 * DIP)) : 0;
        await p.evaluate(([T, dark, fade, T_s, T_film]) => {
          window.st.update(T, window.W);
          document.getElementById('dip').style.opacity = String(dark);
          document.getElementById('prev').style.opacity = String(fade);
          document.getElementById('still').style.transform = `scale(${1 + (0.06 * T_s) / T_film})`;
        }, [T, dark, fade, s, film]);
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
