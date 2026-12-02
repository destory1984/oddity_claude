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
  [1, 17, 6, 60, 0.85, 0, [8.1, 10.1]], // the title: the Earth today, then molten (cut straight from one to the other: the stage's own dip to black between them skipped, 2026-12-02)
  [28, 35, 5, 60, 0.85, 0], // no sea could be there
  [37, 44, 5, 60, 0.85, 0], // water in the rocks
  [46, 53, 5, 100, 1, 0], // volcanic steam turned to rain
  [55, 62, 5, 100, 1, 0], // asteroids and comets bringing it
  [64, 71, 5, 60, 0.85, 0], // a little heavy water: the fingerprint
  [91, 98, 5, 105, 0.72, 0], // the comet unlike the sea, some meteorites like it (moved down: the photo clear of the captions)
  [100, 107, 5, 60, 0.85, 0], // two roads into the sea, still argued
]
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of black before the end card)
// The names over the stage, as src/main.js OCEAN_WORDS gives them.
const WORDS = {
  ko: { sea70: '지구 겉면의 70%가 바다', earthPhoto: '지구 · NASA 블루 마블', magma: '46억 년 전 · 녹은 바위의 지구', theia: '테이아와의 충돌', noSea: '바다가 있을 수 없음', where: '물은 어디에서 왔을까?', inRocks: '첫째 생각: 바위 속의 물', water: '물', hydrogen: '물을 만드는 재료', steam: '화산의 김이 비가 되어', fromSpace: '둘째 생각: 소행성과 혜성이 날라 옴', whileGrowing: '지구가 자라는 동안이나 그 뒤에', fingerprint: '물의 "지문"', light: '보통 물', heavy: '조금 무거운 물', share: '무거운 물의 비율', sea: '지구 바다', comet: '혜성 67P', cometNote: '2014년 로제타 · 그 뒤 다시 잰 값은 엇갈림', bennu: '소행성 베누의 돌 · 2023년 지구로', meteorite: '탄소 품은 소행성의 운석', close: '바다와 비슷함', times3: '약 3배', rocks: '지구가 모은 바위 덩어리', asteroids: '소행성 · 혜성', howMuch: '얼마씩 보탰는지는 아직 논쟁 중', zircon: '44억 년 전의 돌 알갱이', zirconNote: '물과 바위가 만난 흔적', open: '아직 다 풀리지 않은 물음' },
};

// In another language, each Korean word as the game's own translation gives it.
// The stage's names in the other languages, the Short's own (the course is still Korean only).
const SHORT_WORDS = {
  en: {
    sea70: "70% of the surface is sea",
    earthPhoto: "The Earth · NASA Blue Marble",
    magma: "4.6 billion years ago · an Earth of molten rock",
    theia: "Collision with Theia",
    noSea: "No sea could be there",
    where: "Where did the water come from?",
    inRocks: "First idea: water in the rocks",
    water: "Water",
    hydrogen: "What makes water",
    steam: "Volcanic steam turned to rain",
    fromSpace: "Second idea: asteroids and comets brought it",
    whileGrowing: "While the Earth grew, or after",
    fingerprint: "Water's \"fingerprint\"",
    light: "Ordinary water",
    heavy: "Slightly heavy water",
    share: "Share of heavy water",
    sea: "Earth's sea",
    comet: "Comet 67P",
    cometNote: "Rosetta, 2014 · later measurements differ",
    bennu: "Rock from asteroid Bennu · to Earth in 2023",
    meteorite: "Meteorites from carbon-rich asteroids",
    close: "Close to the sea",
    times3: "About 3 times",
    rocks: "Rocky material the Earth gathered",
    asteroids: "Asteroids · comets",
    howMuch: "How much from each: still argued",
    zircon: "A grain of rock 4.4 billion years old",
    zirconNote: "Traces of water meeting rock",
    open: "A question not yet settled"
  },
  ja: {
    sea70: "表面の70%が海",
    earthPhoto: "地球 · NASA ブルーマーブル",
    magma: "46億年前 · とけた岩の地球",
    theia: "テイアとの衝突",
    noSea: "海はありえない",
    where: "水はどこから来た？",
    inRocks: "ひとつめ：岩の中の水",
    water: "水",
    hydrogen: "水のもと",
    steam: "火山の湯気が雨に",
    fromSpace: "ふたつめ：小惑星とすい星が運んだ",
    whileGrowing: "地球が育つあいだか、そのあと",
    fingerprint: "水の「指紋」",
    light: "ふつうの水",
    heavy: "少し重い水",
    share: "重い水の割合",
    sea: "地球の海",
    comet: "すい星67P",
    cometNote: "2014年 ロゼッタ · その後の値は分かれる",
    bennu: "小惑星ベンヌの石 · 2023年に地球へ",
    meteorite: "炭素の多い小惑星のいん石",
    close: "海に近い",
    times3: "約3倍",
    rocks: "地球が集めた岩のかたまり",
    asteroids: "小惑星 · すい星",
    howMuch: "どれだけ加わったかはまだ議論中",
    zircon: "44億年前の石のつぶ",
    zirconNote: "水と岩が出会ったあと",
    open: "まだ解けていない問い"
  },
  zh: {
    sea70: "地表70%是海洋",
    earthPhoto: "地球 · NASA 蓝色弹珠",
    magma: "46亿年前 · 熔岩覆盖的地球",
    theia: "与忒伊亚相撞",
    noSea: "不可能有海洋",
    where: "水是从哪里来的？",
    inRocks: "第一种：岩石里的水",
    water: "水",
    hydrogen: "构成水的材料",
    steam: "火山蒸汽化作雨",
    fromSpace: "第二种：小行星和彗星带来",
    whileGrowing: "在地球成长期间或之后",
    fingerprint: "水的\"指纹\"",
    light: "普通的水",
    heavy: "稍重的水",
    share: "重水的比例",
    sea: "地球的海洋",
    comet: "彗星67P",
    cometNote: "2014年罗塞塔号 · 之后的测量结果不一",
    bennu: "小行星贝努的岩石 · 2023年带回地球",
    meteorite: "富碳小行星的陨石",
    close: "与海洋相近",
    times3: "约3倍",
    rocks: "地球聚集的岩石物质",
    asteroids: "小行星 · 彗星",
    howMuch: "各自贡献多少仍有争论",
    zircon: "44亿年前的岩石颗粒",
    zirconNote: "水与岩石相遇的痕迹",
    open: "尚未解开的问题"
  }
};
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
      // The last frame of the part before, laid over the next part's first moments and faded out
      // (a cross-fade, not a dip to black: a black screen in the first seconds is where people left
      // the red-aurora Short, 2026-12-02). Outside the body, which is moved and scaled per part.
      const prev = document.createElement('img');
      prev.id = 'prev';
      prev.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:21;opacity:0;pointer-events:none';
      document.documentElement.append(prev);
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
    for (const [k, [from, to, film, down = 0, size = 1, left = 0, skip]] of PARTS.entries()) {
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
        // (A skipped stretch of the course is jumped over: the part a straight cut there.)
        const gap = skip ? skip[1] - skip[0] : 0;
        let T = from + ((to - from - gap) * s) / film;
        if (skip && T >= skip[0]) T += gap;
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
