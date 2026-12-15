// Draws the Short 화성의 노을은 해 둘레가 파랗다 frame by frame, as stationAir.cjs does: parts of the
// course 화성의 노을은 왜 파랄까 (src/render/marsSunsetStage.js), each as long as 하린's line over it
// (marsBlue-timing.py), cross-fades between parts; frames to assets/promo/<lang>/marsBlue/ with
// times.json, so build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15%
// of the frame (YouTube's own buttons and words). Agreed with the user 2026-12-06 ("응 만들어") after
// GPT's fact check (assets/codex/marsSunsetShort/check1-answer.md).
// Run: node build/promo/marsBlue.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only (PEEK=0.95: near each part's end). (the dev server running)
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of black before the end card)
// The parts, one to each line: the course from caption a to caption b (from 1). down: how far
// (CSS pixels) the stage is moved down, 60 unless given. film: seconds, from marsBlue-timing.json.
const PARTS = [
  // Perseverance's orange noon sky (2021, assets/promo/shortPhotos/marsDay.jpg) under the title and
  // line 1, the answer hidden till line 2 (the user, 2026-12-15: "답을 보여주고 시작하는거잖아").
  { kind: 'photo', src: 'marsDay.jpg', credit: { ko: '퍼서비어런스 · 2021년 2월', en: 'Perseverance · Feb 2021', ja: 'パーサビアランス・2021年2月', zh: '毅力号 · 2021年2月' } },
  { a: 2, b: 2, down: 20 }, // Curiosity's sunset, the Sun ringed: line 2, the answer
  // (the four tiles of Earth's and Mars's day and sunset opened it until 2026-12-09: the title's
  // blue sunset only came at 8 s; the user: "쇼츠 14번 16번 고쳐")
  { a: 3, b: 3, down: 20 }, // Earth's air scattering blue every way
  { a: 5, b: 5, down: 20 }, // the sea sunset: the short path and the long one
  { a: 6, b: 6, down: 20 }, // Mars and its ground pressure
  { a: 8, b: 8, down: 20 }, // the dust spreading yellow and red: an orange day
  { a: 9, b: 9, down: 20 }, // one dust grain: blue kept close to its way
  { a: 10, b: 10, down: 20 }, // Spirit's sunset, the blue glow ringed
].map((p) => ({ kind: 'stage', film: 6, ...p }));
const PHOTOS = path.join(ROOT, 'shortPhotos');
async function partsFromCourse() {
  const { COURSES } = await import(pathToFileURL(path.join(__dirname, '..', '..', 'src', 'core', 'courses.js')).href);
  const caps = COURSES.find((c) => c.id === 'marsSunset').rail.captions.map((c) => c.at);
  const span = (a, b) => [caps[a - 1], caps[b] ?? caps[b - 1] + 9];
  for (const p of PARTS) {
    if (p.a) [p.from, p.to] = span(p.a, p.b);
    if (p.a2) [p.from2, p.to2] = span(p.a2, p.b2);
  }
}
// The names over the stage, as src/main.js MARS_SUNSET_WORDS gives them (other languages from src/i18n).
const WORDS = {
  ko: (() => {
    const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'render', 'marsSunsetStage.js'), 'utf8');
    const m = src.match(/const WORDS = \{([\s\S]*?)\n  \};/);
    return Object.fromEntries([...m[1].matchAll(/(\w+): '([^']*)'/g)].map((x) => [x[1], x[2]]));
  })(),
};
function wordsIn(lang) {
  if (lang === 'ko') return WORDS.ko;
  const table = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', `${lang}.json`), 'utf8'));
  return Object.fromEntries(Object.entries(WORDS.ko).map(([k, v]) => [k, table[v] ?? v]));
}

(async () => {
  const lang = process.argv[2] || 'ko';
  await partsFromCourse();
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'marsBlue');
  const timing = path.join(ROOT, lang, 'marsBlue-timing.json');
  if (fs.existsSync(timing)) JSON.parse(fs.readFileSync(timing, 'utf8')).films.forEach((film, k) => { PARTS[k].film = film; });
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const font = { ja: "'BIZ UDPGothic', 'Yu Gothic', sans-serif", zh: "'Microsoft YaHei', 'DengXian', sans-serif" }[lang] ?? "'Pretendard Variable', Pretendard, sans-serif";
  const words = wordsIn(lang);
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
      // The photos' canvas: over the stage, not moved with it.
      const g = document.createElement('canvas');
      g.id = 'g';
      g.width = 1080; g.height = 1920;
      g.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:19;opacity:0;pointer-events:none';
      document.documentElement.append(g);
      document.documentElement.style.background = '#000';
      window.DEV = dev;
      const m = await import(`${dev}src/render/marsSunsetStage.js`);
      window.st = m.createMarsSunsetStage(document.getElementById('c'), { maxDpr: 3 });
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
      window.W = words;
      await document.fonts.load("600 11px 'Pretendard Variable'").catch(() => {});
    }, [DEV, wordsIn(lang)]);
    for (let i = 0; i < 40; i++) {
      await p.evaluate((T) => window.st.update(T, window.W), [3, 30, 70, 90, 112][i % 5] + i * 0.03);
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
      // The stage as in sameWay.cjs: moved down (60 px) and drawn at 0.85, clear of the words above.
      await p.evaluate(([down, size]) => {
        const b = document.body.style;
        b.width = `${100 / size}vw`;
        b.height = '100vh';
        b.transformOrigin = '0 0';
        b.transform = `translate(0px, ${down + ((1 - size) * innerHeight) / 2}px) scale(${size})`;
        window.st.resize();
      }, [part.down ?? 60, 0.85]);
      const before = path.join(out, `${String(n - 1).padStart(5, '0')}.jpg`);
      const prev = k > 0 && fs.existsSync(before) ? `data:image/jpeg;base64,${fs.readFileSync(before).toString('base64')}` : '';
      await p.evaluate(async (src) => {
        const im = document.getElementById('prev');
        im.style.opacity = '0';
        if (src) { im.src = src; await im.decode(); }
      }, prev);
      const last = k === PARTS.length - 1;
      // The stage's lit moments (its own fades skipped), as sameWay.cjs.
      // The stage's lit moments (its own fades skipped), as sameWay.cjs; a part that cuts takes
      // the first span up to `cut` of its film, the second after.
      const litOf = (a, b) => p.evaluate(([from, to]) => {
        const names = document.getElementById('c').nextElementSibling;
        const out = [];
        for (let T = from; T <= to; T += 0.05) {
          window.st.update(T, window.W);
          if (Number(names.style.opacity || 1) > 0.97) out.push(T);
        }
        return out;
      }, [a, b]);
      const lit = from != null ? await litOf(from, to) : [];
      const lit2 = part.from2 != null ? await litOf(part.from2, part.to2) : [];
      const cutS = part.from2 != null ? film * part.cut : film;
      const along = (L, a, b, s, len) => {
        if (L.length < 2) return a + ((b - a) * s) / len;
        const x = Math.min(L.length - 1, (s / len) * (L.length - 1));
        const i = Math.floor(x);
        const j = Math.min(L.length - 1, i + 1);
        return L[j] - L[i] > 0.1 ? L[i] : L[i] + (L[j] - L[i]) * (x - i);
      };
      const at = (s) => (s < cutS ? along(lit, from, to, s, cutS) : along(lit2, part.from2, part.to2, s - cutS, film - cutS));
      if (from != null) await p.evaluate((T) => { for (let i = 3; i > 0; i--) window.st.update(T - i * 0.03, window.W); }, at(0));
      const peek = Math.min(frames - 1, Math.floor(frames * (Number(process.env.PEEK) < 1 ? Number(process.env.PEEK) : 0.5)));
      for (let f = process.env.PEEK ? peek : 0; f < (process.env.PEEK ? peek + 1 : frames); f++) {
        const s = f / FPS;
        let dark = last ? Math.max(0, 1 - (film - s - 1 / FPS) / DIP) : 0;
        // (The cut inside a part: a short dip to black.)
        if (part.from2 != null) dark = Math.max(dark, 1 - Math.min(1, Math.abs(s - cutS) / DIP));
        const fade = prev ? Math.max(0, 1 - s / (2 * DIP)) : 0;
        // What this frame shows: the stage at T, or the photos side by side over it.
        const T = kind === 'stage' ? at(s) : null;
        const over = kind === 'photo' ? 1 : 0;
        if (kind === 'photo') await p.evaluate(async ([src, z, credit, font]) => {
          // The photo full frame, slowly nearer, darkened at the top under the title.
          const g = document.getElementById('g');
          const x = g.getContext('2d');
          if (window.photoSrc !== src) { window.photo = new Image(); window.photo.src = src; await window.photo.decode(); window.photoSrc = src; }
          const im = window.photo;
          const w = 1080 * z;
          const h = (w * im.height) / im.width;
          x.drawImage(im, (1080 - w) / 2, (1920 - h) / 2, w, h);
          const top = x.createLinearGradient(0, 0, 0, 760);
          top.addColorStop(0, 'rgba(8,10,30,0.82)');
          top.addColorStop(1, 'rgba(8,10,30,0)');
          x.fillStyle = top;
          x.fillRect(0, 0, 1080, 760);
          // Who took it, as the Curiosity sunset's label.
          x.font = `600 46px ${font}`;
          const tw = x.measureText(credit).width;
          x.fillStyle = 'rgba(16,18,30,0.82)';
          x.beginPath();
          x.roundRect(540 - tw / 2 - 30, 1145, tw + 60, 76, 38);
          x.fill();
          x.fillStyle = '#ffd27a';
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(credit, 540, 1185);
        }, [`data:image/jpeg;base64,${fs.readFileSync(path.join(PHOTOS, part.src)).toString('base64')}`, 1 + 0.06 * (s / film), part.credit[lang], font]);
        await p.evaluate(([T, over, k, words, font, t, dark, fade]) => {
          if (T != null) window.st.update(T, window.W);
          document.getElementById('g').style.opacity = String(over);
          document.getElementById('dip').style.opacity = String(dark);
          document.getElementById('prev').style.opacity = String(fade);
        }, [T, over, s / film, words, font, n / FPS, dark, fade]);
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
