// The long video 「450년 전 터진 별이 지금도 커지고 있다」, Tycho's supernova SN 1572
// (assets/codex/tychoNova/final-ko.md, 31 lines, 이본's voice), drawn by build/promo/long/render.cjs:
// window.SCENES, each from a read line (at) until the next scene's line. The user picked the topic on 2026-12-16
// (★★★ "다음번에는 이걸로 긴 영상 만들자") and asked for the scenes on 12-17 ("장면 짜").
// Real pictures: assets/promo/long/tychoNova/img/SOURCES.md. Drawings: Cassiopeia with the new star, the old
// cosmos of spheres, parallax, the brightness curve, the white dwarf, the light echo, the speed bar and the
// standard candles. The Chandra time-lapse frames are tl00 … tlNN when present.
const { W, H, clamp, ease, lerp, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
// On-screen words in other languages: build/promo/long/tychoNova-i18n.json (Korean → en, ja, zh), when made.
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
function head(x, y, an, color, hl = 26, a = 1) { // a filled arrow head pointing along angle an, tip at (x, y)
  const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = color; c.beginPath(); c.moveTo(x, y);
  c.lineTo(x - hl * Math.cos(an - 0.45), y - hl * Math.sin(an - 0.45)); c.lineTo(x - hl * Math.cos(an + 0.45), y - hl * Math.sin(an + 0.45)); c.closePath(); c.fill(); c.restore();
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

// Cassiopeia's W and the new star (RA, Dec in degrees; east to the left as on the sky).
const CAS = [[2.29, 59.15], [10.13, 56.54], [14.18, 60.72], [21.45, 60.24], [28.6, 63.67]];
const NOVA = [6.33, 64.14];
function casPos([ra, dec], cx, cy, s) { return [cx - (ra - 15) * 0.485 * s, cy - (dec - 60.5) * s]; }
function cassiopeia(cx, cy, s, a = 1, lines = 1, nova = 0) {
  if (a <= 0) return casPos(NOVA, cx, cy, s);
  const c = X(), p = CAS.map((q) => casPos(q, cx, cy, s));
  c.save(); c.globalAlpha = a * lines * 0.5; c.strokeStyle = 'rgba(150,190,255,0.9)'; c.lineWidth = 2;
  c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore();
  p.forEach(([x, y]) => star(x, y, 7, a));
  if (nova > 0) { const [x, y] = casPos(NOVA, cx, cy, s); star(x, y, 7 + 13 * nova, a * Math.min(1, nova * 2), '#fff8d8'); }
  return casPos(NOVA, cx, cy, s);
}
function star(x, y, r, a = 1, col = '#ffffff') {
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(x, y, 0, x, y, r * 3);
  g.addColorStop(0, col); g.addColorStop(0.25, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3, 0, 7); c.fill();
  c.strokeStyle = `rgba(255,255,255,${0.35 * a})`; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - r * 4, y); c.lineTo(x + r * 4, y); c.moveTo(x, y - r * 4); c.lineTo(x, y + r * 4); c.stroke();
  c.restore();
}
function ring(x, y, r, a = 1, col = GOLD) {
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore();
}
function horizon(a = 1) { // a dark hill line along the bottom
  const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = '#05070c';
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.86);
  for (let i = 0; i <= 24; i++) c.lineTo(W * i / 24, H * (0.84 + 0.025 * Math.sin(i * 1.3) + 0.015 * Math.sin(i * 3.1)));
  c.lineTo(W, H); c.closePath(); c.fill(); c.restore();
}
// The old cosmos: Earth in the middle, the Moon's sphere, the stars' sphere.
function cosmos(cx, cy, a = 1, hl = 0) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a * 0.18; c.fillStyle = 'rgb(255,170,90)'; c.beginPath(); c.arc(cx, cy, 170, 0, 7); c.fill(); c.restore();
  c.save(); c.globalAlpha = a * (0.1 + 0.12 * hl); c.fillStyle = 'rgb(120,170,255)'; c.beginPath(); c.arc(cx, cy, 360, 0, 2 * Math.PI); c.moveTo(cx + 170, cy); c.arc(cx, cy, 170, 0, 2 * Math.PI, true); c.fill(); c.restore();
  c.save(); c.globalAlpha = a * 0.6; c.strokeStyle = '#fff'; c.lineWidth = 2;
  [170, 360].forEach((r) => { c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); }); c.restore();
  earth(cx, cy, 34, a);
  ball(cx + 170 * Math.cos(-0.6), cy + 170 * Math.sin(-0.6), 14, a, '#eee', '#999');
  for (let i = 0; i < 26; i++) { const an = i * 0.2417 * 2 * Math.PI; star(cx + 360 * Math.cos(an), cy + 360 * Math.sin(an), 3, a); }
}
function card(lines, y0, a = 1, gap = 90) { lines.forEach(([s, size, col], i) => L.text(s, W / 2, y0 + i * gap, { size, color: col || '#fff', alpha: a })); }
// Months since 1572-11-01 → the new star's brightness (magnitude), roughly as Tycho measured it.
function magAt(m) { return m < 0.5 ? -4 : -4 + 1.1 * Math.pow(m - 0.5, 0.75); }
// Chandra time-lapse frames tl00 … (read from the img folder), or the still picture.
function timelapse(k, o = {}) {
  const n = Object.keys(IMG).filter((s) => /^tl\d+$/.test(s)).length;
  if (!n) return cover('tychoChandra1', o);
  const i = Math.min(n - 1, Math.floor(clamp(k) * n));
  return L.fit(IMG['tl' + String(i).padStart(2, '0')], { k: 0, zoom: 0, ...o });
}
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
  say([[T('450년 전 터진 별이'), '#fff']], 190, 120);
  say([[T('지금도 커진다'), '#ffd400']], 380, 170);
  c.restore();
}
const TL = '영상: X선 NASA/CXC/SAO · 광학 NSF/NOIRLab/Mayall/MDM/WIYN/KPNO/Gemini North · 처리 NASA/CXC/SAO/A. Jubett';
const SRC = {};
const CHANDRA = '사진: X선 NASA/CXC/SAO · 광학 NSF/NOIRLab/WIYN · 전파 NSF/NRAO/VLA';

window.SCENES = [
  // 1: cold open on the real time-lapse (the title card on it is also the thumbnail).
  { at: 1, draw({ t }) {
    timelapse((t % 5) / 5);
    const a = clamp((3 - t) / 0.8);
    if (a > 0) thumbCard(a);
    note(T('실제 관측 영상 · 1990 → 2009'), W / 2, H * 0.06, clamp((t - 3) / 0.6), 32, GOLD);
    L.text(T(TL), 64, H - 228, { size: 20, weight: 500, align: 'left', color: 'rgba(255,255,255,0.75)' }); // bottom left: the year sits bottom right
  } },
  // 2: this cloud is a star that blew up 450 years ago, and it is still growing.
  { at: 2, draw({ t }) {
    cover('tychoChandra1', { k: t / 12 });
    shade(0.45);
    card([[T('450년 전에 터진 별'), 80, '#fff'], [T('지금도 커지는 중'), 100, GOLD]], H * 0.4, clamp(t / 0.6), 120);
    L.credit(T(CHANDRA));
  } },
  // 3: back to the night it appeared.
  { at: 3, draw({ t }) {
    L.sky(1, t);
    horizon(clamp(t / 1));
    note(T('2026 → 1572'), W / 2, H * 0.42, clamp(t / 0.6), 90, GOLD);
  } },
  // 4: the title over Chandra's picture of the remnant (also the thumbnail), then the night of 1572-11-11.
  { at: 4, draw({ t }) {
    L.sky(1, t);
    horizon();
    cassiopeia(W * 0.55, H * 0.42, 46, clamp((t - 0.6) / 1.2) * 0.8, 0, 0);
    note(T('1572년 11월 11일 · 덴마크'), W / 2, H * 0.12, clamp(t / 0.6), 46, GOLD);
  } },
  // 5: Cassiopeia's W, and a star nobody had seen there.
  { at: 5, draw({ t }) {
    L.sky(1, t);
    horizon();
    const [x, y] = cassiopeia(W * 0.55, H * 0.42, 46, 1, clamp(t / 1), clamp((t - 1.8) / 1.2));
    note(T('카시오페이아자리'), W * 0.55, H * 0.72, clamp(t / 0.6), 34, DIM);
    ring(x, y, 70, clamp((t - 3) / 0.5));
    note(T('처음 보는 별'), x, y - 110, clamp((t - 3) / 0.5), 40, GOLD);
  } },
  // 6: he asked his servants, then passing peasants.
  { at: 6, draw({ t }) {
    L.sky(1, t);
    framed('tychoObserving1', [W * 0.06, H * 0.08, W * 0.3, H * 0.7], clamp(t / 0.6));
    note(T('「저 별, 보이나?」'), W * 0.66, H * 0.3, clamp((t - 0.8) / 0.6), 60, GOLD);
    note(T('하인들에게 · 지나가던 농부들에게'), W * 0.66, H * 0.42, clamp((t - 2) / 0.6), 36);
    note(T('모두: 「보입니다」'), W * 0.66, H * 0.54, clamp((t - 4) / 0.6), 40);
    L.credit(T('그림: 카미유 플라마리옹 『대중 천문학』(1880)'));
  } },
  // 7: Tycho Brahe, 25, with a metal nose.
  { at: 7, draw({ t }) {
    L.sky(1, t);
    framed('tychoPortrait1', [W * 0.06, H * 0.1, W * 0.3, H * 0.62], 1);
    figure(T('튀코 브라헤'), '1546 → 1601', W * 0.66, H * 0.28, clamp(t / 0.6), GOLD, 90);
    note(T('그때 스물다섯 살'), W * 0.66, H * 0.48, clamp((t - 1.2) / 0.6), 38);
    note(T('결투로 잃은 코 → 금속 코'), W * 0.66, H * 0.58, clamp((t - 2.6) / 0.6), 38);
    L.credit(T('그림: 1596년 초상, 스코클로스테르 성'));
  } },
  // 8: why was it such a shock? The answer goes back to Aristotle.
  { at: 8, draw({ t }) {
    L.sky(1, t);
    framed('aristotleBust1', [W * 0.06, H * 0.08, W * 0.34, H * 0.72], clamp(t / 0.6));
    figure(T('아리스토텔레스'), T('기원전 4세기 · 그리스의 철학자'), W * 0.68, H * 0.36, clamp((t - 0.8) / 0.6), GOLD, 90);
    note(T('1572년보다 2천 년 가까이 앞선 사람'), W * 0.68, H * 0.56, clamp((t - 2.4) / 0.6), 34, DIM);
    L.credit(T('사진: Jastrow, 알템프스 궁전, 로마 (퍼블릭 도메인)'));
  } },
  // 9: the world below the Moon: earth, water, air, fire; things are born, change and pass away.
  { at: 9, draw({ t }) {
    L.sky(1, t);
    cosmos(W * 0.36, H * 0.48, clamp(t / 0.8), 0);
    note(T('아리스토텔레스의 우주'), W * 0.72, H * 0.12, clamp(t / 0.6), 34, DIM);
    note(T('달 아래'), W * 0.72, H * 0.3, clamp((t - 1) / 0.6), 50, 'rgb(255,190,120)');
    note(T('흙 · 물 · 공기 · 불'), W * 0.72, H * 0.42, clamp((t - 2) / 0.6), 40);
    note(T('생겨나고 → 변하고 → 사라진다'), W * 0.72, H * 0.54, clamp((t - 4) / 0.6), 36, DIM);
    L.credit(T('그림: 단순하게 그린 것'), 1);
  } },
  // 10: beyond the Moon: aether; the heavens turn in circles forever, nothing new, nothing lost.
  { at: 10, draw({ t }) {
    L.sky(1, t);
    cosmos(W * 0.36, H * 0.48, 1, clamp(t / 0.8));
    note(T('달 너머'), W * 0.72, H * 0.3, clamp(t / 0.6), 50, CYAN);
    note(T('에테르로 된 완전한 세상'), W * 0.72, H * 0.42, clamp((t - 1.2) / 0.6), 40);
    note(T('영원히 같은 원을 돈다'), W * 0.72, H * 0.54, clamp((t - 3) / 0.6), 36, DIM);
    note(T('새로 생기지도, 사라지지도 않는다'), W * 0.72, H * 0.64, clamp((t - 5) / 0.6), 36, CYAN);
    L.credit(T('그림: 단순하게 그린 것'), 1);
  } },
  // 11: so even comets were weather below the Moon.
  { at: 11, draw({ t }) {
    L.sky(1, t);
    const cx = W * 0.36, cy = H * 0.48;
    cosmos(cx, cy, 1, 0);
    const a = clamp((t - 1) / 0.6);
    comet(cx + 95, cy - 90, 8, -2.4, a, 4);
    note(T('혜성도 달 아래의 일'), W * 0.72, H * 0.38, a, 44, GOLD);
    note(T('공기 속에서 생기는 「하늘의 날씨」'), W * 0.72, H * 0.5, clamp((t - 2) / 0.6), 36);
    L.credit(T('그림: 단순하게 그린 것'), 1);
  } },
  // 12: taught in Europe's universities from about the 13th century; still the frame in Tycho's day.
  { at: 12, draw({ t }) {
    L.sky(1, t);
    framed('velhoCosmos1', [W * 0.04, H * 0.08, W * 0.56, H * 0.74], clamp(t / 0.6));
    note(T('13세기 무렵부터 유럽의 대학에서'), W * 0.79, H * 0.34, clamp((t - 1) / 0.6), 34);
    note(T('튀코의 시대에도'), W * 0.79, H * 0.48, clamp((t - 3.5) / 0.6), 40, GOLD);
    note(T('하늘을 보는 기본 틀'), W * 0.79, H * 0.58, clamp((t - 4.2) / 0.6), 40, GOLD);
    L.credit(T('그림: 바르톨로메우 벨류, 「천체의 모습」(1568), 프랑스 국립도서관'));
  } },
  // 13: parallax: something near seems to shift against the far stars when you look from another place.
  { at: 13, draw({ t }) {
    L.sky(1, t);
    const ex = [W * 0.42, W * 0.58], ey = H * 0.82, near = [W * 0.5, H * 0.52], a = clamp(t / 0.6);
    const which = Math.floor(t / 1.4) % 2, c = X();
    ex.forEach((x, i) => { ball(x, ey, 20, a * (i === which ? 1 : 0.35), '#fff', '#9ab'); });
    const sx = near[0] + (near[0] - ex[which]) * 1.6;
    c.save(); c.globalAlpha = a * 0.6; c.strokeStyle = GOLD; c.setLineDash([10, 10]); c.lineWidth = 3;
    c.beginPath(); c.moveTo(ex[which], ey); c.lineTo(sx, H * 0.16); c.stroke(); c.restore();
    for (let i = 0; i < 9; i++) star(W * (0.2 + i * 0.075), H * 0.16, 5, a * 0.8);
    ball(near[0], near[1], 22, a, '#eee', '#999');
    ring(sx, H * 0.16, 36, a);
    note(T('가까운 것은 보는 자리에 따라 별들 사이에서 어긋나 보인다'), W / 2, H * 0.06, clamp((t - 0.5) / 0.6), 34);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 14: the Moon shifted, the new star did not: it was far beyond the Moon.
  { at: 14, draw({ t }) {
    L.sky(1, t);
    const a = clamp(t / 0.6);
    [[W * 0.27, T('달'), 1], [W * 0.73, T('새 별'), 0]].forEach(([x, name, moves]) => {
      const c = X(); c.save(); c.globalAlpha = a * 0.5; c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x - 300, H * 0.2, 600, H * 0.46); c.restore();
      for (let i = 0; i < 6; i++) star(x - 230 + i * 92, H * (0.3 + 0.08 * ((i * 7) % 3)), 4, a);
      const sh = moves ? 70 * Math.sin(t * 1.6) : 0;
      if (moves) ball(x + sh, H * 0.44, 28, a, '#eee', '#999'); else star(x, H * 0.44, 16, a, '#fff8d8');
      note(name, x, H * 0.14, a, 44, GOLD);
      note(moves ? T('어긋난다') : T('꼼짝 않는다'), x, H * 0.74, clamp((t - 1.2) / 0.6), 38, moves ? '#fff' : CYAN);
    });
    note(T('→ 달보다 훨씬 멀다'), W / 2, H * 0.06, clamp((t - 3) / 0.6), 36);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 15: the book of 1573 and the word nova.
  { at: 15, draw({ t, dur }) {
    L.sky(1, t);
    framed('deNovaTitle1', [W * 0.06, H * 0.08, W * 0.34, H * 0.68], clamp(t / 0.6));
    if (has('deNovaTitle1')) { // underline NOVA in the title (page px 525 → 1295 at y 880), drawn when the line reaches nova
      const im = IMG.deNovaTitle1, sc = Math.min(W * 0.34 / im.naturalWidth, H * 0.68 / im.naturalHeight), c = X();
      const x0 = W * 0.06 + (W * 0.34 - im.naturalWidth * sc) / 2, y0 = H * 0.08 + (H * 0.68 - im.naturalHeight * sc) / 2, u = clamp((t - dur * 0.45) / 0.6);
      if (u > 0) { c.save(); c.strokeStyle = '#ff3b30'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath();
        c.moveTo(x0 + 525 * sc, y0 + 880 * sc); c.lineTo(x0 + (525 + 770 * u) * sc, y0 + 880 * sc); c.stroke(); c.restore(); } }
    framed('tychoStarChart3', [W * 0.44, H * 0.08, W * 0.26, H * 0.46], clamp((t - 1.5) / 0.6));
    figure('De nova stella', T('「새 별에 대하여」 · 1573'), W * 0.82, H * 0.3, clamp((t - 0.6) / 0.6), GOLD, 54);
    figure('nova = ' + T('새 별'), T('→ 이런 별을 부르는 이름'), W * 0.82, H * 0.56, clamp((t - dur * 0.55) / 0.6), '#fff', 50);
    note(T('I = 새 별'), W * 0.57, H * 0.6, clamp((t - 2) / 0.6), 32, GOLD);
    L.credit(T('그림: 튀코 브라헤, 1573 (덴마크 왕립도서관)'));
  } },
  // 16: the king gave him an island; he built an observatory.
  { at: 16, draw({ t }) {
    cover('uraniborg2', { k: t / 12 });
    topShade(0.75, 0.42);
    figure(T('벤 섬의 우라니보르그'), T('왕에게 받은 섬에 지은 천문대'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6));
    L.credit(T('그림: 블라외 『대아틀라스』 (스코틀랜드 국립도서관)'));
  } },
  // 17: on the other side of the world: the Joseon annals.
  { at: 17, draw({ t }) {
    cover('sillokBooks1', { k: t / 12 });
    shade(0.5);
    card([[T('선조수정실록'), 90, GOLD], [T('선조 5년 (1572) 10월'), 40]], H * 0.36, clamp(t / 0.6), 100);
    L.credit(T('사진: 문화재청, 조선왕조실록 태백산사고본 (공공누리 제1유형)'));
  } },
  // 18: 「객성이 책성 곁에 나타났는데, 금성보다 크다」
  { at: 18, draw({ t, dur }) {
    L.sky(1, t);
    const a1 = clamp(t / 0.6), a2 = clamp((t - 1.6) / 0.6), a3 = clamp((t - dur * 0.55) / 0.6);
    if (a3 < 1) {
      const im = IMG.sillokPage1, bx = W * 0.04, by = H * 0.03, bw = W * 0.4, bh = H * 0.94;
      framed('sillokPage1', [bx, by, bw, bh], 1 - a3);
      const sx = Math.min(bw / im.naturalWidth, bh / im.naturalHeight), rx = bx + (bw - im.naturalWidth * sx) / 2, ry = by + (bh - im.naturalHeight * sx) / 2, c = X();
      c.save(); c.globalAlpha = (1 - a3) * clamp((t - 0.8) / 0.5); c.strokeStyle = GOLD; c.lineWidth = 8;
      c.strokeRect(rx + 1195 * sx, ry + 950 * sx, 195 * sx, 1670 * sx); c.restore();
      L.credit(T('사진: 국사편찬위원회, 선조수정실록 권6 (공공누리 제1유형)'), 1 - a3);
    }
    const qx = lerp(W * 0.71, W / 2, a3), qy = lerp(H * 0.36, H * 0.1, a3);
    L.text('客星現於策星之側', qx, qy, { size: 60, color: GOLD, alpha: a1 });
    L.text('大於金星', qx, qy + 80, { size: 60, color: GOLD, alpha: a1 * (1 - a3) });
    L.text(T('객성이 책성 곁에 나타났는데, 금성보다 크다'), qx, qy + lerp(190, 90, a3), { size: 36, alpha: a2 });
    const [x, y] = cassiopeia(W * 0.5, H * 0.58, 34, a3, 1, 1);
    const g = casPos(CAS[2], W * 0.5, H * 0.58, 34);
    note(T('책성 언저리'), g[0], g[1] + 50, a3, 30, CYAN);
    note(T('객성 (손님 별)'), x, y - 80, a3, 32, GOLD);
  } },
  // 19: Yulgok's diary; Ming records saw it in daylight.
  { at: 19, draw({ t }) {
    L.sky(1, t);
    const a = clamp(t / 0.6), b = clamp((t - 2.5) / 0.6);
    framed('seokdamDiary2', [W * 0.06, H * 0.06, W * 0.36, H * 0.7], a);
    if (has('seokdamDiary2') && a > 0) {
      const im = IMG.seokdamDiary2, sc = Math.min(W * 0.36 / im.naturalWidth, H * 0.7 / im.naturalHeight);
      const x0 = W * 0.06 + (W * 0.36 - im.naturalWidth * sc) / 2, y0 = H * 0.06 + (H * 0.7 - im.naturalHeight * sc) / 2, c = X();
      c.save(); c.globalAlpha = a * clamp((t - 1) / 0.5); c.strokeStyle = '#ff3b30'; c.lineWidth = 8;
      c.strokeRect(x0 + 1150 * sc, y0 + 250 * sc, 150 * sc, 940 * sc); c.restore(); // 客星見於策星之側, second column from the right
    }
    note(T('율곡 이이의 일기 『석담일기』'), W * 0.7, H * 0.28, a, 48);
    note(T('「客星見於策星之側」'), W * 0.7, H * 0.38, a, 36, GOLD);
    note(T('명나라 기록'), W * 0.7, H * 0.56, b, 48);
    note(T('「낮에도 보였다」'), W * 0.7, H * 0.66, b, 40, GOLD);
    L.credit(T('사진: 국립중앙도서관, 석담일기 필사본 (퍼블릭 도메인)'), a);
  } },
  // 20: as bright as Venus for months, then gone by spring 1574.
  { at: 20, draw({ t, dur }) {
    L.sky(1, t);
    const x0 = W * 0.12, x1 = W * 0.9, y0 = H * 0.2, y1 = H * 0.72, M = 18;
    const yOf = (m) => lerp(y0, y1, (m + 5) / 12), xOf = (mo) => lerp(x0, x1, mo / M), c = X(), a = clamp(t / 0.6);
    c.save(); c.globalAlpha = a * 0.6; c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1); c.lineTo(x1, y1); c.stroke();
    c.setLineDash([10, 10]); c.strokeStyle = CYAN; c.beginPath(); c.moveTo(x0, yOf(-4)); c.lineTo(x1, yOf(-4)); c.stroke();
    c.strokeStyle = RED; c.beginPath(); c.moveTo(x0, yOf(6)); c.lineTo(x1, yOf(6)); c.stroke(); c.restore();
    note(T('금성만큼'), x1 - 80, yOf(-4) - 30, a, 28, CYAN);
    note(T('맨눈으로 볼 수 있는 끝'), x1 - 160, yOf(6) - 30, a, 28, RED);
    const k = clamp((t - 0.8) / Math.max(1, dur - 2)), mEnd = k * M;
    c.save(); c.globalAlpha = a; c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath();
    for (let i = 0; i <= 80; i++) { const mo = mEnd * i / 80, y = Math.min(yOf(magAt(mo)), yOf(6.5)); i ? c.lineTo(xOf(mo), y) : c.moveTo(xOf(mo), y); }
    c.stroke(); c.restore();
    [['1572.11', 0], ['1573.5', 6.5], ['1574.봄', 17]].forEach(([s, mo]) => note(s.replace('봄', T('봄')), xOf(mo), y1 + 36, a, 28, DIM));
    note(T('새 별의 밝기'), W / 2, H * 0.1, a, 40, GOLD);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 21: not a new star: a dying star exploding, a supernova.
  { at: 21, draw({ t }) {
    cover('typeIaImpression1', { k: t / 12 });
    topShade(0.7, 0.4);
    figure(T('초신성'), T('새로 태어난 별 ✕  ·  죽으면서 터진 별 ○'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6), GOLD, 90);
    imagine();
    L.credit(T('그림: ESO'));
  } },
  // 22: a white dwarf: the size of Earth, the weight of the Sun.
  { at: 22, draw({ t }) {
    L.sky(1, t);
    const a = clamp(t / 0.6), b = clamp((t - 1.5) / 0.6);
    ball(W * 0.32, H * 0.46, 110, a, '#ffffff', '#9fb8ff');
    note(T('백색왜성'), W * 0.32, H * 0.72, a, 44, GOLD);
    earth(W * 0.68, H * 0.46, 110, b);
    note(T('지구'), W * 0.68, H * 0.72, b, 44);
    note(T('크기는 지구만 · 무게는 태양만'), W / 2, H * 0.1, clamp((t - 3) / 0.6), 44, GOLD);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 23: it gains mass (e.g. from a companion) until, past a limit, the whole star blows up.
  { at: 23, draw({ t, dur }) {
    L.sky(1, t);
    const cx = W * 0.62, cy = H * 0.46, boom = clamp((t - dur * 0.62) / 0.4), c = X();
    if (boom < 1) {
      ball(W * 0.3, cy, 170, 1 - boom, '#ffb27a', '#b8402a');
      c.save(); c.globalAlpha = 0.6 * (1 - boom); c.strokeStyle = 'rgba(255,170,120,0.9)'; c.lineWidth = 10;
      c.beginPath(); c.moveTo(W * 0.3 + 160, cy - 20); c.quadraticCurveTo(W * 0.5, cy - 120, cx - 44, cy - 6); c.stroke();
      { const ex = cx - 30, ey = cy, an = Math.atan2(ey - (cy - 120), ex - W * 0.5), hl = 38; // arrow head along the curve's end
        c.fillStyle = 'rgba(255,170,120,0.9)'; c.beginPath(); c.moveTo(ex, ey);
        c.lineTo(ex - hl * Math.cos(an - 0.45), ey - hl * Math.sin(an - 0.45)); c.lineTo(ex - hl * Math.cos(an + 0.45), ey - hl * Math.sin(an + 0.45)); c.closePath(); c.fill(); }
      c.restore();
      ball(cx, cy, 22, 1 - boom, '#fff', '#9fb8ff');
    }
    if (boom > 0) { const r = 40 + 600 * ease(boom); c.save(); c.globalAlpha = 1 - boom * 0.6; const g = c.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, '#fff'); g.addColorStop(0.4, 'rgba(255,230,160,0.8)'); g.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.restore(); }
    note(T('곁의 별에서 물질을 빨아들여 무거워지다가'), W / 2, H * 0.1, clamp(t / 0.6) * (1 - boom), 38);
    note(T('어느 선을 넘으면, 통째로 펑'), W / 2, H * 0.1, boom, 48, GOLD);
    note(T('남는 알맹이도 없다'), W / 2, H * 0.8, clamp((t - dur * 0.8) / 0.5), 38);
    imagine();
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 24: 2008, 436 years later: astronomers saw that day's light again.
  { at: 24, draw({ t }) {
    cover('subaru1', { k: t / 12 });
    topShade(0.75, 0.42);
    figure(T('2008년'), T('436년 뒤, 그날의 빛을 다시 보다'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6), GOLD, 90);
    note(T('하와이의 스바루 망원경'), W / 2, H * 0.84, clamp((t - 1.5) / 0.6), 34);
    L.credit(T('사진: NOIRLab/NSF/AURA/T. Matsopoulos (CC BY 4.0)'));
  } },
  // 25: the light echo: light that bounced off dust arrives late; its spectrum says white dwarf.
  { at: 25, draw({ t }) {
    L.sky(1, t);
    const s = [W * 0.14, H * 0.5], e = [W * 0.86, H * 0.5], d = [W * 0.5, H * 0.18], c = X();
    star(s[0], s[1], 16, 1, '#fff8d8'); note(T('1572 폭발'), s[0], s[1] + 70, 1, 30);
    earth(e[0], e[1], 26); note(T('지구'), e[0], e[1] + 70, 1, 30);
    c.save(); c.globalAlpha = 0.4; c.fillStyle = 'rgb(160,140,120)'; c.beginPath(); c.ellipse(d[0], d[1], 150, 50, 0, 0, 7); c.fill(); c.restore();
    note(T('먼지 구름'), d[0], d[1] - 80, 1, 30, DIM);
    const a1 = clamp(t / 1.2), a2 = clamp((t - 2) / 1.5);
    c.save(); c.lineWidth = 5; c.strokeStyle = GOLD; c.globalAlpha = 1;
    c.beginPath(); c.moveTo(s[0] + 30, s[1]); c.lineTo(lerp(s[0] + 30, e[0] - 40, a1), s[1]); c.stroke();
    c.strokeStyle = CYAN; c.beginPath(); c.moveTo(s[0] + 20, s[1] - 14);
    const u = a2 * 2, p1 = [lerp(s[0], d[0], Math.min(1, u)), lerp(s[1], d[1] + 40, Math.min(1, u))];
    c.lineTo(...p1); if (u > 1) c.lineTo(lerp(d[0], e[0] - 30, u - 1), lerp(d[1] + 40, e[1] - 20, u - 1)); c.stroke(); c.restore();
    // arrow heads on the moving tips
    if (a1 > 0) head(lerp(s[0] + 30, e[0] - 40, a1), s[1], 0, GOLD);
    if (a2 > 0) { if (u > 1) head(lerp(d[0], e[0] - 30, u - 1), lerp(d[1] + 40, e[1] - 20, u - 1), Math.atan2(e[1] - 20 - d[1] - 40, e[0] - 30 - d[0]), CYAN);
      else head(p1[0], p1[1], Math.atan2(d[1] + 40 - s[1], d[0] - s[0]), CYAN); }
    note(T('곧장 온 빛: 1572년'), W / 2, H * 0.6, a1, 34, GOLD);
    note(T('돌아온 빛: 2008년'), W * 0.72, H * 0.24, clamp((t - 3.4) / 0.5), 34, CYAN);
    note(T('빛을 무지개처럼 나눠 보니 → 백색왜성의 폭발'), W / 2, H * 0.76, clamp((t - 5) / 0.6), 40);
    L.credit(T('그림: 단순하게 그린 것 (크기와 거리는 실제 비율이 아님)'));
  } },
  // 26: the remnant today, about 9,000 light years away.
  { at: 26, draw({ t }) {
    cover('tychoChandra1', { k: t / 12 });
    topShade(0.6, 0.35);
    figure(T('튀코 초신성의 잔해'), T('카시오페이아 쪽 · 약 9천 광년 (추정)'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6));
    L.credit(T(CHANDRA));
  } },
  // 27: in X-rays: gas heated to millions of degrees.
  { at: 27, draw({ t }) {
    cover('tychoChandra1', { k: 0.4 + t / 12 });
    topShade(0.6, 0.35);
    figure(T('엑스선으로 본 모습'), T('수백만 도로 달궈진 가스'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6));
    L.credit(T(CHANDRA));
  } },
  // 28: NASA's time-lapse of nearly 30 years (published 2026-11).
  { at: 28, draw({ t }) {
    timelapse(0);
    topShade(0.6, 0.35);
    figure(T('처음에 보신 그 영상'), T('나사 찬드라 · 2026년 11월 공개'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6), GOLD, 60);
    L.credit(T(CHANDRA));
  } },
  // 29: look: it is still growing.
  { at: 29, draw({ t, dur }) {
    timelapse((t % 5) / 5);
    note(T('잔해의 가장자리 (실제 관측 · 1990 → 2009)'), W / 2, H * 0.06, clamp(t / 0.6), 32, GOLD);
    L.credit(T(TL));
  } },
  // 30: the twist, big.
  { at: 30, draw({ t, dur }) {
    cover('tychoChandra1', { k: 0.5 });
    shade(0.55);
    card([[T('450년 전에 터진 별이'), 80, '#fff'], [T('지금도 커지고 있다'), 110, GOLD]], H * 0.38, clamp(t / 0.6), 130);
    L.credit(T(CHANDRA));
  } },
  // 31: the edge moves at about 8 million km an hour: Seoul → Busan in under 0.2 s.
  { at: 31, draw({ t }) {
    L.sky(1, t);
    figure(T('시속 수백만 km'), T('잔해의 가장자리'), W / 2, H * 0.2, clamp(t / 0.6), GOLD, 90);
    const a = clamp((t - 2) / 0.6), x0 = W * 0.2, x1 = W * 0.8, y = H * 0.58, k = clamp((t - 2.6) / 0.25), c = X();
    c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
    note(T('서울'), x0, y + 50, a, 34); note(T('부산'), x1, y + 50, a, 34);
    if (a > 0) ball(lerp(x0, x1, k), y, 16, a, '#fff', GOLD);
    note(T('1초도 안 걸린다'), W / 2, H * 0.72, clamp((t - 3.2) / 0.5), 44, GOLD);
  } },
  // 32: a mystery: if the white dwarf fed on a companion, where is the companion?
  { at: 32, draw({ t }) {
    cover('tychoChandra1', { k: 0.2 + t / 14 });
    shade(0.35);
    ring(W / 2, H / 2, 90, clamp((t - 1) / 0.6));
    note(T('곁의 별은 어디로?'), W / 2, H * 0.12, clamp(t / 0.6), 64, GOLD);
    L.credit(T(CHANDRA));
  } },
  // 33: it should have survived and be flying off fast: so they searched the middle of the remnant.
  { at: 33, draw({ t, dur }) {
    cover('tychoChandra1', { k: 0.3 + t / 14 });
    shade(0.35);
    const k = clamp((t - 0.8) / Math.max(1, dur - 2));
    star(W / 2 + 260 * k, H / 2 - 60 * k, 10, 1, '#ffe2b0');
    arrow(W / 2 + 260 * k + 30, H / 2 - 60 * k - 7, W / 2 + 260 * k + 130, H / 2 - 60 * k - 30, GOLD, 5, k > 0.05 ? 1 : 0);
    note(T('살아남아 튕겨 나가는 짝?'), W / 2, H * 0.12, clamp(t / 0.6), 56, GOLD);
    L.credit(T(CHANDRA));
  } },
  // 34: 2004: a team found a star moving unusually fast.
  { at: 34, draw({ t }) {
    cover('tychoChandra1', { k: 0.4 + t / 14 });
    shade(0.4);
    ring(W / 2 + 40, H / 2 + 50, 50, clamp((t - 0.8) / 0.5));
    figure(T('2004년'), T('유난히 빠른 별 하나: 살아남은 짝?'), W / 2, H * 0.1, clamp(t / 0.6), GOLD, 80);
    L.credit(T(CHANDRA) + T(' · 위치는 대략'));
  } },
  // 35: others measured again: not so special. No verdict yet.
  { at: 35, draw({ t }) {
    cover('tychoChandra1', { k: 0.5 + t / 14 });
    shade(0.5);
    ring(W / 2, H / 2 + 50, 50, 1, DIM);
    { const c = X(), a = clamp((t - 1) / 0.6); c.save(); c.globalAlpha = a; c.font = "600 70px 'Pretendard Variable', Pretendard, sans-serif"; c.fillStyle = GOLD;
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const m = c.measureText('?'); // center the glyph's ink on the ring
      c.fillText('?', W / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, H / 2 + 50 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); c.restore(); }
    note(T('다시 재어 보니: 해석이 엇갈린다'), W / 2, H * 0.12, clamp(t / 0.6), 56, GOLD);
    note(T('아직 결론 없음'), W / 2, H * 0.68, clamp((t - 2) / 0.6), 40);
    L.credit(T(CHANDRA));
  } },
  // 36: maybe there was no companion: two white dwarfs crashing would leave no survivor.
  { at: 36, draw({ t, dur }) {
    L.sky(1, t);
    const cx = W / 2, cy = H * 0.5, k = clamp(t / Math.max(1, dur * 0.7)), r = 260 * (1 - k * 0.92), an = t * (1.5 + 6 * k * k), c = X();
    const boom = clamp((t - dur * 0.72) / 0.5);
    if (boom < 1) {
      ball(cx + r * Math.cos(an), cy + r * 0.45 * Math.sin(an), 24, 1 - boom, '#fff', '#9fb8ff');
      ball(cx - r * Math.cos(an), cy - r * 0.45 * Math.sin(an), 24, 1 - boom, '#fff', '#9fb8ff');
    }
    if (boom > 0) { const rr = 40 + 500 * ease(boom); c.save(); c.globalAlpha = 1 - boom * 0.6; const g = c.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, '#fff'); g.addColorStop(0.4, 'rgba(255,230,160,0.8)'); g.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, rr, 0, 2 * Math.PI); c.fill(); c.restore(); }
    note(T('또 하나의 생각: 백색왜성 둘이 합쳐졌다면'), W / 2, H * 0.1, clamp(t / 0.6), 44, GOLD);
    note(T('→ 살아남을 별이 없다'), W / 2, H * 0.7, clamp((t - dur * 0.75) / 0.5), 40);
    imagine();
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 37: 450 years on, nobody knows what set it off.
  { at: 37, draw({ t }) {
    cover('tychoChandra1', { k: t / 12 });
    shade(0.55);
    card([[T('범인은?'), 100, GOLD], [T('450년째 수사 중'), 56, '#fff']], H * 0.4, clamp(t / 0.6), 110);
    L.credit(T(CHANDRA));
  } },
  // 38: Kepler's supernova of 1604: the last one seen by eye in our galaxy.
  { at: 38, draw({ t }) {
    cover('keplerSnr1', { k: t / 12 });
    topShade(0.7, 0.4);
    figure(T('1604년 케플러의 초신성'), T('우리 은하에서 맨눈으로 보았다고 기록된 마지막'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6));
    L.credit(T('사진: X선 NASA/CXC/SAO · 광학 Pan-STARRS'));
  } },
  // 39: the next candidate often named: Betelgeuse, the red star at Orion's upper left.
  { at: 39, draw({ t }) {
    if (has('orion1')) {
      const [rx, ry, iw] = cover('orion1', { k: t / 12, ay: 0 }), sc = iw / IMG.orion1.naturalWidth;
      ring(rx + 604 * sc, ry + 597 * sc, 60, clamp((t - 1) / 0.5));
      topShade(0.6, 0.3);
    } else L.sky(1, t);
    figure(T('베텔게우스'), T('오리온자리의 붉은 어깨별'), W / 2, H * 0.1, clamp((t - 0.5) / 0.6), GOLD, 80);
    if (has('orion1')) L.credit(T('사진: Mouser (CC BY-SA 3.0, 위키미디어 공용)'));
  } },
  // 40: old and huge, it will blow one day: tomorrow, or in 100,000 years.
  { at: 40, draw({ t }) {
    L.sky(1, t);
    framed('betelgeuseDimming1', [W * 0.05, H * 0.3, W * 0.9, H * 0.46], clamp(t / 0.6));
    figure(T('언젠가는 터진다'), T('내일? 10만 년 뒤?'), W / 2, H * 0.08, clamp((t - 0.5) / 0.6), GOLD, 80);
    note(T('2019 → 2020, 갑자기 어두워졌던 베텔게우스'), W / 2, H * 0.8, clamp((t - 1.5) / 0.6), 30, DIM);
    L.credit(T('사진: ESO/M. Montargès 외 (CC BY 4.0)'));
  } },
  // 41: when it goes, bright enough to see in daylight for weeks, like Tycho's star.
  { at: 41, draw({ t }) {
    L.sky(1, t);
    const c = X(), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3d78c4'); g.addColorStop(1, '#a9cdf0');
    c.save(); c.globalAlpha = clamp(t / 1.2); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    star(W * 0.62, H * 0.3, 18, clamp((t - 0.8) / 0.6), '#ffffff');
    ball(W * 0.25, H * 0.25, 60, clamp(t / 1.2) * 0.5, '#fff', '#dde');
    horizon(1);
    note(T('낮에도 보이는 별'), W / 2, H * 0.66, clamp((t - 1.2) / 0.6), 64, '#0a1a3a');
    L.text(T('그림: 단순하게 그린 것'), W - 40, H - 228, { size: 20, weight: 500, align: 'right', color: 'rgba(10,26,58,0.8)' }); // dark: the sky here is light
  } },
  // 42: is Earth in danger? No: Betelgeuse is hundreds of light years away, far past the danger range of a few tens.
  { at: 42, draw({ t }) {
    L.sky(1, t);
    const y = H * 0.48, ex = W * 0.12, bx = W * 0.86, c = X(), a = clamp(t / 0.6), b = clamp((t - 1.5) / 0.8);
    c.save(); c.globalAlpha = 0.25 * b; c.fillStyle = 'rgb(255,80,60)'; c.beginPath(); c.arc(ex, y, W * 0.1, 0, 7); c.fill(); c.restore();
    ring(ex, y, W * 0.1, b, 'rgb(255,110,90)');
    earth(ex, y, 26, a); note(T('지구'), ex, y + 70, a, 30);
    note(T('위험한 거리: 수십 광년'), ex + W * 0.02, y - W * 0.1 - 30, b, 30, 'rgb(255,140,120)');
    ball(bx, y, 40, a, '#ffb27a', '#c0392b'); note(T('베텔게우스'), bx, y + 80, a, 30);
    c.save(); c.globalAlpha = clamp((t - 3) / 0.8); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3; c.setLineDash([12, 10]);
    c.beginPath(); c.moveTo(ex + W * 0.1 + 10, y); c.lineTo(bx - 50, y); c.stroke(); c.restore();
    note(T('수백 광년'), (ex + bx) / 2 + W * 0.05, y - 40, clamp((t - 3) / 0.8), 44, GOLD);
    note(T('피해보다는, 아주 밝은 구경거리'), W / 2, H * 0.78, clamp((t - 5) / 0.6), 40, CYAN);
    L.credit(T('그림: 단순하게 그린 것 (거리는 실제 비율이 아님)'));
  } },
  // 43: look for Orion tonight: is the red star still there? Fade.
  { at: 43, draw({ t, dur }) {
    if (has('orion1')) cover('orion1', { k: 0.3 + t / 14, ay: 0, alpha: clamp((dur - t) / 2.5) }); else L.sky(1, t);
    note(T('오늘 밤, 오리온자리'), W / 2, H * 0.12, clamp((t - 1) / 0.6) * clamp((dur - t) / 2), 56, GOLD);
  } },
];
