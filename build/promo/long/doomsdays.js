// The long video 「1910년, 사람들이 핼리 혜성 때문에 방독면을 산 이유」 (working name doomsdays) (assets/codex/doomsdays/final-ko.md, 33 lines, 이본's voice), drawn by
// build/promo/long/render.cjs: window.SCENES, each from a read line (at) until the next scene's line.
// The user OK'd the Korean script on 2026-12-18 ("좋아, 사진 모으고 목소리 입혀").
// Real pictures (public domain or CC, credits on screen), sources in assets/promo/long/doomsdays/img/SOURCES.md.
// Drawings: the split light with its dark lines, the comet tail's thinness, Nibiru's moving dates, the Long Count
// odometer, the tide bars (Moon against all the planets), the Torino scale, the two columns, the stamps.
const { W, H, clamp, ease, lerp, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const has = (n) => !!IMG[n];
const cover = (n, o = {}) => (has(n) ? L.fit(IMG[n], { k: 0, zoom: 0.08, ...o }) : L.sky(1));
const RED = 'rgb(255,120,90)';
const GREEN = 'rgb(140,225,140)';
const NASA = '사진: NASA';
const COMMONS = ' / Wikimedia Commons';

function shade(a = 0.55) { const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }
function topShade(a = 0.6, to = 0.4) {
  const c = X(), g = c.createLinearGradient(0, 0, 0, H * to);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H * to);
}
function framed(n, box, a = 1, filter = '') {
  if (!has(n) || a <= 0) return;
  const im = IMG[n], [bx, by, bw, bh] = box, s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight);
  const w = im.naturalWidth * s, h = im.naturalHeight * s, x = bx + (bw - w) / 2, y = by + (bh - h) / 2, c = X();
  c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 30; c.fillStyle = '#000'; c.fillRect(x, y, w, h); c.restore();
  c.save(); if (filter) c.filter = filter; L.fit(im, { box: [x, y, w, h], cover: true, alpha: a }); c.restore();
  c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.restore();
  return [x, y, w, h];
}
const note = (s, x, y, a = 1, size = 34, color = '#fff') => L.text(s, x, y, { size, weight: 600, color, alpha: a });
const box = (s, x, y, a = 1, size = 40, color = GOLD) => L.text(s, x, y, { size, weight: 700, color, alpha: a, back: 'rgba(0,0,0,0.6)' });
const drawn = () => L.credit(T('그림: 단순하게 그린 것'));
const fade = (t, at, d = 0.6) => clamp((t - at) / d);
function ball(x, y, r, a, c0, c1) {
  if (a <= 0 || r <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
}
// A red stamp ("지나감") pressed onto a picture: it lands big and settles.
function stamp(s, x, y, k, rot = -0.18, size = 64) {
  if (k <= 0) return;
  const c = X(), z = 1 + 0.6 * (1 - ease(clamp(k * 2)));
  c.save(); c.globalAlpha = clamp(k * 3); c.translate(x, y); c.rotate(rot); c.scale(z, z);
  c.font = `900 ${size}px ${L.font}`; const w = c.measureText(s).width + size * 0.6, h = size * 1.4;
  c.fillStyle = 'rgba(12,10,14,0.82)'; c.fillRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = '#ff5b52'; c.lineWidth = 7; c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = '#ff5b52'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 4);
  c.restore();
}
function strike(x0, x1, y, k, color = RED, w = 6) {
  if (k <= 0) return;
  const c = X(); c.save(); c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y); c.lineTo(lerp(x0, x1, ease(clamp(k))), y); c.stroke(); c.restore();
}
function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  const g = c.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, 'rgba(0,0,0,0.78)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const say = (parts, y, size) => {
    const f = (z) => (L.lang === 'ko' ? `400 ${z}px Jalnan, sans-serif` : `900 ${z}px ${L.font}`);
    c.font = f(size);
    const wAll = parts.reduce((w, [t]) => w + c.measureText(t).width, 0);
    if (wAll > W - 140) { size = Math.floor(size * (W - 140) / wAll); c.font = f(size); }
    c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    let x = 70;
    for (const [t, col] of parts) {
      c.strokeStyle = '#0a0f35'; c.lineWidth = size * 0.2; c.strokeText(t, x, y);
      c.fillStyle = col; c.fillText(t, x, y);
      x += c.measureText(t).width;
    }
  };
  say([[T('혜성 꼬리에'), '#fff']], 190, 120);
  say([[T('맹독 가스?'), '#ffd400']], 380, 170);
  c.restore();
}
// Split light: a rainbow band with dark lines (what Yerkes looked at), the cyanogen lines marked.
function spectrum(x, y, w, h, k, a = 1) {
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a;
  const g = c.createLinearGradient(x, 0, x + w, 0);
  ['#6a00ff', '#0040ff', '#00c8ff', '#00ff60', '#e8ff00', '#ffa000', '#ff2000'].forEach((col, i, all) => g.addColorStop(i / (all.length - 1), col));
  c.fillStyle = g; c.fillRect(x, y, w * ease(clamp(k)), h);
  c.fillStyle = 'rgba(0,0,0,0.85)';
  for (const f of [0.08, 0.11, 0.3, 0.47, 0.52, 0.71, 0.86]) if (f < k) c.fillRect(x + f * w, y, 4, h);
  c.restore();
}

window.SCENES = [
  // 1: May 1910: towels in the door cracks, "comet pills" and gas masks in the shops (title card first: also the thumbnail).
  { at: 1, draw({ t }) {
    cover('halleyStreet1', { k: t / 14 });
    const a = clamp((3 - t) / 0.8);
    if (a > 0) thumbCard(a);
    topShade(0.6 * fade(t, 3), 0.35);
    box(T('1910년 5월'), W / 2, H * 0.08, fade(t, 3.2), 44);
    [['문틈에 수건', 4], ['「혜성 알약」', 5.4], ['방독면', 6.6]].forEach(([s, at], i) =>
      box(T(s), W * (0.25 + i * 0.25), H * 0.2, fade(t, at), 40, i ? CYAN : '#fff'));
    L.credit(T('사진: Steve Shook' + COMMONS + ' (CC BY 2.0) · 1910년 핼리 혜성 아래의 거리'));
  } },
  // 2: Earth would pass through the comet's tail, and the tail had poison gas in it, people said.
  { at: 2, draw({ t }) {
    L.sky(1, t);
    framed('cometNewsboy1', [W * 0.05, H * 0.1, W * 0.28, H * 0.66], fade(t, 0));
    framed('cometCartoon2', [W * 0.36, H * 0.1, W * 0.28, H * 0.66], fade(t, 1));
    note(T('지구가 혜성 꼬리 속으로'), W * 0.82, H * 0.3, fade(t, 1.5), 40, GOLD);
    note(T('꼬리에 독가스?'), W * 0.82, H * 0.45, fade(t, 3.5), 52, RED);
    L.credit(T('그림: 1910년 신문과 잡지의 만화 (퍼블릭 도메인)'));
  } },
  // 3: today: the days the world was to end because of space. They all came, and all passed.
  { at: 3, draw({ t }) {
    L.sky(1, t);
    L.text(T('1910년, 사람들이'), W / 2, H * 0.16, { size: 64, color: GOLD, alpha: fade(t, 0.3, 0.8) });
    L.text(T('핼리 혜성 때문에 방독면을 산 이유'), W / 2, H * 0.27, { size: 80, color: GOLD, alpha: fade(t, 0.3, 0.8) });
    const days = ['1910', '1982', '2003', '2012'];
    days.forEach((d, i) => {
      const x = W * (0.2 + i * 0.2), y = H * 0.5;
      L.text(d, x, y, { size: 64, alpha: fade(t, 1.5 + i * 0.5) });
      stamp(T('지나감'), x, y + 80, clamp((t - 5 - i * 0.4) / 0.5), -0.15, 40);
    });
  } },
  // 4: 1910, Halley's Comet back after about 75 years; Earth would pass through its long tail.
  { at: 4, draw({ t }) {
    cover('halley1910a', { k: t / 12 });
    topShade(0.7, 0.35);
    L.tag(T('1910 · 핼리 혜성'), fade(t, 0));
    box(T('75년쯤마다 돌아오는 혜성'), W / 2, H * 0.1, fade(t, 1), 42);
    box(T('계산: 지구가 꼬리 속을 지나간다'), W / 2, H * 0.2, fade(t, 3.5), 40, CYAN);
    L.credit(T('사진: Lowell Observatory/NOIRLab/NSF/AURA' + COMMONS + ' (CC BY 4.0), 1910년'));
  } },
  // 5: February 1910, Yerkes Observatory split the comet's light like a rainbow and found cyanogen in the tail.
  { at: 5, draw({ t }) {
    L.sky(1, t);
    framed(t < 4 ? 'yerkes1' : 'yerkes2', [W * 0.04, H * 0.1, W * 0.4, H * 0.62], 1);
    note(T('미국 예르크스 천문대'), W * 0.24, H * 0.06, fade(t, 0), 32, GOLD);
    note(T('혜성의 빛을 무지개처럼 나눠 보기'), W * 0.72, H * 0.14, fade(t, 1), 36);
    spectrum(W * 0.5, H * 0.24, W * 0.44, H * 0.12, clamp((t - 1.5) / 2));
    const k = fade(t, 4);
    if (k > 0) {
      const c = X(); c.save(); c.globalAlpha = k; c.strokeStyle = RED; c.lineWidth = 4;
      for (const f of [0.08, 0.11]) { c.beginPath(); c.moveTo(W * 0.5 + f * W * 0.44 + 2, H * 0.37); c.lineTo(W * 0.56, H * 0.44); c.stroke(); }
      c.restore();
    }
    note(T('이 줄 = 시안 가스'), W * 0.66, H * 0.48, k, 40, RED);
    note(T('맹독 가스'), W * 0.66, H * 0.57, fade(t, 6), 34);
    L.credit(T('사진: munford, Kb9vrg' + COMMONS + ' · 그림: 단순하게 그린 것'));
  } },
  // 6: true so far. Then the papers spread Flammarion's "the gas could put life in danger" like a doom prophecy.
  { at: 6, draw({ t }) {
    L.sky(1, t);
    framed('flammarion1', [W * 0.04, H * 0.08, W * 0.3, H * 0.66], fade(t, 0));
    framed('paper1910a', [W * 0.37, H * 0.08, W * 0.27, H * 0.66], fade(t, 2.5));
    note(T('카미유 플라마리옹'), W * 0.19, H * 0.04, fade(t, 0), 30, GOLD);
    note(T('프랑스의 유명한 천문학자'), W * 0.82, H * 0.2, fade(t, 0.8), 32);
    box(T('「생명이 위험할 수도」'), W * 0.82, H * 0.34, fade(t, 4), 40, RED);
    note(T('→ 종말 예언처럼 퍼짐'), W * 0.82, H * 0.46, fade(t, 6), 36, GOLD);
    L.credit(T('사진: 플라마리옹 (퍼블릭 도메인) · Victoria Daily Times, 1910년 5월 14일'));
  } },
  // 7: sellers sold comet pills, gas masks, even comet umbrellas.
  { at: 7, draw({ t }) {
    L.sky(1, t);
    framed('cometSoapAd1', [W * 0.06, H * 0.06, W * 0.32, H * 0.7], fade(t, 0));
    note(T('혜성 소동에 올라탄 비누 광고, 1910'), W * 0.19, H * 0.8, fade(t, 0.5), 36, GOLD);
    [['혜성 알약', GOLD], ['방독면', CYAN], ['혜성 우산', '#fff']].forEach(([s, col], i) =>
      box(T(s), W * 0.68, H * (0.22 + i * 0.15), fade(t, 1 + i * 1.3), 52, col));
    L.credit(T('그림: Pears 비누 광고, 1910 (미국 의회도서관, 퍼블릭 도메인)'));
  } },
  // 8: May 1910, Earth really went through the tail. Nothing happened.
  { at: 8, draw({ t }) {
    L.sky(1, t);
    framed('paper1910c', [W * 0.05, H * 0.08, W * 0.27, H * 0.66], fade(t, 0));
    framed('cometCartoon4', [W * 0.35, H * 0.08, W * 0.27, H * 0.66], fade(t, 2));
    box(T('1910년 5월 19일'), W * 0.82, H * 0.24, fade(t, 0.5), 44);
    note(T('지구, 꼬리 속을 지나감'), W * 0.82, H * 0.36, fade(t, 1), 36, CYAN);
    stamp(T('아무 일 없음'), W * 0.82, H * 0.56, clamp((t - 3.5) / 0.5), -0.12, 50);
    L.credit(T('Victoria Daily Times, 1910년 5월 18일 · 만화: 미국 상원 소장 (퍼블릭 도메인)'));
  } },
  // 9: a tail tens of millions of km long, but nearly empty: "there is gas" is not "there is enough to harm".
  { at: 9, draw({ t }) {
    cover('haleBopp2', { k: t / 12 });
    topShade(0.7, 0.4);
    box(T('꼬리 길이: 수천만 km'), W * 0.3, H * 0.1, fade(t, 0.5), 42);
    box(T('속은 거의 텅 빈 것처럼 옅다'), W * 0.7, H * 0.1, fade(t, 2.5), 42, CYAN);
    const k = fade(t, 5);
    L.text(T('가스가 있다 ≠ 위험할 만큼 많다'), W / 2, H * 0.24, { size: 52, color: GOLD, alpha: k, back: 'rgba(0,0,0,0.6)' });
    L.credit(T(NASA + ' (우주왕복선에서 본 헤일-밥 혜성, 1997년)'));
  } },
  // 10: 1995, on the internet: an unseen giant planet "Nibiru" heading for Earth.
  { at: 10, draw({ t }) {
    cover('nightSky1', { k: t / 12, dim: 0.3 });
    L.tag(T('1995 · 인터넷에 퍼진 이야기'), fade(t, 0));
    const k = fade(t, 1.5, 1), r = 150;
    const c = X(); c.save(); c.globalAlpha = k * 0.9; c.fillStyle = 'rgba(5,5,10,0.92)'; c.beginPath(); c.arc(W * 0.7, H * 0.38, r, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,120,90,0.6)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.stroke(); c.restore();
    L.text('?', W * 0.7, H * 0.38, { size: 160, color: RED, alpha: k });
    box(T('보이지 않는 거대한 행성 「니비루」'), W * 0.3, H * 0.3, fade(t, 6), 40, RED);
    note(T('→ 곧 지구와 부딪친다?'), W * 0.3, H * 0.42, fade(t, 8), 38);
    note(T('출처: 「외계인이 머릿속 장치로 알려 줬다」'), W * 0.3, H * 0.56, fade(t, 3), 32, GOLD);
    L.credit(T(NASA + ' (국제우주정거장에서 본 은하수)'));
  } },
  // 11: first 2003; nothing, then 2012, then 2017.
  { at: 11, draw({ t }) {
    L.sky(1, t);
    note(T('니비루가 온다던 날'), W / 2, H * 0.14, fade(t, 0), 44, GOLD);
    ['2003', '2012', '2017'].forEach((d, i) => {
      const x = W * (0.25 + i * 0.25), y = H * 0.42, at = 0.5 + i * 2.2;
      L.text(d, x, y, { size: 96, alpha: fade(t, at) });
      strike(x - 130, x + 130, y, clamp((t - at - 1.2) / 0.5));
      note(T('아무 일 없음'), x, y + 100, fade(t, at + 1.5), 34, CYAN);
    });
    drawn();
  } },
  // 12: a big planet close enough to hit us could not hide: seen by eye, caught by telescopes long ago.
  { at: 12, draw({ t }) {
    cover('panstarrs1', { k: t / 12 });
    topShade(0.7, 0.35);
    box(T('지구와 부딪칠 만큼 가까운 큰 행성이라면'), W / 2, H * 0.08, fade(t, 0.3), 40);
    box(T('맨눈으로도 보인다'), W * 0.3, H * 0.19, fade(t, 2.5), 44, GOLD);
    box(T('망원경에는 진작 잡힌다'), W * 0.7, H * 0.19, fade(t, 4), 44, CYAN);
    L.credit(T('사진: R. Ratkowski' + COMMONS + ' (팬스타스 망원경, 하와이)'));
  } },
  // 13: astronomers and amateurs look every night; nobody has seen such a planet.
  { at: 13, draw({ t }) {
    cover('catalina2', { k: t / 12 });
    topShade(0.7, 0.4);
    box(T('매일 밤 하늘을 보는 천문학자와 아마추어 관측자'), W / 2, H * 0.08, fade(t, 0.3), 38);
    L.text(T('니비루를 본 사람: 0명'), W / 2, H * 0.22, { size: 64, color: GOLD, alpha: fade(t, 3), back: 'rgba(0,0,0,0.6)' });
    L.credit(T('사진: Daniel Oberhaus' + COMMONS + ' (CC BY-SA 4.0, 카탈리나 관측소)'));
  } },
  // 14: the biggest day: 21 December 2012, "the Maya calendar ends, so the world ends" (a modern story).
  { at: 14, draw({ t }) {
    cover('chichen2012a', { k: t / 12 });
    topShade(0.7, 0.35);
    L.tag(T('2012년 12월 21일'), fade(t, 0));
    box(T('「마야 달력이 끝나는 날 = 세상이 끝나는 날」'), W / 2, H * 0.1, fade(t, 1), 40);
    note(T('요즘 사람들이 만든 이야기'), W / 2, H * 0.2, fade(t, 4), 38, CYAN);
    L.credit(T('사진: Marysol*' + COMMONS + ' (CC BY-SA 2.0), 2012년 12월 21일 치첸이트사'));
  } },
  // 15: not an end: the 13th big bundle of the Long Count ends and the next begins, like an odometer rolling over.
  { at: 15, draw({ t }) {
    L.sky(1, t);
    framed('dresden1', [W * 0.03, H * 0.06, W * 0.16, H * 0.72], fade(t, 0));
    note(T('마야의 긴 달력'), W * 0.6, H * 0.12, fade(t, 0.3), 44, GOLD);
    // An odometer: 12.19.19.17.19 → 13.0.0.0.0.
    const roll = ease(clamp((t - 3) / 1.5));
    const from = ['12', '19', '19', '17', '19'], to = ['13', '0', '0', '0', '0'];
    const x0 = W * 0.33, cw = 190, y = H * 0.4, c = X();
    c.save(); c.fillStyle = 'rgba(20,20,28,0.95)'; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(x0 - 20, y - 90, cw * 5 + 40, 180, 16); c.fill(); c.stroke();
    c.beginPath(); c.rect(x0 - 20, y - 90, cw * 5 + 40, 180); c.clip();
    for (let i = 0; i < 5; i++) {
      const x = x0 + cw * (i + 0.5);
      L.text(from[i], x, y - roll * 170, { size: 96, color: i ? '#fff' : GOLD });
      L.text(to[i], x, y + (1 - roll) * 170, { size: 96, color: i ? '#fff' : GOLD });
      if (i) { c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(x0 + cw * i - 2, y - 70, 4, 140); }
    }
    c.restore();
    note(T('13번째 큰 묶음이 끝나고 다음 묶음 시작'), W * 0.6, H * 0.62, fade(t, 4.5), 38, CYAN);
    note(T('자동차 계기판 숫자가 한 바퀴 넘어가듯'), W * 0.6, H * 0.71, fade(t, 6.5), 34);
    L.credit(T('그림: 드레스덴 코덱스 (퍼블릭 도메인) · 계기판: 단순하게 그린 것'));
  } },
  // 16: Maya inscriptions name far later dates: one count reaches a day in AD 4772.
  { at: 16, draw({ t }) {
    L.sky(1, t);
    framed('mayaStela1', [W * 0.03, H * 0.06, W * 0.3, H * 0.72], fade(t, 0));
    framed('palenque1', [W * 0.36, H * 0.14, W * 0.32, H * 0.5], fade(t, 1.5));
    note(T('팔렝케 비문의 신전'), W * 0.52, H * 0.1, fade(t, 1.5), 30, GOLD);
    figure(T('서기 4772년'), T('비문의 계산이 이어지는 날'), W * 0.84, H * 0.36, fade(t, 4));
    L.credit(T('사진: Daderot (CC0), Anagoria' + COMMONS + ' (CC BY 3.0)'));
  } },
  // 17: ten days before, NASA posted a video, "Why the World Didn't End Yesterday", as if told on 22 December.
  { at: 17, draw({ t }) {
    L.sky(1, t);
    const k = fade(t, 0), box0 = [W * 0.17, H * 0.13, W * 0.66, H * 0.48];
    if (has('nasaVideo1')) {
      framed('nasaVideo0', box0, k * (1 - fade(t, 3, 0.6)));
      framed('nasaVideo1', box0, fade(t, 3, 0.6));
    }
    note(T('NASA 영상 · 2012년 12월 11일 공개'), W / 2, H * 0.07, k, 32, CYAN);
    box(T('「세상이 어제 끝나지 않은 이유」'), W / 2, H * 0.68, fade(t, 1.5), 48);
    note(T('12월 22일에 말하는 것처럼'), W / 2, H * 0.78, fade(t, 4), 34, GOLD);
    L.credit(T('영상: NASA Science@NASA (ScienceCasts, 2012)'));
  } },
  // 18: and 22 December really came.
  { at: 18, draw({ t }) {
    cover('chichen2012a', { k: 0.3 + t / 10, dim: 0.5 });
    const c = X(), k = fade(t, 0.3), x = W / 2, y = H * 0.4;
    c.save(); c.globalAlpha = k; c.fillStyle = '#f4f1ea'; c.beginPath(); c.roundRect(x - 170, y - 200, 340, 380, 18); c.fill();
    c.fillStyle = RED; c.beginPath(); c.roundRect(x - 170, y - 200, 340, 90, [18, 18, 0, 0]); c.fill(); c.restore();
    L.text(T('2012년 12월'), x, y - 155, { size: 40, alpha: k });
    L.text('22', x, y + 40, { size: 200, color: '#222', alpha: k });
    L.credit(T('사진: Marysol*' + COMMONS + ' (CC BY-SA 2.0)'));
  } },
  // 19: planets in a row bring disaster: a 1974 book said the 1982 lineup would set off a great earthquake.
  { at: 19, draw({ t }) {
    cover('planetsAlign2', { k: t / 12 });
    topShade(0.7, 0.35);
    L.tag(T('행성이 한 줄로 서면?'), fade(t, 0));
    box(T('1974년에 나온 책'), W * 0.3, H * 0.1, fade(t, 1.5), 40);
    box(T('1982년 행성 정렬 → 큰 지진?'), W * 0.68, H * 0.1, fade(t, 3), 40, RED);
    L.credit(T('사진: NOIRLab/NSF/AURA/P. Horálek' + COMMONS + ' (CC BY 4.0) · 금성, 화성, 토성'));
  } },
  // 20: the planets are too far: their pull on Earth's tides is tiny next to the Moon's.
  { at: 20, draw({ t }) {
    L.sky(1, t);
    framed('fundyHigh1', [W * 0.03, H * 0.08, W * 0.22, H * 0.3], fade(t, 0));
    framed('fundyLow1', [W * 0.03, H * 0.42, W * 0.22, H * 0.3], fade(t, 0.8));
    note(T('밀물'), W * 0.14, H * 0.06, fade(t, 0), 28, CYAN);
    note(T('썰물'), W * 0.14, H * 0.4, fade(t, 0.8), 28, CYAN);
    note(T('밀물과 썰물을 만드는 힘'), W * 0.64, H * 0.1, fade(t, 1.5), 40, GOLD);
    const g = ease(clamp((t - 2.5) / 1.5)), x0 = W * 0.4, bw = W * 0.52, c = X();
    c.save(); c.fillStyle = 'rgb(220,220,210)'; c.fillRect(x0, H * 0.26, bw * g, 60);
    c.fillStyle = GOLD; c.fillRect(x0, H * 0.5, Math.max(3, bw * 0.0002 * g), 60); c.restore();
    L.text(T('달'), x0 - 20, H * 0.26 + 30, { size: 36, align: 'right', alpha: fade(t, 2.5) });
    L.text(T('모든 행성'), x0 - 20, H * 0.5 + 30, { size: 36, align: 'right', alpha: fade(t, 3.5) });
    note(T('달의 1만분의 1쯤'), x0 + 170, H * 0.5 + 30, fade(t, 4.5), 34, GOLD);
    note(T('한 줄로 서도 거의 그대로'), W * 0.66, H * 0.68, fade(t, 6), 36);
    L.credit(T('사진: Dylan Kereluk' + COMMONS + ' (CC BY 2.0), 펀디만 · 막대: 단순하게 그린 것'));
  } },
  // 21: the author took it back before 1982. Nothing in 1982, nor when the planets gathered again in 2000.
  { at: 21, draw({ t }) {
    cover('planetsAlign1', { k: t / 12 });
    topShade(0.7, 0.4);
    box(T('저자, 1982년 전에 예측을 거둬들임'), W / 2, H * 0.08, fade(t, 0.3), 40);
    [['1982', 0.35, 3], ['2000', 0.65, 4.5]].forEach(([d, fx, at]) => {
      L.text(d, W * fx, H * 0.24, { size: 72, alpha: fade(t, at), back: 'rgba(0,0,0,0.5)' });
      stamp(T('아무 일 없음'), W * fx, H * 0.38, clamp((t - at - 0.8) / 0.5), -0.12, 54);
    });
    L.credit(T('사진: Dave Jones Photography' + COMMONS + ' (CC BY 4.0), ESO 라시야 천문대'));
  } },
  // 22: there are real dangers in the sky: asteroid Apophis, found in 2004, was once a real worry.
  { at: 22, draw({ t }) {
    L.sky(1, t);
    framed('apophisRadar1', [W * 0.04, H * 0.2, W * 0.92, H * 0.42], fade(t, 0));
    L.tag(T('2004 · 소행성 아포피스'), fade(t, 0));
    box(T('지름 약 340 m'), W * 0.3, H * 0.12, fade(t, 2), 40, GOLD);
    box(T('한때 진짜 걱정거리'), W * 0.7, H * 0.12, fade(t, 3.5), 40, RED);
    L.credit(T('그림: NASA/JPL-Caltech, NSF/AUI/GBO (아포피스 레이더 관측, 2021)'));
  } },
  // 23: with few observations, a 2029 hit looked fairly likely: the highest rating ever on the hazard scale.
  { at: 23, draw({ t }) {
    L.sky(1, t);
    note(T('소행성 위험 등급 (토리노 척도)'), W / 2, H * 0.1, fade(t, 0), 40, GOLD);
    const cols = ['#ffffff', '#4caf50', '#ffeb3b', '#ffeb3b', '#ffeb3b', '#ff9800', '#ff9800', '#ff9800', '#f44336', '#f44336', '#f44336'];
    const x0 = W * 0.1, cw = W * 0.8 / 11, y = H * 0.3;
    cols.forEach((col, i) => {
      const k = fade(t, 0.5 + i * 0.12, 0.3), c = X();
      c.save(); c.globalAlpha = k * (i === 4 || t < 4 ? 1 : 0.45); c.fillStyle = col; c.fillRect(x0 + i * cw + 3, y, cw - 6, 110); c.restore();
      L.text(String(i), x0 + (i + 0.5) * cw, y + 55, { size: 52, color: '#111', alpha: k });
    });
    const k = fade(t, 4);
    if (k > 0) { const c = X(); c.save(); c.globalAlpha = k; c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(x0 + 4 * cw - 4, y - 8, cw + 8, 126); c.restore(); }
    box(T('2004년 12월 아포피스: 4 · 지금까지 가장 높은 등급'), W / 2, H * 0.52, k, 40, RED);
    note(T('2029년 충돌 가능성, 한때 약 2.7%'), W / 2, H * 0.63, fade(t, 6), 36);
    drawn();
  } },
  // 24: more observations, an exact path, no chance of a hit: April 2029 it passes very close, but safely.
  { at: 24, draw({ t }) {
    L.sky(1, t);
    framed('apophisArt1', [W * 0.04, H * 0.14, W * 0.56, H * 0.6], fade(t, 0));
    box(T('관측이 쌓이자 → 충돌 가능성 0'), W * 0.8, H * 0.2, fade(t, 1), 36, GREEN);
    figure(T('2029년 4월 13일'), T('지구에서 약 3만 2천 km'), W * 0.8, H * 0.38, fade(t, 3), GOLD, 56);
    note(T('정지 위성보다 가깝게, 하지만 안전하게'), W * 0.8, H * 0.58, fade(t, 5), 30, CYAN);
    L.credit(T('그림: NASA/JPL-Caltech'));
  } },
  // 25: the difference between real danger and rumour: real danger is measured, and sharpened by each new look.
  { at: 25, draw({ t }) {
    L.sky(1, t);
    const k1 = fade(t, 0.3), k2 = fade(t, 2);
    note(T('소문'), W * 0.27, H * 0.14, k1, 56, RED);
    note(T('진짜 위험'), W * 0.73, H * 0.14, k2, 56, GREEN);
    [['날짜만 있다', 1], ['날짜가 지나면 다른 날짜로', 1.6]].forEach(([s, at], i) => note(T(s), W * 0.27, H * (0.3 + i * 0.1), fade(t, at), 36));
    [['숫자로 잰다', 3], ['새로 관측할수록 더 정확해진다', 4.5]].forEach(([s, at], i) => note(T(s), W * 0.73, H * (0.3 + i * 0.1), fade(t, at), 36));
    const c = X(); c.save(); c.globalAlpha = 0.4 * k2; c.fillStyle = '#fff'; c.fillRect(W / 2 - 1, H * 0.08, 2, H * 0.5); c.restore();
    drawn();
  } },
  // 26: telescopes hunt near-Earth asteroids; NASA keeps updating a hundred years of impact chances.
  { at: 26, draw({ t }) {
    L.sky(1, t);
    framed('panstarrs1', [W * 0.02, H * 0.16, W * 0.31, H * 0.42], fade(t, 0));
    framed('goldstone2', [W * 0.345, H * 0.16, W * 0.31, H * 0.42], fade(t, 1));
    framed('catalina1', [W * 0.67, H * 0.16, W * 0.31, H * 0.42], fade(t, 2));
    note(T('지구 가까이 오는 소행성을 찾는 망원경'), W / 2, H * 0.08, fade(t, 0), 38, GOLD);
    note(T('NASA: 앞으로 100년의 충돌 가능성을 늘 새로 계산'), W / 2, H * 0.66, fade(t, 3.5), 36, CYAN);
    L.credit(T('사진: R. Ratkowski' + COMMONS + ' · NASA/JPL-Caltech · NASA/JPL-Caltech/CSS-Univ. of Arizona'));
  } },
  // 27: of the asteroids known so far, none puts Earth at risk in the next hundred years.
  { at: 27, draw({ t }) {
    cover('goldstone1', { k: t / 12, ay: 0.3 });
    shade(0.45);
    note(T('알려진 소행성 가운데'), W / 2, H * 0.2, fade(t, 0.3), 44);
    note(T('앞으로 100년 안에 지구와 부딪칠 위험이 있는 것'), W / 2, H * 0.31, fade(t, 1.2), 40);
    L.text(T('없음'), W / 2, H * 0.48, { size: 120, color: GREEN, alpha: fade(t, 3) });
    L.credit(T(NASA + '/JPL-Caltech (골드스톤 70 m 안테나)'));
  } },
  // 28: a rehearsal: in 2022 NASA hit a small asteroid on purpose and changed its path.
  { at: 28, draw({ t }) {
    if (t < 3.5) cover('dartLaunch1', { k: t / 8 });
    else if (t < 8) { L.sky(1, t); const z = 0.9 + 0.1 * clamp((t - 3.5) / 4.5); framed('dimorphos1', [W * (0.5 - 0.16 * z), H * (0.52 - 0.28 * z), W * 0.32 * z, H * 0.56 * z], fade(t, 3.5, 0.5)); }
    else cover('didymosOrbit1', { k: (t - 8) / 10 });
    topShade(0.7, 0.35);
    L.tag(T('2022 · 다트(DART)'), fade(t, 0));
    box(T('소행성에 일부러 부딪치기'), W / 2, H * 0.1, fade(t, 1), 42);
    if (t >= 3.5 && t < 8) note(T('부딪치기 직전의 디모르포스'), W / 2, H * 0.2, fade(t, 4), 34, CYAN);
    if (t >= 8) box(T('도는 길이 바뀜 · 한 바퀴 11시간 55분 → 11시간 23분'), W / 2, H * 0.2, fade(t, 8.3), 38, GREEN);
    L.credit(T(t < 3.5 ? NASA + ' (다트 발사, 2021)' : t < 8 ? '사진: NASA, Eydeet' + COMMONS : '그림: NASA/JPL-Caltech'));
  } },
  // 29: is there a real end for Earth? There is.
  { at: 29, draw({ t }) {
    cover('earth1', { k: t / 10 });
    note(T('지구에 진짜 종말은?'), W / 2, H * 0.1, fade(t, 0.3), 52, GOLD);
    L.credit(T(NASA + '/GSFC'));
  } },
  // 30: in about 5 billion years the Sun swells up; Earth may or may not be swallowed, but life can hardly survive.
  { at: 30, draw({ t }) {
    L.sky(1, t);
    const g = ease(clamp((t - 2) / 6)), r = lerp(60, 560, g);
    const c = X(); c.save(); c.globalAlpha = 0.95;
    const gr = c.createRadialGradient(W * 0.25, H * 0.42, r * 0.1, W * 0.25, H * 0.42, r);
    gr.addColorStop(0, lerp(0, 1, g) > 0.5 ? '#ffb070' : '#fff6c0'); gr.addColorStop(0.7, g > 0.5 ? '#ff6a2a' : '#ffc040'); gr.addColorStop(1, 'rgba(255,80,20,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(W * 0.25, H * 0.42, r, 0, 7); c.fill(); c.restore();
    ball(W * 0.78, H * 0.42, 26, 1, '#7fb6ff', '#1d4aa8');
    note(T('지구'), W * 0.78, H * 0.52, 1, 30, CYAN);
    box(T('약 50억 년 뒤'), W * 0.7, H * 0.12, fade(t, 0.3), 44, GOLD);
    note(T('태양이 연료를 거의 다 쓰고 부풀어 오른다'), W * 0.66, H * 0.66, fade(t, 2.5), 34);
    note(T('지구에서 생명이 살아남기 어렵다'), W * 0.66, H * 0.74, fade(t, 6), 34, RED);
    L.credit(T('그림: 단순하게 그린 것 (크기와 거리는 실제 비율이 아님)'));
  } },
  // 31: not a prophecy, but the life of stars learned from countless stars in the sky.
  { at: 31, draw({ t }) {
    cover(t < 5 ? 'ringNebula1' : 'helix1', { k: (t % 5) / 8 });
    topShade(0.7, 0.35);
    box(T('예언이 아니라, 수많은 별을 보고 알아낸 별의 일생'), W / 2, H * 0.08, fade(t, 0.5), 40);
    note(T(t < 5 ? '태양 같은 별이 마지막에 벗어낸 가스' : '나선 성운'), W / 2, H * 0.18, fade(t, 1.5), 32, CYAN);
    L.credit(T(t < 5 ? NASA + ' (제임스 웹, 남쪽 고리 성운)' : NASA + '/JPL-Caltech (나선 성운)'));
  } },
  // 32: the 1910 comet, Nibiru, 2012, the planets in a row: all had a date, and every date passed.
  { at: 32, draw({ t }) {
    L.sky(1, t);
    const items = [['halley1910a', '1910 · 혜성'], ['nightSky1', '니비루'], ['chichen2012a', '2012'], ['planetsAlign1', '행성의 줄']];
    items.forEach(([n, s], i) => {
      const bx = W * (0.02 + i * 0.245), r = framed(n, [bx, H * 0.18, W * 0.225, H * 0.36], fade(t, i * 0.8));
      note(T(s), bx + W * 0.1125, H * 0.13, fade(t, i * 0.8), 32, GOLD);
      if (r) stamp(T('지나감'), r[0] + r[2] / 2, r[1] + r[3] / 2, clamp((t - 4 - i * 0.4) / 0.5), -0.15, 40);
    });
    L.credit(T('사진: Lowell Obs./NOIRLab (CC BY 4.0) · NASA · Marysol* (CC BY-SA 2.0) · Dave Jones (CC BY 4.0)'));
  } },
  // 33: next time someone says the world will end, ask for the date: it will change anyway. Fade.
  { at: 33, draw({ t, dur }) {
    const out = clamp((dur - t) / 2.5);
    L.sky(out, t);
    if (has('earth1')) {
      const d = H * (0.66 + 0.035 * clamp(t / 10)), cx = W / 2, cy = H * 0.64, c = X();
      c.save(); c.beginPath(); c.arc(cx, cy, d * 0.43, 0, 7); c.clip();
      L.fit(IMG.earth1, { box: [cx - d / 2, cy - d / 2, d, d], cover: true, alpha: out }); c.restore();
    }
    note(T('누가 세상이 끝난다고 하면'), W / 2, H * 0.08, fade(t, 0.5) * out, 44);
    L.text(T('「그게 언제예요?」'), W / 2, H * 0.18, { size: 84, color: GOLD, alpha: fade(t, 2) * out });
    note(T('어차피 또 바뀔 테니까'), W / 2, H * 0.28, fade(t, 4.5) * out, 40, CYAN);
    L.credit(T(NASA + '/GSFC'), out);
  } },
];

function figure(big, small, x, y, a = 1, color = GOLD, size = 72) {
  if (a <= 0) return;
  L.text(big, x, y, { size, color, alpha: a });
  if (small) L.text(small, x, y + size * 0.86, { size: 32, weight: 600, alpha: a });
}
