// Draws the Short of 우주는 커지는데, 무엇 속으로 커질까? frame by frame, as liftoff.cjs does: the
// course 우주는 무엇 속으로 팽창하는 걸까's own stage (src/render/expansionStage.js) set to each moment
// and photographed, each part as long as 하린's line over it (expansion-timing.py), a short dip to
// black between parts; frames to assets/promo/<lang>/expansion/ with times.json, so
// build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15% of the frame,
// where YouTube's own buttons and words lie over a Short (the user, 2026-11-29).
// Run: node build/promo/expansion.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// [from, to] in the course's seconds (as core/courses.js times them; the stage maps them onto
// its own by KNOTS), how long it lasts in the film (set from expansion-timing.json), how far
// (CSS pixels) the stage is moved down, how much smaller it is drawn, and how far it is moved
// left (the side view's Korea out of the buttons at the right).
const PARTS = [
  [1, 8, 6, 100, 1, 0], // the title over the Hubble Ultra Deep Field
  [28, 35, 5, 60, 0.85, 0], // the balloon with its dots, blown up
  [37, 44, 5, 60, 0.85, 0], // the sheet stretches, the dots stay
  [55, 62, 5, 60, 0.85, 0], // from any dot the same: no centre
  [64, 71, 5, 100, 1, 0], // the skin as a two-dimensional world
  [82, 89, 5, 60, 0.85, 0], // the outside: a direction that world does not have
  [128, 135, 5, 100, 1, 0], // our universe too: the deep field again
  [100, 107, 5, 60, 0.85, 0], // a galaxy's stars stay together
]
const DIP = 0.25; // seconds of black at each end of a part
// The names over the stage, as src/main.js EXPANSION_WORDS gives them.
const WORDS = {
  ko: { growing: '우주가 커진다면, 무엇 속으로?', deepfield: '허블 울트라 딥 필드 · 은하 약 1만 개', hubble: '1929년 · 허블', farther: '멀수록 더 빨리 멀어짐', empty: '빈 곳?', notThis: '이렇게 퍼지는 것이 아닙니다', blowUp: '풍선을 불면', dotsStay: '점은 제자리, 사이의 고무가 늘어남', fartherFaster: '멀수록 더 빨리 멀어짐', anyDot: '어느 점에서 보아도 같음', noCentre: '중심이 없음', flat: '2차원 세상: 앞뒤와 좌우만', noEdge: '끝도 가장자리도 없음', back: '계속 가면 제자리로', notThere: '안과 밖: 그 세상에 없는 방향', skin: '겉면만이 세상', galaxy: '은하', oneGalaxy: '점 하나 = 은하 하나', coin: '동전은 커지지 않음', starsStay: '은하 안의 별들 사이도 그대로', inGalaxy: '은하 안의 별들', gravityHolds: '중력이 붙잡아 떨어지지 않음', solarBody: '태양계도, 우리 몸도 그대로', milkyWay: '우리 은하', andromeda: '안드로메다 은하', closer: '오히려 다가오는 중', andromedaFar: '약 250만 광년', us: '우리', seen: '볼 수 있는 우주', across: '지름 약 930억 광년', unknown: '그 너머: 아직 아무도 모름', nothing: '무엇 속으로도 아니다' },
};

// In another language, each Korean word as the game's own translation gives it.
// The stage's names in the other languages, the Short's own (the course is still Korean only).
const SHORT_WORDS = {
  en: {
    growing: "If the universe grows, into what?",
    deepfield: "Hubble Ultra Deep Field · about 10,000 galaxies",
    hubble: "1929 · Hubble",
    farther: "The farther, the faster away",
    empty: "Empty space?",
    notThis: "Not like this",
    blowUp: "Blow it up",
    dotsStay: "The dots stay; the rubber between them stretches",
    fartherFaster: "The farther, the faster away",
    anyDot: "The same from any dot",
    noCentre: "No centre",
    flat: "2D world: forward, back, left, right",
    noEdge: "No end, no edge",
    back: "Go on, and you come back",
    notThere: "Inside and outside: no such direction there",
    skin: "The skin is the whole world",
    galaxy: "Galaxy",
    oneGalaxy: "One dot = one galaxy",
    coin: "The coin does not grow",
    starsStay: "Nor do the stars inside a galaxy",
    inGalaxy: "Stars in a galaxy",
    gravityHolds: "Held together by gravity",
    solarBody: "The Solar System stays too",
    milkyWay: "Milky Way",
    andromeda: "Andromeda Galaxy",
    closer: "Coming closer",
    andromedaFar: "About 2.5 million light-years",
    us: "Us",
    seen: "The universe we can see",
    across: "About 93 billion light-years across",
    unknown: "Beyond: nobody knows yet",
    nothing: "Into nothing"
  },
  ja: {
    growing: "宇宙が広がるなら、何の中へ？",
    deepfield: "ハッブル・ウルトラ・ディープ・フィールド · 銀河約1万個",
    hubble: "1929年 · ハッブル",
    farther: "遠いほど速く遠ざかる",
    empty: "何もない空間？",
    notThis: "こう広がるのではありません",
    blowUp: "風船をふくらませると",
    dotsStay: "点はそのまま、あいだのゴムがのびる",
    fartherFaster: "遠いほど速く遠ざかる",
    anyDot: "どの点から見ても同じ",
    noCentre: "中心はない",
    flat: "2次元の世界：前後と左右だけ",
    noEdge: "端も縁もない",
    back: "進み続けるともとの場所へ",
    notThere: "中と外：その世界にない方向",
    skin: "表面だけが世界",
    galaxy: "銀河",
    oneGalaxy: "点ひとつ＝銀河ひとつ",
    coin: "コインは大きくならない",
    starsStay: "銀河の中の星のあいだもそのまま",
    inGalaxy: "銀河の中の星",
    gravityHolds: "重力でつながって離れない",
    solarBody: "太陽系もそのまま",
    milkyWay: "天の川銀河",
    andromeda: "アンドロメダ銀河",
    closer: "むしろ近づいている",
    andromedaFar: "約250万光年",
    us: "わたしたち",
    seen: "見える宇宙",
    across: "直径約930億光年",
    unknown: "その先：まだだれも知らない",
    nothing: "何の中へでもない"
  },
  zh: {
    growing: "宇宙在膨胀，往什么里面？",
    deepfield: "哈勃超深场 · 约1万个星系",
    hubble: "1929年 · 哈勃",
    farther: "越远，远离得越快",
    empty: "空地？",
    notThis: "不是这样散开的",
    blowUp: "吹大气球",
    dotsStay: "点没有动，是中间的橡皮被拉长",
    fartherFaster: "越远，远离得越快",
    anyDot: "从哪个点看都一样",
    noCentre: "没有中心",
    flat: "二维世界：只有前后左右",
    noEdge: "没有尽头，也没有边",
    back: "一直走会回到原地",
    notThere: "里面和外面：那个世界没有的方向",
    skin: "表面就是整个世界",
    galaxy: "星系",
    oneGalaxy: "一个点＝一个星系",
    coin: "硬币不会变大",
    starsStay: "星系里恒星之间也不变",
    inGalaxy: "星系里的恒星",
    gravityHolds: "被引力牵住，不会分开",
    solarBody: "太阳系也不变",
    milkyWay: "银河系",
    andromeda: "仙女座星系",
    closer: "反而在靠近",
    andromedaFar: "约250万光年",
    us: "我们",
    seen: "看得见的宇宙",
    across: "直径约930亿光年",
    unknown: "再往外：还没人知道",
    nothing: "不往任何东西里面"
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
  const out = path.join(ROOT, lang, 'expansion');
  // Each part as long as 하린's lines over it in this language (build/promo/expansion-timing.py).
  const timing = path.join(ROOT, lang, 'expansion-timing.json');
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
      const m = await import(`${dev}src/render/expansionStage.js`);
      window.st = m.createExpansionStage(document.getElementById('c'), { maxDpr: 3 });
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
