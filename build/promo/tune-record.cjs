// Records one of the game's tunes as the game plays it (build/promo/tune-record.html, the
// game's own sound with no 3D scene), for a Short's music: assets/promo/ko/<id>/audio.webm,
// as build/promo/tour.py's MUSIC expects. Headless, the speakers muted (the tap still hears it).
// Run: node build/promo/tune-record.cjs <tune id> [seconds, default 150]
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');
const [id, secs = '150'] = process.argv.slice(2);
const DEV = 'http://localhost:4417/oddity_claude/build/promo/tune-record.html';
(async () => {
  const browser = await chromium.launch({ executablePath, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const p = await browser.newPage();
  await p.addInitScript(() => {
    localStorage.setItem('oddity.music', '1');
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...rest) {
      if (to instanceof AudioDestinationNode) {
        if (!window.__tap) window.__tap = this.context.createMediaStreamDestination();
        connect.call(this, window.__tap);
      }
      return connect.call(this, to, ...rest);
    };
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`${DEV}?tune=${id}`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__go);
  await p.evaluate(() => window.__unlock());
  // (The piano notes load over a second or two: wait, then start the tune and the recorder together.)
  await p.waitForFunction(() => window.__tap, null, { timeout: 15000 });
  await p.waitForTimeout(4000);
  await p.evaluate(() => {
    window.__go();
    window.__chunks = [];
    window.__rec = new MediaRecorder(window.__tap.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 });
    window.__rec.ondataavailable = (e) => window.__chunks.push(e.data);
    window.__rec.start();
  });
  await p.waitForTimeout(Number(secs) * 1000);
  const name = await p.evaluate(() => window.__name());
  const data = await p.evaluate(() => new Promise((done) => {
    window.__rec.onstop = () => { const r = new FileReader(); r.onload = () => done(r.result.split(',')[1]); r.readAsDataURL(new Blob(window.__chunks, { type: 'audio/webm' })); };
    window.__rec.stop();
  }));
  await browser.close();
  const out = path.join(__dirname, '..', '..', 'assets', 'promo', 'ko', id);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'audio.webm'), Buffer.from(data, 'base64'));
  console.log(`${id}: ${name}, ${secs} s${errors.length ? ', errors: ' + errors.join(' | ') : ''}`);
})();
