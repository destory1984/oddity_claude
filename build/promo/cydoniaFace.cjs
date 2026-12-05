// Draws the Short NASA가 찍은 화성의 사람 얼굴 frame by frame, as plutoMass.cjs does: parts of the
// course 화성의 얼굴은 왜 사라졌을까 (src/render/cydoniaStage.js), and one picture of its own: the
// 1976 Viking photo beside Mars Global Surveyor's of 1998, the same hill. Each part as long as
// 하린's line over it (cydoniaFace-timing.py), cross-fades between parts; frames to
// assets/promo/<lang>/cydoniaFace/ with times.json, so build/promo/tour.py cuts the film. Nothing
// under the bottom 30% or the right 15% of the frame (YouTube's own buttons and words). Agreed with
// the user 2026-12-05 ("만들어") after GPT's fact check (assets/codex/cydoniaShort/check1-answer.md).
// The face stays on screen through the first two lines (the title's promise).
// Run: node build/promo/cydoniaFace.cjs <lang> [part numbers, from 1, to draw again only those]
// PEEK=1 draws one frame from the middle of each part only (PEEK=0.95: near each part's end). (the dev server running)
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of black before the end card)
// The parts, one to each line: 'stage' (the course from caption a to caption b, from 1; with a2/b2
// it cuts, through a short dip to black at `cut` of the part, to captions a2 → b2), 'compare' (the
// two photos side by side). down: how far (CSS pixels) the stage is moved down, 60 unless
// given (0 for the face, so it stands in the middle, clear of YouTube's words at the foot). film: seconds, from cydoniaFace-timing.json.
const PARTS = [
  { kind: 'stage', a: 2, b: 2, down: 0 }, // the Viking photo, closing on the face, ringed, about 2 km
  { kind: 'stage', a: 4, b: 4, down: 0 }, // an alien sculpture?
  { kind: 'compare' }, // 1976 | 1998: the face gone faint
  { kind: 'stage', a: 5, b: 5 }, // the Sun 10 degrees up, long shadows
  { kind: 'stage', a: 6, b: 6, down: 30 }, // the dots of lost data ringed
  { kind: 'stage', a: 7, b: 7, a2: 9, b2: 9, cut: 0.45 }, // 50 m dots, then 2001's rough slopes
  { kind: 'stage', a: 12, b: 12 }, // two dots and a line: a face
  { kind: 'stage', a: 13, b: 13 }, // the socket, the Moon: pareidolia
].map((p) => ({ film: 6, ...p }));
async function partsFromCourse() {
  const { COURSES } = await import(pathToFileURL(path.join(__dirname, '..', '..', 'src', 'core', 'courses.js')).href);
  const caps = COURSES.find((c) => c.id === 'cydonia').rail.captions.map((c) => c.at);
  const span = (a, b) => [caps[a - 1], caps[b] ?? caps[b - 1] + 9];
  for (const p of PARTS) {
    if (p.a) [p.from, p.to] = span(p.a, p.b);
    if (p.a2) [p.from2, p.to2] = span(p.a2, p.b2);
  }
}
// The names over the stage, as src/main.js CYDONIA_WORDS gives them (other languages from src/i18n).
const WORDS = {
  ko: (() => {
    const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'render', 'cydoniaStage.js'), 'utf8');
    const m = src.match(/const WORDS = \{([\s\S]*?)\n  \};/);
    return Object.fromEntries([...m[1].matchAll(/(\w+): '([^']*)'/g)].map((x) => [x[1], x[2]]));
  })(),
};
function wordsIn(lang) {
  if (lang === 'ko') return WORDS.ko;
  const table = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', `${lang}.json`), 'utf8'));
  return Object.fromEntries(Object.entries(WORDS.ko).map(([k, v]) => [k, table[v] ?? v]));
}

// Drawn in the page: the two photos side by side, on canvas #g over the stage.
function inPage() {
  const g = document.getElementById('g');
  const ctx = g.getContext('2d');
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 120 }, () => [rnd() * 405, rnd() * 720, 0.3 + rnd() * 0.8, rnd()]);
  const load = (name) => { const im = new Image(); im.src = `${window.DEV}assets/cydonia/${name}.webp`; return im; };
  const viking = load('viking');
  const mgs = load('mgs1998');
  window.picsReady = Promise.all([viking.decode(), mgs.decode()]).catch(() => {});
  // (Where the face is in each photo, as src/render/cydoniaStage.js FACE and MGS_FACE; the square
  // cut round it, as a share of the photo's width.)
  const CUTS = [[viking, 0.531, 0.297, 0.21], [mgs, 0.48, 0.42, 0.86]];
  function sky(t) {
    const gr = ctx.createLinearGradient(0, 0, 0, 720);
    gr.addColorStop(0, '#07050b'); gr.addColorStop(0.55, '#1a0e0a'); gr.addColorStop(1, '#07050b');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 405, 720);
    for (const [x, y, r, a] of stars) { ctx.fillStyle = `rgba(240,230,220,${0.2 + 0.4 * a * (0.7 + 0.3 * Math.sin(t * 1.3 + a * 9))})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  }
  function framed([im, u, v, side], x, y, w, a, zoom) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const s = (side * im.naturalWidth) / zoom;
    const sx = Math.min(im.naturalWidth - s, Math.max(0, u * im.naturalWidth - s / 2));
    const sy = Math.min(im.naturalHeight - s, Math.max(0, v * im.naturalHeight - s / 2));
    ctx.drawImage(im, sx, sy, s, s, x, y, w, w);
    // Warmed as the stage warms its photos.
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,205,160,1)'; ctx.fillRect(x, y, w, w);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(242,196,107,0.9)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, w);
    ctx.restore();
  }
  // k: 0 → 1 over the part. 1976 first; 1998 comes in beside it.
  window.compare = (k, t, words, font) => {
    const dpr = g.width / 405;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky(t);
    const W = 156, Y = 238, X = [22, 188];
    const z = 1 + 0.06 * k;
    const shown = [sm(0, 0.12, k), sm(0.22, 0.4, k)];
    CUTS.forEach((c, i) => framed(c, X[i] + (1 - shown[i]) * 14 * (i ? 1 : -1), Y, W, shown[i], z));
    const names = [[words.y1976, (words.viking.split(' · ')[1] ?? '')], [words.mgs.split(' · ')[0], (words.mgs.split(' · ')[1] ?? '')]];
    names.forEach(([year, who], i) => {
      if (shown[i] <= 0) return;
      ctx.globalAlpha = shown[i]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `800 20px ${font}`; ctx.fillStyle = '#ffd27a'; ctx.fillText(year, X[i] + W / 2, Y + W + 22);
      ctx.font = `600 12px ${font}`; ctx.fillStyle = 'rgba(235,225,210,0.85)'; ctx.fillText(who, X[i] + W / 2, Y + W + 44, W - 4); // (squeezed to the photo's width: the Japanese names are long)
      ctx.globalAlpha = 1;
    });
  };
}

(async () => {
  const lang = process.argv[2] || 'ko';
  await partsFromCourse();
  const only = process.argv.slice(3).map(Number);
  const out = path.join(ROOT, lang, 'cydoniaFace');
  const timing = path.join(ROOT, lang, 'cydoniaFace-timing.json');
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
      const m = await import(`${dev}src/render/cydoniaStage.js`);
      window.st = m.createCydoniaStage(document.getElementById('c'), { maxDpr: 3 });
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; }';
      document.head.append(s);
      window.W = words;
      await document.fonts.load("600 11px 'Pretendard Variable'").catch(() => {});
    }, [DEV, wordsIn(lang)]);
    await p.evaluate(inPage);
    await p.evaluate(() => window.picsReady);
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
        const over = kind === 'compare' ? 1 : 0;
        await p.evaluate(([T, over, k, words, font, t, dark, fade]) => {
          if (T != null) window.st.update(T, window.W);
          document.getElementById('g').style.opacity = String(over);
          if (over) window.compare(k, t, words, font);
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
