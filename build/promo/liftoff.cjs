// Draws the Short of 지구를 떠날 땐 110m, 달을 떠날 땐 3m: 어떻게? frame by frame, as parallax.cjs
// does: the course 달을 떠날 땐 왜 작은 로켓이면 될까's own stage (src/render/liftoffStage.js) set
// to each moment and photographed, each part as long as 하린's line over it (liftoff-timing.py), a
// short dip to black between parts; frames to assets/promo/<lang>/liftoff/ with times.json, so
// build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15% of the frame,
// where YouTube's own buttons and words lie over a Short (the user, 2026-11-29).
// Run: node build/promo/liftoff.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only. (the dev server running)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
// [from, to] in the course's seconds (as core/courses.js times them; the stage maps them onto
// its own by KNOTS), how long it lasts in the film (set from liftoff-timing.json), how far
// (CSS pixels) the stage is moved down, how much smaller it is drawn, and how far it is moved
// left (the side view's Korea out of the buttons at the right).
const PARTS = [
  [1, 17, 6, 150, 0.85, 0], // the title: Saturn V on its pad, then Eagle on the Moon (moved down: Eagle clear of the captions)
  [28, 35, 5, 60, 0.85, 0], // the Earth and the Moon: a sixth of the pull
  [37, 44, 5, 60, 0.85, 0], // 7.8 km/s against 1.7
  [64, 71, 5, 60, 0.85, 0], // fuel to lift fuel: it snowballs
  [73, 80, 5, 60, 0.85, 0], // Saturn V, most of it fuel
  [91, 98, 5, 60, 0.85, 0], // no air: Eagle's top half tips over and flies sideways
  [100, 107, 5, 60, 0.85, 0], // up only to Columbia: two people and the rocks
  [118.5, 128.5, 5, 60, 0.85, 0], // 2,900 t against 5 t
]
const DIP = 0.25; // seconds of black at each end of a part
// The names over the stage, as src/main.js LIFTOFF_WORDS gives them.
const WORDS = {
  ko: { saturn: '새턴 5호', saturnSize: '높이 110m · 약 2,900톤', eagle: '이글의 윗부분', eagleSize: '높이 약 3.8m · 약 5톤', zoom: '크게 본 모습', why: '600배 가벼운데 어떻게?', earth: '지구', moon: '달', pull: '당기는 힘', sixth: '지구의 6분의 1', orbitEarth: '지구 궤도: 초속 약 7.8km', orbitMoon: '달 궤도: 초속 약 1.7km', loss: '공기와 중력에 잃는 몫', over9: '초속 9km 넘게', payload: '짐', fuel: '연료', fuelForFuel: '연료를 들어 올릴 연료', moonNeeds: '달에서 떠날 때', earthNeeds: '지구에서 떠날 때', share: '무게의 약 90%가 연료', stage1: '1단', stage2: '2단', stage3: '3단', crew: '세 사람이 탄 곳', noAir: '공기가 없음', smooth: '공기를 가르는 매끈한 몸', boxy: '각진 몸 그대로', path: '잠깐 오른 뒤 옆으로', columbia: '컬럼비아', load: '두 사람 + 월석 약 22kg', meet: '달 궤도에서 만남', brake: '공기가 브레이크', homeEngine: '돌아오는 엔진: 컬럼비아의 기계선', tons: '2,900톤', fiveTons: '5톤' },
};

// In another language, each Korean word as the game's own translation gives it.
// The stage's names in the other languages, the Short's own (the course is still Korean only).
const SHORT_WORDS = {
  en: {
    saturn: "Saturn V",
    saturnSize: "110 m tall · about 2,900 t",
    eagle: "Eagle's top half",
    eagleSize: "about 3.8 m tall · about 5 t",
    zoom: "Seen larger",
    why: "600 times lighter: how?",
    earth: "Earth",
    moon: "Moon",
    pull: "Pull",
    sixth: "A sixth of the Earth’s",
    orbitEarth: "Earth orbit: about 7.8 km/s",
    orbitMoon: "Moon orbit: about 1.7 km/s",
    loss: "Lost to air and gravity",
    over9: "Over 9 km/s",
    payload: "Load",
    fuel: "Fuel",
    fuelForFuel: "Fuel to lift the fuel",
    moonNeeds: "Leaving the Moon",
    earthNeeds: "Leaving the Earth",
    share: "About 90% of its weight: fuel",
    stage1: "Stage 1",
    stage2: "Stage 2",
    stage3: "Stage 3",
    crew: "Where the three rode",
    noAir: "No air",
    smooth: "Smooth, to cut the air",
    boxy: "Boxy as it is",
    path: "A short climb, then sideways",
    columbia: "Columbia",
    load: "Two people + about 22 kg of rocks",
    meet: "Meeting in Moon orbit",
    brake: "The air as the brake",
    homeEngine: "Engine home: Columbia's",
    tons: "2,900 t",
    fiveTons: "5 t"
  },
  ja: {
    saturn: "サターンV",
    saturnSize: "高さ110m · 約2900トン",
    eagle: "イーグルの上半分",
    eagleSize: "高さ約3.8m · 約5トン",
    zoom: "大きくした姿",
    why: "600分の1の重さで、どうやって？",
    earth: "地球",
    moon: "月",
    pull: "引く力",
    sixth: "地球の6分の1",
    orbitEarth: "地球の軌道：秒速約7.8km",
    orbitMoon: "月の軌道：秒速約1.7km",
    loss: "空気と重力で失う分",
    over9: "秒速9km以上",
    payload: "荷物",
    fuel: "燃料",
    fuelForFuel: "燃料を持ち上げる燃料",
    moonNeeds: "月から離れるとき",
    earthNeeds: "地球から離れるとき",
    share: "重さの約90%が燃料",
    stage1: "1段目",
    stage2: "2段目",
    stage3: "3段目",
    crew: "三人が乗った所",
    noAir: "空気がない",
    smooth: "空気を切るなめらかな体",
    boxy: "角ばった体のまま",
    path: "少し昇って横へ",
    columbia: "コロンビア",
    load: "二人 + 月の石 約22kg",
    meet: "月の軌道で合流",
    brake: "空気がブレーキ",
    homeEngine: "帰りのエンジン：コロンビア",
    tons: "2900トン",
    fiveTons: "5トン"
  },
  zh: {
    saturn: "土星五号",
    saturnSize: "高110米 · 约2900吨",
    eagle: "鹰号的上半部分",
    eagleSize: "高约3.8米 · 约5吨",
    zoom: "放大来看",
    why: "轻了600倍，怎么做到？",
    earth: "地球",
    moon: "月球",
    pull: "引力",
    sixth: "地球的六分之一",
    orbitEarth: "地球轨道：每秒约7.8公里",
    orbitMoon: "月球轨道：每秒约1.7公里",
    loss: "被空气和重力消耗的部分",
    over9: "每秒9公里以上",
    payload: "货物",
    fuel: "燃料",
    fuelForFuel: "举起燃料的燃料",
    moonNeeds: "离开月球时",
    earthNeeds: "离开地球时",
    share: "重量的约90%是燃料",
    stage1: "第一级",
    stage2: "第二级",
    stage3: "第三级",
    crew: "三人乘坐的舱",
    noAir: "没有空气",
    smooth: "劈开空气的光滑外形",
    boxy: "保持棱角的外形",
    path: "升一小段后横着飞",
    columbia: "哥伦比亚号",
    load: "两个人 + 约22公斤月岩",
    meet: "在月球轨道会合",
    brake: "空气当刹车",
    homeEngine: "回程的发动机：哥伦比亚号",
    tons: "2900吨",
    fiveTons: "5吨"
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
  const out = path.join(ROOT, lang, 'liftoff');
  // Each part as long as 하린's lines over it in this language (build/promo/liftoff-timing.py).
  const timing = path.join(ROOT, lang, 'liftoff-timing.json');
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
      const m = await import(`${dev}src/render/liftoffStage.js`);
      window.st = m.createLiftoffStage(document.getElementById('c'), { maxDpr: 3 });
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
