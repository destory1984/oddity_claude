// Plays a flat-stage course through, every second, in one language and size: reports names
// outside the screen, names over the caption box, names under the corner clock, names over each
// other; photographs every 6 s with the clock's corner drawn as a dashed box.
// The caption box copies the game's (#cabinCaption in main.js, 76vh in flat stages): keep the two
// in step. The clock's corner is #gazeClock (style.css) with the logo above it and the sleep line
// under it; its labels kept landing under the clock (the user, 2026-12-02: "맨날 겹치는데").
// node sweep.cjs <course id> <stage module> <create fn> <lang> <W>x<H>
const path = require('path');
const fs = require('fs');
const { chromium, executablePath } = require('C:/_c/space-oddity/build/promo/env.cjs');
const [id, mod, fn, lang, size] = process.argv.slice(2);
// SHOTS="16,52": photograph at these seconds in place of every 6 s.
const SHOTS = process.env.SHOTS ? process.env.SHOTS.split(",").map(Number) : null;
const [VW, VH] = size.split('x').map(Number);
const DEV = 'http://localhost:4417/oddity_claude/';
const OUT = `C:/_c/space-oddity/assets/playtest/sweep/${id}-${lang}-${size}`;
fs.mkdirSync(OUT, { recursive: true });
const OLD_KO = { solarWind: '태양풍', sun: '태양', earth: '지구', field: '자기장', oval: '오로라 고리', km: 'km', oxygen: '산소', nitrogen: '질소', green: '초록', red: '빨강', violet: '보라 · 분홍', knocked: '부딪혀 빛을 잃음', waiting: '빛을 내기까지 기다리는 중', korea: '한국', north: '북쪽', horizon: '지평선', seen: '높은 곳이 먼저 보임', jupiter: '목성', jupiterNote: '자외선 사진에 색을 입힘', mars: '화성', marsNote: '하늘 전체가 엷은 초록',
  japan: '일본', china: '중국', vietnam: '베트남', india: '인도', aztec: '아즈텍 (멕시코)', europe: '유럽', maori: '마오리 (뉴질랜드)', hawaii: '하와이', south: '남반구에서 본 달', seas: '달의 바다' };
// The stage's own Korean names (its `const WORDS = { ... };`), else the old table above.
const KO = (() => {
  const m = fs.readFileSync(`C:/_c/space-oddity/src/render/${mod}`, 'utf8').match(/const WORDS = \{([\s\S]*?)\n  \};/);
  return m ? Object.fromEntries([...m[1].matchAll(/(\w+): '([^']*)'/g)].map((x) => [x[1], x[2]])) : OLD_KO;
})();
// The clock's corner in CSS px (style.css #gazeClock: top 12 + 92 * 146 / 609 + 6, a time line of
// 1.2 x clamp(48px, 14vw, 76px) and a 13 px sleep line (the date hidden on a stage), drifting 3 px; the time about
// 3.2 clock sizes wide).
const CLOCK_SIZE = Math.min(76, Math.max(48, VW * 0.14));
const CLOCK = { right: 12 + 3 + CLOCK_SIZE * 3.2, bottom: 12 + 92 * 146 / 609 + 6 + CLOCK_SIZE * 1.2 + 2 + 13 * 1.2 + 3 };
const dict = lang === 'ko' ? {} : JSON.parse(fs.readFileSync(`C:/_c/space-oddity/src/i18n/${lang}.json`, 'utf8'));
const tr = (k) => (lang === 'ko' ? k : dict[k] ?? k);
const words = Object.fromEntries(Object.entries(KO).map(([k, v]) => [k, k === 'km' ? 'km' : tr(v)]));
if (id === 'moonFigures') { words.north = tr('북유럽'); }
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const report = [];
  try {
    const p = await (await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2 })).newPage();
    p.on('pageerror', (e) => report.push('pageerror ' + String(e.message).slice(0, 200)));
    await p.goto(`${DEV}fonts/gaegu/400.css`);
    await p.evaluate(async ([dev, mod, fn, id]) => {
      document.documentElement.innerHTML = '<body style="margin:0;width:100vw;height:100vh;background:#000;overflow:hidden"><canvas id="c" style="position:fixed;inset:0;width:100%;height:100%;background:#000"></canvas><div id="cap" style="position:fixed;left:50%;top:76vh;z-index:9;width:min(84vw,440px);transform:translateX(-50%);padding:8px 12px;border-radius:10px;background:rgba(4,8,18,.55);color:#f3efe4;font:500 16px/1.45 system-ui,sans-serif;text-align:center;text-shadow:0 1px 2px #000;word-break:keep-all;box-sizing:content-box"></div><div id="clockZone" style="position:fixed;left:0;top:0;z-index:10;border:1px dashed rgba(255,120,120,.7);box-sizing:border-box;pointer-events:none"></div></body>';
      const m = await import(`${dev}src/render/${mod}`);
      const c = await import(`${dev}src/core/courses.js`);
      window.course = c.COURSES.find((x) => x.id === id);
      window.st = m[fn](document.getElementById('c'));
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
    }, [DEV, mod, fn, id]);
    // Japanese and Chinese break between any two characters in the game (style.css, html[lang="ja"] *).
    if (lang === 'ja' || lang === 'zh') await p.evaluate(() => Object.assign(document.getElementById('cap').style, { wordBreak: 'normal', lineBreak: 'strict', overflowWrap: 'anywhere' }));
    const caps = (await p.evaluate(() => window.course.rail.captions.map((x) => [x.at, x.text]))).map(([a, t]) => [a, tr(t)]);
    const lap = await p.evaluate(() => window.course.lapS);
    for (let i = 0; i < 30; i++) { await p.evaluate(([T, w]) => window.st.update(T, w), [20, words]); await p.waitForTimeout(80); }
    for (let T = 0.5; T < lap; T += 1) {
      const cap = [...caps].reverse().find(([a]) => a <= T)?.[1] ?? '';
      const found = await p.evaluate(([T, w, cap, clock]) => {
        Object.assign(document.getElementById('clockZone').style, { width: `${clock.right}px`, height: `${clock.bottom}px` });
        window.st.update(T, w);
        const box = document.getElementById('cap');
        box.textContent = cap;
        const cb = box.getBoundingClientRect();
        const els = [...document.querySelectorAll('body > div:not(#cap):not(#clockZone) div')].filter((e) => !e.querySelector('div') && getComputedStyle(e).opacity !== '0' && e.textContent.trim());
        const out = [];
        const rs = els.map((e) => [e.textContent, e.getBoundingClientRect()]);
        for (const [t, r] of rs) {
          if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) out.push(`off-screen: ${t}`);
          if (r.top < clock.bottom && r.left < clock.right) out.push(`under the clock: ${t}`);
          if (cap && r.bottom > cb.top && r.top < cb.bottom && r.right > cb.left && r.left < cb.right) out.push(`under caption: ${t}`);
        }
        for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
          const [a, ra] = rs[i], [b, rb] = rs[j];
          if (ra.right > rb.left + 2 && ra.left < rb.right - 2 && ra.bottom > rb.top + 2 && ra.top < rb.bottom - 2) out.push(`overlap: ${a} / ${b}`);
        }
        if (cb.bottom > innerHeight) out.push('caption off the bottom');
        return out;
      }, [T, words, cap, CLOCK]);
      for (const f of found) report.push(`${T.toFixed(1)}s ${f}`);
      if (SHOTS ? SHOTS.includes(Math.round(T - 0.5)) : Math.round(T - 0.5) % 6 === 0) await p.screenshot({ path: `${OUT}/t${String(Math.round(T)).padStart(3, '0')}.png` });
    }
  } finally { await browser.close(); }
  // Same problem in a row of seconds → one line with its span.
  const merged = [];
  for (const line of report) {
    const m = line.match(/^([\d.]+)s (.*)$/);
    const last = merged.at(-1);
    if (m && last && last.what === m[2] && +m[1] - last.to <= 1.01) last.to = +m[1];
    else merged.push(m ? { from: +m[1], to: +m[1], what: m[2] } : { from: -1, to: -1, what: line });
  }
  const text = merged.map((x) => `${x.from}-${x.to}s ${x.what}`).join('\n');
  fs.writeFileSync(`${OUT}/report.txt`, text + '\n');
  console.log(`${id} ${lang} ${size}: ${merged.length} findings`);
})();
