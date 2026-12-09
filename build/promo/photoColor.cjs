// Draws the Short 우주 사진의 색은 진짜일까 frame by frame, as marsBlue.cjs does: parts of the
// course 우주 사진의 색은 진짜일까 (src/render/spaceColorStage.js), each as long as 하린's line over it
// (photoColor-timing.py), cross-fades between parts; frames to assets/promo/<lang>/photoColor/ with
// times.json, so build/promo/tour.py cuts the film. Nothing under the bottom 30% or the right 15%
// of the frame (YouTube's own buttons and words). Agreed with the user 2026-12-09 ("우주 사진..
// 만들어") after GPT's fact check (assets/codex/photoColorShort/check1-answer.md, check2-answer.md).
// It opens on a real photo full screen (the user, same day: "쇼츠 첫 사진은 가급적 실제 사진으로
// 만들자"): Webb's NIRCam picture of the Cat's Head, then the three cameras side by side.
// Run: node build/promo/photoColor.cjs <lang> [part numbers, from 1, to draw again only those]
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
// (CSS pixels) the stage is moved down, 60 unless given. open: the share of the part a photo covers
// the stage, full screen, before it fades. film: seconds, from photoColor-timing.json.
const PARTS = [
  { a: 7, b: 7, down: 0, open: 0.56 }, // Webb's Cat's Head full screen (the title over it), then the three cameras side by side
  { a: 2, b: 2, down: 20 }, // a band of light: the eye's rainbow, Webb's infrared beyond it
  { a: 3, b: 3, down: 20 }, // outside the rainbow's red; a forehead thermometer
  { a: 4, b: 4, down: 20 }, // Webb's picture as taken, no colours; then given colours
  { a: 5, b: 5, down: 20 }, // the key: farther infrared red, nearer blue
  { a: 13, b: 13, down: 20 }, // Hubble's picture: its colours chosen too, from oxygen, hydrogen, sulphur
  { a: 15, b: 15, down: 20 }, // the same place to the naked eye: a faint grey smudge
  { a: 14, b: 14, down: 20 }, // Hubble wiped into Webb: the pillar's inside and hidden stars
].map((p) => ({ kind: 'stage', film: 6, ...p }));
async function partsFromCourse() {
  const { COURSES } = await import(pathToFileURL(path.join(__dirname, '..', '..', 'src', 'core', 'courses.js')).href);
  const caps = COURSES.find((c) => c.id === 'spaceColor').rail.captions.map((c) => c.at);
  const span = (a, b) => [caps[a - 1], caps[b] ?? caps[b - 1] + 9];
  for (const p of PARTS) {
    if (p.a) [p.from, p.to] = span(p.a, p.b);
    if (p.a2) [p.from2, p.to2] = span(p.a2, p.b2);
  }
}
// The names over the stage, as src/main.js SPACE_COLOR_WORDS gives them (other languages from src/i18n).
const WORDS = {
  ko: (() => {
    const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'render', 'spaceColorStage.js'), 'utf8');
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
  const out = path.join(ROOT, lang, 'photoColor');
  const timing = path.join(ROOT, lang, 'photoColor-timing.json');
  if (fs.existsSync(timing)) JSON.parse(fs.readFileSync(timing, 'utf8')).films.forEach((film, k) => { PARTS[k].film = film; });
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const font = { ja: "'BIZ UDPGothic', 'Yu Gothic', sans-serif", zh: "'Microsoft YaHei', 'DengXian', sans-serif" }[lang] ?? "'Pretendard Variable', Pretendard, sans-serif";
  // (The naked-eye scene's "희미한 얼룩일 뿐" left out: GPT found it too sure, and the line no
  // longer says it; an empty name is hidden by the style below.)
  const words = { ...wordsIn(lang), smudge: '' };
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
      const m = await import(`${dev}src/render/spaceColorStage.js`);
      window.st = m.createSpaceColorStage(document.getElementById('c'), { maxDpr: 3 });
      const s = document.createElement('style');
      s.textContent = '* { transition: none !important; } #c + div div:empty { display: none !important; }';
      document.head.append(s);
      window.W = words;
      await document.fonts.load("600 11px 'Pretendard Variable'").catch(() => {});
      // The opening on canvas #g: Webb's Cat's Head covering the frame and slowly closing in, then
      // (mix 0 → 1) the three cameras' pictures side by side across the whole width, bigger than the
      // stage's own card.
      const load = async (name) => { const im = new Image(); im.src = `${dev}assets/spaceColor/${name}.webp`; await im.decode(); return im; };
      const im = await load('catNircam');
      const three = await load('catThree');
      const PANELS = [[4, 528], [535, 528], [1068, 528]]; // (as spaceColorStage.js PANELS)
      window.opening = (k, mix, names, font) => {
        const ctx = g.getContext('2d');
        const d = g.width / 405;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#04050a'; ctx.fillRect(0, 0, g.width, g.height);
        if (mix < 1) {
          ctx.globalAlpha = 1 - mix;
          const z = 1 + 0.08 * k;
          const sc = Math.max(g.width / im.naturalWidth, g.height / im.naturalHeight) * z;
          const w = im.naturalWidth * sc, h = im.naturalHeight * sc;
          ctx.drawImage(im, (g.width - w) / 2, (g.height - h) * 0.4, w, h);
          // (Darker at the top, under the title.)
          const gr = ctx.createLinearGradient(0, 0, 0, g.height * 0.32);
          gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gr; ctx.fillRect(0, 0, g.width, g.height * 0.32);
        }
        if (mix > 0) {
          ctx.globalAlpha = mix;
          const gap = 4 * d, x0 = 6 * d, pw = (g.width - 2 * x0 - 2 * gap) / 3, ph = (pw * three.naturalHeight) / 528;
          const y0 = 205 * d;
          PANELS.forEach(([sx, sw], i) => {
            const x = x0 + i * (pw + gap);
            ctx.drawImage(three, sx, 0, sw, three.naturalHeight, x, y0, pw, ph);
            ctx.font = `700 ${12 * d}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            const label = names[i], tw = ctx.measureText(label).width + 14 * d;
            ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + pw / 2 - tw / 2, y0 + 8 * d, tw, 20 * d);
            ctx.fillStyle = '#fff'; ctx.fillText(label, x + pw / 2, y0 + 18 * d);
          });
          ctx.textAlign = 'center';
          ctx.font = `600 ${13 * d}px ${font}`; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText(names[3], g.width / 2, y0 + ph + 22 * d);
          ctx.font = `700 ${15 * d}px ${font}`; ctx.fillStyle = 'rgb(255,210,120)'; ctx.fillText(names[4], g.width / 2, y0 + ph + 46 * d);
        }
        ctx.globalAlpha = 1;
      };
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
        // (The opening over the stage through the whole part: the photo until `open` of it, then
        // the three pictures, cross-fading in DIP * 2 s.)
        const over = part.open ? 1 : 0;
        const mix = part.open ? Math.max(0, Math.min(1, (s - film * part.open) / (2 * DIP) + 0.5)) : 0;
        await p.evaluate(([T, over, k, words, font, t, dark, fade, mix]) => {
          if (T != null) window.st.update(T, window.W);
          document.getElementById('g').style.opacity = String(over);
          if (over) window.opening(t / 12, mix, [words.hubble, words.nircam, words.miri, words.samePlace, words.catHead], font);
          document.getElementById('dip').style.opacity = String(dark);
          document.getElementById('prev').style.opacity = String(fade);
        }, [T, over, s / film, words, font, s, dark, fade, mix]);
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
