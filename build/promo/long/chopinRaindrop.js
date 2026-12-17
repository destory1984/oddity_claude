// The long video of Chopin's "Raindrop" Prelude in D-flat major, Op. 28 No. 15, played by Vladimir de Pachmann
// from a Duo-Art roll, the first of the "legendary pianists" videos after Rachmaninoff's own Elegie and Barcarolle
// (the user, 2026-12-18: "쇼팽 「빗방울 전주곡」", "1번으로 하고 구워").
// 하린 curls up in the same sleeping quarters and watches rain across the solar system: Earth's rain clouds, the
// sulfuric-acid clouds of Venus, Jupiter's storms, Titan's methane rain, then Earth again. The twist: water that
// falls as rain all the way to the ground has been found only on Earth.
// Storyboard: assets/promo/long/chopinRaindrop/storyboard-ko.md. Same two passes as the Rachmaninoff videos
// (render.cjs plain -> bg.mp4, OVERLAY=1 -> the words; window.py compose puts them in art/window.png).
// Music: Duo-Art roll 015 (Aeolian, London; roll date 1921 in the Smythe list), the Prelude played by de Pachmann
// (scan by Terry Smythe), rendered on the bitKlavier Grand Steinway D samples (CC BY 4.0) with the roll's own
// timing, velocity and pedal (assets/promo/long/chopinRaindrop/raindrop.wav, 274.8 s, last note at 266.6 s).
// Pictures: NASA (public domain), portraits from Wikimedia Commons (public domain), a pianola by Thomas Quine
// (CC BY 2.0). Sources in THIRD-PARTY.md. No voice: ko-timing.json holds one empty line.
const { W, H, clamp, lerp, IMG, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const BOX = window.BOX || { x: 0, y: 0, w: W, h: H };
const TOTAL = (L.lines && window.TOTAL_HINT) || 276;
const XF = 4;  // seconds of a cross-fade, centred on each change
const END = 263.5;  // the end card

// Each picture from t0 to t1. The changes sit on the roll's own pauses and turns: the dark C-sharp minor middle
// starts at 80 s and swells most at 152 s, settles at 175 s, the first theme returns at 213 s, the lone raindrop
// notes start at 229 s, the last chord dies at 262.5 s.
// a / b: where the view starts and ends: centre (cx, cy) and zoom (1 = the picture just covers the frame).
const SHOTS = [
  { im: 'rd1Storm', t0: 0, t1: 2, a: [0.5, 0.5, 1.0], b: [0.5, 0.5, 1.02] },  // the title card (thumbnail)
  { im: 'rd0Pachmann', t0: 2, t1: 7, xf: 1.2, a: [0.5, 0.36, 0.62], b: [0.5, 0.34, 0.68],
    say: '블라디미르 드 파흐만이 남긴 연주입니다 (1921년 피아노 롤)', sayAt: [2.8, 6.9] },
  { im: 'rd0Roll', t0: 7, t1: 12, a: [0.52, 0.40, 3.2], b: [0.52, 0.40, 3.5],
    say: '녹음 대신, 그의 연주를 종이 롤에 구멍으로 새겨 두었습니다', sayAt: [7.6, 11.9], credit: 'Thomas Quine (CC BY 2.0)' },
  { im: 'rd1Storm', t0: 12, t1: 45, a: [0.5, 0.5, 1.0], b: [0.46, 0.55, 1.25],
    place: '지구의 비구름 · 국제우주정거장 2016', say: '쇼팽이 마요르카섬의 비 오는 날 썼다는 이야기가 전해지는 곡입니다', credit: 'NASA' },
  { im: 'rd2Ocean', t0: 45, t1: 80, a: [0.55, 0.55, 1.05], b: [0.62, 0.55, 1.3],
    place: '바다 위의 구름 · 국제우주정거장 2016', say: '바다의 물이 구름이 되었다가, 비가 되어 다시 땅과 바다로 내려옵니다', credit: 'NASA' },
  { im: 'rd3Venus', t0: 80, t1: 135, a: [0.5, 0.5, 0.62], b: [0.5, 0.5, 0.78],
    place: '금성 · 마리너 10호 1974', say: '금성의 구름은 황산 방울입니다. 그 비는 땅에 닿기 전에 말라 버립니다', credit: 'NASA/JPL-Caltech/Kevin M. Gill' },
  { im: 'rd4Jupiter', t0: 135, t1: 175, a: [0.5, 0.6, 1.0], b: [0.55, 0.66, 1.35],
    place: '목성 북쪽의 폭풍 · 주노 2017', say: '목성에는 지구보다 훨씬 큰 폭풍이 있고, 그 안에서 번개도 칩니다', credit: 'NASA/JPL-Caltech/SwRI/MSSS/Gerald Eichstädt/Seán Doran' },
  { im: 'rd5Titan', t0: 175, t1: 213, a: [0.5, 0.5, 0.75], b: [0.47, 0.5, 0.95],
    place: '토성의 달 타이탄의 구름 · 카시니', say: '타이탄에는 메탄 비가 내려 땅까지 닿습니다', credit: 'NASA/JPL-Caltech/Space Science Institute' },
  { im: 'rd6Earth', t0: 213, t1: 229, a: [0.5, 0.55, 1.0], b: [0.5, 0.6, 1.15],
    place: '다시 지구 · 국제우주정거장 2016', say: '물로 된 비가 땅까지 내리는 곳은, 지금까지 지구뿐입니다', sayFrom: 215, credit: 'NASA' },
  { im: 'rd7Sunrise', t0: 229, t1: 262.5, a: [0.5, 0.5, 1.0], b: [0.5, 0.52, 1.2],
    place: '우주정거장에서 본 해돋이 · 2011', say: '오늘 창밖에 빗소리가 들린다면, 태양계에서 아주 드문 소리입니다', sayAt: [238, 260.5], credit: 'NASA' },
  { im: 'rd9Chopin', t0: 262.5, t1: TOTAL + 1, a: [0.5, 0.3, 0.66], b: [0.5, 0.3, 0.7] },
];
const ez = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
// s.xf: a shorter cross-fade, starting on the change (the portrait waits for the title card to go).
const fadeIn = (s, t) => (s.t0 === 0 ? 1 : s.xf ? ez((t - s.t0) / s.xf) : ez((t - (s.t0 - XF / 2)) / XF));

// The view of a shot at time t: the picture covers the frame at zoom 1; below 1 it shows more, on black.
function viewOf(s, t) {
  const im = IMG[s.im], u = ez((t - s.t0) / (s.t1 - s.t0));
  const cover = Math.min(1, (im.naturalHeight / im.naturalWidth) * (W / H));  // the widest view that still fills the height
  const [cx, cy, z] = [0, 1, 2].map((i) => lerp(s.a[i], s.b[i], u));
  const half = cover / z / 2, hh = half * (im.naturalWidth / im.naturalHeight) * (H / W);
  const keep = (v, m) => (m >= 0.5 ? 0.5 : clamp(v, m, 1 - m));
  return { im, cx: keep(cx, half), cy: keep(cy, hh), vw: cover / z };
}

function pictures(t) {
  const c = X(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  SHOTS.forEach((s) => {
    if (t < (s.xf ? s.t0 : s.t0 - XF / 2) || t > s.t1 + XF / 2) return;
    const v = viewOf(s, t);
    L.view(v.im, { cx: v.cx, cy: v.cy, vw: v.vw, alpha: fadeIn(s, t) });
  });
}

// The title card on the first second and a half, which is also the thumbnail: over the screen, the words and a
// small round portrait of Chopin.
function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  const f = (z) => (L.lang === 'ko' ? `400 ${z}px Jalnan, sans-serif` : `900 ${z}px ${L.font}`);
  const say = (parts, x, y, size) => {
    c.font = f(size); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    for (const [t, col] of parts) {
      c.strokeStyle = '#0a0f35'; c.lineWidth = size * 0.2; c.strokeText(t, x, y);
      c.fillStyle = col; c.fillText(t, x, y);
      x += c.measureText(t).width;
    }
  };
  const x = BOX.x + 44;
  say([[T('1921년 파흐만 연주'), '#fff']], x, BOX.y + 120, 68);
  say([[T('쇼팽 '), '#fff'], [T('빗방울'), '#ffd400']], x, BOX.y + 270, 106);
  // the portrait in a white ring at the screen's lower left (Chopin's face sits near 45 % across, 27 % down)
  const im = IMG.rd9Chopin, r = 120, px = x + r + 6, py = BOX.y + BOX.h - r - 40;
  c.save(); c.beginPath(); c.arc(px, py, r, 0, 7); c.clip();
  const sc = (2 * r) / (im.naturalWidth * 0.5);
  c.drawImage(im, px - 0.45 * im.naturalWidth * sc, py - 0.27 * im.naturalHeight * sc, im.naturalWidth * sc, im.naturalHeight * sc);
  c.restore();
  c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(px, py, r, 0, 7); c.stroke();
  c.restore();
}

function musicTag(at, x, y) {
  const a = clamp(Math.min(at - 12.5, 24 - at) / 1.2);
  if (a <= 0) return;
  L.text(T('♪ 프레데리크 쇼팽 · 빗방울 전주곡 Op.28 No.15 (1839)'), x, y, { size: 28, weight: 600, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a });
  L.text(T('그 기록을 지금의 피아노로 다시 칩니다'), x, y + 48, { size: 24, weight: 500, align: 'left', color: 'rgba(255,255,255,0.8)', back: 'rgba(0,0,0,0.4)', alpha: a });
}

function words(t) {
  thumbCard(clamp((1.6 - t) / 0.5));
  musicTag(t, BOX.x + 36, BOX.y + 56);
  // Under the screen, all through: who plays.
  const ca = clamp((t - 2.5) / 1.5) * clamp((TOTAL - 1.5 - t) / 1.0);
  L.text(T('연주 블라디미르 드 파흐만 (1921년 피아노 롤)'), BOX.x + BOX.w, BOX.y + BOX.h + 34, { size: 24, weight: 600, align: 'right', color: 'rgba(255,255,255,0.88)', back: 'rgba(0,0,0,0.45)', alpha: ca });
  SHOTS.forEach((s, i) => {
    if (i === 0) return;
    const s0 = s.xf || s.sayAt ? s.t0 : s.t0 + XF / 2, e = s.sayAt ? s.t1 : s.t1 - XF / 2;
    if (t < s0 || t > e) return;
    const a = clamp(Math.min(t - s0 - 0.3, e - t) / 1.2);
    const pf = Math.max(s0, 24.5);  // the first place name waits for the music tag to go
    const pa = clamp(Math.min(t - pf - 0.3, e - t) / 1.2);
    if (s.place && pa > 0) L.text(T(s.place), BOX.x + 36, BOX.y + 56, { size: 30, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: pa, color: GOLD });
    if (s.credit) L.text(s.credit, BOX.x + BOX.w - 30, BOX.y + BOX.h - 30, { size: 17, weight: 500, align: 'right', back: 'rgba(0,0,0,0.45)', alpha: a });
    const from = s.sayAt ? s.sayAt[0] : s.sayFrom || (s.place ? s0 + 3 : s0), to = s.sayAt ? s.sayAt[1] : e - 2;
    const sa = clamp(Math.min(t - from, to - t) / (s.sayAt ? 0.5 : 1.2));
    if (s.say && sa > 0) L.text(T(s.say), BOX.x + BOX.w / 2, BOX.y + BOX.h - 92, { size: 30, weight: 600, back: 'rgba(0,0,0,0.55)', alpha: sa });
  });
  // The end card over Chopin's portrait.
  const ea = clamp((t - END) / 1.5);
  if (ea > 0) {
    L.text(T('작곡 프레데리크 쇼팽 (1810 → 1849)'), BOX.x + BOX.w / 2, BOX.y + BOX.h - 156, { size: 36, back: 'rgba(0,0,0,0.5)', color: GOLD, alpha: ea });
    L.text(T('연주 블라디미르 드 파흐만 (1848 → 1933)'), BOX.x + BOX.w / 2, BOX.y + BOX.h - 92, { size: 36, back: 'rgba(0,0,0,0.5)', color: GOLD, alpha: ea });
  }
}

window.SCENES = [
  { at: 1, draw({ at }) { if (L.overlay) words(at); else pictures(at); } },
];
