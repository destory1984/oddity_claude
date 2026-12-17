// The long video of Rachmaninoff's Elegie Op. 3 No. 1 played by Rachmaninoff himself (the user, 2026-12-17:
// "엘레지로 하자, 콘티 다시 짜 와", "라흐마니노프 본인의 연주라는걸 강조해봐", "침실", "B로 하자").
// 하린 curls up in her sleeping quarters on the station and watches, on the wall screen, the pictures the
// probes took as they left Earth behind and looked back: Earth and the Moon, Jupiter, Saturn, Saturn backlit
// with Earth a dot under its rings, Neptune's crescent, Pluto's glowing haze, and the Pale Blue Dot.
// Storyboard: assets/promo/long/rachmaninoffElegie/storyboard-ko.md.
// Two passes of this one script (render.cjs), as in satieGnossienne.js:
//   a plain run draws only the pictures, full frame, sliding slowly and cross-fading (bg.mp4, which
//   window.py compose fits into the painted screen of art/window.png);
//   OVERLAY=1 draws the words on a transparent canvas, inside the screen's box (window.BOX from data.js).
// The playing is the point (the only Elegie by its composer): the first ten seconds show Rachmaninoff and a
// piano roll, a corner line names him all through, and the end card names him again. The words never say
// "피아노 롤" (the user, 2026-12-17: "피아노 롤이 뭔지.. 일반인은 몰라"): 1928, his own playing, keys punched in paper.
// Music: Ampico roll 69253, Elegie played by Rachmaninoff (scan by Terry Smythe), rendered on the bitKlavier
// Grand Steinway D samples (CC BY 4.0) with the roll's own timing, velocity and pedal
// (assets/promo/long/rachmaninoffElegie/elegie.wav, 280.4 s; build: chopinBallade/h47/render-bk.py).
// Pictures: NASA (public domain), Library of Congress portraits (public domain), a pianola by Thomas Quine
// (CC BY 2.0). Sources in THIRD-PARTY.md. No voice: ko-timing.json holds one empty line.
const { W, H, clamp, lerp, IMG, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const BOX = window.BOX || { x: 0, y: 0, w: W, h: H };
const TOTAL = (L.lines && window.TOTAL_HINT) || 289;
const XF = 4;  // seconds of a cross-fade, centred on each change

// Each picture from t0 to t1 (the changes sit on the music's quiet moments, measured on elegie.wav).
// a / b: where the view starts and ends: centre (cx, cy) and zoom (1 = the picture just covers the frame).
// earth: where Earth is in the picture (fractions), circled in the bg pass from ring[0] to ring[1].
const SHOTS = [
  { im: 'el5Smile', t0: 0, t1: 2, a: [0.5, 0.55, 1.25], b: [0.5, 0.55, 1.27] },  // the title card (thumbnail)
  { im: 'el0Rach1921', t0: 2, t1: 7, xf: 1.2, a: [0.5, 0.36, 1.0], b: [0.5, 0.34, 1.08],
    say: '1928년, 라흐마니노프가 직접 친 연주입니다', sayAt: [2.8, 6.9] },
  { im: 'el0Roll', t0: 7, t1: 12, a: [0.52, 0.40, 3.2], b: [0.52, 0.40, 3.5],
    say: '녹음 대신, 그가 누른 건반을 종이에 구멍으로 새겨 두었습니다', sayAt: [7.6, 11.9], credit: 'Thomas Quine (CC BY 2.0)' },
  { im: 'el1Orion', t0: 12, t1: 29.75, a: [0.55, 0.42, 1.0], b: [0.76, 0.26, 1.7],
    place: '아르테미스 1호 · 2022', say: '오리온 우주선이 달 너머에서 돌아본 달과 지구입니다', credit: 'NASA' },
  { im: 'el2Voyager1977', t0: 29.75, t1: 48.25, a: [0.5, 0.5, 0.42], b: [0.5, 0.5, 0.5],
    place: '보이저 1호 · 1977', say: '지구와 달이 한 장에 함께 찍힌 첫 사진입니다', credit: 'NASA/JPL' },
  { im: 'el3Jupiter', t0: 48.25, t1: 104, a: [0.5, 0.40, 1.0], b: [0.45, 0.62, 1.12],
    place: '목성 · 카시니 2000', say: '지구가 1,300개 넘게 들어가는 크기입니다', credit: 'NASA/JPL/University of Arizona' },
  { im: 'el4Saturn', t0: 104, t1: 143.75, a: [0.55, 0.5, 1.0], b: [0.58, 0.45, 1.15],
    place: '토성 · 카시니 2013', say: '고리는 지구 몇 개가 들어갈 만큼 넓지만, 얇은 곳은 두께가 10미터 남짓입니다', credit: 'NASA/JPL-Caltech/Space Science Institute' },
  { im: 'el5Smile', t0: 143.75, t1: 188.75, a: [0.5, 0.5, 1.0], b: [0.58, 0.62, 2.0],
    earth: [0.614, 0.7226], ring: [163, 186],
    place: '해를 등진 토성 · 카시니 2013', say: '동그라미 속 작은 점이 14억 km 떨어진 지구입니다', sayFrom: 163, credit: 'NASA/JPL-Caltech/Space Science Institute' },
  { im: 'el6Neptune', t0: 188.75, t1: 230.25, a: [0.45, 0.42, 1.0], b: [0.5, 0.5, 1.1],
    place: '해왕성과 트리톤 · 보이저 2호 1989', say: '보이저 2호가 마지막으로 들른 행성을 떠나며 돌아본 모습입니다', credit: 'NASA/JPL' },
  { im: 'el7Pluto', t0: 230.25, t1: 261.25, a: [0.5, 0.5, 1.0], b: [0.55, 0.5, 1.12],
    place: '명왕성 · 뉴호라이즌스 2015', say: '해를 등진 명왕성 둘레로 얇은 대기가 빛납니다', credit: 'NASA/JHUAPL/SwRI' },
  { im: 'el8PaleDot', t0: 261.25, t1: 281, a: [0.56, 0.52, 1.0], b: [0.5946, 0.5196, 1.5],
    earth: [0.5946, 0.5196], ring: [266, 279],
    place: '창백한 푸른 점 · 보이저 1호 1990', say: '60억 km 밖에서 본 지구입니다', credit: 'NASA/JPL-Caltech' },
  { im: 'el9Rach1923', t0: 281, t1: TOTAL + 1, a: [0.5, 0.34, 1.0], b: [0.5, 0.32, 1.05] },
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
  say([[T('1928년 본인 연주'), '#fff']], x, BOX.y + 120, 68);
  say([[T('라흐마니노프 '), '#fff'], [T('엘레지'), '#ffd400']], x, BOX.y + 270, 106);
  // the portrait in a white ring at the screen's lower left
  const im = IMG.el9Rach1923, r = 120, px = x + r + 6, py = BOX.y + BOX.h - r - 40;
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
  L.text(T('♪ 세르게이 라흐마니노프 · 엘레지 Op.3 No.1 (1892)'), x, y, { size: 28, weight: 600, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a });
  L.text(T('그 기록을 지금의 피아노로 다시 칩니다'), x, y + 48, { size: 24, weight: 500, align: 'left', color: 'rgba(255,255,255,0.8)', back: 'rgba(0,0,0,0.4)', alpha: a });
}

function words(t) {
  thumbCard(clamp((1.6 - t) / 0.5));
  musicTag(t, BOX.x + 36, BOX.y + 56);
  // Under the screen, all through: who plays.
  const ca = clamp((t - 2.5) / 1.5) * clamp((TOTAL - 1.5 - t) / 1.0);
  L.text(T('연주 라흐마니노프 본인 (1928년 기록)'), BOX.x + BOX.w, BOX.y + BOX.h + 34, { size: 24, weight: 600, align: 'right', color: 'rgba(255,255,255,0.88)', back: 'rgba(0,0,0,0.45)', alpha: ca });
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
  const ea = clamp((t - 282.5) / 1.5);
  if (ea > 0) {
    L.text(T('작곡 · 연주'), BOX.x + BOX.w / 2, BOX.y + BOX.h - 156, { size: 30, weight: 600, back: 'rgba(0,0,0,0.5)', alpha: ea });
    L.text(T('세르게이 라흐마니노프 (1873 → 1943)'), BOX.x + BOX.w / 2, BOX.y + BOX.h - 92, { size: 44, back: 'rgba(0,0,0,0.5)', color: GOLD, alpha: ea });
  }
}

window.SCENES = [
  { at: 1, draw({ at }) { if (L.overlay) words(at); else pictures(at); } },
];
