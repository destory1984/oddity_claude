// Draws a Short that has no course in the game behind it (the user, 2026-12-09: "이것들도
// 만들어", "그대로 만들어": 우주복 없이 나가면 터질까, 개기일식의 우연, 토성 고리는 상어보다
// 젊을까): real photos and plain drawings on one 1080 x 1920 canvas, one part to each of 하린's
// lines, cross-fading between parts, the last part dipping to black. The parts are drawn by
// build/promo/slides/<name>.js (window.PARTS, run in the page); their seconds come from
// assets/promo/<lang>/<name>-timing.json (build/promo/slides-timing.py). Frames go to
// assets/promo/<lang>/<name>/ with times.json, so build/promo/tour.py cuts the film.
// The photos are read from assets/promo/shortPhotos/ (git-ignored; sources in THIRD-PARTY.md).
// Nothing but photos under the bottom 30% or the right 15% (YouTube's own buttons and words);
// the captions stand in the top 12 → 28%.
// Run: node build/promo/slides.cjs <name> <lang> [part numbers, from 1, to draw again only those]
// PEEK=0.5 draws one frame from the middle of each part only. (The dev server running, for fonts.)
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');
const FPS = 30;
const DIP = 0.25; // half the seconds of a cross-fade between parts (and of the black at the end)

(async () => {
  const [name, lang = 'ko'] = process.argv.slice(2);
  const only = process.argv.slice(4).map(Number);
  const out = path.join(ROOT, lang, name);
  const films = JSON.parse(fs.readFileSync(path.join(ROOT, lang, `${name}-timing.json`), 'utf8')).films;
  if (!only.length) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const font = { ja: "'BIZ UDPGothic', 'Yu Gothic', sans-serif", zh: "'Microsoft YaHei', 'DengXian', sans-serif" }[lang] ?? "'Pretendard Variable', Pretendard, sans-serif";
  const script = fs.readFileSync(path.join(__dirname, 'slides', `${name}.js`), 'utf8');
  const photos = {};
  // Only the photos this Short's script names (a name, or its stem before trailing digits for
  // IMG[`heraOrbit${n}`]): sending all of shortPhotos (81 MB by 2026-12-16) into the page crashed it.
  for (const f of fs.readdirSync(path.join(ROOT, 'shortPhotos'))) {
    const stem = f.slice(0, -4);
    if (!script.includes(stem) && !script.includes(stem.replace(/\d+$/, ''))) continue;
    if (f.endsWith('.jpg')) photos[f.slice(0, -4)] = `data:image/jpeg;base64,${fs.readFileSync(path.join(ROOT, 'shortPhotos', f)).toString('base64')}`;
  }
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 405, height: 720 } })).newPage();
    await p.goto(`${DEV}fonts/gaegu/400.css`);
    await p.evaluate(async ([dev, photos, script, lang, font]) => {
      document.documentElement.innerHTML = `<head><link rel="stylesheet" href="${dev}fonts/pretendard/pretendardvariable-dynamic-subset.css"></head><body style="margin:0;background:#000"><canvas id="g" width="1080" height="1920"></canvas><canvas id="prev" width="1080" height="1920" style="display:none"></canvas></body>`;
      await document.fonts.load("700 11px 'Pretendard Variable'").catch(() => {});
      await document.fonts.load("600 11px 'Pretendard Variable'").catch(() => {});
      window.IMG = {};
      await Promise.all(Object.entries(photos).map(async ([k, src]) => { const im = new Image(); im.src = src; await im.decode(); window.IMG[k] = im; }));
      const g = document.getElementById('g');
      const ctx = g.getContext('2d');
      const W = 1080, H = 1920, d = W / 405;
      const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
      const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
      // A photo covering the frame (or the box x, y, w, h), slowly closing in over k (0 → 1).
      const photo = (im, { k = 0, zoom = 0.08, ax = 0.5, ay = 0.5, box = [0, 0, W, H], dim = 0, alpha = 1, contain = false } = {}) => {
        const [x, y, w, h] = box;
        const z = 1 + zoom * k;
        const sc = (contain ? Math.min(w / im.naturalWidth, h / im.naturalHeight) : Math.max(w / im.naturalWidth, h / im.naturalHeight)) * z;
        const iw = im.naturalWidth * sc, ih = im.naturalHeight * sc;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
        ctx.drawImage(im, x + (w - iw) * ax, y + (h - ih) * ay, iw, ih);
        if (dim) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(x, y, w, h); }
        ctx.restore();
      };
      // Soft top and bottom edges for a photo in a box (into the sky's colour).
      const feather = (y0, y1, f = 240) => {
        for (const [ya, yb] of [[y0, y0 + f], [y1, y1 - f]]) {
          const gr = ctx.createLinearGradient(0, ya, 0, yb);
          gr.addColorStop(0, 'rgba(4,5,10,1)'); gr.addColorStop(1, 'rgba(4,5,10,0)');
          ctx.fillStyle = gr; ctx.fillRect(0, Math.min(ya, yb), W, f);
        }
      };
      // Darker at the top, under the captions.
      const shade = (a = 0.6, to = 0.34) => {
        const gr = ctx.createLinearGradient(0, 0, 0, H * to);
        gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H * to);
      };
      const text = (s, x, y, { size = 14, weight = 700, color = '#fff', align = 'center', back = false } = {}) => {
        ctx.save();
        ctx.font = `${weight} ${size * d}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
        if (back) {
          const tw = ctx.measureText(s).width + 14 * d, th = size * d * 1.5;
          const bx = align === 'center' ? x - tw / 2 : align === 'left' ? x - 7 * d : x - tw + 7 * d;
          ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.roundRect(bx, y - th / 2, tw, th, 6 * d); ctx.fill();
        }
        ctx.fillStyle = color; ctx.fillText(s, x, y);
        ctx.restore();
      };
      const stars = (() => { const r = []; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 260; i++) r.push([rnd() * W, rnd() * H, rnd() * 1.6 + 0.4, rnd()]); return r; })();
      const sky = (a = 1) => {
        ctx.fillStyle = '#04050a'; ctx.fillRect(0, 0, W, H);
        for (const [x, y, r, b] of stars) { ctx.globalAlpha = a * (0.25 + 0.6 * b); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
        ctx.globalAlpha = 1;
      };
      window.LIB = { ctx, W, H, d, clamp, ease, photo, shade, text, sky, feather, IMG: window.IMG, lang, font, GOLD: 'rgb(255,210,120)' };
      // eslint-disable-next-line no-new-func
      new Function(script)();
      const prev = document.getElementById('prev');
      window.frame = (k, s, film, fade, dark) => {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        window.PARTS[k](s, film, s / film);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (fade > 0) { ctx.globalAlpha = fade; ctx.drawImage(prev, 0, 0); }
        if (dark > 0) { ctx.globalAlpha = dark; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
        ctx.globalAlpha = 1;
        return g.toDataURL('image/jpeg', 0.92);
      };
      window.keep = () => { prev.getContext('2d').drawImage(g, 0, 0); };
      window.keepFrom = async (src) => { const im = new Image(); im.src = src; await im.decode(); prev.getContext('2d').drawImage(im, 0, 0); };
    }, [DEV, photos, script, lang, font]);
    const count = await p.evaluate(() => window.PARTS.length);
    if (count !== films.length) throw new Error(`${count} parts drawn, ${films.length} timed`);
    const times = [];
    let n = 0;
    for (const [k, film] of films.entries()) {
      const frames = Math.round(film * FPS);
      if (only.length && !only.includes(k + 1)) {
        for (let f = 0; f < frames; f++) times.push(n++ / FPS);
        continue;
      }
      const before = path.join(out, `${String(n - 1).padStart(5, '0')}.jpg`);
      const hasPrev = k > 0 && fs.existsSync(before);
      if (hasPrev) await p.evaluate((src) => window.keepFrom(src), `data:image/jpeg;base64,${fs.readFileSync(before).toString('base64')}`);
      const last = k === films.length - 1;
      const peek = process.env.PEEK ? Math.min(frames - 1, Math.floor(frames * Number(process.env.PEEK))) : -1;
      for (let f = peek >= 0 ? peek : 0; f < (peek >= 0 ? peek + 1 : frames); f++) {
        const s = f / FPS;
        const dark = last ? Math.max(0, 1 - (film - s - 1 / FPS) / DIP) : 0;
        const fade = hasPrev ? Math.max(0, 1 - s / (2 * DIP)) : 0;
        const url = await p.evaluate(([k, s, film, fade, dark]) => window.frame(k, s, film, fade, dark), [k, s, film, fade, dark]);
        fs.writeFileSync(path.join(out, `${String(peek >= 0 ? n + f : n).padStart(5, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
        if (peek < 0) { times.push(n / FPS); n++; }
      }
      if (peek >= 0) { for (let f = 0; f < frames; f++) times.push(n++ / FPS); }
      console.log(`part ${k + 1}: ${frames} frames`);
    }
    fs.writeFileSync(path.join(out, 'times.json'), JSON.stringify(times));
    console.log(out, n, 'frames');
  } finally {
    await browser.close();
  }
})();
