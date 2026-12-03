// Draws the Short 잴 때마다 가벼워진 행성, 명왕성 frame by frame, as sameWay.cjs does: parts of the
// course 명왕성은 왜 행성 자리에서 내려왔을까 (src/render/plutoStage.js), and a chart of its own
// drawn over the stage: how heavy Pluto was thought to be, year by year, on a log scale (Earth = 1),
// down to the 1980 joke that it would be gone by 1984. Each part as long as 하린's line over it
// (plutoMass-timing.py), cross-fades between parts; frames to assets/promo/<lang>/plutoMass/ with
// times.json, so build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15%
// of the frame (YouTube's own buttons and words). Storyboard B agreed with the user 2026-12-03
// ("B로 해", "응 그대로 만들어") after GPT's fact check (assets/codex/plutoShort/check1-answer.md):
// the chart's points are those it gave sources for.
// Run: node build/promo/plutoMass.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only (PEEK=0.95: near each part's end). (the dev server running)
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of black before the end card)
// The parts, one to each line: 'shrink' (Pluto's photo growing smaller), 'graph' (the chart, its
// points n0 → n drawn in; moon: the Moon's line; fall: the joke's line down to nothing), 'stage'
// (the course from caption a to caption b, from 1), 'mix' (the stage, then from `cut` of the part
// the chart). film: seconds, from plutoMass-timing.json.
const PARTS = [
  { kind: 'shrink' },
  { kind: 'mix', a: 1, b: 1, cut: 0.42, g: { n0: 0, n: 2 } },
  { kind: 'graph', g: { n0: 2, n: 4 } },
  { kind: 'graph', g: { n0: 4, n: 5, moon: true } },
  { kind: 'graph', g: { n0: 5, n: 5, moon: true, fall: true } },
  { kind: 'stage', a: 10, b: 11 },
  { kind: 'stage', a: 12, b: 13 },
].map((p) => ({ film: 6, ...p }));
async function partsFromCourse() {
  const { COURSES } = await import(pathToFileURL(path.join(__dirname, '..', '..', 'src', 'core', 'courses.js')).href);
  const caps = COURSES.find((c) => c.id === 'pluto').rail.captions.map((c) => c.at);
  for (const p of PARTS) if (p.a) { p.from = caps[p.a - 1]; p.to = caps[p.b] ?? caps[p.b - 1] + 9; }
}
// The chart's own words. (Its numbers, 10 → 1/1000, are the same in every language.)
const CHART = {
  ko: { pred: '로웰의 예측', earth: '지구만큼', tenth: '약 1/10', six: '약 1/600', moon: '달', axis: '지구 무게 = 1', zero: '1984년 소멸? (농담)' },
  en: { pred: "Lowell's guess", earth: "Earth's mass", tenth: 'about 1/10', six: 'about 1/600', moon: 'Moon', axis: 'Earth = 1', zero: 'Gone by 1984? (a joke)' },
  ja: { pred: 'ローウェルの予測', earth: '地球並み', tenth: '約1/10', six: '約1/600', moon: '月', axis: '地球の質量 = 1', zero: '1984年に消滅？\n（冗談）' },
  zh: { pred: '洛厄尔的预测', earth: '和地球一样', tenth: '约1/10', six: '约1/600', moon: '月球', axis: '地球质量 = 1', zero: '1984年消失？\n（玩笑）' },
};
// The names over the stage, as src/main.js PLUTO_WORDS gives them (other languages from src/i18n).
const WORDS = {
  ko: (() => {
    const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'render', 'plutoStage.js'), 'utf8');
    const m = src.match(/const WORDS = \{([\s\S]*?)\n  \};/);
    return Object.fromEntries([...m[1].matchAll(/(\w+): '([^']*)'/g)].map((x) => [x[1], x[2]]));
  })(),
};
function wordsIn(lang) {
  if (lang === 'ko') return WORDS.ko;
  const table = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', `${lang}.json`), 'utf8'));
  return Object.fromEntries(Object.entries(WORDS.ko).map(([k, v]) => [k, table[v] ?? v]));
}

// Drawn in the page: the chart and the shrinking photo, on canvas #g over the stage.
function inPage() {
  const POINTS = [[1915, 7, 'pred', true], [1931, 0.94, 'earth'], [1968, 0.18, ''], [1971, 0.11, 'tenth'], [1978, 0.0017, 'six']];
  const g = document.getElementById('g');
  const ctx = g.getContext('2d');
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 160 }, () => [rnd() * 405, rnd() * 720, 0.3 + rnd() * 0.9, rnd()]);
  const pluto = new Image();
  pluto.src = `${window.DEV}assets/objectPhotos/pluto.webp`;
  window.plutoReady = pluto.decode().catch(() => {});
  function sky(t) {
    const gr = ctx.createLinearGradient(0, 0, 0, 720);
    gr.addColorStop(0, '#050a1c'); gr.addColorStop(1, '#0b1634');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 405, 720);
    for (const [x, y, r, a] of stars) { ctx.fillStyle = `rgba(230,236,255,${0.25 + 0.5 * a * (0.7 + 0.3 * Math.sin(t * 1.3 + a * 9))})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  }
  function disc(x, y, r, a = 1) {
    if (r <= 0.3 || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
    if (pluto.complete && pluto.naturalWidth) {
      const s = Math.min(pluto.naturalWidth, pluto.naturalHeight) * 0.93;
      ctx.drawImage(pluto, (pluto.naturalWidth - s) / 2, (pluto.naturalHeight - s) / 2, s, s, x - r, y - r, 2 * r, 2 * r);
    } else { ctx.fillStyle = '#d9c4a8'; ctx.fill(); }
    ctx.restore();
  }
  // The shrinking photo: Pluto, smaller and smaller (the guesses, not Pluto itself).
  window.shrink = (k, t) => {
    const dpr = g.width / 405;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky(t);
    const r = 125 - 55 * sm(0.1, 1, k);
    disc(202, 365, r);
    // Rings where it was: dashed, fading.
    ctx.strokeStyle = 'rgba(185,215,255,0.35)'; ctx.setLineDash([5, 6]); ctx.lineWidth = 1.2;
    for (const f of [0.35, 0.65, 0.95]) if (k > f) { ctx.globalAlpha = 0.9 * (1 - sm(f, f + 0.6, k)) + 0.3; ctx.beginPath(); ctx.arc(202, 365, 125 - 55 * sm(0.1, 1, f - 0.25), 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.setLineDash([]);
  };
  // The chart. n0 → n: points drawn in over the part (k 0 → 1); moon: the Moon's line; fall: the
  // joke's line from the last point down to nothing in 1984.
  window.chart = (k, t, { n0, n, moon, fall }, words, font) => {
    const dpr = g.width / 405;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky(t);
    const L = 70, R = 332, TOP = 248, BOT = 452, FLOOR = 478;
    const X = (y) => L + ((y - 1910) / 80) * (R - L);
    const Y = (v) => TOP + ((1 - Math.log10(v)) / 4) * (BOT - TOP);
    ctx.font = `600 13px ${font}`; ctx.textBaseline = 'middle';
    // Grid: 10, 1, 1/10, 1/100, 1/1000, and the floor (nothing).
    [[10, '10'], [1, '1'], [0.1, '1/10'], [0.01, '1/100'], [0.001, '1/1000']].forEach(([v, s]) => {
      ctx.strokeStyle = v === 1 ? 'rgba(140,190,255,0.45)' : 'rgba(200,215,240,0.13)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(R, Y(v)); ctx.stroke();
      ctx.fillStyle = v === 1 ? 'rgba(160,200,255,0.95)' : 'rgba(200,212,235,0.6)'; ctx.textAlign = 'right'; ctx.fillText(s, L - 7, Y(v));
    });
    ctx.strokeStyle = 'rgba(255,120,110,0.35)'; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(L, FLOOR); ctx.lineTo(R, FLOOR); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,150,140,0.8)'; ctx.textAlign = 'right'; ctx.fillText('0', L - 7, FLOOR);
    ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(160,200,255,0.95)'; ctx.fillText(words.axis, R, Y(1) - 11);
    ctx.fillStyle = 'rgba(200,212,235,0.6)'; ctx.textAlign = 'center';
    for (const y of [1920, 1940, 1960, 1980]) ctx.fillText(String(y), X(y), FLOOR + 16);
    // The Moon's line.
    if (moon) {
      const a = n0 >= 5 ? 1 : sm(0.45, 0.7, k), y = Y(0.0123);
      ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(235,235,235,0.7)'; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(240,240,240,0.95)'; ctx.textAlign = 'right'; ctx.font = `700 14px ${font}`; ctx.fillText(words.moon, R, y - 10);
      ctx.globalAlpha = 1;
    }
    // Points in, one by one over the part.
    const shown = (i) => (i < n0 ? 1 : i >= n ? 0 : sm(((i - n0) / (n - n0)) * 0.75, ((i - n0) / (n - n0)) * 0.75 + 0.25, k));
    let last = null;
    POINTS.forEach(([yr, v, key, guess], i) => {
      const a = shown(i);
      if (a <= 0) return;
      const x = X(yr), y = Y(v);
      if (last) {
        // The line from the point before, drawn out as this one comes in.
        const [px, py] = last;
        ctx.strokeStyle = i === 1 ? 'rgba(255,210,122,0.5)' : 'rgba(255,210,122,0.95)'; ctx.lineWidth = 3;
        if (i === 1) ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (x - px) * a, py + (y - py) * a); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.globalAlpha = a;
      if (guess) { ctx.strokeStyle = 'rgba(255,210,122,0.9)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      else { ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill(); }
      if (key) {
        // Below and right of the point (Pluto rides above it); the last one to its left.
        const left = i === 1 || i === 4;
        const lx = x + (left ? -12 : 12), ly = y + (i === 0 ? 0 : i === 4 ? 2 : 16);
        ctx.font = `700 15px ${font}`; ctx.fillStyle = guess ? 'rgba(255,225,170,0.9)' : '#fdf8ec';
        ctx.textAlign = left ? 'right' : 'left';
        ctx.fillText(`${words[key]}`, lx, ly);
        ctx.font = `500 12px ${font}`; ctx.fillStyle = 'rgba(200,212,235,0.75)';
        ctx.fillText(String(yr), lx, ly + 16);
      }
      ctx.globalAlpha = 1;
      last = [x, y];
    });
    // Pluto at the newest point: smaller as the guess falls.
    let cur = null;
    for (let i = 0; i < POINTS.length; i++) if (shown(i) > 0.5) cur = i;
    let fade = 1;
    if (fall) {
      // The joke: the line carried on, through the floor in 1984.
      const [x0, y0] = [X(1978), Y(0.0017)];
      const f = sm(0.05, 0.6, k);
      ctx.strokeStyle = 'rgba(255,110,100,0.95)'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(x0, y0);
      const steps = 30;
      for (let s = 1; s <= steps * f; s++) {
        const u = s / steps, yr = 1978 + 6 * u;
        const yy = u < 0.8 ? y0 + (BOT + 8 - y0) * Math.pow(u / 0.8, 1.6) : BOT + 8 + (FLOOR - BOT - 8) * ((u - 0.8) / 0.2);
        ctx.lineTo(X(yr), yy);
      }
      ctx.stroke(); ctx.setLineDash([]);
      if (k > 0.55) {
        const a = sm(0.55, 0.7, k);
        ctx.globalAlpha = a; ctx.fillStyle = '#ff7a6e'; ctx.beginPath(); ctx.arc(X(1984), FLOOR, 5, 0, 7); ctx.fill();
        ctx.font = `800 18px ${font}`; ctx.textAlign = 'left'; words.zero.split('\n').forEach((s, i, all) => ctx.fillText(s, X(1914), Y(0.0055) + (i - (all.length - 1)) * 21));
        ctx.globalAlpha = 1;
      }
      fade = 1 - 0.75 * sm(0.4, 0.75, k);
    }
    if (cur != null) {
      const [yr, v] = POINTS[cur];
      const r = 8 + 5 * (Math.log10(v) + 3);
      disc(X(yr) + r * 0.9 + (cur === 1 ? 34 : 0), Y(v) - r - 10, r, fade);
    }
  };
}

(async () => {
  const lang = process.argv[2] || 'ko';
  await partsFromCourse();
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'plutoMass');
  const timing = path.join(ROOT, lang, 'plutoMass-timing.json');
  if (fs.existsSync(timing)) JSON.parse(fs.readFileSync(timing, 'utf8')).films.forEach((film, k) => { PARTS[k].film = film; });
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const font = { ja: "'BIZ UDPGothic', 'Yu Gothic', sans-serif", zh: "'Microsoft YaHei', 'DengXian', sans-serif" }[lang] ?? "'Pretendard Variable', Pretendard, sans-serif";
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 8 / 3 })).newPage();
    await p.goto(`${DEV}fonts/gaegu/400.css`);
    await p.evaluate(async ([dev, words]) => {
      document.documentElement.innerHTML = `<head><link rel="stylesheet" href="${dev}fonts/pretendard/pretendardvariable-dynamic-subset.css"></head><body style="margin:0;width:100vw;height:100vh;background:#000;overflow:hidden"><canvas id="c" style="position:fixed;inset:0;width:100%;height:100%;background:#000"></canvas><div id="dip" style="position:fixed;inset:0;z-index:20;background:#000;opacity:0"></div></body>`;
      const prev = document.createElement('img');
      prev.id = 'prev';
      prev.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:21;opacity:0;pointer-events:none';
      document.documentElement.append(prev);
      // The chart's canvas: over the stage, not moved with it.
      const g = document.createElement('canvas');
      g.id = 'g';
      g.width = 1080; g.height = 1920;
      g.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:19;opacity:0;pointer-events:none';
      document.documentElement.append(g);
      document.documentElement.style.background = '#000';
      window.DEV = dev;
      const m = await import(`${dev}src/render/plutoStage.js`);
      window.st = m.createPlutoStage(document.getElementById('c'), { maxDpr: 3 });
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
      window.W = words;
      await document.fonts.load("600 11px 'Pretendard Variable'").catch(() => {});
    }, [DEV, wordsIn(lang)]);
    await p.evaluate(inPage);
    await p.evaluate(() => window.plutoReady);
    for (let i = 0; i < 40; i++) {
      await p.evaluate((T) => window.st.update(T, window.W), [3, 30, 70, 90, 110][i % 5] + i * 0.03);
      await p.waitForTimeout(100);
    }
    const times = [];
    let n = 0;
    for (const [k, part] of PARTS.entries()) {
      const { kind, from, to, film } = part;
      const frames = Math.round(film * FPS);
      if (only.length && !only.includes(k + 1)) {
        for (let f = 0; f < frames; f++) times.push(n++ / FPS);
        continue;
      }
      // The stage as in sameWay.cjs: moved down 60 px and drawn at 0.85, clear of the words above.
      await p.evaluate(([down, size]) => {
        const b = document.body.style;
        b.width = `${100 / size}vw`;
        b.height = '100vh';
        b.transformOrigin = '0 0';
        b.transform = `translate(0px, ${down + ((1 - size) * innerHeight) / 2}px) scale(${size})`;
        window.st.resize();
      }, [60, 0.85]);
      const before = path.join(out, `${String(n - 1).padStart(5, '0')}.jpg`);
      const prev = k > 0 && fs.existsSync(before) ? `data:image/jpeg;base64,${fs.readFileSync(before).toString('base64')}` : '';
      await p.evaluate(async (src) => {
        const im = document.getElementById('prev');
        im.style.opacity = '0';
        if (src) { im.src = src; await im.decode(); }
      }, prev);
      const last = k === PARTS.length - 1;
      // The stage's lit moments (its own fades skipped), as sameWay.cjs.
      let lit = [];
      if (from != null) {
        lit = await p.evaluate(([from, to]) => {
          const names = document.getElementById('c').nextElementSibling;
          const out = [];
          for (let T = from; T <= to; T += 0.05) {
            window.st.update(T, window.W);
            if (Number(names.style.opacity || 1) > 0.97) out.push(T);
          }
          return out;
        }, [from, to]);
      }
      const stageFilm = kind === 'mix' ? film * part.cut : film;
      const at = (s) => {
        if (lit.length < 2) return from + ((to - from) * s) / stageFilm;
        const x = Math.min(lit.length - 1, (s / stageFilm) * (lit.length - 1));
        const i = Math.floor(x);
        const j = Math.min(lit.length - 1, i + 1);
        return lit[j] - lit[i] > 0.1 ? lit[i] : lit[i] + (lit[j] - lit[i]) * (x - i);
      };
      if (from != null) await p.evaluate((T) => { for (let i = 3; i > 0; i--) window.st.update(T - i * 0.03, window.W); }, at(0));
      const peek = Math.min(frames - 1, Math.floor(frames * (Number(process.env.PEEK) < 1 ? Number(process.env.PEEK) : 0.5)));
      for (let f = process.env.PEEK ? peek : 0; f < (process.env.PEEK ? peek + 1 : frames); f++) {
        const s = f / FPS;
        const dark = last ? Math.max(0, 1 - (film - s - 1 / FPS) / DIP) : 0;
        const fade = prev ? Math.max(0, 1 - s / (2 * DIP)) : 0;
        // What this frame shows: the stage at T (or none), the chart or the photo over it.
        let T = null, over = 0, draw = null;
        if (kind === 'stage') T = at(s);
        else if (kind === 'shrink') { over = 1; draw = ['shrink', s / film]; }
        else if (kind === 'graph') { over = 1; draw = ['chart', s / film]; }
        else if (kind === 'mix') {
          const c = film * part.cut;
          T = at(Math.min(s, c));
          over = Math.min(1, Math.max(0, (s - c) / (2 * DIP)));
          if (over > 0) draw = ['chart', (s - c) / (film - c)];
        }
        await p.evaluate(([T, over, draw, g, words, font, t, dark, fade]) => {
          if (T != null) window.st.update(T, window.W);
          const gc = document.getElementById('g');
          gc.style.opacity = String(over);
          if (draw && draw[0] === 'shrink') window.shrink(draw[1], t);
          if (draw && draw[0] === 'chart') window.chart(draw[1], t, g, words, font);
          document.getElementById('dip').style.opacity = String(dark);
          document.getElementById('prev').style.opacity = String(fade);
        }, [T, over, draw, part.g ?? null, CHART[lang], font, n / FPS, dark, fade]);
        await p.screenshot({ path: path.join(out, `${String(n).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
        times.push(n / FPS);
        n++;
      }
      console.log(`part ${k + 1} (${kind}): ${frames} frames`);
    }
    fs.writeFileSync(path.join(out, 'times.json'), JSON.stringify(times));
    console.log(out, n, 'frames');
  } finally {
    await browser.close();
  }
})();
