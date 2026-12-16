// The long video 「태양계 밖에서 온 손님 셋」 (assets/codex/guestsLong/final-ko.md, 38 lines, 이본's voice), drawn by
// build/promo/long/render.cjs: window.SCENES, each from a read line (at) until the next scene's line.
// The user asked for it on 2026-12-16 ("성간 혜성 대본부터 짜") and picked the Rubin photo of 3I/ATLAS as the
// thumbnail on 12-17 ("썸네일은 루빈 사진으로 하고 장면 짜").
// Real pictures (sources in assets/promo/interstellar-img/SOURCES.md and THIRD-PARTY.md): ESO, NOIRLab/Gemini,
// Rubin, NASA/ESA Hubble and Webb, HiRISE, Pan-STARRS, Avi Loeb's portrait, the covers of his book (the user
// OK'd a few seconds with a credit, 12-16) and the first pages of two papers. Drawings: the open path through
// the Solar System, the tumbling cigar and its light curve, the planets' plane, the Sun in the way, the
// comparison table, the narrow and the wide eye on the sky.
const { W, H, clamp, ease, lerp, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
// On-screen words in other languages: build/promo/long/guestsLong-i18n.json (Korean → en, ja, zh), when made.
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const has = (n) => !!IMG[n];
const cover = (n, o = {}) => (has(n) ? L.fit(IMG[n], { k: 0, zoom: 0.08, ...o }) : L.sky(1));
const black = () => { const c = X(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); };
const RED = 'rgb(255,120,90)';
const DIM = 'rgba(255,255,255,0.55)';

function figure(big, small, x, y, a = 1, color = GOLD, size = 72) {
  if (a <= 0) return;
  L.text(big, x, y, { size, color, alpha: a });
  if (small) L.text(small, x, y + size * 0.86, { size: 32, weight: 600, alpha: a });
}
function shade(a = 0.55) { const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }
function topShade(a = 0.6, to = 0.4) {
  const c = X(), g = c.createLinearGradient(0, 0, 0, H * to);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H * to);
}
function arrow(x0, y0, x1, y1, color, w = 6, a = 1) {
  if (a <= 0) return;
  const c = X(), ang = Math.atan2(y1 - y0, x1 - x0), hl = w * 4;
  c.save(); c.globalAlpha = a; c.strokeStyle = color; c.fillStyle = color; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(ang) * hl * 0.6, y1 - Math.sin(ang) * hl * 0.6); c.stroke();
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - hl * Math.cos(ang - 0.45), y1 - hl * Math.sin(ang - 0.45));
  c.lineTo(x1 - hl * Math.cos(ang + 0.45), y1 - hl * Math.sin(ang + 0.45)); c.closePath(); c.fill(); c.restore();
}
function ball(x, y, r, a, c0, c1) {
  if (a <= 0 || r <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
}
function sun(x, y, r, a = 1) {
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(x, y, 0, x, y, r * 3);
  g.addColorStop(0, 'rgba(255,220,120,0.55)'); g.addColorStop(1, 'rgba(255,200,80,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3, 0, 7); c.fill(); c.restore();
  ball(x, y, r, a, '#fff6c8', '#ffb43a');
}
const earth = (x, y, r, a = 1) => ball(x, y, r, a, '#7fb6ff', '#1d4aa8');
function comet(x, y, r, ang, a = 1, len = 6) { // a head with its tail pointing along ang (radians)
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a;
  const tx = x + Math.cos(ang) * r * len, ty = y + Math.sin(ang) * r * len;
  const g = c.createLinearGradient(x, y, tx, ty); g.addColorStop(0, 'rgba(150,220,255,0.75)'); g.addColorStop(1, 'rgba(150,220,255,0)');
  c.fillStyle = g; c.beginPath();
  c.moveTo(x + Math.cos(ang + 1.57) * r, y + Math.sin(ang + 1.57) * r);
  c.lineTo(tx + Math.cos(ang + 1.57) * r * 1.8, ty + Math.sin(ang + 1.57) * r * 1.8);
  c.lineTo(tx - Math.cos(ang + 1.57) * r * 1.8, ty - Math.sin(ang + 1.57) * r * 1.8);
  c.lineTo(x - Math.cos(ang + 1.57) * r, y - Math.sin(ang + 1.57) * r); c.closePath(); c.fill();
  c.restore();
  ball(x, y, r, a, '#f2fbff', '#6fb4d8');
}
function rock(x, y, r, a = 1) { ball(x, y, r, a, '#c9b8a6', '#5b4a3c'); }
function orbits(cx, cy, rs, a = 1, tilt = 0.32) { // flat ellipses of the planets' orbits
  const c = X(); c.save(); c.globalAlpha = a * 0.5; c.strokeStyle = 'rgba(160,190,255,0.8)'; c.lineWidth = 2;
  for (const r of rs) { c.beginPath(); c.ellipse(cx, cy, r, r * tilt, 0, 0, 7); c.stroke(); }
  c.restore();
}
// An open path past the Sun: points of a hyperbola-like curve, k = 0 → 1 drawn so far.
function openPath(cx, cy, k, a = 1, color = GOLD, dash = true) {
  const c = X(), pts = [];
  for (let i = 0; i <= 80; i++) { const u = -1 + 2 * i / 80; pts.push([cx + 620 * u, cy - 40 - 300 * Math.sqrt(1 + 9 * u * u) + 330]); }
  const n = Math.max(2, Math.round(pts.length * clamp(k)));
  c.save(); c.globalAlpha = a; c.strokeStyle = color; c.lineWidth = 4; if (dash) c.setLineDash([14, 12]);
  c.beginPath(); pts.slice(0, n).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore();
  return pts[n - 1];
}
// A picture with a white frame and a soft shadow, fitted inside a box.
function framed(n, box, a = 1) {
  if (!has(n) || a <= 0) return;
  const im = IMG[n], [bx, by, bw, bh] = box, s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight);
  const w = im.naturalWidth * s, h = im.naturalHeight * s, x = bx + (bw - w) / 2, y = by + (bh - h) / 2, c = X();
  c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 30; c.fillStyle = '#000'; c.fillRect(x, y, w, h); c.restore();
  L.fit(im, { box: [x, y, w, h], cover: true, alpha: a });
  c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.restore();
}
const note = (s, x, y, a = 1, size = 34, color = '#fff') => L.text(s, x, y, { size, weight: 600, color, alpha: a });
const imagine = (a = 1) => L.text(T('상상도'), W - 40, 60, { size: 26, weight: 600, align: 'right', back: 'rgba(0,0,0,0.5)', alpha: a });

function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  const g = c.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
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
  say([[T('태양계 밖에서 온'), '#fff']], 190, 130);
  say([[T('손님 셋'), '#ffd400']], 390, 190);
  c.restore();
}

window.SCENES = [
  // 1: the title over Rubin's 3I/ATLAS (also the thumbnail), then the rumours over the dimmed photo.
  { at: 1, draw({ t, dur }) {
    const sw = 2.2;
    black();
    cover('atlasRubin2', { k: t / dur, zoom: 0.08, ay: 0.3 });
    L.credit(T('사진: NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA'));
    thumbCard(clamp((sw - t) / 0.5));
    const u = clamp((t - sw - 0.3) / 0.6), v = clamp((t - sw - 2.5) / 0.6);
    if (u > 0) shade(0.45 * u);
    note(T('「외계 문명이 보낸 탐사선이다」'), W / 2, H * 0.3, u, 54, GOLD);
    note(T('「니비루를 이끌고 온다」'), W / 2, H * 0.48, v, 54, GOLD);
  } },
  // 2: what they really were: three visitors.
  { at: 2, draw({ t, dur }) {
    black();
    cover('atlasRubin2', { k: 1 + t / dur, zoom: 0.08, ay: 0.3 });
    figure(T('다른 별에서 온 손님'), T('지금까지 확인된 것: 셋'), W / 2, H * 0.12, clamp((t - 0.8) / 0.6));
    L.credit(T('사진: NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA'));
  } },
  // 3: an open path through the Solar System, never to come back.
  { at: 3, draw({ t, dur }) {
    L.sky(1, t);
    const cx = W / 2, cy = H * 0.5;
    orbits(cx, cy, [120, 200, 300, 470], clamp(t / 0.8));
    sun(cx, cy, 34, clamp(t / 0.5));
    const k = clamp((t - 0.6) / Math.max(1, dur - 1.6)), p = openPath(cx, cy, k, 1);
    comet(p[0], p[1], 10, k < 0.5 ? -2.5 : -0.6, k > 0.01 ? 1 : 0, 4);
    note(T('태양에 붙잡히지 않는 길'), W / 2, H * 0.1, clamp((t - 1) / 0.6), 46, GOLD);
    note(T('한 번 스쳐 가고, 다시 오지 않는다'), W / 2, H * 0.18, clamp((t - 2.5) / 0.6), 32);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 4: Pan-STARRS on Haleakala, October 2017.
  { at: 4, draw({ t }) {
    cover('panstarrs1', { k: t / 12 });
    topShade(0.7, 0.45);
    figure(T('2017년 10월'), T('하와이 할레아칼라 · 판스타스 망원경'), W / 2, H * 0.12, clamp((t - 0.4) / 0.6));
    L.credit(T('사진: R. Ratkowski'));
  } },
  // 5: the name.
  { at: 5, draw({ t }) {
    cover('oumuamuaArt1', { k: t / 12 });
    topShade(0.7, 0.45); imagine();
    figure(T('오우무아무아'), T('하와이 말: 먼 곳에서 온 첫 번째 전령'), W / 2, H * 0.12, clamp((t - 0.3) / 0.6), GOLD, 84);
    L.credit(T('그림: ESO/M. Kornmesser'));
  } },
  // 6: found already on its way out.
  { at: 6, draw({ t, dur }) {
    L.sky(1, t);
    const cx = W / 2, cy = H * 0.5;
    orbits(cx, cy, [120, 200, 300, 470], 1);
    sun(cx, cy, 34);
    const k = 0.5 + 0.4 * clamp(t / Math.max(1, dur - 0.5)), p = openPath(cx, cy, k, 1, 'rgba(255,214,120,0.6)');
    ball(p[0], p[1], 9, 1, '#e8d9c8', '#7a6a5a');
    note(T('찾았을 때: 이미 떠나는 중'), W / 2, H * 0.12, clamp((t - 0.6) / 0.6), 48, GOLD);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 7: the real picture: one dot.
  { at: 7, draw({ t }) {
    black();
    if (has('oumuamuaDot1')) L.fit(IMG.oumuamuaDot1, { cover: false, k: 0 });
    const a = clamp((t - 1) / 0.5), c = X();
    c.save(); c.globalAlpha = a; c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, H / 2, 70, 0, 7); c.stroke(); c.restore();
    note(T('실제 사진: 점 하나'), W / 2, H * 0.1, a, 48, GOLD);
    L.credit(T('사진: ESO/K. Meech et al.'));
  } },
  // 8: the light rising and falling ten-fold: a tumbling cigar, length : width = 10 : 1?
  { at: 8, draw({ t, dur }) {
    L.sky(1, t);
    const c = X(), gx = W * 0.08, gw = W * 0.42, gy = H * 0.5, ang = t * 1.4;
    // light curve
    c.save(); c.strokeStyle = CYAN; c.lineWidth = 4; c.beginPath();
    for (let i = 0; i <= 200; i++) { const x = gx + gw * i / 200, ph = i / 200 * 12 - 0 + 0; const y = gy - 120 * Math.abs(Math.cos(ph)) ; if (x > gx + gw * clamp(t / 3)) break; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke(); c.restore();
    note(T('밝기: 몇 시간 사이 열 배 가까이'), gx + gw / 2, gy + 70, clamp(t / 0.6), 32);
    // tumbling bar
    const bx = W * 0.74, by = H * 0.42, len = 300, wid = 30;
    c.save(); c.translate(bx, by); c.rotate(ang);
    const g = c.createLinearGradient(0, -wid, 0, wid); g.addColorStop(0, '#b9a48e'); g.addColorStop(1, '#5a4636');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, len / 2, wid / 2, 0, 0, 7); c.fill(); c.restore();
    note(T('옆면이 보이면 밝고, 끝이 보이면 어둡다'), bx, by + 210, clamp((t - 1.5) / 0.6), 30);
    figure(T('길이 : 폭 = 10 : 1?'), '', bx, H * 0.12, clamp((t - 3) / 0.6), GOLD, 64);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 9: like a spaceship from science fiction; later, maybe a flat pancake.
  { at: 9, draw({ t, dur }) {
    const sw = Math.max(3, dur * 0.6);
    cover('oumuamuaArt2', { k: t / 12 });
    imagine();
    if (t > sw) {
      const a = clamp((t - sw) / 0.6), c = X();
      shade(0.7 * a);
      c.save(); c.globalAlpha = a; c.translate(W / 2, H * 0.45); c.rotate(-0.25 + 0.2 * Math.sin(t));
      const g = c.createRadialGradient(-40, -20, 10, 0, 0, 220); g.addColorStop(0, '#c7b29c'); g.addColorStop(1, '#4e3d30');
      c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 220, 60, 0, 0, 7); c.fill(); c.restore();
      note(T('납작한 팬케이크 모양?'), W / 2, H * 0.15, a, 48, GOLD);
      note(T('어느 쪽이든 직접 찍은 사람은 없다'), W / 2, H * 0.7, clamp((t - sw - 1) / 0.6), 32);
    }
    L.credit(t > sw ? T('그림: 단순하게 그린 것') : T('그림: ESO/M. Kornmesser'));
  } },
  // 10: no tail, yet a little extra push leaving the Sun.
  { at: 10, draw({ t, dur }) {
    // beside an ordinary comet with its tail (the user, 12-17: "다른 혜성들과 비교해봐")
    L.sky(1, t);
    const cx = W * 0.3, cy = H * 0.46;
    sun(cx, cy, 30);
    const k = 0.55 + 0.35 * clamp(t / Math.max(1, dur - 0.5)), p = openPath(cx, cy, k, 1, 'rgba(255,214,120,0.5)');
    const u = clamp((t - 2) / 0.8), a1 = clamp((t - 0.5) / 0.6), a2 = clamp((t - 1) / 0.6);
    ball(p[0] + 30 * u, p[1] - 12 * u, 10, 1, '#e8d9c8', '#7a6a5a');
    note(T('오우무아무아: 꼬리 없음'), cx, H * 0.1, a1, 44);
    arrow(p[0] + 14, p[1] - 6, p[0] + 120, p[1] - 50, RED, 6, u);
    note(T('그런데 조금 더 빨라졌다'), cx, H * 0.74, u, 40, RED);
    framed('haleBopp1', [W * 0.62, H * 0.17, W * 0.26, H * 0.53], a2);
    note(T('보통 혜성: 꼬리 있음'), W * 0.75, H * 0.1, a2, 44, GOLD);
    note(T('헤일-밥 혜성, 1997'), W * 0.75, H * 0.74, a2, 28, DIM);
    L.credit(T('사진: Philipp Salzgeber (CC BY-SA 2.0 AT) · 그림: 단순하게 그린 것'));
  } },
  // 11: Avi Loeb, the 2018 paper, and the book (cover a few seconds with its credit).
  { at: 11, draw({ t, dur }) {
    L.sky(1, t);
    const a1 = clamp(t / 0.6), a2 = clamp((t - 1.5) / 0.6), b = dur * 0.55, a3 = clamp((t - b) / 0.6);
    framed('loebPortrait1', [W * 0.04, H * 0.12, W * 0.26, H * 0.56], a1);
    note(T('아비 로브 (하버드대 천문학자)'), W * 0.17, H * 0.73, a1, 30);
    framed('paperBialyLoeb2018', [W * 0.34, H * 0.16, W * 0.3, H * 0.64], a2);
    note(T('2018 논문: 「태양 빛의 압력이 오우무아무아의 이상한 가속을 설명할 수 있을까?」'), W / 2, H * 0.06, a2 * (1 - a3), 34, GOLD);
    note('Could Solar Radiation Pressure Explain \'Oumuamua\'s Peculiar Acceleration?', W / 2, H * 0.11, a2 * (1 - a3) * (L.lang === 'en' ? 0 : 1), 26, DIM);
    framed('loebBookKo1', [W * 0.7, H * 0.1, W * 0.26, H * 0.6], a3);
    note(T('2021 책 『오무아무아』'), W * 0.83, H * 0.73, a3, 30, GOLD);
    L.credit(a3 > 0.5 ? T('사진: Christopher Michel (CC BY-SA 4.0) · 표지: 쌤앤파커스') : T('사진: Christopher Michel (CC BY-SA 4.0) · 논문: Bialy & Loeb 2018, ApJL'));
  } },
  // 12: the plainer answer of 2023: hydrogen leaking out of the ice.
  { at: 12, draw({ t }) {
    L.sky(1, t);
    const x = W * 0.45, y = H * 0.45, c = X();
    rock(x, y, 120, clamp(t / 0.5));
    c.save(); c.setLineDash([10, 12]); c.lineWidth = 4; c.strokeStyle = 'rgba(200,235,255,0.6)';
    for (let i = 0; i < 5; i++) { const ph = (t * 0.8 + i / 5) % 1, ang = Math.PI + (i - 2) * 0.22; c.globalAlpha = clamp(t / 1) * (1 - ph);
      c.beginPath(); c.moveTo(x + Math.cos(ang) * 130, y + Math.sin(ang) * 130); c.lineTo(x + Math.cos(ang) * (150 + 260 * ph), y + Math.sin(ang) * (150 + 260 * ph)); c.stroke(); }
    c.restore();
    arrow(x + 140, y, x + 330, y, RED, 6, clamp((t - 1.5) / 0.6));
    figure(T('2023년의 풀이'), T('얼음 속 수소가 조용히 빠져나와 밀었다?'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6));
    note(T('눈에 안 보이는 기체'), x - 330, y + 170, clamp((t - 1) / 0.6), 30, CYAN);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 13: 2019, an amateur with a home-built telescope.
  { at: 13, draw({ t }) {
    L.sky(1, t);
    framed('borisovPerson1', [W * 0.08, H * 0.12, W * 0.3, H * 0.6], clamp(t / 0.6));
    figure(T('2019년 8월'), T('겐나디 보리소프 · 아마추어 천문가'), W * 0.66, H * 0.3, clamp((t - 0.6) / 0.6), GOLD, 90);
    note(T('손수 만든 망원경으로'), W * 0.66, H * 0.52, clamp((t - 1.6) / 0.6), 40);
    L.credit(T('사진: Topp (위키미디어 공용)'));
  } },
  // 14: a veteran amateur, and the only guest named after the one who found it.
  { at: 14, draw({ t }) {
    L.sky(1, t);
    const cols = [W * 0.2, W * 0.5, W * 0.8], a0 = clamp(t / 0.6);
    note(T('손님들의 이름은 어디서 왔을까'), W / 2, H * 0.08, a0, 36, DIM);
    framed('borisovPerson1', [cols[1] - W * 0.09, H * 0.16, W * 0.18, H * 0.36], clamp((t - 0.4) / 0.6));
    const rows = [['오우무아무아', '하와이 말로 지은 이름', '#fff'], ['2I/보리소프', '찾은 사람의 이름', GOLD], ['3I/ATLAS', '찾은 망원경의 이름', '#fff']];
    rows.forEach(([n, d, col], i) => {
      const a = clamp((t - 0.8 - i * 0.6) / 0.6);
      L.text(i === 2 ? n : T(n), cols[i], H * 0.62, { size: 44, color: col === GOLD ? GOLD : '#fff', alpha: a });
      L.text(T(d), cols[i], H * 0.7, { size: 32, color: col === GOLD ? GOLD : DIM, alpha: a });
    });
    L.credit(T('사진: Topp (위키미디어 공용)'));
  } },
  // 15: a comet anyone could call a comet.
  { at: 15, draw({ t }) {
    cover('borisovHubble1', { k: t / 12 });
    topShade(0.6, 0.35);
    figure(T('2I/보리소프'), T('머리가 뿌옇고, 꼬리가 있다'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6));
    L.credit(T('사진: NASA/ESA/D. Jewitt (UCLA)'));
  } },
  // 16: a comet from another star looks like ours.
  { at: 16, draw({ t }) {
    L.sky(1, t);
    framed('borisovHubble2', [W * 0.06, H * 0.12, W * 0.4, H * 0.58], clamp(t / 0.6));
    note(T('다른 별에서 온 혜성'), W * 0.26, H * 0.77, clamp(t / 0.6), 34);
    const a = clamp((t - 1.2) / 0.6);
    note('≈', W * 0.54, H * 0.42, a, 120, GOLD);
    comet(W * 0.74, H * 0.4, 26, -0.5, a, 7);
    note(T('우리 태양계의 혜성'), W * 0.76, H * 0.77, a, 34);
    L.credit(T('사진: NASA/ESA/D. Jewitt (UCLA)'));
  } },
  // 17: but far more carbon monoxide: born somewhere colder.
  { at: 17, draw({ t }) {
    const r = cover('borisovGemini1', { k: t / 12, ay: 0.4 });
    topShade(0.7, 0.45);
    // a ring round the comet (the user, 12-17: "동그라미 쳐"); it sits at (528, 1064) of the 1837 x 2500 picture
    if (r) {
      const x = r[0] + r[2] * 528 / 1837, y = r[1] + r[3] * 1064 / 2500, a = clamp((t - 1) / 0.6), c = X();
      c.save(); c.globalAlpha = a; c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 95, 0, 7); c.stroke(); c.restore();
      L.text(T('보리소프'), x + 130, y - 70, { size: 34, color: GOLD, align: 'left', alpha: a });
    }
    figure(T('일산화탄소가 유난히 많다'), T('태어난 곳이 훨씬 추웠다는 단서'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6));
    L.credit(T('사진: International Gemini Observatory/NOIRLab/NSF/AURA'));
  } },
  // 18: why Borisov stayed little-known.
  { at: 18, draw({ t }) {
    cover('borisovHubble1', { k: 0.3 + t / 14 });
    shade(0.6);
    const items = [T('소문이 붙지 않은 평범한 혜성'), T('맨눈으로는 안 보이는 어두움'), T('곧 이어진 코로나19 소식')];
    items.forEach((s, i) => note(s, W / 2, H * (0.25 + 0.14 * i), clamp((t - 0.8 - i * 1.6) / 0.6), 46));
    L.credit(T('사진: NASA/ESA/D. Jewitt (UCLA)'));
  } },
  // 19: March 2020, while the world was busy with COVID: an outburst, then a piece broke off (Hubble).
  { at: 19, draw({ t }) {
    L.sky(1, t);
    figure(T('2020년 3월'), T('떨어져 나간 조각 (허블)'), W / 2, H * 0.08, clamp(t / 0.6), GOLD, 72);
    const box = [W * 0.1, H * 0.26, W * 0.8, H * 0.5];
    framed('borisovFragment1', box, clamp((t - 0.5) / 0.6));
    // rings round the broken-off piece on March 28 and 30 (the user, 12-17: "조각에 동그라미"); the piece sits
    // at (585, 341) and (961, 100) of the 999 x 444 picture
    if (has('borisovFragment1')) {
      const im = IMG.borisovFragment1, sc = Math.min(box[2] / im.naturalWidth, box[3] / im.naturalHeight);
      const ox = box[0] + (box[2] - im.naturalWidth * sc) / 2, oy = box[1] + (box[3] - im.naturalHeight * sc) / 2, c = X();
      [[585, 341, 2.2], [961, 100, 3.2]].forEach(([u, v, t0]) => {
        const a = clamp((t - t0) / 0.5), x = ox + u * sc, y = oy + v * sc;
        c.save(); c.globalAlpha = a; c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 40, 0, 7); c.stroke(); c.restore();
      });
      L.text(T('조각'), ox + 585 * sc, oy + 341 * sc + 74, { size: 32, color: GOLD, alpha: clamp((t - 2.2) / 0.5) });
    }
    L.credit(T('사진: NASA/ESA/D. Jewitt (UCLA)'));
  } },
  // 20: ESO 2021: maybe the most pristine comet ever seen.
  { at: 20, draw({ t }) {
    cover('eso2106a', { k: t / 14 });
    topShade(0.65, 0.4);
    figure(T('가장 때 묻지 않은 혜성?'), T('유럽남방천문대 연구진, 2021'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6), GOLD, 72);
    L.credit(T('사진: ESO/O. Hainaut (CC BY 4.0)'));
  } },
  // 21: leaving the Solar System, never to come back.
  { at: 21, draw({ t, dur }) {
    L.sky(1, t);
    const cx = W * 0.26, cy = H * 0.46, k = clamp(t / Math.max(1, dur));
    orbits(cx, cy, [60, 100, 150, 260], 1, 0.3);
    sun(cx, cy, 20);
    const x = lerp(cx + 300, W * 0.9, k), y = cy - lerp(40, 120, k);
    const c = X(); c.save(); c.strokeStyle = GOLD; c.globalAlpha = 0.6; c.lineWidth = 3; c.setLineDash([12, 10]);
    c.beginPath(); c.moveTo(cx + 120, cy - 10); c.lineTo(x, y); c.stroke(); c.restore();
    comet(x, y, 9, -Math.atan2(80, W * 0.9 - cx - 300), 1, 4);
    note(T('다시는 돌아오지 않는 길'), W * 0.66, H * 0.66, clamp((t - 1) / 0.6), 44);
    L.credit(T('그림: 단순하게 그린 것 (크기와 거리는 실제 비율이 아님)'));
  } },
  // 22: July 2025, ATLAS in Chile: 3I/ATLAS.
  { at: 22, draw({ t }) {
    L.sky(1, t);
    framed('atlasDiscovery1', [W * 0.06, H * 0.08, W * 0.36, H * 0.66], clamp(t / 0.6));
    figure(T('2025년 7월'), T('칠레 · 소행성 감시 망원경 아틀라스'), W * 0.69, H * 0.24, clamp((t - 0.5) / 0.6), GOLD, 90);
    figure('3I/ATLAS', T('3 = 세 번째 · I = Interstellar (성간, 별과 별 사이)'), W * 0.69, H * 0.48, clamp((t - 2) / 0.6), '#fff', 80);
    L.credit(T('사진: ATLAS/University of Hawaii/NASA'));
  } },
  // 23: the fastest: 58 km a second, Seoul to Busan in 6 seconds.
  { at: 23, draw({ t }) {
    L.sky(1, t);
    const rows = [[T('오우무아무아'), 26], [T('보리소프'), 32], ['3I/ATLAS', 58]], c = X();
    rows.forEach(([n, v], i) => {
      const y = H * (0.22 + 0.15 * i), a = clamp((t - i * 0.5) / 0.6), w = (W * 0.5) * v / 58 * ease(clamp((t - i * 0.5) / 1.2));
      L.text(n, W * 0.2, y + 12, { size: 36, align: 'right', alpha: a });
      c.save(); c.globalAlpha = a; c.fillStyle = i === 2 ? GOLD : 'rgba(140,225,255,0.7)'; c.fillRect(W * 0.23, y - 22, w, 44); c.restore();
      L.text(T('초속') + ` ${v} km`, W * 0.23 + w + 20, y + 12, { size: 34, align: 'left', alpha: a });
    });
    note(T('서울 → 부산 (약 325 km): 6초쯤'), W / 2, H * 0.72, clamp((t - 2.5) / 0.6), 44, GOLD);
    note(T('태양계에 들어올 때의 빠르기'), W / 2, H * 0.08, clamp(t / 0.6), 30, DIM);
  } },
  // 24: along the planets' plane, the wrong way round, past Mars and Jupiter.
  { at: 24, draw({ t, dur }) {
    L.sky(1, t);
    const cx = W / 2, cy = H * 0.48, c = X();
    orbits(cx, cy, [110, 180, 260, 520], 1, 0.18);
    sun(cx, cy, 28);
    // planets moving one way (arrows), the comet the other along almost the same plane
    // Mars (2025-10-03, before perihelion: the way in) and Jupiter (2026-03-16: the way out) stand where the comet's path crosses their orbits at the moment it passes
    // (the user, 12-17: "목성을 마지막으로 지난다며.. 목성은 지금 12시 방향에 있는데")
    const k = clamp(t / Math.max(1, dur - 0.5)), x = lerp(cx - 820, cx + 820, k), y = cy + lerp(-60, 50, k);
    const pl = [[110, '#c9a27a', 0, 1], [180, '#7fb6ff', 0, 2], [260, '#e0704a', Math.PI + 0.45, 0.355], [520, '#d8b38a', 0.3, 0.81]];
    pl.forEach(([r, col, an0, km], i) => {
      const an = i < 2 ? t * 0.25 * (1.5 - i * 0.3) + i : an0 + (k - km) * (i === 2 ? 1.6 : 0.8);
      const px = cx + r * Math.cos(an), py = cy + r * 0.18 * Math.sin(an);
      ball(px, py, i === 3 ? 18 : 9, 1, col, col);
      if (i >= 2) L.text(i === 2 ? T('화성') : T('목성'), px, py - (i === 3 ? 34 : 24), { size: 26, alpha: clamp((t - 1) / 0.6) });
    });
    arrow(cx + 300, cy + 90, cx + 200, cy + 98, CYAN, 4, 1);
    note(T('행성들'), cx + 330, cy + 140, 1, 28, CYAN);
    c.save(); c.strokeStyle = GOLD; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(cx - 820, cy - 60); c.lineTo(x, y); c.stroke(); c.restore();
    comet(x, y, 10, Math.PI + 0.07, 1, 5);
    note(T('행성들의 판과 거의 같은 면, 그것도 거꾸로'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6), 44, GOLD);
    note(T('2025년 10월 화성 곁 · 2026년 3월 목성 곁'), W / 2, H * 0.78, clamp((t - 2.5) / 0.6), 34);
    L.credit(T('그림: 단순하게 그린 것 (크기와 거리는 실제 비율이 아님)'));
  } },
  // 25: 0.2 %, and hidden behind the Sun at its closest.
  { at: 25, draw({ t, dur }) {
    L.sky(1, t);
    const half = dur * 0.4;
    // what "판" means (the user, 12-17: "판? 설명 추가"): the flat plate the planets go round on, arrows coming
    // from every direction, and only one lying along the plate
    const a0 = clamp(t / 0.6) * clamp((half + 0.5 - t) / 0.5);
    if (a0 > 0) {
      figure('0.2%?', T('아무 방향에서나 온다면, 행성들이 도는 판에 이렇게 붙어 올 확률'), W / 2, H * 0.14, a0, GOLD, 110);
      const cx = W / 2, cy = H * 0.56;
      orbits(cx, cy, [90, 160, 240], a0, 0.13);
      sun(cx, cy, 18, a0);
      const ad = clamp((t - 0.8) / 0.8) * a0;
      [-2.6, -2.1, -1.6, -1.1, -0.6, 0.5, 1.0, 1.5, 2.0, 2.5].forEach((an) => {
        arrow(cx + 420 * Math.cos(an), cy + 250 * Math.sin(an), cx + 300 * Math.cos(an), cy + 180 * Math.sin(an), 'rgba(255,255,255,0.45)', 4, ad);
      });
      const ag = clamp((t - 1.8) / 0.6) * a0;
      arrow(cx - 560, cy - 6, cx - 300, cy - 2, GOLD, 6, ag);
      note(T('행성들이 도는 판'), cx + 360, cy + 6, a0, 28, CYAN);
    }
    const a = clamp((t - half) / 0.6);
    if (a > 0) {
      const cx = W / 2, cy = H * 0.48;
      sun(cx, cy, 40, a);
      earth(cx - 420, cy, 22, a);
      comet(cx + 150, cy - 4, 10, 0.1, a, 4);
      const c = X(); c.save(); c.globalAlpha = a * 0.6; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.setLineDash([8, 10]); c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx - 398, cy); c.lineTo(cx + 150, cy); c.stroke(); c.restore();
      note(T('2025년 10월 말: 지구에서 보면 태양 바로 뒤'), W / 2, H * 0.14, a, 44, GOLD);
      note(T('지구'), cx - 420, cy + 70, a, 30, CYAN);
      L.credit(T('그림: 단순하게 그린 것 (크기와 거리는 실제 비율이 아님)'), a);
    }
  } },
  // 26: "a tour of the planets, and hiding behind the Sun at the key moment."
  { at: 26, draw({ t }) {
    cover('atlasGround2', { k: t / 14 });
    shade(0.55);
    note(T('「행성들을 둘러보는 코스로 와서,'), W / 2, H * 0.3, clamp(t / 0.6), 50, GOLD);
    note(T('가장 중요한 순간엔 태양 뒤에 숨었다」'), W / 2, H * 0.4, clamp((t - 0.6) / 0.6), 50, GOLD);
    note(T('하지만 손님을 많이 찾다 보면, 드문 경우도 언젠가는 나온다'), W / 2, H * 0.62, clamp((t - 4) / 0.6), 34);
    L.credit(T('사진: Antonio Ferretti (위키미디어 공용)'));
  } },
  // 27: the eyes that watched: Hubble, Webb, Mars orbiters.
  { at: 27, draw({ t, dur }) {
    L.sky(1, t);
    const step = Math.max(1.2, dur / 4);
    framed('atlasHubble1', [W * 0.03, H * 0.1, W * 0.3, H * 0.5], clamp(t / 0.6));
    note(T('허블'), W * 0.18, H * 0.66, clamp(t / 0.6), 32, GOLD);
    framed('atlasJwst1', [W * 0.35, H * 0.18, W * 0.3, H * 0.34], clamp((t - step) / 0.6));
    note(T('제임스 웹'), W * 0.5, H * 0.66, clamp((t - step) / 0.6), 32, GOLD);
    framed('atlasHirise1', [W * 0.67, H * 0.1, W * 0.3, H * 0.5], clamp((t - 2 * step) / 0.6));
    note(T('화성 궤도선'), W * 0.82, H * 0.66, clamp((t - 2 * step) / 0.6), 32, GOLD);
    note(T('찍힌 것: 몸통이 아니라, 감싼 먼지와 기체의 빛'), W / 2, H * 0.76, clamp((t - 3 * step) / 0.6), 30);
    L.credit(T('사진: NASA/ESA/D. Jewitt · NASA/ESA/CSA/STScI/M. Cordiner · NASA/JPL-Caltech/University of Arizona'));
  } },
  // 28: the rumour again: Loeb's 2025 paper, then Nibiru.
  { at: 28, draw({ t, dur }) {
    L.sky(1, t);
    const half = dur * 0.5, a = clamp(t / 0.6) * clamp((half + 0.6 - t) / 0.6);
    framed('loebPortrait1', [W * 0.08, H * 0.12, W * 0.24, H * 0.52], a);
    framed('paperHibberdLoeb2025v1', [W * 0.4, H * 0.16, W * 0.3, H * 0.66], a);
    note(T('2025 논문: 「성간 천체 3I/ATLAS는 외계 기술인가?」'), W / 2, H * 0.06, a, 34, GOLD);
    note('Is the Interstellar Object 3I/ATLAS Alien Technology?', W / 2, H * 0.11, a * (L.lang === 'en' ? 0 : 1), 26, DIM);
    note(T('논문의 결론: 아마 자연 천체, 혜성'), L.lang === 'ko' ? W * 0.84 : W * 0.81, H * 0.4, a * clamp((t - 1.5) / 0.6), L.lang === 'ko' ? 30 : 22);
    const b = clamp((t - half) / 0.6);
    if (b > 0) {
      cover('atlasGemini1', { k: t / 14, alpha: b }); shade(0.5 * b);
      figure(T('니비루를 이끌고 온다?'), T('인터넷의 소문'), W / 2, H * 0.34, b, GOLD, 90);
    }
    L.credit(b > 0.5 ? T('사진: International Gemini Observatory/NOIRLab/NSF/AURA/K. Meech') : T('사진: Christopher Michel (CC BY-SA 4.0) · 논문: Hibberd, Crowl & Loeb 2025, arXiv'));
  } },
  // 29: a few km of ice and dust can't pull a planet.
  { at: 29, draw({ t }) {
    L.sky(1, t);
    ball(W * 0.7, H * 0.5, 330, clamp(t / 0.6), '#d9b7a0', '#5a3a2a');
    note(T('행성'), W * 0.7, H * 0.5, clamp(t / 0.6), 54);
    comet(W * 0.18, H * 0.5, 6, Math.PI, clamp((t - 0.6) / 0.6), 6);
    note(T('3I/ATLAS의 몸통: 지름 몇 km'), W * 0.18, H * 0.58, clamp((t - 0.6) / 0.6), 32, GOLD);
    note(T('돌멩이 하나 끌 힘도 없다'), W * 0.3, H * 0.15, clamp((t - 2) / 0.6), 50, GOLD);
    L.credit(T('그림: 단순하게 그린 것 (크기는 실제 비율이 아님)'));
  } },
  // 30: and it is already gone.
  { at: 30, draw({ t, dur }) {
    L.sky(1, t);
    const cx = W * 0.4, cy = H * 0.5, c = X();
    sun(cx, cy, 30);
    c.save(); c.strokeStyle = 'rgba(127,182,255,0.6)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 180, 0, 7); c.stroke(); c.restore();
    earth(cx + 180 * Math.cos(t * 0.2), cy + 180 * Math.sin(t * 0.2), 14);
    const k = clamp(t / Math.max(1, dur - 0.5)), x = lerp(cx + 330, W + 80, k), y = lerp(cy - 120, cy - 330, k);
    comet(x, y, 9, Math.atan2(cy - y, cx - x), 1, 5);
    note(T('가장 가까웠을 때도: 지구 ↔ 태양 거리의 두 배 가까이'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6), 34);
    figure(T('이미 떠나는 중'), T('태양계 밖으로, 영영'), W * 0.72, H * 0.6, clamp((t - 2) / 0.6), GOLD, 64);
    L.credit(T('그림: 단순하게 그린 것 (크기와 거리는 실제 비율이 아님)'));
  } },
  // 31: maybe older than the Sun.
  { at: 31, draw({ t }) {
    cover('atlasVlt1', { k: t / 14 });
    topShade(0.7, 0.45);
    figure(T('태양과 지구보다 나이 많은 혜성?'), T('날아온 길과 빠르기로 본 추정'), W / 2, H * 0.12, clamp((t - 0.6) / 0.6));
    L.credit(T('사진: ESO/O. Hainaut'));
  } },
  // 32: the three side by side (the user asked for the table, 12-16).
  { at: 32, draw({ t }) {
    L.sky(1, t);
    // a photo of each guest on top (the user, 12-17: "혜성 사진도 넣어"), then the names and six rows
    const c = X(), cols = [W * 0.17, W * 0.39, W * 0.6, W * 0.82], top = H * 0.03, ph = H * 0.17, rh = H * 0.083;
    const head = ['', T('오우무아무아'), T('보리소프'), '3I/ATLAS'];
    const pics = [null, ['oumuamuaArt1', 0.5, 0.5], ['borisovHubble1', 0.6, 0.5], ['atlasRubin2', 0.8, 0.2]];
    const rows = [
      [T('찾은 해'), '2017', '2019', '2025'],
      [T('찾은 곳'), T('하와이 판스타스'), T('아마추어의 망원경'), T('칠레 아틀라스')],
      [T('크기'), T('길이 수백 m?'), T('지름 1 km 이하'), T('지름 몇 km')],
      [T('빠르기'), T('초속 26 km'), T('초속 32 km'), T('초속 58 km')],
      [T('꼬리'), T('없음'), T('있음'), T('있음')],
      [T('소문'), T('외계 빛의 돛?'), '—', T('니비루?')],
    ];
    const a0 = clamp(t / 0.6), nameY = top + ph + H * 0.055, row0 = nameY + rh * 0.95;
    c.save(); c.globalAlpha = a0 * 0.08; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(W * 0.05, top - 10, W * 0.9, row0 + rh * 5.5 - top + 10, 24); c.fill(); c.restore();
    pics.forEach((q, j) => {
      if (!q || !has(q[0])) return;
      const bw = W * 0.17, box = [cols[j] - bw / 2, top + 6, bw, ph];
      L.fit(IMG[q[0]], { box, cover: true, k: 0, zoom: 0, ax: q[1], ay: q[2], alpha: a0 });
      c.save(); c.globalAlpha = a0; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.strokeRect(...box); c.restore();
    });
    L.text(T('상상도'), cols[1] + W * 0.085 - 8, top + ph - 8, { size: 18, weight: 600, align: 'right', back: 'rgba(0,0,0,0.5)', alpha: a0 });
    head.forEach((s, j) => L.text(s, cols[j], nameY, { size: 40, color: GOLD, alpha: a0 }));
    rows.forEach((r, i) => {
      const a = clamp((t - 0.5 - i * 0.5) / 0.5);
      r.forEach((s, j) => L.text(s, cols[j], row0 + rh * i, { size: j ? 34 : 30, weight: j ? 600 : 500, color: j ? '#fff' : DIM, alpha: a }));
    });
    L.credit(T('ESO/M. Kornmesser · NASA/ESA/D. Jewitt · NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA'), a0);
  } },
  // 33: why only in the last few years? Our eyes got better.
  { at: 33, draw({ t }) {
    L.sky(1, t);
    figure(T('왜 이제야?'), '', W / 2, H * 0.3, clamp(t / 0.6), GOLD, 120);
    note(T('손님이 늘어난 게 아니라, 우리 눈이 좋아졌다'), W / 2, H * 0.52, clamp((t - 2.5) / 0.6), 44);
  } },
  // 34: small, faint, fast: seen only while near the Sun.
  { at: 34, draw({ t }) {
    L.sky(1, t);
    const ph = (t % 3) / 3, a = Math.sin(Math.PI * ph);
    ball(W * (0.3 + 0.4 * ph), H * 0.45, 9, a, '#fff', '#9cc');
    ['작고', '어둡고', '빠르다'].forEach((s, i) => note(T(s), W * (0.3 + 0.2 * i), H * 0.72, clamp((t - 1 - i * 0.7) / 0.5), 52, GOLD));
    note(T('태양 곁을 지날 때만 잠깐 보인다'), W / 2, H * 0.15, clamp((t - 3.5) / 0.6), 40);
  } },
  // 35: the big telescopes looked long at a narrow patch.
  { at: 35, draw({ t }) {
    L.sky(1, t * 2);
    const c = X(), a = clamp(t / 0.6);
    c.save(); c.globalAlpha = a; c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(W * 0.45, H * 0.38, 90, 60); c.restore();
    note(T('예전의 큰 망원경: 좁은 곳을 오래'), W / 2, H * 0.25, a, 40, GOLD);
    const ph = (t % 4) / 4; ball(W * (0.1 + 0.8 * ph), H * (0.7 - 0.2 * ph), 5, Math.sin(Math.PI * ph), '#fff', '#9cc');
    note(T('손님은 어디로 올지 모른다'), W / 2, H * 0.7, clamp((t - 2) / 0.6), 34);
  } },
  // 36: 2010s: the asteroid watch sweeping the sky; computers comparing nights.
  { at: 36, draw({ t, dur }) {
    const half = dur * 0.45;
    if (t < half + 0.6) { cover('panstarrs2', { k: t / 14 }); topShade(0.7, 0.45); figure(T('2010년대'), T('소행성 감시망이 밤마다 하늘을 넓게 훑다'), W / 2, H * 0.1, clamp(t / 0.6)); L.credit(T('사진: Forest and Kim Starr (CC BY 3.0 US)')); }
    const a = clamp((t - half) / 0.6);
    if (a > 0) {
      const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = '#04050b'; c.fillRect(0, 0, W, H); c.restore();
      const frame = (x0, dot) => {
        c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3; c.strokeRect(x0, H * 0.2, W * 0.36, H * 0.46);
        let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 60; i++) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x0 + rnd() * W * 0.36, H * 0.2 + rnd() * H * 0.46, rnd() * 2 + 1, 0, 7); c.fill(); }
        c.fillStyle = GOLD; c.beginPath(); c.arc(x0 + dot[0], H * 0.2 + dot[1], 6, 0, 7); c.fill(); c.restore();
      };
      frame(W * 0.08, [W * 0.15, H * 0.2]); frame(W * 0.56, [W * 0.2, H * 0.24]);
      note(T('어젯밤'), W * 0.26, H * 0.73, a, 34); note(T('오늘 밤'), W * 0.74, H * 0.73, a, 34);
      note(T('컴퓨터가 움직인 점을 골라낸다'), W / 2, H * 0.1, clamp((t - half - 0.8) / 0.6), 42, GOLD);
    }
  } },
  // 37: the very same telescopes caught the first and the third.
  { at: 37, draw({ t }) {
    L.sky(1, t);
    framed('panstarrs1', [W * 0.05, H * 0.14, W * 0.42, H * 0.5], clamp(t / 0.6));
    note(T('판스타스 → 오우무아무아'), W * 0.26, H * 0.71, clamp(t / 0.6), 36, GOLD);
    framed('atlasDiscovery1', [W * 0.53, H * 0.14, W * 0.42, H * 0.5], clamp((t - 1) / 0.6));
    note(T('아틀라스 → 3I/ATLAS'), W * 0.74, H * 0.71, clamp((t - 1) / 0.6), 36, GOLD);
    note(T('못 보고 지나친 손님은 몇이었을까? 아직 모른다'), W / 2, H * 0.08, clamp((t - 3) / 0.6), 32);
    L.credit(T('사진: R. Ratkowski · ATLAS/University of Hawaii/NASA'));
  } },
  // 38: the Vera C. Rubin Observatory.
  { at: 38, draw({ t, dur }) {
    const half = dur * 0.55;
    cover('rubinNight1', { k: t / 14 });
    const a = clamp((t - half) / 0.8);
    if (a > 0) cover('rubinFirstLook2', { k: (t - half) / 10, alpha: a });
    topShade(0.7, 0.45);
    figure(T('베라 루빈 천문대 (칠레)'), T('2026년부터 남쪽 밤하늘 전체를 며칠 간격으로'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6));
    L.credit(a > 0.5 ? T('사진: NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA (첫 공개 사진)') : T('사진: NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA/H. Stockebrand'));
  } },
  // 39: ESA's Comet Interceptor.
  { at: 39, draw({ t }) {
    cover('cometInterceptor2', { k: t / 14 });
    topShade(0.7, 0.45); imagine();
    topShade(0.6, 0.35);
    figure(T('혜성 요격선') + ' (Comet Interceptor)', T('유럽우주국'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6));
    L.credit(T('그림: ESA (CC BY-SA 3.0 IGO)'));
  } },
  // 40: a rare chance to see another star's ice up close.
  { at: 40, draw({ t, dur }) {
    black();
    if (has('atlasHubble2')) L.view(IMG.atlasHubble2, { cx: 0.5, cy: 0.5, vw: 1.2 - 0.25 * t / dur });
    L.credit(T('사진: NASA/ESA/STScI/D. Jewitt (UCLA), J. DePasquale (STScI)'));
  } },
  // 41: letters from other stars.
  { at: 41, draw({ t }) {
    L.sky(1, t);
    const p = [['oumuamuaArt1', T('오우무아무아 (상상도)')], ['borisovHubble1', T('보리소프')], ['atlasRubin2', '3I/ATLAS']];
    p.forEach(([n, s], i) => { const a = clamp((t - i * 0.7) / 0.6); framed(n, [W * (0.04 + 0.32 * i), H * 0.16, W * 0.28, H * 0.44], a); note(s, W * (0.18 + 0.32 * i), H * 0.68, a, 32, GOLD); });
    note(T('다른 별 곁에서 보낸 편지'), W / 2, H * 0.08, clamp((t - 2.5) / 0.6), 44);
    L.credit(T('ESO/M. Kornmesser · NASA/ESA/D. Jewitt · NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA'));
  } },
  // 42: the joke: they never stay for tea. Back to Rubin's picture, dimming at the end.
  { at: 42, draw({ t, dur }) {
    black();
    const fade = clamp((dur - t) / 3);
    cover('atlasRubin2', { k: t / dur, zoom: 0.08, ay: 0.3, alpha: fade });
    L.credit(T('사진: NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA'), fade);
  } },
];
