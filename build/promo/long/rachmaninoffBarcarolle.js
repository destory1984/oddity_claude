// The long video of Rachmaninoff's Barcarolle in G minor, Op. 10 No. 3, played by Rachmaninoff himself, the
// second of the "his own playing" videos after rachmaninoffElegie.js (the user, 2026-12-17: "라흐마니노프
// 「뱃노래」 Op.10 No.3로 하자", "1번으로 하고 구워").
// 하린 curls up in the same sleeping quarters and watches the oceans of the solar system: Earth's sea, Europa
// and Enceladus with oceans under the ice, and Titan, the only other world with liquid seas on its surface.
// The twist for a boat song: there is one more world where a boat could float.
// Storyboard: assets/promo/long/rachmaninoffBarcarolle/storyboard-ko.md. Same two passes as the Elegie
// (render.cjs plain -> bg.mp4, OVERLAY=1 -> the words; window.py compose puts them in art/window.png).
// Music: Ampico roll 57604 (roll copyright 1922; no recording date is known), Barcarolle played by
// Rachmaninoff (scan by Terry Smythe), rendered on the bitKlavier Grand Steinway D samples (CC BY 4.0) with the
// roll's own timing, velocity and pedal (assets/promo/long/rachmaninoffBarcarolle/barcarolle.wav, 232.6 s).
// Pictures: NASA (public domain), Library of Congress portraits (public domain), a pianola by Thomas Quine
// (CC BY 2.0). Sources in THIRD-PARTY.md. No voice: ko-timing.json holds one empty line.
const { W, H, clamp, lerp, IMG, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const BOX = window.BOX || { x: 0, y: 0, w: W, h: H };
const TOTAL = (L.lines && window.TOTAL_HINT) || 240;
const XF = 4;  // seconds of a cross-fade, centred on each change

// Each picture from t0 to t1 (the changes sit on the music's quiet moments, measured on barcarolle.wav).
// a / b: where the view starts and ends: centre (cx, cy) and zoom (1 = the picture just covers the frame).
const SHOTS = [
  { im: 'bc2Europa', t0: 0, t1: 2, a: [0.5, 0.42, 1.0], b: [0.5, 0.42, 1.02] },  // the title card (thumbnail)
  { im: 'bc0Rach1921', t0: 2, t1: 7, xf: 1.2, a: [0.5, 0.36, 1.0], b: [0.5, 0.34, 1.08],
    say: '라흐마니노프가 직접 친 연주입니다 (1922년에 나온 기록)', sayAt: [2.8, 6.9] },
  { im: 'bc0Roll', t0: 7, t1: 12, a: [0.52, 0.40, 3.2], b: [0.52, 0.40, 3.5],
    say: '녹음 대신, 그가 누른 건반을 종이에 구멍으로 새겨 두었습니다', sayAt: [7.6, 11.9], credit: 'Thomas Quine (CC BY 2.0)' },
  { im: 'bc1Ocean', t0: 12, t1: 44.5, a: [0.5, 0.5, 1.0], b: [0.56, 0.58, 1.22],
    place: '지구의 바다 · 국제우주정거장 2012', say: '지구는 겉의 70%가 바다로 덮여 있습니다', credit: 'NASA' },
  { im: 'bc2Europa', t0: 44.5, t1: 100, a: [0.5, 0.5, 1.0], b: [0.44, 0.6, 1.3],
    place: '목성의 달 유로파 · 갈릴레오', say: '얼음 껍질 밑에, 지구의 바다를 모두 합친 것보다 물이 많은 바다가 있다고 봅니다', credit: 'NASA/JPL-Caltech/SETI Institute' },
  { im: 'bc3Enceladus', t0: 100, t1: 145.5, a: [0.5, 0.62, 1.1], b: [0.55, 0.7, 1.4],
    place: '토성의 달 엔켈라두스 · 카시니 2014', say: '남극의 틈에서 물과 얼음 알갱이가 우주로 뿜어져 나옵니다', credit: 'NASA/JPL-Caltech/Space Science Institute' },
  { im: 'bc4TitanSeas', t0: 145.5, t1: 197.5, a: [0.7, 0.55, 2.0], b: [0.72, 0.5, 2.4],
    place: '타이탄 북극의 바다 · 카시니 레이더 (색을 입힘)', say: '지구 말고 겉에 바다가 확인된 유일한 곳, 물이 아닌 메탄의 바다입니다', credit: 'NASA/JPL-Caltech/ASI/USGS' },
  { im: 'bc5Glint', t0: 197.5, t1: 222, a: [0.5, 0.55, 1.0], b: [0.48, 0.63, 1.5],
    place: '타이탄 · 카시니 2012 (적외선)', say: '타이탄의 메탄 바다에 햇빛이 반사되어 반짝입니다', credit: 'NASA/JPL-Caltech/University of Arizona/University of Idaho' },
  { im: 'bc6Titan', t0: 222, t1: 231, a: [0.45, 0.4, 1.0], b: [0.38, 0.4, 1.25],
    place: '토성 앞을 지나는 타이탄 · 카시니 2011', say: '배를 띄울 수 있는 세계가 하나 더 있습니다', sayAt: [224.5, 230.6], credit: 'NASA/JPL-Caltech/Space Science Institute' },
  { im: 'bc9Rach1923', t0: 231, t1: TOTAL + 1, a: [0.5, 0.34, 1.0], b: [0.5, 0.32, 1.05] },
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
    const map = L.view(v.im, { cx: v.cx, cy: v.cy, vw: v.vw, alpha: fadeIn(s, t) });
    if (s.earth && t > s.ring[0] && t < s.ring[1] + 1) {  // a thin gold circle round Earth, drawn in, then fading
      const [x, y] = map(s.earth[0], s.earth[1]);
      const k = clamp((t - s.ring[0]) / 1.5), a = clamp((s.ring[1] + 1 - t) / 1.0);
      c.save(); c.globalAlpha = a; c.strokeStyle = GOLD; c.lineWidth = 5; c.shadowColor = 'rgba(0,0,0,0.8)'; c.shadowBlur = 10;
      c.beginPath(); c.arc(x, y, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ez(k)); c.stroke(); c.restore();
    }
  });
}

// The title card on the first second and a half, which is also the thumbnail: over the screen, the words and a
// small round portrait.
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
  say([[T('1922년 본인 연주'), '#fff']], x, BOX.y + 120, 68);
  say([[T('라흐마니노프 '), '#fff'], [T('뱃노래'), '#ffd400']], x, BOX.y + 270, 106);
  // the portrait in a white ring at the screen's lower left
  const im = IMG.bc9Rach1923, r = 120, px = x + r + 6, py = BOX.y + BOX.h - r - 40;
  c.save(); c.beginPath(); c.arc(px, py, r, 0, 7); c.clip();
  const sc = (2 * r) / (im.naturalWidth * 0.62);
  c.drawImage(im, px - 0.5 * im.naturalWidth * sc, py - 0.36 * im.naturalHeight * sc, im.naturalWidth * sc, im.naturalHeight * sc);
  c.restore();
  c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(px, py, r, 0, 7); c.stroke();
  c.restore();
}

function musicTag(at, x, y) {
  const a = clamp(Math.min(at - 12.5, 24 - at) / 1.2);
  if (a <= 0) return;
  L.text(T('♪ 세르게이 라흐마니노프 · 뱃노래 Op.10 No.3 (1894)'), x, y, { size: 28, weight: 600, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a });
  L.text(T('그 기록을 지금의 피아노로 다시 칩니다'), x, y + 48, { size: 24, weight: 500, align: 'left', color: 'rgba(255,255,255,0.8)', back: 'rgba(0,0,0,0.4)', alpha: a });
}

function words(t) {
  thumbCard(clamp((1.6 - t) / 0.5));
  musicTag(t, BOX.x + 36, BOX.y + 56);
  // Under the screen, all through: who plays.
  const ca = clamp((t - 2.5) / 1.5) * clamp((TOTAL - 1.5 - t) / 1.0);
  L.text(T('연주 라흐마니노프 본인 (1922년 기록)'), BOX.x + BOX.w, BOX.y + BOX.h + 34, { size: 24, weight: 600, align: 'right', color: 'rgba(255,255,255,0.88)', back: 'rgba(0,0,0,0.45)', alpha: ca });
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
  // The end card over the last portrait.
  const ea = clamp((t - 232.5) / 1.5);
  if (ea > 0) {
    L.text(T('작곡 · 연주'), BOX.x + BOX.w / 2, BOX.y + BOX.h - 156, { size: 30, weight: 600, back: 'rgba(0,0,0,0.5)', alpha: ea });
    L.text(T('세르게이 라흐마니노프 (1873 → 1943)'), BOX.x + BOX.w / 2, BOX.y + BOX.h - 92, { size: 44, back: 'rgba(0,0,0,0.5)', color: GOLD, alpha: ea });
  }
}

window.SCENES = [
  { at: 1, draw({ at }) { if (L.overlay) words(at); else pictures(at); } },
];
