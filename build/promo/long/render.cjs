// Draws a long landscape video (1920 x 1080, 30 fps) for YouTube (the user, 2026-12-10: "로먼 망원경
// 소개와 이번에 공개된 사진들을 분석하는 10분짜리 유튭 영상 만들어보자"). The scenes are drawn by
// build/promo/long/<name>.js (window.SCENES, run in the page): each scene starts at a read line and
// lasts until the next scene's line. The line times come from assets/promo/long/<name>/<lang>-timing.json
// (build/promo/long/timing.py). The renderer draws the subtitles at the bottom itself.
// Pictures: assets/promo/long/<name>/img/*.jpg (git-ignored; sources in THIRD-PARTY.md).
// Frames are piped straight into ffmpeg -> assets/promo/long/<name>/<lang>-video.mp4 (no audio;
// build/promo/long/mix.py adds the voices and music).
// Run: node build/promo/long/render.cjs <name> [lang]
//   SHOT=12,40.5,...  only writes those seconds as jpgs to assets/promo/long/<name>/peek/ (to look at).
//   FROM=200 TO=260   renders only that stretch (a test film).
// The dev server must be running (fonts): PROMO_DEV, default http://localhost:4417/oddity_claude/.
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium, executablePath } = require('../env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
// DRAFT=1: a quick review copy (the user, 2026-12-17: "작게 구우면 속도가 좀 빠른가"): 15 frames a second at
// 960 x 540, written as <lang>-video-draft.mp4 (mix.py with DRAFT=1 makes <name>-<lang>-draft.mp4).
const DRAFT = process.env.DRAFT === '1';
const FPS = DRAFT ? 15 : 30;
const FADE = 0.6; // seconds of a cross-fade between scenes
// OVERLAY=1: frames on a transparent canvas, written as <lang>-overlay.mov (PNG frames with alpha), to lay
// over a video background with ffmpeg (nightGymnopedie: ISS time-lapses seen through a painted window).
const OVERLAY = process.env.OVERLAY === '1';

(async () => {
  const [name, lang = 'ko'] = process.argv.slice(2);
  const dir = path.join(__dirname, '..', '..', '..', 'assets', 'promo', 'long', name);
  const timing = JSON.parse(fs.readFileSync(path.join(dir, `${lang}-timing.json`), 'utf8'));
  const script0 = fs.readFileSync(path.join(__dirname, `${name}.js`), 'utf8');
  // assets/promo/long/<name>/data.js, if there is one, runs first (data made by another tool, kept out of the repo).
  const dataFile = path.join(dir, 'data.js');
  const script = (fs.existsSync(dataFile) ? fs.readFileSync(dataFile, 'utf8') + '\n' : '') + script0;
  const trFile = path.join(__dirname, `${name}-i18n.json`); // on-screen words in other languages, keyed by the Korean
  const TR = fs.existsSync(trFile) ? JSON.parse(fs.readFileSync(trFile, 'utf8')) : {};
  const imgs = {};
  for (const f of fs.readdirSync(path.join(dir, 'img'))) {
    if (f.endsWith('.jpg')) imgs[f.slice(0, -4)] = `data:image/jpeg;base64,${fs.readFileSync(path.join(dir, 'img', f)).toString('base64')}`;
  }
  // img-<lang>/: copies of pictures with words drawn into them (moonLeft's lander labels), used in place of img/.
  const langImg = path.join(dir, `img-${lang}`);
  if (lang !== 'ko' && fs.existsSync(langImg)) for (const f of fs.readdirSync(langImg)) {
    if (f.endsWith('.jpg')) imgs[f.slice(0, -4)] = `data:image/jpeg;base64,${fs.readFileSync(path.join(langImg, f)).toString('base64')}`;
  }
  const font = { ja: "'BIZ UDPGothic', 'Yu Gothic', sans-serif", zh: "'Microsoft YaHei', 'DengXian', sans-serif" }[lang] ?? "'Pretendard Variable', Pretendard, sans-serif";
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
    await p.goto(`${DEV}fonts/gaegu/400.css`);
    await p.evaluate(async ([dev, imgs, script, lang, font, timing, FADE, TR, overlay]) => {
      document.documentElement.innerHTML = `<head><link rel="stylesheet" href="${dev}fonts/pretendard/pretendardvariable-dynamic-subset.css"><link rel="stylesheet" href="${dev}fonts/gaegu/400.css"><link rel="stylesheet" href="${dev}fonts/jalnan/jalnan.css"></head><body style="margin:0;background:#000"><canvas id="g" width="1920" height="1080"></canvas><canvas id="b" width="1920" height="1080" style="display:none"></canvas></body>`;
      for (const w of ['900', '800', '700', '600', '500']) await document.fonts.load(`${w} 11px 'Pretendard Variable'`).catch(() => {});
      await document.fonts.load("400 11px 'Gaegu'").catch(() => {});
      { const jf = new FontFace('Jalnan', `url(${dev}fonts/jalnan/JalnanOTF00.woff)`); document.fonts.add(await jf.load()); }
      // Pretendard is split by unicode range: load every Korean letter the video uses before the first frame.
      const used = [...new Set((timing.lines.map((l) => l.text).join('') + script).replace(/[\x00-\x7f]/g, ''))].join('') + 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      for (const w of ['900', '800', '700', '600', '500']) await document.fonts.load(`${w} 40px 'Pretendard Variable'`, used).catch(() => {});
      await document.fonts.ready;
      window.IMG = {};
      await Promise.all(Object.entries(imgs).map(async ([k, src]) => { const im = new Image(); im.src = src; await im.decode(); window.IMG[k] = im; }));
      const g = document.getElementById('g'), b = document.getElementById('b');
      const main = g.getContext('2d'), back = b.getContext('2d');
      let ctx = main;
      const W = 1920, H = 1080;
      const clamp = (v, a = 0, c = 1) => Math.max(a, Math.min(c, v));
      const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
      const lerp = (a, c, t) => a + (c - a) * t;
      const L = {};
      // Draws picture im so that its point (cx, cy) (fractions) sits at the frame's centre and vw of
      // its width fills the frame's width (vw = 1: the whole width). Returns a mapper from picture
      // fractions to frame pixels. box: draw into part of the frame instead.
      L.view = (im, { cx = 0.5, cy = 0.5, vw = 1, box = [0, 0, W, H], alpha = 1, dim = 0 } = {}) => {
        const [x, y, w, h] = box;
        const sc = w / (im.naturalWidth * vw);
        const ox = x + w / 2 - cx * im.naturalWidth * sc, oy = y + h / 2 - cy * im.naturalHeight * sc;
        ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(im, ox, oy, im.naturalWidth * sc, im.naturalHeight * sc);
        if (dim) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(x, y, w, h); }
        ctx.restore();
        return (fx, fy) => [ox + fx * im.naturalWidth * sc, oy + fy * im.naturalHeight * sc, sc * im.naturalWidth];
      };
      // A picture fitted whole (contain) or covering (cover) a box, slowly closing in over k.
      L.fit = (im, { box = [0, 0, W, H], cover = true, k = 0, zoom = 0.06, ax = 0.5, ay = 0.5, alpha = 1, dim = 0 } = {}) => {
        const [x, y, w, h] = box;
        const s0 = cover ? Math.max(w / im.naturalWidth, h / im.naturalHeight) : Math.min(w / im.naturalWidth, h / im.naturalHeight);
        const sc = s0 * (1 + zoom * k), iw = im.naturalWidth * sc, ih = im.naturalHeight * sc;
        ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(im, x + (w - iw) * ax, y + (h - ih) * ay, iw, ih);
        if (dim) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(x, y, w, h); }
        ctx.restore();
        return [x + (w - iw) * ax, y + (h - ih) * ay, iw, ih];
      };
      L.text = (s, x, y, { size = 40, weight = 700, color = '#fff', align = 'center', back = false, alpha = 1, hand = false, base = 'middle' } = {}) => {
        ctx.save(); ctx.globalAlpha = alpha;
        ctx.font = hand ? `400 ${size}px Gaegu, ${font}` : `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = base;
        // Translations run longer than the Korean: shrink a line that would leave the frame (Korean frames stay as they were).
        if (lang !== 'ko') {
          const room = align === 'left' ? W - 24 - x : align === 'right' ? x - 24 : 2 * Math.min(x, W - x) - 48, w0 = ctx.measureText(s).width;
          if (w0 > room && room > 40) { size = Math.floor(size * room / w0); ctx.font = hand ? `400 ${size}px Gaegu, ${font}` : `${weight} ${size}px ${font}`; }
        }
        if (back) {
          const tw = ctx.measureText(s).width + size * 0.8, th = size * 1.5;
          const bx = align === 'center' ? x - tw / 2 : align === 'left' ? x - size * 0.4 : x - tw + size * 0.4;
          ctx.fillStyle = typeof back === 'string' ? back : 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.roundRect(bx, y - th / 2, tw, th, size * 0.35); ctx.fill();
        }
        ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = back ? 0 : size * 0.12;
        if (!back) ctx.strokeText(s, x, y);
        ctx.fillStyle = color; ctx.fillText(s, x, y);
        ctx.restore();
      };
      // A circle drawn round a thing, with a leader line to a label (two lines: name, small note).
      // k (0 → 1) draws it in; side: where the label goes.
      L.ring = (x, y, r, name, { note = '', k = 1, side = 'right', color = 'rgb(255,214,120)', len = 90 } = {}) => {
        if (k <= 0) return;
        const a = ease(clamp(k * 1.6)), t = ease(clamp(k * 1.6 - 0.6));
        ctx.save();
        ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a); ctx.stroke();
        const dx = { right: 1, left: -1, up: 0, down: 0 }[side], dy = { right: 0, left: 0, up: -1, down: 1 }[side];
        const sx = x + (dx ? dx * r : 0), sy = y + (dy ? dy * r : 0);
        const ex = sx + dx * len * t, ey = sy + dy * len * 0.7 * t;
        if (t > 0) { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke(); }
        ctx.restore();
        if (t > 0.3) {
          const al = clamp((t - 0.3) / 0.5), align = dx > 0 ? 'left' : dx < 0 ? 'right' : 'center';
          const tx = ex + dx * 16, ty = ey + dy * 34;
          L.text(name, tx, ty - (note ? 20 : 0), { size: 40, color, align, alpha: al });
          if (note) L.text(note, tx, ty + 26, { size: 27, weight: 600, color: '#fff', align, alpha: al });
        }
      };
      // A star field background.
      const stars = (() => { const r = []; let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 420; i++) r.push([rnd() * W, rnd() * H, rnd() * 1.8 + 0.4, rnd()]); return r; })();
      L.sky = (a = 1, drift = 0) => {
        ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, W, H);
        for (const [x, y, r, c] of stars) { ctx.globalAlpha = a * (0.2 + 0.6 * c); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc((x + drift * (0.3 + c)) % W, y, r, 0, 7); ctx.fill(); }
        ctx.globalAlpha = 1;
      };
      // A section card's corner tag ("① 용골자리 성운") over the picture.
      L.tag = (s, a = 1) => L.text(s, 60, 70, { size: 34, align: 'left', back: 'rgba(0,0,0,0.55)', alpha: a, color: 'rgb(255,214,120)' });
      L.credit = (s, a = 1) => L.text(s, W - 40, H - 228, { size: 20, weight: 500, align: 'right', color: 'rgba(255,255,255,0.75)', alpha: a });
      Object.assign(L, { W, H, clamp, ease, lerp, IMG: window.IMG, lang, font, TR, GOLD: 'rgb(255,214,120)', CYAN: 'rgb(140,225,255)', lines: timing.lines, overlay });
      // L.overlay: true when drawing the transparent overlay (OVERLAY=1), so one scene script can draw both the
      // background pictures (a plain run) and the words over them (satieGnossienne).
      Object.defineProperty(L, 'ctx', { get: () => ctx });
      window.L = L;
      new Function(script)();
      // Scene i starts a little before its first line and lasts until the next scene starts.
      const SC = window.SCENES;
      const starts = SC.map((s, i) => (i ? timing.lines[s.at - 1].s - 0.5 : 0));
      window.TOTAL = timing.total;
      // Subtitles: the line being read, wrapped to at most two lines, at the bottom.
      const wrap = (s, max) => {
        ctx.font = `600 44px ${font}`;
        // Japanese and Chinese have no spaces: wrap between characters (keeping punctuation off a line's start).
        const words = lang === 'ja' || lang === 'zh' ? s.match(/.[、。，．,.!?！？」』）)]*/gu) : s.split(' '), out = [''];
        const sep = lang === 'ja' || lang === 'zh' ? '' : ' ';
        for (const w of words) { const t = out[out.length - 1] ? out[out.length - 1] + sep + w : w; if (ctx.measureText(t).width > max && out[out.length - 1]) out.push(w); else out[out.length - 1] = t; }
        // Japanese and Chinese: two rows of even length (no lone 「す。」 on the second row), breaking after punctuation near the middle.
        if (sep === '' && out.length === 2) {
          const all = [...s], mid = Math.round(all.length / 2);
          let cut = mid;
          for (let d = 0; d <= 6; d++) { if (/[、。，,！？!?]/.test(all[mid + d - 1] || '')) { cut = mid + d; break; } if (/[、。，,！？!?]/.test(all[mid - d - 1] || '')) { cut = mid - d; break; } }
          const r = [all.slice(0, cut).join(''), all.slice(cut).join('')];
          if (r.every((x) => ctx.measureText(x).width <= max)) return r;
        }
        return out;
      };
      const subtitle = (t) => {
        const ln = timing.lines.find((l) => t >= l.s - 0.15 && t <= l.e + 0.35);
        if (!ln || !ln.text.trim()) return; // an empty line (a music video's) draws no subtitle
        // A long line is shown as pages of at most two rows, read one after the other, each page ending at
        // a sentence's end where it can (the user, 2026-12-12: a page that ended mid-sentence on "그 별"
        // and went on with "하나하나가…" read as if the line ran off the screen). A page's time is its
        // share of the letters.
        let rows = wrap(ln.text, 1560);
        if (rows.length > 2) {
          const sents = ln.text.match(/(?:[^.?!。？！]|\.(?=\d))+[.?!。？！]*["'”’」』)]*\s*/g) || [ln.text], pages = [];
          let cur = '';
          for (const s of sents) {
            const tryIt = cur + s;
            if (!cur || wrap(tryIt.trim(), 1560).length <= 2) cur = tryIt; else { pages.push(cur.trim()); cur = s; }
          }
          if (cur.trim()) pages.push(cur.trim());
          const split = [];
          // A sentence too long for two rows is cut at its commas (、，,) into pages of two rows, so a page
          // never ends mid-word (heraLong ja line 28 ended a page on 「回っていまし」 and showed 「た。」 alone).
          const byComma = (pg) => {
            const parts = pg.match(/[^、，,]+[、，,]*\s*/g) || [pg], out = [];
            let cur = '';
            for (const p of parts) { const tr = cur + p; if (!cur || wrap(tr.trim(), 1560).length <= 2) cur = tr; else { out.push(cur.trim()); cur = p; } }
            if (cur.trim()) out.push(cur.trim());
            return out;
          };
          for (const pg of pages) {
            for (const sp of wrap(pg, 1560).length > 2 ? byComma(pg) : [pg]) { const r = wrap(sp, 1560); for (let i = 0; i < r.length; i += 2) split.push(r.slice(i, i + 2)); }
          }
          const sizes = split.map((r) => r.join('').length), all = sizes.reduce((a, c) => a + c, 0);
          let acc = 0, at = split.length - 1;
          for (let i = 0; i < split.length; i++) { acc += sizes[i]; if (t < ln.s + (ln.e - ln.s) * acc / all) { at = i; break; } }
          rows = split[at];
        }
        ctx.save(); ctx.font = `600 44px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const wmax = Math.max(...rows.map((r) => ctx.measureText(r).width)) + 56, hh = rows.length * 62 + 26;
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.roundRect(W / 2 - wmax / 2, H - 44 - hh, wmax, hh, 14); ctx.fill();
        ctx.fillStyle = '#fff';
        rows.forEach((r, i) => ctx.fillText(r, W / 2, H - 44 - hh + 13 + 31 + i * 62));
        ctx.restore();
      };
      const draw = (c, i, t) => {
        ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; if (overlay) ctx.clearRect(0, 0, W, H); else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
        const s = SC[i], t0 = starts[i], t1 = i + 1 < SC.length ? starts[i + 1] : timing.total;
        // line(n): that line's start and end, in seconds from the scene's start; k(n): 0 → 1 over line n.
        const line = (n) => ({ s: timing.lines[n - 1].s - t0, e: timing.lines[n - 1].e - t0 });
        const k = (n, pad = 0) => { const l = line(n); return clamp((t - t0 - l.s + pad) / (l.e - l.s + pad)); };
        const after = (n, d = 0.8) => clamp((t - t0 - line(n).s) / d);
        s.draw({ t: t - t0, dur: t1 - t0, K: (t - t0) / (t1 - t0), line, k, after, at: t });
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      };
      window.frame = (t) => {
        let i = 0;
        while (i + 1 < SC.length && t >= starts[i + 1]) i++;
        draw(main, i, t);
        if (i > 0 && t - starts[i] < FADE) { draw(back, i - 1, t); ctx = main; main.globalAlpha = 1 - (t - starts[i]) / FADE; main.drawImage(b, 0, 0); main.globalAlpha = 1; }
        ctx = main;
        if (t > timing.total - 1.2) { main.fillStyle = `rgba(0,0,0,${clamp((t - timing.total + 1.2) / 1.0)})`; main.fillRect(0, 0, W, H); }
        subtitle(t);
        if (window.DRAFT) {
          const sm = window.small || (window.small = Object.assign(document.createElement('canvas'), { width: 960, height: 540 }));
          sm.getContext('2d').drawImage(g, 0, 0, 960, 540);
          return sm.toDataURL('image/jpeg', 0.8);
        }
        return overlay ? g.toDataURL('image/png') : g.toDataURL('image/jpeg', 0.9);
      };
    }, [DEV, imgs, script, lang, font, timing, FADE, TR, OVERLAY]);
    const total = await p.evaluate(() => window.TOTAL);
    if (process.env.SHOT) {
      const peek = path.join(dir, 'peek');
      fs.mkdirSync(peek, { recursive: true });
      for (const s of process.env.SHOT.split(',').map(Number)) {
        const url = await p.evaluate((t) => window.frame(t), s);
        fs.writeFileSync(path.join(peek, `${String(s).padStart(6, '0')}.${OVERLAY ? 'png' : 'jpg'}`), Buffer.from(url.split(',')[1], 'base64'));
      }
      console.log('peek', process.env.SHOT);
      return;
    }
    const from = Number(process.env.FROM || 0), to = Math.min(total, Number(process.env.TO || total));
    const out = path.join(dir, OVERLAY ? `${lang}-overlay.mov` : process.env.FROM || process.env.TO ? `${lang}-video-test.mp4` : DRAFT ? `${lang}-video-draft.mp4` : `${lang}-video.mp4`);
    if (DRAFT) await p.evaluate(() => { window.DRAFT = true; });
    const enc = OVERLAY ? ['-c:v', 'png', '-pix_fmt', 'rgba'] : ['-c:v', 'libx264', '-preset', 'medium', '-crf', DRAFT ? '30' : '19', '-pix_fmt', 'yuv420p'] // a draft stays under the 30 MB the phone app takes;
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', OVERLAY ? 'png' : 'mjpeg', '-i', '-',
      ...enc, out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n0 = Math.round(from * FPS), n1 = Math.round(to * FPS);
    for (let n = n0; n < n1; n++) {
      const url = await p.evaluate((t) => window.frame(t), n / FPS);
      const buf = Buffer.from(url.split(',')[1], 'base64');
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (n % 900 === 0) console.log(`${(n / FPS).toFixed(0)} s / ${to.toFixed(0)} s`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    console.log(out, ((n1 - n0) / FPS).toFixed(1), 's');
  } finally {
    await browser.close();
  }
})();
